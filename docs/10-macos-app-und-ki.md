# SFT Drive — Native macOS-Admin-App und KI-Assistenz (§38–§40)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 38. Native macOS-Admin-App & optionale KI-Unterstützung

Diese Phase ist **geplant, noch nicht umgesetzt**. Der Abschnitt hält die
bisher getroffenen Architekturentscheidungen fest, bevor mit der
Implementierung begonnen wird — er darf nicht als bereits produktiver Stand
missverstanden werden (§34.5/§35.4-Grundsatz: "Noch nicht implementierte
Punkte niemals als produktiv vorhanden darstellen").

Ziel: Zusätzlich zur mobilen PWA entsteht eine eigenständige native
macOS-Anwendung ausschließlich für Administratoren. Sie ist kein
Web-Wrapper und keine Desktop-Version der PWA, sondern eine echte
Desktop-App, die für umfangreiche Planung, Administration und Auswertung
optimiert ist.

### 38.1 Native macOS-Anwendung

Die Anwendung soll sich funktional auf die Administration konzentrieren.
Die PWA bleibt primär für Teilnehmer und mobile Administration bestehen.

Zielplattform: **Swift + SwiftUI**. Damit erhalten wir eine echte
macOS-App mit nativen Fenstern, Tabellen, Sidebars, Tastaturbedienung,
Drag & Drop, macOS Keychain usw.

Die Desktop-App arbeitet mit dem gleichen Supabase-Projekt und damit
demselben Datenbestand wie SFT Drive. Änderungen werden nach erfolgreichem
Speichern und erneutem Laden im jeweils anderen Client sichtbar. Derselbe
Datenbestand allein garantiert keine Echtzeit-Synchronisation: beim Öffnen,
Reaktivieren und nach Schreibaktionen aktualisieren; optional gezielte
Realtime-Abonnements für sichtbare Daten, mit erneutem Laden nach Reconnect.
Letzten Aktualisierungszeitpunkt und veraltete Daten sichtbar kennzeichnen.

Wichtig: „Direkter Datenbankzugriff" bedeutet dabei **nicht**, dass
Datenbankpasswort oder Supabase-Service-Role-Key in die App eingebaut
werden. Die Anwendung verwendet Supabase Auth, RLS und die bestehenden
beziehungsweise dafür vorgesehenen RPCs. Dadurch kann die Mac-App
umfassende Administrationsrechte erhalten, ohne einen universellen
geheimen Datenbankschlüssel auszuliefern.

### 38.2 Ausschließlich für Administratoren

Die Mac-App besitzt einen eigenen Login.

Verwendet werden dieselben Supabase-Benutzerkonten wie in der PWA.

Nach dem Login muss serverseitig geprüft werden:

```text
user_roles.role = admin
```

Nur wenn der angemeldete Benutzer aktuell Administrator ist, darf die
Anwendung geöffnet und dürfen administrative Daten geladen werden.

Damit gilt:

```text
PWA-Admin
    ↓
gleicher Account
    ↓
Mac-App verwendbar

normaler PWA-User
    ↓
Mac-App Login abgelehnt
```

Die Adminberechtigung darf niemals ausschließlich lokal geprüft werden.

Wird einem Benutzer die Adminrolle entzogen, verliert er damit auch die
Berechtigung für die Mac-App.

Sessions und Zugangsdaten werden ausschließlich sicher im macOS Keychain
gespeichert.

Der eigene Login ist eine eigene Oberfläche, kein zweites Auth-System und
keine eigene Registrierung. Supabase kann normale Nutzer authentifizieren;
erst die anschließende Rollenprüfung verweigert ihnen die Mac-App. Jede
administrative Datenoperation bleibt zusätzlich serverseitig geschützt
(§40.6). Passwörter nicht speichern; nur Session-/Refresh-Tokens und explizit
eingegebene Provider-Credentials im Keychain ablegen.

### 38.3 Desktop-optimiertes Design

Das Design soll eindeutig zu SFT Drive gehören und sich an der
vorhandenen PWA orientieren:

```text
Schwarz / Anthrazit
Rot als Primär-/Aktionsfarbe
helle Typografie
Archivo / JetBrains Mono bzw. passende native Entsprechung
gleiche Statusfarben
gleiche Begriffe
gleiche Icons / visuelle Sprache
```

Die Oberfläche wird aber nicht einfach auf Desktopgröße hochskaliert.

Für macOS sollen stattdessen Desktop-Möglichkeiten genutzt werden:

```text
Sidebar-Navigation
mehrspaltige Ansichten
große Datentabellen
Sortierung
Filter
Suche
Detailbereich neben der Tabelle
Kontextmenüs
Mehrfachauswahl
Tastaturkürzel
Drag & Drop
größere Planungsübersichten
```

Damit können beispielsweise Teilnehmerliste und ausgewählter Teilnehmer
gleichzeitig dargestellt werden.

Für die erste Desktop-Version verbindlich:

- Native Sidebar, Tabelle und Inspector mit sichtbarer Tour-/Auswahlzuordnung;
  Filter, Sortierung und Spaltenbreiten dürfen lokal erhalten bleiben.
- Tastaturbedienung, sichtbarer Fokus, VoiceOver-Beschriftungen, ausreichende
  Kontraste und reduzierte Bewegung; Status nie ausschließlich farblich anzeigen.
- Ungespeicherte Änderungen beim Fenster-/Tourwechsel behandeln; Speichern,
  Verwerfen und Abbrechen klar unterscheiden. Offline zunächst keine
  Schreibwarteschlange und keine automatische spätere Übernahme anbieten.
- Mehrfachaktionen zeigen Zielmenge und Folgen vor Ausführung sowie Ergebnis
  je Datensatz. Teilerfolge nicht als Gesamterfolg darstellen; Löschaktionen
  gemäß §37.3 bestätigen, kein unbelegtes Rückgängig-Versprechen.
- Laden, leere Liste, fehlende Berechtigung, Verbindungsfehler und veraltete
  Daten getrennt anzeigen. Lange Abfragen/KI-Analysen müssen abbrechbar sein.
- Export über nativen Speicherdialog/Teilen; Datensparsamkeit aus §35.1 und
  Schutz vor CSV-Formelausführung auch im Mac-Export berücksichtigen.

### 38.4 Administrativer Gesamtumfang

Langfristig soll die Mac-App alle administrativen Funktionen der PWA
enthalten und für Desktop-Bedienung verbessern.

Dazu gehören insbesondere:

- Touren erstellen, bearbeiten, duplizieren, veröffentlichen, absagen, archivieren und – soweit erlaubt – löschen
- Teilnehmer verwalten, bestätigen, ablehnen, entfernen und administrativ hinzufügen
- Warteliste und Kapazitäten
- Fahrzeuge und Fahrzeugdaten
- Personen-/Mitfahrerzahlen
- Leistungs- und Altersbedingungen
- Anmeldezeiträume
- Check-in
- Tagesetappen
- Kurviger-/Routenlinks
- Stopps und Restaurants
- Speisekarten und Vorbestellungen
- Hotelvorschläge und Übernachtungsbestätigungen
- Interessenten/Vormerkungen
- WhatsApp-/Zello-/weitere Tourlinks
- Mitteilungen und Push
- Coverbilder und Medien
- YouTube-Inhalte
- Benutzerverwaltung
- CSV-/Datenexport

Die detaillierte Straßenroute soll nach der bisherigen Architektur
weiterhin nicht unnötig in SFT Drive dupliziert werden. Kurviger bleibt
dafür die spezialisierte Routingquelle; SFT Drive verwaltet die
dazugehörigen Planungs- und Organisationsinformationen.

### 38.5 Planungs- und Analysebereich

Die Mac-App soll einen größeren Planungsschwerpunkt bekommen als die PWA.
Ihr Dashboard ist verbindlich die globale To-do- und Planungszentrale, nicht
nur eine Sammlung von Statistiken. Es beantwortet zuerst, wo aktuell
Handlungsbedarf besteht.

Mindestens als Problemkategorien darstellen:

- offene Teilnahmebestätigungen,
- Warteliste und frei werdende Kapazitäten,
- fehlende Unterkunftsbestätigungen,
- fehlende Essensvorbestellungen,
- bevorstehende oder abgelaufene Anmelde-, Bestell-, Hotelkontingent- und
  sonstige Planungsfristen,
- offene beziehungsweise fehlende Check-ins,
- weitere unvollständige Planungsdaten einer Tour.

Jede Kategorie folgt demselben Drilldown:

```text
Problemkategorie
  → betroffene Tour(en)
    → konkreter Teilnehmer oder konkretes Planungsobjekt
      → passende Aktion
```

Eine passende Aktion ist beispielsweise Teilnahme bestätigen/ablehnen,
Warteliste bearbeiten, Teilnehmer oder Hotelnacht öffnen, Speisekarte
vervollständigen, Frist korrigieren, Check-in administrativ setzen oder eine
gezielte Erinnerung senden. Der Drilldown behält Kategorie und Filter bei,
damit der Admin nach einer Aktion mit dem nächsten offenen Fall fortfahren
kann.

Zusätzlich kann eine Tour auf einem Bildschirm zusammengefasst werden:

```text
20 Fahrzeuge bestätigt
27 Personen
18 / 20 Hotel bestätigt
16 / 20 Essen bestellt
17 / 20 eingecheckt
3 Warteliste
4 Vormerkungen
2 offene Admin-Aufgaben
```

Die Zahlen sind beispielhaft. Übernachtungsbestätigungen pro gültiger Nacht,
eingereichte Essensbestellungen pro Restaurant-Stopp und Check-ins jeweils
gegen aktuell bestätigte Registrierungen zählen; Fahrzeuge, Personen und
Gerichte getrennt beschriften. Eine Gesamt-Hotelquote muss ausdrücklich
„alle Nächte bestätigt“ bedeuten, nicht beliebige Einzelbestätigungen.
„Offene Admin-Aufgaben“ zunächst nur aus definierten, nachvollziehbaren
Planungshinweisen ableiten; es existiert dafür keine eigene Aufgabenverwaltung.

Dazu kommen Filter und Auswertungen nach Fahrzeug, Personen, Status,
Übernachtung, Restaurant, Check-in usw.

Das soll dem Organisator ermöglichen, Unstimmigkeiten früh zu erkennen,
ohne mehrere mobile Ansichten durchsuchen zu müssen.

### 38.6 Tour als zentrales Arbeitsobjekt

Die **Tour ist das zentrale Arbeitsobjekt der gesamten Mac-App**. Hotel,
Restaurant, Teilnehmer, Tagesrouten, Kommunikation und Medien sind keine
isolierten Hauptwelten, sondern Bestandteile der jeweiligen Tour.

Beim Öffnen einer Tour erscheint ein zusammenhängender Tour-Workspace mit
mindestens diesen Tabs beziehungsweise Abschnitten:

```text
Übersicht
Tourdaten
Tagesplanung
Teilnehmer
Restaurants
Übernachtungen
Kommunikation
Medien
```

Der Workspace behält Tourkontext, Auswahl und offene Änderungen beim Wechsel
zwischen den Abschnitten. Seine Übersicht zeigt Status, Vollständigkeit,
Fristen und nächste Aktionen dieser einen Tour. Ein globaler Drilldown aus
Dashboard oder Planung öffnet direkt den passenden Abschnitt und, soweit
möglich, bereits den betroffenen Teilnehmer oder das betroffene Objekt.

### 38.7 Geführter Flow für Anlegen und Duplizieren

Neue Tour und `Tour duplizieren` verwenden denselben durchgängigen,
schrittweisen Flow. Der Admin kann vor- und zurückgehen, zwischenspeichern
und später am letzten vollständigen Schritt fortsetzen.

Mindestens folgende Schritte sind vorzusehen:

```text
1. Grundlagen
2. Zeitraum und Treffpunkt
3. Teilnahmebedingungen und Anmeldung
4. Tagesplanung
5. Übernachtungen
6. Restaurants und Essen
7. Kommunikation und Medien
8. Prüfen und Veröffentlichen
```

Beim Duplizieren werden wiederverwendbare Stammdaten und Inhalte als
editierbare Ausgangsbasis angeboten, zum Beispiel Beschreibungen,
Teilnahmebedingungen, Fahrzeuganforderungen, Links, Medien sowie optional
die Struktur von Tagesplanung, Hotelvorschlägen und Restaurants/Speisekarten.
Der Admin entscheidet vor der Übernahme, welche Bereiche wiederverwendet
werden.

Bewusst neu festzulegen und vor Veröffentlichung zu bestätigen sind immer:

- Start- und Enddatum,
- konkrete Uhrzeiten,
- Anmelde-, Bestell-, Stornierungs- und Kontingentfristen,
- Restaurant- und Hotelpreise samt Preiseinheit,
- zeitabhängige Kapazitäten und Verfügbarkeiten.

Diese Werte dürfen nicht unbemerkt aus einer alten Tour fortgeschrieben
werden. Registrierungen, Bestellungen, Unterkunftsbestätigungen, Check-ins,
Vormerkungen und bereits versendete Mitteilungen werden niemals kopiert.
Diese Zielentscheidung erweitert den bestehenden PWA-Duplizierpfad aus
§37.1 für die Mac-App; sie ändert dessen aktuellen Umsetzungsstand nicht.

### 38.8 Tagesplanung als Rückgrat

Bei Mehrtagestouren ist die Tagesplanung das zeitliche Rückgrat des
Tour-Workspace. Die aus `start_date` bis `end_date` abgeleiteten Tage
strukturieren Routenlink, Treff-/Startzeiten, Restaurants, Stopps,
Übernachtungsübergänge, Kommunikation und offene Aufgaben.

Die Tagesansicht baut kein eigenes Roadbook und dupliziert keine externe
Detailroute (§34.4). Sie ordnet jedoch alle in SFT Drive verwalteten
Planungsobjekte eindeutig einem Tag beziehungsweise einer Nacht zu und
macht zeitliche Konflikte oder fehlende Angaben sichtbar. Eintägige Touren
verwenden denselben mentalen Flow ohne unnötige Mehrtageskomplexität.

### 38.9 Restaurantplanung im Tour-Workspace

Restaurants werden innerhalb der Tour und, bei Mehrtagestouren, innerhalb
des betreffenden Tages geplant. Die Maske führt Reservierungsdaten,
Bestellfenster und Speisekarte zusammen. Es gelten die fachlichen Felder und
Regeln aus §27.3/§27.4; insbesondere sind Preise, optionale Beschreibungen,
Allergene sowie vegetarisch/vegan direkt erfassbar.

Die Eingabe einer Speisekarte muss auf wiederholte Dateneingabe optimiert
sein: Tastaturbedienung, schnelles Hinzufügen und Duplizieren eines Gerichts,
ohne dafür den Restaurantkontext zu verlassen. Eine Vorschau zeigt, wie die
PWA-Auswahl mit Mengen, Einzelpreisen, Positionssummen und Gesamtsumme für
Teilnehmer erscheint.

### 38.10 Übernachtungsplanung und Hotelmatrix

Übernachtungen werden pro automatisch abgeleiteter Nacht organisiert. Pro
Nacht sind mehrere Vorschläge mit den verbindlichen Feldern aus §36.2
möglich: Hotelname, Adresse, Hotel-URL, Buchungslink, Preis, Preiseinheit,
Zimmerart, Frühstück, Parkplatz, Stornierung, Kontingent/Deadline, Kontakt und
Notiz.

Bestätigte Teilnehmer melden in der PWA pro Nacht `Unterkunft organisiert`
und können optional einen vorgeschlagenen Anbieter oder `andere Unterkunft`
auswählen. SFT Drive speichert dabei weiterhin weder Buchungsnummern noch
Zahlungsdaten (§36.3/§36.12).

Die Mac-App zeigt die Hotelmatrix aus §36.8 pro Nacht und Teilnehmer,
einschließlich aller offenen Teilnehmer. Von jeder offenen Zelle aus kann
der Admin den Teilnehmer öffnen oder einzeln beziehungsweise gesammelt eine
gezielte Erinnerung senden.

### 38.11 Globale Planung und Teilnehmermatrix

Neben Dashboard und Touren gibt es `Planung` als globale Cross-Tour-Ansicht
für Teilnahme, Hotels, Restaurants, Fristen und Check-in. Hotels und
Restaurants sind ausdrücklich keine isolierten globalen Hauptbereiche. Die
globale Planung ist eine Kontrollansicht; Bearbeitung öffnet den passenden
Tour-Workspace.

Jede Tour besitzt außerdem eine gemeinsame Teilnehmermatrix. Eine Zeile
entspricht einer Touranmeldung; die Spalten zeigen mindestens:

```text
Teilnahmestatus
Username/Fahrzeug
Personenzahl
Unterkunft je Nacht
Essen je Restaurant und Tag
Check-in
```

Die Matrix unterstützt Suche, Sortierung und Filter auf offene oder
widersprüchliche Zustände. Detaildaten werden im Seitenbereich geöffnet,
ohne den Tabellenkontext zu verlieren. Sichtbarkeit und Datenschutz folgen
weiterhin den bestehenden Admin-, Participant- und Profildatengrenzen.

### 38.12 Datenzugriff und optionale KI im Arbeitsfluss

Dashboard, globale Planung, Hotelmatrix und Teilnehmermatrix müssen über
gebündelte Übersichtsabfragen/RPCs geladen werden. N+1-Requests pro Tour,
Teilnehmer, Nacht, Restaurant oder Status sind wegen Performance und
Free-Tier-Budget unzulässig (§4). Details dürfen bedarfsgerecht beim
Drilldown nachgeladen werden.

Der KI-Import aus §39 bleibt vollständig optional, ist aber direkt an diese
Planungsworkflows anzubinden: Ein erkanntes Hotelangebot öffnet die passende
Nacht/Hotelmaske, ein erkanntes Restaurantangebot den passenden
Tag/Restaurantbereich. Nach Schema-Validierung zeigt die App eine Vorschau;
erst die bewusste Bestätigung des Admins schreibt über den normalen,
autorisierten Datenpfad. Ein separater KI-Datenbestand oder ein vom
Tour-Workspace losgelöster Importbereich ist nicht vorgesehen.

---

## 39. Optionale KI-Assistenz für die Tourplanung

Ebenfalls **geplant, noch nicht umgesetzt** (siehe Hinweis zu Beginn von
§38).

### 39.1 Grundidee

Die Mac-App erhält optional einen KI-Assistenten oberhalb beziehungsweise
innerhalb des Planungsbereiches.

Die KI soll vor allem unstrukturierte Kommunikation in strukturierte
SFT-Drive-Daten übersetzen.

Typischer Anwendungsfall:

```text
E-Mail vom Hotel
        ↓
KI
        ↓
strukturierte Daten
        ↓
Vorschau in SFT Drive
        ↓
Admin bestätigt
        ↓
Datenbank
```

Copy & Paste von E-Mails soll als erste und einfachste Variante
unterstützt werden.

Später kann ein direkter E-Mail-Import ergänzt werden.

### 39.2 Beispiele

Eine Hotel-Mail wie:

```text
Wir können Ihnen vom 18. bis 20. Juni 15 Doppelzimmer anbieten.
Reservierung bis 30. April. Frühstück ist enthalten …
```

könnte beispielsweise strukturiert zurückgegeben werden als:

```json
{
  "type": "hotel_offer",
  "hotel": "...",
  "arrival": "2027-06-18",
  "departure": "2027-06-20",
  "rooms": 15,
  "booking_deadline": "2027-04-30",
  "notes": "Frühstück inklusive"
}
```

Eine Restaurant-Mail könnte beispielsweise extrahieren:

```json
{
  "type": "restaurant",
  "name": "...",
  "reservation_time": "...",
  "order_deadline": "...",
  "menu_items": []
}
```

Die Anwendung übersetzt dieses definierte Schema anschließend in die
entsprechenden SFT-Drive-Felder.

Die Beispiele sind Extraktionsentwürfe, keine Datenbank-Payloads. Im Mailtext
fehlt das Jahr: `2027` darf nur aus ausdrücklich gewähltem Tourkontext stammen
und muss als Ergänzung markiert werden; sonst bleibt das Datum ungeklärt.
Fehlende/mehrdeutige Werte als `null` bzw. offene Rückfrage behandeln, nicht
erraten. Feldweise Quelltextbelege und abgeleitete Werte in der Vorschau zeigen.

Für `hotel_offer` nur passende Felder aus §36.5 übernehmen: `hotel` → `name`,
`notes` → geprüfte `note`, `booking_deadline` → Datum; gültige `night_date` aus
bestätigtem An-/Abreisezeitraum und ausgewählter Tour ableiten. `rooms` bleibt
eine Angebotsinformation im Entwurf und erzeugt weder Zimmerkontingent noch
Teilnehmer-Buchungsdaten oder Übernachtungsbestätigungen (§36.3/§36.6).
Restaurantdaten gezielt auf `tour_stops`, `restaurant_stop_settings` und
`menu_items` abbilden; keine Tabellen/Felder für KI-Beispiele erfinden.

### 39.3 KI darf nicht ungeprüft schreiben

Ein wichtiger Architekturpunkt:

Die KI selbst bekommt keinen freien Datenbankzugriff.

Stattdessen:

```text
E-Mail/Text
↓
KI analysiert
↓
JSON / strukturiertes Ergebnis
↓
App validiert Schema
↓
Admin sieht Vorschau
↓
„Übernehmen"
↓
normale SFT-Drive-RPC/API
↓
Datenbank
```

Dadurch schreibt ein Modell nicht selbst in die Datenbank. Es kann trotzdem
inhaltlich falsche, formal gültige Daten liefern; Schema-Validierung ersetzt
weder Quellenprüfung durch den Admin noch serverseitige Geschäftsregeln.

Eingefügte E-Mails und Modellantworten sind nicht vertrauenswürdige Daten:
enthaltene Anweisungen nicht ausführen, keine Tools/SQL/Shell-Aufrufe und
kein automatisches Öffnen von Links oder Nachladen von Anhängen erlauben.
Die KI erhält weder Supabase-Tokens noch Datenbank-Credentials. Nur explizit
zugelassene Felder übernehmen; IDs, Rollen, SQL oder Aktionsnamen aus einer
Modellantwort dürfen keinen Datenzugriff steuern. Ziel-Tour/-Stopp wählt der
Admin unabhängig vom Modell. Neben JSON-Typen auch Datumsbereiche (§19),
Längen, Mengen, Preise und URL-Schemata prüfen; unbekannte Felder ablehnen.

Ideal wäre eine Änderungsansicht wie:

```text
ERKANNT
Hotel: Hotel Alpenblick
Check-in: 18.06.2027
Check-out: 20.06.2027
Deadline: 30.04.2027
Zimmer: 15
[ Verwerfen ]       [ Übernehmen ]
```

### 39.4 KI komplett optional

Die Mac-App muss ohne KI vollständig funktionsfähig bleiben.

In den Einstellungen:

```text
KI-Unterstützung
[ AN / AUS ]

Provider
Ollama
OpenAI
...

Modell
<aus verfügbaren Modellen>

Fallback
[ AN / AUS ]
```

Kein administrativer Kernworkflow darf von der Verfügbarkeit eines
KI-Anbieters abhängig sein.

KI und Fallback sind standardmäßig aus. Analyse startet ausschließlich durch
eine bewusste Aktion mit dem ausgewählten Text, niemals beim Einfügen allein.

### 39.5 Provider-Abstraktion

Die Anwendung soll nicht auf einen einzelnen Anbieter fest programmiert
werden.

Intern bekommt die KI-Schicht eine gemeinsame Schnittstelle, sinngemäß:

```text
AIProvider
  analyse(text, schema)
    → StructuredResult
```

Dahinter können unterschiedliche Provider betrieben werden.

Beispielsweise:

```text
Ollama
OpenAI
weitere OpenAI-kompatible APIs
lokale Modelle
spätere Anbieter
```

Damit kann ein Modell ausgetauscht werden, ohne die Planungslogik
umzubauen.

Provider melden Fähigkeiten (z. B. JSON-Schema-Unterstützung), Ausführungsort
(lokal/eigener Server/Cloud) und Limits explizit. „OpenAI-kompatibel“ garantiert
keine identischen Schema-, Fehler- oder Streaming-Funktionen. Adapter liefern
ein versioniertes, anbieterneutrales Ergebnis mit Modell-/Providerkennung,
Validierungsfehlern und, soweit verfügbar, Verbrauchsdaten. Timeout, Abbruch,
Eingabe-/Ausgabegrenzen und normalisierte Fehler gehören zum Vertrag.

### 39.6 Ollama als bevorzugte kostenlose/lokale Option

Ollama soll ausdrücklich als unterstützte Variante vorgesehen werden.

Möglich sind sowohl lokal erreichbare Ollama-Modelle als auch
entsprechend konfigurierte kompatible Endpunkte.

Das eignet sich für den Anwendungsfall besonders, weil primär Text
analysiert wird und kein großes multimodales Modell erforderlich ist.

Die Mac-App soll einen konfigurierbaren Endpoint und ein Modell verwenden
können.

Beispiel:

```text
Provider: Ollama
Endpoint: http://localhost:11434
Modell: <ausgewähltes Modell>
```

Damit kann ein Modell lokal auf dem Mac oder auf einem eigenen
Rechner/Server laufen.

„Ollama“ oder `localhost` allein beweist keine lokale Inferenz: Ollama kann
Cloud-Modelle verwenden. Für den lokalen Modus lokale Modelle verwenden und
Cloud-Funktionen deaktivieren (z. B. `OLLAMA_NO_CLOUD=1`, anschließend Neustart);
unbekannten Ausführungsort nicht als lokal kennzeichnen. Siehe
[Ollama FAQ](https://docs.ollama.com/faq) und
[Cloud-Modelle](https://docs.ollama.com/cloud) (geprüft am 10.09.2026).

Unverschlüsseltes HTTP nur für Loopback erlauben. Eigene Netzwerk-Endpunkte
benötigen HTTPS mit gültiger Zertifikatsprüfung und vorgeschaltete Authentifizierung;
den standardmäßig unauthentifizierten Ollama-Port nicht öffentlich freigeben.
Endpoints nur aus Admin-Einstellungen übernehmen, nie aus Mail/Modellantwort;
Credentials an den konfigurierten Ursprung binden und nicht über Redirects
an andere Hosts weiterreichen. Keine globale Abschaltung von macOS ATS/TLS.

Lokale Inferenz vermeidet Anbietergebühren, benötigt aber geeigneten RAM,
Speicherplatz und Rechenleistung/Strom. Modelllizenz, Extraktionsqualität und
Latenz auf den vorgesehenen Macs prüfen. Modelle nicht ungefragt herunterladen
oder Ollama automatisch installieren; fehlenden Dienst und fehlendes Modell
mit verständlicher Einrichtungshilfe anzeigen.

### 39.7 Flexible Modellauswahl und Fallback

Mehrere Modelle können konfiguriert werden.

Beispiel:

```text
1. Modell A
2. Modell B
3. Modell C
```

Ist Modell A nicht verfügbar oder ist ein Kontingent ausgeschöpft, kann –
sofern aktiviert – Modell B versucht werden. Danach Modell C.

Wichtig: Ein automatischer Wechsel von einem lokalen Modell auf einen
Cloud-Anbieter darf nicht still stattfinden, weil dadurch E-Mail-Inhalte
an einen externen Dienst übertragen würden.

Ein solcher Cloud-Fallback muss vom Admin ausdrücklich erlaubt sein.

Pro Analyse höchstens ein Versuch je freigegebenem Modell, mit gemeinsamer
Zeit-/Verbrauchsgrenze; keine zyklischen Wiederholungen. Nur Verfügbarkeits-
und vorübergehende Limitfehler erlauben Fallback. Abbruch, Authentifizierungs-,
Datenschutz-, Budget- oder Validierungsfehler beenden die Kette. Ein Timeout
kann bereits Kosten verursacht haben. Jeder neue Cloud-Empfänger benötigt
vor Versand dieser Analyse eine Freigabe mit Zielanbieter, Modell und Payload;
Ablehnen beendet den Wechsel und erhält die manuelle Bearbeitung.

### 39.8 Datenschutz und Secrets

Gerade E-Mail-Kommunikation kann Namen, E-Mail-Adressen,
Buchungsinformationen und andere personenbezogene Inhalte enthalten.

Daher:

```text
lokale Inferenz ohne Cloud-Weiterleitung: Analyse bleibt auf dem Mac
eigener Server: Analyse verlässt den Mac, Ziel ausdrücklich anzeigen
Cloud-KI: vor Versand Empfänger und tatsächlich gesendeten Text anzeigen
```

Es sollen nur die für die Planung notwendigen Daten an das Modell
geschickt werden.

Signaturen, fremde Mailverläufe, Buchungsnummern und unnötige personenbezogene
Angaben vor Versand entfernen; keine vollständigen Teilnehmerlisten mitsenden.
Rohmails und Modellantworten standardmäßig nur im Arbeitsspeicher halten und
beim Verwerfen/Logout entfernen. Keine Inhalte, Tokens oder Keys in Logs,
Crashreports oder Telemetrie. Persistente Entwürfe nur nach eigener Entscheidung
mit festgelegter Aufbewahrung und geschützter Speicherung. Für Cloudbetrieb
vor Freigabe Datenverarbeitung, Aufbewahrung und Vertragsbedingungen des
konkreten Anbieters prüfen; eine UI-Bestätigung allein klärt diese Fragen nicht.

**Verbindliche Korrektur/Präzisierung gegenüber einer früheren
Gesprächsformulierung:** API-Keys werden **niemals fest in die App
eingebaut** (kein hartkodierter Schlüssel im Quellcode/Binary) — eine
verteilte `.app` lässt sich extrahieren, ein eingebetteter Schlüssel wäre
damit kompromittiert. Für Ollama ohne Auth ist lokal ohnehin kein
Schlüssel nötig. Benötigte Provider-Credentials (z. B. ein OpenAI-Key)
gehören ausschließlich in den macOS Keychain, vom Admin selbst dort
eingetragen — nie im Quellcode, nie in einer mit der App ausgelieferten
Konfigurationsdatei.

KI-API-Schlüssel gehören außerdem niemals:

```text
ins Git-Repository
in CLAUDE.md
in Supabase site_settings
in Klartext-Konfigurationsdateien
```

### 39.9 KI-Konfiguration pro Mac

Nicht geheime Einstellungen können lokal gespeichert werden:

```text
Provider
Endpoint
Modell
Fallback-Reihenfolge
Timeout
KI aktiviert/deaktiviert
```

Credentials/API-Schlüssel dagegen ausschließlich im Keychain (§39.8).

Cloudbetrieb bleibt gemäß §4 eine gesonderte Kostenentscheidung. Vor M8
Budget pro Analyse/Zeitraum, Eingabe-/Ausgabelimits und Kostenanzeige festlegen;
bei unbekannter Preisgrundlage keine behauptete Kostengarantie. Lokale Zähler
decken andere Geräte/Anwendungen desselben API-Keys nicht ab; verfügbare
anbieterweite Limits zusätzlich nutzen. Keine neue gemeinsame Proxy- oder
Billing-Infrastruktur allein für diese optionale Funktion einführen.

### 39.10 Langfristiges Ziel

Die KI soll kein Chatbot als Selbstzweck sein.

Ihre Aufgabe lautet: unstrukturierte Planungsinformationen erkennen und
in valide SFT-Drive-Daten übersetzen.

Damit könnte ein großer Teil der organisatorischen Arbeit von:

```text
E-Mail lesen
→ Daten herausschreiben
→ Hotelmaske suchen
→ Werte eintippen
→ Restaurantmaske öffnen
→ Werte eintippen
```

zu:

```text
E-Mail einfügen
→ Analyse
→ Ergebnis kontrollieren
→ Übernehmen
```

reduziert werden.

---

## 40. Implementierungskonzept native macOS-App (Umsetzung zu §38/§39)

Dieser Abschnitt ist die konkrete technische Umsetzungsplanung zu §38/§39.
Wie dort gilt: **geplant, noch nicht umgesetzt.** Er wird durch
`Umsetzungsstand`-Ergänzungen fortgeschrieben, sobald einzelne Phasen
tatsächlich gebaut sind — analog zu §26/§34/§35/§37.

### 40.1 Mac-App im bestehenden Repository (Entscheidung 10.09.2026)

Auf ausdrücklichen Wunsch des Projektinhabers liegt die native App unter
`macos/` auf `main` im bestehenden Repository `Lightblue87/SFT-Drive`.
Dies ersetzt die frühere organisatorische Entscheidung für ein separates
Repository. Vite/PWA und Xcode behalten getrennte Build-Prozesse;
`CLAUDE.md` bleibt die einzige zentrale Produktspezifikation.

Backend-Migrationen und Edge Functions bleiben unter `supabase/`.
Die Mindestversion ist ausdrücklich **macOS 15**. Verteilung ausschließlich
manuell, ohne Developer-ID und ohne Notarisierung (§40.9).
Die erste KI-Version verwendet ausdrücklich **nur Ollama**, kein OpenAI
oder anderer Cloudanbieter. Phase M8 wird erst nach neuer Entscheidung verfolgt.

Entwicklung und Tests verwenden synthetische Daten. Die Veröffentlichung
von Code wendet keine Migration automatisch in Supabase an.

### 40.2 Projektstruktur

```text
SFTDriveAdmin/
├── SFTDriveAdmin.xcodeproj
├── SFTDriveAdmin/
│   ├── App/
│   │   └── SFTDriveAdminApp.swift        (@main, App-Lifecycle)
│   ├── Auth/
│   │   ├── AuthManager.swift             (Login, Session, admin-Check)
│   │   └── KeychainStore.swift           (Session + KI-Credentials)
│   ├── Data/
│   │   ├── SupabaseClient.swift          (zentral erzeugt, injizierbar)
│   │   ├── Models/                       (Codable-Structs je Tabelle/RPC)
│   │   └── Repositories/                 (ein Repository je fachlichem Bereich:
│   │                                       ToursRepository, RegistrationsRepository,
│   │                                       UsersRepository, StopsRepository,
│   │                                       AccommodationRepository, …)
│   ├── Features/
│   │   ├── Dashboard/
│   │   ├── Tours/                        (Liste, geführter Flow, Tour-Workspace)
│   │   ├── Registrations/                (Teilnehmermatrix und Details)
│   │   ├── PlanningBoard/                (globale Cross-Tour-Planung)
│   │   ├── Restaurants/                  (Reservierung, Menü, Bestellungen)
│   │   ├── Accommodation/                (Nächte, Vorschläge, Hotelmatrix)
│   │   ├── Users/
│   │   └── Settings/                     (inkl. KI-Einstellungen, §39.4)
│   ├── AI/
│   │   ├── AIProvider.swift              (Protocol, §39.5)
│   │   ├── OllamaProvider.swift
│   │   ├── OpenAIProvider.swift
│   │   ├── AIProviderChain.swift         (Fallback-Reihenfolge, §39.7)
│   │   └── ExtractionReviewView.swift    (Vorschau/Diff, §39.3)
│   └── Shared/                           (Design-Tokens, wiederverwendete Views)
└── SFTDriveAdminTests/
```

Architekturmuster: **MVVM**, ein `ObservableObject`-ViewModel pro Feature-
Screen, das über sein Repository lädt/schreibt. Repositories kapseln jeden
Supabase-Zugriff — eine View ruft nie direkt den Supabase-Client auf,
damit Repositories unabhängig testbar bleiben. Die PWA enthält derzeit auch
direkte Zugriffe in `src/pages/admin/*`; die Repository-Schicht ist eine
Vorgabe für die Mac-App und keine Behauptung über vorhandene PWA-Kapselung.
Client und Provider injizieren, UI-Zustand auf dem Main Actor verwalten und
laufende Tasks beim Kontextwechsel abbrechen; keine Netzwerkarbeit im UI-Thread.

### 40.3 Supabase-Anbindung

- Verwendet wird das offizielle Swift-Package **`supabase-swift`**
  (Auth/PostgREST/Realtime-Client, analog zu `@supabase/supabase-js` in der
  PWA).
- `SupabaseClient` wird mit **URL + Anon/Publishable Key** initialisiert —
  exakt dieselben zwei Werte wie in `.env`/`VITE_SUPABASE_URL` /
  `VITE_SUPABASE_ANON_KEY` der PWA. Kein Service-Role-Key, auch nicht für
  Admin-Funktionen (§38.1) — dieselbe Grenze wie im Web-Client.
- Authentifizierung läuft über `supabase.auth.signIn(email:password:)`; die
  zurückgegebene Session wird nicht in `UserDefaults`, sondern ausschließlich
  im **macOS Keychain** gespeichert (`KeychainStore`, §38.2).
- SDK-Version festlegen und dessen Auth-Storage ausdrücklich auf den Keychain
  konfigurieren; eine nachträgliche Kopie der Session reicht nicht. Refresh,
  Rotation und Löschen müssen denselben Speicher nutzen. Einträge nach
  Supabase-Projekt/Account bzw. Provider/Endpoint trennen, ohne iCloud-Sync.
- Adminprüfung nach Login: Aufruf der bereits vorhandenen RPC
  `is_admin()` (siehe §40.6) — niemals nur
  `user_metadata` oder ein lokal zwischengespeichertes Flag prüfen.
- Datenzugriff ausschließlich über bestehende RLS-Policies und die bereits
  in `supabase/migrations/` definierten Admin-RPCs (`admin_list_users`,
  `admin_get_user_vehicles`, `admin_send_tour_notification`,
  `admin_delete_tour`, `admin_add_registration`, `approve_tour_registration`,
  `reject_tour_registration`, usw.) — **keine neuen, separaten „Mac-App-RPCs“
  mit weiteren Rechten**, sondern Wiederverwendung derselben serverseitigen
  Logik wie die PWA (§8.12: „keine generischen Admin-Bypass-Funktionen
  bauen").

Zum vorhandenen Zugriff gehören auch RLS-geschütztes CRUD (z. B.
`tour_hotel_suggestions`), Supabase Storage für Coverbilder und die
benutzerautorisierten Edge Functions `admin-manage-user` und `send-push`.
Auth-Admin-API und Cron-Functions niemals direkt vom Mac mit privilegierten
Schlüsseln aufrufen. Push-Versand an PWA-Geräte wiederverwenden; der Empfang
nativer Mac-Pushes wäre ein eigener, bislang nicht geplanter Integrationsumfang.

Vor M3 jeden Schreibworkflow gegen den Bestand abgleichen: Kapazitätsänderung
über `admin_update_max_vehicles`, Absage über `admin_cancel_tour`, Löschen über
`admin_delete_tour`; direkte Tabellenrechte ersetzen diese Regeln nicht.
`AdminTourFormPage` schreibt aktuell mehrere Tabellen in getrennten Requests
und erzeugt Slugs clientseitig (Präzisierung zu §8.3, siehe §37.1). Das ist
keine atomare Backend-Speicheroperation und kein automatisch sicherer
Konfliktschutz für einen zweiten Client.

Für zusammengehörige Änderungen vor Freigabe des betreffenden Mac-Schreibpfads
eine minimale gemeinsame Transaktions-/RPC-Lösung vorsehen, die alle Eingaben
vor dem Schreiben prüft und bei Fehler vollständig zurückrollt. Keine breite
PWA-Neuimplementierung. Gleichzeitige PWA-/Mac-Änderungen durch serverseitige
Versionsprüfung und verständliche Konfliktvorschau absichern; `updated_at`
nur nutzen, wenn es bei sämtlichen Schreibwegen zuverlässig serverseitig
fortgeschrieben wird. Erneutes Laden vor Speichern allein verhindert kein
Überschreiben konkurrierender Änderungen. Unklar ausgegangene Schreibrequests
nicht blind wiederholen: Ergebnis nachladen bzw. Idempotenz absichern.

### 40.4 Datenmodell-Mapping

Jede Supabase-Tabelle/RPC-Antwort, die die Mac-App braucht, bekommt einen
`Codable`-Swift-Struct, konzeptionell 1:1 zu den bestehenden TypeScript-
Typen unter `src/types/*.ts` (z. B. `Tour`, `TourRegistration`,
`ConfirmedVehicle`, `HotelSuggestion`, `AccommodationConfirmation`,
`Vehicle`). Feldnamen und Nullability werden aus den Migrationen unter
`supabase/migrations/` abgeleitet, nicht neu erfunden — beide Clients
beschreiben denselben Datenbestand.

Lesemodelle und erlaubte Schreibfelder trennen. `DATE` als Kalenderdatum ohne
UTC-Verschiebung, `TIMESTAMPTZ` als Zeitpunkt mit definierter Anzeigezeitzone
und Geldwerte als Decimal behandeln (§19). Nullable Felder, unbekannte neue
Enum-Werte und strukturierte RPC-Fehler explizit behandeln. Große Listen
serverseitig filtern/paginieren, nicht unbegrenzt vollständig laden.

### 40.5 Gebündelte Lesezugriffe für Dashboard und Planung

Um die Ansichten aus §38.5/§38.10/§38.11 ohne N+1-Abfragen zu laden,
werden wenige zweckgebundene, rein lesende Admin-RPCs vorgesehen. Mindestens
die Zusammenfassung einer Tour kann über folgende RPC geladen werden:

```text
admin_get_tour_planning_summary(p_tour_id uuid)
```

Sie fasst ausschließlich bereits heute für Admins zugängliche aggregierte
Zahlen zusammen (analog zu `get_public_tour_stats`, aber mit den
zusätzlichen, admin-only Kennzahlen aus §12/§27.9/§34.3/§36.8/§35.3) —
liefert also keine neuen Berechtigungen, sondern bündelt bestehende
Admin-Sichten in einem Aufruf, damit die Mac-App nicht sechs bis acht
Einzelabfragen pro Tour braucht. Bei Umsetzung als eigene, neue Migration
in `supabase/migrations/` anzulegen; `is_admin()`-Prüfung wie bei jeder
bestehenden Admin-RPC (§8.12).

Die Kennzahlen nach §38.5 getrennt voraggregieren, bevor sie verbunden werden,
damit mehrere Nächte und Bestellungen keine Join-bedingten Doppelzählungen
erzeugen. Einen konsistenten Snapshot samt Berechnungszeitpunkt liefern;
fehlende/ungenutzte Bereiche von echten Nullwerten unterscheiden. Keine
Rohprofile oder Kennzeichen in der Summary. `auth.uid()`/`is_admin()` prüfen,
`EXECUTE` nicht an `PUBLIC`/`anon` vergeben; `SECURITY INVOKER` bevorzugen,
`SECURITY DEFINER` nur bei begründetem Bedarf mit §8.12-Härtung. Abnahme mit
Nicht-Admin, fehlender Tour, mehreren Nächten/Stopps und stornierten Teilnehmern.

Ergänzend sind gebündelte Abfragen für die globale To-do-Liste und die
Teilnehmer-/Hotelmatrix zulässig. Eine globale Abfrage liefert zunächst
Kategorien, Zähler und betroffene Touren; konkrete Teilnehmer-/Objektdetails
werden je Drilldown gebündelt nachgeladen. Die genaue Anzahl und Signatur
werden vor Implementierung anhand des dann aktuellen Schemas festgelegt.
Nicht zulässig sind eine universelle `admin_select_anything`-RPC oder ein
Client-Loop mit Einzelabfragen pro Zeile.

### 40.6 Auth-/Rollenprüfung im Detail

```text
1. Login (E-Mail/Passwort) über supabase-swift
2. Session im Keychain sichern
3. Bestehende RPC is_admin() im Kontext der angemeldeten Session aufrufen
   (bereits von src/features/auth/useIsAdmin.ts genutzt; kein Wrapper nötig)
4. false  → Meldung „Kein Administrator-Zugriff", signOut(), zurück zum Login
5. true   → App entsperrt, weitere Admin-Daten laden
```

Bei App-Start, Sessionwechsel und Reaktivierung erneut prüfen. Bis zum
Ergebnis keine Admin-Daten laden/anzeigen; Netzwerkfehler sind keine Freigabe.
Die eigentliche Sicherheitsgrenze bleibt die aktuelle Datenbankprüfung je
geschütztem Request: nach wirksamem Rollenentzug dürfen neue Admin-Operationen
nicht bis zum Neustart erlaubt bleiben. Bereits geladene Daten lassen sich
serverseitig nicht zurückholen. Bei erkanntem Entzug/ungültiger Session App
sperren, laufende Requests und Abonnements beenden, sensible Ansichten und
Caches leeren; nachträglich eintreffende Ergebnisse einer alten Session verwerfen.
Bei Offline-Logout lokale Session auch ohne erfolgreiche Serverantwort löschen.

Für erhöhten Schutz Admin-MFA vor produktiver Distribution entscheiden; eine
verbindliche MFA-Pflicht müsste auf gemeinsamen Backend-Pfaden (AAL-Prüfung)
gelten, nicht nur im Mac-Dialog. Kontosperre und Rollenentzug getrennt testen:
`is_admin()` prüft die Rolle, nicht automatisch den Sperrstatus; noch gültige
JWTs dürfen nicht mit sofortigem Session-Widerruf gleichgesetzt werden.

### 40.7 KI-Schicht — konkrete Swift-Architektur

```swift
protocol AIProvider {
    func extract(text: String, schema: ExtractionSchema) async throws -> StructuredResult
}
```

- `OllamaProvider`: HTTP-Client gegen den in den Einstellungen (§39.9)
  hinterlegten Endpoint (Default `http://localhost:11434`); ohne API-Key nur
  beim lokalen Standarddienst, entfernte Endpunkte gemäß §39.6 absichern.
- `OpenAIProvider` (und potenziell weitere OpenAI-kompatible Anbieter):
  liest den API-Key ausschließlich aus dem Keychain (`KeychainStore`), nie
  aus Code oder Konfigurationsdatei (§39.8).
- `AIProviderChain` implementiert die in §39.7 beschriebene Fallback-
  Reihenfolge mit Grenzen aus §39.7; jeder neue Cloud-Empfänger benötigt pro
  Analyse vor Versand eine Bestätigung. Dieselbe Datenvorschau gilt bei
  direkt ausgewähltem Cloud-Provider, nicht nur bei einem Fallback.
- `ExtractionSchema` bildet die JSON-Schemata aus §39.2 (`hotel_offer`,
  `restaurant`, künftige Typen) ab; die Antwort des Modells wird gegen
  dieses Schema validiert, bevor sie der `ExtractionReviewView` (§39.3)
  angezeigt wird — eine Antwort, die nicht dem Schema entspricht, wird
  verworfen und dem Admin als Fehler gemeldet, nie ungeprüft übernommen.
- Das „Übernehmen" verwendet ausschließlich den fachlichen Repository-
  Schreibpfad (§40.3), einschließlich zulässigem RLS-CRUD für Hotelvorschläge.
  Ziel, Alt-/Neuwert und ausgewählte Felder anzeigen; Validierung nach jeder
  manuellen Korrektur wiederholen. Mehrtabellen-Übernahmen erst mit atomarem
  Backend-Pfad freigeben; Doppelübernahme und veraltete Vorschauen absichern.
  Die KI-Schicht besitzt keinen eigenen Schreibpfad zur Datenbank (§39.3).

### 40.8 Implementierungsphasen

```text
Phase M1 — Grundgerüst
  Xcode-Projekt, SwiftUI-App-Shell, Branding/Design-Tokens (§38.3),
  supabase-swift eingebunden, Login + Keychain + Admin-Check (§40.6)

Phase M2 — Read-only Admin-Kern
  Dashboard, Tourenliste (read-only), Teilnehmerlisten (read-only),
  Nutzerverwaltung (read-only) — bestätigt die Datenanbindung, bevor
  Schreibpfade gebaut werden

Phase M3 — Tourenverwaltung (Schreibzugriff)
  Tour erstellen/bearbeiten/duplizieren/veröffentlichen/absagen/
  archivieren/löschen (§38.4), geführter Flow und Tour-Workspace
  (§38.6/§38.7) als native SwiftUI-Oberfläche

Phase M4 — Teilnehmerverwaltung
  Bestätigen/Ablehnen/Entfernen/administrativ Hinzufügen, Warteliste,
  Fahrzeuglimit-Änderung, Kontextmenüs + Mehrfachauswahl (§38.3)

Phase M5 — Stopps, Restaurant, Hotel, Check-in, Tagesrouten
  Tagesplanung als Rückgrat, Restaurant-/Hotelplanung und Matrix
  (§38.8–§38.11), additive Schemaerweiterungen aus §36

Phase M6 — Dashboard und globale Planung (§38.5/§38.11)
  gebündelte Read-RPCs (§40.5), Drilldowns, Filter/Auswertung

Phase M7 — KI-Grundgerüst (Ollama-only)
  AIProvider-Protokoll, OllamaProvider, ExtractionReviewView,
  Hotel-/Restaurant-Schema, „Übernehmen" → abgesicherter Repository-Pfad

Phase M8 — KI-Provider-Erweiterung
  OpenAIProvider, AIProviderChain mit Fallback-Bestätigung (§39.7),
  KI-Einstellungen (§39.9)

Phase M9 — Manuelle Distribution
  Lokaler Release-Build, bei Bedarf Ad-hoc-Signierung ohne Entwicklerkonto,
  Übergabe als .app im ZIP/DMG ausschließlich an benötigte Administratoren;
  kein App Store, keine Developer-ID-Signierung und keine Notarisierung.
  Erstinstallation und manuelles Update auf Ziel-Macs prüfen (§40.9).
```

Jede Phase soll für sich lauffähig und in sich abgeschlossen sein, analog
zur bisherigen additiven Vorgehensweise bei der PWA (§23).

Abnahme passend zur jeweiligen Phase: M1/M2 mit normalem Nutzer, Admin,
Rollenentzug in laufender Session, Token-Refresh und Offline-Start prüfen;
M3–M6 mit parallelen Clients, Kapazitätsgrenzen, Konflikten und Teilausfällen.
M7/M8 mit synthetischen Mails fehlende Jahresangaben, Prompt-Injection,
ungültiges JSON, Schemaabweichungen, Abbruch, nicht erreichbares Ollama,
Cloud-Ablehnung, Budgetgrenzen und Doppelübernahme testen. Lokaler Modus
darf dabei keine Cloud-Anfragen auslösen. Bestehende PWA-Regressionen bewahren;
Mac-Build/Tests auf unterstütztem macOS ausführen, bevor eine Phase als fertig gilt.

### 40.9 Offene Entscheidungen

Der Verteilungsweg ist durch den Projektinhaber festgelegt; die übrigen
technischen Entscheidungen vor Beginn von Phase M1 klären:

- **Verteilungsweg (entschieden):** ausschließlich manuelle Weitergabe an
  die benötigten Personen, keine Veröffentlichung im Mac App Store.
  Release-Build als `.app` in ZIP/DMG über einen vertrauenswürdigen privaten
  Übergabeweg verteilen; Updates ebenfalls manuell.
- **Kein Entwicklerkonto erforderlich:** für diesen Verteilungsweg sind
  weder ein Apple-Developer-Konto noch eine kostenpflichtige Mitgliedschaft
  vorgesehen. Lokal bauen und bei Bedarf ad hoc signieren; keine
  Developer-ID-Signierung, Notarisierung oder Stapling voraussetzen.
  Ad-hoc-Signierung bestätigt keine von Apple geprüfte Entwickleridentität.
  Developer-ID/Notarisierung wäre nur nach einer späteren ausdrücklichen
  Änderung dieser Entscheidung relevant und würde eine geeignete
  Mitgliedschaft erfordern ([Apple Developer ID](https://developer.apple.com/help/glossary/developer-id-certificate/)).
- **Erstinstallation:** macOS kann eine manuell übertragene, nicht notarisierte
  App über Gatekeeper blockieren. Die gezielte Freigabe dieser bekannten App
  unter „Datenschutz & Sicherheit“ dokumentieren, soweit die macOS-Version
  und Geräteverwaltung dies erlauben; keine globale Abschaltung von Gatekeeper
  oder SIP verlangen. Siehe [Apple: Apps sicher öffnen](https://support.apple.com/en-ie/102445)
  (geprüft am 10.09.2026).
- **Release-Prüfung:** stabile Bundle-ID, minimale Entitlements und passende
  Zielarchitektur festlegen. Das tatsächlich übertragene Paket auf einem
  zweiten Mac ohne Entwicklungsumgebung testen, einschließlich Gatekeeper,
  Keychain-Zugriff, Login und manuellem Update. Keychain-Zugriff über
  Ad-hoc-Build-Wechsel nicht als automatisch unverändert voraussetzen;
  erforderlichenfalls erneuten Login bzw. erneute Credential-Eingabe vorsehen.
  Versionsnummer, Prüfsumme und unterstützte macOS-Versionen mitliefern.
- **Mindest-macOS-Version (entschieden): macOS 15** oder neuer.
- **Ollama-Erreichbarkeit**: rein lokal auf demselben Mac, oder auch ein
  im lokalen Netzwerk erreichbarer separater Rechner/Server — beides laut
  §39.6 vorgesehen, UI muss also einen frei editierbaren Endpoint statt nur
  „localhost" anbieten.
- **Backend-Ergänzungen:** `admin_get_tour_planning_summary()` (§40.5) ist
  inzwischen im Repository umgesetzt (§40.10). Weitere gebündelte
  Planungs-RPCs, additive Hotel-Felder sowie minimale Migrationen für die
  konkret benötigten atomaren Schreib-/Konfliktprüfungen (§40.3) erst nach
  Bestandsabgleich festlegen. Keine pauschale Zusage „nur eine Migration“.
  Änderungen einzeln versionieren, als echte `authenticated`-Rolle mit und
  ohne Adminrecht testen und den tatsächlich eingespielten Stand prüfen (§26).
  Die vorliegende Spezifikation allein verändert weder Datenbank noch
  produktive App.


### 40.10 Implementierung im Ordner `macos/` (10.09.2026)

Der native Quellcode und das Xcode-Projekt sind in `macos/` auf `main` implementiert.
Die älteren Formulierungen „geplant, noch nicht umgesetzt“ in §38–40
beschreiben die ursprüngliche Planungsphase. Dieser Abschnitt unterscheidet
Implementierung, automatisierte Prüfung und produktive Bereitstellung.

- M1–M6: SwiftUI-Shell, Keychain-Auth, serverseitige Adminprüfung,
  Touren-/Teilnehmerverwaltung, organisatorische Masken, Nutzerverwaltung,
  Mitteilungen, CSV-Export und Planungsübersicht sind im Quellcode angelegt.
- M7: optionale Ollama-Analyse mit Quellenprüfung und editierbarer Vorschau.
  Keine Cloudanbieter. Eingefügte Rohtexte werden nicht dauerhaft gespeichert.
- M8: auf ausdrücklichen Wunsch zurückgestellt (zunächst ausschließlich Ollama).
- M9: lokaler Universal-Release-Build mit Ad-hoc-Signatur und ZIP/Prüfsumme;
  keine Developer-ID, Notarisierung oder Veröffentlichung in einem App Store.
- Neue gemeinsame Backend-RPCs: `admin_get_tour_planning_summary`,
  `admin_save_tour`, `admin_save_tour_resource`, `admin_delete_tour_resource`,
  `admin_replace_meal_order` und `admin_create_restaurant`.
  Die Schreibpfade verwenden weiterhin bestehende RLS und prüfen vollständige
  gelesene Zeilenstände, statt unzuverlässige Client-Zeitstempel vorauszusetzen.
- Automatisierte Prüfung am 10.09.2026: 47 PostgreSQL-Vertrags-/RLS-Prüfungen
  mit synthetischen Daten und echter `authenticated`-Rolle erfolgreich.
  Alle Migrationen werden unverändert in einer isolierten Testdatenbank geladen.
  12 Swift-Tests, nativer Debug-Build und Universal-Release-Build (arm64/x86_64)
  bestehen auf dem macOS-15-Runner mit Xcode 16.4. Die Ad-hoc-Signatur wird
  geprüft; ZIP, SHA-256-Prüfsumme und Versionshinweis sind als Workflow-Artefakt
  `SFTDriveAdmin-macOS15` verfügbar (Aufbewahrung: sieben Tage).
  Testlauf: https://github.com/Lightblue87/SFT-Drive/actions/runs/34521285203
- **Abnahme noch nicht als abgeschlossen markieren:** tatsächliche
  Backend-Bereitstellung, manuelle UI-/Login-/Offline-Prüfung
  und Installation auf einem zweiten Mac separat dokumentieren. Ein
  Repository-Commit ist kein Nachweis für produktiv eingespielte Migrationen.

### 40.11 Erweiterung in PR #19 (11.09.2026)

PR #19 setzt die verbindlichen Produktentscheidungen aus §36 und §38 als
zusammenhängenden Planungs-Workflow um. Bis zum Merge und zur gesonderten
Produktivmigration ist dies **Repository-Stand, nicht Produktivstand**:

- Dashboard-To-dos mit Drilldown Kategorie → Tour → Teilnehmer/Objekt und
  Aktionen für Teilnahme, Warteliste, Unterkunft, Essen, Check-in und
  gebündelt geladene Tour-, Hotel- und Restaurantfristen.
- Tour-Workspace mit Übersicht, Tourdaten, Tagesplanung, Teilnehmermatrix,
  Restaurants, Übernachtungen, Kommunikation, Medien und angebundener
  optionaler KI-Assistenz; Hotels und Restaurants bleiben tourbezogen und
  werden zusätzlich unter „Planung“ tourübergreifend kontrolliert.
- Achtstufiger, zwischenspeichernder Flow für neue, bestehende und duplizierte
  Touren. Beim Duplizieren sind Tagesplanung, Hotelvorschläge sowie
  Restaurants/Speisekarten einzeln wählbar. Datum, Uhrzeit, Fristen und Preise
  werden bewusst nicht blind übernommen.
- Vollständige Hotelvorschlagsdaten einschließlich Preis/Preiseinheit und
  externer Links sowie Teilnehmerwahl „vorgeschlagenes Hotel“ oder „andere
  Unterkunft“. Persönliche Buchungsnummern und Zahlungsdaten bleiben verboten.
- Hotelmatrix pro Nacht, Teilnehmermatrix je Tour und tourübergreifend,
  gezielte Unterkunftserinnerung sowie Restaurant-Vorbestellung mit
  Gerichtsduplikat, Mengen, Einzelpreisen und Gesamtsumme.
- Neue gebündelte Admin-Abfragen für Registrierungen, Teilnehmermatrix und
  Fristen vermeiden N+1-Aufrufe bei den globalen Übersichten.

Vor der produktiven Abnahme bleiben die SQL-Migrationen in Reihenfolge
einzuspielen und die reale macOS-/PWA-Oberfläche mit Ein- und Mehrtagestour,
ungültigem Zeitraum, geänderten Tourdaten und Legacy-Datensätzen manuell zu
prüfen. Diese Betriebs- und Geräteprüfung kann nicht durch den PR allein als
erledigt gelten.

### 40.12 Verbindlicher Zielzustand macOS Admin UI (PR #20)

Das Redesign ist **kein Preview-Projekt mehr**. Das neue SFT-Drive-Admin-Design
(`macos/SFTDriveAdmin/Features/Redesign/`) ist die **produktive** Oberfläche der
Mac-App -- `RootView` zeigt ausschließlich `LiveRedesignShellView`. Die frühere
`AdminShell`/`NavigationSplitView`-Hauptoberfläche wurde entfernt, nicht nur
stillgelegt.

Verbindlich:

- Alle produktiv benötigten Admin-Funktionen sind innerhalb des neuen Designs
  erreichbar und vollständig funktionsfähig.
- Die vorhandenen Backend-/Repository-/RPC-/ViewModel-Implementierungen aus
  PR #18/#19 werden weiterverwendet, nicht zweimal gebaut.
- Keine zweite parallele Fach-Logik, kein Mockup mit Sample-Daten in einem
  produktiven Navigationspfad.
- Ein Bildschirm zeigt entweder eine echte, mit Repositories verbundene
  Ansicht, oder er existiert (noch) nicht in der Navigation.

Architekturentscheidung (bewusst, nach Praxis-Review): statt für jeden
Bereich eine zweite, rein optische Kopie einer bereits funktionierenden
Ansicht zu bauen (das wäre exakt die in §2/§18 verbotene "zweite parallele
Admin-Welt" und dupliziert Fachlogik), wurde die neue Sidebar/Optik direkt vor
die **bestehenden, produktiven** Bildschirme (`DashboardView`, `ToursView`
samt `TourWorkspace`/`TourEditorView`, `GlobalPlanningView`,
`HotelsOverviewView`/`AccommodationView`, `RestaurantsOverviewView`/
`RestaurantView`, `ImportOverviewView`/`ExtractionReviewView`, `UsersView`,
`NotificationsView`, `LegalSettingsView`, `LoginView`, `ConnectionView`,
`AISettingsView`) gesetzt. Deren ViewModels/Repository-Aufrufe blieben dabei
unverändert; nur die visuelle Schicht wurde screen-für-screen auf die
`SFTRedesignTheme`-Design-Tokens umgestellt (`SFTCard`, `SFTStatusPill`,
`SFTMetricTile`, `SFTPrimaryButtonStyle`/`SFTSecondaryButtonStyle`/
`SFTDestructiveOutlineButtonStyle`, `SFT.ui`/`SFT.mono`). Dabei bewusst
**nicht** angetastet: native, bereits funktionierende Steuerelemente wie
`Table` (Sortierung, Spalten), `Form`/`Section` (gruppierte Formulare) und
`DisclosureGroup` (Konfliktvergleich) -- deren Zeilen/Zellen/Buttons sind
SFT-gestylt, das Kontrollelement selbst blieb nativ, um ohne lokalen Compiler
kein funktionierendes Verhalten durch einen Nachbau zu riskieren. Einzige
gezielte Ausnahme: der Bereichswähler im Tour-Workspace war ein
Standard-`Picker` und wurde durch `SFTSegmented` in einer horizontal
scrollbaren Leiste ersetzt (explizite Vorgabe: kein Standard-Picker als
Hauptnavigation). `SFTStatusTone.forStatus(_:)` bündelt seither die
Status-Farblogik (Touren-, Registrierungs-, Bestellungs-, Sperrstatus) an
einer Stelle statt als Ad-hoc-Zuordnung je Bildschirm.

Die früheren, rein kosmetischen Mockup-Dateien mit `SFTRedesignSample`-
Platzhalterdaten (`DashboardRedesignView`, `ToursRedesignView`,
`TourWizardRedesignView`, `TourEditorRedesignView`, `HotelMatrixRedesignView`,
`MealPlanningRedesignView`, `OfferImportRedesignView`, `RedesignModels`,
`RedesignSampleData`) wurden entfernt, nicht nur aus der Navigation
genommen -- sie hätten sonst dauerhaft als zweite, ungenutzte Fach-Welt im
Repository gelegen.

Sidebar (produktiv, `RedesignSection`):

```text
Dashboard
Touren
Planung
Hotelplanung
Essensplanung
Import

Nutzer
Mitteilungen
Impressum & Datenschutz
```

`Planung` ist die tourübergreifende Kontrollansicht (Teilnehmermatrix, Hotels,
Restaurants; `GlobalPlanningView`) -- eigenständig neben `Dashboard`, ohne
dessen `DashboardModel` ein zweites Mal zu instanziieren.

Gemeinsamer Datenstore statt doppeltem Traffic: `LiveRedesignShellView` hält
die einzige `DashboardModel`-Instanz der Sitzung und lädt sie einmal beim
Start; `RedesignShellView` liest daraus sowohl den Dashboard-Bildschirm als
auch die Sidebar-Zähler ("Touren"/"Hotelplanung"/"Essensplanung" -- dieselbe
Formel wie `DashboardMetric.count()`, keine zweite, abweichende Berechnung
mehr). Ein früherer separater `RedesignLiveDataLoader` (eigener, zusätzlicher
`upcoming()`/`summaries()`-Request nur für die Sidebar-Badges, mit einer
fehlerhaften Essen-Kennzahl `confirmedVehicles - max(orders)` statt der
Summe offener Bestellungen je Restaurant-Stopp) wurde deshalb entfernt.

KI-Import: `ImportOverviewView` macht die bereits bestehende
`ExtractionReviewView`-Funktion (Text einfügen → Ollama-Analyse mit
Quellenbelegen → prüfbarer Entwurf → gezieltes Speichern über
`ContentRepository`/`admin_save_tour_resource`/`createRestaurant`)
tourübergreifend erreichbar, zusätzlich zum bestehenden Zugang über
Tourenverwaltung → Tour → "KI-Assistenz". `AIConfiguration` unterstützt
zusätzlich zu lokalem Ollama ein Ollama-Cloud-Modell mit eigenem, separatem
Zustimmungsschalter (`cloudConfirmed`, getrennt von
`localInferenceConfirmed`) und Zugangsschlüssel im Keychain -- kein stiller
Wechsel lokal → Cloud, Empfänger/Modell/kompletter Sendetext werden vor jeder
einzelnen Analyse angezeigt (§39.8).

`LocalTextExtraction` (`AI/ExtractionReviewView.swift`) ergänzt den bisherigen
"Text einfügen"-Weg um PDF- und Foto-Import: PDFKit liest den Text aus jeder
Seite eines PDFs, Vision/`VNRecognizeTextRequest` erkennt Text aus Fotos
(PNG/JPG/HEIC), beides ausschließlich lokal auf dem Mac -- das Original
verlässt den Rechner nie und wird nirgendwo hochgeladen (§39.8). Auswahl über
nativen `fileImporter` oder Drag & Drop auf das Textfeld; der erkannte Text
landet nur im ohnehin editierbaren Textfeld, das der Admin vor jeder Analyse
sieht und vor einer fehlgeschlagenen/unvollständigen Erkennung manuell
korrigieren kann (keine automatische Analyse direkt nach dem Import).

Typografie: Archivo (Omnibus-Type) und JetBrains Mono (JetBrains) liegen als
echte TTF-Ressourcen unter `macos/SFTDriveAdmin/Fonts/` bei (beide SIL OFL 1.1,
Lizenztexte als `LICENSE-*-OFL.txt` daneben -- die OFL erlaubt das Einbetten
in Software ausdrücklich, solange die Schrift nicht separat verkauft wird und
der Lizenztext beiliegt). `Info.plist` registriert sie über
`ATSApplicationFontsPath = "Fonts"` beim Start automatisch, ohne
zusätzlichen Code; `SFT.ui`/`SFT.mono` matchen weiterhin per Familienname und
fallen automatisch auf die System-Schrift zurück, sollte eine Ressource
fehlen.

Damit ist die screen-für-screen-Migration auf `SFTRedesignTheme` über alle in
der Sidebar erreichbaren Bereiche (inklusive Login und Einstellungsfenster)
sowie die zuvor offenen KI-Import- und Typografie-Punkte umgesetzt. Ehrlich
offen bleiben:

- **Manuelles Gegenprüfen auf einem echten Mac** (Login, Offline-Start,
  Fenstergrößen 1380×880/1100×720, Drag & Drop, Tastaturzugriff,
  VoiceOver) -- in dieser Umgebung ohne physisches/simuliertes macOS-Gerät
  nicht möglich; verifiziert ist ausschließlich der CI-Build
  (`swift test` + `xcodebuild build` + Release-Build) sowie die 96
  Backend-Vertrags-/RLS-Tests.
- Native Kontrollelemente (`Table`, `Form`, `Picker` außerhalb des
  Tour-Workspace-Bereichswählers, `DisclosureGroup`) wurden bewusst nicht
  durch vollständig selbstgebaute SFT-Äquivalente ersetzt (siehe
  Architekturentscheidung oben) -- ihre Zeilen/Zellen/Buttons sind
  SFT-gestylt, das Element selbst bleibt nativ.
- Die globale Zähler-Invalidierung (`RedesignShellView.onChange(of: section)`)
  lädt `DashboardModel` beim Wechsel auf Dashboard/Hotelplanung/
  Essensplanung neu -- deckt den häufigsten Fall (Bereichswechsel nach einer
  Aktion) ab, ist aber keine sofortige Invalidierung nach jeder einzelnen
  mutierenden Aktion auf jedem Bildschirm (das hätte `DashboardModel` durch
  praktisch jeden Editor durchreichen müssen).

Dieser Abschnitt gilt als **umgesetzt** für den in dieser Umgebung
verifizierbaren Umfang (Build, Tests, Code-Review); die manuelle Geräteprüfung
oben bleibt ein gesondert auszuweisender, noch offener Schritt vor einem
produktiven Rollout an Administratoren.

**Nachtrag 15.10.2026 — Backend-Migrationen produktiv bestätigt:** Der
Projektinhaber hat im Supabase SQL Editor des produktiven Projekts geprüft,
dass alle für die Mac-App benötigten `SECURITY DEFINER`-RPCs aus den
Migrationen `20260910010000` bis `20260911080000` (u. a.
`admin_get_tour_planning_summary`, `admin_save_tour`,
`admin_save_tour_resource`, `admin_replace_meal_order`,
`admin_create_restaurant`) tatsächlich vorhanden sind (`pg_proc`-Abfrage,
Ergebnis: alle Funktionen existieren). Die in `macos/README.md` genannten
additiven Migrationen sind damit bestätigt produktiv eingespielt — die in
§26 beschriebene Unsicherheit ("Repository allein sagt nichts darüber aus,
was tatsächlich läuft") ist für diesen Stand aufgelöst. Die manuelle
Geräteprüfung (Login, Offline-Start, UI auf echtem Mac) bleibt davon
unberührt weiterhin offen.

### 40.13 Update-Hinweis in der Mac-App

Ergänzt am 15.10.2026, auf ausdrücklichen Wunsch: Eine bereits installierte
Mac-App-Version erfuhr bisher nie von einem neuen Release — der einzige Weg,
eine neue Version zu bemerken, war ein zufälliger Blick auf die
GitHub-Releases-Seite.

Bewusst **kein** Sparkle bzw. kein automatischer Download/Ersatz des
laufenden App-Bundles: Die App ist weiterhin nur ad-hoc signiert, nicht mit
Developer-ID signiert und nicht notarisiert (§40.9). Ein echter
Auto-Updater bräuchte dafür eine eigene signierte Appcast-Infrastruktur
(EdDSA-Schlüsselpaar, Schlüsselverwaltung) — unverhältnismäßiger Aufwand für
ein kleines Community-Projekt (§32) und ein zusätzliches Sicherheitsrisiko,
wenn nicht sauber umgesetzt.

Stattdessen eine reine, dismissbare Benachrichtigung:

- `Shared/UpdateChecker.swift` fragt beim App-Start (und danach höchstens
  einmal pro Tag, auch bei Rückkehr aus dem Hintergrund) die öffentliche,
  unauthentifizierte GitHub-API `GET /repos/Lightblue87/SFT-Drive/releases/latest`
  ab — kein zusätzliches Secret, kein kostenpflichtiger Dienst (§4).
- Nur Release-Tags mit dem Präfix `macos-admin-v` zählen (unterscheidet
  künftige PWA-Releases im selben Repository, falls welche angelegt werden).
- Ist die gefundene Version neuer als `CFBundleShortVersionString` der
  laufenden App, erscheint oberhalb des Bildschirminhalts (`RedesignShellView`)
  ein schmaler Hinweis mit Versionsnummer, einem Link auf die
  GitHub-Release-Seite (`NSWorkspace.shared.open`, kein In-App-Download) und
  einem Schließen-Button.
- Eine einmal weggeklickte Version wird nicht erneut angezeigt (in
  `UserDefaults` gemerkt); erst eine noch neuere Version löst den Hinweis
  erneut aus.
- Fail-soft: Netzwerkfehler, kein Internetzugang oder ein unerwartetes
  Antwortformat brechen die Prüfung still ab (analog §27.16 für Web Push in
  der PWA) — die Prüfung ist nie Voraussetzung für die Nutzung der App.
- Download und Installation bleiben vollständig manuell, wie bei jedem
  bisherigen Release (§40.9 "ausschließlich manuelle Weitergabe").

Damit dieser Vergleich funktioniert, muss `MARKETING_VERSION` im
Xcode-Projekt bei jedem neuen Release tatsächlich erhöht und ein
entsprechender GitHub-Release-Tag `macos-admin-vX.Y.Z` angelegt werden.
`scripts/release.sh` liest die Version seit diesem Nachtrag direkt aus den
Xcode-Build-Settings (`xcodebuild -showBuildSettings`) statt sie als
zweiten, separat zu pflegenden Wert im Skript zu wiederholen — der zuvor
dort hartcodierte Wert `0.1.0` war nach dem PR-#20-Release bereits veraltet,
ohne dass es aufgefallen wäre, weil nichts ihn mit dem Projekt abglich.

---
