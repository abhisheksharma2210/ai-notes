import { useState } from "react";

const API = import.meta.env.VITE_API_URL;
const label = "block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5";
const input = "w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition";

export default function Auth({ setToken }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState(null); // { text, ok }

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await fetch(API + (isLogin ? "/login" : "/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return setMsg({ text: data.error || "Something went wrong" });

      if (isLogin) {
        localStorage.setItem("t", data.token);
        setToken(data.token); // Isse direct Notes app khul jayega
      } else {
        setMsg({ text: "Registered! Now login.", ok: true });
        setIsLogin(true);
        setForm({ email: "", password: "" });
      }
    } catch {
      setMsg({ text: "Server se connect nahi ho pa raha hai." });
    }
  };

  const field = (name, props) => (
    <div>
      <label className={label}>{name}</label>
      <input
        {...props}
        type={name}
        required
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        className={input}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex items-center justify-center px-4 font-sans text-slate-800">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900">{isLogin ? "Welcome Back" : "Create an Account"}</h2>
          <p className="text-sm text-slate-500 mt-1">
            {isLogin ? "Login to access your AI Notes" : "Sign up to start summarizing your notes"}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {field("email", { placeholder: "you@example.com", autoComplete: "off" })}
          {field("password", { placeholder: "••••••••", autoComplete: "new-password" })}
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer shadow-xs mt-2">
            {isLogin ? "Login" : "Register"}
          </button>
        </form>

        {msg && (
          <p className={`mt-4 text-center text-sm font-medium py-2 px-3 rounded-lg border ${
            msg.ok ? "text-green-700 bg-green-50 border-green-100" : "text-red-600 bg-red-50 border-red-100"
          }`}>
            {msg.text}
          </p>
        )}

        {/* Span isliye taaki Enter key isko trigger na kare */}
        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <span
            onClick={() => { setIsLogin(!isLogin); setMsg(null); }}
            className="text-sm text-slate-600 hover:text-blue-600 font-medium transition cursor-pointer select-none"
          >
            {isLogin ? "New user? Create an account" : "Already have an account? Login"}
          </span>
        </div>
      </div>
    </div>
  );
}