// EINSTELLEN EINFACH 1222 — UN PETIT SERVEUR INVENTÉ sous le vrai catalogue (bancs seulement ; jamais importé par l'app).
import * as REGLER from "../../plan1222/regler/index.js";
import { probeQuellen } from "../../plan1222/regler/_probe.js";

const EXTRA = ["traeger", "profilziel", "stufe5", "pult", "dossier"];
export function probeWelt() {
  const q = probeQuellen(), rufe = [], lesungen = [];
  for (const n of ["bekannt", "stufe5An", "bedingungSollAn"]) delete q[n];
  q.dossier = { eintraege: [] }; q.katalog.verlauf = [];
  const notiert = (l, e) => { l.unshift({ am: new Date().toISOString(), von_profil: "chefin", grund: "", ...e }); };
  const leser = Object.fromEntries(Object.keys(q).map((n) => [n, async () => { lesungen.push(n); return structuredClone(q[n]); }]));
  const ruf = (name, f) => async (a) => { rufe.push([name, a]); return f(a) || { ok: true }; };
  const porten = { leser,
    regler: { fristSetzen: ruf("frist", (a) => { const alt = q.regler.fristen.find((f) => f.art === a.art && f.element === a.element && f.portee === a.portee && f.portee_ref === a.ref); notiert((q.dossier || { eintraege: [] }).eintraege, { art: "frist", ziel: `${a.art}:${a.element}@${a.portee}:${a.ref}`, vorher: alt ? { wert: alt.wert, einheit: alt.einheit } : null, nachher: a.wert == null ? null : { wert: a.wert, einheit: a.einheit } }); q.regler.fristen = q.regler.fristen.filter((f) => !(f.art === a.art && f.element === a.element && f.portee === a.portee && f.portee_ref === a.ref)); if (a.wert != null) q.regler.fristen.push({ art: a.art, element: a.element, portee: a.portee, portee_ref: a.ref, wert: a.wert, einheit: a.einheit, aktiv: true, herkunft: "leitung" }); }) },
    vertretungSetzen: ruf("vertretung", ({ profil, vertretung }) => { const m = q.regler.matrix.find((x) => x.profil === profil); notiert(q.katalog.verlauf, { art: "vertretung", ziel: profil, vorher: { vertretung: m.vertretung }, nachher: { vertretung } }); q.regler.matrix.find((m) => m.profil === profil).vertretung = vertretung; }),
    selbst: { setzen: ruf("selbst", ({ stufe, bereich }) => { if (bereich) { const b = q.selbst.bereiche.find((x) => x.bereich === bereich); b.stufe = stufe; b.wirksam = stufe ?? q.selbst.global; } else q.selbst.global = stufe; }) } };
  const nach = { fristWirkung: async ({ element, wert }) => { const n = Math.max(0, 8 - wert); lesungen.push(`wirkung:${element}`); return { gemessen: true, heute: { anzahl: 31, spaet: 3, stunden: 9 }, simuliert: { anzahl: 31, spaet: 3 + n, stunden: 9 + 3 * n } }; }, rejeu: async () => null, ziel: async () => null };
  const R = { ...REGLER, reglerLesen: (o) => REGLER.reglerLesen({ ...o, leser }), reglerUebernehmen: (r, w, o) => REGLER.reglerUebernehmen(r, w, { ...o, porten }), reglerZurueck: (b, o) => REGLER.reglerZurueck(b, { ...o, porten }),
    reglerWirkung: (r, w, o) => REGLER.reglerWirkung(r, w, { ...o, porten: nach }), wegeZumZiel: (z, o) => REGLER.wegeZumZiel(z, { ...o, porten: nach }) };
  return { q, rufe, lesungen, R, stadt: () => Object.fromEntries(Object.entries(q).filter(([n]) => !EXTRA.includes(n))) };
}
