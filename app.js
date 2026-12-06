/* Floristería Verde · la escena de la portada, el encargo y el estado de las tiendas */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const eur = n => `${n}\u00a0€`;
  const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Catálogo de floristeriasverde.com, precios publicados */
  const CAT = {
    'ramo-alegria': { n: 'Ramo Alegría', d: 'Gerberas', t: { S: 40, M: 50 } },
    'ramo-campestre': { n: 'Ramo Campestre', d: 'En los colores que quieras', t: { S: 40, M: 50, L: 60 } },
    'ramo-delicadeza': { n: 'Ramo Delicadeza', d: 'Rosas, lisianthus y alstroemerias', t: { S: 50, M: 60, L: 70 } },
    'ramo-esencia': { n: 'Ramo Esencia', d: 'Lirios y rosas', t: { S: 50, M: 60, L: 70 } },
    'ramo-amistad': { n: 'Ramo Amistad', d: 'Alstroemerias', t: { 'Único': 40 } },
    'ramo-amor': { n: 'Ramo Amor', d: '12 rosas, en el color que quieras', t: { '12 rosas': 60 }, rosas: true },
    'ramo-gusto-florista': { n: 'A gusto del florista', d: 'Tú dices color y tamaño', t: { S: 40, M: 50, L: 60 }, color: true },
    'centro-flores': { n: 'Centro de flores', d: 'Pinchado en esponja', t: { S: 60, M: 70, L: 80 } },
    'bombonera': { n: 'Bombonera', d: 'Arreglo en bombonera', t: { 'Único': 70 } },
    'cond-ramo-redondo': { n: 'Ramo redondo', d: 'En los colores que quieras', t: { 'Desde': 60 }, desde: true },
    'cond-ramo-tumbado': { n: 'Ramo tumbado', d: 'En los colores que quieras', t: { 'Desde': 80 }, desde: true },
    'cond-centro-una-cara': { n: 'Centro a una cara', d: 'En los colores que quieras', t: { 'Desde': 80 }, desde: true },
    'cond-corona-clasica': { n: 'Corona clásica', d: 'En los colores que quieras', t: { S: 180, M: 220, L: 250 } },
    'cond-corona-rosas': { n: 'Corona de rosas', d: 'En los colores que quieras', t: { 'Única': 300 } },
  };
  const RAMOS = ['ramo-alegria', 'ramo-campestre', 'ramo-delicadeza', 'ramo-esencia', 'ramo-amistad', 'ramo-amor', 'ramo-gusto-florista', 'centro-flores', 'bombonera'];
  const CONDOL = ['cond-ramo-redondo', 'cond-ramo-tumbado', 'cond-centro-una-cara', 'cond-corona-clasica', 'cond-corona-rosas'];

  const OCAS = {
    cumple: { t: 'Cumpleaños', sug: ['¡Feliz cumpleaños!', '¡Felicidades! Que cumplas muchos más.'] },
    tequiero: { t: 'Te quiero', sug: ['Te quiero.', 'Por todo lo que nos queda.'] },
    gracias: { t: 'Gracias', sug: ['Gracias por todo.', 'Gracias por estar siempre.'] },
    aniversario: { t: 'Aniversario', sug: ['Feliz aniversario.', 'Por muchos años más.'] },
    condolencias: { t: 'Condolencias', lista: CONDOL, sug: ['Con todo nuestro cariño.', 'Descanse en paz.', 'Siempre en nuestro recuerdo.'] },
    porque: { t: 'Porque sí', sug: ['Porque sí.', 'Para alegrarte el día.'] },
    boda: { t: 'Boda', boda: true },
  };

  /* Horarios (minutos desde las 0:00), hora de Madrid */
  const TIENDAS = {
    descubridores: { n: 'Descubridores', tel: '+34918035220', telTxt: '91 803 52 20', h: { 0: [[600, 810]], 1: [[570, 840], [1020, 1200]], 6: [[570, 840]] } },
    vinuelas: { n: 'Viñuelas', tel: '+34919287247', telTxt: '91 928 72 47', h: { 0: [], 1: [[600, 840], [1020, 1200]], 6: [[600, 810]] } },
  };
  const horasDe = (t, dow) => TIENDAS[t].h[dow] ?? TIENDAS[t].h[1];
  const WA = '34644269995';
  /* festivos nacionales y de la Comunidad de Madrid de las próximas semanas: cerrado para encargos */
  /* festivos nacionales y de la Comunidad de Madrid (lista verificada, la misma de arcoreflejo-demo): cerrado */
  const FESTIVOS = Object.fromEntries(['2026-03-21', '2026-04-02', '2026-04-03', '2026-05-01', '2026-05-02', '2026-06-24', '2026-08-15', '2026-10-12', '2026-11-02', '2026-12-07', '2026-12-08', '2026-12-25',
    '2027-01-01', '2027-01-06', '2027-03-19', '2027-03-25', '2027-03-26', '2027-05-01', '2027-08-16', '2027-10-12', '2027-11-01', '2027-12-06', '2027-12-08', '2027-12-25'].map(k => [k, 'festivo']));
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const iso = d => d.toISOString().slice(0, 10);
  function ahoraMadrid() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { fecha: new Date(Date.UTC(+p.year, +p.month - 1, +p.day)), min: (+p.hour % 24) * 60 + +p.minute };
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ================= Portada: el ramo del mostrador rota solo hasta el primer toque ================= */
  const MOSTR = { cumple: 'ramo-alegria', tequiero: 'ramo-amor', gracias: 'ramo-delicadeza', aniversario: 'ramo-esencia', condolencias: 'cond-ramo-redondo', porque: 'ramo-gusto-florista' };
  const ORDEN = Object.keys(MOSTR);
  function precioTxt(id) {
    const c = CAT[id]; const e = Object.entries(c.t);
    if (c.desde) return `Desde ${eur(e[0][1])}`;
    if (e.length === 1) return `${/^Únic/.test(e[0][0]) ? '' : e[0][0] + ' · '}${eur(e[0][1])}`;
    return e.map(([k, v]) => `${k} ${eur(v)}`).join(' · ');
  }
  let ocPortada = 'cumple';
  /* la escena: la placa (pared + mostrador) no cambia nunca; solo se cambia de ramo */
  const escena = $('#escena'), lienzo = $('#lienzo'), ESC = JSON.parse(escena.dataset.escena);
  function encuadrar() {
    const cw = escena.clientWidth, ch = escena.clientHeight; if (!cw || !ch) return;
    const ancho = cw >= 960;
    const abajo = ESC.base + 52;                       // un palmo de mostrador por delante de los tallos
    let s = Math.max(ch / (abajo - ESC.rotulo[0] + 44), ch / ESC.H);   // del rótulo al mostrador, sin dejar nunca una franja sin pared
    let W = ESC.W * s;
    if (W < cw) { s = cw / ESC.W; W = cw; }
    const top = Math.min(0, Math.max(ch - ESC.H * s, ch - abajo * s));
    const X = ancho ? (cw >= 1600 ? .71 : cw >= 1200 ? .72 : .74) : .54;   // el ramo, a la derecha: domina sin chocar con el titular
    let left = X * cw - ESC.eje * s;
    left = Math.min(0, Math.max(cw - W, left));
    lienzo.style.width = W + 'px'; lienzo.style.height = ESC.H * s + 'px';
    lienzo.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
      lienzo.style.left = '0px';
    /* la entrada escala la escena con origen en la base del ramo: el ramo es el ancla y la tienda se asienta alrededor */
    lienzo.style.transformOrigin = `${(ESC.eje * s).toFixed(1)}px ${(ESC.base * s).toFixed(1)}px`;
    escena.classList.add('encuadrada');
    $$('.capa__img').forEach(i => { i.sizes = Math.ceil(i.offsetWidth || W) + 'px'; });
    $$('.escena__item').forEach(i => { i.sizes = Math.ceil(i.offsetWidth || W * .17) + 'px'; });
    /* la etiqueta flota a la derecha del jarrón; si no cabe entera en la escena, al otro lado (nunca recortada ni encima del ramo) */
    const caja = escena.getBoundingClientRect();
    $$('.etiqueta').forEach(t => {
      if (!t.dataset.der) t.dataset.der = t.style.left;
      t.classList.remove('etiqueta--izq'); t.style.left = t.dataset.der;
      const ancho = t.querySelector('.etiqueta__caja').offsetWidth + 40, r = t.getBoundingClientRect();
      if (r.left + ancho > caja.right - 10) { t.classList.add('etiqueta--izq'); t.style.left = t.dataset.izq; }
      /* si tampoco cabe entera al otro lado, se acerca (el punto queda sobre el cristal, sigue señalando el jarrón) */
      t.style.marginLeft = ''; const cr = t.querySelector('.etiqueta__caja').getBoundingClientRect();
      const dx = Math.max(0, caja.left + 10 - cr.left) - Math.max(0, cr.right - (caja.right - 10)); if (dx) t.style.marginLeft = dx + 'px';
    });
    /* el titular llega hasta donde empieza el ramo, nunca lo pisa */
    if (ancho) { const h1 = $('.portada h1'); const izq = h1.getBoundingClientRect().left - escena.getBoundingClientRect().left;
      const ramo = X * cw + Math.max(0, left - (X * cw - ESC.eje * s)) - 340 * s;
      $('.portada').style.setProperty('--texto-max', Math.max(320, Math.min(760, ramo - izq - 40)) + 'px'); }
  }
  /* cada etiqueta espera a que su ramo esté cargado */
  $$('.escena__item').forEach(it => {
    const marca = () => { const t = $(`.etiqueta[data-m="${it.dataset.m}"]`); if (t) t.classList.add('cargada'); };
    if (it.complete && it.naturalWidth) marca(); else it.addEventListener('load', marca, { once: true });
  });
  encuadrar();
  if ('ResizeObserver' in window) new ResizeObserver(encuadrar).observe(escena); else addEventListener('resize', encuadrar);
  /* si alguien toca una ocasión (o rota el ramo) durante la entrada, la entrada se da por terminada: nunca dos ramos a la vez */
  const acabarEntrada = () => document.documentElement.classList.remove('entra', 'va-t', 'va-e', 'tarde', 'cruda');
  function ponerMostrador(oc) {
    ocPortada = oc;
    $$('.escena__item, .etiqueta').forEach(p => p.classList.toggle('es-activo', p.dataset.m === oc));
    $$('.etiqueta').forEach(t => t.setAttribute('aria-hidden', t.dataset.m === oc ? 'false' : 'true'));
    const r = $(`input[name="ocasion-portada"][value="${oc}"]`); if (r) r.checked = true;
  }
  const rot = { reloj: null, parado: false, encima: false, foco: false, fuera: false };
  function programar() {
    clearTimeout(rot.reloj); rot.reloj = null;
    if (rot.parado || rot.encima || rot.foco || rot.fuera || document.hidden || reducido()) return;
    if (document.documentElement.classList.contains('entra')) return;   // el primer ramo se ve sus 3 s enteros después de la entrada
    rot.reloj = setTimeout(() => { ponerMostrador(ORDEN[(ORDEN.indexOf(ocPortada) + 1) % ORDEN.length]); programar(); }, 3000);
  }
  function parar() { rot.parado = true; clearTimeout(rot.reloj); rot.reloj = null; }
  const zonaPortada = $('.portada');
  /* pausa mientras el ratón está sobre las ocasiones o sobre el ramo (no sobre toda la pared) */
  const encima = e => { if (e.pointerType === 'mouse') { rot.encima = true; programar(); } };
  const fuera = e => { if (e.pointerType === 'mouse') { rot.encima = false; programar(); } };
  $('.portada .ocasiones').addEventListener('pointerenter', encima);
  $('.portada .ocasiones').addEventListener('pointerleave', fuera);
  $$('.escena__item').forEach(it => { it.addEventListener('pointerenter', encima); it.addEventListener('pointerleave', fuera); it.addEventListener('pointerdown', parar); });
  zonaPortada.addEventListener('focusin', () => { rot.foco = true; programar(); });
  zonaPortada.addEventListener('focusout', () => { rot.foco = false; programar(); });
  $('.portada .ocasiones').addEventListener('pointerdown', parar);
  $('.portada .ocasiones').addEventListener('keydown', parar);
  $$('input[name="ocasion-portada"]').forEach(r => {
    r.addEventListener('pointerdown', parar);
    r.addEventListener('keydown', parar);
    r.addEventListener('change', () => { parar(); acabarEntrada(); ponerMostrador(r.value); });
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { rot.fuera = !e.isIntersecting; programar(); }, { threshold: .25 }).observe(escena);
  document.addEventListener('visibilitychange', programar);
  document.addEventListener('entrada-fin', programar);
  addEventListener('load', () => $$('.escena__item').forEach(i => { i.loading = 'eager'; }));

  /* «Encargar este ramo»: el ramo que se ve pasa al encargo (lo que rota solo nunca escribe en él) */
  $('#btn-portada').addEventListener('click', () => { parar(); elegirOcasion(ocPortada); elegirRamo(MOSTR[ocPortada]); });

  /* ================= El encargo ================= */
  const st = { ocasion: null, ramo: null, tam: null, rosas: 0, entrega: null, dia: null, franja: null };
  const lista = () => (st.ocasion && OCAS[st.ocasion].lista) || RAMOS;
  const esBoda = () => st.ocasion === 'boda';
  const envio = () => st.entrega === 'casa' || st.entrega === 'tanatorio';

  /* Paso 1 · ocasión: no toca el ramo salvo que deje de estar en la lista */
  function elegirOcasion(oc) {
    const tj = $('#tarjeta'); const todas = Object.values(OCAS).flatMap(o => o.sug || []).concat(['Con cariño.', 'Para ti.']);
    if (todas.includes(tj.value.trim()) && !(OCAS[oc].sug || []).includes(tj.value.trim())) tj.value = '';
    st.ocasion = oc;
    $$('input[name="ocasion"]').forEach(r => { r.checked = r.value === oc; });
    if (st.ramo && !lista().includes(st.ramo)) { st.ramo = null; st.tam = null; st.rosas = 0; }
    if (esBoda() && envio()) st.entrega = null;
    pintarCatalogo(); pintarEntrega(); pintarSugerencias(); refrescar();
  }
  $$('input[name="ocasion"]').forEach(r => r.addEventListener('change', () => elegirOcasion(r.value)));

  /* Paso 2 · el ramo: lo elegido (o lo señalado) se ve grande en la vitrina */
  const vitrina = { id: null, reloj: null };
  function mostrar(id) {
    if (!id || vitrina.id === id) return;
    vitrina.id = id; const c = CAT[id]; const img = $('#vitrina-img');
    const src = `img/catalogo/${id}-720.webp?v=16`, set = `img/catalogo/${id}-720.webp?v=16 720w, img/catalogo/${id}-1000.webp?v=16 1000w`;
    const pre = new Image(); pre.sizes = img.sizes; pre.srcset = set; pre.src = src;
    const poner = () => {
      if (vitrina.id !== id) return; img.srcset = set; img.src = src; img.alt = c.n;
      $('#vitrina-nombre').textContent = c.n; $('#vitrina-det').textContent = c.d; $('#vitrina-precio').textContent = precioTxt(id);
      $('#vitrina').classList.remove('cambia');
    };
    $('#vitrina').classList.add('cambia');
    clearTimeout(vitrina.reloj);
    vitrina.reloj = setTimeout(() => { if (pre.complete) poner(); else { pre.onload = poner; pre.onerror = poner; } }, reducido() ? 0 : 90);
  }
  const enVitrina = () => st.ramo || lista()[0];
  function pintarCatalogo() {
    const boda = esBoda();
    $('#eleccion').hidden = boda; $('#boda').hidden = !boda;
    $('#leyenda-ramo').textContent = boda ? 'El ramo de novia' : 'El ramo';
    $('#paso-tarjeta').hidden = boda;
    if (boda) return;
    $('#catalogo').innerHTML = lista().map((id, i) => {
      const c = CAT[id]; const vs = Object.values(c.t);
      const p = c.desde ? 'Desde ' + eur(vs[0]) : vs.length > 1 ? 'Desde ' + eur(Math.min(...vs)) : eur(vs[0]);
      const on = id === st.ramo; const foco = on || (!st.ramo && i === 0);
      return `<button type="button" class="ramo" role="radio" aria-checked="${on}" data-id="${id}" tabindex="${foco ? 0 : -1}">
        <span class="ramo__foto"><img src="img/catalogo/${id}-360.webp?v=16" width="360" height="450" loading="lazy" alt=""></span>
        <span class="ramo__n">${c.n}</span><span class="ramo__p">${p}</span></button>`;
    }).join('');
    pintarTamanos(); mostrar(enVitrina());
  }
  function pintarTamanos() {
    const c = st.ramo && CAT[st.ramo]; const ks = c ? Object.keys(c.t) : [];
    $('#tamanos').hidden = !c || ks.length < 2;
    $('#tamanos').innerHTML = c ? Object.entries(c.t).map(([k, v]) => `<button type="button" class="tam" role="radio" aria-checked="${k === st.tam}" data-t="${k}" tabindex="${k === st.tam ? 0 : -1}"><b>${k}</b> ${eur(v)}</button>`).join('') : '';
    $('#extra-rosas').hidden = !(c && c.rosas); $('#rosas-n').textContent = st.rosas;
    $('#campo-color').hidden = !(c && c.color);
  }
  function elegirRamo(id) {
    st.ramo = id; const ks = Object.keys(CAT[id].t); st.tam = ks.includes(st.tam) ? st.tam : (ks.includes('M') ? 'M' : ks[0]); st.rosas = 0;
    $$('.ramo').forEach(x => { const on = x.dataset.id === id; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
    pintarTamanos(); vitrina.id = null; mostrar(id); refrescar();
  }
  function radiogrupo(cont, sel, alElegir) {
    cont.addEventListener('click', e => { const b = e.target.closest(sel); if (b && !b.disabled) alElegir(b); });
    cont.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      const bs = $$(sel, cont).filter(b => !b.disabled); const i = bs.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); const n = bs[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length];
      n.focus(); alElegir(n);
    });
  }
  $('#vitrina-elegir').addEventListener('click', () => { if (vitrina.id) elegirRamo(vitrina.id); });
  radiogrupo($('#catalogo'), '.ramo', b => {
    elegirRamo(b.dataset.id);
    /* en móvil la vitrina va encima del catálogo: si quedó fuera de la vista, se acerca para ver el ramo grande */
    if (matchMedia('(max-width: 1239px)').matches) {
      const r = $('#vitrina .vitrina__foto').getBoundingClientRect(); const cab = $('.cab').offsetHeight;
      if (r.top < cab + 4) scrollBy({ top: r.top - cab - 12, behavior: reducido() ? 'auto' : 'smooth' });
    }
  });
  /* con ratón, señalar un ramo lo enseña grande; al salir vuelve el elegido */
  const conRaton = matchMedia('(hover: hover) and (pointer: fine)');
  $('#catalogo').addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || !conRaton.matches) return; const b = e.target.closest('.ramo'); if (b) mostrar(b.dataset.id); });
  $('#catalogo').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && conRaton.matches) mostrar(enVitrina()); });
  radiogrupo($('#tamanos'), '.tam', b => { st.tam = b.dataset.t; $$('.tam').forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; }); refrescar(); });
  $('#rosas-mas').addEventListener('click', () => { if (st.rosas < 48) { st.rosas++; $('#rosas-n').textContent = st.rosas; refrescar(); } });
  $('#rosas-menos').addEventListener('click', () => { if (st.rosas > 0) { st.rosas--; $('#rosas-n').textContent = st.rosas; refrescar(); } });

  /* Paso 3 · entrega, día (desde mañana) y franja */
  const tiendaDe = e => e === 'vinuelas' ? 'vinuelas' : 'descubridores';
  function pintarEntrega() {
    const boda = esBoda();
    $$('input[name="entrega"]').forEach(r => {
      r.closest('.chip').hidden = boda && (r.value === 'casa' || r.value === 'tanatorio');
      r.checked = r.value === st.entrega;
    });
    $('#leyenda-entrega').textContent = boda ? 'Cuándo pasas a hablarlo' : 'Dónde y cuándo';
    $('#campo-dir').hidden = !envio();
    $('#dir-etq').textContent = st.entrega === 'tanatorio' ? 'Tanatorio, sala y nombre del difunto' : 'Dirección de entrega (Tres Cantos y alrededores)';
    $('#dir').placeholder = st.entrega === 'tanatorio' ? 'Tanatorio, sala, nombre…' : 'Calle, número y piso…';
    pintarDias();
  }
  $$('input[name="entrega"]').forEach(r => r.addEventListener('change', () => {
    if (envio() && st.entrega !== r.value) $('#dir').value = '';
    st.entrega = r.value; pintarEntrega(); refrescar();
  }));
  function tramosDia(d) {
    if (FESTIVOS[iso(d)]) return [];
    const dow = d.getUTCDay();
    if (st.entrega) return horasDe(tiendaDe(st.entrega), dow);
    const a = horasDe('descubridores', dow), b = horasDe('vinuelas', dow);
    return a.length >= b.length ? a : b;
  }
  function franjas(d) { return tramosDia(d).map((tr, i) => ({ id: i === 0 ? 'mañana' : 'tarde', txt: `De ${hm(tr[0])} a ${hm(tr[1])}` })); }
  function pintarDias() {
    const { fecha } = ahoraMadrid(); const dias = [];
    for (let i = 1; i <= 8; i++) { const d = new Date(fecha); d.setUTCDate(d.getUTCDate() + i); dias.push({ d, i, ok: tramosDia(d).length > 0 }); }
    if (st.dia && !dias.find(x => iso(x.d) === st.dia && x.ok)) { st.dia = null; st.franja = null; }
    const primero = dias.find(x => x.ok);
    $('#dias').innerHTML = dias.map(x => {
      const k = iso(x.d); const on = k === st.dia; const foco = on || (!st.dia && x === primero);
      const et = x.i === 1 ? 'mañana' : DIAS[x.d.getUTCDay()].slice(0, 3);
      const fest = FESTIVOS[k];
      return `<button type="button" class="dia" role="radio" aria-checked="${on}" data-d="${k}" ${x.ok ? '' : 'disabled'} tabindex="${foco ? 0 : -1}" aria-label="${DIAS[x.d.getUTCDay()]} ${x.d.getUTCDate()} de ${MESES[x.d.getUTCMonth()]}${fest ? ', festivo' : x.ok ? '' : ', cerrado'}"><small>${et}</small><b>${x.d.getUTCDate()}</b><small class="dia__nota">${fest ? 'festivo' : x.ok ? '' : 'cerrado'}</small></button>`;
    }).join('');
    pintarFranjas();
  }
  function pintarFranjas() {
    const fr = st.dia ? franjas(new Date(st.dia + 'T00:00:00Z')) : [];
    if (fr.length === 1) st.franja = fr[0].id;
    else if (!fr.find(f => f.id === st.franja)) st.franja = null;
    $('#franjas').hidden = fr.length === 0;
    $('#franjas').innerHTML = fr.map(f => `<label class="chip"><input type="radio" name="franja" value="${f.id}" ${f.id === st.franja ? 'checked' : ''}><span>${f.txt}</span></label>`).join('');
    $$('input[name="franja"]').forEach(r => r.addEventListener('change', () => { st.franja = r.value; refrescar(); }));
    $('#aviso-dia').textContent = envio() ? 'La hora exacta y el precio del envío te los confirmamos al contestarte.' : '';
  }
  radiogrupo($('#dias'), '.dia', b => { st.dia = b.dataset.d; $$('.dia').forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; }); pintarFranjas(); refrescar(); });

  /* Paso 4 · tarjeta */
  function pintarSugerencias() {
    const s = (st.ocasion && OCAS[st.ocasion].sug) || ['Con cariño.', 'Para ti.'];
    $('#sugerencias').innerHTML = s.map(x => `<button type="button" class="sug">${x}</button>`).join('');
  }
  $('#sugerencias').addEventListener('click', e => { const b = e.target.closest('.sug'); if (!b) return; $('#tarjeta').value = b.textContent; refrescar(); });

  /* Fecha de boda: desde mañana */
  { const { fecha } = ahoraMadrid(); const d = new Date(fecha); d.setUTCDate(d.getUTCDate() + 1); $('#fecha-boda').min = iso(d); }

  /* ================= El mensaje: se escribe con lo elegido; si lo cambias a mano, se respeta ================= */
  const fechaLarga = k => { const d = new Date(k + 'T00:00:00Z'); return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`; };
  const entregaTxt = () => ({ descubridores: 'Recojo en Descubridores', vinuelas: 'Recojo en Viñuelas', casa: 'A domicilio', tanatorio: 'Al tanatorio' }[st.entrega]);
  function total() { const c = CAT[st.ramo]; return (c.t[st.tam] ?? Object.values(c.t)[0]) + (c.rosas ? st.rosas * 5 : 0); }
  const v = s => $(s).value.trim();
  function componer() {
    const L = []; const cuando = st.dia ? `${fechaLarga(st.dia)}${st.franja ? ', por la ' + st.franja : ''}` : '';
    if (esBoda()) {
      L.push('Hola, Floristería Verde. Me caso y quería hablar con vosotros del ramo de novia.');
      if ($('#fecha-boda').value) L.push(`• Fecha de la boda: ${fechaLarga($('#fecha-boda').value)}`);
      if (v('#boda-que')) L.push(`• Necesito: ${v('#boda-que')}`);
      if (st.entrega || cuando) L.push(`• Podría pasar ${st.entrega ? 'por ' + TIENDAS[tiendaDe(st.entrega)].n : 'por la tienda'}${cuando ? ' el ' + cuando : ''}.`);
    } else {
      L.push(st.ramo ? 'Hola, Floristería Verde. Quiero encargar:' : 'Hola, Floristería Verde. Quería encargar un ramo.');
      if (st.ramo) {
        const c = CAT[st.ramo]; const ks = Object.keys(c.t); let r = `• ${c.n}`;
        if (c.desde) r += ` (desde ${eur(total())})`;
        else if (ks.length > 1) r += `, tamaño ${st.tam} (${eur(c.t[st.tam])})`;
        else r += ` (${eur(Object.values(c.t)[0])})`;
        if (c.rosas && st.rosas) r += ` + ${st.rosas} rosas más (${eur(st.rosas * 5)}): ${eur(total())} en total`;
        L.push(r);
        if (c.color && v('#color')) L.push(`• Colores o flores: ${v('#color')}`);
      }
      if (st.ocasion) L.push(`• Ocasión: ${OCAS[st.ocasion].t.toLowerCase()}`);
      if (st.entrega || cuando) {
        let e = st.entrega ? `• ${entregaTxt()}` : '• Para el';
        if (envio() && v('#dir')) e += `: ${v('#dir')}`;
        L.push(e + (cuando ? (st.entrega ? ` · ${cuando}` : ` ${cuando}`) : ''));
      }
      if (v('#tarjeta')) L.push(`• Tarjeta: «${v('#tarjeta')}»${v('#firma') ? ' — ' + v('#firma') : ''}`);
      else if (v('#firma')) L.push(`• Tarjeta firmada por: ${v('#firma')}`);
      if (envio()) L.push('¿Me decís el precio del envío?');
    }
    if (v('#nombre') || v('#telefono')) L.push(`Soy ${v('#nombre') || '(nombre)'}${v('#telefono') ? ', mi teléfono es ' + v('#telefono') : ''}.`);
    L.push('Gracias.');
    return L.join('\n');
  }
  const burbuja = $('#burbuja'), rehacer = $('#rehacer'), copiar = $('#copiar');
  let editado = false, escrito = '';
  const ajustar = () => { if (!CSS.supports('field-sizing', 'content')) { burbuja.style.height = 'auto'; burbuja.style.height = burbuja.scrollHeight + 2 + 'px'; } };
  function enlazar() {
    const href = `https://wa.me/${WA}?text=${encodeURIComponent(burbuja.value.trim())}`;
    $$('a[data-wa]').forEach(a => { a.href = href; });
    $('#resumen-txt').textContent = resumen();
  }
  function resumen() {
    if (esBoda()) return 'Ramo de novia' + ($('#fecha-boda').value ? ' · boda el ' + fechaLarga($('#fecha-boda').value).replace(/^\S+ /, '') : '');
    const p = [];
    if (st.ramo) { const c = CAT[st.ramo]; p.push(c.n + (Object.keys(c.t).length > 1 && !c.desde ? ' ' + st.tam : ''), (c.desde ? 'desde ' : '') + eur(total())); }
    if (st.dia) p.push(fechaLarga(st.dia));
    return p.length ? p.join(' · ') : 'Quería encargar un ramo';
  }
  function pintarHoja() {
    const img = $('#hoja-img');
    if (esBoda()) { img.hidden = false; img.src = 'img/novia-800.webp'; $('#hoja-ramo').textContent = 'Ramo de novia'; $('#hoja-precio').textContent = ''; }
    else if (st.ramo) {
      const c = CAT[st.ramo]; img.hidden = false; img.src = `img/catalogo/${st.ramo}-360.webp?v=16`;
      const ks = Object.keys(c.t);
      $('#hoja-ramo').textContent = c.n + (ks.length > 1 && !c.desde ? `\u00a0·\u00a0${st.tam}` : c.rosas && st.rosas ? `\u00a0+\u00a0${st.rosas}\u00a0rosas` : '');
      $('#hoja-precio').innerHTML = `${c.desde ? '<small>desde</small> ' : ''}${eur(total())}${envio() ? '<small>+ envío</small>' : ''}`;
    } else { img.hidden = true; $('#hoja-ramo').textContent = ''; $('#hoja-precio').textContent = ''; }
    const t = TIENDAS[envio() || !st.entrega ? 'descubridores' : tiendaDe(st.entrega)];
    $('#btn-tel').href = `tel:${t.tel}`; $('#btn-tel-txt').innerHTML = `Llamar a ${t.n}<span class="num"> · ${t.telTxt}</span>`;
  }
  function refrescar() {
    $('#vitrina-elegir').hidden = !!st.ramo || esBoda();
    const t = componer();
    if (!editado) { burbuja.value = t; ajustar(); }
    else if (t !== escrito) rehacer.hidden = false;
    escrito = t; enlazar(); pintarHoja();
  }
  burbuja.addEventListener('input', () => { editado = burbuja.value !== escrito; if (!editado) rehacer.hidden = true; ajustar(); enlazar(); });
  rehacer.addEventListener('click', () => { editado = false; rehacer.hidden = true; burbuja.value = escrito; ajustar(); enlazar(); burbuja.focus(); });
  let relojCopia = null;
  copiar.addEventListener('click', async () => {
    const t = burbuja.value.trim();
    try { await navigator.clipboard.writeText(t); }
    catch { burbuja.select(); try { document.execCommand('copy'); } catch {} burbuja.setSelectionRange(0, 0); }
    copiar.classList.add('hecho'); copiar.setAttribute('aria-label', 'Mensaje copiado'); copiar.title = 'Copiado';
    clearTimeout(relojCopia);
    relojCopia = setTimeout(() => { copiar.classList.remove('hecho'); copiar.setAttribute('aria-label', 'Copiar el mensaje'); copiar.title = 'Copiar'; }, 1800);
  });
  ['#tarjeta', '#firma', '#nombre', '#telefono', '#dir', '#color', '#fecha-boda', '#boda-que'].forEach(s => $(s).addEventListener('input', refrescar));
  $('#fecha-boda').addEventListener('change', refrescar);
  $('#form').addEventListener('submit', e => e.preventDefault());

  /* ================= Abierto / cerrado (horario real en hora de Madrid, festivos cerrados) ================= */
  function tramosEl(t, fecha, k) { const d = new Date(fecha); d.setUTCDate(d.getUTCDate() + k); return FESTIVOS[iso(d)] ? [] : horasDe(t, d.getUTCDay()); }
  function estado(t) {
    const { fecha, min } = ahoraMadrid(); const hoy = tramosEl(t, fecha, 0);
    const ab = hoy.find(([a, b]) => min >= a && min < b);
    if (ab) return { abierta: true, hasta: hm(ab[1]) };
    const sig = hoy.find(([a]) => min < a);
    if (sig) return { abierta: false, q: 'hoy', h: hm(sig[0]), cuando: sig[0] - min };
    for (let i = 1; i < 15; i++) {
      const tt = tramosEl(t, fecha, i);
      if (tt.length) { const d = new Date(fecha); d.setUTCDate(d.getUTCDate() + i); const q = i === 1 ? 'mañana' : `el ${DIAS[d.getUTCDay()]}${i > 6 ? ' ' + d.getUTCDate() : ''}`; return { abierta: false, q, h: hm(tt[0][0]), cuando: i * 1440 + tt[0][0] - min }; }
    }
    return { abierta: false, q: '', h: '', cuando: 1e9 };
  }
  /* un solo formato en portada y pie: «Descubridores abierta · hasta las 14:00» / «Cerradas · Descubridores abre mañana a las 10:00» */
  const estrecho = () => innerWidth < 420;   // en móvil, «abre mañana, 10:00»: el aviso cabe en una línea
  function textoEstado() {
    const d = estado('descubridores'), w = estado('vinuelas');
    if (d.abierta && w.abierta) return [true, d.hasta === w.hasta ? `Abiertas las dos · hasta las ${d.hasta}` : `Abiertas las dos · hasta las ${d.hasta} y las ${w.hasta}`];
    if (d.abierta) return [true, `Descubridores abierta · hasta las ${d.hasta}`];
    if (w.abierta) return [true, `Viñuelas abierta · hasta las ${w.hasta}`];
    if (d.q === w.q && d.h === w.h) return [false, `Cerradas · abren ${d.q}${estrecho() ? ',' : ' a las'} ${d.h}`];
    const p = d.cuando <= w.cuando ? ['Descubridores', d] : ['Viñuelas', w];
    return [false, `Cerradas · ${p[0]} abre ${p[1].q}${estrecho() ? ',' : ' a las'} ${p[1].h}`];
  }
  function estados() {
    const [abierta, txt] = textoEstado();
    $$('[data-estado-global]').forEach(g => { g.innerHTML = `<i aria-hidden="true"></i><span>${txt}</span>`; g.classList.toggle('abierto', abierta); });
    /* pie: hoy destacado en la semana y los festivos de los próximos 7 días */
    const { fecha } = ahoraMadrid(); const hoy = fecha.getUTCDay();
    $$('.semana [data-dia]').forEach(f => f.classList.toggle('hoy', +f.dataset.dia === hoy));
    for (let k = 0; k < 7; k++) {
      const d = new Date(fecha); d.setUTCDate(d.getUTCDate() + k);
      const f = $(`.semana [data-dia="${d.getUTCDay()}"]`); if (!f) continue;
      f.classList.toggle('festivo', !!FESTIVOS[iso(d)]);
      $$('[data-h]', f).forEach(c => { c.textContent = FESTIVOS[iso(d)] ? 'Festivo · cerrado' : c.dataset.h; });
    }
  }

  /* ================= Móvil: barra de contacto y resumen del mensaje ================= */
  const barra = $('#barra-movil');
  if ('IntersectionObserver' in window) {
    let pasada = false, enEncargo = false, enPie = false, msgVisto = false;
    const pon = () => {
      barra.classList.toggle('visible', pasada && !enEncargo && !enPie);
      $('#resumen').classList.toggle('visible', enEncargo && !msgVisto);
    };
    new IntersectionObserver(([e]) => { pasada = !e.isIntersecting && e.boundingClientRect.top < 0; pon(); }).observe($('.portada__accion'));
    new IntersectionObserver(([e]) => { enEncargo = e.isIntersecting; pon(); }, { rootMargin: '-15% 0px -15% 0px' }).observe($('#form'));
    new IntersectionObserver(([e]) => { enPie = e.isIntersecting; pon(); }).observe($('.pie'));
    new IntersectionObserver(([e]) => { msgVisto = e.isIntersecting; pon(); }, { threshold: .3 }).observe($('#mensaje'));
  }
  $('#resumen').addEventListener('click', e => {
    e.preventDefault(); const m = $('#mensaje'); const r = m.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top - Math.max(70, (innerHeight - r.height) / 2), behavior: reducido() ? 'auto' : 'smooth' });
  });

  /* ================= Cinta de plantas: tantas copias como pida el ancho; el bucle avanza exactamente una copia ================= */
  { const pista = $('.cinta__pista'), marco = pista && pista.parentElement, juego = pista && pista.querySelector('.cinta__juego');
    if (pista && juego) {
      const medir = () => {
        const w = Math.ceil([...juego.children].reduce((t, li) => t + li.getBoundingClientRect().width + parseFloat(getComputedStyle(li).marginRight), 0)); if (!w) return;
        const hacen = Math.ceil(marco.clientWidth / w) + 1;   // k·w ≥ w + ancho: nunca un hueco, ni a 3840
        for (let n = pista.children.length; n < hacen; n++) { const c = juego.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach(i => { i.alt = ''; i.loading = 'eager'; }); pista.append(c); }
        pista.style.setProperty('--paso', `${w}px`); pista.style.setProperty('--dur', `${(w / 34).toFixed(2)}s`);   // 34 px/s en cualquier ancho
      };
      if ('ResizeObserver' in window) new ResizeObserver(medir).observe(marco); else addEventListener('resize', medir);
      medir();
    } }

  /* indicador «Descubre más»: se va en cuanto se baja un poco */
  { const d = $('.desliza'); if (d) { const ver = () => d.classList.toggle('fuera', scrollY > 40); addEventListener('scroll', ver, { passive: true }); ver(); } }

  /* Arranque */
  pintarCatalogo(); pintarEntrega(); pintarSugerencias(); refrescar();
  ponerMostrador('cumple'); programar();
  estados(); setInterval(estados, 60000);
})();
