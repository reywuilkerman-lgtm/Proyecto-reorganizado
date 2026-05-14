function sonar(tipo) {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    if (tipo === 'ingreso') {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); 
        oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);
    } else {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(220, audioCtx.currentTime); 
        oscillator.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.1);
    }
    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.2);
}

function openTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('tab-' + tabName).classList.add('active');
    event.currentTarget.classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
    const tasaGuardada = localStorage.getItem('tasaBCV');
    if (tasaGuardada) document.getElementById('tasaBCV').value = tasaGuardada;
    document.getElementById('tasaBCV').addEventListener('input', (e) => {
        localStorage.setItem('tasaBCV', e.target.value);
        actualizarSaldosTotales();
    });
    actualizarSaldosTotales();
    mostrarHistorial();
    document.getElementById('date-now').innerText = new Date().toLocaleDateString('es-VE', {weekday:'short', day:'numeric', month:'short'});
});

function registrarMovimiento(tipo) {
    const tasa = parseFloat(document.getElementById('tasaBCV').value) || 1;
    const montoI = document.getElementById('montoInput');
    const conceptoI = document.getElementById('concepto');
    const moneda = document.getElementById('monedaInput').value;
    const mOrig = parseFloat(montoI.value);
    if (!mOrig || mOrig <= 0) return;
    let bs, usd;
    if (moneda === "USD") {
        usd = tipo === 'retiro' ? -mOrig : mOrig;
        bs = usd * tasa;
    } else {
        bs = tipo === 'retiro' ? -mOrig : mOrig;
        usd = bs / tasa;
    }
    const mov = { 
        id: Date.now(), 
        concepto: conceptoI.value.trim() || (tipo === 'ingreso' ? 'Ingreso' : 'Retiro'), 
        bs, usd, tipo, 
        fecha: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
    };
    let hist = JSON.parse(localStorage.getItem('finanzas')) || [];
    hist.unshift(mov);
    localStorage.setItem('finanzas', JSON.stringify(hist));
    montoI.value = ""; conceptoI.value = "";
    actualizarSaldosTotales();
    mostrarHistorial();
    sonar(tipo);
}

function actualizarSaldosTotales() {
    const hist = JSON.parse(localStorage.getItem('finanzas')) || [];
    let tBS = 0;
    hist.forEach(m => tBS += m.bs);
    const tasaActual = parseFloat(document.getElementById('tasaBCV').value) || 1;
    document.getElementById('displayBS').innerText = tBS.toLocaleString('es-VE', {minimumFractionDigits:2}) + " Bs.";
    document.getElementById('displayUSD').innerText = "$ " + (tBS / tasaActual).toLocaleString('en-US', {minimumFractionDigits:2});
}

function mostrarHistorial() {
    const lista = document.getElementById('listaHistorial');
    const hist = JSON.parse(localStorage.getItem('finanzas')) || [];
    lista.innerHTML = hist.map(m => `
        <div class="history-item ${m.tipo}">
            <div><strong>${m.concepto}</strong><small>${m.fecha}</small></div>
            <div style="text-align:right">
                <div style="color:${m.tipo==='retiro'?'#ff5252':'#00e676'}">${Math.abs(m.bs).toFixed(2)} Bs.</div>
                <small>$ ${Math.abs(m.usd).toFixed(2)}</small>
            </div>
        </div>
    `).join('');
}

function limpiarHistorial() {
    if (confirm("¿Borrar todo el historial?")) {
        localStorage.removeItem('finanzas');
        actualizarSaldosTotales();
        mostrarHistorial();
    }
}

function convertirDivisa(desde) {
    const tasa = parseFloat(document.getElementById('tasaBCV').value) || 1;
    const inpBS = document.getElementById('convBS');
    const inpUSD = document.getElementById('convUSD');
    const resBox = document.getElementById('resultadoConv');
    const txtRes = document.getElementById('txtResultado');
    if(desde === 'BS') {
        const val = parseFloat(inpBS.value);
        if(!val) { inpUSD.value = ""; resBox.style.display="none"; return; }
        inpUSD.value = (val / tasa).toFixed(2);
        txtRes.innerText = `${val} Bs. = ${(val/tasa).toFixed(2)} $`;
    } else {
        const val = parseFloat(inpUSD.value);
        if(!val) { inpBS.value = ""; resBox.style.display="none"; return; }
        inpBS.value = (val * tasa).toFixed(2);
        txtRes.innerText = `${val} $ = ${(val*tasa).toFixed(2)} Bs.`;
    }
    resBox.style.display = "block";
}
