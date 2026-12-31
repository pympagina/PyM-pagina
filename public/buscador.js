// Elegir productos en el pedido: buscador y lista por categoría
(function () {
  const buscador = document.querySelector('#buscador');
  const resultados = document.querySelector('#resultados');
  const selector = document.querySelector('#selectorProducto');
  const disponibles = PRODUCTOS.filter((p) => p.disponible);

  // Ignora mayúsculas y tildes: "sanguche" encuentra "Sánguche"
  const normalizar = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function fila(p) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'resultado';
    const nombre = document.createElement('span');
    nombre.textContent = p.nombre;
    const precio = document.createElement('strong');
    const valor = p.precio === null ? 'Consultar' : '$' + p.precio.toLocaleString('es-AR');
    precio.textContent = valor + '  +';
    boton.append(nombre, precio);
    boton.addEventListener('click', () => {
      // carta.js agrega el producto al cambiar este selector oculto
      selector.value = p.id;
      selector.dispatchEvent(new Event('change'));
      precio.textContent = 'Agregado ✓';
      setTimeout(() => { precio.textContent = valor + '  +'; }, 900);
    });
    return boton;
  }

  function dibujar() {
    const busqueda = normalizar(buscador.value.trim());

    if (busqueda) {
      const encontrados = disponibles.filter((p) => normalizar(p.nombre).includes(busqueda));
      resultados.replaceChildren(...encontrados.map(fila));
      if (encontrados.length === 0) resultados.textContent = 'No encontramos ese producto.';
      return;
    }

    const grupos = CATEGORIAS.map((c) => {
      const lista = disponibles.filter((p) => p.categoria === c.id);
      if (lista.length === 0) return null;
      const grupo = document.createElement('details');
      const titulo = document.createElement('summary');
      titulo.textContent = `${c.nombre} (${lista.length})`;
      grupo.append(titulo, ...lista.map(fila));
      return grupo;
    });
    resultados.replaceChildren(...grupos.filter(Boolean));
  }

  buscador.addEventListener('input', dibujar);
  // Que "Enter" no envíe el pedido
  buscador.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') evento.preventDefault();
  });
  dibujar();
})();
