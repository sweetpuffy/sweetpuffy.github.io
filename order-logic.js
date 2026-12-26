(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SweetPuffyLogic = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const WHATSAPP_NUMBER = '5492235269826';
  const WHATSAPP_DISPLAY = '223 526 9826';
  const INSTAGRAM_HANDLE = '@sweetpuffy.ar';
  const INSTAGRAM_URL = 'https://www.instagram.com/sweetpuffy.ar/';
  const CONTACT_EMAIL = 'sweetpuffy@gmail.com';

  const LIMITS = Object.freeze({
    maxQty: 500,
    maxTitle: 42,
    maxMessage: 220,
    maxSignature: 36,
    maxName: 60,
    maxNotes: 220,
  });

  const CARD_THEMES = Object.freeze({
    celeste: Object.freeze({
      id: 'celeste',
      label: 'Celeste Nube',
      swatch: '#8FC8F5',
      bg: '#F2F9FF',
      border: '#72B4E8',
      ribbon: '#BFE2FF',
      ink: '#1E467A',
      accent: '#5EA9E6',
      cloudFill: '#DCEEFF',
      cloudStroke: '#65AAE0',
      highlightBg: '#E3F2FF',
    }),
    rosa: Object.freeze({
      id: 'rosa',
      label: 'Rosa Bombón',
      swatch: '#F48FB5',
      bg: '#FFF4F8',
      border: '#EC6FA0',
      ribbon: '#FFD4E5',
      ink: '#6E2144',
      accent: '#EE528E',
      cloudFill: '#FFE3EE',
      cloudStroke: '#E6679A',
      highlightBg: '#FFECF3',
    }),
    lila: Object.freeze({
      id: 'lila',
      label: 'Lila Dulce',
      swatch: '#B695D8',
      bg: '#F8F4FC',
      border: '#9B72C7',
      ribbon: '#E6D6F6',
      ink: '#482864',
      accent: '#79499A',
      cloudFill: '#EDE2F9',
      cloudStroke: '#8F63BE',
      highlightBg: '#F1E8FA',
    }),
    durazno: Object.freeze({
      id: 'durazno',
      label: 'Durazno Pastel',
      swatch: '#F8B994',
      bg: '#FFF8F3',
      border: '#EA986A',
      ribbon: '#FFE1CD',
      ink: '#6B3618',
      accent: '#E07B47',
      cloudFill: '#FFEBDC',
      cloudStroke: '#DF8759',
      highlightBg: '#FFF0E5',
    }),
  });

  const CARD_PRESETS = Object.freeze({
    aniversario: Object.freeze({
      id: 'aniversario',
      label: 'Aniversarios',
      theme: 'rosa',
      title: '¡Feliz aniversario!',
      message:
        'Por todos los momentos compartidos, las risas y el camino que seguimos construyendo juntos.\nQue nunca nos falten motivos dulces para celebrar.',
      signature: 'Con todo mi amor',
    }),
    mesadulce: Object.freeze({
      id: 'mesadulce',
      label: 'Mesa dulce',
      theme: 'celeste',
      title: 'Gracias por acompañarnos',
      message:
        'Un bombón de nube hecho con amor para endulzar este día tan especial.\n¡Gracias por venir y compartir nuestra mesa dulce!',
      signature: 'Con mucho cariño',
    }),
    gracias: Object.freeze({
      id: 'gracias',
      label: 'Agradecimiento',
      theme: 'lila',
      title: '¡Gracias por tanto!',
      message:
        'Un pequeño detalle hecho con amor para agradecerte tu compañía, tu ayuda y cada gesto lindo.\nOjalá este bombón de nube te saque una gran sonrisa hoy.',
      signature: 'Con mucho afecto',
    }),
    baby: Object.freeze({
      id: 'baby',
      label: 'Baby Shower',
      theme: 'durazno',
      title: '¡Bienvenido/a a este mundo!',
      message:
        'Gracias por venir a compartir la dulce espera y llenar este día de amor y ternura.\nNos llevamos el recuerdo más lindo de estar juntos.',
      signature: 'Te esperamos con amor',
    }),
    otro: Object.freeze({
      id: 'otro',
      label: 'Otro',
      theme: '',
      title: '',
      message: '',
      signature: '',
    }),
  });

  function clampInt(value, min, max) {
    const safeMin = Number.isFinite(min) ? Math.ceil(min) : 0;
    const safeMax = Number.isFinite(max) ? Math.floor(max) : safeMin;
    if (safeMax < safeMin) {
      return safeMin;
    }

    let parsed;
    if (typeof value === 'number') {
      parsed = value;
    } else if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed === '') {
        return safeMin;
      }
      parsed = Number(trimmed);
    } else {
      return safeMin;
    }

    if (!Number.isFinite(parsed)) {
      return safeMin;
    }

    const intVal = Math.trunc(parsed);
    if (intVal < safeMin) return safeMin;
    if (intVal > safeMax) return safeMax;
    return intVal;
  }

  function sanitizeText(value, maxLength, allowNewlines) {
    if (typeof value !== 'string') {
      return '';
    }
    const maxLen = clampInt(maxLength, 0, 10000);
    if (maxLen === 0) {
      return '';
    }

    // Remove ASCII control characters except \t, \n, \r (handled below)
    let cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');

    if (allowNewlines) {
      cleaned = cleaned
        .replace(/\r\n?/g, '\n')
        .split('\n')
        .map(function (line) {
          return line.replace(/[\t ]+/g, ' ').trim();
        })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    } else {
      cleaned = cleaned.replace(/[\r\n\t ]+/g, ' ').trim();
    }

    return cleaned.slice(0, maxLen).trim();
  }

  function getBoxFlavorHint(boxCount) {
    const count = clampInt(boxCount, 0, LIMITS.maxQty);
    if (count === 0) {
      return '';
    }
    if (count === 1) {
      return 'Con 1 caja para compartir recibís 1 sabor surtido (o nuestra versión favorita doble sabor según lote).';
    }
    return (
      'Con ' +
      count +
      ' cajas para compartir podés tener hasta ' +
      count +
      ' sabores diferentes (mínimo 1 sabor por caja, ¡muchas veces en doble sabor!).'
    );
  }

  function normalizeState(rawState) {
    const input = rawState && typeof rawState === 'object' ? rawState : {};
    const mode = input.mode === 'mayorista' ? 'mayorista' : 'minorista';
    const bags80 = clampInt(input.bags80, 0, LIMITS.maxQty);
    const boxes320 = clampInt(input.boxes320, 0, LIMITS.maxQty);
    const includeCard = Boolean(input.includeCard);
    const rawTheme = typeof input.cardTheme === 'string' ? input.cardTheme : 'celeste';
    const cardTheme = Object.prototype.hasOwnProperty.call(CARD_THEMES, rawTheme)
      ? rawTheme
      : 'celeste';

    return {
      mode: mode,
      bags80: bags80,
      boxes320: boxes320,
      includeCard: includeCard,
      cardTheme: cardTheme,
      cardTitle: sanitizeText(input.cardTitle, LIMITS.maxTitle, false),
      cardMessage: sanitizeText(input.cardMessage, LIMITS.maxMessage, true),
      cardSignature: sanitizeText(input.cardSignature, LIMITS.maxSignature, false),
      customerName: sanitizeText(input.customerName, LIMITS.maxName, false),
      notes: sanitizeText(input.notes, LIMITS.maxNotes, true),
    };
  }

  function buildWhatsAppMessage(rawState) {
    const state = normalizeState(rawState);
    const lines = [];

    lines.push('¡Hola Sweet Puffy! Quisiera hacer una consulta:');
    lines.push('');

    if (state.mode === 'mayorista') {
      lines.push('• Modalidad: Por mayor (Envío a todo el país)');
    } else {
      lines.push('• Modalidad: Por menor (Santa Clara del Mar)');
    }

    const items = [];
    if (state.bags80 > 0) {
      items.push(
        state.bags80 + ' ' + (state.bags80 === 1 ? 'bolsita individual' : 'bolsitas individuales')
      );
    }
    if (state.boxes320 > 0) {
      items.push(
        state.boxes320 + ' ' + (state.boxes320 === 1 ? 'caja para compartir' : 'cajas para compartir')
      );
    }

    if (items.length > 0) {
      lines.push('• Presentaciones: ' + items.join(' + '));
      lines.push('• Sabores: Surtidos (me encanta la opción doble sabor)');
      if (state.boxes320 >= 2) {
        lines.push(
          '• Combinación: Hasta ' + state.boxes320 + ' sabores distintos (mínimo 1 por caja)'
        );
      }
    } else {
      lines.push('• Consulta general de precios y disponibilidad (bolsitas individuales y cajas para compartir)');
    }

    if (state.includeCard) {
      const themeInfo = CARD_THEMES[state.cardTheme];
      lines.push('');
      lines.push('• Tarjetita personalizada (' + themeInfo.label + '):');
      if (state.cardTitle) {
        lines.push('  Título: ' + state.cardTitle);
      }
      if (state.cardMessage) {
        lines.push('  Dedicatoria: ' + state.cardMessage.replace(/\n/g, ' / '));
      }
      if (state.cardSignature) {
        lines.push('  Firma: ' + state.cardSignature);
      }
      if (!state.cardTitle && !state.cardMessage && !state.cardSignature) {
        lines.push('  Ocasión y dedicatoria: a coordinar por WhatsApp');
      }
    }

    if (state.customerName || state.notes) {
      lines.push('');
      if (state.customerName) {
        lines.push('• Nombre: ' + state.customerName);
      }
      if (state.notes) {
        lines.push('• Localidad / Notas: ' + state.notes.replace(/\n/g, ' / '));
      }
    }

    lines.push('');
    lines.push('¿Me podrían pasar precios y disponibilidad? ¡Muchas gracias!');

    return lines.join('\n');
  }

  function buildWhatsAppUrl(message, phone) {
    const targetPhone = phone === undefined ? WHATSAPP_NUMBER : String(phone).trim();
    if (!/^\d{8,15}$/.test(targetPhone)) {
      throw new Error('Número de WhatsApp inválido: debe contener entre 8 y 15 dígitos.');
    }
    const safeMessage = typeof message === 'string' ? message : '';
    return 'https://wa.me/' + targetPhone + '?text=' + encodeURIComponent(safeMessage);
  }

  return Object.freeze({
    WHATSAPP_NUMBER: WHATSAPP_NUMBER,
    WHATSAPP_DISPLAY: WHATSAPP_DISPLAY,
    INSTAGRAM_HANDLE: INSTAGRAM_HANDLE,
    INSTAGRAM_URL: INSTAGRAM_URL,
    CONTACT_EMAIL: CONTACT_EMAIL,
    LIMITS: LIMITS,
    CARD_THEMES: CARD_THEMES,
    CARD_PRESETS: CARD_PRESETS,
    clampInt: clampInt,
    sanitizeText: sanitizeText,
    getBoxFlavorHint: getBoxFlavorHint,
    normalizeState: normalizeState,
    buildWhatsAppMessage: buildWhatsAppMessage,
    buildWhatsAppUrl: buildWhatsAppUrl,
  });
}));
