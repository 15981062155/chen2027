/* 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-07 | 大模型：Tencent Hunyuan Hy */

document.addEventListener('DOMContentLoaded', () => {
  const chenPage = document.body.dataset.chenPage || '';
  const chenNavMap = {
    index: 'chen_nav_dynamic',
    nearby: 'chen_nav_near',
    camera: 'chen_nav_camera',
    discover: 'chen_nav_discover',
    profile: 'chen_nav_profile',
    list: 'chen_nav_dynamic',
    search: 'chen_nav_dynamic',
    identify: 'chen_nav_camera',
  };
  const chenNavItems = document.querySelectorAll('.chen_nav_item');

  chenNavItems.forEach((chenNavItem) => {
    chenNavItem.classList.remove('chen_nav_active');
    const chenIcon = chenNavItem.querySelector('img');
    chenIcon.src = chenIcon.dataset.gray;
    if (chenNavItem.dataset.chenNav === chenNavMap[chenPage]) {
      chenNavItem.classList.add('chen_nav_active');
      chenIcon.src = chenIcon.dataset.blue;
    }
  });

  chenNavItems.forEach((chenNavItem) => {
    chenNavItem.addEventListener('click', (chenEvent) => {
      const chenTarget = chenNavItem.getAttribute('href');
      if (chenTarget && chenTarget !== '#') chenEvent.preventDefault();

      chenNavItems.forEach((chenOtherItem) => {
        const chenOtherIcon = chenOtherItem.querySelector('img');
        chenOtherItem.classList.remove('chen_nav_active');
        chenOtherIcon.src = chenOtherIcon.dataset.gray;
      });
      chenNavItem.classList.add('chen_nav_active');
      chenNavItem.querySelector('img').src = chenNavItem.querySelector('img').dataset.blue;

      if (chenTarget && chenTarget !== '#') {
        window.setTimeout(() => { window.location.href = chenTarget; }, 180);
      }
    });
  });

  console.log('当前底部导航页面', chenPage);
});
