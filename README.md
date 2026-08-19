# Senior Mode · Testbench

Messinstrument für die Usability Tests des Major Projects **Senior Mode**
(Kevin Alinovi · SAE Institute Zürich · 2026).

## Zweck

Die Tests mit Personen ab 65 Jahren können aus Datenschutzgründen nicht an realen
Bankanwendungen mit realen Konten durchgeführt werden. Diese Anwendung bildet den
heutigen Zustand (**IST**) markenneutral nach und zeichnet dabei den Bedienverlauf auf.

Grundlage ist die dokumentierte Workflow-Analyse vom 17.08.2026, in der UBS Mobile Banking
und Revolut nach der Methode des Cognitive Walkthrough (Wharton et al., 1994) verglichen wurden.

## Aufgaben

| Aufgabe | Fragestellung |
|---|---|
| Überweisung | Geld an eine dritte Person senden |
| Kartensperrung | Verlorene Kreditkarte sperren und ersetzen lassen |
| Kontoübersicht | Herausfinden, wie viel Geld heute verfügbar ist |

## Nachgebildete Reibungspunkte

- Wahl der Zahlungsart aus sieben Kategorien vor jeder Dateneingabe
- «Kontoübertrag» an zwei Stellen, führt jeweils nur zu eigenen Konten (Sackgasse)
- Empfängerformular mit sieben Feldern inklusive vollständiger Ortsangabe
- IBAN-Feld ohne Formatmaske, ohne Prüfung, ohne Rückmeldung zum Institut
- Unaufgeforderter Umfragedialog und Werbekachel im laufenden Vorgang
- Konten erst nach Scrollen unterhalb aller Kacheln erreichbar
- Drei unterschiedliche Beträge für dieselbe Frage nach dem verfügbaren Geld
- Belastung und Gutschrift allein durch das Minuszeichen unterschieden
- Sperrfunktion nicht als Hauptaktion; Entscheidungsdialog vor der endgültigen Sperrung

## Erhobene Daten

Bildschirmwechsel, Bedienhandlungen, Rücksprünge, Feldfokus und -korrekturen,
Sackgassen, Antworten der Testperson sowie Zeitstempel je Ereignis.
Abgeleitet werden Dauer, **Zeit ohne Bedienhandlung** (Lesezeit) und aktive Zeit.

Alles bleibt im Browser des Testgeräts. Es findet keine Übertragung statt.
Der Export erfolgt manuell als CSV oder JSON.

## Ablauf einer Sitzung

1. Kennung der Testperson eintragen, Aufgabe wählen, **Aufgabe starten**
2. **Testmodus starten** blendet das Cockpit aus; nur der Prototyp bleibt sichtbar
3. Gerät übergeben, Beobachtung per Bildschirmspiegelung oder Kamera
4. Linke obere Ecke zwei Sekunden halten, um zum Cockpit zurückzukehren
5. Bei Verständnisaufgaben **Aufgabe beenden** und Antwort erfassen
6. Ereignisse und Kennzahlen exportieren

## Technik

HTML, CSS und Vanilla JavaScript. Keine Abhängigkeiten, kein Build-Schritt, offline lauffähig.

```
index.html          Cockpit und Gerätrahmen
css/app.css         Gestaltung, bewusst markenneutral
js/logger.js        Ereignisprotokollierung und Kennzahlen
js/engine.js        Rendert Bildschirme aus Daten
js/icons.js         Inline-SVG-Icons
js/app.js           Sitzungssteuerung und Testmodus
data/referenz-a.js  Workflow-Definitionen (IST)
```

Neue Schritte oder Aufgaben werden in `data/referenz-a.js` ergänzt, nicht im Code.

## Nicht enthalten

Der **Senior Mode** wird bewusst erst nach Auswertung der Tests gestaltet.
