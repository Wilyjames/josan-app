// ============================================================
//  VILLE-FRISTEN — LE CONFLIT ET SON ALTERNATIVE (concept V2 §14.3 point 4) : une autre personne a pris le véhicule, le lit ou la case ;
//  ce que le module porte fait foi. Ici : jusqu'à trois autres solutions, lues à l'instant dans les listes de l'app. Rien n'est réservé.
//  → [{ name, neben, werte }] ; [] : aucune ; null : pas lu.
// ============================================================
import { handFuer } from "../hand/gesten.js";
import { platzBelegung } from "../../../../unterkunft/logic.js";

const MAX = 3, txt = (v) => (v == null ? "" : String(v)).trim();
export const hatAlternative = (art) => ["plan.ersatz", "fahrzeug.zuordnen", "unterkunft.belegen", "fahrt.mitfahren"].includes(art);
const feldListe = async (objekt, art, k, porten, werte) => { const g = handFuer(objekt).find((x) => x.art === art), f = g && g.felder.find((x) => x.k === k); return f ? { f, l: await f.laden({ heute: () => txt(porten.jetzt().toISOString()).slice(0, 10), ...porten }, werte) } : null; };

export async function alternativen(schritt, porten) {
  const { art } = schritt, w = schritt.aktion.werte;
  const mit = (f, l, gut) => (Array.isArray(l) ? l.filter(gut).slice(0, MAX).map((o) => ({ name: o.name, neben: o.neben || "", werte: { ...w, ...f.setzt(o) } })) : null);
  if (art === "plan.ersatz") {
    const l = schritt.lage || {}, da = txt(l.abwesender) || w.abwesender, r = await feldListe({ typ: "schicht", id: "x", ...w, person: da }, art, "ersatz", porten, { ...w, abwesender: da });
    return r && mit(r.f, r.l, (o) => o.neben === "passt" && txt(o.id) !== txt(w.ersatzMaId) && o.name !== w.ersatz);
  }
  if (art === "fahrzeug.zuordnen") {
    if (!w.mitarbeiterId) return [];
    const r = await feldListe({ typ: "person", id: w.mitarbeiterId, name: w.mitarbeiterName }, art, "fahrzeugId", porten, w);
    return r && mit(r.f, r.l, (o) => o.neben === "frei" && o.id !== w.fahrzeugId);
  }
  if (art === "unterkunft.belegen") {
    const l = await (await porten.unterkunft()).repo.liste(); if (!Array.isArray(l)) return null;
    const alt = l.find((u) => u.id === w.unterkunftId), ort = txt(alt && alt.baustelle);
    return l.filter((u) => u && u.id !== w.unterkunftId && !u.geloescht && !["Beendet", "Nicht verfügbar", "Voll"].includes(txt(u.status)) && Number(u.plaetze) > 0 && platzBelegung(u, { von: w.von, bis: w.bis }) < Number(u.plaetze))
      .sort((a, b) => (txt(b.baustelle) === ort) - (txt(a.baustelle) === ort)).slice(0, MAX).map((u) => ({ name: txt(u.name), neben: `${platzBelegung(u, { von: w.von, bis: w.bis })} von ${u.plaetze} belegt`, werte: { ...w, unterkunftId: u.id, bett: undefined } }));
  }
  if (art === "fahrt.mitfahren") {
    const l = await (await porten.fahrten()).fahrten.liste(); if (!Array.isArray(l)) return null;
    const alt = l.find((f) => f.id === w.fahrtId); if (!alt) return [];
    return l.filter((f) => f && f.id !== alt.id && f.datum === alt.datum && txt(f.baustelle) === txt(alt.baustelle) && Number(f.plaetze) > (f.mitfahrer || []).length).slice(0, MAX).map((f) => ({ name: `Abfahrt ${txt(f.abfahrtZeit) || "ohne Uhrzeit"}${txt(f.abfahrtOrt) ? ` ab ${txt(f.abfahrtOrt)}` : ""}`, neben: `${(f.mitfahrer || []).length} von ${f.plaetze} Plätzen besetzt`, werte: { ...w, fahrtId: f.id } }));
  }
  return [];
}
