# SFT Drive — MVP-Umfang, Restaurant-Stopps, Essensvorbestellung, Notifications (§26–§27)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 26. MVP Umfang

Die Phasen 1–8 sind umgesetzt. Die folgende Auflistung bleibt als Architektur- und Regression-Referenz bestehen.

### Phase 1 — Projektbasis

- GitHub Repository vorbereiten
- React + TypeScript + Vite
- zentrale Routing-Konfiguration
- Public Routes
- Auth Routes
- User Routes
- Admin Routes
- Route Guards
- Return-to-Login-Flow
- Styling
- PWA-Grundkonfiguration
- SFT Drive App-Name und Metadaten
- Branding-Grundlagen
- Splash-/Loading-Screen
- Cloudflare-Pages-kompatibler Build
- `.env.example`
- README

### Phase 2 — Supabase

- Supabase Projekt
- Auth konfigurieren
- Datenbankmigrationen
- Profiles
- Roles
- Public Tours
- Member Details
- Confirmed Participant Details
- Registrations
- RLS
- Admin-Helper-Funktion
- Public Stats RPC/View
- Sanitized Participant Vehicle RPC

### Phase 3 — Auth

- Registrierung
- E-Mail-Bestätigung
- Login
- Logout
- Passwort vergessen
- Session Handling
- Protected Routes

### Phase 4 — Public Tour UI

- Startseite
- Monatskalender
- Monatsnavigation
- Eventtage markieren
- Mehrtagestour-Balken
- Monatswechsel bei Mehrtagestouren
- Tagesfilter
- laufende Touren priorisieren
- Hero-Kachel und kompakte Tourzeilen
- Tour-Coverbilder
- freie Plätze direkt auf Kacheln
- Tourdetail
- Public Content

### Phase 5 — Tourregistrierung

- fahrzeugbezogene Anmeldung
- Hersteller / Modell / Leistung
- optionale bzw. verpflichtende Kennzeichenerfassung je Tour
- sichere RPC-Anmeldung
- automatische oder manuelle Bestätigung
- atomare Fahrzeug-Kapazitätsprüfung
- Warteliste
- Nachrücklogik
- Statusanzeige
- Beifahrer-/Personenzahl
- Änderungsdeadline für Personenzahl
- Stornierung
- eigene Anmeldungen
- persönliches Tourenarchiv

### Phase 6 — Admin

- Admin Route
- Tour erstellen
- Tour bearbeiten
- veröffentlichen
- absagen
- maximale Fahrzeugzahl
- Mindest-/Maximalleistung
- Mindestalter
- automatische/manuelle Bestätigung
- Kennzeichenpflicht
- Kurviger-Link
- Zello-Link
- Pending/Confirmed/Waitlist Verwaltung
- Restaurant-Personenzahl

### Phase 7 — PWA & Qualität

- Manifest
- Service Worker
- Icons
- Offline-Fallback
- mobile QA
- Build Test
- RLS-Tests
- paralleler Registration-/Capacity-Test
- Wartelisten-Nachrücktest
- Security Review

### Phase 8 — Deployment

- GitHub Push
- Cloudflare Pages verbinden
- Environment Variables konfigurieren
- Supabase Redirect URLs konfigurieren
- Production Test

### Aktueller Deployment-Stand

Dokumentiert den tatsächlich eingerichteten Stand, damit er nicht aus Chat-Verläufen
rekonstruiert werden muss.

- **Supabase-Projekt:** `spbbypvgjqjkpuskigau`, Region Irland (`eu-west-1`, EU-Datenhaltung).
- **Cloudflare Pages:** Projekt `sft-drive`, Production Branch `main`, Build-Kommando
  `npm run build`, Output-Verzeichnis `dist`, live unter `https://sft-drive.pages.dev`.
- Umgebungsvariablen (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) sind in Cloudflare
  Pages für Production **und** Preview gesetzt.
- Supabase Auth → URL Configuration: Site URL und Redirect URLs
  (`https://sft-drive.pages.dev/**`) sind auf die Cloudflare-Pages-Domain gesetzt, damit
  Bestätigungs-/Passwort-Reset-Links korrekt zurückführen.
- Migrationen werden mangels direktem DB-Zugriff aus der Entwicklungsumgebung heraus
  manuell im Supabase SQL Editor in Dateiname-Reihenfolge eingespielt (siehe
  `supabase/migrations/`), nicht automatisiert per CLI.
- Erster Admin wurde über Dashboard → Authentication → Users → Add user (ohne
  Metadaten, siehe defensiver `handle_new_user()`-Trigger) angelegt und per
  `insert into public.user_roles ...` zum Admin gemacht.
- Alle fünf Functions sind seit dem 09.09.2026 deployed. Zuvor fehlten
  `send-push`, `delete-account` und `restaurant-order-notifications` über
  längere Zeit unbemerkt im Dashboard, obwohl sie im Repository lagen — mit der
  Folge, dass Web-Push nirgends zugestellt wurde und die Kontolöschung im
  Profil fehlschlug. Diese Liste ist deshalb bei Zweifeln gegen das Dashboard
  abzugleichen, nicht blind zu glauben: das Repository allein sagt nichts
  darüber aus, was tatsächlich läuft.
- Fünf Supabase Edge Functions sind im Einsatz (Dashboard → Edge Functions,
  manuell deployed, kein CI/CD dafür): `delete-account` (vollständige
  Auth-Kontolöschung, §7), `send-push` (Web-Push-Zustellung, §27),
  `admin-manage-user` (Sperren/Entsperren/Löschen fremder Konten aus
  `/admin/users`, §21.3/§27.20), `restaurant-order-notifications`
  (zeitgesteuerte Restaurant-Bestell-Pushes über `pg_cron`, §27.10/§27.20) und
  `tour-interest-notifications` (zeitgesteuerte Anmeldeöffnungs-Pushes für
  Vormerkungen über `pg_cron`, §35.3). Für `send-push`,
  `restaurant-order-notifications` und `tour-interest-notifications` sind
  zusätzlich drei projektweite Edge-Function-Secrets gesetzt:
  `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`. Der öffentliche
  VAPID-Schlüssel liegt zusätzlich als `VITE_VAPID_PUBLIC_KEY` in den
  Cloudflare-Pages-Umgebungsvariablen (Production und Preview). `send-push`
  kann zusätzlich optional per `BREVO_API_KEY`/`BREVO_SENDER_EMAIL`/
  `BREVO_SENDER_NAME` E-Mails versenden (§27.22) — ohne diese drei Secrets
  bleibt der E-Mail-Kanal deaktiviert, der bestehende Push-Versand ist davon
  unabhängig. Für
  `restaurant-order-notifications` und `tour-interest-notifications` ist
  zusätzlich je ein per `pg_cron`/`pg_net`/Supabase Vault eingerichteter
  15-Minuten-Job nötig (Setup-Anleitung als Kommentar am Anfang der jeweiligen
  Function selbst dokumentiert, nicht als Migration, da er den echten
  Service-Role-Key enthält) — beide Jobs nutzen dasselbe bereits in Vault
  abgelegte `service_role_key`-Secret, es muss nicht doppelt angelegt werden.
- Edge Functions in diesem Projekt werden ausschließlich über "Deploy a new
  function" mit korrektem Namen von Anfang an angelegt. Ein nachträgliches
  Umbenennen über Dashboard → Settings → Name ändert nur die Anzeige, nicht
  den tatsächlichen Slug/die aufgerufene URL — bei falschem Namen die Function
  löschen und mit dem korrekten Namen neu anlegen, nicht umbenennen.
- Bei `SECURITY DEFINER`-Funktionen mit `RETURNS TABLE`, die Spalten aus
  `auth.users` ausgeben (z. B. `email`), diese explizit auf `text` casten
  (`u.email::text`) — siehe §8.12 "Praxis-Falle bei `RETURN QUERY`".
- Der `pg_cron`-Job für den Tour-Lebenszyklus (§8.3) wird abweichend davon
  direkt in der Migration `20260909010000_tour_lifecycle.sql` angelegt: er ruft
  reines SQL auf, keine Edge Function, und braucht deshalb keinen
  Service-Role-Key. Nach dem Einspielen dieser Migration muss zusätzlich die
  Edge Function `send-push` neu deployed werden — sie hat ein neues optionales
  `statuses`-Feld für die Tourabsage bekommen.
- Der PWA-Build läuft seit Phase 9 über vite-plugin-pwas `injectManifest`-
  Strategie mit eigenem Service Worker (`src/sw.ts`), nicht mehr über
  `generateSW` — nötig für die `push`/`notificationclick`-Handler von Web
  Push. Precaching- und Navigate-Fallback-Verhalten sind dort nachgebaut,
  siehe die Kommentare in `vite.config.ts` und `src/sw.ts`.

---

## 27. Restaurant-Stopps, Essensvorbestellung und Notifications

Restaurant-Stopps sind eine wichtige organisatorische Erweiterung für SFT Drive und müssen für eintägige sowie mehrtägige Touren funktionieren.

Die Funktion verwendet die bestehende bestätigte `tour_registration` als Teilnehmerbasis und darf die Touranmeldung nicht duplizieren.

### 27.1 Grundprinzip

Ein Admin kann innerhalb einer Tour einen Restaurant-Stopp anlegen.

Bestätigte Teilnehmer können innerhalb einer definierten Frist Essen für die Personen ihres eigenen Fahrzeugs vorbestellen.

Der Admin erhält eine aggregierte Gesamtbestellung und eine fahrzeugbezogene Detailansicht.

Die Anzahl bestellter Gerichte beeinflusst niemals das Fahrzeuglimit der Tour.

### 27.2 Allgemeine Tour-Stopps

Empfohlene Tabelle:

```text
tour_stops
```

Mindestens:

```text
id UUID PRIMARY KEY
tour_id UUID REFERENCES tours(id)
stage_id UUID NULL
type TEXT
title TEXT
description TEXT NULL
location_name TEXT NULL
address TEXT NULL
starts_at TIMESTAMPTZ NULL
sort_order INTEGER
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Mögliche `type` Werte:

```text
restaurant
meeting
fuel
break
hotel
viewpoint
other
```

Regeln:

- ein Tour-Stopp gehört genau zu einer Tour
- bei Mehrtagestouren kann er optional einer Tagesetappe zugeordnet werden
- private Stopps sind nur bestätigten Teilnehmern bzw. Admins sichtbar
- Restaurant-Stopps können zusätzliche Bestellfunktionen erhalten

### 27.3 Restaurant-Konfiguration

```text
restaurant_stop_settings
```

Mindestens:

```text
tour_stop_id UUID PRIMARY KEY REFERENCES tour_stops(id)
ordering_enabled BOOLEAN DEFAULT FALSE
ordering_open_at TIMESTAMPTZ NULL
ordering_deadline_at TIMESTAMPTZ NULL
restaurant_note TEXT NULL
push_sent_at TIMESTAMPTZ NULL
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Regeln:

- Reservierungsdaten gehören zum Restaurant-Stopp und umfassen mindestens
  Restaurantname, Adresse/Ort, Reservierungsdatum und -zeit, geplante
  Personenzahl, optionalen Kontakt, Reservierungsstatus/-hinweis und Notiz,
- Essensbestellung pro Restaurant-Stopp aktivierbar
- Bestellfenster mit Start und Frist durch Admin
- nach Fristende keine Änderung mehr durch normale User
- Admin darf weiterhin organisatorische Korrekturen vornehmen

### 27.4 Speisekarte

```text
menu_items
```

Mindestens:

```text
id UUID PRIMARY KEY
restaurant_stop_id UUID REFERENCES tour_stops(id)
name TEXT
description TEXT NULL
price NUMERIC NULL
is_available BOOLEAN DEFAULT TRUE
is_vegetarian BOOLEAN DEFAULT FALSE
is_vegan BOOLEAN DEFAULT FALSE
allergen_info TEXT NULL
sort_order INTEGER
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Regeln:

- nur verfügbare Gerichte anzeigen
- Preis optional
- Beschreibung optional
- Allergene optional
- vegetarisch und vegan als getrennte, sichtbare Merkmale pflegen
- Menüpositionen sortierbar
- Gerichte in der Admin-App mit möglichst wenig Eingabeschritten anlegen und
  duplizieren können; beim Duplizieren entsteht eine eigenständige
  Menüposition, deren Name, Preis und Merkmale vor dem Speichern angepasst
  werden können
- bereits bestellte Menüpositionen nicht unkontrolliert löschen

### 27.5 Bestellung pro Touranmeldung

```text
meal_orders
```

Mindestens:

```text
id UUID PRIMARY KEY
restaurant_stop_id UUID REFERENCES tour_stops(id)
registration_id UUID REFERENCES tour_registrations(id)
status TEXT
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
submitted_at TIMESTAMPTZ NULL
```

Status:

```text
draft
submitted
cancelled
```

Pro `restaurant_stop_id + registration_id` darf nur eine aktive Bestellung existieren.

### 27.6 Bestellpositionen

```text
meal_order_items
```

Mindestens:

```text
id UUID PRIMARY KEY
meal_order_id UUID REFERENCES meal_orders(id)
menu_item_id UUID REFERENCES menu_items(id)
quantity INTEGER
note TEXT NULL
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Regeln:

- `quantity > 0`
- Notiz optional, z. B. `ohne Zwiebeln`
- nur Positionen der eigenen Bestellung bearbeitbar
- nach Deadline für normale User schreibgeschützt

### 27.7 Personenanzahl und Gerichte

Gesamtpersonen im Fahrzeug:

```text
1 + passenger_count
```

Die App darf die Gerichtsanzahl mit der Personenzahl vergleichen, aber nicht hart begrenzen.

Beispielhinweis:

```text
Du hast 3 Personen für diese Tour angegeben, aber aktuell 2 Gerichte ausgewählt.
```

Der User darf trotzdem absenden.

### 27.8 Teilnehmer-UX

Nur bestätigte Teilnehmer dürfen bestellen:

```text
tour_registrations.status = 'confirmed'
```

Beispiel:

```text
Mittagessen – Berggasthof
12:30 Uhr

Bestellung möglich bis:
Donnerstag, 18:00 Uhr
```

CTA:

```text
Essen auswählen
```

Bis zur Deadline:

```text
Bestellung ändern
```

Danach:

```text
Bestellung geschlossen
```

Die PWA zeigt die Speisekarte als schnell bedienbare Auswahlliste. Pro
Gericht sind Name, optional Beschreibung, Allergene, vegetarisch/vegan und
der Einzelpreis sichtbar. Der Teilnehmer ändert die Menge direkt in der
Liste; pro Position werden Menge und Zwischensumme, für die gesamte
Bestellung die Gesamtsumme angezeigt. Fehlt ein Preis, darf keine erfundene
Summe erscheinen; die UI kennzeichnet stattdessen, dass die Gesamtsumme nur
die bepreisten Positionen umfasst oder nicht vollständig berechenbar ist.

### 27.9 Admin-Auswertung

Beispiel:

```text
Restaurant: Berggasthof

12 × Schnitzel
7 × Burger
4 × Veggie Bowl

Gesamt: 23 Gerichte
Bestätigte Personen der Tour: 27
```

Zusätzlich fahrzeugbezogene Detailansicht:

```text
S4shadow
Audi S4
3 Personen

2 × Schnitzel
1 × Burger
```

Später optional:

- CSV Export
- PDF Export
- druckbare Bestellübersicht

### 27.10 Notification-Infrastruktur

SFT Drive besitzt eine allgemeine Notification-Infrastruktur.

Mögliche Typen:

```text
RESTAURANT_ORDER_OPEN
RESTAURANT_ORDER_REMINDER
MEETING_POINT_CHANGED
TOUR_UPDATE
DEPARTURE_REMINDER
WEATHER_WARNING
ADMIN_MESSAGE
NEW_TOUR_IN_REGION
TOUR_CANCELLED
```

Die Infrastruktur ist bewusst nicht ausschließlich für Restaurants gebaut.

### 27.11 Push-Empfänger

Restaurant-Push standardmäßig nur an bestätigte Teilnehmer der jeweiligen Tour.

Nicht senden an:

```text
Visitor
pending
waitlisted
rejected
cancelled
```

### 27.12 Push-Inhalt und Deep Link

Beispiel:

```text
Mittagessen für die Harz Tour

Bitte wähle dein Essen bis Donnerstag, 18:00 Uhr.
```

Tap öffnet:

```text
/tours/:slug
```

oder gezielt:

```text
/tours/:slug/stops/:stopId/order
```

### 27.13 In-App Notification Center

Push darf nie der einzige Informationskanal sein.

Jede wichtige Push-Mitteilung wird zusätzlich in der App gespeichert.

Route:

```text
/notifications
```

Beispiel:

```text
Mitteilungen

● Essensbestellung geöffnet
  Dolomiten Tour · Tag 2

● Treffpunkt geändert
  Harz Tour
```

Im Header darf eine Glocke mit Badge erscheinen.

### 27.14 Notifications-Datenmodell

```text
notifications
```

Mindestens:

```text
id UUID PRIMARY KEY
user_id UUID REFERENCES auth.users(id)
tour_id UUID NULL REFERENCES tours(id)
type TEXT
title TEXT
body TEXT
target_path TEXT NULL
created_at TIMESTAMPTZ
read_at TIMESTAMPTZ NULL
```

Regeln:

- User sieht nur eigene Notifications
- User markiert nur eigene Notifications als gelesen
- keine unnötig privaten Daten in Notification-Inhalten

### 27.15 Push Subscriptions

```text
push_subscriptions
```

Mindestens:

```text
id UUID PRIMARY KEY
user_id UUID REFERENCES auth.users(id)
endpoint TEXT
p256dh TEXT
auth TEXT
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
last_used_at TIMESTAMPTZ NULL
```

Regeln:

- mehrere Geräte pro User möglich
- User verwaltet nur eigene Subscription
- ungültige Subscriptions entfernbar
- Push ist nie Voraussetzung für die App-Nutzung

### 27.16 PWA-Verhalten

- Permission erst nach klarer User-Aktion anfragen
- keine Push-Abfrage beim ersten Appstart
- Nutzen vorab erklären
- Ablehnung muss möglich sein
- App bleibt vollständig nutzbar
- Notification Center bleibt verfügbar

### 27.17 Security und RLS

Mindestens:

- nur bestätigte Teilnehmer dürfen für die eigene Registrierung bestellen
- fremde Bestellungen nicht les- oder änderbar
- Admin darf Bestellungen seiner Touren sehen
- Bestellfrist serverseitig prüfen
- Menüverfügbarkeit serverseitig prüfen
- User-ID nie als unsicheren Berechtigungsnachweis aus Clientparametern akzeptieren
- Push-Empfänger serverseitig aus Tourregistrierungen ableiten
- Notification-Zugriff über `auth.uid()` absichern

### 27.18 Entwicklungsphasen

Die ursprünglich nach dem Kern-MVP geplanten Phasen 9–11 sind inzwischen umgesetzt. Die folgende Reihenfolge bleibt als Architektur- und Historienreferenz bestehen.

```text
Phase 9 — Notifications
Phase 10 — Tour Stops
Phase 11 — Restaurant Ordering
```

#### Phase 9 — Notifications

- In-App Notification Center
- Read/Unread
- Deep Links
- Push Subscription
- Web Push
- Admin Notification Trigger
- Security / RLS

#### Phase 10 — Tour Stops

- generische Stopps
- Restaurant
- Meeting
- Fuel
- Break
- Hotel
- Zuordnung zu Tagesetappen
- Sichtbarkeitsregeln

#### Phase 11 — Restaurant Ordering

- Restaurant-Konfiguration
- Speisekarte
- Bestellfrist
- Bestellung pro Tourregistrierung
- Mengen und Notizen
- Admin-Gesamtauswertung
- fahrzeugbezogene Detailansicht
- Push bei Öffnung
- Reminder Push

### 27.19 Definition of Done Restaurant / Notifications

Die Erweiterung gilt erst als fertig, wenn:

1. Admin Restaurant-Stopp anlegen kann
2. Speisekarte anlegbar und sortierbar ist
3. Bestellfrist gesetzt werden kann
4. nur bestätigte Teilnehmer bestellen können
5. Teilnehmer nur für eigene Tourregistrierung bestellen
6. Änderungen bis zur Deadline möglich sind
7. nach Deadline normale User nicht mehr ändern
8. Admin weiterhin korrigieren kann
9. Gerichtsanzahl nicht hart an Personenzahl gebunden ist
10. bei Abweichung ein Hinweis erscheint
11. Admin eine aggregierte Gesamtbestellung sieht
12. Admin fahrzeugbezogene Bestellungen sieht
13. Push nur an relevante bestätigte Teilnehmer geht
14. Push-Tap einen Deep Link öffnet
15. wichtige Pushes zusätzlich im Notification Center vorhanden sind
16. User nur eigene Notifications sieht
17. Push ablehnbar ist
18. mehrere Geräte pro User möglich sind
19. RLS und Deadline serverseitig getestet sind
20. bestehende Tour-, Auth- und Registrierungsfunktionen unverändert weiter funktionieren

### 27.20 Umsetzungsstand

Phase 9, 10 und 11 sind umgesetzt (Migrationen `20260907081600` bis
`20260907082000`, jeweils lokal gegen eine echte, nicht-privilegierte
Postgres-Rolle auf RLS getestet, nicht nur als Superuser).

**Phase 9 — Notifications:** vollständig, inklusive echter Web-Push-Zustellung
(eigener Service Worker per `injectManifest`-Strategie statt `generateSW`,
VAPID-Schlüsselpaar, Supabase Edge Function `send-push`). Zusätzlich zur
ursprünglichen Spezifikation umgesetzt:

- Regionsbasierte Benachrichtigungspräferenzen (`notification_preferences`,
  Chip-Auswahl in `/profile`): User werden automatisch per DB-Trigger
  benachrichtigt, sobald eine Tour in einer abonnierten Region veröffentlicht
  wird (Typ `NEW_TOUR_IN_REGION`).
- Admin-Broadcast an alle Nutzer (`admin_send_broadcast_notification`),
  zusätzlich zur tourbezogenen Mitteilung — beides zentral über
  `/admin/notifications` auslösbar, nicht mehr in die Teilnehmerverwaltung
  einer einzelnen Tour verschachtelt.
- Swipe-to-delete für einzelne Mitteilungen (`delete_notification`-RPC).

**Phase 10 — Tour Stops:** vollständig (`tour_stops`, Admin-Verwaltung unter
`/admin/tours/:id/stops`, Anzeige für bestätigte Teilnehmer auf der
Tourdetailseite). Zuordnung zu Tagesetappen (`stage_id`) ist im Datenmodell
vorbereitet, im MVP-UI aber noch ungenutzt (§8.6 gilt unverändert).

**Phase 11 — Restaurant Ordering:** vollständig, inklusive der automatischen
Pushes (`restaurant_stop_settings`, `menu_items`, `meal_orders`,
`meal_order_items`, `submit_meal_order`/`admin_update_meal_order`-RPCs,
Admin-Auswertung unter `/admin/tours/:id/stops/:stopId`, Bestellformular auf
der Tourdetailseite). `RESTAURANT_ORDER_OPEN` (sobald das Bestellfenster
öffnet) und `RESTAURANT_ORDER_REMINDER` (24 Stunden vor Fristablauf, nur an
Teilnehmer ohne bereits eingereichte Bestellung) laufen über eine eigene
Edge Function `restaurant-order-notifications`, zeitgesteuert per
`pg_cron` (alle 15 Minuten) statt von der App selbst ausgelöst — der
Service-Role-Key dient dabei als gemeinsames Geheimnis zwischen `pg_cron`
(über Supabase Vault) und der Function, keine User-JWT-Prüfung nötig, da
kein Client diese Function je aufruft. `push_sent_at`/`reminder_sent_at`
auf `restaurant_stop_settings` verhindern Doppelversand.

Ebenfalls neu, additiv zu §12/§21.3 ergänzt: **`/admin/users`**
(Nutzerverwaltung) — inzwischen umfangreicher als die ursprüngliche reine
Rollenübergabe. Aktuell umgesetzt: Suche nach Username/Vorname/Nachname/
E-Mail, Anzeige von Username, Klarname, E-Mail, Registrierungsdatum,
Adminstatus und Sperrstatus, Adminrolle vergeben/entziehen
(`admin_list_users`/`admin_set_admin_role`-RPCs), Nutzer sperren/entsperren
und Nutzerkonto administrativ löschen (Edge Function `admin-manage-user` +
`admin_delete_user_account`-RPC). Selbstsperrung und administrative
Selbstlöschung über diesen Weg sind verboten; der letzte verbleibende Admin
kann sich die Rolle nicht selbst entziehen und nicht administrativ gelöscht
werden.

Jede Zeile in `/admin/users` ist zusätzlich per Pfeil zu einer Detailansicht
`/admin/users/:id` (`AdminUserDetailPage`) verlinkt, die neben den bereits
in der Liste sichtbaren Stammdaten die persönliche Fahrzeuggarage (§34.2)
des Nutzers anzeigt — dieselbe bereits bestehende `admin_get_user_vehicles`-
RPC, die auch `AddRegistrationSheet` beim administrativen Nachtragen einer
Registrierung verwendet (§8.3), hier aber für die vollständige Garage statt
nur das Standardfahrzeug. Keine neue Migration nötig, da die RPC (inklusive
`is_admin()`-Prüfung) bereits seit Phase-13-Umsetzung existiert.

### 27.21 Weitere Ergänzungen (nachträglich dokumentiert)

Migrationen, die zum produktiven Stand von Phase 9–11 gehören, über die in
§27.20 genannten hinaus:

```text
20260907082100_restaurant_order_notification_tracking.sql
20260907082200_admin_user_details_ban_delete.sql
20260907082300_fix_admin_list_users_email_type.sql
```

Nachgezogene Korrekturen aus dem Review zum Cockpit-Redesign
(`20260909020000_review_fixes.sql`), verbindlich für künftige Änderungen an
diesen Stellen:

- `submit_meal_order()` und `admin_update_meal_order()` validieren den
  gesamten Payload, **bevor** Order oder Positionen geschrieben werden. Ein
  `return` rollt in PL/pgSQL nichts zurück — validiert man erst währenddessen,
  bleibt bei einem Fehler ein halb ersetzter Bestellstand stehen.
- `register_for_tour()` lehnt eine Anmeldung nach `end_date` mit `TOUR_ENDED`
  ab, unabhängig vom gespeicherten Status.
- Ein Trigger auf `tour_registrations` räumt abhängige Daten auf, sobald eine
  Registrierung den Status `confirmed` verliert (Storno, administrative
  Entfernung, Ablehnung, Reaktivierung): `checked_in_at` wird geleert,
  Essensbestellungen werden storniert, Übernachtungsbestätigungen entfernt.
  Ohne das galt ein stornierter Fahrer weiterhin als eingecheckt und sein
  Essen zählte in der Restaurant-Gesamtmenge mit.
- `meal_order_items.menu_item_id` verwendet `ON DELETE RESTRICT`: ein bereits
  bestelltes Gericht lässt sich nicht mehr löschen, nur noch deaktivieren
  (§27.4). Deaktivierte Gerichte bleiben in bestehenden Bestellungen sichtbar
  und können dort gezielt entfernt werden.
- `are_friends()` gibt nur noch Auskunft, wenn `auth.uid()` selbst Teil der
  abgefragten Beziehung ist.
- `admin_send_accommodation_reminder()` prüft serverseitig, ob `p_night_date`
  eine gültige Tournacht ist, und schließt Teilnehmer aus, die für diese Nacht
  bereits bestätigt haben.
- `list_my_friendships()` gibt bei `accepted` zusätzlich Vor- und Nachnamen aus
  (§34.1) — bei `pending` weiterhin nicht.
- Check-Constraints (als `NOT VALID` ergänzt, Altdaten bleiben unangetastet):
  Anmeldeschluss nicht vor Anmeldestart, Check-in nur mit `meeting_at`,
  Bestellschluss nicht vor Bestellstart.

Bereits produktiv angewendete Migrationen niemals nachträglich umschreiben —
Änderungen immer als neue Migration ergänzen.

Weitere Korrekturen aus einem automatisierten PR-Review (`20260909040000_second_review_fixes.sql`),
lokal gegen eine echte `authenticated`-Rolle bestätigt:

- `register_for_tour()`: Die in `20260907081100_rejected_requires_manual_reapproval.sql`
  eingeführte Ausnahme für zuvor abgelehnte Registrierungen (immer `pending`, nie
  automatisch `confirmed`/`waitlisted`) war beim Umschreiben in
  `20260909020000_review_fixes.sql` versehentlich verloren gegangen — ein vom Admin
  abgelehnter User konnte sich in einer automatisch bestätigenden Tour mit freier
  Kapazität direkt wieder selbst bestätigen. Wiederhergestellt.
- `admin_add_registration()`: Die Admin-Ausnahme (§8.3) übergeht ausdrücklich nur
  Anmeldefenster sowie Leistungs-/Altersanforderungen — die Kennzeichenpflicht gehörte
  nie dazu, wurde bei einem administrativen Nachtrag aber nicht geprüft. Ein vom Admin
  ausgewähltes Garage-Fahrzeug ohne Kennzeichen konnte dadurch eine bestätigte
  Registrierung erzeugen, obwohl die Tour ein Kennzeichen verlangt. Fix: dieselbe
  `LICENSE_PLATE_REQUIRED`-Prüfung wie in `register_for_tour()`.
- `admin_cancel_tour()`: prüfte bisher nur, ob die Tour bereits `cancelled` war. Dadurch
  ließ sich auch eine `completed`/`archived` Tour nachträglich absagen (verfälscht die
  Historie, benachrichtigt ehemalige Teilnehmer erneut) oder eine `draft`-Tour direkt in
  den öffentlich sichtbaren `cancelled`-Zustand versetzen, ohne je veröffentlicht gewesen
  zu sein. Auf `published`/`registration_closed` beschränkt — die einzigen Zustände, in
  denen eine Absage fachlich sinnvoll ist. Der „Tour absagen"-Bereich im Admin-Tourformular
  (`AdminTourFormPage`) wird passend dazu nur noch für diese beiden Status angezeigt statt
  für jeden Status außer `cancelled`.

`restaurant_stop_settings` besitzt neben `push_sent_at` zusätzlich
`reminder_sent_at TIMESTAMPTZ NULL`, um `RESTAURANT_ORDER_OPEN` und
`RESTAURANT_ORDER_REMINDER` unabhängig voneinander vor Doppelversand zu
schützen (siehe oben, Edge Function `restaurant-order-notifications`).

In `/admin/tours` sind `archived` Touren standardmäßig ausgeblendet (§12
"Umsetzung: Archivierte Touren standardmäßig ausgeblendet"). Eine Checkbox
blendet sie bei Bedarf wieder ein und erscheint nur, wenn archivierte Touren
existieren.

Der Admin-Flow für Tour-Stopps (`/admin/tours/:id/stops`) verwendet wie das
Tourformular einen lokal in `localStorage` zwischengespeicherten
Formularentwurf, damit Eingaben bei iOS-Safari-Reloads oder beim Verlassen
und Zurückkehren zur Seite nicht verloren gehen (§16 "Formular-Resilienz bei
Tab-Reloads"). Nach erfolgreichem Speichern wird der Entwurf bereinigt. Der
Link zu "Tour-Stopps verwalten" sitzt in der Tourenverwaltung (`/admin/tours`)
neben "Teilnehmer verwalten" der jeweiligen Tour, nicht in der
Teilnehmerverwaltung selbst.

Die Admin-Unternavigation (auf allen `/admin/*`-Seiten sichtbar) ist in
dieser Reihenfolge:

```text
Dashboard
Tourenverwaltung
Mitteilungen
Nutzer
Impressum & Datenschutz
```

#### Umsetzung: Aktive, einmalige Aufforderung zur Push-Aktivierung

Push-Mitteilungen waren zuvor ausschließlich über einen manuellen Schalter in
`/profile` aktivierbar — ohne dass die App je aktiv darauf hinwies. Nutzer, die
diesen Schalter nicht von sich aus finden, verpassten dadurch Tourabsagen,
Treffpunktänderungen und Restaurant-Bestellfenster vollständig.

`PushPermissionBanner` (`src/components/PushPermissionBanner.tsx`, in
`AppLayout` eingebunden) zeigt deshalb für jeden eingeloggten User mit noch
unentschiedener Browser-Berechtigung (`Notification.permission === 'default'`)
einmalig einen dismissbaren Hinweis mit Nutzenerklärung und den Optionen
„Aktivieren“ / „Später“. Ein Klick auf „Später“ merkt sich die Ablehnung
per `localStorage` (geräte-/browserbezogen, analog zur Push-Subscription
selbst) und blendet den Hinweis auf diesem Gerät dauerhaft aus — Push bleibt
danach weiterhin jederzeit manuell im Profil aktivierbar. Derselbe Mechanismus
deckt sowohl frisch registrierte als auch bereits bestehende Bestandsuser ab,
ohne zwei getrennte Codepfade zu benötigen. §27.16 bleibt dabei vollständig
gewahrt: keine Abfrage beim reinen App-Start (der Banner erscheint nur nach
Login, wenn `user` vorhanden ist), Nutzen wird vor der eigentlichen
Browser-Berechtigungsabfrage erklärt, Ablehnung bleibt jederzeit möglich, App
bleibt vollständig nutzbar.

### 27.22 E-Mail als zusätzlicher Benachrichtigungskanal

Push erreicht nur Teilnehmer, die eine Subscription aktiviert haben (§27.16
verbietet ausdrücklich eine erzwungene Aktivierung). Damit wichtige
Tour-Mitteilungen auch Teilnehmer ohne Push erreichen, kann `send-push`
optional zusätzlich eine E-Mail verschicken — über
[Brevo](https://www.brevo.com), da dessen kostenloses Free-Tier eine
Single-Sender-Verifizierung der bereits für die Registrierungsbestätigung
genutzten Absenderadresse ohne eigene Domain erlaubt (im Unterschied zu
Anbietern wie Resend, die eine per DNS verifizierte eigene Domain
voraussetzen).

Umsetzung:

- Neue, rein optionale Secrets in `send-push`: `BREVO_API_KEY`,
  `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` (Default `"SFT Drive"`, falls
  nicht gesetzt). Fehlen sie, bleibt der E-Mail-Kanal deaktiviert
  (fail-soft, analog zu fehlenden VAPID-Secrets) — der bestehende
  Push-Versand ist davon vollständig unabhängig.
- E-Mail-Versand ist bewusst nur für die `tour_id`-Fälle vorgesehen (die
  Empfängerliste ergibt sich dort ohnehin bereits serverseitig aus
  `tour_registrations`, unabhängig von einer vorhandenen Push-Subscription),
  **nicht** für `broadcast`: dort gibt es aktuell keine von
  Push-Subscriptions unabhängige Empfängerliste, und "an wirklich alle
  Nutzer" wäre eine gesonderte, hier bewusst nicht getroffene Entscheidung.
- E-Mail-Adressen werden serverseitig über die Supabase-Auth-Admin-API
  (`adminClient.auth.admin.getUserById()`) aufgelöst — dieselbe
  `service_role`-Berechtigungsgrenze wie beim bestehenden Push-Versand,
  niemals eine vom Client mitgelieferte Adresse.
- Der E-Mail-Inhalt wird sowohl als `htmlContent` als auch als `textContent`
  (Fallback für Clients ohne HTML-Rendering) an Brevo übergeben. Das
  HTML-Layout (`renderEmailHtml()`) ist bewusst optisch an das bestehende
  Supabase-Auth-Template "Confirm signup" angelehnt (dunkler Header mit
  SFT-DRIVE-Branding, weiße Karte, roter CTA-Button zur App) — dieselbe
  Farb-/Formsprache wie in der App und der Registrierungsbestätigung (§17),
  nachträglich ergänzt am 23.09.2026 auf ausdrücklichen Wunsch. Titel und
  Text stammen aus freier Admin-Eingabe und werden vor dem Einsetzen ins
  HTML per `escapeHtml()` escaped (gespeicherte XSS-Lücke im Mailclient des
  Empfängers sonst möglich). Der Header bindet zusätzlich das Tacho-Icon als
  `<img>` ein, geladen von der bereits öffentlich erreichbaren PWA-Adresse
  `https://sft-drive.pages.dev/icons/icon-192.png` — kein separater Upload
  oder Storage-Bucket nötig, da dieses Icon ohnehin schon Teil des
  ausgelieferten Production-Builds ist.
- Fehlerhafte Einzelversände (`email_failed`) blockieren weder den
  Push-Versand noch die übrigen E-Mails — dieselbe Fail-soft-Logik wie beim
  bestehenden Push-Versand pro Subscription.
- Die Antwort von `send-push` enthält zusätzlich zu `sent`/`failed` (Push)
  nun `email_sent`/`email_failed`.

Noch offen, bevor der Kanal produktiv nutzbar ist: Brevo-Account anlegen,
Single-Sender-Verifizierung der Gmail-Absenderadresse durchführen, die drei
Secrets im Supabase Dashboard hinterlegen. Ohne diesen manuellen Schritt
bleibt der Code inaktiv (§26 "das Repository allein sagt nichts darüber
aus, was tatsächlich läuft").

**Praxis-Fallen bei der Brevo-Einrichtung (23.09.2026):**

- `BREVO_API_KEY` muss der **REST-API-Key** aus Brevo → SMTP & API →
  „API Keys" sein, nicht der separate SMTP-Schlüssel aus dem Bereich
  „SMTP" (beide sehen ähnlich aus, sind aber unterschiedliche Secrets).
  Ein SMTP-Schlüssel führt zu `401 { "code": "unauthorized", "message":
  "Key not found" }`, weil unser Code die v3-REST-API
  (`api.brevo.com/v3/smtp/email`) mit dem Header `api-key` aufruft.
- Brevo beschränkt API-Zugriffe standardmäßig auf bekannte IP-Adressen.
  Da Supabase Edge Functions ohne feste ausgehende IP laufen, muss unter
  https://app.brevo.com/security/authorised_ips die IP-Beschränkung für
  API-Keys deaktiviert werden — sonst `401 { "code": "unauthorized",
  "message": "We have detected you are using an unrecognised IP
  address ..." }`.
- `send-push` loggt einen fehlgeschlagenen E-Mail-Versand (Status + Body
  der Brevo-Antwort, ohne Empfängeradresse) über `console.log`, sichtbar
  im Supabase-Dashboard unter Edge Functions → `send-push` → **Logs**
  (nicht „Invocations" — dort stehen nur Status/Dauer, keine
  `console.log`-Ausgaben). Bei „X gesendet, Y fehlgeschlagen" ohne
  erkennbaren Grund ist das der erste Anlaufpunkt.

### 27.23 E-Mail-Design-Richtlinie (verbindliche Vorlage für künftige HTML-Mails)

SFT Drive verschickt HTML-E-Mails aus zwei unabhängigen Quellen, die beide
dasselbe visuelle Design verwenden (nachträglich vereinheitlicht am
23.09.2026, auf ausdrücklichen Wunsch):

```text
Supabase Auth Email Templates (Dashboard → Authentication → Email Templates)
  → Confirm signup, Reset password, Magic Link, Change Email usw.
  → liegen außerhalb des Repositories, rein manuell im Supabase Dashboard
    gepflegt — kein Code, keine Versionierung, kein automatischer Abgleich.

send-push (supabase/functions/send-push/index.ts, renderEmailHtml())
  → Admin-Mitteilungen (§27.10-§27.22) über Brevo.
```

Beide folgen demselben Aufbau, damit E-Mails erkennbar zu SFT Drive gehören
(konsistent mit dem App-Branding aus §17):

```text
┌─────────────────────────────┐
│  dunkler Header (#0a0a0c)    │  ← abgerundete obere Ecken (16px)
│  Logo (48×48, siehe unten)   │
│  "SFT DRIVE" (weiß/rot)      │
│  "Sportfahrer Treff" (grau)  │
├─────────────────────────────┤
│  weiße Karte (#ffffff)       │  ← abgerundete untere Ecken (16px)
│  Überschrift (h1, #0a0a0c)   │
│  Fließtext (#4a4a52)         │
│  roter CTA-Button (#e10600)  │  ← abgerundet (14px), weißer Text
│  Kleingedrucktes (#8a8a92)   │
└─────────────────────────────┘
```

Verbindliche Eckwerte für jede neue Vorlage:

- **Logo:** `<img src='https://sft-drive.pages.dev/icons/icon-192.png' width='48' height='48' alt='SFT Drive'>` —
  lädt vom bereits öffentlich ausgelieferten PWA-Icon, kein separater Upload
  oder Storage-Bucket nötig. Zentriert im Header, `border-radius:12px`.
- **Farben:** Header-Hintergrund `#0a0a0c`, Karten-Hintergrund `#ffffff`,
  Akzent-/Button-Farbe `#e10600` (SFT-Rot), Fließtext `#4a4a52`,
  Kleingedrucktes/Dachmarke `#8a8a92` — dieselben Werte wie die
  Tailwind-Klassen `sft-black`/`sft-red`/`sft-gray*` in der App, nicht
  eigenständig neu gewählt.
- **Schrift:** Systemschriftstapel
  `-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif`
  (kein Web-Font-Import in E-Mails — unzuverlässige Unterstützung in
  Mailclients, zusätzliche externe Anfrage ohne echten Nutzen).
- **Struktur:** `<table role='presentation'>`-Layout mit `max-width:480px`,
  keine CSS-Klassen oder `<style>`-Blöcke (Mailclients filtern beides oft
  heraus) — ausschließlich Inline-`style`-Attribute, wie im bestehenden
  `renderEmailHtml()` bzw. dem Auth-Template vorgemacht.
- **CTA-Button:** immer als verschachtelte `<table>` mit farbiger `<td>`
  und `<a>` darin (robuster in Outlook als ein direkt gestyltes `<a>`).
- **Freier Admin-/Nutzertext:** vor dem Einsetzen ins HTML immer escapen
  (siehe `escapeHtml()` in `send-push`) — gilt für jede künftige Vorlage,
  die nutzergenerierten oder admin-generierten Text enthält.

Bei einer neuen Supabase-Auth-Vorlage (z. B. „Reset password") den
Grundaufbau aus dem bestehenden „Confirm signup"-Template 1:1 übernehmen
und nur Überschrift, Fließtext, Button-Beschriftung und Variable
(`{{ .ConfirmationURL }}` bzw. die für den jeweiligen Vorlagentyp passende
Supabase-Variable) austauschen. Bei einem neuen `send-push`-E-Mail-Inhalt
`renderEmailHtml()` erweitern statt eine zweite, abweichende Funktion zu
bauen (§23 „keine parallele zweite Architektur für dieselbe Funktion").

### 27.24 Lesebestätigung für Admin-Mitteilungen

Ergänzt am 23.09.2026 auf ausdrücklichen Wunsch. `notifications` legt bereits
pro Empfänger eine eigene Zeile mit `read_at` an (§27.14) — die Rohdaten für
eine Lesequote existierten also schon, es fehlte nur eine zuverlässige
Gruppierung der Zeilen **eines** Admin-Versands (mehrere Mitteilungen an
dieselbe Tour oder mehrere Broadcasts wären über `tour_id`/`title`/`body`/
`created_at` nur heuristisch unterscheidbar gewesen).

Migration `20260923020000_notification_read_receipts.sql`:

- `notifications.batch_id uuid not null default gen_random_uuid()`. Der
  Spaltendefault sorgt dafür, dass jede bereits bestehende automatische
  Einzel-Mitteilung (Tourabsage, Regionsbenachrichtigung, Restaurant-/
  Übernachtungserinnerung usw.) automatisch ihre eigene, isolierte
  `batch_id` bekommt — an diesen Stellen war keine Änderung nötig.
- `admin_send_tour_notification()` und `admin_send_broadcast_notification()`
  erzeugen jetzt bewusst **eine** `batch_id` pro Aufruf und setzen sie für
  alle Empfängerzeilen dieses einen Versands explizit gleich.
- `admin_list_notification_batches(p_tour_id uuid default null)`: gebündelte
  Übersicht bereits versendeter Admin-Mitteilungen (`type = 'ADMIN_MESSAGE'`)
  je Ziel (Tour oder Broadcast bei `p_tour_id = null`) samt
  `recipient_count`/`read_count` — eine aggregierende Abfrage statt einer
  Einzelabfrage pro Versand (§4 „keine N+1-Abfragen").
- `admin_get_notification_batch_recipients(p_batch_id uuid)`: Detailliste je
  Versand, wer gelesen hat und wer nicht — nur `username` und `read_at`,
  keine Klarnamen oder sonstigen privaten Profildaten (dieselbe
  Datensparsamkeit wie in §8.9 für die Teilnehmer-Fahrzeugliste).

UI in `/admin/notifications` (`AdminNotificationsPage`): unterhalb des
Sende-Formulars ein „Verlauf"-Bereich mit den letzten Versänden an das
aktuell gewählte Ziel (Tour bzw. Broadcast), je Zeile „X / Y gelesen". Tippen
öffnet ein Sheet mit dem vollständigen Text sowie der Empfängerliste
(gelesen mit Zeitpunkt, ungelesen hervorgehoben). Da jeder Versand seine
eigene `batch_id` besitzt, bleiben mehrere Mitteilungen an dieselbe Tour
sauber getrennt auswertbar, statt sich zu einer einzigen Gesamtquote zu
vermischen.

Zugang direkt aus der Tourenverwaltung: Jede Tourzeile in `/admin/tours`
besitzt einen Button „Nachrichten“ neben „Teilnehmer“/„Stopps“ (analog zu
„Tagesrouten verwalten“/„Hotels verwalten“, siehe §12 "Umsetzung: Archivierte
Touren standardmäßig ausgeblendet"), der zu
`/admin/notifications?tour=<id>` verlinkt. Keine eigene zweite Seite/Route
nötig: `AdminNotificationsPage` unterstützt dieses `?tour=`-Preselect bereits
(ursprünglich für den Link aus der Teilnehmerverwaltung gebaut) und zeigt für
die vorausgewählte Tour direkt deren eigenen „Verlauf“ — Titel/Text erneut
aufrufen und sehen, wer die jeweilige Mitteilung bekommen und gelesen hat,
ohne die Tour manuell aus dem Dropdown wählen zu müssen.

**Nachtrag/Bugfix 23.09.2026 (Migration
`20260923030000_fix_notification_batch_backfill.sql`):** `batch_id` wurde
oben mit `default gen_random_uuid()` ergänzt. `gen_random_uuid()` ist
VOLATILE — Postgres nutzt den schnellen "Fast Default"-Pfad für
`ADD COLUMN ... DEFAULT` nur bei konstanten Defaults; bei einem volatilen
Default erfolgt stattdessen ein vollständiger Table-Rewrite, bei dem der
Default für **jede** bestehende Zeile einzeln neu ausgewertet wird. Jede vor
dieser Migration bereits versendete Admin-Mitteilung bekam dadurch pro
Empfängerzeile eine eigene, unterschiedliche `batch_id` — im Verlauf
erschien ein ursprünglich an mehrere Teilnehmer gesendeter Versand seither
als mehrere einzelne „1/1 gelesen“-Einträge statt als ein gemeinsamer
Eintrag. Die Korrekturmigration führt betroffene historische Zeilen anhand
von `(type, tour_id, title, body, created_at)` wieder zusammen — alle
Empfängerzeilen eines `admin_send_*`-Aufrufs teilen sich denselben
Anweisungszeitpunkt (`created_at default now()`, innerhalb einer
`INSERT…SELECT`-Anweisung konstant), das identifiziert zuverlässig, welche
Zeilen ursprünglich zusammengehörten. Reine einmalige Datenkorrektur für
Altbestand — künftige Versände sind davon nicht betroffen, da
`admin_send_tour_notification()`/`admin_send_broadcast_notification()`
bereits seit der ersten Migration `batch_id` explizit pro Aufruf setzen
(nicht über den Spaltendefault).

**Nachtrag/Review-Fixes 23.09.2026 (Migration
`20260923040000_notification_receipt_review_fixes.sql`), aus einem
automatisierten PR-Review zu PR #29:**

- `delete_notification()` löschte die eigene Empfängerzeile bisher physisch
  — dadurch verschwand ein Empfänger beim Swipe-to-delete rückwirkend sowohl
  aus dem Nenner als auch aus der Lesequote in `admin_list_notification_batches()`,
  was eine ungelesene, gelöschte Mitteilung fälschlich als vollständig
  gelesen erscheinen ließ. Fix: neues `notifications.deleted_at`, `delete_notification()`
  setzt nur noch dieses Feld statt zu löschen; `useNotifications.ts` filtert
  zusätzlich `deleted_at is null`. Die Empfängerzeile bleibt damit für die
  Admin-Statistik korrekt erhalten.
- `notifications.tour_id` verwendet `on delete set null`; `admin_delete_tour()`
  (§37.3) löscht eine Tour, behält aber bewusst deren Mitteilungen — eine
  Admin-Mitteilung an eine später gelöschte Tour hatte danach `tour_id = null`,
  exakt wie eine echte Broadcast-Mitteilung, und erschien deshalb fälschlich
  unter „An alle Nutzer“. Fix: neues, beim Versand explizit gesetztes und von
  einer späteren Tour-Löschung unberührtes `notifications.is_broadcast`;
  `admin_list_notification_batches()` filtert jetzt darüber statt über
  `tour_id is null`.
- Race Condition in `AdminNotificationsPage`: schnelles Wechseln zwischen
  Tour/Broadcast bzw. zwei Touren konnte dazu führen, dass eine langsamere,
  aber später eintreffende Antwort für ein bereits verlassenes Ziel den
  Verlauf des inzwischen aktuell gewählten Ziels überschreibt. Fix: einfache
  Request-Zähler-Refs (`batchesRequestRef`/`recipientsRequestRef`), die
  veraltete Antworten verwerfen.
- `NotificationsPage.goToTarget()`: `navigate()` pushte bisher einen neuen
  History-Eintrag, während `BottomSheet` seinen eigenen `sftSheet`-Eintrag
  beim Unmount nur entfernt, wenn er noch der aktuell oberste ist — nach dem
  Navigieren war das nicht mehr der Fall, wodurch der Sheet-Eintrag als
  Karteileiche zwischen Ursprungsseite und Ziel stehen blieb und ein
  Zurück-Tap vom Ziel aus zunächst dorthin statt zur Ursprungsseite führte.
  Fix: `navigate(target_path, { replace: true })` ersetzt den Sheet-Eintrag
  direkt, statt einen weiteren obendrauf zu legen.

---
