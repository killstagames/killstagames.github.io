/**
 * ParticleSystem - Simulazione particelle per collisioni, polvere, cadute e coriandoli (resa in Renderer3D)
 */
class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  // Emette scintille all'urto tra biglie
  emitSparks(x, y, count = 24, color = '#ff9f43') {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 200;
      this.particles.push({
        type: 'spark',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3,
        color: Math.random() > 0.4 ? color : '#ffffff',
        alpha: 1,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        decay: 1.8
      });
    }

    // Aggiungi un'onda d'urto ad anello
    this.particles.push({
      type: 'shockwave',
      x: x,
      y: y,
      radius: 5,
      maxRadius: 36,
      color: '#ff4757',
      alpha: 0.9,
      life: 0.3,
      maxLife: 0.3
    });
  }

  // Emette un leggero sbuffo di particelle al contatto/rimbalzo con la barriera
  emitBarrierHit(x, y, count = 5) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 25 + Math.random() * 60;
      this.particles.push({
        type: 'spark',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 2,
        color: Math.random() > 0.5 ? '#00d2ff' : '#ffffff',
        alpha: 0.8,
        life: 0.18 + Math.random() * 0.15,
        maxLife: 0.35,
        decay: 2.5
      });
    }
  }

  // Emette scia di polvere/scintille mentre la biglia rotola veloce
  emitRollDust(x, y, vx, vy) {
    if (Math.random() > 0.4) return;
    const speed = Math.hypot(vx, vy);
    if (speed < 50) return;

    const angle = Math.atan2(vy, vx) + Math.PI + (Math.random() - 0.5) * 0.8;
    const dustSpeed = 10 + Math.random() * 25;
    this.particles.push({
      type: 'dust',
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * dustSpeed,
      vy: Math.sin(angle) * dustSpeed,
      radius: 1.5 + Math.random() * 2.5,
      color: 'rgba(255, 255, 255, 0.4)',
      alpha: 0.6,
      life: 0.25 + Math.random() * 0.2,
      maxLife: 0.45
    });
  }

  // Emette anelli d'impatto o caduta
  emitFallRings(x, y) {
    for (let i = 0; i < 3; i++) {
      this.particles.push({
        type: 'fallRing',
        x: x,
        y: y,
        delay: i * 0.08,
        radius: 4,
        maxRadius: 30 + i * 15,
        alpha: 0.8,
        life: 0.6,
        maxLife: 0.6
      });
    }
  }

  // Coriandoli colorati per la vittoria
  emitConfetti(x, y, count = 60) {
    const palette = ['#00d2ff', '#2ed573', '#ffa502', '#ff4757', '#9b59b6', '#f1c40f'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 280;
      this.particles.push({
        type: 'confetti',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 50,
        gravity: 120,
        width: 6 + Math.random() * 6,
        height: 4 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 12,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        life: 1.5 + Math.random() * 1.5,
        maxLife: 3.0
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.delay && p.delay > 0) {
        p.delay -= dt;
        continue;
      }

      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      const progress = 1 - (p.life / p.maxLife);

      if (p.type === 'spark') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha = 1 - progress;
      } else if (p.type === 'shockwave') {
        p.radius += (p.maxRadius - p.radius) * dt * 10;
        p.alpha = 1 - progress;
      } else if (p.type === 'dust') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.radius += dt * 4;
        p.alpha = (1 - progress) * 0.5;
      } else if (p.type === 'fallRing') {
        p.radius += (p.maxRadius - p.radius) * dt * 5;
        p.alpha = 1 - progress;
      } else if (p.type === 'confetti') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.98;
        p.rotation += p.rotSpeed * dt;
        p.alpha = Math.min(1, p.life);
      }
    }
  }

  clear() {
    this.particles = [];
  }
}
