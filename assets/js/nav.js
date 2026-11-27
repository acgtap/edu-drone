/**
 * 导航栏交互：产品中心下拉面板
 * - 点击「产品中心」展开 / 收起
 * - 桌面端鼠标悬停也可展开
 * - 点击外部或按 Esc 收起
 * 无脚本环境下由 styles.css 的降级规则保证面板内容依然可读可点。
 */
(function () {
  var nav = document.querySelector('.nav');
  var trigger = document.querySelector('.nav-trigger');
  var panel = document.getElementById('nav-products-panel');
  if (!nav || !trigger || !panel) return;

  var pinned = false;
  var hoverTimer = null;
  var hoverable = window.matchMedia('(hover: hover) and (min-width: 961px)');

  function open() {
    panel.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
  }

  function close() {
    panel.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
  }

  trigger.addEventListener('click', function (event) {
    event.preventDefault();
    if (panel.classList.contains('is-open')) {
      pinned = false;
      close();
    } else {
      pinned = true;
      open();
    }
  });

  document.addEventListener('click', function (event) {
    if (nav.contains(event.target)) return;
    pinned = false;
    close();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && panel.classList.contains('is-open')) {
      pinned = false;
      close();
      trigger.focus();
    }
  });

  nav.addEventListener('mousemove', function (event) {
    if (!hoverable.matches) return;
    clearTimeout(hoverTimer);
    var inTrigger = trigger.contains(event.target);
    var inPanel = panel.contains(event.target);
    if (inTrigger || inPanel) {
      open();
    } else if (!pinned) {
      hoverTimer = setTimeout(close, 220);
    }
  });

  nav.addEventListener('mouseleave', function () {
    if (!hoverable.matches || pinned) return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(close, 220);
  });
})();
