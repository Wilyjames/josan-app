// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — CE QUE LE MOTEUR FAIT, dans les pièces du Zwilling et de sa Werkstatt (clé planspiel:innen_modell_1222). PUR.
//  `zimmer` = les pièces lues par C2-PLAN-MOTOR (host/plan1222/motor/zimmer.js) : objets, et ce que dit une pièce vide ou pourquoi elle n'est pas
//  lue. Ici s'y ajoute ce que les autres pièces tirent du même modèle (`modell`, motor/modell.js) : l'Alarm du jour, ce qui vient, ce que les
//  Hände ont fait ou vont faire, les Stufen à revoir. Paie : ni heures ni montant.
// ============================================================
import { liste, istObj, txt } from "../_innen.js";

const satz = (t) => txt(t).replace(/\.$/, "");
function ding(o) {
  const grund = o.grund ? txt(o.grund) : o.zustand === "ok" ? null : "noch offen";
  return { unter: null, bild: {}, verantwortlich: null, frist: null, stunden: null, links: [], bedingungen: [], gesten: [], ...o, grund, kurz: txt(o.kurz) || grund,
    fuenf: { geplant: null, getan: null, beweise: null, fehlt: o.zustand === "ok" ? "Nichts" : grund, ...(istObj(o.fuenf) ? o.fuenf : {}) } };
}
/** Une Störung ou une Frist ; le numéro 6 de la chaîne est la paie : jamais d'heures. */
const lohnFrei = (o, S) => { const s = [...liste(S && S.da), ...liste(S && S.voraus)].find((x) => o.id.endsWith(`:${x.id}`)); return s && s.platz && s.platz.id === "g6" ? { ...o, stunden: null } : o; };

function kreis(mo) {
  const { stoerungen: S, lauf: L, autonomie: A, alarm } = mo, aus = [];
  for (const m of liste(alarm && alarm.meldungen).filter((x) => x.akut)) aus.push(ding({ id: `alarm:${m.id}`, art: "signal", name: m.titel, stufe: "stoerungen", zustand: "blockiert", grund: `Alarm: ${m.ort}`, kurz: "Alarm", unter: "Alarm", verantwortlich: "Geschäftsführung", fuenf: { getan: `Gemeldet am ${m.zeitText}` } }));
  for (const s of liste(S && S.voraus)) aus.push(ding({ id: `voraus:${s.id}`, art: "signal", name: s.titel, stufe: "vorausschau", zustand: "offen", grund: [s.wann, s.ursache].map(txt).filter(Boolean).join(": ") || "kommt auf euch zu", kurz: s.wann, unter: s.platz ? s.platz.name : null, verantwortlich: liste(s.verantwortlich).join(", ") || null, frist: s.fristText, stunden: s.stunden }));
  const hand = (a, zustand, x) => aus.push(ding({ id: `hand:${a.id}`, art: "ablauf", name: a.titel, stufe: "haende", zustand, unter: "macht der Zwilling", ...x }));
  for (const a of [...liste(L && L.einspruch), ...liste(L && L.vorbei)]) hand(a, "offen", a.rest ? { grund: `Läuft von allein in ${a.rest}, bis dahin ist Einspruch möglich`, kurz: `Einspruch noch ${a.rest}`, frist: a.bisText } : { grund: "Die Zeit für den Einspruch ist vorbei", kurz: "Frist vorbei, noch nicht ausgeführt", verantwortlich: "Administrator" });
  for (const a of liste(L && L.getan)) hand(a, "ok", { grund: `Ausgeführt am ${a.zeitText}`, kurz: "ausgeführt", fuenf: { getan: `Ausgeführt am ${a.zeitText}` } });
  for (const z of liste(A && A.zeilen).filter((x) => x.urteil.art === "fehler" || x.urteil.art === "reif")) aus.push(ding({ id: `stufe:${z.id}`, art: "pruefung", name: z.titel, stufe: "regler", zustand: "offen", grund: z.urteil.text, kurz: z.urteil.art === "fehler" ? "Fehler zuerst klären" : "könnte mehr allein", unter: `Stufe ${z.stufe} von 5`, verantwortlich: "Geschäftsführung" }));
  return aus;
}
/** @returns { objekte, leer: { pièce: phrase }, nichtGelesen: [nom] } pour les pièces `da`. */
export function zwillingMotor(motor, werk, da) {
  const nichts = { objekte: [], leer: {}, nichtGelesen: [] }; if (!istObj(motor) || !istObj(motor.modell) || !istObj(motor.zimmer)) return nichts;
  const { modell: mo, zimmer: Z } = motor;
  const objekte = [...liste(Z.objekte).map(ding), ...(werk ? [] : kreis(mo))].filter((o) => da.has(o.stufe)).map((o) => lohnFrei(o, mo.stoerungen));
  const leer = Object.fromEntries(Object.entries(istObj(Z.leer) ? Z.leer : {}).filter(([k, t]) => da.has(k) && txt(t)).map(([k, t]) => [k, t === "nicht gelesen" ? "Stand nicht gelesen" : satz(t)]));
  return { objekte, leer, nichtGelesen: liste(mo.nichtGelesen).map((x) => txt(x.text)).filter(Boolean) };
}
