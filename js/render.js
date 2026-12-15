const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');

// 明朗大唐盛世市集广场：温暖米白暖阳石砖 + 翡翠莲花回纹 + 绯红朱砂边界 + 飘落花瓣与节日彩屑
const bgCanvas = document.createElement('canvas');
bgCanvas.width = W; bgCanvas.height = H;
(function paintBG() {
  const g = bgCanvas.getContext('2d');
  // 阳光暖白青砖底色
  g.fillStyle = '#f5efe4';
  g.fillRect(0, 0, W, H);

  // 中心暖阳高光柔晕
  const sun = g.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.45, 600);
  sun.addColorStop(0, 'rgba(255, 252, 238, 0.95)');
  sun.addColorStop(0.5, 'rgba(247, 239, 222, 0.75)');
  sun.addColorStop(1, 'rgba(235, 220, 196, 0.5)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, H);

  // 盛唐广场石砖网格线（淡暖金灰）
  g.strokeStyle = 'rgba(180, 155, 120, 0.18)';
  g.lineWidth = 1;
  for (let x = 0; x <= W; x += 56) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 56) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

  // 广场中央大唐宝相花/祥云回纹同心圆
  const cx = W / 2, cy = H / 2;
  // 外环
  g.strokeStyle = 'rgba(87, 204, 153, 0.22)';
  g.lineWidth = 8;
  g.beginPath(); g.arc(cx, cy, 180, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(232, 176, 75, 0.25)';
  g.lineWidth = 3;
  g.beginPath(); g.arc(cx, cy, 160, 0, Math.PI * 2); g.stroke();
  // 内圈莲花瓣
  g.strokeStyle = 'rgba(195, 39, 43, 0.18)';
  g.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath();
    g.arc(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90, 50, a - 0.9, a + 0.9);
    g.stroke();
  }
  g.strokeStyle = 'rgba(87, 204, 153, 0.25)';
  g.lineWidth = 4;
  g.beginPath(); g.arc(cx, cy, 60, 0, Math.PI * 2); g.stroke();

  // 散落粉色桃花花瓣与节日彩纸屑
  let seed = 12345;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const colors = [
    'rgba(255, 133, 162, 0.40)', // 桃花粉
    'rgba(255, 183, 3, 0.40)',   // 琉璃金
    'rgba(87, 204, 153, 0.40)',  // 翡翠绿
    'rgba(195, 39, 43, 0.30)',   // 朱砂红
    'rgba(76, 201, 240, 0.35)',  // 霓虹青
  ];
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * H;
    const size = 2 + rnd() * 3.5;
    g.fillStyle = colors[Math.floor(rnd() * colors.length)];
    g.beginPath();
    g.ellipse(x, y, size, size * 0.5, rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
})();

// 缓存柔光，避免为每枚金币每帧创建径向渐变。
const lootGlow = document.createElement('canvas');
lootGlow.width = lootGlow.height = 32;
{
  const g = lootGlow.getContext('2d');
  const glow = g.createRadialGradient(16, 16, 1, 16, 16, 16);
  glow.addColorStop(0, '#ffd57950'); glow.addColorStop(1, '#ffd57900');
  g.fillStyle = glow; g.fillRect(0, 0, 32, 32);
}

function render() {
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  if (G.shake > 0) {
    const s = Math.min(4, G.shake * 10);
    ctx.translate(rand(-s, s), rand(-s, s));
  }

  ctx.drawImage(bgCanvas, 0, 0);
  ctx.strokeStyle = 'rgba(195, 39, 43, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, W - 12, H - 12);
  ctx.strokeStyle = 'rgba(232, 176, 75, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  if (!G.player) { ctx.restore(); return; }
  const p = G.player;

  // 低血量使用柔和边缘暗红，避免覆盖敌方预警。
  if (p.hp / p.maxHp < 0.3) {
    const vignette = ctx.createRadialGradient(W / 2, H / 2, 190, W / 2, H / 2, 560);
    vignette.addColorStop(0, 'transparent');
    vignette.addColorStop(1, `rgba(170,25,35,${0.22 + Math.sin((G.gameTime || 0) * 4) * 0.06})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }
  for (const pk of G.pickups) {
    if (pk.type === 'gold') {
      ctx.drawImage(lootGlow, pk.x - 16, pk.y - 16);
      if (!drawSprite(ctx, 'pickup_gold', pk.x, pk.y, 18)) {
        ctx.fillStyle = '#e8b04b';
        ctx.beginPath();
        const r = Math.min(7, 3.5 + pk.value * 0.3);
        ctx.arc(pk.x, pk.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      if (!drawSprite(ctx, 'pickup_heal', pk.x, pk.y, 18)) {
        ctx.fillStyle = '#57cc99';
        ctx.beginPath();
        const r = 6;
        ctx.arc(pk.x, pk.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#17120d';
        ctx.fillRect(pk.x - 1, pk.y - 4, 2, 8);
        ctx.fillRect(pk.x - 4, pk.y - 1, 8, 2);
      }
    }
  }

  for (const pl of G.pools) {
    const a = clamp(pl.time / pl.maxTime, 0, 1);
    // 渐变中心高亮 → 边缘无淡
    const g = ctx.createRadialGradient(pl.x, pl.y, 0, pl.x, pl.y, pl.r);
    g.addColorStop(0, `rgba(255, 200, 80, ${0.5 * a})`);
    g.addColorStop(0.4, `rgba(255, 130, 40, ${0.35 * a})`);
    g.addColorStop(0.85, `rgba(180, 60, 10, ${0.15 * a})`);
    g.addColorStop(1, 'rgba(120, 30, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
    ctx.fill();
    // 渲染逐帧燃烧火焰动画
    const flameProg = (((G.gameTime || 0) * 6 + pl.x * 0.03) % 1);
    ctx.globalAlpha = 0.85 * a;
    drawVFX(ctx, 'flame', pl.x, pl.y, pl.r * 1.5, flameProg);
    ctx.globalAlpha = 1;
  }

  for (const pt of G.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r * (0.45 + 0.55 * clamp(pt.life / pt.maxLife, 0, 1)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const e of G.enemies) {
    if (e.dead) continue;
    ctx.fillStyle = '#00000045';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + e.r * 0.65, e.r * 0.85, e.r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    if (e.isBoss && e.def.ai === 'bulletlord') {
      if (e.warnRings > 0) {
        ctx.globalAlpha = 0.35 + 0.15 * Math.sin(performance.now() * 0.02);
        ctx.strokeStyle = '#ff5d5d';
        ctx.lineWidth = 2;
        const n = 16;
        for (let i = 0; i < n; i++) {
          const ba = (i / n) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(e.warnX, e.warnY);
          ctx.lineTo(e.warnX + Math.cos(ba) * e.r + 3, e.warnY + Math.sin(ba) * e.r + 3);
          ctx.stroke();
        }
        ctx.lineWidth = 1;
        ctx.globalAlpha = 1;
      }
      if (e.aimWarn > 0) {
        const a = Math.atan2(G.player.y - e.y, G.player.x - e.x);
        ctx.globalAlpha = 0.3 + 0.2 * Math.sin(performance.now() * 0.03);
        for (let i = -1; i <= 1; i++) {
          const ba = a + i * 0.18;
          ctx.strokeStyle = '#ff8500';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + Math.cos(ba) * 350, e.y + Math.sin(ba) * 350);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
    }

    if (e.isBoss && e.state === 'tele') {
      ctx.globalAlpha = 0.3 + 0.2 * Math.sin(performance.now() * 0.03);
      ctx.strokeStyle = '#ff4d4d';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.aimX, e.aimY);
      ctx.stroke();
      // 在路径上画上"放射性"标示（垂直线交叉）
      ctx.lineWidth = 2;
      const perp = e.dashAngle + Math.PI / 2;
      const sx = (e.x + e.aimX) / 2;
      const sy = (e.y + e.aimY) / 2;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(perp) * 30, sy + Math.sin(perp) * 30);
      ctx.lineTo(sx - Math.cos(perp) * 30, sy - Math.sin(perp) * 30);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      ctx.globalAlpha = 1;
    }

    // 冲撞中：在 boss 周围画 4 条放射粒子线
    if (e.isBoss && e.state === 'dash') {
      for (let k = 0; k < 4; k++) {
        const aa = e.dashAngle + Math.PI / 2 + (k - 1.5) * 0.4;
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = '#ff4d4d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + Math.cos(aa) * 70, e.y + Math.sin(aa) * 70);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    if (e.elite) {
      const pulse = 1 + 0.12 * Math.sin(performance.now() * 0.006 + e.x);
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * pulse + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#ff5555';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * pulse + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (e.mega) {
      const pulse = 1 + 0.15 * Math.sin(performance.now() * 0.009 + e.y);
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = '#9d4edd';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * pulse + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * pulse + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (e.frozenT > 0) {
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = '#aee3f0';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#eaf4f4';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const ja = i * Math.PI / 2 + Math.sin(performance.now() * 0.004 + i) * 0.3;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + Math.cos(ja) * (e.r + 2), e.y + Math.sin(ja) * (e.r + 2));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (e.frozenImmuneT > 0) {
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#7be0c0';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    if (e.slowTime > 0) {
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#eaf4f4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (e.burnTime > 0) {
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 2, -0.3, Math.PI - 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 2, Math.PI + 0.3, Math.PI * 2 - 0.3);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    const flip = G.player.x < e.x;
    const size = e.r * (e.isBoss ? 2.6 : 2.4) * (e.flash > 0 ? 1.12 : 1);
    const sid = e.isBoss ? e.def.ai : e.id;
    if (!drawSprite(ctx, sid, e.x, e.y, size, flip)) {
      ctx.fillStyle = e.def.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (e.flash > 0) {
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * 1.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (e.def.armor) {
      ctx.strokeStyle = '#57cc99';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 2, -0.6, 2.5);
      ctx.stroke();
    }
    if (e.isBoss) {
      ctx.strokeStyle = e.state === 'tele' ? '#fff' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (e.def.zigzag) {
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(e.x - 2, e.y); ctx.lineTo(e.x + 2, e.y);
      ctx.moveTo(e.x, e.y - 2); ctx.lineTo(e.x, e.y + 2);
      ctx.stroke();
    }
    if (e.def.explode) {
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (e.hp < e.maxHp) {
      ctx.fillStyle = '#000a';
      ctx.fillRect(e.x - e.r, e.y - e.r - 7, e.r * 2, 4);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(e.x - e.r, e.y - e.r - 7, e.r * 2 * (e.hp / e.maxHp), 4);
    }
  }

  for (const tr of G.trails) {
    ctx.globalAlpha = Math.max(0, tr.life / tr.maxLife) * 0.8;
    ctx.strokeStyle = tr.color;
    ctx.lineWidth = tr.w;
    ctx.beginPath();
    ctx.moveTo(tr.x1, tr.y1);
    ctx.lineTo(tr.x2, tr.y2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const lt of G.lightnings) {
    ctx.globalAlpha = Math.max(0, lt.life / lt.maxLife);
    ctx.strokeStyle = '#ffe66d';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#ffe66d';
    ctx.beginPath();
    ctx.moveTo(lt.x1, lt.y1);
    const segs = 4;
    for (let s = 1; s < segs; s++) {
      const f = s / segs;
      const mx = lt.x1 + (lt.x2 - lt.x1) * f + rand(-12, 12);
      const my = lt.y1 + (lt.y2 - lt.y1) * f + rand(-12, 12);
      ctx.lineTo(mx, my);
    }
    ctx.lineTo(lt.x2, lt.y2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1;
  }
  ctx.globalAlpha = 1;

  for (const rg of G.rings) {
    const t = 1 - rg.life / rg.maxLife;
    const r = rg.r + (rg.maxR - rg.r) * t;
    ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife);
    ctx.strokeStyle = '#ffbf69';
    ctx.lineWidth = 5 * (1 - t) + 1;
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife) * 0.25;
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (G.explosions) {
    for (const exp of G.explosions) {
      const prog = 1 - Math.max(0, exp.life / exp.maxLife);
      ctx.globalAlpha = 0.95;
      drawVFX(ctx, 'explosion', exp.x, exp.y, exp.r * 2.2, prog);
    }
    ctx.globalAlpha = 1;
  }

  for (const b of G.bullets) {
    drawBullet(b);
  }
  for (const b of G.ebullets) {
    if (b.beam) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.shadowColor = '#ff4d4d';
      ctx.shadowBlur = 12;
      const len = 26;
      const grad = ctx.createLinearGradient(-len, 0, len, 0);
      grad.addColorStop(0, 'rgba(255,77,77,0)');
      grad.addColorStop(0.5, '#ff4d4d');
      grad.addColorStop(1, '#fff5f5');
      ctx.fillStyle = grad;
      ctx.fillRect(-len, -3, len * 2, 6);
      ctx.restore();
    } else {
      ctx.fillStyle = '#ff4d4d';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 紫火坑（boss 危险池）
  for (const hz of G.hazards) {
    const isTele = hz.phase === 'tele';
    if (isTele) {
      const tA = 1 - hz.teleT / hz.teleMax;
      ctx.globalAlpha = 0.3 + 0.3 * Math.sin(performance.now() * 0.025);
      ctx.strokeStyle = '#c77dff';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r + Math.sin(performance.now() * 0.02) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.15 + 0.2 * tA;
      ctx.fillStyle = '#9d4edd';
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      const tc = hz.teleT >> 0;
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`+${tc}`, hz.x, hz.y + 4);
      ctx.textAlign = 'left';
    } else {
      const a = clamp(hz.time / hz.maxTime, 0, 1);
      const g = ctx.createRadialGradient(hz.x, hz.y, 0, hz.x, hz.y, hz.r);
      g.addColorStop(0, `rgba(199,125,255,${0.5 * a})`);
      g.addColorStop(0.5, `rgba(123,44,191,${0.35 * a})`);
      g.addColorStop(0.85, `rgba(70,20,130,${0.15 * a})`);
      g.addColorStop(1, 'rgba(40,10,80,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
      ctx.fill();
      // 紫色不规则纹理
      for (let s = 0; s < 4; s++) {
        const sa = s * 1.9 + hz.x * 0.013;
        const sd = hz.r * (0.25 + 0.15 * Math.sin(s + hz.y * 0.01));
        ctx.globalAlpha = 0.13 * a;
        ctx.fillStyle = '#3a0050';
        ctx.beginPath();
        ctx.arc(hz.x + Math.cos(sa) * sd, hz.y + Math.sin(sa) * sd, hz.r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // 激光预警 + 开火后的发光线
  for (const lz of G.lasers) {
    if (lz.warnT > 0) {
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(performance.now() * 0.03);
      ctx.strokeStyle = '#ff4d4d';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(lz.x0, lz.y0);
      ctx.lineTo(lz.x0 + Math.cos(lz.angle) * 900, lz.y0 + Math.sin(lz.angle) * 900);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    } else if (lz.fireT > 0) {
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = '#fff5f5';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(lz.x0, lz.y0);
      ctx.lineTo(lz.x0 + Math.cos(lz.angle) * 900, lz.y0 + Math.sin(lz.angle) * 900);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  const pflash = p.hurtCd > 0 && Math.floor(p.hurtCd * 20) % 2 === 0;
  drawSprite(ctx, 'player', p.x, p.y, p.r * 2.6, p.faceX < 0);
  if (pflash) {
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  p.weapons.forEach((w, i) => {
    const n = p.weapons.length;
    const base = (i / n) * Math.PI * 2;
    const ox = p.x + Math.cos(base) * 24;
    const oy = p.y + Math.sin(base) * 24;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(w.angle);
    // 枪口朝左时垂直翻转，避免倒置
    const flipY = Math.abs(w.angle) > Math.PI / 2;
    if (flipY) ctx.scale(1, -1);
    const wSprite = SPRITES['weapon_' + w.id];
    if (wSprite && wSprite.complete && wSprite.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      const maxLen = w.id === 'sniper' || w.id === 'rocket' ? 32 : (w.id === 'pistol' ? 18 : 26);
      const scale = Math.min(maxLen / wSprite.width, 14 / wSprite.height);
      const wW = wSprite.width * scale;
      const wH = wSprite.height * scale;
      ctx.drawImage(wSprite, -wW * 0.25, -wH / 2, wW, wH);
    } else {
      ctx.fillStyle = WEAPONS[w.id].color;
      ctx.fillRect(-3, -3, 14, 6);
    }
    ctx.restore();
  });

  ctx.textAlign = 'center';
  for (const tx of G.texts) {
    ctx.globalAlpha = Math.max(0, tx.life / tx.maxLife);
    ctx.font = `bold ${tx.size}px sans-serif`;
    ctx.fillStyle = tx.color;
    ctx.fillText(tx.txt, tx.x, tx.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';

  ctx.restore();

  if (p.hurtCd > 0) {
    ctx.globalAlpha = clamp(p.hurtCd / 0.4, 0, 1) * 0.35;
    const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
    grad.addColorStop(0, 'rgba(255,0,0,0)');
    grad.addColorStop(1, 'rgba(255,0,0,1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  drawHUD(p);
}

function drawBullet(b) {
  ctx.save();
  const tv = Math.min(1, (b.tier || 0) / 25);
  const glow = tv > 0.3 ? (tv - 0.3) * 10 : 0;
  if (glow > 0) { ctx.shadowBlur = glow * 8; ctx.shadowColor = b.color; }
  if (b.wid === 'sniper') {
    ctx.shadowColor = b.color;
    ctx.shadowBlur = 8 + glow * 6;
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-14, -1.5 - tv * 1, 20 + tv * 6, 3 + tv * 2);
    ctx.fillStyle = b.color;
    ctx.fillRect(-4, -2 - tv * 1, 10 + tv * 4, 4 + tv * 2);
  } else if (b.wid === 'laser') {
    const lSprite = SPRITES['bullet_laser'];
    if (lSprite && lSprite.complete && lSprite.naturalWidth > 0) {
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      const bW = 28 + tv * 10;
      const bH = lSprite.height * (bW / lSprite.width);
      ctx.drawImage(lSprite, -bW / 2, -bH / 2, bW, bH);
    } else {
      if (glow > 0) ctx.shadowBlur = (10 + b.br * 1.5) * (1 + glow * 0.5);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.br, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = tv > 0.5 ? '#ffffff' : '#fff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.br * (0.45 + tv * 0.1), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.wid === 'rocket') {
    const rSprite = SPRITES['bullet_rocket'];
    if (rSprite && rSprite.complete && rSprite.naturalWidth > 0) {
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle + Math.PI / 4);
      const bW = 22 + tv * 6;
      const bH = rSprite.height * (bW / rSprite.width);
      ctx.drawImage(rSprite, -bW / 2, -bH / 2, bW, bH);
    } else {
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = '#c1121f';
      ctx.fillRect(-7, -3.5 - tv, 12 + tv * 3, 7 + tv * 2);
      ctx.fillStyle = '#e5e5e5';
      ctx.beginPath();
      ctx.moveTo(5, -3.5 - tv); ctx.lineTo(10, 0); ctx.lineTo(5, 3.5 + tv);
      ctx.fill();
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.arc(-8, 0, 3 + Math.random() * 2 + tv * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.wid === 'shotgun') {
    const emj = SPRITES['bullet_emoji'];
    if (emj && emj.complete && emj.naturalWidth > 0) {
      const bW = 16 + tv * 4;
      const bH = emj.height * (bW / emj.width);
      ctx.drawImage(emj, b.x - bW / 2, b.y - bH / 2, bW, bH);
    } else {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.8 + tv * 1.5, 0, Math.PI * 2);
      ctx.fill();
      if (tv > 0.5) {
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  } else if (b.wid === 'smg') {
    const boba = SPRITES['bullet_boba'];
    if (boba && boba.complete && boba.naturalWidth > 0) {
      const bW = 13 + tv * 4;
      const bH = boba.height * (bW / boba.width);
      ctx.drawImage(boba, b.x - bW / 2, b.y - bH / 2, bW, bH);
    } else {
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = b.color;
      ctx.fillRect(-5 - tv * 1.5, -1.5, 8 + tv * 3, 3);
    }
  } else if (b.wid === 'flame') {
    ctx.shadowColor = b.color;
    ctx.shadowBlur = 8;
    ctx.fillStyle = ['#ff6b35', '#ffd166', '#ff9e00'][Math.floor(rand(0, 3))];
    ctx.beginPath();
    ctx.arc(b.x, b.y, 3 + tv * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (b.wid === 'frost') {
    const fSprite = SPRITES['bullet_ice'];
    if (fSprite && fSprite.complete && fSprite.naturalWidth > 0) {
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle + performance.now() * 0.005);
      const bW = 20 + tv * 6;
      const bH = fSprite.height * (bW / fSprite.width);
      ctx.drawImage(fSprite, -bW / 2, -bH / 2, bW, bH);
    } else {
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle + performance.now() * 0.01);
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = 4 + tv * 1.5;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  } else if (b.wid === 'molotov') {
    ctx.fillStyle = '#5a2d0c';
    ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9e00';
    ctx.beginPath(); ctx.arc(b.x - 2, b.y - 3, 2.5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.fillStyle = tv > 0.4 ? '#ffffff' : '#f5f5f5';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5 + tv * 3, 3 + tv * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHUD(p) {
  // 左上角血量条
  ctx.fillStyle = 'rgba(23, 18, 13, 0.85)';
  ctx.fillRect(14, 14, 210, 20);
  ctx.fillStyle = '#2d9d78';
  ctx.fillRect(16, 16, 206 * clamp(p.hp / p.maxHp, 0, 1), 16);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.ceil(p.hp)} / ${p.maxHp}`, 119, 29);

  // 金币与击杀数药丸框
  ctx.fillStyle = 'rgba(23, 18, 13, 0.85)';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(14, 40, 190, 24, 4);
  else ctx.rect(14, 40, 190, 24);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`金币 ${G.gold}`, 22, 57);
  ctx.fillStyle = '#57cc99';
  ctx.fillText(`击杀 ${G.kills}`, 114, 57);

  // 顶部中心波次与倒计时面板
  ctx.fillStyle = 'rgba(23, 18, 13, 0.85)';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(W / 2 - 130, 8, 260, 64, 6);
  else ctx.rect(W / 2 - 130, 8, 260, 64);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#f5e6c8';
  ctx.fillText(G.endless ? `无尽 · 第 ${G.wave} 波` : `第 ${G.wave} / ${MAX_WAVE} 波`, W / 2, 30);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#e8b04b';
  ctx.fillText(G.endless ? '无尽试炼 · 敌军持续强化' : G.wave <= 8 ? '大唐庙会 · 积蓄实力' : G.wave <= 20 ? '盛唐鏖战 · 战力全开' : '破阵盛典 · 终极狂欢', W / 2, 45);

  const aliveBosses = G.enemies.filter(en => en.isBoss && !en.dead);
  if (aliveBosses.length > 0) {
    aliveBosses.forEach((b, bi) => {
      const yOff = bi * 20;
      ctx.fillStyle = '#000a';
      ctx.fillRect(W / 2 - 180, 42 + yOff, 360, 18);
      ctx.fillStyle = b.def.color;
      ctx.fillRect(W / 2 - 178, 44 + yOff, 356 * clamp(b.hp / b.maxHp, 0, 1), 14);
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = '#f5e6c8';
      ctx.fillText(`BOSS · ${b.def.name}`, W / 2, 55 + yOff);
    });
  } else {
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = G.waveTimer < 6 ? '#ff5d5d' : '#ffd166';
    ctx.fillText(`${Math.ceil(G.waveTimer)}s`, W / 2, 65);
  }
  ctx.textAlign = 'left';
}
