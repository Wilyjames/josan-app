// ============================================================
//  DER ZWILLING LÖST · PLAN (A1, 24.12.2026 ; Chef 23:08) — `zusage`, `plan`, `uhrzeit`, `sakra`. PUR : die Knöpfe ; die Türen stehen in u-plan-tueren.js.
//  Dieselbe Form wie u-geld.js : { id, ursache, knopf(n, dinge), wirkung(n, dinge), haupt, einzeln, nurEinzeln?, porte, args(dinge, { eingabe }), recht, sonst, eingabe?, passt }
//  `recht` : die Schreibrechte, von denen eines genügt (null : jedes Profil im Büro) ; `sonst` : wer die Aufgabe bekommt, wenn die eigene Rolle nicht schreiben darf.
//  `eingabe.quelle` : eine Tür, die zu EINEM Ding die Vorschläge gibt : [{ id, text, grund }] ; `id` kommt als `eingabe` zurück.
// ============================================================
export const PLAN_LOESEN = Object.freeze({ ERINNERN: "planZusageErinnern", BESTAETIGEN: "planZusageBestaetigen", ERSATZ: "planZusageErsatz", ERSATZ_LISTE: "planZusageErsatzListe", SENDEN: "planSchichtenSenden",
  ZEIT: "planUhrzeit", SAKRA: "planSakra", SAKRA_LISTE: "planSakraListe", AUFGABE: "planAufgabe", ZURUECK: "planLoesenZurueck", BESTAETIGT_ZURUECK: "planZusageZurueck", AUFGABE_ZURUECK: "planAufgabeZurueck" });

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), kennung = (d) => txt(d && typeof d === "object" ? d.id : d);
const ids = (dinge) => [...new Set(L(dinge).map(kennung).filter(Boolean))];
/** Was die Stadt zeigt : eine Schicht (« schicht:2026-12-28:3-1 », ohne Montag : diese Woche ; « ohne-sakra:… », « sakra:…-0 ») oder eine Person. */
export function planDing(id) {
  const t = kennung(id), p = /^(?:mitarbeiter|ma|person):(.+)$/u.exec(t); if (p) return { maId: p[1] };
  const s = /^[a-z_-]+:(?:(\d{4}-\d\d-\d\d):)?(\d+)-([0-6])(?:-\d+)?$/u.exec(t); return s ? { montag: s[1] || "", bi: Number(s[2]), d: Number(s[3]) } : null;
}
/** Der Name, den die Seite zeigt, geht mit : steht am Platz inzwischen eine andere Baustelle, wird nichts getan. */
const namen = (dinge) => Object.fromEntries(L(dinge).filter((d) => typeof d === "object" && txt(d.n || d.name)).map((d) => [kennung(d), txt(d.n || d.name)]));
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), namen: namen(dinge), ...(txt(eingabe) ? { eingabe: txt(eingabe) } : {}) });
const schicht = (d) => { const x = planDing(d); return !!x && Number.isInteger(x.bi); }, beides = (d) => !!planDing(d);
const n1 = (n, ein, viele) => (n === 1 ? ein : viele(n)), nurLeute = (dinge) => L(dinge).length > 0 && L(dinge).every((d) => (planDing(d) || {}).maId);

const ZUSAGE = { ursache: "zusage", sonst: "einsatzleiter", passt: beides }, PLAN = { ursache: "plan", recht: ["plan"], sonst: "einsatzleiter", passt: beides }, ZEIT = { ursache: "uhrzeit", recht: ["plan"], sonst: "einsatzleiter", passt: schicht }, SAKRA = { ursache: "sakra", recht: ["plan"], sonst: "einsatzleiter", passt: schicht };
const aufgabe = (basis, was) => ({ ...basis, recht: null, id: `${basis.ursache}-aufgabe`, haupt: false, einzeln: true, porte: PLAN_LOESEN.AUFGABE, knopf: () => "Aufgabe an die Einsatzleitung", wirkung: (n) => `Die Einsatzleitung bekommt eine Aufgabe bis morgen: ${was}${n > 1 ? ` Sie nennt alle ${n}.` : ""}`, args: (dinge, w) => ({ ...args(dinge, w), art: basis.ursache }) });

export const PLAN_LOESUNGEN = Object.freeze([
  // --- Zusage fehlt
  { ...ZUSAGE, recht: null, id: "zusage-erinnern", haupt: true, einzeln: true, porte: PLAN_LOESEN.ERINNERN, args,
    knopf: (n, dinge) => n1(n, "Jetzt erinnern", (z) => (nurLeute(dinge) ? `${z} Personen jetzt erinnern` : `Bei ${z} Schichten erinnern`)),
    wirkung: (n) => `Jede Person ohne Zusage bekommt eine Erinnerung in die App.${n > 1 ? " Wer mehrere Schichten offen hat, bekommt eine einzige, die alle nennt." : ""}` },
  { ...ZUSAGE, recht: ["bestaetigung"], id: "zusage-bestaetigen", haupt: false, einzeln: true, porte: PLAN_LOESEN.BESTAETIGEN, args,
    knopf: (n) => n1(n, "Zusage selbst eintragen", (z) => `Zusage für ${z} selbst eintragen`), wirkung: () => "Trägt die Zusage für die Personen ein, die noch nicht geantwortet haben, mit deinem Namen. Sie können ihre Antwort weiter selbst ändern." },
  { ...ZUSAGE, recht: ["plan"], id: "zusage-ersatz", haupt: false, einzeln: true, nurEinzeln: true, porte: PLAN_LOESEN.ERSATZ, args, eingabe: { art: "wahl", wort: "Ersatz", quelle: PLAN_LOESEN.ERSATZ_LISTE },
    knopf: () => "Ersatz suchen", wirkung: () => "Zeigt, wer einspringen kann. Wen du antippst, der steht danach statt der Person ohne Zusage im Plan." },
  aufgabe(ZUSAGE, "nach den fehlenden Zusagen fragen."),
  // --- Plan noch nicht gesendet
  { ...PLAN, id: "plan-senden", haupt: true, einzeln: true, porte: PLAN_LOESEN.SENDEN, args,
    knopf: (n, dinge) => n1(n, "Plan senden", (z) => (nurLeute(dinge) ? `Plan an ${z} Personen senden` : `Plan für ${z} Schichten senden`)), wirkung: () => "Die eingeteilten Personen bekommen ihren Wochenplan als Mitteilung in die App. Wer ihn schon so hat, bekommt nichts." },
  aufgabe(PLAN, "den Plan prüfen und senden."),
  // --- Uhrzeit fehlt
  { ...ZEIT, id: "uhrzeit-letzte", haupt: true, einzeln: true, porte: PLAN_LOESEN.ZEIT, args,
    knopf: (n) => n1(n, "Uhrzeit wie bei der letzten Schicht", (z) => `${z} Uhrzeiten wie bei der letzten Schicht`), wirkung: () => "Trägt Beginn und Ende so ein, wie sie zuletzt an dieser Baustelle waren. Ohne eine frühere Schicht bleibt die Uhrzeit offen." },
  { ...ZEIT, id: "uhrzeit-eintragen", haupt: false, einzeln: true, porte: PLAN_LOESEN.ZEIT, args, eingabe: { art: "zeitraum", wort: "Beginn und Ende" },
    knopf: (n) => n1(n, "Beginn und Ende eintragen", (z) => `Eine Uhrzeit für alle ${z}`), wirkung: () => "Trägt diese Uhrzeit im Wochenplan ein. Wer schon zugesagt hat, bekommt Bescheid." },
  aufgabe(ZEIT, "Beginn und Ende im Wochenplan eintragen."),
  // --- Sakra fehlt
  { ...SAKRA, id: "sakra-einteilen", haupt: true, einzeln: true, porte: PLAN_LOESEN.SAKRA, args,
    knopf: (n) => n1(n, "Freie Sakra einteilen", (z) => `${z} Schichten mit freien Sakra besetzen`), wirkung: () => "Nimmt die erste freie Person mit Sakra, die alle Prüfungen besteht, in derselben Reihenfolge wie der Planungsassistent." },
  { ...SAKRA, id: "sakra-waehlen", haupt: false, einzeln: true, nurEinzeln: true, porte: PLAN_LOESEN.SAKRA, args, eingabe: { art: "wahl", wort: "Sakra", quelle: PLAN_LOESEN.SAKRA_LISTE },
    knopf: () => "Sakra auswählen", wirkung: () => "Zeigt die freien Sakra, eine nach der anderen, und wer im Team die Sakra machen darf." },
  aufgabe(SAKRA, "eine Person mit Sakra einteilen."),
].map(Object.freeze));
