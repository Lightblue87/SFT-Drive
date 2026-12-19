# SFT Drive — Tourdetail, Profil, PWA, UI, Fehlerzustände, Zeit (§14–§19)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 14. Tourdetailseite

Route:

```text
/tours/:slug
```

Die Seite passt sich an Benutzer- und Anmeldestatus an.

### 14.1 Kopfbereich

Reihenfolge:

```text
Tourtitel
Tourbild

Datum oder Zeitraum
Region
Streckenlänge
freie Fahrzeugplätze
Teilnahmebedingungen
Beschreibung
```

Eintägig:

```text
12.09.2027
```

Mehrtagestour:

```text
17.–21.06.2027
5 Tage
```

Laufende Mehrtagestour:

```text
17.–21.06.2027
Läuft aktuell · Tag 3 von 5
```

#### Umsetzung: Tour per Link teilen

Oben rechts auf dem Tourbild sitzt ein Teilen-Button, für jeden Betrachter sichtbar
(Visitor eingeschlossen — es wird ausschließlich die bereits öffentliche
`/tours/:slug`-URL geteilt, keine geschützten Inhalte). Verwendet die bestehende
`shareOrCopyText()`-Infrastruktur aus §35.1 (Web Share API mit
Zwischenablage-Fallback), dort um einen optionalen `url`-Parameter ergänzt, damit
Zielapps (z. B. Nachrichten) den Link als eigenes, anklickbares Feld statt nur als
Teil des Texts erhalten. Keine zweite Share-Implementierung (§23 „keine parallele
zweite Architektur für dieselbe Funktion").

---

### 14.2 Visitor

- Public Content
- Region
- Datum bzw. Zeitraum
- Streckenlänge
- Fahrzeugkapazität
- Teilnahmebedingungen
- Login/Registrierung CTA

CTA:

```text
Für diese Tour anmelden
```

Nach Login oder Registrierung muss der Nutzer automatisch zur vorher geöffneten Tour zurückkehren.

---

### 14.3 User ohne Anmeldung

- Public + Member Content
- Anmeldeformular

Anmeldeformular mindestens:

```text
Hersteller *
Modell *
Leistung in PS *
Kennzeichen [optional oder Pflicht gemäß Tour]
Anzahl Beifahrer / zusätzliche Personen
```

Wenn eine Altersanforderung existiert und kein Geburtsdatum im Profil gespeichert ist:

- Geburtsdatum ergänzen lassen
- serverseitig validieren

Bei automatischer Bestätigung:

```text
Verbindlich anmelden
```

Bei manueller Freigabe:

```text
Teilnahme anfragen
```

---

### 14.4 Pending

- eigener Status
- eigenes angemeldetes Fahrzeug
- Personenzahl
- Möglichkeit zur Änderung der Personenzahl bis Deadline
- keine Participant-Inhalte

Anzeige:

```text
Deine Anfrage wird geprüft.
```

---

### 14.5 Waitlisted

- eigener Wartelistenstatus
- Wartelistenposition
- eigenes angemeldetes Fahrzeug
- Personenzahl
- Möglichkeit zur Änderung der Personenzahl bis Deadline
- keine Participant-Inhalte

Anzeige:

```text
Warteliste · Position X
```

---

### 14.6 Confirmed Participant

- Public + Member + Confirmed Participant Content
- bestätigter Status
- eigenes Fahrzeug
- Personenzahl
- Änderung der Personenzahl bis Deadline
- genauer Treffpunkt
- Haupt-Kurviger-Link
- Zello-Link / Hinweise
- Liste der bestätigten mitfahrenden Fahrzeuge
- ggf. Stornierungsbutton

Für Mehrtagestouren muss die Seite später mehrere Tagesetappen unterstützen können.

Mögliche Darstellung:

```text
Tag 1
Anreise / Alpen
Kurviger öffnen

Tag 2
Dolomitenrunde
Kurviger öffnen

Tag 3
Sellaronda
Kurviger öffnen
```

Im ersten MVP darf weiterhin nur ein Haupt-Kurviger-Link verwendet werden.

---

### 14.7 Kurviger

Prominenter Button:

```text
Route in Kurviger öffnen
```

Der Link darf standardmäßig nur bestätigten Teilnehmern ausgeliefert werden.

Bei späteren Mehrtagestour-Etappen kann pro Tag ein eigener Kurviger-Link hinterlegt werden.

---

### 14.8 Zello

Wenn ein direkter Zello-Link hinterlegt wurde:

```text
Zello-Kanal öffnen
```

Wenn der Zugang erst am Treffpunkt per QR-Code verteilt wird:

```text
Zello-Zugang

Der QR-Code für den Tourkanal wird am Treffpunkt bereitgestellt.
```

---

### 14.9 Admin

- alle Inhalte
- direkter Link zur Bearbeitung
- Verwaltungsstatus
- Kapazitätsübersicht
- Mehrtagestour-Zeitraum
- später optional Verwaltung der Tagesetappen

---

## 15. Benutzerprofil

Route:

```text
/profile
```

MVP:

- Username
- Vorname
- Nachname
- persönliches Tourenarchiv
- E-Mail nur lesend aus Auth, soweit sinnvoll
- Geburtsdatum optional bzw. bei Bedarf
- Passwortänderung über Auth-Flow
- eigene Touranmeldungen
- Status je Tour
- pro Tour angemeldetes Fahrzeug
- Personenzahl pro Tour
- zukünftige Touren
- vergangene Touren
- Konto löschen

Fahrzeugdaten werden im MVP nicht dauerhaft als globale Fahrzeugliste im Profil verwaltet.

Optional später:

- Profilbild
- persönliche Fahrzeuggarage mit mehreren Fahrzeugen
- Social Handles
- Freunde
- Freigabe des Klarnamens an bestätigte Freunde

---

## 16. PWA-Anforderungen

Die App muss als PWA installierbar sein.

Mindestens:

- Web App Manifest
- App Name = `SFT Drive`
- Short Name = `SFT Drive`
- Icons
- Theme Color
- Background Color
- Standalone Display Mode
- Service Worker
- Offline-Fallback
- responsive Layout
- iOS-kompatible Metatags
- Android-kompatible Installation
- gebrandeter Splash-/Loading-Screen für SFT Drive

### Splash-/Loading-Animation

Für kurze Ladezustände darf ein eigener SFT-Drive-Startscreen verwendet werden.

Designidee:

- schwarzer Hintergrund
- abstrahierter Tacho / Drehzahlmesser aus dem Sportfahrer-Treff-Branding
- rote Segmente
- rote Tachonadel
- `SFT Drive` Branding
- die Nadel dreht beim Laden dynamisch nach oben
- Animation soll kurz, hochwertig und nicht verspielt wirken
- keine unnötig lange künstliche Ladezeit erzeugen
- Animation nur anzeigen, solange tatsächlich initiale App-/Auth-/Dateninitialisierung läuft
- `prefers-reduced-motion` respektieren
- bei reduzierter Bewegung statische Variante anzeigen
- keine kritischen Daten oder App-Navigation hinter einer künstlich verlängerten Splash-Animation blockieren

#### Umsetzung

Der Splash verwendet das bereitgestellte Tacho-Video (`public/splash/startup.mp4`,
Originalquelle vor dem Ausliefern remuxt/faststart, ohne Metadaten) mit dem
Ruhestand-Frame als Poster (`public/splash/startup-poster.jpg`), das gleichzeitig als
statischer Fallback bei `prefers-reduced-motion` dient.

Da Supabase die Session oft in wenigen Millisekunden aus dem lokalen Speicher lädt, war
der Splash sonst kaum wahrnehmbar. Es gilt deshalb eine kurze Mindestanzeigedauer von
700 ms (die tatsächliche Initialisierung bestimmt weiterhin die tatsächliche
Anzeigedauer, falls sie länger dauert) — bewusst kurz gehalten, um obige Regel nicht zu
verletzen. Bei `prefers-reduced-motion` entfällt diese Mindestdauer, da dort ohnehin nur
ein statisches Bild gezeigt wird.

### iOS-Safari-Eigenheiten (aus der Praxis)

Diese Punkte sind beim Testen der installierten PWA auf iPhone aufgefallen und gelten
als verbindliche Anforderung, nicht nur als Bugfix:

- **Safe Areas**: `apple-mobile-web-app-status-bar-style: black-translucent` legt die
  Statusleiste transparent über den Seiteninhalt, statt ihn nach unten zu schieben.
  Header und Bottom-Navigation müssen deshalb `env(safe-area-inset-top)` bzw.
  `env(safe-area-inset-bottom)` als zusätzliches Padding berücksichtigen (zusammen mit
  `viewport-fit=cover` im Viewport-Meta-Tag), sonst verschwinden sie ganz oder teilweise
  hinter Statusleiste/Home-Indicator.
- **Kein Auto-Zoom bei Formularfeldern**: iOS Safari zoomt beim Fokussieren eines
  Eingabefelds automatisch hinein, sobald dessen effektive Schriftgröße unter 16px
  liegt. Alle `input`/`textarea`/`select`-Elemente müssen deshalb mindestens 16px
  Schriftgröße haben.
- **Formular-Resilienz bei Tab-Reloads**: iOS Safari kann eine Seite beim App-Wechsel
  (z. B. um Text aus einer anderen App zu kopieren) jederzeit aus dem Speicher werfen
  und beim Zurückkehren komplett neu laden — der gesamte React-State geht dabei verloren.
  Längere Formulare (insbesondere die Tourverwaltung im Admin-Bereich) sollen ihren
  Eingabestand deshalb laufend in `localStorage` zwischenspeichern und nach einem
  Neustart wiederherstellen (Wiederherstellung hat Vorrang vor bereits aus der DB
  geladenen Werten), und den Entwurf nach erfolgreichem Speichern löschen.
- **Native `date`/`datetime-local`-Felder überlaufen ihren Container**: iOS Safari
  ignoriert bei diesen Feldtypen `width: 100%` und rendert stattdessen eine
  intrinsische Breite, die den umgebenden Container seitlich sprengt — in Chromium
  (auch bei aktiviertem Mobile-Emulation-DevTools) nicht reproduzierbar, deshalb nur
  auf echtem iPhone/installierter PWA aufgefallen. Fix: `-webkit-appearance: none`
  auf dem Feld selbst. Nebenwirkung dieses Fixes: ein leeres Feld kollabiert dann in
  der Höhe (kein sichtbarer Platzhaltertext mehr, der die Zeilenhöhe vorgibt) und
  springt beim Befüllen sichtbar auf — deshalb zusätzlich `min-height` und
  `line-height` explizit setzen. `min-w-0` muss außerdem auf **jeder** verschachtelten
  Flex-/Grid-Ebene (Formular → Section → Label → Input) gesetzt sein, nicht nur auf
  dem Input selbst, sonst genügt bereits eine einzige fehlende Ebene, damit die
  intrinsische Breite wieder durchschlägt.

Wichtig:

Private oder sicherheitskritische API-Antworten nicht unkontrolliert im Service-Worker-Cache speichern.

Für das MVP bevorzugt:

- App Shell cachen
- statische Assets cachen
- dynamische Auth-/Supabase-Daten network-first oder gar nicht persistent über den Service Worker cachen
- sinnvolle Offline-Seite anbieten

**Service Worker aktivierte neue Deployments nie (behoben):** Ohne explizites
`skipWaiting()`/`clients.claim()` im Service Worker bleibt ein neu deployter Worker im
Zustand "waiting", bis buchstäblich jeder offene Tab/jede App-Instanz geschlossen wird —
bei einer installierten PWA praktisch nie, da sie oft dauerhaft im Hintergrund bleibt.
Bugfixes und neue Features kamen dadurch bei bestehenden Installationen faktisch nie an,
auch nach erfolgreichem Cloudflare-Deploy. Fix in `src/sw.ts` (`self.skipWaiting()` beim
Install, `self.clients.claim()` beim Activate) zusammen mit
`registerSW({ immediate: true })` (`virtual:pwa-register`) in `src/main.tsx`, das
zusätzlich periodisch auf ein neues Deployment prüft. Bei jeder künftigen
Service-Worker-Änderung sicherstellen, dass dieses Verhalten erhalten bleibt.

### Android-Chrome-Eigenheiten (aus der Praxis)

Ohne eigenes Android-Testgerät wurde die App gegen Chrome-für-Android-Emulation
(Device-Metrics eines Pixel 7, Chromium) sowie per Code-Audit geprüft, mit demselben
Maßstab wie bei den iOS-Punkten oben. Ergebnis: kein horizontaler Overflow auf
412px-Viewport, App-Shell rendert korrekt. Zusätzlich wurden dabei drei
Android-spezifische Fehlerquellen gefunden und behoben, die die obigen iOS-Fixes ohne
Gegenprüfung eingeführt hätten:

- **Maskable Icon ohne Sicherheitsabstand:** `icon-512.png` war in der Manifest-Konfiguration
  zusätzlich mit `purpose: 'maskable'` eingetragen. Android beschneidet ein als maskable
  deklariertes Icon auf eine zentrierte ca. 80%-Sicherheitszone (Kreis/Squircle/Teardrop je
  nach Launcher/Hersteller) — das vorhandene Artwork reicht aber bis auf < 1% an drei
  Bildrändern heran und wäre auf dem Android-Homescreen sichtbar beschnitten worden. iOS kennt
  dieses adaptive Zuschnittsystem nicht, weshalb der Fehler dort nie aufgefallen wäre. Fix in
  `vite.config.ts`: der `maskable`-Eintrag wurde entfernt, bis ein eigens mit ausreichendem
  Sicherheitsabstand erstelltes Icon-Artwork vorliegt. Android verwendet für die verbleibende
  `any`-Variante seine eigene, deutlich mildere Standardmaskierung.
- **`-webkit-appearance: none` auf date-/datetime-local-Feldern unscoped:** Der iOS-Fix gegen
  die Breitenüberlauf-Eigenheit (siehe oben) war ursprünglich ohne Browser-Weiche auf alle
  `input[type=date]`/`datetime-local` angewendet. Chrome für Android hat den Breiten-Bug nicht,
  entfernt bei `appearance:none` aber das native Kalender-Icon und die Tippfläche zum Öffnen des
  Pickers — das Feld wäre dort zu einem reinen Textfeld ohne Picker-Zugriff degradiert worden.
  Fix in `src/index.css`: die Regel liegt jetzt hinter `@supports (-webkit-touch-callout: none)`
  — eine etablierte Feature-Detection, die ausschließlich in iOS Safari zutrifft (Chrome, auch
  Chrome unter iOS, unterstützt `-webkit-touch-callout` nicht). Die `min-height` gegen das
  Höhenspringen bei leerem Feld bleibt für beide Plattformen unscoped bestehen.
- **Fehlendes `overscroll-behavior-y: contain`:** Das eigene Pull-to-Refresh
  (`src/components/PullToRefresh.tsx`) kann, solange die App noch nicht installiert im normalen
  Chrome-Tab läuft, mit Chromes eigener nativer Overscroll-Pull-to-Refresh-Geste am oberen
  Seitenrand kollidieren. iOS Safari kennt diese native Tab-Geste in gleicher Form nicht. Fix:
  `overscroll-behavior-y: contain` auf `html` in `src/index.css`.

**Bottom-Sheets und Android-Zurück-Geste (behoben):** Ursprünglich legten Bottom-Sheets
(`src/components/BottomSheet.tsx`, u. a. Anmeldeformular, Admin-Teilnehmer-hinzufügen) beim
Öffnen keinen eigenen History-Eintrag an. Auf Android schloss der Zurück-Button/die
Zurück-Geste ein offenes Sheet deshalb nicht, sondern verließ die zugrunde liegende Seite bzw.
bei fehlender History die App — auf iOS ohne Hardware-/Geste-Zurück-Erwartung kein Thema. Fix:
`BottomSheet` pusht beim Mount einen eigenen `history.pushState`-Eintrag und schließt sich über
`onClose()` bei einem `popstate`-Event (Zurück-Taste/-Geste). Wird das Sheet stattdessen über
Button/Backdrop geschlossen, entfernt das Cleanup den zuvor gepushten Eintrag wieder
(`history.back()`), damit der nächste Zurück-Tap nicht ins Leere geht, statt zur eigentlich
erwarteten vorherigen Seite zu führen. Da alle Sheets diese eine gemeinsame Komponente nutzen,
war keine Änderung an den einzelnen Sheet-Inhalten nötig.

Zusätzlich als PR-Review-Feedback vom Repository-Inhaber eingegangen (Android-/PWA-
Kompatibilitätsreview) und geprüft:

- **Landscape-Display-Cutout links/rechts:** `viewport-fit=cover` deckte bisher nur oben/unten
  über `env(safe-area-inset-top/bottom)` ab. Header und Bottom-Navigation berücksichtigen jetzt
  zusätzlich `env(safe-area-inset-left/right)`, damit sie auf Android-Geräten mit
  Kamera-Cutout im Querformat nicht seitlich dahinter verschwinden.
- **Virtuelle Tastatur über fixed UI:** `interactive-widget=resizes-content` im
  Viewport-Meta-Tag ergänzt, damit aktuelles Chrome für Android den Layout-Viewport bei
  geöffneter Tastatur tatsächlich verkleinert, statt fixed positionierte Bottom-Sheets/
  Bottom-Nav darunter zu verdecken. Für Browser ohne Unterstützung (u. a. iOS Safari) ohne
  Wirkung.

Zweite Review-Runde desselben PR-Kompatibilitätsreviews (Stand `dc457d9`), ebenfalls
umgesetzt:

- **Pull-to-Refresh in kurzen Bottom-Sheets:** `PullToRefresh` erkannte einen Sheet-Inhalt
  bisher nur dann als eigenen Scroll-Container, wenn `scrollHeight > clientHeight` galt —
  ein kurzes, noch nicht selbst scrollbares Sheet zählte also nicht, und ein Herunterwischen
  darin bei `window.scrollY === 0` konnte den globalen Reload auslösen und eine
  unabgeschickte Eingabe verwerfen. Fix: `BottomSheet`s Scroll-Container trägt jetzt
  `data-pull-to-refresh-ignore`, und `startedInsideScrollContainer()` in `PullToRefresh.tsx`
  erkennt dieses Attribut unabhängig von der tatsächlichen Scrollbarkeit.
- **Fehlende Safe-Area am unteren Sheet-Rand:** Der Content-Bereich von `BottomSheet` endete
  bisher mit festem `pb-6`. Auf Android Edge-to-Edge/Gesture-Navigation konnte der letzte
  Button dadurch zu nah an der System-Gestenfläche liegen. Fix: Bottom-Padding auf
  `calc(1.5rem + env(safe-area-inset-bottom))` erweitert, analog zu `BottomNav`.
- **History-State beim Sheet-Öffnen überschrieben:** `BottomSheet` pushte bisher
  `{ sftSheet: true }` ohne den zuvor vorhandenen `history.state` (u. a. von React Router)
  zu erhalten. Fix: der vorhandene State wird jetzt in den gepushten State übernommen
  (`{ ...previousState, sftSheet: true }`).

Bewusst **nicht** umgesetzt, weil dafür entweder echtes Android-Gerät oder neues
Design-Artwork nötig ist, das nicht ungefragt erzeugt werden soll:

- **Eigenes maskable Icon mit Sicherheitsabstand:** siehe oben — der fehlerhafte
  `maskable`-Eintrag wurde entfernt, ein neues, mit ausreichendem Sicherheitsabstand
  gestaltetes 512×512-Artwork für `purpose: maskable` steht noch aus.
- **Eigenes Notification-Badge-Asset:** der Service Worker verwendet für Web-Push aktuell
  `icon-192.png` sowohl als `icon` als auch als `badge`. Android erwartet für `badge`
  bevorzugt ein einfaches monochromes/transparentes Statusleisten-Symbol; ein komplexes
  Icon kann dort je nach Hersteller schlecht aussehen. Braucht ein eigenes kleines
  Asset, keine Code-Änderung.
- **Verifikation auf echten Android-Geräten** (Gesture- vs. 3-Button-Navigation, virtuelle
  Tastatur, Push-Zustellung/-Tap, Add-to-Home-Screen-Icon-Darstellung je Launcher, Portrait/
  Landscape): in dieser Session mangels physischem Gerät nicht möglich, siehe oben
  "Ohne eigenes Android-Testgerät".

---

## 17. UI / UX

Zielgruppe sind Sportwagen- und Automotive-Enthusiasten.

Designrichtung:

- hochwertig
- modern
- technisch
- automotive
- nicht verspielt
- klar
- mobil optimiert

Mobile First.

Priorisierte Bildschirmbreiten:

- iPhone
- Android Smartphone
- Tablet
- Desktop

Die App muss auf dem Smartphone mit einer Hand sinnvoll bedienbar sein.

Buttons und Touch-Ziele ausreichend groß gestalten.

Nicht zu viele Informationen gleichzeitig anzeigen.

Für das MVP das definierte **SFT Drive** Branding verwenden.

Bevorzugte Grundrichtung:

- SFT Drive Branding
- dunkles UI
- Schwarz als primäre Fläche
- Rot als gezielte Marken-/Aktionsfarbe
- Weiß bzw. helle Grautöne für Typografie
- klare Typografie
- dezente Kontraste
- große Fahrzeug-/Tourbilder
- reduzierte Karten
- Status-Badges

Kein übertriebener "Gaming"- oder Neon-Look.

### Kalender- und Kachel-UX

- Monatskalender muss ohne horizontales Scrollen auf typischen Smartphonebreiten funktionieren.
- Wochentage und Tageszahlen müssen auch auf kleinen Displays lesbar bleiben.
- Mehrtagestour-Balken dürfen die Tageszahlen nicht unlesbar machen.
- parallele Tourzeiträume müssen visuell stapelbar sein.
- Das Tourbild in der Tourzeile bleibt quadratisch (`aspect-ratio: 1 / 1`).
- Tourtitel steht in der Zeile neben dem Bild, in der Hero-Kachel darüber.
- freie Plätze müssen ohne Öffnen der Detailseite sichtbar sein.
- gesamte Kachel ist ein Touch-Ziel.
- Informationen über dem Bild nicht unnötig duplizieren.
- Kalender bleibt kompakt genug, damit auf einem Smartphone möglichst früh die erste Tourkachel sichtbar wird.

---

## 18. Fehler- und Statuszustände

Jede relevante Seite muss mindestens berücksichtigen:

- Loading
- Empty
- Error
- Unauthorized
- Offline

Tour-Anmeldung muss verständliche Rückmeldungen liefern.

Beispiele:

```text
Du bist für diese Tour angemeldet.
```

```text
Diese Tour ist leider bereits ausgebucht.
```

```text
Die Anmeldung für diese Tour ist geschlossen.
```

```text
Du bist bereits angemeldet.
```

Fehler nicht nur in der Browser-Konsole ausgeben.

---

## 19. Zeit, Datum und Zeitzonen

Tourzeiträume werden als Kalenderdaten gespeichert:

```text
start_date DATE
end_date DATE
```

Damit darf ein Tourtag nicht durch Zeitzonenkonvertierung auf den Vor- oder Folgetag verschoben werden.

Konkrete Uhrzeiten werden separat als Zeitzonenwerte gespeichert, z. B.:

```text
meeting_at TIMESTAMPTZ
planned_end_at TIMESTAMPTZ
```

Regeln:

- `end_date >= start_date`
- Dauer in Kalendertagen inklusive Start- und Endtag berechnen
- Tagesfilter arbeitet mit `DATE`
- Kalenderdarstellung darf `DATE` nicht über UTC-Midnight parsen und dadurch verschieben
- Uhrzeiten lokalisiert darstellen
- Standarddarstellung für deutsche Nutzer:

```text
DD.MM.YYYY
HH:mm
```

Mehrtagestour:

```text
17.–21.06.2027
```

Bei Monatswechsel:

```text
30.06.–04.07.2027
```

Bei Jahreswechsel:

```text
30.12.2027–02.01.2028
```

---
