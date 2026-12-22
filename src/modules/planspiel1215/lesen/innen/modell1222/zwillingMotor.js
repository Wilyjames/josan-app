// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — CE QUE LE MOTEUR FAIT, dans les pièces du Zwilling et de sa Werkstatt (clé planspiel:innen_modell_1222). PUR.
//  `mo` = le modèle du moteur (host/plan1222/motor/modell.js#motorModell), celui que la ville montre déjà sous ses lieux : mêmes lectures, mêmes
//  comptes. Ici : chaque ligne devient un objet de sa pièce, et chaque pièce vide dit ce qui a été lu. Une lecture tombée : la pièce ne reçoit
//  rien, donc « Stand nicht gelesen ». Paie : ni heures ni montant.
// ============================================================
import { liste, istObj, txt } from "../_innen.js";

const NG = "nicht gelesen";
const satz = (t) => txt(t).replace(/^Gerade: /, "").replace(/\.$/, "");
const zahl = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const wohin = (s) => (istObj(s) && /^\/[a-z]/.test(txt(s.pfad)) ? [{ id: "oeffnen", name: txt(s.name) ? `${txt(s.name)} öffnen` : "Ansehen", ziel: s.pfad }] : []);

function ding(id, art, name, stufe, zustand, x = {}) {
  const grund = zustand === "ok" ? x.grund || null : x.grund || "noch offen";
  return { id, art, name, stufe, zustand, grund, kurz: x.kurz || grund, unter: x.unter || null, bild: {}, verantwortlich: x.wer || null, frist: x.frist || null, stunden: typeof x.stunden === "number" ? x.stunden : null, links: [], bedingungen: x.bedingungen || [],
    fuenf: { geplant: x.geplant || null, getan: x.getan || null, beweise: x.beweise || null, fehlt: x.fehlt || (zustand === "ok" ? "Nichts" : grund) }, gesten: x.gesten || [] };
}
const istLohn = (s) => !!(s.platz && s.platz.id === "g6");
function befund(s, stufe) {
  const fern = stufe === "vorausschau", grund = [s.wann, s.ursache].map(txt).filter(Boolean).join(": ") || (s.schwere === "rot" ? "sofort klären" : "noch nicht geklärt");
  return ding(`stoerung:${s.id}`, "signal", txt(s.titel) || "Befund", stufe, !fern && s.schwere === "rot" ? "blockiert" : "offen", { grund, kurz: txt(s.wann) || (s.schwere === "rot" ? "sofort klären" : "noch offen"),
    unter: s.platz ? s.platz.name : "Störung", wer: liste(s.verantwortlich).join(", ") || null, frist: s.fristText, stunden: istLohn(s) ? null : s.stunden, geplant: fern ? "Es soll gar nicht erst eintreten." : null,
    getan: txt(s.seitText) ? `Gemeldet von: ${txt(s.quelle) || NG}, ${/^\d/.test(s.seitText) ? `am ${s.seitText}` : s.seitText}` : null, gesten: wohin(s.schirm) });
}
const auftrag = (a, stufe, zustand, x) => ding(`motor:${stufe}:${a.id}`, "ablauf", a.titel, stufe, zustand, { unter: "Schritt des Zwillings", ...x });

/** Le parcours du Zwilling : { objekte, leer: { pièce: phrase } }. */
function kreis(mo) {
  const { stoerungen: S, lauf: L, autonomie: A, alarm, organe } = mo, objekte = [], leer = {};
  const gerade = (id) => { const o = liste(organe && organe.organe).find((x) => x.id === id), t = o && satz(istObj(o.gerade) ? o.gerade.text : o.gerade); return t && !/nicht gelesen/i.test(t) ? t : null; };
  if (S && S.gelesen) {
    objekte.push(...S.da.map((s) => befund(s, "stoerungen")), ...S.voraus.map((s) => befund(s, "vorausschau")));
    leer.stoerungen = "keine Störung offen"; leer.vorausschau = "nichts in Sicht";
  }
  for (const m of liste(alarm && alarm.meldungen).filter((x) => x.akut)) objekte.push(ding(`alarm:${m.id}`, "signal", m.titel, "stoerungen", "blockiert", { grund: `Alarm: ${m.ort}`, kurz: "Alarm", unter: "Alarm", wer: "Geschäftsführung", getan: `Gemeldet am ${m.zeitText}` }));
  if (L && L.schlaegtVor) { objekte.push(...L.schlaegtVor.map((a) => auftrag(a, "vorschlaege", "offen", { grund: `Wartet auf ${a.braucht}${a.schutz ? `, Schutz: ${a.schutz}` : ""}`, kurz: `wartet auf ${a.braucht}`, getan: `Vorgeschlagen am ${a.zeitText}` }))); leer.vorschlaege = "kein Vorschlag offen"; }
  if (L && L.einspruch) objekte.push(...L.einspruch.map((a) => auftrag(a, "haende", "offen", { grund: a.rest ? `Läuft von allein in ${a.rest}, bis dahin ist Einspruch möglich` : "Die Zeit für den Einspruch ist vorbei", kurz: a.rest ? `Einspruch noch ${a.rest}` : "läuft an", frist: a.bis == null ? null : a.bisText })));
  if (L && L.getan) { objekte.push(...L.getan.map((a) => auftrag(a, "haende", "ok", { grund: `Ausgeführt am ${a.zeitText}`, kurz: "ausgeführt", getan: `Ausgeführt am ${a.zeitText}` }))); leer.haende = "in 24 Stunden nichts ausgeführt"; }
  if (L && L.gebremst) objekte.push(...L.gebremst.map((g) => ding(`motor:regler:${g.id}`, "ablauf", g.titel, "regler", g.art === "schutz" ? "ok" : "offen", { grund: g.warum, kurz: g.n > 1 ? `${g.wort} (${g.n} Mal)` : g.wort, unter: "vom Regler gebremst", getan: `Zuletzt am ${g.zeitText}` })));
  if (A && A.gelesen) {
    objekte.push(...A.zeilen.filter((z) => z.urteil.art === "fehler" || z.urteil.art === "reif").map((z) => ding(`stufe:${z.id}`, "pruefung", z.titel, "regler", "offen", { grund: z.urteil.text, kurz: z.urteil.art === "fehler" ? "Fehler zuerst klären" : "könnte mehr allein", unter: `Stufe ${z.stufe} von 5`, wer: "Geschäftsführung" })));
    leer.regler = satz(A.satz);
  }
  leer.probe = gerade("simulation"); leer.stimme = gerade("stimme"); leer.gedaechtnis = gerade("gedaechtnis"); leer.sinne = gerade("sinne");
  return { objekte, leer };
}
/** Sa Werkstatt : le Takt, le relevé des pièces, les sept Anschlüsse. */
function werkstatt(mo) {
  const { lauf: L, anschluesse: N } = mo, leer = {}, objekte = [];
  if (L && (L.letzter || L.nie)) leer.zeit = satz(L.satz);
  if (L && L.glockenImLauf != null) leer.kanal = `${zahl(L.glockenImLauf, "Glocke", "Glocken")} im letzten Durchgang`; else if (L && L.nie) leer.kanal = "noch nichts verschickt";
  for (const z of liste(N && N.zeilen)) if (z.urteil) {
    const fehlt = liste(z.fehlt);
    objekte.push(ding(`anschluss:${z.nr}`, "pruefung", z.name, "umsetzung", z.urteil === "verbunden" ? "ok" : "offen", { grund: z.urteil === "nicht" ? "Der Schalter ist aus" : satz(z.satz), kurz: z.wort, unter: `Anschluss ${z.nr} von 7`, geplant: z.ziel, getan: z.da == null ? null : `${z.da} von ${z.zahl} Bausteinen sind verbunden`,
      fehlt: fehlt.length ? fehlt.map((f) => f.name).join(", ") : z.urteil === "nicht" ? "Der Schalter" : "Nichts", bedingungen: fehlt.map((f) => ({ id: f.id, name: `${f.name}: ${f.verbindung === "teilweise" ? "nur zum Teil verbunden" : "noch allein"}`, zustand: "offen" })) }));
  }
  return { objekte, leer };
}
export function zwillingMotor(mo, werk) {
  if (!istObj(mo)) return { objekte: [], leer: {} };
  const r = werk ? werkstatt(mo) : kreis(mo);
  return { objekte: r.objekte, leer: Object.fromEntries(Object.entries(r.leer).filter(([, t]) => t)) };
}
