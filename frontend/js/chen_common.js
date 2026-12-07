// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const CHEN_API = '';

const chen_store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
  del(key) { localStorage.removeItem(key); },
};

const chen_user = {
  get() { return chen_store.get('chen_user'); },
  set(u) { chen_store.set('chen_user', u); },
  clear() { chen_store.del('chen_user'); },
  id() { const u = chen_user.get(); return u ? u.chen_id : 0; },
};

const chen_admin_token_key = 'chen_admin_token';

const chen_admin = {
  get() { return chen_store.get('chen_admin'); },
  set(u) {
    chen_store.set('chen_admin', u);
    if (u && u.chen_token) localStorage.setItem(chen_admin_token_key, u.chen_token);
  },
  clear() {
    chen_store.del('chen_admin');
    localStorage.removeItem(chen_admin_token_key);
  },
  token() { return localStorage.getItem(chen_admin_token_key) || ''; },
};

async function chen_fetch(path, opts = {}) {
  const url = (path.startsWith('http') ? '' : CHEN_API) + path;
  const chen_headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  // 后台接口统一携带管理员 token；登录接口本身不需要 token
  if (path.startsWith('/api/admin/') && path !== '/api/admin/login') {
    const chen_token = chen_admin.token();
    if (chen_token) chen_headers.Authorization = `Bearer ${chen_token}`;
  }
  const res = await fetch(url, {
    ...opts,
    headers: chen_headers,
    body: opts.body && typeof opts.body === 'object' ? JSON.stringify(opts.body) : opts.body,
  });
  return res.json();
}

function chen_toast(msg, ms = 1800) {
  const t = document.createElement('div');
  t.className = 'chen-toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

function chen_emojiByName(name) {
  const map = {
    '蓝鲸': '🐋', '抹香鲸': '🐋', '虎鲸': '🐬',
    '小丑鱼': '🐠', '大白鲨': '🦈', '蝠鲼': '🪽',
    '宽吻海豚': '🐬', '章鱼': '🐙', '水母': '🪼',
    '珊瑚': '🪸', '海葵': '🌿', '帝王蟹': '🦀', '椰子蟹': '🦀',
    '蓝龙虾': '🦞', '绿海龟': '🐢', '帝企鹅': '🐧',
    '海鹦': '🐦', '海藻': '🌿', '海星': '⭐', '海胆': '🟣',
    '鱼类': '🐟', '哺乳动物': '🐳', '爬行动物': '🐢',
    '甲壳类': '🦀', '软体': '🐙', '海鸟': '🐧',
    '植物': '🌿', '珊瑚': '🪸', '其他': '🪼',
  };
  for (const k in map) if (name && name.includes(k)) return map[k];
  return '🌊';
}

function chen_speciesImg(s) {
  if (s.chen_image_url) return s.chen_image_url;
  if (s.chen_image_local) return 'images/' + s.chen_image_local;
  return '';
}

function chen_renderSpeciesCard(s) {
  const img = chen_speciesImg(s);
  return `
    <a class="chen-grid-item" href="detail.html?id=${s.chen_id}">
      <div class="chen-img-wrap">
        ${img ? `<img src="${img}" alt="">` : `<span>${chen_emojiByName(s.chen_name)}</span>`}
      </div>
      <div class="chen-info">
        <div class="chen-name">${s.chen_name}</div>
        <div class="chen-meta">
          <span>👁 ${s.chen_views || 0}</span>
          <span>❤ ${s.chen_favorites || 0}</span>
        </div>
      </div>
    </a>`;
}

function chen_redirectIfLogin() {
  if (chen_user.get()) location.href = 'index.html';
}

function chen_redirectIfNotLogin(path = 'login.html') {
  if (!chen_user.get()) {
    chen_toast('请先登录');
    setTimeout(() => location.href = path, 800);
    return false;
  }
  return true;
}
