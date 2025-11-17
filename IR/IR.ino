#include <WiFi.h>
#include <HTTPClient.h>

const int IR_PIN = 34;        // pin analog (gunakan pin ADC: 32–39)
const char* ssid = "HEND";
const char* password = "forgetpassword";
const char* serverName = "http://172.20.10.8:3000/ir"; // endpoint khusus IR

unsigned long lastSend = 0;
const unsigned long SEND_INTERVAL = 500; // respon cepat (0.5 detik)

// --------------------------------------------
// Konversi ADC → jarak (cm)
// Model simple: jarak = map linear (bisa kamu kalibrasi)
// --------------------------------------------
float toDistanceCM(int analogValue) {
  // analog 0–4095 → jarak 80–10 cm (tergantung sensor IR kamu)
  // nanti tinggal kamu sesuaikan lewat percobaan
  float distance = map(analogValue, 0, 4095, 80, 10);
  return distance;
}

// --------------------------------------------
// SETUP
// --------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(IR_PIN, INPUT);

  Serial.println("📶 Connecting WiFi...");
  WiFi.begin(ssid, password);

  int retry = 0;
  while (WiFi.status() != WL_CONNECTED && retry < 20) {
    delay(500);
    Serial.print(".");
    retry++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi connected");
    Serial.print("IP ESP32: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ WiFi failed");
  }
}

// --------------------------------------------
// LOOP
// --------------------------------------------
void loop() {
  if (millis() - lastSend < SEND_INTERVAL) return;
  lastSend = millis();

  int rawValue = analogRead(IR_PIN);
  float distanceCM = toDistanceCM(rawValue);

  Serial.print("Raw: ");
  Serial.print(rawValue);
  Serial.print("  |  Distance: ");
  Serial.print(distanceCM);
  Serial.println(" cm");

  if (WiFi.status() == WL_CONNECTED) {
    WiFiClient client;
    HTTPClient http;

    http.begin(client, serverName);
    http.addHeader("Content-Type", "application/json");

    // JSON
    String payload = "{\"raw\": ";
    payload += String(rawValue);
    payload += ", \"distance\": ";
    payload += String(distanceCM);
    payload += "}";

    int httpCode = http.POST(payload);
    Serial.print("Send: "); Serial.println(httpCode);

    http.end();
  }
}
