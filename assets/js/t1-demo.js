(function () {
  var demo = document.getElementById('t1-python-demo');
  if (!demo) return;

  var button = document.getElementById('t1-demo-play');
  var scene = document.getElementById('t1-demo-scene');
  var status = document.getElementById('t1-demo-status');
  var height = document.getElementById('t1-demo-height');
  var lines = demo.querySelectorAll('.t1-demo-line');
  if (!button || !scene || !status || !height) return;

  var steps = [
    { stage: 'connect', message: '连接飞控', height: '0.0 m', duration: 800 },
    { stage: 'takeoff', message: '起飞至 1.5 米', height: '1.5 m', duration: 1800 },
    { stage: 'hover', message: '悬停 3 秒', height: '1.5 m', duration: 3000 },
    { stage: 'land', message: '降落至地面', height: '0.0 m', duration: 1800 }
  ];
  var timer = null;

  function highlight(index) {
    lines.forEach(function (line) {
      line.classList.toggle('is-active', Number(line.dataset.step) === index);
    });
  }

  function showStep(index) {
    if (index === steps.length) {
      timer = null;
      scene.dataset.stage = 'complete';
      status.textContent = '演示完成 · 已降落';
      highlight(-1);
      button.disabled = false;
      button.textContent = '重新播放';
      return;
    }

    var step = steps[index];
    scene.dataset.stage = step.stage;
    status.textContent = step.message;
    height.textContent = step.height;
    highlight(index);
    timer = window.setTimeout(function () { showStep(index + 1); }, step.duration);
  }

  button.hidden = false;
  button.addEventListener('click', function () {
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = '演示中…';
    showStep(0);
  });

  window.addEventListener('pagehide', function () {
    window.clearTimeout(timer);
    timer = null;
    scene.dataset.stage = 'idle';
    status.textContent = '连接 → 起飞 → 悬停 → 降落';
    height.textContent = '0.0 m';
    highlight(-1);
    button.disabled = false;
    button.textContent = '播放演示';
  });
})();
