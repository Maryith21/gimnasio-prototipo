import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaClientes extends Vista {
  async mostrar() {
    const lista = await this.api.pedir('GET', '/usuarios');
    this.contenedor.innerHTML = `
      <h1>Clientes y rutinas</h1><p class="sub">Asigna rutinas, ajústalas sin perder el historial y consulta el progreso del cliente.</p>
      <div class="tarjeta"><label for="cl">Cliente</label>
        <select id="cl">${lista.map((c) => `<option value="${c.id}">${Formato.escapar(c.nombre)}${c.objetivo ? ' · ' + Formato.OBJETIVOS[c.objetivo] : ''}</option>`).join('')}</select></div>
      <div id="detalle"></div>`;
    this.$('#cl').onchange = this.app.intentar(() => this.#detalle(lista));
    await this.#detalle(lista);
  }

  async #detalle(lista) {
    const id = +this.$('#cl').value;
    const cli = lista.find((c) => c.id === id);
    const [rutinas, avances] = await Promise.all([this.api.pedir('GET', `/rutinas?cliente_id=${id}`), this.api.pedir('GET', `/avances?usuario_id=${id}`)]);
    this.$('#detalle').innerHTML = `
      <div class="rejilla">
        <div class="tarjeta ancha"><h2 id="tit">Nueva rutina</h2>
          <form id="fr"><input type="hidden" id="rid">
            <label for="rn">Nombre de la rutina</label><input id="rn" required placeholder="Ej: Rutina de fuerza semana 1">
            <label for="ro">Observaciones generales</label><textarea id="ro" rows="2"></textarea>
            <label>Ejercicios</label><div id="ejs">${this.#filaEjercicio()}</div>
            <div class="acciones"><button type="button" class="sec" id="mas">+ Ejercicio</button>
              ${cli.objetivo ? `<button type="button" class="sec" id="sug">Usar sugerida (${Formato.OBJETIVOS[cli.objetivo]})</button>` : ''}
              <button>Guardar rutina</button><button type="button" class="sec" id="canc" hidden>Cancelar edición</button></div></form></div>
        <div class="tarjeta ancha"><h2>Rutinas asignadas</h2>
          ${rutinas.map((r) => `<div style="margin-bottom:1rem"><b>${Formato.escapar(r.nombre)}</b> <small>· ${Formato.escapar(r.creada)} · ${Formato.escapar(r.entrenador)}${Formato.reemplazada(rutinas, r) ? ' · <span class="chip vencida">versión anterior</span>' : ''}</small>
            ${r.observaciones ? `<br><small>${Formato.escapar(r.observaciones)}</small>` : ''}<div class="tabla-scroll">${Formato.tablaRutina(r)}</div>
            ${Formato.reemplazada(rutinas, r) ? '' : `<div class="acciones" style="margin-top:.4rem"><button class="sec" data-ed="${r.id}">Ajustar</button></div>`}</div>`).join('') || '<p class="vacio">Sin rutinas asignadas.</p>'}
          <h2 style="margin-top:1rem">Progreso del cliente</h2>${Formato.tablaAvances(avances)}</div>
      </div>`;
    const ejs = this.$('#ejs');
    const poner = (lista) => { ejs.innerHTML = lista.map((e) => this.#filaEjercicio(e)).join(''); };
    ejs.onclick = (e) => { if (e.target.classList.contains('x-del')) { e.target.closest('.ejercicio').remove(); } };
    this.$('#mas').onclick = () => ejs.insertAdjacentHTML('beforeend', this.#filaEjercicio());
    if (this.$('#sug')) this.$('#sug').onclick = this.app.intentar(async () => {
      const s = await this.api.pedir('GET', '/recomendacion/' + cli.objetivo);
      this.$('#rn').value = s.nombre; this.$('#ro').value = s.observaciones; poner(s.ejercicios);
      this.app.avisar('Rutina sugerida cargada; ajústala antes de guardar.');
    });
    this.contenedor.querySelectorAll('[data-ed]').forEach((b) => (b.onclick = () => {
      const r = rutinas.find((x) => x.id === +b.dataset.ed);
      this.$('#rid').value = r.id; this.$('#rn').value = r.nombre; this.$('#ro').value = r.observaciones || ''; poner(r.ejercicios);
      this.$('#tit').textContent = 'Ajustar rutina (se guarda como nueva versión)'; this.$('#canc').hidden = false; this.$('#fr').scrollIntoView({ behavior: 'smooth' });
    }));
    this.$('#canc').onclick = () => this.#detalle(lista);
    this.$('#fr').onsubmit = this.app.intentar(async (e) => {
      e.preventDefault();
      const ejercicios = [...ejs.querySelectorAll('.ejercicio')].map((f) => ({
        ejercicio: this.$('.x-ej', f).value, series: this.$('.x-se', f).value, repeticiones: this.$('.x-re', f).value, observaciones: this.$('.x-ob', f).value
      }));
      const cuerpo = { cliente_id: id, nombre: this.$('#rn').value, observaciones: this.$('#ro').value, ejercicios };
      if (this.$('#rid').value) await this.api.pedir('PUT', '/rutinas/' + this.$('#rid').value, cuerpo); else await this.api.pedir('POST', '/rutinas', cuerpo);
      this.app.avisar(this.$('#rid').value ? 'Nueva versión guardada; la anterior queda en el historial.' : 'Rutina guardada'); this.#detalle(lista);
    });
  }

  #filaEjercicio(e = {}) {
    return `<div class="ejercicio">
      <input class="x-ej" placeholder="Ejercicio" value="${Formato.escapar(e.ejercicio)}" aria-label="Ejercicio">
      <input class="x-se" type="number" min="1" placeholder="Series" value="${Formato.escapar(e.series)}" aria-label="Series">
      <input class="x-re" placeholder="Reps" value="${Formato.escapar(e.repeticiones)}" aria-label="Repeticiones">
      <input class="x-ob" placeholder="Observaciones" value="${Formato.escapar(e.observaciones)}" aria-label="Observaciones">
      <button type="button" class="sec x-del" aria-label="Quitar ejercicio">✕</button></div>`;
  }
}
