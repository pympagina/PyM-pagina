// Backup de la carta. Usa las funciones de admin.js y admin-categorias.js.
const TABLAS = ['extras', 'categorias', 'productos']; // en este orden se restauran

// Las fotos ya no se borran del almacenamiento: así un backup restaurado las encuentra
borrarFoto = async () => {};

$('descargar').addEventListener('click', async () => {
  try {
    const copia = { fecha: new Date().toISOString() };
    for (const tabla of TABLAS) copia[tabla] = revisar(await db.from(tabla).select('*'));
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(new Blob([JSON.stringify(copia, null, 2)], { type: 'application/json' }));
    enlace.download = `backup-pym-${copia.fecha.slice(0, 10)}.json`;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
    avisar('Backup descargado.');
  } catch (error) {
    avisar('No se pudo descargar: ' + error.message);
  }
});

$('restaurar').addEventListener('click', async () => {
  const archivo = $('archivoBackup').files[0];
  if (!archivo) return avisar('Primero elegí el archivo de backup.');
  try {
    const copia = JSON.parse(await archivo.text());
    if (!TABLAS.every((tabla) => Array.isArray(copia[tabla]))) throw new Error('el archivo no es un backup de PyM');
    if (!confirm('Se van a recuperar los datos del archivo y reemplazar los cambios hechos después. ¿Seguir?')) return;
    avisar('Restaurando…');
    for (const tabla of TABLAS) {
      if (copia[tabla].length) revisar(await db.from(tabla).upsert(copia[tabla]));
    }
    await listar();
    await cargarCategorias();
    $('fichaBackup').reset();
    avisar('Backup restaurado.');
  } catch (error) {
    avisar('No se pudo restaurar: ' + error.message);
  }
});
