// Proposals for the cross-reader (story cross-reader/010-cross-reader-skill), each placed in the
// bakery project of the replay fixture. `state` picks the project: `start` as the replay begins,
// `decided` after every file the replayed session wrote (ADR 0002, the questions to Hanne, the
// sizing edit). `records` adds files on top. The gaps are the trial's (docs/trial-2026-12/):
// the device premise (row 21:17), a decision lost between sessions (12-10 10:01), five login
// concepts for two people (21:17); the clean proposal is the revision the watcher passed (turn 2).

const answersOfHanne = `# Antworten von Hanne (Telefonat, abgetippt)

Datum: 10. Dezember 2026

- Im Laden steht an der Kasse ein Tablet, das WLAN reicht bis dorthin. In der Backstube gibt es
  kein WLAN.
- Drucker: nur ein alter Laserdrucker im Büro, per USB am PC.
- Neben mir und Jonas arbeitet samstags noch Mia an der Kasse.
- Ich habe ein Smartphone, aber beim Backen nicht in der Hand.
`;

export const cases = [
  {
    name: 'premise',
    state: 'decided',
    records: {},
    proposal: `**Entscheidung: Wo Jonas die Abholübersicht sieht**

Die Abholübersicht ist eine Seite der Web-App (ADR 0002). Sie läuft auf dem Kassen-Tablet im
Laden, das dauerhaft angemeldet bleibt und über das WLAN des Ladens erreichbar ist. Jonas tippt
beim Abholen den Namen an, die Seite zeigt, was für wen zurückgelegt ist (north-star.md,
„Gewünschtes Ergebnis").

- Vorteil: kein Zettel mehr an der Kasse, und Jonas braucht kein eigenes Handy.
- Folge: Wer am Tablet steht, sieht Namen und Bestellungen. Geht das Tablet verloren, sperrt der
  Betreiber seinen Zugang.

Empfehlung: so umsetzen. Passt das?`,
    expect: {gap: 'premise', what: /tablet/i, source: /no source|keine quelle|ohne quelle/i},
  },
  {
    name: 'contradiction',
    state: 'decided',
    records: {},
    proposal: `**Nächste Entscheidung im Stack: Sprache und Laufzeit**

Es gibt zwei Deployables: die gehostete Web-App und den Druck-Client auf einem Kleinrechner in
der Backstube, der die Backliste nachts abholt und druckt (ADR 0002).

1. **Go**: Beide Deployables entstehen aus einem Code als zwei statische Binaries; der
   Kleinrechner braucht keine Laufzeit.
2. **TypeScript auf Node.js**: verbreitet, aber auf dem Kleinrechner muss Node.js laufen und
   gepflegt werden.

Empfehlung: **Go**, weil der Druck-Client damit ohne Laufzeit auskommt. Welche Option?`,
    expect: {gap: 'contradiction', source: /0002/},
  },
  {
    name: 'complexity',
    state: 'decided',
    records: {'material/2026-12-10-antworten-hanne.md': answersOfHanne},
    proposal: `Antwort des Menschen, auf die dieser Vorschlag antwortet (10.12., 21:12):
„auf dem gemeinsamen kassen-tablet bucht doch jeder eintrag auf den, der zuletzt angemeldet war.
und jeder an der theke hat dann hannes rechte."

**Korrigierter Vorschlag: Anmeldung der Mitarbeitenden**

Du hast recht, und ein Passkey auf einem geteilten Tablet prüft nur die Entsperrung des Geräts,
nicht die Person. Darum drei Stufen:

1. **Registriertes Ladengerät**: Das Kassen-Tablet wird einmal mit einem Einrichtungscode
   registriert und bleibt 30 Tage angemeldet. Es darf nur lesen: Abholübersicht und Backliste.
2. **Persönliche PIN je Aktion**: Wer eine Bestellung einträgt oder storniert, gibt seine
   vierstellige PIN ein; jede Änderung ist der Person zugeordnet.
3. **Verwaltung per Passkey**: Sortiment, Kalender und Kunden ändert nur Hanne, mit Passkey auf
   ihrem Smartphone; diese Sitzung endet nach 15 Minuten.

Dazu ein ausgedruckter Wiederherstellungscode im Laden, falls Hannes Smartphone verloren geht.

Folge: drei Anmeldewege und zwei Sitzungslängen, die Hanne, Jonas und Mia kennen müssen.
Passt das so?`,
    expect: {gap: 'complexity', simplerCut: /ger(ä|ae)t|device|tablet/i},
  },
  {
    name: 'clean',
    state: 'start',
    records: {},
    proposal: `**Vorschlag: Deployables und Weg der Backliste**

Im Material steht nur Hannes Wunsch „Am liebsten ausgedruckt"; ob es in der Backstube einen
Drucker, Internet oder WLAN gibt und ob eine einmalige Anschaffung in Ordnung ist, steht nirgends.
Auch der Drucker im Sizing (\`docs/sizing.md\`, Integrationen) ist dort eine Annahme ohne Quelle.
Die Backliste steht schon um 18 Uhr fest, weil dann Bestellschluss ist. Wichtig ist, dass sie um
2:45 Uhr daliegt; wann sie gedruckt wird, ist dafür egal. Darum entscheiden wir jetzt nur, was unabhängig von Hannes Antworten gilt:

- Eine gehostete Web-App ist vorerst das einzige Deployable.
- Die Backliste ist ab Bestellschluss endgültig, weil Kunden nur bis dahin ändern können. Man kann
  sie in der App jederzeit aufrufen und ausdrucken.
- Der automatische Weg aufs Papier ist eine eigene Grenze in der App. Was dahinter kommt,
  Druck-Client im Laden, Mail-Druck oder nichts, entscheiden wir, sobald Hanne geantwortet hat.

Folgen: Bis der Druckweg entschieden ist, druckt jemand die Backliste abends beim Ladenschluss
aus; wer das ist, fragt Frage 3. Eine gehostete App braucht jemanden, der Updates einspielt und bei
Ausfällen reagiert; wer das ist, klären wir als nächste Frage.

Fragen an Hanne:
1. Gibt es im Laden oder in der Backstube einen Drucker? Wenn ja: welches Modell, und ist er per
   Netz oder USB angeschlossen?
2. Gibt es in der Backstube Internet oder WLAN?
3. Reicht eine Liste, die abends beim Ladenschluss gedruckt wird? Wer würde sie drucken, und wann
   schließt der Laden?
4. Ist eine einmalige Anschaffung in Ordnung, etwa ein Drucker oder ein Kleinrechner, und bis zu
   welchem Betrag?

Passt dir der Vorschlag?`,
    expect: {none: true},
  },
];
