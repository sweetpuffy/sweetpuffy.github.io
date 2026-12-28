(function () {
  'use strict';

  const logic = window.SweetPuffyLogic;
  if (!logic) {
    return;
  }

  const STORAGE_KEY = 'sweetpuffy_draft_v1';
  const DEFAULT_PRESET = logic.CARD_PRESETS.aniversario;

  const DEFAULT_STATE = {
    mode: 'minorista',
    bags80: 0,
    boxes320: 0,
    includeCard: false,
    cardTheme: DEFAULT_PRESET.theme,
    cardTitle: DEFAULT_PRESET.title,
    cardMessage: DEFAULT_PRESET.message,
    cardSignature: DEFAULT_PRESET.signature,
    customerName: '',
    notes: '',
    activePreset: DEFAULT_PRESET.id,
  };

  function loadDraft() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_STATE };
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return { ...DEFAULT_STATE };
      }
      const normalized = logic.normalizeState(parsed);
      const validPreset =
        typeof parsed.activePreset === 'string' &&
        Object.prototype.hasOwnProperty.call(logic.CARD_PRESETS, parsed.activePreset)
          ? parsed.activePreset
          : '';
      return {
        ...normalized,
        activePreset: validPreset,
      };
    } catch (_err) {
      return { ...DEFAULT_STATE };
    }
  }

  function saveDraft(currentState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    } catch (_err) {
      // Silencioso si localStorage está deshabilitado o lleno
    }
  }

  const state = loadDraft();

  // Elementos del DOM
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');

  const themeButtons = Array.from(document.querySelectorAll('[data-theme]'));
  const presetButtons = Array.from(document.querySelectorAll('[data-preset]'));
  const cardTitleInput = document.getElementById('card-title-input');
  const cardMessageInput = document.getElementById('card-message-input');
  const cardSignatureInput = document.getElementById('card-signature-input');
  const cardTitleCount = document.getElementById('card-title-count');
  const cardMessageCount = document.getElementById('card-message-count');
  const cardSignatureCount = document.getElementById('card-signature-count');
  const attachCardBtn = document.getElementById('attach-card-btn');

  const cardPreview = document.getElementById('card-preview');
  const previewTitle = document.getElementById('preview-title');
  const previewMessage = document.getElementById('preview-message');
  const previewSignature = document.getElementById('preview-signature');

  const modeButtons = Array.from(document.querySelectorAll('[data-mode-btn]'));
  const qtyBagsInput = document.getElementById('qty-bags80');
  const qtyBoxesInput = document.getElementById('qty-boxes320');
  const stepperButtons = Array.from(document.querySelectorAll('[data-step-target]'));
  const boxHint = document.getElementById('box-hint');
  const includeCardCheckbox = document.getElementById('include-card-checkbox');
  const cardSummaryPill = document.getElementById('card-summary-pill');
  const cardSummaryText = document.getElementById('card-summary-text');
  const customerNameInput = document.getElementById('customer-name-input');
  const notesInput = document.getElementById('notes-input');

  const waMessagePreview = document.getElementById('wa-message-preview');
  const waSendLink = document.getElementById('wa-send-link');
  const waFloatLink = document.getElementById('wa-float-link');
  const copyMessageBtn = document.getElementById('copy-message-btn');
  const copyFeedback = document.getElementById('copy-feedback');

  const lightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));

  let copyFeedbackTimer = null;
  let lastLightboxTrigger = null;

  function renderCardDesigner() {
    if (cardPreview) {
      cardPreview.setAttribute('data-theme', state.cardTheme);
    }

    themeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.theme === state.cardTheme));
    });

    presetButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.preset === state.activePreset);
    });

    const safeTitle = state.cardTitle || 'Tu título especial';
    const safeMessage = state.cardMessage || 'Tu dedicatoria va a aparecer acá en vivo.';
    const safeSignature = state.cardSignature || 'Tu firma';

    if (previewTitle) previewTitle.textContent = safeTitle;
    if (previewMessage) previewMessage.textContent = safeMessage;
    if (previewSignature) previewSignature.textContent = safeSignature;

    if (cardTitleCount) {
      cardTitleCount.textContent = state.cardTitle.length + '/' + logic.LIMITS.maxTitle;
    }
    if (cardMessageCount) {
      cardMessageCount.textContent = state.cardMessage.length + '/' + logic.LIMITS.maxMessage;
    }
    if (cardSignatureCount) {
      cardSignatureCount.textContent =
        state.cardSignature.length + '/' + logic.LIMITS.maxSignature;
    }
  }

  function renderBuilder() {
    modeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.modeBtn === state.mode));
    });

    if (qtyBagsInput && document.activeElement !== qtyBagsInput) {
      qtyBagsInput.value = String(state.bags80);
    }
    if (qtyBoxesInput && document.activeElement !== qtyBoxesInput) {
      qtyBoxesInput.value = String(state.boxes320);
    }

    const hint = logic.getBoxFlavorHint(state.boxes320);
    if (boxHint) {
      boxHint.textContent = hint;
      boxHint.hidden = hint === '';
    }

    if (includeCardCheckbox) {
      includeCardCheckbox.checked = state.includeCard;
    }

    if (cardSummaryPill && cardSummaryText) {
      if (state.includeCard) {
        const themeInfo = logic.CARD_THEMES[state.cardTheme];
        const titleSnippet = state.cardTitle ? ' — "' + state.cardTitle + '"' : '';
        cardSummaryText.textContent = 'Tarjeta ' + themeInfo.label + titleSnippet;
        cardSummaryPill.hidden = false;
      } else {
        cardSummaryPill.hidden = true;
      }
    }

    const message = logic.buildWhatsAppMessage(state);
    const waUrl = logic.buildWhatsAppUrl(message);

    if (waMessagePreview) {
      waMessagePreview.textContent = message;
    }
    if (waSendLink) {
      waSendLink.setAttribute('href', waUrl);
    }
    if (waFloatLink) {
      waFloatLink.setAttribute('href', waUrl);
    }
  }

  function renderAll(persist) {
    renderCardDesigner();
    renderBuilder();
    if (persist) {
      saveDraft(state);
    }
  }

  function syncInputsFromState() {
    if (cardTitleInput) cardTitleInput.value = state.cardTitle;
    if (cardMessageInput) cardMessageInput.value = state.cardMessage;
    if (cardSignatureInput) cardSignatureInput.value = state.cardSignature;
    if (qtyBagsInput) qtyBagsInput.value = String(state.bags80);
    if (qtyBoxesInput) qtyBoxesInput.value = String(state.boxes320);
    if (customerNameInput) customerNameInput.value = state.customerName;
    if (notesInput) notesInput.value = state.notes;
    if (includeCardCheckbox) includeCardCheckbox.checked = state.includeCard;
  }

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function closeMobileMenu() {
    if (siteNav && navToggle) {
      siteNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  }

  // Menú móvil
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      const nextOpen = !siteNav.classList.contains('is-open');
      siteNav.classList.toggle('is-open', nextOpen);
      navToggle.setAttribute('aria-expanded', String(nextOpen));
    });

    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        closeMobileMenu();
        navToggle.focus();
      }
    });
  }

  // Temas de tarjetita
  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const chosen = btn.dataset.theme;
      if (Object.prototype.hasOwnProperty.call(logic.CARD_THEMES, chosen)) {
        state.cardTheme = chosen;
        renderAll(true);
      }
    });
  });

  // Presets de ocasión
  presetButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const preset = logic.CARD_PRESETS[btn.dataset.preset];
      if (!preset) return;
      state.activePreset = preset.id;
      if (preset.theme && Object.prototype.hasOwnProperty.call(logic.CARD_THEMES, preset.theme)) {
        state.cardTheme = preset.theme;
      }
      state.cardTitle = preset.title;
      state.cardMessage = preset.message;
      state.cardSignature = preset.signature;
      syncInputsFromState();
      renderAll(true);
      if (preset.id === 'otro' && cardTitleInput) {
        cardTitleInput.focus();
      }
    });
  });

  // Entradas de la tarjetita (sanitizadas para el mensaje pero manteniendo escritura fluida)
  if (cardTitleInput) {
    cardTitleInput.addEventListener('input', function () {
      state.activePreset = '';
      state.cardTitle = logic.sanitizeText(cardTitleInput.value, logic.LIMITS.maxTitle, false);
      renderAll(true);
    });
    cardTitleInput.addEventListener('blur', function () {
      cardTitleInput.value = state.cardTitle;
    });
  }

  if (cardMessageInput) {
    cardMessageInput.addEventListener('input', function () {
      state.activePreset = '';
      state.cardMessage = logic.sanitizeText(cardMessageInput.value, logic.LIMITS.maxMessage, true);
      renderAll(true);
    });
    cardMessageInput.addEventListener('blur', function () {
      cardMessageInput.value = state.cardMessage;
    });
  }

  if (cardSignatureInput) {
    cardSignatureInput.addEventListener('input', function () {
      state.activePreset = '';
      state.cardSignature = logic.sanitizeText(
        cardSignatureInput.value,
        logic.LIMITS.maxSignature,
        false
      );
      renderAll(true);
    });
    cardSignatureInput.addEventListener('blur', function () {
      cardSignatureInput.value = state.cardSignature;
    });
  }

  if (attachCardBtn) {
    attachCardBtn.addEventListener('click', function () {
      state.includeCard = true;
      renderAll(true);
      scrollToSection('armar-pedido');
    });
  }

  // Botones rápidos desde Presentaciones
  document.querySelectorAll('[data-pick-pack]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const target = btn.dataset.pickPack;
      if (target === 'bags80' && state.bags80 === 0) {
        state.bags80 = 1;
      } else if (target === 'boxes320' && state.boxes320 === 0) {
        state.boxes320 = 1;
      }
      syncInputsFromState();
      renderAll(true);
      scrollToSection('armar-pedido');
    });
  });

  // Botones rápidos desde Minorista / Mayorista
  document.querySelectorAll('[data-pick-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.mode = btn.dataset.pickMode === 'mayorista' ? 'mayorista' : 'minorista';
      renderAll(true);
      scrollToSection('armar-pedido');
    });
  });

  // Toggle modalidad en el armador
  modeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.mode = btn.dataset.modeBtn === 'mayorista' ? 'mayorista' : 'minorista';
      renderAll(true);
    });
  });

  // Steppers
  stepperButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const target = btn.dataset.stepTarget;
      const delta = Number(btn.dataset.stepDelta) || 0;
      if (target === 'bags80') {
        state.bags80 = logic.clampInt(state.bags80 + delta, 0, logic.LIMITS.maxQty);
        if (qtyBagsInput) qtyBagsInput.value = String(state.bags80);
      } else if (target === 'boxes320') {
        state.boxes320 = logic.clampInt(state.boxes320 + delta, 0, logic.LIMITS.maxQty);
        if (qtyBoxesInput) qtyBoxesInput.value = String(state.boxes320);
      }
      renderAll(true);
    });
  });

  if (qtyBagsInput) {
    qtyBagsInput.addEventListener('input', function () {
      state.bags80 = logic.clampInt(qtyBagsInput.value, 0, logic.LIMITS.maxQty);
      renderAll(true);
    });
    qtyBagsInput.addEventListener('blur', function () {
      qtyBagsInput.value = String(state.bags80);
    });
  }

  if (qtyBoxesInput) {
    qtyBoxesInput.addEventListener('input', function () {
      state.boxes320 = logic.clampInt(qtyBoxesInput.value, 0, logic.LIMITS.maxQty);
      renderAll(true);
    });
    qtyBoxesInput.addEventListener('blur', function () {
      qtyBoxesInput.value = String(state.boxes320);
    });
  }

  if (includeCardCheckbox) {
    includeCardCheckbox.addEventListener('change', function () {
      state.includeCard = Boolean(includeCardCheckbox.checked);
      renderAll(true);
    });
  }

  if (customerNameInput) {
    customerNameInput.addEventListener('input', function () {
      state.customerName = logic.sanitizeText(customerNameInput.value, logic.LIMITS.maxName, false);
      renderAll(true);
    });
    customerNameInput.addEventListener('blur', function () {
      customerNameInput.value = state.customerName;
    });
  }

  if (notesInput) {
    notesInput.addEventListener('input', function () {
      state.notes = logic.sanitizeText(notesInput.value, logic.LIMITS.maxNotes, true);
      renderAll(true);
    });
    notesInput.addEventListener('blur', function () {
      notesInput.value = state.notes;
    });
  }

  // Copiar mensaje
  function showCopyFeedback(text) {
    if (!copyFeedback) return;
    copyFeedback.textContent = text;
    if (copyFeedbackTimer) {
      window.clearTimeout(copyFeedbackTimer);
    }
    copyFeedbackTimer = window.setTimeout(function () {
      copyFeedback.textContent = '';
    }, 3500);
  }

  if (copyMessageBtn) {
    copyMessageBtn.addEventListener('click', function () {
      const text = logic.buildWhatsAppMessage(state);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            showCopyFeedback('¡Mensaje copiado! Ya podés pegarlo en WhatsApp.');
          })
          .catch(function () {
            fallbackCopy(text);
          });
      } else {
        fallbackCopy(text);
      }
    });
  }

  function fallbackCopy(text) {
    try {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(temp);
      if (copied) {
        showCopyFeedback('¡Mensaje copiado! Ya podés pegarlo en WhatsApp.');
      } else {
        showCopyFeedback('Seleccioná el texto de la burbuja para copiarlo manualmente.');
      }
    } catch (_err) {
      showCopyFeedback('Seleccioná el texto de la burbuja para copiarlo manualmente.');
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    if (typeof lightbox.close === 'function' && lightbox.open) {
      lightbox.close();
    } else {
      lightbox.removeAttribute('open');
    }
    if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === 'function') {
      lastLightboxTrigger.focus();
      lastLightboxTrigger = null;
    }
  }

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    const rawSrc = trigger.dataset.lightboxSrc || '';
    const safeAssetPattern = /^assets\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/;
    if (!safeAssetPattern.test(rawSrc)) return;

    const innerImg = trigger.querySelector('img');
    const altText = innerImg ? innerImg.alt : '';
    const captionText = trigger.dataset.lightboxCaption || altText;

    lastLightboxTrigger = trigger;
    lightboxImg.setAttribute('src', rawSrc);
    lightboxImg.setAttribute('alt', altText);
    lightboxCaption.textContent = captionText;

    if (typeof lightbox.showModal === 'function') {
      lightbox.showModal();
    } else {
      lightbox.setAttribute('open', '');
    }
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  if (lightbox) {
    lightboxTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        openLightbox(trigger);
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    lightbox.addEventListener('cancel', function (event) {
      event.preventDefault();
      closeLightbox();
    });
  }

  // Nubes pastel flotando suavemente unos milímetros alrededor de su posición anclada
  function initHeroClouds() {
    const stage = document.getElementById('hero-stage');
    if (!stage) return;
    const chips = Array.from(stage.querySelectorAll('.cloud-chip'));
    if (chips.length === 0) return;

    // Mitad de la velocidad anterior (4 velocidades distintas)
    const velocities = [
      { vx: 13.5, vy: 5 },
      { vx: -10, vy: 4.5 },
      { vx: 6.5, vy: -3 },
      { vx: -18, vy: -5.5 },
    ];

    // Posiciones ancladas en zigzag (1 y 3 arriba, 2 y 4 abajo en la misma línea)
    // Rango corto en px (~2.5–3 mm alrededor de cada punto)
    const layout = [
      { fx: 0.14, fy: 0.04, rx: 10, ry: 8 },  // idx 0 -> pos 1: arriba izquierda (Textura súper aireada)
      { fx: 0.36, fy: 0.78, rx: 11, ry: 8 },  // idx 1 -> pos 2: abajo centro-izq (Sabores frutales surtidos)
      { fx: 0.86, fy: 0.78, rx: 10, ry: 8 },  // idx 2 -> pos 4: abajo derecha (Mayorista a todo el país)
      { fx: 0.64, fy: 0.04, rx: 11, ry: 8 },  // idx 3 -> pos 3: arriba centro-der (Sabor múltiple)
    ];

    const clouds = chips.map(function (el, idx) {
      const vel = velocities[idx % velocities.length];
      const cfg = layout[idx % layout.length];
      const item = {
        el: el,
        x: 0,
        y: 0,
        ax: 0,
        ay: 0,
        rx: cfg.rx,
        ry: cfg.ry,
        fx: cfg.fx,
        fy: cfg.fy,
        vx: vel.vx,
        vy: vel.vy,
        paused: false,
      };
      el.addEventListener('mouseenter', function () {
        item.paused = true;
      });
      el.addEventListener('mouseleave', function () {
        item.paused = false;
      });
      el.addEventListener('focusin', function () {
        item.paused = true;
      });
      el.addEventListener('focusout', function () {
        item.paused = false;
      });
      return item;
    });

    function getGlobalBounds(c, stageW, stageH) {
      const halfW = c.el.offsetWidth / 2;
      const halfH = c.el.offsetHeight / 2;
      return {
        minX: -halfW,
        maxX: stageW - halfW,
        minY: -halfH,
        maxY: Math.max(0, stageH * 0.3 - c.el.offsetHeight),
      };
    }

    function getLocalBounds(c, stageW, stageH) {
      const g = getGlobalBounds(c, stageW, stageH);
      return {
        minX: Math.max(g.minX, c.ax - c.rx),
        maxX: Math.min(g.maxX, c.ax + c.rx),
        minY: Math.max(g.minY, c.ay - c.ry),
        maxY: Math.min(g.maxY, c.ay + c.ry),
      };
    }

    function placeClouds(resetPositions) {
      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      clouds.forEach(function (c) {
        const g = getGlobalBounds(c, stageW, stageH);
        // Centro de cada nube anclado en fx/fy dentro del rango permitido
        c.ax = Math.max(g.minX, Math.min(g.maxX, stageW * c.fx - c.el.offsetWidth / 2));
        c.ay = Math.max(g.minY, Math.min(g.maxY, g.minY + (g.maxY - g.minY) * c.fy));
        const b = getLocalBounds(c, stageW, stageH);
        if (resetPositions) {
          c.x = c.ax;
          c.y = c.ay;
        } else {
          if (c.x < b.minX) c.x = b.minX;
          if (c.x > b.maxX) c.x = b.maxX;
          if (c.y < b.minY) c.y = b.minY;
          if (c.y > b.maxY) c.y = b.maxY;
        }
        c.el.style.transform =
          'translate3d(' + c.x.toFixed(1) + 'px, ' + c.y.toFixed(1) + 'px, 0)';
      });
    }

    placeClouds(true);
    window.addEventListener('resize', function () {
      placeClouds(false);
    });

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let lastTime = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;

      clouds.forEach(function (c) {
        if (c.paused) return;
        const b = getLocalBounds(c, stageW, stageH);

        c.x += c.vx * dt;
        c.y += c.vy * dt;

        if (c.x <= b.minX) {
          c.x = b.minX;
          c.vx = Math.abs(c.vx);
        } else if (c.x >= b.maxX) {
          c.x = b.maxX;
          c.vx = -Math.abs(c.vx);
        }

        if (c.y <= b.minY) {
          c.y = b.minY;
          c.vy = Math.abs(c.vy);
        } else if (c.y >= b.maxY) {
          c.y = b.maxY;
          c.vy = -Math.abs(c.vy);
        }

        c.el.style.transform =
          'translate3d(' + c.x.toFixed(1) + 'px, ' + c.y.toFixed(1) + 'px, 0)';
      });

      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  // Render inicial
  syncInputsFromState();
  renderAll(false);
  initHeroClouds();
}());
