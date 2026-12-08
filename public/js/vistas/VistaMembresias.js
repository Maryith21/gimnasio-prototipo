import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaMembresias extends Vista {
  async mostrar() {
    const [lista, clientes, planes] = await Promise.all([this.api.pedir('GET', '/membresias'), this.api.pedir('GET', '/usuarios?rol=cliente'), this.api.pedir('GET', '/planes')]);
    this.contenedor.innerHTML = `
      <h1>Membresías y pagos</h1><p class="sub">Un cliente solo puede tener una membresía activa a la vez. Al crearla se registra su pago.</p>
      <div class="rejilla">
        <div class="tarjeta"><h2>Nueva membresía</h2><form id="f">
          <label for="cl">Cliente</label><select id="cl" required>${clientes.map((c) => `<option value="${c.id}">${Formato.escapar(c.nombre)}</option>`).join('')}</select>
          <label for="pl">Plan</label><select id="pl">${planes.map((p) => `<option value="${p.id}">${Formato.escapar(p.nombre)} · ${p.duracion_dias} días · ${Formato.pesos(p.precio)}</option>`).join('')}</select>
          <label for="mt">Método de pago</label><select id="mt"><option>efectivo</option><option>transferencia</option><option>tarjeta</option></select>
          <div class="acciones"><button>Registrar membresía y pago</button></div></form></div>
        <div class="tarjeta"><h2>Membresías</h2><div class="tabla-scroll"><table>
          <tr><th>Cliente</th><th>Plan</th><th>Vence</th><th>Estado</th><th>Acción</th></tr>
          ${lista.map((m) => `<tr><td>${Formato.escapar(m.cliente)}</td><td>${Formato.escapar(m.plan)}</td><td>${Formato.escapar(m.vencimiento)}</td><td>${Formato.chip(m.estado_efectivo)}</td>
            <td>${m.estado_efectivo === 'suspendida' ? `<button class="sec" data-id="${m.id}" data-e="activa">Reactivar</button>` : m.estado_efectivo === 'activa' ? `<button class="sec" data-id="${m.id}" data-e="suspendida">Suspender</button>` : ''}</td></tr>`).join('')}
        </table></div></div>
      </div>`;
    this.$('#f').onsubmit = this.app.intentar(async (e) => {
      e.preventDefault();
      const r = await this.api.pedir('POST', '/membresias', { usuario_id: +this.$('#cl').value, plan_id: +this.$('#pl').value, metodo: this.$('#mt').value });
      this.app.avisar('Membresía creada. Vence el ' + r.vencimiento);
      this.mostrar();
    });
    this.contenedor.querySelectorAll('button[data-id]').forEach((b) => (b.onclick = this.app.intentar(async () => {
      await this.api.pedir('PATCH', `/membresias/${b.dataset.id}/estado`, { estado: b.dataset.e });
      this.app.avisar('Estado actualizado'); this.mostrar();
    })));
  }
}
