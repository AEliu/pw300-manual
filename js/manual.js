(() => {
  const DATA = window.PW300_MANUAL;
  if (!DATA) return;

  const { parts: PARTS, modes: MODES, maintSteps: MAINT_STEPS, extraSearchItems: EXTRA_SEARCH, safetyItems: SAFETY_ITEMS, faults: FAULTS, specs: SPECS } = DATA;
  const STORAGE_KEY = DATA.storageKey || "manual_progress_v1";

  const VIEW_NAMES = {
    overview: "总览与向导",
    structure: "结构指南",
    operations: "操作指南",
    maintenance: "清洁与维护",
    safety: "安全指引",
    troubleshooting: "故障排除",
    specs: "规格参数"
  };

  const ICONS = {
    overview: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    structure: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    operations: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>',
    maintenance: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7V21h3.3l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    safety: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    troubleshooting: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    specs: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'
  };

  const BASE_TITLE = document.title;
  let suppressHistory = false;

  const state = {
    view: "overview",
    selectedPart: 1,
    activeModeId: "seal-only",
    checkedSteps: {},
    maintChecked: {},
    safetyCat: "all",
    faultFilter: "all",
    wizard: { bag: "flat", action: "vacuum", moisture: "dry" },
    sim: { mode: "flat", moisture: "dry", time: 4, nozzle: false, running: false, countdown: 0, timerId: null }
  };

  // Persist checklist progress
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.checkedSteps) state.checkedSteps = parsed.checkedSteps;
      if (parsed.maintChecked) state.maintChecked = parsed.maintChecked;
    }
  } catch (e) {}

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        checkedSteps: state.checkedSteps,
        maintChecked: state.maintChecked
      }));
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function highlight(text, kw) {
    if (!kw) return escapeHtml(text);
    const re = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    let out = "", last = 0, m;
    while ((m = re.exec(text))) {
      out += escapeHtml(text.slice(last, m.index)) + "<mark>" + escapeHtml(m[0]) + "</mark>";
      last = m.index + m[0].length;
      if (!m[0].length) re.lastIndex++;
    }
    return out + escapeHtml(text.slice(last));
  }

  function formatStepHtml(text) {
    return text.replace(/「([^」]+)」/g, '<span class="key-chip">$1</span>');
  }

  // Icons
  document.querySelectorAll("[data-icon]").forEach(el => {
    const d = ICONS[el.dataset.icon];
    if (d) {
      el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    }
  });

  // View Switching & Hash Routing
  function viewFromHash() {
    const v = decodeURIComponent(location.hash.replace(/^#/, ""));
    return Object.prototype.hasOwnProperty.call(VIEW_NAMES, v) ? v : "overview";
  }

  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".view").forEach(el => {
      el.classList.toggle("active", el.id === "view-" + viewName);
    });
    const nav = document.querySelector(".nav-bar");
    document.querySelectorAll(".nav-tab").forEach(btn => {
      const isActive = btn.dataset.view === viewName;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
        if (nav) {
          nav.scrollTo({
            left: btn.offsetLeft - nav.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2,
            behavior: "smooth"
          });
        }
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    document.title = viewName === "overview" ? BASE_TITLE : `${VIEW_NAMES[viewName]} · ${BASE_TITLE}`;
    if (!suppressHistory) {
      const target = viewName === "overview" ? "" : "#" + viewName;
      if (location.hash !== target) {
        try { history.pushState(null, "", target || location.pathname + location.search); } catch (e) {}
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.querySelectorAll("[data-jump]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      if (btn.tagName === "A") {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
      }
      switchView(btn.dataset.jump);
    });
  });
  document.getElementById("printBtn").addEventListener("click", () => {
    printBooklet();
  });

  // Mode Wizard
  function renderWizard() {
    const { bag, action, moisture } = state.wizard;
    const isCanister = bag === "canister";
    document.querySelectorAll("#wizAction .pill").forEach(p => {
      p.disabled = isCanister && p.dataset.val !== "vacuum";
    });
    if (isCanister && action !== "vacuum") state.wizard.action = "vacuum";

    document.querySelectorAll("#wizBag .pill").forEach(p => p.classList.toggle("active", p.dataset.val === bag));
    document.querySelectorAll("#wizAction .pill").forEach(p => p.classList.toggle("active", p.dataset.val === state.wizard.action));
    document.querySelectorAll("#wizMoisture .pill").forEach(p => p.classList.toggle("active", p.dataset.val === moisture));

    const showMoisture = bag === "textured" && state.wizard.action === "vacuum";
    document.getElementById("wizMoistureWrap").style.display = showMoisture ? "block" : "none";

    let targetId = "seal-only";
    let nozzleTxt = "收回（不伸出）";
    let timeTxt = "4–5 秒";
    let placeTxt = "高温胶布上";
    let extraNote = "各种袋型均可使用平面袋模式单封口。";

    if (bag === "canister") {
      targetId = "canister";
      nozzleTxt = "伸出";
      timeTxt = "—";
      placeTxt = "软管连外抽口";
      extraNote = "取下过滤水杯并接好软管，罐盖旋钮转至 OPEN 抽气，完成后转至 Seal。";
    } else if (state.wizard.action === "seal") {
      targetId = "seal-only";
    } else if (state.wizard.action === "inflate") {
      if (bag === "textured") {
        targetId = "textured-inflate";
        nozzleTxt = "收回";
        placeTxt = "真空室内";
        extraNote = "先拔出过滤水杯并插入抽气软管，选纹路袋干性模式。";
      } else {
        targetId = "flat-inflate";
        nozzleTxt = "伸出";
        placeTxt = "套在气嘴上";
        extraNote = "先拔出过滤水杯并插入抽气软管，充好气后按封口键。";
      }
    } else if (bag === "flat") {
      targetId = "flat-vacuum";
      nozzleTxt = "伸出";
      placeTxt = "套在气嘴上";
      extraNote = "袋内物品推近抽气嘴；抽气完成后须按「封口」键收嘴并封口。";
    } else if (bag === "textured") {
      targetId = "textured-vacuum";
      nozzleTxt = "收回";
      placeTxt = "真空室内";
      extraNote = moisture === "wet"
        ? "请先倒掉多余水份，纹路面朝下、光滑面朝上平放袋口。"
        : "达到设定真空度后自动封口，亦可按「封口」键提前封口。";
    } else if (bag === "rice") {
      targetId = "rice-vacuum";
      nozzleTxt = "收回";
      timeTxt = "5–6 秒";
      placeTxt = "真空室内";
      extraNote = "抽气完成后，须按「封口」键进入封口流程。";
    }

    const mode = MODES.find(m => m.id === targetId);
    document.getElementById("wizResult").innerHTML = `
      <div>
        <span class="rec-tag">推荐模式 · ${mode.page}</span>
        <h3 class="rec-title">${mode.title}</h3>
        <div class="wizard-note">${extraNote}</div>
        <div class="rec-specs">
          <span>气嘴：<strong>${nozzleTxt}</strong></span>
          <span>袋口位置：<strong>${placeTxt}</strong></span>
          <span>建议封口：<strong>${timeTxt}</strong></span>
        </div>
      </div>
      <button type="button" class="btn" id="wizGoBtn">打开操作步骤 →</button>
    `;
    document.getElementById("wizGoBtn").addEventListener("click", () => {
      state.activeModeId = targetId;
      renderModeTabs();
      renderModeContent();
      syncSimToCurrentMode();
      switchView("operations");
    });
  }

  document.querySelectorAll("#wizBag .pill").forEach(p => p.addEventListener("click", () => { state.wizard.bag = p.dataset.val; renderWizard(); }));
  document.querySelectorAll("#wizAction .pill").forEach(p => p.addEventListener("click", () => { if (!p.disabled) { state.wizard.action = p.dataset.val; renderWizard(); } }));
  document.querySelectorAll("#wizMoisture .pill").forEach(p => p.addEventListener("click", () => { state.wizard.moisture = p.dataset.val; renderWizard(); }));

  // Structure Guide with Interactive Pins
  function initPins() {
    const stage = document.getElementById("pinStage");
    PARTS.forEach(p => {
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
  }

  function renderStructure() {
    const part = PARTS.find(p => p.id === state.selectedPart) || PARTS[0];
    document.getElementById("partDetail").innerHTML = `
      <div class="part-detail-head">
        <span class="part-badge">${part.id}</span>
        <div>
          <div class="part-name">${part.name}</div>
          <div class="part-group">${part.group}</div>
        </div>
      </div>
      <div class="part-desc">${part.desc}</div>
    `;

    document.getElementById("partList").innerHTML = PARTS.map(p => `
      <button type="button" class="part-item ${p.id === part.id ? "active" : ""}" data-part-btn="${p.id}">
        <span class="part-item-idx">${String(p.id).padStart(2, "0")}</span>
        <span>${p.name}</span>
      </button>
    `).join("");

    document.querySelectorAll("[data-part-btn]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.selectedPart = Number(btn.dataset.partBtn);
        renderStructure();
      });
    });

    document.querySelectorAll(".pin-btn").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.pin) === part.id);
    });
  }

  // Operations
  function renderModeTabs() {
    document.getElementById("modeTabs").innerHTML = MODES.map(m => `
      <button type="button" class="mode-tab ${m.id === state.activeModeId ? "active" : ""}" data-mode="${m.id}">${m.title}</button>
    `).join("");
    document.querySelectorAll("[data-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeModeId = btn.dataset.mode;
        renderModeTabs();
        renderModeContent();
      });
    });
  }

  function renderModeContent() {
    const mode = MODES.find(m => m.id === state.activeModeId) || MODES[0];
    const checks = state.checkedSteps[mode.id] || {};
    const doneCount = mode.steps.filter((_, i) => checks[i]).length;
    const pct = Math.round((doneCount / mode.steps.length) * 100);

    document.getElementById("modeContent").innerHTML = `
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
              <span class="step-text">${formatStepHtml(s)}</span>
            </li>
          `;
        }).join("")}
      </ul>

      ${mode.warning ? `<div class="callout"><div class="callout-title">重要注意</div>${formatStepHtml(mode.warning)}</div>` : ""}
      ${mode.note ? `<div class="callout-neutral"><strong>提示：</strong>${formatStepHtml(mode.note)}</div>` : ""}
    `;

    document.querySelectorAll("[data-step-idx]").forEach(el => {
      el.addEventListener("click", () => {
        const idx = Number(el.dataset.stepIdx);
        if (!state.checkedSteps[mode.id]) state.checkedSteps[mode.id] = {};
        state.checkedSteps[mode.id][idx] = !state.checkedSteps[mode.id][idx];
        saveProgress();
        renderModeContent();
      });
    });
    document.getElementById("resetModeSteps").addEventListener("click", () => {
      state.checkedSteps[mode.id] = {};
      saveProgress();
      renderModeContent();
    });
  }

  // Control Panel Simulator
  function stopSimTimer() {
    if (state.sim.timerId) {
      clearInterval(state.sim.timerId);
      state.sim.timerId = null;
    }
  }

  function renderSim(msg) {
    const s = state.sim;
    document.getElementById("led-dry").classList.toggle("on", s.mode === "textured" && s.moisture === "dry");
    document.getElementById("led-wet").classList.toggle("on", s.mode === "textured" && s.moisture === "wet");
    document.getElementById("led-flat").classList.toggle("on", s.mode === "flat");
    document.getElementById("led-rice").classList.toggle("on", s.mode === "rice");
    document.getElementById("led-run").classList.toggle("green", !!s.running);
    document.getElementById("led-nozzle").classList.toggle("on", s.nozzle);
    document.getElementById("simTimer").textContent = s.running === "seal" ? s.countdown : s.time;

    const modeMap = {
      flat: "平面袋",
      rice: "米砖袋",
      textured: s.moisture === "wet" ? "纹路袋 · 湿性" : "纹路袋 · 干性"
    };
    const stateMap = { false: "待机", vacuum: "抽真空中...", seal: "倒计时封口中..." };
    document.getElementById("simModeText").textContent = modeMap[s.mode];
    document.getElementById("simTimeText").textContent = s.time + " 秒";
    document.getElementById("simNozzleText").textContent = s.nozzle ? "已伸出" : "已收回";
    document.getElementById("simStateText").textContent = stateMap[String(s.running)];
    if (msg) document.getElementById("simLog").textContent = msg;
  }

  function startSealCountdown(reason) {
    stopSimTimer();
    if (state.sim.nozzle) state.sim.nozzle = false;
    state.sim.running = "seal";
    state.sim.countdown = state.sim.time;
    renderSim(`${reason} 气嘴收回并开始 ${state.sim.time} 秒加热封口...`);
    state.sim.timerId = setInterval(() => {
      state.sim.countdown -= 1;
      if (state.sim.countdown <= 0) {
        stopSimTimer();
        state.sim.running = false;
        renderSim("“滴滴”！封口完成。请双手按左右开盖按钮解开锁扣，抬起上盖取出。");
      } else {
        renderSim();
      }
    }, 1000);
  }

  function syncSimToCurrentMode() {
    stopSimTimer();
    const mode = MODES.find(m => m.id === state.activeModeId) || MODES[0];
    state.sim.mode = mode.simConfig.mode;
    state.sim.moisture = mode.simConfig.moisture;
    state.sim.time = mode.simConfig.time;
    state.sim.nozzle = mode.simConfig.nozzle;
    state.sim.running = false;
    renderSim(`已同步「${mode.title}」的推荐设置。`);
  }

  document.getElementById("simMinus").addEventListener("click", () => {
    if (!state.sim.running) {
      state.sim.time = Math.max(1, state.sim.time - 1);
      renderSim(`封口时间设为 ${state.sim.time} 秒。`);
    }
  });
  document.getElementById("simPlus").addEventListener("click", () => {
    if (!state.sim.running) {
      state.sim.time = Math.min(9, state.sim.time + 1);
      renderSim(`封口时间设为 ${state.sim.time} 秒。`);
    }
  });
  document.getElementById("simTextured").addEventListener("click", () => {
    if (state.sim.running) return;
    if (state.sim.mode !== "textured") {
      state.sim.mode = "textured";
      state.sim.moisture = "dry";
      renderSim("已切换至「纹路袋 · 干性」模式。");
    } else {
      state.sim.moisture = state.sim.moisture === "dry" ? "wet" : "dry";
      renderSim(`已切换至「纹路袋 · ${state.sim.moisture === "wet" ? "湿性" : "干性"}」模式。`);
    }
  });
  document.getElementById("simFlatRice").addEventListener("click", () => {
    if (state.sim.running) return;
    if (state.sim.mode === "flat") {
      state.sim.mode = "rice";
      state.sim.time = 5;
      renderSim("已切换至「米砖袋」模式（建议封口 5–6 秒）。");
    } else {
      state.sim.mode = "flat";
      state.sim.time = 4;
      renderSim("已切换至「平面袋」模式（建议封口 4–5 秒）。");
    }
  });
  document.getElementById("simStartStop").addEventListener("click", () => {
    if (state.sim.running) {
      stopSimTimer();
      state.sim.running = false;
      renderSim("已暂停 / 停止当前运行。");
      return;
    }
    if (state.sim.mode === "flat" && !state.sim.nozzle) {
      startSealCountdown("单封口模式：");
    } else {
      state.sim.running = "vacuum";
      renderSim(state.sim.mode === "textured"
        ? "抽真空中... 可按「封口」提前封口，或等设定值自动封口。"
        : "抽真空中... 抽好后请按「气嘴进出/封口」键才能封口！");
    }
  });
  document.getElementById("simNozzleSeal").addEventListener("click", () => {
    if (state.sim.running === "vacuum") { startSealCountdown("触发封口："); return; }
    if (state.sim.running === "seal") return;
    state.sim.nozzle = !state.sim.nozzle;
    renderSim(state.sim.nozzle ? "气嘴已伸出（注意防止划伤手指）。" : "气嘴已收回。");
  });
  document.getElementById("simSyncMode").addEventListener("click", syncSimToCurrentMode);
  document.getElementById("simReset").addEventListener("click", () => {
    stopSimTimer();
    state.sim = { mode: "flat", moisture: "dry", time: 4, nozzle: false, running: false, countdown: 0, timerId: null };
    renderSim("面板已复位至待机状态。");
  });

  // Maintenance
  function renderMaint() {
    const done = MAINT_STEPS.filter((_, i) => state.maintChecked[i]).length;
    const pct = Math.round((done / MAINT_STEPS.length) * 100);
    const fill = document.getElementById("maintProgressFill");
    fill.style.width = pct + "%";
    fill.classList.toggle("done", pct === 100);
    document.getElementById("maintProgressText").textContent = `${done} / ${MAINT_STEPS.length}`;

    document.getElementById("maintSteps").innerHTML = MAINT_STEPS.map((s, idx) => {
      const checked = !!state.maintChecked[idx];
      return `
        <li class="step-item ${checked ? "checked" : ""}" data-maint-idx="${idx}">
          <span class="step-check">${checked ? "✓" : idx + 1}</span>
          <span class="step-text">${s}</span>
        </li>
      `;
    }).join("");

    document.querySelectorAll("[data-maint-idx]").forEach(el => {
      el.addEventListener("click", () => {
        const i = Number(el.dataset.maintIdx);
        state.maintChecked[i] = !state.maintChecked[i];
        saveProgress();
        renderMaint();
      });
    });
  }

  // Safety
  function renderSafety() {
    const list = state.safetyCat === "all" ? SAFETY_ITEMS : SAFETY_ITEMS.filter(item => item.cat === state.safetyCat);
    document.getElementById("safetyList").innerHTML = list.map(item => `
      <div class="safety-item ${item.critical ? "critical" : ""}">
        <span class="safety-num">${String(item.num).padStart(2, "0")}</span>
        <span class="safety-text">${item.text}</span>
        <span class="safety-cat ${item.critical ? "critical" : ""}">${item.cat}</span>
      </div>
    `).join("");
    document.querySelectorAll("#safetyFilters .pill").forEach(p => p.classList.toggle("active", p.dataset.cat === state.safetyCat));
  }
  document.querySelectorAll("#safetyFilters .pill").forEach(p => p.addEventListener("click", () => {
    state.safetyCat = p.dataset.cat;
    renderSafety();
  }));

  // Troubleshooting
  function renderFaults() {
    document.getElementById("faultFilters").innerHTML = `
      <button type="button" class="pill ${state.faultFilter === "all" ? "active" : ""}" data-fault="all">全部 (${FAULTS.length})</button>
      ${FAULTS.map(f => `<button type="button" class="pill ${state.faultFilter === String(f.num) ? "active" : ""}" data-fault="${f.num}">${f.num}. ${f.symptom}</button>`).join("")}
    `;
    document.querySelectorAll("[data-fault]").forEach(p => p.addEventListener("click", () => {
      state.faultFilter = p.dataset.fault;
      renderFaults();
    }));

    const filtered = state.faultFilter === "all" ? FAULTS : FAULTS.filter(f => String(f.num) === state.faultFilter);
    const rowsHtml = [];
    filtered.forEach(f => {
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
    document.getElementById("faultTableBody").innerHTML = rowsHtml.join("");
    document.getElementById("faultCards").innerHTML = filtered.map(f => `
      <div class="fault-card">
        <div class="fault-card-head">
          <span class="fault-card-num">${String(f.num).padStart(2, "0")}</span>
          <span>${f.symptom}</span>
          <span class="fault-card-count">${f.rows.length} 项</span>
        </div>
        <ol class="fault-card-list">
          ${f.rows.map(r => `<li><div class="fault-cause">${r.cause}</div><div class="fault-action">${r.action}</div></li>`).join("")}
        </ol>
      </div>
    `).join("");
  }

  // Specs
  function renderSpecs() {
    document.getElementById("specsTableBody").innerHTML = SPECS.map(([k, v]) => `
      <tr><td class="spec-key">${k}</td><td class="spec-val">${v}</td></tr>
    `).join("");
  }

  // Search Modal
  const searchIndex = [];
  PARTS.forEach(p => searchIndex.push({ view: "structure", meta: `结构指南 · 部件 ${p.id}`, text: `${p.name}：${p.desc}`, partId: p.id }));
  MODES.forEach(m => {
    searchIndex.push({ view: "operations", meta: `操作指南 · ${m.page}`, text: `${m.title} — ${m.summary}`, modeId: m.id });
    m.steps.forEach((s, i) => searchIndex.push({ view: "operations", meta: `${m.title} · 步骤 ${i + 1}`, text: s, modeId: m.id }));
  });
  MAINT_STEPS.forEach((s, i) => searchIndex.push({ view: "maintenance", meta: `清洁与维护 · 气嘴步骤 ${i + 1}`, text: s }));
  (EXTRA_SEARCH || []).forEach(item => searchIndex.push(item));
  SAFETY_ITEMS.forEach(s => searchIndex.push({ view: "safety", meta: `安全指引 · 第 ${s.num} 条 (${s.cat})`, text: s.text }));
  FAULTS.forEach(f => f.rows.forEach(r => searchIndex.push({ view: "troubleshooting", meta: `故障排除 · ${f.symptom}`, text: `原因：${r.cause} → 处理：${r.action}`, faultNum: String(f.num) })));
  SPECS.forEach(([k, v]) => searchIndex.push({ view: "specs", meta: `规格参数 · ${k}`, text: `${k}：${v}` }));

  const modal = document.getElementById("searchModal");
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");

  function openSearch() {
    modal.classList.add("open");
    searchInput.value = "";
    renderSearch("");
    setTimeout(() => searchInput.focus(), 20);
  }
  function closeSearch() { modal.classList.remove("open"); }

  function renderSearch(q) {
    const kw = q.trim().toLowerCase();
    const hits = kw
      ? searchIndex.filter(item => (item.meta + " " + item.text).toLowerCase().includes(kw)).slice(0, 24)
      : searchIndex.slice(0, 8);
    if (!hits.length) {
      searchResults.innerHTML = `<div class="search-empty">未找到与“${escapeHtml(q)}”相关的内容</div>`;
      return;
    }
    searchResults.innerHTML = hits.map((h, i) => `
      <button type="button" class="search-hit" data-hit="${i}">
        <div class="search-hit-meta">${highlight(h.meta, kw)}</div>
        <div class="search-hit-text">${highlight(h.text, kw)}</div>
      </button>
    `).join("");
    searchResults.querySelectorAll("[data-hit]").forEach(btn => {
      btn.addEventListener("click", () => {
        const hit = hits[Number(btn.dataset.hit)];
        closeSearch();
        if (hit.partId) { state.selectedPart = hit.partId; renderStructure(); }
        if (hit.modeId) { state.activeModeId = hit.modeId; renderModeTabs(); renderModeContent(); }
        if (hit.faultNum) { state.faultFilter = hit.faultNum; renderFaults(); }
        switchView(hit.view);
      });
    });
  }

  document.getElementById("openSearchBtn").addEventListener("click", openSearch);
  document.getElementById("closeSearchBtn").addEventListener("click", closeSearch);
  modal.addEventListener("click", e => { if (e.target === modal) closeSearch(); });
  searchInput.addEventListener("input", () => renderSearch(searchInput.value));

  // Theme, Scroll Effects, Lightbox, Keyboard & Hash Routing
  function initShell() {
    const root = document.documentElement;
    const themeBtn = document.getElementById("themeBtn");
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    function applyTheme(t) {
      root.setAttribute("data-theme", t);
      if (metaTheme) metaTheme.setAttribute("content", t === "dark" ? "#121211" : "#F6F5F0");
      themeBtn.setAttribute("aria-label", t === "dark" ? "切换到浅色模式" : "切换到深色模式");
    }
    applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("pw300_theme", next); } catch (e) {}
    });

    const header = document.querySelector(".site-header");
    const toTop = document.getElementById("toTopBtn");
    let ticking = false;
    function onScroll() {
      const y = window.scrollY || document.documentElement.scrollTop;
      header.classList.toggle("scrolled", y > 4);
      toTop.classList.toggle("show", y > 480);
      ticking = false;
    }
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    onScroll();

    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightboxImg");
    const lbCap = document.getElementById("lightboxCap");
    function closeLightbox() {
      lightbox.classList.remove("open");
      lbImg.removeAttribute("src");
      document.body.style.overflow = "";
    }
    document.addEventListener("click", e => {
      const img = e.target.closest(".art-frame img, .mode-diagram img");
      if (!img) return;
      const holder = img.closest(".mode-diagram, .card, .cover-banner");
      const capEl = holder && holder.querySelector(".mode-diagram-caption span, h2, h1");
      lbImg.src = img.src;
      lbImg.alt = img.alt || "";
      lbCap.textContent = img.alt || (capEl ? capEl.textContent.trim() : "");
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    });
    lightbox.addEventListener("click", closeLightbox);

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && lightbox.classList.contains("open")) { closeLightbox(); return; }
      const isCmdK = (e.ctrlKey || e.metaKey) && (e.key || "").toLowerCase() === "k";
      if ((isCmdK || (e.key === "/" && document.activeElement.tagName !== "INPUT")) && !modal.classList.contains("open")) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "Escape" && modal.classList.contains("open")) { closeSearch(); return; }
      if (!modal.classList.contains("open")) return;
      if (e.isComposing || e.keyCode === 229) return;
      if (!["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;
      if (e.key === "Enter" && document.activeElement && document.activeElement.classList.contains("search-hit")) return;
      const items = Array.from(searchResults.querySelectorAll(".search-hit"));
      if (!items.length) return;
      e.preventDefault();
      let idx = items.findIndex(el => el.classList.contains("is-active"));
      if (e.key === "Enter") { (items[idx] || items[0]).click(); return; }
      idx = e.key === "ArrowDown" ? (idx + 1) % items.length : (idx <= 0 ? items.length - 1 : idx - 1);
      items.forEach((el, i) => el.classList.toggle("is-active", i === idx));
      items[idx].scrollIntoView({ block: "nearest" });
    });

    window.addEventListener("popstate", () => {
      suppressHistory = true;
      switchView(viewFromHash());
      suppressHistory = false;
    });
    suppressHistory = true;
    switchView(viewFromHash());
    suppressHistory = false;
  }

  // PWA: Service Worker, Install Prompt & Offline Status
  function initPwa() {
    const toastEl = document.getElementById("appToast");
    let toastTimer = null;

    function showToast(message, actionLabel, onAction) {
      if (!toastEl) return;
      clearTimeout(toastTimer);
      toastEl.innerHTML = "";
      const span = document.createElement("span");
      span.textContent = message;
      toastEl.appendChild(span);
      if (actionLabel && typeof onAction === "function") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "app-toast-btn";
        btn.textContent = actionLabel;
        btn.addEventListener("click", () => {
          toastEl.classList.remove("show");
          onAction();
        });
        toastEl.appendChild(btn);
      }
      toastEl.classList.add("show");
      if (!actionLabel) {
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3600);
      }
    }

    const installBtn = document.getElementById("installBtn");
    let deferredPrompt = null;

    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });

    if (installBtn) {
      installBtn.addEventListener("click", async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        try { await deferredPrompt.userChoice; } catch (err) {}
        deferredPrompt = null;
        installBtn.hidden = true;
      });
    }

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      if (installBtn) installBtn.hidden = true;
      showToast("已安装到主屏幕，可离线查阅。");
    });

    window.addEventListener("offline", () => showToast("当前处于离线模式，已使用本地缓存。"));
    window.addEventListener("online", () => showToast("网络已恢复连接。"));

    const canRegisterSw = "serviceWorker" in navigator &&
      (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1");

    if (canRegisterSw) {
      const hadController = !!navigator.serviceWorker.controller;
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (hadController) {
          showToast("说明书内容已更新", "刷新", () => location.reload());
        }
      });
    }
  }

  // Printable Complete Booklet Builder
  let printManualBuilt = false;

  function buildPrintManual() {
    const container = document.getElementById("printManual");
    if (!container || printManualBuilt) return container;

    const meta = DATA.meta || {};
    const imgs = DATA.images || {};
    const quickMatrix = DATA.quickMatrix || [];
    const panelKeys = DATA.panelKeys || [];

    const fmtPrintKey = (text) => text.replace(/「([^」]+)」/g, '<span class="pm-key">$1</span>');

    const highlightsHtml = (meta.highlights || []).map(([k, v]) => `
      <div class="pm-spec-pill">
        <span class="pm-spec-pill-k">${k}</span>
        <strong class="pm-spec-pill-v">${v}</strong>
      </div>
    `).join("");

    const quickRowsHtml = quickMatrix.map(row => `
      <tr>
        <td class="pm-strong">${row.scene}</td>
        <td>${row.panel}</td>
        <td>${row.nozzle}</td>
        <td>${row.place}</td>
        <td class="pm-num">${row.time}</td>
        <td>${fmtPrintKey(row.finish)}</td>
      </tr>
    `).join("");

    const safetyHtml = SAFETY_ITEMS.map(item => `
      <li class="pm-safety-item ${item.critical ? "is-critical" : ""}">
        <span class="pm-safety-num">${String(item.num).padStart(2, "0")}</span>
        <span class="pm-safety-text">${item.text}</span>
        <span class="pm-safety-tag ${item.critical ? "is-critical" : ""}">${item.critical ? "重点 · " : ""}${item.cat}</span>
      </li>
    `).join("");

    const pinsHtml = PARTS.map(p => `
      <span class="pm-pin" style="left:${p.x}%; top:${p.y}%;">${p.id}</span>
    `).join("");

    const partsRowsHtml = PARTS.map(p => `
      <tr>
        <td class="pm-num-cell">${String(p.id).padStart(2, "0")}</td>
        <td class="pm-strong pm-nowrap">${p.name}</td>
        <td class="pm-muted pm-nowrap">${p.group}</td>
        <td>${p.desc}</td>
      </tr>
    `).join("");

    const panelKeysHtml = panelKeys.map(k => `
      <div class="pm-panel-item">
        <span class="pm-key">${k.key}</span>
        <span>${k.desc}</span>
      </div>
    `).join("");

    const modesHtml = MODES.map((m, idx) => `
      <section class="pm-mode-card">
        <div class="pm-mode-head">
          <div class="pm-mode-title">
            <span class="pm-mode-num">3.${idx + 1}</span>
            <h3>${m.title}</h3>
          </div>
          <span class="pm-mode-badge">${m.page}</span>
        </div>
        <p class="pm-mode-summary">${m.summary}</p>
        <div class="pm-mode-body">
          <div class="pm-mode-steps-col">
            <ol class="pm-steps">
              ${m.steps.map(s => `<li>${fmtPrintKey(s)}</li>`).join("")}
            </ol>
            ${m.warning ? `<div class="pm-note pm-note-warn"><strong>注意：</strong>${fmtPrintKey(m.warning)}</div>` : ""}
            ${m.note ? `<div class="pm-note"><strong>提示：</strong>${fmtPrintKey(m.note)}</div>` : ""}
          </div>
          <figure class="pm-mode-fig">
            <img src="${m.diagram}" alt="${m.title}示意图">
            <figcaption>${m.diagramCap}</figcaption>
          </figure>
        </div>
      </section>
    `).join("");

    const maintStepsHtml = MAINT_STEPS.map(s => `<li>${s}</li>`).join("");

    const faultRowsHtml = [];
    FAULTS.forEach(f => {
      f.rows.forEach((r, idx) => {
        faultRowsHtml.push(`
          <tr>
            ${idx === 0 ? `<td class="pm-num-cell" rowspan="${f.rows.length}">${String(f.num).padStart(2, "0")}</td>` : ""}
            ${idx === 0 ? `<td class="pm-strong pm-symptom" rowspan="${f.rows.length}">${f.symptom}</td>` : ""}
            <td>${r.cause}</td>
            <td>${r.action}</td>
          </tr>
        `);
      });
    });

    const specsRowsHtml = SPECS.map(([k, v]) => `
      <tr>
        <td class="pm-spec-k">${k}</td>
        <td class="pm-spec-v">${v}</td>
      </tr>
    `).join("");

    container.innerHTML = `
      <!-- COVER & QUICK REFERENCE -->
      <section class="pm-cover">
        <div class="pm-cover-top">
          <div class="pm-cover-brand">
            <span class="pm-mark">PW</span>
            <span>${meta.model || "PW300"} · USER MANUAL</span>
          </div>
          <span class="pm-cover-doc">产品使用说明书</span>
        </div>

        <div class="pm-cover-hero">
          <div>
            <div class="pm-cover-kicker">${meta.model || "PW300"} 使用说明书</div>
            <h1 class="pm-cover-title">${meta.name || "智能真空包装机"}</h1>
            <p class="pm-cover-sub">${meta.subtitle || ""}</p>
            <div class="pm-spec-strip">${highlightsHtml}</div>
          </div>
          <figure class="pm-cover-art">
            <img src="${imgs.overview}" alt="PW300 整机外观示意图">
          </figure>
        </div>

        <div class="pm-toc-box">
          <div class="pm-subhead">目录 CONTENTS</div>
          <div class="pm-toc-grid">
            <div><strong>一、安全指引</strong><span>用电、环境与操作安全须知（13 条）</span></div>
            <div><strong>二、结构指南</strong><span>整机部件标注图与 13 项部件说明</span></div>
            <div><strong>三、操作指南</strong><span>功能面板说明与 7 种模式完整步骤</span></div>
            <div><strong>四、清洁与维护</strong><span>过滤杯、上盖存放与气嘴拆洗步骤</span></div>
            <div><strong>五、常见故障及排除</strong><span>7 类常见异常的原因与处理措施</span></div>
            <div><strong>六、产品规格参数</strong><span>额定电源、真空度、尺寸与封口规格</span></div>
          </div>
        </div>

        <div class="pm-quick-box">
          <div class="pm-subhead">常用包装模式速查表 QUICK REFERENCE</div>
          <table class="pm-table pm-table-compact">
            <thead>
              <tr>
                <th>使用场景</th>
                <th>面板模式</th>
                <th>抽气嘴</th>
                <th>袋口 / 软管位置</th>
                <th>建议封口</th>
                <th>封口方式</th>
              </tr>
            </thead>
            <tbody>${quickRowsHtml}</tbody>
          </table>
        </div>

        <div class="pm-cover-foot">
          <span>制造商：${meta.maker || ""}</span>
          <span>${meta.disclaimer || ""}</span>
        </div>
      </section>

      <!-- CHAPTER 1: SAFETY -->
      <section class="pm-chapter pm-break-before">
        <header class="pm-ch-head">
          <span class="pm-ch-kicker">CHAPTER 01 · SAFETY</span>
          <h2>一、安全指引</h2>
          <p>使用本产品前请仔细阅读并严格遵守以下 13 项安全注意事项（带橙色标记为重点警示）。</p>
        </header>
        <ol class="pm-safety-list">${safetyHtml}</ol>
      </section>

      <!-- CHAPTER 2: STRUCTURE -->
      <section class="pm-chapter pm-break-before">
        <header class="pm-ch-head">
          <span class="pm-ch-kicker">CHAPTER 02 · STRUCTURE</span>
          <h2>二、结构指南</h2>
          <p>对照图示编号与下方部件表，熟悉整机各部位名称与功能。</p>
        </header>
        <figure class="pm-struct-fig">
          <div class="pm-pin-stage">
            <img src="${imgs.structure}" alt="PW300 整机结构示意图">
            ${pinsHtml}
          </div>
          <figcaption>图示状态：上盖打开、抽气嘴伸出（编号 1–13 对应下表部件）</figcaption>
        </figure>
        <table class="pm-table pm-table-compact">
          <thead>
            <tr>
              <th>编号</th>
              <th>部件名称</th>
              <th>所属组件</th>
              <th>功能与使用说明</th>
            </tr>
          </thead>
          <tbody>${partsRowsHtml}</tbody>
        </table>
      </section>

      <!-- CHAPTER 3: OPERATIONS -->
      <section class="pm-chapter pm-break-before">
        <header class="pm-ch-head">
          <span class="pm-ch-kicker">CHAPTER 03 · OPERATION</span>
          <h2>三、操作指南</h2>
          <p>包含功能面板按键说明，以及单封口、抽真空、外抽真空罐与充气封口等全部 7 种操作流程。</p>
        </header>
        <div class="pm-panel-box">
          <div class="pm-subhead">功能面板按键说明 CONTROL PANEL</div>
          <div class="pm-panel-grid">${panelKeysHtml}</div>
        </div>
        <div class="pm-modes-wrap">${modesHtml}</div>
      </section>

      <!-- CHAPTER 4: MAINTENANCE -->
      <section class="pm-chapter pm-break-before">
        <header class="pm-ch-head">
          <span class="pm-ch-kicker">CHAPTER 04 · MAINTENANCE</span>
          <h2>四、清洁与维护</h2>
          <p>定期清理过滤杯与抽气嘴，闲置时保持上盖开锁状态，可有效延长使用寿命。</p>
        </header>
        <div class="pm-maint-grid">
          <div class="pm-card">
            <h3>4.1 过滤杯取出与倾倒</h3>
            <p>请及时倒出过滤杯内的积水，水位切勿超过警戒线，以免水份被吸入真空泵导致损坏。向上拔出过滤杯，打开杯盖即可倾倒。</p>
            <figure class="pm-fig">
              <img src="${imgs.filterCup}" alt="过滤杯取出与倾倒示意图">
            </figure>
          </div>
          <div class="pm-card">
            <h3>4.2 上盖存放（开锁状态）</h3>
            <p>机器闲置时，请先收回抽气嘴，合下上盖并保持<strong>开锁状态</strong>。<strong>切勿锁紧上盖</strong>，以免海绵条长期受压变形，影响抽真空效果。</p>
            <figure class="pm-fig">
              <img src="${imgs.overview}" alt="上盖开锁状态存放示意图">
            </figure>
          </div>
        </div>
        <div class="pm-card pm-nozzle-card">
          <h3>4.3 气嘴清洁及更换</h3>
          <p>如抽气嘴堵塞导致吸力下降或无法抽真空，请拔下电源插头后按以下步骤拆洗疏通：</p>
          <div class="pm-mode-body">
            <div>
              <ol class="pm-steps">${maintStepsHtml}</ol>
              <div class="pm-note"><strong>提示：</strong>抽气嘴属于易损件；若无法疏通或已损坏，请联系经销商购买更换。</div>
            </div>
            <figure class="pm-mode-fig">
              <img src="${imgs.nozzleDisassembly}" alt="抽气嘴组件分解示意图">
              <figcaption>组件分解：气嘴主体 · 硅胶尾盖 · 气管 · 清洁针</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <!-- CHAPTER 5: TROUBLESHOOTING -->
      <section class="pm-chapter pm-break-before">
        <header class="pm-ch-head">
          <span class="pm-ch-kicker">CHAPTER 05 · TROUBLESHOOTING</span>
          <h2>五、常见故障及排除</h2>
          <p>使用过程中如遇异常，请按下方故障现象逐项对照排查处理。</p>
        </header>
        <table class="pm-table pm-fault-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>故障现象</th>
              <th>原因分析</th>
              <th>处理措施</th>
            </tr>
          </thead>
          <tbody>${faultRowsHtml.join("")}</tbody>
        </table>
      </section>

      <!-- CHAPTER 6: SPECS -->
      <section class="pm-chapter pm-break-before pm-specs-chapter">
        <header class="pm-ch-head">
          <span class="pm-ch-kicker">CHAPTER 06 · SPECIFICATIONS</span>
          <h2>六、产品规格参数</h2>
          <p>${meta.model || "PW300"} ${meta.name || "智能真空包装机"}主要技术参数与供电说明。</p>
        </header>
        <div class="pm-specs-grid">
          <table class="pm-table pm-spec-table">
            <thead>
              <tr>
                <th>参数项目</th>
                <th>规格值</th>
              </tr>
            </thead>
            <tbody>${specsRowsHtml}</tbody>
          </table>
          <div class="pm-card">
            <h3>整机外观与供电说明</h3>
            <figure class="pm-fig pm-fig-sm">
              <img src="${imgs.overview}" alt="PW300 整机外观与尺寸示意图">
            </figure>
            <div class="pm-note">
              <strong>整机尺寸：</strong>400 × 200 × 105 (mm)<br>
              <strong>制造商：</strong>${meta.maker || ""}<br>
              <strong>供电说明：</strong>${meta.powerNote || ""}
            </div>
          </div>
        </div>

        <div class="pm-memo-box">
          <div class="pm-subhead">购买与维护备忘 OWNER NOTES</div>
          <table class="pm-table pm-memo-table">
            <tbody>
              <tr>
                <td class="pm-spec-k">购买日期</td>
                <td></td>
                <td class="pm-spec-k">购买渠道 / 订单号</td>
                <td></td>
              </tr>
              <tr>
                <td class="pm-spec-k">售后联系方式</td>
                <td colspan="3"></td>
              </tr>
              <tr>
                <td class="pm-spec-k">配件更换 / 清理记录</td>
                <td colspan="3" class="pm-memo-tall"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="pm-end-foot">
          <span>${meta.model || "PW300"} ${meta.name || ""}使用说明书 · ${meta.maker || ""}</span>
          <span>${meta.disclaimer || ""}</span>
        </footer>
      </section>
    `;

    printManualBuilt = true;
    return container;
  }

  function printBooklet() {
    const container = buildPrintManual();
    if (!container) { window.print(); return; }
    const imgs = Array.from(container.querySelectorAll("img"));
    const ready = imgs.map(img => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise(resolve => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      });
    });
    Promise.all(ready).then(() => window.print());
  }

  window.addEventListener("beforeprint", buildPrintManual);
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(() => buildPrintManual(), { timeout: 1500 });
  } else {
    setTimeout(buildPrintManual, 600);
  }

  // Init
  initPins();
  renderWizard();
  renderStructure();
  renderModeTabs();
  renderModeContent();
  renderSim();
  renderMaint();
  renderSafety();
  renderFaults();
  renderSpecs();
  initShell();
  initPwa();
})();
