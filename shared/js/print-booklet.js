/* Shared ManualKit Complete A4 Printable Booklet Builder */
window.ManualKit = window.ManualKit || {};

(() => {
  const MK = window.ManualKit;

  MK.initPrintBooklet = (data) => {
    let built = false;

    const build = () => {
      const container = document.getElementById("printManual");
      if (!container || built) return container;

      const meta = data.meta || {};
      const imgs = data.images || {};
      const parts = data.parts || [];
      const modes = data.modes || [];
      const maintCards = data.maintCards || [];
      const maintSteps = data.maintSteps || [];
      const maintNozzle = data.maintNozzle || {};
      const safetyItems = data.safetyItems || [];
      const faults = data.faults || [];
      const specs = data.specs || [];
      const quickMatrix = data.quickMatrix || [];
      const panelKeys = data.panelKeys || [];

      const fmtKey = (text) => MK.formatKeyChips(text, "pm-key");

      const highlightsHtml = (meta.highlights || []).map(([k, v]) => `
        <div class="pm-spec-pill">
          <span class="pm-spec-pill-k">${k}</span>
          <strong class="pm-spec-pill-v">${v}</strong>
        </div>
      `).join("");

      const quickRowsHtml = quickMatrix.map((row) => `
        <tr>
          <td class="pm-strong">${row.scene}</td>
          <td>${row.panel}</td>
          <td>${row.nozzle}</td>
          <td>${row.place}</td>
          <td class="pm-num">${row.time}</td>
          <td>${fmtKey(row.finish)}</td>
        </tr>
      `).join("");

      const safetyHtml = safetyItems.map((item) => `
        <li class="pm-safety-item ${item.critical ? "is-critical" : ""}">
          <span class="pm-safety-num">${String(item.num).padStart(2, "0")}</span>
          <span class="pm-safety-text">${item.text}</span>
          <span class="pm-safety-tag ${item.critical ? "is-critical" : ""}">${item.critical ? "重点 · " : ""}${item.cat}</span>
        </li>
      `).join("");

      const pinsHtml = parts.map((p) => `
        <span class="pm-pin" style="left:${p.x}%; top:${p.y}%;">${p.id}</span>
      `).join("");

      const partsRowsHtml = parts.map((p) => `
        <tr>
          <td class="pm-num-cell">${String(p.id).padStart(2, "0")}</td>
          <td class="pm-strong pm-nowrap">${p.name}</td>
          <td class="pm-muted pm-nowrap">${p.group}</td>
          <td>${p.desc}</td>
        </tr>
      `).join("");

      const panelKeysHtml = panelKeys.map((k) => `
        <div class="pm-panel-item">
          <span class="pm-key">${k.key}</span>
          <span>${k.desc}</span>
        </div>
      `).join("");

      const modesHtml = modes.map((m, idx) => `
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
                ${m.steps.map((s) => `<li>${fmtKey(s)}</li>`).join("")}
              </ol>
              ${m.warning ? `<div class="pm-note pm-note-warn"><strong>注意：</strong>${fmtKey(m.warning)}</div>` : ""}
              ${m.note ? `<div class="pm-note"><strong>提示：</strong>${fmtKey(m.note)}</div>` : ""}
            </div>
            <figure class="pm-mode-fig">
              <img src="${m.diagram}" alt="${m.title}示意图">
              <figcaption>${m.diagramCap}</figcaption>
            </figure>
          </div>
        </section>
      `).join("");

      const maintCardsHtml = maintCards.map((c, i) => `
        <div class="pm-card">
          <h3>4.${i + 1} ${c.title}</h3>
          <p>${c.descHtml}</p>
          <figure class="pm-fig">
            <img src="${c.image}" alt="${c.title}示意图">
          </figure>
        </div>
      `).join("");

      const faultRowsHtml = [];
      faults.forEach((f) => {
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

      const specsRowsHtml = specs.map(([k, v]) => `
        <tr>
          <td class="pm-spec-k">${k}</td>
          <td class="pm-spec-v">${v}</td>
        </tr>
      `).join("");

      container.innerHTML = `
        <section class="pm-cover">
          <div class="pm-cover-top">
            <div class="pm-cover-brand">
              <span class="pm-mark">${meta.shortMark || "PW"}</span>
              <span>${meta.model || ""} · USER MANUAL</span>
            </div>
            <span class="pm-cover-doc">产品使用说明书</span>
          </div>

          <div class="pm-cover-hero">
            <div>
              <div class="pm-cover-kicker">${meta.model || ""} 使用说明书</div>
              <h1 class="pm-cover-title">${meta.name || ""}</h1>
              <p class="pm-cover-sub">${meta.subtitle || ""}</p>
              <div class="pm-spec-strip">${highlightsHtml}</div>
            </div>
            <figure class="pm-cover-art">
              <img src="${imgs.overview}" alt="${meta.model || ""} 整机外观示意图">
            </figure>
          </div>

          <div class="pm-toc-box">
            <div class="pm-subhead">目录 CONTENTS</div>
            <div class="pm-toc-grid">
              <div><strong>一、安全指引</strong><span>用电、环境与操作安全须知（${safetyItems.length} 条）</span></div>
              <div><strong>二、结构指南</strong><span>整机部件标注图与 ${parts.length} 项部件说明</span></div>
              <div><strong>三、操作指南</strong><span>功能面板说明与 ${modes.length} 种模式完整步骤</span></div>
              <div><strong>四、清洁与维护</strong><span>日常清理、存放与易损件维护步骤</span></div>
              <div><strong>五、常见故障及排除</strong><span>${faults.length} 类常见异常的原因与处理措施</span></div>
              <div><strong>六、产品规格参数</strong><span>额定电源、技术参数与尺寸说明</span></div>
            </div>
          </div>

          ${quickMatrix.length ? `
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
          </div>` : ""}

          <div class="pm-cover-foot">
            <span>制造商：${meta.maker || ""}</span>
            <span>${meta.disclaimer || ""}</span>
          </div>
        </section>

        <section class="pm-chapter pm-break-before">
          <header class="pm-ch-head">
            <span class="pm-ch-kicker">CHAPTER 01 · SAFETY</span>
            <h2>一、安全指引</h2>
            <p>使用本产品前请仔细阅读并严格遵守以下 ${safetyItems.length} 项安全注意事项（带橙色标记为重点警示）。</p>
          </header>
          <ol class="pm-safety-list">${safetyHtml}</ol>
        </section>

        <section class="pm-chapter pm-break-before">
          <header class="pm-ch-head">
            <span class="pm-ch-kicker">CHAPTER 02 · STRUCTURE</span>
            <h2>二、结构指南</h2>
            <p>对照图示编号与下方部件表，熟悉整机各部位名称与功能。</p>
          </header>
          <figure class="pm-struct-fig">
            <div class="pm-pin-stage">
              <img src="${imgs.structure}" alt="${meta.model || ""} 整机结构示意图">
              ${pinsHtml}
            </div>
            <figcaption>${meta.structureCaption || `编号 1–${parts.length} 对应下表部件`}</figcaption>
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

        <section class="pm-chapter pm-break-before">
          <header class="pm-ch-head">
            <span class="pm-ch-kicker">CHAPTER 03 · OPERATION</span>
            <h2>三、操作指南</h2>
            <p>包含功能面板按键说明，以及全部 ${modes.length} 种包装操作流程。</p>
          </header>
          ${panelKeys.length ? `
          <div class="pm-panel-box">
            <div class="pm-subhead">功能面板按键说明 CONTROL PANEL</div>
            <div class="pm-panel-grid">${panelKeysHtml}</div>
          </div>` : ""}
          <div class="pm-modes-wrap">${modesHtml}</div>
        </section>

        <section class="pm-chapter pm-break-before">
          <header class="pm-ch-head">
            <span class="pm-ch-kicker">CHAPTER 04 · MAINTENANCE</span>
            <h2>四、清洁与维护</h2>
            <p>${meta.maintIntro || "定期清洁维护，可有效延长使用寿命。"}</p>
          </header>
          <div class="pm-maint-grid">${maintCardsHtml}</div>
          <div class="pm-card pm-nozzle-card">
            <h3>4.${maintCards.length + 1} ${maintNozzle.title || "气嘴清洁及更换"}</h3>
            <p>${maintNozzle.intro || ""}</p>
            <div class="pm-mode-body">
              <div>
                <ol class="pm-steps">${maintSteps.map((s) => `<li>${s}</li>`).join("")}</ol>
                ${maintNozzle.tip ? `<div class="pm-note"><strong>提示：</strong>${maintNozzle.tip}</div>` : ""}
              </div>
              <figure class="pm-mode-fig">
                <img src="${maintNozzle.image || imgs.nozzleDisassembly}" alt="${maintNozzle.title || ""}示意图">
                <figcaption>${maintNozzle.caption || ""}</figcaption>
              </figure>
            </div>
          </div>
        </section>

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

        <section class="pm-chapter pm-break-before pm-specs-chapter">
          <header class="pm-ch-head">
            <span class="pm-ch-kicker">CHAPTER 06 · SPECIFICATIONS</span>
            <h2>六、产品规格参数</h2>
            <p>${meta.model || ""} ${meta.name || ""}主要技术参数与供电说明。</p>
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
                <img src="${imgs.overview}" alt="${meta.model || ""} 整机外观与尺寸示意图">
              </figure>
              <div class="pm-note">
                <strong>整机尺寸：</strong>${meta.dimensions || ""}<br>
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
            <span>${meta.model || ""} ${meta.name || ""}使用说明书 · ${meta.maker || ""}</span>
            <span>${meta.disclaimer || ""}</span>
          </footer>
        </section>
      `;

      built = true;
      return container;
    };

    const printBooklet = () => {
      const container = build();
      if (!container) { window.print(); return; }
      const imgs = Array.from(container.querySelectorAll("img"));
      const ready = imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      });
      Promise.all(ready).then(() => window.print());
    };

    const printBtn = document.getElementById("printBtn");
    if (printBtn) printBtn.addEventListener("click", printBooklet);
    window.addEventListener("beforeprint", build);
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(build, { timeout: 1500 });
    } else {
      setTimeout(build, 600);
    }
  };
})();
