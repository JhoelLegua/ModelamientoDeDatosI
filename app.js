(function () {
  const DATA = window.STUDY_DATA;
  const LABS = window.STUDY_LABS;
  const STORAGE_KEY = "estudio_miadas_m8_v1";

  const state = {
    view: "learn",
    sessionId: 1,
    labId: "lab-poly",
    glossCat: "Todos",
    glossQuery: "",
    practiceMode: "quiz",
    quizFilter: "all",
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    flashIndex: 0,
    flashFlipped: false,
    completed: [],
    theme: "light",
    redrawLab: null
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (Array.isArray(saved.completed)) state.completed = saved.completed;
      if (saved.theme === "dark" || saved.theme === "light") state.theme = saved.theme;
      if (saved.sessionId) state.sessionId = saved.sessionId;
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        completed: state.completed,
        theme: state.theme,
        sessionId: state.sessionId
      }));
    } catch (_) {}
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("theme-toggle").textContent =
      state.theme === "dark" ? "Modo claro" : "Modo oscuro";
    if (state.view === "labs" && typeof state.redrawLab === "function") {
      state.redrawLab();
    }
  }

  function updateProgress() {
    const done = state.completed.length;
    const total = DATA.sessions.length;
    document.getElementById("progress-label").textContent = `${done} / ${total} sesiones`;
    document.getElementById("progress-fill").style.width = `${(done / total) * 100}%`;
  }

  function renderSidebar() {
    const list = document.getElementById("session-list");
    list.innerHTML = "";
    DATA.sessions.forEach((s) => {
      const isDone = state.completed.includes(s.id);
      const isActive = state.view === "learn" && state.sessionId === s.id;
      const btn = document.createElement("button");
      btn.className = `session-item ${isDone ? "done" : ""} ${isActive ? "active" : ""}`;
      btn.innerHTML = `<span class="session-num">${isDone ? "✓" : s.id}</span><span>${s.shortTitle}</span>`;
      btn.addEventListener("click", () => {
        state.sessionId = s.id;
        switchView("learn");
        closeMobileSidebar();
      });
      list.appendChild(btn);
    });
    updateProgress();
  }

  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === viewName);
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("hidden", v.id !== `view-${viewName}`);
    });
    renderSidebar();
    if (viewName === "learn") renderSession();
    else if (viewName === "labs") renderLabs();
    else if (viewName === "glossary") renderGlossary();
    else if (viewName === "practice") renderPractice();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================
  // VIEW 1: LEARN (SESIONES 1–9)
  // =========================================================
  function renderSession() {
    const s = DATA.sessions.find((x) => x.id === state.sessionId) || DATA.sessions[0];
    const isDone = state.completed.includes(s.id);
    const container = document.getElementById("view-learn");

    const formulaTokens = s.formula.parts.map((part, idx) => {
      if (part.op) return `<span class="formula-op">${part.op}</span>`;
      return `<button class="formula-token" data-fidx="${idx}">${part.sym}</button>`;
    }).join("");

    const firstTokenIdx = s.formula.parts.findIndex((p) => !p.op);

    const codeLines = s.code.map((item, idx) =>
      `<div class="code-line ${idx === 0 ? "active" : ""}" data-cidx="${idx}">` +
      `<span class="line-no">${idx + 1}</span><span>${escapeHtml(item.line)}</span></div>`
    ).join("");

    container.innerHTML = `
      <div class="session-hero">
        <div class="hero-top">
          <div>
            <span class="kicker">Sesión ${s.id} de ${DATA.sessions.length}</span>
            <h1>${s.title}</h1>
            <p class="lead" style="margin-bottom:0;">${s.subtitle}</p>
          </div>
          <div class="hero-actions">
            <button class="btn-primary" id="open-session-lab">Probar en el Laboratorio</button>
            <button class="btn-secondary ${isDone ? "completed" : ""}" id="toggle-done-btn">
              ${isDone ? "✓ Sesión dominada" : "Marcar como entendida"}
            </button>
          </div>
        </div>
      </div>

      <div class="card">
        <h2><span class="card-tag teal">Paso 1</span> Idea principal en palabras simples</h2>
        <div class="analogy-box">${s.analogy}</div>
      </div>

      <div class="card">
        <h2><span class="card-tag">Paso 2</span> Piezas clave que debes distinguir</h2>
        <div class="concept-grid">
          ${s.concepts.map((c) => `
            <div class="concept-tile">
              <h4>${c.title}</h4>
              <p>${c.text}</p>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="card">
        <h2><span class="card-tag amber">Paso 3</span> Fórmula sin miedo (haz clic en cada pieza)</h2>
        <p style="margin:0 0 10px; font-size:13.5px; color:var(--text-soft);">${s.formula.title}</p>
        <div class="formula-display" id="formula-display">${formulaTokens}</div>
        <div class="formula-explain" id="formula-explain"></div>
        <div class="formula-example"><strong>Ejemplo numérico:</strong> ${s.formula.example}</div>
      </div>

      <div class="card">
        <h2><span class="card-tag">Paso 4</span> Código línea por línea (haz clic en cualquier línea)</h2>
        <div class="code-explorer">
          <div class="code-pane" id="code-pane">${codeLines}</div>
          <div class="code-explain-pane" id="code-explain-pane"></div>
        </div>
      </div>

      <div class="card">
        <h2><span class="card-tag rose">Paso 5</span> Errores típicos y preguntas trampa</h2>
        <div class="trap-list">
          ${s.traps.map((t) => `<div class="trap-item">${t}</div>`).join("")}
        </div>
      </div>

      <div class="session-nav-bottom">
        <button class="btn-secondary" id="prev-session" ${s.id === 1 ? "disabled" : ""}>← Sesión anterior</button>
        <button class="btn-primary" id="next-session">
          ${s.id < DATA.sessions.length ? `Siguiente: Sesión ${s.id + 1} →` : "Ir a Práctica y Quizzes →"}
        </button>
      </div>
    `;

    // Wire formula inspector
    function selectFormula(idx) {
      const part = s.formula.parts[idx];
      if (!part || part.op) return;
      container.querySelectorAll(".formula-token").forEach((el) => {
        el.classList.toggle("active", Number(el.dataset.fidx) === idx);
      });
      container.querySelector("#formula-explain").innerHTML =
        `<strong>${part.title}:</strong> ${part.desc}`;
    }
    container.querySelectorAll(".formula-token").forEach((el) => {
      el.addEventListener("click", () => selectFormula(Number(el.dataset.fidx)));
    });
    if (firstTokenIdx >= 0) selectFormula(firstTokenIdx);

    // Wire code explorer
    function selectCode(idx) {
      const item = s.code[idx];
      if (!item) return;
      container.querySelectorAll(".code-line").forEach((el) => {
        el.classList.toggle("active", Number(el.dataset.cidx) === idx);
      });
      container.querySelector("#code-explain-pane").innerHTML = `
        <h4>Línea ${idx + 1} · ${item.title}</h4>
        <p style="margin:0;">${item.desc}</p>
        <div class="code-what-if"><strong>¿Qué pasa si lo cambias o falta?</strong> ${item.whatIf}</div>
      `;
    }
    container.querySelectorAll(".code-line").forEach((el) => {
      el.addEventListener("click", () => selectCode(Number(el.dataset.cidx)));
    });
    selectCode(0);

    // Buttons
    container.querySelector("#open-session-lab").addEventListener("click", () => {
      state.labId = s.labId;
      switchView("labs");
    });
    container.querySelector("#toggle-done-btn").addEventListener("click", () => {
      if (state.completed.includes(s.id)) {
        state.completed = state.completed.filter((id) => id !== s.id);
      } else {
        state.completed.push(s.id);
      }
      saveState();
      renderSidebar();
      renderSession();
    });
    container.querySelector("#prev-session").addEventListener("click", () => {
      if (s.id > 1) { state.sessionId = s.id - 1; saveState(); renderSidebar(); renderSession(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
    container.querySelector("#next-session").addEventListener("click", () => {
      if (s.id < DATA.sessions.length) {
        state.sessionId = s.id + 1;
        saveState();
        renderSidebar();
        renderSession();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        switchView("practice");
      }
    });
  }

  // =========================================================
  // VIEW 2: LABS
  // =========================================================
  function renderLabs() {
    const tabs = document.getElementById("lab-tabs");
    const stage = document.getElementById("lab-stage");
    tabs.innerHTML = "";
    LABS.forEach((lab) => {
      const btn = document.createElement("button");
      btn.className = `lab-tab ${state.labId === lab.id ? "active" : ""}`;
      btn.textContent = lab.label;
      btn.addEventListener("click", () => {
        state.labId = lab.id;
        renderLabs();
      });
      tabs.appendChild(btn);
    });
    const current = LABS.find((l) => l.id === state.labId) || LABS[0];
    state.redrawLab = current.render(stage);
  }

  // =========================================================
  // VIEW 3: GLOSSARY
  // =========================================================
  function renderGlossary() {
    const cats = ["Todos", ...new Set(DATA.glossary.map((g) => g.cat))];
    const chips = document.getElementById("glossary-chips");
    chips.innerHTML = "";
    cats.forEach((cat) => {
      const btn = document.createElement("button");
      btn.className = `chip ${state.glossCat === cat ? "active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        state.glossCat = cat;
        renderGlossary();
      });
      chips.appendChild(btn);
    });

    const q = state.glossQuery.toLowerCase().trim();
    const filtered = DATA.glossary.filter((g) => {
      const catOk = state.glossCat === "Todos" || g.cat === state.glossCat;
      const txtOk = !q || g.term.toLowerCase().includes(q) || g.plain.toLowerCase().includes(q) || g.ex.toLowerCase().includes(q);
      return catOk && txtOk;
    });

    const grid = document.getElementById("glossary-grid");
    if (!filtered.length) {
      grid.innerHTML = `<p class="lead">No hay términos que coincidan con "${escapeHtml(state.glossQuery)}".</p>`;
      return;
    }
    grid.innerHTML = filtered.map((g) => `
      <div class="gloss-card">
        <div class="gloss-head">
          <span class="gloss-term">${escapeHtml(g.term)}</span>
          <span class="gloss-cat">${g.cat}</span>
        </div>
        <div class="gloss-plain">${g.plain}</div>
        <div class="gloss-ex">${g.ex}</div>
      </div>
    `).join("");
  }

  // =========================================================
  // VIEW 4: PRACTICE (QUIZ + FLASHCARDS)
  // =========================================================
  function renderPractice() {
    document.querySelectorAll(".pill-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.practice === state.practiceMode);
    });
    const body = document.getElementById("practice-body");
    if (state.practiceMode === "quiz") renderQuiz(body);
    else renderFlashcards(body);
  }

  function renderQuiz(body) {
    const pool = state.quizFilter === "all"
      ? DATA.quizzes
      : DATA.quizzes.filter((q) => q.s === Number(state.quizFilter));

    const filterRow = `
      <div class="chip-row" style="margin-bottom:14px;">
        <button class="chip ${state.quizFilter === "all" ? "active" : ""}" data-qf="all">Todas (${DATA.quizzes.length})</button>
        ${DATA.sessions.map((s) => `<button class="chip ${String(state.quizFilter) === String(s.id) ? "active" : ""}" data-qf="${s.id}">Sesión ${s.id}</button>`).join("")}
      </div>
    `;

    if (state.quizIndex >= pool.length) {
      const pct = Math.round((state.quizScore / pool.length) * 100);
      body.innerHTML = `
        ${filterRow}
        <div class="quiz-card" style="text-align:center;">
          <span class="kicker">Resultado final</span>
          <h2 style="justify-content:center; font-size:24px;">Acertaste ${state.quizScore} de ${pool.length} (${pct} %)</h2>
          <p class="lead">${pct >= 80 ? "Excelente dominio de los conceptos clave." : "Buen avance: repasa las sesiones donde dudaste y vuelve a intentarlo."}</p>
          <button class="btn-primary" id="quiz-restart">Volver a intentar</button>
        </div>
      `;
      wireQuizFilters(body);
      body.querySelector("#quiz-restart").addEventListener("click", () => {
        state.quizIndex = 0; state.quizScore = 0; state.quizAnswered = false;
        renderPractice();
      });
      return;
    }

    const q = pool[state.quizIndex];
    body.innerHTML = `
      ${filterRow}
      <div class="quiz-card">
        <div style="display:flex; justify-content:space-between; font-size:12.5px; color:var(--muted); margin-bottom:8px;">
          <span>Pregunta ${state.quizIndex + 1} de ${pool.length} · Sesión ${q.s}</span>
          <strong>Aciertos: ${state.quizScore}</strong>
        </div>
        <h3 style="margin:0; font-size:17px;">${q.q}</h3>
        <div class="quiz-options">
          ${q.opts.map((opt, idx) => `<button class="quiz-opt" data-oidx="${idx}">${opt}</button>`).join("")}
        </div>
        <div class="quiz-feedback hidden" id="quiz-fb"></div>
        <button class="btn-primary hidden" id="quiz-next">Siguiente pregunta →</button>
      </div>
    `;

    wireQuizFilters(body);

    const optBtns = body.querySelectorAll(".quiz-opt");
    optBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.quizAnswered) return;
        state.quizAnswered = true;
        const chosen = Number(btn.dataset.oidx);
        if (chosen === q.ans) state.quizScore++;
        optBtns.forEach((b) => {
          b.disabled = true;
          const idx = Number(b.dataset.oidx);
          if (idx === q.ans) b.classList.add("correct");
          else if (idx === chosen) b.classList.add("wrong");
        });
        const fb = body.querySelector("#quiz-fb");
        fb.classList.remove("hidden");
        fb.innerHTML = `<strong>${chosen === q.ans ? "Correcto." : "Casi:"}</strong> ${q.exp}`;
        body.querySelector("#quiz-next").classList.remove("hidden");
      });
    });

    body.querySelector("#quiz-next").addEventListener("click", () => {
      state.quizIndex++;
      state.quizAnswered = false;
      renderPractice();
    });
  }

  function wireQuizFilters(body) {
    body.querySelectorAll("[data-qf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.quizFilter = btn.dataset.qf;
        state.quizIndex = 0;
        state.quizScore = 0;
        state.quizAnswered = false;
        renderPractice();
      });
    });
  }

  function renderFlashcards(body) {
    const cards = DATA.flashcards;
    const card = cards[state.flashIndex];
    body.innerHTML = `
      <div class="flashcard-stage">
        <div class="flashcard ${state.flashFlipped ? "flipped" : ""}" id="flashcard-box">
          <div class="flashcard-hint">${state.flashFlipped ? "Respuesta (clic para volver a la pregunta)" : "Pregunta (haz clic para voltear)"}</div>
          <div class="flashcard-text">${state.flashFlipped ? card.back : card.front}</div>
        </div>
        <div class="flashcard-nav">
          <button class="btn-secondary" id="fc-prev">← Anterior</button>
          <span style="font-size:13px; color:var(--muted);">Tarjeta ${state.flashIndex + 1} de ${cards.length}</span>
          <button class="btn-primary" id="fc-next">Siguiente →</button>
        </div>
      </div>
    `;
    body.querySelector("#flashcard-box").addEventListener("click", () => {
      state.flashFlipped = !state.flashFlipped;
      renderFlashcards(body);
    });
    body.querySelector("#fc-prev").addEventListener("click", () => {
      state.flashIndex = (state.flashIndex - 1 + cards.length) % cards.length;
      state.flashFlipped = false;
      renderFlashcards(body);
    });
    body.querySelector("#fc-next").addEventListener("click", () => {
      state.flashIndex = (state.flashIndex + 1) % cards.length;
      state.flashFlipped = false;
      renderFlashcards(body);
    });
  }

  // =========================================================
  // GLOBAL SEARCH
  // =========================================================
  function setupSearch() {
    const input = document.getElementById("global-search");
    const box = document.getElementById("search-results");

    input.addEventListener("input", () => {
      const q = input.value.toLowerCase().trim();
      if (q.length < 2) {
        box.classList.add("hidden");
        return;
      }
      const hits = [];
      DATA.sessions.forEach((s) => {
        const hay = `${s.title} ${s.subtitle} ${s.analogy} ${s.concepts.map(c => c.title + " " + c.text).join(" ")}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            title: `Sesión ${s.id} · ${s.shortTitle}`,
            desc: s.subtitle,
            go: () => { state.sessionId = s.id; switchView("learn"); }
          });
        }
      });
      DATA.glossary.forEach((g) => {
        if ((g.term + " " + g.plain + " " + g.ex).toLowerCase().includes(q)) {
          hits.push({
            title: `Código / Término: ${g.term}`,
            desc: g.plain,
            go: () => {
              state.glossCat = "Todos";
              state.glossQuery = g.term;
              document.getElementById("glossary-filter").value = g.term;
              switchView("glossary");
            }
          });
        }
      });

      if (!hits.length) {
        box.innerHTML = `<div class="search-hit"><span>Sin resultados para "${escapeHtml(q)}"</span></div>`;
      } else {
        box.innerHTML = hits.slice(0, 8).map((h, idx) =>
          `<div class="search-hit" data-hidx="${idx}"><strong>${escapeHtml(h.title)}</strong><span>${escapeHtml(h.desc)}</span></div>`
        ).join("");
        box.querySelectorAll(".search-hit").forEach((el) => {
          const hit = hits[Number(el.dataset.hidx)];
          if (hit) el.addEventListener("click", () => {
            hit.go();
            box.classList.add("hidden");
            input.value = "";
          });
        });
      }
      box.classList.remove("hidden");
    });

    document.addEventListener("click", (ev) => {
      if (!ev.target.closest(".search-wrap")) box.classList.add("hidden");
    });
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // INIT
  loadState();
  applyTheme();
  setupSearch();

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.view);
      closeMobileSidebar();
    });
  });

  document.getElementById("glossary-filter").addEventListener("input", (e) => {
    state.glossQuery = e.target.value;
    renderGlossary();
  });

  document.querySelectorAll(".pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.practiceMode = btn.dataset.practice;
      renderPractice();
    });
  });

  document.getElementById("theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  document.getElementById("menu-toggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  document.getElementById("reset-progress-btn").addEventListener("click", () => {
    state.completed = [];
    saveState();
    renderSidebar();
    if (state.view === "learn") renderSession();
  });

  switchView("learn");
})();
