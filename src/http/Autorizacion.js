const { ErrorPermiso } = require('../dominio/errores');

/** Middlewares de sesión y de permisos por rol. */
class Autorizacion {
  constructor(autenticacion) {
    this.autenticacion = autenticacion;
  }

  sesion = (req, res, next) => {
    const cabecera = req.headers.authorization || '';
    const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null;
    req.user = this.autenticacion.verificar(token);
    next();
  };

  rol(...permitidos) {
    return (req, res, next) => {
      if (!permitidos.includes(req.user.rol)) throw new ErrorPermiso();
      next();
    };
  }
}

module.exports = { Autorizacion };
