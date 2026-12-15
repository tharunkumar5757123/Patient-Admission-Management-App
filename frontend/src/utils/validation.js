export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function validatePatient(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = "Name is required.";
  } else if (!/^[A-Za-z ]+$/.test(form.name.trim())) {
    errors.name = "Name must contain letters only.";
  }

  if (form.age === "") {
    errors.age = "Age is required.";
  } else if (!Number.isInteger(Number(form.age)) || Number(form.age) < 0 || Number(form.age) > 120) {
    errors.age = "Age must be a whole number from 0 to 120.";
  }

  ["gender", "ward", "department", "doctor"].forEach((field) => {
    if (!form[field]) errors[field] = `Please select a ${field}.`;
  });

  if (!form.admission_date) {
    errors.admission_date = "Admission date is required.";
  } else if (form.admission_date > today()) {
    errors.admission_date = "Admission date cannot be a future date.";
  }

  return errors;
}
