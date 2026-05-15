/* global React */
const { useMemo: useNavMemo } = React;

function TodoSidebar({ view, onView, tasks, categories, theme, onToggleTheme, onSignOut, onMobileClose, onOpenCatManager, onOpenHelp }) {
  const h = window.todoHelpers;
  const counts = useNavMemo(() => {
    const c = { today: 0, upcoming: 0, overdue: 0, inbox: 0, completed: 0, all: 0 };
    tasks.forEach(t => {
      c.all++;
      if (t.done) { c.completed++; return; }
      if (t.inbox) c.inbox++;
      if (h.isToday(t)) c.today++;
      if (t.due && t.due > window.todayISO) c.upcoming++;
      if (h.isOverdue(t)) c.overdue++;
    });
    const byCat = {};
    categories.forEach(cat => byCat[cat.id] = 0);
    tasks.forEach(t => { if (!t.done && byCat[t.category] != null) byCat[t.category]++; });
    return { ...c, byCat };
  }, [tasks, categories]);

  const main = [
    { id: "today",     icon: "sun",          label: "오늘",      count: counts.today },
    { id: "upcoming",  icon: "calendar-days", label: "예정",      count: counts.upcoming },
    { id: "overdue",   icon: "alert-circle", label: "지연",      count: counts.overdue, danger: true },
    { id: "inbox",     icon: "inbox",        label: "받은편지함", count: counts.inbox },
    { id: "completed", icon: "check-check",  label: "완료",      count: counts.completed },
  ];
  const views = [
    { id: "calendar",  icon: "calendar",       label: "캘린더" },
    { id: "stats",     icon: "bar-chart-3",    label: "통계" },
  ];

  return (
    <aside className="tnav">
      <div className="tnav-brand" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="sidebar-mark" style={{ background: "var(--color-accent-500)" }}>
            <i data-lucide="check-check" style={{ width: 16, height: 16, color: "#fff" }}></i>
          </div>
          <span className="sidebar-word">해야지</span>
        </div>
        <button className="iconbtn iconbtn-ghost" onClick={onMobileClose} aria-label="닫기" style={{ display: "none" }} data-mobile-only>
          <i data-lucide="x"></i>
        </button>
      </div>

      <div className="tnav-user">
        <div className="avatar" style={{ width: 32, height: 32, background: "var(--color-purple-500)", fontSize: 13 }}>수아</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="tnav-user-name">박수아</div>
          <div className="tnav-user-mail">sua@demodev.io</div>
        </div>
        <i data-lucide="chevron-down" style={{ width: 14, height: 14, color: "var(--fg-3)" }}></i>
      </div>

      <div className="tnav-section-title">뷰</div>
      {main.map(it => (
        <button
          key={it.id}
          className={`tnav-item ${view === it.id ? "is-active" : ""}`}
          onClick={() => onView(it.id)}
        >
          <i data-lucide={it.icon}></i>
          <span style={{ flex: 1 }}>{it.label}</span>
          {it.count > 0 && (
            <span className={`tnav-item-count ${it.danger ? "is-danger" : ""}`}>{it.count}</span>
          )}
        </button>
      ))}

      <div className="tnav-section-title" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingRight: 8 }}>
        <span>카테고리</span>
        <button className="iconbtn iconbtn-ghost" onClick={onOpenCatManager} aria-label="카테고리 관리" style={{ width: 22, height: 22 }}>
          <i data-lucide="settings-2" style={{ width: 12, height: 12 }}></i>
        </button>
      </div>
      {categories.map(cat => (
        <button
          key={cat.id}
          className={`tnav-item ${view === `cat:${cat.id}` ? "is-active" : ""}`}
          onClick={() => onView(`cat:${cat.id}`)}
        >
          <span className="tnav-cat-dot" style={{ background: cat.color }}></span>
          <span style={{ flex: 1 }}>{cat.name}</span>
          {counts.byCat[cat.id] > 0 && <span className="tnav-item-count">{counts.byCat[cat.id]}</span>}
        </button>
      ))}
      <button className="tnav-cat-add" onClick={onOpenCatManager}>
        <i data-lucide="plus"></i>
        카테고리 추가
      </button>

      <div className="tnav-section-title">기타</div>
      {views.map(it => (
        <button
          key={it.id}
          className={`tnav-item ${view === it.id ? "is-active" : ""}`}
          onClick={() => onView(it.id)}
        >
          <i data-lucide={it.icon}></i>
          <span style={{ flex: 1 }}>{it.label}</span>
        </button>
      ))}

      <div className="tnav-foot">
        <button className="tnav-item" onClick={onOpenHelp}>
          <i data-lucide="keyboard"></i>
          <span style={{ flex: 1 }}>키보드 단축키</span>
          <span className="tnav-item-count">?</span>
        </button>
        <button className="tnav-item" onClick={() => onToggleTheme(theme !== "dark")}>
          <i data-lucide={theme === "dark" ? "sun" : "moon"}></i>
          <span style={{ flex: 1 }}>{theme === "dark" ? "라이트 모드" : "다크 모드"}</span>
        </button>
        <button className="tnav-item" onClick={onSignOut}>
          <i data-lucide="log-out"></i>
          <span style={{ flex: 1 }}>로그아웃</span>
        </button>
      </div>
    </aside>
  );
}

window.TodoSidebar = TodoSidebar;
