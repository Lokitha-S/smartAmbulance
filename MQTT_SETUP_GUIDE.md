# MQTT Setup Guide for Smart Ambulance System

This guide explains how to use MQTT as an alternative to HTTP POST for sending IoT device data.

## Overview

The NodeMCU can send data using either:
1. **HTTP POST** (Current implementation) - Direct REST API calls
2. **MQTT** (Alternative) - Message queue protocol for IoT

## MQTT vs HTTP POST

### HTTP POST (Current)
- ✅ Simple, direct connection
- ✅ No broker needed
- ✅ Works with existing Django API
- ❌ Requires server to be always available
- ❌ No message queuing

### MQTT (Alternative)
- ✅ Lightweight protocol designed for IoT
- ✅ Message queuing (works even if server is temporarily down)
- ✅ Publish/Subscribe model
- ✅ Lower bandwidth usage
- ❌ Requires MQTT broker
- ❌ Additional setup needed

## MQTT Architecture

```
NodeMCU → MQTT Broker → Django MQTT Subscriber → Database
   |           |                |
Publish    Queue/Route      Process & Store
```

## Setup Options

### Option 1: Use Existing HTTP POST (Recommended for Now)

The current implementation uses HTTP POST and works perfectly. No changes needed.

**File:** `ESP8266_HealthMonitor.ino`

### Option 2: Add MQTT Support

If you want to use MQTT, you need:

1. **MQTT Broker** (choose one):
   - **Mosquitto** (local installation)
   - **CloudMQTT** (cloud service)
   - **AWS IoT Core** (AWS service)
   - **HiveMQ** (cloud service)

2. **Django MQTT Subscriber** (to receive MQTT messages)

3. **Updated ESP8266 Code** (use MQTT instead of HTTP)

## Quick MQTT Setup with Mosquitto

### Step 1: Install Mosquitto Broker

**macOS:**
```bash
brew install mosquitto
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt install mosquitto mosquitto-clients
```

**Windows:**
Download from: https://mosquitto.org/download/

### Step 2: Start Mosquitto Broker

```bash
mosquitto -c /usr/local/etc/mosquitto/mosquitto.conf
```

Or as a service:
```bash
brew services start mosquitto  # macOS
sudo systemctl start mosquitto  # Linux
```

### Step 3: Test MQTT Connection

**Terminal 1 - Subscribe:**
```bash
mosquitto_sub -h localhost -t "ambulance/vitals" -v
```

**Terminal 2 - Publish:**
```bash
mosquitto_pub -h localhost -t "ambulance/vitals" -m '{"test":"data"}'
```

### Step 4: Update ESP8266 Code

Use the MQTT version: `ESP8266_HealthMonitor_MQTT.ino`

**Required Library:**
Install `PubSubClient` library in Arduino IDE:
- Sketch → Include Library → Manage Libraries
- Search for "PubSubClient" by Nick O'Leary
- Install

**Configuration:**
```cpp
const char* mqtt_server = "10.114.132.177";  // Your server IP
const int mqtt_port = 1883;
const char* mqtt_topic = "ambulance/vitals";
```

### Step 5: Create Django MQTT Subscriber

Create a Django management command to subscribe to MQTT:

**File:** `ambulance-backend/iot/management/commands/mqtt_subscriber.py`

```python
import json
import paho.mqtt.client as mqtt
from django.core.management.base import BaseCommand
from iot.serializers import PatientVitalCreateSerializer

class Command(BaseCommand):
    help = 'MQTT subscriber for IoT device data'

    def on_connect(self, client, userdata, flags, rc):
        if rc == 0:
            self.stdout.write(self.style.SUCCESS('Connected to MQTT broker'))
            client.subscribe("ambulance/vitals")
        else:
            self.stdout.write(self.style.ERROR(f'Failed to connect, return code {rc}'))

    def on_message(self, client, userdata, msg):
        try:
            data = json.loads(msg.payload.decode())
            serializer = PatientVitalCreateSerializer(data=data)
            if serializer.is_valid():
                vital = serializer.save()
                self.stdout.write(
                    self.style.SUCCESS(
                        f'Received vitals: HR={vital.heart_rate}, SpO2={vital.spo2}, Temp={vital.temperature}'
                    )
                )
            else:
                self.stdout.write(self.style.ERROR(f'Invalid data: {serializer.errors}'))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Error processing message: {e}'))

    def handle(self, *args, **options):
        client = mqtt.Client()
        client.on_connect = self.on_connect
        client.on_message = self.on_message
        
        client.connect("localhost", 1883, 60)
        client.loop_forever()
```

**Install paho-mqtt:**
```bash
pip install paho-mqtt
```

**Run MQTT subscriber:**
```bash
python manage.py mqtt_subscriber
```

## Comparison: HTTP POST vs MQTT

| Feature | HTTP POST | MQTT |
|---------|-----------|------|
| **Setup Complexity** | Simple | Medium |
| **Broker Required** | No | Yes |
| **Message Queuing** | No | Yes |
| **Bandwidth** | Higher | Lower |
| **Reliability** | Direct | Queued |
| **Best For** | Simple IoT | Large-scale IoT |

## Recommendation

**For this project, HTTP POST is recommended because:**
- ✅ Already implemented and working
- ✅ Simpler setup (no broker needed)
- ✅ Direct integration with Django REST API
- ✅ Sufficient for single/multiple devices
- ✅ Easier debugging

**Use MQTT if:**
- You have many devices (100+)
- You need message queuing
- Server may be temporarily unavailable
- You want publish/subscribe architecture

## Current Implementation Status

✅ **HTTP POST:** Fully implemented and working
- File: `ESP8266_HealthMonitor.ino`
- Endpoint: `POST /api/iot/receive/`
- Status: Production ready

📝 **MQTT:** Code provided, requires broker setup
- File: `ESP8266_HealthMonitor_MQTT.ino`
- Requires: Mosquitto broker + Django subscriber
- Status: Optional alternative

## Summary

The NodeMCU **currently processes raw readings, formats JSON, and sends via HTTP POST** - this is working perfectly!

MQTT is available as an alternative if you need:
- Message queuing
- Better scalability
- Publish/subscribe model

Both methods achieve the same goal: transmitting vital signs data from NodeMCU to Django server over Wi-Fi.

