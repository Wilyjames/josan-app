// ============================================================
//  06.11.2026 · DISPO-TEAM — DER UNTERSCHIED WIRD ZU GESTEN (Lot dispomsgs-garde).
//
//  Seit 20261106150400 schreibt keine Sitzung die Zeile state:dispomsgs mehr :
//  der Server nimmt nur die Gesten dispo_nachricht_* an. `rpcAusDiff` übersetzt
//  den Unterschied alt → neu (das Bild des Schirms, wie bisher) in diese Gesten.
//  Was keine Geste ausdrücken kann — eine fremde Nachricht löschen oder ändern,
//  einen Vermerk oder eine Reaktion für jemand anderen —, wird abgewiesen :
//  nichts wird gesendet.
//    neu                       → dispo_nachricht_senden { p_msg }  (ohne die Felder des Servers)
//    readBy / zugestellt : ICH → dispo_nachricht_vermerken { p_ids, p_was } (gebündelt)
//    antwort.gesehen (meine)   → dispo_nachricht_vermerken { p_was: "antwort_gesehen" }
//    meine Reaktion            → dispo_nachricht_reagieren { p_id, p_emoji }  ("" = alle meine weg)
//    antwort / aufgabe         → dispo_nachricht_feld { p_id, p_was, p_wert }
//    meine geplante Erinnerung weg → dispo_nachricht_feld { p_was: "absagen" }
//    meine Nachricht zurückgenommen (h2-bis) → dispo_nachricht_feld { p_was: "zuruecknehmen" }
// ============================================================
import { kennungen, istVon, geplant, em } from "./logic.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const objekt = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
// Die Felder, die nur der Server setzt (dispo_nachricht_senden) oder die eine eigene Geste haben.
const SERVER_FELDER = ["from", "fromId", "fromName", "readBy", "gelesenAm", "zugestellt", "reaktionen", "antwort", "aufgabe"];
const ohne = (m, felder) => { const o = { ...m }; for (const f of felder) delete o[f]; return o; };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const abweisen = (satz) => { const e = new Error(satz); e.garde = true; throw e; };

/** Die Gesten für den Unterschied alt → neu, aus der Sicht von `ich` ({ email, id }). */
export function rpcAusDiff(alt, neu, ich) {
  const me = kennungen(ich);
  const mein = (x) => me.includes(em(x));
  if (!me.length) abweisen("Nachrichten : wer schreibt, ist unbekannt");
  const a = new Map(liste(alt).filter((m) => m && m.id).map((m) => [m.id, m]));
  const n = new Map(liste(neu).filter((m) => m && m.id).map((m) => [m.id, m]));
  const senden = [], absagen = [], felder = [], reaktionen = [];
  const vermerk = { zugestellt: [], gelesen: [], antwort_gesehen: [] };

  for (const [id, m] of a) {
    if (n.has(id)) continue;
    if (istVon(m, ich) && geplant(m)) absagen.push(["dispo_nachricht_feld", { p_id: id, p_was: "absagen" }]);
    else abweisen("Eine Nachricht kann nicht gelöscht werden");
  }
  for (const [id, m] of n) {
    const v = a.get(id);
    if (!v) { senden.push(["dispo_nachricht_senden", { p_msg: ohne(m, SERVER_FELDER) }]); continue; }
    if (v === m) continue;
    // h2-bis · RÜCKWEG : geleert und markiert — nur der Absender ; der Server leert selbst.
    if (m.zurueckgezogen && !v.zurueckgezogen) {
      if (!istVon(v, ich) || em(v.from) !== em(m.from) || em(v.fromId) !== em(m.fromId)) abweisen("Nur der Absender nimmt zurück");
      felder.push(["dispo_nachricht_feld", { p_id: id, p_was: "zuruecknehmen" }]);
      continue;
    }
    if (!gleich(ohne(v, SERVER_FELDER), ohne(m, SERVER_FELDER)) || em(v.from) !== em(m.from) || em(v.fromId) !== em(m.fromId)) {
      abweisen("Eine Nachricht kann nicht geändert werden");
    }
    // Vermerke : nur hinzu, nur meine.
    const rv = liste(v.readBy).map(em), rn = liste(m.readBy).map(em);
    if (rv.some((x) => !rn.includes(x))) abweisen("Ein Gelesen-Vermerk kann nicht entfernt werden");
    const rDazu = rn.filter((x) => !rv.includes(x));
    if (rDazu.some((x) => !mein(x))) abweisen("Nur der eigene Gelesen-Vermerk");
    for (const feld of ["zugestellt", "gelesenAm"]) {
      const kv = Object.keys(objekt(v[feld])).map(em), kn = Object.keys(objekt(m[feld])).map(em);
      if (kv.some((x) => !kn.includes(x)) || kn.filter((x) => !kv.includes(x)).some((x) => !mein(x))) abweisen("Nur der eigene Vermerk");
    }
    const zDazu = Object.keys(objekt(m.zugestellt)).map(em).filter((x) => !Object.keys(objekt(v.zugestellt)).map(em).includes(x));
    if (zDazu.length) vermerk.zugestellt.push(id);
    if (rDazu.length) vermerk.gelesen.push(id);
    else if (Object.keys(objekt(m.gelesenAm)).length > Object.keys(objekt(v.gelesenAm)).length) vermerk.gelesen.push(id);
    // Reaktionen : nur meine Einträge.
    const rkV = objekt(v.reaktionen), rkN = objekt(m.reaktionen);
    const fremd = (r) => Object.fromEntries(Object.entries(r).map(([e, l]) => [e, liste(l).map(em).filter((x) => !mein(x))]).filter(([, l]) => l.length));
    if (!gleich(fremd(rkV), fremd(rkN))) abweisen("Nur die eigene Reaktion");
    const meineV = Object.keys(rkV).filter((e) => liste(rkV[e]).some(mein)), meineN = Object.keys(rkN).filter((e) => liste(rkN[e]).some(mein));
    const geaendert = [...meineV.filter((e) => !meineN.includes(e)), ...meineN.filter((e) => !meineV.includes(e))];
    if (geaendert.length && !meineN.length) reaktionen.push(["dispo_nachricht_reagieren", { p_id: id, p_emoji: "" }]);
    else for (const e of geaendert) reaktionen.push(["dispo_nachricht_reagieren", { p_id: id, p_emoji: e }]);
    // Antwort (Frage) : neu oder gewechselt → feld ; nur « gesehen » dazu → Vermerk.
    if (!gleich(v.antwort, m.antwort)) {
      const av = objekt(v.antwort), an = objekt(m.antwort);
      if (an.wert && an.wert !== av.wert) felder.push(["dispo_nachricht_feld", { p_id: id, p_was: "antwort", p_wert: an.wert }]);
      else if (an.wert && an.wert === av.wert && an.gesehen && !av.gesehen) vermerk.antwort_gesehen.push(id);
      else abweisen("Die Antwort kann so nicht geändert werden");
    }
    // Aufgabe : vermerkt (neue Id) oder erledigt.
    if (!gleich(v.aufgabe, m.aufgabe)) {
      const fv = objekt(v.aufgabe), fn = objekt(m.aufgabe);
      if (fn.id && fn.id !== fv.id) felder.push(["dispo_nachricht_feld", { p_id: id, p_was: "aufgabe_vermerkt", p_wert: fn.id }]);
      else if (fn.id && fn.id === fv.id && fn.status === "erledigt" && fv.status !== "erledigt") felder.push(["dispo_nachricht_feld", { p_id: id, p_was: "aufgabe_erledigt" }]);
      else abweisen("Die Aufgabe kann so nicht geändert werden");
    }
  }
  const vermerke = ["zugestellt", "gelesen", "antwort_gesehen"].filter((w) => vermerk[w].length)
    .map((w) => ["dispo_nachricht_vermerken", { p_ids: vermerk[w], p_was: w }]);
  return [...senden, ...vermerke, ...reaktionen, ...felder, ...absagen];
}
