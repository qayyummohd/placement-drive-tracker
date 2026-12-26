import { useEffect, useState } from "react";

const empty = { company: "", role: "", packageLpa: "", minCgpa: "", deadline: "" };
const statuses = ["applied", "shortlisted", "interview", "selected", "rejected"];

export default function Admin({ api, token, onLogout }) {
  const [form, setForm] = useState(empty);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api("/applications", {}, token)
      .then(setApplications)
      .catch(e => setMessage(e.message));
  }, [api, token]);

  async function addDrive(e) {
    e.preventDefault();
    try {
      await api("/drives", { method: "POST", body: JSON.stringify(form) }, token);
      setForm(empty);
      setMessage("Drive added");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function changeStatus(id, status) {
    try {
      await api(`/applications/${id}/status`,
        { method: "PUT", body: JSON.stringify({ status }) }, token);
      setApplications(list => list.map(a => a._id === id ? { ...a, status } : a));
      setMessage("Status updated");
    } catch (err) {
      setMessage(err.message);
    }
  }

  const input = (key, placeholder, type = "text") => (
    <input type={type} placeholder={placeholder} value={form[key]} required
      step={type === "number" ? "0.01" : undefined}
      onChange={e => setForm({ ...form, [key]: e.target.value })} />
  );

  return (
    <main>
      <h1>Admin</h1>
      <button onClick={onLogout}>Log out</button>
      <p>{message}</p>

      <h2>Add drive</h2>
      <form onSubmit={addDrive}>
        {input("company", "Company")}
        {input("role", "Role")}
        {input("packageLpa", "Package (LPA)", "number")}
        {input("minCgpa", "Minimum CGPA", "number")}
        {input("deadline", "Last date", "date")}
        <button>Add</button>
      </form>

      <h2>Applications</h2>
      {applications.map(a => (
        <p key={a._id}>
          {a.student?.name} (CGPA {a.student?.cgpa}) - {a.drive?.company}{" "}
          <select value={a.status} onChange={e => changeStatus(a._id, e.target.value)}>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
        </p>
      ))}
    </main>
  );
}