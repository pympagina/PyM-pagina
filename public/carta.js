// Dibuja las categorías, la carta y la lista del pedido a partir de datos.js
(function () {
  const disponibles = PRODUCTOS.filter((p) => p.disponible);

  function crear(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto) elemento.textContent = texto;
    return elemento;
  }

  function imagen(ruta, texto) {
    const img = crear('img');
    img.src = ruta || 'public/images/Logo.png';
    img.alt = texto;
    img.loading = 'lazy';
    return img;
  }

  const precio = (valor) => (valor === null ? 'Consultar' : '$' + valor.toLocaleString('es-AR'));

  // Inicio: categorías y carta
  const categorias = document.querySelector('#listaCategorias');
  const grilla = document.querySelector('#grillaProductos');
  const verTodo = document.querySelector('#verTodo');

  function mostrar(categoria) {
    const lista = disponibles.filter((p) => !categoria || p.categoria === categoria);
    grilla.replaceChildren(...lista.map((p) => {
      const tarjeta = crear('article', 'producto');
      const fila = crear('div', 'fila');
      const mas = crear('a', 'mas', '+');
      mas.href = 'order.html?producto=' + encodeURIComponent(p.id);
      mas.setAttribute('aria-label', 'Pedir ' + p.nombre);
      fila.append(crear('strong', '', precio(p.precio)), mas);
      tarjeta.append(imagen(p.foto, p.nombre), crear('h3', '', p.nombre), crear('p', '', p.descripcion), fila);
      return tarjeta;
    }));
    if (lista.length === 0) grilla.append(crear('p', '', 'Por ahora no hay productos en esta categoría.'));
    categorias.querySelectorAll('a').forEach((a) => a.classList.toggle('activa', a.dataset.categoria === categoria));
    verTodo.hidden = !categoria;
  }

  if (grilla) {
    CATEGORIAS.forEach((c) => {
      const enlace = crear('a', 'elementosCat');
      enlace.href = '#carta';
      enlace.dataset.categoria = c.id;
      enlace.append(imagen(c.foto, ''), crear('span', '', c.nombre));
      enlace.addEventListener('click', () => mostrar(c.id));
      categorias.append(enlace);
    });
    verTodo.addEventListener('click', () => mostrar());
    mostrar();
  }

  // Pedido: cantidad de cada producto
  const listaPedido = document.querySelector('#listaPedido');

  if (listaPedido) {
    const preelegido = new URLSearchParams(window.location.search).get('producto');
    disponibles.forEach((p) => {
      const fila = crear('label', 'item', p.precio === null ? p.nombre : p.nombre + ' (' + precio(p.precio) + ')');
      const cantidad = crear('input');
      cantidad.type = 'number';
      cantidad.min = 0;
      cantidad.max = 50;
      cantidad.inputMode = 'numeric';
      cantidad.value = p.id === preelegido ? 1 : 0;
      cantidad.dataset.producto = p.nombre;
      fila.append(cantidad);
      listaPedido.append(fila);
    });
  }
})();
