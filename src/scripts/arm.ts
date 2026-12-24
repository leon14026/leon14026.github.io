/**
 * The rover arm: a two-link arm that follows the pointer. On the home page it
 * can plug a USB stick into the box beside it, flip the light switch on the
 * box's side, and race the clock. `jointArm` is the same arm driven one joint
 * at a time, for the rover arm page.
 *
 * Everything is drawn in a fixed design space (W x H below, y down) and
 * scaled to the canvas. The arm only moves when someone moves it: there is
 * no idle animation, and with reduced motion it jumps to the pose.
 */

const W = 900;
const H = 680;
const TAU = Math.PI * 2;

// Geometry, in design units.
const SHOULDER = { x: 706, y: 500 };
const L1 = 270;
const L2 = 250;
const TOOL = 178; // wrist to the tip of the plug
const PORT = { x: 140, y: 330 }; // mouth of the USB port
const PLUG = 30; // how far the plug goes in
const LEVER = 112; // the light switch, this far below the port
const HOME = { x: 262, y: 236 };

const C = {
  graphite: '#1d2125',
  dark: '#2b3036',
  mid: '#454c54',
  edge: '#79838c',
  alu: '#d5dbdf',
  aluDark: '#a9b2b9',
  blue: '#2a5fb8',
  blueLight: '#6f9be3',
  led: '#7dff9b',
};

type Point = { x: number; y: number };

/** Everything in the picture apart from the arm's pose. */
interface Scene {
  plugged: boolean;
  port: Point;
  /** What the box's screen says, instead of whether a drive is plugged in. */
  screen?: string;
  /** Race progress, out of five. */
  pips?: number;
  /** Light switch: 0 is up (lights on), 1 is down. Left out, there is no switch. */
  lever?: number;
  /** How far the room lights are down, 0 to 1. The arm then carries a lamp. */
  dark: number;
}

interface Pose {
  /** Angle of the first link, the second link and the gripper, in canvas radians. */
  a: number;
  b: number;
  tilt: number;
}

/** Joint angles that put the end of the plug at `tip`. */
function solve(tip: Point, tilt: number): Pose {
  const wrist = { x: tip.x + Math.cos(tilt) * TOOL, y: tip.y + Math.sin(tilt) * TOOL };
  const ex = wrist.x - SHOULDER.x;
  const ey = wrist.y - SHOULDER.y;
  const d = Math.min(Math.max(Math.hypot(ex, ey), 60), L1 + L2 - 2);
  const a = Math.atan2(ey, ex) + Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const elbow = elbowAt(a);
  return { a, b: Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x), tilt };
}
const elbowAt = (a: number): Point => ({
  x: SHOULDER.x + Math.cos(a) * L1,
  y: SHOULDER.y + Math.sin(a) * L1,
});

/** The canvas, its scale and all the drawing. `redraw` is called when the size changes. */
function armView(canvas: HTMLCanvasElement, redraw: () => void, share = () => 1) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const c = ctx;
  const pattern = c.createPattern(forgedCarbon(), 'repeat')!;
  let scale = 1;
  let left = 0;
  let top = 0;
  let scene: Scene = { plugged: false, port: PORT, dark: 0 };

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    const s = Math.min((box.width * share()) / W, box.height / H);
    scale = s * dpr;
    // Keep the arm on the right and standing on the bottom edge.
    left = (box.width - W * s) * dpr;
    top = (box.height - H * s) * dpr;
    redraw();
  }
  function start() {
    new ResizeObserver(resize).observe(canvas);
    resize();
    document.fonts?.ready.then(redraw);
  }
  /** A pointer position in the design space. */
  function toDesign(e: PointerEvent): Point {
    const box = canvas.getBoundingClientRect();
    const dpr = canvas.width / box.width;
    return {
      x: ((e.clientX - box.left) * dpr - left) / scale,
      y: ((e.clientY - box.top) * dpr - top) / scale,
    };
  }

  function paint({ a, b, tilt }: Pose, next: Scene) {
    scene = next;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.setTransform(scale, 0, 0, scale, left, top);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const elbow = elbowAt(a);
    const wrist = { x: elbow.x + Math.cos(b) * L2, y: elbow.y + Math.sin(b) * L2 };
    drawBase();
    drawBox();
    drawCable(elbow);
    drawLink(SHOULDER, a, L1, 46, 34);
    drawLink(elbow, b, L2, 32, 22);
    drawJoint(SHOULDER, 47, a, 8);
    drawJoint(elbow, 35, b, 6);
    drawGripper(wrist, tilt);
    drawJoint(wrist, 21, tilt, 5);
    if (scene.dark > 0.01) {
      lamp({ x: wrist.x - Math.cos(tilt) * TOOL, y: wrist.y - Math.sin(tilt) * TOOL });
      drawSignals();
    }
  }

  /** Lights down: shade the drawing away from the gripper, then put its glow behind. */
  function lamp({ x, y }: Point) {
    const all: [number, number, number, number] = [-left / scale, -top / scale, canvas.width / scale, canvas.height / scale];
    const shade = c.createRadialGradient(x, y, 90, x, y, 560);
    shade.addColorStop(0, 'rgba(26,8,2,0)');
    shade.addColorStop(1, `rgba(26,8,2,${0.8 * scene.dark})`);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = shade;
    c.fillRect(...all);
    const glow = c.createRadialGradient(x, y, 0, x, y, 430);
    glow.addColorStop(0, `rgba(255,118,56,${scene.dark})`);
    glow.addColorStop(0.35, `rgba(226,74,20,${0.75 * scene.dark})`);
    glow.addColorStop(1, 'rgba(180,50,10,0)');
    c.globalCompositeOperation = 'destination-over';
    c.fillStyle = glow;
    c.fillRect(...all);
    c.globalCompositeOperation = 'source-over';
  }

  function shape(points: [number, number][], fill: string | CanvasPattern, stroke = C.graphite, w = 2.5) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke();
  }

  function rect(x: number, y: number, w: number, h: number, r: number, fill: string, stroke: string | null = C.graphite) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 2.5;
      c.stroke();
    }
  }

  function disc(x: number, y: number, r: number, fill: string, stroke: string | null = C.graphite, w = 2.5) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }

  function drawBase() {
    // T-slot rail on the rover deck, running off the right edge.
    rect(520, 622, 1200, 40, 0, C.alu);
    c.fillStyle = C.aluDark;
    c.fillRect(521, 637, 1200, 10);
    c.strokeStyle = C.graphite;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(521, 637);
    c.lineTo(1720, 637);
    c.moveTo(521, 647);
    c.lineTo(1720, 647);
    c.stroke();
    // Turret.
    shape([[626, 622], [648, 584], [764, 584], [786, 622]], C.dark);
    for (const x of [650, 688, 724, 762]) disc(x, 608, 5, C.aluDark, C.graphite, 1.5);
    rect(640, 566, 132, 20, 4, C.blue);
    c.fillStyle = C.blueLight;
    c.fillRect(646, 570, 120, 3);
    shape([[658, 566], [664, 500], [748, 500], [754, 566]], C.mid);
  }

  /** The box is drawn around the default port, then moved to where the port is. */
  function atPort(draw: () => void) {
    c.save();
    c.translate(scene.port.x - PORT.x, scene.port.y - PORT.y);
    draw();
    c.restore();
  }

  function drawBox() {
    const foot = 662 - (scene.port.y - PORT.y);
    atPort(() => {
      if (foot > 470) {
        shape([[74, 470], [92, 470], [92, foot], [74, foot]], C.dark);
        rect(38, foot - 10, 92, 12, 2, C.dark);
      }
      if (scene.lever !== undefined) {
        // A lever on the side, where the gripper can reach it.
        const turn = -0.62 + scene.lever * 1.24;
        c.save();
        c.translate(140, PORT.y + LEVER);
        c.rotate(turn);
        rect(-4, -5.5, 40, 11, 5, C.dark);
        disc(37, 0, 8.5, C.blue);
        c.restore();
      }
      // Aluminium box with a cut-away port in its right side.
      const g = c.createLinearGradient(0, 214, 0, 474);
      g.addColorStop(0, '#edf0f2');
      g.addColorStop(1, '#c3cad0');
      c.beginPath();
      c.roundRect(24, 214, 116, 260, 7);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = C.graphite;
      c.lineWidth = 2.5;
      c.stroke();
      for (const [x, y] of [[36, 226], [128, 226], [36, 462], [128, 462]]) {
        disc(x, y, 4.5, C.aluDark, C.graphite, 1.5);
        c.beginPath();
        c.moveTo(x - 2.5, y);
        c.lineTo(x + 2.5, y);
        c.stroke();
      }
      rect(40, 246, 84, 44, 3, C.graphite);
      c.fillStyle = C.graphite;
      c.fillRect(PORT.x - PLUG - 6, PORT.y - 13, PLUG + 7, 26);
      c.fillStyle = C.blue;
      c.fillRect(PORT.x - PLUG - 2, PORT.y - 3, PLUG - 4, 6);
      if (scene.lever !== undefined) {
        c.fillStyle = C.graphite;
        c.font = '650 17px "Archivo Variable", sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.fillText('Lights', 126, PORT.y + LEVER);
      } else {
        // A switch that does nothing, as on every test panel.
        disc(82, 410, 20, C.aluDark);
        c.save();
        c.translate(82, 410);
        c.rotate(scene.plugged ? 0.6 : -0.6);
        rect(-6, -30, 12, 34, 6, C.dark);
        c.restore();
      }
    });
    drawSignals();
  }

  /** The parts of the box that light up. */
  function drawSignals() {
    const { plugged } = scene;
    atPort(() => {
      c.fillStyle = plugged || scene.screen ? C.led : '#8d979f';
      c.font = '650 17px "Archivo Variable", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(scene.screen ?? (plugged ? 'Found it' : 'No drive'), 82, 269);
      if (plugged) {
        const glow = c.createRadialGradient(56, PORT.y, 4, 56, PORT.y, 30);
        glow.addColorStop(0, 'rgba(125,255,155,.75)');
        glow.addColorStop(1, 'rgba(125,255,155,0)');
        c.fillStyle = glow;
        c.fillRect(26, PORT.y - 30, 60, 60);
      }
      disc(56, PORT.y, 9, plugged ? C.led : '#5a636b');
      if (scene.pips !== undefined) {
        for (let i = 0; i < 5; i++) disc(46 + i * 18, 376, 6, i < scene.pips ? C.led : '#5a636b', C.graphite, 2);
      }
    });
  }

  function drawCable(elbow: Point) {
    c.beginPath();
    c.moveTo(752, 556);
    c.bezierCurveTo(866, 470, 820, elbow.y + 60, elbow.x + 14, elbow.y + 6);
    c.strokeStyle = C.graphite;
    c.lineWidth = 7;
    c.stroke();
    c.strokeStyle = C.mid;
    c.lineWidth = 2;
    c.stroke();
  }

  function drawLink(at: Point, angle: number, length: number, r0: number, r1: number) {
    c.save();
    c.translate(at.x, at.y);
    c.rotate(angle);
    // Belt, seen through the slot in the link.
    c.fillStyle = '#0f1214';
    c.fillRect(r0, -r1 * 0.55, length - r0 - r1, r1 * 1.1);
    c.strokeStyle = C.edge;
    c.lineWidth = 5;
    c.setLineDash([4, 4]);
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(r0 * 0.6, s * r1 * 0.33);
      c.lineTo(length - r1 * 0.6, s * r1 * 0.33);
      c.stroke();
    }
    c.setLineDash([]);
    // Tapered plate with a slot, in forged carbon.
    const body = new Path2D();
    const t = Math.asin((r0 - r1) / length);
    body.arc(0, 0, r0, Math.PI / 2 - t, -Math.PI / 2 + t);
    body.arc(length, 0, r1, -Math.PI / 2 + t, Math.PI / 2 - t);
    body.closePath();
    const outline = new Path2D(body);
    const s0 = r0 + 26;
    const s1 = length - r1 - 24;
    const h0 = r1 * 0.62;
    const slot = new Path2D();
    slot.arc(s0, 0, h0, Math.PI / 2, -Math.PI / 2);
    slot.arc(s1, 0, h0 * 0.86, -Math.PI / 2, Math.PI / 2);
    slot.closePath();
    body.addPath(slot);
    c.fillStyle = pattern;
    c.fill(body, 'evenodd');
    const sheen = c.createLinearGradient(0, -r0, 0, r0);
    const flip = Math.cos(angle) < 0;
    sheen.addColorStop(flip ? 1 : 0, 'rgba(255,255,255,.2)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    sheen.addColorStop(flip ? 0 : 1, 'rgba(0,0,0,.45)');
    c.fillStyle = sheen;
    c.fill(body, 'evenodd');
    c.strokeStyle = C.graphite;
    c.lineWidth = 3;
    c.stroke(outline);
    c.stroke(slot);
    c.strokeStyle = 'rgba(255,255,255,.28)';
    c.lineWidth = 1.2;
    c.stroke(slot);
    c.restore();
  }

  function drawJoint(at: Point, r: number, angle: number, bolts: number) {
    c.save();
    c.translate(at.x, at.y);
    c.rotate(angle);
    disc(0, 0, r, C.blue, C.graphite, 3);
    c.beginPath();
    c.arc(0, 0, r - 4, 0, TAU);
    c.strokeStyle = C.blueLight;
    c.lineWidth = 1.5;
    c.stroke();
    disc(0, 0, r * 0.7, C.alu, C.graphite, 2);
    for (let i = 0; i < bolts; i++) {
      const t = (i / bolts) * TAU + 0.3;
      disc(Math.cos(t) * r * 0.52, Math.sin(t) * r * 0.52, r * 0.075, C.mid, null);
    }
    disc(0, 0, r * 0.26, C.graphite, null);
    disc(0, 0, r * 0.13, C.aluDark, null);
    c.restore();
  }

  function drawGripper(at: Point, tilt: number) {
    c.save();
    c.translate(at.x, at.y);
    c.rotate(tilt);
    // USB stick: metal plug, then the body between the fingers.
    rect(-TOOL, -8, PLUG + 4, 16, 1.5, '#cfd6db');
    c.fillStyle = C.graphite;
    c.fillRect(-TOOL + 8, -4.5, 6, 3.5);
    c.fillRect(-TOOL + 8, 1.5, 6, 3.5);
    rect(-TOOL + PLUG, -13, 74, 26, 4, '#f3f5f6');
    c.fillStyle = C.blue;
    c.fillRect(-TOOL + PLUG + 10, -4, 26, 8);
    // Fingers, stepped on the outside like the printed ones.
    for (const s of [-1, 1]) {
      shape(
        [
          [-46, s * 40], [-66, s * 40], [-66, s * 35], [-80, s * 35], [-80, s * 30], [-94, s * 30],
          [-94, s * 25], [-108, s * 25], [-108, s * 20], [-124, s * 20], [-124, s * 13.5], [-46, s * 13.5],
        ],
        C.dark,
      );
      disc(-58, s * 26, 4.5, C.aluDark, C.graphite, 1.5);
    }
    // Palm and wrist.
    shape([[4, -20], [-30, -46], [-52, -46], [-52, 46], [-30, 46], [4, 20]], C.mid);
    c.strokeStyle = C.edge;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-41, -38);
    c.lineTo(-41, 38);
    c.stroke();
    c.restore();
  }

  return { paint, toDesign, start };
}

interface ArmEvents {
  plug(plugged: boolean): void;
  /** The gripper pushed the light switch. */
  lights(on: boolean): void;
  race(state: { done: number; seconds: number; finished: boolean }): void;
}

export function mountArm(canvas: HTMLCanvasElement, events: ArmEvents) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const port: Point = { ...PORT };
  let tip: Point = { ...HOME };
  let want: Point = { ...HOME };
  let queue: Point[] = [];
  let plugged = false;
  let running = false;
  let last = 0;
  let dark = false;
  let fade = 0; // follows `dark`
  /** The box sinking out of sight and coming up somewhere else. */
  let hop: { t: number; from: Point; to: Point } | null = null;
  let race: { done: number; start: number } | null = null;
  let result = '';
  /** After a race the arm rests until this time, then until the pointer comes clear of the box, so the result stays up. */
  let rest = 0;

  // On a wide screen the canvas covers the whole hero, and the arm takes the space beside the
  // headline so the box never touches the words. On a narrow one it stands under them.
  const beside = canvas.parentElement?.querySelector('h1');
  const view = armView(canvas, draw, () => {
    if (!beside || canvas.clientWidth <= 960) return 1;
    const box = canvas.getBoundingClientRect();
    return Math.min(0.57, (box.right - beside.getBoundingClientRect().right - 12) / box.width);
  });
  if (!view) return null;

  const seconds = () => (race?.start ? (performance.now() - race.start) / 1000 : 0);

  function draw() {
    // The gripper turns to face the port, and is level when it gets there.
    const dx = tip.x - port.x;
    const dy = hop ? 0 : tip.y - port.y;
    const tilt = Math.max(-0.42, Math.min(0.42, Math.atan2(dy, dx + 120) * Math.min(1, dx / 160)));
    view!.paint(solve(tip, tilt), {
      plugged,
      port,
      lever: fade,
      dark: fade,
      screen: race ? `${seconds().toFixed(1)} s` : result || undefined,
      pips: race?.done,
    });
  }

  /** Where the tip may go for a wanted position: in reach, and never through the box. */
  function allowed(p: Point): Point {
    const at = hop ? { x: hop.to.x, y: Infinity } : port;
    const near = p.x < at.x + 100 && Math.abs(p.y - at.y) < 58;
    const inside = tip.x < at.x;
    if (inside && !near && !hop) return { x: at.x + 14, y: at.y }; // back out straight first
    if (near) {
      const lined = Math.abs(tip.y - at.y) < 2.5;
      if (p.x < at.x + 62) return { x: lined ? at.x - PLUG : at.x + 24, y: at.y };
      return { x: Math.max(p.x, at.x + 10), y: at.y };
    }
    const y = Math.min(Math.max(p.y, 40), 540);
    const right = 470 - Math.max(0, y - 380) * 0.9; // keep the wrist clear of the turret
    return { x: Math.min(Math.max(p.x, at.x + 34), right), y };
  }

  function step(now: number) {
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now;
    const before = tip.y;
    const goal = allowed(want);
    const k = still.matches ? 1 : 1 - Math.exp(-dt * (race ? 13 : 8));
    tip = { x: tip.x + (goal.x - tip.x) * k, y: tip.y + (goal.y - tip.y) * k };
    const off = Math.hypot(goal.x - tip.x, goal.y - tip.y);
    if (off < 0.4) tip = goal;

    // Pushing past the switch flips it.
    const lever = port.y + LEVER;
    if (!race && !hop && tip.x < port.x + 48) {
      if (!dark && before < lever && tip.y >= lever) events.lights(false);
      else if (dark && before > lever && tip.y <= lever) events.lights(true);
    }
    const aim = dark ? 1 : 0;
    fade = still.matches || Math.abs(aim - fade) < 0.02 ? aim : fade + (aim - fade) * (1 - Math.exp(-dt * 14));

    if (hop) {
      hop.t = still.matches ? 1 : Math.min(1, hop.t + dt / 0.5);
      const down = hop.t < 0.5;
      const side = down ? hop.from : hop.to;
      const depth = Math.sin(hop.t * Math.PI) * (900 - side.y);
      port.x = side.x;
      port.y = side.y + depth;
      if (hop.t === 1) {
        Object.assign(port, hop.to);
        hop = null;
      }
    }

    const inPort = !hop && tip.x < port.x - PLUG + 3;
    if (inPort !== plugged) {
      plugged = inPort;
      if (race) {
        if (plugged) score();
      } else {
        result = '';
        events.plug(plugged);
      }
    }
    draw();

    const next = allowed(want);
    const settled = off < 0.4 && Math.hypot(next.x - tip.x, next.y - tip.y) < 0.4;
    if (settled && queue.length) want = queue.shift()!;
    else if (settled && fade === aim && !hop && !race?.start) {
      running = false;
      return;
    }
    requestAnimationFrame(step);
  }

  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(step);
  }
  function go(...points: Point[]) {
    want = points[0];
    queue = points.slice(1);
    wake();
  }

  /** One more plug in the race. */
  function score() {
    if (!race) return;
    race.done++;
    const state = { done: race.done, seconds: seconds(), finished: race.done === 5 };
    if (state.finished) {
      result = `${state.seconds.toFixed(1)} s`;
      race = null;
      rest = performance.now() + 2500;
      want = { ...HOME }; // or it would plug itself in again when the box comes back
      hop = { t: 0, from: { ...port }, to: { ...PORT } };
    } else {
      // Far enough from the last one to be a real move.
      let y = 0;
      do y = 180 + Math.random() * 230;
      while (Math.abs(y - port.y) < 90);
      hop = { t: 0, from: { ...port }, to: { x: 125 + Math.random() * 90, y } };
    }
    plugged = false;
    events.race(state);
  }

  /** The race clock starts with the first move someone makes. */
  const begin = () => {
    if (race && !race.start) race.start = performance.now();
  };
  function follow(e: PointerEvent) {
    const p = view!.toDesign(e);
    if (rest && e.type === 'pointermove' && (performance.now() < rest || p.x < port.x + 200)) return;
    rest = 0;
    // Left of the box or above the picture, the pointer is on its way somewhere else.
    // Over the box it still counts if it is aimed at the port, so a quick push goes in.
    const aimed = p.x > port.x - 125 && (race || Math.abs(p.y - port.y) < 58);
    if ((p.x < port.x - 20 && !aimed) || p.y < -30) return;
    begin();
    go(p);
  }
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || e.buttons) follow(e);
  });
  canvas.addEventListener('pointerdown', follow);
  canvas.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -26], ArrowDown: [0, 26] }[e.key];
    if (!by) return;
    e.preventDefault();
    begin();
    const from = allowed(want);
    // Out of the port sideways, so one press is enough to pull the stick out.
    if (plugged && by[0] > 0) go({ x: port.x + 110, y: port.y });
    else go({ x: from.x + by[0], y: from.y + by[1] });
  });

  view.start();
  return {
    /** Runs the whole move, for the button. */
    plugIn: () =>
      go({ x: port.x + 120, y: port.y - 70 }, { x: port.x + 80, y: port.y }, { x: port.x, y: port.y }),
    unplug: () => go({ x: port.x + 80, y: port.y }, { ...HOME }),
    /** Moves the arm to the switch and pushes it. The switch then reports through `lights`. */
    flip() {
      const y = port.y + LEVER;
      const side = dark ? 1 : -1; // start below to push up, above to push down
      go({ x: port.x + 90, y: y + side * 52 }, { x: port.x + 34, y: y + side * 52 }, { x: port.x + 34, y: y - side * 52 }, { x: port.x + 110, y: y - side * 60 }, { ...HOME });
    },
    /** Shows the room light or dark, however it was changed. */
    setDark(on: boolean) {
      dark = on;
      wake();
    },
    startRace() {
      result = '';
      rest = 0;
      race = { done: 0, start: 0 };
      go({ ...HOME });
    },
    stopRace() {
      race = null;
      hop = { t: 0, from: { ...port }, to: { ...PORT } };
      go({ ...HOME });
    },
  };
}

/** The same arm driven one joint at a time, for the rover arm page. Angles in degrees. */
export function jointArm(canvas: HTMLCanvasElement) {
  let pose: Pose = { a: 0, b: 0, tilt: 0 };
  let plugged = false;
  const view = armView(canvas, () => view?.paint(pose, { plugged, port: PORT, dark: 0 }));
  if (!view) return null;
  view.start();
  const deg = (r: number) => (r * 180) / Math.PI;

  return {
    /**
     * Shoulder is measured up from the deck, elbow and wrist from the part before.
     * Returns how far the plug is from lined up, or `hit` if the move isn't possible.
     */
    pose(shoulder: number, elbowBend: number, wristBend: number) {
      const a = (-shoulder * Math.PI) / 180;
      const b = a - (elbowBend * Math.PI) / 180;
      const tilt = Math.PI + b - (wristBend * Math.PI) / 180;
      const elbow = elbowAt(a);
      const wrist = { x: elbow.x + Math.cos(b) * L2, y: elbow.y + Math.sin(b) * L2 };
      const tip = { x: wrist.x - Math.cos(tilt) * TOOL, y: wrist.y - Math.sin(tilt) * TOOL };
      const up = PORT.y - tip.y;
      const off = deg(tilt);
      const lined = Math.abs(up) < 9 && Math.abs(off) < 6;
      const inBox = (p: Point) => p.x < PORT.x + 4 && p.y > 205 && p.y < 480;
      const nose = { x: tip.x + Math.cos(tilt) * PLUG, y: tip.y + Math.sin(tilt) * PLUG };
      const hit =
        (inBox(tip) && !lined) ||
        (inBox(nose) && !lined) ||
        [tip, wrist, elbow].some((p) => p.y > 612) ||
        (wrist.x > 600 && wrist.y > 470);
      if (hit) return { hit, plugged, up, tilt: off, away: 0 };
      plugged = lined && tip.x < PORT.x + 10;
      pose = plugged ? solve({ x: PORT.x - PLUG, y: PORT.y }, 0) : { a, b, tilt };
      view!.paint(pose, { plugged, port: PORT, dark: 0 });
      return { hit, plugged, up, tilt: off, away: tip.x - PORT.x };
    },
    /** Slider angles that put a level plug at `x`, on the line of the port. */
    level(x: number) {
      const p = solve({ x, y: PORT.y }, 0);
      const turn = (r: number) => ((-deg(r) % 360) + 360) % 360;
      const shoulder = turn(p.a);
      const link = turn(p.b);
      return [shoulder, link - shoulder, 180 - link];
    },
    port: PORT.x,
  };
}

/** Forged carbon: short flat bundles of fibre pressed together at every angle. */
function forgedCarbon(size = 360) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const g = tile.getContext('2d')!;
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#23272c';
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 620; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = rand() * Math.PI;
    const w = 26 + rand() * 40;
    const h = 7 + rand() * 13;
    const v = Math.round(26 + rand() ** 2.2 * 92);
    const tone = `rgb(${v},${v + 4},${v + 9})`;
    // Repeat across the edges so the tile has no seams.
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox < -60 || x + ox > size + 60 || y + oy < -60 || y + oy > size + 60) continue;
        g.save();
        g.translate(x + ox, y + oy);
        g.rotate(angle);
        g.fillStyle = tone;
        g.globalAlpha = 0.85;
        g.beginPath();
        g.moveTo(-w / 2, -h / 2);
        g.lineTo(w / 2 - 6, -h / 2);
        g.lineTo(w / 2, h / 2);
        g.lineTo(-w / 2 + 5, h / 2);
        g.fill();
        g.globalAlpha = 0.16;
        g.strokeStyle = '#fff';
        g.lineWidth = 0.6;
        for (let k = -h / 2 + 2; k < h / 2; k += 3) {
          g.beginPath();
          g.moveTo(-w / 2 + 3, k);
          g.lineTo(w / 2 - 4, k);
          g.stroke();
        }
        g.restore();
      }
    }
  }
  return tile;
}
