/* Shared ManualKit Data-Driven Section Renderer */
window.ManualKit = window.ManualKit || {};

(() => {
  const MK = window.ManualKit;

  MK.createManualRenderer = (data) => {
    const PARTS = data.parts || [];
    const MODES = data.modes || [];
    const MAINT_STEPS = data.maintSteps || [];
    const SAFETY_ITEMS = data.safetyItems || [];
    const FAULTS = data.faults || [];
    const SPECS = data.specs || [];
    const STORAGE_KEY = data.storageKey || "manual_progress_v1";

    const state = {
      selectedPart: PARTS[0] ? PARTS[0].id : 1,
      activeModeId: MODES[0] ? MODES[0].id : "",
      checkedSteps: {},
      maintChecked: {},
      safetyCat: "all",
      faultFilter: "all"
    };

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.checkedSteps) state.checkedSteps = parsed.checkedSteps;
        if (parsed.maintChecked) state.maintChecked = parsed.maintChecked;
      }
    } catch (e) {}

    const saveProgress = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          checkedSteps: state.checkedSteps,
          maintChecked: state.maintChecked
        }));
      } catch (e) {}
    };

    // 1. Structure Guide
    const initPins = () => {
      const stage = document.getElementById("pinStage");
      if (!stage) return;
      PARTS.forEach((p) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pin-btn";
        btn.dataset.pin = p.id;
        btn.textContent = String(p.id);
        btn.title = `${p.id}. ${p.name}`;
        btn.style.left = p.x + "%";
        btn.style.top = p.y + "%";
        btn.addEventListener("click", () => {
          state.selectedPart = p.id;
          renderStructure();
        });
        stage.appendChild(btn);
      });
    };

    const renderStructure = () => {
      const detailEl = document.getElementById("partDetail");
      const listEl = document.getElementById("partList");
      if (!detailEl || !listEl || !PARTS.length) return;

      const part = PARTS.find((p) => p.id === state.selectedPart) || PARTS[0];
      detailEl.innerHTML = `
        <div class="part-detail-head">
          <span class="part-badge">${part.id}</span>
          <div>
            <div class="part-name">${part.name}</div>
            <div class="part-group">${part.group}</div>
          </div>
        </div>
        <div class="part-desc">${part.desc}</div>
      `;

      listEl.innerHTML = PARTS.map((p) => `
        <button type="button" class="part-item ${p.id === part.id ? "active" : ""}" data-part-btn="${p.id}">
          <span class="part-item-idx">${String(p.id).padStart(2, "0")}</span>
          <span>${p.name}</span>
        </button>
      `).join("");

      listEl.querySelectorAll("[data-part-btn]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedPart = Number(btn.dataset.partBtn);
          renderStructure();
        });
      });

      document.querySelectorAll(".pin-btn").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.pin) === part.id);
      });
    };

    // 2. Operations Modes & Steps
    const renderModeTabs = () => {
      const tabsEl = document.getElementById("modeTabs");
      if (!tabsEl) return;
      tabsEl.innerHTML = MODES.map((m) => `
        <button type="button" class="mode-tab ${m.id === state.activeModeId ? "active" : ""}" data-mode="${m.id}">${m.title}</button>
      `).join("");
      tabsEl.querySelectorAll("[data-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.activeModeId = btn.dataset.mode;
          renderModeTabs();
          renderModeContent();
        });
      });
    };

    const renderModeContent = () => {
      const contentEl = document.getElementById("modeContent");
      if (!contentEl || !MODES.length) return;
      const mode = MODES.find((m) => m.id === state.activeModeId) || MODES[0];
      const checks = state.checkedSteps[mode.id] || {};
      const doneCount = mode.steps.filter((_, i) => checks[i]).length;
      const pct = Math.round((doneCount / mode.steps.length) * 100);

      contentEl.innerHTML = `
        <div class="mode-head">
          <div>
            <span class="section-kicker">${mode.page} · OPERATION</span>
            <h2 class="mode-title">${mode.title}</h2>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="resetModeSteps">重置勾选</button>
        </div>
        <p class="mode-summary">${mode.summary}</p>

        <div class="mode-diagram">
          <img src="${mode.diagram}" alt="${mode.title}操作示意图" loading="lazy" decoding="async">
          <div class="mode-diagram-caption">
            <span>${mode.diagramCap}</span>
            <span class="mode-caption-tag">${mode.page}</span>
          </div>
        </div>

        <div class="progress-row">
          <span>操作进度</span>
          <div class="progress-track"><div class="progress-fill ${pct === 100 ? "done" : ""}" style="width:${pct}%"></div></div>
          <span>${doneCount} / ${mode.steps.length}</span>
        </div>

        <ul class="step-list">
          ${mode.steps.map((s, idx) => {
            const isChecked = !!checks[idx];
            return `
              <li class="step-item ${isChecked ? "checked" : ""}" data-step-idx="${idx}">
                <span class="step-check">${isChecked ? "✓" : idx + 1}</span>
                <span class="step-text">${MK.formatKeyChips(s)}</span>
              </li>
            `;
          }).join("")}
        </ul>

        ${mode.warning ? `<div class="callout"><div class="callout-title">重要注意</div>${MK.formatKeyChips(mode.warning)}</div>` : ""}
        ${mode.note ? `<div class="callout-neutral"><strong>提示：</strong>${MK.formatKeyChips(mode.note)}</div>` : ""}
      `;

      contentEl.querySelectorAll("[data-step-idx]").forEach((el) => {
        el.addEventListener("click", () => {
          const idx = Number(el.dataset.stepIdx);
          if (!state.checkedSteps[mode.id]) state.checkedSteps[mode.id] = {};
          state.checkedSteps[mode.id][idx] = !state.checkedSteps[mode.id][idx];
          saveProgress();
          renderModeContent();
        });
      });
      const resetBtn = document.getElementById("resetModeSteps");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.checkedSteps[mode.id] = {};
          saveProgress();
          renderModeContent();
        });
      }
    };

    // 3. Maintenance Steps
    const renderMaint = () => {
      const stepsEl = document.getElementById("maintSteps");
      const fill = document.getElementById("maintProgressFill");
      const text = document.getElementById("maintProgressText");
      if (!stepsEl || !MAINT_STEPS.length) return;

      const done = MAINT_STEPS.filter((_, i) => state.maintChecked[i]).length;
      const pct = Math.round((done / MAINT_STEPS.length) * 100);
      if (fill) {
        fill.style.width = pct + "%";
        fill.classList.toggle("done", pct === 100);
      }
      if (text) text.textContent = `${done} / ${MAINT_STEPS.length}`;

      stepsEl.innerHTML = MAINT_STEPS.map((s, idx) => {
        const checked = !!state.maintChecked[idx];
        return `
          <li class="step-item ${checked ? "checked" : ""}" data-maint-idx="${idx}">
            <span class="step-check">${checked ? "✓" : idx + 1}</span>
            <span class="step-text">${s}</span>
          </li>
        `;
      }).join("");

      stepsEl.querySelectorAll("[data-maint-idx]").forEach((el) => {
        el.addEventListener("click", () => {
          const i = Number(el.dataset.maintIdx);
          state.maintChecked[i] = !state.maintChecked[i];
          saveProgress();
          renderMaint();
        });
      });
    };

    // 4. Safety Guidelines (auto-derived category filters)
    const safetyCats = Array.from(new Set(SAFETY_ITEMS.map((i) => i.cat)));
    const renderSafety = () => {
      const filtersEl = document.getElementById("safetyFilters");
      const listEl = document.getElementById("safetyList");
      if (!listEl) return;

      if (filtersEl) {
        filtersEl.innerHTML = `
          <button type="button" class="pill ${state.safetyCat === "all" ? "active" : ""}" data-cat="all">全部 (${SAFETY_ITEMS.length})</button>
          ${safetyCats.map((cat) => `<button type="button" class="pill ${state.safetyCat === cat ? "active" : ""}" data-cat="${cat}">${cat}</button>`).join("")}
        `;
        filtersEl.querySelectorAll("[data-cat]").forEach((p) => {
          p.addEventListener("click", () => {
            state.safetyCat = p.dataset.cat;
            renderSafety();
          });
        });
      }

      const list = state.safetyCat === "all" ? SAFETY_ITEMS : SAFETY_ITEMS.filter((item) => item.cat === state.safetyCat);
      listEl.innerHTML = list.map((item) => `
        <div class="safety-item ${item.critical ? "critical" : ""}">
          <span class="safety-num">${String(item.num).padStart(2, "0")}</span>
          <span class="safety-text">${item.text}</span>
          <span class="safety-cat ${item.critical ? "critical" : ""}">${item.cat}</span>
        </div>
      `).join("");
    };

    // 5. Troubleshooting Table & Mobile Cards
    const renderFaults = () => {
      const filtersEl = document.getElementById("faultFilters");
      const tbodyEl = document.getElementById("faultTableBody");
      const cardsEl = document.getElementById("faultCards");
      if (!tbodyEl) return;

      if (filtersEl) {
        filtersEl.innerHTML = `
          <button type="button" class="pill ${state.faultFilter === "all" ? "active" : ""}" data-fault="all">全部 (${FAULTS.length})</button>
          ${FAULTS.map((f) => `<button type="button" class="pill ${state.faultFilter === String(f.num) ? "active" : ""}" data-fault="${f.num}">${f.num}. ${f.symptom}</button>`).join("")}
        `;
        filtersEl.querySelectorAll("[data-fault]").forEach((p) => {
          p.addEventListener("click", () => {
            state.faultFilter = p.dataset.fault;
            renderFaults();
          });
        });
      }

      const filtered = state.faultFilter === "all" ? FAULTS : FAULTS.filter((f) => String(f.num) === state.faultFilter);
      const rowsHtml = [];
      filtered.forEach((f) => {
        f.rows.forEach((r, idx) => {
          rowsHtml.push(`
            <tr>
              ${idx === 0 ? `<td class="idx" rowspan="${f.rows.length}">${String(f.num).padStart(2, "0")}</td>` : ""}
              ${idx === 0 ? `<td class="symptom" rowspan="${f.rows.length}">${f.symptom}</td>` : ""}
              <td>${r.cause}</td>
              <td>${r.action}</td>
            </tr>
          `);
        });
      });
      tbodyEl.innerHTML = rowsHtml.join("");

      if (cardsEl) {
        cardsEl.innerHTML = filtered.map((f) => `
          <div class="fault-card">
            <div class="fault-card-head">
              <span class="fault-card-num">${String(f.num).padStart(2, "0")}</span>
              <span>${f.symptom}</span>
              <span class="fault-card-count">${f.rows.length} 项</span>
            </div>
            <ol class="fault-card-list">
              ${f.rows.map((r) => `<li><div class="fault-cause">${r.cause}</div><div class="fault-action">${r.action}</div></li>`).join("")}
            </ol>
          </div>
        `).join("");
      }
    };

    // 6. Specifications
    const renderSpecs = () => {
      const tbodyEl = document.getElementById("specsTableBody");
      if (!tbodyEl) return;
      tbodyEl.innerHTML = SPECS.map(([k, v]) => `
        <tr><td class="spec-key">${k}</td><td class="spec-val">${v}</td></tr>
      `).join("");
    };

    // 7. Search Index Builder
    const buildSearchIndex = () => {
      const idx = [];
      PARTS.forEach((p) => idx.push({ view: "structure", meta: `结构指南 · 部件 ${p.id}`, text: `${p.name}：${p.desc}`, partId: p.id }));
      MODES.forEach((m) => {
        idx.push({ view: "operations", meta: `操作指南 · ${m.page}`, text: `${m.title} — ${m.summary}`, modeId: m.id });
        m.steps.forEach((s, i) => idx.push({ view: "operations", meta: `${m.title} · 步骤 ${i + 1}`, text: s, modeId: m.id }));
      });
      MAINT_STEPS.forEach((s, i) => idx.push({ view: "maintenance", meta: `清洁与维护 · 步骤 ${i + 1}`, text: s }));
      (data.extraSearchItems || []).forEach((item) => idx.push(item));
      SAFETY_ITEMS.forEach((s) => idx.push({ view: "safety", meta: `安全指引 · 第 ${s.num} 条 (${s.cat})`, text: s.text }));
      FAULTS.forEach((f) => f.rows.forEach((r) => idx.push({ view: "troubleshooting", meta: `故障排除 · ${f.symptom}`, text: `原因：${r.cause} → 处理：${r.action}`, faultNum: String(f.num) })));
      SPECS.forEach(([k, v]) => idx.push({ view: "specs", meta: `规格参数 · ${k}`, text: `${k}：${v}` }));
      return idx;
    };

    initPins();
    renderStructure();
    renderModeTabs();
    renderModeContent();
    renderMaint();
    renderSafety();
    renderFaults();
    renderSpecs();

    return {
      selectPart(id) { state.selectedPart = id; renderStructure(); },
      selectMode(id) { state.activeModeId = id; renderModeTabs(); renderModeContent(); },
      selectFault(num) { state.faultFilter = String(num); renderFaults(); },
      getActiveMode() { return MODES.find((m) => m.id === state.activeModeId) || MODES[0]; },
      buildSearchIndex
    };
  };
})();
