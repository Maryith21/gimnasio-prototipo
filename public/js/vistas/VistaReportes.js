import { Vista } from './Vista.js';
import { Formato } from '../Formato.js';

export class VistaReportes extends Vista {
  async mostrar() {
    const [m, i, a] = await Promise.all([this.api.pedir('GET', '/reportes/membresias'), this.api.pedir('GET', '/reportes/ingresos'), this.api.pedir('GET', '/reportes/asistencia')]);
    const asist = a.por_dia.reduce((s, d) => ({ p: s.p + d.permitidos, d: s.d + d.denegados }), { p: 0, d: 0 });
    this.contenedor.innerHTML = `
      <h1>Reportes administrativos</h1><p class="sub">Calculados a partir de los datos almacenados.</p>
      <div class="cifras">
        <div class="cifra"><b>${m.resumen.activa}</b><span>Membresías activas</span></div>
        <div class="cifra"><b>${m.resumen.vencida}</b><span>Membresías vencidas</span></div>
        <div class="cifra"><b>${m.resumen.suspendida}</b><span>Suspendidas</span></div>
        <div class="cifra"><b>${Formato.pesos(i.total)}</b><span>Ingresos registrados</span></div>
        <div class="cifra"><b>${asist.p}</b><span>Ingresos permitidos</span></div>
        <div class="cifra"><b>${asist.d}</b><span>Ingresos denegados</span></div>
      </div>
      <div class="rejilla">
        <div class="tarjeta"><h2>Membresías por cliente</h2><div class="tabla-scroll"><table>
          <tr><th>Cliente</th><th>Plan</th><th>Vence</th><th>Estado</th></tr>
          ${m.detalle.map((x) => `<tr><td>${Formato.escapar(x.cliente)}</td><td>${Formato.escapar(x.plan)}</td><td>${Formato.escapar(x.vencimiento)}</td><td>${Formato.chip(x.estado_efectivo)}</td></tr>`).join('')}
        </table></div></div>
        <div class="tarjeta"><h2>Ingresos por día</h2><div class="tabla-scroll"><table>
          <tr><th>Fecha</th><th>Pagos</th><th>Total</th></tr>
          ${i.por_dia.map((x) => `<tr><td>${Formato.escapar(x.fecha)}</td><td>${x.pagos}</td><td>${Formato.pesos(x.total)}</td></tr>`).join('') || '<tr><td colspan="3" class="vacio">Sin pagos.</td></tr>'}
        </table></div>
        <h2 style="margin-top:1.2rem">Asistencia por día</h2><div class="tabla-scroll"><table>
          <tr><th>Fecha</th><th>Permitidos</th><th>Denegados</th></tr>
          ${a.por_dia.map((x) => `<tr><td>${Formato.escapar(x.fecha)}</td><td>${x.permitidos}</td><td>${x.denegados}</td></tr>`).join('') || '<tr><td colspan="3" class="vacio">Sin registros de ingreso.</td></tr>'}
        </table></div></div>
      </div>`;
  }
}
