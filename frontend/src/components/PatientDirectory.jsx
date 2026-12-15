import { OPTIONS } from "../constants";
import Icon from "./Icon";

function PatientDirectory({
  patients,
  loading,
  error,
  search,
  filters,
  onSearch,
  onFilter,
  onClear,
  onEdit,
  onDischarge,
  onDelete,
}) {
  const hasFilters = search || Object.values(filters).some(Boolean);

  return (
    <section className="panel">
      <div className="panel-top">
        <div>
          <h2>Patient directory</h2>
          <p>Search and filter all patient records.</p>
        </div>
        <label className="search">
          <Icon type="search" />
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search by name…" />
        </label>
      </div>

      <div className="filters">
        {[
          ["ward", "All wards", OPTIONS.wards],
          ["department", "All departments", OPTIONS.departments],
          ["doctor", "All doctors", OPTIONS.doctors],
        ].map(([field, placeholder, values]) => (
          <select
            key={field}
            value={filters[field]}
            onChange={(event) => onFilter(field, event.target.value)}
          >
            <option value="">{placeholder}</option>
            {values.map((value) => <option key={value}>{value}</option>)}
          </select>
        ))}
        {hasFilters && <button className="clear-button" onClick={onClear}>Clear filters</button>}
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
            <thead>
              <tr>
                <th>Patient</th>
                <th>Age / Gender</th>
                <th>Ward</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Admitted</th>
                <th>Status</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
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
                      <button
                        className="icon-button"
                        title="Edit patient"
                        aria-label={`Edit ${patient.name}`}
                        onClick={() => onEdit(patient)}
                      >
                        <Icon type="edit" />
                      </button>
                      {patient.status === "Admitted" && (
                        <button className="discharge-button" onClick={() => onDischarge(patient)}>
                          Discharge
                        </button>
                      )}
                      <button
                        className="icon-button danger"
                        title="Delete patient"
                        aria-label={`Delete ${patient.name}`}
                        onClick={() => onDelete(patient)}
                      >
                        <Icon type="trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default PatientDirectory;
