const [mayor, menor] = process.versions.node.split('.').map(Number);
if (mayor < 22 || (mayor === 22 && menor < 13)) {
  console.error(`Este proyecto necesita Node.js 22.13 o superior (tienes ${process.versions.node}). Descárgalo en https://nodejs.org`);
  process.exit(1);
}
const { BaseDatos } = require('./datos/BaseDatos');
const { Aplicacion } = require('./Aplicacion');
const { sembrar } = require('./seed');

const bd = new BaseDatos(process.env.DB_PATH);
if (sembrar(bd)) console.log('Base de datos nueva: se cargaron datos de demostración.');
const puerto = process.env.PORT || 3000;
new Aplicacion(bd).crearServidor().listen(puerto, () => console.log(`Gimnasio listo en http://localhost:${puerto}`));
