const sourceText = document.querySelector("#sourceText");
const resultText = document.querySelector("#resultText");
const translateButton = document.querySelector("#translateButton");
const statusMessage = document.querySelector("#translationStatus");
const characterCount = document.querySelector("#characterCount");
const sourceLanguage = document.querySelector("#sourceLanguage");
const targetLanguage = document.querySelector("#targetLanguage");
const sourceLabel = document.querySelector("#sourceLabel");
const resultLabel = document.querySelector("#resultLabel");

let direction = "ur-zh";
let activeController;

const languagePairs = {
  "ur-zh": {
    source: "乌尔都语",
    target: "中文（简体）",
    inputLabel: "输入乌尔都语",
    resultLabel: "中文翻译",
    inputPlaceholder: "یہاں اردو لکھیں…",
    resultPlaceholder: "译文会显示在这里",
    inputDirection: "rtl",
    outputDirection: "ltr",
    pair: "ur|zh-CN",
    speechLanguage: "ur-PK"
  },
  "zh-ur": {
    source: "中文（简体）",
    target: "乌尔都语",
    inputLabel: "输入中文",
    resultLabel: "乌尔都语翻译",
    inputPlaceholder: "请在这里输入中文…",
    resultPlaceholder: "ترجمہ یہاں ظاہر ہوگا",
    inputDirection: "ltr",
    outputDirection: "rtl",
    pair: "zh-CN|ur",
    speechLanguage: "zh-CN"
  }
};

function updateLanguageLabels() {
  const pair = languagePairs[direction];
  sourceLanguage.textContent = pair.source;
  targetLanguage.textContent = pair.target;
  sourceLabel.textContent = pair.inputLabel;
  resultLabel.textContent = pair.resultLabel;
  sourceText.placeholder = pair.inputPlaceholder;
  resultText.placeholder = pair.resultPlaceholder;
  sourceText.dir = pair.inputDirection;
  resultText.dir = pair.outputDirection;
  document.documentElement.lang = direction === "ur-zh" ? "ur" : "zh-CN";
  document.documentElement.dir = "ltr";
  sourceText.lang = direction === "ur-zh" ? "ur" : "zh-CN";
  resultText.lang = direction === "ur-zh" ? "zh-CN" : "ur";
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("is-error", isError);
}

function setLoading(isLoading) {
  translateButton.disabled = isLoading || !sourceText.value.trim();
  translateButton.classList.toggle("is-loading", isLoading);
  translateButton.querySelector("span").textContent = isLoading ? "正在翻译…" : "开始翻译";
}

sourceText.addEventListener("input", () => {
  characterCount.textContent = `${sourceText.value.length} / 450`;
  translateButton.disabled = !sourceText.value.trim();
  setStatus("译文将在此显示");
});

document.querySelector("#swapLanguages").addEventListener("click", () => {
  activeController?.abort();
  direction = direction === "ur-zh" ? "zh-ur" : "ur-zh";
  [sourceText.value, resultText.value] = [resultText.value, sourceText.value];
  updateLanguageLabels();
  characterCount.textContent = `${sourceText.value.length} / 450`;
  translateButton.disabled = !sourceText.value.trim();
  setStatus(sourceText.value ? "语言已交换；点击“开始翻译”获取新译文" : "译文将在此显示");
});

document.querySelector("#clearText").addEventListener("click", () => {
  activeController?.abort();
  sourceText.value = "";
  resultText.value = "";
  characterCount.textContent = "0 / 450";
  translateButton.disabled = true;
  setStatus("译文将在此显示");
});

translateButton.addEventListener("click", async () => {
  const text = sourceText.value.trim();
  if (!text) return;

  activeController?.abort();
  activeController = new AbortController();
  const controller = activeController;
  setLoading(true);
  setStatus("正在连接翻译服务…");
  resultText.value = "";

  try {
    const pair = languagePairs[direction];
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", text);
    url.searchParams.set("langpair", pair.pair);

    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("network");

    const data = await response.json();
    if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
      if (String(data.responseDetails || "").toLowerCase().includes("quota")) {
        throw new Error("quota");
      }
      throw new Error("unavailable");
    }

    if (controller.signal.aborted) return;
    const decoded = new DOMParser().parseFromString(data.responseData.translatedText, "text/html").documentElement.textContent;
    resultText.value = decoded;
    setStatus("翻译完成");
  } catch (error) {
    if (error.name === "AbortError") return;
    if (error.message === "quota") {
      setStatus("免费翻译额度暂时用完，请稍后再试。", true);
    } else if (error.message === "unavailable") {
      setStatus("该内容暂时无法翻译，请换种表达再试。", true);
    } else {
      setStatus("连接翻译服务失败，请检查网络后重试。", true);
    }
  } finally {
    if (activeController === controller) {
      setLoading(false);
      activeController = undefined;
    }
  }
});

document.querySelector("#copyResult").addEventListener("click", async () => {
  if (!resultText.value) {
    setStatus("还没有可复制的译文", true);
    return;
  }
  try {
    await navigator.clipboard.writeText(resultText.value);
    setStatus("译文已复制");
  } catch {
    resultText.focus();
    resultText.select();
    setStatus("已选中译文，请长按复制");
  }
});

document.querySelector("#speakResult").addEventListener("click", () => {
  if (!resultText.value || !("speechSynthesis" in window)) {
    setStatus("当前浏览器无法朗读译文", true);
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(resultText.value);
  utterance.lang = direction === "ur-zh" ? "zh-CN" : "ur-PK";
  speechSynthesis.speak(utterance);
});

updateLanguageLabels();
