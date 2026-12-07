// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 附近页 Canvas 矢量地图：分级渲染、平移、滚轮/双指/按钮缩放
(function () {
  'use strict';

  const chenWrap = document.getElementById('chen_map_wrap');
  if (!chenWrap) return;

  const chenCanvas = document.getElementById('chen_map_canvas');
  const chenCtx = chenCanvas.getContext('2d');
  const chenScaleBar = document.getElementById('chen_map_scale_bar');
  const chenScaleText = document.getElementById('chen_map_scale_text');
  const chenMarkerEls = Array.from(document.querySelectorAll('.chen_map_marker'));
  const chenMeEl = document.getElementById('chen_map_me');

  /* ================= 地图世界数据（单位：米） ================= */
  const CHEN_W = 4096;
  const CHEN_H = 4096;
  const CHEN_MIN_Z = 13;
  const CHEN_MAX_Z = 18;
  const CHEN_HOME = { x: 2000, y: 2320, z: 15.2 };
  const CHEN_ME = { x: 2000, y: 2120 };

  const chenState = { x: CHEN_HOME.x, y: CHEN_HOME.y, z: CHEN_HOME.z };

  function chenRandFactory(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const chenRand = chenRandFactory(2400101012);

  const CHEN_ROAD_STYLE = {
    highway: { worldW: 76, minPx: 6.5, fill: '#ffd15c', edge: '#f0b93c' },
    major: { worldW: 42, minPx: 3.8, fill: '#ffffff', edge: '#dcdcdc' },
    minor: { worldW: 19, minPx: 1.7, fill: '#ffffff', edge: '#e6e6e6' },
  };

  const CHEN_ROAD_MIN_Z = { highway: 0, major: 13.2, minor: 14.6 };

  const chenRoads = [
    { k: 'highway', pts: [[0, 300], [760, 700], [1600, 950], [2500, 1090], [3400, 1180], [4096, 1300]] },
    { k: 'highway', pts: [[470, 0], [430, 820], [560, 1620], [500, 2560], [640, 4096]] },
    { k: 'major', name: '学院路', pts: [[250, 0], [250, 4096]] },
    { k: 'major', name: '中关村大街', pts: [[1280, 0], [1310, 4096]] },
    { k: 'major', name: '西直门北大街', pts: [[2048, 0], [2048, 4096]] },
    { k: 'major', name: '京藏高速辅路', pts: [[2830, 0], [2800, 4096]] },
    { k: 'major', name: '北苑路', pts: [[3600, 0], [3660, 4096]] },
    { k: 'major', name: '北四环西路', pts: [[0, 540], [4096, 500]] },
    { k: 'major', name: '知春路', pts: [[0, 1400], [4096, 1360]] },
    { k: 'major', name: '海淀南路', pts: [[0, 2140], [4096, 2180]] },
    { k: 'major', name: '紫竹院路', pts: [[0, 3060], [4096, 3010]] },
  ];

  for (let x = 190; x < CHEN_W; x += 190) {
    const j = (chenRand() - 0.5) * 44;
    chenRoads.push({ k: 'minor', pts: [[x + j, 0], [x + j, CHEN_H]] });
  }
  for (let y = 190; y < CHEN_H; y += 190) {
    const j = (chenRand() - 0.5) * 44;
    chenRoads.push({ k: 'minor', pts: [[0, y + j], [CHEN_W, y + j]] });
  }

  const chenRivers = [
    { name: '清河', w: 132, pts: [[0, 2620], [620, 2560], [1240, 2600], [1860, 2520], [2480, 2560], [3100, 2480], [3700, 2520], [4096, 2450]] },
  ];
  const chenLakes = [
    { x: 3060, y: 1560, rx: 380, ry: 230 },
    { x: 1140, y: 1560, rx: 150, ry: 95 },
  ];
  const chenWetlands = [
    [[2300, 3380], [2500, 3300], [2760, 3340], [2900, 3480], [2840, 3660], [2620, 3720], [2360, 3640]],
  ];
  const chenParks = [
    [[1700, 620], [2380, 600], [2420, 900], [1740, 920]],
    [[420, 3080], [760, 3040], [820, 3360], [480, 3400]],
  ];
  const chenParkCircles = [
    { x: 3520, y: 2680, r: 230 },
  ];

  const chenAreaLabels = [
    { t: '中关村', x: 1650, y: 980, size: 17, color: '#8f8f8f', minZ: 13 },
    { t: '五道口', x: 380, y: 1620, size: 15, color: '#9a9a9a', minZ: 13.4 },
    { t: '万柳', x: 2380, y: 2320, size: 15, color: '#9a9a9a', minZ: 13.4 },
    { t: '亚运村', x: 3480, y: 760, size: 15, color: '#9a9a9a', minZ: 13.4 },
    { t: '苏州街', x: 1180, y: 2260, size: 13, color: '#a0a0a0', minZ: 14.2 },
    { t: '紫竹院', x: 900, y: 3120, size: 13, color: '#a0a0a0', minZ: 14.2 },
    { t: '牡丹园', x: 2900, y: 1900, size: 13, color: '#a0a0a0', minZ: 14.2 },
  ];
  const chenWaterLabels = [
    { t: '清河', x: 1900, y: 2560, size: 12, minZ: 13.6 },
    { t: '昆明湖', x: 3060, y: 1560, size: 12, minZ: 14.2 },
    { t: '莲花池', x: 1140, y: 1560, size: 11, minZ: 14.4 },
    { t: '南苑湿地', x: 2620, y: 3520, size: 11, minZ: 14.4 },
  ];
  const chenParkLabels = [
    { t: '海淀公园', x: 2060, y: 760, size: 11, minZ: 14.2 },
    { t: '北苑公园', x: 3520, y: 2680, size: 11, minZ: 14.2 },
    { t: '紫竹院公园', x: 620, y: 3220, size: 11, minZ: 14.2 },
  ];
  const chenPois = [
    { t: '北京海洋馆', x: 2150, y: 1240, minZ: 15.2 },
    { t: '国家图书馆', x: 1420, y: 1950, minZ: 15.2 },
    { t: '中关村地铁站', x: 2048, y: 1040, minZ: 15.9 },
    { t: '五道口购物中心', x: 300, y: 1000, minZ: 15.9 },
    { t: '海淀公园地铁站', x: 2048, y: 700, minZ: 16.1 },
  ];

  /* ================= 视图状态 ================= */
  let chenCw = 0;
  let chenCh = 0;
  let chenDpr = 1;
  let chenAnimId = 0;

  const chenScale = () => Math.pow(2, chenState.z - 15) * 0.22;

  function chenResize() {
    chenCw = chenWrap.clientWidth;
    chenCh = chenWrap.clientHeight;
    chenDpr = window.devicePixelRatio || 1;
    chenCanvas.width = Math.round(chenCw * chenDpr);
    chenCanvas.height = Math.round(chenCh * chenDpr);
    chenCanvas.style.width = chenCw + 'px';
    chenCanvas.style.height = chenCh + 'px';
  }

  function chenClampCam() {
    const s = chenScale();
    const halfW = chenCw / 2 / s;
    const halfH = chenCh / 2 / s;
    if (halfW * 2 >= CHEN_W) chenState.x = CHEN_W / 2;
    else chenState.x = Math.min(CHEN_W - halfW, Math.max(halfW, chenState.x));
    if (halfH * 2 >= CHEN_H) chenState.y = CHEN_H / 2;
    else chenState.y = Math.min(CHEN_H - halfH, Math.max(halfH, chenState.y));
  }

  /* ================= 绘制 ================= */
  function chenPath(points) {
    chenCtx.beginPath();
    chenCtx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) chenCtx.lineTo(points[i][0], points[i][1]);
  }

  function chenPolygon(points) {
    chenCtx.beginPath();
    chenCtx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) chenCtx.lineTo(points[i][0], points[i][1]);
    chenCtx.closePath();
  }

  function chenDrawBlocks(s, view) {
    if (chenState.z < 15.2) return;
    const cell = 190;
    const i0 = Math.max(0, Math.floor(view.x0 / cell));
    const i1 = Math.min(Math.ceil(CHEN_W / cell), Math.ceil(view.x1 / cell));
    const j0 = Math.max(0, Math.floor(view.y0 / cell));
    const j1 = Math.min(Math.ceil(CHEN_H / cell), Math.ceil(view.y1 / cell));
    const inset = chenState.z >= 16.5 ? 30 : 38;
    chenCtx.fillStyle = chenState.z >= 16.5 ? '#e6e7e9' : '#e9eaec';
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        chenCtx.fillRect(i * cell + inset, j * cell + inset, cell - inset * 2, cell - inset * 2);
      }
    }
  }

  function chenDrawParks() {
    chenCtx.fillStyle = '#cfe8c6';
    chenParks.forEach((poly) => {
      chenPolygon(poly);
      chenCtx.fill();
    });
    chenParkCircles.forEach((c) => {
      chenCtx.beginPath();
      chenCtx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      chenCtx.fill();
    });
  }

  function chenDrawWater() {
    chenCtx.fillStyle = '#a9d9f5';
    chenCtx.strokeStyle = '#a9d9f5';
    chenCtx.lineCap = 'round';
    chenCtx.lineJoin = 'round';
    chenRivers.forEach((r) => {
      chenCtx.lineWidth = r.w;
      chenPath(r.pts);
      chenCtx.stroke();
    });
    chenLakes.forEach((l) => {
      chenCtx.beginPath();
      chenCtx.ellipse(l.x, l.y, l.rx, l.ry, 0, 0, Math.PI * 2);
      chenCtx.fill();
    });
    chenWetlands.forEach((poly) => {
      chenPolygon(poly);
      chenCtx.fill();
    });
  }

  function chenDrawRoads(s, view) {
    chenCtx.lineCap = 'round';
    chenCtx.lineJoin = 'round';

    const chenDrawOne = (road, cfg) => {
      const px = Math.max(cfg.minPx, cfg.worldW * s);
      const w = px / s;
      if (cfg.edge) {
        chenCtx.strokeStyle = cfg.edge;
        chenCtx.lineWidth = w + 2.4 / s;
        chenPath(road.pts);
        chenCtx.stroke();
      }
      chenCtx.strokeStyle = cfg.fill;
      chenCtx.lineWidth = w;
      chenPath(road.pts);
      chenCtx.stroke();
    };

    ['highway', 'major', 'minor'].forEach((kind) => {
      if (chenState.z < CHEN_ROAD_MIN_Z[kind]) return;
      const cfg = CHEN_ROAD_STYLE[kind];
      for (let i = 0; i < chenRoads.length; i++) {
        const road = chenRoads[i];
        if (road.k !== kind) continue;

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (let p = 0; p < road.pts.length; p++) {
          const pt = road.pts[p];
          if (pt[0] < minX) minX = pt[0];
          if (pt[0] > maxX) maxX = pt[0];
          if (pt[1] < minY) minY = pt[1];
          if (pt[1] > maxY) maxY = pt[1];
        }
        if (maxX < view.x0 || minX > view.x1 || maxY < view.y0 || minY > view.y1) continue;

        chenDrawOne(road, cfg);
      }
    });
  }

  function chenDrawLabel(text, x, y, size, color, weight) {
    chenCtx.font = `${weight || 400} ${size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    chenCtx.textAlign = 'center';
    chenCtx.textBaseline = 'middle';
    chenCtx.lineWidth = 3;
    chenCtx.strokeStyle = 'rgba(255,255,255,.92)';
    chenCtx.strokeText(text, x, y);
    chenCtx.fillStyle = color;
    chenCtx.fillText(text, x, y);
  }

  function chenDrawLabels(s, tx, ty) {
    const toScreen = (wx, wy) => [(wx - chenState.x) * s + chenCw / 2, (wy - chenState.y) * s + chenCh / 2];
    const visible = (x, y) => x > -120 && x < chenCw + 120 && y > -60 && y < chenCh + 60;

    chenAreaLabels.forEach((l) => {
      if (chenState.z < l.minZ) return;
      const [x, y] = toScreen(l.x, l.y);
      if (!visible(x, y)) return;
      chenDrawLabel(l.t, x, y, l.size, l.color, 600);
    });

    chenWaterLabels.forEach((l) => {
      if (chenState.z < l.minZ) return;
      const [x, y] = toScreen(l.x, l.y);
      if (!visible(x, y)) return;
      chenDrawLabel(l.t, x, y, l.size, '#4e9ecb');
    });

    chenParkLabels.forEach((l) => {
      if (chenState.z < l.minZ) return;
      const [x, y] = toScreen(l.x, l.y);
      if (!visible(x, y)) return;
      chenDrawLabel(l.t, x, y, l.size, '#5a9b4e');
    });

    if (chenState.z >= 14.8) {
      chenRoads.forEach((road) => {
        if (road.k !== 'major' || !road.name) return;
        const mid = road.pts[Math.floor(road.pts.length / 2)];
        const [x, y] = toScreen(mid[0], mid[1]);
        if (!visible(x, y)) return;
        chenDrawLabel(road.name, x, y, 11, '#7a7a7a');
      });
    }

    chenPois.forEach((p) => {
      if (chenState.z < p.minZ) return;
      const [x, y] = toScreen(p.x, p.y);
      if (!visible(x, y)) return;
      chenCtx.beginPath();
      chenCtx.arc(x, y - 12, 2.6, 0, Math.PI * 2);
      chenCtx.fillStyle = '#f59e0b';
      chenCtx.fill();
      chenDrawLabel(p.t, x, y, 11.5, '#555');
    });

    // 我的位置标签
    const [mx, my] = toScreen(CHEN_ME.x, CHEN_ME.y);
    if (visible(mx, my) && chenState.z >= 14) {
      chenDrawLabel('我的位置', mx, my + 22, 11, '#1a73e8');
    }
  }

  function chenRender() {
    const s = chenScale();
    const tx = chenCw / 2 - chenState.x * s;
    const ty = chenCh / 2 - chenState.y * s;

    chenCtx.setTransform(chenDpr, 0, 0, chenDpr, 0, 0);
    chenCtx.fillStyle = '#f4f3ef';
    chenCtx.fillRect(0, 0, chenCw, chenCh);

    const view = {
      x0: -tx / s - 80,
      y0: -ty / s - 80,
      x1: (chenCw - tx) / s + 80,
      y1: (chenCh - ty) / s + 80,
    };

    chenCtx.save();
    chenCtx.setTransform(chenDpr * s, 0, 0, chenDpr * s, chenDpr * tx, chenDpr * ty);

    // 世界底图范围之外补色
    chenCtx.fillStyle = '#f4f3ef';
    chenCtx.fillRect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0);

    chenDrawBlocks(s, view);
    chenDrawParks();
    chenDrawWater();
    chenDrawRoads(s, view);
    chenCtx.restore();

    chenDrawLabels(s, tx, ty);
    chenUpdateMarkers(s);
    chenUpdateScale(s);
  }

  function chenUpdateMarkers(s) {
    const place = (el, wx, wy) => {
      const x = (wx - chenState.x) * s + chenCw / 2;
      const y = (wy - chenState.y) * s + chenCh / 2;
      const out = x < -80 || x > chenCw + 80 || y < -80 || y > chenCh + 80;
      el.style.visibility = out ? 'hidden' : 'visible';
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };
    chenMarkerEls.forEach((el) => place(el, +el.dataset.wx, +el.dataset.wy));
    if (chenMeEl) place(chenMeEl, CHEN_ME.x, CHEN_ME.y);
  }

  function chenUpdateScale(s) {
    const steps = [20, 50, 100, 200, 500, 1000, 2000];
    let meters = steps[0];
    for (let i = steps.length - 1; i >= 0; i--) {
      if (steps[i] * s <= 120) { meters = steps[i]; break; }
    }
    chenScaleBar.style.width = Math.round(meters * s) + 'px';
    chenScaleText.textContent = meters >= 1000 ? meters / 1000 + '公里' : meters + '米';
  }

  /* ================= 视角控制 ================= */
  function chenStopAnim() {
    if (chenAnimId) cancelAnimationFrame(chenAnimId);
    chenAnimId = 0;
  }

  function chenFlyTo(x, y, z, dur) {
    const from = { x: chenState.x, y: chenState.y, z: chenState.z };
    const to = {
      x,
      y,
      z: Math.min(CHEN_MAX_Z, Math.max(CHEN_MIN_Z, z)),
    };
    const t0 = performance.now();
    const total = dur || 260;
    chenStopAnim();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / total);
      const e = 1 - Math.pow(1 - p, 3);
      chenState.x = from.x + (to.x - from.x) * e;
      chenState.y = from.y + (to.y - from.y) * e;
      chenState.z = from.z + (to.z - from.z) * e;
      chenClampCam();
      chenRender();
      if (p < 1) chenAnimId = requestAnimationFrame(step);
      else chenAnimId = 0;
    };
    chenAnimId = requestAnimationFrame(step);
  }

  function chenZoomAt(z, px, py) {
    const next = Math.min(CHEN_MAX_Z, Math.max(CHEN_MIN_Z, z));
    const s0 = chenScale();
    const wx = chenState.x + (px - chenCw / 2) / s0;
    const wy = chenState.y + (py - chenCh / 2) / s0;
    chenState.z = next;
    const s1 = chenScale();
    chenState.x = wx - (px - chenCw / 2) / s1;
    chenState.y = wy - (py - chenCh / 2) / s1;
    chenStopAnim();
    chenClampCam();
    chenRender();
  }

  /* 按钮缩放：以视口中心为焦点平滑过渡 */
  function chenZoomStep(delta) {
    chenFlyTo(chenState.x, chenState.y, chenState.z + delta, 220);
  }

  document.getElementById('chen_zoom_in').addEventListener('click', () => chenZoomStep(1));
  document.getElementById('chen_zoom_out').addEventListener('click', () => chenZoomStep(-1));
  document.getElementById('chen_map_reset').addEventListener('click', () => chenFlyTo(CHEN_HOME.x, CHEN_HOME.y, CHEN_HOME.z, 300));
  document.getElementById('chen_map_locate').addEventListener('click', () => chenFlyTo(CHEN_ME.x, CHEN_ME.y, 16.4, 420));

  /* 滚轮缩放 */
  chenWrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = chenWrap.getBoundingClientRect();
    chenZoomAt(chenState.z - Math.sign(e.deltaY) * 0.4, e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });

  /* 双击放大 */
  chenWrap.addEventListener('dblclick', (e) => {
    const rect = chenWrap.getBoundingClientRect();
    chenZoomAt(chenState.z + 1, e.clientX - rect.left, e.clientY - rect.top);
  });

  /* 拖动 / 双指捏合 */
  const chenPointers = new Map();
  let chenDrag = null;
  let chenPinch = null;
  let chenMoved = false;

  chenWrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.chen_map_zoom_ctrl, .chen_nearby_float_tools, .chen_map_hot_tag, .chen_map_scale')) return;
    chenPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    chenMoved = false;
    if (chenPointers.size === 1) {
      chenDrag = { x: e.clientX, y: e.clientY, camX: chenState.x, camY: chenState.y };
    } else if (chenPointers.size === 2) {
      const [a, b] = Array.from(chenPointers.values());
      chenPinch = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        z: chenState.z,
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
      };
      chenDrag = null;
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!chenPointers.has(e.pointerId)) return;
    chenPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (chenPointers.size === 1 && chenDrag) {
      const dx = e.clientX - chenDrag.x;
      const dy = e.clientY - chenDrag.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) chenMoved = true;
      const s = chenScale();
      chenState.x = chenDrag.camX - dx / s;
      chenState.y = chenDrag.camY - dy / s;
      chenStopAnim();
      chenClampCam();
      chenRender();
    } else if (chenPointers.size === 2 && chenPinch) {
      const [a, b] = Array.from(chenPointers.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (chenPinch.dist > 0) {
        const rect = chenWrap.getBoundingClientRect();
        chenZoomAt(
          chenPinch.z + Math.log2(dist / chenPinch.dist),
          chenPinch.cx - rect.left,
          chenPinch.cy - rect.top
        );
        chenMoved = true;
      }
    }
  });

  const chenPointerEnd = (e) => {
    chenPointers.delete(e.pointerId);
    if (chenPointers.size === 0) {
      chenDrag = null;
      chenPinch = null;
    }
  };
  window.addEventListener('pointerup', chenPointerEnd);
  window.addEventListener('pointercancel', chenPointerEnd);

  window.addEventListener('resize', () => {
    chenResize();
    chenClampCam();
    chenRender();
  });

  /* ================= 底部弹层 ================= */
  const chenSheet = document.getElementById('chen_nearby_sheet');
  const chenSheetInner = document.getElementById('chen_nearby_sheet_inner');
  const chenSheetClose = document.getElementById('chen_nearby_sheet_close');
  const chenDistances = ['320m', '560m', '780m', '1.2km', '1.5km', '2.0km', '2.4km', '3.1km'];

  function chenOpenSheet(pin) {
    const chenItem = chen_getCardById(pin.dataset.chenId);
    if (!chenItem) return;
    const index = chenMarkerEls.indexOf(pin);
    const distance = chenDistances[index] || '附近';
    chenSheetInner.innerHTML = `
      <div class="chen_nearby_sheet_photo">
        <img src="${chenItem.chen_image}" alt="${chen_escapeHtml(chenItem.chen_name)}" />
        <span class="chen_nearby_sheet_distance">${distance}</span>
      </div>
      <div class="chen_nearby_sheet_meta">
        <h3>${chen_escapeHtml(chenItem.chen_name)}</h3>
        <p class="chen_nearby_sheet_latin">${chen_escapeHtml(chenItem.chen_latin)}</p>
        <p class="chen_nearby_sheet_user">
          <img src="${chenItem.chen_avatar}" alt="" />
          <span>${chen_escapeHtml(chenItem.chen_user)} 拍摄于附近</span>
        </p>
        <a class="chen_nearby_sheet_link" href="detail.html?id=${chenItem.chen_id}">查看物种介绍 →</a>
      </div>
    `;
    chenMarkerEls.forEach((el) => el.classList.remove('chen_map_marker_active'));
    pin.classList.add('chen_map_marker_active');
    chenSheet.classList.add('chen_nearby_sheet_open');
    console.log('附近标记物种', chenItem);
  }

  chenMarkerEls.forEach((pin) => {
    pin.addEventListener('click', (e) => {
      e.preventDefault();
      if (chenMoved) return;
      chenOpenSheet(pin);
    });
  });

  chenSheetClose.addEventListener('click', () => {
    chenSheet.classList.remove('chen_nearby_sheet_open');
    chenMarkerEls.forEach((el) => el.classList.remove('chen_map_marker_active'));
  });

  /* ================= 初始化 ================= */
  chenResize();
  chenClampCam();
  chenRender();
})();
