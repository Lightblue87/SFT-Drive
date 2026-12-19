# SFT Drive — Entwicklungsphasen 12–22 (§34–§37, §41–§42)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 34. Entwicklungsphasen 12–15

Diese Phasen bauen additiv auf dem produktiven Stand der Phasen 1–11 auf. Aussagen in
§28/§29, die diese vier Themen noch nur als allgemeine spätere Erweiterung aufführen,
bleiben als Historienreferenz bestehen; für die konkrete Planung gilt dieser Abschnitt.
Alle vier Phasen sind inzwischen umgesetzt (siehe §34.1–§34.4).

Reihenfolge:

```text
Phase 12 — Freunde und Klarnamenfreigabe (umgesetzt)
Phase 13 — Persönliche Fahrzeuggarage (umgesetzt)
Phase 14 — Zeitgesteuerter Check-in am Treffpunkt (umgesetzt, ohne automatische Benachrichtigung)
Phase 15 — Tagesrouten für Mehrtagestouren (umgesetzt)
```

### 34.1 Phase 12 — Freunde und Klarnamenfreigabe

Die Freundschaftsfunktion hat aktuell genau einen Zweck: gegenseitige
Klarnamenfreigabe. Sie besitzt aktuell keine weiteren Social-Funktionen —
keine Posts, Activity Feeds, Direktnachrichten oder ähnliche Funktionen.

Ablauf:

1. User A sucht User B über den Username.
2. User A sendet eine Freundschaftsanfrage.
3. Solange die Anfrage `pending` ist, werden keine Klarnamen freigegeben.
4. User B nimmt die Anfrage an.
5. Mit der Annahme stimmen beide Seiten der gegenseitigen Klarnamenfreigabe zu.
6. Bei `friendships.status = accepted` dürfen beide Nutzer gegenseitig Vor- und Nachnamen sehen.
7. Wird die Freundschaft beendet, entfällt die Klarnamenfreigabe sofort für beide Seiten.

Grundregeln:

- User sollen andere Mitglieder primär über den **Username** finden können.
- Die Suche darf keine E-Mail-Adressen, Geburtsdaten oder andere privaten Profildaten offenlegen.
- Der Empfänger kann die Anfrage annehmen oder ablehnen.
- Eine bestehende Freundschaft kann von beiden Seiten beendet werden.
- Es gibt **keinen** separaten Schalter „Meinen Klarnamen freigeben“ — die akzeptierte Freundschaft selbst ist die gegenseitige Klarnamenfreigabe.
- Es gibt **keine** gerichtete/einseitige Klarnamenfreigabe.
- Bis Phase 12 implementiert ist, bleibt das aktuelle Produktionsverhalten: Teilnehmer sehen keine Klarnamen.

Datenmodell — nur eine `friendships`-Beziehung, keine zusätzliche Tabelle für gerichtete Freigaben (insbesondere **keine** `friend_name_shares`):

```text
friendships
id UUID PRIMARY KEY
requester_id UUID REFERENCES auth.users(id)
addressee_id UUID REFERENCES auth.users(id)
status TEXT                 -- pending | accepted | rejected
created_at TIMESTAMPTZ
accepted_at TIMESTAMPTZ NULL
updated_at TIMESTAMPTZ
```

Regeln zum Datenmodell:

- Selbst-Freundschaften (`requester_id = addressee_id`) verhindern.
- Eine akzeptierte Freundschaft muss eindeutig zwischen genau zwei Usern bestehen; inverse Doppelbeziehungen (A→B und B→A gleichzeitig) verhindern.

Sicherheitsregeln:

- Ein User darf ausschließlich über seinen eigenen Account (`auth.uid()`, serverseitig bestimmt) Freundesanfragen senden und eigene Anfragen/Freundschaften bearbeiten.
- Keine breite SELECT-Policy auf `profiles` einführen.
- Die Ausgabe der Klarnamen erfolgt ausschließlich über kontrollierte RPCs/Views oder durch eine gezielte, sichere Erweiterung bestehender Teilnehmer-RPCs (siehe §8.9 Phase-12-Ausnahme).
- `first_name`/`last_name` dürfen nur an einen Caller ausgegeben werden, der mit dem betreffenden User eine akzeptierte Freundschaft besitzt, oder an Admins im bereits erlaubten administrativen Kontext.
- E-Mail, Kennzeichen, Geburtsdatum und sonstige private Daten werden durch die Freundschaft **niemals** freigegeben.
- Einzige Ausnahme seit Phase 21 (§41): eine vom User **freiwillig** hinterlegte Telefonnummer, solange er die Freigabe nicht pausiert hat.

Teilnehmerliste einer Tour:

Standard ohne akzeptierte Freundschaft:

```text
S4shadow
Audi S4 · 440 PS
```

Bei akzeptierter Freundschaft zwischen Caller und Fahrer:

```text
Mirko · S4shadow
Audi S4 · 440 PS
```

Die bestehende Teilnehmer-Fahrzeugliste darf also optional den durch eine akzeptierte Freundschaft freigegebenen Klarnamen ergänzen, aber niemals die bisherigen Datenschutzgrenzen für andere Teilnehmer lockern.

UI mindestens:

- Freunde
- Eingehende Anfragen
- Ausgehende Anfragen
- Freund hinzufügen / Anfrage senden
- Anfrage annehmen / ablehnen
- Freundschaft beenden

### 34.2 Phase 13 — Persönliche Fahrzeuggarage

Ziel ist, wiederkehrende Touranmeldungen zu vereinfachen, ohne die bereits bewährten historischen Fahrzeug-Snapshots in `tour_registrations` aufzugeben.

Mögliches Datenmodell:

```text
vehicles
id UUID PRIMARY KEY
user_id UUID REFERENCES auth.users(id)
manufacturer TEXT NOT NULL
model TEXT NOT NULL
power_ps INTEGER NOT NULL
license_plate TEXT NULL
is_default BOOLEAN DEFAULT FALSE
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Regeln:

- Ein User kann mehrere eigene Fahrzeuge speichern.
- Ein Fahrzeug kann als Standardfahrzeug markiert werden.
- User dürfen ausschließlich eigene Fahrzeuge lesen, anlegen, ändern und löschen.
- Kennzeichen bleiben privat und unterliegen denselben Sichtbarkeitsregeln wie bisher.
- Die Garage ist eine Komfortfunktion und darf die bestehende sichere Touranmeldung nicht schwächen.
- Bei einer Touranmeldung kann ein gespeichertes Fahrzeug ausgewählt werden.
- Hersteller, Modell, Leistung und ggf. Kennzeichen werden beim Anmelden weiterhin als **Snapshot** in `tour_registrations` kopiert.
- `tour_registrations` darf nicht nur auf `vehicles.id` verweisen und die historischen Daten dynamisch aus der Garage lesen.
- Eine spätere Änderung oder Löschung eines Garage-Fahrzeugs darf vergangene Touranmeldungen und das Tourenarchiv nicht verändern.
- Mindest-/Maximalleistung und Kennzeichenpflicht werden weiterhin serverseitig anhand der in die Registrierung übernommenen Werte geprüft.
- Bestehende Nutzer und bestehende Registrierungsflows müssen rückwärtskompatibel bleiben; die Garage darf nicht erzwingen, dass historische oder bereits aktive Registrierungen migriert werden.

**Umsetzungsstand:** implementiert (Migration `20260908093000_vehicle_garage.sql`,
lokal gegen eine echte `authenticated`-Rolle getestet: RLS isoliert fremde
Fahrzeuge vollständig, ein DB-Trigger sorgt dafür, dass beim Markieren eines
Fahrzeugs als Standard automatisch genau ein Standardfahrzeug pro User
bestehen bleibt). Reines Self-Service-CRUD über RLS (kein RPC nötig, analog
`push_subscriptions`) unter `/profile/vehicles`. Das Anmeldeformular
(`RegistrationForm`) lädt die gespeicherten Fahrzeuge, wählt das
Standardfahrzeug vor und befüllt die Formularfelder daraus — die Auswahl
kopiert die Werte lediglich als Ausgangspunkt in die Formularfelder, die
RPC `register_for_tour` erhält weiterhin nur die Snapshot-Werte, nie eine
`vehicles.id`.

### 34.3 Phase 14 — Zeitgesteuerter Check-in am Treffpunkt

Ziel ist ein sehr leicht erreichbarer Self-Check-in für bestätigte Teilnehmer rund um die in der Tour vorhandene Treffpunktzeit `meeting_at`.

Pro Tour konfigurierbar:

```text
check_in_enabled BOOLEAN DEFAULT FALSE
check_in_open_minutes_before INTEGER DEFAULT 30
check_in_close_minutes_after INTEGER DEFAULT 15
```

Verbindliche Standardwerte:

```text
Öffnung: 30 Minuten vor meeting_at
Schließung: 15 Minuten nach meeting_at
```

Diese Werte werden bei Aktivierung als Standard verwendet und müssen vom Admin nicht bei jeder Tour neu eingegeben werden. Der Admin kann sie pro Tour individuell ändern.

Regeln für die Konfiguration:

- `meeting_at` ist Voraussetzung für den zeitgesteuerten Check-in.
- Vor- und Nachlauf müssen `>= 0` sein.
- `0` ist erlaubt, z. B. um den Check-in exakt zur Treffpunktzeit zu schließen.
- Check-in-Fenster wird aus `meeting_at` und den beiden konfigurierten Minutenwerten berechnet.
- Das Ende des Check-in-Fensters bedeutet **nicht**, dass die Gruppe bis zu diesem Zeitpunkt warten muss.
- Ein verpasster Check-in storniert eine bestätigte Teilnahme nicht automatisch.

Registrierung mindestens ergänzen um:

```text
checked_in_at TIMESTAMPTZ NULL
checked_in_by UUID NULL
```

Self-Check-in bevorzugt über eine kontrollierte RPC, beispielsweise:

```text
check_in_to_tour(tour_id)
```

Die Funktion prüft serverseitig mindestens:

1. Caller ist authentifiziert.
2. Caller besitzt für die Tour eine eigene Registrierung mit `status = confirmed`.
3. Check-in ist für die Tour aktiviert.
4. `meeting_at` ist gesetzt.
5. aktuelle **Serverzeit** liegt innerhalb des gültigen Check-in-Fensters.
6. Registrierung ist noch nicht eingecheckt.
7. Tour ist nicht abgesagt/archiviert bzw. fachlich nicht für Check-in gesperrt.
8. `checked_in_at` wird ausschließlich serverseitig mit `now()` gesetzt.

Teilnehmer-UX:

Während des Check-in-Fensters muss auf der Touransicht ein sehr leicht erreichbarer, prominenter Button erscheinen:

```text
✓ Am Treffpunkt angekommen
```

Nach erfolgreichem Check-in:

```text
✓ Angekommen · 09:18
```

Außerhalb des Fensters darf der Self-Check-in nicht mehr möglich sein.

Admin-UX:

- Anzahl bestätigter Fahrzeuge
- Anzahl eingecheckter Fahrzeuge
- Anzahl noch nicht eingecheckter Fahrzeuge
- Check-in-Zeit je Teilnehmer
- Admin darf einen bestätigten Teilnehmer auch außerhalb des Self-Check-in-Fensters manuell als angekommen markieren bzw. organisatorisch korrigieren.

Benachrichtigung:

- Beim Öffnen des Check-in-Fensters kann die bestehende Notification-Infrastruktur für eine In-App-Mitteilung und optional Push genutzt werden.
- Keine zweite Push-Infrastruktur bauen.
- Ein eigener Typ wie `CHECK_IN_OPEN` ist zulässig.
- Deep Link führt direkt zur Tourdetailseite, auf der der Check-in-Button sichtbar ist.

Tourarchiv:

- `checked_in_at` kann künftig genutzt werden, um tatsächliche Anwesenheit von einer lediglich bestätigten Registrierung zu unterscheiden.
- Bestehende historische Touren ohne Check-in-Daten dürfen dadurch nicht aus dem Archiv verschwinden oder rückwirkend als "nicht teilgenommen" bewertet werden.

**Umsetzungsstand:** implementiert (Migration `20260908100000_check_in.sql`,
lokal gegen eine echte `authenticated`-Rolle getestet: Fenstergrenzen zu
früh/zu spät, Doppel-Check-in, fehlende eigene Registrierung und der
Admin-Override außerhalb des Fensters wurden alle korrekt abgewiesen bzw.
akzeptiert). Self-Check-in über `check_in_to_tour`, Admin-Override über
`admin_set_checked_in` (auch außerhalb des Fensters möglich). Frontend:
`CheckInButton` auf der Tourdetailseite (nur sichtbar innerhalb des
clientseitig berechneten Fensters — die eigentliche Prüfung bleibt
serverseitig), Treffpunktzeit sowie Check-in-Konfiguration im
Admin-Tourformular editierbar (bisher gab es dort noch kein Feld für
`meeting_at`), Status/manueller Toggle in der Teilnehmerverwaltung inklusive
"Eingecheckt: X / Y"-Zähler. Die in §34.3 als optional formulierte
automatische `CHECK_IN_OPEN`-Benachrichtigung (Push/In-App beim Öffnen des
Fensters) ist **nicht** Teil dieser Umsetzung.

### 34.4 Phase 15 — Tagesrouten für Mehrtagestouren

SFT Drive soll **kein eigenes Roadbook und keine doppelte Routen-/Stoppplanung** aufbauen. Die eigentliche Tourenplanung bleibt in Kurviger, Google Maps oder Apple Karten.

Für Mehrtagestouren (`end_date > start_date`) wird pro Kalendertag genau **ein optionales Routen-Linkfeld** bereitgestellt.

Beispiel im Admin-Formular:

```text
Tag 1 · 18.06.2027
Routen-Link: [________________]

Tag 2 · 19.06.2027
Routen-Link: [________________]

Tag 3 · 20.06.2027
Routen-Link: [________________]
```

Regeln:

- Die Tage werden automatisch aus `start_date` bis einschließlich `end_date` abgeleitet.
- Der Admin muss die einzelnen Daten nicht manuell anlegen.
- Pro Tag gibt es genau ein Feld `route_url`.
- Das Feld ist optional.
- Der Link darf auf Kurviger, Google Maps, Apple Karten oder eine andere sinnvolle Routen-URL zeigen.
- Es gibt **keine separate Anbieter-Auswahl** im Admin-Formular.
- Ist kein Link hinterlegt, wird für diesen Tag kein Routen-Button angezeigt.
- Die App speichert keine duplizierten Zwischenstopps, Tankstellen, Restaurantdaten oder Roadbook-Informationen aus der externen Routenplanung.
- Eintägige Touren verwenden weiterhin den bestehenden Routen-Link auf Tour-Ebene und benötigen keine Tagesetappe nur für diesen Zweck.
- Tagesrouten sind Participant-Inhalte: nur bestätigte Teilnehmer der jeweiligen Tour und Admins dürfen sie abrufen.

Vorhandenes Datenmodell `tour_stages` weiterverwenden. Zielzustand mindestens:

```text
tour_stages
id UUID PRIMARY KEY
tour_id UUID REFERENCES tours(id)
stage_date DATE
stage_number INTEGER
route_url TEXT NULL
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Die bestehende produktive Historie enthält bereits ein früher vorgesehenes Feld `kurviger_url`. Dieses nicht durch rückwirkendes Umschreiben einer alten Migration entfernen oder umbenennen. Bei Umsetzung von Phase 15:

- `route_url` über eine **neue Migration** ergänzen,
- vorhandene `kurviger_url`-Werte, falls welche existieren, sicher übernehmen oder als Fallback berücksichtigen,
- anschließend für neue UI-Flows `route_url` als anbieterneutrales Feld verwenden.

Optionale Anbieter-Erkennung:

Die App darf anhand bekannter URL-/Host-Muster automatisch die Button-Beschriftung anpassen, ohne dass der Admin den Anbieter auswählen muss.

Beispiele:

```text
Kurviger-URL       → Route in Kurviger öffnen
Google-Maps-URL    → Route in Google Maps öffnen
Apple-Maps-URL     → Route in Apple Karten öffnen
sonstige URL       → Route öffnen
```

Die Erkennung ist reine UX-Verbesserung. Die Berechtigung und Speicherung hängen nicht vom erkannten Anbieter ab.

**Umsetzungsstand:** implementiert (Migration `20260908103000_tour_stage_route_url.sql`
ergänzt lediglich `route_url` auf dem bereits bestehenden `tour_stages` —
die alte Migration `20260907080350` mit `kurviger_url` und den übrigen
Spalten bleibt unverändert; lokal gegen eine echte `authenticated`-Rolle
bestätigt, dass Nicht-Teilnehmer weiterhin keine Etappenzeilen lesen
können). Admin-Verwaltung unter `/admin/tours/:id/stages`
(verlinkt aus der Tourenverwaltung als "Tagesrouten verwalten", nur bei
`end_date > start_date`) leitet die Tage automatisch aus `start_date`/
`end_date` ab und bietet pro Tag genau ein Routen-Linkfeld — bereits
vorhandene `kurviger_url`-Werte werden dort als Vorbefüllung berücksichtigt.
Auf der Tourdetailseite sehen bestätigte Teilnehmer einer Mehrtagestour
einen "Tagesrouten"-Abschnitt mit einem Button pro Tag (Beschriftung anhand
der URL erkannt: Kurviger/Google Maps/Apple Karten/generisch), der auf
`route_url` zurückgreift und ansonsten auf das vorhandene `kurviger_url`
zurückfällt. Eintägige Touren sind unverändert und nutzen weiterhin den
bestehenden Haupt-Kurviger-Link auf Tour-Ebene.

### 34.5 Gemeinsame Regeln für Phasen 12–15

- Noch nicht implementierte Punkte niemals als produktiv vorhanden darstellen.
- Bestehende Migrationen nicht rückwirkend ändern.
- Neue Tabellen/Felder/RPCs ausschließlich über neue versionierte Migrationen ergänzen.
- RLS und serverseitige Berechtigungsprüfung sind Bestandteil jeder Phase.
- Bestehende Auth-, Tour-, Registrierungs-, Notification- und Archivlogik weiterverwenden statt parallele Systeme aufzubauen.
- Kein `service_role` im Client.
- Keine zusätzlichen laufenden Kosten ohne ausdrückliche Entscheidung.
- Historische Registrierungs- und Archivdaten müssen erhalten bleiben.
- Nach jeder Phase Build, Linter und relevante RLS-/RPC-/Regressionstests ausführen.

---

## 35. Entwicklungsphasen 16–18

Diese Phasen ergänzen die in §34 festgelegte Roadmap additiv und verwenden die
bestehenden Tour-, Registrierungs-, Restaurant- und Notification-Strukturen weiter.
Alle drei sind inzwischen umgesetzt (siehe §35.1–§35.3).

Reihenfolge:

```text
Phase 16 — Teilnehmer- und Restaurant-Export / digitales Teilen (umgesetzt)
Phase 17 — Tour-Kommunikation über WhatsApp-Gruppenlink (umgesetzt)
Phase 18 — Vormerkung vor Öffnung der Touranmeldung (umgesetzt)
```

### 35.1 Phase 16 — Teilnehmer- und Restaurant-Export / digitales Teilen

Die organisatorische Kommunikation erfolgt überwiegend digital, insbesondere per E-Mail, WhatsApp, iMessage und vergleichbaren Diensten. Deshalb liegt der Schwerpunkt nicht auf Druck- oder PDF-Workflows, sondern auf einfach digital weiterverwendbaren Daten.

Ziele:

- Admin kann Teilnehmerdaten einer Tour als **CSV** exportieren.
- Admin kann Restaurantbestellungen als **CSV** exportieren.
- Zusätzlich soll eine kompakte Textzusammenfassung über die native Teilen-Funktion des Geräts weitergegeben werden können.
- Wenn die Web Share API auf dem Gerät nicht verfügbar ist, dient `In Zwischenablage kopieren` als Fallback.
- SFT Drive integriert dafür keine E-Mail-, WhatsApp- oder iMessage-API; das Betriebssystem bzw. der Browser übergibt den Inhalt an die vom Nutzer gewählte App.

Teilnehmerexport:

- ausschließlich für Admins,
- standardmäßig nur organisatorisch notwendige Daten,
- mindestens Username, Fahrzeughersteller, Modell, Leistung, Status und Personenzahl,
- Klarname und Kennzeichen nur dann in einen Export aufnehmen, wenn der Admin diese Daten für den konkreten organisatorischen Zweck ausdrücklich auswählt,
- keine Geburtsdaten, Auth-Daten oder sonstigen unnötigen Profildaten exportieren.

Restaurant-Export:

- aggregierte Gesamtmengen je Menüposition,
- bestätigte Gesamtpersonenzahl,
- optional fahrzeug-/registrierungsbezogene Detailansicht mit den bereits für Admins sichtbaren Bestelldaten,
- keine zusätzliche Export-Datenhaltung aufbauen; Export immer aus dem aktuellen autorisierten Datenbestand erzeugen.

Beispiel für teilbaren Text:

```text
Harz Tour — Teilnehmer
18 bestätigte Fahrzeuge · 31 Personen

S4shadow · Audi S4 · 440 PS · 2 Personen
RS3Tom · Audi RS3 · 400 PS · 1 Person
```

Beispiel Restaurant:

```text
Restaurant Berggasthof
31 Personen

12 × Schnitzel
8 × Burger
6 × Currywurst
5 × Veggie Bowl
```

Die Export-/Share-Funktionen dürfen bestehende RLS- und Admin-Grenzen niemals umgehen.

**Umsetzungsstand:** implementiert, ohne Datenbankänderung — reine Frontend-
Funktionalität auf den bereits vorhandenen, RLS-geschützten Daten. `src/utils/csv.ts`
(minimaler CSV-Export als Blob-Download) und `src/utils/share.ts`
(`navigator.share`, Fallback `navigator.clipboard.writeText`). In
`/admin/tours/:id/registrations`: CSV-Export und Textzusammenfassung teilen,
mit einer Checkbox "Klarname & Kennzeichen einschließen" (Standard: aus). In
`/admin/tours/:id/stops/:stopId` (Restaurant-Auswertung): CSV-Export der
fahrzeugbezogenen Bestellungen und Textzusammenfassung der aggregierten
Mengen teilen.

### 35.2 Phase 17 — Tour-Kommunikation über WhatsApp-Gruppenlink

Für Ausfahrten wird bereits außerhalb von SFT Drive pro Tour eine WhatsApp-Gruppe für Austausch und Detailfragen genutzt. SFT Drive soll diese Kommunikation **nicht nachbauen**, sondern lediglich den passenden Gruppenlink sicher an die bestätigten Teilnehmer ausliefern.

`tour_participant_details` kann dafür über eine neue Migration ergänzt werden um:

```text
whatsapp_group_url TEXT NULL
```

Regeln:

- Feld ist pro Tour optional.
- Admin kann den WhatsApp-Einladungslink in der Tourverwaltung hinterlegen und ändern.
- Der Link ist Participant-Inhalt und darf nur an Admins und bestätigte Teilnehmer der jeweiligen Tour ausgeliefert werden.
- `pending`, `waitlisted`, `rejected`, `cancelled`, normale Mitglieder ohne bestätigte Teilnahme und Visitor erhalten den Link nicht.
- Der Link darf nicht in einer öffentlich lesbaren `tours`-Zeile gespeichert werden.
- Externe URL sicher öffnen; bei neuen Fenstern `noopener`/`noreferrer` beachten.
- Keine WhatsApp API, keine Chat-Synchronisation und kein automatisches Hinzufügen/Entfernen von Gruppenmitgliedern implementieren.
- Die tatsächliche Gruppenmitgliedschaft wird weiterhin vollständig in WhatsApp verwaltet.

Teilnehmer-UX:

```text
WhatsApp-Gruppe
[ WhatsApp-Gruppe öffnen ]
```

Ist kein Link hinterlegt, wird kein WhatsApp-Button angezeigt.

**Umsetzungsstand:** implementiert (Migration `20260908110000_whatsapp_group_url.sql`
ergänzt lediglich `whatsapp_group_url` auf dem bereits bestehenden
`tour_participant_details` — RLS dort war bereits korrekt, keine
Policy-Änderung nötig). Admin-Feld im Tourformular neben Kurviger/Zello,
Button auf der Tourdetailseite für bestätigte Teilnehmer, nur sichtbar wenn
ein Link hinterlegt ist.

### 35.3 Phase 18 — Vormerkung vor Öffnung der Touranmeldung

Touren können deutlich vor dem eigentlichen Anmeldestart veröffentlicht werden. Damit frühe Sichtbarkeit nicht dazu führt, dass lange im Voraus unverbindlich belegte Plätze die echte Kapazität blockieren, wird eine **Vormerkung** strikt von der verbindlichen Touranmeldung getrennt.

Grundprinzip:

```text
Vormerken = Informiere mich, sobald die reguläre Anmeldung geöffnet ist.
```

Eine Vormerkung:

- reserviert **keinen** Fahrzeugplatz,
- zählt nicht gegen `max_vehicles`,
- erzeugt keinen `pending`-, `confirmed`- oder `waitlisted`-Status,
- verschafft keinen Vorrang und kein Vorbuchungsrecht,
- wird nicht automatisch in eine Touranmeldung umgewandelt.

Vorgeschlagenes Datenmodell:

```text
tour_interests
id UUID PRIMARY KEY
tour_id UUID REFERENCES tours(id)
user_id UUID REFERENCES auth.users(id)
created_at TIMESTAMPTZ
registration_open_notified_at TIMESTAMPTZ NULL
UNIQUE(tour_id, user_id)
```

RLS / Aktionen:

- nur eingeloggte User können sich vormerken,
- User kann ausschließlich die eigene Vormerkung anlegen, lesen und entfernen,
- Self-Service bevorzugt über kontrollierte RPCs bzw. eng gefasste RLS,
- Admin darf pro Tour die Anzahl der Vormerkungen sehen,
- Admin benötigt für die normale Übersicht keine privaten Profildaten der vorgemerkten User,
- Account-Löschung muss die zugehörigen Vormerkungen sauber entfernen.

Voraussetzung für eine Vormerkung:

- Tour ist für den User sichtbar bzw. veröffentlicht,
- `registration_open_at` liegt in der Zukunft,
- die reguläre Anmeldung ist noch nicht geöffnet.

Sobald die Anmeldung geöffnet ist, wird `Vormerken` durch die normale Touranmeldung ersetzt.

Teilnehmer-UX vor dem Anmeldestart:

```text
Anmeldung öffnet am 01.03.2027 · 18:00 Uhr

[ Für diese Tour vormerken ]
```

Nach Vormerkung:

```text
★ Für diese Tour vorgemerkt
Du wirst benachrichtigt, sobald die Anmeldung öffnet.
```

Der User kann die Vormerkung vor dem Anmeldestart wieder entfernen.

Admin-UX:

```text
Vorgemerkt: 27
Max. Fahrzeuge: 20
```

Die Zahl dient ausschließlich als Interessensindikator und beeinflusst die spätere Kapazitätslogik nicht.

#### Verbindliche Benachrichtigung beim Anmeldestart

Wenn `registration_open_at` erreicht wird, müssen alle zu diesem Zeitpunkt noch vorgemerkten Nutzer automatisch benachrichtigt werden.

Dafür die bestehende Notification-Infrastruktur verwenden:

```text
TOUR_REGISTRATION_OPEN
```

Mindestens immer als In-App-Notification. Zusätzlich als Web Push, sofern der betreffende User Push aktiviert hat.

Beispiel:

```text
Anmeldung jetzt geöffnet

Die Anmeldung für „Dolomiten Tour 2027“ ist jetzt möglich.

[ Jetzt anmelden ]
```

Der Deep Link führt direkt zu:

```text
/tours/:slug
```

Dort erfolgt ausschließlich die bestehende reguläre Anmeldung. Erst diese Anmeldung entscheidet über `confirmed`, `pending` oder `waitlisted` und belegt gegebenenfalls einen Fahrzeugplatz.

Benachrichtigungsregeln:

- Empfänger werden serverseitig aus `tour_interests` ermittelt.
- Nur aktuell vorgemerkte User werden benachrichtigt.
- Eine vor Öffnung entfernte Vormerkung erhält keine Benachrichtigung.
- `registration_open_notified_at` verhindert Doppelversand.
- Die Notification darf nicht davon abhängen, dass irgendein Nutzer oder Admin die App gerade geöffnet hat.
- Wird `registration_open_at` vor dem Versand geändert, gilt der neue tatsächliche Öffnungszeitpunkt.
- Wird die Anmeldung durch den Admin früher geöffnet, werden die vorgemerkten Nutzer zeitnah beim tatsächlichen Öffnen benachrichtigt.
- Bei einer abgesagten Tour darf keine Anmeldeöffnungs-Notification versendet werden.
- Eine bereits versendete Öffnungsbenachrichtigung wird nicht allein wegen einer nachträglichen Zeitänderung automatisch erneut verschickt.

Die bestehende serverseitige zeitgesteuerte Notification-/Push-Architektur ist zu erweitern; keine zweite unabhängige Push-Infrastruktur aufbauen.

**Umsetzungsstand:** implementiert (Migration `20260908113000_tour_interests.sql`).
Reines Self-Service-CRUD über RLS (eigene Zeile lesen/anlegen/löschen, Admin
zusätzlich lesend für den Zähler) statt RPC — die fachlichen Voraussetzungen
(Tour veröffentlicht, `registration_open_at` gesetzt und noch in der
Zukunft) prüft stattdessen ein `BEFORE INSERT`-Trigger serverseitig; lokal
gegen eine echte `authenticated`-Rolle bestätigt, dass ein Insert nach
Anmeldeöffnung, bei einer abgesagten Tour und mit fremder `user_id` (RLS)
jeweils abgelehnt wird. `TourInterestButton` auf der Tourdetailseite ersetzt
das Anmeldeformular, solange `registration_open_at` gesetzt und noch in der
Zukunft ist. Die verbindliche Benachrichtigung läuft über eine eigene Edge
Function `tour-interest-notifications`, zeitgesteuert per `pg_cron` nach
exakt demselben Muster wie `restaurant-order-notifications` (§27.20/§27.21):
Service-Role-Key als gemeinsames Geheimnis, `registration_open_notified_at`
pro Vormerkung verhindert Doppelversand, abgesagte Touren werden durch den
Query-Filter (`status = 'published'`) ausgeschlossen.

### 35.4 Gemeinsame Regeln für Phasen 16–18

- Noch nicht implementierte Punkte niemals als produktiv vorhanden darstellen.
- Bestehende Migrationen niemals rückwirkend ändern.
- Neue Felder/Tabellen/RPCs nur über neue versionierte Migrationen ergänzen.
- Bestehende Auth-, Tour-, Registrierungs-, Restaurant- und Notification-Architektur weiterverwenden.
- Export- und Share-Funktionen dürfen keine zusätzlichen Leserechte erzeugen.
- WhatsApp-Gruppenlinks bleiben geschützte Participant-Inhalte.
- Vormerkungen bleiben strikt von verbindlichen Tourregistrierungen und Fahrzeugkapazität getrennt.
- Zeitgesteuerte Notifications werden serverseitig ausgelöst und sind gegen Doppelversand abzusichern.
- Keine kostenpflichtigen Kommunikations-APIs ohne ausdrückliche Zustimmung einführen.
- Nach jeder Phase Build, Linter sowie relevante RLS-/RPC-/Regressionstests ausführen.

---

## 36. Entwicklungsphase 19 — Hotelvorschläge und Übernachtungsbestätigung

Phase 19 ist umgesetzt (Datenmodell, RPCs, Teilnehmer- und Admin-UI — siehe
§36.14 "Umsetzungsstand"). Die folgenden Abschnitte bleiben die verbindliche
fachliche Beschreibung.

Ziel ist die organisatorische Unterstützung von Übernachtungen bei
Mehrtagestouren, ohne SFT Drive zu einem Hotel-Buchungssystem zu machen.

SFT Drive:
- schlägt Unterkünfte vor,
- verlinkt auf die externe Buchungsmöglichkeit,
- erfasst ausschließlich, ob der Teilnehmer seine Übernachtung organisiert hat.

Die eigentliche Hotelbuchung erfolgt immer außerhalb von SFT Drive.

### 36.1 Grundprinzip

Die Funktion ist nur für Mehrtagestouren relevant:

```text
end_date > start_date
```

Die benötigten Übernachtungsnächte werden automatisch aus dem Tourzeitraum
abgeleitet.

Beispiel:

```text
Tour:
18.06.2027 bis 21.06.2027

Übernachtungen:
18./19.06.2027
19./20.06.2027
20./21.06.2027
```

Es gibt keine Übernachtung nach dem letzten Tourtag.

Der Admin muss die einzelnen Nächte nicht manuell anlegen.

### 36.2 Hotelvorschläge durch den Admin

Der planende Admin kann für jede Übernachtungsnacht einen oder mehrere
Hotel-/Unterkunftsvorschläge hinterlegen.

Ein Vorschlag kann mindestens enthalten:

- Hotel-/Unterkunftsname
- optionale Adresse
- optionale Hotel-URL
- optionaler direkter Buchungslink
- optionaler Preis und eine eindeutige Preiseinheit, z. B. pro Zimmer/Nacht
  oder pro Person/Aufenthalt
- optionale Zimmerart
- optionale Angaben zu Frühstück und Parkplatz
- optionale Stornierungsbedingungen
- optionales Kontingent und eine Buchungsdeadline
- optionale Kontaktdaten
- optionale organisatorische Notiz
- Sortierreihenfolge

Beispiel:

```text
Übernachtung 18./19.06.2027

Hotel Alpenblick
Musterstraße 12, Bozen
Buchungskontingent bis 01.04.2027

[ Hotel öffnen ]

Hotel Dolomiti
[ Hotel öffnen ]
```

Mehrere Vorschläge pro Nacht sind zulässig.

Hotelvorschläge sind keine Reservierungen und erzeugen keinerlei
Verpflichtung oder Buchung innerhalb von SFT Drive.

Keine Booking.com-, Hotel-, Zahlungs- oder sonstige externe Buchungs-API
integrieren.

Externe Links sicher öffnen; bei neuen Fenstern mindestens
noopener/noreferrer beachten.

### 36.3 Teilnehmer muss kein vorgeschlagenes Hotel wählen

Ein bestätigter Teilnehmer bestätigt pro Nacht, dass seine Unterkunft
organisiert ist. Dabei kann er optional einen der für diese Nacht
vorgeschlagenen Anbieter auswählen oder bewusst `andere Unterkunft` angeben.
Die Auswahl dient ausschließlich der organisatorischen Übersicht.

Er darf:
- einen vorgeschlagenen Anbieter verwenden,
- ein anderes Hotel buchen,
- eine Ferienwohnung verwenden,
- privat übernachten,
- eine andere geeignete Unterkunft organisieren.

SFT Drive darf damit speichern:

```text
"Übernachtung gebucht / organisiert"
optional: ausgewählter Hotelvorschlag oder "andere Unterkunft"
```

Preise gehören zum jeweiligen administrativen Hotelvorschlag und dürfen
gespeichert und dem Teilnehmer angezeigt werden. Sie sind keine Aussage über
den vom Teilnehmer tatsächlich gezahlten Betrag.

Insbesondere NICHT speichern:

- Buchungsnummer
- Reservierungsnummer
- Zahlungsinformationen
- Kreditkartendaten
- Zimmernummer
- Buchungsplattform
- sonstige unnötige Buchungsdetails

### 36.4 Teilnehmer-UX

Nur ein für die betreffende Tour bestätigter Teilnehmer darf seinen
Übernachtungsstatus verwalten.

Beispiel:

```text
Übernachtungen

18./19.06.2027

Hotelvorschläge:
Hotel Alpenblick
[Preis und Preiseinheit, sofern hinterlegt]
[ Hotel öffnen ]

[ Hotel Alpenblick ausgewählt ] [ andere Unterkunft ]
[ ✓ Unterkunft organisiert ]
```

Nach Bestätigung:

```text
✓ Übernachtung gebucht
```

Bei mehreren Nächten wird der Status für jede Nacht separat geführt:

```text
18./19.06.   ✓ bestätigt
19./20.06.   Noch nicht bestätigt
20./21.06.   ✓ bestätigt
```

Der User kann eine Bestätigung wieder zurücknehmen, falls eine Buchung
storniert wurde oder sich seine Planung geändert hat.

Auch wenn für eine Nacht kein Hotelvorschlag hinterlegt ist, darf der
Teilnehmer bestätigen, dass seine Übernachtung organisiert ist.

Die Bestätigung bedeutet ausschließlich:

```text
"Der Teilnehmer hat SFT Drive mitgeteilt, dass seine Übernachtung für diese
Nacht organisiert ist."
```

Sie ist kein Beleg dafür, dass tatsächlich eine Buchung besteht.
Die optionale Auswahl eines Vorschlags ist ebenfalls keine Reservierung und
darf jederzeit zusammen mit der Bestätigung korrigiert oder zurückgenommen
werden.

### 36.5 Mögliches Datenmodell

Hotelvorschläge getrennt vom Teilnehmerstatus speichern.

Beispielsweise:

```text
tour_hotel_suggestions

id UUID PRIMARY KEY
tour_id UUID REFERENCES tours(id)
night_date DATE NOT NULL
name TEXT NOT NULL
address TEXT NULL
hotel_url TEXT NULL
booking_url TEXT NULL
price NUMERIC NULL
price_unit TEXT NULL
room_type TEXT NULL
breakfast_details TEXT NULL
parking_details TEXT NULL
cancellation_terms TEXT NULL
allotment_details TEXT NULL
note TEXT NULL
booking_deadline DATE NULL
contact TEXT NULL
sort_order INTEGER DEFAULT 0
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Mehrere Hotelvorschläge für dieselbe Tour und Nacht sind zulässig.

Teilnehmerbestätigungen beispielsweise:

```text
tour_accommodation_confirmations

id UUID PRIMARY KEY
tour_id UUID REFERENCES tours(id)
user_id UUID REFERENCES auth.users(id)
night_date DATE NOT NULL
accommodation_choice TEXT NOT NULL
hotel_suggestion_id UUID NULL REFERENCES tour_hotel_suggestions(id)
confirmed_at TIMESTAMPTZ NOT NULL
UNIQUE(tour_id, user_id, night_date)
```

`accommodation_choice` unterscheidet mindestens `suggested_hotel` und
`other_accommodation`. Bei `suggested_hotel` muss der Vorschlag zur selben
Tour und Nacht gehören; bei `other_accommodation` bleibt
`hotel_suggestion_id` leer. Das bisherige Feld `url` bestehender
Hotelvorschläge darf bei einer späteren Migration nicht rückwirkend entfernt
werden, sondern wird kompatibel als Hotel-URL übernommen bzw. als Fallback
weitergelesen.

Bei Umsetzung das tatsächliche bestehende Schema zuerst prüfen und die
bestehenden Namens-/FK-/Timestamp-Konventionen des Projekts übernehmen.

Keine alte Migration rückwirkend ändern.

### 36.6 Serverseitige Regeln für die Bestätigung

Die Bestätigung muss serverseitig abgesichert sein.

Bevorzugt über eine kontrollierte RPC oder eine gleichwertig sichere
RLS-/Trigger-Lösung.

Beispielsweise:

```text
set_accommodation_confirmation(
  tour_id,
  night_date,
  confirmed
)
```

Serverseitig mindestens prüfen:

1. Caller ist authentifiziert.
2. auth.uid() bestimmt den User; keine fremde user_id vom Client vertrauen.
3. Tour ist eine Mehrtagestour.
4. night_date gehört tatsächlich zu einer gültigen Übernachtungsnacht:
   start_date <= night_date < end_date.
5. Caller besitzt für die Tour aktuell eine Registrierung mit
   status = confirmed.
6. Tour ist organisatorisch noch für diese Aktion zulässig.
7. Bei Bestätigung wird confirmed_at ausschließlich serverseitig gesetzt.
8. Doppelbestätigungen dürfen nicht zu doppelten Datensätzen führen.
9. Der User darf ausschließlich seinen eigenen Status ändern.
10. Ein optional gewählter Hotelvorschlag gehört zur selben Tour und Nacht.
11. Es werden keine Buchungsnummern oder Zahlungsdaten entgegengenommen.

pending, waitlisted, rejected oder cancelled dürfen keine
Übernachtungsbestätigung setzen.

Admins dürfen die Bestätigungen lesen, aber eine Teilnehmerbestätigung nicht
unbemerkt im Namen des Users erzeugen.

### 36.7 Sichtbarkeit

Hotelvorschläge und Übernachtungsstatus sind organisatorische
Participant-Inhalte.

Hotelvorschläge lesen dürfen:

- Admin
- bestätigte Teilnehmer der betreffenden Tour

Übernachtungsbestätigungen:

- Teilnehmer sieht und ändert ausschließlich die eigenen Bestätigungen.
- Admin darf alle Bestätigungen der Tour zur organisatorischen Auswertung lesen.
- Normale Mitglieder ohne bestätigte Teilnahme dürfen keine fremden
  Übernachtungsdaten sehen.
- Visitor erhalten keine Übernachtungsdaten.

Keine breite SELECT-Policy auf profiles oder tour_registrations dafür
einführen.

Bestehende sichere RPC-/RLS-Strukturen wiederverwenden.

### 36.8 Admin-Übersicht

Der wichtigste organisatorische Zweck ist, dass der Admin erkennt, bei
welchen bestätigten Teilnehmern noch keine Übernachtungsbestätigung vorliegt.

Für jede Nacht mindestens anzeigen:

```text
Übernachtung 18./19.06.2027

Bestätigt: 17 / 20
Noch nicht bestätigt: 3

Offene Teilnehmer:

S4shadow · Audi S4
RS3Tom · Audi RS3
TurboMike · Porsche 911
```

Zusätzlich ist eine Hotelmatrix erforderlich: Zeilen sind die aktuell
bestätigten Teilnehmer, Spalten die aus dem Tourzeitraum abgeleiteten
Übernachtungsnächte. Jede Zelle zeigt `noch nicht bestätigt`, den optional
gewählten Hotelvorschlag oder `andere Unterkunft`. Filter auf offene Zellen
und Mehrfachauswahl für gezielte Erinnerungen müssen direkt aus dieser Matrix
möglich sein.

WICHTIGE BEZEICHNUNG:

Nicht formulieren:

```text
"hat kein Hotel"
```

sondern:

```text
"Übernachtung noch nicht bestätigt"
```

SFT Drive kann nicht wissen, ob der Teilnehmer bereits außerhalb der App
gebucht und nur die Bestätigung vergessen hat.

### 36.9 Status pro Teilnehmer

Bei mehreren Übernachtungen soll der Admin zusätzlich den Gesamtstatus pro
Teilnehmer erkennen können.

Beispiel:

```text
S4shadow

18./19.06.   ✓ bestätigt
19./20.06.   Noch nicht bestätigt
20./21.06.   ✓ bestätigt

Gesamtstatus:
Teilweise bestätigt
```

Mindestens folgende Filter:

- Alle Übernachtungen bestätigt
- Teilweise bestätigt
- Keine Übernachtung bestätigt

Die Auswertung basiert ausschließlich auf aktuell bestätigten
Tourteilnehmern.

Ein User, dessen Tourregistrierung nicht mehr confirmed ist, darf nicht als
offener Teilnehmer in der aktuellen Übernachtungsstatistik gezählt werden.

### 36.10 Gezielte Erinnerung durch den Admin

Der Admin soll Teilnehmer mit fehlender Übernachtungsbestätigung gezielt
ansprechen können.

Dafür bestehende Notification-Infrastruktur weiterverwenden.

Kein neues Nachrichtensystem bauen.

Der Admin kann:
- einen einzelnen offenen Teilnehmer auswählen,
- mehrere offene Teilnehmer auswählen,
- nach konkreter Übernachtungsnacht filtern,
- eine Erinnerung an die ausgewählten User senden.

Ein eigener Notification-Typ wie:

```text
ACCOMMODATION_REMINDER
```

ist zulässig.

Beispiel:

```text
Übernachtung noch nicht bestätigt

Für die Dolomiten Tour fehlt uns noch deine Bestätigung für die
Übernachtung vom 19. auf den 20. Juni.

Bitte bestätige in SFT Drive, sobald deine Unterkunft gebucht ist.

[ Tour öffnen ]
```

Deep Link zur bestehenden Tourdetailseite.

Wenn Push für den User aktiviert ist, darf die bestehende Push-Infrastruktur
verwendet werden.

Keine zweite Push-Infrastruktur aufbauen.

Zusätzlich kann die Admin-Ansicht optional "Liste kopieren" bzw. die bereits
vorhandene Share-/Clipboard-Infrastruktur aus Phase 16 verwenden, damit die
offenen Teilnehmer bei Bedarf extern über WhatsApp, E-Mail, iMessage usw.
angesprochen werden können.

Keine automatischen wiederkehrenden Hotel-Erinnerungen ohne separate
Produktentscheidung einführen.

### 36.11 Datumsänderungen der Tour

Die gültigen Übernachtungsnächte werden immer aus start_date und end_date
abgeleitet.

Bei einer Änderung des Tourzeitraums:

- passende Nächte weiterhin verwenden,
- Hotelvorschläge und Bestätigungen außerhalb des neuen Zeitraums nicht
  mehr als gültig anzeigen oder zählen,
- vorhandene Daten nicht stillschweigend und destruktiv löschen,
- Admin bei betroffenen bereits vorhandenen Hotel-/Bestätigungsdaten
  entsprechend warnen bzw. eine kontrollierte Bereinigung vorsehen.

Beim vollständigen Löschen einer Tour dürfen abhängige Hotelvorschläge und
Bestätigungen entsprechend der bestehenden Projektkonvention sauber
mitgelöscht werden.

### 36.12 Sicherheits- und Datenschutzregeln

- keine Zahlungsdaten speichern
- keine Reservierungs-/Buchungsnummern speichern
- Preise nur als Eigenschaft eines Hotelvorschlags speichern, niemals als
  tatsächlichen Zahlungs- oder Buchungsdatensatz des Teilnehmers
- keine unnötigen Reisedaten speichern
- kein service_role im Client
- keine zusätzlichen laufenden Kosten
- keine externe Hotel-API erforderlich
- keine Hotelbuchung durch SFT Drive
- auth.uid() serverseitig als Identität verwenden
- Admin-Zugriff über bestehende Adminprüfung absichern
- bestätigte Teilnehmer dürfen nur eigene Bestätigungen schreiben
- bestehende RLS-Grenzen niemals lockern

### 36.13 Mindesttests bei späterer Umsetzung

Mindestens testen:

- eintägige Tour zeigt keine Hotel-/Übernachtungsfunktion
- Mehrtagestour leitet Nächte korrekt ab
- letzte Tournacht ist der Tag vor end_date
- mehrere Hotelvorschläge pro Nacht funktionieren
- bestätigter Teilnehmer kann eigene gültige Nacht bestätigen
- pending kann nicht bestätigen
- waitlisted kann nicht bestätigen
- fremde user_id kann nicht verwendet werden
- ungültige night_date außerhalb des Tourzeitraums wird abgelehnt
- Doppelbestätigung erzeugt keinen zweiten Datensatz
- Bestätigung kann wieder zurückgenommen werden
- Nicht-Teilnehmer können Hotel-/Bestätigungsdaten nicht lesen
- Admin kann Hotelvorschläge verwalten
- Admin sieht bestätigt/offen pro Nacht korrekt
- Admin-Offenliste enthält ausschließlich aktuell confirmed Teilnehmer
- vollständig/teilweise/nicht bestätigt wird korrekt berechnet
- Datumsspannenänderungen führen nicht zu falschen offenen Nächten
- Kennzeichen, Buchungsdaten oder sonstige nicht benötigte private Daten
  werden nicht an andere Teilnehmer ausgegeben
- optional ausgewählter Vorschlag gehört zur richtigen Tour und Nacht
- `andere Unterkunft` funktioniert ohne Freitext zu privaten Buchungsdetails
- Preis und Preiseinheit eines Vorschlags werden gemeinsam validiert und
  verständlich dargestellt

### 36.14 Umsetzungsstand

**Umsetzungsstand:** implementiert (Migration `20260908120000_accommodation.sql`,
lokal gegen eine echte, nicht-privilegierte Postgres-Rolle auf RLS und die
serverseitigen Vorbedingungen aus §36.6 getestet, nicht nur als Superuser).

Die in dieser Fassung ergänzten Detailfelder für Hotelvorschläge, die
optionale Auswahl eines Vorschlags/`andere Unterkunft` und die Hotelmatrix
sind verbindlicher Zielzustand, aber gegenüber dem nachfolgend beschriebenen
produktiven Stand noch nicht vollständig umgesetzt. Sie sind additiv per
neuer Migration und ohne Umschreiben der bestehenden Migration einzuführen.

**Nachtrag 11.09.2026 (Migration `20260911050000_hotel_price_and_night_range.sql`,
umgesetzt):** `tour_hotel_suggestions` um `night_date_end date null` und
`price_per_night numeric(8,2) null` ergänzt. `night_date_end` (NULL =
"deckt nur `night_date` ab") erlaubt, dass ein Hotelvorschlag mehrere
aufeinanderfolgende Übernachtungen abdeckt, ohne den Eintrag mit allen
Details für jede Nacht zu wiederholen — Teilnehmer- und Admin-UI (PWA
`AccommodationSection`/`AdminTourAccommodationPage`, Mac-App
`ResourceListView`/`admin_save_tour_resource`) ordnen einen Vorschlag über
`night_date <= Nacht <= coalesce(night_date_end, night_date)` jeder
betroffenen Nacht zu, statt exakter Gleichheit. `price_per_night` ist
ausdrücklich die vom Hotel genannte organisatorische Preisangabe zum
Vorschlag selbst (wie Name/Adresse/Buchungsfrist) — **keine** Abweichung von
§36.3/§36.12 ("keine Zahlungsinformationen/Buchungsnummern"), die weiterhin
für persönliche Teilnehmer-Zahlungsdaten gelten, welche SFT Drive nach wie
vor nicht erfasst.

- `tour_hotel_suggestions` (Hotelvorschläge, Participant-Inhalt, gleiches
  RLS-Muster wie `tour_stops`/`tour_stages`: bestätigte Teilnehmer und Admins
  lesen, nur Admins schreiben) und `tour_accommodation_confirmations`
  (bewusst ohne direkte Insert/Update/Delete-Policies — jede Statusänderung
  läuft ausschließlich über die RPC unten).
- `set_accommodation_confirmation(p_tour_id, p_night_date, p_confirmed)` prüft
  serverseitig Authentifizierung, Existenz und Mehrtägigkeit der Tour
  (`NOT_MULTIDAY_TOUR`), Gültigkeit der Nacht innerhalb `[start_date,
  end_date)` (`INVALID_NIGHT_DATE`) sowie eine aktuell bestätigte Registrierung
  des Callers (`REGISTRATION_NOT_FOUND`), bevor die Bestätigung gesetzt bzw.
  bei `p_confirmed = false` die Zeile gelöscht wird.
- `admin_send_accommodation_reminder(p_tour_id, p_user_ids, p_night_date)`
  leitet den tatsächlichen Empfängerkreis serverseitig aus aktuell
  bestätigten Registrierungen dieser Tour ab (Schnittmenge mit `p_user_ids`)
  statt der Client-Liste zu vertrauen, und legt `ACCOMMODATION_REMINDER`-
  Mitteilungen über die bestehende `notifications`-Tabelle an — kein neues
  Nachrichtensystem.
- `send-push` wurde um ein optionales `user_ids`-Feld erweitert (nur
  zusammen mit `tour_id` zulässig), damit die gezielte Erinnerung aus §36.10
  tatsächlich nur an die ausgewählten offenen Teilnehmer pushen kann, statt
  nur an alle bestätigten Teilnehmer der Tour oder per Broadcast.
- Admin-UI unter `/admin/tours/:id/hotels` (verlinkt aus `/admin/tours` neben
  „Tagesrouten verwalten“, nur bei Mehrtagestouren): pro automatisch aus dem
  Tourzeitraum abgeleiteter Nacht Hotelvorschläge pflegen, bestätigten/offenen
  Status je Teilnehmer mit dem Wortlaut „Übernachtung noch nicht bestätigt“
  (nicht „hat kein Hotel“) sowie gezielter Erinnerungs-Button für die noch
  offenen Teilnehmer dieser Nacht.
- Teilnehmer-UI auf der Tourdetailseite (`AccommodationSection`, nur für
  bestätigte Teilnehmer von Mehrtagestouren): Hotelvorschläge pro Nacht sowie
  Bestätigen/Zurücknehmen-Button je Nacht.
- Lokal als `authenticated`-Rolle getestet: erfolgreiche Bestätigung einer
  gültigen Nacht, Ablehnung bei eintägiger Tour, Ablehnung bei nachtdatum
  außerhalb des Tourzeitraums (Starttag vor Beginn und letzter Tag als
  „Nacht“), Ablehnung für nicht bestätigte Caller, RLS-Isolation auf
  `tour_accommodation_confirmations` (fremde Bestätigungen nicht lesbar,
  Admin sieht sie), RLS auf `tour_hotel_suggestions` (nicht bestätigte
  Teilnehmer sehen und schreiben nichts), sowie korrekte Empfänger-Filterung
  der Erinnerungs-RPC (nur tatsächlich bestätigte Teilnehmer, sonst
  `USER_NOT_FOUND`).

---

## 37. Entwicklungsphase 20 — Tourduplikat und YouTube-Video

Phase 20 ist umgesetzt: zwei kleine, additive Komfortfunktionen für die
Tourenverwaltung.

### 37.1 Tour duplizieren

Ziel ist, eine neue Tour schneller anlegen zu können, indem eine bestehende
Tour als Ausgangspunkt kopiert wird, statt alle Felder erneut einzutippen.

Da das gesamte Anlegen/Bearbeiten einer Tour bereits frontend-seitig über
`AdminTourFormPage` direkt gegen `tours` (RLS `tours_admin_all`) sowie
`tour_member_details`/`tour_participant_details` läuft und es keinen
serverseitigen Slug-Mechanismus gibt (§8.3 "Umsetzungsentscheidung: Slug ist
kein Admin-Eingabefeld"), war dafür **keine neue Migration oder RPC
notwendig** — die Duplizierung ist eine reine Vorbefüllung desselben
Formulars.

Umsetzung:

- In `/admin/tours` besitzt jede Tourzeile zusätzlich zu den bestehenden
  Aktionen einen Button „Tour duplizieren“, der zu
  `/admin/tours/new?duplicate=<sourceId>` navigiert.
- `AdminTourFormPage` lädt bei `?duplicate=<id>` (nur wenn keine eigene `id`
  aus der Route vorliegt, also nur im Neu-anlegen-Fall) die Quelltour samt
  `tour_member_details`/`tour_participant_details` und befüllt daraus ein
  neues Formular. Übernommen werden u. a. Region, Streckenlänge,
  Fahrzeuglimit, Bestätigungsmodus, Leistungs-/Alters-/Kennzeichenanforderung,
  Check-in-Konfiguration, Titelbild, YouTube-Feld (§37.2), Mitglieder-/
  Teilnehmertext, Treffpunkte, Kurviger-/Zello-/WhatsApp-Link.
- Bewusst **nicht** übernommen: Status (immer `draft`, damit die Kopie nicht
  versehentlich sofort live ist), Start-/Enddatum, Treffpunktzeit,
  Anmeldefenster, Personenzahl-Änderungsdeadline und der Slug — das sind
  Entscheidungen für die neue Ausfahrt, keine Kopie der alten. Der Titel wird
  um den Zusatz „(Kopie)“ ergänzt, damit die Kopie im Formular erkennbar ist;
  der Admin passt Titel und die genannten Felder anschließend an und
  speichert ganz normal über den bestehenden Anlegen-Pfad (inklusive der
  bestehenden slugkollisionssicheren Insert-Logik).
- Registrierungen, Tour-Stopps, Tagesrouten und Hotelvorschläge der
  Ausgangstour werden nicht mitkopiert — die neue Tour startet organisatorisch
  leer.
- Der bestehende `localStorage`-Formularentwurf (§16 "Formular-Resilienz bei
  Tab-Reloads") verwendet für den Duplizieren-Fall einen eigenen Schlüssel
  (`sft-drive-tour-draft-duplicate-<sourceId>`) statt des generischen
  `…-draft-new`, damit ein noch offener, unabhängiger "neue Tour"-Entwurf
  nicht mit einer Duplizierung kollidiert oder sie überschreibt.

### 37.2 YouTube-Video pro Tour

Ziel ist, optional ein YouTube-Video (Ankündigung oder Rückblick) an eine
Tour anzuhängen — entweder eingebettet abspielbar oder nur als Link.

Datenmodell (neue Migration `20260909050000_tour_youtube_video.sql`, rein
additiv, `tours` bleibt sonst unverändert):

```text
tours.youtube_url    TEXT NULL
tours.youtube_embed  BOOLEAN NOT NULL DEFAULT TRUE
```

Bewusste Platzierung auf der öffentlichen `tours`-Zeile statt in
`tour_participant_details`: ein Tour-Video ist wie das Titelbild
(`cover_image_url`) ein öffentlicher Marketinginhalt und kein interner
Teilnehmer-Inhalt — es enthält keinen Treffpunkt, Kurviger- oder Zello-Zugang
und unterliegt deshalb nicht der Participant-Sichtbarkeitsgrenze aus §8/§10.

Datenschutz (§7, konsistent mit der bereits bestehenden Entscheidung, Google
Fonts selbst zu hosten statt Google-Infrastruktur unaufgefordert zu
kontaktieren): Es wird **kein** YouTube-Thumbnail vorab geladen und **kein**
iframe automatisch eingebettet. Vor einem expliziten Klick auf „Video laden“
geht keine Anfrage an YouTube-Server. Im Link-Modus öffnet der Klick den
externen Link direkt in einem neuen Tab (`noopener`/`noreferrer`); im
Embed-Modus wird nach dem Klick `youtube-nocookie.com` als iframe-Quelle
verwendet.

Sicherheit: Die Video-ID wird nicht direkt als iframe-`src` verwendet,
sondern über `extractYouTubeId()` (`src/utils/youtube.ts`) aus bekannten
URL-Formen (`watch?v=`, `youtu.be/`, `embed/`, `shorts/`) per Regex
extrahiert und auf ein sicheres ID-Muster geprüft. Jede nicht erkannte URL
liefert `null` und fällt automatisch auf die reine Link-Anzeige zurück —
kein unvalidierter Wert erreicht ein iframe.

Umsetzung:

- Admin-Formular (`AdminTourFormPage`, Abschnitt „Grunddaten“ neben dem
  Titelbild): Feld „YouTube-Video-URL“ sowie — nur sichtbar, wenn eine URL
  eingetragen ist — ein Umschalter „Video eingebettet anzeigen“
  (Standard: aktiviert).
- Tourdetailseite (`YouTubeVideo`-Komponente, `src/features/tours/YouTubeVideo.tsx`):
  öffentlich sichtbar für jeden Besucher, direkt unter der öffentlichen
  Beschreibung, unabhängig vom Anmelde- oder Teilnahmestatus.
- Die Duplizieren-Funktion aus §37.1 übernimmt `youtube_url`/`youtube_embed`
  wie die übrigen öffentlichen Feststoffe der Quelltour.

Kosten: Keine — YouTube-Einbettung ist kostenlos, `youtube-nocookie.com` ist
YouTubes eigener datensparsamerer Embed-Host und erfordert keinen API-Key.

### 37.3 Tour löschen (Entwurf/Abgesagt)

Ziel ist, dass ein Admin eine Tour, die nie über den Entwurfsstatus
hinauskam oder inzwischen abgesagt wurde, aus der Tourenverwaltung entfernen
kann, statt sie dauerhaft liegen zu lassen. Gelöscht werden die Tour und
ihre organisatorischen Tourdaten (Anmeldungen, Stopps/Speisekarte/
Bestellungen, Tagesetappen, Hotelvorschläge/-bestätigungen, Vormerkungen) —
bewusst **nicht**: bereits versendete Mitteilungen (bleiben erhalten, siehe
unten) und hochgeladene Coverbilder im gemeinsamen `tour-covers`-Storage
(unabhängig von der Tour, ggf. von anderen/duplizierten Touren
weiterverwendet).

Bewusst nur in genau diesen beiden Status möglich:

```text
draft
cancelled
```

`published`, `registration_closed`, `completed` und `archived` bleiben
ausdrücklich nicht löschbar — dort gilt weiterhin §23.14 ("bereits
gespeicherte historische Daten dürfen nicht unbeabsichtigt überschrieben
oder gelöscht werden"). Eine abgesagte Tour zu löschen ist eine bewusste,
zusätzliche Aufräummöglichkeit für den Admin (ausdrücklicher Wunsch des
Projektinhabers) — im Normalfall archiviert `apply_tour_lifecycle()` (§8.3)
eine abgesagte Tour ohnehin automatisch nach ihrem Starttag.

Umsetzung (Migration `20260909060000_admin_delete_tour.sql`):

- `admin_delete_tour(p_tour_id)`: prüft `is_admin()` und den Status, löscht
  dann explizit in Abhängigkeitsreihenfolge — `tour_member_details`,
  `tour_participant_details`, `tour_stages`, `tour_registrations`,
  `tour_hotel_suggestions`, `tour_accommodation_confirmations`,
  `tour_interests` sowie unter den Tour-Stopps `meal_order_items`,
  `meal_orders`, `menu_items`, `restaurant_stop_settings`, `tour_stops` —
  bevor die `tours`-Zeile selbst gelöscht wird. Notifications mit Bezug auf
  die Tour bleiben erhalten und verlieren nur ihren Tourbezug (bereits
  bestehende `on delete set null`-Regel auf `notifications.tour_id`) — ihr
  `target_path` (typischerweise `/tours/<slug>`) wird dabei zusätzlich
  geleert, damit eine alte Mitteilung nach dem Löschen nicht auf eine nicht
  mehr existierende Tour verlinkt.
- Die explizite Reihenfolge ist nötig, weil `meal_order_items.menu_item_id`
  seit 20260909020000 bewusst `ON DELETE RESTRICT` verwendet (§27.21) — ein
  einfaches `DELETE FROM tours` und reines Verlassen auf FK-Kaskaden könnte
  daran scheitern, solange noch Bestellpositionen auf ein Menügericht dieser
  Tour verweisen. Lokal gegen eine echte `authenticated`-Rolle mit einer
  Tour samt vollständig befüllten Abhängigkeiten (Registrierung,
  Restaurant-Stopp mit Menü/Bestellung/Bestellposition, Etappe,
  Hotelvorschlag, Übernachtungsbestätigung, Mitteilung) getestet: löscht
  restlos, ohne FK-Fehler; eine `published`-Tour und eine nicht existierende
  Tour-ID werden korrekt mit `TOUR_NOT_DELETABLE` bzw. `TOUR_NOT_FOUND`
  abgelehnt, ein nicht-Admin mit `FORBIDDEN`.
- Admin-Tourformular (`AdminTourFormPage`, nur im Bearbeiten-Fall): eigener
  Abschnitt „Tour löschen" mit Bestätigungsdialog (`window.confirm`, analog
  zu „Tour absagen"). Die Sichtbarkeit richtet sich bewusst nach dem beim
  Laden gespeicherten `originalStatus` und nicht nach dem gerade im
  Formular bearbeiteten, noch ungespeicherten `form.status` — sonst könnte
  der Abschnitt kurzzeitig erscheinen, während eine tatsächlich noch
  `published`e Tour im Formular erst auf Entwurf umgestellt, aber noch
  nicht gespeichert wurde (oder umgekehrt verschwinden, obwohl der
  gespeicherte Status weiterhin löschbar ist).
- Tourenverwaltung (`/admin/tours`): Wischen-zum-Löschen (bestehende
  `SwipeToDelete`-Komponente, gleiches Muster wie bei Mitteilungen, §27.20),
  ebenfalls mit Bestätigungsdialog — anders als eine einzelne Mitteilung ist
  eine Tour inklusive ihrer organisatorischen Daten nicht trivial
  wiederherstellbar. Nur Tourzeilen mit Status Entwurf oder Abgesagt sind
  wischbar; alle anderen bleiben unverändert nur per Tap erreichbar. Ein
  `deletingId`-State deaktiviert die betroffene Tourkarte während die RPC
  läuft (verhindert Doppelauslösung) und entfernt nach Erfolg zusätzlich
  einen eventuell noch vorhandenen lokalen `localStorage`-Formularentwurf
  dieser Tour.

---

## 41. Entwicklungsphase 21 — Optionale Telefonnummer für Freunde

Phase 21 ist umgesetzt (Migration `20261111000000_friend_phone_numbers.sql`).
Sie erweitert die Freundesfunktion aus §34.1 additiv: User können freiwillig
eine Telefonnummer hinterlegen, um z. B. nach einer Ausfahrt mit Freunden in
Kontakt zu bleiben.

Verbindliche Produktentscheidungen:

- Die Telefonnummer ist **optional**. Sie wird nicht bei der Registrierung
  abgefragt, sondern ausschließlich im Profil (`/profile`) gepflegt.
- Sichtbar ist sie für **alle akzeptierten Freunde** des Users — analog zur
  Klarnamenfreigabe ohne gerichtete Freigabe pro Freund. Zusätzlich gibt es
  einen Schalter `share_with_friends`, mit dem der User die Freigabe
  pausieren kann, ohne die Nummer zu löschen.
- Einseitig: wer eine Nummer hinterlegt, teilt sie; der Freund muss dafür
  keine eigene Nummer hinterlegt haben.
- **Admins sehen die Nummer nicht** — weder in `/admin/users` noch in
  Exporten (§35.1). Zweck ist allein der Kontakt unter Freunden.
- Angezeigt wird die Nummer **nur in der Freundesliste** (`/profile/friends`).
  Die Teilnehmer-Fahrzeugliste (`get_confirmed_tour_vehicles`, §8.9) bleibt
  unverändert und gibt weiterhin keine Kontaktdaten aus.
- Aktionen an der Nummer eines Freundes: Anrufen (`tel:`), WhatsApp
  (`wa.me`-Link, keine WhatsApp-API, vgl. §35.2), Kopieren und Kontakt
  speichern (vCard, über das native Teilen-Sheet mit Download-Fallback).
- Keine Verifikation der Nummer per SMS o. Ä. — das würde einen
  kostenpflichtigen Dienst erfordern (§4).

Datenmodell:

```text
user_phone_numbers
user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
phone_number TEXT NOT NULL          -- E.164, CHECK ^\+[1-9][0-9]{6,14}$
share_with_friends BOOLEAN DEFAULT TRUE
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Sicherheitsregeln:

- Die Nummer liegt bewusst **nicht** in `profiles`: dort greift
  `profiles_select_own_or_admin`, eine zusätzliche Spalte wäre für Admins
  direkt lesbar (§8 "Sichtbarkeitsstufen physisch trennen").
- RLS auf `user_phone_numbers`: ausschließlich die eigene Zeile
  (Self-Service-CRUD analog `vehicles`). Keine Admin-Ausnahme, keine Policy
  für Freunde.
- Freunde erhalten die Nummer ausschließlich über `list_my_friendships()`
  (neue Spalte `other_phone_number`) — nur bei `status = accepted` und
  `share_with_friends = true`. `pending`/`rejected` geben nichts frei; mit dem
  Beenden der Freundschaft entfällt die Nummer sofort.
- Das Format wird serverseitig per CHECK-Constraint erzwungen. Das Frontend
  normalisiert die Eingabe vorab (`src/utils/phone.ts`: führende `0` →
  `+49`, `00` → `+`).
- Bei Kontolöschung wird die Zeile über `ON DELETE CASCADE` an `auth.users`
  entfernt (wie `vehicles` und `friendships`).

Lokal gegen eine echte `authenticated`-Rolle getestet: Freund sieht die
Nummer, offene Anfrage und pausierte Freigabe liefern `NULL`, direkter
Tabellenzugriff auf fremde Zeilen liefert nichts, fremde Zeilen lassen sich
weder anlegen noch ändern, ungültige Formate werden abgelehnt.

Deployment: Die Migration wurde am 11.11.2026 im Supabase SQL Editor
eingespielt, vor dem Frontend-Deploy — das neue Frontend liest
`user_phone_numbers`. Ein älteres Frontend ignoriert die zusätzliche Spalte
von `list_my_friendships()`.

---

## 42. Entwicklungsphase 22 — Admin-Notizen und Fahrerbewertung

Phase 22 ist im Repository umgesetzt (Migration
`20261111010000_admin_notes_and_driver_ratings.sql`). Zwei rein interne
Orga-Werkzeuge für Admins in der PWA; die Mac-App (§38–§40) zeigt sie bislang
nicht an.

Verbindliche Produktentscheidungen:

- **Ausschließlich Admins** sehen und pflegen Notizen und Bewertungen. Der
  betroffene User, andere Teilnehmer und Freunde erhalten keinen Zugriff —
  auch nicht über die Teilnehmer-Fahrzeugliste, Freundesliste oder Exporte.
- **Notizen** sind einzelne Einträge mit Datum, Verfasser und optionalem
  Tourbezug (kein einzelnes fortgeschriebenes Freitextfeld). Jeder Admin kann
  Einträge anlegen und löschen.
- **Fahrerbewertung** erfolgt **pro Ausfahrt** mit drei Kriterien von 1
  (unsicher) bis 5 (souverän): Fahrzeugbeherrschung, Kolonnendisziplin,
  Regeln & Sicherheit, dazu ein optionaler Kommentar. Im Nutzerprofil stehen
  der Durchschnitt über alle bewerteten Ausfahrten, der Schnitt je Kriterium
  und der Verlauf.
- Je Fahrer und Ausfahrt gibt es **eine gemeinsame Bewertung**, nicht eine je
  Admin; `rated_by` hält den letzten Bearbeiter fest.
- Bewertet werden kann nur, wer bei der Ausfahrt `confirmed` war, und erst ab
  dem letzten Tourtag. Nicht jeder Fahrer muss bewertet werden.
- Aufforderung zum Ausfüllen: Karte „Bewertung offen“ im Admin-Dashboard und
  eine In-App-Mitteilung `DRIVER_RATING_DUE` an alle Admins, sobald eine
  Ausfahrt automatisch auf `completed` wechselt. **Kein Web-Push** für diese
  Mitteilung: der Statuswechsel läuft als reines SQL in `pg_cron`
  (`apply_tour_lifecycle()`), Push bräuchte eine zusätzliche Edge Function.
  Wird eine Tour von Hand auf `completed` gesetzt, entsteht keine Mitteilung;
  die Dashboard-Karte erscheint trotzdem.
- Die Dashboard-Karte berücksichtigt nur Ausfahrten, die höchstens 30 Tage
  zurückliegen. So erscheinen weder alle Alt-Touren als „offen“ noch bleibt
  eine bewusst unvollständig bewertete Tour dauerhaft stehen. Ältere
  Bewertungen bleiben über den Verlauf im Nutzerprofil erreichbar.

Datenmodell:

```text
admin_user_notes
id UUID PRIMARY KEY
user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
tour_id UUID NULL REFERENCES tours(id) ON DELETE SET NULL
body TEXT NOT NULL                 -- 1–2000 Zeichen
created_by UUID NULL               -- serverseitig auth.uid()
created_at / updated_at TIMESTAMPTZ

driver_ratings
id UUID PRIMARY KEY
tour_id UUID REFERENCES tours(id) ON DELETE CASCADE
user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
vehicle_control / convoy_discipline / rules_safety SMALLINT   -- je 1–5
comment TEXT NULL                  -- bis 1000 Zeichen
rated_by UUID NULL                 -- serverseitig auth.uid()
created_at / updated_at TIMESTAMPTZ
UNIQUE(tour_id, user_id)
```

Sicherheitsregeln:

- Eigene Tabellen mit reiner Admin-Policy (`is_admin()` für alle
  Operationen), bewusst nicht in `profiles` oder `tour_registrations`: beide
  sind für den User selbst lesbar (§8 "Sichtbarkeitsstufen physisch trennen").
- Verfasser, Bearbeiter und Zeitstempel setzt ein Trigger serverseitig; ein
  vom Client mitgegebener Wert wird überschrieben (§8.12).
- Ein Trigger auf `driver_ratings` prüft die fachlichen Vorbedingungen
  (`TOUR_NOT_FINISHED`, `NOT_A_CONFIRMED_PARTICIPANT`) und verhindert, dass
  `tour_id`/`user_id` einer bestehenden Bewertung geändert werden.
- `admin_list_pending_driver_ratings()` liefert die offenen Ausfahrten fürs
  Dashboard gebündelt in einer Abfrage (§4), als `SECURITY INVOKER` mit
  zusätzlicher `is_admin()`-Bedingung.
- Bei Kontolöschung entfallen Notizen und Bewertungen über
  `ON DELETE CASCADE` an `auth.users`.

UI:

- `/admin/tours/:id/ratings` (`AdminTourRatingsPage`): alle bestätigten Fahrer
  der Ausfahrt, je Fahrer drei Kriterien, Kommentar und eigener
  Speichern-Button.
- `/admin/users/:id` (`AdminUserDetailPage`): Abschnitte „Fahrerbewertung“
  (Durchschnitt, Kriterien, Verlauf mit Link zur jeweiligen Bewertungsseite)
  und „Notizen“ (anlegen, löschen).
- `/admin` (`AdminDashboardPage`): Karte „Bewertung offen“.

Datenschutz: Die Datenschutzerklärung nennt interne Notizen und die
Einschätzung des Fahrverhaltens als Datenkategorie samt Zweck. Betroffene
haben ein Auskunftsrecht über zu ihnen gespeicherte Angaben — Notizen und
Kommentare deshalb sachlich und auf die Organisation bezogen halten.

Lokal gegen echte `authenticated`-Rollen getestet (Admin und normaler User):
Admin legt Notiz und Bewertung an, ein zweiter Admin ändert dieselbe
Bewertung; der betroffene User liest nichts und kann nichts schreiben;
Bewertung einer noch nicht beendeten Tour, eines nicht bestätigten Fahrers,
ein Wert außerhalb 1–5 und eine leere Notiz werden abgelehnt; der
Lifecycle-Lauf erzeugt genau eine Mitteilung je Admin und Tour, ein zweiter
Lauf keine weitere.

**Nachtrag 12.11.2026 (Migration
`20261112000000_admin_review_author_cleanup.sql`, aus dem PR-Review):**
`created_by`/`rated_by` verwenden `ON DELETE SET NULL`. Dieses von Postgres
ausgelöste UPDATE lief durch die BEFORE-UPDATE-Trigger: der Notiz-Trigger
stellte den Verfasser wieder her, der Bewertungs-Trigger prüfte erneut die
bestätigte Teilnahme. Das Löschen eines Admin-Kontos, das Notizen verfasst
oder einen inzwischen nicht mehr bestätigten Fahrer bewertet hatte, schlug
dadurch fehl — nach der vorgelagerten Anonymisierung (`delete-account`,
`admin-manage-user`) wäre ein Auth-Konto ohne Profil-Daten übrig geblieben.
Beide Trigger lassen das reine Entfernen des Verfasser-/Bearbeiterbezugs jetzt
durch; Umschreiben des Verfassers und inhaltliche Änderungen bleiben geprüft.
Bei künftigen Triggern auf Tabellen mit `ON DELETE SET NULL`-Spalten diesen
Fall von Anfang an mit testen (Konto des Verfassers löschen).

Deployment: Beide Migrationen wurden bzw. werden im Supabase SQL Editor
eingespielt (`20261111010000` am 12.11.2026). Ohne die tatsächlich
eingespielte Korrekturmigration ist der oben beschriebene Löschfehler
weiterhin vorhanden (§26).
