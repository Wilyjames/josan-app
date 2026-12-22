// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — LE CHEMIN DE L'EMPLOYÉ ET CELUI DU SAKRA dans la ville. PUR : ni lecture, ni horloge, ni DOM.
//  Concept V1 ch. 6 « Terrain » : « l'employé voit sa propre chaîne : Schicht, trajet, logement, matériel, documents à signer. Une
//  seule prochaine action. » ; V2 §10.5 ; Planspiel §2 plan B : l'employé et le Sakra sur place sont des nœuds de la ville.
//  La chaîne n'est PAS recalculée : c'est celle de l'app Mitarbeiter (maHeute/maKette.js#maKette), la prochaine action aussi
//  (#naechsterSchritt). Ici chaque maillon reçoit seulement SA place dans la ville.
//    Weg = { rolle, tag, titel, bereit, halte: [{ id, wort, wert, stand, ort }], naechste: { verb, sub, halt } | null, felder: [[mot, valeur]] }
//    stand : ok | info | offen | warn | gefahr | ungemessen (maKette) | kommt (pas encore son tour)
//  Pas lu = « nicht gelesen », jamais un faux ✓.
// ============================================================
import { naechsterSchritt, tagKurz, NICHT_BEKANNT } from "../../../../maHeute/maKette.js";

export const NICHT_GELESEN = "nicht gelesen";
/** La place de chaque maillon : les ponts (Bedingungen) et les gares de la ville d'aujourd'hui. */
export const ORT_VON = Object.freeze({
  schicht: "g3", fahrt: "bed.fahrt", unterkunft: "bed.unterkunft", material: "bed.material", dokumente: "bed.person_regel", arbeit: "g4",
  team: "g3", vorort: "g4", nachweis: "g5", pruefung: "prof.lnb",
});
export const KNOTEN = Object.freeze({ mitarbeiter: "prof.mitarbeiter", sakra: "prof.sakra" });
export const STAND_WORT = Object.freeze({ ok: "bereit", info: "", offen: "zu tun", warn: "bitte prüfen", gefahr: "dringend", ungemessen: NICHT_GELESEN, kommt: "kommt danach", abgelehnt: "abgelehnt" });

const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
// La Schicht : son état dans la confirmation (V2 maSicht : geaendert, neue_version, offen, lokal), le plus pressant d'abord.
const MELDUNG_STAND = { geaendert: "warn", neue_version: "warn", lokal: "warn", offen: "offen", uhrzeit: "info" };
const MELDUNG_WORT = { geaendert: "geändert, neu bestätigen", neue_version: "neue Fassung, neu antworten", offen: "noch nicht bestätigt", lokal: "Antwort wartet auf Senden", uhrzeit: "Uhrzeit verschoben, bleibt bestätigt" };
const ERLEDIGT = new Set(["ok", "info"]);

/** La Meldung de V2 (terrain/maModell.js) → la forme `jetzt` que naechsterSchritt attend. Sans geste (lokal, uhrzeit) → null. */
export const schrittAusMeldung = (m) => (m && m.aktion && m.art !== "uhrzeit" ? { verb: m.aktion, sub: m.satz } : null);

/**
 * Le chemin de l'employé.
 * @param kette      maKette(…) — null : rien n'est lu
 * @param meldung    la première Meldung de V2 pour lui (ou null)
 * @param bestaetigt true (sa prochaine Schicht est confirmée) | false | undefined (pas lu)
 * @param jetzt      la première tâche de « Für dich » (l'app Mitarbeiter la connaît ; au bureau : la Meldung)
 * @param felder     §10.5 : { beginn, treffpunkt, ansprechpartner, geaendert } — undefined = pas lu
 */
export function mitarbeiterWeg({ kette, meldung = null, bestaetigt = undefined, antwort = null, jetzt = undefined, felder = {} } = {}) {
  if (!kette || !Array.isArray(kette.glieder)) return null;
  const frei = kette.glieder.some((g) => g.id === "schicht" && g.stand === "info");
  const halte = kette.glieder.map((g) => {
    let stand = g.stand, wert = g.wert === NICHT_BEKANNT ? NICHT_GELESEN : txt(g.wert).replace(NICHT_BEKANNT, NICHT_GELESEN);
    if (g.id === "schicht" && g.stand === "ok") {
      if (antwort === "abgelehnt" && !(meldung && meldung.art === "lokal")) stand = "abgelehnt";   // sa réponse est donnée : plus rien à confirmer
      else if (meldung && MELDUNG_STAND[meldung.art]) { stand = MELDUNG_STAND[meldung.art]; wert = `${wert} · ${antwort === "pendeln" && meldung.art === "offen" ? "noch unsicher" : MELDUNG_WORT[meldung.art]}`; }
      else if (bestaetigt === false) { stand = "offen"; wert = `${wert} · ${antwort === "pendeln" ? "noch unsicher" : "noch nicht bestätigt"}`; }
      else if (bestaetigt === true) wert = `${wert} · bestätigt`;
      else { stand = "ungemessen"; wert = `${wert} · Bestätigung ${NICHT_GELESEN}`; }
    }
    return { id: g.id, wort: g.wort, wert, stand, ort: ORT_VON[g.id] || KNOTEN.mitarbeiter };
  });
  const schicht = halte.find((h) => h.id === "schicht");
  if (!frei && schicht && schicht.stand !== "ungemessen" || (schicht && /Bestätigung/.test(schicht.wert))) halte.push({ id: "arbeit", wort: "Arbeit", wert: kette.tag ? `am ${kette.tag}` : "", stand: "kommt", ort: ORT_VON.arbeit });
  const n = naechsterSchritt(kette, jetzt === undefined ? schrittAusMeldung(meldung) : jetzt, {});
  const naechste = n && n.verb ? { verb: n.verb, sub: txt(n.sub), halt: n.quelle === "kette" ? n.glied : haltFuer(n, halte), quelle: n.quelle } : offenerHalt(halte, meldung);
  const bereit = !naechste && halte.every((h) => ERLEDIGT.has(h.stand) || h.stand === "kommt");
  return { rolle: "mitarbeiter", tag: kette.tag || "", bereit, naechste, halte,
    titel: frei ? "Keine Schicht geplant" : bereit ? (kette.tag ? `Alles bereit für ${kette.tag}` : "Alles erledigt") : (kette.tag ? `Stand für ${kette.tag}` : "Stand"),
    felder: frei ? [] : felderVon(kette, felder) };
}
/** Rien de pressant, mais un maillon ouvert sans geste à lui (à signer, à lire, réponse pas encore partie) : LE premier, dit en un mot. */
function offenerHalt(halte, meldung) {
  if (meldung && meldung.art === "lokal") return { verb: "Auf Senden warten", sub: meldung.satz, halt: "schicht", quelle: "halt" };
  if (halte.some((x) => x.stand === "abgelehnt")) return { verb: "Auf die Planung warten", sub: "Die Schicht ist abgelehnt.", halt: "schicht", quelle: "halt", warten: true };
  const h = halte.find((x) => x.stand === "warn" || x.stand === "offen"); if (!h) return null;
  const verb = h.id === "schicht" ? "Schicht bestätigen" : h.id !== "dokumente" ? `${h.wort} klären` : /unterschreiben/i.test(h.wert) ? "Dokument unterschreiben" : /Aush/.test(h.wert) ? "Aushang lesen" : "Dokumente klären";
  return { verb, sub: h.wert, halt: h.id, quelle: "halt" };
}
/** À quel maillon appartient une tâche de « Für dich » (elle ne porte pas de maillon) : d'après ce qui est ouvert, sinon la Schicht. */
function haltFuer(n, halte) {
  const t = `${txt(n.verb)} ${txt(n.sub)}`.toLowerCase();
  const id = /unterschr|aushang|nachweis|dokument|unterweis/.test(t) ? "dokumente" : /material|übergabe/.test(t) ? "material" : /fahr|tank/.test(t) ? "fahrt" : /unterkunft/.test(t) ? "unterkunft" : "schicht";
  return halte.some((h) => h.id === id) ? id : (halte[0] && halte[0].id) || null;
}
/** §10.5 : ce que le collaborateur voit de sa prochaine Schicht, dans cet ordre. */
function felderVon(kette, f = {}) {
  const g = (id) => { const x = kette.glieder.find((y) => y.id === id); return x ? (x.wert === NICHT_BEKANNT ? NICHT_GELESEN : txt(x.wert).replace(NICHT_BEKANNT, NICHT_GELESEN)) : null; };
  const wert = (v, leer) => (v === undefined ? NICHT_GELESEN : txt(v) || leer);
  return [
    ["Nächste Schicht", g("schicht")],
    ["Treffpunkt", wert(f.treffpunkt, "nicht eingetragen")],
    ["Fahrt", g("fahrt")],
    ["Mitbringen", (g("material") || "").replace(/^Für die Schicht: /, "")],
    ["Ansprechpartner", wert(f.ansprechpartner, "nicht eingetragen")],
    ["Seit Bestätigung geändert", wert(f.geaendert, "nichts")],
  ].filter(([, v]) => v);
}

const LN = {
  angefordert: ["offen", "noch nicht hochgeladen"], abgelehnt: ["gefahr", "abgelehnt, neu hochladen"], eingereicht: ["info", "hochgeladen"],
  akzeptiert: ["ok", "angenommen"], abgeleitet: ["ok", "angenommen"], unterschrieben: ["ok", "unterschrieben"],
};
/**
 * Le chemin du Sakra : son équipe → le travail sur place → le Leistungsnachweis → le contrôle.
 * @param schicht  undefined (pas lu) | null (aucune) | { datum, von, ort, koepfe, vorbei: bool, laeuft: bool, gemeldet: true|false|undefined }
 *                 celle dont il s'occupe maintenant : la plus ancienne avec un Nachweis ouvert, sinon la prochaine
 * @param ln       undefined (pas lu) | null (aucun demandé) | { status, motiv }
 * @param offen    nombre de Nachweise ouverts à son nom (undefined : pas lu)
 */
export function sakraWeg({ schicht, ln, offen } = {}) {
  if (schicht === undefined) return { rolle: "sakra", tag: "", bereit: false, titel: `Schichten: ${NICHT_GELESEN}`, halte: [], naechste: null, felder: [] };
  if (schicht === null) return { rolle: "sakra", tag: "", bereit: true, titel: "Keine Schicht als Sakra", halte: [], naechste: null, felder: [] };
  const tag = tagKurz(schicht.datum), H = [];
  const wann = [tag, schicht.von, schicht.ort].filter(Boolean).join(" · ");
  H.push({ id: "team", wort: "Team", wert: schicht.koepfe == null ? NICHT_GELESEN : zahl(schicht.koepfe, "Person", "Personen"), stand: schicht.koepfe == null ? "ungemessen" : "ok" });
  const gemeldet = schicht.gemeldet;
  if (!schicht.vorbei) H.push({ id: "vorort", wort: "Arbeit vor Ort", wert: schicht.laeuft ? "läuft" : `am ${tag}`, stand: schicht.laeuft ? "info" : "kommt" });
  else H.push({ id: "vorort", wort: "Arbeit vor Ort", wert: gemeldet === undefined ? `Meldung ${NICHT_GELESEN}` : gemeldet ? "gemeldet, wer da war" : "Team noch nicht gemeldet", stand: gemeldet === undefined ? "ungemessen" : gemeldet ? "ok" : "offen" });
  let naechste = null;
  if (!schicht.vorbei) H.push({ id: "nachweis", wort: "Leistungsnachweis", wert: "nach der Schicht", stand: "kommt" }, { id: "pruefung", wort: "Prüfung", wert: "danach", stand: "kommt" });
  else if (ln === null) H.push({ id: "nachweis", wort: "Leistungsnachweis", wert: "keiner nötig", stand: "ok" });
  else if (ln === undefined || !LN[ln.status]) H.push({ id: "nachweis", wort: "Leistungsnachweis", wert: NICHT_GELESEN, stand: "ungemessen" }, { id: "pruefung", wort: "Prüfung", wert: NICHT_GELESEN, stand: "ungemessen" });
  else {
    const [stand, wort] = LN[ln.status], da = !["angefordert", "abgelehnt"].includes(ln.status);
    H.push({ id: "nachweis", wort: "Leistungsnachweis", wert: txt(ln.motiv) && ln.status === "abgelehnt" ? `${wort}: ${txt(ln.motiv)}` : wort, stand: da ? "ok" : stand });
    H.push({ id: "pruefung", wort: "Prüfung", wert: ln.status === "eingereicht" ? "wird geprüft" : da ? "angenommen" : "danach", stand: ln.status === "eingereicht" ? "info" : da ? "ok" : "kommt" });
    if (!da) naechste = { verb: ln.status === "abgelehnt" ? "Leistungsnachweis neu hochladen" : "Leistungsnachweis hochladen", sub: wann + (offen > 1 ? ` · danach ${offen - 1} weitere` : ""), halt: "nachweis" };
  }
  if (!naechste && gemeldet === false && schicht.vorbei) naechste = { verb: "Team melden", sub: `Wer war da? ${wann}`, halt: "vorort" };
  const halte = H.map((h) => ({ ...h, ort: ORT_VON[h.id] }));
  const bereit = !naechste && halte.every((h) => ERLEDIGT.has(h.stand) || h.stand === "kommt");
  return { rolle: "sakra", tag, bereit, naechste, halte, titel: bereit ? (schicht.vorbei ? `Alles erledigt für ${tag}` : `Bereit für ${tag}`) : `Stand für ${tag}`,
    felder: [["Schicht", wann], ...(ln && ln.status === "abgelehnt" && txt(ln.note) ? [["Notiz vom Büro", txt(ln.note)]] : []), ...(offen === undefined ? [["Offene Nachweise", NICHT_GELESEN]] : offen ? [["Offene Nachweise", String(offen)]] : [])] };
}

/** Le chemin en une phrase, pour le lecteur d'écran. */
export const wegText = (w) => (!w ? NICHT_GELESEN : `${w.titel}. ${w.halte.map((h, i) => `${i + 1}. ${h.wort}: ${h.wert}${STAND_WORT[h.stand] && h.stand !== "ungemessen" ? ` (${STAND_WORT[h.stand]})` : ""}`).join(". ")}${w.halte.length ? ". " : ""}${w.naechste ? `Als Nächstes: ${w.naechste.verb}.` : w.bereit ? "Nichts zu tun." : ""}`);
/** Coupe un texte en lignes d'au plus `max` signes (3 lignes ; le reste est dans la phrase du lecteur d'écran et dans la bulle). */
export function zeilen(text, max = 24, hoechstens = 3) {
  const w = String(text || "").split(/\s+/).filter(Boolean), out = [];
  for (const x of w) { const l = out[out.length - 1]; if (l != null && `${l} ${x}`.length <= max) out[out.length - 1] = `${l} ${x}`; else out.push(x); }
  if (out.length <= hoechstens) return out;
  const k = out.slice(0, hoechstens); k[hoechstens - 1] = `${k[hoechstens - 1].slice(0, max - 1).replace(/[\s·,]+$/, "")}…`; return k;
}
