import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Cinematic, lightweight looping AI Neural Network + Liquid Glass Waves
 * background for the LoanGuard AI Landing Page hero section ONLY.
 *
 * Features:
 *   - Flowing purple, indigo & electric-blue liquid glass aurora waves
 *   - Animated neural network graph with glowing data pulses traveling along edges
 *   - Drifting bokeh light particles
 *   - Zero external CDN dependencies; pauses/freezes cleanly for prefers-reduced-motion
 *   - Protective dark scrim ensures crisp foreground text readability
 */
export default function AbstractTechBackground({ videoSrc = null }) {
  const canvasRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || videoSrc) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = null;
    let width = 0;
    let height = 0;
    let nodes = [];
    let particles = [];
    let pulses = [];
    let lastPulseSpawn = 0;

    const initScene = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 360);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nodeCount = width < 768 ? 24 : 46;
      nodes = Array.from({ length: nodeCount }, (_, i) => {
        const angle = (i / nodeCount) * Math.PI * 2;
        return {
          x: ((i * 211.7 + 47) % width),
          y: ((i * 149.3 + 31) % height),
          vx: Math.cos(angle * 2.1 + i) * 0.34,
          vy: Math.sin(angle * 1.7 + i) * 0.26,
          r: 1.6 + (i % 4) * 0.65,
          color:
            i % 3 === 0
              ? '167, 139, 250'
              : i % 3 === 1
              ? '99, 102, 241'
              : '56, 189, 248',
        };
      });

      const particleCount = width < 768 ? 16 : 30;
      particles = Array.from({ length: particleCount }, (_, i) => ({
        x: (i * 173.1) % width,
        y: (i * 109.9) % height,
        vy: -0.18 - (i % 4) * 0.08,
        vx: Math.sin(i) * 0.12,
        r: 1 + (i % 3) * 0.9,
        alpha: 0.18 + (i % 4) * 0.09,
      }));
      pulses = [];
    };

    const drawLiquidWave = (time, yBaseRatio, amp, freq, speed, colorA, colorB) => {
      const yBase = height * yBaseRatio;
      const grad = ctx.createLinearGradient(0, yBase - amp, width, yBase + amp * 2);
      grad.addColorStop(0, colorA);
      grad.addColorStop(0.5, colorB);
      grad.addColorStop(1, colorA);

      ctx.beginPath();
      ctx.moveTo(0, height);
      const step = Math.max(24, Math.floor(width / 28));
      for (let x = 0; x <= width + step; x += step) {
        const y =
          yBase +
          Math.sin(x * freq + time * speed) * amp +
          Math.cos(x * freq * 0.55 - time * speed * 0.7) * (amp * 0.5);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    };

    const drawFrame = (time) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Rich deep liquid-glass radial glow orbs
      const orbConfigs = [
        { x: 0.16, y: 0.25, r: 0.36, c: 'rgba(124, 58, 237, 0.32)', sp: 0.00055, p: 0 },
        { x: 0.82, y: 0.3, r: 0.34, c: 'rgba(79, 70, 229, 0.28)', sp: 0.00045, p: 2.1 },
        { x: 0.52, y: 0.78, r: 0.32, c: 'rgba(56, 189, 248, 0.18)', sp: 0.0005, p: 4.3 },
      ];
      for (const orb of orbConfigs) {
        const ox = width * orb.x + Math.sin(time * orb.sp + orb.p) * 56;
        const oy = height * orb.y + Math.cos(time * orb.sp * 0.85 + orb.p) * 38;
        const rad = Math.max(width, height) * orb.r;
        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, rad);
        grad.addColorStop(0, orb.c);
        grad.addColorStop(1, 'rgba(6, 12, 31, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ox, oy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Smooth flowing purple-blue liquid glass waves
      drawLiquidWave(
        time,
        0.72,
        36,
        0.0032,
        0.00065,
        'rgba(109, 40, 217, 0.10)',
        'rgba(56, 189, 248, 0.08)'
      );
      drawLiquidWave(
        time,
        0.82,
        28,
        0.0041,
        -0.00052,
        'rgba(79, 70, 229, 0.12)',
        'rgba(139, 92, 246, 0.11)'
      );

      // 3. Neural network edges + traveling signal pulses
      const linkDist = width < 768 ? 125 : 175;
      const activeEdges = [];

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        if (!prefersReducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < -12) a.x = width + 12;
          if (a.x > width + 12) a.x = -12;
          if (a.y < -12) a.y = height + 12;
          if (a.y > height + 12) a.y = -12;
        }

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const strength = 1 - dist / linkDist;
            ctx.strokeStyle = `rgba(167, 139, 250, ${(strength * 0.28).toFixed(3)})`;
            ctx.lineWidth = 0.7 + strength * 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (activeEdges.length < 40 && strength > 0.35) {
              activeEdges.push([a, b]);
            }
          }
        }
      }

      // Periodically launch bright glowing light-trail pulses along edges
      if (!prefersReducedMotion && activeEdges.length > 0 && time - lastPulseSpawn > 240 && pulses.length < 18) {
        const [from, to] = activeEdges[Math.floor((time * 0.037) % activeEdges.length)];
        pulses.push({ from, to, t: 0, speed: 0.014 + ((pulses.length % 3) * 0.005) });
        lastPulseSpawn = time;
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const px = p.from.x + (p.to.x - p.from.x) * p.t;
        const py = p.from.y + (p.to.y - p.from.y) * p.t;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 10);
        glow.addColorStop(0, 'rgba(224, 231, 255, 0.95)');
        glow.addColorStop(0.45, 'rgba(139, 92, 246, 0.55)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Luminous neural nodes
      for (const n of nodes) {
        const twinkle = prefersReducedMotion ? 0.72 : 0.5 + 0.42 * Math.sin(time * 0.0024 + n.x * 0.025);
        ctx.fillStyle = `rgba(${n.color}, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();

        const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 4.2);
        halo.addColorStop(0, `rgba(${n.color}, ${(twinkle * 0.35).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(11, 21, 48, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Drifting ambient particles
      for (const pt of particles) {
        if (!prefersReducedMotion) {
          pt.y += pt.vy;
          pt.x += pt.vx;
          if (pt.y < -8) pt.y = height + 8;
          if (pt.x < -8) pt.x = width + 8;
          if (pt.x > width + 8) pt.x = -8;
        }
        ctx.fillStyle = `rgba(196, 181, 253, ${pt.alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    initScene();
    drawFrame(0);

    const handleResize = () => {
      initScene();
      if (prefersReducedMotion) drawFrame(0);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, videoSrc]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {videoSrc && !prefersReducedMotion ? (
        <video
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover opacity-60"
        />
      ) : (
        <canvas ref={canvasRef} className="h-full w-full" />
      )}
      {/* Balanced protective scrim keeps white/violet hero text razor sharp */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/35 via-navy-900/20 to-navy-950/75" />
    </div>
  );
}
