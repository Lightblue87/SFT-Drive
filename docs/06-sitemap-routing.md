# SFT Drive — Sitemap, Navigation und Routing (§21)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 21. Sitemap, Navigation und Routing

Die App benötigt eine klare, stabile Seitenstruktur.

Die Routing-Struktur soll von Anfang an so aufgebaut werden, dass öffentliche, eingeloggte und administrative Bereiche eindeutig getrennt sind.

### 21.1 Öffentliche Seiten

```text
/
```

Startseite / Tourübersicht.

Inhalt:

- Monatskalender
- nächste und laufende Touren
- Tourkacheln
- freie Fahrzeugplätze
- öffentliche Tourinformationen
- Login-/Registrierungs-CTA für nicht angemeldete User

Die Startseite darf technisch dieselbe Hauptansicht wie `/tours` verwenden.

---

```text
/tours
```

Öffentliche Tourübersicht.

Funktional identisch oder nahezu identisch zur Startseite.

Falls `/` und `/tours` dieselben Inhalte zeigen, nur eine gemeinsame Page-Komponente pflegen.

---

```text
/tours/:slug
```

Öffentliche Tourdetailseite mit zustandsabhängiger Erweiterung.

Visitor sieht:

- öffentliche Informationen
- Datum bzw. Zeitraum
- Region
- Streckenlänge
- freie Plätze
- Teilnahmebedingungen
- Beschreibung

Authenticated User sieht zusätzlich:

- Member-Inhalte
- Anmeldestatus
- Touranmeldung

Confirmed Participant sieht zusätzlich:

- Participant-Inhalte
- privaten Treffpunkt
- Kurviger
- Zello
- bestätigte mitfahrende Fahrzeuge

Admin sieht zusätzlich Verwaltungslinks.

---

```text
/login
```

Loginseite.

Nach erfolgreichem Login:

- wenn ein `returnTo` bzw. eine vorherige geschützte Zielseite vorhanden ist, dorthin zurückkehren
- sonst auf `/`

---

```text
/register
```

Registrierung.

Nach Registrierung und notwendiger E-Mail-Verifikation:

- möglichst zur ursprünglich gewählten Tour zurückkehren
- ansonsten auf `/`

---

```text
/forgot-password
```

Passwort-Reset anfordern.

---

```text
/reset-password
```

Neues Passwort setzen.

Nur über gültigen Auth-Recovery-Flow erreichbar.

---

```text
/impressum
```

Öffentlich.

---

```text
/datenschutz
```

Öffentlich.

---

### 21.2 Geschützte User-Seiten

Diese Seiten benötigen eine gültige Session.

Wenn der User nicht eingeloggt ist:

```text
→ /login?returnTo=<ursprüngliche-route>
```

Nach erfolgreichem Login muss zur ursprünglich angeforderten Seite zurückgekehrt werden.

---

```text
/profile
```

Eigenes Benutzerprofil.

Enthält:

- Username
- Vorname
- Nachname
- optionale Geburtsdaten
- E-Mail soweit sinnvoll
- Passwort-/Account-Aktionen
- Account löschen

---

```text
/profile/tours
```

Eigene aktuelle und zukünftige Touren / Anmeldungen.

Gruppieren nach:

```text
Aktuell / laufend
Kommend
Warteliste
Freigabe ausstehend
Storniert / abgelehnt
```

Vergangene bestätigte Teilnahmen werden nicht nur hier lose angezeigt, sondern zusätzlich in einem eigenen persönlichen Tourenarchiv geführt.

---

```text
/profile/archive
```

Persönliches Tourenarchiv.

Nur für den eingeloggten User selbst sichtbar.

Das Archiv zeigt alle vergangenen Touren, bei denen der User eine bestätigte Teilnahme hatte.

Mindestens anzeigen:

- Tourtitel
- Tour-Cover
- Datum bzw. Zeitraum
- Region
- Streckenlänge, sofern vorhanden
- damals angemeldeter Fahrzeughersteller
- damals angemeldetes Fahrzeugmodell
- damalige Leistung in PS
- optional damalige Personenzahl im Fahrzeug
- Status der Tour, z. B. `completed`

Sortierung:

```text
neueste absolvierte Tour zuerst
```

Filter später optional:

```text
Jahr
Region
Fahrzeughersteller
```

Pro Eintrag anzeigen:

- Tourname
- Datum / Zeitraum
- Fahrzeug
- eigener Status
- Personenzahl
- relevante Aktion

---

```text
/profile/friends
```

Umgesetzt (Phase 12, §34.1): Freunde, eingehende/ausgehende Anfragen, Nutzersuche
per Username. Eine akzeptierte Freundschaft ist die gegenseitige
Klarnamenfreigabe — kein separater Freigabe-Schalter.

---

```text
/profile/vehicles
```

Umgesetzt (Phase 13, §34.2): persönliche Fahrzeuggarage. Reine Komfortfunktion
zum Vorbefüllen des Anmeldeformulars — die Touranmeldung speichert weiterhin
einen unabhängigen Fahrzeug-Snapshot.

---

```text
/profile/tours/:registrationId
```

Optional.

Eigene konkrete Touranmeldung.

Nur anlegen, wenn dies UX-seitig einen echten Mehrwert bietet.

Alternativ können alle Funktionen direkt über `/tours/:slug` erfolgen.

Keine unnötige zusätzliche Seite bauen.

---

```text
/notifications
```

Persönliches In-App Notification Center.

Nur der eingeloggte User darf seine eigenen Mitteilungen lesen, als gelesen markieren oder löschen.

---

### 21.3 Admin-Seiten

Alle Admin-Routen müssen sowohl im Frontend als auch serverseitig geschützt sein.

Nur ein clientseitiges Route-Guard reicht nicht aus.

Basisroute:

```text
/admin
```

Admin Dashboard.

Mindestens:

- nächste Touren
- bestätigte Fahrzeuge
- freie Plätze
- Pending
- Warteliste
- bestätigte Personen
- Entwürfe
- laufende Touren

---

```text
/admin/tours
```

Tourverwaltung.

Listenansicht mit:

- Draft
- Published
- Running
- Completed
- Cancelled
- Archived

Mögliche Filter:

- Status
- Monat
- kommende / vergangene Touren

---

```text
/admin/tours/new
```

Neue Tour erstellen.

---

```text
/admin/tours/:id/edit
```

Bestehende Tour bearbeiten.

Bereiche:

- Basisdaten
- Datum / Zeitraum
- Region
- Länge
- Coverbild
- öffentliche Beschreibung
- Member-Inhalte
- Participant-Inhalte
- Treffpunkt
- Kurviger
- Zello
- Fahrzeuglimit
- Bestätigungsmodus
- Fahrzeuganforderungen
- Mindestalter
- Kennzeichenpflicht
- Anmeldezeitraum
- Passenger-Deadline

---

```text
/admin/tours/:id/registrations
```

Teilnehmerverwaltung.

Tabs oder Segmente:

```text
Confirmed
Pending
Waitlist
Rejected
Cancelled
```

Zusätzlich:

- bestätigte Fahrzeuganzahl
- freie Plätze
- bestätigte Personenzahl
- Pending-Personenzahl
- Wartelistenanzahl

---

```text
/admin/tours/:id/registrations/:registrationId
```

Optionaler Detailbereich für einzelne Anmeldung.

Nur verwenden, wenn erforderlich.

Kann alternativ als Drawer / Modal innerhalb der Teilnehmerverwaltung umgesetzt werden.

---

```text
/admin/users
```

Umgesetzt (§27.20): einfache Nutzerverwaltung, primär für die Admin-Rollen-
Vergabe/-Übergabe (`admin_list_users`/`admin_set_admin_role`-RPCs) — bewusst
kein umfassendes CRM, nur so viel wie für diesen Zweck nötig.

---

```text
/admin/notifications
```

Umgesetzt (§27.20): zentrale Mitteilungsverwaltung, Ziel wählbar zwischen
einer bestimmten Tour (bestätigte Teilnehmer) oder allen Nutzern (Broadcast).

---

### 21.4 Empfohlene Sitemap

```text
/
├── /tours
│   └── /tours/:slug
│
├── /login
├── /register
├── /forgot-password
├── /reset-password
│
├── /profile
│   ├── /profile/tours
│   ├── /profile/archive
│   ├── /profile/friends
│   └── /profile/vehicles
│
├── /notifications
│
├── /impressum
├── /datenschutz
│
└── /admin
    ├── /admin/tours
    │   ├── /admin/tours/new
    │   ├── /admin/tours/:id/edit
    │   ├── /admin/tours/:id/registrations
    │   ├── /admin/tours/:id/ratings               (Fahrerbewertung, §42)
    │   ├── /admin/tours/:id/stops
    │   │   └── /admin/tours/:id/stops/:stopId    (Restaurant-Stopps, §27.20)
    │   └── /admin/tours/:id/stages                (Tagesrouten, nur Mehrtagestouren, §34.4)
    │
    ├── /admin/settings
    ├── /admin/users
    └── /admin/notifications
```

---

### 21.5 Zugriffsmatrix

| Route | Visitor | User | Confirmed Participant | Admin |
|---|---:|---:|---:|---:|
| `/` | ✅ | ✅ | ✅ | ✅ |
| `/tours` | ✅ | ✅ | ✅ | ✅ |
| `/tours/:slug` Public | ✅ | ✅ | ✅ | ✅ |
| Member-Inhalte auf `/tours/:slug` | ❌ | ✅ | ✅ | ✅ |
| Participant-Inhalte auf `/tours/:slug` | ❌ | ❌ | ✅ eigene Tour | ✅ |
| `/login` | ✅ | ✅* | ✅* | ✅* |
| `/register` | ✅ | ✅* | ✅* | ✅* |
| `/profile` | ❌ | ✅ | ✅ | ✅ |
| `/profile/tours` | ❌ | ✅ | ✅ | ✅ |
| `/profile/archive` | ❌ | ✅ eigener Inhalt | ✅ eigener Inhalt | ✅ |
| `/profile/friends` | ❌ | ✅ eigener Inhalt | ✅ eigener Inhalt | ✅ |
| `/profile/vehicles` | ❌ | ✅ eigener Inhalt | ✅ eigener Inhalt | ✅ |
| `/notifications` | ❌ | ✅ eigener Inhalt | ✅ eigener Inhalt | ✅ eigener Inhalt |
| `/admin` | ❌ | ❌ | ❌ | ✅ |
| `/admin/tours/*` | ❌ | ❌ | ❌ | ✅ |
| `/admin/users` | ❌ | ❌ | ❌ | ✅ |
| `/admin/notifications` | ❌ | ❌ | ❌ | ✅ |
| `/impressum` | ✅ | ✅ | ✅ | ✅ |
| `/datenschutz` | ✅ | ✅ | ✅ | ✅ |

`*` Bereits eingeloggte Nutzer können sinnvoll auf `/` oder `/profile` umgeleitet werden.

---

### 21.6 Navigation auf Mobilgeräten

Mobile First.

Die Hauptnavigation soll einfach bleiben.

Empfohlen für normale User:

```text
Touren
Meine Touren
Archiv
Profil
```

Für nicht angemeldete Visitor:

```text
Touren
Login
```

Admin zusätzlich:

```text
Admin
```

Keine überladene Bottom-Navigation.

Maximal 4 primäre Ziele. Wenn der Platz knapp wird, darf `Archiv` innerhalb von `Profil` erreichbar sein statt als eigener Bottom-Navigation-Punkt.

---

### 21.7 Header

Auf der öffentlichen Tourübersicht:

- SFT Drive Logo / Appname
- Login oder Profilzugriff
- ggf. kompakter Menübutton

Der Monatskalender bleibt unterhalb des Headers.

Der Header darf nicht so hoch sein, dass der Kalender und die erste Tour unnötig weit nach unten geschoben werden.

---

### 21.8 Route Guards

Mindestens:

```text
RequireAuth
RequireAdmin
```

Optional:

```text
RequireConfirmedParticipant
```

Für Participant-Inhalte ist aber bevorzugt, die Detailseite selbst zustandsabhängig zu rendern und die Daten serverseitig geschützt abzurufen.

Route Guards sind UX-Hilfen, keine Sicherheitsgrenze.

---

### 21.9 Deep Links und Redirects

Die PWA muss direkte Links unterstützen.

Beispiel:

```text
https://app.example.de/tours/dolomiten-2027
```

Wenn ein Visitor dort auf Anmeldung klickt:

```text
/tours/dolomiten-2027
→ /login?returnTo=/tours/dolomiten-2027
→ erfolgreicher Login
→ zurück zu /tours/dolomiten-2027
```

Dasselbe gilt nach Registrierung, soweit Auth-Flow und E-Mail-Verifikation dies erlauben.

---

### 21.10 404 und Fehlerseiten

Benötigt:

```text
/404 bzw. Catch-All Route
```

Meldung:

```text
Diese Seite wurde nicht gefunden.
```

CTA:

```text
Zur Tourübersicht
```

Für nicht erlaubten Zugriff keine sensiblen Informationen preisgeben.

Wenn eine Tour nicht existiert oder nicht veröffentlicht ist:

- Visitor erhält generisches `Nicht gefunden`
- Admin darf den Entwurf über Admin-Routen erreichen

---

### 21.11 Routing-Regeln für Claude

- Keine doppelte Seitenlogik für `/` und `/tours`
- gemeinsame Komponenten wiederverwenden
- Route-Konfiguration zentral pflegen
- Rollen nicht über URL ableiten
- Adminstatus immer aus vertrauenswürdiger Quelle prüfen
- Auth-Redirects erhalten die ursprüngliche Zielroute
- Slugs nur für öffentliche Tour-URLs verwenden
- interne Admin-Routen verwenden UUID/ID, nicht zwingend Slug
- keine vertraulichen Daten in Query-Parametern speichern
- keine User-IDs als Berechtigungsnachweis aus dem Client akzeptieren

---
