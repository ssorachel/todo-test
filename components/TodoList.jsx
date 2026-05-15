/* global React */
const { useState: useListState, useMemo: useListMemo, useRef: useListRef } = React;

function viewMeta(view, categories) {
  if (view === "today")     return { title: "오늘", icon: "sun",         sub: "오늘 마감인 할 일" };
  if (view === "upcoming")  return { title: "예정", icon: "calendar-days", sub: "앞으로 마감인 할 일" };
  if (view === "overdue")   return { title: "지연", icon: "alert-circle", sub: "마감일이 지난 할 일" };
  if (view === "inbox")     return { title: "받은편지함", icon: "inbox", sub: "마감일이 없는 메모와 아이디어" };
  if (view === "completed") return { title: "완료", icon: "check-check", sub: "최근에 끝낸 할 일" };
  if (view.startsWith("cat:")) {
    const cat = categories.find(c => c.id === view.slice(4));
    return { title: cat ? cat.name : "카테고리", icon: "tag", sub: "이 카테고리의 모든 할 일", color: cat && cat.color };
  }
  return { title: "할 일", icon: "list", sub: "" };
}

function filterTasks(view, tasks) {
  const h = window.todoHelpers;
  if (view === "today")     return tasks.filter(t => !t.done && h.isToday(t));
  if (view === "upcoming")  return tasks.filter(t => !t.done && t.due && t.due > window.todayISO);
  if (view === "overdue")   return tasks.filter(t => h.isOverdue(t));
  if (view === "inbox")     return tasks.filter(t => !t.done && t.inbox);
  if (view === "completed") return tasks.filter(t => t.done);
  if (view.startsWith("cat:")) {
    const id = view.slice(4);
    return tasks.filter(t => t.category === id && !t.done);
  }
  return tasks;
}

function groupTasks(view, list) {
  if (view === "upcoming") {
    const groups = {};
    list.forEach(t => {
      const label = window.todoHelpers.fmtDate(t.due);
      if (!groups[label]) groups[label] = { label, items: [], due: t.due };
      groups[label].items.push(t);
    });
    return Object.values(groups).sort((a, b) => a.due.localeCompare(b.due));
  }
  if (view === "completed") {
    return [{ label: "최근 완료", items: [...list].sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || "")) }];
  }
  if (view === "overdue") {
    return [{ label: "지연", items: [...list].sort((a, b) => a.due.localeCompare(b.due)) }];
  }
  return [{ label: "", items: list }];
}

function TodoList({
  view, categories, tasks,
  selectedId, onSelect,
  onToggleDone, onAdd, onOpenNav,
  query, onQuery, searchInputRef, addInputRef,
}) {
  const meta = viewMeta(view, categories);
  const filtered = useListMemo(() => {
    let list = filterTasks(view, tasks);
    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.note && t.note.toLowerCase().includes(q))
      );
    }
    return list;
  }, [view, tasks, query]);
  const groups = useListMemo(() => groupTasks(view, filtered), [view, filtered]);
  const [draft, setDraft] = useListState("");
  const [focus, setFocus] = useListState(false);
  const localAddRef = useListRef(null);
  const inputRef = addInputRef || localAddRef;

  const h = window.todoHelpers;

  function submit(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    onAdd(draft.trim());
    setDraft("");
  }

  return (
    <section className="tlist">
      <div className="tlist-head">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="tlist-mobilenav" onClick={onOpenNav} aria-label="메뉴 열기">
            <i data-lucide="menu"></i>
          </button>
          {meta.color ? (
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: meta.color, display: "inline-block" }}></span>
          ) : (
            <i data-lucide={meta.icon} style={{ width: 20, height: 20, color: "var(--fg-2)" }}></i>
          )}
          <h1>{meta.title}</h1>
        </div>
        <div className="tlist-head-meta">
          <span>{filtered.length}개의 할 일</span>
          {meta.sub && (<><span style={{ width: 3, height: 3, borderRadius: "50%", background: "var(--fg-4)" }}></span><span>{meta.sub}</span></>)}
        </div>

        <div className="tlist-search">
          <i data-lucide="search"></i>
          <input
            ref={searchInputRef}
            value={query || ""}
            onChange={e => onQuery(e.target.value)}
            placeholder="제목·메모에서 검색…"
          />
          {query ? (
            <button className="tlist-search-clear" onClick={() => onQuery("")} aria-label="검색어 지우기">
              <i data-lucide="x"></i>
            </button>
          ) : (
            <span className="kbd">/</span>
          )}
        </div>
      </div>

      {view !== "completed" && (
        <form onSubmit={submit} className={`tlist-add ${focus ? "is-focus" : ""}`} onClick={() => inputRef.current && inputRef.current.focus()}>
          <i data-lucide="plus"></i>
          <input
            ref={inputRef}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            placeholder="할 일 추가… (Enter)"
          />
          <span className="kbd">Enter</span>
        </form>
      )}

      <div className="tlist-scroll">
        {filtered.length === 0 ? (
          <div className="tlist-empty">
            <div className="empty-art"><i data-lucide={query ? "search-x" : (view === "completed" ? "sparkles" : "coffee")}></i></div>
            <div className="tlist-empty-title">
              {query ? "검색 결과가 없습니다" : (
                <>
                  {view === "today" && "오늘은 비어 있습니다"}
                  {view === "upcoming" && "예정된 할 일이 없습니다"}
                  {view === "overdue" && "지연된 할 일이 없습니다"}
                  {view === "inbox" && "받은편지함이 깨끗합니다"}
                  {view === "completed" && "아직 완료한 할 일이 없습니다"}
                  {view.startsWith("cat:") && "이 카테고리에 할 일이 없습니다"}
                </>
              )}
            </div>
            <div className="tlist-empty-sub">
              {query ? `'${query}'에 해당하는 할 일이 없어요. 다른 키워드로 다시 찾아보세요.` : (
                <>
                  {view === "today" && "잠깐의 여유, 따뜻한 차 한 잔 어떠세요."}
                  {view === "completed" && "할 일을 끝내면 여기에 모입니다."}
                  {(view === "upcoming" || view === "inbox" || view === "overdue" || view.startsWith("cat:")) && "위쪽 입력창에서 새 할 일을 추가해 보세요."}
                </>
              )}
            </div>
          </div>
        ) : (
          groups.map(group => (
            <div key={group.label || "_"}>
              {group.label && <div className="tlist-group-title">{group.label}</div>}
              {group.items.map(t => {
                const cat = categories.find(c => c.id === t.category);
                const overdue = h.isOverdue(t);
                const isToday = h.isToday(t);
                const subDone = t.subtasks.filter(s => s.done).length;
                return (
                  <div
                    key={t.id}
                    className={`tlist-item ${t.done ? "is-done" : ""} ${selectedId === t.id ? "is-selected" : ""}`}
                    onClick={() => onSelect(t.id)}
                  >
                    <button
                      className={`tcheck ${t.done ? "is-done" : ""} ${t.priority}`}
                      onClick={e => { e.stopPropagation(); onToggleDone(t.id); }}
                      aria-label={t.done ? "완료 취소" : "완료"}
                    >
                      <i data-lucide="check"></i>
                    </button>
                    <div className="tlist-item-body">
                      <div className="tlist-item-title">{t.title}</div>
                      <div className="tlist-item-meta">
                        {t.due && view !== "today" && (
                          <span className={overdue ? "due-overdue" : isToday ? "due-today" : ""}>
                            {h.fmtDate(t.due)}
                          </span>
                        )}
                        {cat && (
                          <>
                            {(t.due && view !== "today") && <span className="dot"></span>}
                            <span className="tlist-cat">
                              <span className="tlist-cat-dot" style={{ background: cat.color }}></span>
                              {cat.name}
                            </span>
                          </>
                        )}
                        {t.subtasks.length > 0 && (
                          <>
                            <span className="dot"></span>
                            <span><i data-lucide="list-checks" style={{ verticalAlign: "-2px", marginRight: 3 }}></i>{subDone}/{t.subtasks.length}</span>
                          </>
                        )}
                        {t.priority === "high" && (
                          <>
                            <span className="dot"></span>
                            <span style={{ color: "var(--color-danger-500)", fontWeight: 600 }}>! 높음</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="tlist-item-side">
                      {t.note && <i data-lucide="align-left" title="메모 있음"></i>}
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>
    </section>
  );
}

window.TodoList = TodoList;
window.viewMeta = viewMeta;
window.filterTasksForApp = filterTasks;
