// Pruebas unitarias de las clases, sin servidor ni base de datos.
const test = require('node:test');
const assert = require('node:assert');
const { Membresia } = require('../src/dominio/Membresia');
const { Usuario } = require('../src/dominio/usuarios');
const { Rutina, Avance } = require('../src/dominio/entrenamiento');
const { ErrorValidacion } = require('../src/dominio/errores');
const { AccesoServicio } = require('../src/servicios/gimnasio');

test('Unitaria: Membresia calcula su estado según la fecha', () => {
  const membresia = new Membresia({ estado: 'activa', vencimiento: '2026-06-30' });
  assert.strictEqual(membresia.estadoEfectivo('2026-06-30'), 'activa');
  assert.strictEqual(membresia.estadoEfectivo('2026-07-01'), 'vencida');
  const suspendida = new Membresia({ estado: 'suspendida', vencimiento: '2099-01-01' });
  assert.strictEqual(suspendida.estaActiva(), false);
});

test('Unitaria: cada tipo de usuario evalúa el ingreso a su manera', () => {
  const cliente = Usuario.desde({ id: 1, rol: 'cliente' });
  const entrenador = Usuario.desde({ id: 2, rol: 'entrenador' });
  assert.strictEqual(cliente.evaluarIngreso([]).permitido, false);
  assert.strictEqual(entrenador.evaluarIngreso([]).permitido, true);
  assert.strictEqual(cliente.idObjetivo(9), 1);
  assert.strictEqual(entrenador.idObjetivo(9), 9);
});

test('Unitaria: Rutina y Avance rechazan datos inválidos', () => {
  assert.throws(() => new Rutina({ nombre: 'Vacía', ejercicios: [] }), ErrorValidacion);
  assert.throws(() => new Rutina({ nombre: 'Mal', ejercicios: [{ ejercicio: 'Press', series: 0, repeticiones: '10' }] }), ErrorValidacion);
  assert.throws(() => new Avance({ peso: -1 }), ErrorValidacion);
  assert.throws(() => new Avance({ carga_kg: 20 }), ErrorValidacion);
});

test('Unitaria: AccesoServicio funciona con repositorios sustitutos en memoria', () => {
  const registrados = [];
  const servicio = new AccesoServicio({
    usuarios: { buscarPorDocumento: () => Usuario.desde({ id: 7, nombre: 'Ana', rol: 'cliente' }) },
    membresias: { deUsuario: () => [new Membresia({ estado: 'activa', vencimiento: '2099-01-01' })] },
    accesos: { registrar: (acceso) => registrados.push(acceso) }
  });
  const resultado = servicio.validarIngreso('1.234');
  assert.strictEqual(resultado.permitido, true);
  assert.strictEqual(registrados[0].documento, '1234');
});
