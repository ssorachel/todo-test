/* global React */
const { useState: useDetailState, useEffect: useDetailEffect, useRef: useDetailRef } = React;

function Popover({ open, onClose, children, anchor }) {
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 49 }}></div>
      <div className="popover" style={anchor || {}}>{children}</div>
    </>
  );
}

function TodoDetail({
  task, categories,
  onUpdate, onDelete, onToggleDone,
  onClose,
}) {
  const h = window.todoHelpers;
  const [showPrio, setShowPrio] = useDetailState(false);
  const [showCat, setShowCat] = useDetailState(false);
  const [showDue, setShowDue] = useDetailState(false);
  const [subDraft, setSubDraft] = useDetailState("");
  const subInputRef = useDetailRef(null);

  useDetailEffect(() => {
    setShowPrio(false); setShowCat(false); setShowDue(false);
  }, [task && task.id]);

  if (!task) {
    return (
      <section className="tdetail">
        <div className="tdetail-empty">
          <div className="empty-art"><i data-lucide="square-mouse-pointer"></i></div>
          <div className="tdetail-empty-title">할 일을 선택해 주세요</div>
          <div className="tdetail-empty-sub">왼쪽 목록에서 항목을 누르면 세부 정보가 여기에 표시됩니다.</div>
        </div>
      </section>
    );
  }

  const cat = categories.find(c => c.id === task.category);
  const overdue = h.isOverdue(task);
  const subDone = task.subtasks.filter(s => s.done).length;
  const subPct = task.subtasks.length ? Math.round((subDone / task.subtasks.length) * 100) : 0;

  function updateField(patch) { onUpdate(task.id, patch); }
  function updateSub(subId, patch) {
    const next = task.subtasks.map(s => s.id === subId ? { ...s, ...patch } : s);
    updateField({ subtasks: next });
  }
  function delSub(subId) { updateField({ subtasks: task.subtasks.filter(s => s.id !== subId) }); }
  function addSub(e) {
    e.preventDefault();
    if (!subDraft.trim()) return;
    const newId = task.subtasks.reduce((m, s) => Math.max(m, s.id), 0) + 1;
    updateField({ subtasks: [...task.subtasks, { id: newId, title: subDraft.trim(), done: false }] });
    setSubDraft("");
    setTimeout(() => subInputRef.current && subInputRef.current.focus(), 0);
  }

  function setDueOffset(offset) {
    if (offset === null) { updateField({ due: null, inbox: true }); setShowDue(false); return; }
    const d = new Date(window.todayISO);
    d.setDate(d.getDate() + offset);
    updateField({ due: d.toISOString().slice(0, 10), inbox: false });
    setShowDue(false);
  }

  return (
    <section className="tdetail">
      <div className="tdetail-head">
        <button className="iconbtn" onClick={onClose} aria-label="닫기"><i data-lucide="x"></i></button>
        <span className="crumb">{cat ? cat.name : "분류 없음"} · {h.priorityLabel(task.priority)} 우선순위</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
          <button className="iconbtn" aria-label="공유"><i data-lucide="share-2"></i></button>
          <button className="iconbtn" onClick={() => onDelete(task.id)} aria-label="삭제"><i data-lucide="trash-2"></i></button>
        </div>
      </div>

      <div className="tdetail-scroll">
        <div className="tdetail-title">
          <button
            className={`tcheck ${task.done ? "is-done" : ""} ${task.priority}`}
            onClick={() => onToggleDone(task.id)}
          >
            <i data-lucide="check"></i>
          </button>
          <input
            className={task.done ? "is-done" : ""}
            value={task.title}
            onChange={e => updateField({ title: e.target.value })}
            placeholder="할 일 제목"
          />
        </div>

        <div className="tdetail-meta">
          <div className="tdetail-meta-label">마감일</div>
          <div className="tdetail-meta-value" style={{ position: "relative" }}>
            <button
              className={`pill-select ${!task.due ? "is-empty" : ""} ${overdue ? "is-overdue" : ""}`}
              onClick={() => setShowDue(v => !v)}
            >
              <i data-lucide="calendar"></i>
              {task.due ? h.fmtDate(task.due) : "마감일 없음"}
            </button>
            <Popover open={showDue} onClose={() => setShowDue(false)} anchor={{ top: 36, left: 0 }}>
              {[
                { label: "오늘", off: 0 },
                { label: "내일", off: 1 },
                { label: "이번 주말", off: (6 - new Date(window.todayISO).getDay() + 7) % 7 || 6 },
                { label: "다음 주", off: 7 },
              ].map(opt => (
                <div key={opt.label} className="popover-row" onClick={() => setDueOffset(opt.off)}>
                  <i data-lucide="calendar" style={{ marginLeft: 0 }}></i>
                  {opt.label}
                </div>
              ))}
              <div className="popover-row" onClick={() => setDueOffset(null)}>
                <i data-lucide="x-circle" style={{ marginLeft: 0 }}></i>
                마감일 지우기
              </div>
            </Popover>
          </div>

          <div className="tdetail-meta-label">우선순위</div>
          <div className="tdetail-meta-value" style={{ position: "relative" }}>
            <button className={`pill-select prio-${task.priority}`} onClick={() => setShowPrio(v => !v)}>
              <span className="pill-select-dot prio-dot"></span>
              {h.priorityLabel(task.priority)}
              <i data-lucide="chevron-down"></i>
            </button>
            <Popover open={showPrio} onClose={() => setShowPrio(false)} anchor={{ top: 36, left: 0 }}>
              {["high", "medium", "low"].map(p => (
                <div
                  key={p}
                  className={`popover-row ${task.priority === p ? "is-active" : ""}`}
                  onClick={() => { updateField({ priority: p }); setShowPrio(false); }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: p === "high" ? "var(--color-danger-500)" : p === "medium" ? "var(--color-warning-500)" : "var(--color-gray-400)" }}></span>
                  {h.priorityLabel(p)}
                  {task.priority === p && <i data-lucide="check"></i>}
                </div>
              ))}
            </Popover>
          </div>

          <div className="tdetail-meta-label">카테고리</div>
          <div className="tdetail-meta-value" style={{ position: "relative" }}>
            <button className="pill-select" onClick={() => setShowCat(v => !v)}>
              {cat && <span className="pill-select-dot" style={{ background: cat.color }}></span>}
              {cat ? cat.name : "분류 없음"}
              <i data-lucide="chevron-down"></i>
            </button>
            <Popover open={showCat} onClose={() => setShowCat(false)} anchor={{ top: 36, left: 0 }}>
              {categories.map(c => (
                <div
                  key={c.id}
                  className={`popover-row ${task.category === c.id ? "is-active" : ""}`}
                  onClick={() => { updateField({ category: c.id }); setShowCat(false); }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.color }}></span>
                  {c.name}
                  {task.category === c.id && <i data-lucide="check"></i>}
                </div>
              ))}
            </Popover>
          </div>

          <div className="tdetail-meta-label">받은편지함</div>
          <div className="tdetail-meta-value">
            <span className="switch-row">
              <span className={`switch ${task.inbox ? "is-on" : ""}`} onClick={() => updateField({ inbox: !task.inbox, due: task.inbox ? task.due : null })}></span>
              <span className="switch-label">{task.inbox ? "받은편지함에 보관" : "정식 할 일"}</span>
            </span>
          </div>
        </div>

        <div className="tdetail-section-title">메모</div>
        <textarea
          className="tdetail-note"
          value={task.note}
          onChange={e => updateField({ note: e.target.value })}
          placeholder="자세한 내용, 링크, 참고 사항을 적어두세요…"
        />

        <div className="tdetail-section-title">
          체크리스트 {task.subtasks.length > 0 && `· ${subDone}/${task.subtasks.length}`}
        </div>
        {task.subtasks.length > 0 && (
          <div className="subtask-progress">
            <div className="progress"><div className="progress-fill" style={{ width: `${subPct}%` }}></div></div>
            <div className="subtask-progress-label">{subPct}%</div>
          </div>
        )}
        <div className="subtasks">
          {task.subtasks.map(s => (
            <div key={s.id} className="subtask">
              <button
                className={`tcheck ${s.done ? "is-done" : ""}`}
                onClick={() => updateSub(s.id, { done: !s.done })}
              >
                <i data-lucide="check"></i>
              </button>
              <input
                className={`subtask-title ${s.done ? "is-done" : ""}`}
                value={s.title}
                onChange={e => updateSub(s.id, { title: e.target.value })}
              />
              <button className="subtask-del" onClick={() => delSub(s.id)} aria-label="삭제"><i data-lucide="x"></i></button>
            </div>
          ))}
          <form onSubmit={addSub} className="subtask-add" onClick={() => subInputRef.current && subInputRef.current.focus()}>
            <i data-lucide="plus"></i>
            <input
              ref={subInputRef}
              value={subDraft}
              onChange={e => setSubDraft(e.target.value)}
              placeholder="체크리스트 항목 추가…"
            />
          </form>
        </div>

        <div style={{ marginTop: 32, padding: "12px 14px", borderRadius: "var(--radius-md)", background: "var(--surface-page)", border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, font: "500 12px/1.4 var(--font-mono)", color: "var(--fg-3)", letterSpacing: 0, flexWrap: "wrap" }}>
          <span style={{ whiteSpace: "nowrap" }}>생성 · {h.fmtDate(task.createdAt)}</span>
          {task.completedAt && <span style={{ whiteSpace: "nowrap" }}>완료 · {h.fmtDate(task.completedAt)}</span>}
        </div>
      </div>
    </section>
  );
}

window.TodoDetail = TodoDetail;
