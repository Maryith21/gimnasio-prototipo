// Repositorios: el único lugar del sistema (junto con el esquema y los datos de demostración) con SQL.
const { Usuario } = require('../dominio/usuarios');
const { Membresia } = require('../dominio/Membresia');

class Repositorio {
  constructor(bd) {
    this.bd = bd;
  }
}

const COLUMNAS_USUARIO = 'id, nombre, documento, email, rol, objetivo';

class UsuarioRepositorio extends Repositorio {
  buscarCredenciales(email) {
    return this.bd.uno('SELECT * FROM usuarios WHERE email = ?', email);
  }

  buscarPorId(id) {
    return this.#comoUsuario(this.bd.uno(`SELECT ${COLUMNAS_USUARIO} FROM usuarios WHERE id=?`, id));
  }

  buscarPorDocumento(documento) {
    return this.#comoUsuario(this.bd.uno(`SELECT ${COLUMNAS_USUARIO} FROM usuarios WHERE documento=?`, documento));
  }

  buscarCliente(id) {
    return this.#comoUsuario(this.bd.uno(`SELECT ${COLUMNAS_USUARIO} FROM usuarios WHERE id=? AND rol='cliente'`, id));
  }

  listar(rol) {
    const filtro = rol ? ' WHERE rol=?' : '';
    return this.bd.todos(`SELECT ${COLUMNAS_USUARIO} FROM usuarios${filtro} ORDER BY nombre`, ...(rol ? [rol] : []));
  }

  crear({ nombre, documento, email, passwordHash, rol, objetivo }) {
    return this.bd.ejecutar(
      'INSERT INTO usuarios (nombre, documento, email, password_hash, rol, objetivo) VALUES (?,?,?,?,?,?)',
      nombre, documento, email, passwordHash, rol, objetivo);
  }

  cambiarObjetivo(id, objetivo) {
    this.bd.ejecutar("UPDATE usuarios SET objetivo=? WHERE id=? AND rol='cliente'", objetivo, id);
  }

  #comoUsuario(fila) {
    return fila ? Usuario.desde(fila) : null;
  }
}

class PlanRepositorio extends Repositorio {
  todos() {
    return this.bd.todos('SELECT * FROM planes ORDER BY duracion_dias');
  }

  buscarPorId(id) {
    return this.bd.uno('SELECT * FROM planes WHERE id=?', id);
  }
}

class MembresiaRepositorio extends Repositorio {
  todas() {
    return this.bd.todos(`SELECT m.*, u.nombre AS cliente, p.nombre AS plan, p.precio
      FROM membresias m JOIN usuarios u ON u.id=m.usuario_id JOIN planes p ON p.id=m.plan_id
      ORDER BY m.id DESC`).map((fila) => new Membresia(fila));
  }

  /** De la más reciente a la más antigua. */
  deUsuario(usuarioId) {
    return this.bd.todos(`SELECT m.*, p.nombre AS plan FROM membresias m JOIN planes p ON p.id=m.plan_id
      WHERE usuario_id=? ORDER BY m.id DESC`, usuarioId).map((fila) => new Membresia(fila));
  }

  activaDe(usuarioId) {
    return this.deUsuario(usuarioId).find((m) => m.estaActiva()) || null;
  }

  buscarPorId(id) {
    const fila = this.bd.uno('SELECT * FROM membresias WHERE id=?', id);
    return fila ? new Membresia(fila) : null;
  }

  crear({ usuarioId, planId, inicio, vencimiento }) {
    return this.bd.ejecutar(
      "INSERT INTO membresias (usuario_id, plan_id, inicio, vencimiento, estado) VALUES (?,?,?,?,'activa')",
      usuarioId, planId, inicio, vencimiento);
  }

  cambiarEstado(id, estado) {
    this.bd.ejecutar('UPDATE membresias SET estado=? WHERE id=?', estado, id);
  }
}

class PagoRepositorio extends Repositorio {
  crear({ membresiaId, monto, fecha, metodo }) {
    return this.bd.ejecutar('INSERT INTO pagos (membresia_id, monto, fecha, metodo) VALUES (?,?,?,?)',
      membresiaId, monto, fecha, metodo);
  }

  totalesPorDia(desde, hasta) {
    return this.bd.todos(`SELECT fecha, SUM(monto) AS total, COUNT(*) AS pagos FROM pagos
      WHERE fecha BETWEEN ? AND ? GROUP BY fecha ORDER BY fecha`, desde, hasta);
  }
}

class AccesoRepositorio extends Repositorio {
  registrar({ usuarioId, documento, fechaHora, permitido, motivo }) {
    this.bd.ejecutar('INSERT INTO accesos (usuario_id, documento, fecha_hora, permitido, motivo) VALUES (?,?,?,?,?)',
      usuarioId, documento, fechaHora, permitido ? 1 : 0, motivo);
  }

  ultimos(cantidad = 30) {
    return this.bd.todos(`SELECT a.*, u.nombre FROM accesos a LEFT JOIN usuarios u ON u.id=a.usuario_id
      ORDER BY a.id DESC LIMIT ?`, cantidad);
  }

  asistenciaPorDia(desde, hasta) {
    return this.bd.todos(`SELECT substr(fecha_hora,1,10) AS fecha, SUM(permitido) AS permitidos, SUM(1-permitido) AS denegados
      FROM accesos WHERE substr(fecha_hora,1,10) BETWEEN ? AND ? GROUP BY fecha ORDER BY fecha`, desde, hasta);
  }
}

class RutinaRepositorio extends Repositorio {
  deCliente(clienteId) {
    return this.bd.todos(`SELECT r.*, e.nombre AS entrenador FROM rutinas r JOIN usuarios e ON e.id=r.entrenador_id
      WHERE cliente_id=? ORDER BY r.id DESC`, clienteId).map((r) => this.#conEjercicios(r));
  }

  todas() {
    return this.bd.todos(`SELECT r.*, e.nombre AS entrenador, c.nombre AS cliente FROM rutinas r
      JOIN usuarios e ON e.id=r.entrenador_id JOIN usuarios c ON c.id=r.cliente_id
      ORDER BY r.id DESC`).map((r) => this.#conEjercicios(r));
  }

  buscarPorId(id) {
    return this.bd.uno('SELECT * FROM rutinas WHERE id=?', id);
  }

  /** Guarda la rutina y sus ejercicios en una sola transacción. */
  guardar(rutina, { clienteId, entrenadorId, creada, reemplazaA = null }) {
    return this.bd.transaccion(() => {
      const id = this.bd.ejecutar(
        'INSERT INTO rutinas (cliente_id, entrenador_id, nombre, observaciones, creada, reemplaza_a) VALUES (?,?,?,?,?,?)',
        clienteId, entrenadorId, rutina.nombre, rutina.observaciones, creada, reemplazaA);
      for (const e of rutina.ejercicios) {
        this.bd.ejecutar(
          'INSERT INTO rutina_ejercicios (rutina_id, ejercicio, series, repeticiones, observaciones) VALUES (?,?,?,?,?)',
          id, e.ejercicio, e.series, e.repeticiones, e.observaciones);
      }
      return id;
    });
  }

  #conEjercicios(rutina) {
    const ejercicios = this.bd.todos(
      'SELECT ejercicio, series, repeticiones, observaciones FROM rutina_ejercicios WHERE rutina_id=? ORDER BY id', rutina.id);
    return { ...rutina, ejercicios };
  }
}

class AvanceRepositorio extends Repositorio {
  crear(usuarioId, avance) {
    return this.bd.ejecutar(
      'INSERT INTO avances (usuario_id, fecha, peso, cintura, pecho, ejercicio, carga_kg) VALUES (?,?,?,?,?,?,?)',
      usuarioId, avance.fecha, avance.peso, avance.cintura, avance.pecho, avance.ejercicio, avance.carga_kg);
  }

  /** De la fecha más antigua a la más reciente. */
  historial(usuarioId) {
    return this.bd.todos('SELECT * FROM avances WHERE usuario_id=? ORDER BY fecha ASC, id ASC', usuarioId);
  }
}

module.exports = {
  UsuarioRepositorio, PlanRepositorio, MembresiaRepositorio, PagoRepositorio,
  AccesoRepositorio, RutinaRepositorio, AvanceRepositorio
};
