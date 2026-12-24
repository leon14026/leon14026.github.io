/**
 * The parts bin on the home page: one loose part per project, and some nuts
 * and washers. Drag to throw, tap to see which project a part belongs to.
 *
 * Matter.js does the physics. The loop stops when everything is lying still.
 */
import Matter from 'matter-js';

const { Bodies, Body, Composite, Constraint, Engine, Events, Query, Sleeping, Vector } = Matter;
const TAU = Math.PI * 2;
const INK = '#1d2125';
const GRAPHITE = '#2b3036';
const STEEL = '#454c54';
const ALU = '#d5dbdf';
const ALU2 = '#a9b2b9';
const ORANGE = '#f4561c';
const BLUE = '#2a5fb8';
const PAPER = '#f8f9fa';

type Draw = (c: CanvasRenderingContext2D) => void;
interface Kind {
  /** Physical outline: a radius, a width and height, or corners. */
  shape: number | [number, number] | [number, number][];
  draw: Draw;
}
interface Part extends Matter.Body {
  plugin: { id?: string; draw: Draw; shift: { x: number; y: number }; scale: number };
}

// ---- drawing helpers, all around 0,0 ----
type C = CanvasRenderingContext2D;
const fill = (c: C, colour: string | CanvasPattern, line = 2.5) => {
  c.fillStyle = colour;
  c.fill();
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = INK;
    c.stroke();
  }
};
const box = (c: C, x: number, y: number, w: number, h: number, r: number, colour: string | CanvasPattern, line = 2.5) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fill(c, colour, line);
};
const ball = (c: C, x: number, y: number, r: number, colour: string, line = 2.5) => {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  fill(c, colour, line);
};
const poly = (c: C, points: [number, number][], colour: string | CanvasPattern, line = 2.5) => {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  fill(c, colour, line);
};
const lines = (c: C, d: string, colour: string, width: number) => {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke(new Path2D(d));
};
const regular = (n: number, r: number, turn = 0): [number, number][] =>
  Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU + turn) * r, Math.sin((i / n) * TAU + turn) * r]);

function gearOutline(teeth: number, r: number, depth: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < teeth; i++) {
    for (const [f, d] of [[0, -depth], [0.18, depth], [0.45, depth], [0.62, -depth]]) {
      const t = ((i + f) / teeth) * TAU;
      out.push([Math.cos(t) * (r + d), Math.sin(t) * (r + d)]);
    }
  }
  return out;
}

let carbon: HTMLCanvasElement | null = null;
/** A small forged carbon texture: bundles of fibre at every angle. */
function carbonTile() {
  if (carbon) return carbon;
  carbon = document.createElement('canvas');
  carbon.width = carbon.height = 120;
  const g = carbon.getContext('2d')!;
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#1b1e22';
  g.fillRect(0, 0, 120, 120);
  for (let i = 0; i < 120; i++) {
    const v = Math.round(34 + rand() ** 2 * 100);
    g.save();
    g.translate(rand() * 120, rand() * 120);
    g.rotate(rand() * Math.PI);
    g.fillStyle = `rgb(${v},${v + 4},${v + 9})`;
    g.fillRect(-13, -3.5, 26, 7);
    g.restore();
  }
  return carbon;
}

/** One part per project, by the project's slug. */
const KINDS: Record<string, Kind> = {
  // The USB finger, stepped on its back.
  'rover-arm': {
    shape: [[-58, 24], [-58, 2], [30, -36], [58, -36], [58, 24]],
    draw: (c) => {
      poly(c, [[-58, 24], [-58, 10], [-40, 10], [-40, 1], [-22, 1], [-22, -9], [-4, -9], [-4, -19], [14, -19], [14, -29], [32, -29], [32, -36], [58, -36], [58, 24]], GRAPHITE);
      ball(c, 45, -20, 6, ALU2, 2);
      ball(c, 45, 9, 6, ALU2, 2);
    },
  },
  'forged-carbon': {
    shape: [88, 88],
    draw: (c) => {
      c.beginPath();
      c.roundRect(-44, -44, 88, 88, 5);
      c.moveTo(20, 0);
      c.arc(0, 0, 20, 0, TAU);
      c.fillStyle = c.createPattern(carbonTile(), 'repeat')!;
      c.fill('evenodd');
      c.lineWidth = 2.5;
      c.strokeStyle = INK;
      c.stroke();
    },
  },
  'knee-sleeve': {
    shape: [[-34, -56], [34, -56], [28, 56], [-28, 56]],
    draw: (c) => {
      poly(c, [[-34, -56], [34, -56], [28, 56], [-28, 56]], PAPER);
      lines(c, 'M-33-42H33M-29 43H29', ALU2, 2);
      ball(c, 0, 2, 16, PAPER, 6);
      box(c, -12, -38, 24, 14, 2, BLUE, 2);
      box(c, -11, 26, 22, 13, 2, BLUE, 2);
    },
  },
  // A printed finger ring.
  'hand-exoskeleton': {
    shape: 38,
    draw: (c) => {
      c.beginPath();
      c.arc(0, 0, 38, 0, TAU);
      c.moveTo(24, 0);
      c.arc(0, 0, 24, 0, TAU);
      c.fillStyle = GRAPHITE;
      c.fill('evenodd');
      c.lineWidth = 2.5;
      c.strokeStyle = INK;
      c.stroke();
      lines(c, 'M-31 0a31 31 0 0 1 62 0', '#79838c', 2);
      box(c, -9, 27, 18, 11, 2, ORANGE, 2);
    },
  },
  // The spindle.
  'cnc-router': {
    shape: [46, 118],
    draw: (c) => {
      box(c, -23, -59, 46, 66, 4, STEEL);
      lines(c, 'M-11-52V0M0-52V0M11-52V0', INK, 2);
      poly(c, [[-15, 7], [15, 7], [9, 28], [-9, 28]], ALU);
      box(c, -4, 28, 8, 31, 1, ALU2, 2);
      lines(c, 'M-4 38 4 44M-4 46 4 52', INK, 1.5);
    },
  },
  // The AK40-style motor.
  'lower-limb-exoskeleton': {
    shape: 42,
    draw: (c) => {
      ball(c, 0, 0, 42, BLUE);
      ball(c, 0, 0, 30, ALU, 2);
      regular(8, 22).forEach(([x, y]) => ball(c, x, y, 3.2, STEEL, 0));
      ball(c, 0, 0, 10, INK, 0);
      lines(c, 'M0 0H8', ALU2, 3);
    },
  },
  // The caster itself: two wheels behind a hood.
  'caster-assembly': {
    shape: 44,
    draw: (c) => {
      ball(c, 0, 0, 44, GRAPHITE);
      ball(c, 0, 0, 31, STEEL, 2);
      regular(5, 19, 0.3).forEach(([x, y]) => ball(c, x, y, 6.5, GRAPHITE, 1.5));
      ball(c, 0, 0, 7, ALU, 2);
    },
  },
  // A platelet bag.
  'platelet-container': {
    shape: [78, 96],
    draw: (c) => {
      box(c, -39, -40, 78, 88, 14, '#f3d38a');
      box(c, -20, -20, 40, 34, 2, PAPER, 1.5);
      lines(c, 'M-13-11H13M-13-3H13M-13 5H4', ALU2, 2.5);
      for (const x of [-20, 0, 20]) box(c, x - 4, -48, 8, 10, 2, '#e4bf6c', 2);
    },
  },
  'baja-gearbox': {
    shape: 48,
    draw: (c) => {
      poly(c, gearOutline(16, 45, 5), ORANGE);
      regular(6, 26).forEach(([x, y]) => ball(c, x, y, 6.5, INK, 0));
      ball(c, 0, 0, 12, ALU, 2.5);
      box(c, -3, -16, 6, 7, 0, INK, 0);
    },
  },
  // An old book.
  'archive-redesign': {
    shape: [66, 92],
    draw: (c) => {
      box(c, -33, -46, 66, 92, 3, '#8a3b2a');
      box(c, -33, -46, 13, 92, 2, '#6e2c1f', 2);
      box(c, -11, -28, 34, 20, 1, '#e8cf9a', 1.5);
      lines(c, 'M-4-21H16M-4-15H10', '#6e2c1f', 2);
      lines(c, 'M-11 34H23', '#e8cf9a', 2);
    },
  },
  // The exciter that shakes instead of a speaker.
  'bone-conduction-earphone': {
    shape: 34,
    draw: (c) => {
      ball(c, 0, 0, 34, ALU2);
      ball(c, 0, 0, 25, GRAPHITE, 2);
      ball(c, 0, 0, 14, '#c98243', 2);
      ball(c, 0, 0, 5, ALU, 1.5);
      box(c, -8, 28, 16, 9, 1, ORANGE, 2);
    },
  },
  // The base plate of Partscript's swivel arm.
  'partscript-cad': {
    shape: [92, 92],
    draw: (c) => {
      box(c, -46, -46, 92, 92, 8, '#ecc06c');
      for (const x of [-33, 33]) for (const y of [-33, 33]) ball(c, x, y, 6, INK, 0);
      ball(c, 0, 0, 24, '#8fb3cf', 2);
      c.fillStyle = INK;
      c.font = '700 26px "Archivo Variable", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('{ }', 0, 0);
    },
  },
  // A set square.
  archilite: {
    shape: [[-34, 44], [-34, -58], [66, 44]],
    draw: (c) => {
      c.beginPath();
      c.moveTo(-34, 44);
      c.lineTo(-34, -58);
      c.lineTo(66, 44);
      c.closePath();
      c.moveTo(-16, 26);
      c.lineTo(22, 26);
      c.lineTo(-16, -13);
      c.closePath();
      c.fillStyle = '#8fc3e8';
      c.fill('evenodd');
      c.lineWidth = 2.5;
      c.strokeStyle = INK;
      c.stroke();
      lines(c, 'M-26 44v-7M-14 44v-7M-2 44v-7M10 44v-7M22 44v-7M34 44v-7M46 44v-7', INK, 1.5);
    },
  },
  // An eye.
  gazeprompter: {
    shape: 36,
    draw: (c) => {
      ball(c, 0, 0, 36, PAPER);
      ball(c, 6, 0, 19, '#3c7a67', 2);
      ball(c, 8, 0, 9, INK, 0);
      ball(c, 12, -5, 3.5, PAPER, 0);
    },
  },
  // A chart that ends lower than it starts.
  echo: {
    shape: [100, 70],
    draw: (c) => {
      box(c, -50, -35, 100, 70, 3, PAPER);
      lines(c, 'M-40 24H40M-40 24V-25', ALU2, 2);
      c.lineJoin = 'round';
      lines(c, 'M-38 12-22 4-8 8 8-8 22-6 38-22', INK, 3);
      lines(c, 'M-38 12-24 14-10 8 4 17 20 14 38 20', ORANGE, 3.5);
    },
  },
  // Six funds, equal slices.
  'etf-analysis': {
    shape: 40,
    draw: (c) => {
      const tones = [ORANGE, INK, '#5b8fe0', ALU2, '#ecc06c', STEEL];
      tones.forEach((t, i) => {
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, 40, (i / 6) * TAU, ((i + 1) / 6) * TAU);
        c.closePath();
        fill(c, t, 2);
      });
      c.beginPath();
      c.arc(0, 0, 40, 0, TAU);
      c.lineWidth = 2.5;
      c.strokeStyle = INK;
      c.stroke();
    },
  },
};

const LOOSE: Kind[] = [
  {
    shape: regular(6, 15),
    draw: (c) => {
      poly(c, regular(6, 15), ALU, 2);
      ball(c, 0, 0, 6.5, STEEL, 1.5);
    },
  },
  {
    shape: 13,
    draw: (c) => {
      ball(c, 0, 0, 13, ALU2, 2);
      ball(c, 0, 0, 5.5, STEEL, 1.5);
    },
  },
  {
    shape: [14, 48],
    draw: (c) => {
      box(c, -4.5, -14, 9, 38, 1, ALU, 2);
      lines(c, 'M-4-4 4-1M-4 3 4 6M-4 10 4 13M-4 17 4 20', INK, 1.3);
      box(c, -9, -24, 18, 11, 2, ALU2, 2);
    },
  },
];

export function openBin(canvas: HTMLCanvasElement, ids: string[], onPick: (id: string | null) => void) {
  const c = canvas.getContext('2d');
  if (!c) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1.1;
  const parts: Part[] = [];
  let walls: Matter.Body[] = [];
  let w = 0;
  let h = 0;
  let size = 1;
  let picked: string | null = null;
  let over: Part | null = null;
  let grab: Matter.Constraint | null = null;
  let running = false;

  function make(kind: Kind, x: number, y: number, id?: string): Part {
    const opts = { restitution: 0.22, friction: 0.5, frictionAir: 0.012, density: 0.0012, sleepThreshold: 40 };
    const { shape } = kind;
    const k = size;
    let body: Matter.Body;
    let shift = { x: 0, y: 0 };
    if (typeof shape === 'number') body = Bodies.circle(x, y, shape * k, opts);
    else if (typeof shape[0] === 'number') {
      const [a, b] = shape as [number, number];
      body = Bodies.rectangle(x, y, a * k, b * k, opts);
    } else {
      const points = (shape as [number, number][]).map(([px, py]) => ({ x: px * k, y: py * k }));
      // Matter centres a body on its centre of mass, so the drawing moves with it.
      const centre = Matter.Vertices.centre(points as Matter.Vector[]);
      shift = { x: -centre.x, y: -centre.y };
      body = Bodies.fromVertices(x, y, [points as Matter.Vector[]], opts);
    }
    body.plugin = { id, draw: kind.draw, shift, scale: k };
    Body.setAngle(body, Math.random() * TAU);
    parts.push(body as Part);
    Composite.add(engine.world, body);
    return body as Part;
  }

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const nw = canvas.clientWidth;
    const nh = canvas.clientHeight;
    if (!nw || (nw === w && nh === h)) return;
    canvas.width = nw * dpr;
    canvas.height = nh * dpr;
    const first = w === 0;
    const sx = first ? 1 : nw / w;
    w = nw;
    h = nh;
    size = Math.min(1, Math.max(0.6, w / 1050));
    Composite.remove(engine.world, walls);
    const wall = { isStatic: true, friction: 0.6 };
    walls = [
      Bodies.rectangle(w / 2, h + 50, w + 400, 100, wall),
      Bodies.rectangle(-50, h / 2 - 1000, 100, h + 2400, wall),
      Bodies.rectangle(w + 50, h / 2 - 1000, 100, h + 2400, wall),
    ];
    Composite.add(engine.world, walls);
    if (!first) {
      parts.forEach((p) => {
        Sleeping.set(p, false);
        Body.setPosition(p, { x: Math.min(p.position.x * sx, w - 20), y: Math.min(p.position.y, h - 30) });
      });
      wake();
    }
    draw();
  }

  /** Drops everything in from above. */
  function pour() {
    const list: [Kind, string | undefined][] = ids.filter((id) => KINDS[id]).map((id) => [KINDS[id], id]);
    const loose = w < 600 ? 7 : 16;
    for (let i = 0; i < loose; i++) list.splice(Math.floor(Math.random() * list.length), 0, [LOOSE[i % 3], undefined]);
    list.forEach(([kind, id], i) => {
      const lanes = Math.max(3, Math.floor(w / 130));
      make(kind, ((i % lanes) + 0.5 + (Math.random() - 0.5) * 0.4) * (w / lanes), -70 - Math.floor(i / lanes) * 120 * size, id);
    });
    if (still) {
      for (let i = 0; i < 500; i++) Engine.update(engine, 1000 / 60);
      draw();
    } else wake();
  }

  function draw() {
    const dpr = canvas.width / w;
    c!.setTransform(dpr, 0, 0, dpr, 0, 0);
    c!.clearRect(0, 0, w, h);
    c!.lineJoin = 'round';
    c!.lineCap = 'round';
    for (const p of parts) {
      const { draw: paint, shift, scale, id } = p.plugin;
      c!.save();
      c!.translate(p.position.x, p.position.y);
      c!.rotate(p.angle);
      c!.save();
      c!.translate(shift.x, shift.y);
      c!.scale(scale, scale);
      paint(c!);
      c!.restore();
      c!.restore();
      if (id && (id === picked || p === over)) {
        const v = p.vertices;
        c!.beginPath();
        if (p.circleRadius) c!.arc(p.position.x, p.position.y, p.circleRadius + 5, 0, TAU);
        else {
          v.forEach((q, i) => {
            const d = Vector.normalise(Vector.sub(q, p.position));
            const x = q.x + d.x * 7;
            const y = q.y + d.y * 7;
            if (i) c!.lineTo(x, y);
            else c!.moveTo(x, y);
          });
          c!.closePath();
        }
        c!.strokeStyle = id === picked ? ORANGE : getComputedStyle(canvas).color;
        c!.lineWidth = id === picked ? 4 : 2;
        c!.stroke();
      }
    }
  }

  let last = 0;
  let spare = 0;
  function frame(now: number) {
    spare = Math.min(spare + now - last, 80);
    last = now;
    while (spare >= 16) {
      Engine.update(engine, 16);
      spare -= 16;
    }
    draw();
    if (grab || parts.some((p) => !p.isSleeping)) requestAnimationFrame(frame);
    else running = false;
  }
  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  Events.on(engine, 'afterUpdate', () => {
    // Nothing gets lost: anything that squeezes out comes back in from the top.
    for (const p of parts) {
      if (p.position.y > h + 60 || p.position.x < -60 || p.position.x > w + 60) {
        Body.setPosition(p, { x: w / 2, y: -60 });
        Body.setVelocity(p, { x: 0, y: 0 });
      }
    }
  });

  // ---- picking and throwing ----
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  /** The part under a point, a little generous for fingers. */
  function under(p: Matter.Vector, slack = 0): Part | null {
    const hit = Query.point(parts, p) as Part[];
    if (hit.length) return hit[hit.length - 1];
    if (!slack) return null;
    const near = parts
      .filter((q) => q.plugin.id)
      .map((q) => ({ q, d: Vector.magnitude(Vector.sub(q.position, p)) }))
      .sort((a, b) => a.d - b.d)[0];
    return near && near.d < slack + 30 * size ? near.q : null;
  }

  let from: Matter.Vector | null = null;
  let moved = 0;
  canvas.addEventListener('pointerdown', (e) => {
    const p = at(e);
    const hit = under(p, e.pointerType === 'mouse' ? 0 : 14);
    from = p;
    moved = 0;
    if (!hit) return;
    canvas.setPointerCapture(e.pointerId);
    Sleeping.set(hit, false);
    grab = Constraint.create({
      pointA: p,
      bodyB: hit,
      pointB: Vector.rotate(Vector.sub(p, hit.position), 0),
      stiffness: 0.12,
      damping: 0.08,
      length: 0,
    });
    Composite.add(engine.world, grab);
    canvas.style.cursor = 'grabbing';
    wake();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = at(e);
    if (grab && from) {
      moved = Math.max(moved, Vector.magnitude(Vector.sub(p, from)));
      grab.pointA = { x: Math.min(Math.max(p.x, 8), w - 8), y: Math.min(p.y, h - 6) };
      return;
    }
    if (e.pointerType !== 'mouse') return;
    const hit = under(p);
    const now = hit?.plugin.id ? hit : null;
    if (now !== over) {
      over = now;
      canvas.style.cursor = hit ? 'grab' : '';
      if (!running) draw();
    }
  });
  function drop(e: PointerEvent) {
    const hit = grab?.bodyB as Part | undefined;
    if (grab) {
      Composite.remove(engine.world, grab);
      grab = null;
      // A firm throw is fine, a rocket launch is not.
      const v = hit!.velocity;
      const speed = Vector.magnitude(v);
      if (speed > 32) Body.setVelocity(hit!, Vector.mult(v, 32 / speed));
    }
    canvas.style.cursor = '';
    if (from && moved < 6 && e.type === 'pointerup') pick(hit?.plugin.id ?? null, false);
    from = null;
  }
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('pointerleave', () => {
    if (!grab && over) {
      over = null;
      if (!running) draw();
    }
  });
  // Dragging a part must not scroll the page, but swiping past the bin should.
  canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    const r = canvas.getBoundingClientRect();
    if (under({ x: t.clientX - r.left, y: t.clientY - r.top }, 14)) e.preventDefault();
  }, { passive: false });

  /** Marks a part. With `jump`, it also hops so you can find it. */
  function pick(id: string | null, jump = true) {
    picked = id;
    const p = parts.find((q) => q.plugin.id === id);
    if (p && jump && !still) {
      Sleeping.set(p, false);
      Body.setVelocity(p, { x: (w / 2 - p.position.x) / 90, y: -11 * Math.sqrt(size) });
      Body.setAngularVelocity(p, (Math.random() - 0.5) * 0.3);
      wake();
    } else draw();
    onPick(id);
  }

  new ResizeObserver(layout).observe(canvas);
  layout();
  return {
    pour,
    pick,
    shake() {
      parts.forEach((p) => {
        Sleeping.set(p, false);
        Body.setVelocity(p, { x: (Math.random() - 0.5) * 26, y: -9 - Math.random() * 13 });
        Body.setAngularVelocity(p, (Math.random() - 0.5) * 0.5);
      });
      if (still) {
        for (let i = 0; i < 500; i++) Engine.update(engine, 1000 / 60);
        draw();
      } else wake();
    },
    redraw: draw,
  };
}
