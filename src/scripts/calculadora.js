import { calcular, euros, paraCampo, aEnlace, deEnlace, leerPersonas, MAX_PERSONAS } from '../lib/calculo.js';
import { vigente } from '../lib/ofertas.js';
import { cerrado, fecha, hoyMadrid } from '../lib/fechas.js';

const $ = (id) => document.getElementById(id);
const hoy = hoyMadrid();
// De cada parque se usa el precio que vale hoy: las ofertas con fecha límite dejan de contar al terminar.
const parques = JSON.parse($('datos-parques').textContent).map((p) => {
  const i = Math.max(0, p.tramos.findIndex((t) => vigente(t, hoy)));
  return { ...p, ...p.tramos[i], cambiado: i > 0 };
});
const CAMPOS = ['adultos', 'ninos', 'precioAdulto', 'precioNino', 'parking', 'comida', 'transporte', 'hotel'];
const formulario = $('calculadora');
const parque = () => parques.find((p) => p.id === $('parque').value) ?? parques[0];
const leer = () => ({ ...Object.fromEntries(CAMPOS.map((c) => [c, $(c).value])), conHotel: $('conHotel').checked });

const ponerPrecios = () => {
  const p = parque();
  $('precioAdulto').value = paraCampo(p.adulto);
  $('precioNino').value = paraCampo(p.nino);
  $('parking').value = paraCampo(p.parking);
};

function pintar() {
  const p = parque();
  const campos = leer();
  const r = calcular(campos);

  for (const c of CAMPOS) {
    // Un precio que falta y hace falta se pide junto a su campo.
    const falta = r.faltan.includes(c) && !r.errores[c];
    $(`${c}-error`).textContent = r.errores[c] ?? (falta ? 'Falta este precio. Escríbelo aquí.' : '');
    if (r.errores[c] || falta) $(c).setAttribute('aria-invalid', 'true');
    else $(c).removeAttribute('aria-invalid');
  }
  const nota = (valor, texto, origen = p.origen) => (valor == null ? '' : texto === paraCampo(valor) ? `desde ${euros(valor)} · ${origen}` : 'Precio puesto por ti');
  $('precioAdulto-nota').textContent = nota(p.adulto, campos.precioAdulto);
  $('precioNino-nota').textContent = [p.edades && `Niños ${p.edades}.`, nota(p.nino, campos.precioNino)].filter(Boolean).join(' ');
  const parkingGratis = p.parkingGratis && campos.parking.trim() === '';
  $('parking-nota').textContent = ['Total del día', parkingGratis ? `Gratuito · ${p.origenParking}` : nota(p.parking, campos.parking, p.origenParking)].filter(Boolean).join('. ');
  const cierra = cerrado(p, hoy);
  $('aviso-cierre').hidden = !cierra;
  $('aviso-cierre').textContent = cierra ? `Cerrado por temporada. Abre el ${fecha(p.reapertura)}.` : '';
  $('caja-hotel').hidden = !campos.conHotel;
  const atajo = $('usar-adulto');
  atajo.hidden = !(r.faltan.includes('precioNino') && campos.precioNino.trim() === '' && !r.errores.precioAdulto && campos.precioAdulto.trim());
  atajo.textContent = `Usar el de adulto (${campos.precioAdulto} €) de momento`;

  $('r-parque').textContent = p.nombre;
  const mensaje = { ok: () => euros(r.total), 'sin-personas': () => 'Añade al menos una persona', incompleto: () => (Object.keys(r.errores).length ? 'Revisa los datos marcados' : r.faltan.length > 1 ? 'Faltan precios' : 'Falta un precio') }[r.estado]();
  $('r-total').textContent = mensaje;
  $('r-total').classList.toggle('aviso', r.estado !== 'ok');
  $('r-persona').textContent = r.estado === 'ok' ? `${euros(r.porPersona)} por persona` : '';
  $('f-total').textContent = mensaje;
  // Si falta algo, la barra del móvil lleva directamente al campo que hay que rellenar.
  const pendiente = CAMPOS.find((c) => r.errores[c] || r.faltan.includes(c)) ?? (r.estado === 'sin-personas' ? 'adultos' : null);
  $('fija').dataset.ir = pendiente ?? '';
  $('f-accion').textContent = pendiente ? 'Ir al campo' : 'Ver desglose';

  $('r-lineas').replaceChildren(...r.lineas.map((l) => {
    const fila = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = l.nombre;
    if (l.importe && l.cantidad > 1) {
      const s = document.createElement('span');
      s.textContent = `${l.cantidad} × ${euros(l.unidad)}`;
      dt.append(s);
    }
    if (l.falta) { dd.textContent = 'Falta'; dd.className = 'falta'; }
    else if (l.importe === null && l.id === 'parking' && parkingGratis) { dd.textContent = 'Gratuito'; dd.className = 'sin'; }
    else if (l.importe === null) { dd.textContent = 'Sin incluir'; dd.className = 'sin'; }
    else if (l.importe === 0) { dd.textContent = 'Sin coste, según tú'; dd.className = 'sin'; }
    else dd.textContent = euros(l.importe / 100);
    fila.append(dt, dd);
    return fila;
  }));
  $('r-origen').textContent = p.origen
    ? `Precios «desde» orientativos. Entradas: ${p.origen}.${p.origenParking ? ` Parking: ${p.origenParking}.` : ''} Los que cambies tú sustituyen a esos.`
    : 'De este parque no tenemos precio todavía. Consultar en la web oficial.';

  const boton = $('r-entradas');
  boton.href = p.afiliado ?? p.web;
  boton.rel = p.afiliado ? 'sponsored noopener' : 'noopener';
  boton.textContent = p.vendedor ? `Comprar en ${p.vendedor}` : `Ir a la web oficial de ${p.nombre}`;
  $('r-aviso').hidden = !p.afiliado;
  $('r-compartido').textContent = '';
  $('r-enlace').hidden = true;
  // En la ficha de un parque, el comparador usa el mismo grupo.
  document.dispatchEvent(new CustomEvent('grupo', { detail: { adultos: campos.adultos, ninos: campos.ninos } }));
}

document.addEventListener('grupo', ({ detail }) => {
  if ($('adultos').value === detail.adultos && $('ninos').value === detail.ninos) return;
  $('adultos').value = detail.adultos;
  $('ninos').value = detail.ninos;
  pintar();
});

function abrirEnlace() {
  const guardado = deEnlace(location.hash);
  if (!guardado || !parques.some((p) => p.id === guardado.parque)) return false;
  $('parque').value = guardado.parque;
  for (const c of CAMPOS) $(c).value = guardado.campos[c] ?? '';
  $('conHotel').checked = guardado.campos.conHotel;
  pintar();
  $('resultado').scrollIntoView({ block: 'center' });
  return true;
}

function elegirParque(id) {
  $('parque').value = id;
  ponerPrecios();
  pintar();
}

formulario.addEventListener('submit', (e) => e.preventDefault());
formulario.addEventListener('input', (e) => { if (e.target.id === 'parque') ponerPrecios(); if (e.target.id !== 'r-enlace') pintar(); });
formulario.addEventListener('click', (e) => {
  const b = e.target.closest('[data-suma]');
  if (!b) return;
  const campo = $(b.dataset.de);
  campo.value = Math.min(MAX_PERSONAS, Math.max(0, leerPersonas(campo.value).valor + Number(b.dataset.suma)));
  pintar();
});
$('fija').addEventListener('click', (e) => {
  const campo = $(e.currentTarget.dataset.ir);
  if (!campo) return;
  e.preventDefault();
  campo.focus();
});
$('usar-adulto').addEventListener('click', () => { $('precioNino').value = $('precioAdulto').value; pintar(); $('precioNino').focus(); });

$('compartir').addEventListener('click', async () => {
  const url = location.href.split(/[?#]/)[0] + aEnlace($('parque').value, leer());
  const tactil = matchMedia('(pointer: coarse)').matches;
  if (tactil && navigator.share) {
    try { await navigator.share({ title: `Nuestro día en ${parque().nombre}`, url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(url);
    $('r-compartido').textContent = 'Enlace copiado. Pégalo donde quieras.';
  } catch {
    $('r-enlace').value = url;
    $('r-enlace').hidden = false;
    $('r-enlace').select();
    $('r-compartido').textContent = 'Copia este enlace:';
  }
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-calcular]');
  if (!b) return;
  elegirParque(b.dataset.calcular);
  formulario.scrollIntoView();
  $('parque').focus({ preventScroll: true });
});
addEventListener('hashchange', abrirEnlace);

// La barra fija del móvil solo aparece mientras se rellena el formulario y el tique no se ve.
const vistos = { datos: false, tique: false };
const vigia = new IntersectionObserver((es) => {
  for (const e of es) vistos[e.target.id === 'resultado' ? 'tique' : 'datos'] = e.isIntersecting;
  $('fija').hidden = !vistos.datos || vistos.tique;
}, { rootMargin: '0px 0px -70px' });
vigia.observe($('resultado'));
vigia.observe(formulario.querySelector('.datos'));

// La portada abre la calculadora con ?parque=...&adultos=...&ninos=...
const pedido = new URLSearchParams(location.search);
if (!location.hash) {
  const elegido = parques.some((p) => p.id === pedido.get('parque'));
  if (elegido) $('parque').value = pedido.get('parque');
  for (const c of ['adultos', 'ninos']) if (pedido.has(c)) $(c).value = pedido.get(c).slice(0, 3);
  if (elegido || parque().cambiado) ponerPrecios();
}
if (!abrirEnlace()) pintar();
