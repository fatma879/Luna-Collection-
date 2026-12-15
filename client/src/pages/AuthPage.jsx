import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      console.log("REGISTER ERROR:", err);
      setError(err.response?.data?.message || "Something went wrong, please try again");
    
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <span className="eyebrow">{isLogin ? "Welcome back" : "Join us"}</span>
      <h1>{isLogin ? <>Log <em>in</em></> : <>Create your <em>account</em></>}</h1>
      <form onSubmit={submit}>
        {!isLogin && (
          <div className="field"><label>Name</label><input name="name" value={form.name} onChange={handleChange} required /></div>
        )}
        <div className="field"><label>Email</label><input type="email" name="email" value={form.email} onChange={handleChange} required /></div>
        <div className="field"><label>Password</label><input type="password" name="password" value={form.password} onChange={handleChange} required minLength="6" /></div>
        {error && <p className="alert">{error}</p>}
        <button className="btn btn-solid" style={{ width: "100%" }} disabled={loading}>
          {loading ? "Please wait…" : isLogin ? "Log in" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        {isLogin ? <>New here? <Link to="/register" className="link">Create an account</Link></> : <>Already a member? <Link to="/login" className="link">Log in</Link></>}
      </p>
    </div>
  );
}