# Produkt-Roadmap

## Bereits umgesetzt

- rollenabhängige Erwachsenen-, Kinder- und Tablet-Oberflächen
- frei wählbare Familienpositionen wie Mama, Papa, Kind, Oma und Opa
- getrennte Themenwelten für Kinder und Erwachsene
- Missionen, Sterne, Belohnungen und Stimmungs-Check-in
- Vier-Augen-Freigabe für erledigte Kinderaufgaben
- Kalender, Mülltermine, Einkauf, Rezepte, Essensplan, Pinnwand und Chat
- mobile Chat-Oberfläche und responsive Bubble-Profilauswahl
- Elternzentrale und kindgerechte Medienlinks
- Familiennetz und Beziehungen zwischen Familienkonten
- Bring!-, ICS-, Gotify- und profilgebundene Web-Push-Anbindung
- Home-Assistant-Dashboard mit Profilfreigaben und sicheren Aktionen
- optionale Nextcloud-Family-Cloud mit Zwei-Wege-Kalender, Familienordner und
  verschlüsselten, familiengetrennten Sicherungen
- profilgetrenntes Meldungszentrum mit gelesen/ungelesen und 90-Tage-Verlauf
- persönlicher Familien-Posteingang mit live erzeugtem Tagesüberblick
- verschlüsselte, stündlich aktualisierte ICS-Kalenderabonnements mit
  Wiederholungen, Ausnahmen, Ganztagsterminen und Zeitzonen
- wiederkehrende Aufgaben für tägliche, werktägliche, wöchentliche und
  monatliche Abläufe
- pro Profil und Gerät anpassbare Dashboard- und Tablet-Kacheln
- sichere, familiengetrennte Datenhaltung und transaktionale Punktebuchung

### Stand 1.23.0

- Die offizielle APK unterstützt eigene Firebase-Projekte. LX liest die öffentlichen Android-Werte aus `data/google-services.json`. Der private Dienstschlüssel bleibt auf dem Server (#46).
- Nach der Cosmos-Anmeldung kehrt Android automatisch zu LX zurück, sobald die konfigurierte Adresse und die LX-API bestätigt sind. Die Familienanmeldung bleibt separat (#42).
- Android-Push hat eigene Servermodule für Konfiguration, Geräte und Versand. Beim Serverwechsel verwirft LX verspätete Registrierungen.

### Stand 1.22.3

- Android-Anmeldung hinter Cosmos (#42) und Hinweis auf das Limit von fünf Favoriten (#44).
- Kalender mit ICS-Vorschau, Serien, Ausnahmen, Alarmen und Volltextsuche. Ältere lokale Importe lassen sich nach Prüfung gezielt entfernen (#47). Im Papierkorb lassen sich weitere Einträge nachladen.
- Bring!-Kataloge in allen acht Sprachen (#51) und Mengenberechnung für Brüche und Bereiche im Kochmodus (#39).

## Nächste sinnvolle Produktstufe

- Große Server- und Oberflächenmodule schrittweise aufteilen.
- OIDC-Anmeldung (#43) erst nach Klärung von Profilzuordnung, Kinderrechten und Wiederherstellung bei Ausfall des Anbieters einplanen.

### Priorität 1 – Betrieb und Verlässlichkeit

1. **Einladungslinks statt öffentlicher Familienauswahl**  
   Neue Geräte treten über einen zeitlich begrenzten Familiencode bei. Ein
   öffentlich erreichbarer Server muss dann keine Familiennamen anzeigen.

2. **Telegram-Bot mit Profilkopplung per QR-Code**  
   Die Eltern tragen genau einmal den Bot-Token in der Elternzentrale ein.
   Jedes Profil erhält einen kurzlebigen QR-/Start-Link. Nach einem Klick auf
   „Start“ ordnet der Server den Telegram-Chat dem Profil zu. Benachrichtigungen,
   Ruhezeiten und Inhalte bleiben pro Profil steuerbar.

3. **Geführte Cloud-Wiederherstellung**
   Die bereits automatisch in Nextcloud gespeicherten Familienarchive
   auswählen, prüfen und zunächst in einer isolierten Testdatenbank
   wiederherstellen.

4. **Offline-fähige Kernfunktionen**
   Kalender, Einkauf und Aufgaben bleiben ohne Verbindung lesbar. Änderungen
   werden später mit sichtbarer Konfliktauflösung synchronisiert.

### Als Nächstes – Kalender und NAS

1. **Kalender komfortabler machen**
   Lokale Termine lassen sich duplizieren und wiederholen. Die Wochenansicht zeigt alle 24 Stunden. Als Nächstes sollen parallele Termine und ihre Dauer in der Tages- und Wochenansicht besser erkennbar sein.

   Der generische CalDAV-Zugang bietet inzwischen wahlweise Nur-Lesen oder
   einen ETag-geschützten Zwei-Wege-Abgleich mit genau einem schreibenden
   Zielkalender. Als nächste Härtung folgen eine breitere Server-Matrix und eine
   geführte Kalenderauswahl statt der manuellen Collection-Adresse.

2. **Generische WebDAV-Family-Cloud**
   Der WebDAV-Dateizugriff ist verfügbar. Weitere NAS-Modelle und Serverkonfigurationen in die Kompatibilitätstests aufnehmen.

### Weitere Rückmeldungen

Die [frühere Feedbackliste](https://github.com/laxxx-lab/lx-family-planner/blob/v1.22.2/docs/PRODUCT_ROADMAP.de.md) bleibt für Regressionstests verfügbar.

**Integrationen und Import:**

- Import aus Google Calendar und iCloud-Konten – Reddit.
- Müllkalender per URL abonnieren statt nur ICS-Datei hochladen – #11
  (Kommentar).
- Optionale Anbindungen an Mealie (Essen/Einkauf), Immich (Medien) und
  Paperless-ngx (Dokumente) – Reddit.
- Benutzerdefinierte Wiederholungen (jährlich, vierteljährlich) für
  Wartungsaufgaben – Reddit.

### Priorität 2 – hoher Familiennutzen

1. **Morgen- und Abendroutinen für Kinder**  
   Bildbasierte Checklisten, Timer und kleine Serien-Badges ohne
   leistungsorientierten Druck.

2. **Familienrat**  
   Wünsche sammeln, gemeinsam abstimmen und Entscheidungen direkt mit einem
   Termin oder einer Aufgabe verbinden.

3. **Vorratskammer**  
   Häufige Artikel, Mindestbestand und automatische Einkaufsvorschläge aus dem
   Essensplan.

4. **Betreuungs- und Abholplan**  
   Wer bringt oder holt welches Kind; mit eindeutiger Übergabe,
   Konfliktwarnung und optionaler Erinnerung.

5. **Ruhezeiten und Benachrichtigungsregeln**  
   Meldungen nach Profil, Priorität, Kanal und Tageszeit bündeln.

### Optional

- freiwillige Android-Standortfreigabe innerhalb der Familie: sichtbarer
  Tracking-Status, Pause pro Profil, keine Drittanbieter-Cloud und in der
  ersten Version keine Standort-Historie; Ankunftshinweise und kurze
  Aufbewahrung erst nach einem geprüften Einwilligungs- und Akkukonzept
- WhatsApp nur über die offizielle WhatsApp Business Platform
- optionale Cosmos-OpenID-Connect-Anmeldung mit ausdrücklicher
  Profilverknüpfung, automatischer Anlage des ersten Profils und sorgfältig
  zugeordneten Cosmos-Gruppen
- Sprach-Schnelleingabe in der Küche
- Geburtstags- und Geschenkideenliste
- Taschengeld mit freigegebenen Sparzielen
- Familienalbum aus erledigten Ausflügen und besonderen Momenten
- saisonale Haushalts-Checklisten
- direkte Google-/Outlook-Kontokopplung zusätzlich zum vorhandenen
  CalDAV-/Nextcloud-Schreibzugriff
- barrierearme Großelternansicht mit besonders großen Bedienelementen
- native iOS-App neben der bestehenden Android- und Web-Version
- weitere Sprachen (z. B. Französisch, Spanisch, Italienisch) über ein
  geprüftes, betreutes Übersetzungs-Catalogue

## Produktprinzipien

- Kinder werden unterstützt, nicht überwacht.
- Private Inhalte werden bereits auf dem Server nach Profil gefiltert.
- Jede wichtige Aktion muss mobil mit höchstens wenigen Schritten erreichbar
  sein.
- Belohnungen bleiben positiv; Sterne fallen nie unter null.
- Integrationen sind optional, pro Profil steuerbar und vollständig trennbar.
- Inoffizielle Automatisierung persönlicher Messenger-Konten ist kein
  Produktionsweg.
