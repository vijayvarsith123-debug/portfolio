// Destructure OGL classes from local window.ogl global object (Geometry instead of Triangle)
const { Renderer, Program, Mesh, Geometry } = ogl;

/* ==========================================================================
   PORTFOLIO LOGIC & INTERACTIVE SYSTEMS
   ========================================================================== */

function showDebugError(msg, details = '') {
    console.error(`[Portfolio Error] ${msg}`, details);
}

document.addEventListener('DOMContentLoaded', () => {
    try {
        initTargetCursor();
        initFerrofluid();
        initPillNav();
        initHeaderScroll();
        initTypingEffect();
        initSkillsAnimation();
        initFormHandling();
        initScrollSpy();
        initBorderGlow();
        initPixelCard();
        initSmoothScroll();
        initFooterReveal();
        initFooterWordRotation();
    } catch (e) {
        showDebugError('Initialization crash', e.message);
    }
});

// Diagnostics removed after successful setup

/* ==========================================================================
   TARGET CURSOR LOGIC (TargetCursor component)
   ========================================================================== */
function initTargetCursor() {
    const targetSelector = 'a, button, .skill-card, .project-card, .cursor-target, .tab-btn, .pill, .mobile-menu-link, input, textarea';
    const spinDuration = 2;
    const hideDefaultCursor = true;
    const hoverDuration = 0.2;
    const parallaxOn = true;
    const cursorColor = '#B497CF';
    const cursorColorOnTarget = '#B497CF';

    const cursor = document.getElementById('target-cursor');
    const dot = document.getElementById('target-cursor-dot');
    
    if (!cursor || !dot) return;

    const corners = cursor.querySelectorAll('.target-cursor-corner');

    // Mobile check
    const hasTouchScreen = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isSmallScreen = window.innerWidth <= 768;
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
    const isMobileUserAgent = mobileRegex.test(userAgent.toLowerCase());
    const isMobile = (hasTouchScreen && isSmallScreen) || isMobileUserAgent;

    if (isMobile) {
        cursor.style.display = 'none';
        return;
    }

    const originalCursor = document.body.style.cursor;
    if (hideDefaultCursor) {
        document.body.style.cursor = 'none';
    }

    const getContainingBlock = element => {
        let node = element?.parentElement;
        while (node && node !== document.documentElement) {
            const style = getComputedStyle(node);
            if (
                style.transform !== 'none' ||
                style.perspective !== 'none' ||
                style.filter !== 'none' ||
                style.willChange.includes('transform') ||
                style.willChange.includes('perspective') ||
                style.willChange.includes('filter') ||
                /paint|layout|strict|content/.test(style.contain)
            ) {
                return node;
            }
            node = node.parentElement;
        }
        return null;
    };

    const getContainingBlockOffset = block => {
        if (!block) return { x: 0, y: 0 };
        const rect = block.getBoundingClientRect();
        return { x: rect.left + block.clientLeft, y: rect.top + block.clientTop };
    };

    let containingBlock = getContainingBlock(cursor);
    const getOffset = () => getContainingBlockOffset(containingBlock);

    const constants = {
        borderWidth: 3,
        cornerSize: 12
    };

    let activeTarget = null;
    let currentLeaveHandler = null;
    let resumeTimeout = null;
    let targetCornerPositions = null;
    const activeStrength = { current: 0 };

    const cleanupTarget = target => {
        if (currentLeaveHandler) {
            target.removeEventListener('mouseleave', currentLeaveHandler);
        }
        currentLeaveHandler = null;
    };

    const initialOffset = getOffset();
    
    // Set initial position centered and hidden
    gsap.set(cursor, {
        xPercent: -50,
        yPercent: -50,
        x: window.innerWidth / 2 - initialOffset.x,
        y: window.innerHeight / 2 - initialOffset.y,
        opacity: 0
    });

    let spinTl;
    const createSpinTimeline = () => {
        if (spinTl) {
            spinTl.kill();
        }
        spinTl = gsap.timeline({ repeat: -1 })
            .to(cursor, { rotation: '+=360', duration: spinDuration, ease: 'none' });
    };

    createSpinTimeline();

    // GSAP Ticker function for linear interpolation targeting corner boxes
    const tickerFn = () => {
        if (!targetCornerPositions || !cursor || !corners) {
            return;
        }

        const strength = activeStrength.current;
        if (strength === 0) return;

        const cursorX = gsap.getProperty(cursor, 'x');
        const cursorY = gsap.getProperty(cursor, 'y');

        const cornerArr = Array.from(corners);
        cornerArr.forEach((corner, i) => {
            const currentX = gsap.getProperty(corner, 'x');
            const currentY = gsap.getProperty(corner, 'y');

            const targetX = targetCornerPositions[i].x - cursorX;
            const targetY = targetCornerPositions[i].y - cursorY;

            const finalX = currentX + (targetX - currentX) * strength;
            const finalY = currentY + (targetY - currentY) * strength;

            const duration = strength >= 0.99 ? (parallaxOn ? 0.2 : 0) : 0.05;

            gsap.to(corner, {
                x: finalX,
                y: finalY,
                duration: duration,
                ease: duration === 0 ? 'none' : 'power1.out',
                overwrite: 'auto'
            });
        });
    };

    const moveCursor = (x, y) => {
        if (!cursor) return;
        const { x: offsetX, y: offsetY } = getOffset();
        
        // Show cursor on first mouse move
        gsap.set(cursor, { opacity: 1 });

        gsap.to(cursor, {
            x: x - offsetX,
            y: y - offsetY,
            duration: 0.1,
            ease: 'power3.out'
        });
    };

    const moveHandler = e => moveCursor(e.clientX, e.clientY);
    window.addEventListener('mousemove', moveHandler);

    const scrollHandler = () => {
        if (!activeTarget || !cursor) return;
        const { x: offsetX, y: offsetY } = getOffset();
        const mouseX = gsap.getProperty(cursor, 'x') + offsetX;
        const mouseY = gsap.getProperty(cursor, 'y') + offsetY;
        const elementUnderMouse = document.elementFromPoint(mouseX, mouseY);
        const isStillOverTarget =
            elementUnderMouse &&
            (elementUnderMouse === activeTarget || elementUnderMouse.closest(targetSelector) === activeTarget);
        if (!isStillOverTarget) {
            if (currentLeaveHandler) {
                currentLeaveHandler();
            }
        }
    };
    window.addEventListener('scroll', scrollHandler, { passive: true });

    const mouseDownHandler = () => {
        if (!dot) return;
        gsap.to(dot, { scale: 0.7, duration: 0.3 });
        gsap.to(cursor, { scale: 0.9, duration: 0.2 });
    };

    const mouseUpHandler = () => {
        if (!dot) return;
        gsap.to(dot, { scale: 1, duration: 0.3 });
        gsap.to(cursor, { scale: 1, duration: 0.2 });
    };

    window.addEventListener('mousedown', mouseDownHandler);
    window.addEventListener('mouseup', mouseUpHandler);

    const enterHandler = e => {
        const directTarget = e.target;
        const allTargets = [];
        let current = directTarget;
        while (current && current !== document.body) {
            if (current.matches(targetSelector)) {
                allTargets.push(current);
            }
            current = current.parentElement;
        }
        const target = allTargets[0] || null;
        if (!target || !cursor || !corners) return;
        if (activeTarget === target) return;
        if (activeTarget) {
            cleanupTarget(activeTarget);
        }
        if (resumeTimeout) {
            clearTimeout(resumeTimeout);
            resumeTimeout = null;
        }

        activeTarget = target;
        const cornerArr = Array.from(corners);
        cornerArr.forEach(corner => gsap.killTweensOf(corner, 'x,y'));

        gsap.killTweensOf(cursor, 'rotation');
        if (spinTl) spinTl.pause();
        gsap.set(cursor, { rotation: 0 });

        if (cursorColorOnTarget) {
            gsap.to(cornerArr, {
                borderColor: cursorColorOnTarget,
                duration: 0.15,
                ease: 'power2.out'
            });
            if (dot) {
                gsap.to(dot, {
                    backgroundColor: cursorColorOnTarget,
                    duration: 0.15,
                    ease: 'power2.out'
                });
            }
        }

        const rect = target.getBoundingClientRect();
        const { borderWidth, cornerSize } = constants;
        const { x: offsetX, y: offsetY } = getOffset();
        const cursorX = gsap.getProperty(cursor, 'x');
        const cursorY = gsap.getProperty(cursor, 'y');

        targetCornerPositions = [
            { x: rect.left - borderWidth - offsetX, y: rect.top - borderWidth - offsetY },
            { x: rect.right + borderWidth - cornerSize - offsetX, y: rect.top - borderWidth - offsetY },
            { x: rect.right + borderWidth - cornerSize - offsetX, y: rect.bottom + borderWidth - cornerSize - offsetY },
            { x: rect.left - borderWidth - offsetX, y: rect.bottom + borderWidth - cornerSize - offsetY }
        ];

        gsap.ticker.add(tickerFn);

        gsap.to(activeStrength, {
            current: 1,
            duration: hoverDuration,
            ease: 'power2.out'
        });

        cornerArr.forEach((corner, i) => {
            gsap.to(corner, {
                x: targetCornerPositions[i].x - cursorX,
                y: targetCornerPositions[i].y - cursorY,
                duration: 0.2,
                ease: 'power2.out'
            });
        });

        const leaveHandler = () => {
            gsap.ticker.remove(tickerFn);

            targetCornerPositions = null;
            gsap.set(activeStrength, { current: 0, overwrite: true });
            activeTarget = null;

            if (cursorColorOnTarget && corners) {
                gsap.to(cornerArr, {
                    borderColor: cursorColor,
                    duration: 0.15,
                    ease: 'power2.out'
                });
                if (dot) {
                    gsap.to(dot, {
                        backgroundColor: cursorColor,
                        duration: 0.15,
                        ease: 'power2.out'
                    });
                }
            }

            if (corners) {
                gsap.killTweensOf(cornerArr, 'x,y');
                const { cornerSize } = constants;
                const positions = [
                    { x: -cornerSize * 1.5, y: -cornerSize * 1.5 },
                    { x: cornerSize * 0.5, y: -cornerSize * 1.5 },
                    { x: cornerSize * 0.5, y: cornerSize * 0.5 },
                    { x: -cornerSize * 1.5, y: cornerSize * 0.5 }
                ];
                const tl = gsap.timeline();
                cornerArr.forEach((corner, index) => {
                    tl.to(
                        corner,
                        {
                            x: positions[index].x,
                            y: positions[index].y,
                            duration: 0.3,
                            ease: 'power3.out'
                        },
                        0
                    );
                });
            }

            resumeTimeout = setTimeout(() => {
                if (!activeTarget && cursor && spinTl) {
                    const currentRotation = gsap.getProperty(cursor, 'rotation');
                    const normalizedRotation = currentRotation % 360;
                    spinTl.kill();
                    spinTl = gsap.timeline({ repeat: -1 })
                        .to(cursor, { rotation: '+=360', duration: spinDuration, ease: 'none' });
                    gsap.to(cursor, {
                        rotation: normalizedRotation + 360,
                        duration: spinDuration * (1 - normalizedRotation / 360),
                        ease: 'none',
                        onComplete: () => {
                            spinTl?.restart();
                        }
                    });
                }
                resumeTimeout = null;
            }, 50);

            cleanupTarget(target);
        };

        currentLeaveHandler = leaveHandler;
        target.addEventListener('mouseleave', leaveHandler);
    };

    window.addEventListener('mouseover', enterHandler, { passive: true });

    const resizeHandler = () => {
        containingBlock = getContainingBlock(cursor);
    };
    window.addEventListener('resize', resizeHandler);
}

/* ==========================================================================
   FERROFLUID WEBGL BACKGROUND
   ========================================================================== */

// Ferrofluid Shader Helpers
const MAX_COLORS = 8;
const hexToRGB = hex => {
    const c = hex.replace('#', '').padEnd(6, '0');
    const r = parseInt(c.slice(0, 2), 16) / 255;
    const g = parseInt(c.slice(2, 4), 16) / 255;
    const b = parseInt(c.slice(4, 6), 16) / 255;
    return [r, g, b];
};

const prepColors = input => {
    const base = (input && input.length ? input : ['#00f0ff', '#8a2be2', '#ff007f']).slice(0, MAX_COLORS);
    const count = base.length;
    const arr = [];
    for (let i = 0; i < MAX_COLORS; i++) arr.push(hexToRGB(base[Math.min(i, base.length - 1)]));
    const avg = [0, 0, 0];
    for (let i = 0; i < count; i++) {
        avg[0] += arr[i][0];
        avg[1] += arr[i][1];
        avg[2] += arr[i][2];
    }
    avg[0] /= count;
    avg[1] /= count;
    avg[2] /= count;
    return { arr, count, avg };
};

const flowVec = d => {
    switch (d) {
        case 'up': return [0, 1];
        case 'down': return [0, -1];
        case 'left': return [-1, 0];
        case 'right': return [1, 0];
        default: return [0, -1];
    }
};

const vertexShaderSource = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// WebGL 1.0 Compatible Fragment Shader (Using Float palette indexes for wider GPU driver compatibility)
const fragmentShaderSource = `
precision highp float;

uniform vec3  iResolution;
uniform vec2  iMouse;
uniform float iTime;

uniform vec3  uColor0;
uniform vec3  uColor1;
uniform vec3  uColor2;
uniform vec3  uColor3;
uniform vec3  uColor4;
uniform vec3  uColor5;
uniform vec3  uColor6;
uniform vec3  uColor7;
uniform float uColorCount;

uniform vec3  uMouseColor;
uniform vec2  uFlow;
uniform float uSpeed;
uniform float uScale;
uniform float uTurbulence;
uniform float uFluidity;
uniform float uRimWidth;
uniform float uSharpness;
uniform float uShimmer;
uniform float uGlow;
uniform float uOpacity;
uniform float uMouseEnabled;
uniform float uMouseStrength;
uniform float uMouseRadius;

varying vec2 vUv;

#define PI 3.14159265

vec3 palette(float h) {
  float count = uColorCount;
  if (count < 1.0) count = 1.0;
  float idx = floor(clamp(h, 0.0, 0.999999) * count);
  if (idx <= 0.5) return uColor0;
  if (idx <= 1.5) return uColor1;
  if (idx <= 2.5) return uColor2;
  if (idx <= 3.5) return uColor3;
  if (idx <= 4.5) return uColor4;
  if (idx <= 5.5) return uColor5;
  if (idx <= 6.5) return uColor6;
  return uColor7;
}

float hash(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float smin(float a, float b, float k) {
  float r = exp2(-a / k) + exp2(-b / k);
  return -k * log2(r);
}

float sinlerp(float a, float b, float w) {
  return mix(a, b, (sin(w * PI - PI / 2.0) + 1.0) / 2.0);
}

float vn(vec2 p, float s, float seed) {
  vec2 cellp = floor(p / s);
  vec2 relp = mod(p, s);
  float g1 = hash(vec3(cellp, seed));
  float g2 = hash(vec3(cellp.x + 1.0, cellp.y, seed));
  float g3 = hash(vec3(cellp.x + 1.0, cellp.y + 1.0, seed));
  float g4 = hash(vec3(cellp.x, cellp.y + 1.0, seed));
  float bx = sinlerp(g1, g2, relp.x / s);
  float tx = sinlerp(g4, g3, relp.x / s);
  return sinlerp(bx, tx, relp.y / s);
}

float dbn(vec2 p, float s, float seed) {
  float o = s / 2.0;
  float n0 = vn(p, s, seed);
  float n1 = vn(p + vec2(o, o), s, seed + 0.1);
  float n2 = vn(p + vec2(-o, o), s, seed + 0.2);
  float n3 = vn(p + vec2(o, -o), s, seed + 0.3);
  float n4 = vn(p + vec2(-o, -o), s, seed + 0.4);
  return (2.0 * n0 + 1.5 * n1 + 1.25 * n2 + 1.125 * n3 + n4) / 7.0;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  float ref = 700.0 / max(uScale, 0.05);
  vec2 p = fragCoord / iResolution.y * ref;

  float spd = 200.0 * uSpeed;
  float t = iTime;

  vec2 dir = uFlow;
  vec2 perp = vec2(-dir.y, dir.x);

  float distort1 = vn(p + perp * (t * spd), 60.0, 10.0) * 50.0 * uTurbulence;
  float distort2 = vn(p - perp * (t * spd), 120.0, 15.0) * 100.0 * uTurbulence;

  float peaks = dbn(p + distort1 + dir * (t * spd * 0.5), 40.0, 1.0);
  float peaks2 = dbn(p + distort2 - dir * (t * spd * 0.5), 40.0, 0.0);

  float mapeaks = smin(peaks, peaks2, max(uFluidity, 0.001));

  float mGlow = 0.0;
  if (uMouseEnabled > 0.5) {
    vec2 mp = iMouse / iResolution.y * ref;
    float md = length(p - mp) / ref;
    float rr = max(uMouseRadius, 0.02);
    mGlow = exp(-md * md / (rr * rr)) * uMouseStrength;
  }

  float band = (uRimWidth - abs((mapeaks - 0.4) * 2.0)) * 5.0;
  float ltn = clamp(band - vn(p + dir * (t * spd * 0.5), 60.0, 12.0) * uShimmer, 0.0, 1.0);
  ltn = pow(ltn, uSharpness) * uGlow;
  ltn *= clamp(1.0 - mGlow, 0.0, 1.0);

  float h = clamp(0.5 + (peaks - peaks2) * 0.8, 0.0, 1.0);
  vec3 col = palette(h);

  vec3 outc = col * ltn;
  float a = clamp(max(outc.r, max(outc.g, outc.b)), 0.0, 1.0);
  fragColor = vec4(outc, a * uOpacity);
}

void main() {
  vec4 color;
  mainImage(color, vUv * iResolution.xy);
  gl_FragColor = color;
}
`;

function initFerrofluid() {
    const container = document.getElementById('cyber-particles');
    if (!container) return;

    try {
        // Configuration Props mapped to component variables
        const colors = ["#00f0ff", "#8a2be2", "#ff007f"];
        const speed = 0.5;
        const scale = 1.0;
        const turbulence = 1.0;
        const fluidity = 0.1;
        const rimWidth = 0.2;
        const sharpness = 3.0;
        const shimmer = 1.0;
        const glow = 2.0;
        const flowDirection = 'down';
        const opacity = 1.0;
        const mouseInteraction = true;
        const mouseStrength = 1.0;
        const mouseRadius = 0.3;
        const mouseDampening = 0.15;

        const renderer = new Renderer({
            dpr: window.devicePixelRatio || 1,
            alpha: true,
            antialias: true
        });
        
        const gl = renderer.gl;
        const canvas = gl.canvas;
        
        gl.clearColor(0, 0, 0, 0); 
        
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        container.appendChild(canvas);

        const { arr, count, avg } = prepColors(colors);

        const uniforms = {
            iResolution: { value: [gl.drawingBufferWidth, gl.drawingBufferHeight, 1] },
            iMouse: { value: [0, 0] },
            iTime: { value: 0 },
            uColor0: { value: arr[0] },
            uColor1: { value: arr[1] },
            uColor2: { value: arr[2] },
            uColor3: { value: arr[3] },
            uColor4: { value: arr[4] },
            uColor5: { value: arr[5] },
            uColor6: { value: arr[6] },
            uColor7: { value: arr[7] },
            uColorCount: { value: Number(count) },
            uMouseColor: { value: avg },
            uFlow: { value: flowVec(flowDirection) },
            uSpeed: { value: speed },
            uScale: { value: scale },
            uTurbulence: { value: turbulence },
            uFluidity: { value: fluidity },
            uRimWidth: { value: rimWidth },
            uSharpness: { value: sharpness },
            uShimmer: { value: shimmer },
            uGlow: { value: glow },
            uOpacity: { value: opacity },
            uMouseEnabled: { value: mouseInteraction ? 1 : 0 },
            uMouseStrength: { value: mouseStrength },
            uMouseRadius: { value: mouseRadius }
        };

        const program = new Program(gl, { 
            vertex: vertexShaderSource, 
            fragment: fragmentShaderSource, 
            uniforms 
        });
        
        // Build a fullscreen triangle geometry manually since Triangle is not in this UMD build
        const geometry = new Geometry(gl, {
            position: { size: 2, data: new Float32Array([-1, -1, 3, -1, -1, 3]) },
            uv: { size: 2, data: new Float32Array([0, 0, 2, 0, 0, 2]) }
        });
        const mesh = new Mesh(gl, { geometry, program });

        const resize = () => {
            const rect = container.getBoundingClientRect();
            renderer.setSize(rect.width, rect.height);
            uniforms.iResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight, 1];
        };

        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(container);

        let mouseTarget = [0, 0];
        let lastTime = 0;

        const onPointerMove = e => {
            const rect = canvas.getBoundingClientRect();
            const sc = renderer.dpr || 1;
            const x = (e.clientX - rect.left) * sc;
            const y = (rect.height - (e.clientY - rect.top)) * sc;
            mouseTarget = [x, y];
            if (mouseDampening <= 0) {
                uniforms.iMouse.value = [x, y];
            }
        };

        if (mouseInteraction) {
            window.addEventListener('pointermove', onPointerMove);
        }

        let rafId;
        const loop = t => {
            rafId = requestAnimationFrame(loop);
            uniforms.iTime.value = t * 0.001;
            
            if (mouseDampening > 0) {
                if (!lastTime) lastTime = t;
                const dt = (t - lastTime) / 1000;
                lastTime = t;
                const tau = Math.max(1e-4, mouseDampening);
                let factor = 1 - Math.exp(-dt / tau);
                if (factor > 1) factor = 1;
                const target = mouseTarget;
                const cur = uniforms.iMouse.value;
                cur[0] += (target[0] - cur[0]) * factor;
                cur[1] += (target[1] - cur[1]) * factor;
            } else {
                lastTime = t;
            }
            
            try {
                renderer.render({ scene: mesh });
            } catch (e) {
                showDebugError('Rendering failed', e.message);
                cancelAnimationFrame(rafId);
            }
        };
        rafId = requestAnimationFrame(loop);

        window.addEventListener('beforeunload', () => {
            if (rafId) cancelAnimationFrame(rafId);
            if (mouseInteraction) window.removeEventListener('pointermove', onPointerMove);
            ro.disconnect();
        });
    } catch (err) {
        showDebugError('WebGL initialization failed', err.message);
    }
}

/* ==========================================================================
   PILLNAV FLOATING ANIMATOR & GSAP LOGIC
   ========================================================================== */
function initPillNav() {
    const container = document.querySelector('.pill-nav-container');
    if (!container) return;

    const nav = container.querySelector('.pill-nav');
    const logo = container.querySelector('.pill-logo');
    const logoImg = logo.querySelector('.logo-text-icon');
    const navItems = container.querySelector('.pill-nav-items');
    const pills = container.querySelectorAll('.pill');
    const hamburger = container.querySelector('.mobile-menu-button');
    const lines = hamburger.querySelectorAll('.hamburger-line');
    const popover = container.querySelector('.mobile-menu-popover');
    const mobLinks = container.querySelectorAll('.mobile-menu-link');

    const ease = 'power3.easeOut';
    const tlRefs = [];
    const activeTweenRefs = [];

    // Layout configuration for each pill circle mask
    const layout = () => {
        pills.forEach((pill, i) => {
            const circle = pill.querySelector('.hover-circle');
            if (!circle) return;

            const rect = pill.getBoundingClientRect();
            const { width: w, height: h } = rect;
            
            // Skip layout if dimensions are 0 (e.g., during load animation)
            if (w === 0 || h === 0) return;

            // Calculate circle parameters to cover the pill bounding rectangle
            const R = ((w * w) / 4 + h * h) / (2 * h);
            const D = Math.ceil(2 * R) + 2;
            const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
            const originY = D - delta;

            circle.style.width = `${D}px`;
            circle.style.height = `${D}px`;
            circle.style.bottom = `-${delta}px`;

            gsap.set(circle, {
                xPercent: -50,
                scale: 0,
                transformOrigin: `50% ${originY}px`
            });

            const label = pill.querySelector('.pill-label');
            const white = pill.querySelector('.pill-label-hover');

            if (label) gsap.set(label, { y: 0 });
            if (white) gsap.set(white, { y: h + 12, opacity: 0 });

            // Create GSAP animation timelines for hover states
            if (tlRefs[i]) tlRefs[i].kill();
            
            const tl = gsap.timeline({ paused: true });
            tl.to(circle, { scale: 1.2, xPercent: -50, duration: 2, ease, overwrite: 'auto' }, 0);
            if (label) {
                tl.to(label, { y: -(h + 8), duration: 2, ease, overwrite: 'auto' }, 0);
            }
            if (white) {
                gsap.set(white, { y: Math.ceil(h + 100), opacity: 0 });
                tl.to(white, { y: 0, opacity: 1, duration: 2, ease, overwrite: 'auto' }, 0);
            }
            tlRefs[i] = tl;
        });
    };

    // Initialize layout and resize observers
    layout();
    window.addEventListener('resize', layout);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(layout).catch(() => {});
    }

    // Set initial popover hidden state
    if (popover) {
        gsap.set(popover, { visibility: 'hidden', opacity: 0, scaleY: 1 });
    }

    // Initial Load Animation (Scale logo and grow items container)
    if (logo) {
        gsap.set(logo, { scale: 0 });
        gsap.to(logo, {
            scale: 1,
            duration: 0.6,
            ease
        });
    }
    if (navItems) {
        gsap.set(navItems, { width: 0, overflow: 'hidden' });
        gsap.to(navItems, {
            width: 'auto',
            duration: 0.6,
            ease,
            onComplete: layout // Trigger layout once elements are fully expanded!
        });
    }

    // Hover listeners for pills
    pills.forEach((pill, i) => {
        pill.addEventListener('mouseenter', () => {
            const tl = tlRefs[i];
            if (!tl) return;
            if (activeTweenRefs[i]) activeTweenRefs[i].kill();
            activeTweenRefs[i] = tl.tweenTo(tl.duration(), {
                duration: 0.3,
                ease,
                overwrite: 'auto'
            });
        });
        pill.addEventListener('mouseleave', () => {
            const tl = tlRefs[i];
            if (!tl) return;
            if (activeTweenRefs[i]) activeTweenRefs[i].kill();
            activeTweenRefs[i] = tl.tweenTo(0, {
                duration: 0.2,
                ease,
                overwrite: 'auto'
            });
        });
    });

    // Logo hover spin effect
    let logoTween;
    logo.addEventListener('mouseenter', () => {
        if (!logoImg) return;
        if (logoTween) logoTween.kill();
        gsap.set(logoImg, { rotate: 0 });
        logoTween = gsap.to(logoImg, {
            rotate: 360,
            duration: 0.5,
            ease,
            overwrite: 'auto'
        });
    });

    // Mobile popover hamburger toggle
    let isMobileMenuOpen = false;
    const toggleMobileMenu = () => {
        isMobileMenuOpen = !isMobileMenuOpen;

        if (hamburger) {
            if (isMobileMenuOpen) {
                gsap.to(lines[0], { rotation: 45, y: 3, duration: 0.3, ease });
                gsap.to(lines[1], { rotation: -45, y: -3, duration: 0.3, ease });
            } else {
                gsap.to(lines[0], { rotation: 0, y: 0, duration: 0.3, ease });
                gsap.to(lines[1], { rotation: 0, y: 0, duration: 0.3, ease });
            }
        }

        if (popover) {
            if (isMobileMenuOpen) {
                gsap.set(popover, { visibility: 'visible' });
                gsap.fromTo(
                    popover,
                    { opacity: 0, y: 10, scaleY: 1 },
                    {
                        opacity: 1,
                        y: 0,
                        scaleY: 1,
                        duration: 0.3,
                        ease,
                        transformOrigin: 'top center'
                    }
                );
            } else {
                gsap.to(popover, {
                    opacity: 0,
                    y: 10,
                    scaleY: 1,
                    duration: 0.2,
                    ease,
                    transformOrigin: 'top center',
                    onComplete: () => {
                        gsap.set(popover, { visibility: 'hidden' });
                    }
                });
            }
        }
    };

    if (hamburger) {
        hamburger.addEventListener('click', toggleMobileMenu);
    }

    // Close mobile popover when any link is clicked
    mobLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (isMobileMenuOpen) {
                toggleMobileMenu();
            }
        });
    });
}

/* ==========================================================================
   HEADER SCROLL DECORATION
   ========================================================================== */
function initHeaderScroll() {
    const header = document.querySelector('.pill-nav-container-wrapper');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

/* ==========================================================================
   HERO TYPING ANIMATION EFFECT
   ========================================================================== */
function initTypingEffect() {
    const typedTextSpan = document.querySelector('.typed-text');
    if (!typedTextSpan) return;

    const textArray = ["Web Developer", "AI Tax Planner Creator", "Digital Media Developer", "Creative Programmer"];
    const typingSpeed = 100;
    const erasingSpeed = 50;
    const newTextDelay = 2000; // Delay between full word state
    
    let textArrayIndex = 0;
    let charIndex = 0;

    function type() {
        if (charIndex < textArray[textArrayIndex].length) {
            typedTextSpan.textContent += textArray[textArrayIndex].charAt(charIndex);
            charIndex++;
            setTimeout(type, typingSpeed);
        } else {
            setTimeout(erase, newTextDelay);
        }
    }

    function erase() {
        if (charIndex > 0) {
            typedTextSpan.textContent = textArray[textArrayIndex].substring(0, charIndex - 1);
            charIndex--;
            setTimeout(erase, erasingSpeed);
        } else {
            textArrayIndex++;
            if (textArrayIndex >= textArray.length) textArrayIndex = 0;
            setTimeout(type, typingSpeed + 300);
        }
    }

    // Start typewriter loop
    setTimeout(type, newTextDelay);
}

/* ==========================================================================
   SKILLS TABS & PROGRESS OBSERVER
   ========================================================================== */
function initSkillsAnimation() {
    const skillCards = document.querySelectorAll('.skill-card');
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    // 1. Skill Categories Filter Logic
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.category;

            skillCards.forEach(card => {
                if (category === 'all' || card.dataset.category === category) {
                    card.style.display = 'grid';
                    // Retrigger progress fill transition
                    setTimeout(() => {
                        card.classList.add('animated');
                    }, 50);
                } else {
                    card.style.display = 'none';
                    card.classList.remove('animated');
                }
            });
        });
    });

    // 2. Intersection Observer to fill up progress bars when scrolled into view
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    skillCards.forEach(card => {
        observer.observe(card);
    });
}

/* ==========================================================================
   SCROLL SPY (ACTIVE LINK DETECTOR)
   ========================================================================== */
function initScrollSpy() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.pill');
    const mobNavLinks = document.querySelectorAll('.mobile-menu-link');

    window.addEventListener('scroll', () => {
        let currentSectionId = 'home';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120; // offset header height
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        // Desktop links active toggle
        navLinks.forEach(link => {
            link.classList.remove('is-active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('is-active');
            }
        });

        // Mobile links active toggle
        mobNavLinks.forEach(link => {
            link.classList.remove('is-active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('is-active');
            }
        });
    });
}

/* ==========================================================================
   CONTACT FORM DISPATCH & SUCCESS ANIMATION
   ========================================================================== */
function initFormHandling() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const submitBtn = document.getElementById('form-submit-btn');
        const originalContent = submitBtn.innerHTML;
        
        // Show sending state
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            Transmission Dispatched... 
            <svg class="btn-icon spinning" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite;"><circle cx="12" cy="12" r="10"></circle><path d="M12 2v4"></path><path d="M12 18v4"></path><path d="M4.93 4.93l2.83 2.83"></path><path d="M16.24 16.24l2.83 2.83"></path><path d="M2 12h4"></path><path d="M18 12h4"></path><path d="M4.93 19.07l2.83-2.83"></path><path d="M16.24 7.76l2.83-2.83"></path></svg>
        `;

        // Gather variables for local logging
        const name = document.getElementById('form-name').value;
        const email = document.getElementById('form-email').value;
        const message = document.getElementById('form-message').value;

        // Add custom spinning animation stylesheet inline
        if (!document.getElementById('spin-keyframes')) {
            const style = document.createElement('style');
            style.id = 'spin-keyframes';
            style.innerHTML = `@keyframes spin { 100% { transform: rotate(360deg); } }`;
            document.head.appendChild(style);
        }

        // Simulate secure API flight time
        setTimeout(() => {
            // Log for inspection
            console.log(`%c[Transmission Received]`, 'color: #00f0ff; font-weight: bold;');
            console.log(`From: ${name} (${email})`);
            console.log(`Content: ${message}`);

            // Success feedback
            submitBtn.style.backgroundColor = 'var(--color-secondary)';
            submitBtn.style.borderColor = 'var(--color-secondary)';
            submitBtn.style.color = 'var(--color-bg-darker)';
            submitBtn.innerHTML = `
                Connection Secure! 
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="btn-icon"><polyline points="20 6 9 17 4 12"></polyline></svg>
            `;
            
            // Clean inputs
            form.reset();

            // Revert button after delay
            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.style.backgroundColor = '';
                submitBtn.style.borderColor = '';
                submitBtn.style.color = '';
                submitBtn.innerHTML = originalContent;
            }, 3000);

        }, 1500);
    });
}

/* ==========================================================================
   BORDER GLOW CARD EFFECT (BorderGlow Component)
   ========================================================================== */
function initBorderGlow() {
    const cards = document.querySelectorAll('.border-glow-card');
    if (!cards.length) return;

    cards.forEach(card => {
        const getCenterOfElement = el => {
            const rect = el.getBoundingClientRect();
            return [rect.width / 2, rect.height / 2];
        };

        const getEdgeProximity = (el, x, y) => {
            const [cx, cy] = getCenterOfElement(el);
            const dx = x - cx;
            const dy = y - cy;
            let kx = Infinity;
            let ky = Infinity;
            if (dx !== 0) kx = cx / Math.abs(dx);
            if (dy !== 0) ky = cy / Math.abs(dy);
            return Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
        };

        const getCursorAngle = (el, x, y) => {
            const [cx, cy] = getCenterOfElement(el);
            const dx = x - cx;
            const dy = y - cy;
            if (dx === 0 && dy === 0) return 0;
            const radians = Math.atan2(dy, dx);
            let degrees = radians * (180 / Math.PI) + 90;
            if (degrees < 0) degrees += 360;
            return degrees;
        };

        card.addEventListener('pointermove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const edge = getEdgeProximity(card, x, y);
            const angle = getCursorAngle(card, x, y);

            card.style.setProperty('--edge-proximity', (edge * 100).toFixed(3));
            card.style.setProperty('--cursor-angle', angle.toFixed(3) + 'deg');
        });
    });
}

/* ==========================================================================
   PIXEL CARD EFFECT (PixelCard Component)
   ========================================================================== */
class Pixel {
  constructor(canvas, context, x, y, color, speed, delay) {
    this.width = canvas.width;
    this.height = canvas.height;
    this.ctx = context;
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = this.getRandomValue(0.1, 0.9) * speed;
    this.size = 0;
    this.sizeStep = Math.random() * 0.4;
    this.minSize = 0.5;
    this.maxSizeInteger = 2;
    this.maxSize = this.getRandomValue(this.minSize, this.maxSizeInteger);
    this.delay = delay;
    this.counter = 0;
    this.counterStep = Math.random() * 4 + (this.width + this.height) * 0.01;
    this.isIdle = false;
    this.isReverse = false;
    this.isShimmer = false;
  }

  getRandomValue(min, max) {
    return Math.random() * (max - min) + min;
  }

  draw() {
    const centerOffset = this.maxSizeInteger * 0.5 - this.size * 0.5;
    this.ctx.fillStyle = this.color;
    this.ctx.fillRect(this.x + centerOffset, this.y + centerOffset, this.size, this.size);
  }

  appear() {
    this.isIdle = false;
    if (this.counter <= this.delay) {
      this.counter += this.counterStep;
      return;
    }
    if (this.size >= this.maxSize) {
      this.isShimmer = true;
    }
    if (this.isShimmer) {
      this.shimmer();
    } else {
      this.size += this.sizeStep;
    }
    this.draw();
  }

  disappear() {
    this.isShimmer = false;
    this.counter = 0;
    if (this.size <= 0) {
      this.isIdle = true;
      return;
    } else {
      this.size -= 0.1;
    }
    this.draw();
  }

  shimmer() {
    if (this.size >= this.maxSize) {
      this.isReverse = true;
    } else if (this.size <= this.minSize) {
      this.isReverse = false;
    }
    if (this.isReverse) {
      this.size -= this.speed;
    } else {
      this.size += this.speed;
    }
  }
}

function initPixelCard() {
    const cards = document.querySelectorAll('.pixel-card');
    if (!cards.length) return;

    const VARIANTS = {
      default: {
        activeColor: null,
        gap: 5,
        speed: 35,
        colors: '#f8fafc,#f1f5f9,#cbd5e1',
        noFocus: false
      },
      blue: {
        activeColor: '#e0f2fe',
        gap: 10,
        speed: 25,
        colors: '#e0f2fe,#7dd3fc,#0ea5e9',
        noFocus: false
      },
      yellow: {
        activeColor: '#fef08a',
        gap: 3,
        speed: 20,
        colors: '#fef08a,#fde047,#eab308',
        noFocus: false
      },
      pink: {
        activeColor: '#fecdd3',
        gap: 6,
        speed: 80,
        colors: '#fecdd3,#fda4af,#e11d48',
        noFocus: true
      }
    };

    function getEffectiveSpeed(value, reducedMotion) {
      const min = 0;
      const max = 100;
      const throttle = 0.001;
      const parsed = parseInt(value, 10);

      if (parsed <= min || reducedMotion) {
        return min;
      } else if (parsed >= max) {
        return max * throttle;
      } else {
        return parsed * throttle;
      }
    }

    cards.forEach(card => {
        // Create canvas inside card
        const canvas = document.createElement('canvas');
        canvas.className = 'pixel-canvas';
        card.prepend(canvas);

        const variant = card.dataset.variant || 'default';
        const variantCfg = VARIANTS[variant] || VARIANTS.default;
        const gap = variantCfg.gap;
        const speed = variantCfg.speed;
        const colors = variantCfg.colors;
        const noFocus = variantCfg.noFocus;

        let pixels = [];
        let animationFrame = null;
        let timePrevious = performance.now();
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const initPixels = () => {
            const rect = card.getBoundingClientRect();
            const width = Math.floor(rect.width);
            const height = Math.floor(rect.height);
            const ctx = canvas.getContext('2d');

            canvas.width = width;
            canvas.height = height;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;

            const colorsArray = colors.split(',');
            const pxs = [];
            for (let x = 0; x < width; x += parseInt(gap, 10)) {
                for (let y = 0; y < height; y += parseInt(gap, 10)) {
                    const color = colorsArray[Math.floor(Math.random() * colorsArray.length)];

                    const dx = x - width / 2;
                    const dy = y - height / 2;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    const delay = reducedMotion ? 0 : distance;

                    pxs.push(new Pixel(canvas, ctx, x, y, color, getEffectiveSpeed(speed, reducedMotion), delay));
                }
            }
            pixels = pxs;
        };

        const doAnimate = fnName => {
            animationFrame = requestAnimationFrame(() => doAnimate(fnName));
            const timeNow = performance.now();
            const timePassed = timeNow - timePrevious;
            const timeInterval = 1000 / 60;

            if (timePassed < timeInterval) return;
            timePrevious = timeNow - (timePassed % timeInterval);

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            let allIdle = true;
            for (let i = 0; i < pixels.length; i++) {
                const pixel = pixels[i];
                pixel[fnName]();
                if (!pixel.isIdle) {
                    allIdle = false;
                }
            }
            if (allIdle) {
                cancelAnimationFrame(animationFrame);
            }
        };

        const handleAnimation = name => {
            cancelAnimationFrame(animationFrame);
            animationFrame = requestAnimationFrame(() => doAnimate(name));
        };

        const onMouseEnter = () => handleAnimation('appear');
        const onMouseLeave = () => handleAnimation('disappear');
        const onFocus = e => {
            if (e.currentTarget.contains(e.relatedTarget)) return;
            handleAnimation('appear');
        };
        const onBlur = e => {
            if (e.currentTarget.contains(e.relatedTarget)) return;
            handleAnimation('disappear');
        };

        card.addEventListener('mouseenter', onMouseEnter);
        card.addEventListener('mouseleave', onMouseLeave);
        if (!noFocus) {
            card.addEventListener('focusin', onFocus);
            card.addEventListener('focusout', onBlur);
            card.tabIndex = 0;
        }

        // Initialize and setup ResizeObserver
        initPixels();
        const observer = new ResizeObserver(() => {
            initPixels();
        });
        observer.observe(card);
    });
}

/* ==========================================================================
   LENIS SMOOTH SCROLL SYSTEM
   ========================================================================== */
function initSmoothScroll() {
    if (typeof Lenis === 'undefined') {
        console.warn('Lenis smooth scroll library is not loaded.');
        return;
    }

    // Initialize Lenis
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
        autoRaf: true
    });

    // Intercept anchor link clicks to scroll smoothly with Lenis
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                lenis.scrollTo(target, {
                    offset: -20,
                    immediate: false,
                    duration: 1.2
                });
            }
        });
    });
}

/* ==========================================================================
   STICKY FOOTER REVEAL & WORD ROTATION
   ========================================================================== */
function initFooterReveal() {
    const footer = document.querySelector('footer.main-footer');
    const main = document.querySelector('main');
    if (!footer || !main) return;

    const adjustMargin = () => {
        const height = footer.offsetHeight;
        main.style.marginBottom = `${height}px`;
    };

    // Calculate margin on load
    adjustMargin();

    // Re-calculate margin when footer dimensions resize
    const observer = new ResizeObserver(() => {
        adjustMargin();
    });
    observer.observe(footer);
}

function initFooterWordRotation() {
    const wordElement = document.getElementById('footer-dynamic-word');
    if (!wordElement) return;

    const words = ['design', 'build', 'create', 'develop'];
    let currentIndex = 0;

    setInterval(() => {
        gsap.to(wordElement, {
            y: -20,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => {
                currentIndex = (currentIndex + 1) % words.length;
                wordElement.textContent = words[currentIndex];
                gsap.set(wordElement, { y: 20 });
                gsap.to(wordElement, {
                    y: 0,
                    opacity: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        });
    }, 3000);
}
