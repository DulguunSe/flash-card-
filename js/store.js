// Суралцагчийн ахицыг төхөөрөмж дээр (localStorage) хадгална.
// Лейтнерийн хайрцгийн арга: 0 = шинэ, 1–5 = хайрцаг. 3 ба түүнээс дээш = цээжилсэн.
const Store = (() => {
  const KEY = 'uye-tanih-v1';
  const blank = () => ({ cards: {}, words: {}, quizzes: [], streak: { day: '', count: 0 } });
  let state;
  try {
    state = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {
    state = blank();
  }
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* хадгалах боломжгүй */ }
  };
  const today = () => new Date().toISOString().slice(0, 10);

  function touchStreak() {
    const t = today();
    if (state.streak.day === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    state.streak.count = state.streak.day === y ? state.streak.count + 1 : 1;
    state.streak.day = t;
  }

  function card(id) {
    return state.cards[id] || { box: 0, seen: 0, ok: 0, bad: 0, t: 0 };
  }
  function setCard(id, patch) {
    state.cards[id] = Object.assign(card(id), patch, { t: Date.now() });
    touchStreak();
    save();
  }

  return {
    card,
    box: (id) => card(id).box,
    mastered: (id) => card(id).box >= 3,
    seen(id) { setCard(id, { seen: card(id).seen + 1 }); },
    know(id) { const c = card(id); setCard(id, { box: Math.min(5, c.box + 1) }); },
    again(id) { setCard(id, { box: 1 }); },
    answer(id, correct) {
      const c = card(id);
      setCard(id, correct ? { ok: c.ok + 1 } : { bad: c.bad + 1 });
    },
    word(id) { return state.words[id] || { ok: 0, bad: 0 }; },
    answerWord(id, correct) {
      const w = this.word(id);
      state.words[id] = correct ? { ...w, ok: w.ok + 1 } : { ...w, bad: w.bad + 1 };
      touchStreak();
      save();
    },
    addQuiz(type, label, score, total) {
      state.quizzes.unshift({ type, label, score, total, date: new Date().toISOString() });
      state.quizzes = state.quizzes.slice(0, 50);
      touchStreak();
      save();
    },
    get quizzes() { return state.quizzes; },
    get streak() {
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      return state.streak.day === today() || state.streak.day === y ? state.streak.count : 0;
    },
    reset() { state = blank(); save(); },
  };
})();
