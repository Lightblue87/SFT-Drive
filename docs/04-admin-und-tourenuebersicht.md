# SFT Drive — Admin-Bereich, Tourübersicht und Kalender (§12–§13)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 12. Admin-Bereich

Route beispielsweise:

```text
/admin
```

Nur Admins dürfen den Bereich laden und die zugehörigen Daten abrufen.

### Dashboard

Mindestens:

- Anzahl geplanter Touren
- nächste Tour
- bestätigte Fahrzeuge je Tour
- freie Fahrzeugplätze
- offene manuelle Anfragen
- Wartelistenlänge
- bestätigte Gesamtpersonenzahl für Organisation / Restaurant
- ausgebuchte Touren
- Entwürfe

Das Dashboard muss einen direkten, sichtbaren Link zur Tourenverwaltung
(`/admin/tours`) enthalten — nicht nur Links zu einzelnen bestehenden Touren. Sonst
gibt es bei einer frischen Installation ohne Touren keinen Weg dorthin.

### Tourenverwaltung

Admin kann:

- Tour erstellen
- Tour bearbeiten
- Startdatum setzen
- Enddatum setzen
- eintägige oder mehrtägige Tour konfigurieren
- Tour veröffentlichen
- Tour absagen
- Tour archivieren
- Datum setzen
- Region setzen
- Streckenlänge in km setzen
- öffentlichen Text setzen
- Mitgliedertext setzen
- Teilnehmertext setzen
- öffentlichen und privaten Treffpunkt setzen
- Kurviger-Link hinterlegen
- Zello-Link hinterlegen
- quadratisches Tour-Coverbild hinterlegen
- maximale Fahrzeugzahl setzen
- Bestätigung `automatic` / `manual` setzen
- Kennzeichenpflicht ein-/ausschalten
- Mindestleistung in PS setzen
- optionale Maximalleistung in PS setzen
- optionales Mindestalter setzen
- Anmeldezeitraum festlegen
- Deadline für Änderung der Personenzahl festlegen

#### Umsetzung: Archivierte Touren standardmäßig ausgeblendet

In der Listenansicht `/admin/tours` sind Touren mit Status `archived` standardmäßig
ausgeblendet (analog zur öffentlichen Übersicht, §8.3), nicht nur gefiltert nach Status
wie in §21.3 grundsätzlich vorgesehen. Grund: sonst sammeln sich dort auf Dauer beliebig
viele alte Touren an und die Verwaltung wird unübersichtlich. Eine Checkbox
("Archivierte Touren einblenden (X)") oberhalb der Liste blendet sie bei Bedarf manuell
wieder ein; sie erscheint nur, wenn tatsächlich archivierte Touren vorhanden sind.

### Teilnehmerverwaltung

Pro Tour getrennte Gruppen anzeigen:

```text
Pending
Confirmed
Waitlisted
Rejected
Cancelled
```

Admin kann mindestens:

- Registrierung öffnen
- Username sehen
- Klarname sehen
- Fahrzeug sehen
- Leistung sehen
- Kennzeichen sehen, sofern vorhanden und organisatorisch notwendig
- Personenzahl sehen
- Anmeldedatum sehen
- Pending bestätigen
- Pending ablehnen
- bestätigte Teilnahme administrativ stornieren
- Wartelistenreihenfolge sehen
- Teilnehmer administrativ nachtragen (`admin_add_registration`, siehe §8.3
  "Lebenszyklus der Tourstatus") — nach Anmeldeschluss der einzige verbleibende
  Weg, jemanden aufzunehmen

Wichtig:

Eine manuelle Admin-Bestätigung darf die Kapazitätsprüfung niemals umgehen.

### Restaurant-Information

Für bestätigte Teilnehmer prominent anzeigen:

```text
Bestätigte Fahrzeuge: X
Bestätigte Personen: Y
```

Optional zusätzlich:

```text
Pending Fahrzeuge: X
Pending Personen: Y
Warteliste Fahrzeuge: X
Warteliste Personen: Y
```

Damit kann der Admin Restaurantreservierungen planen, ohne dass die Personenzahl das Fahrzeuglimit beeinflusst.

Noch nicht Bestandteil des MVP:

- komplexes CRM
- Rechnungen
- Zahlungsabwicklung
- Newsletter
- automatische WhatsApp-Nachrichten

---

## 13. Tourübersicht und Kalenderfilter

Die Tourübersicht ist die zentrale öffentliche Discovery-Seite der PWA.

Öffentliche Route:

```text
/tours
```

Die Seite muss mobile-first entwickelt werden.

Primäres UX-Ziel:

```text
App öffnen
→ nächste Ausfahrten sofort erkennen
→ Monat oder Eventtag im Kalender auswählen
→ Tourkachel öffnen
→ Tourdetails ansehen
→ Fahrzeug anmelden
```

### 13.1 Grundaufbau

Reihenfolge von oben nach unten:

1. kompakter Header
2. Monatskalender
3. aktive Filterinformation
4. Liste kommender bzw. gefilterter Touren
5. optional Bereich für vergangene Touren

Die Tourenliste wird chronologisch sortiert.

Priorität:

1. aktuell laufende Mehrtagestouren
2. danach zukünftige Touren nach `start_date`
3. vergangene Touren separat

---

### 13.2 Monatskalender

Ganz oben befindet sich ein Monatskalender.

Beispiel:

```text
‹   September 2027   ›
```

Zusätzlich:

```text
Aktueller Monat
```

Der Benutzer kann mit Pfeilen monatsweise navigieren.

Der Kalender dient nicht nur zur Orientierung, sondern gleichzeitig als Filter.

---

### 13.3 Standardmonat beim Öffnen

Beim ersten Laden:

1. Wenn im aktuellen Monat noch mindestens eine laufende oder zukünftige Tour liegt, aktuellen Monat anzeigen.
2. Gibt es im aktuellen Monat keine relevante Tour mehr, automatisch den Monat der nächsten geplanten Tour anzeigen.
3. Gibt es überhaupt keine zukünftige Tour, aktuellen Monat anzeigen.

Der Nutzer soll nicht unnötig zunächst einen leeren Monat sehen.

---

### 13.4 Eintägige Touren im Kalender

Eintägige Touren besitzen:

```text
start_date = end_date
```

Sie werden durch einen kleinen Eventpunkt unter oder neben der Tageszahl markiert.

Beispiel:

```text
12
 •
```

Wenn mehrere eintägige Touren am selben Tag stattfinden, darf zusätzlich eine kleine Anzahl angezeigt werden.

---

### 13.5 Mehrtagestouren im Kalender

Mehrtagestouren besitzen:

```text
end_date > start_date
```

Sie werden nicht wie eintägige Events mit einem Punkt dargestellt.

Stattdessen:

- farbiger zusammenhängender Balken über alle betroffenen Kalendertage
- Starttag mit abgerundetem linken Ende
- Endtag mit abgerundetem rechten Ende
- Zwischentage als durchgehender Streifen
- optional kurzer Tourcode oder Tourname im Balken
- auf kleinen Displays bevorzugt kurze Bezeichnung

Beispiel:

```text
17  18  19  20  21
╰━━━━ DOLOMITEN ━━━━╯
```

Die visuelle Unterscheidung darf nicht ausschließlich über Farbe erfolgen.

Zusätzlich muss sich die Form eindeutig unterscheiden:

```text
Eintägige Tour  => Punkt
Mehrtagestour   => Zeitraum-Balken
```

---

### 13.6 Farbcodierung von Mehrtagestouren

Mehrtagestouren sollen farblich anders codiert sein als eintägige Touren.

Regeln:

- Systemfarben statt völlig freier Admin-Farbwahl verwenden.
- Parallel stattfindende Mehrtagestouren müssen unterscheidbar sein.
- ausreichender Kontrast muss erhalten bleiben.
- Farbe ist nur zusätzliche Information.
- die Balkenform bleibt das primäre Strukturmerkmal.
- Statusfarben wie Fehler/Erfolg nicht für Tourfarben missbrauchen.

---

### 13.7 Monatswechsel bei Mehrtagestouren

Eine Tour kann über Monatsgrenzen laufen.

Beispiel:

```text
30.06.2027 – 04.07.2027
```

Dann muss sie:

- am 30. Juni im Juni-Kalender beginnen
- im Juli-Kalender vom 1. bis 4. Juli fortgesetzt werden
- in beiden Monaten als dieselbe Tour erkennbar bleiben

Der Zeitraum darf nicht künstlich in zwei Events zerlegt werden.

---

### 13.8 Tagesfilter

Tippt der User einen Tag an, werden darunter alle Touren angezeigt, für die gilt:

```text
start_date <= selected_date
AND
end_date >= selected_date
```

Damit erscheint eine Mehrtagestour an jedem Tag ihres Zeitraums.

Bei eintägigen Touren entspricht das dem normalen Eventtag.

Ein erneuter Tap oder:

```text
Tag löschen
```

entfernt den Tagesfilter.

Beim Monatswechsel wird der Tagesfilter zurückgesetzt.

---

### 13.9 Kalenderanzeige laufender Touren

Wenn das heutige Datum zwischen Start- und Enddatum einer Tour liegt:

```text
start_date <= today
AND
end_date >= today
```

gilt die Tour als aktuell laufend.

Laufende Mehrtagestouren werden:

- im Kalender weiterhin als Zeitraum dargestellt
- in der Tourliste oberhalb noch nicht gestarteter Touren angezeigt
- mit einem Status wie `Läuft aktuell` gekennzeichnet

Optional:

```text
Läuft aktuell · Tag 3 von 5
```

Die Tagesnummer darf aus Datum und Zeitraum berechnet werden.

---

### 13.10 Tourliste und Hero-Kachel

**Diese Vorgabe wurde mit dem Cockpit-Board-Redesign überarbeitet.** Ursprünglich
war für jede Tour eine große quadratische 1:1-Kachel mit Titel darüber
vorgesehen. In der Praxis passte damit auf ein Smartphone nur eine einzige
Tour auf den Bildschirm — Kalender, aktive Filterinformation und die zweite
Ausfahrt lagen dauerhaft unterhalb der Falz. Das widersprach dem primären
UX-Ziel aus §13 ("App öffnen → nächste Ausfahrten sofort erkennen").

Verbindlich ist deshalb eine zweistufige Darstellung:

**1. Hero-Kachel der nächsten Ausfahrt**

Ganz oben steht genau eine hervorgehobene Karte für die nächste relevante
Ausfahrt (laufend oder als nächstes startend). Sie zeigt:

```text
NÄCHSTE AUSFAHRT                    [Statusbadge]

Tourtitel
Region · Datum bzw. Zeitraum

STRECKE      FAHRZEUGE      TREFFEN
285 km       14/20          09:00

[ Tour öffnen ]
```

Welche Tour dort steht, richtet sich danach, was für den Betrachter noch
relevant ist — nicht allein nach dem Datum:

- Eine abgesagte Ausfahrt wird nie als Hero-Kachel verwendet.
- Eine Ausfahrt mit geschlossener Anmeldung nur dann, wenn der Betrachter
  selbst angemeldet ist (`confirmed`, `pending` oder `waitlisted`) — dann ist
  sie tatsächlich seine nächste Ausfahrt. Ist er nicht dabei, gibt es dort
  nichts mehr zu tun, und es rückt die nächste Tour nach, bei der er entweder
  angemeldet ist oder sich noch anmelden kann (je nachdem, welche früher
  stattfindet).
- In der Tourliste darunter bleiben geschlossene Touren unabhängig davon
  sichtbar.

**2. Kompakte Tourzeilen**

Alle übrigen Touren erscheinen als kompakte Zeilen mit quadratischem
Vorschaubild links (das Coverbild aus §13.11, weiterhin `object-fit: cover`)
und den Informationen aus §13.12 rechts daneben. Mehrere Ausfahrten sind damit
gleichzeitig sichtbar.

Auf größeren Displays darf die zentrale Content-Spalte begrenzt werden,
beispielsweise auf ca. 700–800 px.

Die mobile Darstellung besitzt Priorität.

---

### 13.11 Tourbild

Der Admin kann je Tour ein Coverbild hinterlegen.

Geeignet:

- Tourlogo
- Eventlogo
- Routen-Screenshot
- Kurviger-Screenshot
- eigenes Eventdesign
- Fahrzeugfoto
- Gruppenfoto

Die Darstellung muss unterschiedliche Ausgangsformate robust verarbeiten.

Bevorzugt:

```css
object-fit: cover;
```

Das gespeicherte Originalbild soll nicht unnötig zerstört werden.

Optional kann später eine Fokus-/Crop-Position gespeichert werden.

#### Umsetzung: Upload statt nur URL

Der Admin kann das Coverbild direkt von Smartphone oder PC hochladen, nicht nur eine
externe URL verlinken.

- Supabase Storage Bucket `tour-covers`: öffentlich lesbar (Coverbilder erscheinen auf
  öffentlichen Tourkacheln), Schreibzugriff (Insert/Update/Delete) nur für Admins über
  `storage.objects`-RLS-Policies mit `is_admin()`.
- Upload validiert Dateityp (`image/*`) und Maximalgröße (5 MB) im Client, bevor
  hochgeladen wird.
- Zusätzlich kann aus bereits hochgeladenen Bildern gewählt werden (kleine Galerie
  vorhandener Dateien im Bucket), um Speicherplatz im Free Tier zu sparen, statt
  wiederholt ähnliche Bilder neu hochzuladen.
- Eine manuell eingetragene externe Bild-URL bleibt als eingeklappte Alternative
  weiterhin möglich (z. B. für bereits andernorts gehostete Bilder).
- Supabase Storage ist im kostenlosen Tarif enthalten (siehe §4 Kostenregel).
- Seit Migration `20261209000000_tour_covers_upload_limits.sql` setzt der Bucket
  Dateityp und Größe zusätzlich serverseitig durch (`allowed_mime_types` JPEG/PNG/
  WebP/GIF/AVIF, `file_size_limit` 5 MB) — vorher prüfte nur der Browser. SVG ist
  bewusst ausgeschlossen (kann Skripte enthalten). Die PWA leitet die Dateiendung
  aus dem MIME-Typ ab, nicht aus dem Dateinamen (`profilbild.jpg.php`).

---

### 13.12 Informationen direkt auf der Tour-Kachel

Die wichtigsten Informationen müssen sichtbar sein, ohne die Detailseite zu öffnen.

Mindestens:

```text
Datum bzw. Zeitraum
Region
Streckenlänge
bestätigte / maximale Fahrzeuge
freie Fahrzeugplätze
eigener Anmeldestatus, falls vorhanden
```

Eintägig:

```text
12.09.2027
Harz · 285 km
14 / 20 Fahrzeuge
6 Plätze frei
```

Mehrtagestour:

```text
17.–21.06.2027 · 5 Tage
Dolomiten · 1.250 km
16 / 20 Fahrzeuge
4 Plätze frei
```

Wenn Start- und Enddatum in unterschiedlichen Monaten oder Jahren liegen, vollständige verständliche Datumsdarstellung verwenden.

---

### 13.13 Freie Plätze

Auf jeder Kachel deutlich sichtbar.

Bevorzugt als Badge im oberen Bereich des Bildes:

```text
6 Plätze frei
```

Bei einem Platz:

```text
1 Platz frei
```

Bei voller Tour:

```text
Ausgebucht
```

Berechnung ausschließlich serverseitig:

```text
free_vehicle_slots =
max_vehicles - confirmed_vehicle_count
```

`pending` und `waitlisted` zählen nicht als belegte Fahrzeugplätze.

---

### 13.14 Eigener Anmeldestatus auf der Kachel

Ist der User eingeloggt und besitzt eine Registrierung, zusätzlich anzeigen:

Confirmed:

```text
Du bist dabei
```

Pending:

```text
Freigabe ausstehend
```

Waitlisted:

```text
Warteliste · Platz X
```

Rejected:

```text
Anfrage abgelehnt
```

Der allgemeine Kapazitätsstatus bleibt trotzdem sichtbar.

---

### 13.15 Interaktion

Die gesamte Tourzeile bzw. Hero-Kachel ist antippbar.

Tap führt zu:

```text
/tours/:slug
```

Keine kleinen `Mehr erfahren` Buttons als alleinige Interaktionsfläche.

Die komplette Zeile muss als großes Touch-Ziel funktionieren.

---

### 13.16 Sortierung

Standardansicht:

1. aktuell laufende Mehrtagestouren
2. zukünftige Touren nach `start_date ASC`
3. bei gleichem Startdatum nach `meeting_at ASC`, sofern gesetzt
4. ansonsten stabil nach `created_at` bzw. ID

Vergangene Touren werden nicht zwischen zukünftigen Touren dargestellt.

#### Umsetzung: Kalender filtert die Liste nicht nach Monat

„Geplante Ausfahrten" zeigt immer den vollständigen Bestand aller noch
bevorstehenden (bzw. laufenden) Touren, unabhängig davon, welcher Monat
gerade im Kalender angezeigt wird. Der Kalender dient dabei nur als:

- **Filter** über die explizite Tagesauswahl (§13.8) — tippt der User einen
  Tag an, wird die Liste tatsächlich eingeschränkt,
- **Übersicht**, in welchem Monat wie viele Touren liegen (Badge neben dem
  Monatsnamen sowie die Eventpunkte/Zeitraum-Balken im Kalender selbst).

Reines Blättern zu einem anderen Monat blendet also keine Touren aus der
Liste aus. Andernfalls verschwinden Ausfahrten aus späteren Monaten für den
Betrachter vollständig aus dem Blick, sobald er zufällig einen anderen Monat
im Kalender offen hat — das widerspricht dem primären UX-Ziel aus §13 ("App
öffnen → nächste Ausfahrten sofort erkennen").

---

### 13.17 Vergangene Touren

Vergangene Touren separat:

```text
Vergangene Ausfahrten
```

Standardmäßig unterhalb kommender Touren oder einklappbar.

Wenn der User gezielt einen vergangenen Monat auswählt, dürfen die vergangenen Touren dieses Monats normal unter dem Kalender dargestellt werden.

---

### 13.18 Empty States

Keine Tour im ausgewählten Monat:

```text
Für diesen Monat sind aktuell keine Ausfahrten geplant.
```

Keine Tour am gewählten Tag:

```text
An diesem Tag findet keine Ausfahrt statt.
```

Keine zukünftigen Touren:

```text
Aktuell ist noch keine neue Ausfahrt geplant.
```

---
