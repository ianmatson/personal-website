import { LitElement, html, css } from 'lit';
import { customElement, query } from 'lit/decorators.js';
import { isMobileDevice } from '../../styles.js';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
}

/** Full-viewport, click-through snowfall overlay drawn on a canvas. */
@customElement('app-snowfall')
export class SnowfallComponent extends LitElement {
  static styles = css`
    canvas {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 999;
    }
  `;

  @query('canvas') canvas!: HTMLCanvasElement;

  private flakes: Flake[] = [];

  private frameId?: number;

  private width = 0;

  private height = 0;

  private resizeHandler = () => this.resize();

  firstUpdated() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.resize();
    window.addEventListener('resize', this.resizeHandler);

    let last = performance.now();
    const tick = (now: number) => {
      // Clamp so flakes don't teleport after the tab was in the background.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      this.draw(dt, now / 1000);
      this.frameId = requestAnimationFrame(tick);
    };
    this.frameId = requestAnimationFrame(tick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.frameId) cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.resizeHandler);
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Scale flake count with screen area, fewer on touch devices.
    const density = isMobileDevice() ? 9000 : 6000;
    const target = Math.min(
      220,
      Math.round((this.width * this.height) / density),
    );
    while (this.flakes.length < target) {
      this.flakes.push(this.makeFlake(Math.random() * this.height));
    }
    this.flakes.length = target;
  }

  private makeFlake(y: number): Flake {
    const radius = 1 + Math.random() * 2.5;
    return {
      x: Math.random() * this.width,
      y,
      radius,
      // Bigger flakes are "closer", so they fall faster.
      speed: 20 + radius * 18 + Math.random() * 15,
      drift: 10 + Math.random() * 25,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.5,
    };
  }

  private draw(dt: number, t: number) {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const flake of this.flakes) {
      flake.y += flake.speed * dt;
      flake.x += Math.sin(t * 0.8 + flake.phase) * flake.drift * dt;

      if (flake.y - flake.radius > this.height) {
        Object.assign(flake, this.makeFlake(-flake.radius));
      }
      if (flake.x < -5) flake.x = this.width + 5;
      if (flake.x > this.width + 5) flake.x = -5;

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
      ctx.fill();
    }
  }

  render() {
    return html`<canvas aria-hidden="true"></canvas>`;
  }
}
