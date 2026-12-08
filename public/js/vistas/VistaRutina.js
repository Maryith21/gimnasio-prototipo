import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaRutina extends Vista {
  async mostrar() {
    const rutinas = await this.api.pedir('GET', '/rutinas');
    const obj = this.app.sesion.usuario.objetivo;
    const sug = obj ? await this.api.pedir('GET', '/recomendacion/' + obj) : null;
    this.contenedor.innerHTML = `
      <h1>Mi rutina</h1><p class="sub">Rutinas asignadas por tu entrenador.</p>
      ${rutinas.filter((r) => !Formato.reemplazada(rutinas, r)).map((r) => `<div class="tarjeta"><h2>${Formato.escapar(r.nombre)}</h2><p class="leyenda">Asignada el ${Formato.escapar(r.creada)} por ${Formato.escapar(r.entrenador)}</p>
        ${r.observaciones ? `<p>${Formato.escapar(r.observaciones)}</p>` : ''}<div class="tabla-scroll">${Formato.tablaRutina(r)}</div></div>`).join('')
        || '<div class="tarjeta"><p class="vacio">Tu entrenador aún no te ha asignado una rutina.</p></div>'}
      ${sug ? `<div class="tarjeta"><h2>Rutina inicial sugerida · ${Formato.OBJETIVOS[obj]}</h2><p class="leyenda">${Formato.escapar(sug.observaciones)} Es una guía general; tu entrenador puede ajustarla.</p>
        <div class="tabla-scroll">${Formato.tablaRutina(sug)}</div></div>` : ''}`;
  }
}
