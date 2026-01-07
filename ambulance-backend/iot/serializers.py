from rest_framework import serializers
from .models import IoTDevice, PatientVital


class IoTDeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = IoTDevice
        fields = ['id', 'device_id', 'device_name', 'device_type', 'is_active', 'last_seen', 'location', 'assigned_to']
        read_only_fields = ['id', 'last_seen']


class PatientVitalSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source='device.device_name', read_only=True)
    device_id = serializers.CharField(source='device.device_id', read_only=True)
    
    class Meta:
        model = PatientVital
        fields = [
            'id', 'device', 'device_id', 'device_name', 'patient',
            'temperature', 'heart_rate', 'spo2', 'timestamp', 'is_emergency'
        ]
        read_only_fields = ['id', 'timestamp', 'is_emergency']
    
    def validate(self, data):
        """Validate and check for emergency conditions"""
        vital = PatientVital(**data)
        vital.check_emergency()
        return data


class PatientVitalCreateSerializer(serializers.ModelSerializer):
    """Simplified serializer for IoT device POST requests"""
    device_id = serializers.CharField(write_only=True, help_text="Device identifier")
    
    class Meta:
        model = PatientVital
        fields = ['device_id', 'temperature', 'heart_rate', 'spo2']
    
    def create(self, validated_data):
        device_id = validated_data.pop('device_id')
        device, created = IoTDevice.objects.get_or_create(
            device_id=device_id,
            defaults={'device_type': 'ESP8266', 'is_active': True}
        )
        if not created:
            device.is_active = True
            device.save()
        
        vital = PatientVital.objects.create(device=device, **validated_data)
        vital.check_emergency()
        vital.save()
        return vital

