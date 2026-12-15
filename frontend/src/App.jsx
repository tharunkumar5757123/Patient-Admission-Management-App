import { useEffect, useState } from "react";
import Header from "./components/Header";
import Icon from "./components/Icon";
import Modal from "./components/Modal";
import PatientDirectory from "./components/PatientDirectory";
import PatientForm from "./components/PatientForm";
import Stats from "./components/Stats";
import { EMPTY_FORM } from "./constants";
import { request } from "./utils/api";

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

  function updateFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function clearFilters() {
    setSearch("");
    setFilters({ ward: "", department: "", doctor: "" });
  }

  const initialForm = editing ? {
    name: editing.name,
    age: editing.age,
    gender: editing.gender,
    ward: editing.ward,
    department: editing.department,
    doctor: editing.doctor,
    admission_date: editing.admission_date,
  } : EMPTY_FORM;

  return (
    <div className="app-shell">
      <Header />

      <main>
        <section className="page-heading">
          <div>
            <p className="eyebrow">Hospital operations</p>
            <h1>Patient Admissions</h1>
            <p>Manage admissions, assignments and discharge status in one place.</p>
          </div>
          <button
            className="button primary"
            onClick={() => {
              setEditing(null);
              setModal("add");
            }}
          >
            <Icon type="plus" /> Add patient
          </button>
        </section>

        <Stats patients={patients} />

        <PatientDirectory
          patients={patients}
          loading={loading}
          error={error}
          search={search}
          filters={filters}
          onSearch={setSearch}
          onFilter={updateFilter}
          onClear={clearFilters}
          onEdit={edit}
          onDischarge={discharge}
          onDelete={remove}
        />
      </main>

      {modal && (
        <Modal title={editing ? "Edit patient" : "Add a patient"} onClose={() => setModal(null)}>
          <PatientForm
            initial={initialForm}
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
