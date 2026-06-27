// js/ui.js

let activeAnimationId = null;

document.addEventListener("DOMContentLoaded", () => {
    const components = ["gen1", "gen2", "gen3", "bus1", "bus2", "bus3"];
    
    components.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener("click", () => {
                const analysisBox = document.getElementById("analysis-content");
                if (analysisBox && componentDetails[id]) {
                    analysisBox.innerHTML = `
                        <h2>Substation Diagnostics [${id.toUpperCase()}]</h2>
                        <p>${componentDetails[id]}</p>
                        <div class="equation-box">Telemetry Active</div>
                    `;
                    if(typeof addEvent === 'function') addEvent(`Polled metrics for terminal infrastructure device: ${id.toUpperCase()}`);
                }
            });
        }
    });
});

function updateTelemetry(step) {
    const stateEl = document.getElementById("m-state");
    const freqEl = document.getElementById("m-freq");
    const voltEl = document.getElementById("m-volt");

    if (stateEl) {
        stateEl.textContent = step.telemetry.state;
        stateEl.style.color = step.telemetry.color;
    }
    if (freqEl) freqEl.textContent = step.telemetry.freq;
    if (voltEl) voltEl.textContent = step.telemetry.volt;
}

function renderStep() {
    const step = steps[currentStep];
    const contentBox = document.getElementById("course-content");
    if (!contentBox) return;

    // Safely stop previous animations
    if (activeAnimationId) cancelAnimationFrame(activeAnimationId);

    contentBox.innerHTML = `<h2>${step.title}</h2>${step.content}`;

    // VIEWPORT SWAPPING LOGIC
    const scadaView = document.getElementById("scada-view");
    const vizView = document.getElementById("dynamic-viz-view");
    
    if (scadaView && vizView) {
        if (step.viewState === "SCADA") {
            scadaView.style.display = "flex";
            vizView.style.display = "none";
            vizView.innerHTML = ""; 
        } else if (step.viewState === "VIZ") {
            scadaView.style.display = "none";
            vizView.style.display = "flex";
            
            // Route to creative, responsive physics renderers
            if (step.vizType === "swing_eq" || step.vizType === "reduced_swing") {
                renderEquationBalanceViz("dynamic-viz-view", step.vizType);
            } else if (step.vizType === "power_transfer") {
                renderPowerTransferViz("dynamic-viz-view");
            } else if (step.vizType.startsWith("rotor_")) {
                renderRotorDynamicsViz("dynamic-viz-view", step.vizType);
            }
        }
    }

    updateTelemetry(step);
    if(typeof highlightSVGComponents === 'function') highlightSVGComponents(step.highlights);
    if(typeof updateDots === 'function') updateDots();
    if(typeof runVoiceNarration === 'function') runVoiceNarration(step.narration);
}

function buildDots() {
    const dotsContainer = document.getElementById("step-indicators");
    if (!dotsContainer) return;
    dotsContainer.innerHTML = "";
    
    steps.forEach((_, index) => {
        const dot = document.createElement("div");
        dot.style.width = "10px";
        dot.style.height = "10px";
        dot.style.borderRadius = "50%";
        dot.style.background = index === 0 ? "var(--cyan)" : "#14304d";
        dot.style.transition = "all 0.3s";
        dot.className = "step-dot-item";
        dotsContainer.appendChild(dot);
    });
}

function updateDots() {
    const items = document.querySelectorAll(".step-dot-item");
    items.forEach((dot, idx) => {
        if (idx === currentStep) {
            dot.style.background = "var(--cyan)";
            dot.style.boxShadow = "0 0 8px var(--cyan)";
        } else {
            dot.style.background = "#14304d";
            dot.style.boxShadow = "none";
        }
    });
}

function highlightSVGComponents(highlights) {
    document.querySelectorAll(".generator").forEach(el => el.style.stroke = "var(--green)");
    document.querySelectorAll(".busbar").forEach(el => el.style.stroke = "#ffffff");
    document.querySelectorAll(".transmission-line").forEach(el => {
        if (!el.classList.contains("critical-line")) el.style.stroke = "#4a6385";
    });

    if (!highlights) return;

    if (highlights.gens) highlights.gens.forEach(id => { const el = document.getElementById(id); if (el) el.style.stroke = "var(--cyan)"; });
    if (highlights.buses) highlights.buses.forEach(id => { const el = document.getElementById(id); if (el) el.style.stroke = "var(--yellow)"; });
    if (highlights.lines) highlights.lines.forEach(id => { const el = document.getElementById(id); if (el) el.style.stroke = "var(--cyan)"; });
}

// --- DYNAMIC PHYSICS CANVAS RENDERING ENGINES ---

function setupCanvas(containerId, titleHtml) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    container.innerHTML = `
        <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box;">
            ${titleHtml}
            <canvas id="vizCanvas" style="flex: 1; width: 100%; min-height: 0; display: block; margin-top: 15px; border-radius: 8px; background: rgba(0,0,0,0.3);"></canvas>
        </div>
    `;

    const canvas = document.getElementById('vizCanvas');
    const ctx = canvas.getContext('2d');
    
    function resize() {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
    }
    window.addEventListener('resize', resize);
    resize();
    
    return { canvas, ctx, resize };
}

// 1. SWING EQUATION TUG-OF-WAR (Mechanical Gear with Particles)
function renderEquationBalanceViz(containerId, type) {
    const title = type === 'swing_eq' ? '<h3 style="color: #00e5ff; margin: 0; font-family: sans-serif; text-transform: uppercase;">Dynamics of the Swing Equation</h3>' : '<h3 style="color: #00e5ff; margin: 0; font-family: sans-serif; text-transform: uppercase;">Reduced Swing Representation</h3>';
    const env = setupCanvas(containerId, title);
    if (!env) return;

    let startTime = Date.now();
    let particles = [];

    function draw() {
        env.ctx.clearRect(0, 0, env.canvas.width, env.canvas.height);
        const time = (Date.now() - startTime) / 1000;
        
        // Dynamically calculate safe constraints
        const cx = env.canvas.width / 2;
        const cy = env.canvas.height / 2.5; 
        const maxForceWidth = Math.min(env.canvas.width / 2 - 20, 200); // Scale arrows properly
        const gearRadius = Math.min(cx, cy) * 0.3; // Prevent gear from clipping
        
        const pmForceBase = maxForceWidth * 0.4;
        const peForceBase = maxForceWidth * 0.4;
        const pmForce = pmForceBase + Math.sin(time * 3) * (maxForceWidth * 0.2);
        const peForce = peForceBase + Math.cos(time * 2.5) * (maxForceWidth * 0.2);
        const imbalance = pmForce - peForce;

        // Draw Particle Stream
        if (Math.random() > 0.5) particles.push({ x: cx - pmForce - 20, y: cy + (Math.random()*gearRadius-gearRadius/2), speed: 3, color: '#ffcc00' });
        if (Math.random() > 0.5) particles.push({ x: cx + peForce + 20, y: cy + (Math.random()*gearRadius-gearRadius/2), speed: -3, color: '#00ff88' });
        
        particles.forEach((p, index) => {
            env.ctx.fillStyle = p.color;
            env.ctx.beginPath(); env.ctx.arc(p.x, p.y, 2.5, 0, Math.PI*2); env.ctx.fill();
            p.x += p.speed;
            if (Math.abs(p.x - cx) < gearRadius + 10) particles.splice(index, 1);
        });

        // Draw Center Gear
        env.ctx.save();
        env.ctx.translate(cx, cy);
        env.ctx.rotate(imbalance * 0.05); 
        env.ctx.beginPath();
        for(let i=0; i<12; i++) { 
            let outer = gearRadius;
            let inner = gearRadius * 0.75;
            env.ctx.lineTo(inner * Math.cos(i*Math.PI/6), inner * Math.sin(i*Math.PI/6));
            env.ctx.lineTo(outer * Math.cos(i*Math.PI/6 + 0.1), outer * Math.sin(i*Math.PI/6 + 0.1));
            env.ctx.lineTo(outer * Math.cos(i*Math.PI/6 + 0.4), outer * Math.sin(i*Math.PI/6 + 0.4));
        }
        env.ctx.closePath();
        env.ctx.fillStyle = '#111a22'; env.ctx.fill();
        env.ctx.lineWidth = 3; env.ctx.strokeStyle = '#00e5ff'; env.ctx.stroke();
        env.ctx.restore();

        // Gear Center Text
        env.ctx.fillStyle = '#fff';
        env.ctx.font = `bold ${Math.max(14, gearRadius*0.5)}px sans-serif`;
        env.ctx.textAlign = 'center'; env.ctx.textBaseline = 'middle';
        env.ctx.fillText(type === 'swing_eq' ? 'H' : 'M', cx, cy);

        // Draw Pm Arrow (Yellow)
        env.ctx.beginPath();
        env.ctx.moveTo(cx - gearRadius - pmForce, cy); env.ctx.lineTo(cx - gearRadius, cy);
        env.ctx.lineTo(cx - gearRadius - 15, cy - 15); env.ctx.moveTo(cx - gearRadius, cy); env.ctx.lineTo(cx - gearRadius - 15, cy + 15);
        env.ctx.strokeStyle = '#ffcc00'; env.ctx.lineWidth = 6; env.ctx.stroke();
        env.ctx.fillStyle = '#ffcc00'; env.ctx.font = '14px sans-serif'; 
        env.ctx.fillText('Pm (Mech)', cx - gearRadius - (pmForce/2), cy - 25);

        // Draw Pe Arrow (Green)
        env.ctx.beginPath();
        env.ctx.moveTo(cx + gearRadius + peForce, cy); env.ctx.lineTo(cx + gearRadius, cy);
        env.ctx.lineTo(cx + gearRadius + 15, cy - 15); env.ctx.moveTo(cx + gearRadius, cy); env.ctx.lineTo(cx + gearRadius + 15, cy + 15);
        env.ctx.strokeStyle = '#00ff88'; env.ctx.lineWidth = 6; env.ctx.stroke();
        env.ctx.fillStyle = '#00ff88'; env.ctx.fillText('Pe (Elec)', cx + gearRadius + (peForce/2), cy - 25);

        // Imbalance Gauge
        const gaugeWidth = Math.min(200, env.canvas.width * 0.6);
        env.ctx.fillStyle = '#4a5b75'; env.ctx.fillRect(cx - (gaugeWidth/2), cy + gearRadius + 30, gaugeWidth, 10);
        env.ctx.fillStyle = imbalance > 0 ? '#ffcc00' : '#00ff88';
        env.ctx.fillRect(cx, cy + gearRadius + 30, imbalance, 10);
        env.ctx.fillStyle = '#fff'; env.ctx.font = '12px sans-serif';
        env.ctx.fillText('Net Accelerating Power (Imbalance)', cx, cy + gearRadius + 60);

        activeAnimationId = requestAnimationFrame(draw);
    }
    draw();
}

// 2. POWER TRANSFER EQUATION (Sine Wave with Glowing Area)
function renderPowerTransferViz(containerId) {
    const env = setupCanvas(containerId, '<h3 style="color: #00e5ff; margin: 0; font-family: sans-serif; text-transform: uppercase;">Power-Angle Characteristic Curve</h3>');
    if (!env) return;

    let startTime = Date.now();

    function draw() {
        env.ctx.clearRect(0, 0, env.canvas.width, env.canvas.height);
        const time = (Date.now() - startTime) / 1000;
        
        const padX = 50;
        const padBottom = 60; 
        const cy = env.canvas.height - padBottom;
        const width = env.canvas.width - padX * 2;
        const maxAmp = env.canvas.height - 120; // Safe height boundary

        env.ctx.beginPath();
        env.ctx.moveTo(padX, 20); env.ctx.lineTo(padX, cy); env.ctx.lineTo(env.canvas.width - 20, cy);
        env.ctx.strokeStyle = '#4a5b75'; env.ctx.lineWidth = 2; env.ctx.stroke();

        let gradient = env.ctx.createLinearGradient(0, cy - maxAmp, 0, cy);
        gradient.addColorStop(0, 'rgba(0, 229, 255, 0.4)');
        gradient.addColorStop(1, 'rgba(0, 229, 255, 0.0)');

        env.ctx.beginPath();
        env.ctx.moveTo(padX, cy);
        for(let x = 0; x <= width; x++) {
            let angle = (x / width) * Math.PI; 
            env.ctx.lineTo(padX + x, cy - (Math.sin(angle) * maxAmp));
        }
        env.ctx.lineTo(padX + width, cy);
        env.ctx.fillStyle = gradient;
        env.ctx.fill();

        env.ctx.beginPath();
        env.ctx.strokeStyle = '#00e5ff'; env.ctx.lineWidth = 4;
        for(let x = 0; x <= width; x++) {
            let angle = (x / width) * Math.PI;
            if(x===0) env.ctx.moveTo(padX + x, cy - (Math.sin(angle) * maxAmp));
            else env.ctx.lineTo(padX + x, cy - (Math.sin(angle) * maxAmp));
        }
        env.ctx.stroke();

        let opAngle = (Math.PI / 4) + Math.sin(time) * 0.15; 
        let opX = padX + (opAngle / Math.PI) * width;
        let opY = cy - (Math.sin(opAngle) * maxAmp);

        env.ctx.beginPath(); env.ctx.arc(opX, opY, 10, 0, Math.PI*2);
        env.ctx.fillStyle = '#ffcc00'; env.ctx.fill();
        env.ctx.shadowBlur = 20; env.ctx.shadowColor = '#ffcc00'; env.ctx.fill(); env.ctx.shadowBlur = 0;
        
        env.ctx.beginPath(); env.ctx.setLineDash([5, 5]);
        env.ctx.moveTo(padX, opY); env.ctx.lineTo(opX, opY); env.ctx.lineTo(opX, cy);
        env.ctx.strokeStyle = 'rgba(255, 204, 0, 0.8)'; env.ctx.stroke(); env.ctx.setLineDash([]);

        env.ctx.fillStyle = '#fff'; env.ctx.font = '14px sans-serif'; env.ctx.textAlign = 'center';
        env.ctx.fillText('Angle (δ)', opX, cy + 25);
        env.ctx.textAlign = 'right';
        env.ctx.fillText('Power (Pe)', padX - 10, opY + 5);

        activeAnimationId = requestAnimationFrame(draw);
    }
    draw();
}

// 3. ROTOR DYNAMICS (Stator, Flux lines, Acceleration physics)
function renderRotorDynamicsViz(containerId, mode) {
    let titleStr = "Rotor Dynamics: ";
    if (mode === "rotor_steady") titleStr += "Steady State";
    if (mode === "rotor_accel") titleStr += "Fault (Accelerating!)";
    if (mode === "rotor_decel") titleStr += "Recovery (Decelerating)";

    const env = setupCanvas(containerId, `<h3 style="color: ${(mode === 'rotor_accel') ? '#ff3b3b' : '#00e5ff'}; margin: 0; font-family: sans-serif; text-transform: uppercase;">${titleStr}</h3>`);
    if (!env) return;

    let baseAngle = 0;
    let delta = 30; 
    let speed = 2.0; 

    function draw() {
        env.ctx.clearRect(0, 0, env.canvas.width, env.canvas.height);
        
        let shakeX = 0, shakeY = 0;
        if (mode === "rotor_steady") {
            speed = 2.0; delta = 30;
        } else if (mode === "rotor_accel") {
            speed += 0.015; if (speed > 4.5) speed = 4.5;
            delta += 1.2; if (delta > 110) delta = 110;
            shakeX = (Math.random() - 0.5) * 4; shakeY = (Math.random() - 0.5) * 4; 
        } else if (mode === "rotor_decel") {
            speed -= 0.02; if (speed < 2.0) speed = 2.0;
            if (speed > 2.0) delta += 0.4; 
            else { delta -= 0.8; if (delta < 45) delta = 45; }
        }

        baseAngle += speed * 0.04; 

        // Strictly bound the rotor to the container dimensions so it cannot be cut off
        const cx = (env.canvas.width / 2) + shakeX;
        const cy = ((env.canvas.height - 80) / 2) + shakeY; 
        const radius = Math.min(cx, cy) * 0.55; 

        // Draw Outer Stator
        env.ctx.beginPath(); env.ctx.arc(cx, cy, radius + 30, 0, Math.PI * 2);
        env.ctx.strokeStyle = '#333b4d'; env.ctx.lineWidth = 15; env.ctx.stroke();

        // Magnetic Flux Lines
        env.ctx.save();
        env.ctx.translate(cx, cy);
        env.ctx.rotate(baseAngle);
        env.ctx.beginPath();
        env.ctx.moveTo(radius, 0); 
        env.ctx.bezierCurveTo(radius+15, 0, radius+15, delta, radius*Math.cos(delta*Math.PI/180), radius*Math.sin(delta*Math.PI/180));
        env.ctx.strokeStyle = (mode === 'rotor_accel') ? 'rgba(255, 59, 59, 0.6)' : 'rgba(0, 255, 136, 0.4)';
        env.ctx.lineWidth = 4; env.ctx.stroke();
        env.ctx.restore();

        // Draw Sync Reference Frame Indicator (White Dot)
        env.ctx.save();
        env.ctx.translate(cx, cy);
        env.ctx.rotate(baseAngle);
        env.ctx.beginPath(); env.ctx.arc(radius + 15, 0, 6, 0, Math.PI * 2);
        env.ctx.fillStyle = '#ffffff'; env.ctx.fill();
        env.ctx.restore();

        // Draw Inner Rotor
        env.ctx.save();
        env.ctx.translate(cx, cy);
        env.ctx.rotate(baseAngle + (delta * Math.PI / 180));
        env.ctx.beginPath(); env.ctx.arc(0, 0, radius, 0, Math.PI * 2);
        env.ctx.fillStyle = '#0a1118'; env.ctx.fill();
        env.ctx.lineWidth = 4;
        env.ctx.strokeStyle = (mode === 'rotor_accel') ? '#ff3b3b' : (mode === 'rotor_decel' ? '#ffcc00' : '#00e5ff');
        env.ctx.stroke();

        // Magnetic Pole Marker on Rotor
        env.ctx.beginPath(); env.ctx.arc(radius - 12, 0, Math.max(4, radius*0.1), 0, Math.PI*2);
        env.ctx.fillStyle = env.ctx.strokeStyle; env.ctx.fill();
        env.ctx.restore();

        // Safe Bottom Text Area
        env.ctx.fillStyle = '#fff'; env.ctx.font = 'bold 16px sans-serif'; env.ctx.textAlign = 'center';
        env.ctx.fillText(`Rotor Angle (δ): ${Math.round(delta)}°`, cx, env.canvas.height - 40);
        
        let powerText = "Pm = Pe (Torque Balanced)";
        if (mode === "rotor_accel") powerText = "Pm > Pe (Loss of Sync Danger!)";
        if (mode === "rotor_decel") powerText = "Pe > Pm (Restoring Torque Active)";
        env.ctx.fillStyle = (mode === 'rotor_accel') ? '#ff3b3b' : '#00ff88';
        env.ctx.fillText(powerText, cx, env.canvas.height - 15);

        activeAnimationId = requestAnimationFrame(draw);
    }
    draw();
}