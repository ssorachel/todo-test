/* global React */
const { useMemo: useStatsMemo } = React;

function StatsView({ tasks, categories, onOpenNav }) {
  const stats = useStatsMemo(() => {
    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const overdue = tasks.filter(t => window.todoHelpers.isOverdue(t)).length;
    const today = tasks.filter(t => !t.done && window.todoHelpers.isToday(t)).length;

    // 7-day completion bars (ending today)
    const days = [];
    const t = new Date(window.todayISO);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(t); d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const dayDone = tasks.filter(x => x.completedAt === iso).length;
      const dayDue  = tasks.filter(x => x.due === iso && !x.inbox).length;
      const label = ["일","월","화","수","목","금","토"][d.getDay()];
      days.push({ iso, label, done: dayDone, total: Math.max(dayDue, dayDone) });
    }

    // By category
    const byCat = categories.map(c => {
      const cTasks = tasks.filter(x => x.category === c.id);
      return {
        ...c,
        total: cTasks.length,
        done: cTasks.filter(x => x.done).length,
      };
    });

    // Heatmap — last 12 weeks
    const heat = [];
    for (let w = 11; w >= 0; w--) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const day = new Date(t);
        day.setDate(day.getDate() - (w * 7 + (6 - d)));
        const iso = day.toISOString().slice(0, 10);
        const count = tasks.filter(x => x.completedAt === iso).length;
        // randomize a bit to simulate history
        const seed = (day.getDate() * 31 + day.getMonth() * 17) % 11;
        const synth = day <= t ? Math.max(count, [0,0,1,0,2,1,3,0,1,2,1][seed]) : 0;
        col.push(synth);
      }
      heat.push(col);
    }

    return { total, done, overdue, today, days, byCat, heat };
  }, [tasks, categories]);

  const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
  const maxBar = Math.max(...stats.days.map(d => d.total), 4);

  // Donut for category distribution (incomplete)
  const pending = stats.byCat.map(c => ({ ...c, count: c.total - c.done })).filter(c => c.count > 0);
  const pendingTotal = pending.reduce((s, c) => s + c.count, 0) || 1;
  let acc = 0;
  const r = 56, c2 = 2 * Math.PI * r;

  return (
    <div className="tfull">
      <div className="tfull-head">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="tlist-mobilenav" onClick={onOpenNav} aria-label="메뉴 열기">
            <i data-lucide="menu"></i>
          </button>
          <h1>통계</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="chip chip-default"><i data-lucide="calendar" style={{ width: 12, height: 12, marginRight: 4 }}></i>최근 12주</span>
        </div>
      </div>

      <div className="tfull-scroll">
        <div className="stats-grid">
          <div className="card">
            <div className="stat-head">
              <div className="stat-icon stat-icon-accent"><i data-lucide="check-check"></i></div>
            </div>
            <div className="stat-value">{stats.done}<span style={{ fontSize: 16, color: "var(--fg-3)", fontWeight: 500, marginLeft: 4 }}>/ {stats.total}</span></div>
            <div className="stat-label">전체 완료율 · {pct}%</div>
          </div>
          <div className="card">
            <div className="stat-head">
              <div className="stat-icon stat-icon-warning"><i data-lucide="sun"></i></div>
            </div>
            <div className="stat-value">{stats.today}</div>
            <div className="stat-label">오늘 마감</div>
          </div>
          <div className="card">
            <div className="stat-head">
              <div className="stat-icon stat-icon-danger"><i data-lucide="alert-circle"></i></div>
            </div>
            <div className="stat-value">{stats.overdue}</div>
            <div className="stat-label">지연된 할 일</div>
          </div>
          <div className="card">
            <div className="stat-head">
              <div className="stat-icon stat-icon-success"><i data-lucide="trending-up"></i></div>
            </div>
            <div className="stat-value">{stats.days.reduce((s, d) => s + d.done, 0)}</div>
            <div className="stat-label">이번 주 완료</div>
          </div>
        </div>

        <div className="stats-row">
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}>
              <div>
                <div className="card-title">주간 활동</div>
                <div className="card-sub">최근 7일간 완료한 할 일</div>
              </div>
              <div className="caption-1 muted">총 {stats.days.reduce((s, d) => s + d.done, 0)}개 완료</div>
            </div>
            <div className="bars">
              {stats.days.map((d, i) => {
                const donePct = Math.max(8, (d.done / maxBar) * 100);
                const pendingPct = Math.max(0, ((d.total - d.done) / maxBar) * 100);
                return (
                  <div className="bar-col" key={i}>
                    <div className="bar-value">{d.done}</div>
                    <div className="bar-stack">
                      {pendingPct > 0 && <div className="bar-pending" style={{ height: `${pendingPct}%` }}></div>}
                      <div className="bar-done" style={{ height: `${donePct}%` }}></div>
                    </div>
                    <div className="bar-label">{d.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <div className="card-title">남은 할 일 분포</div>
            <div className="card-sub" style={{ marginBottom: 18 }}>카테고리별 미완료 항목</div>
            <div className="donut-wrap">
              <div className="donut">
                <svg width="140" height="140" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r={r} fill="none" stroke="var(--color-gray-100)" strokeWidth="16" />
                  {pending.map((p) => {
                    const len = (p.count / pendingTotal) * c2;
                    const dasharray = `${len} ${c2 - len}`;
                    const dashoffset = -acc;
                    acc += len;
                    return (
                      <circle key={p.id} cx="70" cy="70" r={r} fill="none"
                        stroke={p.color} strokeWidth="16"
                        strokeDasharray={dasharray} strokeDashoffset={dashoffset} />
                    );
                  })}
                </svg>
                <div className="donut-center">
                  <div className="v">{pendingTotal}</div>
                  <div className="l">미완료</div>
                </div>
              </div>
              <div className="legend">
                {stats.byCat.map(c => (
                  <div className="legend-row" key={c.id}>
                    <span className="legend-dot" style={{ background: c.color }}></span>
                    <span className="legend-name">{c.name}</span>
                    <span className="legend-value">{c.done}/{c.total}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 24, marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
            <div>
              <div className="card-title">완료 히트맵</div>
              <div className="card-sub">최근 12주 · 매일 완료한 할 일 수</div>
            </div>
            <div className="heat-legend">
              적음
              <span className="heat-cell"></span>
              <span className="heat-cell l1"></span>
              <span className="heat-cell l2"></span>
              <span className="heat-cell l3"></span>
              <span className="heat-cell l4"></span>
              많음
            </div>
          </div>
          <div className="heatmap">
            {stats.heat.map((col, i) => (
              <div className="heat-col" key={i}>
                {col.map((v, j) => {
                  const lvl = v >= 4 ? "l4" : v >= 3 ? "l3" : v >= 2 ? "l2" : v >= 1 ? "l1" : "";
                  return <div key={j} className={`heat-cell ${lvl}`} title={`${v}개 완료`}></div>;
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

window.StatsView = StatsView;
