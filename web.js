// ==========================================
// REALISTIC GLOWING JELLYFISH ANIMATION
// ==========================================

// Get canvas
const canvas = document.getElementById("ocean");
const ctx = canvas.getContext("2d");

let W, H;
let time = 0;

const TWO_PI = Math.PI * 2;

// Animation timing
const startTime = performance.now();

const entranceDelay = 2000;      // Wait 2 seconds
const entranceDuration = 4000;   // Rise for 4 seconds


// ==========================================
// CANVAS SIZE
// ==========================================

function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}

window.addEventListener("resize", resize);
resize();


// ==========================================
// RANDOM NUMBER HELPER
// ==========================================

function random(min, max) {
    return Math.random() * (max - min) + min;
}


// ==========================================
// BACKGROUND PARTICLES
// ==========================================

const particles = [];

for (let i = 0; i < 85; i++) {
    particles.push({
         x: Math.random(),
        y: Math.random(),
        size: random(0.3, 1.8),
        speed: random(0.05, 0.25),
        phase: random(0, TWO_PI)
    });
}

function drawParticles() {

    for (const p of particles) {

        const x = p.x * W;

        const y =
            ((p.y * H - time * p.speed) % H + H) % H;

        const alpha =
            0.2 +
            0.25 * (1 + Math.sin(time * 0.018 + p.phase));

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            p.size,
            0,
            TWO_PI
        );

        ctx.fillStyle =
            `rgba(170,210,255,${alpha})`;

        ctx.shadowColor = "#80bfff";
        ctx.shadowBlur = 5;

        ctx.fill();
    }

    ctx.shadowBlur = 0;
}


// ==========================================
// JELLYFISH BELL SHAPE
// ==========================================

function bellPath(radius, pulse) {


    ctx.bezierCurveTo(
        -radius * 1.05,
        -radius * (1.05 + pulse),
        radius * 1.05,
        -radius * (1.05 + pulse),
        radius,
        0
    );

    ctx.bezierCurveTo(
        radius * 0.45,
        radius * 0.22,
        -radius * 0.45,
        radius * 0.22,
        -radius,
        0
    );

    ctx.closePath();
}


// ==========================================
// TRANSPARENT GLOWING BODY
// ==========================================

function drawBell() {

    const pulse = Math.sin(time * 0.028) * 0.08;
    const radius = 115;

    ctx.save();

    // Outer glow
    const halo = ctx.createRadialGradient(
        0, -45, 10,
        0, -45, 150
    );

    halo.addColorStop(
        0,
        "rgba(120,170,255,0.12)"
    );

    halo.addColorStop(
        0.65,
         "rgba(70,120,255,0.08)"
    );

    halo.addColorStop(
        1,
        "rgba(70,120,255,0)"
    );

    ctx.fillStyle = halo;

    ctx.beginPath();
    ctx.arc(0, -45, 150, 0, TWO_PI);
    ctx.fill();


    // Main transparent membrane
    bellPath(radius, pulse);

    const membrane = ctx.createLinearGradient(
        0, -130,
        0, 35
    );

    membrane.addColorStop(
        0,
        "rgba(150,185,255,0.22)"
    );

    membrane.addColorStop(
        0.3,
        "rgba(100,145,255,0.10)"
    );

    membrane.addColorStop(
        0.75,
        "rgba(170,215,255,0.19)"
    );

    membrane.addColorStop(
        1,
        "rgba(220,245,255,0.36)"
    );

    ctx.fillStyle = membrane;
    ctx.fill();

    ctx.strokeStyle =
        "rgba(200,230,255,0.72)";

    ctx.lineWidth = 1.5;
    ctx.shadowColor = "#8dbdff";
    ctx.shadowBlur = 14;

    ctx.stroke();

    ctx.shadowBlur = 0;


    // Inner transparent layers
    for (let layer = 0; layer < 5; layer++) {

        const r = radius - layer * 7;

        ctx.beginPath();

        ctx.moveTo(-r, -layer * 2);

        ctx.bezierCurveTo(
            -r * 0.75,
            -105 - layer * 3,
            r * 0.75,
            -105 - layer * 3,
            r,
            -layer * 2
        );

        ctx.strokeStyle =
            `rgba(190,215,255,${0.12 + layer * 0.025})`;

        ctx.lineWidth = 0.8;
        ctx.stroke();
    }


    // Internal veins
    for (let i = -10; i <= 10; i++) {

        const a = i / 10;

        ctx.beginPath();

        ctx.moveTo(a * 12, 12);

        ctx.bezierCurveTo(
            a * 25,
            -25,
            a * 85,
            -95,
            a * 110,
            -15
        );

        ctx.strokeStyle =
            "rgba(205,230,255,0.22)";

        ctx.lineWidth = 0.7;

        ctx.stroke();
    }


    // Bright lower edge
    ctx.beginPath();

    ctx.moveTo(-radius, 0);

    ctx.quadraticCurveTo(
        0,
        35 + pulse * 70,
        radius,
        0
    );

    ctx.strokeStyle =
        "rgba(225,245,255,0.8)";

    ctx.lineWidth = 2;

    ctx.shadowBlur = 15;
    ctx.shadowColor = "#a0d5ff";

    ctx.stroke();


    // Glowing center
    const core = ctx.createRadialGradient(
        0, 5, 0,
        0, 5, 45
    );

    core.addColorStop(
        0,
        "rgba(240,250,255,0.75)"
    );

    core.addColorStop(
        0.3,
        "rgba(170,205,255,0.28)"
    );
     core.addColorStop(
        1,
        "rgba(100,150,255,0)"
    );

    ctx.fillStyle = core;

    ctx.beginPath();
    ctx.arc(0, 5, 45, 0, TWO_PI);
    ctx.fill();

    ctx.restore();
}


// ==========================================
// MOVING TENTACLES
// ==========================================

const tentacles = [];

for (let i = 0; i < 48; i++) {

    tentacles.push({
        x: random(-105, 105),
        length: random(190, 460),
        amplitude: random(10, 35),
        phase: random(0, TWO_PI),
        speed: random(0.012, 0.027),
        opacity: random(0.12, 0.45),
        width: random(0.35, 1.1)
    });
}


// Find a point on a tentacle
function tentaclePoint(t, progress) {

    const y = 12 + t.length * progress;

    const sway =
        Math.sin(
            time * t.speed +
            progress * 5 +
            t.phase
        ) *
        t.amplitude *
        progress;
const drift =
        progress * progress * 30;

    return {
        x: t.x + sway + drift,
        y: y
    };
}


// Draw tentacles
function drawTentacles() {

    tentacles.forEach((t, index) => {

        ctx.beginPath();

        for (let j = 0; j <= 45; j++) {

            const p = j / 45;

            const point = tentaclePoint(t, p);

            if (j === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        }

        ctx.strokeStyle =
            `rgba(150,200,255,${t.opacity})`;

        ctx.lineWidth = t.width;

        ctx.shadowBlur = 5;
        ctx.shadowColor = "#72b5ff";

        ctx.stroke();


        // Moving glowing dots
        if (index % 3 === 0) {

            const progress =
                (time * 0.002 + index * 0.17) % 1;

            const point =
                tentaclePoint(t, progress);
  ctx.beginPath();

            ctx.arc(
                point.x,
                point.y,
                1.5,
                0,
                TWO_PI
            );

            ctx.fillStyle =
                "rgba(230,245,255,0.85)";

            ctx.shadowBlur = 9;
            ctx.shadowColor = "#9bd7ff";

            ctx.fill();
        }
    });

    ctx.shadowBlur = 0;
}


// ==========================================
// FLOWING ORAL ARMS
// ==========================================

const arms = [];

for (let i = 0; i < 7; i++) {

    arms.push({
        x: (i - 3) * 13,
        length: random(250, 400),
        phase: random(0, TWO_PI),
        width: random(8, 18)
    });
}


// Center position of each arm
function armCenter(arm, p) {

    return {
        x:
            arm.x +
            Math.sin(
                p * 8 +
                time * 0.016 +
                 arm.phase
            ) *
            (8 + p * 25) +
            p * 18,

        y: 10 + arm.length * p
    };
}


// Draw flowing arms
function drawArms() {

    arms.forEach((arm, index) => {

        const segments = 65;

        ctx.beginPath();


        // Left edge
        for (let i = 0; i <= segments; i++) {

            const p = i / segments;

            const c = armCenter(arm, p);

            const ripple =
                Math.sin(
                    p * 55 +
                    time * 0.035 +
                    index
                ) *
                arm.width *
                (0.3 + p * 0.7);

            const x =
                c.x -
                arm.width * (1 - p * 0.4) +
                ripple;

            if (i === 0) {
                ctx.moveTo(x, c.y);
            } else {
                ctx.lineTo(x, c.y);
            }
        }


        // Right edge
         for (let i = segments; i >= 0; i--) {

            const p = i / segments;

            const c = armCenter(arm, p);

            const ripple =
                Math.sin(
                    p * 55 +
                    time * 0.035 +
                    index + 2
                ) *
                arm.width *
                (0.3 + p * 0.7);

            ctx.lineTo(
                c.x +
                arm.width * (1 - p * 0.4) +
                ripple,
                c.y
            );
        }

        ctx.closePath();


        // Transparent gradient
        const gradient = ctx.createLinearGradient(
            0, 10,
            0, arm.length
        );

        gradient.addColorStop(
            0,
            "rgba(215,240,255,0.45)"
        );

        gradient.addColorStop(
            0.35,
            "rgba(145,185,255,0.24)"
        );

        gradient.addColorStop(
            0.7,
            "rgba(125,145,255,0.15)"
        );

        gradient.addColorStop(
            1,
            "rgba(100,140,255,0.01)"
                    );

        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.strokeStyle =
            "rgba(185,220,255,0.28)";

        ctx.lineWidth = 0.7;

        ctx.shadowBlur = 7;
        ctx.shadowColor = "#8fbfff";

        ctx.stroke();


        // Inner filament
        ctx.beginPath();

        for (let i = 0; i <= segments; i++) {

            const p = i / segments;

            const c = armCenter(arm, p);

            if (i === 0) {
                ctx.moveTo(c.x, c.y);
            } else {
                ctx.lineTo(c.x, c.y);
            }
        }

        ctx.strokeStyle =
            "rgba(220,240,255,0.24)";

        ctx.lineWidth = 0.8;

        ctx.stroke();
    });

    ctx.shadowBlur = 0;
}


// ==========================================
// SPARKLING LIGHTS
// ==========================================

const sparkles = [];

for (let i = 0; i < 65; i++) {

    sparkles.push({
        x: random(-170, 170),
        y: random(-90, 450),
        size: random(0.4, 2),
        phase: random(0, TWO_PI)
    });
}


function drawSparkles() {

    sparkles.forEach(s => {

        const x =
            s.x +
            Math.sin(time * 0.015 + s.phase) * 6;

        const y =
            s.y +
            Math.cos(time * 0.01 + s.phase) * 5;

        const alpha =
            0.2 +
            0.6 *
            (
                0.5 +
                0.5 *
                Math.sin(
                    time * 0.035 +
                    s.phase
                )
            );

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            s.size,
            0,
            TWO_PI
        );

        ctx.fillStyle =
            `rgba(220,240,255,${alpha})`;

        ctx.shadowBlur = 10;
        ctx.shadowColor = "#a8d5ff";

function animate() {

    ctx.clearRect(0, 0, W, H);

    time++;

    // Background particles start immediately
    drawParticles();


    // Time since page loaded
    const elapsed =
        performance.now() - startTime;


    // Entrance progress (0 to 1)
    let progress =
        (elapsed - entranceDelay) /
        entranceDuration;

    progress = Math.max(
        0,
        Math.min(progress, 1)
    );


    // Smooth entrance
    const smooth =
        progress * progress *
        (3 - 2 * progress);


    // Jellyfish final position
    const targetY = H * 0.29;


    // Jellyfish starts below screen
    const startY = H + 500;

    // Rising position
    const entranceY =
        startY +
        (targetY - startY) * smooth;


    // Normal floating
    let floatX = 0;
    let floatY = 0;

    if (progress >= 1) {

        const floatingTime =
            (elapsed -
            entranceDelay -
            entranceDuration) / 1000;

        floatX =
            Math.sin(floatingTime * 0.5) * 12;

        floatY =
            Math.sin(floatingTime * 0.9) * 15;
    }


    // Responsive size
    const scale = Math.min(
        W / 480,
        H / 750,
        1.05
    );


    // Show jellyfish after 2 seconds
    if (elapsed >= entranceDelay) {

        ctx.save();

        ctx.translate(
            W / 2 + floatX,
            entranceY + floatY
        );

        ctx.scale(scale, scale);


        // Gentle rotation
        ctx.rotate(
             Math.sin(time * 0.008) * 0.045
        );


        // Draw jellyfish
        drawTentacles();

        drawArms();

        drawBell();

        drawSparkles();

        ctx.restore();
    }


    requestAnimationFrame(animate);
}


// Start animation
animate();