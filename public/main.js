// Este archivo también se carga en el inicio, donde no hay formulario
const formulario = document.querySelector('form');

if (formulario) {
    const numeroPedidos = '5493547631143';

    const datoNombre = document.querySelector('#datoNombre');
    const datoMensaje = document.querySelector('#datoMensaje');
    const datoDireccion = document.querySelector('#datoDireccion');
    const datoAbonar = document.querySelector('#datoAbonar');
    const textAbonar = document.querySelector('#textAbonar');
    const btnEnviar = document.querySelector('#btnEnviar');

    const elegido = (nombre) => document.querySelector(`input[name="${nombre}"]:checked`)?.value;

    // Muestra la dirección solo con envío, y el monto solo con efectivo
    function actualizarCampos() {
        const esEnvio = elegido('formaEntrega') === 'Envio a domicilio';
        const esEfectivo = elegido('metodoPago') === 'En efectivo';

        datoDireccion.disabled = !esEnvio;
        datoDireccion.style.opacity = esEnvio ? '1' : '0';
        datoAbonar.disabled = !esEfectivo;
        datoAbonar.style.opacity = esEfectivo ? '1' : '0';
        textAbonar.style.opacity = esEfectivo ? '1' : '0';
    }

    function enviar() {
        const nombre = datoNombre.value.trim();
        const direccion = datoDireccion.value.trim();
        const entrega = elegido('formaEntrega');
        const pago = elegido('metodoPago');

        const productos = [...document.querySelectorAll('input[data-producto]')]
            .filter((campo) => Number(campo.value) > 0)
            .map((campo) => `- ${Math.floor(Number(campo.value))} x ${campo.dataset.producto}`);

        const ingredientes = [...document.querySelectorAll('input[name="Ingrediente"]:checked')]
            .map((campo) => campo.value);

        const faltantes = [];
        if (productos.length === 0) faltantes.push('al menos un producto');
        if (!pago) faltantes.push('el método de pago');
        if (pago === 'En efectivo' && !(Number(datoAbonar.value) > 0)) faltantes.push('con cuánto abonás');
        if (!entrega) faltantes.push('la forma de entrega');
        if (!nombre) faltantes.push('tu nombre');
        if (entrega === 'Envio a domicilio' && !direccion) faltantes.push('la dirección');

        if (faltantes.length > 0) {
            alert('Para hacer el pedido falta: ' + faltantes.join(', ') + '.');
            return;
        }

        const lineas = ['*PEDIDO*', `Nombre: ${nombre}`, 'Productos:', ...productos];
        if (ingredientes.length > 0) lineas.push(`Ingredientes: ${ingredientes.join(', ')}`);
        lineas.push(`Forma de entrega: ${entrega}`);
        if (entrega === 'Envio a domicilio') lineas.push(`Dirección: ${direccion}`);
        lineas.push(pago === 'En efectivo' ? `Pago: en efectivo, abona con $${datoAbonar.value}` : 'Pago: por transferencia');
        if (datoMensaje.value.trim()) lineas.push(`Mensaje: ${datoMensaje.value.trim()}`);

        // encodeURIComponent evita que símbolos como & o # corten el mensaje
        window.location.href = `https://wa.me/${numeroPedidos}?text=${encodeURIComponent(lineas.join('\n'))}`;
    }

    formulario.addEventListener('change', actualizarCampos);
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        enviar();
    });
    btnEnviar.addEventListener('click', enviar);
}
