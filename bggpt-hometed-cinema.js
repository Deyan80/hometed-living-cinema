/**
 * bggpt-hometed-cinema.js
 * Изолиран, нежен BgGPT асистент за страницата
 * „Кристиян Узунски & HomeTed Real Estates · Живо архитектурно кино“.
 *
 * Свързва се директно към активния Vercel маршрут https://bggpt-api.vercel.app/api/more
 * без да променя или засяга файловете на bggpt-api или другите проекти на Deyan80.
 */
(function () {
  "use strict";

  const API_URL = "https://bggpt-api.vercel.app/api/more";

  const QUICK_PROMPTS = [
    "Кой е Кристиян Узунски?",
    "Какви услуги предлага HomeTed?",
    "На коя страница съм в момента?",
    "Как да се свържа с агенцията?"
  ];

  const TEAM_LIST =
    "Вероника Илиева (мениджър офис), Ренета Кръстева (старши брокер), Даниел Митковски (ново строителство), " +
    "Дарина Мандур (луксозни имоти), Милен Иванов (къщи и семейни домове), Евгени Иванов, Никол Карастоянова, " +
    "Виктор Велчев, Кристина Димитрова (младши брокер) и Иван Иванов.";

  const LOCAL_KB = [
    {
      keys: ["коя страница", "къде съм", "този сайт", "тази страница", "какво е това", "сцени", "видео"],
      reply:
        "В момента си на „Кристиян Узунски & HomeTed Real Estates · Живо архитектурно кино“ (deyan80.github.io/hometed-living-cinema) — ултрамодерна анимирана страница, създадена от Деян Динев. Тя представя 6 реални кадъра, съживени в безшевни видеа: 01 Основателят, 02 Пътят и философията, 03 Признание на сцената, 04 Екипът на HomeTed, 05 Архитектура и услуги и 06 TedBuild и контакти."
    },
    {
      keys: ["крист", "узунски", "основател", "управител", "шеф", "собственик", "роман", "враца"],
      reply:
        "Кристиян Узунски е основател и управител на HomeTed Real Estates и TedBuild. Роден е в град Роман, завършил е строителен техникум във Враца и икономика в Свищов, работил е 3 години като технически ръководител на строежи, а от 2015 г. е в сферата на недвижимите имоти в София с над 1000 сделки и 50 000+ последователи. Негово мото: „Домът не е квадратура.“"
    },
    {
      keys: ["услуг", "продаж", "наем", "оценк", "кредит", "tedbuild", "ремонт", "интериор", "7 дни", "седем дни"],
      reply:
        "HomeTed Real Estates предлага пълно съдействие при покупка, продажба и отдаване под наем, безплатна реална пазарна оценка („Продай имота си за седем дни!“), кредитно посредничество (вкл. 100% финансиране), а чрез TedBuild — ремонти, интериор и ремонт преди продажба с отложено плащане."
    },
    {
      keys: ["екип", "брокер", "агент", "вероника", "ренета", "даниел", "дарина", "милен", "евгени", "никол", "виктор", "кристина", "иван"],
      reply:
        "Екипът на HomeTed Real Estates включва 10 доказани брокери, водени от Кристиян Узунски: " + TEAM_LIST
    },
    {
      keys: ["контакт", "свържа", "телефон", "имейл", "адрес", "офис", "сайт", "home-ted"],
      reply:
        "С HomeTed Real Estates можеш да се свържеш на тел. +359 89 6166 717, имейл hometedoffice@gmail.com или на https://home-ted.com/. Офиси в София: Офис Надежда (ж.к. Връбница 2, бл. 638Б) и Офис НДК (бул. „Патриарх Евтимий“ 48)."
    },
    {
      keys: ["hometed", "хоумтед", "агенци", "мисия", "принцип", "мото"],
      reply:
        "HomeTed Real Estates е агенция за недвижими имоти в София с над 10 години опит, 1000+ успешни сделки и мото „Ние не продаваме имоти. Ние създаваме домове!“. Изградена е върху три принципа: Професионализъм. Лоялност. Резултати."
    }
  ];

  function localFallback(text) {
    const q = String(text || "").toLowerCase();
    for (let i = 0; i < LOCAL_KB.length; i += 1) {
      if (LOCAL_KB[i].keys.some((k) => q.includes(k))) return LOCAL_KB[i].reply;
    }
    return "Мога да ти разкажа за Кристиян Узунски, за агенция HomeTed Real Estates и TedBuild, за 10-те брокери в екипа, за услугите и офисите в София или за 6-те живи видео сцени на тази страница.";
  }

  function buildContextMessages(sceneName) {
    const cur = sceneName ? " Текуща сцена на посетителя: " + sceneName + "." : "";
    return [
      {
        role: "user",
        content:
          "Контекст: Ти си BgGPT асистент на страницата „Кристиян Узунски & HomeTed Real Estates · Живо архитектурно кино“ " +
          "(https://deyan80.github.io/hometed-living-cinema/), създадена от Деян Динев." +
          cur +
          " 6 анимирани видео сцени: 01 Основателят, 02 Пътят и философията, 03 Признание на сцената, 04 Екипът на HomeTed, 05 Архитектура и услуги, 06 TedBuild и контакти. " +
          "Кристиян Узунски е основател и управител на HomeTed Real Estates и TedBuild (роден в Роман, строителен техникум Враца, икономика Свищов, от 2015 г. в София, 1000+ сделки, мото „Домът не е квадратура“)."
      },
      {
        role: "assistant",
        content:
          "Разбрано! Аз съм BgGPT асистентът на страницата „Кристиян Узунски & HomeTed Real Estates · Живо архитектурно кино“. " +
          "HomeTed Real Estates (https://home-ted.com/) има мото „Ние не продаваме имоти. Ние създаваме домове!“, принципи Професионализъм. Лоялност. Резултати. " +
          "Услуги: покупка, продажба („Продай имота си за седем дни!“), наем, безплатна оценка, кредитно посредничество (до 100% финансиране), TedBuild ремонти и интериор с отложено плащане. " +
          "Контакти: +359 89 6166 717, hometedoffice@gmail.com, София — Офис Надежда (ж.к. Връбница 2, бл. 638Б) и Офис НДК (бул. Патриарх Евтимий 48). Екип: " +
          TEAM_LIST
      }
    ];
  }

  function initBgGptHomeTedCinema(opts) {
    opts = opts || {};
    const getSceneName = typeof opts.getSceneName === "function" ? opts.getSceneName : function () { return "01 · Основателят"; };

    const orbBtn = document.getElementById("bggpt-orb");
    const drawer = document.getElementById("bggpt-drawer");
    const closeBtn = document.getElementById("bggpt-close");
    const logEl = document.getElementById("bggpt-log");
    const chipsEl = document.getElementById("bggpt-chips");
    const formEl = document.getElementById("bggpt-form");
    const inputEl = document.getElementById("bggpt-input");
    const sendBtn = document.getElementById("bggpt-send");

    if (!orbBtn || !drawer || !logEl || !formEl || !inputEl) return;

    const history = [];
    let busy = false;

    function toggleDrawer(force) {
      const next = typeof force === "boolean" ? force : !drawer.classList.contains("open");
      drawer.classList.toggle("open", next);
      orbBtn.setAttribute("aria-expanded", String(next));
      if (next) setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 160);
    }

    function appendMessage(role, text, badge) {
      const div = document.createElement("div");
      div.className = "bg-msg " + role;
      const p = document.createElement("p");
      p.textContent = text;
      div.appendChild(p);
      if (badge) {
        const sm = document.createElement("small");
        sm.textContent = badge;
        div.appendChild(sm);
      }
      logEl.appendChild(div);
      logEl.scrollTop = logEl.scrollHeight;
      return div;
    }

    function renderChips(items) {
      if (!chipsEl) return;
      chipsEl.innerHTML = "";
      items.slice(0, 4).forEach(function (label) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bg-chip";
        btn.textContent = label;
        btn.addEventListener("click", function () { ask(label); });
        chipsEl.appendChild(btn);
      });
    }

    async function ask(rawText) {
      const text = String(rawText || "").trim();
      if (!text || busy) return;
      busy = true;
      if (sendBtn) sendBtn.disabled = true;
      inputEl.value = "";
      appendMessage("user", text);

      const typingEl = document.createElement("div");
      typingEl.className = "bg-msg ai typing";
      typingEl.innerHTML = "<span></span><span></span><span></span>";
      logEl.appendChild(typingEl);
      logEl.scrollTop = logEl.scrollHeight;

      const sceneCtx = getSceneName();
      history.push({ role: "user", content: text.slice(0, 500) });

      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, 28000);

      try {
        const payload = {
          project: "hometed-living-cinema",
          zone: sceneCtx,
          messages: buildContextMessages(sceneCtx).concat(history.slice(-6))
        };
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        const data = await res.json().catch(function () { return {}; });
        if (!res.ok || !data.reply) throw new Error("HTTP " + res.status);
        typingEl.remove();
        appendMessage("ai", data.reply, "BgGPT · " + sceneCtx);
        history.push({ role: "assistant", content: data.reply });
      } catch (_err) {
        typingEl.remove();
        history.pop();
        appendMessage("ai", localFallback(text), "BgGPT · локален отговор от страницата");
      } finally {
        clearTimeout(timer);
        busy = false;
        if (sendBtn) sendBtn.disabled = false;
      }
    }

    orbBtn.addEventListener("click", function () { toggleDrawer(); });
    if (closeBtn) closeBtn.addEventListener("click", function () { toggleDrawer(false); });
    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      ask(inputEl.value);
    });

    renderChips(QUICK_PROMPTS);
    window.HomeTedCinemaBgGPT = {
      open: function () { toggleDrawer(true); },
      close: function () { toggleDrawer(false); },
      ask: ask
    };
  }

  window.initBgGptHomeTedCinema = initBgGptHomeTedCinema;
})();
