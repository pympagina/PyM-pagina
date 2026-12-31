// Carta, ventana de elección y carrito, generados a partir de los datos cargados
const carrito = (function () {
  const CLAVE = 'pym-carrito';
  const disponibles = PRODUCTOS.filter((p) => p.disponible);
  const producto = (id) => disponibles.find((p) => p.id === id);
  const extrasDe = (p) => {
    const ids = CATEGORIAS.find((c) => c.id === p.categoria)?.extras || [];
    return EXTRAS.filter((e) => ids.includes(e.id));
  };
  let lineas = leer();

  function leer() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE)) || [];
      return guardado
        .filter((l) => producto(l.id) && l.cantidad > 0)
        .map((l) => ({ ...l, extras: l.extras || [], nota: l.nota || '' }));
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

  // Junta con una línea igual (mismos extras y aclaración) o crea una nueva
  function agregar(id, cantidad, extras, nota) {
    const clave = [...extras].sort().join();
    const linea = lineas.find((l) => l.id === id && l.nota === nota && [...l.extras].sort().join() === clave);
    if (linea) linea.cantidad = Math.min(50, linea.cantidad + cantidad);
    else lineas.push({ id, cantidad, extras, nota });
    guardar();
  }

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
      const extras = EXTRAS.filter((e) => l.extras.includes(e.id)).map((e) => e.nombre);
      return `- ${l.cantidad} x ${producto(l.id).nombre}`
        + (extras.length ? ` (${extras.join(', ')})` : '')
        + (l.nota ? ` | Aclaración: ${l.nota}` : '');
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

  // Controles − cantidad +, usados en la ventana y en el carrito
  function contador(nombre, valor, cambiar) {
    const controles = crear('div', 'cantidad');
    const numero = crear('span', '', String(valor));
    controles.append(
      boton('−', '', 'Quitar uno de ' + nombre, () => cambiar(-1, numero)),
      numero,
      boton('+', '', 'Sumar uno de ' + nombre, () => cambiar(1, numero))
    );
    return controles;
  }

  // Casillas de extras; "elegidos" se actualiza al marcarlas
  function casillas(p, elegidos, alCambiar) {
    return extrasDe(p).map((e) => {
      const opcion = crear('label', 'opcion');
      const casilla = crear('input');
      casilla.type = 'checkbox';
      casilla.checked = elegidos.has(e.id);
      casilla.addEventListener('change', () => {
        if (casilla.checked) elegidos.add(e.id);
        else elegidos.delete(e.id);
        alCambiar();
      });
      opcion.append(casilla, ' ' + e.nombre + (e.precio ? ` +${precio(e.precio)}` : ''));
      return opcion;
    });
  }

  function campoNota(valor) {
    const etiqueta = crear('label', 'campo', 'Aclaración (opcional)');
    const entrada = crear('input');
    entrada.type = 'text';
    entrada.maxLength = 100;
    entrada.placeholder = 'Ej.: sin mayonesa';
    entrada.value = valor;
    etiqueta.append(entrada);
    return { etiqueta, entrada };
  }

  // Ventana que se abre al tocar "+" en la carta
  function elegir(p, alAgregar) {
    const ventana = crear('dialog');
    ventana.id = 'elegir';
    ventana.setAttribute('aria-label', 'Elegir ' + p.nombre);
    const elegidos = new Set();
    let cantidad = 1;
    const nota = campoNota('');
    const confirmar = boton('', 'confirmar', 'Agregar al pedido', () => {
      agregar(p.id, cantidad, [...elegidos], nota.entrada.value.trim());
      ventana.close();
      alAgregar();
    });
    const actualizar = () => {
      const valor = subtotal({ id: p.id, cantidad, extras: [...elegidos] });
      confirmar.textContent = 'Agregar · ' + precio(valor);
    };

    ventana.append(boton('×', 'cerrar', 'Cerrar', () => ventana.close()), crear('h3', '', p.nombre), crear('p', '', p.descripcion));
    const opciones = casillas(p, elegidos, actualizar);
    if (opciones.length) ventana.append(crear('h4', '', 'Extras'), ...opciones);
    ventana.append(nota.etiqueta, contador(p.nombre, cantidad, (paso, numero) => {
      cantidad = Math.max(1, Math.min(50, cantidad + paso));
      numero.textContent = cantidad;
      actualizar();
    }), confirmar);

    ventana.addEventListener('close', () => ventana.remove());
    document.body.append(ventana);
    actualizar();
    ventana.showModal();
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
      const mas = boton('+', 'mas', 'Elegir ' + p.nombre, () => elegir(p, () => {
        mas.textContent = '✓';
        setTimeout(() => { mas.textContent = '+'; }, 900);
      }));
      fila.append(crear('strong', '', p.precio === null ? 'Consultar' : precio(p.precio)), mas);
      tarjeta.append(imagen(p.foto, p.nombre), crear('h3', '', p.nombre), crear('p', '', p.descripcion), fila);
      return tarjeta;
    }));
    if (lista.length === 0) grilla.append(crear('p', '', 'Por ahora no hay productos en esta categoría.'));
    verTodo.hidden = !categoria;
  }

  if (grilla) {
    CATEGORIAS.forEach((c) => {
      const enlace = crear('a', 'elementosCat');
      enlace.href = '#carta';
      enlace.append(imagen(c.foto, ''), crear('span', '', c.nombre));
      enlace.addEventListener('click', () => mostrar(c.id));
      categorias.append(enlace);
    });
    verTodo.addEventListener('click', () => mostrar());
    mostrar();
  }

  // Pedido: líneas del carrito, editables
  const listaPedido = document.querySelector('#listaPedido');
  const vaciar = document.querySelector('#vaciar');

  function dibujarPedido() {
    if (!listaPedido) return;
    listaPedido.replaceChildren(...lineas.map((l, indice) => {
      const p = producto(l.id);
      const caja = crear('div', 'linea');
      const cabecera = crear('div', 'linea-cabecera');
      cabecera.append(crear('strong', '', p.nombre), contador(p.nombre, l.cantidad, (paso) => {
        l.cantidad = Math.min(50, l.cantidad + paso);
        if (l.cantidad < 1) lineas.splice(indice, 1);
        guardar();
        dibujarPedido();
      }));
      const elegidos = new Set(l.extras);
      const nota = campoNota(l.nota);
      nota.entrada.addEventListener('input', () => {
        l.nota = nota.entrada.value.trim();
        guardar();
      });
      caja.append(cabecera, ...casillas(p, elegidos, () => {
        l.extras = [...elegidos];
        guardar();
        dibujarPedido();
      }), nota.etiqueta, crear('p', 'subtotal', 'Subtotal: ' + precio(subtotal(l))));
      return caja;
    }));
    if (lineas.length === 0) listaPedido.append(crear('p', '', 'Todavía no agregaste productos.'));
    document.querySelector('#totalPedido').textContent = 'Total: ' + precio(total());
    vaciar.hidden = lineas.length === 0;
  }

  vaciar?.addEventListener('click', () => {
    lineas = [];
    guardar();
    dibujarPedido();
  });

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
