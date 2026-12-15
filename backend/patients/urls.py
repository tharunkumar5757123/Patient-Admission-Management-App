from django.urls import path

from .views import discharge_patient, options, patient_detail, patient_list

urlpatterns = [
    path("patients/", patient_list, name="patient-list"),
    path("patients/<str:patient_id>/", patient_detail, name="patient-detail"),
    path("patients/<str:patient_id>/discharge/", discharge_patient, name="patient-discharge"),
    path("options/", options, name="options"),
]
