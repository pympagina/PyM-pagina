// Carta y carrito, generados a partir de datos.js
const carrito = (function () {
  const CLAVE = 'pym-carrito';
  const disponibles = PRODUCTOS.filter((p) => p.disponible);
  const producto = (id) => disponibles.find((p) => p.id === id);
  const extrasDe = (p) => CATEGORIAS.find((c) => c.id === p.categoria)?.extras || [];
  let lineas = leer();

  function leer() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE)) || [];
      return guardado.filter((l) => producto(l.id) && l.cantidad > 0);
    } catch {
      return [];
    }
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lineas));
    } catch {
      // Sin almacenamiento, el carrito dura mientras la página esté abierta
    }
    dibujarContador();
  }

  // Suma a una línea sin extras; si no existe, crea una nueva
  function agregar(id) {
    if (!producto(id)) return;
    const linea = lineas.find((l) => l.id === id && l.extras.length === 0);
    if (linea) linea.cantidad = Math.min(50, linea.cantidad + 1);
    else lineas.push({ id, cantidad: 1, extras: [] });
    guardar();
  }

  const nombresExtras = (l) => EXTRAS.filter((e) => l.extras.includes(e.id)).map((e) => e.nombre);

  // null cuando falta el precio del producto
  function subtotal(l) {
    const base = producto(l.id).precio;
    if (base === null) return null;
    const extras = EXTRAS.filter((e) => l.extras.includes(e.id)).reduce((s, e) => s + e.precio, 0);
    return (base + extras) * l.cantidad;
  }

  function total() {
    const valores = lineas.map(subtotal);
    return valores.includes(null) ? null : valores.reduce((s, v) => s + v, 0);
  }

  const precio = (valor) => (valor === null ? 'A confirmar' : '$' + valor.toLocaleString('es-AR'));

  function detalle() {
    return lineas.map((l) => {
      const extras = nombresExtras(l);
      return `- ${l.cantidad} x ${producto(l.id).nombre}` + (extras.length ? ` (${extras.join(', ')})` : '');
    });
  }

  function crear(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto) elemento.textContent = texto;
    return elemento;
  }

  function boton(texto, clase, etiqueta, accion) {
    const b = crear('button', clase, texto);
    b.type = 'button';
    b.setAttribute('aria-label', etiqueta);
    b.addEventListener('click', accion);
    return b;
  }

  function imagen(ruta, texto) {
    const img = crear('img');
    img.src = ruta || 'public/images/Logo.png';
    img.alt = texto;
    img.loading = 'lazy';
    return img;
  }

  // Número de productos sobre el botón flotante
  function dibujarContador() {
    const flotante = document.querySelector('#carrito');
    if (!flotante) return;
    const cantidad = lineas.reduce((s, l) => s + l.cantidad, 0);
    let globo = flotante.querySelector('span');
    if (!globo) {
      globo = crear('span');
      globo.style.cssText = 'position:absolute;top:-6px;right:-6px;min-width:22px;padding:2px 6px;border-radius:11px;background:#ff7e5f;color:#140b07;font:700 13px sans-serif';
      flotante.append(globo);
    }
    globo.textContent = cantidad;
    globo.hidden = cantidad === 0;
    flotante.setAttribute('aria-label', `Ver pedido (${cantidad} productos)`);
  }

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
      mas.href = '#carta';
      mas.setAttribute('role', 'button');
      mas.setAttribute('aria-label', 'Agregar ' + p.nombre + ' al pedido');
      mas.addEventListener('click', (evento) => {
        evento.preventDefault();
        agregar(p.id);
        mas.textContent = '✓';
        setTimeout(() => { mas.textContent = '+'; }, 800);
      });
      fila.append(crear('strong', '', p.precio === null ? 'Consultar' : precio(p.precio)), mas);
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

  // Pedido: líneas del carrito
  const listaPedido = document.querySelector('#listaPedido');
  const selector = document.querySelector('#selectorProducto');

  function dibujarPedido() {
    if (!listaPedido) return;
    listaPedido.replaceChildren(...lineas.map((l, indice) => {
      const p = producto(l.id);
      const caja = crear('div', 'linea');
      const cabecera = crear('div', 'linea-cabecera');
      const controles = crear('div', 'cantidad');
      const cambiar = (paso) => {
        l.cantidad = Math.min(50, l.cantidad + paso);
        if (l.cantidad < 1) lineas.splice(indice, 1);
        guardar();
        dibujarPedido();
      };
      controles.append(
        boton('−', '', 'Quitar uno de ' + p.nombre, () => cambiar(-1)),
        crear('span', '', String(l.cantidad)),
        boton('+', '', 'Sumar uno de ' + p.nombre, () => cambiar(1))
      );
      cabecera.append(crear('strong', '', p.nombre), controles);
      caja.append(cabecera);

      EXTRAS.filter((e) => extrasDe(p).includes(e.id)).forEach((e) => {
        const opcion = crear('label', 'opcion');
        const casilla = crear('input');
        casilla.type = 'checkbox';
        casilla.checked = l.extras.includes(e.id);
        casilla.addEventListener('change', () => {
          l.extras = casilla.checked ? [...l.extras, e.id] : l.extras.filter((id) => id !== e.id);
          guardar();
          dibujarPedido();
        });
        opcion.append(casilla, ' ' + e.nombre + (e.precio ? ` +${precio(e.precio)}` : ''));
        caja.append(opcion);
      });

      caja.append(crear('p', 'subtotal', 'Subtotal: ' + precio(subtotal(l))));
      return caja;
    }));
    if (lineas.length === 0) listaPedido.append(crear('p', '', 'Todavía no agregaste productos.'));
    document.querySelector('#totalPedido').textContent = 'Total: ' + precio(total());
    document.querySelector('#vaciar').hidden = lineas.length === 0;
  }

  if (selector) {
    disponibles.forEach((p) => selector.add(new Option(p.nombre, p.id)));
    selector.addEventListener('change', () => {
      agregar(selector.value);
      selector.value = '';
      dibujarPedido();
    });
    document.querySelector('#vaciar').addEventListener('click', () => {
      lineas = [];
      guardar();
      dibujarPedido();
    });
  }

  dibujarContador();
  dibujarPedido();
  // Actualiza al volver con el botón "atrás" del navegador
  window.addEventListener('pageshow', () => {
    lineas = leer();
    dibujarContador();
    dibujarPedido();
  });

  return { detalle, total, precio };
})();
