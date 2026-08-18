/* app.js — Estado, navegación y lógica del prototipo Zip Car.
   Un único objeto `estado` sostiene todo el recorrido: sin él las pantallas se
   contradicen entre sí, que es el defecto típico de un prototipo hecho a trozos. */

/* ====================== ESTADO ====================== */
const estado = {
  idioma: 'es',
  moneda: 'USD',
  pantalla: 'inicio',
  usuario: null,          // { nombre, correo, licencia, estudiante, plan }
  zipcard: null,          // { numero, estado: 'solicitada' | 'activa' }
  autoSeleccionado: null, // id del auto que se está reservando
  reserva: null,          // cálculo en curso, antes de pagar
  rentas: [],             // rentas confirmadas
  reportes: []            // novedades e incidentes enviados
};

/* ====================== AYUDAS ====================== */

/** Texto de interfaz en el idioma activo. */
function t(clave) {
  return TEXTOS[estado.idioma][clave] || clave;
}

/** Etiqueta de dato (plan, zona, tipo de auto) en el idioma activo. */
function etiqueta(clave) {
  return ETIQUETAS[estado.idioma][clave] || clave;
}

/** Convierte un importe en USD a la moneda activa y lo formatea.
    Todo importe visible pasa por aquí: es lo que hace real el multimoneda. */
function moneda(importeUsd) {
  const m = MONEDAS[estado.moneda];
  const valor = importeUsd * m.tasa;
  const formateado = valor.toLocaleString(estado.idioma === 'es' ? 'es-CO' : 'en-US', {
    minimumFractionDigits: m.decimales,
    maximumFractionDigits: m.decimales
  });
  return m.simbolo + formateado;
}

function buscarAuto(id) {
  return AUTOS.find(a => a.id === id);
}

function planDelUsuario() {
  if (!estado.usuario) return null;
  return PLANES.find(p => p.id === estado.usuario.plan);
}

function fechaISO(fecha) {
  return fecha.toISOString().slice(0, 10);
}

function fechaHoraISO(fecha) {
  const desfase = fecha.getTimezoneOffset() * 60000;
  return new Date(fecha.getTime() - desfase).toISOString().slice(0, 16);
}

/** Días de renta entre dos fechas; nunca menos de uno. */
function calcularDias(inicio, fin) {
  const ms = new Date(fin) - new Date(inicio);
  return Math.max(1, Math.round(ms / 86400000));
}

/** Reserva completa a partir del auto, las fechas y el plan del usuario. */
function calcularReserva(auto, inicio, fin) {
  const dias = calcularDias(inicio, fin);
  const subtotal = auto.tarifaDia * dias;
  const plan = planDelUsuario();
  const tasaDescuento = plan ? plan.descuento : 0;
  const descuento = subtotal * tasaDescuento;
  return {
    autoId: auto.id, inicio, fin, dias,
    subtotal, descuento, tasaDescuento,
    total: subtotal - descuento
  };
}

/** Horas de retraso, redondeando hacia arriba: el enunciado cobra
    "por cada hora de retardo o fracción". */
function horasDeRetraso(finPrevisto, devolucionReal) {
  const ms = new Date(devolucionReal) - new Date(finPrevisto + 'T23:59');
  if (ms <= 0) return 0;
  return Math.ceil(ms / 3600000);
}

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

/* ====================== NAVEGACIÓN ====================== */

function irA(pantalla) {
  estado.pantalla = pantalla;
  if (location.hash.slice(1) !== pantalla) location.hash = pantalla;
  render();
  window.scrollTo(0, 0);
}

/** Pantallas que exigen cuenta creada. */
const REQUIEREN_CUENTA = ['mis-rentas', 'zipcard', 'reportar', 'detalle', 'pago'];

function render() {
  // textos estáticos marcados con data-texto
  document.querySelectorAll('[data-texto]').forEach(el => {
    el.textContent = t(el.dataset.texto);
  });
  document.documentElement.lang = estado.idioma;

  // pestaña activa
  document.querySelectorAll('.navegacion button').forEach(b => {
    b.classList.toggle('activo', b.dataset.ir === estado.pantalla);
  });

  // muro de cuenta
  let destino = estado.pantalla;
  if (REQUIEREN_CUENTA.includes(destino) && !estado.usuario) {
    pintar(destino, `
      <h1>${t('sinCuenta')}</h1>
      <div class="acciones">
        <button class="boton" data-ir="crear-cuenta">${t('irACrear')}</button>
      </div>`);
    mostrar(destino);
    return;
  }

  const pintores = {
    'inicio': pintarInicio,
    'crear-cuenta': pintarCrearCuenta,
    'planes': pintarPlanes,
    'explorar': pintarExplorar,
    'detalle': pintarDetalle,
    'pago': pintarPago,
    'mis-rentas': pintarMisRentas,
    'zipcard': pintarZipcard,
    'reportar': pintarReportar
  };
  (pintores[destino] || pintarInicio)();
  mostrar(destino);
}

function mostrar(id) {
  document.querySelectorAll('.pantalla').forEach(s => {
    s.classList.toggle('visible', s.id === id);
  });
}

function pintar(id, html) {
  document.getElementById(id).innerHTML = html;
}

/* ====================== PANTALLAS ====================== */

/* --- Inicio --------------------------------------------------------------- */
function pintarInicio() {
  pintar('inicio', `
    <div class="portada">
      <h1>${t('heroTitulo')}</h1>
      <p class="bajada">${t('heroBajada')}</p>
      <div class="acciones">
        <button class="boton claro" data-ir="crear-cuenta">${t('heroBoton')}</button>
        <button class="boton secundario" data-ir="planes">${t('heroBoton2')}</button>
      </div>
    </div>
    <h2>${t('pasosTitulo')}</h2>
    <div class="pasos">
      <div class="paso"><div class="numero">1</div><strong>${t('paso1')}</strong><span>${t('paso1d')}</span></div>
      <div class="paso"><div class="numero">2</div><strong>${t('paso2')}</strong><span>${t('paso2d')}</span></div>
      <div class="paso"><div class="numero">3</div><strong>${t('paso3')}</strong><span>${t('paso3d')}</span></div>
    </div>`);
}

/* --- Crear cuenta (RF1) + verificar licencia (RF4) + ZipCard (RF5) -------- */
function pintarCrearCuenta() {
  if (estado.usuario) {
    pintar('crear-cuenta', `
      <h1>${t('cuentaTitulo')}</h1>
      <div class="aviso ok">${t('verificadaOk')}</div>
      <div class="aviso info">${t('zipcardEnCamino')}</div>
      <div class="acciones">
        <button class="boton" data-ir="explorar">${t('navExplorar')}</button>
        <button class="boton claro" data-ir="zipcard">${t('navZipcard')}</button>
      </div>`);
    return;
  }

  const opcionesPlan = PLANES.map(p =>
    `<option value="${p.id}">${etiqueta(p.id)} — ${moneda(p.cuotaMensual)} ${t('porMes')}</option>`
  ).join('');

  pintar('crear-cuenta', `
    <h1>${t('cuentaTitulo')}</h1>
    <p class="bajada">${t('cuentaBajada')}</p>
    <form class="formulario" id="form-cuenta">
      <div class="campo">
        <label for="c-nombre">${t('campoNombre')}</label>
        <input type="text" id="c-nombre" required>
      </div>
      <div class="campo">
        <label for="c-correo">${t('campoCorreo')}</label>
        <input type="email" id="c-correo" required>
      </div>
      <div class="campo">
        <label for="c-licencia">${t('campoLicencia')}</label>
        <input type="text" id="c-licencia" required placeholder="LIC-000000">
      </div>
      <div class="campo en-linea">
        <input type="checkbox" id="c-estudiante">
        <label for="c-estudiante">${t('campoEstudiante')}</label>
      </div>
      <div class="campo">
        <label for="c-plan">${t('campoPlan')}</label>
        <select id="c-plan">${opcionesPlan}</select>
      </div>
      <div id="c-mensaje"></div>
      <button type="submit" class="boton">${t('botonVerificar')}</button>
    </form>`);

  document.getElementById('form-cuenta').addEventListener('submit', ev => {
    ev.preventDefault();
    const licencia = document.getElementById('c-licencia').value.trim();
    const mensaje = document.getElementById('c-mensaje');

    // Verificación en línea de la licencia (RF4): aquí se simula la llamada
    // al servicio externo de tránsito, que en el modelo es una entidad aparte.
    mensaje.innerHTML = `<div class="aviso externo">${t('verificando')}</div>`;

    setTimeout(() => {
      if (licencia.length < 6) {
        mensaje.innerHTML = `<div class="aviso error">${t('verificadaMal')}</div>`;
        return;
      }
      estado.usuario = {
        nombre: document.getElementById('c-nombre').value.trim(),
        correo: document.getElementById('c-correo').value.trim(),
        licencia: licencia,
        estudiante: document.getElementById('c-estudiante').checked,
        plan: document.getElementById('c-plan').value
      };
      // La ZipCard se emite al aprobarse la cuenta (RF5)
      estado.zipcard = { numero: generarNumeroZipcard(), estado: 'solicitada' };
      render();
    }, 900);
  });
}

function generarNumeroZipcard() {
  let numero = '';
  for (let i = 0; i < 4; i++) {
    numero += Math.floor(1000 + Math.random() * 9000);
    if (i < 3) numero += ' ';
  }
  return numero;
}

/* --- Planes de renta (RF2) ------------------------------------------------ */
function pintarPlanes() {
  const actual = estado.usuario ? estado.usuario.plan : null;

  const tarjetas = PLANES.map(p => {
    const esActual = p.id === actual;
    const descuento = p.descuento > 0
      ? `${Math.round(p.descuento * 100)}% ${t('conDescuento')}`
      : t('sinDescuento');
    return `
      <div class="tarjeta ${esActual ? 'destacada' : ''}">
        <h3>${etiqueta(p.id)}</h3>
        <div class="precio">${moneda(p.cuotaMensual)} <small>${t('porMes')}</small></div>
        <ul class="lista-limpia"><li>${descuento}</li></ul>
        <button class="boton ${esActual ? 'claro' : ''}" data-plan="${p.id}" ${esActual ? 'disabled' : ''}>
          ${esActual ? t('planActual') : t('elegirPlan')}
        </button>
      </div>`;
  }).join('');

  pintar('planes', `
    <h1>${t('planesTitulo')}</h1>
    <p class="bajada">${t('planesBajada')}</p>
    <div class="rejilla">${tarjetas}</div>`);

  document.querySelectorAll('#planes [data-plan]').forEach(boton => {
    boton.addEventListener('click', () => {
      if (!estado.usuario) { irA('crear-cuenta'); return; }
      estado.usuario.plan = boton.dataset.plan;
      render();
    });
  });
}

/* --- Explorar autos y precios (RF3) --------------------------------------- */
function pintarExplorar() {
  const zonaSel = (document.getElementById('f-zona') || {}).value || 'todos';
  const tipoSel = (document.getElementById('f-tipo') || {}).value || 'todos';

  const tipos = [...new Set(AUTOS.map(a => a.tipo))];
  const opcZona = ['todos', ...PARQUEADEROS].map(z =>
    `<option value="${z}" ${z === zonaSel ? 'selected' : ''}>${z === 'todos' ? t('filtroTodos') : etiqueta(z)}</option>`
  ).join('');
  const opcTipo = ['todos', ...tipos].map(x =>
    `<option value="${x}" ${x === tipoSel ? 'selected' : ''}>${x === 'todos' ? t('filtroTodos') : etiqueta(x)}</option>`
  ).join('');

  const visibles = AUTOS.filter(a =>
    (zonaSel === 'todos' || a.parqueadero === zonaSel) &&
    (tipoSel === 'todos' || a.tipo === tipoSel)
  );

  const tarjetas = visibles.map(a => `
    <div class="tarjeta">
      <h3>${a.modelo}</h3>
      <div class="meta">${a.id} · ${etiqueta(a.tipo)} · ${etiqueta(a.parqueadero)}</div>
      <div class="precio">${moneda(a.tarifaDia)} <small>${t('porDia')}</small></div>
      <div class="combustible">
        <span>${t('combustible')}</span>
        <span class="barra-nivel"><span class="nivel ${a.combustible < 50 ? 'bajo' : ''}" style="width:${a.combustible}%"></span></span>
        <span>${a.combustible}%</span>
      </div>
      <div class="acciones">
        <button class="boton" data-auto="${a.id}">${t('verDetalle')}</button>
      </div>
    </div>`).join('');

  pintar('explorar', `
    <h1>${t('explorarTitulo')}</h1>
    <div class="filtros">
      <div class="campo"><label for="f-zona">${t('filtroZona')}</label><select id="f-zona">${opcZona}</select></div>
      <div class="campo"><label for="f-tipo">${t('filtroTipo')}</label><select id="f-tipo">${opcTipo}</select></div>
    </div>
    <div class="rejilla">${tarjetas || `<p class="vacio">—</p>`}</div>`);

  document.getElementById('f-zona').addEventListener('change', pintarExplorar);
  document.getElementById('f-tipo').addEventListener('change', pintarExplorar);
  document.querySelectorAll('#explorar [data-auto]').forEach(boton => {
    boton.addEventListener('click', () => {
      estado.autoSeleccionado = boton.dataset.auto;
      irA('detalle');
    });
  });
}

/* --- Detalle y reserva ---------------------------------------------------- */
function pintarDetalle() {
  const auto = buscarAuto(estado.autoSeleccionado);
  if (!auto) { irA('explorar'); return; }

  const hoy = new Date();
  const dentroDeTres = new Date(hoy.getTime() + 3 * 86400000);
  const inicioPorDefecto = estado.reserva ? estado.reserva.inicio : fechaISO(hoy);
  const finPorDefecto = estado.reserva ? estado.reserva.fin : fechaISO(dentroDeTres);

  pintar('detalle', `
    <h1>${auto.modelo}</h1>
    <p class="bajada">${auto.id} · ${etiqueta(auto.tipo)} · ${etiqueta(auto.parqueadero)}</p>
    <div class="formulario">
      <div class="fila">
        <div class="campo">
          <label for="d-inicio">${t('fechaInicio')}</label>
          <input type="date" id="d-inicio" value="${inicioPorDefecto}">
        </div>
        <div class="campo">
          <label for="d-fin">${t('fechaFin')}</label>
          <input type="date" id="d-fin" value="${finPorDefecto}">
        </div>
      </div>
      <div id="d-resumen"></div>
      <div class="acciones">
        <button class="boton" id="d-reservar">${t('botonReservar')}</button>
        <button class="boton claro" data-ir="explorar">${t('navExplorar')}</button>
      </div>
    </div>
    <h2>${t('politicas')}</h2>
    <ul class="lista-limpia">
      <li>${t('politica1')}</li>
      <li>${t('politica2')}</li>
      <li>${t('politica3')}</li>
    </ul>`);

  function refrescarResumen() {
    const inicio = document.getElementById('d-inicio').value;
    const fin = document.getElementById('d-fin').value;
    const r = calcularReserva(auto, inicio, fin);
    estado.reserva = r;
    const lineaDescuento = r.descuento > 0
      ? `<div class="linea descuento"><span>${t('descuentoPlan')} (${Math.round(r.tasaDescuento * 100)}%)</span><span>− ${moneda(r.descuento)}</span></div>`
      : '';
    document.getElementById('d-resumen').innerHTML = `
      <div class="resumen">
        <div class="linea"><span>${moneda(auto.tarifaDia)} × ${r.dias} ${t('dias')}</span><span>${moneda(r.subtotal)}</span></div>
        ${lineaDescuento}
        <div class="linea total"><span>${t('total')}</span><span>${moneda(r.total)}</span></div>
      </div>`;
  }

  document.getElementById('d-inicio').addEventListener('change', refrescarResumen);
  document.getElementById('d-fin').addEventListener('change', refrescarResumen);
  document.getElementById('d-reservar').addEventListener('click', () => irA('pago'));
  refrescarResumen();
}

/* --- Pago por pasarela externa -------------------------------------------- */
function pintarPago() {
  const r = estado.reserva;
  if (!r) { irA('explorar'); return; }
  const auto = buscarAuto(r.autoId);

  pintar('pago', `
    <h1>${t('pagoTitulo')}</h1>
    <p class="bajada">${t('pagoBajada')}</p>
    <div class="resumen" style="max-width:520px;margin-bottom:1.25rem">
      <div class="linea"><span>${auto.modelo} · ${r.dias} ${t('dias')}</span><span>${moneda(r.subtotal)}</span></div>
      ${r.descuento > 0 ? `<div class="linea descuento"><span>${t('descuentoPlan')}</span><span>− ${moneda(r.descuento)}</span></div>` : ''}
      <div class="linea total"><span>${t('total')}</span><span>${moneda(r.total)}</span></div>
    </div>
    <form class="formulario" id="form-pago">
      <div class="campo">
        <label for="p-tarjeta">${t('pagoTarjeta')}</label>
        <input type="text" id="p-tarjeta" required placeholder="4111 1111 1111 1111">
      </div>
      <div class="fila">
        <div class="campo"><label for="p-vence">${t('pagoVence')}</label><input type="text" id="p-vence" required placeholder="MM/AA"></div>
        <div class="campo"><label for="p-cvv">${t('pagoCvv')}</label><input type="text" id="p-cvv" required placeholder="123"></div>
      </div>
      <div id="p-mensaje"></div>
      <button type="submit" class="boton">${t('pagoBoton')} ${moneda(r.total)}</button>
    </form>`);

  document.getElementById('form-pago').addEventListener('submit', ev => {
    ev.preventDefault();
    const mensaje = document.getElementById('p-mensaje');
    mensaje.innerHTML = `<div class="aviso externo">${t('pagoProcesando')}</div>`;

    setTimeout(() => {
      estado.rentas.unshift({
        id: 'R-' + (1000 + estado.rentas.length + 1),
        autoId: r.autoId, inicio: r.inicio, fin: r.fin,
        dias: r.dias, total: r.total,
        estado: 'activa', devolucion: null
      });
      if (estado.zipcard && estado.zipcard.estado === 'solicitada') {
        estado.zipcard.estado = 'activa';
      }
      estado.reserva = null;
      irA('mis-rentas');
    }, 1100);
  });
}

/* --- Mis rentas y devolución (RF8) ---------------------------------------- */
function pintarMisRentas() {
  if (estado.rentas.length === 0) {
    pintar('mis-rentas', `
      <h1>${t('rentasTitulo')}</h1>
      <p class="vacio">${t('sinRentas')}</p>
      <div class="acciones"><button class="boton" data-ir="explorar">${t('navExplorar')}</button></div>`);
    return;
  }

  const opcionesParqueadero = PARQUEADEROS
    .map(p => `<option value="${p}">${etiqueta(p)}</option>`).join('');

  const tarjetas = estado.rentas.map(renta => {
    const auto = buscarAuto(renta.autoId);
    if (renta.estado === 'cerrada') {
      const d = renta.devolucion;
      return `
        <div class="tarjeta">
          <h3>${auto.modelo} <span class="pastilla cerrada">${t('cerrada')}</span></h3>
          <div class="meta">${renta.id} · ${renta.inicio} → ${renta.fin}</div>
          <div class="resumen">
            <div class="linea"><span>${t('total')}</span><span>${moneda(renta.total)}</span></div>
            ${d.horasRetraso > 0
              ? `<div class="linea recargo"><span>${t('cargoRetraso')} (${d.horasRetraso} h)</span><span>+ ${moneda(d.cargo)}</span></div>`
              : ''}
            <div class="linea total"><span>${t('totalFinal')}</span><span>${moneda(renta.total + d.cargo)}</span></div>
          </div>
          <p class="meta" style="margin-top:.75rem">${t('devuelto')} · ${etiqueta(d.parqueadero)}</p>
        </div>`;
    }
    return `
      <div class="tarjeta destacada">
        <h3>${auto.modelo} <span class="pastilla activa">${t('activa')}</span></h3>
        <div class="meta">${renta.id} · ${renta.inicio} → ${renta.fin}</div>
        <div class="resumen">
          <div class="linea"><span>${renta.dias} ${t('dias')}</span><span>${moneda(renta.total)}</span></div>
        </div>
        <div class="fila" style="margin-top:1rem">
          <div class="campo">
            <label>${t('devolverEn')}</label>
            <select data-parqueadero="${renta.id}">${opcionesParqueadero}</select>
          </div>
          <div class="campo">
            <label>${t('devolver')}</label>
            <input type="datetime-local" data-momento="${renta.id}" value="${renta.fin}T18:00">
          </div>
        </div>
        <div data-previo="${renta.id}"></div>
        <div class="acciones">
          <button class="boton" data-devolver="${renta.id}">${t('confirmarDevolucion')}</button>
        </div>
      </div>`;
  }).join('');

  pintar('mis-rentas', `<h1>${t('rentasTitulo')}</h1><div class="rejilla">${tarjetas}</div>`);

  // Previsualización del cargo por retraso mientras el usuario elige el momento
  document.querySelectorAll('#mis-rentas [data-momento]').forEach(input => {
    const id = input.dataset.momento;
    const renta = estado.rentas.find(r => r.id === id);
    const previo = document.querySelector(`[data-previo="${id}"]`);
    const refrescar = () => {
      const horas = horasDeRetraso(renta.fin, input.value);
      previo.innerHTML = horas > 0
        ? `<div class="aviso error">${t('horasRetraso')}: ${horas} · ${t('cargoRetraso')} ${moneda(horas * CARGO_HORA_RETRASO)}</div>`
        : '';
    };
    input.addEventListener('change', refrescar);
    refrescar();
  });

  document.querySelectorAll('#mis-rentas [data-devolver]').forEach(boton => {
    boton.addEventListener('click', () => {
      const id = boton.dataset.devolver;
      const renta = estado.rentas.find(r => r.id === id);
      const momento = document.querySelector(`[data-momento="${id}"]`).value;
      const parqueadero = document.querySelector(`[data-parqueadero="${id}"]`).value;
      const horas = horasDeRetraso(renta.fin, momento);
      renta.estado = 'cerrada';
      renta.devolucion = {
        momento, parqueadero,
        horasRetraso: horas,
        cargo: horas * CARGO_HORA_RETRASO
      };
      render();
    });
  });
}

/* --- ZipCard (RF5) -------------------------------------------------------- */
function pintarZipcard() {
  const z = estado.zipcard;
  const activa = z.estado === 'activa';

  pintar('zipcard', `
    <h1>${t('zipcardTitulo')}</h1>
    <p class="bajada">${t('zipcardBajada')}</p>
    <div class="zipcard">
      <div class="chip"></div>
      <div class="numero">${z.numero}</div>
      <div class="titular">${escaparHtml(estado.usuario.nombre || '—')}</div>
    </div>
    <p style="margin-top:1rem">
      ${t('zipcardEstado')}:
      <span class="pastilla ${activa ? 'activa' : 'solicitada'}">
        ${activa ? t('zipcardActiva') : t('zipcardSolicitada')}
      </span>
    </p>
    ${activa ? '' : `
      <div class="aviso info">${t('zipcardEnCamino')}</div>
      <div class="acciones"><button class="boton" id="z-activar">${t('zipcardActivar')}</button></div>`}`);

  const boton = document.getElementById('z-activar');
  if (boton) {
    boton.addEventListener('click', () => {
      estado.zipcard.estado = 'activa';
      render();
    });
  }
}

/* --- Reportar novedad (RF6) e incidente (RF7) ----------------------------- */
function pintarReportar() {
  const opcionesAuto = AUTOS.map(a =>
    `<option value="${a.id}">${a.id} — ${a.modelo}</option>`).join('');

  const previos = estado.reportes.length === 0 ? '' : `
    <h2>${t('reportesPrevios')}</h2>
    <div class="rejilla">
      ${estado.reportes.map(r => `
        <div class="tarjeta">
          <h3>${r.tipo === 'incidente' ? t('tipoIncidente') : t('tipoNovedad')}</h3>
          <div class="meta">${r.autoId}</div>
          <p>${escaparHtml(r.detalle)}</p>
        </div>`).join('')}
    </div>`;

  pintar('reportar', `
    <h1>${t('reportarTitulo')}</h1>
    <p class="bajada">${t('reportarBajada')}</p>
    <form class="formulario" id="form-reporte">
      <div class="campo">
        <label for="r-tipo">${t('tipoReporte')}</label>
        <select id="r-tipo">
          <option value="novedad">${t('tipoNovedad')}</option>
          <option value="incidente">${t('tipoIncidente')}</option>
        </select>
      </div>
      <div class="campo">
        <label for="r-auto">${t('reporteAuto')}</label>
        <select id="r-auto">${opcionesAuto}</select>
      </div>
      <div class="campo">
        <label for="r-detalle">${t('reporteDetalle')}</label>
        <textarea id="r-detalle" required></textarea>
      </div>
      <div id="r-mensaje"></div>
      <button type="submit" class="boton">${t('reporteBoton')}</button>
    </form>
    ${previos}`);

  document.getElementById('form-reporte').addEventListener('submit', ev => {
    ev.preventDefault();
    const tipo = document.getElementById('r-tipo').value;
    estado.reportes.unshift({
      tipo,
      autoId: document.getElementById('r-auto').value,
      detalle: document.getElementById('r-detalle').value.trim()
    });
    render();
    document.getElementById('r-mensaje').innerHTML =
      `<div class="aviso ok">${tipo === 'incidente' ? t('reporteOkIncidente') : t('reporteOkNovedad')}</div>`;
  });
}

/* ====================== ARRANQUE ====================== */

// Navegación delegada: cualquier elemento con data-ir cambia de pantalla.
document.addEventListener('click', ev => {
  const boton = ev.target.closest('[data-ir]');
  if (boton) irA(boton.dataset.ir);
});

document.getElementById('selector-idioma').addEventListener('change', ev => {
  estado.idioma = ev.target.value;
  render();
});

document.getElementById('selector-moneda').addEventListener('change', ev => {
  estado.moneda = ev.target.value;
  render();
});

// Enlace directo a una pantalla: index.html#explorar
window.addEventListener('hashchange', () => {
  const destino = location.hash.slice(1);
  if (destino && destino !== estado.pantalla) irA(destino);
});

/** Modo demostración: index.html?demo=1
    Precarga una cuenta verificada, la ZipCard activa y una renta en curso, para
    poder revisar cualquier pantalla sin recorrer todo el flujo. No forma parte
    del recorrido: es una comodidad para quien revisa. */
function sembrarDemo() {
  estado.usuario = {
    nombre: 'Samuel Vásquez', correo: 'samuel@ejemplo.com',
    licencia: 'LIC-884213', estudiante: true, plan: 'plus'
  };
  estado.zipcard = { numero: generarNumeroZipcard(), estado: 'activa' };
  const auto = AUTOS[1];
  const hoy = new Date();
  const fin = new Date(hoy.getTime() + 3 * 86400000);
  estado.autoSeleccionado = auto.id;
  const r = calcularReserva(auto, fechaISO(hoy), fechaISO(fin));
  estado.reserva = r;
  estado.rentas = [{
    id: 'R-1001', autoId: auto.id, inicio: r.inicio, fin: r.fin,
    dias: r.dias, total: r.total, estado: 'activa', devolucion: null
  }];
  estado.reportes = [{
    tipo: 'novedad', autoId: 'A-415',
    detalle: 'El nivel de combustible estaba por debajo de un cuarto de tanque al recoger el auto.'
  }];
}

const parametros = new URLSearchParams(location.search);
if (parametros.get('demo') === '1') sembrarDemo();
if (parametros.get('idioma')) estado.idioma = parametros.get('idioma');
if (parametros.get('moneda')) estado.moneda = parametros.get('moneda');
document.getElementById('selector-idioma').value = estado.idioma;
document.getElementById('selector-moneda').value = estado.moneda;

const inicial = location.hash.slice(1);
if (inicial) estado.pantalla = inicial;

render();
