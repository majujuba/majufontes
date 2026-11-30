/* PLAYER PRÓPRIO DOS VÍDEOS COM SOM (video.abertura: A Substância, Gorducha)
   No lugar dos controles do navegador: play/pausa, linha do tempo ondulada (parte assistida roxo-escuro, resto lilás,
   bolinha azul que dá para arrastar), tempo em fonte de pixel e botão de som — tudo com o contorno "desenhado à mão"
   (filtro de ruído), sobre um degradê claro na parte de baixo do vídeo. Sem JavaScript, ficam os controles do navegador. */
(() => {
  const videos = [...document.querySelectorAll('video.abertura')];
  if (!videos.length) return;

  if (!document.querySelector('link[href*="Pixelify+Sans"]')) {
    const f = document.createElement('link');
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500&display=swap';
    document.head.appendChild(f);
  }

  const css = document.createElement('style');
  css.textContent = `
  .player { position: absolute; inset: 0; z-index: 0; }   /* z-index 0: os cantos recortados do bloco continuam por cima */
  .player > video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; display: block; }
  .player-barra { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; display: flex; align-items: center; gap: 1.8%;
    padding: 2.4% 3% 1.2%;
    transition: opacity .35s ease; user-select: none; -webkit-user-select: none; }
  .player.tocando:not(.mexendo) .player-barra { opacity: 0; }
  /* iPhone: o vídeo tocando é desenhado numa camada própria e cobria parte da barra; aqui a barra ganha a própria camada, por cima */
  .player > video { z-index: 0; }
  .player-barra { transform: translateZ(0); -webkit-transform: translateZ(0); }
  html.celular .player-barra { padding-bottom: 10px; }
  /* play grande no meio do vídeo (parado): deixa claro que é um vídeo e que dá para tocar */
  .player-grande { all: unset; position: absolute; left: 50%; top: 50%; z-index: 4; transform: translate(-50%, -50%) translateZ(0); cursor: pointer;
    width: clamp(84px, 13vw, 160px); aspect-ratio: 1; display: grid; place-items: center; transition: opacity .3s ease, transform .3s ease; }
  .player-grande:hover { transform: translate(-50%, -50%) translateZ(0) scale(1.06); }
  .player-grande:focus-visible { outline: 2px solid #3F3166; outline-offset: 4px; border-radius: 50%; }
  .player-grande svg { width: 100%; height: 100%; overflow: visible; }
  .player.tocando .player-grande { opacity: 0; pointer-events: none; }
  .player-barra button { all: unset; cursor: pointer; display: grid; place-items: center; flex: none; }
  .player-barra button:focus-visible, .player-linha:focus-visible { outline: 2px solid #3F3166; outline-offset: 3px; border-radius: 4px; }
  .player-barra svg { display: block; overflow: visible; }
  .player-play svg { width: clamp(12px, 1.8vw, 26px); height: clamp(14px, 2vw, 29px); }
  .player-som svg { width: clamp(15px, 2.1vw, 30px); height: clamp(14px, 1.9vw, 27px); }
  .player-linha { position: relative; flex: 1; height: clamp(14px, 1.8vw, 24px); cursor: pointer; touch-action: none; }
  .player-linha svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .player-bola { position: absolute; top: 50%; width: clamp(9px, 1.3vw, 18px); aspect-ratio: 1; border-radius: 50%; background: #8AADDC;
    transform: translate(-50%, -50%); filter: url(#player-aspero); }   /* recebe o mouse: o cursor vira a bolinha de "segurar" */
  .player-tempo { flex: none; font: 500 clamp(12px, 1.7vw, 24px)/1 'Pixelify Sans', monospace; color: #3F3166; letter-spacing: .04em;
    font-variant-numeric: tabular-nums; min-width: 3.2em; text-align: right; }
  .player-som.mudo .ondas { opacity: 0; }
  /* volume: passando o mouse no alto-falante, abre uma linha em pé acima dele (cheio = lilás, embaixo; vazio = azul; bolinha roxo-escuro) */
  .player-volume { position: relative; flex: none; display: grid; place-items: center; }
  .player-vol { position: absolute; left: 50%; bottom: 100%; width: clamp(18px, 2vw, 26px); height: clamp(70px, 8vw, 110px); margin-bottom: 6px;
    transform: translateX(-50%); cursor: pointer; touch-action: none; opacity: 0; visibility: hidden; transition: opacity .25s ease, visibility .25s; }
  .player-volume:hover .player-vol, .player-volume:focus-within .player-vol, .player-vol.arrastando { opacity: 1; visibility: visible; }
  .player-vol::after { content: ""; position: absolute; left: -10px; right: -10px; top: 0; bottom: -10px; }
  .vol-trilho, .vol-cheio { position: absolute; left: 50%; width: 32%; transform: translateX(-50%); border-radius: 99px; filter: url(#player-aspero); }
  .vol-trilho { top: 0; bottom: 0; background: #8AADDC; }
  .vol-cheio { bottom: 0; height: 100%; background: #7E62CC; }
  .vol-bola { position: absolute; left: 50%; bottom: 100%; width: 100%; aspect-ratio: 1; border-radius: 50%; background: #3F3166;
    transform: translate(-50%, 50%); filter: url(#player-aspero); z-index: 1; }
  `;
  document.head.appendChild(css);

  // filtro do contorno "à mão" (uma vez por página)
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true');
  defs.style.position = 'absolute';
  defs.innerHTML = `<filter id="player-aspero" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1300" height="300">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/>
    <feDisplacementMap in="SourceGraphic" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  document.body.appendChild(defs);

  const AZUL = '#8AADDC', ESCURO = '#3F3166', LILAS = '#7E62CC';
  const iconePlay = `<svg viewBox="0 0 30 34"><path d="M3 2 L28 17 L3 32 Z" fill="${AZUL}" stroke="${AZUL}" stroke-width="3" stroke-linejoin="round" filter="url(#player-aspero)"/></svg>`;
  const iconePausa = `<svg viewBox="0 0 30 34"><g stroke="${AZUL}" stroke-width="5" stroke-linecap="round" filter="url(#player-aspero)"><path d="M6 3 V31"/><path d="M24 3 V31"/></g></svg>`;
  const iconeSom = `<svg viewBox="0 0 44 40"><path d="M3 14 H11 L22 4 V36 L11 26 H3 Z" fill="${AZUL}" stroke="${AZUL}" stroke-width="3" stroke-linejoin="round" filter="url(#player-aspero)"/>
    <g class="ondas" fill="none" stroke="${AZUL}" stroke-width="3.4" stroke-linecap="round" filter="url(#player-aspero)"><path d="M28 14 Q32 20 28 26"/><path d="M34 9 Q42 20 34 31"/></g></svg>`;

  const tempo = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  videos.forEach(v => {
    v.removeAttribute('controls');
    const caixa = document.createElement('div');
    caixa.className = 'player';
    v.parentNode.insertBefore(caixa, v);
    caixa.appendChild(v);

    const barra = document.createElement('div');
    barra.className = 'player-barra';
    barra.innerHTML = `
      <button class="player-play" type="button" aria-label="tocar">${iconePlay}</button>
      <div class="player-linha" role="slider" tabindex="0" aria-label="posição do vídeo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <svg viewBox="0 0 1000 20" preserveAspectRatio="none" aria-hidden="true">
          <defs><clipPath id="assistido-${Math.random().toString(36).slice(2)}"><rect x="0" y="0" width="0" height="20"/></clipPath></defs>
          <path class="resto" d="M4 10 H996" stroke="${LILAS}" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#player-aspero)"/>
          <path class="feito" d="M4 10 H996" stroke="${ESCURO}" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#player-aspero)"/>
        </svg>
        <span class="player-bola" data-cursor="segurar"></span>
      </div>
      <span class="player-tempo">0:00</span>
      <div class="player-volume"><button class="player-som" type="button" aria-label="tirar o som">${iconeSom}</button>
        <div class="player-vol" role="slider" tabindex="0" aria-label="volume" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
          <span class="vol-trilho"></span><span class="vol-cheio"></span><span class="vol-bola" data-cursor="segurar"></span></div></div>`;
    caixa.appendChild(barra);
    const grande = document.createElement("button");
    grande.type = "button"; grande.className = "player-grande"; grande.setAttribute("aria-label", "tocar o vídeo"); grande.dataset.cursor = "link";
    grande.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${ESCURO}" fill-opacity=".55" stroke="${AZUL}" stroke-width="4" filter="url(#player-aspero)"/><path d="M40 30 L72 50 L40 70 Z" fill="${AZUL}" stroke="${AZUL}" stroke-width="5" stroke-linejoin="round" filter="url(#player-aspero)"/></svg>`;
    caixa.appendChild(grande);

    const btPlay = barra.querySelector('.player-play'), linha = barra.querySelector('.player-linha'),
      clip = barra.querySelector('clipPath'), rect = clip.querySelector('rect'), feito = barra.querySelector('.feito'),
      bola = barra.querySelector('.player-bola'), txt = barra.querySelector('.player-tempo'), btSom = barra.querySelector('.player-som');
    feito.setAttribute('clip-path', `url(#${clip.id})`);

    const atualiza = () => {
      const d = v.duration || 0, p = d ? v.currentTime / d : 0;
      rect.setAttribute('width', String(p * 1000));
      bola.style.left = (p * 100) + '%';
      linha.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      txt.textContent = tempo(v.currentTime > 0 || !d ? v.currentTime : d);
    };
    const estado = () => {
      const tocando = !v.paused && !v.ended;
      btPlay.innerHTML = tocando ? iconePausa : iconePlay;
      btPlay.setAttribute('aria-label', tocando ? 'pausar' : 'tocar');
      caixa.classList.toggle('tocando', tocando);
    };
    const alterna = () => { if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); };

    btPlay.addEventListener('click', e => { e.stopPropagation(); alterna(); });
    grande.addEventListener('click', e => { e.stopPropagation(); alterna(); });
    v.addEventListener('click', alterna);
    ['play', 'pause', 'ended'].forEach(ev => v.addEventListener(ev, estado));
    ['timeupdate', 'loadedmetadata', 'durationchange', 'seeked'].forEach(ev => v.addEventListener(ev, atualiza));

    // volume: o alto-falante liga/desliga o som; a linha em pé acima dele controla o volume (arrastar, clicar ou setas)
    const vol = barra.querySelector('.player-vol'), volCheio = vol.querySelector('.vol-cheio'), volBola = vol.querySelector('.vol-bola');
    const mostraVolume = () => {
      const n = v.muted ? 0 : v.volume;
      volCheio.style.height = (n * 100) + '%';
      volBola.style.bottom = (n * 100) + '%';
      vol.setAttribute('aria-valuenow', String(Math.round(n * 100)));
      btSom.classList.toggle('mudo', n === 0);
      btSom.setAttribute('aria-label', n === 0 ? 'ligar o som' : 'tirar o som');
    };
    v.addEventListener('volumechange', mostraVolume);
    btSom.addEventListener('click', e => {
      e.stopPropagation();
      if (v.muted || v.volume === 0) { v.muted = false; if (v.volume === 0) v.volume = 1; } else v.muted = true;
    });
    const volumePara = e => {
      const r = vol.getBoundingClientRect(), n = Math.min(1, Math.max(0, (r.bottom - e.clientY) / r.height));
      v.volume = n; v.muted = n === 0;
    };
    vol.addEventListener('pointerdown', e => {
      e.stopPropagation(); e.preventDefault();
      vol.setPointerCapture(e.pointerId); vol.classList.add('arrastando');
      volumePara(e);
      const move = ev => volumePara(ev);
      const solta = () => { vol.classList.remove('arrastando'); vol.removeEventListener('pointermove', move); vol.removeEventListener('pointerup', solta); vol.removeEventListener('pointercancel', solta); };
      vol.addEventListener('pointermove', move);
      vol.addEventListener('pointerup', solta);
      vol.addEventListener('pointercancel', solta);
    });
    vol.addEventListener('click', e => e.stopPropagation());
    vol.addEventListener('keydown', e => {
      const passo = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1 }[e.key];
      if (passo === undefined) return;
      e.preventDefault();
      const n = Math.min(1, Math.max(0, (v.muted ? 0 : v.volume) + passo));
      v.volume = n; v.muted = n === 0;
    });
    mostraVolume();

    // arrastar / clicar na linha
    const vaiPara = e => {
      const r = linha.getBoundingClientRect(), p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      if (v.duration) { v.currentTime = p * v.duration; atualiza(); }
    };
    linha.addEventListener('pointerdown', e => {
      e.stopPropagation();
      linha.setPointerCapture(e.pointerId);
      vaiPara(e);
      const move = ev => vaiPara(ev);
      const solta = () => { linha.removeEventListener('pointermove', move); linha.removeEventListener('pointerup', solta); linha.removeEventListener('pointercancel', solta); };
      linha.addEventListener('pointermove', move);
      linha.addEventListener('pointerup', solta);
      linha.addEventListener('pointercancel', solta);
    });
    linha.addEventListener('click', e => e.stopPropagation());
    linha.addEventListener('keydown', e => {
      if (!v.duration) return;
      if (e.key === 'ArrowRight') { v.currentTime = Math.min(v.duration, v.currentTime + 5); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { v.currentTime = Math.max(0, v.currentTime - 5); e.preventDefault(); }
    });

    // enquanto toca, a barra some; volta quando o mouse mexe (ou ao tocar a tela) e some de novo depois de 2 s parada
    let espera = 0;
    const mostra = () => {
      caixa.classList.add('mexendo');
      clearTimeout(espera);
      espera = setTimeout(() => caixa.classList.remove('mexendo'), 2000);
    };
    caixa.addEventListener('pointermove', mostra);
    caixa.addEventListener('pointerdown', mostra);
    caixa.addEventListener('focusin', mostra);

    estado(); atualiza();
  });
})();
