/* Impresos y diseños Rivera — tienda demo de espejos personalizados */
(() => {
  'use strict';

  // ---------- Utilidades ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const money = (n) => mxn.format(Math.round(n));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const roundPrice = (n) => Math.round(n / 10) * 10;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch { /* sin almacenamiento */ } },
  };
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  // ---------- Catálogo ----------
  const SIZES_STD = [
    { id: 'S', label: 'Chico', dims: '30 × 45 cm', m: 1 },
    { id: 'M', label: 'Mediano', dims: '40 × 60 cm', m: 1.5 },
    { id: 'L', label: 'Grande', dims: '50 × 75 cm', m: 1.95 },
    { id: 'XL', label: 'Extra grande', dims: '60 × 90 cm', m: 2.5 },
  ];
  const SIZES_TALL = [
    { id: 'S', label: 'Chico', dims: '30 × 55 cm', m: 1 },
    { id: 'M', label: 'Mediano', dims: '40 × 72 cm', m: 1.55 },
    { id: 'L', label: 'Grande', dims: '50 × 90 cm', m: 2.1 },
  ];
  const SIZES_CARD = [
    { id: 'S', label: 'Chico', dims: '30 × 42 cm', m: 1 },
    { id: 'M', label: 'Mediano', dims: '42 × 60 cm', m: 1.6 },
    { id: 'L', label: 'Grande', dims: '60 × 86 cm', m: 2.4 },
  ];
  const CATS = { retro: 'Retro', frases: 'Frases', cartas: 'Cartas' };
  const PRODUCTS = [
    {
      id: 'buscaminas', name: 'Buscaminas Retro', cat: 'retro', tag: 'Más vendido', base: 790,
      img: 'img/buscaminas.jpg', frame: 'img/buscaminas-frame.webp', w: 390, h: 625, mirror: [9.0, 35.5, 81.3, 57.0],
      sizes: SIZES_STD,
      desc: 'Ventana clásica de escritorio noventero con contadores, carita y casillas con minas impresas directamente sobre el espejo. Ideal para gamers, estudios y oficinas creativas.',
    },
    {
      id: 'cool-people', name: 'Cool People Work Here', cat: 'frases', tag: 'Para negocios', base: 690,
      img: 'img/cool-people.jpg', frame: 'img/cool-people-frame.webp', w: 300, h: 540, mirror: [4.0, 2.4, 92.7, 95.9],
      sizes: SIZES_TALL, text: 'Cambiar la frase (opcional)',
      desc: 'Frase en rojo estilo graffiti con efecto de goteo sobre espejo completo. Perfecto para la entrada de tu oficina, barbería o estudio. Podemos cambiar la frase sin costo extra.',
    },
    {
      id: 'escritorio-retro', name: 'Escritorio Retro', cat: 'retro', tag: 'Nuevo', base: 890,
      img: 'img/escritorio-retro.jpg', frame: 'img/escritorio-retro-frame.webp', w: 660, h: 920, mirror: [20.9, 17.5, 71.2, 73.0],
      sizes: SIZES_STD, text: 'Título de la ventana',
      desc: 'Fondo de colinas verdes y cielo azul con íconos de escritorio y una ventana de reproductor como marco. Personaliza el título de la ventana con tu nombre o tu marca.',
    },
    {
      id: 'carta-hechicero', name: 'Carta Hechicero Legendario', cat: 'cartas', base: 850,
      img: 'img/carta-hechicero.jpg', frame: 'img/carta-hechicero-frame.webp', w: 440, h: 580, mirror: [14.3, 17.8, 70.5, 51.6],
      sizes: SIZES_CARD, text: 'Nombre en la carta',
      desc: 'Marco de carta coleccionable morado con estrellas de nivel, caja de habilidades y puntos de ataque y defensa. Ponemos tu nombre y tus “habilidades” sin costo.',
    },
    {
      id: 'carta-entrenador', name: 'Carta Entrenador', cat: 'cartas', tag: 'Favorito', base: 850,
      img: 'img/carta-entrenador.jpg', frame: 'img/carta-entrenador-frame.webp', w: 1024, h: 1536, mirror: [9.3, 10.7, 83.0, 59.6],
      sizes: SIZES_CARD, text: 'Nombre en la carta',
      desc: 'Carta amarilla de entrenador con ataques “Reflejo Legendario” y “Brillo Infinito”, debilidad, resistencia y retirada. Cambia “Entrenador” por tu nombre.',
    },
  ];
  const sizePrice = (p, s) => (s.m === 1 ? p.base : Math.round((p.base * s.m) / 100) * 100 - 10);
  const priceFor = (p, s, mat) => roundPrice(sizePrice(p, s) * (mat === 'vidrio' ? 1.35 : 1));

  function renderGrid(filter = 'all') {
    const grid = $('#productGrid');
    grid.innerHTML = PRODUCTS.filter((p) => filter === 'all' || p.cat === filter).map((p) => `
      <article class="card">
        <button class="card-media" type="button" data-open="${p.id}" aria-label="Ver ${esc(p.name)}">
          ${p.tag ? `<span class="card-tag">${esc(p.tag)}</span>` : ''}
          <img src="${p.img}" alt="Espejo ${esc(p.name)}" loading="lazy" width="${p.w}" height="${p.h}">
        </button>
        <div class="card-body">
          <h3>${esc(p.name)}</h3>
          <span class="muted small">${CATS[p.cat]}</span>
          <span class="price"><small>Desde</small> ${money(sizePrice(p, p.sizes[0]))}</span>
          <div class="card-actions">
            <button class="btn btn-ghost" type="button" data-open="${p.id}">Ver detalles</button>
            <button class="btn btn-dark" type="button" data-open="${p.id}" data-try="1">Pruébatelo</button>
          </div>
        </div>
      </article>`).join('');
  }
  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    $$('#filters .chip').forEach((c) => { c.classList.toggle('is-active', c === b); c.setAttribute('aria-selected', c === b); });
    renderGrid(b.dataset.filter);
  });
  $('#productGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) openProduct(b.dataset.open, !!b.dataset.try);
  });

  // ---------- Cámara (espejo en vivo) ----------
  const cam = { stream: null, owner: null };
  const camTargets = {
    product: {
      mirror: () => $('#pmMirror'),
      onStart() { $('#pmPhoto').hidden = true; $('#pmMirror').hidden = false; $('#pmFrame').hidden = false; },
      onStop() { $('#pmPhoto').hidden = false; $('#pmMirror').hidden = true; $('#pmFrame').hidden = true; },
    },
    custom: { mirror: () => $('#customMirror'), onStart() {}, onStop() {} },
  };
  function camMsg(owner, msg, err = false) {
    const el = $(`[data-cam-msg="${owner}"]`);
    el.textContent = msg;
    el.classList.toggle('err', err);
  }
  function camButtons(owner, live) {
    const c = $(`[data-cam-for="${owner}"]`);
    $('[data-cam="start"]', c).hidden = live;
    $('[data-cam="snap"]', c).hidden = !live;
    $('[data-cam="stop"]', c).hidden = !live;
  }
  async function startCam(owner) {
    stopCam();
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      camMsg(owner, 'Tu navegador no permite usar la cámara aquí. Abre la página con https en Chrome, Safari o Edge.', true);
      return;
    }
    camMsg(owner, 'Solicitando acceso a la cámara…');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      cam.stream = stream; cam.owner = owner;
      const m = camTargets[owner].mirror();
      const v = $('video', m);
      v.srcObject = stream;
      await v.play().catch(() => {});
      camTargets[owner].onStart();
      m.classList.add('live');
      camButtons(owner, true);
      camMsg(owner, 'Así te verías reflejado. Acércate o aléjate para encuadrarte.');
    } catch (err) {
      const name = err && err.name;
      const msg = name === 'NotAllowedError' ? 'Permiso de cámara denegado. Actívalo en la configuración del navegador e inténtalo de nuevo.'
        : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'No encontramos una cámara en este dispositivo.'
        : name === 'NotReadableError' ? 'La cámara está siendo usada por otra aplicación.'
        : 'No pudimos iniciar la cámara.';
      camMsg(owner, msg, true);
    }
  }
  function stopCam() {
    if (!cam.stream) return;
    cam.stream.getTracks().forEach((t) => t.stop());
    const owner = cam.owner;
    const m = camTargets[owner].mirror();
    m.classList.remove('live');
    $('video', m).srcObject = null;
    camTargets[owner].onStop();
    camButtons(owner, false);
    camMsg(owner, '');
    cam.stream = null; cam.owner = null;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cam]');
    if (!b) return;
    const owner = b.closest('[data-cam-for]').dataset.camFor;
    const act = b.dataset.cam;
    if (act === 'start') startCam(owner);
    else if (act === 'stop') stopCam();
    else if (act === 'snap') snapshot(owner);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCam(); });

  function drawVideoCover(ctx, v, x, y, w, h) {
    const vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh) return;
    const s = Math.max(w / vw, h / vh);
    const dw = vw * s, dh = vh * s;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.translate(x + w / 2, 0); ctx.scale(-1, 1);
    ctx.drawImage(v, -dw / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }
  function mirrorGradient(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#e9eef3'); g.addColorStop(.3, '#c7d0d9'); g.addColorStop(.48, '#f4f7fa'); g.addColorStop(.7, '#bfc9d3'); g.addColorStop(1, '#e4e9ee');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  function loadImg(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }
  async function snapshot(owner) {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    if (owner === 'product') {
      const p = current.product;
      const frame = await loadImg(p.frame);
      c.width = frame.naturalWidth; c.height = frame.naturalHeight;
      const [mx, my, mw, mh] = p.mirror.map((v, i) => v / 100 * (i % 2 ? c.height : c.width));
      mirrorGradient(ctx, mx, my, mw, mh);
      drawVideoCover(ctx, $('#pmMirror video'), mx, my, mw, mh);
      ctx.drawImage(frame, 0, 0, c.width, c.height);
    } else {
      const fc = $('#customCanvas');
      c.width = fc.width; c.height = fc.height;
      ctx.save();
      shapePath(ctx, 0, 0, c.width, c.height, custom.shape); ctx.clip();
      const r = customWindow(c.width, c.height);
      ctx.save(); shapePath(ctx, r.x, r.y, r.w, r.h, custom.mode === 'frame' ? custom.shape : 'rect', true); ctx.clip();
      mirrorGradient(ctx, r.x, r.y, r.w, r.h);
      drawVideoCover(ctx, $('#customMirror video'), r.x, r.y, r.w, r.h);
      ctx.restore();
      ctx.drawImage(fc, 0, 0);
      ctx.restore();
    }
    const url = c.toDataURL('image/jpeg', .9);
    $('#snapImg').src = url;
    $('#snapDownload').href = url;
    $('#snapModal').showModal();
  }

  // ---------- Modal de producto ----------
  const current = { product: null };
  const pm = $('#productModal');
  function setStage(stage, ratio, maxVh) {
    stage.style.aspectRatio = String(ratio);
    stage.style.width = `min(100%, calc(${maxVh}vh * ${ratio}))`;
  }
  function openProduct(id, tryOn) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    current.product = p;
    setStage($('#pmStage'), p.w / p.h, 58);
    $('#pmPhoto').src = p.img; $('#pmPhoto').alt = `Espejo ${p.name}`;
    $('#pmFrame').src = p.frame;
    const [x, y, w, h] = p.mirror;
    Object.assign($('#pmMirror').style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' });
    $('#pmCat').textContent = CATS[p.cat];
    $('#pmName').textContent = p.name;
    $('#pmDesc').textContent = p.desc;
    $('#pmSizes').innerHTML = p.sizes.map((s, i) => `
      <label class="pill"><input type="radio" name="pmsize" value="${s.id}" ${i === 1 || p.sizes.length === 1 ? 'checked' : ''}>
      <span><b>${s.dims}</b>${s.label} · ${money(sizePrice(p, s))}</span></label>`).join('');
    $('#pmTextWrap').hidden = !p.text;
    $('#pmTextLabel').textContent = p.text || '';
    $('#pmText').value = '';
    $('#pmQty').value = 1;
    $('input[name=pmat][value=acrilico]', pm).checked = true;
    updatePmPrice();
    camButtons('product', false); camMsg('product', '');
    if (!pm.open) pm.showModal();
    if (tryOn) startCam('product');
  }
  function updatePmPrice() {
    const p = current.product;
    const s = p.sizes.find((x) => x.id === $('input[name=pmsize]:checked', pm).value);
    const mat = $('input[name=pmat]:checked', pm).value;
    $('#pmPrice').textContent = money(priceFor(p, s, mat));
  }
  $('#pmForm').addEventListener('change', updatePmPrice);
  pm.addEventListener('close', stopCam);
  pm.addEventListener('click', (e) => { if (e.target === pm) pm.close(); });
  $$('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  $('#snapModal').addEventListener('click', (e) => { if (e.target.id === 'snapModal') e.target.close(); });

  // Cantidades (+/-)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.qty [data-q]');
    if (!b || b.closest('.cart-item')) return;
    const inp = $('input', b.parentElement);
    inp.value = clamp((+inp.value || 1) + +b.dataset.q, 1, 20);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  });

  $('#pmForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const p = current.product;
    const s = p.sizes.find((x) => x.id === $('input[name=pmsize]:checked', pm).value);
    const mat = $('input[name=pmat]:checked', pm).value;
    const text = $('#pmText').value.trim();
    addToCart({
      type: 'catalog', pid: p.id, name: p.name, size: s.dims, mat, text,
      unit: priceFor(p, s, mat), qty: clamp(+$('#pmQty').value || 1, 1, 20), thumb: p.img,
    });
    pm.close();
  });

  // ---------- Personalizador ----------
  const CUSTOM_SIZES = [
    { id: 'S', dims: [30, 45] }, { id: 'M', dims: [40, 60] }, { id: 'L', dims: [50, 75] }, { id: 'XL', dims: [60, 90] }, { id: 'C', dims: null },
  ];
  const custom = {
    size: 'M', w: 40, h: 60, horizontal: false, shape: 'rect', mat: 'acrilico', mode: 'frame',
    img: null, file: null, zoom: 1, panX: 0, panY: 0, mt: 18, ms: 12, mb: 14,
  };
  const customPriceOf = (w, h, mat) => roundPrice((290 + w * h * 0.33 + 150) * (mat === 'vidrio' ? 1.35 : 1));
  function renderCustomSizes() {
    $('#customSizes').innerHTML = CUSTOM_SIZES.map((s) => {
      const d = s.dims;
      const label = d ? `${d[0]} × ${d[1]} cm` : 'Personalizado';
      const sub = d ? money(customPriceOf(d[0], d[1], 'acrilico')) : 'Tú eliges';
      return `<label class="pill"><input type="radio" name="csize" value="${s.id}" ${s.id === custom.size ? 'checked' : ''}><span><b>${label}</b>${sub}</span></label>`;
    }).join('') + `<label class="check" style="grid-column:1/-1;margin-top:4px"><input type="checkbox" id="horizCheck"> Orientación horizontal</label>`;
  }
  function customDims() {
    let w, h;
    if (custom.size === 'C') {
      w = clamp(+$('#cw').value || 20, 20, 120);
      h = clamp(+$('#ch').value || 20, 20, 150);
    } else {
      [w, h] = CUSTOM_SIZES.find((s) => s.id === custom.size).dims;
      if (custom.horizontal) [w, h] = [h, w];
    }
    custom.w = w; custom.h = h;
    return [w, h];
  }
  function customWindow(W, H) {
    if (custom.mode === 'overlay') return { x: 0, y: 0, w: W, h: H };
    const x = W * custom.ms / 100, y = H * custom.mt / 100;
    return { x, y, w: W - 2 * x, h: H - y - H * custom.mb / 100 };
  }
  // Trazo de la forma del espejo
  function shapePath(ctx, x, y, w, h, shape, inner = false) {
    ctx.beginPath();
    if (shape === 'round') {
      const r = Math.min(w, h) * (inner ? 0.05 : 0.07);
      ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
    } else if (shape === 'arch') {
      const r = Math.min(w / 2, h);
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + r);
      ctx.arc(x + w / 2, y + r, w / 2, Math.PI, 0);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
    } else {
      ctx.rect(x, y, w, h);
    }
  }
  function cssShape(el, shape, w, h, inner = false) {
    if (shape === 'round') el.style.borderRadius = `${(inner ? 5 : 7) * Math.min(w, h) / w}% / ${(inner ? 5 : 7) * Math.min(w, h) / h}%`;
    else if (shape === 'arch') el.style.borderRadius = `50% 50% 0 0 / ${Math.min(50 * w / h, 100)}% ${Math.min(50 * w / h, 100)}% 0 0`;
    else el.style.borderRadius = inner ? '0' : '3px';
  }

  function renderCustom() {
    const [w, h] = customDims();
    const ratio = w / h;
    const stage = $('#customStage');
    setStage(stage, ratio, 62);
    cssShape(stage, custom.shape, w, h);
    stage.style.boxShadow = '0 18px 40px rgba(0,0,0,.25)';

    const c = $('#customCanvas');
    const W = ratio >= 1 ? 1000 : Math.round(1000 * ratio);
    const H = ratio >= 1 ? Math.round(1000 / ratio) : 1000;
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    const win = customWindow(W, H);
    const m = $('#customMirror');
    Object.assign(m.style, { left: win.x / W * 100 + '%', top: win.y / H * 100 + '%', width: win.w / W * 100 + '%', height: win.h / H * 100 + '%' });
    if (custom.mode === 'frame') cssShape(m, custom.shape, win.w, win.h, true); else m.style.borderRadius = '0';

    let dpi = null;
    if (custom.img) {
      const iw = custom.img.naturalWidth, ih = custom.img.naturalHeight;
      const s = Math.max(W / iw, H / ih) * custom.zoom;
      const dw = iw * s, dh = ih * s;
      const ox = (W - dw) / 2 + custom.panX / 100 * (dw - W) / 2;
      const oy = (H - dh) / 2 + custom.panY / 100 * (dh - H) / 2;
      ctx.drawImage(custom.img, ox, oy, dw, dh);
      if (custom.mode === 'frame') {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        shapePath(ctx, win.x, win.y, win.w, win.h, custom.shape, true);
        ctx.fill();
        ctx.restore();
      }
      dpi = Math.round(iw / ((dw / W) * (w / 2.54)));
    }
    $('#stageEmpty').hidden = !!custom.img;
    $('#previewDims').textContent = `${w} × ${h} cm`;
    const badge = $('#dpiBadge');
    if (dpi) {
      badge.hidden = false;
      badge.className = 'dpi ' + (dpi >= 150 ? 'good' : dpi >= 90 ? 'ok' : 'bad');
      badge.textContent = dpi >= 150 ? `Calidad excelente · ${dpi} dpi` : dpi >= 90 ? `Calidad aceptable · ${dpi} dpi` : `Se verá pixelado · ${dpi} dpi`;
    } else badge.hidden = true;

    $('#customDims').hidden = custom.size !== 'C';
    $('#windowBox').hidden = custom.mode !== 'frame';
    $('#modeHint').textContent = custom.mode === 'frame'
      ? 'Tu imagen se imprime alrededor y el centro queda como espejo. Ajusta los márgenes de la ventana.'
      : 'Las zonas transparentes de tu PNG quedan como espejo y el resto se imprime encima.';
    const qty = clamp(+$('#customQty').value || 1, 1, 20);
    $('#customPrice').textContent = money(customPriceOf(w, h, custom.mat) * qty);
    $('#customPriceNote').textContent = `${qty > 1 ? qty + ' piezas · ' : ''}Incluye revisión de diseño · IVA incluido`;
  }

  function handleFile(file) {
    const err = $('#fileError');
    err.textContent = '';
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { err.textContent = 'Formato no válido. Sube un archivo PNG, JPG o WEBP.'; return; }
    if (file.size > 25 * 1024 * 1024) { err.textContent = 'El archivo pesa más de 25 MB. Comprímelo o exporta en menor tamaño.'; return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (custom.img?.src?.startsWith('blob:')) URL.revokeObjectURL(custom.img.src);
      custom.img = img; custom.file = file;
      $('#fileThumb').src = url;
      $('#fileName').textContent = file.name;
      $('#fileMeta').textContent = `${img.naturalWidth} × ${img.naturalHeight} px · ${(file.size / 1048576).toFixed(1)} MB`;
      $('#fileInfo').hidden = false;
      if (file.type === 'image/png' && hasTransparency(img)) {
        custom.mode = 'overlay';
        $('input[name=mode][value=overlay]').checked = true;
        toast('Detectamos transparencia: usaremos el modo “Diseño sobre el espejo”.');
      }
      renderCustom();
    };
    img.onerror = () => { err.textContent = 'No pudimos leer la imagen. Prueba con otro archivo.'; URL.revokeObjectURL(url); };
    img.src = url;
  }
  function hasTransparency(img) {
    try {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, 64, 64);
      const d = ctx.getImageData(0, 0, 64, 64).data;
      let t = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 200) t++;
      return t > 64 * 64 * 0.05;
    } catch { return false; }
  }
  const dz = $('#dropzone');
  $('#fileInput').addEventListener('change', (e) => handleFile(e.target.files[0]));
  ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));
  $('#fileRemove').addEventListener('click', () => {
    custom.img = null; custom.file = null; $('#fileInput').value = ''; $('#fileInfo').hidden = true; renderCustom();
  });

  $('#customForm').addEventListener('input', (e) => {
    const t = e.target;
    if (t.name === 'csize') custom.size = t.value;
    else if (t.id === 'horizCheck') custom.horizontal = t.checked;
    else if (t.name === 'shape') custom.shape = t.value;
    else if (t.name === 'cmat') custom.mat = t.value;
    else if (t.name === 'mode') custom.mode = t.value;
    else if (t.id === 'zoom') { custom.zoom = t.value / 100; $('#zoomOut').textContent = t.value + '%'; }
    else if (t.id === 'panX') custom.panX = +t.value;
    else if (t.id === 'panY') custom.panY = +t.value;
    else if (['mt', 'ms', 'mb'].includes(t.id)) { custom[t.id] = +t.value; $(`#${t.id}Out`).textContent = t.value + '%'; }
    else if (t.id === 'rightsCheck') $('#rightsError').textContent = '';
    renderCustom();
  });
  $('#customForm').addEventListener('change', (e) => { if (e.target.id === 'cw' || e.target.id === 'ch') { e.target.value = e.target.id === 'cw' ? custom.w : custom.h; } });

  function customThumb() {
    const fc = $('#customCanvas');
    const scale = 420 / Math.max(fc.width, fc.height);
    const c = document.createElement('canvas');
    c.width = Math.round(fc.width * scale); c.height = Math.round(fc.height * scale);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f1ece4'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.save();
    shapePath(ctx, 0, 0, c.width, c.height, custom.shape); ctx.clip();
    const r = customWindow(c.width, c.height);
    mirrorGradient(ctx, r.x, r.y, r.w, r.h);
    ctx.drawImage(fc, 0, 0, c.width, c.height);
    ctx.restore();
    return c.toDataURL('image/jpeg', .82);
  }
  $('#customForm').addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    if (!custom.img) { $('#fileError').textContent = 'Sube tu diseño para continuar.'; ok = false; }
    if (!$('#rightsCheck').checked) { $('#rightsError').textContent = 'Confirma que puedes usar esta imagen.'; ok = false; }
    if (!ok) { $('#dropzone').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const [w, h] = customDims();
    const shapeName = { rect: 'Rectangular', round: 'Esquinas redondas', arch: 'Arco' }[custom.shape];
    addToCart({
      type: 'custom', pid: 'custom-' + Date.now(), name: 'Espejo personalizado', size: `${w} × ${h} cm`, mat: custom.mat,
      shape: shapeName, mode: custom.mode === 'frame' ? 'Marco con ventana' : 'Diseño sobre espejo',
      file: custom.file.name, notes: $('#customNotes').value.trim(),
      unit: customPriceOf(w, h, custom.mat), qty: clamp(+$('#customQty').value || 1, 1, 20), thumb: customThumb(),
    });
  });

  // ---------- Carrito ----------
  const CART_KEY = 'rivera_cart_v1';
  let cart = store.get(CART_KEY, []);
  if (!Array.isArray(cart)) cart = [];
  const matName = (m) => (m === 'vidrio' ? 'Vidrio 4 mm' : 'Acrílico 3 mm');
  const cartKey = (i) => i.type === 'catalog' ? [i.pid, i.size, i.mat, i.text].join('|') : i.pid;
  const subtotal = () => cart.reduce((a, i) => a + i.unit * i.qty, 0);
  const cartQty = () => cart.reduce((a, i) => a + i.qty, 0);
  function saveCart() {
    if (!store.set(CART_KEY, cart)) {
      // Sin espacio (miniaturas de diseños): guardamos sin imágenes personalizadas
      store.set(CART_KEY, cart.map((i) => (i.type === 'custom' ? { ...i, thumb: '' } : i)));
    }
  }
  function addToCart(item) {
    item.key = cartKey(item);
    const ex = cart.find((i) => i.key === item.key);
    if (ex) ex.qty = clamp(ex.qty + item.qty, 1, 20); else cart.push(item);
    saveCart(); renderCart();
    const cc = $('#cartCount'); cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump');
    toast(`${item.name} agregado al carrito`);
    openCart();
  }
  const FREE_SHIP = 2500;
  function itemDetail(i) {
    const parts = [i.size, matName(i.mat)];
    if (i.shape) parts.push(i.shape);
    if (i.text) parts.push(`Texto: “${i.text}”`);
    return parts.map(esc).join(' · ') + (i.file ? `<br>Archivo: ${esc(i.file)}` : '');
  }
  function renderCart() {
    $('#cartCount').textContent = cartQty();
    const body = $('#cartItems');
    $('#cartFoot').hidden = !cart.length;
    if (!cart.length) {
      body.innerHTML = `<div class="cart-empty"><p>Tu carrito está vacío.</p><a class="btn btn-ghost btn-sm" href="#catalogo" data-closecart>Ver catálogo</a></div>`;
      return;
    }
    body.innerHTML = cart.map((i, idx) => `
      <div class="cart-item">
        <img src="${esc(i.thumb || 'img/buscaminas.jpg')}" alt="">
        <div>
          <h4>${esc(i.name)}</h4>
          <small>${itemDetail(i)}</small>
          <div class="qty" aria-label="Cantidad">
            <button type="button" data-cq="-1" data-i="${idx}" aria-label="Menos">−</button>
            <input type="number" value="${i.qty}" min="1" max="20" data-ci="${idx}" aria-label="Cantidad">
            <button type="button" data-cq="1" data-i="${idx}" aria-label="Más">+</button>
          </div>
        </div>
        <div class="ci-right"><b>${money(i.unit * i.qty)}</b><button class="link-btn" type="button" data-rm="${idx}">Eliminar</button></div>
      </div>`).join('');
    const st = subtotal();
    $('#cartSubtotal').textContent = money(st);
    const left = FREE_SHIP - st;
    $('#shipProgress').innerHTML = (left > 0
      ? `Te faltan <b>${money(left)}</b> para envío estándar gratis`
      : '<b>¡Tienes envío estándar gratis!</b>') + `<div class="bar"><i style="width:${clamp(st / FREE_SHIP * 100, 0, 100)}%"></i></div>`;
  }
  $('#cartItems').addEventListener('click', (e) => {
    const q = e.target.closest('[data-cq]');
    const rm = e.target.closest('[data-rm]');
    if (q) { const it = cart[+q.dataset.i]; it.qty = clamp(it.qty + +q.dataset.cq, 1, 20); }
    else if (rm) cart.splice(+rm.dataset.rm, 1);
    else if (e.target.closest('[data-closecart]')) { closeCart(); return; }
    else return;
    saveCart(); renderCart();
  });
  $('#cartItems').addEventListener('change', (e) => {
    const inp = e.target.closest('[data-ci]');
    if (!inp) return;
    cart[+inp.dataset.ci].qty = clamp(+inp.value || 1, 1, 20);
    saveCart(); renderCart();
  });
  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    $('#drawerBackdrop').hidden = false;
    const d = $('#cartDrawer');
    d.classList.add('open'); d.setAttribute('aria-hidden', 'false');
    setTimeout(() => d.focus(), 50);
  }
  function closeCart() {
    $('#drawerBackdrop').hidden = true;
    const d = $('#cartDrawer');
    d.classList.remove('open'); d.setAttribute('aria-hidden', 'true');
    lastFocus?.focus?.();
  }
  $('#cartBtn').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  $('#drawerBackdrop').addEventListener('click', closeCart);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#cartDrawer').classList.contains('open')) closeCart(); });
  $('#goCheckout').addEventListener('click', () => { closeCart(); location.hash = 'checkout'; });

  // ---------- Checkout ----------
  const ESTADOS = ['Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas'];
  const CP_RANGES = [[1, 16, 'Ciudad de México'], [20, 20, 'Aguascalientes'], [21, 22, 'Baja California'], [23, 23, 'Baja California Sur'], [24, 24, 'Campeche'], [25, 27, 'Coahuila'], [28, 28, 'Colima'], [29, 30, 'Chiapas'], [31, 33, 'Chihuahua'], [34, 35, 'Durango'], [36, 38, 'Guanajuato'], [39, 41, 'Guerrero'], [42, 43, 'Hidalgo'], [44, 49, 'Jalisco'], [50, 57, 'Estado de México'], [58, 61, 'Michoacán'], [62, 62, 'Morelos'], [63, 63, 'Nayarit'], [64, 67, 'Nuevo León'], [68, 71, 'Oaxaca'], [72, 75, 'Puebla'], [76, 76, 'Querétaro'], [77, 77, 'Quintana Roo'], [78, 79, 'San Luis Potosí'], [80, 82, 'Sinaloa'], [83, 85, 'Sonora'], [86, 86, 'Tabasco'], [87, 89, 'Tamaulipas'], [90, 90, 'Tlaxcala'], [91, 96, 'Veracruz'], [97, 97, 'Yucatán'], [98, 99, 'Zacatecas']];
  $('#estadoSel').insertAdjacentHTML('beforeend', ESTADOS.map((e) => `<option>${e}</option>`).join(''));

  const SHIPPING = [
    { id: 'estandar', name: 'Envío estándar', eta: [5, 7], price: 149, desc: 'Paquetería nacional con rastreo' },
    { id: 'express', name: 'Envío express', eta: [2, 3], price: 289, desc: 'Entrega prioritaria con seguro incluido' },
    { id: 'recoger', name: 'Recoger en taller', eta: [0, 0], price: 0, desc: 'Lun a sáb, 10:00 a 18:00 · te avisamos por WhatsApp' },
  ];
  const COUPONS = { RIVERA10: { type: 'pct', v: 10, label: '10% de descuento' }, ENVIOGRATIS: { type: 'ship', label: 'Envío estándar gratis' } };
  const co = { step: 1, ship: 'estandar', coupon: null, pay: 'card' };
  const form = $('#checkoutForm');

  function addBusinessDays(d, n) {
    const r = new Date(d);
    while (n > 0) { r.setDate(r.getDate() + 1); if (r.getDay() !== 0 && r.getDay() !== 6) n--; }
    return r;
  }
  const fmtDate = (d) => d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
  function etaText(s) {
    const prod = 5;
    if (s.id === 'recoger') return `Listo desde el ${fmtDate(addBusinessDays(new Date(), prod))}`;
    return `${fmtDate(addBusinessDays(new Date(), prod + s.eta[0]))} – ${fmtDate(addBusinessDays(new Date(), prod + s.eta[1]))}`;
  }
  function totals() {
    const st = subtotal();
    const c = co.coupon && COUPONS[co.coupon];
    const disc = c && c.type === 'pct' ? Math.round(st * c.v / 100) : 0;
    const s = SHIPPING.find((x) => x.id === co.ship);
    let ship = s.price;
    if (s.id === 'estandar' && (st - disc >= FREE_SHIP || (c && c.type === 'ship'))) ship = 0;
    const total = st - disc + ship;
    return { st, disc, ship, total, iva: total - total / 1.16, s };
  }
  function renderShipOptions() {
    const st = subtotal();
    $('#shipOptions').innerHTML = SHIPPING.map((s) => {
      const free = s.id === 'estandar' && (st >= FREE_SHIP || co.coupon === 'ENVIOGRATIS');
      return `<label class="radio-card"><input type="radio" name="ship" value="${s.id}" ${co.ship === s.id ? 'checked' : ''}>
        <span><b>${s.name}</b><em>${s.price === 0 || free ? 'Gratis' : money(s.price)}</em><small>${s.desc} · ${etaText(s)}</small></span></label>`;
    }).join('');
  }
  function renderSummary() {
    $('#sumItems').innerHTML = cart.map((i) => `
      <li><span class="sum-thumb"><img src="${esc(i.thumb || 'img/buscaminas.jpg')}" alt=""><i>${i.qty}</i></span>
      <span><b>${esc(i.name)}</b><small>${esc(i.size)} · ${matName(i.mat)}</small></span><b>${money(i.unit * i.qty)}</b></li>`).join('');
    const t = totals();
    $('#sumTotals').innerHTML = `
      <dt>Subtotal</dt><dd>${money(t.st)}</dd>
      ${t.disc ? `<dt class="disc">Descuento (${esc(co.coupon)})</dt><dd class="disc">−${money(t.disc)}</dd>` : ''}
      <dt>${esc(t.s.name)}</dt><dd>${t.ship ? money(t.ship) : 'Gratis'}</dd>
      <dt class="grand">Total</dt><dd class="grand">${money(t.total)}</dd>
      <dt class="tax">Incluye IVA (16%)</dt><dd class="tax">${money(t.iva)}</dd>`;
    const msi = $('#msiSel');
    const prev = msi.value;
    const opts = [[1, 'Pago de contado']];
    if (t.total >= 1500) opts.push([3, `3 meses sin intereses de ${money(t.total / 3)}`]);
    if (t.total >= 3000) opts.push([6, `6 meses sin intereses de ${money(t.total / 6)}`]);
    msi.innerHTML = opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
    if (opts.some((o) => String(o[0]) === prev)) msi.value = prev;
    $('#payBtn').textContent = `Pagar ${money(t.total)}`;
  }
  $('#couponForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = $('#couponInput').value.trim().toUpperCase();
    const msg = $('#couponMsg');
    if (COUPONS[code]) { co.coupon = code; msg.textContent = `Cupón aplicado: ${COUPONS[code].label}`; msg.classList.remove('err'); }
    else { co.coupon = null; msg.textContent = code ? 'Ese código no es válido.' : ''; msg.classList.add('err'); }
    renderShipOptions(); renderSummary();
  });
  $('#shipOptions').addEventListener('change', (e) => { co.ship = e.target.value; renderSummary(); });

  // Validación
  function setErr(input, msg) {
    const f = input.closest('.field');
    if (!f) return;
    f.classList.toggle('invalid', !!msg);
    let el = $('.err-text', f);
    if (msg) {
      if (!el) { el = document.createElement('span'); el.className = 'err-text'; f.appendChild(el); }
      el.textContent = msg;
      input.setAttribute('aria-invalid', 'true');
    } else { el?.remove(); input.removeAttribute('aria-invalid'); }
  }
  const FIELD_MSG = { email: 'Escribe un correo válido.', tel: 'Escribe 10 dígitos.', cp: 'El código postal tiene 5 dígitos.', rfc: 'RFC no válido.', cpfiscal: 'El código postal tiene 5 dígitos.' };
  function validateStep(step) {
    const sec = $(`.co-step[data-step="${step}"]`);
    let first = null;
    $$('input, select', sec).forEach((inp) => {
      if (inp.closest('[hidden]') || inp.type === 'checkbox' || inp.type === 'radio') return;
      const v = inp.value.trim();
      let msg = '';
      const required = inp.required || (inp.closest('#facturaBox') && ['rfc', 'razon', 'regimen', 'cpfiscal'].includes(inp.name));
      if (required && !v) msg = 'Este campo es obligatorio.';
      else if (v && inp.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = FIELD_MSG.email;
      else if (v && inp.pattern && !new RegExp(`^(?:${inp.pattern})$`).test(v)) msg = FIELD_MSG[inp.name] || 'Revisa este dato.';
      setErr(inp, msg);
      if (msg && !first) first = inp;
    });
    if (step === 3 && co.pay === 'card') first = validateCard() || first;
    if (first) first.focus();
    return !first;
  }
  form.addEventListener('input', (e) => {
    const t = e.target;
    if (t.name === 'tel' || t.name === 'cp' || t.name === 'cpfiscal') t.value = t.value.replace(/\D/g, '');
    if (t.closest('.field.invalid')) setErr(t, '');
    if (t.name === 'cp' && t.value.length === 5) {
      const n = +t.value.slice(0, 2);
      const st = CP_RANGES.find(([a, b]) => n >= a && n <= b);
      if (st) { form.estado.value = st[2]; setErr(form.estado, ''); }
    }
    if (['cc', 'ccname', 'ccexp', 'cvv'].includes(t.name)) cardInput(t);
    if (!['cc', 'ccexp', 'cvv'].includes(t.name)) saveDraft();
  });
  $('#facturaCheck').addEventListener('change', (e) => { $('#facturaBox').hidden = !e.target.checked; });
  $$('input[name=pay]').forEach((r) => r.addEventListener('change', () => {
    co.pay = $('input[name=pay]:checked').value;
    $$('.pay-panel').forEach((p) => { p.hidden = p.dataset.pay !== co.pay; });
    $('#payError').textContent = '';
  }));

  // Tarjeta
  const brandOf = (n) => /^3[47]/.test(n) ? 'AMEX' : /^4/.test(n) ? 'VISA' : /^(5[1-5]|2[2-7])/.test(n) ? 'MASTERCARD' : 'TARJETA';
  function luhn(n) {
    let s = 0, alt = false;
    for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; }
    return s % 10 === 0;
  }
  function cardInput(t) {
    if (t.name === 'cc') {
      const d = t.value.replace(/\D/g, '').slice(0, 16);
      const amex = brandOf(d) === 'AMEX';
      t.value = amex ? d.slice(0, 15).replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' ')) : d.replace(/(\d{4})(?=\d)/g, '$1 ');
      $('#cvBrand').textContent = brandOf(d);
      $('#cvNum').textContent = (t.value || '•••• •••• •••• ••••');
    } else if (t.name === 'ccexp') {
      let d = t.value.replace(/\D/g, '').slice(0, 4);
      if (d.length >= 3) d = d.slice(0, 2) + '/' + d.slice(2);
      t.value = d;
      $('#cvExp').textContent = d || 'MM/AA';
    } else if (t.name === 'cvv') t.value = t.value.replace(/\D/g, '').slice(0, 4);
    else if (t.name === 'ccname') $('#cvName').textContent = t.value.toUpperCase() || 'NOMBRE DEL TITULAR';
  }
  function validateCard() {
    let first = null;
    const num = form.cc.value.replace(/\D/g, '');
    const amex = brandOf(num) === 'AMEX';
    const checks = [
      [form.cc, !num ? 'Escribe el número de tarjeta.' : (num.length !== (amex ? 15 : 16) || !luhn(num)) ? 'Número de tarjeta no válido.' : ''],
      [form.ccname, form.ccname.value.trim().length < 3 ? 'Escribe el nombre del titular.' : ''],
      [form.ccexp, (() => {
        const m = form.ccexp.value.match(/^(\d{2})\/(\d{2})$/);
        if (!m) return 'Usa el formato MM/AA.';
        const mm = +m[1], yy = 2000 + +m[2];
        if (mm < 1 || mm > 12) return 'Mes no válido.';
        const now = new Date();
        return (yy < now.getFullYear() || (yy === now.getFullYear() && mm < now.getMonth() + 1)) ? 'La tarjeta está vencida.' : '';
      })()],
      [form.cvv, form.cvv.value.length !== (amex ? 4 : 3) ? `El CVV tiene ${amex ? 4 : 3} dígitos.` : ''],
    ];
    checks.forEach(([inp, msg]) => { setErr(inp, msg); if (msg && !first) first = inp; });
    return first;
  }

  // Borrador de datos (sin datos de tarjeta)
  const DRAFT_KEY = 'rivera_checkout_v1';
  const DRAFT_FIELDS = ['nombre', 'apellidos', 'email', 'tel', 'cp', 'estado', 'municipio', 'colonia', 'calle', 'ext', 'int', 'refs'];
  function saveDraft() { store.set(DRAFT_KEY, Object.fromEntries(DRAFT_FIELDS.map((k) => [k, form[k].value]))); }
  function loadDraft() { const d = store.get(DRAFT_KEY, {}); DRAFT_FIELDS.forEach((k) => { if (d[k]) form[k].value = d[k]; }); }

  function goStep(n) {
    co.step = n;
    $$('.co-step').forEach((s) => { s.hidden = +s.dataset.step !== n; });
    $$('#stepper li').forEach((li, i) => {
      li.classList.toggle('is-current', i + 1 === n);
      li.classList.toggle('is-done', i + 1 < n);
    });
    if (n === 2) renderShipOptions();
    renderSummary();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  form.addEventListener('click', (e) => {
    const nx = e.target.closest('[data-next]');
    const pv = e.target.closest('[data-prev]');
    if (nx && validateStep(co.step)) goStep(+nx.dataset.next);
    if (pv) goStep(+pv.dataset.prev);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (co.step !== 3) return;
    const err = $('#payError');
    err.textContent = '';
    if (!validateStep(3)) return;
    if (!$('#termsCheck').checked) { err.textContent = 'Debes aceptar los términos de venta y el aviso de privacidad.'; return; }
    const overlay = document.createElement('div');
    overlay.className = 'processing';
    overlay.innerHTML = `<div class="spinner"></div><span>${co.pay === 'card' ? 'Procesando pago seguro…' : 'Generando tu referencia de pago…'}</span>`;
    document.body.appendChild(overlay);
    $('#payBtn').disabled = true;
    await new Promise((r) => setTimeout(r, 1700));
    overlay.remove();
    $('#payBtn').disabled = false;
    const num = form.cc.value.replace(/\D/g, '');
    if (co.pay === 'card' && num === '4000000000000002') {
      err.textContent = 'Tu banco rechazó el pago. Verifica los datos o intenta con otra tarjeta.';
      return;
    }
    completeOrder();
  });

  // ---------- Confirmación + WhatsApp ----------
  let lastOrder = null;
  function completeOrder() {
    const t = totals();
    const now = new Date();
    const id = `RIV-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const f = Object.fromEntries(new FormData(form).entries());
    const num = (f.cc || '').replace(/\D/g, '');
    const rand = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
    const payment = co.pay === 'card'
      ? { label: `${brandOf(num)} •••• ${num.slice(-4)}${+f.msi > 1 ? ` · ${f.msi} MSI` : ''}`, status: 'Aprobado', paid: true }
      : co.pay === 'oxxo'
        ? { label: 'Efectivo en OXXO', status: 'Pendiente de pago', paid: false, ref: rand(14).replace(/(\d{4})(?=\d)/g, '$1 ') }
        : { label: 'Transferencia SPEI', status: 'Pendiente de pago', paid: false, ref: '646180' + rand(12), bank: 'STP' };
    lastOrder = { id, date: now, items: cart.map((i) => ({ ...i })), t, f, payment, ship: t.s, eta: etaText(t.s), coupon: co.coupon };
    renderConfirmation();
    cart = []; saveCart(); renderCart();
    co.coupon = null; $('#couponInput').value = ''; $('#couponMsg').textContent = '';
    ['cc', 'ccname', 'ccexp', 'cvv'].forEach((k) => { form[k].value = ''; });
    $('#cvNum').textContent = '•••• •••• •••• ••••'; $('#cvName').textContent = 'NOMBRE DEL TITULAR'; $('#cvExp').textContent = 'MM/AA'; $('#cvBrand').textContent = 'TARJETA';
    $('#termsCheck').checked = false;
  }

  function addressLine(f) {
    return `${f.calle} ${f.ext}${f.int ? ' int. ' + f.int : ''}, col. ${f.colonia}, ${f.municipio}, ${f.estado}, CP ${f.cp}`;
  }
  function renderConfirmation() {
    const o = lastOrder;
    $('#checkoutGrid').hidden = true;
    $('#stepper').hidden = true;
    $('.back').hidden = true;
    $('#confirmView').hidden = false;
    $('#confirmTitle').textContent = o.payment.paid ? '¡Pedido confirmado!' : '¡Pedido recibido!';
    $('#confirmSub').textContent = `Pedido ${o.id} · Enviamos el resumen a ${o.f.email} y a tu WhatsApp.`;
    const payBlock = o.payment.ref
      ? `<h3>${o.payment.bank ? 'CLABE para transferir' : 'Referencia OXXO'}</h3><div class="pay-ref">${esc(o.payment.ref)}</div><p class="hint">Monto exacto: <b>${money(o.t.total)}</b> · Vence en 48 horas.</p>`
      : `<h3>Pago</h3><p>${esc(o.payment.label)} · <b style="color:var(--green)">${o.payment.status}</b></p>`;
    $('#confirmDetail').innerHTML = `
      <h3>Productos</h3>
      <ul class="sum-items">${o.items.map((i) => `<li><span class="sum-thumb"><img src="${esc(i.thumb || 'img/buscaminas.jpg')}" alt=""><i>${i.qty}</i></span><span><b>${esc(i.name)}</b><small>${itemDetail(i)}</small></span><b>${money(i.unit * i.qty)}</b></li>`).join('')}</ul>
      <dl class="totals">
        <dt>Subtotal</dt><dd>${money(o.t.st)}</dd>
        ${o.t.disc ? `<dt class="disc">Descuento</dt><dd class="disc">−${money(o.t.disc)}</dd>` : ''}
        <dt>${esc(o.ship.name)}</dt><dd>${o.t.ship ? money(o.t.ship) : 'Gratis'}</dd>
        <dt class="grand">Total</dt><dd class="grand">${money(o.t.total)}</dd>
      </dl>
      ${payBlock}
      <h3>${o.ship.id === 'recoger' ? 'Recolección' : 'Envío a'}</h3>
      <p>${esc(o.f.nombre + ' ' + o.f.apellidos)}<br>${o.ship.id === 'recoger' ? 'Taller Impresos y diseños Rivera' : esc(addressLine(o.f))}<br><span class="muted">${esc(o.ship.name)} · ${esc(o.eta)}</span></p>
      ${o.f.factura ? `<h3>Facturación</h3><p>${esc(o.f.rfc.toUpperCase())} · ${esc(o.f.razon)}<br><span class="muted">${esc(o.f.usocfdi)}</span></p>` : ''}
      <h3>Estado</h3>
      <ul class="timeline">
        <li class="done">Pedido recibido</li>
        <li class="${o.payment.paid ? 'done' : ''}">Pago ${o.payment.paid ? 'confirmado' : 'pendiente'}</li>
        <li>${o.items.some((i) => i.type === 'custom') ? 'Prueba de diseño por WhatsApp' : 'En producción'}</li>
        <li>${o.ship.id === 'recoger' ? 'Listo para recoger' : 'Enviado'}</li>
      </ul>`;
    renderWhatsApp('cliente');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function itemsText(items, detailed) {
    return items.map((i) => {
      let s = `• ${i.qty}× ${i.name} — ${i.size}, ${matName(i.mat).toLowerCase()} · ${money(i.unit * i.qty)}`;
      if (i.text) s += `\n   Texto: “${i.text}”`;
      if (detailed && i.type === 'custom') s += `\n   Forma: ${i.shape} · ${i.mode}\n   Archivo: ${i.file}${i.notes ? `\n   Notas: ${i.notes}` : ''}`;
      return s;
    }).join('\n');
  }
  function clientMessage(o) {
    const lines = [
      `¡Hola ${o.f.nombre}! 👋 Gracias por tu compra en *Impresos y diseños Rivera*.`,
      '',
      `🧾 Pedido *${o.id}*`,
      itemsText(o.items, false),
      '',
      `Subtotal: ${money(o.t.st)}`,
    ];
    if (o.t.disc) lines.push(`Descuento: −${money(o.t.disc)}`);
    lines.push(`${o.ship.name}: ${o.t.ship ? money(o.t.ship) : 'Gratis'}`, `*Total: ${money(o.t.total)}*`, '');
    lines.push(o.payment.paid ? `💳 Pago: ${o.payment.label} ✅` : `💵 Pago pendiente (${o.payment.label})\nReferencia: ${o.payment.ref}\nTienes 48 h para pagar.`);
    lines.push(o.ship.id === 'recoger' ? `🏭 Recoges en nuestro taller · ${o.eta}` : `📦 Envío a: ${addressLine(o.f)}\n🗓️ Entrega estimada: ${o.eta}`);
    return lines.join('\n');
  }
  function shopMessage(o) {
    return [
      `🆕 *Nuevo pedido web ${o.id}*`,
      '',
      `👤 ${o.f.nombre} ${o.f.apellidos}`,
      `📱 ${o.f.tel} · ✉️ ${o.f.email}`,
      '',
      '*Producción:*',
      itemsText(o.items, true),
      '',
      `*Total: ${money(o.t.total)}* · ${o.payment.paid ? 'PAGADO ✅' : 'PENDIENTE ⏳'} (${o.payment.label})`,
      `🚚 ${o.ship.name}${o.ship.id === 'recoger' ? '' : `\n${addressLine(o.f)}${o.f.refs ? `\nRef: ${o.f.refs}` : ''}`}`,
      o.f.factura ? `🧾 Factura: ${o.f.rfc.toUpperCase()} · ${o.f.razon} · ${o.f.usocfdi}` : '🧾 Sin factura',
    ].join('\n');
  }
  const waFormat = (s) => esc(s).replace(/\*([^*\n]+)\*/g, '<b>$1</b>');
  function renderWhatsApp(view) {
    const o = lastOrder;
    if (!o) return;
    const time = o.date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    const customs = o.items.filter((i) => i.type === 'custom' && i.thumb);
    let html = '<span class="wa-day">HOY</span>';
    if (view === 'cliente') {
      $('#waName').textContent = 'Impresos y diseños Rivera';
      $('#waStatus').textContent = 'cuenta de empresa';
      $('#waAvatar').textContent = 'R';
      $('#waAvatar').style.background = 'var(--red)';
      html += `<div class="bubble in has-btn">${waFormat(clientMessage(o))}<time>${time}</time><span class="wa-btn">Ver estado del pedido</span></div>`;
      customs.forEach((i) => {
        html += `<div class="bubble in"><img src="${esc(i.thumb)}" alt="Vista previa de tu diseño">Recibimos tu diseño ✅ Un diseñador lo revisará y te mandará la prueba final por aquí en menos de 24 h hábiles.<time>${time}</time></div>`;
      });
      html += `<div class="bubble out">¡Muchas gracias! 🙌<time>${time}</time></div>`;
    } else {
      const ini = (o.f.nombre[0] || 'C').toUpperCase();
      $('#waName').textContent = `${o.f.nombre} ${o.f.apellidos}`;
      $('#waStatus').textContent = `+52 ${o.f.tel.replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3')}`;
      $('#waAvatar').textContent = ini;
      $('#waAvatar').style.background = 'var(--blue)';
      html += `<div class="bubble in">${waFormat(shopMessage(o))}<time>${time}</time></div>`;
      customs.forEach((i) => { html += `<div class="bubble in"><img src="${esc(i.thumb)}" alt="Diseño del cliente">Diseño del cliente · ${esc(i.file)}<time>${time}</time></div>`; });
      html += `<div class="bubble out">Recibido 👍 Lo mandamos a producción.<time>${time}</time></div>`;
    }
    $('#waChat').innerHTML = html;
    $('#waChat').scrollTop = 0;
    $('#waShare').href = 'https://wa.me/?text=' + encodeURIComponent(view === 'cliente' ? clientMessage(o) : shopMessage(o));
    $('#waShare').textContent = view === 'cliente' ? 'Compartir resumen por WhatsApp' : 'Enviar pedido al taller por WhatsApp';
  }
  $('.wa-switch').addEventListener('click', (e) => {
    const b = e.target.closest('[data-wa]');
    if (!b) return;
    $$('.wa-switch .chip').forEach((c) => { c.classList.toggle('is-active', c === b); c.setAttribute('aria-selected', c === b); });
    renderWhatsApp(b.dataset.wa);
  });
  $('#newOrder').addEventListener('click', () => { location.hash = 'catalogo'; });

  // ---------- Vistas ----------
  function resetCheckout() {
    $('#checkoutGrid').hidden = false; $('#stepper').hidden = false; $('.back').hidden = false;
    $('#confirmView').hidden = true;
    $$('.wa-switch .chip').forEach((c, i) => { c.classList.toggle('is-active', i === 0); c.setAttribute('aria-selected', i === 0); });
  }
  function route() {
    const isCo = location.hash === '#checkout';
    if (isCo) {
      if (!cart.length) { location.replace('#catalogo'); toast('Tu carrito está vacío'); return; }
      stopCam();
      resetCheckout();
      $('#shopView').hidden = true; $('#checkoutView').hidden = false;
      document.title = 'Pagar | Impresos y diseños Rivera';
      goStep(1);
    } else {
      const wasCo = !$('#checkoutView').hidden;
      $('#shopView').hidden = false; $('#checkoutView').hidden = true;
      document.title = 'Espejos personalizados | Impresos y diseños Rivera';
      if (wasCo) {
        resetCheckout();
        const t = location.hash && document.getElementById(location.hash.slice(1));
        requestAnimationFrame(() => (t ? t.scrollIntoView() : window.scrollTo(0, 0)));
      }
    }
  }
  window.addEventListener('hashchange', route);
  $('#backToShop').addEventListener('click', () => { location.hash = 'catalogo'; });

  // ---------- Inicio ----------
  renderGrid();
  renderCustomSizes();
  renderCustom();
  renderCart();
  loadDraft();
  route();
  window.addEventListener('resize', () => { if (!$('#shopView').hidden) renderCustom(); });
})();
