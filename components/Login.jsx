/* global React, Button, Input */
const { useState: useLoginState } = React;

function LoginView({ onSignIn }) {
  const [email, setEmail] = useLoginState("hello@demodev.io");
  const [password, setPassword] = useLoginState("••••••••");
  const [mode, setMode] = useLoginState("signin"); // signin | signup

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-brand">
          <div className="sidebar-mark" style={{ background: "var(--color-accent-500)" }}>
            <i data-lucide="check-check" style={{ width: 18, height: 18, color: "#fff" }}></i>
          </div>
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.02em" }}>해야지</span>
        </div>

        <h1 className="heading-2" style={{ marginTop: 24 }}>
          {mode === "signin" ? "다시 오신 걸 환영합니다" : "지금 시작하기"}
        </h1>
        <p className="body-3 muted" style={{ marginTop: 6 }}>
          {mode === "signin" ? "오늘 할 일을 이어서 처리해 보세요." : "할 일을 정리하고 매일을 가볍게 만드세요."}
        </p>

        <div className="form-grid" style={{ marginTop: 24, gridTemplateColumns: "1fr" }}>
          <Input label="이메일" value={email} leadingIcon="mail" onChange={e => setEmail(e.target.value)} />
          <Input label="비밀번호" type="password" value={password} leadingIcon="lock" onChange={e => setPassword(e.target.value)} />
        </div>

        {mode === "signin" && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "500 12px/1 var(--font-sans)", color: "var(--fg-3)", letterSpacing: "var(--tracking-snug)", cursor: "pointer" }}>
              <input type="checkbox" defaultChecked /> 로그인 유지
            </label>
            <a href="#" onClick={e => e.preventDefault()} style={{ font: "500 12px/1 var(--font-sans)", color: "var(--color-accent-500)", letterSpacing: "var(--tracking-snug)", textDecoration: "none" }}>비밀번호 찾기</a>
          </div>
        )}

        <Button variant="primary" size="lg" style={{ width: "100%", marginTop: 20 }} onClick={onSignIn}>
          {mode === "signin" ? "로그인" : "가입하고 시작하기"}
        </Button>

        <div className="login-divider"><span>또는</span></div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Button variant="outline" size="lg" style={{ width: "100%" }} onClick={onSignIn} icon="chrome">Google로 계속하기</Button>
          <Button variant="outline" size="lg" style={{ width: "100%" }} onClick={onSignIn}>NAVER로 계속하기</Button>
        </div>

        <div className="login-foot">
          {mode === "signin" ? (
            <>계정이 없으신가요? <a href="#" onClick={e => { e.preventDefault(); setMode("signup"); }}>가입하기</a></>
          ) : (
            <>이미 계정이 있으신가요? <a href="#" onClick={e => { e.preventDefault(); setMode("signin"); }}>로그인</a></>
          )}
        </div>
      </div>
    </div>
  );
}

window.LoginView = LoginView;
