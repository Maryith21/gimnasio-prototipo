// Ensambla las capas: cada pieza recibe sus dependencias por el constructor.
const express = require('express');
const path = require('path');
const repos = require('./datos/repositorios');
const { RecomendadorRutinas } = require('./dominio/RecomendadorRutinas');
const { ErrorDeNegocio } = require('./dominio/errores');
const { AutenticacionServicio, UsuarioServicio } = require('./servicios/cuentas');
const { MembresiaServicio, AccesoServicio, ReporteServicio } = require('./servicios/gimnasio');
const { RutinaServicio, AvanceServicio } = require('./servicios/entrenamiento');
const { Autorizacion } = require('./http/Autorizacion');
const controladores = require('./http/controladores');

class Aplicacion {
  constructor(bd, { secreto = process.env.JWT_SECRET || 'secreto-solo-para-desarrollo' } = {}) {
    const datos = {
      usuarios: new repos.UsuarioRepositorio(bd),
      planes: new repos.PlanRepositorio(bd),
      membresias: new repos.MembresiaRepositorio(bd),
      pagos: new repos.PagoRepositorio(bd),
      accesos: new repos.AccesoRepositorio(bd),
      rutinas: new repos.RutinaRepositorio(bd),
      avances: new repos.AvanceRepositorio(bd)
    };
    const recomendador = new RecomendadorRutinas();
    const autenticacion = new AutenticacionServicio(datos.usuarios, secreto);
    const autorizacion = new Autorizacion(autenticacion);

    this.controladores = [
      new controladores.CuentaControlador(autorizacion, autenticacion,
        new UsuarioServicio(datos.usuarios, datos.membresias, recomendador)),
      new controladores.MembresiaControlador(autorizacion, new MembresiaServicio(datos, bd), datos.planes),
      new controladores.AccesoControlador(autorizacion, new AccesoServicio(datos)),
      new controladores.EntrenamientoControlador(autorizacion,
        new RutinaServicio(datos), new AvanceServicio(datos), recomendador),
      new controladores.ReporteControlador(autorizacion, new ReporteServicio(datos))
    ];
  }

  crearServidor() {
    const app = express();
    app.use(express.json());
    app.use(express.static(path.join(__dirname, '..', 'public')));
    for (const controlador of this.controladores) app.use('/api', controlador.registrar());
    app.use('/api', (req, res) => res.status(404).json({ error: 'Recurso no encontrado.' }));
    app.use(Aplicacion.manejarError);
    return app;
  }

  // Un solo lugar traduce los errores a respuestas HTTP.
  static manejarError(error, req, res, next) {
    if (error instanceof ErrorDeNegocio) return res.status(error.codigo).json({ error: error.message });
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
}

module.exports = { Aplicacion };
