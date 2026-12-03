(function () {
  "use strict";

  const DATA = window.CLINICAL_SCALES;
  const HISTORY_KEY = "mental_wellbeing_assessment_history_v2";
  const LEGACY_HISTORY_KEY = "mental_wellbeing_phq9_gad7_history_v1";
  const DRAFT_KEY = "mental_wellbeing_assessment_draft_v1";

  const CATEGORY_META = [
    {
      id: "intl_brief",
      title: "1. 国际临床首选简版（最推荐日常自查 / 首次测评）",
      desc: "题量精简、计分直观，全球基层医疗与精神科最通用的首选筛查工具"
    },
    {
      id: "cn_hospital",
      title: "2. 国内医院心理科 / 体检中心最常见（Zung 氏标准分制）",
      desc: "包含反向计分校验，总分乘以 1.25 换算为 25–100 标准分"
    },
    {
      id: "cbt_authority",
      title: "3. 心理学与认知治疗领域权威量表（Beck 系列）",
      desc: "深入评估认知歪曲、自我批评与生理唤醒等维度，广泛用于心理咨询"
    },
    {
      id: "multi_dim",
      title: "4. 多维度综合筛查量表",
      desc: "一次性覆盖多情绪维度或 10 大临床症状因子，适合综合摸排"
    }
  ];

  // ==================== STATE ====================
  const state = {
    activeCategory: "all",
    assessment: null,
    layout: "step", // 'step' | 'list'
    listPage: 0,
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
    btnQuickPhqGad: document.getElementById("btn-quick-phq-gad"),
    catTabs: Array.from(document.querySelectorAll(".cat-tab")),
    selfRatingGroups: document.getElementById("self-rating-groups"),
    clinicianGrid: document.getElementById("clinician-cards-grid"),
    draftBanner: document.getElementById("draft-banner"),
    draftBannerText: document.getElementById("draft-banner-text"),
    btnResumeDraft: document.getElementById("btn-resume-draft"),
    btnDiscardDraft: document.getElementById("btn-discard-draft"),

    btnBackHome: document.getElementById("btn-back-home"),
    btnResultHome: document.getElementById("btn-result-home"),
    btnRetake: document.getElementById("btn-retake"),
    quizAssessmentName: document.getElementById("quiz-assessment-name"),
    quizCautionBanner: document.getElementById("quiz-caution-banner"),
    btnLayoutStep: document.getElementById("btn-layout-step"),
    btnLayoutList: document.getElementById("btn-layout-list"),

    scaleBadge: document.getElementById("quiz-scale-badge"),
    progressText: document.getElementById("quiz-progress-text"),
    progressBar: document.getElementById("quiz-progress-bar"),
    progressFill: document.getElementById("quiz-progress-fill"),
    dotNav: document.getElementById("quiz-dot-nav"),

    stepContainer: document.getElementById("quiz-step-container"),
    stepTimeframeText: document.getElementById("step-timeframe-text"),
    stepQIndex: document.getElementById("step-q-index"),
    stepQText: document.getElementById("quiz-section-title"),
    stepOptions: document.getElementById("step-options"),
    stepKeyboardHint: document.getElementById("step-keyboard-hint"),
    btnPrevQ: document.getElementById("btn-prev-q"),
    btnNextQ: document.getElementById("btn-next-q"),

    listContainer: document.getElementById("quiz-list-container"),
    listTimeframeText: document.getElementById("list-timeframe-text"),
    listPaginationBar: document.getElementById("list-pagination-bar"),
    listBody: document.getElementById("list-questions-body"),
    listStatus: document.getElementById("list-completion-status"),
    btnListNextPage: document.getElementById("btn-list-next-page"),
    btnSubmitList: document.getElementById("btn-submit-list"),

    impactContainer: document.getElementById("quiz-impact-container"),
    impactOptions: document.getElementById("impact-options"),
    btnImpactBack: document.getElementById("btn-impact-back"),
    btnFinish: document.getElementById("btn-finish-assessment"),

    reportEyebrow: document.getElementById("report-eyebrow"),
    resultHeading: document.getElementById("result-heading"),
    reportMetaTime: document.getElementById("report-meta-time"),
    crisisBanner: document.getElementById("crisis-banner"),
    crisisTitle: document.getElementById("crisis-title"),
    crisisDesc: document.getElementById("crisis-desc"),
    scoreCardsGrid: document.getElementById("score-cards-grid"),
    reportExtraNote: document.getElementById("report-extra-note"),
    breakdownTitle: document.getElementById("breakdown-title"),
    breakdownSub: document.getElementById("breakdown-sub"),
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
    modalClinician: document.getElementById("modal-clinician"),
    clinicianModalTitle: document.getElementById("clinician-modal-title"),
    clinicianModalBody: document.getElementById("clinician-modal-body"),
    modalInfo: document.getElementById("modal-info"),
    historyBody: document.getElementById("history-modal-body"),
    btnClearHistory: document.getElementById("btn-clear-history"),
    toast: document.getElementById("toast")
  };

  // ==================== UTILITIES ====================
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
    }, 2600);
  }

  function formatDateTime(iso) {
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function getAssessmentById(id) {
    return DATA.SELF_RATING_ASSESSMENTS.find((a) => a.id === id) || DATA.SELF_RATING_ASSESSMENTS[0];
  }

  function getQuestionsForAssessment(assessment) {
    const map = {
      "PHQ-9": DATA.PHQ9_QUESTIONS,
      "GAD-7": DATA.GAD7_QUESTIONS,
      "SDS": DATA.SDS_QUESTIONS,
      "SAS": DATA.SAS_QUESTIONS,
      "BDI-II": DATA.BDI2_QUESTIONS,
      "BAI": DATA.BAI_QUESTIONS,
      "DASS-21": DATA.DASS21_QUESTIONS,
      "SCL-90": DATA.SCL90_QUESTIONS
    };
    return assessment.scales.flatMap((scaleName) => map[scaleName] || []);
  }

  function getOptionsForQuestion(q) {
    if (q.options) return q.options;
    if (q.scale === "PHQ-9" || q.scale === "GAD-7") return DATA.OPTION_SETS.phqGad;
    if (q.scale === "SDS" || q.scale === "SAS") return DATA.OPTION_SETS.zung;
    if (q.scale === "BAI") return DATA.OPTION_SETS.bai;
    if (q.scale === "DASS-21") return DATA.OPTION_SETS.dass;
    if (q.scale === "SCL-90") return DATA.OPTION_SETS.scl90;
    return DATA.OPTION_SETS.phqGad;
  }

  // ==================== STORAGE (HISTORY & DRAFT) ====================
  function getHistory() {
    try {
      const currentRaw = localStorage.getItem(HISTORY_KEY);
      const current = currentRaw ? JSON.parse(currentRaw) : [];
      if (Array.isArray(current) && current.length > 0) return current;

      // Migrate v1 PHQ-9/GAD-7 records if present
      const legacyRaw = localStorage.getItem(LEGACY_HISTORY_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        if (Array.isArray(legacy) && legacy.length > 0) {
          const migrated = legacy.map((item) => {
            const assessmentId = item.mode === "phq9" ? "phq9" : item.mode === "gad7" ? "gad7" : "phq_gad";
            const cards = [];
            if (item.phqScore !== null && item.phqClass) {
              cards.push({
                label: "PHQ-9 · 患者健康问卷",
                title: "抑郁症状评估",
                score: item.phqScore,
                maxScore: 27,
                classification: item.phqClass,
                segments: [
                  { flex: 5, label: "0-4 正常" },
                  { flex: 5, label: "5-9 轻度" },
                  { flex: 5, label: "10-14 中度" },
                  { flex: 5, label: "15-19 中重" },
                  { flex: 8, label: "20-27 重度" }
                ]
              });
            }
            if (item.gadScore !== null && item.gadClass) {
              cards.push({
                label: "GAD-7 · 广泛性焦虑量表",
                title: "焦虑症状评估",
                score: item.gadScore,
                maxScore: 21,
                classification: item.gadClass,
                segments: [
                  { flex: 5, label: "0-4 正常" },
                  { flex: 5, label: "5-9 轻度" },
                  { flex: 5, label: "10-14 中度" },
                  { flex: 7, label: "15-21 重度" }
                ]
              });
            }
            return {
              id: item.id,
              createdAt: item.createdAt,
              assessmentId,
              assessmentName: getAssessmentById(assessmentId).name,
              answers: item.answers || {},
              impact: item.impact ?? null,
              cards,
              safetyTriggered: (item.phq9ItemVal ?? 0) >= 1,
              highSeverity: (item.phqScore ?? 0) >= 15 || (item.gadScore ?? 0) >= 15,
              summaryChips: cards.map((c) => `${c.label.split(" ")[0]}: ${c.score}分 · ${c.classification.level}`)
            };
          });
          localStorage.setItem(HISTORY_KEY, JSON.stringify(migrated));
          return migrated;
        }
      }
      return [];
    } catch {
      return [];
    }
  }

  function saveHistoryRecord(report) {
    try {
      const list = getHistory();
      list.unshift(report);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 40)));
      updateHistoryBadge();
    } catch {
      // Ignore storage failures
    }
  }

  function clearHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
      localStorage.removeItem(LEGACY_HISTORY_KEY);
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

  function saveDraft() {
    if (!state.assessment) return;
    try {
      const answered = getAnsweredCount();
      if (answered === 0) return;
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          assessmentId: state.assessment.id,
          answers: state.answers,
          currentIndex: state.currentIndex,
          updatedAt: new Date().toISOString()
        })
      );
    } catch {
      // Ignore
    }
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore
    }
    refreshDraftBanner();
  }

  function getDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.assessmentId ? parsed : null;
    } catch {
      return null;
    }
  }

  function refreshDraftBanner() {
    const draft = getDraft();
    if (!draft) {
      els.draftBanner.hidden = true;
      return;
    }
    const assessment = getAssessmentById(draft.assessmentId);
    const total = getQuestionsForAssessment(assessment).length;
    const count = Object.keys(draft.answers || {}).length;
    if (count === 0) {
      els.draftBanner.hidden = true;
      return;
    }
    els.draftBannerText.textContent = `《${assessment.name}》（已完成 ${count} / ${total} 题，更新于 ${formatDateTime(draft.updatedAt)}）`;
    els.draftBanner.hidden = false;
  }

  // ==================== DIRECTORY & CLINICIAN RENDERING ====================
  function renderDirectory() {
    const groups = CATEGORY_META.filter((cat) => state.activeCategory === "all" || state.activeCategory === cat.id);

    els.selfRatingGroups.innerHTML = groups
      .map((cat) => {
        const items = DATA.SELF_RATING_ASSESSMENTS.filter((a) => a.category === cat.id);
        const cardsHtml = items
          .map((item) => {
            const featuredClass = item.recommended ? "featured" : "";
            const badgeClass = item.recommended ? "featured" : "";
            const btnClass = item.recommended ? "primary-btn" : "secondary-btn";
            const cautionHtml = item.caution ? `<div class="scale-caution-inline">${item.caution}</div>` : "";
            return `
              <article class="scale-dir-card ${featuredClass}">
                <div>
                  <div class="scale-card-meta">
                    <span class="scale-badge-pill ${badgeClass}">${item.badge}</span>
                    <span class="scale-duration">${item.duration}</span>
                  </div>
                  <h4 class="scale-dir-name">${item.name}</h4>
                  <p class="scale-dir-desc">${item.summary}</p>
                  ${cautionHtml}
                </div>
                <div class="scale-card-actions">
                  <button type="button" class="${btnClass}" data-start-id="${item.id}">
                    <span>开始自测</span>
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M4.5 10H15.5M11 5.5L15.5 10L11 14.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </button>
                </div>
              </article>
            `;
          })
          .join("");

        return `
          <div class="scale-group">
            <div class="scale-group-head">
              <h3>${cat.title}</h3>
              <p>${cat.desc}</p>
            </div>
            <div class="scale-cards-grid">${cardsHtml}</div>
          </div>
        `;
      })
      .join("");

    els.selfRatingGroups.querySelectorAll("[data-start-id]").forEach((btn) => {
      btn.addEventListener("click", () => startAssessment(btn.dataset.startId));
    });
  }

  function renderClinicianDirectory() {
    els.clinicianGrid.innerHTML = DATA.CLINICIAN_SCALES.map((item) => {
      return `
        <article class="clinician-card">
          <div>
            <span class="clinician-pill">${item.badge}</span>
            <h3>${item.name}</h3>
            <div class="clinician-ver">${item.versions}</div>
            <p>${item.purpose}</p>
          </div>
          <div>
            <button type="button" class="secondary-btn" data-clinician-id="${item.id}">查看面诊评估维度</button>
          </div>
        </article>
      `;
    }).join("");

    els.clinicianGrid.querySelectorAll("[data-clinician-id]").forEach((btn) => {
      btn.addEventListener("click", () => openClinicianModal(btn.dataset.clinicianId));
    });
  }

  function openClinicianModal(id) {
    const item = DATA.CLINICIAN_SCALES.find((c) => c.id === id);
    if (!item) return;

    els.clinicianModalTitle.textContent = `${item.name}（临床他评参考）`;
    els.clinicianModalBody.innerHTML = `
      <div class="clinician-notice-box">
        <strong>为什么不用于个人自测？</strong><br/>
        ${item.whyNotSelfTest}
      </div>
      <div class="info-prose">
        <h3>适用场景与版本</h3>
        <p>${item.versions} — ${item.purpose}</p>
        <h3>临床参考分界</h3>
        <p>${item.scoringGuide}</p>
        <h3>医生面诊评估的主要条目与维度</h3>
      </div>
      <ol class="clinician-dim-list">
        ${item.dimensions.map((d) => `<li>${d}</li>`).join("")}
      </ol>
    `;
    openModal(els.modalClinician);
  }

  // ==================== SCORING CLASSIFIERS ====================
  function classifyPhq9(score) {
    if (score <= 4) return { level: "正常范围", css: "sev-none", color: "#2f7a5b", segIndex: 0, desc: "过去两周情绪整体平稳，未见明显抑郁困扰。" };
    if (score <= 9) return { level: "轻度抑郁情绪", css: "sev-mild", color: "#b37d1e", segIndex: 1, desc: "近期可能有些情绪低落或疲惫，建议先从作息调整与情绪倾诉入手。" };
    if (score <= 14) return { level: "中度抑郁症状", css: "sev-mod", color: "#c96429", segIndex: 2, desc: "症状已较频繁出现，建议关注自我需求并考虑专业心理咨询评估。" };
    if (score <= 19) return { level: "中重度抑郁症状", css: "sev-modsev", color: "#b94238", segIndex: 3, desc: "目前情绪负担较重，建议尽快前往心理科或精神科寻求专业支持。" };
    return { level: "重度抑郁症状", css: "sev-sev", color: "#932732", segIndex: 4, desc: "您近期承受着沉重的情绪痛苦，请不要独自硬扛，建议尽早就医评估。" };
  }

  function classifyGad7(score) {
    if (score <= 4) return { level: "正常范围", css: "sev-none", color: "#2f7a5b", segIndex: 0, desc: "过去两周焦虑水平处于正常范围，能够较好地放松应对。" };
    if (score <= 9) return { level: "轻度焦虑情绪", css: "sev-mild", color: "#b37d1e", segIndex: 1, desc: "可能感到思虑偏多或偶尔紧绷，呼吸放松与规律运动通常有所帮助。" };
    if (score <= 14) return { level: "中度焦虑症状", css: "sev-mod", color: "#c96429", segIndex: 2, desc: "过度担忧或紧张已持续较久，建议考虑寻求心理咨询师或医生指导。" };
    return { level: "重度焦虑症状", css: "sev-sev", color: "#932732", segIndex: 3, desc: "强烈的紧张与恐慌感正严重消耗精力，建议尽早到医院心理科评估。" };
  }

  function classifySds(stdScore) {
    if (stdScore < 53) return { level: "正常范围", css: "sev-none", color: "#2f7a5b", segIndex: 0, desc: "标准分低于 53 分临界值，属于正常情绪波动范围。" };
    if (stdScore <= 62) return { level: "轻度抑郁倾向", css: "sev-mild", color: "#b37d1e", segIndex: 1, desc: "标准分在 53–62 分之间，提示存在轻度抑郁倾向，建议注意减压与规律作息。" };
    if (stdScore <= 72) return { level: "中度抑郁倾向", css: "sev-mod", color: "#c96429", segIndex: 2, desc: "标准分在 63–72 分之间，提示中度抑郁症状，建议预约专业心理咨询或门诊评估。" };
    return { level: "重度抑郁倾向", css: "sev-sev", color: "#932732", segIndex: 3, desc: "标准分在 73 分及以上，提示较严重的抑郁负荷，建议尽快就医获得规范支持。" };
  }

  function classifySas(stdScore) {
    if (stdScore < 50) return { level: "正常范围", css: "sev-none", color: "#2f7a5b", segIndex: 0, desc: "标准分低于 50 分临界值，未见明显焦虑倾向。" };
    if (stdScore <= 59) return { level: "轻度焦虑倾向", css: "sev-mild", color: "#b37d1e", segIndex: 1, desc: "标准分在 50–59 分之间，近期可能伴有轻微紧张或躯体不适，建议适当放松。" };
    if (stdScore <= 69) return { level: "中度焦虑倾向", css: "sev-mod", color: "#c96429", segIndex: 2, desc: "标准分在 60–69 分之间，焦虑情绪与躯体唤醒已较明显，建议寻求专业咨询。" };
    return { level: "重度焦虑倾向", css: "sev-sev", color: "#932732", segIndex: 3, desc: "标准分在 70 分及以上，提示重度焦虑症状，建议尽早前往医院心理科就诊。" };
  }

  function classifyBdi2(score) {
    if (score <= 13) return { level: "无 / 极轻度抑郁", css: "sev-none", color: "#2f7a5b", segIndex: 0, desc: "总分在 0–13 分范围内，抑郁认知与情绪水平处于正常或极轻度状态。" };
    if (score <= 19) return { level: "轻度抑郁", css: "sev-mild", color: "#b37d1e", segIndex: 1, desc: "总分在 14–19 分之间，提示轻度抑郁状态，可关注自我批评与情绪调节。" };
    if (score <= 28) return { level: "中度抑郁", css: "sev-mod", color: "#c96429", segIndex: 2, desc: "总分在 20–28 分之间，抑郁感受及负性认知较为明显，建议寻求心理咨询支持。" };
    return { level: "重度抑郁", css: "sev-sev", color: "#932732", segIndex: 3, desc: "总分在 29 分及以上，提示重度抑郁负荷，强烈建议尽快联系专业医生评估。" };
  }

  function classifyBai(score) {
    if (score <= 7) return { level: "无 / 极轻度焦虑", css: "sev-none", color: "#2f7a5b", segIndex: 0, desc: "总分在 0–7 分之间，生理唤醒与主观恐惧感处于正常范围。" };
    if (score <= 15) return { level: "轻度焦虑", css: "sev-mild", color: "#b37d1e", segIndex: 1, desc: "总分在 8–15 分之间，存在轻度焦虑反应，可结合呼吸放松减少躯体紧绷。" };
    if (score <= 25) return { level: "中度焦虑", css: "sev-mod", color: "#c96429", segIndex: 2, desc: "总分在 16–25 分之间，焦虑与躯体不适较为突出，建议考虑心理专业支持。" };
    return { level: "重度焦虑", css: "sev-sev", color: "#932732", segIndex: 3, desc: "总分在 26 分及以上，焦虑发作或生理不适感较强，建议尽早就医排查与干预。" };
  }

  function classifyDassSubscale(type, score) {
    const tables = {
      D: [
        [9, "正常范围", "sev-none", "#2f7a5b", 0],
        [13, "轻度抑郁", "sev-mild", "#b37d1e", 1],
        [20, "中度抑郁", "sev-mod", "#c96429", 2],
        [27, "重度抑郁", "sev-modsev", "#b94238", 3],
        [42, "极重度抑郁", "sev-sev", "#932732", 4]
      ],
      A: [
        [7, "正常范围", "sev-none", "#2f7a5b", 0],
        [9, "轻度焦虑", "sev-mild", "#b37d1e", 1],
        [14, "中度焦虑", "sev-mod", "#c96429", 2],
        [19, "重度焦虑", "sev-modsev", "#b94238", 3],
        [42, "极重度焦虑", "sev-sev", "#932732", 4]
      ],
      S: [
        [14, "正常范围", "sev-none", "#2f7a5b", 0],
        [18, "轻度压力", "sev-mild", "#b37d1e", 1],
        [25, "中度压力", "sev-mod", "#c96429", 2],
        [33, "重度压力", "sev-modsev", "#b94238", 3],
        [42, "极重度压力", "sev-sev", "#932732", 4]
      ]
    };
    const row = tables[type].find(([max]) => score <= max) || tables[type][4];
    return {
      level: row[1],
      css: row[2],
      color: row[3],
      segIndex: row[4],
      desc: `该维度折算分为 ${score} / 42 分，属于「${row[1]}」区间。`
    };
  }

  // ==================== QUIZ ENGINE ====================
  function startAssessment(assessmentId, restoredDraft = null) {
    clearTimeout(state.autoAdvanceTimer);
    const assessment = getAssessmentById(assessmentId);
    state.assessment = assessment;
    state.questions = getQuestionsForAssessment(assessment);
    state.answers = restoredDraft ? { ...restoredDraft.answers } : {};
    state.impact = null;
    state.currentIndex = restoredDraft ? Math.min(restoredDraft.currentIndex || 0, state.questions.length - 1) : 0;
    state.inImpactStep = false;
    state.listPage = 0;

    // For 90-item SCL-90, default to paginated list or step cleanly; keep user's choice clear
    state.layout = assessment.id === "scl90" ? "list" : "step";
    els.btnLayoutStep.classList.toggle("active", state.layout === "step");
    els.btnLayoutList.classList.toggle("active", state.layout === "list");

    els.quizAssessmentName.textContent = assessment.name;
    els.stepTimeframeText.textContent = assessment.timeframe;
    els.listTimeframeText.textContent = assessment.timeframe;

    if (assessment.caution) {
      els.quizCautionBanner.textContent = assessment.caution;
      els.quizCautionBanner.hidden = false;
    } else {
      els.quizCautionBanner.hidden = true;
    }

    renderQuizUI();
    showView("quiz");
  }

  function getAnsweredCount() {
    return state.questions.reduce((acc, q) => acc + (state.answers[q.id] !== undefined ? 1 : 0), 0);
  }

  function renderProgress() {
    const total = state.questions.length;
    const answered = getAnsweredCount();
    const pct = state.inImpactStep ? 100 : Math.round((answered / total) * 100);

    els.progressBar.setAttribute("aria-valuenow", String(pct));
    els.progressFill.style.width = `${Math.min(100, Math.max(3, pct))}%`;

    if (state.inImpactStep) {
      els.scaleBadge.textContent = "补充评估";
      els.scaleBadge.className = "scale-badge impact";
      els.progressText.textContent = `已完成全部 ${total} 题 · 最后一步`;
    } else if (state.layout === "list") {
      els.scaleBadge.textContent = state.assessment.shortName;
      els.scaleBadge.className = "scale-badge";
      els.progressText.textContent = `已作答 ${answered} / ${total} 题`;
    } else {
      const q = state.questions[state.currentIndex];
      els.scaleBadge.textContent = q.scale;
      els.scaleBadge.className = `scale-badge ${q.scale === "GAD-7" || q.scale === "SAS" || q.scale === "BAI" ? "gad" : ""}`;
      els.progressText.textContent = `第 ${state.currentIndex + 1} 题 / 共 ${total} 题（已答 ${answered} 题）`;
    }

    // Dot navigation in step mode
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
    const options = getOptionsForQuestion(q);

    els.stepQIndex.textContent = `${q.scale} · 题目 ${String(state.currentIndex + 1).padStart(2, "0")}`;
    els.stepQText.textContent = q.text;
    els.stepKeyboardHint.textContent = `提示：按键盘 1–${options.length} 可快速作答`;

    els.stepOptions.innerHTML = "";
    options.forEach((opt) => {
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
            ${opt.sub ? `<div class="option-sub">${opt.sub}</div>` : ""}
          </div>
        </div>
        <span class="option-score">${opt.value} 分</span>
      `;
      btn.addEventListener("click", () => selectStepOption(q.id, opt.value));
      els.stepOptions.appendChild(btn);
    });

    els.btnPrevQ.disabled = state.currentIndex === 0;
    const isLast = state.currentIndex === total - 1;
    els.btnNextQ.querySelector("span").textContent = isLast ? (state.assessment.includesImpact ? "下一步" : "查看评估报告") : "下一题";
    els.btnNextQ.disabled = currentVal === undefined;
  }

  function finishOrImpactStep() {
    if (state.assessment.includesImpact) {
      state.inImpactStep = true;
      renderQuizUI();
    } else {
      submitCompletedAssessment();
    }
  }

  function selectStepOption(qId, value) {
    clearTimeout(state.autoAdvanceTimer);
    state.answers[qId] = value;
    saveDraft();
    renderQuizUI();

    const isLast = state.currentIndex === state.questions.length - 1;
    state.autoAdvanceTimer = setTimeout(() => {
      if (isLast) {
        const firstMissing = state.questions.findIndex((item) => state.answers[item.id] === undefined);
        if (firstMissing === -1) {
          finishOrImpactStep();
        } else {
          state.currentIndex = firstMissing;
          renderQuizUI();
          showToast(`已跳转至尚未作答的第 ${firstMissing + 1} 题`);
        }
      } else {
        state.currentIndex += 1;
        renderQuizUI();
      }
    }, 220);
  }

  function renderListView() {
    const pageSize = state.questions.length > 45 ? 15 : state.questions.length;
    const totalPages = Math.ceil(state.questions.length / pageSize);
    state.listPage = Math.min(state.listPage, totalPages - 1);

    if (totalPages > 1) {
      els.listPaginationBar.hidden = false;
      els.listPaginationBar.innerHTML = Array.from({ length: totalPages }, (_, pIdx) => {
        const start = pIdx * pageSize;
        const end = Math.min(state.questions.length, start + pageSize);
        const slice = state.questions.slice(start, end);
        const done = slice.every((q) => state.answers[q.id] !== undefined);
        const active = pIdx === state.listPage;
        return `<button type="button" class="page-pill ${done ? "done" : ""} ${active ? "active" : ""}" data-page="${pIdx}">第 ${start + 1}–${end} 题</button>`;
      }).join("");

      els.listPaginationBar.querySelectorAll("[data-page]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.listPage = Number(btn.dataset.page);
          renderListView();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      els.btnListNextPage.hidden = state.listPage >= totalPages - 1;
    } else {
      els.listPaginationBar.hidden = true;
      els.btnListNextPage.hidden = true;
    }

    const startIdx = state.listPage * pageSize;
    const endIdx = Math.min(state.questions.length, startIdx + pageSize);
    const pageQuestions = state.questions.slice(startIdx, endIdx);

    els.listBody.innerHTML = "";
    let lastScale = null;

    pageQuestions.forEach((q, localIdx) => {
      const globalIdx = startIdx + localIdx;
      if (q.scale !== lastScale) {
        lastScale = q.scale;
        const groupHeader = document.createElement("div");
        groupHeader.className = "list-group-header";
        groupHeader.innerHTML = `<h3>${q.scale} 作答区</h3><span>共 ${state.questions.filter((item) => item.scale === q.scale).length} 题</span>`;
        els.listBody.appendChild(groupHeader);
      }

      const options = getOptionsForQuestion(q);
      const card = document.createElement("div");
      card.className = "list-question-card";
      card.dataset.qid = q.id;

      const title = document.createElement("p");
      title.className = "list-q-title";
      title.innerHTML = `<span class="list-q-num">${String(globalIdx + 1).padStart(2, "0")}.</span>${q.text}`;
      card.appendChild(title);

      const grid = document.createElement("div");
      const colsClass = options.length === 5 ? "cols-5" : q.scale === "BDI-II" ? "cols-2" : "";
      grid.className = `list-options-grid ${colsClass}`;
      options.forEach((opt) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `list-opt-pill${state.answers[q.id] === opt.value ? " selected" : ""}`;
        pill.textContent = q.scale === "BDI-II" ? `${opt.label} (${opt.value})` : `${opt.label} (${opt.value})`;
        pill.addEventListener("click", () => {
          state.answers[q.id] = opt.value;
          saveDraft();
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
      els.listStatus.textContent = `全部 ${total} 题已作答，可点击生成报告`;
      els.listStatus.style.color = "var(--accent)";
    } else {
      els.listStatus.textContent = `已完成 ${answered} / ${total} 题，还剩 ${total - answered} 题`;
      els.listStatus.style.color = "var(--text-secondary)";
    }
  }

  function renderImpactStep() {
    els.impactOptions.innerHTML = "";
    DATA.OPTION_SETS.impact.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `option-btn${state.impact === opt.value ? " selected" : ""}`;
      btn.innerHTML = `
        <div class="option-left">
          <span class="option-key">${opt.key}</span>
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

  // ==================== REPORT COMPUTATION ====================
  function zungScore(questions, answers) {
    let raw = 0;
    questions.forEach((q) => {
      const val = answers[q.id] ?? 1;
      raw += q.reverse ? 5 - val : val;
    });
    const std = Math.floor(raw * 1.25);
    return { raw, std };
  }

  function submitCompletedAssessment() {
    const report = computeReport();
    clearDraft();
    saveHistoryRecord(report);
    renderReport(report, false);
  }

  function computeReport() {
    const a = state.answers;
    const assessment = state.assessment;
    const cards = [];
    let safetyTriggered = false;
    let highSeverity = false;
    let extraNote = "";
    let customBreakdown = null;

    if (assessment.scales.includes("PHQ-9")) {
      const score = DATA.PHQ9_QUESTIONS.reduce((s, q) => s + (a[q.id] ?? 0), 0);
      const cls = classifyPhq9(score);
      if ((a.phq9 ?? 0) >= 1) safetyTriggered = true;
      if (score >= 15) highSeverity = true;
      cards.push({
        label: "PHQ-9 · 患者健康问卷",
        title: "抑郁症状评估",
        score,
        maxScore: 27,
        classification: cls,
        segments: [
          { flex: 5, label: "0-4 正常" },
          { flex: 5, label: "5-9 轻度" },
          { flex: 5, label: "10-14 中度" },
          { flex: 5, label: "15-19 中重" },
          { flex: 8, label: "20-27 重度" }
        ]
      });
    }

    if (assessment.scales.includes("GAD-7")) {
      const score = DATA.GAD7_QUESTIONS.reduce((s, q) => s + (a[q.id] ?? 0), 0);
      const cls = classifyGad7(score);
      if (score >= 15) highSeverity = true;
      cards.push({
        label: "GAD-7 · 广泛性焦虑量表",
        title: "焦虑症状评估",
        score,
        maxScore: 21,
        classification: cls,
        segments: [
          { flex: 5, label: "0-4 正常" },
          { flex: 5, label: "5-9 轻度" },
          { flex: 5, label: "10-14 中度" },
          { flex: 7, label: "15-21 重度" }
        ]
      });
    }

    if (assessment.scales.includes("SDS")) {
      const { raw, std } = zungScore(DATA.SDS_QUESTIONS, a);
      const cls = classifySds(std);
      if ((a.sds19 ?? 1) >= 2) safetyTriggered = true;
      if (std >= 73) highSeverity = true;
      cards.push({
        label: `SDS 抑郁自评 · 粗分 ${raw} × 1.25`,
        title: "Zung 氏抑郁标准分",
        score: std,
        maxScore: 100,
        classification: cls,
        segments: [
          { flex: 53, label: "<53 正常" },
          { flex: 10, label: "53-62 轻" },
          { flex: 10, label: "63-72 中" },
          { flex: 28, label: "≥73 重" }
        ]
      });
    }

    if (assessment.scales.includes("SAS")) {
      const { raw, std } = zungScore(DATA.SAS_QUESTIONS, a);
      const cls = classifySas(std);
      if (std >= 70) highSeverity = true;
      cards.push({
        label: `SAS 焦虑自评 · 粗分 ${raw} × 1.25`,
        title: "Zung 氏焦虑标准分",
        score: std,
        maxScore: 100,
        classification: cls,
        segments: [
          { flex: 50, label: "<50 正常" },
          { flex: 10, label: "50-59 轻" },
          { flex: 10, label: "60-69 中" },
          { flex: 31, label: "≥70 重" }
        ]
      });
    }

    if (assessment.scales.includes("BDI-II")) {
      const score = DATA.BDI2_QUESTIONS.reduce((s, q) => s + (a[q.id] ?? 0), 0);
      const cls = classifyBdi2(score);
      if ((a.bdi9 ?? 0) >= 1) safetyTriggered = true;
      if (score >= 29) highSeverity = true;
      cards.push({
        label: "BDI-II · 贝克抑郁量表第二版",
        title: "认知与抑郁深度评估",
        score,
        maxScore: 63,
        classification: cls,
        segments: [
          { flex: 14, label: "0-13 正常" },
          { flex: 6, label: "14-19 轻" },
          { flex: 9, label: "20-28 中" },
          { flex: 35, label: "29-63 重" }
        ]
      });
    }

    if (assessment.scales.includes("BAI")) {
      const score = DATA.BAI_QUESTIONS.reduce((s, q) => s + (a[q.id] ?? 0), 0);
      const cls = classifyBai(score);
      if (score >= 26) highSeverity = true;
      cards.push({
        label: "BAI · 贝克焦虑量表",
        title: "主观恐惧与生理焦虑评估",
        score,
        maxScore: 63,
        classification: cls,
        segments: [
          { flex: 8, label: "0-7 正常" },
          { flex: 8, label: "8-15 轻" },
          { flex: 10, label: "16-25 中" },
          { flex: 38, label: "26-63 重" }
        ]
      });
    }

    if (assessment.scales.includes("DASS-21")) {
      const sumSub = (code) =>
        DATA.DASS21_QUESTIONS.filter((q) => q.subscale === code).reduce((s, q) => s + (a[q.id] ?? 0), 0) * 2;
      const dScore = sumSub("D");
      const aScore = sumSub("A");
      const sScore = sumSub("S");
      if ((a.dass21 ?? 0) >= 1) safetyTriggered = true;
      if (dScore >= 21 || aScore >= 15 || sScore >= 26) highSeverity = true;

      cards.push(
        {
          label: "DASS-21 · 抑郁维度（原始分 × 2）",
          title: "抑郁情绪分量表",
          score: dScore,
          maxScore: 42,
          classification: classifyDassSubscale("D", dScore),
          segments: [
            { flex: 10, label: "0-9 正常" },
            { flex: 4, label: "10-13 轻" },
            { flex: 7, label: "14-20 中" },
            { flex: 7, label: "21-27 重" },
            { flex: 15, label: "28+ 极重" }
          ]
        },
        {
          label: "DASS-21 · 焦虑维度（原始分 × 2）",
          title: "焦虑唤醒分量表",
          score: aScore,
          maxScore: 42,
          classification: classifyDassSubscale("A", aScore),
          segments: [
            { flex: 8, label: "0-7 正常" },
            { flex: 2, label: "8-9 轻" },
            { flex: 5, label: "10-14 中" },
            { flex: 5, label: "15-19 重" },
            { flex: 23, label: "20+ 极重" }
          ]
        },
        {
          label: "DASS-21 · 压力维度（原始分 × 2）",
          title: "神经紧张/压力分量表",
          score: sScore,
          maxScore: 42,
          classification: classifyDassSubscale("S", sScore),
          segments: [
            { flex: 15, label: "0-14 正常" },
            { flex: 4, label: "15-18 轻" },
            { flex: 7, label: "19-25 中" },
            { flex: 8, label: "26-33 重" },
            { flex: 9, label: "34+ 极重" }
          ]
        }
      );
    }

    if (assessment.scales.includes("SCL-90")) {
      const vals = DATA.SCL90_QUESTIONS.map((q) => a[q.id] ?? 1);
      const total = vals.reduce((s, v) => s + v, 0);
      const mean = Number((total / 90).toFixed(2));
      const posCount = vals.filter((v) => v >= 2).length;
      const negCount = 90 - posCount;
      const posAvg = posCount > 0 ? Number((vals.filter((v) => v >= 2).reduce((s, v) => s + v, 0) / posCount).toFixed(2)) : 0;

      const factorStats = DATA.SCL90_FACTORS.map((f) => {
        const sum = f.items.reduce((s, num) => s + (a[`scl${num}`] ?? 1), 0);
        const avg = Number((sum / f.items.length).toFixed(2));
        return { name: f.name, avg, count: f.items.length };
      });
      const anyFactorHigh = factorStats.some((f) => f.avg >= 2.0);
      const anySevereFactor = factorStats.some((f) => f.avg >= 3.0);
      const screenedPositive = total > 160 || posCount > 43 || anyFactorHigh;

      if ((a.scl15 ?? 1) >= 2) safetyTriggered = true;
      if (anySevereFactor || total >= 225) highSeverity = true;

      const cls = !screenedPositive
        ? { level: "常模正常范围", css: "sev-none", color: "#2f7a5b", segIndex: 0, desc: `总分 ${total}（均分 ${mean}），阳性项目 ${posCount} 项，各因子均分均低于 2.0。` }
        : anySevereFactor
          ? { level: "多项偏高·建议专业解读", css: "sev-modsev", color: "#b94238", segIndex: 2, desc: `总分 ${total}（均分 ${mean}），阳性项目 ${posCount} 项，存在 ≥ 3.0 的中重度因子。` }
          : { level: "筛查提示关注", css: "sev-mild", color: "#b37d1e", segIndex: 1, desc: `总分 ${total}（均分 ${mean}），阳性项目 ${posCount} 项（阴性 ${negCount} 项，阳性均分 ${posAvg}）。` };

      cards.push({
        label: "SCL-90 · 总分参考（90–450 分）",
        title: "十因子综合筛查总览",
        score: total,
        maxScore: 450,
        classification: cls,
        segments: [
          { flex: 160, label: "≤160 正常" },
          { flex: 90, label: "161-250 提示关注" },
          { flex: 200, label: ">250 较高负荷" }
        ]
      });

      customBreakdown = factorStats
        .sort((x, y) => y.avg - x.avg)
        .map((f) => ({
          name: `${f.name}（${f.count} 项）`,
          valText: `均分 ${f.avg.toFixed(2)} / 5.0`,
          pct: Math.round(((f.avg - 1) / 4) * 100),
          color: f.avg >= 3.0 ? "#b94238" : f.avg >= 2.0 ? "#c96429" : "#2f7a5b"
        }));

      extraNote = `<strong>SCL-90 理性解读提醒：</strong>按国内常模参考，总分 > 160、阳性项目数 > 43 或任一因子均分 ≥ 2.0 即为筛查阳性。但 SCL-90 条目跨度大且含重性精神症状描述，普通人处于急性压力或情绪波动期时，常会出现多个因子同时略高于 2.0 的情况——这并不等于临床患病，建议交由心理咨询师或精神科医生结合访谈综合判断。`;
    }

    return {
      id: `rep_${Date.now()}`,
      createdAt: new Date().toISOString(),
      assessmentId: assessment.id,
      assessmentName: assessment.name,
      answers: { ...a },
      impact: state.impact,
      cards,
      customBreakdown,
      extraNote,
      safetyTriggered,
      highSeverity,
      summaryChips: cards.map((c) => `${c.title}: ${c.score}分 (${c.classification.level})`)
    };
  }

  // ==================== REPORT RENDERING ====================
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

  function renderScaleCard(card) {
    const segColors = ["#2f7a5b", "#b37d1e", "#c96429", "#b94238", "#932732"];
    const segHtml = card.segments
      .map((seg, idx) => {
        const active = idx === card.classification.segIndex ? "active" : "";
        return `<div class="scale-seg ${active}" style="flex:${seg.flex};background:${segColors[idx] || segColors[4]}"></div>`;
      })
      .join("");
    const legendHtml = card.segments.map((seg) => `<span>${seg.label}</span>`).join("");

    return `
      <article class="score-card">
        <div class="score-card-head">
          <div>
            <span class="score-card-label">${card.label}</span>
            <h2 class="score-card-title">${card.title}</h2>
          </div>
          <span class="severity-pill ${card.classification.css}">${card.classification.level}</span>
        </div>
        <div class="score-visual-row">
          ${createGaugeSvg(card.score, card.maxScore, card.classification.color)}
          <div class="score-interpretation">${card.classification.desc}</div>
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

    if (report.safetyTriggered) {
      tips.push(
        "<strong>优先保证当下安全：</strong>您在量表的安全警示条目中选出了存在自伤或消极念头。哪怕只是偶尔闪过，也请不要独自默默忍受，尽快与信任的亲友联系，或拨打上方 24 小时免费心理援助热线。"
      );
    }

    if (report.highSeverity) {
      tips.push(
        "<strong>建议尽快进行专业面诊：</strong>本次得分提示近期心理负荷较重，建议尽早前往综合医院心理科或精神专科门诊，将本报告打印或截图带给医生参考（面诊时医生常会进一步用 HAMD / HAMA / MADRS 进行评估）。"
      );
    } else {
      tips.push(
        "<strong>保持自我觉察与周期复测：</strong>建议每 2–4 周复测一次同一量表，观察情绪、睡眠与焦虑指标的长期走势。"
      );
    }

    if (report.assessmentId !== "phq_gad") {
      tips.push(
        "<strong>如需更简洁的日常追踪：</strong>日常复测时可选用「PHQ-9 + GAD-7 联合简版」（仅 16 题），更方便高频对比变化。"
      );
    }

    tips.push(
      "<strong>基础身心节律维护：</strong>保证规律睡眠窗口、每日适当户外自然光照与轻度有氧活动，避免在高度疲惫时做重大压力决策。"
    );

    return tips;
  }

  function renderReport(report, isFromHistory = false) {
    state.lastReport = report;
    const assessment = getAssessmentById(report.assessmentId);

    els.reportEyebrow.textContent = `${report.assessmentName} · 评估报告`;
    els.resultHeading.textContent = `${assessment.shortName} 测评结果概览`;
    els.reportMetaTime.textContent = `评估时间：${formatDateTime(report.createdAt)}${isFromHistory ? "（历史记录回看）" : ""}`;

    // Crisis banner
    if (report.safetyTriggered) {
      els.crisisBanner.hidden = false;
      els.crisisTitle.textContent = "您的感受很重要，请不要独自承受";
      els.crisisDesc.textContent =
        "注意到您在安全警示条目中提到近期出现过消极或伤害自己的念头。当痛苦超出负荷时，求助是最勇敢的选择。如果此刻感到难受，请立即拨打下方 24 小时免费心理援助热线或联系身边信任的人。";
    } else if (report.highSeverity) {
      els.crisisBanner.hidden = false;
      els.crisisTitle.textContent = "近期心理负荷较重，建议及时获取专业支持";
      els.crisisDesc.textContent =
        "您的评估得分显示近期可能正在经历较强烈的抑郁、焦虑或综合情绪困扰。除线下医院心理科就诊外，以下公益热线也可提供即时的情绪倾听与转介支持。";
    } else {
      els.crisisBanner.hidden = true;
    }

    // Score cards
    els.scoreCardsGrid.innerHTML = report.cards.map(renderScaleCard).join("");
    requestAnimationFrame(() => {
      document.querySelectorAll(".gauge-progress").forEach((circle) => {
        circle.style.strokeDashoffset = circle.dataset.targetOffset;
      });
    });

    // Extra note (e.g. SCL-90)
    if (report.extraNote) {
      els.reportExtraNote.innerHTML = report.extraNote;
      els.reportExtraNote.hidden = false;
    } else {
      els.reportExtraNote.hidden = true;
    }

    // Breakdown
    if (report.customBreakdown) {
      els.breakdownTitle.textContent = "SCL-90 十大症状因子分布";
      els.breakdownSub.textContent = "按各因子均分由高到低排列（≥ 2.0 提示轻度以上关注，≥ 3.0 提示较明显）";
      els.symptomBreakdown.innerHTML = report.customBreakdown
        .map(
          (item) => `
          <div class="breakdown-item">
            <div class="breakdown-top">
              <span class="breakdown-name">${item.name}</span>
              <span class="breakdown-val">${item.valText}</span>
            </div>
            <div class="breakdown-bar">
              <div class="breakdown-fill" style="width:${Math.max(4, item.pct)}%;background:${item.color}"></div>
            </div>
          </div>
        `
        )
        .join("");
    } else {
      els.breakdownTitle.textContent = "重点关注维度";
      els.breakdownSub.textContent = "得分较高的条目往往是目前最消耗您精力的地方";
      const usedQuestions = getQuestionsForAssessment(assessment);
      const breakdownItems = usedQuestions
        .map((q) => {
          const opts = getOptionsForQuestion(q);
          const minVal = opts[0].value;
          const maxVal = opts[opts.length - 1].value;
          const rawVal = report.answers[q.id] ?? minVal;
          const effectiveScore = q.reverse ? maxVal + minVal - rawVal : rawVal;
          const chosenOpt = opts.find((o) => o.value === rawVal) || opts[0];
          return { q, effectiveScore, maxVal, minVal, chosenOpt };
        })
        .sort((x, y) => y.effectiveScore - x.effectiveScore)
        .slice(0, 7);

      els.symptomBreakdown.innerHTML = breakdownItems
        .map(({ q, effectiveScore, maxVal, minVal, chosenOpt }) => {
          const pct = Math.round(((effectiveScore - minVal) / (maxVal - minVal || 1)) * 100);
          const color = pct >= 85 ? "#b94238" : pct >= 55 ? "#c96429" : pct >= 25 ? "#b37d1e" : "#7fa595";
          return `
            <div class="breakdown-item">
              <div class="breakdown-top">
                <span class="breakdown-name">[${q.scale}] ${q.tag}</span>
                <span class="breakdown-val">${chosenOpt.label}</span>
              </div>
              <div class="breakdown-bar">
                <div class="breakdown-fill" style="width:${Math.max(4, pct)}%;background:${color}"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Impact line & suggestions
    if (report.impact !== null && report.impact !== undefined) {
      const impLabel = DATA.OPTION_SETS.impact.find((o) => o.value === report.impact)?.label ?? "";
      els.impactSummaryLine.textContent = `自我评估日常工作/生活受影响程度：${impLabel}`;
    } else {
      els.impactSummaryLine.textContent = "结合本次测评特征整理的自我调适与就医方向";
    }

    els.careSuggestions.innerHTML = buildCareSuggestions(report)
      .map((t) => `<li>${t}</li>`)
      .join("");

    // Answer detail tables grouped by scale
    const map = {
      "PHQ-9": DATA.PHQ9_QUESTIONS,
      "GAD-7": DATA.GAD7_QUESTIONS,
      "SDS": DATA.SDS_QUESTIONS,
      "SAS": DATA.SAS_QUESTIONS,
      "BDI-II": DATA.BDI2_QUESTIONS,
      "BAI": DATA.BAI_QUESTIONS,
      "DASS-21": DATA.DASS21_QUESTIONS,
      "SCL-90": DATA.SCL90_QUESTIONS
    };

    els.answerDetailTables.innerHTML = assessment.scales
      .map((scaleName) => renderDetailTable(scaleName, map[scaleName] || [], report.answers))
      .join("");

    showView("result");
  }

  function renderDetailTable(scaleName, questions, answers) {
    const rows = questions
      .map((q, idx) => {
        const opts = getOptionsForQuestion(q);
        const rawVal = answers[q.id] ?? opts[0].value;
        const chosen = opts.find((o) => o.value === rawVal) || opts[0];
        const reverseHint = q.reverse ? `（反向计分 → ${5 - rawVal} 分）` : `（${rawVal} 分）`;
        return `
          <tr>
            <td>${idx + 1}. ${q.text}</td>
            <td><strong>${chosen.label}</strong> ${reverseHint}</td>
          </tr>
        `;
      })
      .join("");

    return `
      <div>
        <h4 class="detail-table-title">${scaleName} 作答明细</h4>
        <table class="detail-table">
          <thead>
            <tr>
              <th>题目内容</th>
              <th>选择项 / 计分</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  // ==================== SUMMARY COPY & MODALS ====================
  function copyReportSummary() {
    if (!state.lastReport) return;
    const r = state.lastReport;
    const lines = [
      `【心灵晴雨表 · ${r.assessmentName} 评估摘要】`,
      `测评时间：${formatDateTime(r.createdAt)}`,
      ...r.cards.map((c) => `${c.title}：${c.score} / ${c.maxScore} 分 — ${c.classification.level}`)
    ];
    if (r.safetyTriggered) {
      lines.push("※ 注意：安全警示条目（自伤/消极念头）有勾选，请优先关注当下安全并寻求支持。");
    }
    if (r.impact !== null && r.impact !== undefined) {
      const impLabel = DATA.OPTION_SETS.impact.find((o) => o.value === r.impact)?.label ?? "";
      lines.push(`日常功能影响：${impLabel}`);
    }
    lines.push("注：本结果仅供自我觉察与就医沟通参考，不构成临床诊断。");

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
      els.historyBody.innerHTML = `<div class="history-empty">暂无本地自测记录。<br/>完成任意量表测评后，结果会自动保存在您的浏览器本地，方便后续对比追踪。</div>`;
      els.btnClearHistory.hidden = true;
      return;
    }

    els.btnClearHistory.hidden = false;
    els.historyBody.innerHTML = `<div class="history-list">${list
      .map((item, idx) => {
        const pills = (item.cards || [])
          .map((c) => `<span class="severity-pill ${c.classification.css}">${c.title}: ${c.score}分 · ${c.classification.level}</span>`)
          .join("");
        return `
          <div class="history-item">
            <div>
              <div class="history-date">${formatDateTime(item.createdAt)} · ${item.assessmentName}</div>
              <div class="history-scores">${pills}</div>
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
  els.btnQuickPhqGad.addEventListener("click", () => startAssessment("phq_gad"));

  document.querySelectorAll("[data-jump-assessment]").forEach((btn) => {
    btn.addEventListener("click", () => startAssessment(btn.dataset.jumpAssessment));
  });

  document.querySelectorAll("[data-scroll-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.scrollTarget);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  els.catTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeCategory = tab.dataset.cat;
      els.catTabs.forEach((t) => t.classList.toggle("active", t === tab));
      renderDirectory();
    });
  });

  els.btnResumeDraft.addEventListener("click", () => {
    const draft = getDraft();
    if (draft) startAssessment(draft.assessmentId, draft);
  });

  els.btnDiscardDraft.addEventListener("click", () => {
    clearDraft();
    showToast("已清除未完成的草稿");
  });

  els.btnBackHome.addEventListener("click", () => {
    clearTimeout(state.autoAdvanceTimer);
    refreshDraftBanner();
    showView("welcome");
  });

  els.btnResultHome.addEventListener("click", () => {
    refreshDraftBanner();
    showView("welcome");
  });

  els.btnRetake.addEventListener("click", () => {
    if (state.lastReport) {
      startAssessment(state.lastReport.assessmentId);
    } else if (state.assessment) {
      startAssessment(state.assessment.id);
    }
  });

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

    finishOrImpactStep();
  });

  els.btnListNextPage.addEventListener("click", () => {
    state.listPage += 1;
    renderListView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  els.btnSubmitList.addEventListener("click", () => {
    const firstMissingIdx = state.questions.findIndex((q) => state.answers[q.id] === undefined);
    if (firstMissingIdx !== -1) {
      const pageSize = state.questions.length > 45 ? 15 : state.questions.length;
      state.listPage = Math.floor(firstMissingIdx / pageSize);
      renderListView();
      const missingQ = state.questions[firstMissingIdx];
      const card = els.listBody.querySelector(`[data-qid="${missingQ.id}"]`);
      if (card) {
        card.classList.add("unanswered-highlight");
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      const missingCount = state.questions.length - getAnsweredCount();
      showToast(`尚有 ${missingCount} 道题目未完成，已为您定位到第 ${firstMissingIdx + 1} 题`);
      return;
    }

    finishOrImpactStep();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  els.btnImpactBack.addEventListener("click", () => {
    state.inImpactStep = false;
    renderQuizUI();
  });

  els.btnFinish.addEventListener("click", submitCompletedAssessment);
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

  [els.modalHistory, els.modalClinician, els.modalInfo].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (!els.modalHistory.hidden || !els.modalClinician.hidden || !els.modalInfo.hidden) {
      if (e.key === "Escape") {
        closeModal(els.modalHistory);
        closeModal(els.modalClinician);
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
    const opts = getOptionsForQuestion(q);
    const keyIdx = ["1", "2", "3", "4", "5"].indexOf(e.key);
    if (keyIdx !== -1 && keyIdx < opts.length) {
      selectStepOption(q.id, opts[keyIdx].value);
    } else if (e.key === "ArrowLeft" && !els.btnPrevQ.disabled) {
      els.btnPrevQ.click();
    } else if (e.key === "ArrowRight" && !els.btnNextQ.disabled) {
      els.btnNextQ.click();
    }
  });

  // ==================== INIT ====================
  renderDirectory();
  renderClinicianDirectory();
  refreshDraftBanner();
  updateHistoryBadge();
})();
