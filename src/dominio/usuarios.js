// Jerarquía de usuarios. Cada rol responde a su manera a las mismas preguntas
// (herencia y polimorfismo), sin condicionales por rol repartidos en el código.

/** Clase base. No se instancia directamente: usar Usuario.desde(datos). */
class Usuario {
  static ROLES = ['cliente', 'entrenador', 'administrador'];

  constructor({ id, nombre, documento, email, rol, objetivo }) {
    if (new.target === Usuario) throw new TypeError('Usuario es una clase base.');
    Object.assign(this, { id, nombre, documento, email, rol, objetivo });
  }

  /** Crea la subclase que corresponde al rol. */
  static desde(datos) {
    const clases = { cliente: Cliente, entrenador: Entrenador, administrador: Administrador };
    return new clases[datos.rol](datos);
  }

  /** Deja solo letras y números: "1.000.000.003" y "1000000003" son el mismo documento. */
  static normalizarDocumento(valor) {
    return String(valor || '').replace(/[^0-9A-Za-z]/g, '');
  }

  esCliente() {
    return false;
  }

  /** Sobre qué usuario actúa: el personal puede elegir a otro. */
  idObjetivo(idSolicitado) {
    return idSolicitado ? Number(idSolicitado) : this.id;
  }

  /** @returns {{permitido: boolean, motivo: string, vencimiento: ?string}} */
  evaluarIngreso() {
    return { permitido: true, motivo: 'Personal del gimnasio.', vencimiento: null };
  }
}

class Cliente extends Usuario {
  esCliente() {
    return true;
  }

  // Un cliente solo puede actuar sobre sus propios datos.
  idObjetivo() {
    return this.id;
  }

  /** @param {import('./Membresia').Membresia[]} membresias de la más reciente a la más antigua */
  evaluarIngreso(membresias) {
    const activa = membresias.find((m) => m.estaActiva());
    if (activa) return { permitido: true, motivo: 'Membresía activa.', vencimiento: activa.vencimiento };
    const [ultima] = membresias;
    if (!ultima) return { permitido: false, motivo: 'El usuario no tiene membresía.', vencimiento: null };
    return { permitido: false, motivo: `Membresía ${ultima.estadoEfectivo()}.`, vencimiento: ultima.vencimiento };
  }
}

class Entrenador extends Usuario {}
class Administrador extends Usuario {}

module.exports = { Usuario, Cliente, Entrenador, Administrador };
