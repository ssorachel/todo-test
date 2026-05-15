/* global React */
const { useState: useCmState } = React;

const CAT_PALETTE = [
  "#1571F3", "#9747FF", "#27C961", "#EF1026", "#EC5084",
  "#FF8A1F", "#0AB6A8", "#6366F1", "#F59E0B", "#84CC16",
];

function CategoryManager({ open, onClose, categories, onChange, tasks }) {
  const [draft, setDraft] = useCmState("");
  const [draftColor, setDraftColor] = useCmState(CAT_PALETTE[0]);
  const [editingId, setEditingId] = useCmState(null);
  const [editName, setEditName] = useCmState("");
  const [editColor, setEditColor] = useCmState("");

  if (!open) return null;

  function add(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    const id = "cat_" + Date.now();
    onChange([...categories, { id, name: draft.trim(), color: draftColor }]);
    setDraft("");
    setDraftColor(CAT_PALETTE[(categories.length + 1) % CAT_PALETTE.length]);
  }
  function startEdit(c) {
    setEditingId(c.id);
    setEditName(c.name);
    setEditColor(c.color);
  }
  function saveEdit() {
    onChange(categories.map(c => c.id === editingId ? { ...c, name: editName.trim() || c.name, color: editColor } : c));
    setEditingId(null);
  }
  function del(id) {
    if (tasks.some(t => t.category === id)) {
      if (!window.confirm("이 카테고리를 사용하는 할 일이 있습니다. 정말 삭제할까요? 해당 항목은 '개인'으로 옮겨집니다.")) return;
    }
    onChange(categories.filter(c => c.id !== id), id);
  }

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="modal-title">카테고리 관리</div>
            <div className="modal-sub">색상 태그를 추가하거나 정리합니다.</div>
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="닫기"><i data-lucide="x"></i></button>
        </div>

        <div className="modal-body">
          <div className="cm-list">
            {categories.map(c => {
              const using = tasks.filter(t => t.category === c.id).length;
              const editing = editingId === c.id;
              return (
                <div key={c.id} className="cm-row">
                  {editing ? (
                    <>
                      <div className="cm-color-grid">
                        {CAT_PALETTE.map(col => (
                          <button
                            key={col}
                            className={`cm-color-swatch ${editColor === col ? "is-on" : ""}`}
                            style={{ background: col }}
                            onClick={() => setEditColor(col)}
                            aria-label={col}
                          ></button>
                        ))}
                      </div>
                      <input
                        className="cm-input"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        autoFocus
                        onKeyDown={e => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") setEditingId(null); }}
                      />
                      <button className="btn btn-primary btn-sm" onClick={saveEdit}>저장</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>취소</button>
                    </>
                  ) : (
                    <>
                      <span className="cm-dot" style={{ background: c.color }}></span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="cm-name">{c.name}</div>
                        <div className="cm-meta">{using}개 할 일</div>
                      </div>
                      <button className="iconbtn iconbtn-ghost" onClick={() => startEdit(c)} aria-label="수정">
                        <i data-lucide="pencil"></i>
                      </button>
                      <button className="iconbtn iconbtn-ghost" onClick={() => del(c.id)} aria-label="삭제">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={add} className="cm-add">
            <div className="cm-color-grid">
              {CAT_PALETTE.map(col => (
                <button
                  key={col}
                  type="button"
                  className={`cm-color-swatch ${draftColor === col ? "is-on" : ""}`}
                  style={{ background: col }}
                  onClick={() => setDraftColor(col)}
                  aria-label={col}
                ></button>
              ))}
            </div>
            <input
              className="cm-input"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              placeholder="새 카테고리 이름…"
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={!draft.trim()}>
              <i data-lucide="plus"></i>추가
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function HelpModal({ open, onClose }) {
  if (!open) return null;
  const shortcuts = [
    { keys: ["J"],         desc: "다음 할 일" },
    { keys: ["K"],         desc: "이전 할 일" },
    { keys: ["X"],         desc: "선택 항목 완료/취소" },
    { keys: ["N"],         desc: "새 할 일" },
    { keys: ["/"],         desc: "검색에 포커스" },
    { keys: ["1"],         desc: "오늘" },
    { keys: ["2"],         desc: "예정" },
    { keys: ["3"],         desc: "지연" },
    { keys: ["4"],         desc: "받은편지함" },
    { keys: ["5"],         desc: "완료" },
    { keys: ["C"],         desc: "캘린더" },
    { keys: ["S"],         desc: "통계" },
    { keys: ["?"],         desc: "이 도움말" },
    { keys: ["Esc"],       desc: "닫기" },
  ];
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
        <div className="modal-head">
          <div>
            <div className="modal-title">키보드 단축키</div>
            <div className="modal-sub">생산성을 높이는 단축키 모음</div>
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="닫기"><i data-lucide="x"></i></button>
        </div>
        <div className="modal-body">
          <div className="shortcuts-grid">
            {shortcuts.map((s, i) => (
              <div className="shortcut-row" key={i}>
                <div className="shortcut-desc">{s.desc}</div>
                <div className="shortcut-keys">
                  {s.keys.map(k => <kbd key={k} className="kbd">{k}</kbd>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

window.CategoryManager = CategoryManager;
window.HelpModal = HelpModal;
window.CAT_PALETTE = CAT_PALETTE;
