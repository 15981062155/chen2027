// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
(function () {
  const chen_canvas = document.getElementById('chen_bg_canvas');
  if (!chen_canvas) return;
  const chen_ctx = chen_canvas.getContext('2d');

  let chen_width = 0;
  let chen_height = 0;
  let chen_particles = [];
  const chen_particleCount = 70;
  const chen_lineMaxDist = 130;

  function chen_resize() {
    chen_width = chen_canvas.width = window.innerWidth;
    chen_height = chen_canvas.height = window.innerHeight;
  }

  function chen_rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function chen_initParticles() {
    chen_particles = [];
    for (let i = 0; i < chen_particleCount; i++) {
      chen_particles.push({
        x: chen_rand(0, chen_width),
        y: chen_rand(0, chen_height),
        vx: chen_rand(-0.6, 0.6),
        vy: chen_rand(-0.6, 0.6),
        r: chen_rand(1.2, 2.4),
      });
    }
  }

  function chen_update() {
    for (let i = 0; i < chen_particles.length; i++) {
      const p = chen_particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > chen_width) p.vx *= -1;
      if (p.y < 0 || p.y > chen_height) p.vy *= -1;
      p.x = Math.max(0, Math.min(chen_width, p.x));
      p.y = Math.max(0, Math.min(chen_height, p.y));
    }
  }

  function chen_draw() {
    chen_ctx.clearRect(0, 0, chen_width, chen_height);

    for (let i = 0; i < chen_particles.length; i++) {
      const p = chen_particles[i];
      chen_ctx.beginPath();
      chen_ctx.fillStyle = 'rgba(180, 200, 255, 0.85)';
      chen_ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      chen_ctx.fill();

      for (let j = i + 1; j < chen_particles.length; j++) {
        const q = chen_particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < chen_lineMaxDist) {
          const alpha = 1 - dist / chen_lineMaxDist;
          chen_ctx.strokeStyle = `rgba(147, 197, 253, ${alpha * 0.4})`;
          chen_ctx.lineWidth = 1;
          chen_ctx.beginPath();
          chen_ctx.moveTo(p.x, p.y);
          chen_ctx.lineTo(q.x, q.y);
          chen_ctx.stroke();
        }
      }
    }
  }

  function chen_animate() {
    chen_update();
    chen_draw();
    requestAnimationFrame(chen_animate);
  }

  chen_resize();
  chen_initParticles();
  chen_animate();

  window.addEventListener('resize', () => {
    chen_resize();
    chen_initParticles();
  });
})();

const chen_apiBase = 'http://localhost:9121';

async function chen_pingApi() {
  const chen_statusEl = document.getElementById('chen_api_status');
  if (!chen_statusEl) return;
  chen_statusEl.textContent = '请求中...';
  chen_statusEl.style.color = '';
  try {
    const chen_res = await fetch(`${chen_apiBase}/api/ping`);
    const chen_json = await chen_res.json();
    console.log('[chen_pingApi]', chen_json);
    if (chen_json.code === 0) {
      chen_statusEl.textContent = '✅ ' + chen_json.msg + ' · ' + chen_json.data.time;
      chen_statusEl.style.color = '#16a34a';
    } else {
      chen_statusEl.textContent = '❌ ' + chen_json.msg;
      chen_statusEl.style.color = '#dc2626';
    }
  } catch (chen_err) {
    console.error('[chen_pingApi] error', chen_err);
    chen_statusEl.textContent = '❌ 后端未启动，请先在 backend 目录运行 npm start';
    chen_statusEl.style.color = '#dc2626';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const chen_btn = document.getElementById('chen_ping_btn');
  if (chen_btn) chen_btn.addEventListener('click', chen_pingApi);
  chen_pingApi();
});
