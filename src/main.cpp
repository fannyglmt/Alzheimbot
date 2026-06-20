#include <Arduino.h>

#define LED_SPEAK 2
#define LED_LISTEN 4

String command = "";

void setup() {

  Serial.begin(115200);

  pinMode(LED_SPEAK, OUTPUT);
  pinMode(LED_LISTEN, OUTPUT);

  digitalWrite(LED_SPEAK, LOW);
  digitalWrite(LED_LISTEN, LOW);
}

void loop() {

  if (Serial.available()) {

    command =
      Serial.readStringUntil('\n');

    command.trim();

    if (command == "SPEAK") {

      digitalWrite(LED_SPEAK, HIGH);

      digitalWrite(LED_LISTEN, LOW);
    }

    else if (command == "LISTEN") {

      digitalWrite(LED_SPEAK, LOW);

      digitalWrite(LED_LISTEN, HIGH);
    }

    else if (command == "STOP") {

      digitalWrite(LED_SPEAK, LOW);

      digitalWrite(LED_LISTEN, LOW);
    }
  }
}