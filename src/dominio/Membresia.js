const { Fecha } = require('./Fecha');

/** Membresía de un cliente. Concentra la regla que decide si está vigente. */
class Membresia {
  static ESTADOS = ['activa', 'vencida', 'suspendida'];

  /** @param {object} fila registro de la tabla membresias */
  constructor(fila) {
    Object.assign(this, fila);
  }

  // Una membresía marcada como activa cuyo vencimiento ya pasó se considera vencida.
  estadoEfectivo(hoy = Fecha.hoy()) {
    if (this.estado === 'suspendida') return 'suspendida';
    if (this.estado === 'vencida' || this.vencimiento < hoy) return 'vencida';
    return 'activa';
  }

  estaActiva(hoy = Fecha.hoy()) {
    return this.estadoEfectivo(hoy) === 'activa';
  }

  conEstadoEfectivo() {
    return { ...this, estado_efectivo: this.estadoEfectivo() };
  }
}

module.exports = { Membresia };
