const heart = document.getElementById("heart");

if (!heart) {
    throw new Error("Elemento #heart nao encontrado.");
}

const MOBILE_BREAKPOINT = 900;
const MOBILE_DOT_COUNT = 700;
const DESKTOP_DOT_COUNT = 4500;
const MOBILE_FRAME_INTERVAL = 30;
const REPULSION_DISTANCE_SQ = 30000;
const REPULSION_RANGE = 200;
const REPULSION_FORCE_MULTIPLIER = 3;
const SPRING_FORCE = 0.035;
const DAMPING = 0.86;

const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
const viewportWidth = window.innerWidth;
const viewportHeight = window.innerHeight;
const total = isMobile ? MOBILE_DOT_COUNT : DESKTOP_DOT_COUNT;
const dotSize = isMobile ? "1.6px" : "2.2px";
const dots = [];

const size = Math.min(viewportWidth, viewportHeight) * 0.9;
const center = size / 2;
const scale = size * 0.4;
const offsetX = (viewportWidth - size) / 2;
const offsetY = (viewportHeight - size) / 2;

function isInsideHeart(x, y) {
    const sx = x * 1.2;
    const sy = y * 1.3;
    const x2 = sx * sx;
    const y2 = sy * sy;
    const base = x2 + y2 - 1;
    return (base * base * base) - (x2 * sy * sy * sy) <= 0;
}

const fragment = document.createDocumentFragment();

for (let i = 0; i < total; i++) {
    let x;
    let y;

    do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
    } while (!isInsideHeart(x, y));

    const px = center + x * scale;
    const py = center - y * scale;
    const dot = document.createElement("div");

    dot.className = "dot";
    dot.style.width = dotSize;
    dot.style.height = dotSize;
    dot.style.left = `${px}px`;
    dot.style.top = `${py}px`;

    fragment.appendChild(dot);

    dots.push({
        el: dot,
        baseX: px,
        baseY: py,
        x: px,
        y: py,
        vx: 0,
        vy: 0
    });
}

heart.appendChild(fragment);

const pointer = { x: viewportWidth / 2, y: viewportHeight / 2 };

function updatePointer(x, y) {
    pointer.x = x;
    pointer.y = y;
}

document.addEventListener("mousemove", (event) => {
    updatePointer(event.clientX, event.clientY);
}, { passive: true });

document.addEventListener("touchstart", (event) => {
    const touch = event.touches[0];
    if (touch) {
        updatePointer(touch.clientX, touch.clientY);
    }
}, { passive: true });

document.addEventListener("touchmove", (event) => {
    const touch = event.touches[0];
    if (touch) {
        updatePointer(touch.clientX, touch.clientY);
    }
}, { passive: true });

let lastTimestamp = performance.now();
let mobileAccumulator = 0;

function animate(timestamp) {
    const deltaMs = timestamp - lastTimestamp;
    lastTimestamp = timestamp;

    if (isMobile) {
        mobileAccumulator += deltaMs;
        if (mobileAccumulator < MOBILE_FRAME_INTERVAL) {
            requestAnimationFrame(animate);
            return;
        }
        mobileAccumulator = 0;
    }

    for (let i = 0, len = dots.length; i < len; i++) {
        const dot = dots[i];
        const dx = (dot.x + offsetX) - pointer.x;
        const dy = (dot.y + offsetY) - pointer.y;
        const distanceSq = (dx * dx) + (dy * dy);

        if (!isMobile && distanceSq < REPULSION_DISTANCE_SQ) {
            const distance = Math.sqrt(distanceSq);
            const force = (REPULSION_RANGE - distance) / REPULSION_RANGE;

            if (force > 0) {
                const angle = Math.atan2(dy, dx);
                dot.vx += Math.cos(angle) * force * REPULSION_FORCE_MULTIPLIER;
                dot.vy += Math.sin(angle) * force * REPULSION_FORCE_MULTIPLIER;
            }
        }

        dot.vx += (dot.baseX - dot.x) * SPRING_FORCE;
        dot.vy += (dot.baseY - dot.y) * SPRING_FORCE;
        dot.vx *= DAMPING;
        dot.vy *= DAMPING;

        dot.x += dot.vx;
        dot.y += dot.vy;

        dot.el.style.left = `${dot.x}px`;
        dot.el.style.top = `${dot.y}px`;
    }

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
