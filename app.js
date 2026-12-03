(function () {
  "use strict";

  // ==================== CLINICAL SCALE DEFINITIONS ====================
  const FREQUENCY_OPTIONS = [
    { value: 0, key: "1", label: "完全不会", sub: "过去两周几乎没有出现" },
    { value: 1, key: "2", label: "好几天", sub: "大约 2–6 天出现过" },
    { value: 2, key: "3", label: "超过一半的天数", sub: "大约 7–11 天出现过" },
    { value: 3, key: "4", label: "几乎每天", sub: "几乎天天如此（12–14 天）" }
  ];

  const IMPACT_OPTIONS = [
    { value: 0, label: "完全没有困难", sub: "日常工作、学习与社交基本不受影响" },
    { value: 1, label: "有些困难", sub: "需要多花一点力气维持日常事务" },
    { value: 2, label: "非常困难", sub: "明显影响了效率、家务或人际相处" },
    { value: 3, label: "极其困难", sub: "已经很难正常维持工作或日常生活" }
  ];

  const PHQ9_QUESTIONS = [
    { id: "phq1", scale: "PHQ-9", tag: "兴趣与动力", text: "做事时提不起劲或没有兴趣" },
    { id: "phq2", scale: "PHQ-9", tag: "低落情绪", text: "感到心情低落、沮丧或绝望" },
    { id: "phq3", scale: "PHQ-9", tag: "睡眠节律", text: "入睡困难、睡不安稳或睡眠过多" },
    { id: "phq4", scale: "PHQ-9", tag: "精力与疲劳", text: "感觉疲倦或没有活力" },
    { id: "phq5", scale: "PHQ-9", tag: "食欲变化", text: "食欲不振或吃太多" },
    { id: "phq6", scale: "PHQ-9", tag: "自我评价", text: "觉得自己很糟——或觉得自己很失败，或让自己或家人失望" },
    { id: "phq7", scale: "PHQ-9", tag: "注意力", text: "对事物专注有困难，例如阅读报纸或看电视时" },
    { id: "phq8", scale: "PHQ-9", tag: "精神运动状态", text: "动作或说话速度缓慢到别人已经察觉？或正好相反——烦躁或坐立不安、动来动去的情况更胜于平常" },
    { id: "phq9", scale: "PHQ-9", tag: "安全警示项", text: "有不如死掉或用某种方式伤害自己的念头" }
  ];

  const GAD7_QUESTIONS = [
    { id: "gad1", scale: "GAD-7", tag: "紧张急切", text: "感觉紧张、焦虑或急切" },
    { id: "gad2", scale: "GAD-7", tag: "担忧控制", text: "不能够停止或控制担忧" },
    { id: "gad3", scale: "GAD-7", tag: "泛化担忧", text: "对各种各样的事情担忧过多" },
    { id: "gad4", scale: "GAD-7", tag: "放松困难", text: "很难放松下来" },
    { id: "gad5", scale: "GAD-7", tag: "坐立不安", text: "由于不安而无法静坐" },
    { id: "gad6", scale: "GAD-7", tag: "易怒烦躁", text: "变得容易烦恼或急躁" },
    { id: "gad7", scale: "GAD-7", tag: "恐惧预感", text: "感到似乎将有可怕的事情发生而害怕" }
  ];

  const STORAGE_KEY = "mental_wellbeing_phq9_gad7_history_v1";

  // ==================== STATE ====================
  const state = {
    mode: "both", // 'both' | 'phq9' | 'gad7'
    layout: "step", // 'step' | 'list'
    questions: [],
    answers: {},
    impact: null,
    currentIndex: 0,
    inImpactStep: false,
    autoAdvanceTimer: null,
    lastReport: null
  };

  // ==================== DOM REFERENCES ====================
  const views = {
    welcome: document.getElementById("view-welcome"),
    quiz: document.getElementById("view-quiz"),
    result: document.getElementById("view-result")
  };

  const els = {
    modeCards: Array.from(document.querySelectorAll(".mode-card")),
    btnStart: document.getElementById("btn-start"),
    btnBackHome: document.getElementById("btn-back-home"),
    btnResultHome: document.getElementById("btn-result-home"),
    btnRetake: document.getElementById("btn-retake"),
    btnLayoutStep: document.getElementById("btn-layout-step"),
    btnLayoutList: document.getElementById("btn-layout-list"),

    scaleBadge: document.getElementById("quiz-scale-badge"),
    progressText: document.getElementById("quiz-progress-text"),
    progressBar: document.getElementById("quiz-progress-bar"),
    progressFill: document.getElementById("quiz-progress-fill"),
    dotNav: document.getElementById("quiz-dot-nav"),

    stepContainer: document.getElementById("quiz-step-container"),
    stepQIndex: document.getElementById("step-q-index"),
    stepQText: document.getElementById("quiz-section-title"),
    stepOptions: document.getElementById("step-options"),
    btnPrevQ: document.getElementById("btn-prev-q"),
    btnNextQ: document.getElementById("btn-next-q"),

    listContainer: document.getElementById("quiz-list-container"),
    listBody: document.getElementById("list-questions-body"),
    listStatus: document.getElementById("list-completion-status"),
    btnSubmitList: document.getElementById("btn-submit-list"),

    impactContainer: document.getElementById("quiz-impact-container"),
    impactOptions: document.getElementById("impact-options"),
    btnImpactBack: document.getElementById("btn-impact-back"),
    btnFinish: document.getElementById("btn-finish-assessment"),

    reportMetaTime: document.getElementById("report-meta-time"),
    crisisBanner: document.getElementById("crisis-banner"),
    crisisTitle: document.getElementById("crisis-title"),
    crisisDesc: document.getElementById("crisis-desc"),
    scoreCardsGrid: document.getElementById("score-cards-grid"),
    symptomBreakdown: document.getElementById("symptom-breakdown"),
    impactSummaryLine: document.getElementById("impact-summary-line"),
    careSuggestions: document.getElementById("care-suggestions"),
    answerDetailTables: document.getElementById("answer-detail-tables"),
    btnCopySummary: document.getElementById("btn-copy-summary"),
    btnPrintReport: document.getElementById("btn-print-report"),

    btnOpenHistory: document.getElementById("btn-open-history"),
    btnOpenInfo: document.getElementById("btn-open-info"),
    historyCount: document.getElementById("history-count"),
    modalHistory: document.getElementById("modal-history"),
    modalInfo: document.getElementById("modal-info"),
    historyBody: document.getElementById("history-modal-body"),
    btnClearHistory: document.getElementById("btn-clear-history"),
    toast: document.getElementById("toast")
  };

  // ==================== HELPERS ====================
  function showView(name) {
    Object.keys(views).forEach((key) => {
      const active = key === name;
      views[key].hidden = !active;
      views[key].classList.toggle("active", active);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function formatDateTime(iso) {
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistoryItem(record) {
    try {
      const list = getHistory();
      list.unshift(record);
      const trimmed = list.slice(0, 30);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      updateHistoryBadge();
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function clearHistory() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    updateHistoryBadge();
    renderHistoryModal();
    showToast("已清空本地历史记录");
  }

  function updateHistoryBadge() {
    const count = getHistory().length;
    els.historyCount.textContent = String(count);
    els.historyCount.hidden = count === 0;
  }

  // ==================== SCORING & INTERPRETATION ====================
  function classifyPhq9(score) {
    if (score <= 4) {
      return {
        level: "正常范围（无抑郁症状）",
        css: "sev-none",
        color: "#2f7a5b",
        segIndex: 0,
        desc: "您过去两周的整体情绪较为平稳，未见明显的抑郁困扰信号。继续保持规律作息与日常自我照顾即可。"
      };
    }
    if (score <= 9) {
      return {
        level: "轻度抑郁情绪",
        css: "sev-mild",
        color: "#b37d1e",
        segIndex: 1,
        desc: "近期可能存在一定程度的情绪低落、疲惫或兴致减退，属于轻度心理负荷。通常可通过作息调整、倾诉与减压逐步缓解。"
      };
    }
    if (score <= 14) {
      return {
        level: "中度抑郁症状",
        css: "sev-mod",
        color: "#c96429",
        segIndex: 2,
        desc: "抑郁相关感受已在过去两周较为频繁地出现，可能正在消耗您的日常精力。建议认真关注自己的情绪需要，并考虑预约心理咨询或专业评估。"
      };
    }
    if (score <= 19) {
      return {
        level: "中重度抑郁症状",
        css: "sev-modsev",
        color: "#b94238",
        segIndex: 3,
        desc: "得分提示目前情绪负担较重，很可能已对工作、学习或生活节律造成明显影响。强烈建议尽快联系精神心理科医生或临床心理师获取专业支持。"
      };
    }
    return {
      level: "重度抑郁症状",
      css: "sev-sev",
      color: "#932732",
      segIndex: 4,
      desc: "您近期承受着非常沉重的情绪痛苦。请不要独自硬扛，建议尽快前往专业医疗机构心理科/精神科就诊，或联系身边信任的亲友陪伴支持。"
    };
  }

  function classifyGad7(score) {
    if (score <= 4) {
      return {
        level: "正常范围（无焦虑症状）",
        css: "sev-none",
        color: "#2f7a5b",
        segIndex: 0,
        desc: "过去两周您的焦虑与紧张水平处于正常波动范围内，能够较好地放松与应对日常压力。"
      };
    }
    if (score <= 9) {
      return {
        level: "轻度焦虑情绪",
        css: "sev-mild",
        color: "#b37d1e",
        segIndex: 1,
        desc: "近期可能感到思虑偏多、偶尔紧绷或不太容易放松。适当减少信息过载、规律运动与呼吸练习通常会有帮助。"
      };
    }
    if (score <= 14) {
      return {
        level: "中度焦虑症状",
        css: "sev-mod",
        color: "#c96429",
        segIndex: 2,
        desc: "过度担忧或紧张状态已经持续了一段时间，可能伴随着坐立不安或易烦躁。建议主动寻求心理咨询师或医生的专业指导。"
      };
    }
    return {
      level: "重度焦虑症状",
      css: "sev-sev",
      color: "#932732",
      segIndex: 3,
      desc: "强烈的紧张、控制不住的担忧或恐惧感可能正严重消耗您的身心。建议尽早前往医院心理科/精神科进行规范评估与干预。"
    };
  }

  function buildQuestionsForMode(mode) {
    if (mode === "phq9") return [...PHQ9_QUESTIONS];
    if (mode === "gad7") return [...GAD7_QUESTIONS];
    return [...PHQ9_QUESTIONS, ...GAD7_QUESTIONS];
  }

  // ==================== QUIZ FLOW ====================
  function startAssessment() {
    clearTimeout(state.autoAdvanceTimer);
    state.questions = buildQuestionsForMode(state.mode);
    state.answers = {};
    state.impact = null;
    state.currentIndex = 0;
    state.inImpactStep = false;
    state.layout = "step";

    els.btnLayoutStep.classList.add("active");
    els.btnLayoutList.classList.remove("active");

    renderQuizUI();
    showView("quiz");
  }

  function getAnsweredCount() {
    return state.questions.reduce((acc, q) => acc + (state.answers[q.id] !== undefined ? 1 : 0), 0);
  }

  function renderProgress() {
    const total = state.questions.length;
    const answered = getAnsweredCount();
    const pct = state.inImpactStep
      ? 100
      : Math.round(((state.currentIndex + (state.answers[state.questions[state.currentIndex]?.id] !== undefined ? 1 : 0)) / total) * 100);

    els.progressBar.setAttribute("aria-valuenow", String(pct));
    els.progressFill.style.width = `${Math.min(100, Math.max(4, pct))}%`;

    if (state.inImpactStep) {
      els.scaleBadge.textContent = "补充评估";
      els.scaleBadge.className = "scale-badge impact";
      els.progressText.textContent = `已完成全部 ${total} 题 · 最后一步`;
    } else if (state.layout === "list") {
      const modeLabel =
        state.mode === "both" ? "PHQ-9 + GAD-7 联合自测" : state.mode === "phq9" ? "PHQ-9 抑郁筛查" : "GAD-7 焦虑筛查";
      els.scaleBadge.textContent = modeLabel;
      els.scaleBadge.className = `scale-badge ${state.mode === "gad7" ? "gad" : ""}`;
      els.progressText.textContent = `已作答 ${answered} / ${total} 题`;
    } else {
      const q = state.questions[state.currentIndex];
      els.scaleBadge.textContent = q.scale === "PHQ-9" ? "PHQ-9 · 抑郁筛查" : "GAD-7 · 焦虑筛查";
      els.scaleBadge.className = `scale-badge ${q.scale === "GAD-7" ? "gad" : ""}`;
      els.progressText.textContent = `第 ${state.currentIndex + 1} 题 / 共 ${total} 题（已答 ${answered} 题）`;
    }

    // Dot navigation
    els.dotNav.innerHTML = "";
    if (!state.inImpactStep && state.layout === "step") {
      els.dotNav.hidden = false;
      state.questions.forEach((q, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "q-dot";
        if (state.answers[q.id] !== undefined) dot.classList.add("answered");
        if (idx === state.currentIndex) dot.classList.add("current");
        dot.textContent = String(idx + 1);
        dot.title = `跳至第 ${idx + 1} 题`;
        dot.addEventListener("click", () => {
          state.currentIndex = idx;
          renderQuizUI();
        });
        els.dotNav.appendChild(dot);
      });
    } else {
      els.dotNav.hidden = true;
    }
  }

  function renderQuizUI() {
    renderProgress();

    if (state.inImpactStep) {
      els.stepContainer.hidden = true;
      els.listContainer.hidden = true;
      els.impactContainer.hidden = false;
      renderImpactStep();
      return;
    }

    els.impactContainer.hidden = true;

    if (state.layout === "step") {
      els.stepContainer.hidden = false;
      els.listContainer.hidden = true;
      renderStepQuestion();
    } else {
      els.stepContainer.hidden = true;
      els.listContainer.hidden = false;
      renderListView();
    }
  }

  function renderStepQuestion() {
    const q = state.questions[state.currentIndex];
    const total = state.questions.length;
    const currentVal = state.answers[q.id];

    els.stepQIndex.textContent = `${q.scale} · 题目 ${String(state.currentIndex + 1).padStart(2, "0")}`;
    els.stepQText.textContent = q.text;

    els.stepOptions.innerHTML = "";
    FREQUENCY_OPTIONS.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `option-btn${currentVal === opt.value ? " selected" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(currentVal === opt.value));
      btn.innerHTML = `
        <div class="option-left">
          <span class="option-key">${opt.key}</span>
          <div>
            <div class="option-label">${opt.label}</div>
            <div class="option-sub">${opt.sub}</div>
          </div>
        </div>
        <span class="option-score">${opt.value} 分</span>
      `;
      btn.addEventListener("click", () => selectStepOption(q.id, opt.value));
      els.stepOptions.appendChild(btn);
    });

    els.btnPrevQ.disabled = state.currentIndex === 0;
    const isLast = state.currentIndex === total - 1;
    els.btnNextQ.querySelector("span").textContent = isLast ? "下一步：完成自测" : "下一题";
    els.btnNextQ.disabled = currentVal === undefined;
  }

  function selectStepOption(qId, value) {
    clearTimeout(state.autoAdvanceTimer);
    state.answers[qId] = value;
    renderQuizUI();

    const isLast = state.currentIndex === state.questions.length - 1;
    state.autoAdvanceTimer = setTimeout(() => {
      if (isLast) {
        if (getAnsweredCount() === state.questions.length) {
          state.inImpactStep = true;
          renderQuizUI();
        } else {
          const firstMissing = state.questions.findIndex((item) => state.answers[item.id] === undefined);
          if (firstMissing !== -1) {
            state.currentIndex = firstMissing;
            renderQuizUI();
            showToast("已跳转至尚未作答的题目");
          }
        }
      } else {
        state.currentIndex += 1;
        renderQuizUI();
      }
    }, 240);
  }

  function renderListView() {
    els.listBody.innerHTML = "";
    let lastScale = null;

    state.questions.forEach((q, idx) => {
      if (q.scale !== lastScale) {
        lastScale = q.scale;
        const groupHeader = document.createElement("div");
        groupHeader.className = "list-group-header";
        groupHeader.innerHTML =
          q.scale === "PHQ-9"
            ? `<h3>PHQ-9 · 抑郁症状自评</h3><span>共 9 题（0–27 分）</span>`
            : `<h3>GAD-7 · 广泛性焦虑自评</h3><span>共 7 题（0–21 分）</span>`;
        els.listBody.appendChild(groupHeader);
      }

      const card = document.createElement("div");
      card.className = "list-question-card";
      card.dataset.qid = q.id;

      const title = document.createElement("p");
      title.className = "list-q-title";
      title.innerHTML = `<span class="list-q-num">${String(idx + 1).padStart(2, "0")}.</span>${q.text}`;
      card.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "list-options-grid";
      FREQUENCY_OPTIONS.forEach((opt) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `list-opt-pill${state.answers[q.id] === opt.value ? " selected" : ""}`;
        pill.textContent = `${opt.label} (${opt.value})`;
        pill.addEventListener("click", () => {
          state.answers[q.id] = opt.value;
          card.classList.remove("unanswered-highlight");
          renderListView();
          renderProgress();
        });
        grid.appendChild(pill);
      });

      card.appendChild(grid);
      els.listBody.appendChild(card);
    });

    const answered = getAnsweredCount();
    const total = state.questions.length;
    if (answered === total) {
      els.listStatus.textContent = `全部 ${total} 题已作答，可继续查看报告`;
      els.listStatus.style.color = "var(--accent)";
    } else {
      els.listStatus.textContent = `已完成 ${answered} / ${total} 题，还剩 ${total - answered} 题`;
      els.listStatus.style.color = "var(--text-secondary)";
    }
  }

  function renderImpactStep() {
    els.impactOptions.innerHTML = "";
    IMPACT_OPTIONS.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `option-btn${state.impact === opt.value ? " selected" : ""}`;
      btn.innerHTML = `
        <div class="option-left">
          <span class="option-key">${opt.value + 1}</span>
          <div>
            <div class="option-label">${opt.label}</div>
            <div class="option-sub">${opt.sub}</div>
          </div>
        </div>
      `;
      btn.addEventListener("click", () => {
        state.impact = opt.value;
        renderImpactStep();
      });
      els.impactOptions.appendChild(btn);
    });
  }

  // ==================== RESULT CALCULATION & RENDERING ====================
  function computeReport() {
    const hasPhq = state.mode === "both" || state.mode === "phq9";
    const hasGad = state.mode === "both" || state.mode === "gad7";

    let phqScore = null;
    let phqClass = null;
    let phq9ItemVal = 0;

    if (hasPhq) {
      phqScore = PHQ9_QUESTIONS.reduce((sum, q) => sum + (state.answers[q.id] ?? 0), 0);
      phqClass = classifyPhq9(phqScore);
      phq9ItemVal = state.answers["phq9"] ?? 0;
    }

    let gadScore = null;
    let gadClass = null;
    if (hasGad) {
      gadScore = GAD7_QUESTIONS.reduce((sum, q) => sum + (state.answers[q.id] ?? 0), 0);
      gadClass = classifyGad7(gadScore);
    }

    const report = {
      id: `rep_${Date.now()}`,
      createdAt: new Date().toISOString(),
      mode: state.mode,
      impact: state.impact,
      answers: { ...state.answers },
      phqScore,
      phqClass,
      phq9ItemVal,
      gadScore,
      gadClass
    };

    return report;
  }

  function createGaugeSvg(score, maxScore, color) {
    const r = 44;
    const circ = 2 * Math.PI * r;
    const ratio = Math.min(1, Math.max(0, score / maxScore));
    const offset = circ * (1 - ratio);
    return `
      <div class="radial-gauge">
        <svg viewBox="0 0 108 108" aria-hidden="true">
          <circle class="gauge-track" cx="54" cy="54" r="${r}"></circle>
          <circle
            class="gauge-progress"
            cx="54"
            cy="54"
            r="${r}"
            stroke="${color}"
            stroke-dasharray="${circ.toFixed(2)}"
            stroke-dashoffset="${circ.toFixed(2)}"
            data-target-offset="${offset.toFixed(2)}"
          ></circle>
        </svg>
        <div class="gauge-center">
          <span class="gauge-num">${score}</span>
          <span class="gauge-max">/ ${maxScore}</span>
        </div>
      </div>
    `;
  }

  function renderScaleCard({ label, title, score, maxScore, classification, segments }) {
    const segColors = ["#2f7a5b", "#b37d1e", "#c96429", "#b94238", "#932732"];
    const segHtml = segments
      .map((seg, idx) => {
        const active = idx === classification.segIndex ? "active" : "";
        return `<div class="scale-seg ${active}" style="flex:${seg.flex};background:${segColors[idx]}"></div>`;
      })
      .join("");

    const legendHtml = segments.map((seg) => `<span>${seg.label}</span>`).join("");

    return `
      <article class="score-card">
        <div class="score-card-head">
          <div>
            <span class="score-card-label">${label}</span>
            <h2 class="score-card-title">${title}</h2>
          </div>
          <span class="severity-pill ${classification.css}">${classification.level}</span>
        </div>
        <div class="score-visual-row">
          ${createGaugeSvg(score, maxScore, classification.color)}
          <div class="score-interpretation">${classification.desc}</div>
        </div>
        <div class="scale-meter">
          <div class="scale-segments">${segHtml}</div>
          <div class="scale-legend">${legendHtml}</div>
        </div>
      </article>
    `;
  }

  function buildCareSuggestions(report) {
    const tips = [];
    const maxLevel = Math.max(
      report.phqClass ? report.phqClass.segIndex : 0,
      report.gadClass ? report.gadClass.segIndex : 0
    );

    if (report.phq9ItemVal >= 1) {
      tips.push(
        "<strong>优先保证当下安全：</strong>您在第 9 题勾选了“有不如死掉或伤害自己的念头”。哪怕念头只是偶尔闪过，也请不要独自扛着，尽快与信任的亲友待在一起，或拨打上方 24 小时心理援助热线。"
      );
    }

    if (maxLevel >= 3) {
      tips.push(
        "<strong>寻求专业医疗支持：</strong>您的量表得分提示中重度以上的症状负荷，建议尽早前往综合医院心理科、精神卫生中心或正规心理咨询机构，携带本报告与医生沟通。"
      );
    } else if (maxLevel === 2) {
      tips.push(
        "<strong>考虑专业心理咨询：</strong>中度情绪困扰往往单靠“硬撑”较难快速缓解，预约一次专业心理评估或心理咨询，能帮您更快理清压力源与应对策略。"
      );
    }

    // Symptom-specific tailored tips
    const a = report.answers;
    if ((a.phq3 ?? 0) >= 2) {
      tips.push(
        "<strong>温和修复睡眠节律：</strong>最近睡眠波动较明显。尝试固定起床时间、睡前 45 分钟减少刷手机与情绪刺激，若躺下 20 分钟仍清醒可起身做些轻缓伸展。"
      );
    }
    if ((a.gad2 ?? 0) >= 2 || (a.gad3 ?? 0) >= 2 || (a.gad4 ?? 0) >= 2) {
      tips.push(
        "<strong>给过度思虑设定“暂停区”：</strong>焦虑来袭时可尝试 4-7-8 呼吸或“5-4-3-2-1 感官着陆练习”；每天预留固定的 15 分钟写下担忧并区分“当下可控”与“暂不可控”。"
      );
    }
    if ((a.phq1 ?? 0) >= 2 || (a.phq4 ?? 0) >= 2) {
      tips.push(
        "<strong>极小步的“行为激活”：</strong>精力不足时不必逼自己完成大任务，先从 5 分钟散步、晒太阳、洗个热水澡或给朋友发一条简短消息等微行动开始。"
      );
    }

    if (tips.length < 3) {
      tips.push(
        "<strong>保持日常情绪觉察：</strong>建议每隔 2 周在同一状态或固定时段复测一次，观察睡眠、精力与担忧的走势变化。"
      );
      tips.push(
        "<strong>维持基础身心节律：</strong>规律的三餐、适度户外光照与每周 2–3 次轻度有氧运动，对稳定神经系统与情绪韧性均有明确益处。"
      );
    }

    return tips;
  }

  function renderReport(report, isFromHistory = false) {
    state.lastReport = report;
    els.reportMetaTime.textContent = `评估时间：${formatDateTime(report.createdAt)}${isFromHistory ? "（历史记录回看）" : ""}`;

    // Crisis banner logic
    const highSeverity =
      (report.phqScore !== null && report.phqScore >= 15) ||
      (report.gadScore !== null && report.gadScore >= 15);

    if (report.phq9ItemVal >= 1) {
      els.crisisBanner.hidden = false;
      els.crisisTitle.textContent = "您的感受很重要，请不要独自承受";
      els.crisisDesc.textContent =
        "注意到您在 PHQ-9 第 9 题中提到最近出现过消极或伤害自己的念头。当痛苦超出负荷时，大脑会发出求救信号——这并不代表脆弱，您值得被及时接住。如果此刻感到难受，请立即联系下方免费心理援助热线或身边可靠的人。";
    } else if (highSeverity) {
      els.crisisBanner.hidden = false;
      els.crisisTitle.textContent = "近期心理负荷较重，建议及时获取专业支持";
      els.crisisDesc.textContent =
        "您的评估得分显示近期可能正在经历较强烈的抑郁或焦虑困扰。除线下医院心理科/精神科外，以下公益热线也可以为您提供即时的情绪支持与转介建议。";
    } else {
      els.crisisBanner.hidden = true;
    }

    // Score cards
    const cards = [];
    if (report.phqScore !== null) {
      cards.push(
        renderScaleCard({
          label: "PHQ-9 · 患者健康问卷",
          title: "抑郁症状评估",
          score: report.phqScore,
          maxScore: 27,
          classification: report.phqClass,
          segments: [
            { flex: 5, label: "0-4 正常" },
            { flex: 5, label: "5-9 轻度" },
            { flex: 5, label: "10-14 中度" },
            { flex: 5, label: "15-19 中重" },
            { flex: 8, label: "20-27 重度" }
          ]
        })
      );
    }
    if (report.gadScore !== null) {
      cards.push(
        renderScaleCard({
          label: "GAD-7 · 广泛性焦虑量表",
          title: "焦虑症状评估",
          score: report.gadScore,
          maxScore: 21,
          classification: report.gadClass,
          segments: [
            { flex: 5, label: "0-4 正常" },
            { flex: 5, label: "5-9 轻度" },
            { flex: 5, label: "10-14 中度" },
            { flex: 7, label: "15-21 重度" }
          ]
        })
      );
    }
    els.scoreCardsGrid.innerHTML = cards.join("");

    // Trigger SVG ring animation on next frame
    requestAnimationFrame(() => {
      document.querySelectorAll(".gauge-progress").forEach((circle) => {
        circle.style.strokeDashoffset = circle.dataset.targetOffset;
      });
    });

    // Top-scoring breakdown
    const usedQuestions = buildQuestionsForMode(report.mode);
    const sorted = [...usedQuestions]
      .map((q) => ({ ...q, score: report.answers[q.id] ?? 0 }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    els.symptomBreakdown.innerHTML = sorted
      .map((item) => {
        const pct = Math.round((item.score / 3) * 100);
        const freqLabel = FREQUENCY_OPTIONS.find((f) => f.value === item.score)?.label ?? "完全不会";
        const barColor =
          item.score === 3 ? "#b94238" : item.score === 2 ? "#c96429" : item.score === 1 ? "#b37d1e" : "#7fa595";
        return `
          <div class="breakdown-item">
            <div class="breakdown-top">
              <span class="breakdown-name">[${item.scale}] ${item.tag}</span>
              <span class="breakdown-val">${freqLabel} (${item.score}/3)</span>
            </div>
            <div class="breakdown-bar">
              <div class="breakdown-fill" style="width:${Math.max(4, pct)}%;background:${barColor}"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Functional impact line & suggestions
    if (report.impact !== null && report.impact !== undefined) {
      const impLabel = IMPACT_OPTIONS.find((o) => o.value === report.impact)?.label ?? "";
      els.impactSummaryLine.textContent = `自我评估日常工作/生活受影响程度：${impLabel}`;
    } else {
      els.impactSummaryLine.textContent = "结合您本次作答表现整理的自我照顾方向";
    }

    const tips = buildCareSuggestions(report);
    els.careSuggestions.innerHTML = tips.map((t) => `<li>${t}</li>`).join("");

    // Detailed answer tables
    const tables = [];
    if (report.mode === "both" || report.mode === "phq9") {
      tables.push(renderDetailTable("PHQ-9 患者健康问卷明细", PHQ9_QUESTIONS, report.answers));
    }
    if (report.mode === "both" || report.mode === "gad7") {
      tables.push(renderDetailTable("GAD-7 广泛性焦虑量表明细", GAD7_QUESTIONS, report.answers));
    }
    els.answerDetailTables.innerHTML = tables.join("");

    showView("result");
  }

  function renderDetailTable(title, questions, answers) {
    const rows = questions
      .map((q, idx) => {
        const val = answers[q.id] ?? 0;
        const label = FREQUENCY_OPTIONS.find((f) => f.value === val)?.label ?? "完全不会";
        return `
          <tr>
            <td>${idx + 1}. ${q.text}</td>
            <td><strong>${label}</strong>（${val} 分）</td>
          </tr>
        `;
      })
      .join("");

    return `
      <div>
        <h4 class="detail-table-title">${title}</h4>
        <table class="detail-table">
          <thead>
            <tr>
              <th>题目内容</th>
              <th>选择频次 / 得分</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  // ==================== SUMMARY & HISTORY MODALS ====================
  function copyReportSummary() {
    if (!state.lastReport) return;
    const r = state.lastReport;
    const lines = [
      `【心灵晴雨表 · 自测结果摘要】`,
      `测评时间：${formatDateTime(r.createdAt)}`
    ];
    if (r.phqScore !== null) {
      lines.push(`PHQ-9（抑郁筛查）：${r.phqScore} / 27 分 — ${r.phqClass.level}`);
      if (r.phq9ItemVal >= 1) {
        lines.push(`※ 注意：PHQ-9 第9题（自伤/消极念头）得分为 ${r.phq9ItemVal} 分`);
      }
    }
    if (r.gadScore !== null) {
      lines.push(`GAD-7（焦虑筛查）：${r.gadScore} / 21 分 — ${r.gadClass.level}`);
    }
    if (r.impact !== null && r.impact !== undefined) {
      const impLabel = IMPACT_OPTIONS.find((o) => o.value === r.impact)?.label ?? "";
      lines.push(`日常功能影响：${impLabel}`);
    }
    lines.push(`注：量表结果仅供自我觉察与就医沟通参考，不构成临床诊断。`);

    const text = lines.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("已复制结果摘要到剪贴板"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("已复制结果摘要到剪贴板");
    } catch {
      showToast("复制失败，请使用打印/导出 PDF 功能");
    }
    document.body.removeChild(ta);
  }

  function openModal(modal) {
    modal.hidden = false;
  }

  function closeModal(modal) {
    modal.hidden = true;
  }

  function renderHistoryModal() {
    const list = getHistory();
    if (list.length === 0) {
      els.historyBody.innerHTML = `<div class="history-empty">暂无本地自测记录。<br/>完成一次测评后，结果会自动保存在您的浏览器本地，方便后续对比追踪。</div>`;
      els.btnClearHistory.hidden = true;
      return;
    }

    els.btnClearHistory.hidden = false;
    els.historyBody.innerHTML = `<div class="history-list">${list
      .map((item, idx) => {
        const badges = [];
        if (item.phqScore !== null && item.phqClass) {
          badges.push(`<span class="severity-pill ${item.phqClass.css}">PHQ-9: ${item.phqScore}分 · ${item.phqClass.level}</span>`);
        }
        if (item.gadScore !== null && item.gadClass) {
          badges.push(`<span class="severity-pill ${item.gadClass.css}">GAD-7: ${item.gadScore}分 · ${item.gadClass.level}</span>`);
        }
        return `
          <div class="history-item">
            <div>
              <div class="history-date">${formatDateTime(item.createdAt)}</div>
              <div class="history-scores">${badges.join("")}</div>
            </div>
            <button type="button" class="secondary-btn" data-history-idx="${idx}">查看报告</button>
          </div>
        `;
      })
      .join("")}</div>`;

    els.historyBody.querySelectorAll("[data-history-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const record = list[Number(btn.dataset.historyIdx)];
        if (record) {
          closeModal(els.modalHistory);
          renderReport(record, true);
        }
      });
    });
  }

  // ==================== EVENT LISTENERS ====================
  els.modeCards.forEach((card) => {
    card.addEventListener("click", () => {
      state.mode = card.dataset.mode;
      els.modeCards.forEach((c) => {
        const selected = c === card;
        c.classList.toggle("selected", selected);
        c.querySelector("input").checked = selected;
      });
    });
  });

  els.btnStart.addEventListener("click", startAssessment);

  els.btnBackHome.addEventListener("click", () => {
    clearTimeout(state.autoAdvanceTimer);
    showView("welcome");
  });

  els.btnResultHome.addEventListener("click", () => showView("welcome"));
  els.btnRetake.addEventListener("click", startAssessment);

  els.btnLayoutStep.addEventListener("click", () => {
    state.layout = "step";
    state.inImpactStep = false;
    els.btnLayoutStep.classList.add("active");
    els.btnLayoutList.classList.remove("active");
    renderQuizUI();
  });

  els.btnLayoutList.addEventListener("click", () => {
    clearTimeout(state.autoAdvanceTimer);
    state.layout = "list";
    state.inImpactStep = false;
    els.btnLayoutList.classList.add("active");
    els.btnLayoutStep.classList.remove("active");
    renderQuizUI();
  });

  els.btnPrevQ.addEventListener("click", () => {
    clearTimeout(state.autoAdvanceTimer);
    if (state.currentIndex > 0) {
      state.currentIndex -= 1;
      renderQuizUI();
    }
  });

  els.btnNextQ.addEventListener("click", () => {
    clearTimeout(state.autoAdvanceTimer);
    const isLast = state.currentIndex === state.questions.length - 1;
    if (!isLast) {
      state.currentIndex += 1;
      renderQuizUI();
      return;
    }

    const firstMissing = state.questions.findIndex((q) => state.answers[q.id] === undefined);
    if (firstMissing !== -1) {
      state.currentIndex = firstMissing;
      renderQuizUI();
      showToast(`请先完成第 ${firstMissing + 1} 题`);
      return;
    }

    state.inImpactStep = true;
    renderQuizUI();
  });

  els.btnSubmitList.addEventListener("click", () => {
    const missing = state.questions.filter((q) => state.answers[q.id] === undefined);
    if (missing.length > 0) {
      const firstId = missing[0].id;
      const card = els.listBody.querySelector(`[data-qid="${firstId}"]`);
      if (card) {
        card.classList.add("unanswered-highlight");
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      showToast(`尚有 ${missing.length} 道题目未完成`);
      return;
    }
    state.inImpactStep = true;
    renderQuizUI();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  els.btnImpactBack.addEventListener("click", () => {
    state.inImpactStep = false;
    renderQuizUI();
  });

  els.btnFinish.addEventListener("click", () => {
    const report = computeReport();
    saveHistoryItem(report);
    renderReport(report, false);
  });

  els.btnCopySummary.addEventListener("click", copyReportSummary);
  els.btnPrintReport.addEventListener("click", () => window.print());

  els.btnOpenHistory.addEventListener("click", () => {
    renderHistoryModal();
    openModal(els.modalHistory);
  });

  els.btnOpenInfo.addEventListener("click", () => openModal(els.modalInfo));
  els.btnClearHistory.addEventListener("click", clearHistory);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = document.getElementById(btn.dataset.closeModal);
      if (modal) closeModal(modal);
    });
  });

  [els.modalHistory, els.modalInfo].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  // Keyboard shortcuts during step mode
  document.addEventListener("keydown", (e) => {
    if (!els.modalHistory.hidden || !els.modalInfo.hidden) {
      if (e.key === "Escape") {
        closeModal(els.modalHistory);
        closeModal(els.modalInfo);
      }
      return;
    }

    if (views.quiz.hidden || state.layout !== "step") return;

    if (state.inImpactStep) {
      if (["1", "2", "3", "4"].includes(e.key)) {
        state.impact = Number(e.key) - 1;
        renderImpactStep();
      } else if (e.key === "Enter") {
        els.btnFinish.click();
      }
      return;
    }

    const q = state.questions[state.currentIndex];
    if (!q) return;

    if (["1", "2", "3", "4"].includes(e.key)) {
      selectStepOption(q.id, Number(e.key) - 1);
    } else if (e.key === "ArrowLeft" && !els.btnPrevQ.disabled) {
      els.btnPrevQ.click();
    } else if (e.key === "ArrowRight" && !els.btnNextQ.disabled) {
      els.btnNextQ.click();
    }
  });

  // Initialize
  updateHistoryBadge();
})();
