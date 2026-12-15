import { useState } from "react";
import { EMPTY_FORM, OPTIONS } from "../constants";
import { today, validatePatient } from "../utils/validation";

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
    const nextErrors = validatePatient(form);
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
              onChange={(event) => update(field, event.target.value)}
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
            <select
              value={form[field]}
              onChange={(event) => update(field, event.target.value)}
              aria-invalid={Boolean(errors[field])}
            >
              <option value="">Select {label.toLowerCase()}</option>
              {values.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            {errors[field] && <small>{errors[field]}</small>}
          </label>
        ))}
      </div>
      <div className="form-actions">
        <button type="button" className="button secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="button primary" disabled={busy}>
          {busy ? "Saving…" : "Save patient"}
        </button>
      </div>
    </form>
  );
}

export default PatientForm;
