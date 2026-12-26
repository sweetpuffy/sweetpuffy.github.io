import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const logic = require('../order-logic.js');

test('constantes de WhatsApp coinciden con la etiqueta de Sweet Puffy', () => {
  assert.equal(logic.WHATSAPP_NUMBER, '5492235269826');
  assert.equal(logic.WHATSAPP_DISPLAY, '223 526 9826');
});

test('constantes de Instagram apuntan al perfil limpio sin tracking', () => {
  assert.equal(logic.INSTAGRAM_HANDLE, '@sweetpuffy.ar');
  assert.equal(logic.INSTAGRAM_URL, 'https://www.instagram.com/sweetpuffy.ar/');
  const parsed = new URL(logic.INSTAGRAM_URL);
  assert.equal(parsed.search, '');
});

test('CONTACT_EMAIL coincide con el correo de Sweet Puffy', () => {
  assert.equal(logic.CONTACT_EMAIL, 'sweetpuffy@gmail.com');
});

test('CARD_PRESETS contiene exactamente aniversario, mesadulce, gracias, baby y otro', () => {
  assert.deepEqual(Object.keys(logic.CARD_PRESETS), [
    'aniversario',
    'mesadulce',
    'gracias',
    'baby',
    'otro',
  ]);
  assert.equal(logic.CARD_PRESETS.precursor, undefined);
  assert.equal(logic.CARD_PRESETS.cumple, undefined);
  assert.equal(logic.CARD_PRESETS.aniversario.label, 'Aniversarios');
  assert.equal(logic.CARD_PRESETS.mesadulce.label, 'Mesa dulce');
  assert.equal(logic.CARD_PRESETS.otro.label, 'Otro');
  assert.equal(logic.CARD_PRESETS.otro.theme, '');
  assert.equal(logic.CARD_PRESETS.otro.title, '');
});

test('buildWhatsAppMessage indica a coordinar cuando la tarjetita está vacía (opción Otro)', () => {
  const msg = logic.buildWhatsAppMessage({
    includeCard: true,
    cardTheme: 'lila',
    cardTitle: '',
    cardMessage: '',
    cardSignature: '',
  });
  assert.match(msg, /Tarjetita personalizada \(Lila Dulce\):/);
  assert.match(msg, /Ocasión y dedicatoria: a coordinar por WhatsApp/);
});

test('clampInt valida límites, negativos, strings y valores no numéricos', () => {
  assert.equal(logic.clampInt(3, 0, 500), 3);
  assert.equal(logic.clampInt('12', 0, 500), 12);
  assert.equal(logic.clampInt(3.9, 0, 500), 3);
  assert.equal(logic.clampInt(-5, 0, 500), 0);
  assert.equal(logic.clampInt(9999, 0, 500), 500);
  assert.equal(logic.clampInt('', 0, 500), 0);
  assert.equal(logic.clampInt('abc', 0, 500), 0);
  assert.equal(logic.clampInt(NaN, 0, 500), 0);
  assert.equal(logic.clampInt(Infinity, 0, 500), 0);
  assert.equal(logic.clampInt(null, 0, 500), 0);
  assert.equal(logic.clampInt(undefined, 0, 500), 0);
  assert.equal(logic.clampInt({}, 0, 500), 0);
});

test('sanitizeText limpia caracteres de control, espacios extra y respeta maxLength', () => {
  assert.equal(logic.sanitizeText(null, 40), '');
  assert.equal(logic.sanitizeText('  Hola\t\tmundo\n\nfeliz  ', 40, false), 'Hola mundo feliz');
  assert.equal(logic.sanitizeText('Linea 1\r\n\r\n\r\nLinea 2', 40, true), 'Linea 1\n\nLinea 2');
  assert.equal(logic.sanitizeText('abc\u0000\u0007def', 40, false), 'abcdef');
  assert.equal(logic.sanitizeText('x'.repeat(300), 42, false).length, 42);
  // Mantiene caracteres literales como texto plano sin ejecutarlos
  assert.equal(
    logic.sanitizeText('<script>alert(1)</script>', 60, false),
    '<script>alert(1)</script>'
  );
});

test('getBoxFlavorHint devuelve mensajes claros para 0, 1, 2 y 3 cajas', () => {
  assert.equal(logic.getBoxFlavorHint(0), '');
  assert.equal(logic.getBoxFlavorHint(-2), '');
  assert.match(logic.getBoxFlavorHint(1), /1 caja para compartir/i);
  assert.match(logic.getBoxFlavorHint(1), /doble sabor/i);
  assert.match(logic.getBoxFlavorHint(2), /2 cajas para compartir/i);
  assert.match(logic.getBoxFlavorHint(2), /hasta 2 sabores diferentes/i);
  assert.match(logic.getBoxFlavorHint(3), /3 cajas para compartir/i);
  assert.match(logic.getBoxFlavorHint(3), /hasta 3 sabores diferentes/i);
  assert.match(logic.getBoxFlavorHint(3), /mínimo 1 sabor por caja/i);
});

test('buildWhatsAppMessage genera consulta general cuando no hay cantidades', () => {
  const msg = logic.buildWhatsAppMessage({});
  assert.match(msg, /Sweet Puffy/);
  assert.match(msg, /Por menor \(Santa Clara del Mar\)/);
  assert.match(msg, /Consulta general de precios y disponibilidad/);
  assert.match(msg, /bolsitas individuales y cajas para compartir/i);
  assert.doesNotMatch(msg, /80\s*g|320\s*g/i);
  assert.doesNotMatch(msg, /Tarjetita personalizada/);
});

test('buildWhatsAppMessage soporta modalidad mayorista y combinación de cajas', () => {
  const msg = logic.buildWhatsAppMessage({
    mode: 'mayorista',
    bags80: 10,
    boxes320: 3,
    customerName: 'Camila',
    notes: 'Envío a Rosario',
  });
  assert.match(msg, /Por mayor \(Envío a todo el país\)/);
  assert.match(msg, /10 bolsitas individuales \+ 3 cajas para compartir/);
  assert.doesNotMatch(msg, /80\s*g|320\s*g/i);
  assert.match(msg, /doble sabor/);
  assert.match(msg, /Hasta 3 sabores distintos/);
  assert.match(msg, /Nombre: Camila/);
  assert.match(msg, /Envío a Rosario/);
});

test('buildWhatsAppMessage singulariza correctamente 1 bolsita y 1 caja', () => {
  const msg = logic.buildWhatsAppMessage({ bags80: 1, boxes320: 1 });
  assert.match(msg, /1 bolsita individual \+ 1 caja para compartir/);
  assert.doesNotMatch(msg, /Hasta 1 sabores/);
});

test('buildWhatsAppMessage incluye tarjetita personalizada cuando corresponde', () => {
  const msg = logic.buildWhatsAppMessage({
    bags80: 5,
    includeCard: true,
    cardTheme: 'rosa',
    cardTitle: '¡Feliz cumple!',
    cardMessage: 'Primera línea\nSegunda línea',
    cardSignature: 'Familia Gómez',
  });
  assert.match(msg, /Tarjetita personalizada \(Rosa Bombón\)/);
  assert.match(msg, /Título: ¡Feliz cumple!/);
  assert.match(msg, /Dedicatoria: Primera línea \/ Segunda línea/);
  assert.match(msg, /Firma: Familia Gómez/);
});

test('buildWhatsAppMessage recorta textos muy largos y neutraliza tema desconocido', () => {
  const msg = logic.buildWhatsAppMessage({
    includeCard: true,
    cardTheme: 'inexistente',
    cardTitle: 'A'.repeat(100),
    cardMessage: '<script>alert("xss")</script> ' + 'B'.repeat(400),
    cardSignature: 'C'.repeat(100),
  });
  assert.match(msg, /Celeste Nube/);
  const titleLine = msg.split('\n').find((line) => line.includes('Título:'));
  assert.ok(titleLine);
  assert.equal(titleLine.trim().replace('Título: ', '').length, logic.LIMITS.maxTitle);
  assert.match(msg, /<script>alert\("xss"\)<\/script>/);
});

test('buildWhatsAppUrl codifica URI correctamente y rechaza teléfonos inválidos', () => {
  const sample = '¡Hola Sweet Puffy! & prueba #1\nLínea 2';
  const url = logic.buildWhatsAppUrl(sample);
  assert.ok(url.startsWith('https://wa.me/5492235269826?text='));
  const parsed = new URL(url);
  assert.equal(parsed.origin, 'https://wa.me');
  assert.equal(parsed.pathname, '/5492235269826');
  assert.equal(parsed.searchParams.get('text'), sample);

  assert.throws(() => logic.buildWhatsAppUrl('hola', '+54 9 223'));
  assert.throws(() => logic.buildWhatsAppUrl('hola', 'javascript:alert(1)'));
  assert.throws(() => logic.buildWhatsAppUrl('hola', '123'));
});
