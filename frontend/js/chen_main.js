// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-07 | 大模型：Trae AI

/**
 * 渲染瀑布流卡片（新版首页风格）
 */
function chen_renderWaterfallCard(s) {
  const img = chen_speciesImg(s);
  // 随机高度，产生瀑布流错落感
  const heights = ['chen-h-tall', 'chen-h-mid', 'chen-h-short'];
  const hClass = heights[(s.chen_id || Math.random() * 100) % 3];
  const emoji = chen_emojiByName(s.chen_name);
  const views = s.chen_views || Math.floor(Math.random() * 200) + 10;
  const badgeNum = (s.chen_favorites || 0) > 5 ? '+' + Math.floor(Math.random() * 8 + 2) : '';

  return `
    <a class="chen-waterfall-card" href="detail.html?id=${s.chen_id}">
      <div class="chen-card-img-wrap ${hClass}">
        ${img
          ? `<img src="${img}" alt="${s.chen_name}" loading="lazy">`
          : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:64px;background:linear-gradient(135deg,#e3f2fd,#bbdefb);">${emoji}</div>`
        }
        ${badgeNum ? `<span class="chen-card-badge">${badgeNum}</span>` : ''}
      </div>
      <div class="chen-card-info">
        <div class="chen-card-title">${s.chen_name}</div>
        <div class="chen-card-user">
          <div class="chen-user-avatar">${(s.chen_author || 'U').charAt(0).toUpperCase()}</div>
          <span class="chen-user-name">${s.chen_author || '爱好者'}</span>
          <span class="chen-card-count">👁 ${views}</span>
        </div>
      </div>
    </a>
  `;
}

/**
 * 静态占位数据（当 API 不可用时使用）
 */
function chen_staticWaterfallHtml() {
  const chen_staticList = [
    { chen_id: 1, chen_name: '暗点胡椒鲷', chen_author: 'rin', chen_views: 24, chen_favorites: 8 },
    { chen_id: 2, chen_name: '布氏石斑鱼', chen_author: '海钓达人', chen_views: 14, chen_favorites: 6 },
    { chen_id: 3, chen_name: '密点少棘胡椒鲷', chen_author: '潜水员小李', chen_views: 56, chen_favorites: 3 },
    { chen_id: 4, chen_name: '圆斑星鲽', chen_author: '渔夫老陈', chen_views: 89, chen_favorites: 12 },
    { chen_id: 5, chen_name: '青石斑鱼', chen_author: '水产研究', chen_views: 32, chen_favorites: 4 },
    { chen_id: 6, chen_name: '三线矶鲈', chen_author: '海洋博士', chen_views: 67, chen_favorites: 9 },
    { chen_id: 7, chen_name: '蓝点马鲛', chen_author: '钓鱼小王', chen_views: 45, chen_favorites: 2 },
    { chen_id: 8, chen_name: '中华鲟', chen_author: '自然保护', chen_views: 120, chen_favorites: 15 },
    { chen_id: 9, chen_name: '宽吻海豚', chen_author: '海洋馆', chen_views: 78, chen_favorites: 7 },
    { chen_id: 10, chen_name: '绿海龟', chen_author: '海龟救助', chen_views: 95, chen_favorites: 11 },
  ];
  return chen_staticList.map(chen_renderWaterfallCard).join('');
}

/**
 * Tab 切换逻辑
 */
document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.chen-tab-item');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('chen-tab-active'));
      tab.classList.add('chen-tab-active');
    });
  });
});
