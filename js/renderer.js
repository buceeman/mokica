// 2D Canvas renderer for Juli a mókus – Matek Kaland

const SKY_THEMES = {
  sunny: { top: '#60c5f7', bottom: '#e0f4ff', hillBack: '#86efac', hillFront: '#4ade80' },
  meadow: { top: '#7dd3fc', bottom: '#fef9c3', hillBack: '#a7f3d0', hillFront: '#34d399' },
  golden: { top: '#93c5fd', bottom: '#fde68a', hillBack: '#bef264', hillFront: '#4ade80' },
  spring: { top: '#67e8f9', bottom: '#fce7f3', hillBack: '#a7f3d0', hillFront: '#4ade80' },
  autumn: { top: '#fdba74', bottom: '#fef3c7', hillBack: '#fcd34d', hillFront: '#f59e0b' },
};

export function renderGame(ctx, viewW, viewH, scale, state) {
  const { level, player, cameraX, time, particles, floatingTexts } = state;
  const theme = SKY_THEMES[level.skyTheme] || SKY_THEMES.sunny;

  ctx.save();
  ctx.scale(scale, scale);

  const logicalW = viewW / scale;
  const logicalH = viewH / scale; // 540

  // 1. Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, logicalH);
  skyGrad.addColorStop(0, theme.top);
  skyGrad.addColorStop(1, theme.bottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, logicalW, logicalH);

  // Sun
  ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
  ctx.beginPath();
  ctx.arc(logicalW - 95, 78, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(254, 240, 138, 0.3)';
  ctx.beginPath();
  ctx.arc(logicalW - 95, 78, 58 + Math.sin(time * 2) * 3, 0, Math.PI * 2);
  ctx.fill();

  // 2. Parallax Clouds
  drawClouds(ctx, cameraX * 0.15, logicalW, time);

  // 3. Parallax Hills & Distant Trees
  drawHills(ctx, cameraX * 0.25, logicalW, logicalH, theme.hillBack, 355, 55, 280);
  drawHills(ctx, cameraX * 0.45, logicalW, logicalH, theme.hillFront, 395, 42, 210);
  drawBackgroundTrees(ctx, cameraX * 0.6, logicalW, logicalH);

  // 4. World Space
  ctx.save();
  ctx.translate(-cameraX, 0);

  // Gentle water streams in gaps
  drawWaterStreams(ctx, level, time);

  // Platforms
  for (const p of level.platforms) {
    if (p.x + p.w < cameraX - 50 || p.x > cameraX + logicalW + 50) continue;
    drawPlatform(ctx, p);
  }

  // Bouncy Mushrooms
  for (const m of level.mushrooms) {
    drawMushroom(ctx, m, time);
  }

  // Goal Oak Tree
  drawGoalTree(ctx, level.goal, time);

  // Mystery '?' Blocks
  for (const b of level.blocks) {
    drawMathBlock(ctx, b, time);
  }

  // Sleepy Hedgehog Guardians
  for (const g of level.guardians) {
    drawHedgehog(ctx, g, time);
  }

  // Acorns
  for (const a of level.acorns) {
    if (!a.collected) {
      drawAcorn(ctx, a.x, a.y + Math.sin(time * 4 + a.x * 0.05) * 4);
    }
  }

  // Wandering Beetles
  for (const beetle of level.beetles) {
    drawBeetle(ctx, beetle, time);
  }

  // Juli the Squirrel
  drawJuli(ctx, player, time, state.equipped || {});

  // Particles
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Floating Texts
  for (const ft of floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = '700 20px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
  ctx.restore();
}

function drawClouds(ctx, offset, logicalW, time) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  const spacing = 320;
  const start = Math.floor(offset / spacing) * spacing - spacing;
  for (let x = start; x < offset + logicalW + spacing; x += spacing) {
    const drawX = x - offset + Math.sin(time * 0.3 + x) * 6;
    const drawY = 65 + ((Math.abs(x) * 37) % 75);
    ctx.beginPath();
    ctx.arc(drawX, drawY, 24, 0, Math.PI * 2);
    ctx.arc(drawX + 24, drawY - 8, 30, 0, Math.PI * 2);
    ctx.arc(drawX + 52, drawY, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, offset, logicalW, logicalH, color, baseY, amp, period) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, logicalH);
  for (let x = 0; x <= logicalW + 20; x += 20) {
    const worldX = x + offset;
    const y = baseY - Math.sin(worldX / period) * amp - Math.cos(worldX / (period * 0.55)) * (amp * 0.4);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(logicalW, logicalH);
  ctx.closePath();
  ctx.fill();
}

function drawBackgroundTrees(ctx, offset, logicalW, logicalH) {
  const spacing = 210;
  const start = Math.floor(offset / spacing) * spacing - spacing;
  for (let x = start; x < offset + logicalW + spacing; x += spacing) {
    const drawX = x - offset;
    const trunkH = 65 + ((Math.abs(x) * 19) % 30);
    const groundY = logicalH - 95;
    ctx.fillStyle = 'rgba(120, 74, 42, 0.45)';
    ctx.fillRect(drawX - 7, groundY - trunkH, 14, trunkH);
    ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
    ctx.beginPath();
    ctx.arc(drawX, groundY - trunkH, 32, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWaterStreams(ctx, level, time) {
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 495, level.width, 45);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let x = 0; x < level.width; x += 70) {
    const waveY = 502 + Math.sin(time * 3 + x * 0.05) * 3;
    ctx.fillRect(x, waveY, 34, 4);
  }
}

function drawPlatform(ctx, p) {
  if (p.type === 'ground') {
    // Soil
    ctx.fillStyle = '#9a5b32';
    ctx.fillRect(p.x, p.y + 16, p.w, p.h - 16);
    // Subtle soil pebbles
    ctx.fillStyle = '#7c4724';
    for (let x = p.x + 18; x < p.x + p.w - 20; x += 58) {
      ctx.beginPath();
      ctx.arc(x, p.y + 44, 5, 0, Math.PI * 2);
      ctx.arc(x + 22, p.y + 66, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lush grass top
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, 22, [10, 10, 4, 4]);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(p.x + 6, p.y + 3, p.w - 12, 6);
  } else if (p.type === 'wood') {
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 8);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(p.x + 3, p.y + 3, p.w - 6, p.h - 10, 6);
    ctx.fill();
    // Wood nails
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(p.x + 12, p.y + p.h / 2, 3, 0, Math.PI * 2);
    ctx.arc(p.x + p.w - 12, p.y + p.h / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stone with moss
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 8);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, 8, [8, 8, 2, 2]);
    ctx.fill();
  }
}

function drawMushroom(ctx, m, time) {
  const cx = m.x + m.w / 2;
  const bounce = m.bounceAnim ? Math.sin(m.bounceAnim * Math.PI) * 6 : 0;
  // Stem
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(cx - 10, m.y + 10 + bounce * 0.5, 20, m.h - 10 - bounce * 0.5);
  // Red cap
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(cx, m.y + 12 + bounce, m.w / 2, 13, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // White spots
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - 10, m.y + 7 + bounce, 3.5, 0, Math.PI * 2);
  ctx.arc(cx + 8, m.y + 6 + bounce, 4, 0, Math.PI * 2);
  ctx.arc(cx - 1, m.y + 3 + bounce, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawMathBlock(ctx, b, time) {
  const bob = b.used ? 0 : Math.sin(time * 3.5 + b.x * 0.02) * 3;
  const y = b.y + bob;

  ctx.fillStyle = b.used ? '#a16207' : '#f59e0b';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(b.x, y, b.size, b.size, 10);
  ctx.fill();
  ctx.stroke();

  if (!b.used) {
    // Highlight
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.roundRect(b.x + 5, y + 5, b.size - 10, b.size - 12, 6);
    ctx.fill();
  }

  ctx.font = '700 26px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = b.used ? '#fde68a' : '#78350f';
  ctx.fillText(b.used ? '✓' : '?', b.x + b.size / 2, y + b.size / 2 + 1);
}

function drawHedgehog(ctx, g, time) {
  const cx = g.x + g.w / 2;
  const cy = g.y + g.h / 2 + 4;

  // Visible magical barrier gate when sleeping (cannot pass or jump over!)
  if (!g.awake) {
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(g.x + 6, 0);
    ctx.lineTo(g.x + 6, g.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Lock badge on the barrier
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(g.x + 6, g.y - 75, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔒', g.x + 6, g.y - 74);
    ctx.restore();
  }

  // Spiky back
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(cx + 2, cy, 22, Math.PI, 0);
  ctx.fill();

  // Face
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(cx - 6, cy + 4, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.arc(cx - 21, cy + 4, 3.5, 0, Math.PI * 2);
  ctx.fill();

  if (g.awake) {
    // Happy eyes + heart
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(cx - 10, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 18px sans-serif';
    ctx.fillText('💚', cx, g.y - 8 + Math.sin(time * 4) * 3);
  } else {
    // Sleeping eyes + Zzz
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy);
    ctx.lineTo(cx - 7, cy);
    ctx.stroke();

    ctx.font = '700 15px Fredoka, sans-serif';
    ctx.fillStyle = '#1e3a8a';
    ctx.fillText('Zzz', cx + 4, g.y - 8 + Math.sin(time * 2.5) * 4);
  }
}

function drawBeetle(ctx, beetle, time) {
  const cx = beetle.x;
  const cy = beetle.y + 12;
  // Legs
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.5;
  const step = Math.sin(time * 12) * 3;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 8);
  ctx.lineTo(cx - 14, cy + 14 + step);
  ctx.moveTo(cx, cy + 8);
  ctx.lineTo(cx, cy + 14 - step);
  ctx.moveTo(cx + 10, cy + 8);
  ctx.lineTo(cx + 14, cy + 14 + step);
  ctx.stroke();

  // Shell
  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.arc(cx, cy + 4, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Dots
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(cx - 5, cy - 3, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + 5, cy - 2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = '#ffffff';
  const eyeX = beetle.dir > 0 ? cx + 9 : cx - 9;
  ctx.beginPath();
  ctx.arc(eyeX, cy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(eyeX + beetle.dir, cy, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawAcorn(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Nut body
  ctx.fillStyle = '#d97706';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 3, 9, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cap
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.ellipse(0, -5, 11, 6, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Stem
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(2, -14);
  ctx.stroke();
  ctx.restore();
}

function drawGoalTree(ctx, goal, time) {
  const cx = goal.x + goal.w / 2;
  const bottomY = goal.y + goal.h;

  // Trunk
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 18, bottomY - 95, 36, 95);

  // Canopy
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(cx, bottomY - 115, 52, 0, Math.PI * 2);
  ctx.arc(cx - 34, bottomY - 95, 36, 0, Math.PI * 2);
  ctx.arc(cx + 34, bottomY - 95, 36, 0, Math.PI * 2);
  ctx.fill();

  // Signpost
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cx - 32, bottomY - 58, 64, 28, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = '700 16px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#92400e';
  ctx.fillText('CÉL 🏁', cx, bottomY - 43);

  // Sparkle
  ctx.fillStyle = '#fde047';
  const sy = bottomY - 140 + Math.sin(time * 3) * 5;
  ctx.beginPath();
  ctx.arc(cx + 28, sy, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawJuli(ctx, player, time, equipped = {}) {
  // Blink during invulnerability
  if (player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
    return;
  }

  const cx = player.x + player.w / 2;
  const cy = player.y + player.h / 2;

  ctx.save();
  ctx.translate(cx, cy);
  if (player.facing < 0) {
    ctx.scale(-1, 1);
  }

  // Companion (butterfly or bird) fluttering behind Juli
  if (equipped.companion === 'butterfly') {
    const bx = -28 + Math.sin(time * 4) * 5;
    const by = -24 + Math.cos(time * 5) * 6;
    const wing = Math.abs(Math.sin(time * 14)) * 7 + 2;
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(bx - 3, by, wing, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(bx + 3, by, wing, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx - 1, by - 5, 2, 10);
  } else if (equipped.companion === 'bird') {
    const bx = -28 + Math.sin(time * 3.5) * 4;
    const by = -26 + Math.sin(time * 6) * 5;
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(bx, by, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(bx + 7, by - 1);
    ctx.lineTo(bx + 12, by + 1);
    ctx.lineTo(bx + 7, by + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(bx + 4, by - 2, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Power-up aura
  if (player.superJumpTimer > 0 || player.magnetTimer > 0) {
    ctx.strokeStyle = player.superJumpTimer > 0 ? 'rgba(34, 197, 94, 0.7)' : 'rgba(234, 179, 8, 0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 30 + Math.sin(time * 8) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  const isRunning = Math.abs(player.vx) > 20 && player.onGround;
  const runBob = isRunning ? Math.sin(time * 18) * 3 : 0;
  const tailWag = Math.sin(time * (isRunning ? 14 : 4)) * 0.14;

  // Fluffy Tail
  ctx.save();
  ctx.translate(-10, 6 + runBob);
  ctx.rotate(tailWag);
  ctx.fillStyle = '#d97236';
  ctx.strokeStyle = '#7a3512';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(-24, 2, -26, -26, -8, -32);
  ctx.bezierCurveTo(4, -36, 8, -18, 0, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Legs
  ctx.fillStyle = '#c25e28';
  const legOffset = isRunning ? Math.sin(time * 18) * 5 : 0;
  ctx.beginPath();
  ctx.ellipse(-6 + legOffset, 20, 6, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(7 - legOffset, 20, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = '#e68444';
  ctx.strokeStyle = '#7a3512';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 8 + runBob, 14, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream belly
  ctx.fillStyle = '#fce5c8';
  ctx.beginPath();
  ctx.ellipse(4, 9 + runBob, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Red Scarf (if equipped)
  if (equipped.neck === 'scarf') {
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-10, -2 + runBob, 22, 7, 4);
    ctx.fill();
    ctx.stroke();
    // Trailing scarf tail
    ctx.beginPath();
    ctx.roundRect(-16, 1 + runBob + Math.sin(time * 8) * 1.5, 10, 5, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = '#e68444';
  ctx.strokeStyle = '#7a3512';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(2, -10 + runBob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = '#d97236';
  ctx.beginPath();
  ctx.moveTo(-8, -20 + runBob);
  ctx.lineTo(-11, -31 + runBob);
  ctx.lineTo(-1, -23 + runBob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(7, -21 + runBob);
  ctx.lineTo(13, -31 + runBob);
  ctx.lineTo(14, -18 + runBob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hat / Crown (if equipped)
  if (equipped.hat === 'crown') {
    const flowerColors = ['#f472b6', '#facc15', '#38bdf8'];
    [-5, 2, 9].forEach((fx, i) => {
      ctx.fillStyle = flowerColors[i];
      ctx.beginPath();
      ctx.arc(fx, -23 + runBob, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(fx, -23 + runBob, 1.6, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (equipped.hat === 'explorer') {
    ctx.fillStyle = '#65a30d';
    ctx.strokeStyle = '#365314';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(2, -22 + runBob, 17, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(2, -23 + runBob, 9, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  }

  // Cheek
  ctx.fillStyle = 'rgba(246, 165, 150, 0.85)';
  ctx.beginPath();
  ctx.arc(5, -6 + runBob, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = '#2a1b12';
  ctx.beginPath();
  ctx.arc(8, -12 + runBob, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(9, -13 + runBob, 1, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = '#4e2511';
  ctx.beginPath();
  ctx.arc(15, -9 + runBob, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
