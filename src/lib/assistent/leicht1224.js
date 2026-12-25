// ============================================================
//  WILY ANTWORTET LEICHT (MA-1, 24.12.2026, ordre de COORD) : wer in seiner Sprache oder in gebrochenem Deutsch fragt, bekommt eine kurze Antwort
//  in einfachem Deutsch. Dieselben Angaben, weniger drumherum : keine Quellenzeile, kein « Verstanden », kein « Zu beachten », höchstens drei
//  Einzelheiten (eine Woche bleibt ganz), und « das Büro » statt der Namen der Abteilungen. Wer richtiges Deutsch spricht, sieht alles wie bisher.
//  PUR : nur die Anzeige und die Stimme. Der Eintrag im Gespräch, seine Knöpfe und der Verlauf behalten den ganzen Wortlaut.
// ============================================================
import { ideen, brichtDeutsch, maStimme } from "./maStimme1224.js"; import { gesteAufDeutsch } from "./gestenSprachen1225.js";

const VERB = /\b(?:ist|is|sind|bin|bist|war|hab|habe|hast|haben|hat|muss|müssen|soll|kann|darf|möchte|will|werde|wird|gibt|steht|arbeite|arbeiten wir|fang|fange|fahr|fahre|fahren wir|schlaf|schlafe|wohne|komm|komme|kommt|krieg|kriege|bekomme|bekomm|brauch|brauche|läuft|fehlt|holt|nimmt|zeig|sag|frag|schick|gib|bestätige|bestätig)(?![\p{L}])/iu;
/** « überstunde wie viel », « wer mein chef » : drei Wörter und mehr, kein Verb. */
const ohneVerb = (t) => t.split(/\s+/u).length > 2 && !VERB.test(t);
/** Spricht hier jemand, der wenig Deutsch kann ? Nur wenn Wily den Satz selbst übersetzt hat, geraten wird nicht. */
export function sprichtLeicht(roh) { const t = String(roh == null ? "" : roh).trim(); if (!t || t.length > 200) return false; if (ideen(t, "de")) return (brichtDeutsch(t) || ohneVerb(t)) && !!maStimme(t); return !!maStimme(t) || !!gesteAufDeutsch(t); }

const AMT = "(?:Verwaltung|Einsatzleitung|Disposition|Lohnbuchhaltung|Lohnabteilung|Materialwirtschaft|Qualitätsstelle)";
const ERSETZEN = [
  [/^KW \d+ \((\d{2}\.\d{2}\.)\d{4} bis (\d{2}\.\d{2}\.)\d{4}\): Du hast (.+)$/u, "Vom $1 bis $2 hast du $3"],
  [/^([A-ZÄÖÜ][a-zäöü]+ \d{4}): Du hast (.+)$/u, "Im $1 hast du $2"],
  [/^In den geladenen Wochen steht keine Schicht mehr für dich\.$/u, "Im Plan steht keine Schicht mehr für dich."], [/^In den geladenen Wochen /u, "Im Plan "],
  [/^Dir ist gerade kein Auto zugeordnet\.$/u, "Du hast gerade kein Auto."], [/^(.+): Dir ist das Auto (.+?) zugeordnet\./u, "$1: Du hast das Auto $2."],
  [/^(.+?) bist du in keiner bestätigten Fahrgemeinschaft\.$/u, "$1 ist noch keine Mitfahrt für dich eingetragen."], [/^Du bist gerade in keiner bestätigten Fahrgemeinschaft\.$/u, "Gerade ist keine Mitfahrt für dich eingetragen."],
  [/^(.+?) ist dir(.*) keine Unterkunft zugeordnet\.$/u, "$1 ist$2 keine Unterkunft für dich eingetragen."],
  [/^Vor dir liegt gerade kein genehmigter Urlaub\.$/u, "Du hast gerade keinen genehmigten Urlaub."],
  [/^Dein Urlaubsanspruch ist noch nicht eingetragen, deshalb gibt es keinen Rest\.$/u, "Wie viel Urlaub du hast, ist noch nicht eingetragen."],
  [/^Deine Überstunden rechne ich nicht selbst aus: Der Stand steht auf deinem Blatt „Stunden“ bei „Stundenkonto“\. ([^:]+): Du hast (.+) geleistet\.$/u, "Deine Überstunden stehen im Bereich „Stunden“ bei „Stundenkonto“. Im $1 hast du $2 gearbeitet."],
  [/^Auf deinen Namen ist keine Schutzausrüstung eingetragen\.$/u, "Für dich ist noch keine Schutzkleidung eingetragen."],
  [/^Auf deinen Namen stehen (\d+) Ausgaben, (\d+) musst du noch unterschreiben\.?$/u, "Du hast $1 Mal Schutzkleidung bekommen. Bei $2 fehlt deine Unterschrift."],
  [/^Für dich ist kein (Führerschein|Nachweis) hinterlegt\.$/u, "Für dich ist noch kein $1 eingetragen."], [/^In deinem Profil ist kein Nachweis hinterlegt\.$/u, "In deinem Profil ist noch kein Nachweis."],
  [/^Der Leistungsnachweis von heute lädt gerade nicht\.$/u, "Den Leistungsnachweis von heute kann ich gerade nicht sehen."],
  [/^Einstieg in die Fahrgemeinschaft: /u, "Einsteigen: "], [/\bEinstieg:? /u, "Einsteigen: "], [/, bei (\d+) ist die Rückgabe überfällig/u, ". Bei $1 bist du mit dem Zurückgeben zu spät"], [/\bAnsprechpartner\b/gu, "Kontakt"],
  [/^(?:(?:Den|Die|Das|Schulungen|Nachweise) .*)?\b(?:trägt|stellt|teilt|macht|tragen) (?:die |der |das )?(?:Einsatzleitung|Verwaltung|Lohnbuchhaltung|Fuhrpark|Büro)\b[^.]*\.$/u, "Das macht das Büro."],
  [new RegExp(`\\bVerwaltung, Lohn und Leitung bekommen\\b`, "u"), "das Büro bekommt"], [/\bVerwaltung und Lohn entscheiden\b/u, "das Büro entscheidet"],
  [new RegExp(`\\b(?:die|der) ${AMT}(?= bekommt| hat| prüft| trägt| macht| entscheidet)`, "gu"), "das Büro"], [new RegExp(`\\bDie ${AMT}\\b`, "gu"), "Das Büro"],
  [new RegExp(`(\\b(?:an|hat|frag|Frag|dann entscheidet|sagt dir|beantwortet)) die ${AMT}\\b`, "gu"), "$1 das Büro"], [new RegExp(`\\b(?:mit|bei|von|es(?: auch| gleich)?|Sag es|du) der ${AMT}\\b`, "gu"), (m) => m.replace(/der \S+$/u, "dem Büro")],
  [/^Zuständig: .+$/u, "Das macht das Büro."], [/^Diese Frage ist für dein Profil nicht freigegeben\.$/u, "Das kann ich dir nicht sagen."], [/^„.+“ gehört nicht zu deinem Bereich\.$/u, "Das kann ich dir nicht sagen."], [/^Das darf ich für dich nicht\. Soll ich fragen\?$/u, "Soll ich das Büro fragen?"],
  [/^Den Vorgang im Verlauf eintragen$/u, "Das wird gespeichert"], [/(\d) Std\.(?=\.?$)/u, "$1 Stunden."], [/(\d) Std\./gu, "$1 Stunden"], [/Stunden\.\.$/u, "Stunden."], [/(\d) h\b/gu, "$1 Stunden"],
];
/** Ein Satz in einfachen Worten ; was nicht in der Liste steht, bleibt Wort für Wort. */
export function leichtText(s) { if (typeof s !== "string") return s; let t = s; for (const [re, neu] of ERSETZEN) t = t.replace(re, neu); return t; }

const DU_FAEHRST = /^\p{L}+, (\d{2}\.\d{2}\.\d{4}): du fährst(?:, mit dir [^.]+)?\. (?=\S)/u;
const GELD = /Wann das Geld kommt/u, WICHTIG = /\b112\b|Pause regelt/u, WOCHE = /^(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag), \d{2}\.\d{2}\.\d{4}: /u;
/** Die Antwort zum Zeigen und Vorlesen : Kopf, höchstens drei Einzelheiten, die Frage, die Knöpfe. */
export function leichteAntwort(f) {
  if (!f || !Array.isArray(f.saetze) || f.wartet) return f; const kopf = f.saetze.find((s) => s && s.kopf) || f.saetze[0]; if (!kopf) return f;
  const rest = f.saetze.filter((s) => s && s !== kopf), letzte = f.saetze.at(-1), frage = letzte !== kopf && /\?$/u.test(String(letzte.text || "")) ? letzte : null, fakten = rest.filter((s) => s !== frage && !s.grenze), woche = fakten.length <= 7 && fakten.every((s) => WOCHE.test(String(s.text || "")));
  const geld = rest.some((s) => s.grenze && GELD.test(String(s.text || ""))), wichtig = rest.filter((s) => s.grenze && WICHTIG.test(String(s.text || "")));
  const tage = new Set(fakten.map((s) => (DU_FAEHRST.exec(String(s.text || "")) || [])[1])), einTag = /\bDu fährst\b/u.test(kopf.text) && tage.size === 1 && !tage.has(undefined), kurz = (t) => (einTag ? String(t).replace(DU_FAEHRST, "") : t);   // « Heute: Du fährst, mit dir … » stand dreimal da
  const zeig = (s) => ({ ...s, text: leichtText(s === kopf ? s.text : kurz(s.text)), quelleText: "", ...(s.kopf || s.karte ? {} : { block: "leicht", grenze: false }) });
  return { ...f, herkunft: null, saetze: [geld ? { ...zeig(kopf), text: `Wann dein Geld kommt, steht nicht in der App. ${leichtText(kopf.text)}` } : zeig(kopf), ...(geld ? fakten.filter((s) => /Büro|Lohnbuchhaltung/u.test(String(s.text || ""))) : woche || /brauchst du \d+ Sachen/u.test(kopf.text) ? fakten : fakten.slice(0, 3)).map(zeig), ...wichtig.map(zeig), ...(frage ? [zeig(frage)] : [])] };
}
const T0 = (f) => String(((f.saetze || []).find((s) => s && s.kopf) || (f.saetze || [])[0] || {}).text || "");
/** Niemand in der App des Mitarbeiters braucht « Bekannt sind neun Fragen … KW » : drei Fragen zum Antippen. */
const FRAGEN = ["Wo arbeite ich morgen?", "Wie viele Stunden habe ich?", "Wann habe ich wieder frei?"];
const NICHT_VERSTANDEN = Object.freeze({ sprache: "de", art: "refus", ohneWort: true, gesten: [], saetze: [{ text: "Das habe ich nicht verstanden.", kopf: true }, { text: "Sag es bitte mit anderen Worten, oder tippe auf eine Frage.", block: "leicht" }], vorschlaege: FRAGEN.map((t) => ({ text: t, frage: t })) });
/** Wer einmal in seiner Sprache oder in gebrochenem Deutsch gefragt hat, bekommt auch die nächsten Antworten dieses Gesprächs leicht : « wann kommt mein geld » nach sechs gebrochenen Sätzen war wieder lang. */
export function leichtErbt(neu, alt) {
  if (!Array.isArray(neu) || !Array.isArray(alt)) return neu; const vor = alt.at(-1); if (!vor || !(vor.leichtVor || sprichtLeicht(vor.text))) return neu;
  return neu.map((x) => (!x || x.leichtVor || alt.includes(x) || (x.id === vor.id && !vor.leichtVor) ? x : { ...x, leichtVor: true }));
}
/** Der Eintrag, wie ihn die App des Mitarbeiters zeigt und vorliest ; sonst derselbe Eintrag. */
export function leichterEintrag(x, an) {
  if (an && x && x.f && x.f.art === "refus" && T0(x.f) === "Diese Frage kenne ich nicht.") return { ...x, f: NICHT_VERSTANDEN }; if (!an || !x || !x.f || !(x.leichtVor || sprichtLeicht(x.text))) return x; return { ...x, leicht: true, f: leichteAntwort(x.f), e: x.e ? { ...x.e, verstanden: [] } : x.e }; }

const KARTE = Object.freeze({ "Entwurf — wartet auf dein Ja": "Noch nicht gesendet. Drück auf „Ja“.", "Entwurf — so nicht möglich": "Noch nicht gesendet. So geht es nicht.", "Es fehlt noch etwas": "Noch nicht gesendet. Es fehlt noch etwas.", "Entwurf — wird geprüft": "Einen Moment, ich prüfe das.", "Das passiert nach deinem Ja:": "Nach deinem „Ja“:", "Ja, ausführen": "Ja", "Dein Auftrag": "Das hast du gesagt", "Ausgeführt. Was geschehen ist:": "Erledigt:", "Nicht vollständig ausgeführt. Was geschehen ist:": "Nicht alles ist erledigt:", "Nicht ausgeführt.": "Nicht erledigt.", "Rückgängig machen hieße:": "Das kannst du zurücknehmen:", "Ja, rückgängig machen": "Zurücknehmen", durchgeführt: "erledigt", "nicht durchgeführt": "nicht erledigt" });
/** Die Worte der Karte (« Entwurf — wartet auf dein Ja ») in einfachem Deutsch. */
/** Nur die festen Worte der Karte, für jeden Mitarbeiter gleich (ma:klare_worte_1225) ; der übrige Text bleibt, wie er ist. */
export const klareKarte = (s) => (Object.hasOwn(KARTE, s) ? KARTE[s] : s);
export const leichteKarte = (s) => (Object.hasOwn(KARTE, s) ? KARTE[s] : leichtText(s));
