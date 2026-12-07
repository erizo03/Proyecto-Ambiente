const sesionAdmin = JSON.parse(localStorage.getItem("sesionAdmin"));

if (!sesionAdmin) {
    alert("Debes iniciar sesión como administrador para ver esta página.");
    window.location.href = "Cuenta.html";
}

const estados = ["En preparación", "Enviado", "Entregado"];

let pedidos = JSON.parse(localStorage.getItem("pedidos")) || [];

function importarPedidosAnteriores() {

    const cuentas = [
        JSON.parse(localStorage.getItem("usuarioRegistrado")),
        JSON.parse(localStorage.getItem("sesionActiva"))
    ];

    let anteriores = [];

    cuentas.forEach(function(cuenta) {

        if (!cuenta || !cuenta.pedidos) {
            return;
        }

        cuenta.pedidos.forEach(function(pedido) {

            const yaExiste = pedidos.some(function(p) {
                return p.id == pedido.id && p.correo == cuenta.email;
            }) || anteriores.some(function(p) {
                return p.id == pedido.id && p.correo == cuenta.email;
            });

            if (yaExiste) {
                return;
            }

            let estado = pedido.estado;

            if (estado == "En camino") {
                estado = "Enviado";
            }

            anteriores.push({
                id: pedido.id,
                cliente: cuenta.nombre + " " + cuenta.apellidos,
                correo: cuenta.email,
                fecha: pedido.fecha,
                entrega: "No registrada",
                total: parseInt(String(pedido.total).replace(/\D/g, "")) || 0,
                estado: estado
            });
        });
    });

    if (anteriores.length > 0) {
        pedidos = anteriores.concat(pedidos);
        guardarPedidos();
    }
}

const tablaAdmin = document.getElementById("tablaAdmin");
const sinPedidos = document.getElementById("sinPedidos");

function formatoColones(monto) {
    return "₡" + monto.toLocaleString("es-CR");
}

function escaparTexto(texto) {
    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function guardarPedidos() {
    localStorage.setItem("pedidos", JSON.stringify(pedidos));
}

function mostrarResumen() {

    let totalVendido = 0;
    let preparacion = 0;

    pedidos.forEach(function(pedido) {

        totalVendido += pedido.total;

        if (pedido.estado == "En preparación") {
            preparacion++;
        }
    });

    document.getElementById("totalVendido").innerHTML = "<strong>" + formatoColones(totalVendido) + "</strong>";
    document.getElementById("cantidadPedidos").innerHTML = "<strong>" + pedidos.length + "</strong>";
    document.getElementById("enPreparacion").innerHTML = "<strong>" + preparacion + "</strong>";
}

function mostrarPedidos() {

    if (pedidos.length == 0) {
        sinPedidos.classList.remove("oculto");
    } else {
        sinPedidos.classList.add("oculto");
    }

    tablaAdmin.innerHTML = "";

    for (let indice = pedidos.length - 1; indice >= 0; indice--) {

        const pedido = pedidos[indice];

        let opciones = "";

        estados.forEach(function(estado) {

            let seleccionado = "";

            if (estado == pedido.estado) {
                seleccionado = "selected";
            }

            opciones += `<option value="${estado}" ${seleccionado}>${estado}</option>`;
        });

        tablaAdmin.innerHTML += `
            <tr>
                <td><strong>${escaparTexto(pedido.id)}</strong></td>
                <td>
                    ${escaparTexto(pedido.cliente)}<br>
                    <small class="text-muted">${escaparTexto(pedido.correo)}</small>
                </td>
                <td>
                    ${escaparTexto(pedido.fecha)}
                    ${pedido.hora ? `<br><small class="text-muted">${escaparTexto(pedido.hora)}</small>` : ""}
                </td>
                <td>${escaparTexto(pedido.entrega)}</td>
                <td>${formatoColones(pedido.total)}</td>
                <td>
                    <select class="form-select form-select-sm"
                            onchange="cambiarEstado(${indice}, this.value)">
                        ${opciones}
                    </select>
                </td>
            </tr>
        `;
    }

    mostrarResumen();
}

function cambiarEstado(indice, nuevoEstado) {

    pedidos[indice].estado = nuevoEstado;

    guardarPedidos();
    mostrarResumen();
}

let mensajes = JSON.parse(localStorage.getItem("mensajes")) || [];

const tablaMensajes = document.getElementById("tablaMensajes");
const sinMensajes = document.getElementById("sinMensajes");

function mostrarMensajes() {

    if (mensajes.length == 0) {
        sinMensajes.classList.remove("oculto");
    } else {
        sinMensajes.classList.add("oculto");
    }

    tablaMensajes.innerHTML = "";

    for (let indice = mensajes.length - 1; indice >= 0; indice--) {

        const mensaje = mensajes[indice];

        tablaMensajes.innerHTML += `
            <tr>
                <td>${escaparTexto(mensaje.fecha)}</td>
                <td>
                    ${escaparTexto(mensaje.nombre)}<br>
                    <small class="text-muted">${escaparTexto(mensaje.correo)}</small>
                </td>
                <td>${escaparTexto(mensaje.mensaje)}</td>
                <td>
                    <button type="button" class="btn btn-outline-danger btn-sm"
                            onclick="eliminarMensaje(${indice})">Eliminar</button>
                </td>
            </tr>
        `;
    }
}

function eliminarMensaje(indice) {

    mensajes.splice(indice, 1);

    localStorage.setItem("mensajes", JSON.stringify(mensajes));
    mostrarMensajes();
}

document.getElementById("btn-cerrar-sesion").addEventListener("click", function() {
    localStorage.removeItem("sesionAdmin");
    alert("Has cerrado sesión correctamente.");
    window.location.href = "../index.html";
});

if (sesionAdmin) {
    importarPedidosAnteriores();
    mostrarPedidos();
    mostrarMensajes();
}
