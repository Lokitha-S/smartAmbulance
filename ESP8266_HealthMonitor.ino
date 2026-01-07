#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <Wire.h>
#include <MAX30105.h>
#include <DHT.h>
#include <ArduinoJson.h>

// WiFi credentials - UPDATE THESE
const char* ssid = "Army";
const char* password = "123456789";

// Django backend URL - UPDATE THIS TO YOUR COMPUTER'S IP ADDRESS
// Find your IP: On Mac/Linux: ifconfig | grep "inet " | grep -v 127.0.0.1
// On Windows: ipconfig
// Current IP: 10.114.132.177 (update if your IP changes)
const char* serverURL = "http://10.114.132.177:8000/api/iot/receive/";

// Device ID - Unique identifier for this device
String deviceID = "ESP8266_" + WiFi.macAddress();
deviceID.replace(":", "");

ESP8266HTTPClient http;
WiFiClient client;

MAX30105 particleSensor;
#define DHTPIN D4
#define DHTTYPE DHT11
DHT dht(DHTPIN, DHTTYPE);

float temperature = 0;
float heartRate = 0;
float spo2 = 0;

// Timing
unsigned long lastSensorRead = 0;
unsigned long lastDataSend = 0;
const unsigned long sensorInterval = 1000;  // Read sensors every 1 second
const unsigned long sendInterval = 5000;     // Send data every 5 seconds

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("\n=== Smart Ambulance IoT Device ===");
  Serial.print("Device ID: ");
  Serial.println(deviceID);

  // Initialize WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.println("WiFi connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println();
    Serial.println("WiFi connection failed!");
    Serial.println("Please check your WiFi credentials and try again.");
    return;
  }

  // Initialize DHT sensor
  dht.begin();
  Serial.println("DHT11 sensor initialized");

  // Initialize MAX30105 sensor
  if (particleSensor.begin(Wire, I2C_SPEED_STANDARD, D2)) {
    particleSensor.setup(60, 4, 2, 100, 411);
    Serial.println("MAX30105 sensor initialized");
  } else {
    Serial.println("MAX30105 sensor not found. Check wiring!");
  }

  Serial.println("\nDevice ready! Starting data transmission...");
  Serial.print("Sending data to: ");
  Serial.println(serverURL);
}

void loop() {
  unsigned long currentMillis = millis();

  // Read sensors at regular intervals
  if (currentMillis - lastSensorRead >= sensorInterval) {
    readSensors();
    lastSensorRead = currentMillis;
  }

  // Send data to server at regular intervals
  if (currentMillis - lastDataSend >= sendInterval) {
    if (WiFi.status() == WL_CONNECTED) {
      sendDataToServer();
      lastDataSend = currentMillis;
    } else {
      Serial.println("WiFi disconnected! Attempting to reconnect...");
      WiFi.reconnect();
    }
  }

  delay(100);  // Small delay to prevent watchdog issues
}

/**
 * PROCESS RAW SENSOR READINGS
 * This function reads raw analog/digital values from sensors and processes them
 * into meaningful vital signs data (temperature, heart rate, SpO2)
 */
void readSensors() {
  // STEP 1: Read raw temperature from DHT11 sensor
  float temp = dht.readTemperature();
  if (!isnan(temp) && temp > 0) {
    temperature = temp;  // Store processed temperature value
  }

  // STEP 2: Read raw IR and Red LED values from MAX30105 pulse oximeter
  long irValue = particleSensor.getIR();   // Infrared LED reading
  long redValue = particleSensor.getRed();  // Red LED reading

  // STEP 3: Process raw sensor readings into vital signs
  // Note: This is a simplified mapping. In production, use proper algorithms:
  // - Heart Rate: Peak detection algorithm on IR signal
  // - SpO2: Ratio of Red/IR signals using calibration curve
  if (irValue > 1000 && redValue > 1000) {
    // Process IR value → Heart Rate (BPM)
    heartRate = map(irValue, 5000, 50000, 60, 100);
    heartRate = constrain(heartRate, 60, 100);
    
    // Process Red value → SpO2 percentage
    spo2 = map(redValue, 5000, 50000, 95, 100);
    spo2 = constrain(spo2, 95, 100);
  }

  // Display processed readings on Serial Monitor
  Serial.print("Temp: ");
  Serial.print(temperature);
  Serial.print(" °C | HR: ");
  Serial.print(heartRate);
  Serial.print(" bpm | SpO2: ");
  Serial.print(spo2);
  Serial.println(" %");
}

/**
 * FORMAT DATA INTO JSON AND SEND VIA HTTP POST
 * This function:
 * 1. Formats processed sensor data into JSON packet
 * 2. Sends JSON over Wi-Fi using HTTP POST to Django server
 * 3. Handles server response and error checking
 */
void sendDataToServer() {
  if (http.begin(client, serverURL)) {
    // Set HTTP headers
    http.addHeader("Content-Type", "application/json");

    // STEP 1: FORMAT DATA INTO JSON PACKET
    // Create JSON document structure
    StaticJsonDocument<200> doc;
    doc["device_id"] = deviceID;           // Unique device identifier
    doc["temperature"] = temperature;        // Processed temperature (°C)
    doc["heart_rate"] = (int)heartRate;     // Processed heart rate (BPM)
    doc["spo2"] = spo2;                     // Processed SpO2 (%)

    // Serialize JSON document to string
    String jsonPayload;
    serializeJson(doc, jsonPayload);

    // Display JSON packet being sent
    Serial.print("📤 Sending JSON packet: ");
    Serial.println(jsonPayload);

    // STEP 2: SEND JSON VIA HTTP POST OVER Wi-Fi
    int httpResponseCode = http.POST(jsonPayload);

    if (httpResponseCode > 0) {
      Serial.print("HTTP Response code: ");
      Serial.println(httpResponseCode);

      String response = http.getString();
      Serial.print("Server response: ");
      Serial.println(response);

      // Parse response to check for emergency
      StaticJsonDocument<200> responseDoc;
      deserializeJson(responseDoc, response);
      
      if (responseDoc["emergency"] == true) {
        Serial.println("⚠️  EMERGENCY DETECTED! Critical vital signs!");
      }
    } else {
      Serial.print("Error sending data. HTTP code: ");
      Serial.println(httpResponseCode);
      Serial.print("Error: ");
      Serial.println(http.errorToString(httpResponseCode));
    }

    http.end();
  } else {
    Serial.println("Unable to connect to server!");
    Serial.println("Please check:");
    Serial.println("1. Server URL is correct");
    Serial.println("2. Server is running");
    Serial.println("3. Both devices are on the same network");
  }
}

