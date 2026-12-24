// ============================================================
//  JOSAN · DER VERLAUF, WIE IHN DIE VERWALTUNG SEHEN DARF (Z0, 24.12.2026 ; Recht 6 des Chefs, 18:44 : « sans la paie ni la santé »). PUR.
//  A6 hat es gespielt : viele Einträge nennen die Person nur in einem Objekt ({ mitarbeiterId, antragId, von, bis }, { typ, name }). Ohne es fehlt
//  der Name ; mit ihm käme der Name eines Kranken heraus. Darum beides zusammen : die Person wird gelesen, und ein Antrag kommt NUR durch,
//  wenn er ein Urlaub oder ein Tausch ist. Was seine Art nicht sagt (« Abwesenheit », ohne Art), Krank, AU, Vorschuss : bleibt draußen.
// ============================================================
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim(), obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const BEREICH = new Set(["verwaltung", "personal", "personalakte", "dokumente", "dateien", "stammdaten", "antraege", "schulungen", "urlaub", "psa", "kosten", "unterkunft", "quartiere"]);
const ZU = /lohn|gehalt|entgelt|vorschuss|medizin|gesund|krank|arzt|attest|tauglich|vorsorge|untersuch|diagnos|schwanger|mutterschutz|(?:^|[^a-zäöü])au(?:$|[^a-zäöü])|ohneau/i;
const FREI = /^(?:urlaub\w*|tausch)$/i;

/** Gehört dieser Eintrag der Verwaltung, ohne Lohn und ohne Gesundheit ? Im Zweifel : nein. `e.ref` als Text oder Objekt. */
export function imBereichVerwaltung(e) {
  if (!e || !BEREICH.has(txt(e.domaene))) return false;
  const r = obj(e.ref), aktion = txt(e.aktion);
  if (ZU.test([txt(e.domaene), aktion, JSON.stringify(e.ref ?? ""), JSON.stringify(e.details ?? ""), txt(e.grund)].join(" "))) return false;
  const antrag = txt(e.domaene) === "antraege" || !!r.antragId; if (!antrag || e.geprueft === true) return true;
  return FREI.test(txt(r.typ)) || (!txt(r.typ) && /urlaub/i.test(aktion));
}
/** Was davon zur Antwort geht : wann, wo, was, wer es war, wen es betrifft, und bei einem Urlaub die Tage. Kein Grund, keine Einzelheit, keine Nummer. */
export function eintragFuerVerwaltung(e) {
  const r = obj(e.ref), d = obj(e.details), text = typeof e.ref === "string" ? e.ref : "";   // Dokument, Schulung : die Person steht nur in den Einzelheiten (A6)
  const urlaub = /urlaub/i.test(`${txt(r.typ)} ${txt(e.aktion)}`);
  return { ts: e.ts || "", domaene: txt(e.domaene), aktion: txt(e.aktion), ref: text, akteur: typeof e.akteur === "string" ? e.akteur : txt(obj(e.akteur).name), geprueft: true,
    maId: txt(r.mitarbeiterId || r.maId || d.mitarbeiterId), maName: txt(r.maName || r.name), art: urlaub ? "Urlaub" : "", von: urlaub ? txt(r.von).slice(0, 10) : "", bis: urlaub ? txt(r.bis).slice(0, 10) : "" };
}
