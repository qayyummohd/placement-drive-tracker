import { useEffect, useState } from "react";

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
  const [form, setForm] = useState({ email: "", password: "" });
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
      .then(list => setApplied(list.map(a => a.drive?._id)))
      .catch(e => setMessage(e.message));
  }, [token]);

  async function login(e) {
    e.preventDefault();
    try {
      const data = await api("/auth/login",
        { method: "POST", body: JSON.stringify(form) });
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

  if (!token) return (
    <form onSubmit={login}>
      <h1>Placement Tracker</h1>
      <input type="email" placeholder="Email" value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })} />
      <input type="password" placeholder="Password" value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })} />
      <button>Log in</button>
      <p>{message}</p>
    </form>
  );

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
            {applied.includes(d._id) ? "Applied" : "Apply"}
          </button>
        </div>
      ))}
    </main>
  );
}