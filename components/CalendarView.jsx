/* global React */
const { useState: useCalState, useMemo: useCalMemo } = React;

function CalendarView({ tasks, categories, onSelect, onOpenNav, onUpdateTask }) {
  const today = new Date(window.todayISO);
  const [cursor, setCursor] = useCalState({ y: today.getFullYear(), m: today.getMonth() });
  const [dragTaskId, setDragTaskId] = useCalState(null);
  const [dragOverIso, setDragOverIso] = useCalState(null);

  const grid = useCalMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1);
    const startWeekday = first.getDay();           // 0 sun … 6 sat
    const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const daysInPrev  = new Date(cursor.y, cursor.m,     0).getDate();
    const cells = [];
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = new Date(cursor.y, cursor.m - 1, daysInPrev - i);
      cells.push({ date: d, otherMonth: true });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      cells.push({ date: new Date(cursor.y, cursor.m, i), otherMonth: false });
    }
    while (cells.length % 7 !== 0 || cells.length < 42) {
      const last = cells[cells.length - 1].date;
      const d = new Date(last); d.setDate(d.getDate() + 1);
      cells.push({ date: d, otherMonth: d.getMonth() !== cursor.m });
      if (cells.length >= 42) break;
    }
    return cells;
  }, [cursor]);

  function isoOf(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  const tasksByDate = useCalMemo(() => {
    const map = {};
    tasks.forEach(t => {
      if (!t.due) return;
      if (!map[t.due]) map[t.due] = [];
      map[t.due].push(t);
    });
    return map;
  }, [tasks]);

  const monthLabel = `${cursor.y}년 ${cursor.m + 1}월`;
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];

  function shift(delta) {
    let m = cursor.m + delta;
    let y = cursor.y;
    while (m < 0) { m += 12; y--; }
    while (m > 11) { m -= 12; y++; }
    setCursor({ y, m });
  }
  function goToday() {
    setCursor({ y: today.getFullYear(), m: today.getMonth() });
  }

  return (
    <div className="tfull">
      <div className="tfull-head">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="tlist-mobilenav" onClick={onOpenNav} aria-label="메뉴 열기">
            <i data-lucide="menu"></i>
          </button>
          <h1>캘린더</h1>
        </div>
        <div className="cal-controls">
          <button className="btn btn-tertiary btn-sm" onClick={goToday}>오늘</button>
          <button className="iconbtn" onClick={() => shift(-1)} aria-label="이전 달"><i data-lucide="chevron-left"></i></button>
          <div className="cal-month">{monthLabel}</div>
          <button className="iconbtn" onClick={() => shift(1)} aria-label="다음 달"><i data-lucide="chevron-right"></i></button>
        </div>
      </div>

      <div className="tfull-scroll">
        <div className="cal-grid">
          {dayNames.map((n, i) => (
            <div key={n} className={`cal-dayhead ${i === 0 ? "sun" : ""} ${i === 6 ? "sat" : ""}`}>{n}</div>
          ))}
          {grid.map((cell, idx) => {
            const iso = isoOf(cell.date);
            const wd = cell.date.getDay();
            const dayTasks = (tasksByDate[iso] || []).slice().sort((a, b) => {
              if (a.done !== b.done) return a.done ? 1 : -1;
              const order = { high: 0, medium: 1, low: 2 };
              return order[a.priority] - order[b.priority];
            });
            const shown = dayTasks.slice(0, 3);
            const more = dayTasks.length - shown.length;
            return (
              <div
                key={idx}
                className={`cal-cell ${cell.otherMonth ? "is-other-month" : ""} ${iso === window.todayISO ? "is-today" : ""} ${wd === 0 ? "sun" : ""} ${wd === 6 ? "sat" : ""} ${dragOverIso === iso ? "is-drop-target" : ""}`}
                onDragOver={(e) => { if (dragTaskId != null) { e.preventDefault(); setDragOverIso(iso); } }}
                onDragLeave={() => { if (dragOverIso === iso) setDragOverIso(null); }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragTaskId != null && onUpdateTask) {
                    onUpdateTask(dragTaskId, { due: iso, inbox: false });
                  }
                  setDragTaskId(null);
                  setDragOverIso(null);
                }}
              >
                <div className="cal-date">{cell.date.getDate()}</div>
                {shown.map(t => {
                  const cat = categories.find(c => c.id === t.category);
                  return (
                    <div
                      key={t.id}
                      className={`cal-pill ${t.done ? "is-done" : ""} ${dragTaskId === t.id ? "is-dragging" : ""}`}
                      draggable
                      onDragStart={(e) => {
                        setDragTaskId(t.id);
                        e.dataTransfer.effectAllowed = "move";
                        try { e.dataTransfer.setData("text/plain", String(t.id)); } catch (_) {}
                      }}
                      onDragEnd={() => { setDragTaskId(null); setDragOverIso(null); }}
                      onClick={(e) => { e.stopPropagation(); onSelect(t.id); }}
                      title={t.title}
                    >
                      <span className="cal-pill-dot" style={{ background: cat ? cat.color : "var(--color-gray-400)" }}></span>
                      {t.title}
                    </div>
                  );
                })}
                {more > 0 && <div className="cal-more">+{more}개 더보기</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

window.CalendarView = CalendarView;
