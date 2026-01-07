# IoT Device Integration Setup Guide

This guide will help you connect your ESP8266 health monitoring device to the Smart Ambulance System.

## Prerequisites

1. **Hardware Required:**
   - ESP8266 NodeMCU or similar
   - MAX30105 Heart Rate & SpO2 Sensor
   - DHT11 Temperature Sensor
   - Jumper wires
   - Breadboard (optional)

2. **Software Required:**
   - Arduino IDE
   - ESP8266 board support for Arduino IDE
   - Required libraries:
     - ESP8266WiFi
     - ESP8266HTTPClient
     - MAX30105 (SparkFun library)
     - DHT sensor library
     - ArduinoJson

## Hardware Connections

### ESP8266 Pin Connections:
- **DHT11:**
  - VCC → 3.3V
  - GND → GND
  - DATA → D4

- **MAX30105:**
  - VIN → 3.3V
  - GND → GND
  - SDA → D2
  - SCL → D1

## Software Setup

### 1. Install Required Libraries in Arduino IDE

1. Open Arduino IDE
2. Go to **Sketch → Include Library → Manage Libraries**
3. Install the following libraries:
   - **MAX30105** by SparkFun
   - **DHT sensor library** by Adafruit
   - **ArduinoJson** by Benoit Blanchon

### 2. Configure ESP8266 Code

1. Open the file: `ESP8266_HealthMonitor.ino` in Arduino IDE
2. Update the following settings:

```cpp
// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Django backend URL - IMPORTANT!
// Replace with your computer's local IP address
const char* serverURL = "http://YOUR_IP_ADDRESS:8000/api/iot/receive/";
```

### 3. Find Your Computer's IP Address

**On macOS/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**On Windows:**
```cmd
ipconfig
```
Look for "IPv4 Address" under your active network adapter (usually "Wireless LAN adapter Wi-Fi" or "Ethernet adapter").

**Example:**
If your IP is `192.168.1.100`, update the code:
```cpp
const char* serverURL = "http://192.168.1.100:8000/api/iot/receive/";
```

### 4. Upload Code to ESP8266

1. Select your board: **Tools → Board → NodeMCU 1.0 (ESP-12E Module)**
2. Select the correct port: **Tools → Port**
3. Click **Upload**

## Backend Setup

### Windows Users:
See `WINDOWS_SETUP.md` for Windows-specific backend setup instructions.

### macOS/Linux Users:
The backend is already configured! The IoT endpoints are available at:
- **Receive Data:** `POST http://localhost:8000/api/iot/receive/`
- **Get Latest Vitals:** `GET http://localhost:8000/api/iot/latest/`
- **Get Device Vitals:** `GET http://localhost:8000/api/iot/device/{device_id}/`

## Testing the Connection

### 1. Start the Backend Server

**On Windows:**
```cmd
cd ambulance-backend
venv\Scripts\activate
python manage.py runserver 8000
```

**On macOS/Linux:**
```bash
cd ambulance-backend
source venv/bin/activate
python manage.py runserver 8000
```

### 2. Monitor Serial Output

Open Arduino IDE Serial Monitor (115200 baud) to see:
- WiFi connection status
- Sensor readings
- HTTP response codes

### 3. Check Backend Logs

You should see POST requests in the Django console:
```
[23/Nov/2025 15:45:26] "POST /api/iot/receive/ HTTP/1.1" 201 142
```

### 4. View Data in Frontend

1. Open the frontend: http://localhost:3001
2. Login as Hospital or Admin user
3. Navigate to the dashboard
4. You should see "Real-time Patient Vitals" section with live data

## Troubleshooting

### ESP8266 Can't Connect to WiFi
- Check SSID and password are correct
- Ensure ESP8266 and computer are on the same network
- Check WiFi signal strength

### HTTP 400/500 Errors
- Verify the server URL is correct (use IP address, not localhost)
- Ensure Django server is running on port 8000
- Check CORS settings in Django settings.py

### No Data in Frontend
- Check browser console for errors
- Verify backend is receiving data (check Django logs)
- Ensure you're logged in (IoT endpoints require authentication except `/receive/`)

### Sensor Readings are Zero or Invalid
- Check wiring connections
- Verify sensors are properly powered (3.3V)
- Check I2C connections for MAX30105
- Ensure finger is placed on MAX30105 sensor

## API Endpoints

### POST /api/iot/receive/
**No authentication required** (for easy device integration)

**Request Body:**
```json
{
  "device_id": "ESP8266_ABC123",
  "temperature": 36.5,
  "heart_rate": 75,
  "spo2": 98.5
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "device_id": "ESP8266_ABC123",
    "temperature": 36.5,
    "heart_rate": 75,
    "spo2": 98.5,
    "timestamp": "2025-11-23T15:45:26Z",
    "is_emergency": false
  },
  "emergency": false,
  "message": "Vital data received successfully"
}
```

### GET /api/iot/latest/
**Requires authentication**

Returns the latest vital signs from all active devices.

### GET /api/iot/device/{device_id}/
**Requires authentication**

Returns vital signs history for a specific device.

## Emergency Detection

The system automatically detects emergencies based on:
- **Heart Rate:** < 60 or > 120 BPM
- **SpO2:** < 95%
- **Temperature:** < 35°C or > 39°C

When an emergency is detected:
- `is_emergency` flag is set to `true`
- Emergency badge appears in the frontend
- Alert is shown in admin/hospital dashboards

## Next Steps

1. Calibrate sensors for accurate readings
2. Implement proper heart rate and SpO2 algorithms (currently using simple mapping)
3. Add more sensors (blood pressure, glucose, etc.)
4. Implement device authentication for production
5. Add data visualization and historical charts

## Support

For issues or questions, check:
- Django server logs
- Browser console (F12)
- Arduino Serial Monitor
- Network connectivity between ESP8266 and server

