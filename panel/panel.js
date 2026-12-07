import { EJEMPLO } from './ejemplo.js';

const datos = structuredClone(EJEMPLO);
const $ = id => document.getElementById(id);
const ancha = matchMedia('(min-width:960px)');
let abierta = null, ultimoFoco = null;

const NUM = ['ninguna', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const num = n => NUM[n] ?? String(n);
const reloj = m => { m = (m + 1440) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const pila = c => c.nombre.split(' ')[0];
const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const boton = (texto, alTocar, clase = '') => el('button', { type: 'button', textContent: texto, className: clase, onclick: alTocar });

function falta(c) {
  const m = c.vence - datos.ahora;
  if (m <= 0) return `La pre-reserva venció a las ${reloj(c.vence)}.`;
  const hs = Math.floor(m / 60), mi = m % 60;
  const t = [hs && `${hs} ${hs === 1 ? 'hora' : 'horas'}`, mi && `${mi} ${mi === 1 ? 'minuto' : 'minutos'}`].filter(Boolean).join(' y ');
  return `Guardada hasta las ${reloj(c.vence)}. Vence en ${t}.`;
}

// Estados: sin estado = pendiente; 'confirmada' y 'liberada' = falta avisarle; 'lista' = terminada.
const ESTADO = { confirmada: 'Confirmada. Falta avisarle.', liberada: 'Habitación liberada. Falta avisarle.' };

function dibujarItem(c) {
  const li = el('li', { className: 'item' + (c.estado === 'lista' ? ' hecha' : ''), id: 'c-' + c.id });
  const time = el('time', { textContent: reloj(c.min) });
  li.append(time, el('h3', { textContent: c.nombre, tabIndex: -1 }), el('p', { textContent: c.resumen }));
  const b = el('div', { className: 'botones' });
  if (c.estado === 'lista') {
    li.append(el('p', { className: 'estado', textContent: c.final }));
    if (c.tipo === 'responder') b.append(boton('Todavía no le contesté', () => cambiar(c, undefined)));
  }
  else if (c.estado) {
    li.append(el('p', { className: 'estado', textContent: ESTADO[c.estado] }));
    b.append(boton(`Avisarle a ${pila(c)} por WhatsApp`, () => escribir(c), 'si'), boton('Ya le avisé', () => terminar(c)));
  } else if (c.tipo === 'pre') {
    li.append(el('p', { textContent: c.sena }), el('p', { className: 'estado', textContent: falta(c) }));
    b.append(boton('Confirmar', () => confirmar(c), 'si'), boton('Liberar la habitación', () => liberar(c)));
  } else if (c.tipo === 'responder') {
    li.append(el('p', { className: 'estado', textContent: 'Espera que le contestes.' }));
    b.append(boton(`Escribirle a ${pila(c)}`, () => escribir(c), 'si'), boton('Ya le contesté', () => terminar(c)));
  }
  for (const x of b.children) x.setAttribute('aria-label', x.textContent.includes(pila(c)) ? x.textContent : `${x.textContent}, ${c.nombre}`);
  if (b.children.length) li.append(b);
  const ver = boton('Ver la charla', () => abrir(c), 'link');
  ver.dataset.ver = c.id; ver.setAttribute('aria-label', `Ver la charla con ${c.nombre}`);
  li.append(ver);
  return li;
}

function dibujar() {
  const orden = [...datos.consultas].sort((x, y) => x.min - y.min);
  const pend = orden.filter(c => c.tipo !== 'resuelta'), n = pend.filter(c => c.estado !== 'lista').length, t = orden.length;
  $('posada').textContent = datos.posada;
  const quienes = t === 1 ? 'Anoche escribió una persona.' : `Anoche escribieron ${num(t)} personas.`;
  $('frase').textContent = n
    ? `Buen día, ${datos.duena}. ${quienes} ${n === 1 ? 'Una te espera' : num(n)[0].toUpperCase() + num(n).slice(1) + ' te esperan'} a vos.`
    : `Listo, ${datos.duena}. No queda nadie esperándote.`;
  $('pendientes').replaceChildren(...pend.map(dibujarItem));
  $('resueltas').replaceChildren(...orden.filter(c => c.tipo === 'resuelta').map(dibujarItem));
  marcar();
}

function cambiar(c, estado) {
  c.estado = estado;
  const viejo = $('c-' + c.id);
  dibujar();
  // El tachado se ve pasar: se dibuja sin tachar y se tacha en el cuadro siguiente.
  const nuevo = $('c-' + c.id);
  if (estado === 'lista' && viejo) { nuevo.classList.remove('hecha'); nuevo.offsetWidth; nuevo.classList.add('hecha'); }
  (nuevo.querySelector('.botones button') ?? nuevo.querySelector('h3')).focus({ preventScroll: true });
}

function terminar(c) {
  c.final = c.estado === 'confirmada' ? 'Confirmada, y ya le avisaste.' : c.estado === 'liberada' ? 'Habitación liberada, y ya le avisaste.' : 'Ya le contestaste.';
  cambiar(c, 'lista');
}

function preguntar({ titulo, texto, cita, nota, botones }) {
  for (const [id, v] of [['dt', titulo], ['dp', texto], ['dq', cita], ['dn', nota]]) { $(id).textContent = v ?? ''; $(id).hidden = !v; }
  $('db').replaceChildren(...botones.map(([t, f, cl]) => boton(t, () => { $('dialogo').close(); f?.(); }, cl)));
  $('dialogo').showModal();
}

const confirmar = c => preguntar({
  titulo: `¿Confirmás a ${c.nombre}?`,
  texto: `Habitación ${c.habitacion}, ${c.estadia}. ${c.sena}`,
  nota: 'En el calendario queda ocupada. Después le avisás por WhatsApp.',
  botones: [['Confirmar', () => cambiar(c, 'confirmada'), 'si'], ['Todavía no']],
});

const liberar = c => preguntar({
  titulo: `¿${pila(c)} ya pagó la seña?`,
  texto: `Si liberás la habitación ${c.habitacion}, otra persona la puede reservar. Si no sabés si pagó, fijate antes en tu cuenta.`,
  botones: [['Ya pagó o no sé: dejarla guardada', null, 'si'], ['No pagó: liberar la habitación', () => cambiar(c, 'liberada')]],
});

function mensaje(c) {
  const hola = `Hola ${pila(c)}, soy ${datos.duena}, de ${datos.posada}.`;
  if (c.estado === 'confirmada') return `${hola} Te confirmo la habitación ${c.habitacion}, ${c.estadia}. El ingreso es desde las 14. ¡Los esperamos!`;
  if (c.estado === 'liberada') return `${hola} No pudimos mantener la pre-reserva de la habitación ${c.habitacion}, ${c.estadia}. Si todavía te interesa, escribime y vemos si hay lugar.`;
  return `${hola} Vi tu consulta de anoche y te contesto yo.`;
}

const escribir = c => preguntar({
  titulo: `Mensaje para ${pila(c)}`,
  texto: `En tu posada, acá se abre el WhatsApp de ${pila(c)} con este mensaje escrito. Lo podés cambiar antes de mandarlo.`,
  cita: mensaje(c),
  nota: 'Como esto es un ejemplo, no se manda nada.',
  botones: [['Hacer de cuenta que lo mandé', () => terminar(c), 'si'], ['Volver']],
});

// La charla: al lado en la compu, pantalla completa en el celular (el botón Atrás la cierra).
function mostrar(c) {
  abierta = c;
  $('quien').textContent = `La charla con ${c.nombre}`;
  $('mensajes').replaceChildren(...c.charla.map(([de, t]) => el('li', { className: de }, el('b', { textContent: de === 'h' ? pila(c) : 'El asistente' }), t)));
  $('charla').scrollTop = 0;
  marcar();
}
function marcar() {
  for (const b of document.querySelectorAll('[data-ver]')) ancha.matches ? b.setAttribute('aria-pressed', b.dataset.ver === abierta?.id) : b.removeAttribute('aria-pressed');
}
function pantalla(si) { document.body.classList.toggle('abierta', si); $('cuaderno').inert = si; }
function abrir(c) {
  mostrar(c);
  if (ancha.matches) return;
  ultimoFoco = c.id; history.pushState({ charla: true }, ''); pantalla(true); $('quien').focus();
}
addEventListener('popstate', () => { if (!document.body.classList.contains('abierta')) return; pantalla(false); document.querySelector(`[data-ver="${ultimoFoco}"]`)?.focus(); });
$('volver').onclick = () => history.back();
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('abierta')) history.back(); });
ancha.addEventListener('change', () => { if (document.body.classList.contains('abierta')) history.back(); marcar(); });

if (history.state?.charla) history.replaceState(null, '');
dibujar();
mostrar(datos.consultas.find(c => c.tipo !== 'resuelta') ?? datos.consultas[0]);
