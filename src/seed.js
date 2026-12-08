// Datos de demostración. Se ejecuta con: npm run seed
const bcrypt = require('bcryptjs');
const { Fecha } = require('./dominio/Fecha');

function sembrar(bd) {
  if (bd.uno('SELECT COUNT(*) AS n FROM usuarios').n > 0) return false;
  const h = (p) => bcrypt.hashSync(p, 10);
  const u = (...valores) => bd.ejecutar('INSERT INTO usuarios (nombre, documento, email, password_hash, rol, objetivo) VALUES (?,?,?,?,?,?)', ...valores);
  u('Administrador Demo', '1000000001', 'admin@gimnasio.test', h('Admin123*'), 'administrador', null);
  u('Carlos Entrenador', '1000000002', 'entrenador@gimnasio.test', h('Entrena123*'), 'entrenador', null);
  u('Laura Martínez', '1000000003', 'laura@gimnasio.test', h('Cliente123*'), 'cliente', 'perdida_peso');
  u('Andrés Pérez', '1000000004', 'andres@gimnasio.test', h('Cliente123*'), 'cliente', 'ganancia_muscular');
  u('Sofía Ramírez', '1000000005', 'sofia@gimnasio.test', h('Cliente123*'), 'cliente', 'resistencia');

  const p = (...valores) => bd.ejecutar('INSERT INTO planes (nombre, duracion_dias, precio) VALUES (?,?,?)', ...valores);
  p('Mensual', 30, 90000);
  p('Trimestral', 90, 240000);
  p('Semestral', 180, 450000);

  const t = Fecha.hoy();
  const m = (...valores) => bd.ejecutar('INSERT INTO membresias (usuario_id, plan_id, inicio, vencimiento, estado) VALUES (?,?,?,?,?)', ...valores);
  const pg = (...valores) => bd.ejecutar('INSERT INTO pagos (membresia_id, monto, fecha, metodo) VALUES (?,?,?,?)', ...valores);
  // Laura: activa. Andrés: vencida. Sofía: sin membresía.
  const m1 = m(3, 2, Fecha.sumarDias(t, -10), Fecha.sumarDias(t, 80), 'activa');
  pg(m1, 240000, Fecha.sumarDias(t, -10), 'transferencia');
  const m2 = m(4, 1, Fecha.sumarDias(t, -45), Fecha.sumarDias(t, -15), 'activa');
  pg(m2, 90000, Fecha.sumarDias(t, -45), 'efectivo');

  const av = (...valores) => bd.ejecutar('INSERT INTO avances (usuario_id, fecha, peso, cintura, pecho, ejercicio, carga_kg) VALUES (?,?,?,?,?,?,?)', ...valores);
  av(3, Fecha.sumarDias(t, -9), 72.5, 84, 96, 'Sentadilla', 30);
  av(3, Fecha.sumarDias(t, -5), 71.8, 83, 96, 'Sentadilla', 35);
  av(3, Fecha.sumarDias(t, -1), 71.0, 82, 95.5, 'Sentadilla', 40);
  return true;
}

module.exports = { sembrar };

if (require.main === module) {
  const { BaseDatos } = require('./datos/BaseDatos');
  console.log(sembrar(new BaseDatos()) ? 'Datos de demostración creados.' : 'La base de datos ya tiene datos; no se modificó nada.');
}
