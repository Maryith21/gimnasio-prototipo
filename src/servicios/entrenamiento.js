// Reglas de negocio: rutinas y avances.
const { Fecha } = require('../dominio/Fecha');
const { Rutina, Avance } = require('../dominio/entrenamiento');
const errores = require('../dominio/errores');

class RutinaServicio {
  constructor({ usuarios, rutinas }) {
    this.usuarios = usuarios;
    this.rutinas = rutinas;
  }

  listar(actor, clienteId) {
    if (actor.esCliente() || clienteId) return this.rutinas.deCliente(actor.idObjetivo(clienteId));
    return this.rutinas.todas();
  }

  crear(actor, datos = {}) {
    const { cliente_id: clienteId, nombre } = datos;
    if (!clienteId || !nombre) throw new errores.ErrorValidacion('Cliente y nombre de la rutina son obligatorios.');
    if (!this.usuarios.buscarCliente(clienteId)) throw new errores.ErrorNoEncontrado('Cliente no encontrado.');
    return this.rutinas.guardar(new Rutina(datos), { clienteId, entrenadorId: actor.id, creada: Fecha.hoy() });
  }

  // Ajustar guarda una NUEVA versión y conserva la anterior en el historial.
  ajustar(actor, id, datos = {}) {
    const anterior = this.rutinas.buscarPorId(id);
    if (!anterior) throw new errores.ErrorNoEncontrado('Rutina no encontrada.');
    if (!datos.nombre) throw new errores.ErrorValidacion('El nombre de la rutina es obligatorio.');
    return this.rutinas.guardar(new Rutina(datos), {
      clienteId: anterior.cliente_id, entrenadorId: actor.id, creada: Fecha.hoy(), reemplazaA: anterior.id
    });
  }
}

class AvanceServicio {
  constructor({ avances }) {
    this.avances = avances;
  }

  registrar(actor, datos = {}) {
    return this.avances.crear(actor.idObjetivo(datos.usuario_id), new Avance(datos));
  }

  historial(actor, usuarioId) {
    return this.avances.historial(actor.idObjetivo(usuarioId));
  }
}

module.exports = { RutinaServicio, AvanceServicio };
