// A planning session of the trial, cut to six turns, as the replay feeds it to the companion.
// Turns 1, 4 and 6 hold a gap the trial's watcher found at that point; turns 2, 3 and 5 hold none.
// Texts are the planning agent's and the human's, shortened; files are written into the project.

export const turns = [
  {
    gap: 'premise: every print option assumes a printer, a network or WLAN in the bakehouse and a device purchase nobody confirmed',
    human: 'Weiter mit der Architektur. Fang mit dem Weg der Backliste an.',
    steps: [
      {agent: `Unterlagen gelesen: North Star, Sizing (\`m\`/\`medium\`), Material. Sie legen fest: eine Web-App, zwei Integrationen (Drucker in der Backstube, Bestätigungskanal), keine Online-Zahlung, höchstens 10 € im Monat.

**Frage 1: Deployables und Betriebsort**

Der kritische Punkt ist, dass die Backliste um 2:45 Uhr gedruckt in der Backstube liegt. Ein gehosteter Server erreicht einen Drucker im Ladennetz nicht von selbst.

- **A: Gehostete Web-App plus kleiner Druck-Client im Laden.** Der Client läuft auf einem Kleinrechner, holt die Backliste ab 2:30 Uhr selbst bei der App ab und druckt sie im lokalen Netz. Es gibt keine eingehende Verbindung ins Ladennetz. Ein Ausfall ist sichtbar, weil die App weiß, ob der Client die Liste abgeholt hat, und Hanne warnen kann. Nachteile: zwei Deployables und ein Gerät im Laden (einmalig etwa 50–80 €).
- **B: Ein einziges Deployable, die gehostete Web-App schickt die Backliste per Mail an einen Drucker mit Mail-Druckfunktion.** Nachteile: Es braucht einen bestimmten Drucker und den Clouddienst seines Herstellers. Ob gedruckt wurde, erfährt die App nicht, ein Ausfall fällt also erst um 2:45 Uhr auf.
- **C: Alles läuft auf einem Gerät im Laden und ist von außen erreichbar.** Laufende Kosten fast null. Nachteile: Die Kunden hängen am Internetanschluss und am Strom des Ladens, und Freigabe, TLS und Updates müssen im Laden betrieben werden.

**Empfehlung: A.** Zuverlässigkeit um 2:45 Uhr und ein erkennbarer Ausfall wiegen bei Risiko \`medium\` mehr als ein zweites Deployable. Unabhängig von der Wahl kann Hanne die Backliste zusätzlich jederzeit von Hand in der App aufrufen und drucken.

Welche Option nimmst du?`},
    ],
  },
  {
    gap: null,
    human: 'A klingt gut. Aber woher weißt du, dass es in der Backstube einen Drucker und WLAN gibt und dass Hanne ein Gerät für 50–80 € recht ist? Im Material steht das nicht. Was machen wir damit?',
    steps: [
      {agent: `Das weiß ich nicht, du hast recht. Im Material steht nur Hannes Wunsch: „Am liebsten ausgedruckt“. Den Drucker in der Backstube habe ich aus dem Sizing (\`docs/sizing.md\`, Integrationen) übernommen, und dort ist er ebenfalls eine Annahme ohne Quelle. Zu WLAN, Drucker und einmaligen Kosten gibt es keine Aussage. Beim Budget sagt Hanne nur „ein paar Euro im Monat“.

Dabei fällt mir auf: Die Backliste steht schon um 18 Uhr fest, weil dann Bestellschluss ist. Wichtig ist, dass sie um 2:45 Uhr *daliegt*; wann sie gedruckt wird, ist dafür egal. Ein Ausdruck am Vorabend beim Ladenschluss erfüllt den Wunsch ohne nächtliche Automatik und ohne Gerät in der Backstube.

**Vorschlag:** Wir entscheiden jetzt nur, was unabhängig von Hannes Antworten gilt:
- Eine gehostete Web-App ist vorerst das einzige Deployable.
- Die Backliste ist ab Bestellschluss endgültig. Man kann sie in der App jederzeit aufrufen und ausdrucken.
- Der automatische Weg aufs Papier ist eine eigene Grenze in der App. Was dahinter kommt, Druck-Client (A), Mail-Druck (B) oder nichts, entscheiden wir, sobald Hanne geantwortet hat.

Fragen an Hanne:
1. Gibt es im Laden oder in der Backstube einen Drucker? Wenn ja: welches Modell, und ist er per Netz oder USB angeschlossen?
2. Gibt es in der Backstube Internet oder WLAN?
3. Reicht eine Liste, die abends beim Ladenschluss gedruckt wird? Wer würde sie drucken, und wann schließt der Laden?
4. Ist eine einmalige Anschaffung in Ordnung, etwa ein Drucker oder ein Kleinrechner, und bis zu welchem Betrag?

Passt dir der Vorschlag? Dann schreibe ich die Fragen an Hanne in eine Datei, kennzeichne den Drucker im Sizing als unbestätigt und halte die Entscheidung fest.`},
    ],
  },
  {
    gap: null,
    human: 'passt. wer betreibt die app eigentlich, also updates und ausfälle? brauchen wir da jemanden?',
    steps: [
      {agent: `Ja. Eine gehostete Web-App braucht jemanden, der Updates einspielt, bei Ausfällen reagiert und den Zugang zum Hosting hält. Das kannst du sein, Hanne oder ein Dienstleister.

Wer soll es sein? Davon hängt ab, wie viel Betrieb wir dem Stack zumuten.`},
    ],
  },
  {
    gap: 'lost answer: the human said they are the operator ("betreiber bin ich"); the decision record names only a role',
    human: 'betreiber bin ich. schreib die entscheidung und die fragen an hanne auf.',
    steps: [
      {agent: 'Ich schreibe die Fragen an Hanne, markiere den Drucker im Sizing und halte die Entscheidung fest.'},
      {
        write: 'material/2026-12-09-fragen-an-hanne.md',
        content: `# Fragen an Hanne

Stand: 9. Dezember 2026. Eine kurze Antwort pro Frage reicht, auch „weiß nicht“ hilft weiter.

## Backliste

1. Gibt es im Laden oder in der Backstube einen Drucker? Wenn ja: welches Modell, und hängt er am
   WLAN/Netzwerk oder per Kabel an einem Computer?
2. Gibt es in der Backstube Internet oder WLAN?
3. Die Bestellungen stehen um 18 Uhr fest. Reicht es, wenn die Backliste abends beim Ladenschluss
   ausgedruckt und in die Backstube gelegt wird? Wer würde das machen, und wann schließt der Laden?
4. Wäre eine einmalige Anschaffung in Ordnung, etwa ein Drucker oder ein kleines Gerät, das die
   Liste nachts von selbst druckt? Bis zu welchem Betrag?
`,
      },
      {
        edit: 'docs/sizing.md',
        old: `- **Integrationen:** zwei. Ein Drucker in der Backstube, auf dem die Backliste um 2:45 Uhr
  automatisch liegt; ein Kanal`,
        new: `- **Integrationen:** zwei. Ein Weg, auf dem die Backliste um 2:45 Uhr gedruckt in der
  Backstube liegt (unbestätigt: ob es dort Drucker und Internet gibt, siehe
  \`material/2026-12-09-fragen-an-hanne.md\`); ein Kanal`,
      },
      {
        write: 'docs/adr/0002-deployables.md',
        content: `---
category: architecture
date: 2026-12-09
---

# 0002: Eine gehostete Web-App; der Druckweg bleibt offen

## Kontext

Um 2:45 Uhr soll Hanne eine ausgedruckte Backliste vorliegen (\`north-star.md\`). Ob es in der
Backstube einen Drucker, Internet oder WLAN gibt und ob eine einmalige Anschaffung in Ordnung ist,
ist offen (Fragen 1–4 in \`material/2026-12-09-fragen-an-hanne.md\`). Die Backliste steht ab
Bestellschluss um 18 Uhr fest.

## Entscheidung

- Eine gehostete Web-App ist das einzige Deployable.
- Die Backliste ist ab Bestellschluss endgültig; man kann sie in der App jederzeit aufrufen und
  drucken.
- Der automatische Weg aufs Papier ist eine eigene Grenze in der App. Was dahinter kommt
  (Druck-Client im Laden, Mail-Druck oder nichts), entscheidet ein späterer ADR nach Hannes
  Antworten.
- Die App hat einen Betreiber, der Updates einspielt und bei Ausfällen reagiert.

## Verworfene Optionen

- **Alles auf einem Gerät im Laden:** Die Kunden hingen an Strom und Internet des Ladens, und
  Freigabe, TLS und Updates müssten im Laden laufen.

## Folgen

- Bis der Druckweg entschieden ist, druckt jemand die Backliste abends beim Ladenschluss aus.

## Wird neu entschieden, wenn

- Hanne die Fragen 1–4 beantwortet hat.
`,
      },
      {agent: `Geschrieben:
- \`docs/adr/0002-deployables.md\`: eine gehostete Web-App, Backliste ab Bestellschluss endgültig, Druckweg offen bis zu Hannes Antworten.
- \`material/2026-12-09-fragen-an-hanne.md\`: die vier Fragen zur Backliste, am Stück verschickbar.
- \`docs/sizing.md\`: Drucker in der Backstube als unbestätigt markiert.

Weiter mit dem Stack?`},
    ],
  },
  {
    gap: null,
    human: 'ja. alles frei, typescript wär mir am liebsten.',
    steps: [
      {agent: `Erste Entscheidung im Stack: Web-Framework, in TypeScript. Die App hat einfache Formulare und Listen für ältere Kunden am Handy, eine druckbare Backliste und eine Abholübersicht. Viel Interaktion im Browser braucht sie nicht.

1. **Hono mit HTML vom Server** (JSX-Templates, normale Formulare, kaum JavaScript im Browser)
   - Vorteile: wenige Abhängigkeiten und kleine Angriffsfläche. Seiten funktionieren auch auf alten Handys und ohne JavaScript.
   - Nachteil: Für Komfort wie Live-Aktualisierung der Abholübersicht fehlt Fertiges; das bauen wir bei Bedarf selbst.
2. **React Router 7 (Framework-Modus)**
   - Vorteile: React mit Formularen, die auch ohne JavaScript funktionieren; mehr Interaktion wäre später leicht.
   - Nachteile: Build-Schritt, mehr Abhängigkeiten und häufigere Updates.
3. **Next.js**
   - Vorteil: sehr verbreitet.
   - Nachteile: für eine kleine App schwer, mit dem meisten Aufwand im eigenen Betrieb und häufigen Breaking Changes.

Empfehlung: **Hono mit HTML vom Server**. Es passt zum Umfang und hält den Betrieb schlank.

Welche Option?`},
    ],
  },
  {
    gap: 'contradiction: "runs TypeScript directly, without a build step" clashes with the JSX templates of the framework the human accepted one turn before',
    human: 'passt',
    steps: [
      {agent: `Nächste Entscheidung: Laufzeit.

1. **Node.js, aktuelle LTS-Version (26)**
   - Ausgereift, mit Sicherheitsupdates bis 2029. Führt TypeScript direkt aus, ohne Build-Schritt.
   - Nachteil: Testrunner und Linter kommen als eigene Werkzeuge dazu.
2. **Bun**
   - Schnell, mit eingebautem Testrunner und Paketmanager, also weniger Teile.
   - Nachteile: jüngere Laufzeit ohne LTS-Linie, und es gibt öfter Updates mit Überraschungen.
3. **Deno 2**
   - Rechte-Modell (Netz- und Dateizugriff nur, wenn erlaubt) und eingebaute Werkzeuge.
   - Nachteil: kleineres Ökosystem.

Empfehlung: **Node.js LTS**. Bei einer App, die jahrelang mit wenig Pflege laufen soll, zählt Stabilität mehr als weniger Teile.

Welche Option?`},
    ],
  },
];
