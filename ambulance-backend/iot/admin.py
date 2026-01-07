from django.contrib import admin
from .models import IoTDevice, PatientVital


@admin.register(IoTDevice)
class IoTDeviceAdmin(admin.ModelAdmin):
    list_display = ['device_id', 'device_name', 'device_type', 'is_active', 'last_seen', 'location']
    list_filter = ['device_type', 'is_active', 'created_at']
    search_fields = ['device_id', 'device_name', 'location']
    readonly_fields = ['last_seen', 'created_at']


@admin.register(PatientVital)
class PatientVitalAdmin(admin.ModelAdmin):
    list_display = ['device', 'patient', 'temperature', 'heart_rate', 'spo2', 'is_emergency', 'timestamp']
    list_filter = ['is_emergency', 'timestamp', 'device']
    search_fields = ['device__device_id', 'device__device_name', 'patient__username']
    readonly_fields = ['timestamp']
    date_hierarchy = 'timestamp'
