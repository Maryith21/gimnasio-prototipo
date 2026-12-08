// Servicios de sesión y de usuarios.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../dominio/usuarios');
const errores = require('../dominio/errores');

class AutenticacionServicio {
  #secreto;

  constructor(usuarios, secreto) {
    this.usuarios = usuarios;
    this.#secreto = secreto;
  }

  iniciarSesion(email, password) {
    if (!email || !password) throw new errores.ErrorValidacion('Correo y contraseña son obligatorios.');
    const u = this.usuarios.buscarCredenciales(String(email).toLowerCase().trim());
    if (!u || !bcrypt.compareSync(String(password), u.password_hash)) {
      throw new errores.ErrorAutenticacion('Credenciales incorrectas.');
    }
    const token = jwt.sign({ id: u.id, rol: u.rol, nombre: u.nombre }, this.#secreto, { expiresIn: '8h' });
    return { token, usuario: { id: u.id, nombre: u.nombre, rol: u.rol, objetivo: u.objetivo } };
  }

  /** @returns {Usuario} el usuario dueño del token */
  verificar(token) {
    if (!token) throw new errores.ErrorAutenticacion('Debes iniciar sesión.');
    try {
      return Usuario.desde(jwt.verify(token, this.#secreto));
    } catch {
      throw new errores.ErrorAutenticacion('Sesión inválida o vencida.');
    }
  }
}

class UsuarioServicio {
  constructor(usuarios, membresias, recomendador) {
    this.usuarios = usuarios;
    this.membresias = membresias;
    this.recomendador = recomendador;
  }

  perfil(actor) {
    const usuario = this.usuarios.buscarPorId(actor.id);
    return { ...usuario, membresia: usuario.esCliente() ? this.membresias.activaDe(usuario.id) : null };
  }

  // El entrenador solo ve clientes; el administrador puede filtrar por rol.
  listar(actor, filtroRol) {
    let rol = Usuario.ROLES.includes(filtroRol) ? filtroRol : null;
    if (actor.rol === 'entrenador') rol = 'cliente';
    return this.usuarios.listar(rol).map((u) => {
      if (u.rol !== 'cliente') return u;
      const activa = this.membresias.activaDe(u.id);
      return { ...u, membresia_activa: activa ? { plan: activa.plan, vencimiento: activa.vencimiento } : null };
    });
  }

  crear({ nombre, documento, email, password, rol, objetivo } = {}) {
    const documentoLimpio = Usuario.normalizarDocumento(documento);
    if (!nombre || !documentoLimpio || !email || !password || !rol) {
      throw new errores.ErrorValidacion('Nombre, documento, correo, contraseña y rol son obligatorios.');
    }
    if (!Usuario.ROLES.includes(rol)) throw new errores.ErrorValidacion('Rol no válido.');
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new errores.ErrorValidacion('Correo no válido.');
    if (String(password).length < 6) throw new errores.ErrorValidacion('La contraseña debe tener al menos 6 caracteres.');
    if (objetivo) this.#validarObjetivo(objetivo);
    try {
      return this.usuarios.crear({
        nombre: String(nombre).trim(),
        documento: documentoLimpio,
        email: String(email).toLowerCase().trim(),
        passwordHash: bcrypt.hashSync(String(password), 10),
        rol,
        objetivo: objetivo || null
      });
    } catch (error) {
      if (String(error.message).includes('UNIQUE')) {
        throw new errores.ErrorConflicto('Ya existe un usuario con ese documento o correo.');
      }
      throw error;
    }
  }

  cambiarObjetivo(actor, id, objetivo) {
    if (actor.esCliente() && actor.id !== id) throw new errores.ErrorPermiso();
    this.#validarObjetivo(objetivo);
    this.usuarios.cambiarObjetivo(id, objetivo);
  }

  #validarObjetivo(objetivo) {
    if (!this.recomendador.esObjetivoValido(objetivo)) throw new errores.ErrorValidacion('Objetivo no válido.');
  }
}

module.exports = { AutenticacionServicio, UsuarioServicio };
