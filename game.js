'use strict';

// ===== NYEREMÉNYEK =====
const PRIZES = [
  { label: '100 Ft',        milestone: false },
  { label: '200 Ft',        milestone: false },
  { label: '300 Ft',        milestone: false },
  { label: '500 Ft',        milestone: false },
  { label: '1 000 Ft',      milestone: true  },
  { label: '2 000 Ft',      milestone: false },
  { label: '4 000 Ft',      milestone: false },
  { label: '8 000 Ft',      milestone: false },
  { label: '16 000 Ft',     milestone: false },
  { label: '32 000 Ft',     milestone: true  },
  { label: '64 000 Ft',     milestone: false },
  { label: '125 000 Ft',    milestone: false },
  { label: '250 000 Ft',    milestone: false },
  { label: '500 000 Ft',    milestone: false },
  { label: '1 000 000 Ft',  milestone: true  },
];

// ===== KÉRDÉSEK =====
// Minden kérdésnek van: text, answers[4], correct (0–3 index)
// Nehézség: az első 5 könnyű, 6–10 közepes, 11–15 nehéz
const ALL_QUESTIONS = [
  // --- KÖNNYŰ (1–5) ---
  {
    text: 'Melyik bolygó a Naprendszer legnagyobb bolygója?',
    answers: ['Mars', 'Szaturnusz', 'Jupiter', 'Neptunusz'],
    correct: 2
  },
  {
    text: 'Hány ország alkotja az Egyesült Királyságot?',
    answers: ['2', '3', '4', '5'],
    correct: 2
  },
  {
    text: 'Mi Magyarország fővárosa?',
    answers: ['Debrecen', 'Budapest', 'Miskolc', 'Győr'],
    correct: 1
  },
  {
    text: 'Melyik elem vegyjele az arany?',
    answers: ['Ag', 'Fe', 'Au', 'Cu'],
    correct: 2
  },
  {
    text: 'Hány oldala van egy kockának?',
    answers: ['4', '6', '8', '12'],
    correct: 1
  },

  // --- KÖNNYŰ-KÖZEPES (6–10) ---
  {
    text: 'Melyik évben tört ki az első világháború?',
    answers: ['1912', '1914', '1916', '1918'],
    correct: 1
  },
  {
    text: 'Ki írta a „Bűn és bűnhődés" regényt?',
    answers: ['Tolsztoj', 'Gogol', 'Dosztojevszkij', 'Turgenyev'],
    correct: 2
  },
  {
    text: 'Melyik a világ leghosszabb folyója?',
    answers: ['Amazonas', 'Jangce', 'Misszipi', 'Nílus'],
    correct: 3
  },
  {
    text: 'Mi a fény sebessége vákuumban (közelítőleg)?',
    answers: ['200 000 km/s', '300 000 km/s', '400 000 km/s', '150 000 km/s'],
    correct: 1
  },
  {
    text: 'Melyik kontinensen található az Amazonas őserdő?',
    answers: ['Afrika', 'Ázsia', 'Dél-Amerika', 'Ausztrália'],
    correct: 2
  },

  // --- KÖZEPES-NEHÉZ (11–15) ---
  {
    text: 'Melyik évben hajtott végre holdra szállást az Apollo 11?',
    answers: ['1967', '1968', '1969', '1970'],
    correct: 2
  },
  {
    text: 'Ki festette a Sixtus-kápolna mennyezetét?',
    answers: ['Leonardo da Vinci', 'Raffaello', 'Michelangelo', 'Botticelli'],
    correct: 2
  },
  {
    text: 'Mi az emberi test leghosszabb csontja?',
    answers: ['Sípcsonт', 'Combcsont', 'Felkarcsont', 'Gerinc'],
    correct: 1
  },
  {
    text: 'Melyik elem alkotja a gyémántot?',
    answers: ['Szilícium', 'Szén', 'Alumínium', 'Oxigén'],
    correct: 1
  },
  {
    text: 'Mi Japán legmagasabb hegyének neve?',
    answers: ['Fuji-san', 'Hokkaido', 'Shirane', 'Tateyama'],
    correct: 0
  },

  // TARTALÉK kérdések (véletlenszerű kiválasztáshoz ha szükséges)
  {
    text: 'Hány méter egy mérföld?',
    answers: ['1 609', '1 852', '1 000', '2 000'],
    correct: 0
  },
  {
    text: 'Melyik országban találhatók a piramisok?',
    answers: ['Irak', 'Szudán', 'Egyiptom', 'Líbia'],
    correct: 2
  },
  {
    text: 'Ki volt az első ember az Északi-sarkon?',
    answers: ['Roald Amundsen', 'Robert Peary', 'Ernest Shackleton', 'Richard Byrd'],
    correct: 1
  },
  {
    text: 'Melyik hangszer a „király hangszere"?',
    answers: ['Hegedű', 'Zongora', 'Orgona', 'Hárfa'],
    correct: 2
  },
  {
    text: 'Mi az atmoszféra leggyakoribb gáza?',
    answers: ['Oxigén', 'Széndioxid', 'Nitrogén', 'Argon'],
    correct: 2
  },
];

// ===== ÁLLAPOT =====
let state = {};

function initState() {
  state = {
    questions: selectQuestions(),
    current: 0,
    lifelines: { '5050': true, phone: true, audience: true },
    locked: false,
    safeHaven: 0,  // a legutóbbi mérföldkő index
  };
}

function selectQuestions() {
  // Az első 15 kérdés sorrendben, ha van elég; különben véletlenszerűen töltünk be
  const pool = [...ALL_QUESTIONS];
  // Vesszük az első 15-öt (megőrizzük a nehézségi fokozatot)
  return pool.slice(0, 15);
}

// ===== DOM REFERENCIÁK =====
const screens     = document.querySelectorAll('.screen');
const qNumber     = document.getElementById('question-number');
const qText       = document.getElementById('question-text');
const answerBtns  = document.querySelectorAll('.answer-btn');
const prizeList   = document.getElementById('prize-list');
const ll5050      = document.getElementById('ll-5050');
const llPhone     = document.getElementById('ll-phone');
const llAudience  = document.getElementById('ll-audience');

// ===== NAVIGÁCIÓ =====
function showScreen(id) {
  screens.forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ===== NYEREMÉNY LISTA FELÉPÍTÉSE =====
function buildPrizeList() {
  prizeList.innerHTML = '';
  PRIZES.forEach((p, i) => {
    const li = document.createElement('li');
    if (p.milestone) li.classList.add('milestone');
    li.id = `prize-${i}`;
    li.innerHTML = `<span class="step-num">${i + 1}.</span><span class="step-prize">${p.label}</span>`;
    prizeList.appendChild(li);
  });
}

function updatePrizeList() {
  PRIZES.forEach((_, i) => {
    const li = document.getElementById(`prize-${i}`);
    li.classList.remove('current', 'done');
    if (i < state.current) li.classList.add('done');
    if (i === state.current) li.classList.add('current');
  });
}

// ===== KÉRDÉS MEGJELENÍTÉSE =====
function renderQuestion() {
  const q = state.questions[state.current];
  qNumber.textContent = `${state.current + 1}. kérdés`;
  qText.textContent   = q.text;

  answerBtns.forEach((btn, i) => {
    btn.className    = 'answer-btn';
    btn.disabled     = false;
    btn.querySelector('.answer-text').textContent = q.answers[i];
    btn.style.display = '';
  });

  // Segítségek gombok állapota
  ll5050.disabled   = !state.lifelines['5050'];
  llPhone.disabled  = !state.lifelines.phone;
  llAudience.disabled = !state.lifelines.audience;

  // Panelek elrejtése
  closePanel('phone-panel');
  closePanel('audience-panel');

  state.locked = false;
  updatePrizeList();
}

// ===== VÁLASZ KEZELÉSE =====
function handleAnswer(index) {
  if (state.locked) return;
  const btn = answerBtns[index];
  if (btn.classList.contains('hidden-answer')) return;

  state.locked = true;
  btn.classList.add('selected');

  // Mérföldkő frissítés
  const correct = state.questions[state.current].correct;
  const milestone = PRIZES[state.current].milestone;

  setTimeout(() => {
    if (index === correct) {
      btn.classList.remove('selected');
      btn.classList.add('correct');

      if (milestone) state.safeHaven = state.current + 1;

      setTimeout(() => {
        state.current++;
        if (state.current >= PRIZES.length) {
          showResult('win');
        } else {
          renderQuestion();
        }
      }, 1400);
    } else {
      btn.classList.remove('selected');
      btn.classList.add('wrong');
      // Helyes választ megmutatjuk
      answerBtns[correct].classList.add('correct');

      setTimeout(() => {
        showResult('lose', index);
      }, 1800);
    }
  }, 900);
}

// ===== EREDMÉNY KÉPERNYŐ =====
function showResult(type, wrongIndex) {
  const icon   = document.getElementById('result-icon');
  const title  = document.getElementById('result-title');
  const prize  = document.getElementById('result-prize');
  const corEl  = document.getElementById('result-correct');

  if (type === 'win') {
    icon.textContent  = '🏆';
    title.textContent = 'Gratulálok! Milliomos lett!';
    prize.textContent = '1 000 000 Ft';
    corEl.classList.add('hidden');
  } else {
    const safePrize = state.safeHaven > 0 ? PRIZES[state.safeHaven - 1].label : '0 Ft';
    icon.textContent  = '😔';
    title.textContent = 'Sajnos ez nem volt helyes...';
    prize.textContent = `Nyeremény: ${safePrize}`;
    const q = state.questions[state.current];
    corEl.textContent = `A helyes válasz: ${q.answers[q.correct]}`;
    corEl.classList.remove('hidden');
  }

  showScreen('screen-result');
}

// ===== SEGÍTSÉGEK =====
function use5050() {
  if (!state.lifelines['5050'] || state.locked) return;
  state.lifelines['5050'] = false;
  ll5050.disabled = true;

  const q       = state.questions[state.current];
  const correct = q.correct;

  // Két véletlenszerű hibás válasz kiválasztása az eltüntetéshez
  const wrong = [];
  for (let i = 0; i < 4; i++) {
    if (i !== correct) wrong.push(i);
  }
  // Véletlenszerűen kivesszük az egyiket (marad egy hibás és a helyes)
  shuffle(wrong);
  const toHide = wrong.slice(0, 2);

  toHide.forEach(i => {
    answerBtns[i].classList.add('hidden-answer');
    answerBtns[i].querySelector('.answer-text').textContent = '';
    answerBtns[i].disabled = true;
  });
}

function usePhone() {
  if (!state.lifelines.phone || state.locked) return;
  state.lifelines.phone = false;
  llPhone.disabled = true;

  const q       = state.questions[state.current];
  const correct = q.correct;
  const names   = ['Péter', 'Kovács Anna', 'Dr. Nagy János', 'Barátod, Balázs'];
  const name    = names[Math.floor(Math.random() * names.length)];

  // A barát 70–90% eséllyel mondja a helyes választ
  const confidence = Math.floor(Math.random() * 21) + 70;
  let guessIndex;
  if (Math.random() < 0.8) {
    guessIndex = correct;
  } else {
    const wrong = [0, 1, 2, 3].filter(i => i !== correct);
    guessIndex  = wrong[Math.floor(Math.random() * wrong.length)];
  }

  const letters = ['A', 'B', 'C', 'D'];
  document.getElementById('phone-text').textContent =
    `${name} szerint a válasz valószínűleg a(z) ${letters[guessIndex]} lehetőség: „${q.answers[guessIndex]}" – körülbelül ${confidence}%-os biztonsággal.`;

  document.getElementById('phone-panel').classList.remove('hidden');
}

function useAudience() {
  if (!state.lifelines.audience || state.locked) return;
  state.lifelines.audience = false;
  llAudience.disabled = true;

  const q       = state.questions[state.current];
  const correct = q.correct;

  // Reális szavazatelosztás generálása (helyes válasz kap legtöbbet)
  const votes   = generateAudienceVotes(correct);
  const letters = ['A', 'B', 'C', 'D'];

  const barsDiv = document.getElementById('audience-bars');
  barsDiv.innerHTML = '';
  const maxVote = Math.max(...votes);

  votes.forEach((v, i) => {
    const height = Math.round((v / maxVote) * 100);
    barsDiv.innerHTML += `
      <div class="bar-wrap">
        <span class="bar-pct">${v}%</span>
        <div class="bar" style="height:${height}px"></div>
        <span class="bar-label">${letters[i]}</span>
      </div>`;
  });

  document.getElementById('audience-panel').classList.remove('hidden');
}

function generateAudienceVotes(correct) {
  // A helyes kapja a legtöbbet (50–75%), a többi elosztja a maradékot
  const correctPct = Math.floor(Math.random() * 26) + 50;
  const rest       = 100 - correctPct;

  // Véletlen elosztás a maradék 3 választásra
  let others = randomSplit3(rest);
  const result = [0, 0, 0, 0];
  let j = 0;
  for (let i = 0; i < 4; i++) {
    if (i === correct) result[i] = correctPct;
    else result[i] = others[j++];
  }
  return result;
}

function randomSplit3(total) {
  let a = Math.floor(Math.random() * total);
  let b = Math.floor(Math.random() * (total - a));
  let c = total - a - b;
  const arr = [a, b, c];
  shuffle(arr);
  return arr;
}

function closePanel(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

// ===== SEGÉDEK =====
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ===== ESEMÉNYKEZELŐK =====
document.getElementById('btn-start').addEventListener('click', () => {
  initState();
  buildPrizeList();
  renderQuestion();
  showScreen('screen-game');
});

document.getElementById('btn-restart').addEventListener('click', () => {
  showScreen('screen-start');
});

answerBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    handleAnswer(parseInt(btn.dataset.index));
  });
});

ll5050.addEventListener('click', use5050);
llPhone.addEventListener('click', usePhone);
llAudience.addEventListener('click', useAudience);

// Billentyűzetes vezérlés (A/B/C/D)
document.addEventListener('keydown', e => {
  const map = { 'a': 0, 'b': 1, 'c': 2, 'd': 3, 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
  if (map[e.key] !== undefined && document.getElementById('screen-game').classList.contains('active')) {
    handleAnswer(map[e.key]);
  }
});
