# CLAUDE.md — SFT Drive

## Spezifikations-Index

Die Spezifikation ist aufgeteilt: Diese Datei enthält die Regeln, die **immer** gelten. Detailabschnitte stehen unverändert (inkl. §-Nummern) in `docs/`. **Vor Arbeit an einem Thema die zugehörige Datei lesen.** Verweise wie „§8.7“ gelten über alle Dateien hinweg.

| Abschnitt | Thema | Datei |
|---|---|---|
| §5 | Benutzerrollen | `docs/01-rollen.md` |
| §8 | Datenmodell | `docs/02-datenmodell.md` |
| §9–§11 | Anmeldung, Warteliste, Sichtbarkeit, Fahrzeugliste | `docs/03-anmeldung-sichtbarkeit-fahrzeugliste.md` |
| §12–§13 | Admin-Bereich, Tourübersicht und Kalender | `docs/04-admin-und-tourenuebersicht.md` |
| §14–§19 | Tourdetail, Profil, PWA, UI, Fehlerzustände, Zeit | `docs/05-tourdetail-profil-pwa-ui.md` |
| §21 | Sitemap, Navigation und Routing | `docs/06-sitemap-routing.md` |
| §26–§27 | MVP-Umfang, Restaurant-Stopps, Essensvorbestellung, Notifications | `docs/07-mvp-umfang-und-restaurants.md` |
| §28–§30 | Nicht im MVP, spätere Erweiterungen, Definition of Done | `docs/08-ausblick-und-definition-of-done.md` |
| §34–§37, §41–§42 | Entwicklungsphasen 12–22 | `docs/09-entwicklungsphasen-12-22.md` |
| §38–§40 | Native macOS-Admin-App und KI-Assistenz | `docs/10-macos-app-und-ki.md` |
| §1–§4, §6–§7, §20, §22–§25, §31–§33 | Ziel, Prinzipien, Stack, Kosten, Auth, Datenschutz, RLS, Repo, Regeln, Security-Checkliste | diese Datei |

**Wann welche Datei zuerst lesen:**

- Tabellen, Spalten, RPCs, Migrationen, RLS → `docs/02` und §20
- Rollen und Rechte → `docs/01`
- Anmeldung, Warteliste, Kapazität, Sichtbarkeitsstufen, Fahrzeugliste → `docs/03`
- Admin-Seiten, Tourübersicht, Kalender, Tourkacheln → `docs/04`
- Tourdetail, Profil, PWA/Service Worker, iOS/Android-Eigenheiten, UI, Zeitzonen → `docs/05`
- Routen, Navigation, Zugriffsmatrix → `docs/06`
- Restaurants, Essensvorbestellung, Benachrichtigungen, Tour-Stopps → `docs/07`
- Freunde, Hotels, Tourduplikat, Telefonnummer, Admin-Notizen/Fahrerbewertung → `docs/09`
- macOS-Admin-App und KI → `docs/10` und `macos/AGENTS.md`

---

## 1. Projektziel

Entwickle **SFT Drive**, eine moderne, mobile-first Progressive Web App (PWA) zur Organisation und Planung von gemeinsamen Sportwagen-Ausfahrten für Sportfahrer Treff.

Die Anwendung soll dauerhaft mit möglichst **0 € laufenden Kosten** betrieben werden können, solange die Nutzung innerhalb der Free-Tier-Grenzen der eingesetzten Dienste bleibt.

Das Projekt befindet sich im GitHub-Repository `Lightblue87/SFT-Drive` und ist als produktive PWA unter `https://sft-drive.pages.dev` deployed. Der Kern-MVP und die späteren Entwicklungsphasen sind umgesetzt; der jeweilige Stand steht in `docs/09` (zuletzt umgesetzt: Phase 22). Diese Spezifikation (diese Datei plus `docs/`) beschreibt daher sowohl die verbindliche Produktarchitektur als auch den tatsächlich implementierten Stand. Neue Arbeiten müssen vom bestehenden Code ausgehen und dürfen das Projekt nicht wie ein Greenfield-Projekt behandeln.

Die Anwendung benötigt:

- öffentliche Inhalte, die ohne Anmeldung gelesen werden können,
- Benutzerregistrierung und Login,
- geschützte Inhalte für registrierte Benutzer,
- einen Admin-Bereich,
- Erstellung und Verwaltung von Ausfahrten durch Administratoren,
- verbindliche Anmeldung registrierter Benutzer zu Ausfahrten,
- eine vom Admin definierbare maximale Fahrzeugzahl pro Ausfahrt,
- Erfassung der Personenzahl pro angemeldetem Fahrzeug für z. B. Restaurantreservierungen,
- eine integrierte Warteliste,
- automatische oder manuelle Bestätigung von Touranmeldungen je Event,
- technisch sichere Verhinderung von Überbuchungen,
- PWA-Funktionalität für iOS, Android und Desktop.

Die bestehende Anwendung soll weiter so strukturiert werden, dass spätere Erweiterungen möglich sind, ohne funktionierende Bereiche unnötig zu verkomplizieren oder neu zu bauen.

### 1.1 Produktname und Branding

Der Produktname ist verbindlich:

```text
SFT Drive
```

Dachmarke / Community:

```text
Sportfahrer Treff
```

Optionaler Markenhinweis:

```text
SFT Drive
by Sportfahrer Treff
```

Vorgaben:

- App-Name: `SFT Drive`
- PWA Short Name: `SFT Drive`
- Repository-/Projektbezeichnung bevorzugt: `sft-drive`
- sichtbarer Header darf `SFT Drive` verwenden
- `Sportfahrer Treff` kann als Dachmarke oder dezente Subline erscheinen
- das Branding soll Rot / Schwarz / Weiß aufgreifen
- das bestehende Sportfahrer-Treff-Tacho-Logo dient als visuelle Markenreferenz
- für App-Icon und Splashscreen bevorzugt den Tacho-/Drehzahlmesser-Charakter verwenden
- keine fremden Markenlogos als Bestandteil des eigenen Brandings verwenden

### 1.2 Verbindliche Produktentscheidungen

Diese Regeln sind für das MVP verbindlich:

- Die Kapazität einer Tour wird ausschließlich in **Fahrzeugen** gemessen, nicht in Personen.
- Eine Touranmeldung entspricht genau einem Fahrzeug.
- Die Anzahl der Personen im Fahrzeug ist für organisatorische Zwecke relevant, begrenzt aber nicht die Tourkapazität.
- Bei der Touranmeldung werden Hersteller, Modell und Leistung in PS des eingesetzten Fahrzeugs erfasst.
- Das Kennzeichen ist grundsätzlich optional. Der Admin kann es pro Tour auf verpflichtend setzen.
- Fahrzeugdaten werden im MVP tourbezogen an der Anmeldung gespeichert. Es gibt zunächst keine globale Fahrzeuggarage im Benutzerprofil.
- Eine Warteliste ist fester Bestandteil der Anwendung.
- Der Admin entscheidet pro Tour zwischen automatischer Bestätigung und manueller Freigabe.
- Ein Beifahrer bzw. zusätzliche Personen können bereits bei der Anmeldung angegeben und bis zu einer vom Admin festgelegten Deadline geändert werden.
- Bestätigte Fahrer dürfen bei einer Tour sehen, welche bestätigten Fahrzeuge mitfahren.
- Dabei wird der Username angezeigt, nicht der Klarname.
- Kennzeichen werden anderen Teilnehmern niemals angezeigt.
- Die Freundesfunktion (§34.1) ermöglicht die gegenseitige Freigabe des Klarnamens. Ohne akzeptierte Freundschaft wird nur der Username angezeigt.
- Touren werden derzeit extern mit Kurviger geplant. Die App muss einen Kurviger-Link je Tour speichern und bereitstellen können.
- Öffentlich sichtbar sind mindestens Region, Streckenlänge und Datum der Tour.
- Für die Kommunikation während der Fahrt wird Zello verwendet. Ein Zello-Link kann je Tour hinterlegt werden.
- Treffpunkt, Kurviger-Link und Zello-Informationen sind standardmäßig nur für bestätigte Teilnehmer sichtbar.
- Der Admin kann je Tour Fahrzeug- und Fahreranforderungen festlegen:
  - maximale Fahrzeugzahl,
  - Mindestleistung in PS,
  - optionale Maximalleistung in PS,
  - optionales Mindestalter des Fahrers.
- Fahreranforderungen müssen serverseitig bei der Anmeldung geprüft werden.
- Jeder User besitzt ein persönliches Tourenarchiv.
- Dort werden vergangene, bestätigte Teilnahmen dauerhaft nachvollziehbar dargestellt.
- Das Archiv zeigt mindestens Tour, Datum/Zeitraum, Region und das bei dieser Tour angemeldete Fahrzeug.
- Das Tourenarchiv basiert auf historischen Registrierungsdaten und darf nicht davon abhängen, dass der User Fahrzeugdaten später in einem Profil ändert.
- Touren können eintägig oder mehrtägig sein.
- Mehrtagestouren werden im Kalender visuell anders dargestellt als eintägige Touren.
- Eintägige Touren verwenden im Kalender einen Eventpunkt.
- Mehrtagestouren verwenden einen farbigen, zusammenhängenden Zeitraum-Balken.
- Die Unterscheidung darf nicht ausschließlich über Farbe erfolgen.
- Mehrtagestouren müssen korrekt über Monatsgrenzen hinweg dargestellt werden.
- Die Tourübersicht verwendet einen Monatskalender als primären Filter.
- Touren werden darunter chronologisch nach Startdatum angezeigt.
- Die nächste relevante Tour steht oben.
- Laufende Mehrtagestouren stehen oberhalb noch nicht gestarteter Touren.
- Die nächste Ausfahrt erscheint als hervorgehobene Hero-Kachel, alle weiteren als kompakte Tourzeilen mit quadratischem Vorschaubild (siehe §13.10).
- Die Liste nutzt auf Mobilgeräten nahezu die gesamte verfügbare Displaybreite.
- Auf jeder Tourzeile müssen freie Fahrzeugplätze sichtbar sein.
- Als Tourbild kann ein Tourlogo, Eventdesign, Fahrzeugfoto oder Routen-Screenshot verwendet werden.

---

## 2. Grundprinzipien

Bei allen technischen Entscheidungen gelten folgende Prioritäten in dieser Reihenfolge:

1. Sicherheit
2. Datenintegrität
3. Betrieb innerhalb kostenloser Tarife
4. einfache Wartbarkeit
5. gute mobile Benutzererfahrung
6. saubere Erweiterbarkeit
7. Performance
8. optische Details

Keine kostenpflichtige Plattform, API, Bibliothek oder Infrastruktur darf ohne ausdrückliche Zustimmung eingeführt werden.

Keine sicherheitskritische Logik darf ausschließlich im Frontend implementiert werden.

Wenn eine Anforderung technisch mehrdeutig ist, wähle für das MVP die einfachste robuste Lösung und dokumentiere die Annahme.

---

## 3. Vorgesehener Technologie-Stack

### Frontend

Bevorzugt:

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- vite-plugin-pwa
- Supabase JavaScript Client

Optional, wenn sinnvoll:

- React Hook Form
- Zod
- date-fns
- Lucide Icons
- Vitest
- Playwright

Vermeide unnötig große Frameworks oder Abhängigkeiten.

### Hosting

Bevorzugt:

- GitHub als Source Repository
- Cloudflare Pages für Build und Hosting
- automatisches Deployment aus dem GitHub-Repository

Es soll mindestens folgende Umgebungen geben:

- lokale Entwicklung
- Production

Preview Deployments von Cloudflare Pages können genutzt werden.

### Backend / Datenbank / Auth

Bevorzugt:

- Supabase PostgreSQL
- Supabase Auth
- Supabase Row Level Security
- PostgreSQL Functions / Supabase RPC für sicherheitskritische Transaktionen

Die Anwendung soll grundsätzlich ohne eigenen klassischen Application Server auskommen.

---

## 4. Kostenregel

Das Projekt ist auf einen kostenlosen Betrieb ausgelegt.

Claude muss deshalb bei neuen Features immer prüfen:

- Kann das Feature innerhalb der bestehenden Architektur umgesetzt werden?
- Erzeugt es laufende Kosten?
- Erfordert es einen kostenpflichtigen API-Key?
- Erfordert es ein Upgrade bei Cloudflare oder Supabase?
- Gibt es eine kostenlose Alternative?

Wenn eine Funktion voraussichtlich Kosten erzeugt, nicht einfach implementieren.

Stattdessen:

1. Problem erklären.
2. kostenlose Alternative nennen.
3. erst nach ausdrücklicher Entscheidung des Projektinhabers umsetzen.

Free-Tier-Limits können sich ändern. Harte Limits deshalb nicht als dauerhafte technische Annahme behandeln.

Für Dashboard-, Planungs- und Matrixansichten gilt zusätzlich verbindlich:

- keine N+1-Abfragen pro Tour, Teilnehmer, Nacht, Restaurant oder Menüpunkt erzeugen,
- zusammengehörige Kennzahlen und Statusdaten bevorzugt mit gebündelten,
  zweckgebundenen Read-RPCs oder vergleichbaren Übersichtsabfragen laden,
- Drilldowns dürfen Details nachladen, sollen aber nicht bereits für eine
  globale Übersicht jede Detailzeile einzeln abrufen,
- neue RPCs bleiben schmal, serverseitig autorisiert und dürfen keine
  generischen Admin-Bypässe schaffen.

---

## 6. Authentifizierung

Für Registrierung und Anmeldung Supabase Auth verwenden.

MVP:

- Registrierung mit E-Mail und Passwort
- E-Mail-Verifikation
- Login
- Logout
- Passwort vergessen
- Passwort zurücksetzen
- persistente Session
- geschützte Routes

Beim Onboarding zusätzlich erfassen:

- eindeutiger Username
- Vorname
- Nachname

Der Klarname ist nicht öffentlich.

Geburtsdatum wird nur benötigt, wenn eine Tour eine Altersanforderung besitzt. Es kann daher zunächst `NULL` sein und erst bei Bedarf ergänzt werden.

#### Umsetzung

`handle_new_user()` übernimmt ein optionales `date_of_birth`-Auth-Metadatum nach
`profiles` (Migration `20260909000000_handle_new_user_date_of_birth.sql`). Der aktuelle
Registrierungsassistent (`RegisterPage`) sendet dieses Feld bewusst **nicht** mehr mit —
es wurde aus der allgemeinen Registrierung entfernt, weil es dort eine unnötige Erhebung
gemäß §7 (Datensparsamkeit) gewesen wäre. Gefüllt wird `date_of_birth` stattdessen erst
gezielt bei Bedarf über das Anmeldeformular einer altersbeschränkten Tour
(`RegistrationForm`, direktes `update` auf `profiles`, siehe §14.3). Der Trigger bleibt
trotzdem bestehen: er ist rein defensiv (verwirft `NULL`, wenn nichts mitgegeben wird)
und stellt sicher, dass ein extern/zukünftig gesetztes Metadatum nicht verworfen würde.

Spätere Erweiterungen können sein:

- Google Login
- Apple Login
- Passkeys

Diese Erweiterungen sind nicht Bestandteil des ersten MVP.

### Sicherheitsregeln

- niemals Passwörter selbst speichern
- niemals Passwort-Hashes in eigenen Tabellen verwalten
- niemals Supabase `service_role` Schlüssel im Browser verwenden
- niemals Secrets ins Repository committen
- `.env` muss durch `.gitignore` ausgeschlossen werden
- `.env.example` ohne echte Secrets bereitstellen
- nur den öffentlichen Supabase Anon/Publishable Key im Frontend verwenden

---

## 7. Datenschutz

Die Anwendung wird voraussichtlich in Deutschland bzw. der EU eingesetzt.

Deshalb datensparsam entwickeln.

Für das MVP nur Daten erheben, die tatsächlich benötigt werden.

Mindestens vorbereiten:

- Datenschutzerklärung
- Impressum
- Zustimmung zur Datenschutzerklärung bei Registrierung
- Möglichkeit zum Logout
- Möglichkeit zur Kontolöschung
- Löschung bzw. Anonymisierung abhängiger Daten berücksichtigen

Keine Tracking- oder Marketing-Cookies im MVP.

Keine Analytics-Plattform einbauen, solange sie nicht ausdrücklich gewünscht wird.

### Identitäts- und Fahrzeugdaten

- Username darf bestätigten Teilnehmern angezeigt werden.
- Vorname und Nachname dürfen anderen Teilnehmern standardmäßig nicht angezeigt werden.
- Kennzeichen dürfen niemals in der normalen Teilnehmeransicht erscheinen.
- Kennzeichen sind nur für den jeweiligen User und Admin sichtbar, soweit erforderlich.
- Geburtsdatum nicht unnötig in Adminlisten anzeigen.
- Bei Altersbeschränkungen bevorzugt nur das Prüfergebnis bzw. errechnete Alter anzeigen.
- Anzahl der Personen im Fahrzeug ist organisatorische Information und standardmäßig nur für den User selbst und Admin sichtbar.
- Die optionale Telefonnummer (§41) sehen nur akzeptierte Freunde; Admins sehen sie nicht.
- Admin-Notizen und Fahrerbewertungen (§42) sehen und pflegen ausschließlich Admins.

---

## 20. Row Level Security

RLS muss auf allen Tabellen mit Benutzer- oder geschützten Tourdaten aktiviert sein.

Die Policies sind Teil der Anwendungssicherheit und müssen getestet werden.

### profiles

Normaler User darf:

- eigenes Profil lesen
- eigenes Profil aktualisieren

Normaler User darf nicht:

- andere Profile direkt auslesen
- Klarnamen anderer User über die REST-API abfragen

Admin darf:

- Profile lesen, soweit für Verwaltung erforderlich

Spätere Freundesfreigaben müssen über eine gezielte sichere RPC/View umgesetzt werden und dürfen nicht durch eine breite Profil-SELECT-Policy entstehen.

### user_roles

Normaler User darf Rollen nicht manipulieren.

Adminprüfung erfolgt über eine sichere serverseitige Helper-Funktion.

### tours

Visitor darf:

- ausschließlich veröffentlichte Public-Tourzeilen lesen

Authenticated User darf ebenfalls veröffentlichte Touren lesen.

Admin darf:

- alle Touren lesen
- erstellen
- ändern

### tour_member_details

Visitor:

- kein Zugriff

Authenticated User:

- Member-Daten veröffentlichter Touren lesen

Admin:

- voller erforderlicher Zugriff

### tour_participant_details

Normaler User darf nur lesen, wenn er für exakt diese Tour:

```text
status = confirmed
```

besitzt.

Admin darf lesen und ändern.

### tour_registrations

Normaler User:

- eigene Registrierung lesen
- keine fremden Registrierungen direkt lesen
- keine direkte Manipulation von Status, `confirmed_by`, Wartelistenstatus usw.

Admin:

- erforderlicher Verwaltungszugriff

Sicherheitskritische Aktionen:

```text
register_for_tour
approve_tour_registration
reject_tour_registration
cancel_tour_registration
update_passenger_count
```

über kontrollierte RPCs abwickeln.

### Fahrzeugliste für bestätigte Teilnehmer

Keine fremden Registrierungszeilen freigeben.

Stattdessen:

```text
get_confirmed_tour_vehicles(tour_id)
```

mit minimalem Rückgabedatensatz.

### Öffentliche Kapazität

Keine Registrierungen öffentlich lesbar machen.

Stattdessen:

```text
get_public_tour_stats(tour_id)
```

oder äquivalente sichere View/RPC.

RLS-Policies, Grants, Views und SQL-Funktionen müssen vollständig als Migration versioniert werden.

---

## 22. Repository-Struktur

Tatsächliche Struktur (Stand Phase 22):

```text
/
├── CLAUDE.md, docs/        Spezifikation (siehe Index)
├── README.md, .env.example
├── src/                    PWA (React, TypeScript, Vite)
│   ├── components/ features/ (admin, auth, notifications, tours)
│   ├── pages/ routes/ hooks/ lib/ types/ utils/
│   └── sw.ts               Service Worker
├── public/                 Manifest, Icons, Offline-Seite
├── supabase/
│   ├── migrations/         versionierte SQL-Migrationen
│   └── functions/          Edge Functions
├── macos/                  native macOS-Admin-App (eigene Regeln: macos/AGENTS.md)
└── .github/workflows/      CI (macOS-Admin-App)
```

Die Struktur darf angepasst werden, wenn es dafür einen klaren technischen Grund gibt. Neue Ordner nur anlegen, wenn die bestehende Struktur nicht passt.

---

## 23. Change Management und laufende Entwicklung

Diese `CLAUDE.md` ist zusammen mit den Dateien unter `docs/` die zentrale und verbindliche Produktspezifikation für **SFT Drive** (siehe Spezifikations-Index).

Neue Anforderungen sollen bevorzugt **additiv** ergänzt werden. Bereits implementierte oder aktuell in Arbeit befindliche Bereiche dürfen nicht grundlos neu gebaut oder großflächig refaktoriert werden.

Regeln:

1. Prüfen, ob die neue Anforderung bestehende Datenmodelle, RLS, RPCs, Routes oder UI-Flows beeinflusst.
2. Wenn keine zwingende Änderung nötig ist, bestehende Architektur unverändert lassen.
3. Neue Features bevorzugt modular ergänzen.
4. Wenn bestehende Datenmodelle erweitert werden müssen, nur die minimal notwendige Migration erstellen.
5. Keine bereits funktionierende Phase erneut implementieren.
6. Keine parallele zweite Architektur für dieselbe Funktion einführen.
7. Keine zweite Auth-, Notification-, Tour- oder User-Lösung neben der bestehenden bauen.
8. Neue Anforderungen klar einer bestehenden oder neuen Entwicklungsphase zuordnen.
9. Bestehende Tests beibehalten und nur dort ergänzen, wo ein Test-Framework existiert (§24.1).
10. Breaking Changes vermeiden.
11. Wenn ein Breaking Change unvermeidbar ist, Auswirkungen vor der Umsetzung dokumentieren.
12. Datenmigrationen müssen versioniert und nachvollziehbar sein.
13. Bereits gespeicherte historische Daten dürfen nicht unbeabsichtigt überschrieben oder gelöscht werden.
14. `CLAUDE.md` und die darin indexierten Dateien unter `docs/` bilden gemeinsam die Single Source of Truth. Keine konkurrierende zweite Haupt-Spezifikation anlegen. Neue verbindliche Regeln gehören in die thematisch passende Datei; `CLAUDE.md` bleibt auf Dauerregeln und den Index beschränkt.

Wenn eine neue Anforderung bereits teilweise durch bestehende Funktionen abgedeckt wird, vorhandene Funktionen erweitern statt Duplikate zu erzeugen.

---

## 24. Coding-Regeln für Claude

Bei jeder Implementierung:

1. bestehenden Code zuerst lesen und vorhandene Architektur respektieren
2. keine Dateien unnötig komplett neu schreiben
3. kleine nachvollziehbare Änderungen bevorzugen
4. TypeScript strikt typisieren
5. kein `any`, wenn vermeidbar
6. keine Secrets hardcoden
7. keine sicherheitskritische Prüfung ausschließlich im Browser
8. Fehlerbehandlung implementieren
9. nach jeder relevanten Änderung prüfen (§24.1, Schwelle in §24.2)
10. keine Abhängigkeit ohne echten Nutzen hinzufügen
11. Migrationen niemals nur manuell im Dashboard dokumentieren — SQL im Repository ablegen
12. README bei Setup-Änderungen aktualisieren
13. Projektname in UI, Manifest, README und Metadaten konsistent als `SFT Drive` führen
14. keine alten generischen oder abweichenden Produktnamen neu einführen

Wenn du einen Fehler findest, behebe nicht ungefragt große, nicht zusammenhängende Bereiche des Projekts.

### 24.1 Prüfen und Bauen

PWA (Repo-Wurzel):

- `npm run build` (führt `tsc -b` und `vite build` aus) nach jeder relevanten Änderung ausführen.
- `npm run lint` (ESLint) ausführen.
- Für die PWA gibt es derzeit **kein Test-Framework und keine automatisierten Tests**. Keine Testläufe behaupten oder erfinden. Verhalten stattdessen über Build, Lint und manuelle Prüfung der betroffenen Abläufe absichern und im Ergebnis ausdrücklich nennen, was nicht geprüft wurde.
- SQL-Migrationen im Repository ablegen. Konnten sie nicht gegen eine Datenbank ausgeführt werden, im Ergebnis „nicht gegen die Datenbank getestet“ vermerken.

macOS-App (`macos/`): Build und Tests über `macos/scripts/check.sh` (nur auf einem Mac mit Xcode 16.4+); weitere Regeln in `macos/AGENTS.md`.

### 24.2 Was „relevant“ und „größer“ bedeutet

Eine Änderung ist **relevant** (Build und Lint sind Pflicht), sobald sie eine Datei unter `src/`, `supabase/` oder `public/` berührt. Reine Änderungen an `*.md` sind nicht relevant.

Eine Aufgabe ist **größer** (Vorab-Notiz nach §31 ist Pflicht), sobald mindestens eines zutrifft:

- eine neue Migration, ein neues RPC oder eine neue Edge Function,
- eine Änderung an RLS, Rollen oder Sichtbarkeitsstufen,
- eine neue Route oder Seite,
- mehr als fünf geänderte Dateien unter `src/`.

### 24.3 Abschlussbericht

Jede Aufgabe endet mit:

1. was geändert wurde (Dateien und Zweck),
2. Ergebnis von Build und Lint oder die Begründung, warum sie nicht liefen,
3. was **nicht** geprüft wurde (manuelle Abläufe, Migrationen ohne Datenbanklauf),
4. der nächste sinnvolle Schritt.

---

## 25. Security Checklist

Vor jedem Release sowie bei jeder Änderung an RLS, RPCs, Migrationen, Links oder Exporten prüfen:

- [ ] RLS auf allen relevanten Tabellen aktiv
- [ ] kein Service-Role-Key im Client
- [ ] keine Secrets im Git-Repository
- [ ] Adminrechte serverseitig geprüft
- [ ] User kann keine fremden Profile direkt lesen
- [ ] User kann keine fremden Profile ändern
- [ ] User kann keine fremden Registrierungen direkt lesen
- [ ] User kann keine fremden Registrierungen ändern
- [ ] öffentliche `tours`-Tabelle enthält keine Participant-Secrets
- [ ] Kurviger-Link liegt nicht in einer öffentlich lesbaren Tabelle
- [ ] Zello-Link liegt nicht in einer öffentlich lesbaren Tabelle
- [ ] privater Treffpunkt liegt nicht in einer öffentlich lesbaren Tabelle
- [ ] Participant-Inhalte sind nur für `confirmed` erreichbar
- [ ] `pending` erhält keine Participant-Inhalte
- [ ] `waitlisted` erhält keine Participant-Inhalte
- [ ] Fahrzeugliste gibt keine unberechtigt freigegebenen Klarnamen aus (Klarnamen nur bei akzeptierter Freundschaft, §34.1)
- [ ] Fahrzeugliste gibt keine Kennzeichen aus
- [ ] Fahrzeugliste gibt keine fremde Personenzahl aus
- [ ] öffentliche Kapazitätsabfrage gibt keine Userdaten aus
- [ ] Tourkapazität atomar geschützt
- [ ] parallele Anmeldungen können `max_vehicles` nicht überschreiten
- [ ] Admin-Bestätigung kann `max_vehicles` nicht umgehen
- [ ] Wartelisten-Nachrücken ist atomar
- [ ] Draft-Touren nicht öffentlich erreichbar
- [ ] Eingaben serverseitig validiert
- [ ] Altersprüfung serverseitig
- [ ] Leistungsprüfung serverseitig
- [ ] Kennzeichenpflicht serverseitig
- [ ] Passenger-Deadline serverseitig
- [ ] `SECURITY DEFINER` Funktionen haben sicheren `search_path`
- [ ] RPCs verwenden `auth.uid()` statt clientgelieferter User-ID
- [ ] Formulare gegen offensichtlichen Missbrauch abgesichert
- [ ] kein unsicheres HTML-Rendering
- [ ] externe Links sicher geöffnet (`noopener`/`noreferrer`, wenn neues Fenster)
- [ ] von Admins hinterlegte Links nur über `safeExternalUrl()` (`src/utils/safeUrl.ts`) als `href` rendern — erlaubt nur `http`/`https`/`zello`, nie `javascript:`
- [ ] CSV-Exporte gegen Formel-Injection geschützt (`=`, `+`, `-`, `@` am Zellanfang; PWA `src/utils/csv.ts`, Mac `CSV.cell`)
- [ ] Auth Redirect URLs korrekt
- [ ] Account-Deletion getestet

---

## 31. Arbeitsweise bei weiterer Entwicklung

Das Repository ist produktiv aufgebaut und nicht mehr leer. Die ursprünglichen Initialisierungsschritte sind abgeschlossen und dürfen nicht erneut ausgeführt werden.

Bei jeder neuen Aufgabe:

1. Die laut Index zuständige Datei unter `docs/`, relevante bestehende Komponenten, Migrationen, RPCs und Edge Functions zuerst lesen.
2. Prüfen, ob die gewünschte Funktion bereits vollständig oder teilweise existiert.
3. Bestehende Architektur erweitern statt parallele Lösungen aufzubauen.
4. Datenbankänderungen als neue versionierte Migration hinzufügen; bereits produktiv angewendete Migrationen nicht nachträglich umschreiben.
5. RLS, Berechtigungen und serverseitige Validierung bei jeder Datenmodelländerung explizit prüfen.
6. Bestehende Produktionsdaten und historische Tour-/Registrierungsdaten erhalten.
7. Bei PWA-/Service-Worker-Änderungen besonders auf bestehendes `injectManifest`-, Push- und Offline-Verhalten achten.
8. Build und Linter nach relevanten Änderungen ausführen (Befehle: §24.1).
9. Regressionstests nur dort ergänzen, wo ein Test-Framework existiert (aktuell nur `macos/`). Sonst die betroffene Kernanforderung im Ergebnis ausdrücklich als manuell zu prüfen nennen.
10. Deployment-relevante Änderungen in README bzw. im Abschnitt `Aktueller Deployment-Stand` (`docs/07`) dokumentieren.

Vor größeren Features zuerst kurz festhalten:

- welche bestehenden Module betroffen sind,
- welche Migrationen/RPCs/Edge Functions erweitert werden,
- ob laufende Kosten entstehen können,
- welche Security- und RLS-Risiken bestehen,
- wie Rückwärtskompatibilität sichergestellt wird.

Nach jeder größeren Änderung:

- Fehler beheben,
- Build und Lint ausführen (§24.1),
- `CLAUDE.md` nur dann erweitern, wenn eine neue verbindliche Produktentscheidung oder dauerhafte technische Erkenntnis hinzugekommen ist,
- nächsten sinnvollen Schritt nennen.

---

## 32. Entscheidungsregel

Wenn du zwischen einer einfachen und einer komplexen Lösung wählen kannst, bevorzuge die einfache Lösung, sofern sie:

- sicher ist,
- die Anforderungen erfüllt,
- keine technische Sackgasse erzeugt,
- kostenlos betrieben werden kann.

Keine unnötige Enterprise-Architektur für ein kleines Community-Projekt aufbauen.

---

## 33. Aktuelle Kernanforderung in einem Satz

Baue **SFT Drive** als sichere, mobile, installierbare Web-App für Sportwagen-Ausfahrten weiter: Öffentliche Tourinfos sind frei sichtbar, Anmeldungen erfolgen pro Fahrzeug mit atomar geschützter Kapazität, Warteliste und automatischer oder manueller Bestätigung; geschützte Inhalte bleiben serverseitig geschützt, Klarnamen sind nur bei akzeptierter Freundschaft sichtbar (§34.1) und Kennzeichen anderer Teilnehmer nie.

---
