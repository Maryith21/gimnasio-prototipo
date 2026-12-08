// Errores del negocio. Cada clase conoce el código HTTP que le corresponde,
// así los servicios no dependen de Express.
class ErrorDeNegocio extends Error {
  constructor(mensaje, codigo = 400) {
    super(mensaje);
    this.name = this.constructor.name;
    this.codigo = codigo;
  }
}
class ErrorValidacion extends ErrorDeNegocio {
  constructor(mensaje) { super(mensaje, 400); }
}
class ErrorAutenticacion extends ErrorDeNegocio {
  constructor(mensaje) { super(mensaje, 401); }
}
class ErrorPermiso extends ErrorDeNegocio {
  constructor(mensaje = 'No tienes permiso para esta acción.') { super(mensaje, 403); }
}
class ErrorNoEncontrado extends ErrorDeNegocio {
  constructor(mensaje) { super(mensaje, 404); }
}
class ErrorConflicto extends ErrorDeNegocio {
  constructor(mensaje) { super(mensaje, 409); }
}

module.exports = { ErrorDeNegocio, ErrorValidacion, ErrorAutenticacion, ErrorPermiso, ErrorNoEncontrado, ErrorConflicto };
