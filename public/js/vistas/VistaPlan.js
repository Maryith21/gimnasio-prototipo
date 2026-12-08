import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaPlan extends Vista {
  async mostrar() {
    const [yo, ms] = await Promise.all([this.api.pedir('GET', '/me'), this.api.pedir('GET', '/mi-membresia')]);
    const a = yo.membresia;
    this.contenedor.innerHTML = `
      <h1>Hola, ${Formato.escapar(yo.nombre.split(' ')[0])}</h1><p class="sub">Estado de tu membresía y tu objetivo.</p>
      <div class="rejilla">
        <div class="tarjeta"><h2>Membresía</h2>
          ${a ? `<p>${Formato.chip('activa')} Plan <b>${Formato.escapar(a.plan)}</b></p><p>Vence el <b>${Formato.escapar(a.vencimiento)}</b></p>`
              : '<p><span class="chip vencida">sin membresía activa</span></p><p>Acércate a recepción para renovar tu plan.</p>'}
          <table><tr><th>Plan</th><th>Inicio</th><th>Vence</th><th>Estado</th></tr>
          ${ms.map((m) => `<tr><td>${Formato.escapar(m.plan)}</td><td>${Formato.escapar(m.inicio)}</td><td>${Formato.escapar(m.vencimiento)}</td><td>${Formato.chip(m.estado_efectivo)}</td></tr>`).join('')}</table></div>
        <div class="tarjeta"><h2>Mi objetivo</h2><form id="fo">
          <label for="o">Objetivo de entrenamiento</label>
          <select id="o">${Object.entries(Formato.OBJETIVOS).map(([k, v]) => `<option value="${k}" ${yo.objetivo === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <div class="acciones"><button>Guardar objetivo</button></div></form></div>
      </div>`;
    this.$('#fo').onsubmit = this.app.intentar(async (e) => {
      e.preventDefault();
      await this.api.pedir('PATCH', `/usuarios/${this.app.sesion.usuario.id}/objetivo`, { objetivo: this.$('#o').value });
      this.app.sesion.usuario.objetivo = this.$('#o').value; this.app.sesion.guardar(this.app.sesion.datos); this.app.avisar('Objetivo guardado');
    });
  }
}
