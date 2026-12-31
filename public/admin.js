// Panel de la rotisería. La seguridad real está en las reglas (RLS) de Supabase.
const db = supabase.createClient(
  'https://jlkfkezziuzwkefecabh.supabase.co',
  'sb_publishable_rJSoJb56n55_OylL8bBjLg_DVIMnezq'
);
const $ = (id) => document.getElementById(id);
let productos = [];
let editando = null;

const avisar = (texto) => { $('aviso').textContent = texto; };

function revisar({ data, error }) {
  if (error) throw error;
  return data;
}

async function entrar() {
  const { data: { session } } = await db.auth.getSession();
  let esAdmin = false;
  if (session) {
    esAdmin = revisar(await db.from('admins').select('user_id')).length > 0;
    if (!esAdmin) {
      await db.auth.signOut();
      avisar('Este usuario no tiene permiso para administrar.');
    }
  }
  $('login').hidden = esAdmin;
  $('panel').hidden = !esAdmin;
  if (!esAdmin) return;

  const categorias = revisar(await db.from('categorias').select('*').order('orden'));
  $('categoria').replaceChildren(...categorias.map((c) => new Option(c.nombre, c.id)));
  await listar();
}

function boton(texto, accion) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texto;
  b.addEventListener('click', async () => {
    try { await accion(); } catch (error) { avisar('No se pudo: ' + error.message); }
  });
  return b;
}

async function listar() {
  productos = revisar(await db.from('productos').select('*').order('orden'));
  $('lista').replaceChildren(...productos.map((p) => {
    const fila = document.createElement('article');
    const img = document.createElement('img');
    img.src = p.foto || 'public/images/Logo.png';
    img.alt = '';
    const texto = document.createElement('p');
    const precio = p.precio === null ? 'Consultar' : '$' + p.precio.toLocaleString('es-AR');
    texto.textContent = `${p.nombre} · ${precio}${p.disponible ? '' : ' · OCULTO'}`;
    fila.append(img, texto,
      boton('Editar', () => editar(p)),
      boton(p.disponible ? 'Ocultar' : 'Mostrar', async () => {
        revisar(await db.from('productos').update({ disponible: !p.disponible }).eq('id', p.id));
        await listar();
      }),
      boton('Borrar', async () => {
        if (!confirm(`¿Borrar "${p.nombre}"? No se puede deshacer.`)) return;
        revisar(await db.from('productos').delete().eq('id', p.id));
        await borrarFoto(p.foto);
        limpiar();
        await listar();
        avisar('Borrado.');
      }));
    return fila;
  }));
}

function editar(p) {
  editando = p;
  $('tituloFicha').textContent = 'Editar ' + p.nombre;
  $('nombre').value = p.nombre;
  $('categoria').value = p.categoria;
  $('descripcion').value = p.descripcion;
  $('precio').value = p.precio ?? '';
  $('disponible').checked = p.disponible;
  $('foto').value = '';
  $('ficha').scrollIntoView();
}

function limpiar() {
  editando = null;
  $('ficha').reset();
  $('tituloFicha').textContent = 'Nueva comida';
}

// Achica la foto antes de subirla, para gastar poco espacio y datos
async function subirFoto(archivo) {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, 700 / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  const dibujo = lienzo.getContext('2d');
  dibujo.fillStyle = '#fff';
  dibujo.fillRect(0, 0, lienzo.width, lienzo.height);
  dibujo.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  const jpg = await new Promise((listo) => lienzo.toBlob(listo, 'image/jpeg', 0.8));
  const nombre = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  revisar(await db.storage.from('fotos').upload(nombre, jpg, { contentType: 'image/jpeg', cacheControl: '31536000' }));
  return db.storage.from('fotos').getPublicUrl(nombre).data.publicUrl;
}

async function borrarFoto(url) {
  const nombre = (url || '').split('/object/public/fotos/')[1];
  if (nombre) await db.storage.from('fotos').remove([nombre]);
}

$('login').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  avisar('Ingresando…');
  const { error } = await db.auth.signInWithPassword({ email: $('correo').value, password: $('clave').value });
  if (error) return avisar('Correo o contraseña incorrectos, o no hay conexión.');
  $('clave').value = '';
  avisar('');
  entrar().catch((e) => avisar('No se pudo cargar: ' + e.message));
});

$('ficha').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  $('guardar').disabled = true;
  avisar('Guardando…');
  try {
    const archivo = $('foto').files[0];
    const datos = {
      nombre: $('nombre').value.trim(),
      categoria: $('categoria').value,
      descripcion: $('descripcion').value.trim(),
      precio: $('precio').value === '' ? null : Number($('precio').value),
      disponible: $('disponible').checked
    };
    if (archivo) datos.foto = await subirFoto(archivo);
    if (editando) {
      revisar(await db.from('productos').update(datos).eq('id', editando.id));
      if (archivo) await borrarFoto(editando.foto);
    } else {
      datos.orden = Math.max(0, ...productos.map((p) => p.orden)) + 1;
      revisar(await db.from('productos').insert(datos));
    }
    limpiar();
    await listar();
    avisar('Guardado.');
  } catch (error) {
    avisar('No se pudo guardar: ' + error.message);
  }
  $('guardar').disabled = false;
});

$('cancelar').addEventListener('click', limpiar);
$('salir').addEventListener('click', async () => {
  await db.auth.signOut();
  location.reload();
});

entrar().catch((e) => avisar('No se pudo cargar: ' + e.message));
