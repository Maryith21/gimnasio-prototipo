// Tablas de la base de datos.
const ESQUEMA = `
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      documento TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      rol TEXT NOT NULL CHECK (rol IN ('cliente','entrenador','administrador')),
      objetivo TEXT CHECK (objetivo IN ('perdida_peso','ganancia_muscular','resistencia')),
      creado TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS planes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      duracion_dias INTEGER NOT NULL CHECK (duracion_dias > 0),
      precio INTEGER NOT NULL CHECK (precio >= 0)
    );
    CREATE TABLE IF NOT EXISTS membresias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
      plan_id INTEGER NOT NULL REFERENCES planes(id),
      inicio TEXT NOT NULL,
      vencimiento TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'activa' CHECK (estado IN ('activa','vencida','suspendida'))
    );
    CREATE TABLE IF NOT EXISTS pagos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      membresia_id INTEGER NOT NULL REFERENCES membresias(id),
      monto INTEGER NOT NULL CHECK (monto > 0),
      fecha TEXT NOT NULL,
      metodo TEXT NOT NULL DEFAULT 'efectivo'
    );
    CREATE TABLE IF NOT EXISTS accesos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER REFERENCES usuarios(id),
      documento TEXT NOT NULL,
      fecha_hora TEXT NOT NULL,
      permitido INTEGER NOT NULL,
      motivo TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS rutinas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL REFERENCES usuarios(id),
      entrenador_id INTEGER NOT NULL REFERENCES usuarios(id),
      nombre TEXT NOT NULL,
      observaciones TEXT,
      creada TEXT NOT NULL,
      reemplaza_a INTEGER REFERENCES rutinas(id)
    );
    CREATE TABLE IF NOT EXISTS rutina_ejercicios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rutina_id INTEGER NOT NULL REFERENCES rutinas(id) ON DELETE CASCADE,
      ejercicio TEXT NOT NULL,
      series INTEGER NOT NULL CHECK (series > 0),
      repeticiones TEXT NOT NULL,
      observaciones TEXT
    );
    CREATE TABLE IF NOT EXISTS avances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
      fecha TEXT NOT NULL,
      peso REAL,
      cintura REAL,
      pecho REAL,
      ejercicio TEXT,
      carga_kg REAL
    );
`;

module.exports = { ESQUEMA };
