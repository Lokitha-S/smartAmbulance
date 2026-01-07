#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <MAX30105.h>
#include <DHT.h>
#include <ArduinoJson.h>

// ============================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================

// WiFi credentials
const char* ssid = "Army";
const char* password = "123456789";

// MQTT Broker configuration
const char* mqtt_server = "10.114.132.177";  // Your server IP or MQTT broker IP
const int mqtt_port = 1883;                  // Default MQTT port
const char* mqtt_topic = "ambulance/vitals";  // MQTT topic for vital signs
const char* mqtt_client_id = "ESP8266_HealthMonitor";

// Device ID - Unique identifier
String deviceID = "ESP8266_" + WiFi.macAddress();
deviceID.replace(":", "");

// ============================================
// GLOBAL OBJECTS
// ============================================

WiFiClient espClient;
PubSubClient client(espClient);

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
const unsigned long sendInterval = 5000;   // Send data every 5 seconds

// ============================================
// SETUP FUNCTION
// ============================================

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("\n=== Smart Ambulance IoT Device (MQTT) ===");
  Serial.print("Device ID: ");
  Serial.println(deviceID);

  // Initialize WiFi
  setupWiFi();

  // Initialize MQTT
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(mqttCallback);

  // Initialize sensors
  setupSensors();

  Serial.println("\nDevice ready! Starting MQTT data transmission...");
  Serial.print("MQTT Server: ");
  Serial.print(mqtt_server);
  Serial.print(":");
  Serial.println(mqtt_port);
  Serial.print("MQTT Topic: ");
  Serial.println(mqtt_topic);
}

// ============================================
// MAIN LOOP
// ============================================

void loop() {
  // Maintain MQTT connection
  if (!client.connected()) {
    reconnectMQTT();
  }
  client.loop();

  unsigned long currentMillis = millis();

  // Read sensors at regular intervals
  if (currentMillis - lastSensorRead >= sensorInterval) {
    readSensors();
    lastSensorRead = currentMillis;
  }

  // Send data via MQTT at regular intervals
  if (currentMillis - lastDataSend >= sendInterval) {
    if (client.connected()) {
      sendDataViaMQTT();
      lastDataSend = currentMillis;
    } else {
      Serial.println("MQTT not connected! Attempting to reconnect...");
      reconnectMQTT();
    }
  }

  delay(100);
}

// ============================================
// WIFI SETUP
// ============================================

void setupWiFi() {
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
  }
}

// ============================================
// SENSOR SETUP
// ============================================

void setupSensors() {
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
}

// ============================================
// READ AND PROCESS RAW SENSOR READINGS
// ============================================

void readSensors() {
  // Read raw temperature from DHT11
  float temp = dht.readTemperature();
  if (!isnan(temp) && temp > 0) {
    temperature = temp;
  }

  // Read raw IR and Red LED values from MAX30105
  long irValue = particleSensor.getIR();
  long redValue = particleSensor.getRed();

  // Process raw readings into vital signs
  if (irValue > 1000 && redValue > 1000) {
    // Map IR value to heart rate (60-100 BPM range)
    heartRate = map(irValue, 5000, 50000, 60, 100);
    heartRate = constrain(heartRate, 60, 100);
    
    // Map red value to SpO2 (95-100% range)
    spo2 = map(redValue, 5000, 50000, 95, 100);
    spo2 = constrain(spo2, 95, 100);
  }

  // Display processed readings
  Serial.print("Temp: ");
  Serial.print(temperature);
  Serial.print(" °C | HR: ");
  Serial.print(heartRate);
  Serial.print(" bpm | SpO2: ");
  Serial.print(spo2);
  Serial.println(" %");
}

// ============================================
// FORMAT DATA INTO JSON AND SEND VIA MQTT
// ============================================

void sendDataViaMQTT() {
  // STEP 1: FORMAT PROCESSED DATA INTO JSON PACKET
  StaticJsonDocument<200> doc;
  doc["device_id"] = deviceID;
  doc["temperature"] = temperature;
  doc["heart_rate"] = (int)heartRate;
  doc["spo2"] = spo2;
  doc["timestamp"] = millis();  // Optional: add timestamp

  // Serialize JSON document to string
  String jsonPayload;
  serializeJson(doc, jsonPayload);

  Serial.print("📤 Publishing JSON to MQTT topic '");
  Serial.print(mqtt_topic);
  Serial.print("': ");
  Serial.println(jsonPayload);

  // STEP 2: PUBLISH JSON PACKET VIA MQTT OVER Wi-Fi
  if (client.publish(mqtt_topic, jsonPayload.c_str())) {
    Serial.println("✅ MQTT message published successfully");
  } else {
    Serial.println("❌ Failed to publish MQTT message");
  }
}

// ============================================
// MQTT CONNECTION MANAGEMENT
// ============================================

void reconnectMQTT() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    
    if (client.connect(mqtt_client_id)) {
      Serial.println("✅ Connected to MQTT broker!");
      
      // Subscribe to command topic (optional - for receiving commands)
      String commandTopic = String(mqtt_topic) + "/commands";
      client.subscribe(commandTopic.c_str());
      Serial.print("Subscribed to: ");
      Serial.println(commandTopic);
    } else {
      Serial.print("❌ Failed, rc=");
      Serial.print(client.state());
      Serial.println(" Retrying in 5 seconds...");
      delay(5000);
    }
  }
}

// ============================================
// MQTT CALLBACK (for receiving messages)
// ============================================

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  Serial.print("📥 Message received on topic: ");
  Serial.println(topic);
  
  // Process received message if needed
  String message;
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.print("Message: ");
  Serial.println(message);
}

