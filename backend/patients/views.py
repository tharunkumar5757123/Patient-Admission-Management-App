from bson import ObjectId
from bson.errors import InvalidId
from django.conf import settings
from mongoengine import connect
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import DEPARTMENTS, DOCTORS, GENDERS, Patient, WARDS
from .serializers import PatientSerializer


connect(host=settings.MONGO_URI)


def serialize_patient(patient):
    data = PatientSerializer(
        {
            "id": str(patient.id),
            "name": patient.name,
            "age": patient.age,
            "gender": patient.gender,
            "ward": patient.ward,
            "department": patient.department,
            "doctor": patient.doctor,
            "admission_date": patient.admission_date,
            "status": patient.status,
        }
    )
    return data.data


def get_patient(patient_id):
    if not ObjectId.is_valid(patient_id):
        return None
    try:
        return Patient.objects(id=ObjectId(patient_id)).first()
    except InvalidId:
        return None


@api_view(["GET", "POST"])
def patient_list(request):
    if request.method == "GET":
        patients = Patient.objects

        ward = request.query_params.get("ward")
        department = request.query_params.get("department")
        doctor = request.query_params.get("doctor")
        search = request.query_params.get("search", "").strip()

        if ward:
            patients = patients.filter(ward=ward)
        if department:
            patients = patients.filter(department=department)
        if doctor:
            patients = patients.filter(doctor=doctor)
        if search:
            patients = patients.filter(name__icontains=search)

        return Response([serialize_patient(patient) for patient in patients])

    serializer = PatientSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    patient = Patient(**serializer.validated_data).save()
    return Response(serialize_patient(patient), status=status.HTTP_201_CREATED)


@api_view(["GET", "PATCH", "PUT", "DELETE"])
def patient_detail(request, patient_id):
    patient = get_patient(patient_id)
    if patient is None:
        return Response({"detail": "Patient not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "GET":
        return Response(serialize_patient(patient))

    if request.method == "DELETE":
        patient.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = PatientSerializer(
        patient,
        data=request.data,
        partial=request.method == "PATCH",
    )
    serializer.is_valid(raise_exception=True)
    for key, value in serializer.validated_data.items():
        setattr(patient, key, value)
    patient.save()
    return Response(serialize_patient(patient))


@api_view(["POST"])
def discharge_patient(request, patient_id):
    patient = get_patient(patient_id)
    if patient is None:
        return Response({"detail": "Patient not found."}, status=status.HTTP_404_NOT_FOUND)
    patient.status = "Discharged"
    patient.save()
    return Response(serialize_patient(patient))


@api_view(["GET"])
def options(request):
    return Response(
        {
            "genders": GENDERS,
            "wards": WARDS,
            "departments": DEPARTMENTS,
            "doctors": DOCTORS,
        }
    )
