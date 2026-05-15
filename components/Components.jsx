/* global React */

// ── Buttons ───────────────────────────────────────────────────────────────
function Button({ variant = "primary", size = "md", icon, iconOnly, children, ...rest }) {
  return (
    <button className={`btn btn-${variant} btn-${size} ${iconOnly ? "btn-icon" : ""}`} {...rest}>
      {icon && <i data-lucide={icon}></i>}
      {!iconOnly && children}
    </button>
  );
}

// ── Inputs ────────────────────────────────────────────────────────────────
function Input({ label, hint, error, leadingIcon, ...rest }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      <span className={`field-wrap ${error ? "is-error" : ""}`}>
        {leadingIcon && <i data-lucide={leadingIcon} className="field-icon"></i>}
        <input className="field-input" {...rest} />
      </span>
      {(hint || error) && <span className={`field-hint ${error ? "is-error" : ""}`}>{error || hint}</span>}
    </label>
  );
}

// ── Chip ──────────────────────────────────────────────────────────────────
function Chip({ tone = "default", children }) {
  return <span className={`chip chip-${tone}`}>{children}</span>;
}

// ── Badge ─────────────────────────────────────────────────────────────────
function Badge({ tone = "accent", children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

// ── Card ──────────────────────────────────────────────────────────────────
function Card({ children, padding = 20, ...rest }) {
  return <div className="card" style={{ padding }} {...rest}>{children}</div>;
}

// ── Alert ─────────────────────────────────────────────────────────────────
function Alert({ tone = "info", title, children }) {
  const iconFor = { info: "info", success: "check-circle-2", warning: "triangle-alert", danger: "octagon-alert" }[tone];
  return (
    <div className={`alert alert-${tone}`}>
      <i data-lucide={iconFor} className="alert-icon"></i>
      <div>
        {title && <div className="alert-title">{title}</div>}
        <div className="alert-body">{children}</div>
      </div>
    </div>
  );
}

// ── Avatar ────────────────────────────────────────────────────────────────
function Avatar({ initials, color = "#1571F3", size = 32, status }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: color, fontSize: Math.round(size * 0.4) }}>
      {initials}
      {status && <span className={`avatar-status status-${status}`}></span>}
    </span>
  );
}

// ── Switch ────────────────────────────────────────────────────────────────
function Switch({ checked, onChange, label }) {
  return (
    <label className="switch-row">
      <span className={`switch ${checked ? "is-on" : ""}`} onClick={() => onChange(!checked)}></span>
      {label && <span className="switch-label">{label}</span>}
    </label>
  );
}

// ── Tabs ──────────────────────────────────────────────────────────────────
function Tabs({ items, active, onChange }) {
  return (
    <div className="tabs">
      {items.map(it => (
        <div key={it} className={`tab ${active === it ? "is-active" : ""}`} onClick={() => onChange(it)}>{it}</div>
      ))}
    </div>
  );
}

// ── Toast (simple, ephemeral) ─────────────────────────────────────────────
function Toast({ message, tone = "success" }) {
  if (!message) return null;
  return <div className={`toast toast-${tone}`}><i data-lucide={tone === "success" ? "check-circle-2" : "info"}></i> {message}</div>;
}

Object.assign(window, { Button, Input, Chip, Badge, Card, Alert, Avatar, Switch, Tabs, Toast });
