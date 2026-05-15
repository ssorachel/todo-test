/* global */
// Sample data for the Korean Todo app
// Dates are relative to "today" — computed at runtime so today/upcoming/overdue stay meaningful.

(function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };

  const CATEGORIES = [
    { id: "work",     name: "업무",   color: "#1571F3" },
    { id: "personal", name: "개인",   color: "#9747FF" },
    { id: "study",    name: "학습",   color: "#27C961" },
    { id: "health",   name: "건강",   color: "#EF1026" },
    { id: "shopping", name: "쇼핑",   color: "#EC5084" },
  ];

  // priority: high | medium | low
  const TASKS = [
    {
      id: 1, title: "디자인 시스템 v2 토큰 정리", done: false, priority: "high",
      due: day(0), category: "work", inbox: false,
      note: "컬러·타이포·스페이싱 토큰을 v2 네이밍 규칙에 맞춰 정리합니다. Figma 변수와 CSS 변수 매핑 표 작성 필요.",
      subtasks: [
        { id: 1, title: "컬러 토큰 네이밍 규칙 확정", done: true },
        { id: 2, title: "타이포 스케일 모바일 대응", done: true },
        { id: 3, title: "문서 사이트 업데이트", done: false },
        { id: 4, title: "팀 리뷰 미팅 잡기", done: false },
      ],
      createdAt: day(-3),
    },
    {
      id: 2, title: "주간 회고 작성", done: false, priority: "medium",
      due: day(0), category: "work", inbox: false,
      note: "이번 주 진행한 작업 정리, 다음 주 우선순위 3가지 선정.",
      subtasks: [],
      createdAt: day(-1),
    },
    {
      id: 3, title: "병원 예약 확인 전화", done: false, priority: "high",
      due: day(0), category: "health", inbox: false,
      note: "오후 3시 진료 — 보험증 챙기기.",
      subtasks: [],
      createdAt: day(-2),
    },
    {
      id: 4, title: "장보기 — 일주일치 식자재", done: false, priority: "low",
      due: day(0), category: "shopping", inbox: false,
      note: "",
      subtasks: [
        { id: 1, title: "계란 한 판", done: false },
        { id: 2, title: "우유 2L", done: false },
        { id: 3, title: "양상추, 토마토", done: false },
        { id: 4, title: "닭가슴살 1kg", done: false },
      ],
      createdAt: day(-1),
    },

    {
      id: 5, title: "Q2 OKR 초안 공유", done: false, priority: "high",
      due: day(2), category: "work", inbox: false,
      note: "월요일 오전까지 팀 채널에 공유. 회사 OKR과 연결 포인트 1줄씩 추가.",
      subtasks: [
        { id: 1, title: "지난 분기 KR 회수율 정리", done: false },
        { id: 2, title: "팀 의견 수렴", done: false },
      ],
      createdAt: day(-5),
    },
    {
      id: 6, title: "TOEIC 모의고사 1회분", done: false, priority: "medium",
      due: day(3), category: "study", inbox: false,
      note: "RC 시간 측정하면서 풀기.",
      subtasks: [],
      createdAt: day(-4),
    },
    {
      id: 7, title: "치과 정기 검진", done: false, priority: "low",
      due: day(5), category: "health", inbox: false,
      note: "스케일링 + 충치 확인.",
      subtasks: [],
      createdAt: day(-7),
    },
    {
      id: 8, title: "부모님 생신 선물 고르기", done: false, priority: "medium",
      due: day(7), category: "personal", inbox: false,
      note: "예산 15만 원 내외. 어머니 — 가벼운 가디건, 아버지 — 운동화.",
      subtasks: [],
      createdAt: day(-3),
    },

    // Overdue
    {
      id: 9, title: "월간 카드 명세서 확인", done: false, priority: "medium",
      due: day(-2), category: "personal", inbox: false,
      note: "구독 서비스 중복 결제 항목 점검.",
      subtasks: [],
      createdAt: day(-10),
    },
    {
      id: 10, title: "헬스장 PT 결제 갱신", done: false, priority: "low",
      due: day(-5), category: "health", inbox: false,
      note: "",
      subtasks: [],
      createdAt: day(-12),
    },

    // Completed
    {
      id: 11, title: "팀 점심 회식 장소 예약", done: true, priority: "medium",
      due: day(-1), category: "work", inbox: false,
      note: "성수동 한식당, 8명 단체석.",
      subtasks: [],
      createdAt: day(-6), completedAt: day(-1),
    },
    {
      id: 12, title: "디자인 컨퍼런스 등록", done: true, priority: "low",
      due: day(-3), category: "study", inbox: false,
      note: "얼리버드 등록 완료. 6월 13일.",
      subtasks: [],
      createdAt: day(-15), completedAt: day(-4),
    },
    {
      id: 13, title: "월요일 미팅 자료 준비", done: true, priority: "high",
      due: day(-2), category: "work", inbox: false,
      note: "",
      subtasks: [],
      createdAt: day(-4), completedAt: day(-2),
    },
    {
      id: 14, title: "러닝 5km", done: true, priority: "low",
      due: day(-1), category: "health", inbox: false,
      note: "한강공원, 28분.",
      subtasks: [],
      createdAt: day(-1), completedAt: day(-1),
    },
    {
      id: 15, title: "독서 — 챕터 4까지", done: true, priority: "low",
      due: day(-2), category: "study", inbox: false,
      note: "",
      subtasks: [],
      createdAt: day(-3), completedAt: day(-2),
    },

    // Inbox (no due date)
    {
      id: 16, title: "디자인 영감 모음 정리하기", done: false, priority: "low",
      due: null, category: "personal", inbox: true,
      note: "Pinterest, Dribbble 저장한 것들 폴더로 분류.",
      subtasks: [],
      createdAt: day(0),
    },
    {
      id: 17, title: "새 키보드 알아보기", done: false, priority: "low",
      due: null, category: "shopping", inbox: true,
      note: "기계식, 무선, 텐키리스.",
      subtasks: [],
      createdAt: day(-1),
    },
    {
      id: 18, title: "블로그 글 아이디어 — 사이드 프로젝트 회고", done: false, priority: "low",
      due: null, category: "personal", inbox: true,
      note: "",
      subtasks: [],
      createdAt: day(-2),
    },
  ];

  window.SEED_CATEGORIES = CATEGORIES;
  window.SEED_TASKS = TASKS;
  window.todayISO = day(0);

  // Helpers
  window.todoHelpers = {
    fmtDate(iso) {
      if (!iso) return "";
      const d = new Date(iso);
      const t = new Date(window.todayISO);
      const diff = Math.round((d - t) / (1000 * 60 * 60 * 24));
      if (diff === 0) return "오늘";
      if (diff === 1) return "내일";
      if (diff === -1) return "어제";
      if (diff > 1 && diff < 7) return `${diff}일 후`;
      if (diff < -1 && diff > -7) return `${-diff}일 전`;
      const m = d.getMonth() + 1;
      const day = d.getDate();
      return `${m}월 ${day}일`;
    },
    isOverdue(t) {
      if (!t.due || t.done) return false;
      return t.due < window.todayISO;
    },
    isToday(t) {
      return t.due === window.todayISO;
    },
    categoryFor(catId, list) {
      return list.find(c => c.id === catId);
    },
    priorityLabel(p) {
      return { high: "높음", medium: "보통", low: "낮음" }[p] || "보통";
    },
    priorityTone(p) {
      return { high: "danger", medium: "warning", low: "default" }[p] || "default";
    },
  };
})();
