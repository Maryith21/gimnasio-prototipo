// Reglas de negocio: membresías y pagos, control de acceso y reportes.
const { Fecha } = require('../dominio/Fecha');
const { Membresia } = require('../dominio/Membresia');
const { Usuario } = require('../dominio/usuarios');
const errores = require('../dominio/errores');

class MembresiaServicio {
  constructor({ usuarios, planes, membresias, pagos }, bd) {
    this.usuarios = usuarios;
    this.planes = planes;
    this.membresias = membresias;
    this.pagos = pagos;
    this.bd = bd;
  }

  listar() {
    return this.membresias.todas().map((m) => m.conEstadoEfectivo());
  }

  deUsuario(usuarioId) {
    return this.membresias.deUsuario(usuarioId).map((m) => m.conEstadoEfectivo());
  }

  // Crea la membresía y registra su pago en una sola transacción.
  crear({ usuario_id: usuarioId, plan_id: planId, metodo, inicio = Fecha.hoy() } = {}) {
    const fechaInicio = inicio || Fecha.hoy();
    if (!usuarioId || !planId) throw new errores.ErrorValidacion('Cliente y plan son obligatorios.');
    if (!Fecha.esValida(fechaInicio)) throw new errores.ErrorValidacion('Fecha de inicio no válida.');
    const cliente = this.usuarios.buscarCliente(usuarioId);
    const plan = this.planes.buscarPorId(planId);
    if (!cliente) throw new errores.ErrorNoEncontrado('Cliente no encontrado.');
    if (!plan) throw new errores.ErrorNoEncontrado('Plan no encontrado.');

    // Criterio de aceptación: no puede haber dos membresías activas a la vez.
    const vigente = this.membresias.activaDe(cliente.id);
    if (vigente) {
      throw new errores.ErrorConflicto(`El cliente ya tiene una membresía activa (vence el ${vigente.vencimiento}).`);
    }

    const vencimiento = Fecha.sumarDias(fechaInicio, plan.duracion_dias);
    const id = this.bd.transaccion(() => {
      const membresiaId = this.membresias.crear({ usuarioId: cliente.id, planId: plan.id, inicio: fechaInicio, vencimiento });
      this.pagos.crear({ membresiaId, monto: plan.precio, fecha: Fecha.hoy(), metodo: metodo || 'efectivo' });
      return membresiaId;
    });
    return { id, vencimiento };
  }

  cambiarEstado(id, estado) {
    if (!Membresia.ESTADOS.includes(estado)) throw new errores.ErrorValidacion('Estado no válido.');
    const membresia = this.membresias.buscarPorId(id);
    if (!membresia) throw new errores.ErrorNoEncontrado('Membresía no encontrada.');
    if (estado === 'activa') {
      const otra = this.membresias.deUsuario(membresia.usuario_id)
        .find((m) => m.id !== membresia.id && m.estaActiva());
      if (otra) throw new errores.ErrorConflicto('El cliente ya tiene otra membresía activa.');
    }
    this.membresias.cambiarEstado(membresia.id, estado);
  }

  registrarPago({ membresia_id: membresiaId, monto, metodo } = {}) {
    if (!membresiaId || !(Number(monto) > 0)) {
      throw new errores.ErrorValidacion('Membresía y un monto mayor a cero son obligatorios.');
    }
    if (!this.membresias.buscarPorId(membresiaId)) throw new errores.ErrorNoEncontrado('Membresía no encontrada.');
    return this.pagos.crear({
      membresiaId, monto: Math.round(Number(monto)), fecha: Fecha.hoy(), metodo: metodo || 'efectivo'
    });
  }
}

class AccesoServicio {
  constructor({ usuarios, membresias, accesos }) {
    this.usuarios = usuarios;
    this.membresias = membresias;
    this.accesos = accesos;
  }

  validarIngreso(documentoDigitado) {
    const documento = Usuario.normalizarDocumento(documentoDigitado);
    if (!documento) throw new errores.ErrorValidacion('Ingresa el documento del usuario.');
    const usuario = this.usuarios.buscarPorDocumento(documento);
    // Polimorfismo: cada tipo de usuario decide con su propia regla.
    const resultado = usuario
      ? usuario.evaluarIngreso(this.membresias.deUsuario(usuario.id))
      : { permitido: false, motivo: 'Documento no registrado.', vencimiento: null };
    this.accesos.registrar({
      usuarioId: usuario?.id ?? null, documento, fechaHora: Fecha.ahora(),
      permitido: resultado.permitido, motivo: resultado.motivo
    });
    return { ...resultado, nombre: usuario?.nombre ?? null };
  }

  ultimos() {
    return this.accesos.ultimos();
  }
}

class ReporteServicio {
  constructor({ membresias, pagos, accesos }) {
    this.repositorioMembresias = membresias;
    this.pagos = pagos;
    this.accesos = accesos;
  }

  membresias() {
    const detalle = this.repositorioMembresias.todas().map((m) => m.conEstadoEfectivo());
    const resumen = { activa: 0, vencida: 0, suspendida: 0 };
    detalle.forEach((m) => resumen[m.estado_efectivo]++);
    return { resumen, detalle };
  }

  ingresos({ desde, hasta } = {}) {
    if (desde && !Fecha.esValida(desde)) throw new errores.ErrorValidacion('Fecha "desde" no válida.');
    if (hasta && !Fecha.esValida(hasta)) throw new errores.ErrorValidacion('Fecha "hasta" no válida.');
    const porDia = this.pagos.totalesPorDia(desde || '0000-01-01', hasta || '9999-12-31');
    return { total: porDia.reduce((suma, dia) => suma + dia.total, 0), por_dia: porDia };
  }

  asistencia({ desde, hasta } = {}) {
    return { por_dia: this.accesos.asistenciaPorDia(desde || '0000-01-01', hasta || '9999-12-31') };
  }
}

module.exports = { MembresiaServicio, AccesoServicio, ReporteServicio };
