import { useEffect, useState } from "react";
import Admin from "./Admin.jsx";
async function api(path, options = {}, token) {
  const res = await fetch("/api" + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` })
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [form, setForm] = useState({ name: "", email: "", password: "", branch: "", cgpa: "" });
  const [statusMap, setStatusMap] = useState({});
  const [isRegister, setIsRegister] = useState(false);
  const [drives, setDrives] = useState([]);
  const [applied, setApplied] = useState([]);
  const [message, setMessage] = useState("");

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setApplied([]);
    setMessage("");
  }

  useEffect(() => {
    if (!token) return;
    api("/drives").then(setDrives).catch(e => setMessage(e.message));
    api("/applications/mine", {}, token)
            .then(list => {
        setApplied(list.map(a => a.drive?._id));
        setStatusMap(Object.fromEntries(list.map(a => [a.drive?._id, a.status])));
      })
      .catch(e => setMessage(e.message));
  }, [token]);

   async function login(e) {
    e.preventDefault();
    try {
      const body = JSON.stringify(form);
      if (isRegister) await api("/auth/register", { method: "POST", body });
      const data = await api("/auth/login", { method: "POST", body });
      localStorage.setItem("token", data.token);
      setToken(data.token);
      setMessage("");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function apply(id) {
    try {
      await api(`/applications/${id}`, { method: "POST" }, token);
      setApplied([...applied, id]);
      setMessage("Applied successfully");
    } catch (err) {
      setMessage(err.message);
    }
  }

   const input = (key, placeholder, type = "text") => (
    <input type={type} placeholder={placeholder} value={form[key]} required
      step={type === "number" ? "0.01" : undefined}
      onChange={e => setForm({ ...form, [key]: e.target.value })} />
  );

  if (!token) return (
    <form onSubmit={login}>
      <h1>Placement Tracker</h1>
      {isRegister && input("name", "Full name")}
      {input("email", "Email", "email")}
      {input("password", "Password", "password")}
      {isRegister && input("branch", "Branch")}
      {isRegister && input("cgpa", "CGPA", "number")}
      <button>{isRegister ? "Register" : "Log in"}</button>
      <p>{message}</p>
      <button type="button"
        onClick={() => { setIsRegister(!isRegister); setMessage(""); }}>
        {isRegister ? "Have an account? Log in" : "New student? Register"}
      </button>
    </form>
  );
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  if (JSON.parse(atob(payload)).role === "admin")
    return <Admin api={api} token={token} onLogout={logout} />;
  return (
    <main>
      <h1>Placement Drives</h1>
      <button onClick={logout}>Log out</button>
      <p>{message}</p>
      {drives.map(d => (
        <div key={d._id}>
          <h3>{d.company}: {d.role}</h3>
          <p>{d.packageLpa} LPA | Min CGPA {d.minCgpa} | Last date {d.deadline.slice(0, 10)}</p>
          <button disabled={applied.includes(d._id)} onClick={() => apply(d._id)}>
                        {applied.includes(d._id) ? `Status: ${statusMap[d._id] || "applied"}` : "Apply"}
          </button>
        </div>
      ))}
    </main>
  );
}