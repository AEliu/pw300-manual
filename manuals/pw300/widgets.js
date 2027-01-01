/* PW300 Entry Bootstrap: Mode Wizard + Hardware Panel Simulator */
(() => {
  const MK = window.ManualKit;
  const DATA = window.PW300_MANUAL;
  if (!MK || !DATA) return;

  // 1. Initialize shared shell, renderer, search, print booklet & PWA
  const shell = MK.initShell({ themeStorageKey: "pw300_theme" });
  const manual = MK.createManualRenderer(DATA);

  MK.initSearch(manual.buildSearchIndex(), (hit) => {
    if (hit.partId) manual.selectPart(hit.partId);
    if (hit.modeId) manual.selectMode(hit.modeId);
    if (hit.faultNum) manual.selectFault(hit.faultNum);
    shell.switchView(hit.view);
  });

  MK.initPrintBooklet(DATA);
  MK.initPwa("./sw.js");

  // 2. PW300 Hardware Control Panel Simulator
  const sim = { mode: "flat", moisture: "dry", time: 4, nozzle: false, running: false, countdown: 0, timerId: null };

  const stopSimTimer = () => {
    if (sim.timerId) {
      clearInterval(sim.timerId);
      sim.timerId = null;
    }
  };

  const renderSim = (msg) => {
    document.getElementById("led-dry").classList.toggle("on", sim.mode === "textured" && sim.moisture === "dry");
    document.getElementById("led-wet").classList.toggle("on", sim.mode === "textured" && sim.moisture === "wet");
    document.getElementById("led-flat").classList.toggle("on", sim.mode === "flat");
    document.getElementById("led-rice").classList.toggle("on", sim.mode === "rice");
    document.getElementById("led-run").classList.toggle("green", !!sim.running);
    document.getElementById("led-nozzle").classList.toggle("on", sim.nozzle);
    document.getElementById("simTimer").textContent = sim.running === "seal" ? sim.countdown : sim.time;

    const modeMap = {
      flat: "平面袋",
      rice: "米砖袋",
      textured: sim.moisture === "wet" ? "纹路袋 · 湿性" : "纹路袋 · 干性"
    };
    const stateMap = { false: "待机", vacuum: "抽真空中...", seal: "倒计时封口中..." };
    document.getElementById("simModeText").textContent = modeMap[sim.mode];
    document.getElementById("simTimeText").textContent = sim.time + " 秒";
    document.getElementById("simNozzleText").textContent = sim.nozzle ? "已伸出" : "已收回";
    document.getElementById("simStateText").textContent = stateMap[String(sim.running)];
    if (msg) document.getElementById("simLog").textContent = msg;
  };

  const startSealCountdown = (reason) => {
    stopSimTimer();
    if (sim.nozzle) sim.nozzle = false;
    sim.running = "seal";
    sim.countdown = sim.time;
    renderSim(`${reason} 气嘴收回并开始 ${sim.time} 秒加热封口...`);
    sim.timerId = setInterval(() => {
      sim.countdown -= 1;
      if (sim.countdown <= 0) {
        stopSimTimer();
        sim.running = false;
        renderSim("“滴滴”！封口完成。请双手按左右开盖按钮解开锁扣，抬起上盖取出。");
      } else {
        renderSim();
      }
    }, 1000);
  };

  const syncSimToCurrentMode = () => {
    stopSimTimer();
    const mode = manual.getActiveMode();
    if (!mode || !mode.simConfig) return;
    sim.mode = mode.simConfig.mode;
    sim.moisture = mode.simConfig.moisture;
    sim.time = mode.simConfig.time;
    sim.nozzle = mode.simConfig.nozzle;
    sim.running = false;
    renderSim(`已同步「${mode.title}」的推荐设置。`);
  };

  document.getElementById("simMinus").addEventListener("click", () => {
    if (!sim.running) {
      sim.time = Math.max(1, sim.time - 1);
      renderSim(`封口时间设为 ${sim.time} 秒。`);
    }
  });
  document.getElementById("simPlus").addEventListener("click", () => {
    if (!sim.running) {
      sim.time = Math.min(9, sim.time + 1);
      renderSim(`封口时间设为 ${sim.time} 秒。`);
    }
  });
  document.getElementById("simTextured").addEventListener("click", () => {
    if (sim.running) return;
    if (sim.mode !== "textured") {
      sim.mode = "textured";
      sim.moisture = "dry";
      renderSim("已切换至「纹路袋 · 干性」模式。");
    } else {
      sim.moisture = sim.moisture === "dry" ? "wet" : "dry";
      renderSim(`已切换至「纹路袋 · ${sim.moisture === "wet" ? "湿性" : "干性"}」模式。`);
    }
  });
  document.getElementById("simFlatRice").addEventListener("click", () => {
    if (sim.running) return;
    if (sim.mode === "flat") {
      sim.mode = "rice";
      sim.time = 5;
      renderSim("已切换至「米砖袋」模式（建议封口 5–6 秒）。");
    } else {
      sim.mode = "flat";
      sim.time = 4;
      renderSim("已切换至「平面袋」模式（建议封口 4–5 秒）。");
    }
  });
  document.getElementById("simStartStop").addEventListener("click", () => {
    if (sim.running) {
      stopSimTimer();
      sim.running = false;
      renderSim("已暂停 / 停止当前运行。");
      return;
    }
    if (sim.mode === "flat" && !sim.nozzle) {
      startSealCountdown("单封口模式：");
    } else {
      sim.running = "vacuum";
      renderSim(sim.mode === "textured"
        ? "抽真空中... 可按「封口」提前封口，或等设定值自动封口。"
        : "抽真空中... 抽好后请按「气嘴进出/封口」键才能封口！");
    }
  });
  document.getElementById("simNozzleSeal").addEventListener("click", () => {
    if (sim.running === "vacuum") { startSealCountdown("触发封口："); return; }
    if (sim.running === "seal") return;
    sim.nozzle = !sim.nozzle;
    renderSim(sim.nozzle ? "气嘴已伸出（注意防止划伤手指）。" : "气嘴已收回。");
  });
  document.getElementById("simSyncMode").addEventListener("click", syncSimToCurrentMode);
  document.getElementById("simReset").addEventListener("click", () => {
    stopSimTimer();
    Object.assign(sim, { mode: "flat", moisture: "dry", time: 4, nozzle: false, running: false, countdown: 0, timerId: null });
    renderSim("面板已复位至待机状态。");
  });

  // 3. PW300 Quick Mode Selector Wizard
  const wizard = { bag: "flat", action: "vacuum", moisture: "dry" };

  const renderWizard = () => {
    const { bag, action, moisture } = wizard;
    const isCanister = bag === "canister";
    document.querySelectorAll("#wizAction .pill").forEach((p) => {
      p.disabled = isCanister && p.dataset.val !== "vacuum";
    });
    if (isCanister && action !== "vacuum") wizard.action = "vacuum";

    document.querySelectorAll("#wizBag .pill").forEach((p) => p.classList.toggle("active", p.dataset.val === bag));
    document.querySelectorAll("#wizAction .pill").forEach((p) => p.classList.toggle("active", p.dataset.val === wizard.action));
    document.querySelectorAll("#wizMoisture .pill").forEach((p) => p.classList.toggle("active", p.dataset.val === moisture));

    const showMoisture = bag === "textured" && wizard.action === "vacuum";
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
    } else if (wizard.action === "seal") {
      targetId = "seal-only";
    } else if (wizard.action === "inflate") {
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

    const mode = DATA.modes.find((m) => m.id === targetId);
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
      manual.selectMode(targetId);
      syncSimToCurrentMode();
      shell.switchView("operations");
    });
  };

  document.querySelectorAll("#wizBag .pill").forEach((p) => p.addEventListener("click", () => { wizard.bag = p.dataset.val; renderWizard(); }));
  document.querySelectorAll("#wizAction .pill").forEach((p) => p.addEventListener("click", () => { if (!p.disabled) { wizard.action = p.dataset.val; renderWizard(); } }));
  document.querySelectorAll("#wizMoisture .pill").forEach((p) => p.addEventListener("click", () => { wizard.moisture = p.dataset.val; renderWizard(); }));

  renderSim();
  renderWizard();
})();
