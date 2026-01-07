from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'devices', views.IoTDeviceViewSet, basename='iotdevice')
router.register(r'vitals', views.PatientVitalViewSet, basename='patientvital')

urlpatterns = [
    path('', include(router.urls)),
    path('receive/', views.receive_vital_data, name='receive-vital-data'),
    path('latest/', views.get_latest_vitals, name='get-latest-vitals'),
    path('device/<str:device_id>/', views.get_device_vitals, name='get-device-vitals'),
]

