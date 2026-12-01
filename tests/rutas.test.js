/* Pruebas de la navegacion con historial: node tests/rutas.test.js
   Lo que se prueba es que el boton de atras lleve a donde el usuario estuvo, y que una direccion
   rara nunca deje la app en blanco. La parte de DOM (pintar la pestaña) se prueba en humo. */
const fs = require('fs'), path = require('path'), vm = require('vm');

const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../docs/rutas.js'), 'utf8'), ctx);
const { RUTA, DE_RUTA, MISMO, VISTAS, SUBS } = ctx.RUTAS;

let fallos = 0, total = 0;
function comprueba(nombre, real, esperado) {
  total++;
  const a = JSON.stringify(real), b = JSON.stringify(esperado);
  if (a === b) console.log(`  ✓ ${nombre}`);
  else { fallos++; console.log(`  ✗ ${nombre}\n      esperado: ${b}\n      obtenido: ${a}`) }
}

console.log('\nDE PESTAÑA A DIRECCION');
comprueba('la vista inicial no lleva adorno', RUTA('seg', 'seg'), '#seg');
comprueba('la subpestaña Comprar hoy si viaja', RUTA('seg', 'hoy'), '#seg/hoy');
comprueba('las demas pestañas van solas', [RUTA('pos'), RUTA('res'), RUTA('par')], ['#pos', '#res', '#par']);
/* Si la subpestaña viajara fuera de Seguimiento, "#pos/hoy" seria una direccion valida que al
   volver atras mostraria Mis posiciones con la subpestaña de otra pestaña seleccionada. */
comprueba('la subpestaña NO viaja fuera de Seguimiento', RUTA('pos', 'hoy'), '#pos');
comprueba('una pestaña inventada cae en la inicial', RUTA('zzz', 'hoy'), '#seg');

console.log('\nDE DIRECCION A PESTAÑA');
comprueba('ida y vuelta de la vista inicial', DE_RUTA(RUTA('seg', 'seg')), { v: 'seg', s: 'seg' });
comprueba('ida y vuelta de Comprar hoy', DE_RUTA(RUTA('seg', 'hoy')), { v: 'seg', s: 'hoy' });
VISTAS.forEach(v => comprueba(`ida y vuelta de #${v}`, DE_RUTA(RUTA(v)).v, v));
comprueba('sin hash, la vista inicial', DE_RUTA(''), { v: 'seg', s: 'seg' });
comprueba('nulo, la vista inicial', DE_RUTA(null), { v: 'seg', s: 'seg' });
comprueba('solo la almohadilla, la vista inicial', DE_RUTA('#'), { v: 'seg', s: 'seg' });
/* Un cliente de correo o de mensajeria puede doblar la almohadilla al recortar un enlace. */
comprueba('almohadilla doblada', DE_RUTA('##res'), { v: 'res', s: 'seg' });
console.log('  (una direccion rara no puede dejar la app en blanco: cae en la vista inicial)');
comprueba('una pestaña que ya no existe', DE_RUTA('#grafico'), { v: 'seg', s: 'seg' });
comprueba('basura detras de la barra', DE_RUTA('#seg/zzz'), { v: 'seg', s: 'seg' });
comprueba('una subpestaña pedida en otra pestaña se ignora', DE_RUTA('#pos/hoy'), { v: 'pos', s: 'seg' });
comprueba('trozos de sobra se ignoran', DE_RUTA('#seg/hoy/9/x'), { v: 'seg', s: 'hoy' });

console.log('\nNO SE APILAN ENTRADAS INUTILES');
/* Sin esto, pulsar la pestaña en la que ya estas metia una entrada en el historial y el boton de
   atras se gastaba un toque sin mover nada de la pantalla. */
comprueba('pulsar donde ya estas es el mismo sitio', MISMO({ v: 'res', s: 'seg' }, DE_RUTA('#res')), true);
comprueba('"#seg" y "#seg/seg" son el mismo sitio', MISMO(DE_RUTA('#seg'), DE_RUTA('#seg/seg')), true);
comprueba('Oportunidades y Comprar hoy son sitios distintos', MISMO(DE_RUTA('#seg'), DE_RUTA('#seg/hoy')), false);
comprueba('dos pestañas distintas son sitios distintos', MISMO(DE_RUTA('#pos'), DE_RUTA('#res')), false);
comprueba('sin estado previo no hay sitio que comparar', MISMO(null, DE_RUTA('#res')), false);

console.log('\nLAS LISTAS CUADRAN CON LA PLANTILLA');
/* Si se añade o renombra una pestaña en plantilla.html y no aqui, la nueva no entraria en el
   historial y el boton de atras se saltaria esa pantalla. */
const plantilla = fs.readFileSync(path.join(__dirname, '../plantilla.html'), 'utf8');
const enHtml = [...plantilla.matchAll(/data-v="([a-z]+)"/g)].map(m => m[1]);
const subsHtml = [...plantilla.matchAll(/data-s="([a-z]+)"/g)].map(m => m[1]);
comprueba('las pestañas de rutas.js son las de la plantilla', VISTAS, enHtml);
comprueba('y las subpestañas tambien', SUBS, subsHtml);

console.log(`\n${total - fallos} de ${total} comprobaciones correctas`);
process.exit(fallos ? 1 : 0);
