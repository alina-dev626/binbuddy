/* BinBuddy UI — lookup flow, AI fallback, history, quiz.
 * Lookup order: local rules -> Pollinations free text API -> honest "not sure".
 * The API is only called for items the local rules do not know.
 * Add ?noapi=1 to the URL to skip the API call (offline mode / testing).
 */
(function () {
  'use strict';

  var R = window.BinBuddyRules;
  var mode = 'beijing';
  var lastQuery = '';
  var lastSource = '';
  var noApi = false;
  try {
    noApi = new URLSearchParams(window.location.search).get('noapi') === '1';
  } catch (e) { /* older browsers: keep API on */ }

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- mode ---------- */
  function renderLegend() {
    var list = R.BINS[mode];
    var html = list.map(function (b) {
      var zh = b.zh ? '<span class="zh">' + b.zh + '</span>' : '';
      return '<div class="bin-chip" style="background:' + b.color + '"><b>' + b.name + '</b>' + zh +
        '<span>' + b.desc + '</span></div>';
    }).join('');
    $('bins').innerHTML = html;
    var note = mode === 'beijing'
      ? 'Beijing\u2019s four-bin system. Tap International to switch.'
      : 'Recycle / Compost / Landfill, plus drop-off for hazardous items.';
    $('mode-note').textContent = note;
    document.querySelectorAll('.mode-toggle button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.mode === mode ? 'true' : 'false');
    });
  }

  function setMode(next) {
    if (next === mode) return;
    mode = next;
    renderLegend();
    resetQuiz();
    if (lastQuery && lastSource === 'local') {
      lookup(lastQuery, true);
    } else {
      $('result').classList.add('hidden');
    }
  }

  /* ---------- lookup ---------- */
  function showResult(html, color) {
    var el = $('result');
    el.classList.remove('hidden', 'unsure');
    el.style.borderTopColor = color;
    el.innerHTML = html;
    if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function binBanner(bin, query) {
    var zh = bin.zh ? '<div class="bin-zh">' + bin.zh + '</div>' : '';
    return '<div class="bin-banner" style="background:' + bin.color + '">' +
      '<div class="bin-name">' + bin.name + '</div>' + zh + '</div>' +
      '<h3>' + escapeHtml(query) + '</h3>';
  }

  function renderLocal(query, found) {
    var rule = found.primary;
    var bin = R.binFor(mode, rule);
    var html = binBanner(bin, query);
    html += '<p>' + escapeHtml(R.whyFor(mode, rule)) + '</p>';
    var prep = R.prepFor(mode, rule);
    if (prep) html += '<div class="prep"><b>Before you bin it:</b> ' + escapeHtml(prep) + '</div>';
    if (found.also.length) {
      var parts = found.also.map(function (r) {
        var b = R.binFor(mode, r);
        return escapeHtml(r.k[0]) + ' &rarr; <b>' + b.name + '</b>';
      });
      html += '<div class="also"><b>Also in your sentence:</b> ' + parts.join(' &middot; ') + '</div>';
    }
    html += '<span class="source-tag">Answered from local rules &mdash; works offline</span>';
    showResult(html, bin.color);
    saveHistory(query, bin);
  }

  function renderAi(query, ai) {
    var bin = null;
    R.BINS[mode].forEach(function (b) { if (b.key === ai.bin) bin = b; });
    if (!bin) { renderUnsure(query); return; }
    var html = binBanner(bin, query);
    html += '<p>' + escapeHtml(ai.why) + '</p>';
    if (ai.prep) html += '<div class="prep"><b>Before you bin it:</b> ' + escapeHtml(ai.prep) + '</div>';
    html += '<span class="source-tag">AI suggestion &mdash; not in the local rules, so please double-check</span>';
    showResult(html, bin.color);
    saveHistory(query, bin);
  }

  function renderRateLimited(query) {
    var html = '<div class="bin-banner" style="background:#d97706">' +
      '<div class="bin-name">AI lookup is rate-limited</div></div>' +
      '<h3>' + escapeHtml(query) + '</h3>' +
      '<p>The free AI service allows 100 lookups a day per network, and this network has used them up. ' +
      'It resets at midnight UTC. Your item is not in the local rulebook, so BinBuddy would rather say ' +
      'nothing than guess — please check your local council&rsquo;s waste guide.</p>' +
      '<span class="source-tag">Free daily AI limit reached on this network</span>';
    var el = $('result');
    el.classList.remove('hidden');
    el.classList.add('unsure');
    el.style.borderTopColor = '#d97706';
    el.innerHTML = html;
  }

  function renderUnsure(query) {
    var html = '<div class="bin-banner" style="background:#d97706">' +
      '<div class="bin-name">Not sure yet</div></div>' +
      '<h3>' + escapeHtml(query) + '</h3>' +
      '<p>BinBuddy does not know this item, and the AI lookup did not answer. ' +
      'Please check your local council&rsquo;s waste guide before binning it.</p>' +
      '<span class="source-tag">No answer &mdash; nothing was guessed</span>';
    var el = $('result');
    el.classList.remove('hidden');
    el.classList.add('unsure');
    el.style.borderTopColor = '#d97706';
    el.innerHTML = html;
  }

  function aiClassify(query) {
    var bins = R.BINS[mode].map(function (b) { return b.key + ' (' + b.name + ')'; }).join(', ');
    var prompt = 'You sort household waste. Bins: ' + bins +
      '. Item: "' + query.slice(0, 120) + '". ' +
      'Reply ONLY with JSON, no other text: {"bin":"<one bin key>","why":"one short sentence","prep":"one short prep step, or empty string"}.';
    var url = 'https://text.pollinations.ai/' + encodeURIComponent(prompt) + '?model=openai';
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 15000);
    return fetch(url, { signal: ctrl.signal }).then(function (resp) {
      clearTimeout(timer);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.text();
    }).then(function (text) {
      if (/free limit reached/i.test(text)) throw new Error('rate-limited');
      var clean = text.replace(/```json|```/g, '').trim();
      var start = clean.indexOf('{');
      var end = clean.lastIndexOf('}');
      if (start === -1 || end === -1 || end <= start) throw new Error('no JSON in reply');
      var obj = JSON.parse(clean.slice(start, end + 1));
      var ok = R.BINS[mode].some(function (b) { return b.key === obj.bin; });
      if (!ok || typeof obj.why !== 'string' || !obj.why.trim()) throw new Error('bad bin in reply');
      return { bin: obj.bin, why: obj.why.trim(), prep: typeof obj.prep === 'string' ? obj.prep.trim() : '' };
    });
  }

  function lookup(query, silent) {
    query = (query || '').trim();
    if (!query) return;
    lastQuery = query;
    var found = R.classifyLocal(query);
    if (found) {
      lastSource = 'local';
      renderLocal(query, found);
      return;
    }
    if (noApi) {
      lastSource = 'unsure';
      renderUnsure(query);
      return;
    }
    lastSource = 'ai';
    var el = $('result');
    el.classList.remove('hidden', 'unsure');
    el.style.borderTopColor = '#6b7280';
    el.innerHTML = '<p>Asking the AI about &ldquo;' + escapeHtml(query) + '&rdquo;&hellip;</p>';
    aiClassify(query).then(function (ai) {
      if (lastQuery !== query) return; /* a newer search started */
      renderAi(query, ai);
    }).catch(function (err) {
      if (lastQuery !== query) return;
      lastSource = 'unsure';
      if (err && err.message === 'rate-limited') renderRateLimited(query);
      else renderUnsure(query);
    });
  }

  /* ---------- history ---------- */
  var HISTORY_KEY = 'binbuddy-history-v1';
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveHistory(query, bin) {
    var list = loadHistory().filter(function (h) { return h.q.toLowerCase() !== query.toLowerCase(); });
    list.unshift({ q: query, bin: bin.key, mode: mode, color: bin.color, ts: Date.now() });
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 8))); } catch (e) { /* storage full/blocked */ }
    renderHistory();
  }
  function renderHistory() {
    var list = loadHistory().filter(function (h) { return h.mode === mode; });
    var box = $('history');
    if (!list.length) { box.innerHTML = '<p class="hint">Nothing yet — your recent lookups will show up here.</p>'; return; }
    box.innerHTML = '<div class="history-list">' + list.map(function (h) {
      return '<button class="chip" data-q="' + escapeHtml(h.q) + '"><span class="dot" style="background:' +
        h.color + '"></span>' + escapeHtml(h.q) + '</button>';
    }).join('') + '</div>';
  }

  /* ---------- quiz ---------- */
  var QUIZ_BANK = [
    'banana peel', 'plastic water bottle', 'AA battery', 'greasy pizza box',
    'newspaper', 'broken mirror', 'coffee grounds', 'aluminum can',
    'diaper', 'expired medicine', 'glass jar', 'disposable coffee cup'
  ];
  var quiz = { items: [], i: 0, score: 0, answered: false };

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function startQuiz() {
    quiz.items = shuffle(QUIZ_BANK).slice(0, 10);
    quiz.i = 0;
    quiz.score = 0;
    $('quiz-start').classList.add('hidden');
    $('quiz-play').classList.remove('hidden');
    $('quiz-end').classList.add('hidden');
    showQuestion();
  }

  function showQuestion() {
    quiz.answered = false;
    var item = quiz.items[quiz.i];
    $('quiz-progress').textContent = 'Question ' + (quiz.i + 1) + ' of 10 · Score ' + quiz.score;
    $('quiz-q').textContent = 'Where does this go: ' + item + '?';
    var opts = $('quiz-opts');
    opts.innerHTML = '';
    R.BINS[mode].forEach(function (b) {
      var btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.textContent = b.zh ? b.name + ' · ' + b.zh : b.name;
      btn.style.borderColor = b.color;
      btn.onclick = function () { answerQuiz(btn, b.key, item); };
      opts.appendChild(btn);
    });
    $('quiz-feedback').innerHTML = '';
    $('quiz-next').classList.add('hidden');
  }

  function answerQuiz(btn, picked, item) {
    if (quiz.answered) return;
    quiz.answered = true;
    var found = R.classifyLocal(item);
    var rule = found && found.primary;
    var correct = rule ? (mode === 'beijing' ? rule.b : rule.i) : null;
    var buttons = $('quiz-opts').querySelectorAll('.quiz-opt');
    buttons.forEach(function (b) { b.disabled = true; });
    var fb = $('quiz-feedback');
    if (picked === correct) {
      quiz.score++;
      btn.classList.add('correct');
      fb.innerHTML = '<b>Correct.</b> ' + (rule ? escapeHtml(R.whyFor(mode, rule)) : '');
    } else {
      btn.classList.add('wrong');
      buttons.forEach(function (b) {
        if (b.textContent.indexOf(correctName(correct)) === 0) b.classList.add('correct');
      });
      fb.innerHTML = '<b>Not quite — it goes in ' + escapeHtml(correctName(correct)) + '.</b> ' +
        (rule ? escapeHtml(R.whyFor(mode, rule)) : '');
    }
    $('quiz-progress').textContent = 'Question ' + (quiz.i + 1) + ' of 10 · Score ' + quiz.score;
    $('quiz-next').classList.remove('hidden');
  }

  function correctName(key) {
    var found = null;
    R.BINS[mode].forEach(function (b) { if (b.key === key) found = b; });
    return found ? found.name : key;
  }

  function nextQuiz() {
    quiz.i++;
    if (quiz.i >= quiz.items.length) {
      $('quiz-play').classList.add('hidden');
      var end = $('quiz-end');
      end.classList.remove('hidden');
      $('quiz-final').textContent = 'You scored ' + quiz.score + ' / 10.';
      $('quiz-final-note').textContent = quiz.score === 10
        ? 'Perfect — you sort better than most cities.'
        : quiz.score >= 7
          ? 'Solid work. Replay to catch the tricky ones.'
          : 'Tricky, right? The greasy and the tiny items are the ones that trip everyone up.';
    } else {
      showQuestion();
    }
  }

  function resetQuiz() {
    quiz.items = [];
    quiz.i = 0;
    quiz.score = 0;
    $('quiz-start').classList.remove('hidden');
    $('quiz-play').classList.add('hidden');
    $('quiz-end').classList.add('hidden');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- wire up ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderLegend();
    renderHistory();
    document.querySelectorAll('.mode-toggle button').forEach(function (btn) {
      btn.addEventListener('click', function () { setMode(btn.dataset.mode); });
    });
    $('sort-btn').addEventListener('click', function () { lookup($('item-input').value); });
    $('item-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') lookup($('item-input').value);
    });
    document.querySelectorAll('[data-item]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        $('item-input').value = chip.dataset.item;
        lookup(chip.dataset.item);
      });
    });
    $('history').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-q]');
      if (chip) {
        $('item-input').value = chip.dataset.q;
        lookup(chip.dataset.q);
      }
    });
    $('quiz-start-btn').addEventListener('click', startQuiz);
    $('quiz-next').addEventListener('click', nextQuiz);
    $('quiz-again').addEventListener('click', startQuiz);
  });
})();
