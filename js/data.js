// js/data.js

const steps = [
    {
        title: "1. Transient Stability Master Series - Part 3",
        viewState: "SCADA",
        telemetry: { state: "Stable Operations", color: "#00ff88", freq: "50.00 Hz", volt: "1.00 pu" },
        highlights: { buses: [], gens: [], lines: [] },
        fault: false,
        narration: [
            {
                text: "Welcome to Part 3 of the Transient Stability Master Series. Today, we are diving into the heart of transient stability—taking a closer look at the two equations that help us understand network behaviour during large disturbances. These two equations are the swing and power transfer equations.",
                textId: null 
            },
            {
                text: "We will focus not on the derivation of the equations but on their practical applications to real-life network challenges. Please click Next to continue.",
                textId: null 
            }
        ],
        content: `
            <div style="text-align: center; margin-top: 40px;">
                <h2>Transient Stability Master Series</h2>
                <p style="color: #7c96b2;">Module 1, Part 3: System Equations</p>
            </div>
        `
    },
    {
        title: "2. The Swing Equation",
        viewState: "VIZ",
        vizType: "swing_eq",
        telemetry: { state: "Stable Operations", color: "#00ff88", freq: "50.00 Hz", volt: "1.00 pu" },
        highlights: { buses: [], gens: ["gen1"], lines: [] },
        fault: false,
        narration: [
            {
                text: "The Swing Equation is the most fundamental equation in transient stability analysis. It describes how the rotor of a synchronous generator will move, or swing, when there is an imbalance between the mechanical power fed into a machine by the turbine and the electrical power extracted from it.",
                textId: "s2-p1"
            },
            {
                text: "On the left, Inertia Constant H represents the kinetic energy stored in the rotating masses, determining the generator’s resistance to changes in rotor speed. Omega zero represents synchronous speed, and Rotor Angle sigma describes the angular position of the rotor.",
                textId: "s2-p2"
            },
            {
                text: "On the right, the difference between mechanical power input and electrical power output represents the generator acceleration power. The larger the imbalance, the greater the expected generator acceleration. Please click Next.",
                textId: "s2-p3"
            }
        ],
        content: `
            <div class="technical-note">
                <p id="s2-p1" style="margin-bottom: 12px;">The <strong>Swing Equation</strong> models the rotor's "swing" resulting from the net imbalance between mechanical power input (Pm) and electrical power output (Pe).</p>
                <div class="equation-box" style="margin-bottom: 12px; width: 100%; text-align: center; font-size: 1.2rem;">
                    (2H / &omega;<sub>0</sub>) &times; (d&sup2;&delta; / dt&sup2;) = P<sub>m</sub> - P<sub>e</sub>
                </div>
                <ul style="margin-bottom: 12px;">
                    <li id="s2-p2"><strong>Left Side:</strong> Inertia (H), synchronous speed (&omega;<sub>0</sub>), and rotor angle (&delta;) determine resistance to speed changes.</li>
                    <li id="s2-p3"><strong>Right Side:</strong> The imbalance (P<sub>m</sub> - P<sub>e</sub>) represents the accelerating power.</li>
                </ul>
            </div>
        `
    },
    {
        title: "3. Power Transfer Equation",
        viewState: "VIZ",
        vizType: "power_transfer",
        telemetry: { state: "Stable Operations", color: "#00ff88", freq: "50.00 Hz", volt: "1.00 pu" },
        highlights: { buses: ["bus1", "bus2"], gens: [], lines: ["line-1-2"] },
        fault: false,
        narration: [
            {
                text: "To understand the electrical restoring force of the grid, we utilise the Power Transfer Equation. This equation defines the active power that can be transmitted across the network impedance between a sending and receiving end.",
                textId: "s3-p1"
            },
            {
                text: "The magnitude of power transfer depends on the magnitudes of the voltages at both ends, the impedance X, which represents the ease of power flow, and the sine of the angle between the sending and receiving end voltages. Click Next to proceed.",
                textId: "s3-p2"
            }
        ],
        content: `
            <div class="technical-note">
                <p id="s3-p1" style="margin-bottom: 12px;">Defines the active power that can be transmitted across the network. It dictates the synchronising torque, the main restoring force following disturbances.</p>
                <div class="equation-box" style="margin-bottom: 12px; width: 100%; text-align: center; font-size: 1.2rem;">
                    P<sub>e</sub> = (|V<sub>S</sub>||V<sub>R</sub>| / X) &times; sin(&delta;)
                </div>
                <p id="s3-p2">Transfer depends on end voltages (V<sub>S</sub>, V<sub>R</sub>), line impedance (X), and the sine of the load angle (&delta;).</p>
            </div>
        `
    },
    {
        title: "4. The Reduced Swing Equation",
        viewState: "VIZ",
        vizType: "reduced_swing",
        telemetry: { state: "Stable Operations", color: "#00ff88", freq: "50.00 Hz", volt: "1.00 pu" },
        highlights: { buses: [], gens: [], lines: [] },
        fault: false,
        narration: [
            {
                text: "In complex system studies, we often employ the Reduced Swing Equation to simplify analysis. The constant terms, such as 2H divided by synchronous speed, are replaced by the constant M.",
                textId: "s4-p1"
            },
            {
                text: "The rate of change of the rotor angle is replaced by the time derivative of omega. This helps us focus on the relationship between the change in rotor speed and the imbalance between mechanical and electrical power. Click Next.",
                textId: "s4-p2"
            }
        ],
        content: `
            <div class="technical-note">
                <p id="s4-p1" style="margin-bottom: 12px;">Constant terms (2H / &omega;<sub>0</sub>) are grouped into an inertia coefficient, M.</p>
                <div class="equation-box" style="margin-bottom: 12px; width: 100%; text-align: center; font-size: 1.2rem;">
                    M &times; (d&omega; / dt) = P<sub>m</sub> - P<sub>e</sub>
                </div>
                <p id="s4-p2">This isolates the relationship between rotor acceleration (d&omega;/dt) and the active power imbalance.</p>
            </div>
        `
    },
    {
        title: "5. Pre-Disturbance State",
        viewState: "VIZ",
        vizType: "rotor_steady",
        telemetry: { state: "Stable Operations", color: "#00ff88", freq: "50.00 Hz", volt: "1.00 pu" },
        highlights: { buses: [], gens: ["gen1"], lines: [] },
        fault: false,
        narration: [
            {
                text: "In the pre-disturbance state, the system operates in a state of stable equilibrium. There is a torque balance. The mechanical power supplied by the prime mover is exactly equal to the electrical power delivered to the network.",
                textId: "s5-p1"
            },
            {
                text: "The rotor speed is precisely equal to the synchronous speed of the grid. Because there is no net accelerating power, the rotor angle remains constant. Click Next to trigger a disturbance.",
                textId: "s5-p2"
            }
        ],
        content: `
            <div class="technical-note">
                <ul style="margin-bottom: 12px;">
                    <li id="s5-p1" style="margin-bottom: 10px;"><strong>Torque Balance:</strong> P<sub>m</sub> = P<sub>e</sub>.</li>
                    <li id="s5-p2"><strong>Equilibrium:</strong> &omega; = &omega;<sub>0</sub>. Rotor angle (&delta;) remains locked and constant.</li>
                </ul>
            </div>
        `
    },
    {
        title: "6. During Disturbance",
        viewState: "VIZ",
        vizType: "rotor_accel",
        telemetry: { state: "Fault Active", color: "#ff3b3b", freq: "50.15 Hz", volt: "0.40 pu" },
        highlights: { buses: ["bus3"], gens: ["gen3"], lines: ["line-2-3"] },
        fault: true,
        narration: [
            {
                text: "The onset of a disturbance, such as a short circuit, fundamentally alters the power-angle relationship. The electrical power output drops significantly due to the lowered voltage.",
                textId: "s6-p1"
            },
            {
                text: "Since mechanical power input cannot change instantaneously, the imbalance creates positive accelerating power. The rotor speed exceeds synchronous speed, and the rotor angle begins to rapidly increase. Click Next to clear the fault.",
                textId: "s6-p2"
            }
        ],
        content: `
            <div class="technical-note">
                <ul style="margin-bottom: 12px;">
                    <li id="s6-p1" style="margin-bottom: 10px;"><strong>Fault Occurs:</strong> Voltage drops, severely restricting P<sub>e</sub>.</li>
                    <li id="s6-p2"><strong>Acceleration:</strong> P<sub>m</sub> > P<sub>e</sub>. Rotor speeds up (&omega; > &omega;<sub>0</sub>) and &delta; increases.</li>
                </ul>
            </div>
        `
    },
    {
        title: "7. Post-Disturbance Recovery",
        viewState: "VIZ",
        vizType: "rotor_decel",
        telemetry: { state: "Recovering", color: "#ffcc00", freq: "50.22 Hz", volt: "0.92 pu" },
        highlights: { buses: [], gens: [], lines: [] },
        fault: false,
        narration: [
            {
                text: "Once the disturbance is cleared, electrical power is restored and exceeds mechanical power, resulting in a decelerating torque. Although decelerating, the speed remains above synchronous speed for a moment, causing the angle to peak.",
                textId: "s7-p1"
            },
            {
                text: "The kinetic energy stored during acceleration must be quickly dissipated by the synchronising torque to prevent loss of synchronism. This concludes Module 1, Part 3.",
                textId: "s7-p2"
            }
        ],
        content: `
            <div class="technical-note">
                <ul style="margin-bottom: 12px;">
                    <li id="s7-p1" style="margin-bottom: 10px;"><strong>Fault Cleared:</strong> P<sub>e</sub> is restored. P<sub>e</sub> > P<sub>m</sub> causes deceleration.</li>
                    <li id="s7-p2"><strong>Peak Angle:</strong> &delta; continues to rise until &omega; drops back to &omega;<sub>0</sub>, testing the stability limit.</li>
                </ul>
            </div>
        `
    }
];

const componentDetails = {
    gen1: "<strong>Generator 1 Status:</strong> Baseload unit running at 22kV. Essential framework anchor for tracking base grid inertia constants.",
    gen2: "<strong>Generator 2 Status:</strong> Thermal generating assembly operating under active speed governor tracking control loops.",
    gen3: "<strong>Generator 3 Status:</strong> Hydroelectric peaking generator capable of high-speed active power response windows.",
    bus1: "<strong>Bus Bar 1:</strong> Slack node setting voltage references and tracking source phase baselines.",
    bus2: "<strong>Bus Bar 2:</strong> Main transmission tie terminal routing key bulk distribution streams.",
    bus3: "<strong>Bus Bar 3:</strong> Substation transformer distribution junction feeding industrial inductive load centers."
};