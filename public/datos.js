// Carga la carta desde Supabase y después inicia la página.
// La clave "publishable" es pública: los permisos (RLS) solo dejan leer.
const SUPABASE_URL = 'https://jlkfkezziuzwkefecabh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_rJSoJb56n55_OylL8bBjLg_DVIMnezq';

var EXTRAS, CATEGORIAS, PRODUCTOS;

(async function () {
  const zonas = document.querySelectorAll('#grillaProductos, #listaPedido');
  const avisar = (texto) => zonas.forEach((zona) => {
    const p = document.createElement('p');
    p.textContent = texto;
    zona.replaceChildren(p);
  });

  async function leer(consulta) {
    const respuesta = await fetch(`${SUPABASE_URL}/rest/v1/${consulta}`, {
      headers: { apikey: SUPABASE_KEY }
    });
    if (!respuesta.ok) throw new Error(`${respuesta.status} ${await respuesta.text()}`);
    return respuesta.json();
  }

  function cargarScript(ruta) {
    const script = document.createElement('script');
    script.src = ruta;
    script.async = false; // respeta el orden
    document.body.append(script);
  }

  avisar('Cargando la carta…');
  try {
    [EXTRAS, CATEGORIAS, PRODUCTOS] = await Promise.all([
      leer('extras?select=*&order=nombre'),
      leer('categorias?select=*&order=orden'),
      leer('productos?select=*&order=orden')
    ]);
  } catch (error) {
    console.error('No se pudo leer Supabase:', error);
    avisar('No pudimos cargar la carta. Probá de nuevo o escribinos por WhatsApp.');
    return;
  }

  avisar('');
  cargarScript('public/carta.js');
  if (document.querySelector('form')) {
    cargarScript('public/buscador.js');
    cargarScript('public/main.js');
  }
})();
