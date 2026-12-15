/* =========================================================
   editor-site.js — 站点信息面板 & 复制到设计师账号
   确认在弹窗完成，复制进度显示在站点卡片内（按钮位置）
   依赖：editor-core.js 暴露的 ED.toast（可选）
   ========================================================= */
(function () {
  'use strict';

  var DEFAULT_NAME = '我的站点37 - 副本';

  /* 复制阶段：名称 / 进度 / 时长 */
  var PHASES = [
    { label: '校验站点信息', pct: 16, ms: 520 },
    { label: '创建独立副本', pct: 40, ms: 760 },
    { label: '复制页面数据', pct: 66, ms: 980 },
    { label: '复制图片素材', pct: 89, ms: 820 },
    { label: '生成副本站点', pct: 100, ms: 540 }
  ];

  var pop = document.getElementById('sitePop');
  var menuBtn = document.getElementById('siteMenuBtn');
  var copyBtn = document.getElementById('copySiteBtn');
  var settingBtn = document.getElementById('siteSettingBtn');

  var progressBox = document.getElementById('siteCopyProgress');
  var progressBar = document.getElementById('siteCopyBar');
  var progressBarBox = document.getElementById('siteCopyBarBox');
  var stepEl = document.getElementById('siteCopyStep');
  var pctEl = document.getElementById('siteCopyPct');
  var doneBox = document.getElementById('siteCopyDone');
  var doneName = document.getElementById('siteCopyDoneName');
  var viewBtn = document.getElementById('siteCopyView');
  var againBtn = document.getElementById('siteCopyAgain');

  var modal = document.getElementById('copyModal');
  var closeBtn = document.getElementById('copyCloseBtn');
  var cancelBtn = document.getElementById('copyCancelBtn');
  var okBtn = document.getElementById('copyOkBtn');
  var mask = modal.querySelector('[data-copy-close]');
  var nameInput = document.getElementById('copyNameInput');
  var nameField = document.getElementById('copyNameField');

  var timers = [];
  var runId = 0;
  var state = 'idle'; /* idle | copying | done */
  var lastFocus = null;
  var popWasOpen = false;

  function toast(msg) {
    if (window.ED && typeof ED.toast === 'function') ED.toast(msg);
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  /* ---------------- 站点卡片状态 ---------------- */
  function setCardState(next) {
    state = next;
    copyBtn.hidden = next !== 'idle';
    progressBox.hidden = next !== 'copying';
    doneBox.hidden = next !== 'done';
  }

  function resetCard() {
    runId++;
    clearTimers();
    progressBar.style.width = '0%';
    progressBarBox.setAttribute('aria-valuenow', '0');
    pctEl.textContent = '0%';
    setCardState('idle');
  }

  function startCopy(name) {
    if (state === 'copying') return;
    runId++;
    var id = runId;
    setCardState('copying');
    progressBar.style.width = '0%';
    progressBarBox.setAttribute('aria-valuenow', '0');
    pctEl.textContent = '0%';
    stepEl.textContent = '准备复制…';

    var i = 0;

    (function tick() {
      if (id !== runId) return;
      if (i >= PHASES.length) {
        finishCopy(name);
        return;
      }
      var ph = PHASES[i];
      stepEl.textContent = '正在' + ph.label + '…';
      progressBar.style.width = ph.pct + '%';
      progressBarBox.setAttribute('aria-valuenow', String(ph.pct));
      pctEl.textContent = ph.pct + '%';
      later(function () {
        if (id !== runId) return;
        i++;
        tick();
      }, ph.ms);
    })();
  }

  function finishCopy(name) {
    clearTimers();
    doneName.textContent = '副本「' + name + '」已生成';
    setCardState('done');
    toast('复制完成，已生成独立副本');
  }

  /* ---------------- 站点信息面板 ---------------- */
  function openPop() {
    pop.classList.add('is-on');
    pop.setAttribute('aria-hidden', 'false');
    menuBtn.classList.add('is-on');
    menuBtn.setAttribute('aria-expanded', 'true');
  }

  function closePop() {
    pop.classList.remove('is-on');
    pop.setAttribute('aria-hidden', 'true');
    menuBtn.classList.remove('is-on');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  menuBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (pop.classList.contains('is-on')) closePop();
    else openPop();
  });

  pop.addEventListener('click', function (e) {
    if (e.target.closest('[data-site-close]')) {
      closePop();
      return;
    }
    var item = e.target.closest('[data-site-item]');
    if (!item) return;
    var name = item.dataset.siteItem;
    if (name === '站点信息') {
      closePop();
      copyBtn.focus({ preventScroll: true });
      copyBtn.classList.add('is-flash');
      setTimeout(function () { copyBtn.classList.remove('is-flash'); }, 900);
      return;
    }
    if (name === '返回工作台') return; /* 由 <a href> 直接跳转 */
    closePop();
    toast('「' + name + '」为演示占位功能');
  });

  settingBtn.addEventListener('click', function () {
    toast('站点设置（演示占位）');
  });

  /* ---------------- 确认窗口 ---------------- */
  function openModal() {
    lastFocus = document.activeElement;
    popWasOpen = pop.classList.contains('is-on');
    closePop();
    nameField.classList.remove('is-err');
    nameInput.value = DEFAULT_NAME;
    modal.classList.add('is-on');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(function () {
      nameInput.focus();
      nameInput.select();
    }, 60);
  }

  function closeModal() {
    modal.classList.remove('is-on');
    modal.setAttribute('aria-hidden', 'true');
    if (popWasOpen) openPop();
    popWasOpen = false;
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function showError() {
    nameField.classList.add('is-err');
    nameInput.focus();
  }

  function confirmCopy() {
    var name = nameInput.value.trim();
    if (!name) {
      showError();
      return;
    }
    nameField.classList.remove('is-err');
    nameInput.value = name;
    closeModal();
    openPop();
    startCopy(name);
  }

  /* ---------------- 事件绑定 ---------------- */
  copyBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  cancelBtn.addEventListener('click', closeModal);
  mask.addEventListener('click', closeModal);
  okBtn.addEventListener('click', confirmCopy);

  viewBtn.addEventListener('click', function () {
    closePop();
    resetCard();
    toast('已打开副本站点（演示占位）');
  });

  againBtn.addEventListener('click', openModal);

  nameInput.addEventListener('input', function () {
    if (nameInput.value.trim()) nameField.classList.remove('is-err');
  });

  nameInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      confirmCopy();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (pop.classList.contains('is-on')) {
      closePop();
    } else if (modal.classList.contains('is-on')) {
      closeModal();
    }
  });
})();
