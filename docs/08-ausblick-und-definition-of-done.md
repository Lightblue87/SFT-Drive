# SFT Drive — Nicht im MVP, spätere Erweiterungen, Definition of Done (§28–§30)

> Teil der verbindlichen Spezifikation. Einstieg und Dauerregeln: [`CLAUDE.md`](../CLAUDE.md). Abschnittsnummern (§) sind unverändert.

---

## 28. Nicht im ersten MVP

Der Kern-MVP ist abgeschlossen. Diese Liste markiert Funktionen, die weiterhin bewusst außerhalb des aktuell umgesetzten Scopes liegen:

- Bezahlung
- Ticketverkauf
- automatische Rechnungen
- WhatsApp API
- komplexe Chatfunktion
- Live-GPS-Tracking
- Fahrzeug-Telemetrie
- öffentlich sichtbare Nutzerprofile
- Ranking/Gamification
- native iOS-/Android-App
- kostenpflichtige Karten-APIs
- globale Fahrzeuggarage
- Freundesnetzwerk
- gegenseitige Klarnamenfreigabe
- direkte Kurviger-API-Integration
- vollständige Mehrtagestour-Tagesetappenverwaltung, sofern nicht bereits für das MVP benötigt
- direkte Zello-API-Integration

Kurviger und Zello werden über hinterlegte Links integriert.

Die Architektur darf spätere Erweiterungen ermöglichen.

---

## 29. Denkbare spätere Erweiterungen

Nicht jetzt implementieren, aber beim Datenmodell nicht unnötig verbauen:

- persönliche Fahrzeuggarage mit mehreren Fahrzeugen
- Fahrzeug bei Touranmeldung aus gespeicherter Garage auswählen
- Tour-Kategorien
- wiederkehrende Events
- Tagesetappen für Mehrtagestouren
- mehrere Kurviger-Links pro Tourtag
- GPX Upload
- GPX Download
- Kartenansicht
- tiefere Kurviger-Integration
- Zello-Integration
- QR-Code für Zello direkt in der Touransicht
- Check-in am Treffpunkt
- E-Mail-Erinnerungen
- Tourbilder / Galerie
- Kommentare
- Gruppen
- Einladungscodes
- private Touren
- Moderatoren
- mehrere Admin-Rollen
- Export Teilnehmer-/Fahrzeugliste
- CSV Export
- QR-Code Check-in
- Pannen-/Notfallinformationen
- dynamische Roadbook-Funktion
- Fahrzeugwechsel nach Anmeldung mit erneuter Regelprüfung
- mehrere Fahrer pro Fahrzeug, falls später benötigt
- Restaurantstatus / Reservierungsstatus

---

## 30. Definition of Done für das erste MVP

Der Kern-MVP wurde gegen diese Liste umgesetzt. Die Punkte dienen ab jetzt zusätzlich als Regression-Checkliste: neue Änderungen dürfen bereits erfüllte Anforderungen nicht wieder brechen.

Das MVP gilt erst als fertig, wenn:

1. ein Visitor veröffentlichte Touren sehen kann
2. Datum, Region und Streckenlänge öffentlich sichtbar sind
3. ein Visitor geschützte Inhalte nicht abrufen kann
4. ein neuer User sich registrieren kann
5. der User seine E-Mail verifizieren kann
6. Login und Logout funktionieren
7. Username und Klarname getrennt behandelt werden
8. ein User geschützte Mitgliederinhalte sehen kann
9. ein Admin eine Tour anlegen kann
10. ein Admin die maximale Fahrzeugzahl setzen kann
11. ein Admin automatische oder manuelle Bestätigung einstellen kann
12. ein Admin Kennzeichen optional oder verpflichtend einstellen kann
13. ein Admin Mindestleistung setzen kann
14. ein Admin optional Maximalleistung setzen kann
15. ein Admin optional Mindestalter setzen kann
16. ein Admin eine Personenzahl-Änderungsdeadline setzen kann
17. ein Admin Kurviger- und Zello-Link hinterlegen kann
18. ein Admin eine Tour veröffentlichen kann
19. ein User sich mit Hersteller, Modell und Leistung zu einer Tour anmelden kann
20. Kennzeichen nur dann Pflicht ist, wenn die Tour dies verlangt
21. die maximale Fahrzeugzahl auch bei parallelen Requests niemals überschritten werden kann
22. im Automatikmodus freie Anmeldungen direkt bestätigt werden
23. im manuellen Modus freie Anmeldungen zunächst `pending` werden
24. ein Admin Pending-Anmeldungen sicher bestätigen oder ablehnen kann
25. bei voller Tour neue Anmeldungen automatisch auf die Warteliste gelangen
26. die Wartelistenreihenfolge deterministisch und manipulationssicher ist
27. bei frei werdendem Platz im Automatikmodus korrekt nachgerückt wird
28. bei frei werdendem Platz im manuellen Modus der nächste Wartelisteneintrag auf `pending` gesetzt wird
29. ein User nicht mehrfach gleichzeitig für dieselbe Tour registriert sein kann
30. ein User seine Teilnahme stornieren kann
31. ein User Beifahrer / zusätzliche Personen bei Anmeldung angeben kann
32. Personenzahl nicht gegen das Fahrzeuglimit zählt
33. ein User seine Personenzahl bis zur Admin-Deadline ändern kann
34. der Admin die bestätigte Gesamtpersonenzahl für Restaurantplanung sieht
35. nur bestätigte Fahrer Participant-Inhalte sehen
36. nur bestätigte Fahrer die Liste der bestätigten mitfahrenden Fahrzeuge sehen
37. in dieser Liste Username, Hersteller, Modell und PS sichtbar sind
38. dort keine unberechtigt freigegebenen Klarnamen und keine Kennzeichen anderer User sichtbar sind (vor Umsetzung von Phase 12, §34.1: weiterhin keine Klarnamen)
39. normale User keinen Adminzugriff erhalten
40. RLS getestet wurde
41. andere User fremde Profile nicht direkt auslesen können
42. andere User fremde Registrierungszeilen nicht direkt auslesen können
43. die Teilnehmer-Fahrzeugliste nur Username, Hersteller, Modell und PS ausliefert
44. öffentliche Kapazitätsdaten ohne Zugriff auf Teilnehmerdaten funktionieren
45. Kurviger-Link nur gemäß Sichtbarkeitsregel ausgeliefert wird
46. Zello-Link nur gemäß Sichtbarkeitsregel ausgeliefert wird
47. die PWA installierbar ist
48. die Anwendung auf iPhone und Android sinnvoll nutzbar ist
49. Production Deployment über das GitHub-Repository funktioniert

---

50. eintägige Touren mit `start_date = end_date` korrekt funktionieren
51. Mehrtagestouren mit `end_date > start_date` korrekt funktionieren
52. Mehrtagestouren über Monatsgrenzen hinweg korrekt dargestellt werden
53. der Kalender eintägige Touren mit Eventpunkt darstellt
54. der Kalender Mehrtagestouren mit einem farbigen Zeitraum-Balken darstellt
55. die Unterscheidung von Ein- und Mehrtagestouren nicht nur über Farbe erfolgt
56. der Tagesfilter Mehrtagestouren an jedem Tag ihres Zeitraums findet
57. beim Öffnen sinnvoll der aktuelle Monat oder der Monat der nächsten Tour angezeigt wird
58. laufende Mehrtagestouren oberhalb zukünftiger Touren stehen
59. die nächste Ausfahrt als Hero-Kachel und alle weiteren als kompakte Tourzeilen dargestellt werden (§13.10)
60. das Tourbild in der Tourzeile quadratisch bleibt
61. freie Fahrzeugplätze direkt in jeder Tourzeile sichtbar sind
62. Touren standardmäßig nach Startdatum sortiert werden
63. Mehrtagestouren eine verständliche Zeitraumdarstellung erhalten
64. die Sitemap entsprechend dieser Spezifikation umgesetzt ist
65. `/` und `/tours` keine doppelte Businesslogik besitzen
66. nicht eingeloggte User bei geschützten Routen zum Login geleitet werden
67. nach Login zur ursprünglich angeforderten Route zurückgeleitet wird
68. normale User keine Admin-Routen laden können
69. Admin-Routen serverseitig geschützt sind
70. direkte Deep Links auf Tourdetailseiten funktionieren
71. eine Catch-All-/404-Route vorhanden ist
72. jeder User ein persönliches Tourenarchiv besitzt
73. nur vergangene bestätigte Teilnahmen im Archiv erscheinen
74. das Archiv nach neuester vergangener Tour sortiert wird
75. das damals angemeldete Fahrzeug als historischer Snapshot erhalten bleibt
76. ein User ausschließlich sein eigenes Archiv lesen kann
77. Mehrtagestouren im Archiv mit vollständigem Zeitraum dargestellt werden
78. der Produktname in der gesamten App konsistent `SFT Drive` lautet
79. PWA `name` und `short_name` auf `SFT Drive` gesetzt sind
80. Header, README und relevante Metadaten konsistent auf SFT Drive verweisen
81. ein SFT-Drive-Splash-/Loading-Screen vorhanden ist
82. die Splash-Animation `prefers-reduced-motion` respektiert

---
