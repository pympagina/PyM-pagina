// Categorías y extras. Usa las funciones de admin.js.
let categoriasPanel = [];
let extrasPanel = [];
let categoriaEditada = null;
let extraEditado = null;

const marcados = () => [...document.querySelectorAll('#extrasCategoria input:checked')].map((c) => c.value);

function dibujarCasillas(elegidos) {
  $('extrasCategoria').replaceChildren(...extrasPanel.map((e) => {
    const etiqueta = document.createElement('label');
    etiqueta.className = 'casilla';
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.value = e.id;
    casilla.checked = elegidos.includes(e.id);
    etiqueta.append(casilla, e.nombre);
    return etiqueta;
  }));
}

function filaPanel(texto, alEditar, alBorrar) {
  const fila = document.createElement('article');
  const p = document.createElement('p');
  p.textContent = texto;
  fila.append(p, boton('Editar', alEditar), boton('Borrar', alBorrar));
  return fila;
}

async function cargarCategorias() {
  categoriasPanel = revisar(await db.from('categorias').select('*').order('orden'));
  extrasPanel = revisar(await db.from('extras').select('*').order('nombre'));

  // Actualiza el desplegable de comidas sin perder lo elegido
  const elegida = $('categoria').value;
  $('categoria').replaceChildren(...categoriasPanel.map((c) => new Option(c.nombre, c.id)));
  if (categoriasPanel.some((c) => c.id === elegida)) $('categoria').value = elegida;

  dibujarCasillas(marcados());

  $('listaCategorias').replaceChildren(...categoriasPanel.map((c) => filaPanel(
    `${c.orden}. ${c.nombre}`,
    () => {
      categoriaEditada = c;
      $('tituloCategoria').textContent = 'Editar ' + c.nombre;
      $('nombreCategoria').value = c.nombre;
      $('ordenCategoria').value = c.orden;
      $('fotoCategoria').value = '';
      dibujarCasillas(c.extras);
      $('fichaCategoria').scrollIntoView();
    },
    async () => {
      const usadas = revisar(await db.from('productos').select('id').eq('categoria', c.id));
      if (usadas.length) return avisar(`"${c.nombre}" tiene ${usadas.length} comida(s). Cambialas de categoría o borralas primero.`);
      if (!confirm(`¿Borrar la categoría "${c.nombre}"?`)) return;
      revisar(await db.from('categorias').delete().eq('id', c.id));
      await borrarFoto(c.foto);
      limpiarCategoria();
      await cargarCategorias();
      avisar('Categoría borrada.');
    }
  )));

  $('listaExtras').replaceChildren(...extrasPanel.map((e) => filaPanel(
    `${e.nombre} · ${e.precio ? '+$' + e.precio.toLocaleString('es-AR') : 'sin cargo'}`,
    () => {
      extraEditado = e;
      $('tituloExtra').textContent = 'Editar ' + e.nombre;
      $('nombreExtra').value = e.nombre;
      $('precioExtra').value = e.precio;
      $('fichaExtra').scrollIntoView();
    },
    async () => {
      if (!confirm(`¿Borrar el extra "${e.nombre}"?`)) return;
      for (const c of categoriasPanel.filter((c) => c.extras.includes(e.id))) {
        revisar(await db.from('categorias').update({ extras: c.extras.filter((id) => id !== e.id) }).eq('id', c.id));
      }
      revisar(await db.from('extras').delete().eq('id', e.id));
      limpiarExtra();
      await cargarCategorias();
      avisar('Extra borrado.');
    }
  )));
}

function limpiarCategoria() {
  categoriaEditada = null;
  $('fichaCategoria').reset();
  $('tituloCategoria').textContent = 'Nueva categoría';
  dibujarCasillas([]);
}

function limpiarExtra() {
  extraEditado = null;
  $('fichaExtra').reset();
  $('tituloExtra').textContent = 'Nuevo extra';
}

function alGuardar(formulario, guardar) {
  $(formulario).addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const enviar = evento.submitter;
    enviar.disabled = true;
    avisar('Guardando…');
    try {
      await guardar();
      await cargarCategorias();
      avisar('Guardado.');
    } catch (error) {
      avisar('No se pudo guardar: ' + error.message);
    }
    enviar.disabled = false;
  });
}

alGuardar('fichaCategoria', async () => {
  const archivo = $('fotoCategoria').files[0];
  const orden = $('ordenCategoria').value;
  const datos = {
    nombre: $('nombreCategoria').value.trim(),
    orden: orden === '' ? Math.max(0, ...categoriasPanel.map((c) => c.orden)) + 1 : Number(orden),
    extras: marcados()
  };
  if (archivo) datos.foto = await subirFoto(archivo);
  if (categoriaEditada) {
    revisar(await db.from('categorias').update(datos).eq('id', categoriaEditada.id));
    if (archivo) await borrarFoto(categoriaEditada.foto);
  } else {
    revisar(await db.from('categorias').insert(datos));
  }
  limpiarCategoria();
});

alGuardar('fichaExtra', async () => {
  const datos = { nombre: $('nombreExtra').value.trim(), precio: Number($('precioExtra').value) };
  if (extraEditado) revisar(await db.from('extras').update(datos).eq('id', extraEditado.id));
  else revisar(await db.from('extras').insert(datos));
  limpiarExtra();
});

$('cancelarCategoria').addEventListener('click', limpiarCategoria);
$('cancelarExtra').addEventListener('click', limpiarExtra);

// Carga las listas al iniciar sesión. El setTimeout evita bloquear a Supabase.
db.auth.onAuthStateChange((evento, sesion) => {
  if (sesion) setTimeout(() => cargarCategorias().catch((e) => avisar('No se pudo cargar: ' + e.message)));
});
