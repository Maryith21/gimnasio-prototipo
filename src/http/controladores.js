// Controladores: reciben la petición HTTP, llaman al servicio y responden.
const express = require('express');
const errores = require('../dominio/errores');

/** Clase base: cada controlador declara sus rutas en registrar(). */
class Controlador {
  constructor(autorizacion) {
    this.auth = autorizacion;
    this.router = express.Router();
    this.sesion = autorizacion.sesion;
    this.admin = [autorizacion.sesion, autorizacion.rol('administrador')];
    this.personal = [autorizacion.sesion, autorizacion.rol('entrenador', 'administrador')];
  }

  registrar() {
    throw new Error('Cada controlador debe definir sus rutas.');
  }
}

class CuentaControlador extends Controlador {
  constructor(autorizacion, autenticacion, usuarios) {
    super(autorizacion);
    this.autenticacion = autenticacion;
    this.usuarios = usuarios;
  }

  registrar() {
    this.router.post('/login', (req, res) => {
      const { email, password } = req.body || {};
      res.json(this.autenticacion.iniciarSesion(email, password));
    });
    this.router.get('/me', this.sesion, (req, res) => res.json(this.usuarios.perfil(req.user)));
    this.router.get('/usuarios', this.personal, (req, res) => res.json(this.usuarios.listar(req.user, req.query.rol)));
    this.router.post('/usuarios', this.admin, (req, res) => {
      res.status(201).json({ id: this.usuarios.crear(req.body) });
    });
    this.router.patch('/usuarios/:id/objetivo', this.sesion, (req, res) => {
      this.usuarios.cambiarObjetivo(req.user, Number(req.params.id), (req.body || {}).objetivo);
      res.json({ ok: true });
    });
    return this.router;
  }
}

class MembresiaControlador extends Controlador {
  constructor(autorizacion, membresias, planes) {
    super(autorizacion);
    this.membresias = membresias;
    this.planes = planes;
  }

  registrar() {
    this.router.get('/planes', this.sesion, (req, res) => res.json(this.planes.todos()));
    this.router.get('/membresias', this.admin, (req, res) => res.json(this.membresias.listar()));
    this.router.get('/mi-membresia', this.sesion, (req, res) => res.json(this.membresias.deUsuario(req.user.id)));
    this.router.post('/membresias', this.admin, (req, res) => res.status(201).json(this.membresias.crear(req.body)));
    this.router.patch('/membresias/:id/estado', this.admin, (req, res) => {
      this.membresias.cambiarEstado(req.params.id, (req.body || {}).estado);
      res.json({ ok: true });
    });
    this.router.post('/pagos', this.admin, (req, res) => {
      res.status(201).json({ id: this.membresias.registrarPago(req.body) });
    });
    return this.router;
  }
}

class AccesoControlador extends Controlador {
  constructor(autorizacion, accesos) {
    super(autorizacion);
    this.accesos = accesos;
  }

  registrar() {
    this.router.post('/accesos', this.admin, (req, res) => {
      const resultado = this.accesos.validarIngreso((req.body || {}).documento);
      res.status(resultado.permitido ? 200 : 403).json(resultado);
    });
    this.router.get('/accesos', this.admin, (req, res) => res.json(this.accesos.ultimos()));
    return this.router;
  }
}

class EntrenamientoControlador extends Controlador {
  constructor(autorizacion, rutinas, avances, recomendador) {
    super(autorizacion);
    this.rutinas = rutinas;
    this.avances = avances;
    this.recomendador = recomendador;
  }

  registrar() {
    this.router.get('/recomendacion/:objetivo', this.sesion, (req, res) => {
      const sugerida = this.recomendador.recomendar(req.params.objetivo);
      if (!sugerida) {
        throw new errores.ErrorValidacion(`Objetivo no válido. Usa: ${this.recomendador.objetivos().join(', ')}.`);
      }
      res.json(sugerida);
    });
    this.router.get('/rutinas', this.sesion, (req, res) => {
      res.json(this.rutinas.listar(req.user, req.query.cliente_id));
    });
    this.router.post('/rutinas', this.personal, (req, res) => {
      res.status(201).json({ id: this.rutinas.crear(req.user, req.body) });
    });
    this.router.put('/rutinas/:id', this.personal, (req, res) => {
      res.json({ ok: true, id: this.rutinas.ajustar(req.user, req.params.id, req.body) });
    });
    this.router.post('/avances', this.sesion, (req, res) => {
      res.status(201).json({ id: this.avances.registrar(req.user, req.body) });
    });
    this.router.get('/avances', this.sesion, (req, res) => {
      res.json(this.avances.historial(req.user, req.query.usuario_id));
    });
    return this.router;
  }
}

class ReporteControlador extends Controlador {
  constructor(autorizacion, reportes) {
    super(autorizacion);
    this.reportes = reportes;
  }

  registrar() {
    this.router.get('/reportes/membresias', this.admin, (req, res) => res.json(this.reportes.membresias()));
    this.router.get('/reportes/ingresos', this.admin, (req, res) => res.json(this.reportes.ingresos(req.query)));
    this.router.get('/reportes/asistencia', this.admin, (req, res) => res.json(this.reportes.asistencia(req.query)));
    return this.router;
  }
}

module.exports = {
  Controlador, CuentaControlador, MembresiaControlador, AccesoControlador, EntrenamientoControlador, ReporteControlador
};
