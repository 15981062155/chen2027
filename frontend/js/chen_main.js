// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_apiBase = 'http://localhost:9121';

async function chen_pingApi() {
  const chen_statusEl = document.getElementById('chen_api_status');
  chen_statusEl.textContent = '请求中...';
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
