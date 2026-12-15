from datetime import date

from mongoengine import Document, StringField, IntField, DateField


GENDERS = ("Male", "Female", "Other")
WARDS = ("General", "ICU", "Pediatric", "Maternity", "Emergency")
DEPARTMENTS = ("Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine")
DOCTORS = (
    "Dr. Maya Patel",
    "Dr. Arjun Rao",
    "Dr. Sara Khan",
    "Dr. Liam Chen",
    "Dr. Emma Wilson",
)
STATUSES = ("Admitted", "Discharged")


class Patient(Document):
    name = StringField(required=True)
    age = IntField(required=True, min_value=0, max_value=120)
    gender = StringField(required=True, choices=GENDERS)
    ward = StringField(required=True, choices=WARDS)
    department = StringField(required=True, choices=DEPARTMENTS)
    doctor = StringField(required=True, choices=DOCTORS)
    admission_date = DateField(required=True)
    status = StringField(required=True, choices=STATUSES, default="Admitted")

    meta = {
        "collection": "patients",
        "ordering": ["-admission_date", "-id"],
    }
