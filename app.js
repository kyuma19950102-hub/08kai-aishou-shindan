// 画面の動き（プログラム本体）: 内容は config.js から読むだけ
(function () {
  var answers = [];
  var current = 0;
  var lastResult = null;

  function show(id) {
    ["screen-start", "screen-question", "screen-loading", "screen-result"].forEach(function (s) {
      document.getElementById(s).classList.toggle("hidden", s !== id);
    });
  }

  // 最後の質問のあと、少しだけ「診断中」の間を置いてから結果を出す（UX決定 2026-12-10）
  function finishQuestions() {
    show("screen-loading");
    setTimeout(renderResult, 1200);
  }

  function renderQuestion() {
    var q = CONFIG.questions[current];
    document.getElementById("progress-bar").style.width = (current / CONFIG.questions.length * 100) + "%";
    document.getElementById("progress-text").textContent = (current + 1) + " / " + CONFIG.questions.length;
    document.getElementById("question-text").textContent = q.text;
    var box = document.getElementById("options");
    box.innerHTML = "";
    q.options.forEach(function (opt, oi) {
      var b = document.createElement("button");
      b.textContent = opt;
      b.onclick = function () {
        answers[current] = oi;
        current++;
        if (current < CONFIG.questions.length) renderQuestion(); else finishQuestions();
      };
      box.appendChild(b);
    });
    // 「もどる」: 1つ前の質問に戻れる（UX決定 2026-12-10）。最初の質問では出さない
    var back = document.getElementById("btn-back");
    back.classList.toggle("hidden", current === 0);
    back.onclick = function () {
      if (current > 0) { current--; renderQuestion(); }
    };
  }

  function memberCard(m, isMain) {
    var div = document.createElement("div");
    div.className = "member-card" + (isMain ? " main" : "");
    var html = '<div class="member-head"><div class="avatar"></div><div><div class="name"></div><div class="feature"></div></div></div><div class="intro"></div>';
    if (isMain && m.commons && m.commons.length) {
      html += "<ul>" + m.commons.map(function (c) { return "<li></li>"; }).join("") + "</ul>";
    }
    div.innerHTML = html;
    var avatar = div.querySelector(".avatar");
    if (m.photo) {
      var img = document.createElement("img");
      img.src = m.photo; img.alt = m.name;
      avatar.appendChild(img);
    } else {
      avatar.textContent = m.name.charAt(0); // 写真が入るまでは名前の頭文字
    }
    div.querySelector(".name").textContent = m.name;
    div.querySelector(".feature").textContent = m.feature;
    div.querySelector(".intro").textContent = m.intro;
    if (isMain && m.commons) {
      div.querySelectorAll("li").forEach(function (li, i) { li.textContent = m.commons[i]; });
    }
    return div;
  }

  function renderResult() {
    lastResult = DiagnosisLogic.diagnose(CONFIG, answers);
    var mainBox = document.getElementById("result-main");
    mainBox.innerHTML = "";
    lastResult.main.forEach(function (m) { mainBox.appendChild(memberCard(m, true)); });
    var othersBox = document.getElementById("result-others");
    othersBox.innerHTML = "";
    lastResult.others.forEach(function (m) { othersBox.appendChild(memberCard(m, false)); });
    show("screen-result");
  }

  function register() {
    var email = document.getElementById("email").value.trim();
    var status = document.getElementById("register-status");
    if (!email) { status.textContent = "メールアドレスを入力してください。"; return; }
    var payload = { email: email, answers: answers, main: lastResult.main.map(function (m) { return m.name; }), at: new Date().toISOString() };
    if (!CONFIG.endpoint) {
      // デモ動作: 送信先未設定の間は画面内だけで完了扱いにする
      status.textContent = "（デモ）登録を受け付けました。送信先は未設定です。";
      document.getElementById("thanks").classList.remove("hidden");
      return;
    }
    fetch(CONFIG.endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload) })
      .then(function () {
        status.textContent = "登録ありがとうございました。";
        document.getElementById("thanks").classList.remove("hidden");
      })
      .catch(function () { status.textContent = "送信できませんでした。もう一度お試しください。"; });
  }

  // 初期表示
  var t = CONFIG.texts;
  document.getElementById("title").textContent = t.title;
  document.getElementById("subtitle").textContent = t.subtitle;
  document.getElementById("meta").textContent = t.meta;
  document.getElementById("btn-start").textContent = t.startButton;
  document.getElementById("result-heading").textContent = t.resultHeading;
  document.getElementById("others-heading").textContent = t.othersHeading;
  document.getElementById("register-heading").textContent = t.registerHeading;
  document.getElementById("register-body").textContent = t.registerBody;
  document.getElementById("register-note").textContent = t.registerNote;
  document.getElementById("btn-register").textContent = t.registerButton;
  document.getElementById("thanks").textContent = t.thanks;
  document.getElementById("start-members-label").textContent = t.startMembersLabel;
  document.getElementById("start-note").textContent = t.startNote;
  document.getElementById("loading-text").textContent = t.loadingText;
  // スタート画面の顔マーク（写真が入れば写真、なければ頭文字）: 全員同じ扱い
  var strip = document.getElementById("start-members");
  CONFIG.members.forEach(function (m) {
    var d = document.createElement("div");
    d.className = "avatar";
    if (m.photo) {
      var img = document.createElement("img");
      img.src = m.photo; img.alt = m.name;
      d.appendChild(img);
    } else {
      d.textContent = m.name.charAt(0);
    }
    strip.appendChild(d);
  });
  document.getElementById("btn-start").onclick = function () { show("screen-question"); renderQuestion(); };
  document.getElementById("btn-register").onclick = register;
})();
