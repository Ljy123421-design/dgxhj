const words = [
  { urdu: "محبت", roman: "Mohabbat", english: "Love", type: "اسم", meaning: "پیار، رغبت اور دل کی گہرائی سے وابستگی", example: "محبت سے کیا ہوا کام ہمیشہ خوبصورت ہوتا ہے۔" },
  { urdu: "آزادی", roman: "Azadi", english: "Freedom", type: "اسم", meaning: "قید، پابندی یا غلبے سے نجات", example: "آزادی ایک قیمتی نعمت ہے۔" },
  { urdu: "دوست", roman: "Dost", english: "Friend", type: "اسم", meaning: "ایسا شخص جو رفیق، مددگار اور ہم درد ہو", example: "اچھا دوست مصیبت میں کام آتا ہے۔" },
  { urdu: "خوشی", roman: "Khushi", english: "Happiness", type: "اسم", meaning: "دل کی خوشگوار اور مسرت آمیز حالت", example: "سادگی میں ہی سچی خوشی ہے۔" },
  { urdu: "کتاب", roman: "Kitab", english: "Book", type: "اسم", meaning: "مطالعہ کے لیے لکھی ہوئی صفحات کی مجموعہ", example: "کتاب علم کا بہترین وسیلہ ہے۔" },
  { urdu: "روشن", roman: "Roshan", english: "Bright", type: "صفت", meaning: "چمک دار، نورانی یا روشن", example: "صبح کی دھوپ بہت روشن تھی۔" },
  { urdu: "سفر", roman: "Safar", english: "Journey", type: "اسم", meaning: "ایک جگہ سے دوسری جگہ جانے کا عمل", example: "یہ سفر یادگار رہا۔" },
  { urdu: "امید", roman: "Umeed", english: "Hope", type: "اسم", meaning: "کسی اچھے نتیجے یا حصول کا یقین یا خواہش", example: "امید ہی زندگی کا سہارا ہے۔" },
  { urdu: "شاداب", roman: "Shadab", english: "Flourishing", type: "صفت", meaning: "سرسبز، تازہ اور خوشحال", example: "شہر کا باغ بہت شاداب تھا۔" },
  { urdu: "سکون", roman: "Sukoon", english: "Peace", type: "اسم", meaning: "پرسکون، بے فکری اور قلبی آرام کی حالت", example: "پرندوں کی آواز سے سکون ملتا ہے۔" },
  { urdu: "شکر", roman: "Shukr", english: "Gratitude", type: "اسم", meaning: "احسان یا نعمت کا اعتراف اور شکریہ", example: "ہر نعمت کے لیے شکر ادا کرنا چاہیے۔" },
  { urdu: "دنیا", roman: "Duniya", english: "World", type: "اسم", meaning: "زمین، انسان اور اس کے آس پاس کا کائناتی حصہ", example: "دنیا تبدیلی کا نام ہے۔" }
];

const card = document.querySelector("#wordCard");
const popularList = document.querySelector("#popularList");
const searchInput = document.querySelector("#searchInput");
const searchOverlay = document.querySelector("#searchOverlay");
const searchResults = document.querySelector("#searchResults");
let currentWord = words[0];

function renderWord(word) {
  currentWord = word;
  card.innerHTML = `
    <div class="word-display">
      <h3>${word.urdu}</h3>
      <span>${word.roman}</span>
    </div>
    <div class="word-details">
      <button class="pronunciation" type="button" aria-label="${word.urdu} سنیں" title="سنیں">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5-1.5a7 7 0 0 1 0 9M18.7 5.3a10 10 0 0 1 0 13.4"/></svg>
      </button>
      <span class="type">${word.type}</span>
      <p class="meaning">${word.english}</p>
      <p class="definition">${word.meaning}</p>
      <p class="example">“${word.example}”</p>
    </div>`;

  card.querySelector(".pronunciation").addEventListener("click", () => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word.urdu);
    utterance.lang = "ur-PK";
    speechSynthesis.speak(utterance);
  });
}

function renderPopular() {
  popularList.innerHTML = words.slice(1, 7).map((word, index) => `
    <button class="popular-item" type="button" data-index="${words.indexOf(word)}">
      <small>${String(index + 1).padStart(2, "0")}</small>
      <div>
        <strong>${word.urdu}</strong>
        <span>${word.roman} · ${word.english}</span>
      </div>
    </button>`).join("");

  popularList.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      renderWord(words[Number(button.dataset.index)]);
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
}

function openResults(query = "") {
  const normalized = query.trim().toLowerCase();
  const matches = normalized
    ? words.filter(word =>
        word.urdu.includes(query.trim()) ||
        word.roman.toLowerCase().includes(normalized) ||
        word.english.toLowerCase().includes(normalized) ||
        word.meaning.includes(query.trim()))
    : words.slice(0, 6);

  searchResults.innerHTML = matches.length
    ? matches.map(word => `
        <button class="result-item" type="button" data-word="${word.urdu}">
          <strong>${word.urdu}</strong>
          <span>${word.roman} · ${word.english}</span>
        </button>`).join("")
    : `<p class="empty-result">کوئی لفظ نہیں ملا</p>`;

  searchOverlay.hidden = false;
  searchResults.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      const word = words.find(item => item.urdu === button.dataset.word);
      renderWord(word);
      closeResults();
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
}

function closeResults() {
  searchOverlay.hidden = true;
  searchInput.blur();
}

document.querySelector("#searchForm").addEventListener("submit", event => {
  event.preventDefault();
  openResults(searchInput.value);
});

searchInput.addEventListener("input", () => {
  if (searchInput.value.trim()) {
    openResults(searchInput.value);
  } else {
    closeResults();
  }
});

document.querySelector("#closeSearch").addEventListener("click", closeResults);
searchOverlay.addEventListener("click", event => {
  if (event.target === searchOverlay) closeResults();
});

document.querySelector("#randomWord").addEventListener("click", () => {
  const next = words[Math.floor(Math.random() * words.length)];
  renderWord(next);
});

document.querySelector("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape") closeResults();
});

renderWord(currentWord);
renderPopular();
