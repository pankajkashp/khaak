import type { Body as MBody, Engine as MEngine } from "matter-js";
import { FALLING } from "./config";

type Lib = typeof import("matter-js");

export class WordPhysics {
  private engine: MEngine;
  private bodies: MBody[];
  private sizes: { w: number; h: number }[];

  constructor(
    private lib: Lib,
    box: HTMLElement,
    private els: HTMLElement[],
  ) {
    const { Engine, Bodies, Composite } = lib;
    const W = box.clientWidth;
    const H = box.clientHeight;
    const t = FALLING.wall;
    this.engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: FALLING.gravity } });
    this.sizes = els.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
    let top = 0;
    this.bodies = this.sizes.map(({ w, h }) => {
      top -= h * FALLING.dropGap;
      const x = w / 2 + Math.random() * Math.max(0, W - w);
      return Bodies.rectangle(x, top, w, h, {
        chamfer: { radius: h * FALLING.chamfer },
        restitution: FALLING.restitution,
        friction: FALLING.friction,
        frictionAir: FALLING.frictionAir,
        angle: (Math.random() - 0.5) * FALLING.spin,
      });
    });
    const walls = [
      Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, { isStatic: true }),
      Bodies.rectangle(-t / 2, 0, t, H * 4, { isStatic: true }),
      Bodies.rectangle(W + t / 2, 0, t, H * 4, { isStatic: true }),
    ];
    Composite.add(this.engine.world, [...this.bodies, ...walls]);
    this.render();
  }

  step(delta: number) {
    this.lib.Engine.update(this.engine, Math.min(delta, FALLING.maxDeltaMs));
    this.render();
    return this.bodies.every((b) => b.isSleeping);
  }

  push(x: number, y: number, dx: number, dy: number) {
    const { Body, Sleeping } = this.lib;
    let hit = false;
    for (const b of this.bodies) {
      const nx = Math.max(b.bounds.min.x, Math.min(x, b.bounds.max.x));
      const ny = Math.max(b.bounds.min.y, Math.min(y, b.bounds.max.y));
      const d = Math.hypot(x - nx, y - ny);
      if (d > FALLING.pushRadius) continue;
      const k = (1 - d / FALLING.pushRadius) * FALLING.pushForce * b.mass;
      Sleeping.set(b, false);
      Body.applyForce(b, { x, y }, { x: dx * k, y: dy * k });
      hit = true;
    }
    return hit;
  }

  shake() {
    const { Body, Sleeping } = this.lib;
    for (const b of this.bodies) {
      Sleeping.set(b, false);
      Body.setVelocity(b, { x: (Math.random() - 0.5) * FALLING.shake, y: -FALLING.shake });
      Body.setAngularVelocity(b, (Math.random() - 0.5) * FALLING.shakeSpin);
    }
  }

  destroy() {
    this.lib.Composite.clear(this.engine.world, false);
    this.lib.Engine.clear(this.engine);
    this.els.forEach((el) => (el.style.transform = ""));
  }

  private render() {
    this.bodies.forEach((b, i) => {
      const { w, h } = this.sizes[i];
      this.els[i].style.transform = `translate3d(${b.position.x - w / 2}px, ${b.position.y - h / 2}px, 0) rotate(${b.angle}rad)`;
    });
  }
}
