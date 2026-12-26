// NUR ANGESCHAUT (Z2, 26.12.2026, COORD : in allen Bereichen) — « tu mal so, als würden wir den Dezember zumachen, nur zum Gucken » öffnete die echte Karte « Monat abschließen ».
// Wer nur probiert, bekommt nie eine Karte, die schreibt : eine Karte, die selbst nur rechnet, bleibt ; sonst steht da, was geschähe, und dass nichts geschehen ist. kartenWache.js fragt hier vor jeder Karte. PUR.
const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), W = (s) => new RegExp(`(?:^|[^\\p{L}])(?:${s})(?!\\p{L})`, "iu");
const NIX = "nichts|nix|nicht|nich|net|ned", ECHT = "wirklich|echt|richtig|tatsächlich|in\\s+echt";
const PROBE = [
  W("(?:tu|tue|tun|mach|machen)\\s+(?:wir\\s+)?(?:doch\\s+|mal\\s+|einfach\\s+|bitte\\s+|nur\\s+)*so,?\\s+als(?:\\s+ob)?"), W("als\\s+(?:ob\\s+)?(?:würden|hätten|wären|täten)\\s+wir|als\\s+(?:ob\\s+)?(?:würde|hätte|wäre|täte)\\s+ich"),
  W("(?:nur|bloß|einfach|erst\\s?mal|rein)\\s+(?:mal\\s+)?(?:zum|zur)\\s+(?:gucken|kucken|schauen|anschauen|angucken|ansehen|probieren|ausprobieren|testen|probe|spaß|ansicht|simulation)|(?:nur|bloß)\\s+mal\\s+(?:gucken|kucken|schauen|sehen|probieren|durchspielen|durchrechnen)"),
  W("was\\s+(?:wäre|passiert|passierte|geschieht|geschähe|ändert\\s+sich|würde\\s+(?:sich\\s+)?(?:passieren|geschehen|ändern))\\s*,?\\s+(?:denn\\s+|eigentlich\\s+)?wenn"), /^(?:(?:mal|nur\s+mal|also)\s+)?angenommen,?\s+(?:wir|ich|es|der|die|das|man)\s/iu, W("was\\s+(?:käme|würde|kommt)\\s+(?:da(?:bei)?\\s+)?(?:raus|heraus|rauskommen|herauskommen)\\s*,?\\s+wenn|was\\s+(?:dabei\\s+)?(?:rauskäme|herauskäme|rauskommen\\s+würde)|(?:mal\\s+)?trocken\\s+(?:mal\\s+)?(?:durch\\p{L}*|spiel\\p{L}*|rechn\\p{L}*)|trockenlauf|(?:spiel|rechne?)\\p{L}*\\s+(?:\\p{L}+\\s+){0,3}(?:nur\\s+)?(?:trocken|theoretisch)|gesetzt\\s+(?:den|der)\\s+fall|rein\\s+hypothetisch|hypothetisch|nur\\s+theoretisch|spaßeshalber|probehalber"),
  W(`(?:aber\\s+)?(?:noch\\s+)?(?:${NIX})\\s+(?:${ECHT})\\s+(?:was\\s+)?\\p{L}*(?:buchen|ändern|speichern|eintragen|abschließen|zumachen|abschicken|senden|machen|löschen|tun)|ohne\\s+(?:es|was|etwas|das)?\\s*(?:${ECHT})?\\s*(?:zu\\s+(?:buchen|ändern|speichern)|(?:fest|ein|ab|zu)?zu(?:schreiben|tragen|speichern|schließen|machen|ändern|buchen))|(?:noch\\s+)?(?:nichts|nix)\\s+(?:buchen|speichern|abschicken|ändern)\\s*[.!]*$`),
];
/** Nur der Auftrag zählt, nicht der Text einer Nachricht dahinter (« Schreib Alba: tu so, als wäre nichts »). */
const kopf = (s) => txt(s).replace(/^((?:bitte\s+)?(?:schreib|schick|sag|frag|notier|gib)\p{L}*\s[^:]*):\s.*$/iu, "$1");
export const nurProbe = (satz) => { const s = kopf(satz); return !!s && !/^⇢/u.test(s) && PROBE.some((r) => r.test(s)); };
/** « Schilder aber noch nichts wirklich buchen » → « Schilder » : das Wort zum Probieren gehört nicht auf die Zeile. */
const ohneProbe = (w) => PROBE.reduce((t, r) => t.replace(r, " "), txt(w)).replace(/\s+/gu, " ").replace(/^[\s,.:;–-]+|[\s,.:;–-]+$/gu, "").replace(/\s+(?:aber|und|nur|mal)$/iu, "");
/** Diese Karten rechnen nur, oder sie legen selbst eine Probe an. */
const RECHNET = /sim|probe|szenario|variante|vergleich/u, MON = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
/** « tu so, als würden wir den Dezember zumachen » : dafür gibt es die Karte, die nur rechnet. */
export function probeSatz(satz) {
  const s = kopf(satz); if (!nurProbe(s) || !W("abschluss\\p{L}*|monatsabschluss\\p{L}*|abschließ\\p{L}*|abgeschlossen|zumach\\p{L}*|zu\\s?machen|dicht\\s?machen|schließen").test(s) || W("baustelle|projekt\\p{L}*|kw|woche|aufgabe\\p{L}*|abweichung\\p{L}*|befund\\p{L}*|dossier\\p{L}*|maßnahme\\p{L}*").test(s)) return null;
  const m = new RegExp(`(?:^|[^\\p{L}])(${MON})(?!\\p{L})`, "iu").exec(s); return m || W("monat|lohn|löhne|abschluss\\p{L}*|monatsabschluss").test(s) ? `Simuliere den Abschluss${m ? ` für ${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}` : ""}` : null;
}
/** Die Karte `b` und was gesagt wurde : { kopf, mehr } statt der Karte, oder null. */
export function probeStatt(saetze, b) {
  if (!b || b.antwort || !b.auftrag || RECHNET.test(txt(b.buero && b.buero.id)) || ![saetze].flat().some((s) => s && nurProbe(s))) return null;
  const z = ((b.entwurf && b.entwurf.zeilen) || []).filter((x) => Array.isArray(x) && txt(x[0]) && typeof x[1] !== "object" && txt(x[1])).slice(0, 6).map(([a, w]) => [txt(a), ohneProbe(w)]).filter(([, w]) => w).map(([a, w]) => `${a}: ${w}`);
  return { kopf: "Nur angeschaut, es ist nichts geändert", mehr: [`Das wäre „${txt(b.titel)}“${z.length ? " mit diesen Angaben" : ""}`, ...z, "Soll ich es wirklich tun, dann sag es mir noch einmal ohne „nur zum Schauen“."] };
}
