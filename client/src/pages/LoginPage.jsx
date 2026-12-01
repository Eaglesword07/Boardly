import { useState } from "react";
import { api } from "../api.js";

function LoginPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data =
        mode === "login"
          ? await api.login(email, password)
          : await api.register(email, name, password);
      onLogin(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <main className="auth">
      <h1>{isLogin ? "Log in" : "Create your account"}</h1>

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        </div>

        {error && <p className="error">{error}</p>}

        <button className="btn primary" type="submit" disabled={loading}>
          {loading ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
        </button>
      </form>

      <p className="status">
        {isLogin ? "No account yet? " : "Already registered? "}
        <button className="link-btn" onClick={() => setMode(isLogin ? "register" : "login")}>
          {isLogin ? "Sign up" : "Log in"}
        </button>
      </p>
    </main>
  );
}

export default LoginPage;