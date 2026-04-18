import socket
import requests.packages.urllib3.util.connection as urllib3_cn
def allowed_gai_family():
    return socket.AF_INET
urllib3_cn.allowed_gai_family = allowed_gai_family

import time
import threading
from collections import deque
import pandas as pd
import joblib
import smbus2
import serial
import json
import paho.mqtt.client as mqtt
from pymongo import MongoClient
from features import extract_features_from_window
import RPi.GPIO as GPIO

BUZZER_PIN = 18
BUZZER_DURATION = 10
GPIO.setmode(GPIO.BCM)
GPIO.setup(BUZZER_PIN, GPIO.OUT)
GPIO.output(BUZZER_PIN, GPIO.LOW)
buzzer_lock = threading.Lock()

def buzz_for_duration(duration):
    def _buzz():
        with buzzer_lock:
            GPIO.output(BUZZER_PIN, GPIO.HIGH)
            time.sleep(duration)
            GPIO.output(BUZZER_PIN, GPIO.LOW)
    thread = threading.Thread(target=_buzz, daemon=True)
    thread.start()

DB_URL = "mongodb+srv://ashis:12345@cluster0.qxnhsmj.mongodb.net/roadguardian"
mongo_client = MongoClient(DB_URL)
db = mongo_client["roadguardian"]
accident_collection = db["accidents"]

DEFAULT_VEHICLE_NUMBER = "OD01AB1234"
DEFAULT_NAME = "ROSHAN JENA"
DEFAULT_LATITUDE = 20.3504665
DEFAULT_LONGITUDE = 85.8065029
DEFAULT_PHONE_NUMBER = "+919937409926"
ALERT_PHONE_NUMBER = DEFAULT_PHONE_NUMBER
ACCIDENT_THRESHOLD = 0.407
ACCIDENT_COOLDOWN = 120

MQTT_BROKER = "10.179.161.174"
MQTT_PORT = 1883
MQTT_TOPIC = "roadguardian/data"
mqtt_client = mqtt.Client()
try:
    mqtt_client.connect(MQTT_BROKER, MQTT_PORT, 60)
    mqtt_client.loop_start()
    print("[OK] MQTT connected")
except Exception as e:
    print("[ERROR] MQTT error:", e)

def publish_mqtt(payload):
    try:
        mqtt_client.publish(MQTT_TOPIC, json.dumps(payload))
    except Exception:
        pass

clf = joblib.load("rf_accident_model.joblib")
scaler = joblib.load("scaler.joblib")
feature_cols = joblib.load("feature_columns.joblib")

bus = smbus2.SMBus(1)
MPU_ADDR = 0x68
bus.write_byte_data(MPU_ADDR, 0x6B, 0)

def read_word(reg):
    high = bus.read_byte_data(MPU_ADDR, reg)
    low = bus.read_byte_data(MPU_ADDR, reg + 1)
    val = (high << 8) + low
    if val >= 0x8000:
        return val - 65536
    return val

def read_mpu():
    ax = read_word(0x3B) / 16384.0 * 9.81
    ay = read_word(0x3D) / 16384.0 * 9.81
    az = read_word(0x3F) / 16384.0 * 9.81
    gx = read_word(0x43) / 131.0
    gy = read_word(0x45) / 131.0
    gz = read_word(0x47) / 131.0
    return ax, ay, az, gx, gy, gz

try:
    sim = serial.Serial("/dev/ttyAMA0", 115200, timeout=1)
    sim_connected = True
    print("[OK] SIM900A connected")
except Exception:
    sim_connected = False
    print("[ERROR] SIM900A NOT detected")

def sim_send(cmd, wait=1):
    if not sim_connected:
        return ""
    sim.write((cmd + "\r").encode())
    time.sleep(wait)
    return sim.read(500).decode(errors="ignore")

def make_call(number):
    if not sim_connected:
        print("[WARN] SIM900A not available")
        return
    print("[CALL] Calling...")
    sim_send("AT")
    sim.write(f"ATD{number};\r".encode())
    time.sleep(15)
    sim.write(b"ATH\r")
    print("[CALL] Call ended")

def send_sms(number, message):
    if not sim_connected:
        print("[WARN] SIM900A not available")
        return
    print("[SMS] Sending SMS")
    sim_send("AT")
    sim_send("AT+CMGF=1")
    sim_send('AT+CSCS="GSM"')
    sim_send(f'AT+CMGS="{number}"')
    time.sleep(1)
    sim.write(message.encode())
    sim.write(bytes([26]))
    time.sleep(3)
    print("[SMS] SMS sent")

def log_accident_to_mongodb(prob):
    payload = {
        "vehicle_number": DEFAULT_VEHICLE_NUMBER,
        "name": DEFAULT_NAME,
        "latitude": DEFAULT_LATITUDE,
        "longitude": DEFAULT_LONGITUDE,
        "phone_number": DEFAULT_PHONE_NUMBER,
        "probability": float(prob),
        "status": "active",
        "timestamp": time.time()
    }
    try:
        accident_collection.insert_one(payload)
        print("[OK] Accident logged to MongoDB")
    except Exception as e:
        print("[ERROR] MongoDB error:", e)

window = deque(maxlen=100)
last_accident_time = 0
print("\n[INIT] System Initializing...")
time.sleep(2)
print("[READY] System Ready\n")

try:
    while True:
        try:
            ax, ay, az, gx, gy, gz = read_mpu()
            telemetry = {
                "g": {"x": ax, "y": ay, "z": az},
                "speed": abs(gx) * 3,
                "temperature": 28,
                "humidity": 60,
                "accident_prob": 0.0,
                "event_type": "NORMAL",
                "lat": DEFAULT_LATITUDE,
                "lng": DEFAULT_LONGITUDE
            }
            publish_mqtt(telemetry)
            window.append({
                "ax": ax, "ay": ay, "az": az,
                "gx": gx, "gy": gy, "gz": gz,
                "temp": 0, "hum": 0,
                "latitude": 0, "longitude": 0,
                "speed": 0, "label": 0
            })
            if len(window) == 100:
                df = pd.DataFrame(list(window))
                feats = extract_features_from_window(df)
                row = pd.DataFrame([feats])[feature_cols]
                prob = clf.predict_proba(scaler.transform(row))[0][1]
                telemetry["accident_prob"] = float(prob)
                now = time.time()
                if prob >= ACCIDENT_THRESHOLD:
                    telemetry["event_type"] = "ACCIDENT"
                    publish_mqtt(telemetry)
                    if (now - last_accident_time) > ACCIDENT_COOLDOWN:
                        print(f"[ALERT] Accident CONFIRMED -- P={prob:.3f}")
                        buzz_for_duration(BUZZER_DURATION)
                        log_accident_to_mongodb(prob)
                        make_call(ALERT_PHONE_NUMBER)
                        time.sleep(2)
                        send_sms(
                            ALERT_PHONE_NUMBER,
                            f"ACCIDENT DETECTED!\n"
                            f"Vehicle: {DEFAULT_VEHICLE_NUMBER}\n"
                            f"Location: https://maps.google.com?q={DEFAULT_LATITUDE},{DEFAULT_LONGITUDE}"
                        )
                        last_accident_time = now
                    else:
                        print("[WAIT] Cooldown active")
                else:
                    print(f"[OK] Normal -- P={prob:.3f}")
            time.sleep(0.05)
        except Exception as e:
            print("Error:", e)
            time.sleep(0.2)
except KeyboardInterrupt:
    print("\n[STOP] Stopped by user")
finally:
    GPIO.cleanup()
    print("[CLEANUP] GPIO cleaned up")



