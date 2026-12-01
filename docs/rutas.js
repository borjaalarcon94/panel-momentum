/* TRADUCIR PESTAÑA <-> DIRECCION. Puro, sin DOM: se puede probar sin navegador (tests/rutas.test.js).

   Las pestañas eran puro mostrar/ocultar, sin dejar rastro en el historial. Consecuencia: el boton
   de atras del navegador, o el gesto de atras del movil, NO volvia a la pestaña anterior, SALIA DE
   LA APP. Y como la app se instala en el movil (manifest con display:standalone), ahi no hay
   ninguna flecha de atras del navegador a la que recurrir.

   QUE ENTRA EN LA DIRECCION: solo la pestaña y la subpestaña, o sea los SITIOS donde has estado.
   El dia elegido y el orden de la tabla NO entran, aunque se podria: son ajustes DENTRO de una
   vista, y meterlos obligaria a pulsar atras diez veces para salir de Resultados. */
(function (raiz) {
  var VISTAS = ['seg', 'pos', 'res', 'par'];   // los data-v de las pestañas
  var SUBS = ['seg', 'hoy'];                   // los data-s de las subpestañas de Seguimiento

  /* La subpestaña solo viaja en la direccion cuando se esta en Seguimiento, que es la unica que
     tiene. Y "seg/seg" se escribe "#seg" a secas: la direccion por defecto no lleva adorno. */
  function RUTA(v, s) {
    /* Si la pestaña no se reconoce se cae en la vista INICIAL ENTERA, subpestaña incluida. Dejar
       caer solo la pestaña y conservar la subpestaña daba "#seg/hoy" al pedir una pestaña que no
       existe: un sitio que nadie pidio. Lo cazo tests/rutas.test.js. */
    if (VISTAS.indexOf(v) < 0) return '#' + VISTAS[0];
    return '#' + v + (v === 'seg' && s === 'hoy' ? '/hoy' : '');
  }

  /* Tolerante a proposito: una direccion escrita a mano, de una version vieja o recortada por un
     cliente de correo no puede dejar la app en blanco. Lo que no se entiende cae en la vista
     inicial, que es la misma que ve quien entra sin hash. */
  function DE_RUTA(h) {
    var t = String(h == null ? '' : h).replace(/^#+/, '').split('/');
    var v = VISTAS.indexOf(t[0]) >= 0 ? t[0] : VISTAS[0];
    var s = v === 'seg' && SUBS.indexOf(t[1]) >= 0 ? t[1] : SUBS[0];
    return { v: v, s: s };
  }

  /* Dos direcciones distintas pueden significar lo mismo ("#seg/seg" y "#seg"): comparar el texto
     daria una entrada de historial nueva por pulsar la pestaña en la que ya estas, y entonces atras
     no haria nada visible. Se comparan los SITIOS, no las cadenas. */
  function MISMO(a, b) {
    return !!a && !!b && a.v === b.v && a.s === b.s;
  }

  raiz.RUTAS = { VISTAS: VISTAS, SUBS: SUBS, RUTA: RUTA, DE_RUTA: DE_RUTA, MISMO: MISMO };
})(typeof window !== 'undefined' ? window : globalThis);
