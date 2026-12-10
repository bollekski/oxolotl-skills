---
kind: sizing
date: 2026-12-09
size: m
risk: medium
---

# Sizing: Vorbestellung Bäckerei Krume

## Umfang

- **Nutzer und Rollen:** Stammkunden (bestellen), Hanne (Backliste, Pflege von Sortiment und
  Kalender), Jonas (Abholung, Pflege, gegebenenfalls Telefonbestellungen). Drei Rollen,
  30–50 Kunden, zwei Mitarbeitende.
- **Plattformen und Deployables:** eine Web-App für Handy, Tablet und PC.
- **Integrationen:** zwei. Ein Drucker in der Backstube, auf dem die Backliste um 2:45 Uhr
  automatisch liegt; ein Kanal für die Kundenbestätigung (Mail, SMS oder anderes, offen).
- **Erwartete Epics und Features:** ein Epic „Vorbestellung" mit neun Features:
  1. Bestellen für den nächsten Tag
  2. Ändern und Stornieren bis Bestellschluss
  3. Sortiment mit Mindestmenge, Tageshöchstmenge und Wochentagsangebot
  4. Kalender mit Schließtagen, Urlaub und Sondertagen
  5. Kundenbestätigung
  6. Backliste mit automatischem Druck
  7. Abholübersicht für Jonas
  8. Pflege von Sortiment und Kalender
  9. Telefonbestellung durch Jonas, falls Hanne zustimmt

  Daueraufträge und Stollen ergäben je ein weiteres Feature.

## Größe: m

Gegen die Anker liegt das Projekt zwischen `s` (ein Epic, bis 8 Features) und `l` (Kunden-Web-App
mit mehreren Rollen und 2–3 Integrationen). Von `s` aus kippen zwei Fragen eine Stufe nach oben:
Es gibt mehrere Rollen außer dem Autor, und die App hält personenbezogene Daten. Die neun bis elf
Features überschreiten zudem den Richtwert von `s`. Für `l` sind Nutzerzahl und Umfang weit zu
klein.

Annahmen:

- Es bleibt bei einer Web-App.
- Es kommen höchstens zwei Integrationen.
- Es kommt kein Online-Bezahlen hinzu.
- Es nutzen höchstens etwa 50 Kunden.

## Risiko: medium

Entscheidend sind drei Faktoren:

- **Sensible Daten:** Namen und Telefonnummern oder Mailadressen der Kunden, DSGVO.
- **Reichweite:** Hanne hängt jeden Backtag von der Backliste um 2:45 Uhr ab; fällt sie aus oder
  ist sie falsch, ist der Backtag gestört.
- **Umkehrbarkeit:** Eine verschickte Bestätigung lässt sich nicht zurückholen; eine falsche
  Backliste ist nach dem Backen nicht mehr korrigierbar.
