import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaAcceso extends Vista {
  async mostrar() {
    const hist = await this.api.pedir('GET', '/accesos');
    this.contenedor.innerHTML = `
      <h1>Control de acceso</h1><p class="sub">Ingresa el documento del usuario para validar su membresía en recepción.</p>
      <div class="rejilla">
        <div class="tarjeta"><form id="f">
          <label for="doc">Documento</label><input id="doc" inputmode="numeric" required autofocus placeholder="Ej: 1000000003">
          <div class="acciones"><button>Validar ingreso</button></div></form>
          <div id="res"></div></div>
        <div class="tarjeta"><h2>Últimos ingresos</h2><div class="tabla-scroll">${this.#tablaIngresos(hist)}</div></div>
      </div>`;
    this.$('#f').onsubmit = this.app.intentar(async (e) => {
      e.preventDefault();
      const d = await this.api.pedir('POST', '/accesos', { documento: this.$('#doc').value });
      this.$('#res').innerHTML = `<div class="resultado ${d.permitido ? 'ok' : 'mal'}"><b>${d.permitido ? 'Ingreso permitido' : 'Ingreso denegado'}</b>
        ${Formato.escapar(d.nombre || 'Usuario desconocido')}<br>${Formato.escapar(d.motivo)}${d.vencimiento ? (d.permitido ? ' Vence el ' : ' Venció el ') + Formato.escapar(d.vencimiento) : ''}</div>`;
      const h = await this.api.pedir('GET', '/accesos'); // refresca historial sin borrar el resultado
      this.$('table', this.contenedor.querySelectorAll('.tarjeta')[1]).outerHTML = this.#tablaIngresos(h);
      this.$('#doc').select();
    });
  }

  #tablaIngresos(ingresos) {
    const filas = ingresos.map((a) => `<tr><td>${Formato.escapar(a.fecha_hora.slice(5, 16))}</td><td>${Formato.escapar(a.nombre || a.documento)}</td>
      <td>${a.permitido ? '<span class="chip ok">Permitido</span>' : '<span class="chip mal">Denegado</span>'} <small>${Formato.escapar(a.motivo)}</small></td></tr>`).join('');
    return `<table><tr><th>Hora</th><th>Usuario</th><th>Resultado</th></tr>
      ${filas || '<tr><td colspan="3" class="vacio">Aún no hay ingresos.</td></tr>'}</table>`;
  }
}
