import re
from datetime import date

from rest_framework import serializers

from .models import DEPARTMENTS, DOCTORS, GENDERS, STATUSES, WARDS


class PatientSerializer(serializers.Serializer):
    id = serializers.CharField(read_only=True)
    name = serializers.CharField(required=True, max_length=100)
    age = serializers.IntegerField(required=True, min_value=0, max_value=120)
    gender = serializers.ChoiceField(choices=GENDERS, required=True)
    ward = serializers.ChoiceField(choices=WARDS, required=True)
    department = serializers.ChoiceField(choices=DEPARTMENTS, required=True)
    doctor = serializers.ChoiceField(choices=DOCTORS, required=True)
    admission_date = serializers.DateField(required=True)
    status = serializers.ChoiceField(choices=STATUSES, required=False, default="Admitted")

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Name is required.")
        if not re.fullmatch(r"[A-Za-z ]+", value):
            raise serializers.ValidationError("Name must contain letters only.")
        return value

    def validate_admission_date(self, value):
        if value > date.today():
            raise serializers.ValidationError("Admission date cannot be a future date.")
        return value

    def validate(self, attrs):
        if self.instance is not None and "status" in attrs:
            current_status = self.instance.status
            if current_status == "Discharged" and attrs["status"] == "Admitted":
                raise serializers.ValidationError(
                    {"status": "A discharged patient cannot be marked as admitted."}
                )
        return attrs
