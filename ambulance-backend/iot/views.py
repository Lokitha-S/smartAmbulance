from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.utils import timezone
from django.db.models import Q
from .models import IoTDevice, PatientVital
from .serializers import IoTDeviceSerializer, PatientVitalSerializer, PatientVitalCreateSerializer


@api_view(['POST'])
@permission_classes([AllowAny])  # Allow IoT devices to post without authentication
def receive_vital_data(request):
    """
    Endpoint for IoT devices (ESP8266) to send vital signs data.
    No authentication required for easy device integration.
    """
    serializer = PatientVitalCreateSerializer(data=request.data)
    
    if serializer.is_valid():
        vital = serializer.save()
        response_data = PatientVitalSerializer(vital).data
        
        # Return emergency status in response
        status_code = status.HTTP_201_CREATED
        if vital.is_emergency:
            status_code = status.HTTP_201_CREATED  # Still 201, but include warning
        
        return Response({
            'status': 'success',
            'data': response_data,
            'emergency': vital.is_emergency,
            'message': 'Vital data received successfully'
        }, status=status_code)
    
    return Response({
        'status': 'error',
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_latest_vitals(request):
    """Get the latest vital signs from all active devices"""
    vitals = PatientVital.objects.filter(
        device__is_active=True
    ).select_related('device').order_by('-timestamp')[:10]
    
    serializer = PatientVitalSerializer(vitals, many=True)
    return Response({
        'status': 'success',
        'data': serializer.data,
        'count': len(serializer.data)
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_device_vitals(request, device_id):
    """Get vital signs for a specific device"""
    try:
        device = IoTDevice.objects.get(device_id=device_id, is_active=True)
        vitals = PatientVital.objects.filter(device=device).order_by('-timestamp')[:50]
        
        serializer = PatientVitalSerializer(vitals, many=True)
        return Response({
            'status': 'success',
            'device': IoTDeviceSerializer(device).data,
            'data': serializer.data,
            'count': len(serializer.data)
        })
    except IoTDevice.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Device not found'
        }, status=status.HTTP_404_NOT_FOUND)


class IoTDeviceViewSet(viewsets.ModelViewSet):
    """ViewSet for managing IoT devices"""
    queryset = IoTDevice.objects.all()
    serializer_class = IoTDeviceSerializer
    permission_classes = [IsAuthenticated]
    
    @action(detail=True, methods=['get'])
    def vitals(self, request, pk=None):
        """Get vitals for a specific device"""
        device = self.get_object()
        vitals = PatientVital.objects.filter(device=device).order_by('-timestamp')[:100]
        serializer = PatientVitalSerializer(vitals, many=True)
        return Response(serializer.data)


class PatientVitalViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for viewing patient vitals (read-only for authenticated users)"""
    queryset = PatientVital.objects.all().select_related('device', 'patient')
    serializer_class = PatientVitalSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by device if provided
        device_id = self.request.query_params.get('device_id', None)
        if device_id:
            queryset = queryset.filter(device__device_id=device_id)
        
        # Filter by patient if provided
        patient_id = self.request.query_params.get('patient_id', None)
        if patient_id:
            queryset = queryset.filter(patient_id=patient_id)
        
        # Filter emergencies only
        emergencies_only = self.request.query_params.get('emergencies', None)
        if emergencies_only == 'true':
            queryset = queryset.filter(is_emergency=True)
        
        return queryset.order_by('-timestamp')
