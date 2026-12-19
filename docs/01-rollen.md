# SFT Drive — Benutzerrollen (§5)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 5. Benutzerrollen

Mindestens folgende Rollen bzw. kontextbezogene Zustände sind erforderlich.

### Visitor

Nicht angemeldeter Besucher.

Darf:

- Startseite sehen
- öffentliche Informationen lesen
- veröffentlichte Touren sehen
- öffentliche Tourinformationen sehen
- Datum, Region und Streckenlänge sehen
- Fahrzeuglimit und freie Fahrzeugplätze sehen
- öffentliche Teilnahmebedingungen sehen
- Registrierungs- und Loginseite öffnen

Darf nicht:

- geschützte Mitgliederinhalte sehen
- private Tourinformationen sehen
- Teilnehmerfahrzeuge sehen
- sich zu einer Tour anmelden
- Admin-Funktionen verwenden

### User

Registrierter und angemeldeter Benutzer.

Darf zusätzlich:

- Mitgliederinhalte sehen
- eigenes Profil verwalten
- sich mit einem konkreten Fahrzeug zu verfügbaren Touren anmelden
- eigene Touranmeldungen sehen
- eigenen Anmeldestatus sehen
- eigene Teilnahme stornieren, sofern dies noch zulässig ist
- Anzahl der Personen im Fahrzeug bis zur gesetzten Deadline ändern

### Confirmed Participant

Kein separater globaler Benutzerstatus.

Ein User wird nur im Kontext einer konkreten Tour zum bestätigten Teilnehmer, wenn seine Registrierung den Status `confirmed` besitzt.

Nur bestätigte Teilnehmer dürfen:

- Participant-Inhalte dieser Tour sehen
- genauen Treffpunkt sehen
- Kurviger-Link sehen
- Zello-Link bzw. Zello-Informationen sehen
- bestätigte mitfahrende Fahrzeuge sehen
- die Usernames der bestätigten Fahrer sehen

`pending` oder `waitlisted` allein gewähren keinen Zugriff auf Participant-Inhalte.

### Admin

Darf zusätzlich:

- Touren erstellen
- Touren bearbeiten
- Touren veröffentlichen
- Touren absagen (über `admin_cancel_tour`, benachrichtigt die Teilnehmer)
- Touren archivieren
- maximale Fahrzeugzahl festlegen
- Bestätigungsmodus festlegen
- Mindest- und Maximalleistung festlegen
- Mindestalter des Fahrers festlegen
- Kennzeichenpflicht pro Tour ein- oder ausschalten
- Anmeldezeitraum festlegen
- Deadline für Änderungen der Personenzahl festlegen
- Kurviger-Link hinterlegen
- Zello-Link hinterlegen
- bestätigte Fahrer, offene Anfragen und Warteliste verwalten
- manuelle Anmeldungen bestätigen oder ablehnen
- Teilnehmer administrativ entfernen
- geschützte Inhalte verwalten
- Tourstatus verwalten

Ein Benutzer darf sich niemals selbst im Frontend zum Admin machen können.

---
