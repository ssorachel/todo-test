/* global React, ReactDOM, lucide,
   LoginView, TodoSidebar, TodoList, TodoDetail, CalendarView, StatsView, Toast,
   TweaksPanel, useTweaks, TweakSection, TweakColor, TweakRadio, TweakToggle,
   CategoryManager, HelpModal */
const { useState, useEffect, useRef, useMemo } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#1571F3",
  "density": "comfortable",
  "showCounts": true
}/*EDITMODE-END*/;

// ── Storage helpers ─────────────────────────────────────────────────────
const LS_KEY = "haeyaji.v1";
function loadStored() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) { return null; }
}
function saveStored(state) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
}

function App() {
  const stored = loadStored() || {};

  const [signedIn, setSignedIn] = useState(false);
  const [view, setView] = useState(stored.view || "today");
  const [theme, setTheme] = useState(stored.theme || "light");
  const [tasks, setTasks] = useState(stored.tasks || window.SEED_TASKS);
  const [categories, setCategories] = useState(stored.categories || window.SEED_CATEGORIES);
  const [selectedId, setSelectedId] = useState(stored.selectedId != null ? stored.selectedId : 1);
  const [query, setQuery] = useState("");
  const [showNav, setShowNav] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [showCatManager, setShowCatManager] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(0);
  const searchInputRef = useRef(null);
  const addInputRef = useRef(null);
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    if (window.lucide) { try { lucide.createIcons(); } catch (e) {} }
  });
  useEffect(() => {
    document.documentElement.style.setProperty("--color-accent-500", t.accent);
    document.documentElement.dataset.density = t.density;
  }, [t.accent, t.density]);

  // Persist state
  useEffect(() => {
    saveStored({ tasks, categories, view, theme, selectedId });
  }, [tasks, categories, view, theme, selectedId]);

  function showToast(msg) {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2200);
  }

  // ── Task ops ───────────────────────────────────────────────────────────
  function toggleDone(id) {
    setTasks(list => list.map(x => x.id === id ? {
      ...x,
      done: !x.done,
      completedAt: !x.done ? window.todayISO : null,
    } : x));
  }
  function updateTask(id, patch) {
    setTasks(list => list.map(x => x.id === id ? { ...x, ...patch } : x));
  }
  function deleteTask(id) {
    setTasks(list => list.filter(x => x.id !== id));
    setSelectedId(null);
    showToast("할 일을 삭제했습니다");
  }
  function addTask(title) {
    const newId = tasks.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    const calc = (() => {
      if (view === "inbox") return { due: null, inbox: true };
      if (view === "upcoming") {
        const d = new Date(window.todayISO); d.setDate(d.getDate() + 1);
        return { due: d.toISOString().slice(0, 10), inbox: false };
      }
      return { due: window.todayISO, inbox: false };
    })();
    const cat = view.startsWith("cat:") ? view.slice(4) : (categories[0] && categories[0].id) || "personal";
    const newTask = {
      id: newId, title, done: false, priority: "medium",
      category: cat, note: "", subtasks: [],
      createdAt: window.todayISO, ...calc,
    };
    setTasks(list => [newTask, ...list]);
    setSelectedId(newId);
    showToast("새 할 일을 추가했습니다");
  }

  // ── Category ops ───────────────────────────────────────────────────────
  function updateCategories(next, deletedId) {
    setCategories(next);
    if (deletedId) {
      const fallback = (next[0] && next[0].id) || "personal";
      setTasks(list => list.map(x => x.category === deletedId ? { ...x, category: fallback } : x));
      if (view === `cat:${deletedId}`) setView("today");
    }
  }

  // ── View transitions ──────────────────────────────────────────────────
  function navigate(next) {
    setView(next);
    setShowNav(false);
    setShowDetail(false);
  }
  function selectTask(id) {
    setSelectedId(id);
    setShowDetail(true);
    if (view === "calendar" || view === "stats") {
      const t2 = tasks.find(x => x.id === id);
      if (t2) {
        if (t2.done) setView("completed");
        else if (window.todoHelpers.isOverdue(t2)) setView("overdue");
        else if (window.todoHelpers.isToday(t2)) setView("today");
        else if (t2.inbox) setView("inbox");
        else setView("upcoming");
      }
    }
  }

  // ── Keyboard shortcuts ────────────────────────────────────────────────
  useEffect(() => {
    if (!signedIn) return;
    function onKey(e) {
      // Don't intercept when user is typing in inputs/textareas/contenteditable
      const tag = (e.target.tagName || "").toLowerCase();
      const inField = tag === "input" || tag === "textarea" || e.target.isContentEditable;

      if (e.key === "Escape") {
        if (showHelp) { setShowHelp(false); return; }
        if (showCatManager) { setShowCatManager(false); return; }
        if (inField) { e.target.blur(); return; }
        if (showDetail) { setShowDetail(false); return; }
        return;
      }

      if (inField) return;

      // single-key shortcuts
      const k = e.key.toLowerCase();
      const list = (() => {
        const meta = window.viewMeta(view, categories);
        // recompute filtered list
        let l = (window._filterForKb && window._filterForKb(view, tasks)) || [];
        if (query && query.trim()) {
          const q = query.trim().toLowerCase();
          l = l.filter(t => t.title.toLowerCase().includes(q) || (t.note && t.note.toLowerCase().includes(q)));
        }
        return l;
      })();

      if (k === "/") {
        e.preventDefault();
        searchInputRef.current && searchInputRef.current.focus();
        return;
      }
      if (k === "n") {
        e.preventDefault();
        addInputRef.current && addInputRef.current.focus();
        return;
      }
      if (k === "?") {
        e.preventDefault();
        setShowHelp(true);
        return;
      }
      if (k === "1") { navigate("today");     return; }
      if (k === "2") { navigate("upcoming");  return; }
      if (k === "3") { navigate("overdue");   return; }
      if (k === "4") { navigate("inbox");     return; }
      if (k === "5") { navigate("completed"); return; }
      if (k === "c") { navigate("calendar");  return; }
      if (k === "s") { navigate("stats");     return; }

      if (list.length === 0) return;
      const idx = list.findIndex(x => x.id === selectedId);

      if (k === "j") {
        e.preventDefault();
        const next = list[Math.min(list.length - 1, idx < 0 ? 0 : idx + 1)];
        if (next) setSelectedId(next.id);
        return;
      }
      if (k === "k") {
        e.preventDefault();
        const prev = list[Math.max(0, idx < 0 ? 0 : idx - 1)];
        if (prev) setSelectedId(prev.id);
        return;
      }
      if (k === "x") {
        e.preventDefault();
        if (selectedId != null) toggleDone(selectedId);
        return;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [signedIn, view, tasks, categories, query, selectedId, showHelp, showCatManager, showDetail]);

  // Provide filter to keyboard handler — defined in TodoList.jsx
  useEffect(() => {
    window._filterForKb = function (view, tasks) {
      if (window.filterTasksForApp) return window.filterTasksForApp(view, tasks);
      return tasks;
    };
  }, []);

  const selectedTask = tasks.find(x => x.id === selectedId);
  const isFullScreen = view === "calendar" || view === "stats";

  if (!signedIn) return (
    <>
      <LoginView onSignIn={() => { setSignedIn(true); showToast("환영합니다, 수아 님"); }} />
      <Toast message={toast} />
    </>
  );

  return (
    <>
      <div className={`todo-app ${isFullScreen ? "is-full-screen" : ""} ${showDetail ? "show-detail" : ""} ${showNav ? "show-nav" : ""}`}>
        {showNav && <div className="scrim" onClick={() => setShowNav(false)}></div>}

        <TodoSidebar
          view={view}
          onView={navigate}
          tasks={tasks}
          categories={categories}
          theme={theme}
          onToggleTheme={(dark) => setTheme(dark ? "dark" : "light")}
          onSignOut={() => setSignedIn(false)}
          onMobileClose={() => setShowNav(false)}
          onOpenCatManager={() => setShowCatManager(true)}
          onOpenHelp={() => setShowHelp(true)}
        />

        {view === "calendar" && (
          <CalendarView
            tasks={tasks}
            categories={categories}
            onSelect={selectTask}
            onOpenNav={() => setShowNav(true)}
            onUpdateTask={(id, patch) => {
              updateTask(id, patch);
              showToast("마감일을 변경했습니다");
            }}
          />
        )}
        {view === "stats" && (
          <StatsView
            tasks={tasks}
            categories={categories}
            onOpenNav={() => setShowNav(true)}
          />
        )}
        {!isFullScreen && (
          <>
            <TodoList
              view={view}
              categories={categories}
              tasks={tasks}
              selectedId={selectedId}
              onSelect={selectTask}
              onToggleDone={toggleDone}
              onAdd={addTask}
              onOpenNav={() => setShowNav(true)}
              query={query}
              onQuery={setQuery}
              searchInputRef={searchInputRef}
              addInputRef={addInputRef}
            />
            <TodoDetail
              task={selectedTask}
              categories={categories}
              onUpdate={updateTask}
              onDelete={deleteTask}
              onToggleDone={toggleDone}
              onClose={() => setShowDetail(false)}
            />
          </>
        )}
      </div>

      {/* Mobile tab bar */}
      <nav className="mobile-tabbar">
        <button className={`mtab ${view === "today" ? "is-active" : ""}`} onClick={() => navigate("today")}>
          <i data-lucide="sun"></i> 오늘
        </button>
        <button className={`mtab ${view === "upcoming" ? "is-active" : ""}`} onClick={() => navigate("upcoming")}>
          <i data-lucide="calendar-days"></i> 예정
        </button>
        <button className={`mtab ${view === "calendar" ? "is-active" : ""}`} onClick={() => navigate("calendar")}>
          <i data-lucide="calendar"></i> 캘린더
        </button>
        <button className={`mtab ${view === "stats" ? "is-active" : ""}`} onClick={() => navigate("stats")}>
          <i data-lucide="bar-chart-3"></i> 통계
        </button>
        <button className="mtab" onClick={() => setShowNav(true)}>
          <i data-lucide="menu"></i> 더보기
        </button>
      </nav>

      <CategoryManager
        open={showCatManager}
        onClose={() => setShowCatManager(false)}
        categories={categories}
        onChange={updateCategories}
        tasks={tasks}
      />
      <HelpModal open={showHelp} onClose={() => setShowHelp(false)} />

      <Toast message={toast} />

      <TweaksPanel title="Tweaks">
        <TweakSection title="브랜드">
          <TweakColor
            label="강조 색상"
            value={t.accent}
            onChange={(v) => setTweak("accent", v)}
            options={["#1571F3", "#9747FF", "#27C961", "#EF1026", "#18181B"]}
          />
        </TweakSection>
        <TweakSection title="레이아웃">
          <TweakRadio
            label="밀도"
            value={t.density}
            onChange={(v) => setTweak("density", v)}
            options={[
              { value: "compact",     label: "촘촘" },
              { value: "comfortable", label: "기본" },
            ]}
          />
          <TweakToggle
            label="카운트 배지 표시"
            value={t.showCounts}
            onChange={(v) => setTweak("showCounts", v)}
          />
        </TweakSection>
        <TweakSection title="테마">
          <TweakRadio
            label="모드"
            value={theme}
            onChange={setTheme}
            options={[
              { value: "light", label: "라이트" },
              { value: "dark",  label: "다크" },
            ]}
          />
        </TweakSection>
        <TweakSection title="데이터">
          <button
            className="btn btn-outline btn-sm"
            style={{ width: "100%" }}
            onClick={() => {
              if (window.confirm("저장된 데이터를 초기 상태로 되돌릴까요?")) {
                localStorage.removeItem(LS_KEY);
                location.reload();
              }
            }}
          >
            <i data-lucide="rotate-ccw"></i> 데이터 초기화
          </button>
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("app")).render(<App />);
