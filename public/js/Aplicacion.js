// Arranque de la interfaz: sesión, menú por rol y navegación entre vistas.
import { Sesion } from './Sesion.js';
import { ClienteApi } from './ClienteApi.js';
import { VistaLogin } from './vistas/VistaLogin.js';
import { VistaReportes } from './vistas/VistaReportes.js';
import { VistaAcceso } from './vistas/VistaAcceso.js';
import { VistaMembresias } from './vistas/VistaMembresias.js';
import { VistaUsuarios } from './vistas/VistaUsuarios.js';
import { VistaClientes } from './vistas/VistaClientes.js';
import { VistaPlan } from './vistas/VistaPlan.js';
import { VistaRutina } from './vistas/VistaRutina.js';
import { VistaProgreso } from './vistas/VistaProgreso.js';

class Aplicacion {
  static MENUS = {
    administrador: [['Reportes', VistaReportes], ['Control de acceso', VistaAcceso],
      ['Membresías y pagos', VistaMembresias], ['Usuarios', VistaUsuarios]],
    entrenador: [['Clientes y rutinas', VistaClientes]],
    cliente: [['Mi plan', VistaPlan], ['Mi rutina', VistaRutina], ['Mi progreso', VistaProgreso]]
  };

  constructor(documento) {
    this.barra = documento.querySelector('#barra');
    this.menu = documento.querySelector('#menu');
    this.quien = documento.querySelector('#quien');
    this.aviso = documento.querySelector('#aviso');
    this.contenedor = documento.querySelector('#contenido');
    this.sesion = new Sesion();
    this.api = new ClienteApi(this.sesion, () => this.salir());
    documento.querySelector('#salir').onclick = () => this.salir();
  }

  iniciar() {
    const usuario = this.sesion.usuario;
    this.barra.hidden = !usuario;
    if (!usuario) return this.intentar(() => new VistaLogin(this).mostrar())();
    this.quien.textContent = `${usuario.nombre} · ${usuario.rol}`;
    const opciones = Aplicacion.MENUS[usuario.rol];
    this.menu.replaceChildren(...opciones.map(([titulo, ClaseVista]) => {
      const boton = document.createElement('button');
      boton.textContent = titulo;
      boton.onclick = () => this.ir(boton, ClaseVista);
      return boton;
    }));
    return this.ir(this.menu.firstElementChild, opciones[0][1]);
  }

  ir(boton, ClaseVista) {
    for (const otro of this.menu.children) otro.classList.toggle('activo', otro === boton);
    this.contenedor.innerHTML = '<p class="vacio">Cargando…</p>';
    return this.intentar(() => new ClaseVista(this).mostrar())();
  }

  salir() {
    this.sesion.cerrar();
    this.iniciar();
  }

  avisar(mensaje, error = false) {
    this.aviso.textContent = mensaje;
    this.aviso.className = 'ver' + (error ? ' error' : '');
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => (this.aviso.className = ''), 3500);
  }

  /** Envuelve una acción para mostrar sus errores en pantalla. */
  intentar(accion) {
    return async (...argumentos) => {
      try {
        await accion(...argumentos);
      } catch (error) {
        this.avisar(error.message, true);
      }
    };
  }
}

new Aplicacion(document).iniciar();
