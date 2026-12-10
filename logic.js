// 診断ロジック（ブラウザとシミュレーションの両方から使う共通部品）
// 方針: 一致した答えが珍しいほど高得点（珍しさで重み付け）。
// 点数・順位は画面に出さない。内部の並び順だけに使う。
(function (global) {
  function rarityWeights(config) {
    // 各設問・各選択肢を「何人のメンバーが選んでいるか」数え、珍しさを重みに変換
    return config.questions.map(function (q, qi) {
      return q.options.map(function (_, oi) {
        var count = config.members.filter(function (m) { return m.answers[qi] === oi; }).length;
        return count; // 一致者数。スコア計算時に (人数 - 一致者数 + 1) を加点
      });
    });
  }

  function diagnose(config, answers, rng) {
    rng = rng || Math.random;
    var counts = rarityWeights(config);
    var scored = config.members.map(function (m, mi) {
      var score = 0;
      var commons = [];
      answers.forEach(function (a, qi) {
        if (a === m.answers[qi]) {
          score += config.members.length - counts[qi][a] + 1;
          commons.push(config.questions[qi].common);
        }
      });
      return { member: m, index: mi, score: score, commons: commons, jitter: rng() };
    });
    // 同点はランダム（jitter）で並びを変える。点数そのものは外に出さない。
    scored.sort(function (x, y) { return (y.score - x.score) || (y.jitter - x.jitter); });
    var main = scored.slice(0, 2).map(function (s) {
      return { name: s.member.name, feature: s.member.feature, intro: s.member.intro, photo: s.member.photo || "", commons: s.commons.slice(0, 3) };
    });
    // 他のメンバーも「その他」にせず、一人ひとり同じ重みで紹介する（順番はランダム）
    var others = scored.slice(2).map(function (s) {
      return { name: s.member.name, feature: s.member.feature, intro: s.member.intro, photo: s.member.photo || "" };
    });
    others.sort(function () { return rng() - 0.5; });
    return { main: main, others: others };
  }

  var api = { diagnose: diagnose, rarityWeights: rarityWeights };
  if (typeof module !== "undefined") module.exports = api;
  global.DiagnosisLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
