import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaProgreso extends Vista {
  async mostrar() {
    const av = await this.api.pedir('GET', '/avances');
    this.contenedor.innerHTML = `
      <h1>Mi progreso</h1><p class="sub">Cada registro queda guardado con su fecha.</p>
      <div class="rejilla">
        <div class="tarjeta"><h2>Registrar avance</h2><form id="f">
          <div class="fila"><div><label for="fe">Fecha</label><input id="fe" type="date"></div>
            <div><label for="pe">Peso (kg)</label><input id="pe" type="number" step="0.1" min="1"></div></div>
          <div class="fila"><div><label for="ci">Cintura (cm)</label><input id="ci" type="number" step="0.1" min="1"></div>
            <div><label for="pc">Pecho (cm)</label><input id="pc" type="number" step="0.1" min="1"></div></div>
          <div class="fila"><div><label for="ej">Ejercicio (carga)</label><input id="ej" placeholder="Ej: Sentadilla"></div>
            <div><label for="ca">Carga (kg)</label><input id="ca" type="number" step="0.5" min="1"></div></div>
          <div class="acciones"><button>Guardar avance</button></div></form></div>
        <div class="tarjeta"><h2>Evolución del peso</h2>${this.#grafica(av)}<h2 style="margin-top:1rem">Historial</h2>${Formato.tablaAvances(av)}</div>
      </div>`;
    this.$('#fe').value = this.$('#fe').max = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
    this.$('#f').onsubmit = this.app.intentar(async (e) => {
      e.preventDefault();
      await this.api.pedir('POST', '/avances', { fecha: this.$('#fe').value, peso: this.$('#pe').value, cintura: this.$('#ci').value, pecho: this.$('#pc').value, ejercicio: this.$('#ej').value, carga_kg: this.$('#ca').value });
      this.app.avisar('Avance guardado'); this.mostrar();
    });
  }

  #grafica(av) {
    const pts = av.filter((a) => a.peso != null);
    if (pts.length < 2) return '<p class="vacio">Registra al menos dos pesos para ver tu evolución.</p>';
    const W = 600, H = 220, m = 36;
    const ys = pts.map((p) => p.peso), min = Math.min(...ys) - 1, max = Math.max(...ys) + 1;
    const x = (i) => m + (i * (W - 2 * m)) / (pts.length - 1), y = (v) => H - m - ((v - min) / (max - min)) * (H - 2 * m);
    return `<svg class="grafica" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del peso">
      <line x1="${m}" y1="${H - m}" x2="${W - m}" y2="${H - m}" stroke="#dde3ea"/><line x1="${m}" y1="${m}" x2="${m}" y2="${H - m}" stroke="#dde3ea"/>
      <polyline fill="none" stroke="#0f766e" stroke-width="2.5" points="${pts.map((p, i) => `${x(i)},${y(p.peso)}`).join(' ')}"/>
      ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.peso)}" r="4" fill="#0f766e"/><text x="${x(i)}" y="${y(p.peso) - 9}" font-size="11" text-anchor="middle" fill="#1d2733">${p.peso}</text>
        <text x="${x(i)}" y="${H - 14}" font-size="10" text-anchor="middle" fill="#5b6876">${Formato.escapar(p.fecha.slice(5))}</text>`).join('')}
      <text x="${m}" y="16" font-size="11" fill="#5b6876">Peso (kg)</text></svg>`;
  }
}
