import { useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_URL || "/api";
const EMPTY_FORM = {
  name: "",
  age: "",
  gender: "",
  ward: "",
  department: "",
  doctor: "",
  admission_date: "",
};

const OPTIONS = {
  genders: ["Male", "Female", "Other"],
  wards: ["General", "ICU", "Pediatric", "Maternity", "Emergency"],
  departments: ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine"],
  doctors: ["Dr. Maya Patel", "Dr. Arjun Rao", "Dr. Sara Khan", "Dr. Liam Chen", "Dr. Emma Wilson"],
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name is required.";
  else if (!/^[A-Za-z ]+$/.test(form.name.trim())) errors.name = "Name must contain letters only.";
  if (form.age === "") errors.age = "Age is required.";
  else if (!Number.isInteger(Number(form.age)) || Number(form.age) < 0 || Number(form.age) > 120) {
    errors.age = "Age must be a whole number from 0 to 120.";
  }
  ["gender", "ward", "department", "doctor"].forEach((field) => {
    if (!form[field]) errors[field] = `Please select a ${field}.`;
  });
  if (!form.admission_date) errors.admission_date = "Admission date is required.";
  else if (form.admission_date > today()) errors.admission_date = "Admission date cannot be a future date.";
  return errors;
}

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message =
      body.detail ||
      Object.entries(body)
        .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(" ") : value}`)
        .join(" ");
    throw new Error(message || "Request failed.");
  }
  return response.status === 204 ? null : response.json();
}

function Icon({ type }) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    search: "M21 21l-4.35-4.35M19 11a8 8 0 11-16 0 8 8 0 0116 0z",
    users: "M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
    edit: "M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4z",
    trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5",
    check: "M20 6L9 17l-5-5",
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[type]} />
    </svg>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" type="button" aria-label="Close" onClick={onClose}>×</button>
        </div>
        {children}
      </section>
    </div>
  );
}

function PatientForm({ initial, onSave, onCancel, busy }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSubmitError("");
    try {
      await onSave({ ...form, age: Number(form.age) });
    } catch (error) {
      setSubmitError(error.message);
    }
  }

  const fields = [
    ["name", "Full name", "text", "e.g. Olivia Martin"],
    ["age", "Age", "number", "0 - 120"],
    ["admission_date", "Admission date", "date", ""],
  ];

  return (
    <form className="patient-form" onSubmit={submit} noValidate>
      {submitError && <div className="form-error" role="alert">{submitError}</div>}
      <div className="form-grid">
        {fields.map(([field, label, type, placeholder]) => (
          <label key={field}>
            <span>{label}</span>
            <input
              type={type}
              value={form[field]}
              placeholder={placeholder}
              max={field === "admission_date" ? today() : undefined}
              min={field === "age" ? 0 : undefined}
              maxLength={field === "name" ? 100 : undefined}
              onChange={(e) => update(field, e.target.value)}
              aria-invalid={Boolean(errors[field])}
            />
            {errors[field] && <small>{errors[field]}</small>}
          </label>
        ))}
        {[
          ["gender", "Gender", OPTIONS.genders],
          ["ward", "Ward", OPTIONS.wards],
          ["department", "Department", OPTIONS.departments],
          ["doctor", "Doctor", OPTIONS.doctors],
        ].map(([field, label, values]) => (
          <label key={field}>
            <span>{label}</span>
            <select value={form[field]} onChange={(e) => update(field, e.target.value)} aria-invalid={Boolean(errors[field])}>
              <option value="">Select {label.toLowerCase()}</option>
              {values.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            {errors[field] && <small>{errors[field]}</small>}
          </label>
        ))}
      </div>
      <div className="form-actions">
        <button type="button" className="button secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="button primary" disabled={busy}>{busy ? "Saving…" : "Save patient"}</button>
      </div>
    </form>
  );
}

function App() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ ward: "", department: "", doctor: "" });

  async function load() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
      setPatients(await request(`/patients/?${params}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [search, filters]);

  const counts = useMemo(() => ({
    all: patients.length,
    admitted: patients.filter((patient) => patient.status === "Admitted").length,
    discharged: patients.filter((patient) => patient.status === "Discharged").length,
  }), [patients]);

  async function save(form) {
    setBusy(true);
    try {
      if (editing) {
        await request(`/patients/${editing.id}/`, { method: "PATCH", body: JSON.stringify(form) });
      } else {
        await request("/patients/", { method: "POST", body: JSON.stringify(form) });
      }
      setModal(null);
      setEditing(null);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function remove(patient) {
    if (!window.confirm(`Delete ${patient.name}? This action cannot be undone.`)) return;
    try {
      await request(`/patients/${patient.id}/`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function discharge(patient) {
    try {
      await request(`/patients/${patient.id}/discharge/`, { method: "POST" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(patient) {
    setEditing(patient);
    setModal("edit");
  }

  return (
    <div className="app-shell">
      <header>
        <div className="brand">
          <span className="brand-mark">+</span>
          <span>CareFlow</span>
        </div>
        <div className="header-meta">Patient Admission Management</div>
      </header>

      <main>
        <section className="page-heading">
          <div>
            <p className="eyebrow">Hospital operations</p>
            <h1>Patient Admissions</h1>
            <p>Manage admissions, assignments and discharge status in one place.</p>
          </div>
          <button className="button primary" onClick={() => { setEditing(null); setModal("add"); }}>
            <Icon type="plus" /> Add patient
          </button>
        </section>

        <section className="stats">
          <article><span className="stat-icon blue"><Icon type="users" /></span><div><b>{counts.all}</b><small>Total patients</small></div></article>
          <article><span className="stat-icon green"><Icon type="check" /></span><div><b>{counts.admitted}</b><small>Currently admitted</small></div></article>
          <article><span className="stat-icon purple"><Icon type="check" /></span><div><b>{counts.discharged}</b><small>Discharged</small></div></article>
        </section>

        <section className="panel">
          <div className="panel-top">
            <div>
              <h2>Patient directory</h2>
              <p>Search and filter all patient records.</p>
            </div>
            <label className="search">
              <Icon type="search" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name…" />
            </label>
          </div>

          <div className="filters">
            {[
              ["ward", "All wards", OPTIONS.wards],
              ["department", "All departments", OPTIONS.departments],
              ["doctor", "All doctors", OPTIONS.doctors],
            ].map(([field, placeholder, values]) => (
              <select key={field} value={filters[field]} onChange={(e) => setFilters((current) => ({ ...current, [field]: e.target.value }))}>
                <option value="">{placeholder}</option>
                {values.map((value) => <option key={value}>{value}</option>)}
              </select>
            ))}
            {(search || Object.values(filters).some(Boolean)) && (
              <button className="clear-button" onClick={() => { setSearch(""); setFilters({ ward: "", department: "", doctor: "" }); }}>Clear filters</button>
            )}
          </div>

          {error && <div className="alert" role="alert">{error}</div>}
          {loading ? (
            <div className="empty-state">Loading patients…</div>
          ) : patients.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon"><Icon type="users" /></span>
              <h3>No patients found</h3>
              <p>Try changing your filters or add a new patient.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Patient</th><th>Age / Gender</th><th>Ward</th><th>Department</th><th>Doctor</th><th>Admitted</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {patients.map((patient) => (
                    <tr key={patient.id}>
                      <td><b>{patient.name}</b></td>
                      <td>{patient.age} · {patient.gender}</td>
                      <td>{patient.ward}</td>
                      <td>{patient.department}</td>
                      <td>{patient.doctor}</td>
                      <td>{new Date(`${patient.admission_date}T00:00:00`).toLocaleDateString()}</td>
                      <td><span className={`status ${patient.status.toLowerCase()}`}>{patient.status}</span></td>
                      <td>
                        <div className="actions">
                          <button className="icon-button" title="Edit patient" aria-label={`Edit ${patient.name}`} onClick={() => edit(patient)}><Icon type="edit" /></button>
                          {patient.status === "Admitted" && <button className="discharge-button" onClick={() => discharge(patient)}>Discharge</button>}
                          <button className="icon-button danger" title="Delete patient" aria-label={`Delete ${patient.name}`} onClick={() => remove(patient)}><Icon type="trash" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {modal && (
        <Modal title={editing ? "Edit patient" : "Add a patient"} onClose={() => setModal(null)}>
          <PatientForm
            initial={editing ? {
              name: editing.name,
              age: editing.age,
              gender: editing.gender,
              ward: editing.ward,
              department: editing.department,
              doctor: editing.doctor,
              admission_date: editing.admission_date,
            } : EMPTY_FORM}
            onSave={save}
            onCancel={() => setModal(null)}
            busy={busy}
          />
        </Modal>
      )}
    </div>
  );
}

export default App;
