// Conexión a SQLite (incluido en Node.js): archivo local, sin servidor aparte.
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const { ESQUEMA } = require('./esquema');

class BaseDatos {
  #conexion;

  constructor(ruta) {
    const destino = ruta || path.join(__dirname, '..', '..', 'data', 'gimnasio.db');
    if (destino !== ':memory:') fs.mkdirSync(path.dirname(destino), { recursive: true });
    this.#conexion = new DatabaseSync(destino);
    this.#conexion.exec('PRAGMA foreign_keys = ON');
    this.#conexion.exec(ESQUEMA);
    this.#migrar();
  }

  /** @returns {object[]} todas las filas */
  todos(sql, ...parametros) {
    return this.#conexion.prepare(sql).all(...parametros);
  }

  /** @returns {object|undefined} la primera fila */
  uno(sql, ...parametros) {
    return this.#conexion.prepare(sql).get(...parametros);
  }

  /** Ejecuta una escritura. @returns {number} id de la fila insertada */
  ejecutar(sql, ...parametros) {
    return Number(this.#conexion.prepare(sql).run(...parametros).lastInsertRowid);
  }

  // Varias sentencias como una sola unidad: o se guardan todas o ninguna.
  transaccion(accion) {
    this.#conexion.exec('BEGIN');
    try {
      const resultado = accion();
      this.#conexion.exec('COMMIT');
      return resultado;
    } catch (error) {
      this.#conexion.exec('ROLLBACK');
      throw error;
    }
  }

  cerrar() {
    this.#conexion.close();
  }

  // Bases creadas con una versión anterior: agrega la columna si no existe.
  #migrar() {
    const columnas = this.todos('PRAGMA table_info(rutinas)').map((c) => c.name);
    if (!columnas.includes('reemplaza_a')) {
      this.#conexion.exec('ALTER TABLE rutinas ADD COLUMN reemplaza_a INTEGER REFERENCES rutinas(id)');
    }
  }
}

module.exports = { BaseDatos };
