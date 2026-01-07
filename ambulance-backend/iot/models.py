from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()


class IoTDevice(models.Model):
    """Model to store IoT device information"""
    device_id = models.CharField(max_length=100, unique=True, help_text="Unique device identifier (e.g., ESP8266 MAC address)")
    device_name = models.CharField(max_length=200, blank=True, null=True)
    device_type = models.CharField(max_length=50, default='ESP8266')
    is_active = models.BooleanField(default=True)
    last_seen = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Device location/assignment
    assigned_to = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='iot_devices')
    location = models.CharField(max_length=200, blank=True, null=True)
    
    def __str__(self):
        return f"{self.device_name or self.device_id} ({self.device_type})"


class PatientVital(models.Model):
    """Model to store patient vital signs from IoT devices"""
    device = models.ForeignKey(IoTDevice, on_delete=models.CASCADE, related_name='vitals')
    patient = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='vitals')
    
    # Vital signs from sensors
    temperature = models.FloatField(
        validators=[MinValueValidator(30.0), MaxValueValidator(110.0)],
        help_text="Temperature in Celsius"
    )
    heart_rate = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(250)],
        help_text="Heart rate in BPM"
    )
    spo2 = models.FloatField(
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Blood oxygen saturation percentage"
    )
    
    # Additional metadata
    timestamp = models.DateTimeField(auto_now_add=True)
    is_emergency = models.BooleanField(default=False, help_text="Flag for critical vitals")
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['-timestamp']),
            models.Index(fields=['device', '-timestamp']),
            models.Index(fields=['patient', '-timestamp']),
        ]
    
    def __str__(self):
        return f"Vitals from {self.device.device_id} at {self.timestamp}"
    
    def check_emergency(self):
        """Check if vitals indicate an emergency"""
        critical = (
            self.heart_rate < 60 or self.heart_rate > 120 or
            self.spo2 < 95 or
            self.temperature < 35 or self.temperature > 39
        )
        self.is_emergency = critical
        return critical
