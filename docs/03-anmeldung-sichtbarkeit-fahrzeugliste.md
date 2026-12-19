# SFT Drive — Anmeldung, Warteliste, Sichtbarkeit, Fahrzeugliste (§9–§11)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 9. Tour-Anmeldung, Freigabe, Warteliste und Kapazität

Dies ist eine besonders kritische Funktion.

Die Kapazität wird ausschließlich anhand **bestätigter Fahrzeuge** bestimmt.

Beifahrer oder weitere Personen im Fahrzeug zählen nicht gegen `max_vehicles`.

### 9.1 Unzulässige Client-Logik

Nicht nur:

```text
Frontend lädt bestätigte Fahrzeugzahl
Frontend vergleicht count < max_vehicles
Frontend führt INSERT aus
```

Das erzeugt Race Conditions und kann zu Überbuchungen führen.

### 9.2 Sichere Anmeldung

Die Anmeldung muss atomar auf Datenbankseite erfolgen.

Implementiere eine PostgreSQL Function / Supabase RPC:

```text
register_for_tour(
  tour_id,
  vehicle_manufacturer,
  vehicle_model,
  vehicle_power_ps,
  license_plate,
  passenger_count
)
```

Die Funktion muss innerhalb einer sicheren Transaktion:

1. authentifizierten User bestimmen
2. Tour laden
3. prüfen, ob Tour existiert
4. prüfen, ob Tour veröffentlicht und buchbar ist
5. Anmeldezeitraum prüfen
6. prüfen, ob bereits eine aktive Anmeldung besteht
7. Fahrzeugdaten validieren
8. Kennzeichenpflicht prüfen
9. Mindestleistung prüfen
10. optionale Maximalleistung prüfen
11. bei Altersbeschränkung Geburtsdatum prüfen
12. Alter des Fahrers bezogen auf `start_date` der Tour berechnen
13. relevante Tourzeile sperren bzw. robuste Concurrency-Strategie verwenden
14. bestätigte Fahrzeuge zählen
15. Bestätigungsmodus auswerten
16. korrekten Status setzen
17. Registrierung erstellen bzw. kontrolliert reaktivieren
18. eindeutiges Ergebnis zurückgeben

### 9.3 Automatische Bestätigung

Bei:

```text
confirmation_mode = automatic
```

gilt:

```text
confirmed_count < max_vehicles
=> status = confirmed
```

Wenn keine Fahrzeugplätze mehr verfügbar sind:

```text
confirmed_count >= max_vehicles
=> status = waitlisted
```

Es darf niemals `max_vehicles + 1` bestätigte Fahrzeuge geben.

### 9.4 Manuelle Bestätigung

Bei:

```text
confirmation_mode = manual
```

gilt zunächst:

```text
freie Kapazität vorhanden
=> status = pending
```

Wenn die Tour bereits vollständig mit bestätigten Fahrzeugen belegt ist:

```text
=> status = waitlisted
```

Ein `pending` User besitzt noch keinen bestätigten Startplatz.

Admin-Bestätigung erfolgt ausschließlich über eine kontrollierte RPC, z. B.:

```text
approve_tour_registration(registration_id)
```

Diese Funktion muss erneut atomar:

- Tour sperren
- aktuellen Status prüfen
- aktuelle bestätigte Fahrzeugzahl prüfen
- `max_vehicles` prüfen
- Registrierung auf `confirmed` setzen
- `confirmed_at` und `confirmed_by` setzen

Wenn mit dieser Bestätigung der letzte freie Platz belegt wird, müssen verbleibende `pending` Registrierungen dieser Tour sauber in `waitlisted` überführt werden, wobei die ursprüngliche Reihenfolge erhalten bleibt.

Ablehnung über:

```text
reject_tour_registration(registration_id, reason)
```

Status danach:

```text
rejected
```

### 9.5 Warteliste

Die Warteliste ist Bestandteil jeder Tour.

Reihenfolge:

1. Zeitpunkt der ursprünglichen Anmeldung
2. bei identischem Timestamp stabiler sekundärer Schlüssel, z. B. Registrierungs-ID

Der User soll seine ungefähre bzw. exakte Wartelistenposition sehen können.

Die Position darf serverseitig berechnet werden und nicht durch den Client manipulierbar sein.

#### Platz wird frei — Automatic Mode

Wenn ein bestätigtes Fahrzeug storniert oder administrativ entfernt wird:

- ältesten berechtigten `waitlisted` Eintrag atomar auswählen
- Anforderungen der Tour erneut prüfen
- auf `confirmed` setzen
- nächsten Eintrag nur dann bearbeiten, wenn weitere freie Plätze existieren

#### Platz wird frei — Manual Mode

Wenn ein bestätigtes Fahrzeug storniert oder administrativ entfernt wird:

- ältesten berechtigten `waitlisted` Eintrag auf `pending` setzen
- noch nicht automatisch bestätigen
- Admin muss die Teilnahme freigeben

### 9.6 Änderung der maximalen Fahrzeugzahl

Admin darf `max_vehicles` ändern.

Regeln:

- niemals unter die Anzahl bereits bestätigter Fahrzeuge reduzieren
- bei Erhöhung im Automatikmodus Warteliste in Reihenfolge automatisch bis zur neuen Kapazität nachrücken lassen
- bei Erhöhung im manuellen Modus entsprechend viele älteste Wartelisteneinträge auf `pending` setzen
- alle Änderungen serverseitig konsistent durchführen

### 9.7 Stornierung

Stornierung über kontrollierte Funktion:

```text
cancel_tour_registration(tour_id)
```

Sie muss:

- Eigentümer prüfen
- Tourstatus prüfen
- Registrierung auf `cancelled` setzen
- bei einem zuvor bestätigten Fahrzeug ggf. Wartelisten-Nachrücklogik auslösen

### 9.8 Personenzahl und Beifahrer

Bei jeder Anmeldung wird `passenger_count` erfasst.

Beispiele:

```text
0 = Fahrer allein = 1 Person
1 = Fahrer + 1 Beifahrer = 2 Personen
2 = Fahrer + 2 weitere Personen = 3 Personen
```

Es gibt für `passenger_count` zunächst kein Tourlimit.

Admin benötigt für Restaurantreservierungen insbesondere:

```text
confirmed_vehicle_count
confirmed_person_count
```

Dabei:

```text
confirmed_person_count =
SUM(1 + passenger_count)
für alle confirmed Registrierungen
```

Der User darf `passenger_count` bis einschließlich `passenger_edit_deadline_at` ändern.

Änderung über kontrollierte Funktion:

```text
update_passenger_count(tour_id, passenger_count)
```

Danach ist die Änderung für normale User gesperrt.

Admin darf den Wert weiterhin korrigieren.

### 9.9 Mögliche RPC-Ergebnisse

Mindestens:

```text
CONFIRMED
PENDING_APPROVAL
WAITLISTED
TOUR_NOT_FOUND
TOUR_NOT_OPEN
REGISTRATION_NOT_OPEN
REGISTRATION_CLOSED
ALREADY_REGISTERED
VEHICLE_DATA_INVALID
LICENSE_PLATE_REQUIRED
POWER_TOO_LOW
POWER_TOO_HIGH
DATE_OF_BIRTH_REQUIRED
DRIVER_TOO_YOUNG
PASSENGER_EDIT_DEADLINE_PASSED
UNAUTHENTICATED
```

Fehlercodes zentral typisieren und im UI in verständliche deutsche Meldungen übersetzen.

---

## 10. Sichtbarkeitsstufen von Inhalten

Die Architektur soll mindestens diese Ebenen ermöglichen:

```text
PUBLIC
MEMBER
CONFIRMED_PARTICIPANT
ADMIN
```

### PUBLIC

Mindestens sichtbar:

- Titel
- Titelbild
- Datum
- Region
- Streckenlänge
- Kurzbeschreibung
- öffentliche Beschreibung
- maximale Fahrzeugzahl
- Anzahl freier Fahrzeugplätze
- Ausgebucht-Status
- Mindestleistung, sofern gesetzt
- Maximalleistung, sofern gesetzt
- Mindestalter, sofern gesetzt
- Hinweis, ob Kennzeichen für die Anmeldung benötigt wird
- Bestätigungsart darf verständlich dargestellt werden

Nicht öffentlich:

- genauer Treffpunkt
- Kurviger-Link
- Zello-Link
- Teilnehmerfahrzeuge
- Klarnamen
- Kennzeichen

### MEMBER

Nur eingeloggte Nutzer:

- ausführlichere Informationen
- zusätzliche Hinweise
- allgemeine Mitgliederinformationen
- Anmeldeformular
- eigener Anmeldestatus

### CONFIRMED_PARTICIPANT

Nur User mit `tour_registrations.status = confirmed` für diese Tour:

- genauer Treffpunkt
- interne Ablaufdetails
- Kurviger-Link
- Zello-Link bzw. Zello-Informationen
- kurzfristige Hinweise
- Liste bestätigter mitfahrender Fahrzeuge
- Usernames der bestätigten Fahrer

### ADMIN

- vollständige Tourverwaltung
- offene Anfragen
- bestätigte Fahrzeuge
- Warteliste
- für Organisation notwendige Personenzahlen
- Kennzeichen, soweit erhoben
- private Profildaten, soweit für Administration erforderlich
- interne Notizen

Diese Regeln müssen serverseitig über RLS bzw. kontrollierte Datenbankfunktionen abgesichert sein.

Eine reine Ausblendung im Frontend ist keine Zugriffskontrolle.

---

## 11. Fahrer- und Fahrzeugliste

Bestätigte Fahrer sollen sehen können, welche Fahrzeuge bei der jeweiligen Tour mitfahren.

Nur Registrierungen mit:

```text
status = confirmed
```

dürfen in dieser Ansicht erscheinen.

Pro Fahrzeug sichtbar:

- Username
- Hersteller
- Modell
- Leistung in PS

Nicht sichtbar:

- Vorname
- Nachname
- E-Mail
- Kennzeichen
- Geburtsdatum
- private Kontaktdaten

Die eigene Zeile darf hervorgehoben werden.

### Spätere Freundesfunktion

Das Datenmodell und die UI sollen eine spätere gegenseitige Freundesfreigabe nicht unnötig blockieren.

Geplantes Prinzip (siehe §34.1 für die verbindliche Ausarbeitung):

- User A sendet User B eine Freundesanfrage.
- Solange die Anfrage `pending` ist, wird kein Klarname freigegeben.
- User B nimmt die Anfrage an.
- Die Annahme der Freundschaftsanfrage **ist** die gegenseitige Zustimmung zur Klarnamenfreigabe — es gibt keinen separaten Freigabe-Schalter und keine einseitige/gerichtete Freigabe.
- Bei `friendships.status = accepted` dürfen beide Nutzer gegenseitig Vor- und Nachnamen sehen.
- Wird die Freundschaft beendet, entfällt die Klarnamenfreigabe sofort für beide Seiten.

Diese Funktion war nicht Bestandteil des ersten MVP, ist inzwischen aber als
Phase 12 umgesetzt (Migration `20260908090000_friendships.sql`, siehe §34.1):
Tabelle `friendships` mit Request-/Accepted-Modell und eindeutiger
Paarbeziehung, RPCs `search_users_by_username`, `send_friend_request`,
`respond_friend_request`, `cancel_friend_request`, `end_friendship`,
`list_my_friendships`, sowie die Phase-12-Ausnahme in
`get_confirmed_tour_vehicles` (§8.9) und die UI unter `/profile/friends`.

#### Umsetzung: Freundschaftsanfrage direkt aus der Teilnehmerliste einer Tour

Bislang war eine Freundschaftsanfrage nur über die separate Username-Suche
unter `/profile/friends` möglich, obwohl bestätigte Teilnehmer sich in der
Fahrzeugliste einer gemeinsamen Tour (§11, `get_confirmed_tour_vehicles`)
bereits gegenseitig sehen. Migration
`20260923050000_confirmed_vehicles_friend_request.sql` ergänzt die Funktion
um `user_id` (Ziel für `send_friend_request`) und `friendship_status`
(`self` | `none` | `pending_outgoing` | `pending_incoming` | `accepted`).
Beides sind keine zusätzlichen privaten Daten im Sinne von §8.9 — `user_id`
ist eine bloße Kennung, `friendship_status` war für den Caller über
`list_my_friendships()` ohnehin bereits einsehbar.

UI (`src/features/tours/ConfirmedVehiclesList.tsx`, in `TourDetailPage`
eingebunden): ein Tap auf eine fremde Zeile öffnet zunächst nur ein
Bottom-Sheet mit den Details; erst ein zweiter, expliziter Tap auf
„Freundschaftsanfrage senden" darin löst `send_friend_request` aus. Dieser
zweistufige Ablauf ist bewusst gewählt, damit beim Scrollen der Liste nie
versehentlich eine Anfrage ausgelöst wird — ein Scroll-Swipe unterbricht den
nativen Touch/Click-Zyklus bereits vor dem ersten Tap, und selbst ein
unbeabsichtigtes Antippen einer Zeile sendet noch nichts, sondern öffnet nur
das informative Sheet (identisches Muster wie bei Mitteilungen,
`NotificationsPage`). Die eigene Zeile bleibt nicht antippbar. Bei bereits
bestehender Beziehung zeigt das Sheet den passenden Status (bereits
befreundet, Anfrage bereits gesendet, eingehende Anfrage mit Link zu
„Freunde") statt eines erneuten Sendebuttons.

---
