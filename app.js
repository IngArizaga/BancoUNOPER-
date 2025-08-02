// Datos iniciales simulados
const cuentas = [
    { id: 1, banco: "Santander", numero: "****1234", saldo: 1500.50 },
    { id: 2, banco: "BBVA", numero: "****5678", saldo: 3000.75 },
    { id: 3, banco: "CaixaBank", numero: "****9012", saldo: 750.00 }
];

let historial = [
    { id: 1, tipo: "inicio", mensaje: "Sesión iniciada", fecha: new Date() }
];

let contactos = JSON.parse(localStorage.getItem('contactos')) || [
    { id: 1, nombre: "Mamá", banco: "BCP", cuenta: "1234567890", moneda: "PEN" },
    { id: 2, nombre: "Alquiler", banco: "Interbank", cuenta: "0987654321", moneda: "USD" }
];

// Elementos del DOM
const listaCuentas = document.getElementById("lista-cuentas");
const saldoTotalElement = document.getElementById("saldo-total");
const agregarCuentaBtn = document.getElementById("agregar-cuenta");
const ejecutarBtn = document.getElementById("ejecutar");
const tipoOperacion = document.getElementById("tipo-operacion");
const cuentaOrigenSelect = document.getElementById("cuenta-origen");
const tipoDestinoSelect = document.getElementById("tipo-destino");
const cuentaDestinoSelect = document.getElementById("cuenta-destino");
const contactoDestinoSelect = document.getElementById("contacto-destino");
const destinoContainer = document.getElementById("destino-container");
const montoInput = document.getElementById("monto");
const mensajeDiv = document.getElementById("mensaje");
const listaHistorial = document.getElementById("lista-historial");
const listaContactos = document.getElementById("lista-contactos");
const toggleThemeBtn = document.getElementById("toggle-theme");
const nuevoContactoBtn = document.getElementById("nuevo-contacto");
const contactoModal = document.getElementById("contacto-modal");
const guardarContactoBtn = document.getElementById("guardar-contacto");
const cancelarContactoBtn = document.getElementById("cancelar-contacto");
const tasasCambioDiv = document.getElementById("tasas-cambio");

// Variables para edición
let contactoEditando = null;

// Cargar datos al iniciar
document.addEventListener("DOMContentLoaded", () => {
    cargarCuentas();
    cargarHistorial();
    cargarContactos();
    actualizarSaldoTotal();
    actualizarTasasCambio();
    setInterval(actualizarTasasCambio, 300000); // Actualizar cada 5 minutos
    
    // Verificar tema
    if (localStorage.getItem("theme") === "dark") {
        document.body.setAttribute("data-theme", "dark");
        toggleThemeBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
});

// Cargar cuentas en selects y lista
function cargarCuentas() {
    listaCuentas.innerHTML = "";
    cuentaOrigenSelect.innerHTML = "";
    cuentaDestinoSelect.innerHTML = "";
    
    cuentas.forEach(cuenta => {
        // Lista principal
        const li = document.createElement("li");
        li.innerHTML = `
            <span><strong>${cuenta.banco}</strong> (${cuenta.numero})</span>
            <span>$${cuenta.saldo.toFixed(2)}</span>
        `;
        listaCuentas.appendChild(li);
        
        // Options para selects
        const optionOrigen = document.createElement("option");
        optionOrigen.value = cuenta.id;
        optionOrigen.textContent = `${cuenta.banco} (${cuenta.numero}) - $${cuenta.saldo.toFixed(2)}`;
        cuentaOrigenSelect.appendChild(optionOrigen.cloneNode(true));
        
        const optionDestino = optionOrigen.cloneNode(true);
        cuentaDestinoSelect.appendChild(optionDestino);
    });
}

// Cargar historial
function cargarHistorial() {
    listaHistorial.innerHTML = "";
    historial.slice().reverse().forEach(item => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span>${item.mensaje}</span>
            <small>${formatFecha(item.fecha)}</small>
        `;
        listaHistorial.appendChild(li);
    });
}

// Cargar contactos
function cargarContactos() {
    listaContactos.innerHTML = "";
    contactoDestinoSelect.innerHTML = '<option value="">Seleccionar contacto</option>';
    
    contactos.forEach(contacto => {
        // Lista principal
        const li = document.createElement("li");
        li.dataset.id = contacto.id;
        li.innerHTML = `
            <span>${contacto.nombre ? contacto.nombre + ' - ' : ''}${contacto.banco} (${contacto.cuenta})</span>
            <div>
                <button class="btn-editar"><i class="fas fa-edit"></i></button>
                <button class="btn-eliminar"><i class="fas fa-trash"></i></button>
            </div>
        `;
        listaContactos.appendChild(li);
        
        // Options para select
        const option = document.createElement("option");
        option.value = contacto.id;
        option.textContent = `${contacto.nombre ? contacto.nombre + ' - ' : ''}${contacto.banco} (${contacto.cuenta})`;
        contactoDestinoSelect.appendChild(option);
    });
    
    // Event listeners para botones
    document.querySelectorAll('.btn-editar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.closest('li').dataset.id);
            editarContacto(id);
        });
    });
    
    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.closest('li').dataset.id);
            eliminarContacto(id);
        });
    });
}

// Formatear fecha
function formatFecha(fecha) {
    return new Date(fecha).toLocaleString();
}

// Calcular saldo total
function actualizarSaldoTotal() {
    const saldoTotal = cuentas.reduce((total, cuenta) => total + cuenta.saldo, 0);
    saldoTotalElement.textContent = `$${saldoTotal.toFixed(2)}`;
    
    // Actualizar gráfico si existe
    if (window.graficoGastos) {
        window.graficoGastos.data.datasets[0].data = cuentas.map(c => c.saldo);
        window.graficoGastos.update();
    }
}

// Actualizar tasas de cambio
async function actualizarTasasCambio() {
    try {
        tasasCambioDiv.innerHTML = '<div class="loader"></div>';
        const response = await fetch('https://api.exchangerate.host/latest?base=USD');
        const data = await response.json();
        
        tasasCambioDiv.innerHTML = `
            <p><strong>💱 Tasas (1 USD):</strong></p>
            <p>PEN: ${data.rates.PEN?.toFixed(2) || 'N/A'}</p>
            <p>EUR: ${data.rates.EUR?.toFixed(2) || 'N/A'}</p>
            <p>GBP: ${data.rates.GBP?.toFixed(2) || 'N/A'}</p>
            <small>Actualizado: ${new Date().toLocaleTimeString()}</small>
        `;
    } catch (error) {
        tasasCambioDiv.innerHTML = '<p>Error al cargar tasas</p>';
        console.error("Error fetching rates:", error);
    }
}

// Inicializar gráfico
function initGrafico() {
    const ctx = document.getElementById('grafico-gastos').getContext('2d');
    window.graficoGastos = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: cuentas.map(c => c.banco),
            datasets: [{
                label: 'Saldo por Banco',
                data: cuentas.map(c => c.saldo),
                backgroundColor: [
                    '#4CAF50',
                    '#2196F3',
                    '#FFC107',
                    '#9C27B0',
                    '#607D8B'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return '$' + context.raw.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// Mostrar/ocultar destino
tipoOperacion.addEventListener('change', function() {
    destinoContainer.style.display = this.value === 'transferir' ? 'block' : 'none';
});

// Cambiar tipo de destino
tipoDestinoSelect.addEventListener('change', function() {
    cuentaDestinoSelect.style.display = this.value === 'cuenta' ? 'block' : 'none';
    contactoDestinoSelect.style.display = this.value === 'contacto' ? 'block' : 'none';
});

// Agregar nueva cuenta
agregarCuentaBtn.addEventListener("click", async () => {
    const nuevoBanco = prompt("Ingresa el nombre del banco:");
    if (!nuevoBanco) return;
    
    const nuevaCuenta = prompt("Ingresa los últimos 4 dígitos de la cuenta:");
    if (!nuevaCuenta || nuevaCuenta.length !== 4 || isNaN(nuevaCuenta)) {
        mostrarMensaje("❌ Debes ingresar 4 dígitos numéricos", "error");
        return;
    }
    
    agregarCuentaBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    agregarCuentaBtn.disabled = true;
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const nuevaId = cuentas.length > 0 ? Math.max(...cuentas.map(c => c.id)) + 1 : 1;
    const saldoInicial = Math.floor(Math.random() * 5000) + 500;
    
    cuentas.push({
        id: nuevaId,
        banco: nuevoBanco,
        numero: `****${nuevaCuenta}`,
        saldo: saldoInicial
    });
    
    historial.push({
        id: historial.length + 1,
        tipo: "cuenta",
        mensaje: `✅ Cuenta ${nuevoBanco} (****${nuevaCuenta}) vinculada`,
        fecha: new Date()
    });
    
    cargarCuentas();
    cargarHistorial();
    actualizarSaldoTotal();
    mostrarMensaje(`✅ Cuenta ${nuevoBanco} vinculada correctamente`, "success");
    
    agregarCuentaBtn.innerHTML = '<i class="fas fa-plus"></i> Vincular Cuenta';
    agregarCuentaBtn.disabled = false;
});

// Ejecutar operación
ejecutarBtn.addEventListener("click", async () => {
    const tipo = tipoOperacion.value;
    const monto = parseFloat(montoInput.value);
    const cuentaOrigenId = parseInt(cuentaOrigenSelect.value);
    
    // Validaciones
    if (isNaN(monto)) {
        mostrarMensaje("❌ Ingresa un monto válido", "error");
        return;
    }
    
    if (monto <= 0) {
        mostrarMensaje("❌ El monto debe ser mayor a cero", "error");
        return;
    }
    
    if (cuentas.length === 0) {
        mostrarMensaje("❌ No tienes cuentas vinculadas", "error");
        return;
    }
    
    const cuentaOrigen = cuentas.find(c => c.id === cuentaOrigenId);
    if (!cuentaOrigen) {
        mostrarMensaje("❌ Selecciona una cuenta origen válida", "error");
        return;
    }
    
    if (tipo !== 'depositar' && cuentaOrigen.saldo < monto) {
        mostrarMensaje("❌ Saldo insuficiente", "error");
        return;
    }
    
    // Simular operación
    ejecutarBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    ejecutarBtn.disabled = true;
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    let mensaje = "";
    let tipoMensaje = "success";
    
    try {
        if (tipo === "transferir") {
            const tipoDestino = tipoDestinoSelect.value;
            if (tipoDestino === "cuenta") {
                const cuentaDestinoId = parseInt(cuentaDestinoSelect.value);
                const cuentaDestino = cuentas.find(c => c.id === cuentaDestinoId);
                
                if (!cuentaDestino || cuentaDestino.id === cuentaOrigen.id) {
                    throw new Error("❌ Selecciona una cuenta destino válida");
                }
                
                cuentaOrigen.saldo -= monto;
                cuentaDestino.saldo += monto;
                mensaje = `📤 Transferencia de $${monto.toFixed(2)} a ${cuentaDestino.banco}`;
            } else {
                const contactoId = parseInt(contactoDestinoSelect.value);
                const contacto = contactos.find(c => c.id === contactoId);
                
                if (!contacto) {
                    throw new Error("❌ Selecciona un contacto válido");
                }
                
                cuentaOrigen.saldo -= monto;
                mensaje = `📤 Transferencia de $${monto.toFixed(2)} a ${contacto.nombre || contacto.banco}`;
            }
        } else if (tipo === "retirar") {
            cuentaOrigen.saldo -= monto;
            mensaje = `🏧 Retiro de $${monto.toFixed(2)} realizado`;
        } else {
            cuentaOrigen.saldo += monto;
            mensaje = `📥 Depósito de $${monto.toFixed(2)} recibido`;
        }
        
        historial.push({
            id: historial.length + 1,
            tipo: "operacion",
            mensaje: mensaje,
            fecha: new Date()
        });
        
        cargarCuentas();
        cargarHistorial();
        actualizarSaldoTotal();
        mostrarMensaje(mensaje, tipoMensaje);
        
    } catch (error) {
        mostrarMensaje(error.message, "error");
    }
    
    montoInput.value = "";
    ejecutarBtn.innerHTML = '<i class="fas fa-check-circle"></i> Ejecutar';
    ejecutarBtn.disabled = false;
});

// Contactos - Modal
nuevoContactoBtn.addEventListener('click', () => {
    contactoEditando = null;
    document.getElementById('contacto-nombre').value = '';
    document.getElementById('contacto-banco').value = '';
    document.getElementById('contacto-cuenta').value = '';
    document.getElementById('contacto-moneda').value = 'PEN';
    contactoModal.style.display = 'block';
});

cancelarContactoBtn.addEventListener('click', () => {
    contactoModal.style.display = 'none';
});

// Editar contacto
function editarContacto(id) {
    contactoEditando = contactos.find(c => c.id === id);
    if (!contactoEditando) return;
    
    document.getElementById('contacto-nombre').value = contactoEditando.nombre || '';
    document.getElementById('contacto-banco').value = contactoEditando.banco || '';
    document.getElementById('contacto-cuenta').value = contactoEditando.cuenta || '';
    document.getElementById('contacto-moneda').value = contactoEditando.moneda || 'PEN';
    contactoModal.style.display = 'block';
}

// Eliminar contacto
function eliminarContacto(id) {
    if (!confirm('¿Eliminar este contacto?')) return;
    
    contactos = contactos.filter(c => c.id !== id);
    localStorage.setItem('contactos', JSON.stringify(contactos));
    cargarContactos();
    mostrarMensaje('✅ Contacto eliminado', 'success');
}

// Guardar contacto
guardarContactoBtn.addEventListener('click', () => {
    const nombre = document.getElementById('contacto-nombre').value.trim();
    const banco = document.getElementById('contacto-banco').value.trim();
    const cuenta = document.getElementById('contacto-cuenta').value.trim();
    const moneda = document.getElementById('contacto-moneda').value;
    
    if (!banco || !cuenta) {
        mostrarMensaje('❌ Banco y cuenta son obligatorios', 'error');
        return;
    }
    
    if (contactoEditando) {
        // Editar existente
        contactoEditando.nombre = nombre || null;
        contactoEditando.banco = banco;
        contactoEditando.cuenta = cuenta;
        contactoEditando.moneda = moneda;
    } else {
        // Nuevo contacto
        const nuevoId = contactos.length > 0 ? Math.max(...contactos.map(c => c.id)) + 1 : 1;
        contactos.push({
            id: nuevoId,
            nombre: nombre || null,
            banco: banco,
            cuenta: cuenta,
            moneda: moneda
        });
    }
    
    localStorage.setItem('contactos', JSON.stringify(contactos));
    cargarContactos();
    contactoModal.style.display = 'none';
    mostrarMensaje(`✅ Contacto ${contactoEditando ? 'actualizado' : 'guardado'}`, 'success');
});

// Mostrar mensajes
function mostrarMensaje(texto, tipo = "info") {
    mensajeDiv.textContent = texto;
    mensajeDiv.className = "mensaje " + tipo;
    
    setTimeout(() => {
        mensajeDiv.textContent = "";
        mensajeDiv.className = "mensaje";
    }, 5000);
}

// Toggle tema oscuro/claro
toggleThemeBtn.addEventListener("click", () => {
    if (document.body.getAttribute("data-theme") === "dark") {
        document.body.removeAttribute("data-theme");
        localStorage.setItem("theme", "light");
        toggleThemeBtn.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        document.body.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
        toggleThemeBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
});

// Inicializar gráfico después de cargar los datos
setTimeout(initGrafico, 500);