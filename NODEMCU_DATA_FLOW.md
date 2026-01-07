# NodeMCU Data Flow Documentation

## Overview
This document explains how the NodeMCU (ESP8266) processes raw sensor readings, formats them into JSON packets, and sends them over Wi-Fi using HTTP POST to the Django server.

---

## Data Flow Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐     ┌─────────────┐
│   Sensors   │ --> │   NodeMCU    │ --> │    Wi-Fi    │ --> │   Django    │
│             │     │  Processing  │     │   Network   │     │   Server    │
│ DHT11       │     │              │     │             │     │             │
│ MAX30105    │     │ JSON Format  │     │ HTTP POST   │     │ API Endpoint│
└─────────────┘     └──────────────┘     └─────────────┘     └─────────────┘
```

---

## Step-by-Step Process

### Step 1: Read Raw Sensor Data

**Location:** `readSensors()` function

**Process:**
1. **DHT11 Temperature Sensor:**
   - Reads raw digital temperature value
   - Returns temperature in Celsius
   - Example raw reading: `36.5`

2. **MAX30105 Pulse Oximeter:**
   - Reads raw IR (Infrared) LED value: `particleSensor.getIR()`
   - Reads raw Red LED value: `particleSensor.getRed()`
   - Example raw readings: `IR: 25000`, `Red: 18000`

**Code:**
```cpp
float temp = dht.readTemperature();        // Raw temperature
long irValue = particleSensor.getIR();      // Raw IR value
long redValue = particleSensor.getRed();    // Raw Red value
```

---

### Step 2: Process Raw Readings

**Location:** `readSensors()` function

**Process:**
- Convert raw sensor values into meaningful vital signs
- Apply calibration and mapping algorithms
- Validate data ranges

**Temperature Processing:**
```cpp
if (!isnan(temp) && temp > 0) {
    temperature = temp;  // Direct use (already in °C)
}
```

**Heart Rate Processing:**
```cpp
// Map IR signal to heart rate (60-100 BPM)
heartRate = map(irValue, 5000, 50000, 60, 100);
heartRate = constrain(heartRate, 60, 100);
```

**SpO2 Processing:**
```cpp
// Map Red signal to SpO2 percentage (95-100%)
spo2 = map(redValue, 5000, 50000, 95, 100);
spo2 = constrain(spo2, 95, 100);
```

**Note:** In production, use proper algorithms:
- **Heart Rate:** Peak detection on IR signal waveform
- **SpO2:** Ratio of Red/IR using calibration curve: `SpO2 = f(Red/IR)`

---

### Step 3: Format Data into JSON Packet

**Location:** `sendDataToServer()` function

**Process:**
1. Create JSON document structure
2. Populate with processed sensor data
3. Serialize to JSON string

**Code:**
```cpp
// Create JSON document
StaticJsonDocument<200> doc;

// Add data fields
doc["device_id"] = deviceID;           // "ESP8266_AABBCCDDEEFF"
doc["temperature"] = temperature;        // 36.5
doc["heart_rate"] = (int)heartRate;     // 75
doc["spo2"] = spo2;                     // 98.5

// Serialize to string
String jsonPayload;
serializeJson(doc, jsonPayload);
```

**Example JSON Output:**
```json
{
  "device_id": "ESP8266_AABBCCDDEEFF",
  "temperature": 36.5,
  "heart_rate": 75,
  "spo2": 98.5
}
```

---

### Step 4: Send JSON via HTTP POST over Wi-Fi

**Location:** `sendDataToServer()` function

**Process:**
1. Establish HTTP connection to server
2. Set HTTP headers (Content-Type: application/json)
3. Send JSON payload via POST request
4. Receive and parse server response

**Code:**
```cpp
// Initialize HTTP client
if (http.begin(client, serverURL)) {
    // Set headers
    http.addHeader("Content-Type", "application/json");
    
    // Send POST request with JSON payload
    int httpResponseCode = http.POST(jsonPayload);
    
    // Handle response
    if (httpResponseCode > 0) {
        String response = http.getString();
        // Parse response...
    }
}
```

**HTTP Request Details:**
- **Method:** POST
- **URL:** `http://10.114.132.177:8000/api/iot/receive/`
- **Headers:** `Content-Type: application/json`
- **Body:** JSON packet (see Step 3)

**HTTP Response:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "device_id": "ESP8266_AABBCCDDEEFF",
    "temperature": 36.5,
    "heart_rate": 75,
    "spo2": 98.5,
    "timestamp": "2025-11-23T16:30:00Z",
    "is_emergency": false
  },
  "emergency": false,
  "message": "Vital data received successfully"
}
```

---

## Timing and Intervals

**Sensor Reading:**
- Frequency: Every 1 second (`sensorInterval = 1000ms`)
- Function: `readSensors()`

**Data Transmission:**
- Frequency: Every 5 seconds (`sendInterval = 5000ms`)
- Function: `sendDataToServer()`

**Why Different Intervals?**
- Sensors read faster for real-time monitoring
- Data sent less frequently to reduce network traffic and server load

---

## Data Validation

### Input Validation (Raw Sensor Data)
```cpp
// Temperature validation
if (!isnan(temp) && temp > 0) {
    temperature = temp;
}

// Pulse oximeter validation
if (irValue > 1000 && redValue > 1000) {
    // Process only if sensor has valid readings
}
```

### Output Validation (Processed Data)
```cpp
// Constrain values to valid ranges
heartRate = constrain(heartRate, 60, 100);   // 60-100 BPM
spo2 = constrain(spo2, 95, 100);             // 95-100%
```

---

## Error Handling

### WiFi Connection Errors
```cpp
if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected! Attempting to reconnect...");
    WiFi.reconnect();
}
```

### HTTP Request Errors
```cpp
if (httpResponseCode > 0) {
    // Success - process response
} else {
    // Error - log error details
    Serial.print("Error: ");
    Serial.println(http.errorToString(httpResponseCode));
}
```

### Server Connection Errors
```cpp
if (!http.begin(client, serverURL)) {
    Serial.println("Unable to connect to server!");
    // Check: URL, server status, network connectivity
}
```

---

## Network Configuration

### Server URL
```cpp
const char* serverURL = "http://10.114.132.177:8000/api/iot/receive/";
```

**Components:**
- Protocol: `http://`
- Server IP: `10.114.132.177` (your computer's local IP)
- Port: `8000` (Django development server)
- Endpoint: `/api/iot/receive/` (Django API endpoint)

### WiFi Credentials
```cpp
const char* ssid = "Your_WiFi_SSID";
const char* password = "Your_WiFi_Password";
```

**Requirements:**
- NodeMCU and server must be on the same Wi-Fi network
- Server must be accessible from the network (not just localhost)

---

## Example Serial Monitor Output

```
=== Smart Ambulance IoT Device ===
Device ID: ESP8266_AABBCCDDEEFF
Connecting to WiFi.....
WiFi connected!
IP Address: 192.168.1.50
DHT11 sensor initialized
MAX30105 sensor initialized

Device ready! Starting data transmission...
Sending data to: http://10.114.132.177:8000/api/iot/receive/

Temp: 36.5 °C | HR: 75 bpm | SpO2: 98.5 %
📤 Sending JSON packet: {"device_id":"ESP8266_AABBCCDDEEFF","temperature":36.5,"heart_rate":75,"spo2":98.5}
HTTP Response code: 201
Server response: {"status":"success","data":{...},"emergency":false,"message":"Vital data received successfully"}

Temp: 36.6 °C | HR: 76 bpm | SpO2: 98.6 %
📤 Sending JSON packet: {"device_id":"ESP8266_AABBCCDDEEFF","temperature":36.6,"heart_rate":76,"spo2":98.6}
HTTP Response code: 201
...
```

---

## Django Server Processing

When Django receives the JSON packet:

1. **Endpoint:** `POST /api/iot/receive/`
2. **Authentication:** None required (AllowAny permission)
3. **Processing:**
   - Validates JSON data
   - Creates/updates IoT device record
   - Stores vital signs in database
   - Checks for emergency conditions
   - Returns response with emergency status

4. **Emergency Detection:**
   - Heart Rate: < 60 or > 120 BPM
   - SpO2: < 95%
   - Temperature: < 35°C or > 39°C

---

## Summary

**Complete Data Flow:**
1. ✅ **Read** raw sensor values (DHT11, MAX30105)
2. ✅ **Process** raw readings into vital signs (temperature, heart rate, SpO2)
3. ✅ **Format** processed data into JSON packet
4. ✅ **Send** JSON via HTTP POST over Wi-Fi to Django server
5. ✅ **Receive** server response and handle errors
6. ✅ **Display** status on Serial Monitor

**Key Technologies:**
- **ArduinoJson:** JSON serialization/deserialization
- **ESP8266HTTPClient:** HTTP POST requests
- **WiFiClient:** Wi-Fi network communication
- **Django REST Framework:** Server-side API endpoint

This architecture ensures reliable, real-time transmission of patient vital signs from the IoT device to the hospital/admin dashboards.

