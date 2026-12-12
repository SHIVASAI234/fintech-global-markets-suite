/* ==========================================================================
   Deal-to-Ledger — Interactive behaviour
   Nav, scroll reveal, lifecycle explorer, asset tabs, lineage map,
   exception table, quiz engine, stat counters.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------- Navigation ---------------- */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
    links.addEventListener("click", (e) => {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  /* ---------------- Scroll reveal ---------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------------- Skill meters ---------------- */
  const meters = document.querySelectorAll(".meter i");
  if (meters.length) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.style.width = en.target.dataset.width || "0%";
          io2.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    meters.forEach((el) => io2.observe(el));
  }

  /* ---------------- Count-up stats ---------------- */
  document.querySelectorAll("[data-countup]").forEach((el) => {
    const io3 = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io3.unobserve(el);
        const target = parseFloat(el.dataset.countup);
        const decimals = (el.dataset.countup.split(".")[1] || "").length;
        const t0 = performance.now();
        const dur = 1200;
        function tick(t) {
          const p = Math.min((t - t0) / dur, 1);
          el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    io3.observe(el);
  });

  /* ==========================================================================
     Lifecycle Explorer
     ========================================================================== */
  const railEl = document.getElementById("step-rail");
  const panelEl = document.getElementById("step-panel");
  if (railEl && panelEl && typeof LIFECYCLE_STEPS !== "undefined") {
    let current = 0;

    railEl.innerHTML = LIFECYCLE_STEPS.map((s, i) => `
      <button class="step-btn" data-i="${i}" role="tab" aria-selected="${i === 0}">
        <span class="num">${String(i + 1).padStart(2, "0")}</span>${s.name}
      </button>`).join("");

    function render() {
      const s = LIFECYCLE_STEPS[current];
      const list = (arr) => `<ul>${arr.map((x) => `<li>${x}</li>`).join("")}</ul>`;
      panelEl.innerHTML = `
        <article class="step-detail card">
          <h3>${s.icon}&nbsp; ${s.name}</h3>
          <p class="tagline">${s.tagline}</p>
          <p class="def">${s.def}</p>
          <div class="kv-grid">
            <div class="kv"><h4>Inputs</h4>${list(s.inputs)}</div>
            <div class="kv"><h4>Outputs</h4>${list(s.outputs)}</div>
            <div class="kv"><h4>Systems involved</h4>${list(s.systems)}</div>
            <div class="kv"><h4>Why it matters</h4><ul><li>${s.story || "Downstream risk, settlement, accounting and regulatory reporting all depend on this step being done right."}</li></ul></div>
          </div>
          <div class="risk-strip">
            <div class="risk-box risk"><h4>⚠ Risks</h4>${list(s.risks)}</div>
            <div class="risk-box control"><h4>✓ Controls</h4>${list(s.controls)}</div>
            <div class="risk-box reg"><h4>⌘ Regulatory</h4><p style="color:var(--text-1);font-size:.85rem">${s.reg}</p></div>
          </div>
          <div class="step-nav">
            <button class="btn btn-ghost" id="prev-step" ${current === 0 ? "disabled style='opacity:.35;cursor:default'" : ""}>← Previous</button>
            <button class="btn btn-primary" id="next-step" ${current === LIFECYCLE_STEPS.length - 1 ? "disabled style='opacity:.35;cursor:default'" : ""}>Next step →</button>
          </div>
        </article>`;

      railEl.querySelectorAll(".step-btn").forEach((b, i) => {
        b.classList.toggle("active", i === current);
        b.classList.toggle("done", i < current);
        b.setAttribute("aria-selected", i === current);
      });

      document.getElementById("prev-step").addEventListener("click", () => { if (current > 0) { current--; render(); } });
      document.getElementById("next-step").addEventListener("click", () => { if (current < LIFECYCLE_STEPS.length - 1) { current++; render(); } });
    }

    railEl.addEventListener("click", (e) => {
      const b = e.target.closest(".step-btn");
      if (b) { current = +b.dataset.i; render(); }
    });

    render();
  }

  /* ==========================================================================
     Asset class tabs
     ========================================================================== */
  const acTabs = document.getElementById("ac-tabs");
  const acPanel = document.getElementById("ac-panel");
  if (acTabs && acPanel && typeof ASSET_CLASSES !== "undefined") {
    let current = 0;

    acTabs.innerHTML = ASSET_CLASSES.map((a, i) =>
      `<button class="tab-btn" data-i="${i}" role="tab" aria-selected="${i === 0}">${a.name}</button>`).join("");

    function render() {
      const a = ASSET_CLASSES[current];
      acPanel.innerHTML = `
        <article class="card">
          <div style="display:flex;align-items:baseline;gap:.8rem;flex-wrap:wrap">
            <h3 style="font-size:1.4rem">${a.icon}&nbsp; ${a.name}</h3>
            <span class="text-dim">${a.summary}</span>
          </div>
          <div class="ac-flow">
            <div class="ac-row"><span class="k">Trade flow</span><span class="v">${a.flow.map((f, i) => `<b>${i + 1}.</b> ${f}`).join(" &nbsp;→&nbsp; ")}</span></div>
            <div class="ac-row"><span class="k">Cash flow</span><span class="v">${a.cash}</span></div>
            <div class="ac-row"><span class="k">Settlement</span><span class="v">${a.settle}</span></div>
            <div class="ac-row"><span class="k">Accounting</span><span class="v">${a.accounting}</span></div>
            <div class="ac-row"><span class="k">Reporting</span><span class="v">${a.reporting}</span></div>
          </div>
          <div class="step-nav">
            <button class="btn btn-ghost" id="ac-prev" ${current === 0 ? "disabled style='opacity:.35;cursor:default'" : ""}>← Previous</button>
            <button class="btn btn-primary" id="ac-next" ${current === ASSET_CLASSES.length - 1 ? "disabled style='opacity:.35;cursor:default'" : ""}>Next asset class →</button>
          </div>
        </article>`;
      acTabs.querySelectorAll(".tab-btn").forEach((b, i) => {
        b.classList.toggle("active", i === current);
        b.setAttribute("aria-selected", i === current);
      });
      document.getElementById("ac-prev").addEventListener("click", () => { if (current > 0) { current--; render(); } });
      document.getElementById("ac-next").addEventListener("click", () => { if (current < ASSET_CLASSES.length - 1) { current++; render(); } });
    }

    acTabs.addEventListener("click", (e) => {
      const b = e.target.closest(".tab-btn");
      if (b) { current = +b.dataset.i; render(); }
    });

    render();
  }

  /* ==========================================================================
     Data Lineage Explorer
     ========================================================================== */
  const lineageMap = document.getElementById("lineage-map");
  const lineageDetail = document.getElementById("lineage-detail");
  if (lineageMap && lineageDetail && typeof LINEAGE_NODES !== "undefined") {

    function draw(selectedId) {
      const NW = 150, NH = 62;
      const edges = [
        ["trader", "order"], ["order", "execution"], ["execution", "booking"],
        ["booking", "risk"], ["booking", "settlement"], ["risk", "settlement"],
        ["settlement", "accounting"], ["accounting", "ledger"], ["ledger", "regulatory"]
      ];
      const byId = Object.fromEntries(LINEAGE_NODES.map((n) => [n.id, n]));
      const H = 720, W = 780;
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Data lineage flow from trader to regulatory reporting">`;

      edges.forEach(([f, t]) => {
        const a = byId[f], b = byId[t];
        const x1 = a.x + NW, y1 = a.y + NH / 2;
        const x2 = b.x, y2 = b.y + NH / 2;
        const sameX = a.x === b.x;
        const d = sameX
          ? `M ${a.x + NW / 2} ${a.y + NH} L ${b.x + NW / 2} ${b.y}`
          : `M ${x1} ${y1} C ${x1 + 45} ${y1}, ${x2 - 45} ${y2}, ${x2} ${y2}`;
        svg += `<path d="${d}" fill="none" stroke="rgba(0,212,255,0.45)" stroke-width="1.6" marker-end="url(#arr)"/>`;
      });

      svg += `<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#00d4ff"/></marker></defs>`;

      LINEAGE_NODES.forEach((n) => {
        const sel = n.id === selectedId;
        svg += `<g class="ln-node ${sel ? "selected" : ""}" data-id="${n.id}" tabindex="0" role="button" aria-label="${n.label}">
          <rect x="${n.x}" y="${n.y}" width="${NW}" height="${NH}" rx="10"
            fill="${sel ? "rgba(100,255,218,0.16)" : "rgba(23,42,69,0.85)"}"
            stroke="${sel ? "#64ffda" : "rgba(100,255,218,0.28)"}" stroke-width="1.4"/>
          <text x="${n.x + NW / 2}" y="${n.y + 27}" text-anchor="middle" fill="#e6f1ff" font-size="14" font-weight="600">${n.label}</text>
          <text x="${n.x + NW / 2}" y="${n.y + 46}" text-anchor="middle" fill="#8892b0" font-size="10.5">${n.sub}</text>
        </g>`;
      });

      svg += "</svg>";
      lineageMap.innerHTML = svg;

      lineageMap.querySelectorAll(".ln-node").forEach((g) => {
        const select = () => draw(g.dataset.id);
        g.addEventListener("click", select);
        g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); } });
      });
    }

    function showDetail(id) {
      const n = LINEAGE_NODES.find((x) => x.id === id);
      if (!n) {
        lineageDetail.innerHTML = `<div class="empty">Select any node on the map to inspect its source data, transformations, controls and dependencies.</div>`;
        return;
      }
      const list = (arr) => `<ul>${arr.map((x) => `<li>${x}</li>`).join("")}</ul>`;
      lineageDetail.innerHTML = `
        <article class="card step-detail">
          <h3>${n.label}</h3>
          <p class="tagline">${n.sub}</p>
          <p class="def">${n.story}</p>
          <div class="kv">
            <h4>Source data</h4>
            <ul><li>${n.source}</li></ul>
          </div>
          <div class="kv mt-2"><h4>Transformations</h4><ul><li>${n.transforms}</li></ul></div>
          <div class="kv mt-2"><h4>Controls</h4><ul><li>${n.controls}</li></ul></div>
          <div class="kv mt-2"><h4>Dependencies</h4><p style="font-size:.86rem;color:var(--text-1)">${n.deps.length ? "Feeds → " + n.deps.map((d) => (LINEAGE_NODES.find((x) => x.id === d) || {}).label).join(", ") : "End of the pipeline: supervisory submissions."}</p></div>
        </article>`;
    }

    draw("booking");
    showDetail("booking");
  }

  /* ==========================================================================
     Exception table
     ========================================================================== */
  const excBody = document.getElementById("exc-body");
  if (excBody && typeof EXCEPTIONS !== "undefined") {
    excBody.innerHTML = EXCEPTIONS.map((e) => `
      <tr>
        <td>${e.type}</td>
        <td><span class="sev ${e.sev}">${e.sev.toUpperCase()}</span></td>
        <td>${e.detect}</td>
        <td>${e.impact}</td>
        <td>${e.workflow}</td>
        <td class="mono" style="font-size:.74rem">${e.metric}</td>
      </tr>`).join("");
  }

  /* ==========================================================================
     Quiz engine
     ========================================================================== */
  const quizMount = document.getElementById("quiz-mount");
  if (quizMount && typeof QUIZZES !== "undefined") {
    let setIdx = 0, qIdx = 0, score = 0, answered = false;
    const totalQs = QUIZZES.reduce((s, q) => s + q.questions.length, 0);
    let answeredCount = 0;
    const badges = [
      { at: 1, label: "◇ First Blood" },
      { at: 4, label: "◆ Lifecycle Apprentice" },
      { at: 7, label: "◆◆ Operations Analyst" },
      { at: 10, label: "◆◆◆ Middle-Office Pro" },
      { at: 12, label: "♛ Ledger Master" }
    ];

    function renderPicker() {
      quizMount.innerHTML = `
        <div class="card quiz-card" style="text-align:center">
          <span class="eyebrow" style="justify-content:center">Knowledge Check</span>
          <h3 style="font-size:1.5rem;margin-bottom:.6rem">Choose your challenge</h3>
          <p class="text-dim mb-3">Twelve questions across three tracks. Every answer comes with the reasoning — getting it wrong is part of the lesson.</p>
          <div style="display:grid;gap:.7rem;max-width:480px;margin:0 auto">
            ${QUIZZES.map((q, i) => `<button class="quiz-opt" data-set="${i}" style="text-align:center;font-weight:600">${q.title}</button>`).join("")}
          </div>
        </div>`;
      quizMount.querySelectorAll("[data-set]").forEach((b) =>
        b.addEventListener("click", () => { setIdx = +b.dataset.set; qIdx = 0; score = 0; answeredCount = 0; renderQ(); }));
    }

    function renderQ() {
      const set = QUIZZES[setIdx], q = set.questions[qIdx];
      answered = false;
      quizMount.innerHTML = `
        <div class="card quiz-card">
          <div class="quiz-progress">
            <span class="count">${set.title} · ${qIdx + 1}/${set.questions.length}</span>
            <div class="bar"><div class="fill" style="width:${(answeredCount / totalQs) * 100}%"></div></div>
            <span class="count">Score ${score}</span>
          </div>
          <p class="quiz-q">${q.q}</p>
          <div id="quiz-opts">
            ${q.opts.map((o, i) => `<button class="quiz-opt" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join("")}
          </div>
          <div id="quiz-after"></div>
        </div>`;

      quizMount.querySelectorAll("#quiz-opts .quiz-opt").forEach((b) =>
        b.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          answeredCount++;
          const pick = +b.dataset.i;
          const opts = quizMount.querySelectorAll("#quiz-opts .quiz-opt");
          opts.forEach((x) => (x.disabled = true));
          opts[q.a].classList.add("correct");
          if (pick === q.a) { score++; } else { b.classList.add("wrong"); }
          document.querySelector("#quiz-after").innerHTML = `
            <div class="quiz-explain"><b style="color:var(--accent)">${pick === q.a ? "Correct." : "Not quite."}</b> ${q.why}</div>
            <button class="btn btn-primary mt-2" id="quiz-next">${qIdx < set.questions.length - 1 ? "Next question →" : "Finish set"}</button>`;
          document.getElementById("quiz-next").addEventListener("click", () => {
            if (qIdx < set.questions.length - 1) { qIdx++; renderQ(); } else { renderScore(); }
          });
        }));
    }

    function renderScore() {
      const earned = badges.filter((b) => score >= b.at);
      const next = badges.find((b) => score < b.at);
      quizMount.innerHTML = `
        <div class="card quiz-card quiz-score">
          <span class="eyebrow" style="justify-content:center">Set Complete</span>
          <div class="big">${score}/${QUIZZES[setIdx].questions.length}</div>
          <p class="text-dim">${score === QUIZZES[setIdx].questions.length ? "Flawless. You would survive a middle-office audit." : score >= Math.ceil(QUIZZES[setIdx].questions.length / 2) ? "Solid — review the explanations and run another track." : "The explanations above are the lesson. Try the track again."}</p>
          <div class="badge-row">
            ${badges.map((b) => `<span class="badge ${score >= b.at ? "" : "locked"}">${b.label}</span>`).join("")}
          </div>
          <div style="display:flex;gap:.8rem;justify-content:center;margin-top:1.6rem;flex-wrap:wrap">
            <button class="btn btn-ghost" id="quiz-retry">Retry this track</button>
            <button class="btn btn-primary" id="quiz-home">Choose another track</button>
          </div>
        </div>`;
      document.getElementById("quiz-retry").addEventListener("click", () => { qIdx = 0; score = 0; answeredCount = 0; renderQ(); });
      document.getElementById("quiz-home").addEventListener("click", renderPicker);
    }

    renderPicker();
  }

  /* ==========================================================================
     Hero flow animation (homepage)
     ========================================================================== */
  const heroFlow = document.getElementById("hero-flow");
  if (heroFlow && typeof LIFECYCLE_STEPS !== "undefined") {
    const nodes = LIFECYCLE_STEPS.map((s) => s.short);
    let idx = 0;
    heroFlow.innerHTML = nodes.map((n) => `<span class="pipe-node">${n}</span>`).join('<span class="pipe-arrow">→</span>');
    const spans = heroFlow.querySelectorAll(".pipe-node");
    setInterval(() => {
      spans.forEach((s, i) => {
        const active = i === idx % spans.length;
        s.style.borderColor = active ? "#64ffda" : "";
        s.style.color = active ? "#64ffda" : "";
        s.style.background = active ? "rgba(100,255,218,0.12)" : "";
        s.style.boxShadow = active ? "0 0 14px rgba(100,255,218,0.4)" : "";
      });
      idx++;
    }, 900);
  }
})();
