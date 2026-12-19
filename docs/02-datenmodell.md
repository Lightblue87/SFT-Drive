# SFT Drive — Datenmodell (§8)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 8. Datenmodell

SQL-Migrationen müssen versioniert im Repository liegen.

Empfohlener Ordner:

`supabase/migrations/`

### Wichtige Sicherheitsentscheidung: Sichtbarkeitsstufen physisch trennen

Supabase/PostgreSQL Row Level Security schützt primär **Zeilen**, nicht automatisch einzelne sensible Spalten einer Zeile.

Deshalb dürfen öffentliche und private Tourinformationen nicht einfach gemeinsam in einer öffentlich lesbaren `tours`-Zeile liegen.

Für das MVP werden die Daten nach Sichtbarkeit getrennt:

```text
tours
=> ausschließlich öffentlich lesbare Tourdaten

tour_member_details
=> nur für eingeloggte User

tour_participant_details
=> nur für bestätigte Teilnehmer der jeweiligen Tour und Admins
```

Ebenso dürfen andere bestätigte Teilnehmer niemals direkt fremde `tour_registrations` oder `profiles` lesen.

Die Fahrzeugliste für Teilnehmer wird deshalb über eine kontrollierte, datensparsame RPC ausgegeben.

---

### 8.1 profiles

Erweitert `auth.users`.

Felder mindestens:

```text
id UUID PRIMARY KEY REFERENCES auth.users(id)
username TEXT NOT NULL
first_name TEXT NOT NULL
last_name TEXT NOT NULL
date_of_birth DATE NULL
privacy_policy_accepted_at TIMESTAMPTZ NULL
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Regeln:

- `username` muss eindeutig sein.
- Eindeutigkeit des Usernames soll case-insensitive abgesichert werden.
- Klarname ist privat.
- `date_of_birth` darf `NULL` sein, solange keine Altersprüfung erforderlich ist.
- Keine Fahrzeugdaten im MVP in `profiles` speichern.
- Andere normale User dürfen diese Tabelle nicht einfach zur Suche nach Klarnamen auslesen.

Optionale spätere Felder:

```text
avatar_url TEXT
```

E-Mail nicht unnötig duplizieren, wenn sie zuverlässig über Supabase Auth verfügbar ist.

---

### 8.2 user_roles

Rollen nicht vertrauenswürdig im Client speichern.

Beispiel:

```text
user_id UUID
role TEXT
created_at TIMESTAMPTZ
```

Zulässige Rollen zunächst:

```text
user
admin
```

Unique Constraint auf `user_id + role`.

Adminrechte müssen über Datenbank/RLS geprüft werden.

Empfohlen ist eine zentrale Helper-Funktion:

```text
is_admin()
```

Sie muss sicher implementiert werden, damit keine rekursiven oder clientseitig manipulierbaren Rollenprüfungen entstehen.

Der erste Admin darf über ein dokumentiertes SQL-/Supabase-Setup gesetzt werden.

Es darf keinen öffentlich erreichbaren "Make me admin"-Mechanismus geben.

---

### 8.3 tours — PUBLIC

Diese Tabelle enthält nur Daten, die bei einer veröffentlichten Tour grundsätzlich öffentlich lesbar sein dürfen.

Mindestens:

```text
id UUID PRIMARY KEY
slug TEXT UNIQUE
title TEXT
short_description TEXT
public_description TEXT

start_date DATE
end_date DATE

meeting_at TIMESTAMPTZ NULL
planned_end_at TIMESTAMPTZ NULL

region TEXT
route_length_km NUMERIC NULL

meeting_point_public TEXT NULL

max_vehicles INTEGER

confirmation_mode TEXT

license_plate_required BOOLEAN DEFAULT FALSE
min_power_ps INTEGER NULL
max_power_ps INTEGER NULL
min_driver_age INTEGER NULL

registration_open_at TIMESTAMPTZ NULL
registration_close_at TIMESTAMPTZ NULL
passenger_edit_deadline_at TIMESTAMPTZ NULL

status TEXT

cover_image_url TEXT NULL

created_by UUID
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
published_at TIMESTAMPTZ NULL
```

`confirmation_mode`:

```text
automatic
manual
```

Mögliche Tourstatuswerte:

```text
draft
published
registration_closed
cancelled
completed
archived
```

Regeln:

- `max_vehicles > 0`
- `end_date >= start_date`
- eintägige Tour: `start_date = end_date`
- Mehrtagestour: `end_date > start_date`
- `route_length_km >= 0`, wenn gesetzt
- `min_power_ps > 0`, wenn gesetzt
- `max_power_ps >= min_power_ps`, wenn beide gesetzt sind
- `min_driver_age >= 18`, wenn gesetzt
- Draft-Touren sind öffentlich nicht sichtbar.
- Cancelled-Touren dürfen keine neuen Anmeldungen akzeptieren.
- Archived-Touren sind standardmäßig nicht in der normalen Tourübersicht sichtbar.
- Fahrzeugkapazität niemals aus einer vom Client gelieferten Zahl ableiten.
- `passenger_edit_deadline_at` darf unabhängig vom Ende des normalen Anmeldezeitraums gesetzt werden.
- Keine exakten privaten Treffpunkte, Kurviger-Links, Zello-Links oder internen Participant-Texte in dieser Tabelle speichern.

### Lebenszyklus der Tourstatus

Verbindliche Ausarbeitung, wie die einzelnen Status entstehen und was sie für
Sichtbarkeit und Anmeldung bedeuten (Migration
`20260909010000_tour_lifecycle.sql`).

Ursprünglich gab die RLS ausschließlich `status = 'published'` frei. Eine Tour
verschwand dadurch beim Statuswechsel schlagartig komplett — auch für bereits
angemeldete Teilnehmer und aus `/profile/tours`. Das war nicht gewollt.

Sichtbar für Visitor und normale User sind:

```text
published            sichtbar, Anmeldung im Anmeldefenster möglich
registration_closed  sichtbar, keine Anmeldung mehr möglich
completed            sichtbar, keine Anmeldung mehr möglich
cancelled            sichtbar bis einschließlich start_date
draft                nicht sichtbar
archived             nicht sichtbar
```

Die Regel liegt zentral in `tour_is_visible(status, start_date)` und wird von
der `tours`-Policy, der `tour_member_details`-Policy und
`get_public_tour_stats()` gemeinsam verwendet — keine dieser Stellen darf
eine eigene abweichende Statusliste führen.

Automatische Übergänge (`apply_tour_lifecycle()`, per `pg_cron` alle 15
Minuten; die Funktion ist idempotent und braucht keinen eigenen Zustand):

```text
published           -> registration_closed   sobald registration_close_at vorbei ist
published/closed    -> completed             sobald end_date vorbei ist
cancelled           -> archived              sobald start_date vorbei ist
```

`draft`, `cancelled` und `archived` werden nie automatisch überschrieben — eine
Absage bleibt eine Absage.

Weitere Regeln:

- Nach Anmeldeschluss (`registration_closed`) kann ausschließlich der Admin noch
  jemanden aufnehmen, über `admin_add_registration()`. Anmeldefenster sowie
  Leistungs- und Altersanforderungen werden dabei bewusst übergangen, die
  Fahrzeugkapazität dagegen **nicht** (§12) — ist die Tour voll, entsteht ein
  Wartelisteneintrag. Der Admin kennt die Fahrzeugdaten des Teilnehmers
  normalerweise nicht — das Admin-Formular lädt deshalb über
  `admin_get_user_vehicles()` (Migration `20260909030000_admin_user_vehicles.sql`,
  gezielte Ausnahme von der `vehicles_own`-RLS analog zu anderen
  Admin-Zugriffs-RPCs) automatisch das Standardfahrzeug des ausgewählten
  Nutzers aus dessen Garage (§34.2) vor; ohne gespeichertes Fahrzeug bleiben
  die Felder leer und müssen manuell ausgefüllt werden. Der Teilnehmer kann
  sein Fahrzeug für die Tour anschließend selbst ändern, sofern es weiterhin
  den Anforderungen entspricht.
- Eine Absage erfolgt ausschließlich manuell über `admin_cancel_tour()` und ist
  im Statusfeld des Tourformulars deshalb nicht direkt wählbar. Die RPC
  benachrichtigt alle Registrierungen mit `confirmed`, `pending` oder
  `waitlisted` über die bestehende Notification-Infrastruktur (Typ
  `TOUR_CANCELLED`); der zusätzliche Web-Push wird wie überall vom Client über
  `send-push` ausgelöst (§27.16). `send-push` akzeptiert dafür ein optionales
  `statuses`-Feld (Standard weiterhin nur `confirmed`, §27.11) — eine Absage
  ist die begründete Ausnahme, weil auch `pending` und `waitlisted` betroffen
  sind.
- Eine abgesagte Tour wird nach ihrem Starttag archiviert und damit aus allen
  normalen Ansichten entfernt. Sie wird bewusst **nicht** gelöscht: das wäre
  nicht umkehrbar und würde §23.14 verletzen.
- Das UI leitet den tatsächlichen Anmeldezustand zusätzlich aus den Zeitstempeln
  ab (`registrationPhase()` in `src/utils/tourStatus.ts`), damit zwischen
  Anmeldeschluss und dem nächsten Joblauf kein Anmeldeformular angeboten wird,
  das die RPC anschließend ablehnt. Die verbindliche Prüfung bleibt
  serverseitig in `register_for_tour` (§9.2).

### Umsetzungsentscheidung: Slug ist kein Admin-Eingabefeld

`slug` ist rein intern (URL-Baustein) und wird serverseitig automatisch aus Titel und
Startdatum abgeleitet (`slugify(Titel) + "-" + start_date`), nicht manuell im
Admin-Formular eingegeben. Grund: Admins mussten das Konzept "Slug" sonst erst
verstehen, obwohl es keine fachliche Entscheidung ist.

- Bei bestehenden Touren bleibt der einmal vergebene Slug beim Bearbeiten unangetastet,
  damit sich eine bereits geteilte URL nicht unter der Hand verschiebt.
- Eine seltene Kollision (identischer Titel + Datum) wird beim Anlegen serverseitig
  automatisch durch einen angehängten numerischen Suffix aufgelöst, ohne den Admin
  damit zu behelligen.

---

### 8.4 tour_member_details — MEMBER

Nur für eingeloggte User.

Mindestens:

```text
tour_id UUID PRIMARY KEY REFERENCES tours(id)
member_description TEXT NULL
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

RLS:

- normale eingeloggte User dürfen Member-Daten veröffentlichter Touren lesen
- Admins dürfen alle lesen und ändern
- Visitor darf nichts lesen

---

### 8.5 tour_participant_details — CONFIRMED PARTICIPANT

Nur für bestätigte Teilnehmer der jeweiligen Tour und Admins.

Mindestens:

```text
tour_id UUID PRIMARY KEY REFERENCES tours(id)
participant_description TEXT NULL
meeting_point_private TEXT NULL
kurviger_url TEXT NULL
zello_url TEXT NULL
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

RLS:

Ein normaler User darf eine Zeile nur lesen, wenn eine zugehörige Registrierung existiert mit:

```text
tour_registrations.user_id = auth.uid()
AND
tour_registrations.tour_id = tour_participant_details.tour_id
AND
tour_registrations.status = 'confirmed'
```

Admins dürfen alle lesen und ändern.

`pending`, `waitlisted`, `cancelled` und `rejected` erhalten keinen Zugriff.

---

### 8.6 tour_stages — spätere Mehrtagestour-Erweiterung

Nicht zwingend im ersten MVP vollständig nutzen, aber das Datenmodell darf diese Erweiterung nicht verbauen.

Mehrtagestouren können später mehrere Tagesetappen besitzen.

Mögliche Tabelle:

```text
id UUID PRIMARY KEY
tour_id UUID REFERENCES tours(id)
stage_date DATE
stage_number INTEGER
title TEXT
description TEXT NULL
route_length_km NUMERIC NULL
kurviger_url TEXT NULL
meeting_point_private TEXT NULL
start_time TIME NULL
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Regeln:

- mehrere Etappen pro Tour möglich
- Reihenfolge über `stage_number`
- `stage_date` muss innerhalb `start_date` bis `end_date` der Tour liegen
- Etappeninformationen sind standardmäßig Participant-Inhalte
- Kurviger kann dadurch später je Tagesetappe separat hinterlegt werden
- im MVP darf weiterhin ein einzelner Haupt-Kurviger-Link auf Tour-Ebene verwendet werden

---

### 8.7 tour_registrations

Eine Registrierung entspricht genau einem Fahrzeug.

Mindestens:

```text
id UUID PRIMARY KEY
tour_id UUID REFERENCES tours(id)
user_id UUID REFERENCES auth.users(id)

status TEXT

vehicle_manufacturer TEXT
vehicle_model TEXT
vehicle_power_ps INTEGER
license_plate TEXT NULL

passenger_count INTEGER DEFAULT 0

registered_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
confirmed_at TIMESTAMPTZ NULL
confirmed_by UUID NULL
waitlisted_at TIMESTAMPTZ NULL
cancelled_at TIMESTAMPTZ NULL
rejected_at TIMESTAMPTZ NULL
rejected_by UUID NULL
rejection_reason TEXT NULL
```

Status:

```text
pending
confirmed
waitlisted
cancelled
rejected
```

Regeln:

- ein User besitzt pro Tour maximal eine Registrierungszeile
- Wiederanmeldung nach Stornierung erfolgt kontrolliert über RPC und reaktiviert bzw. aktualisiert den Datensatz
- `vehicle_manufacturer` ist Pflicht
- `vehicle_model` ist Pflicht
- `vehicle_power_ps > 0`
- `passenger_count >= 0`
- Kennzeichen ist nur Pflicht, wenn `tours.license_plate_required = TRUE`
- Personenzahl pro Fahrzeug wird berechnet als `1 + passenger_count`
- `passenger_count` beeinflusst niemals die Fahrzeugkapazität
- Wartelistenposition wird nicht als frei editierbare Zahl gespeichert
- Wartelistenreihenfolge wird deterministisch aus Zeitstempeln und ID ermittelt
- Fremdschlüssel und sinnvolle Constraints verwenden
- bei Accountlöschung Datenschutz und notwendige Historie sauber behandeln

RLS:

- User darf ausschließlich die eigene Registrierung direkt lesen
- User darf fremde Registrierungen nicht direkt lesen
- User darf sicherheitskritische Statusfelder nicht direkt setzen
- Admin darf Registrierungen verwalten
- Anlegen, Bestätigen, Stornieren und Nachrücken bevorzugt ausschließlich über kontrollierte RPCs

---

### 8.8 Persönliches Tourenarchiv

Für das persönliche Tourenarchiv ist keine separate Archivkopie zwingend erforderlich, solange die historischen Registrierungsdaten zuverlässig erhalten bleiben.

Bevorzugte Ableitung:

```text
tour_registrations.user_id = auth.uid()
AND
tour_registrations.status = 'confirmed'
AND
tours.end_date < current_date
```

Zusätzlich darf für abgeschlossene Touren bevorzugt gelten:

```text
tours.status IN ('completed', 'archived')
```

Wichtig:

Die bei der Anmeldung gespeicherten Fahrzeugdaten in `tour_registrations` sind ein historischer Snapshot und dürfen nach Abschluss der Tour nicht automatisch aus später geänderten Profildaten überschrieben werden.

Für das Archiv können mindestens folgende Felder ausgegeben werden:

```text
tour_id
tour_slug
tour_title
cover_image_url
start_date
end_date
region
route_length_km
vehicle_manufacturer
vehicle_model
vehicle_power_ps
passenger_count
```

Zugriff:

- User darf ausschließlich das eigene Archiv lesen
- Admin darf historische Teilnahmen im notwendigen Umfang sehen
- andere User erhalten keinen Zugriff
- öffentliche Besucher erhalten keinen Zugriff

Empfohlen ist eine sichere View oder RPC:

```text
get_my_tour_archive()
```

Die Funktion verwendet immer `auth.uid()` und akzeptiert keine fremde `user_id` als Berechtigungsnachweis.

Sortierung:

```text
end_date DESC
```

Für Mehrtagestouren wird der vollständige Zeitraum ausgegeben.

Eine Tour erscheint im persönlichen Archiv erst, wenn sie in der Vergangenheit liegt.

Optional kann später zwischen:

```text
bestätigt
tatsächlich eingecheckt / teilgenommen
```

unterschieden werden, falls ein Check-in-System eingeführt wird.

Bis dahin bedeutet eine historische `confirmed` Registrierung fachlich:

```text
Teilnahme im persönlichen Archiv
```

---

### 8.9 Sichere Teilnehmer-Fahrzeugliste

Bestätigte Fahrer sollen sehen können, welche Fahrzeuge mitfahren, aber keine privaten Registrierungsfelder.

Deshalb keine breite SELECT-Policy auf `tour_registrations` einführen.

Stattdessen kontrollierte RPC, beispielsweise:

```text
get_confirmed_tour_vehicles(tour_id)
```

Die Funktion darf nur Daten zurückgeben wie:

```text
registration_id
username
vehicle_manufacturer
vehicle_model
vehicle_power_ps
is_self
```

Sie darf insbesondere **nicht** zurückgeben:

```text
first_name
last_name
email
license_plate
date_of_birth
passenger_count
```

Vor Ausgabe muss serverseitig geprüft werden:

```text
Caller ist Admin
ODER
Caller besitzt für diese Tour status = confirmed
```

**Phase-12-Ausnahme (§34.1):** Besteht zwischen dem Caller und dem
betreffenden Teilnehmer eine akzeptierte Freundschaft (`friendships.status
= 'accepted'`), darf die Funktion für genau diesen Teilnehmer zusätzlich
`first_name`/`last_name` ausgeben. Ohne akzeptierte Freundschaft bleibt die
Ausgabe wie oben beschrieben — `first_name`/`last_name` werden weiterhin
nicht ausgegeben. Bis Phase 12 implementiert ist, gibt die Funktion keine
Klarnamen aus.

---

### 8.10 Öffentliche Kapazitätsdaten

Visitor sollen freie Plätze sehen können, ohne Zugriff auf `tour_registrations` zu erhalten.

Dafür eine sichere View oder RPC verwenden, z. B.:

```text
get_public_tour_stats(tour_id)
```

Erlaubte Rückgabe:

```text
max_vehicles
confirmed_vehicles
free_vehicle_slots
is_full
```

Keine User-IDs oder sonstigen Teilnehmerdaten ausgeben.

---

### 8.11 Keine globale Fahrzeugtabelle im MVP

Viele Benutzer besitzen mehrere Fahrzeuge.

Trotzdem soll im ersten MVP bewusst noch keine globale Fahrzeuggarage eingeführt werden.

Grund:

Das konkrete Fahrzeug ist für die jeweilige Ausfahrt relevant.

Deshalb werden Hersteller, Modell, Leistung und optional Kennzeichen als Snapshot direkt in `tour_registrations` gespeichert.

Später kann optional eine Tabelle wie `vehicles` ergänzt werden, aus der ein User bei der Anmeldung auswählen kann.

---

### 8.12 Regeln für SECURITY DEFINER Funktionen

Falls RPC-Funktionen mit `SECURITY DEFINER` umgesetzt werden:

- nur einsetzen, wenn fachlich erforderlich
- `search_path` sicher festlegen
- Tabellen möglichst schemaqualifiziert referenzieren
- Berechtigungen explizit vergeben
- Funktionsparameter niemals als Beweis für die User-ID akzeptieren
- User immer über `auth.uid()` bestimmen
- Eingaben serverseitig validieren
- Funktion darf nur exakt benötigte Daten zurückgeben
- keine generischen Admin-Bypass-Funktionen bauen
- Rechte und Ownership in Migrationen dokumentieren

**Praxis-Falle bei `RETURN QUERY` mit `RETURNS TABLE`:** Anders als ein normales
`SELECT` verlangt `RETURN QUERY` in PL/pgSQL eine exakte Typübereinstimmung mit der
deklarierten Rückgabesignatur, ohne automatischen Cast. `auth.users.email` ist in
Supabase intern `character varying(255)`, nicht `text` — eine Spalte wie `u.email` muss
deshalb explizit als `u.email::text` ausgegeben werden, sonst schlägt die Funktion erst
zur Laufzeit mit `structure of query does not match function result type` fehl, obwohl
die Migration selbst fehlerfrei durchläuft (siehe `admin_list_users()`,
20260907082300). Beim Schreiben neuer `SECURITY DEFINER`-Funktionen mit
`RETURNS TABLE` auf Spalten aus `auth.users` oder anderen nicht selbst definierten
Tabellen deshalb vorsorglich explizit casten.

**Praxis-Falle: `service_role` braucht trotz `BYPASSRLS` explizite Tabellen-GRANTs.**
Edge Functions, die sich mit dem Service-Role-Key authentifizieren und dann per
`adminClient.from(...)` (PostgREST) **direkt** auf eine Tabelle zugreifen — statt über
eine `SECURITY DEFINER`-RPC, deren Owner-Rechte davon unberührt bleiben —, brauchen dafür
ein eigenes `grant ... to service_role`. Die `BYPASSRLS`-Eigenschaft der Rolle umgeht nur
RLS-*Policies*, nicht die normale PostgreSQL-Tabellenberechtigungsprüfung; ohne GRANT
schlägt der Zugriff mit `permission denied for table ...` fehl. Alle bisherigen
Migrationen haben konsequent nur `authenticated`/`anon` berechtigt, nie `service_role` —
dadurch lieferten die direkten Abfragen in `send-push` (`tour_registrations`,
`push_subscriptions`), `restaurant-order-notifications`
(`restaurant_stop_settings`, `tour_registrations`, `meal_orders`, `notifications`,
`tour_stops`, `tours`) und `tour-interest-notifications` (`tour_interests`, `tours`,
`notifications`, `push_subscriptions`) seit jeher leere Ergebnisse bzw. Fehler, ohne dass
dies auffiel: §27.16 verlangt ausdrücklich, dass ein Push-Fehlschlag die App-Nutzung
nicht blockiert, wodurch der Fehler bis zur gezielten Fehlersuche am 23.09.2026 nirgends
sichtbar gemeldet wurde (behoben in Migration
`20260923000000_grant_service_role_notification_tables.sql`, mit den jeweils
tatsächlich genutzten Operationen je Tabelle statt eines generischen Vollzugriffs, §8.12).
Bei jeder neuen Edge Function mit direktem `service_role`-Tabellenzugriff dieses GRANT von
Anfang an in derselben Migration mit ergänzen.

---
