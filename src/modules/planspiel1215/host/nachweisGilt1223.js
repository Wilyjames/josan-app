// C2-PS-INNEN-W2 · 23.12.2026 — GILT DER NACHWEIS FÜR DIESE SCHICHT ? La question que la Lage pose et que les maisons ne posaient pas (K9 : Lage 7
// Schichten arrêtées, Wochenplan et Einsatzleitung 4). La règle n'est pas réécrite : c'est la porte de planification de l'app (verwaltung/logic.js
// #maPlanbar), posée comme elle, au JOUR de la Schicht et pour la Funktion de la cellule (einsatzsteuerung/logic.js#planbarGrund).
//  Lecture seule de state:verwaltung, jamais la Personalakte. Refusée ou tombée : null, « nicht gelesen ». Aucun nom de document ne sort (un Nachweis
//  sans nom à côté d'un autre nommé dirait qu'il est médical) : seulement oui, non ou « unklar », et l'id des documents non médicaux pour la maison Verwaltung.
import { isoTag, liste, istObj, txt } from "../lesen/innen/_innen.js";
import { idVonNameEindeutig } from "../lesen/innen/_schichten.js";
import { kwGrenzen } from "../lesen/innen/kw.js";

export const NACHWEIS_KEY = "state:verwaltung";
const norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
const tot = (d) => /storn|abgesagt|entf|^ausfallschicht/i.test(txt(d && d.status));

/** PUR : les semaines et le registre → [{ montag, bi, datum, ma, st: "ungueltig" | "unklar", dok: [id] }] ; seulement les cas qui ne passent pas. */
export function nachweisAus(weeks, roh, { mitarbeiter = null, maPlanbar, funktionenVon, mitStandardFunktion = (x) => x, istMedizinisch = () => false }) {
  if (!Array.isArray(weeks)) return null;
  const W = istObj(roh) ? roh : {}, typen = liste(W.dokumentTypen).filter(istObj), med = new Set(typen.filter((t) => t.medizinisch === true || istMedizinisch(t.kategorie)).map((t) => t.id));
  const doks = new Map(), stamm = new Map(liste(mitarbeiter).filter(istObj).map((m) => [txt(m.id), m])), idVon = idVonNameEindeutig(mitarbeiter), merk = new Map(), aus = [];
  for (const d of liste(W.maDokumente)) if (istObj(d) && !d.deletedAt) { const k = txt(d.mitarbeiterId); if (!doks.has(k)) doks.set(k, []); doks.get(k).push(d); }
  const urteil = (ma, datum, f) => {
    const k = `${ma}|${datum}|${f.join("|")}`;
    if (!merk.has(k)) {
      const fn = f.length ? f : mitStandardFunktion(funktionenVon(stamm.get(ma) || { id: ma }, W.maFunktionen)), g = liste((maPlanbar(doks.get(ma) || [], typen, fn, new Date(`${datum}T12:00:00Z`), W.einstellungen || null, { maId: ma }) || {}).gruende);
      const sicher = g.filter((x) => !x.lesefehler && !x.nichtMoeglich);
      merk.set(k, !g.length ? null : { st: sicher.length ? "ungueltig" : "unklar", dok: sicher.filter((x) => x.dokumentId && !med.has(x.typId)).map((x) => txt(x.dokumentId)) });
    }
    return merk.get(k);
  };
  for (const w of weeks) {
    const g = istObj(w) ? kwGrenzen(isoTag(w.monday)) : null; if (!g) continue;
    liste(w.blocks).forEach((b, bi) => { if (istObj(b)) for (let d = 0; d < 7; d++) {
      if (!txt(liste(b.titles)[d]) || tot(liste(b.days)[d])) continue;
      const da = new Set();
      for (const r of liste(b.pers)) {
        const p = istObj(r) ? liste(r.perDay)[d] : null; if (!istObj(p)) continue;
        const ab = txt(p.abgerechnet), ma = (ab ? txt(p.abMaId) : txt(p.maId)) || idVon.get(norm(ab || p.gemeldet)) || null; if (!ma || da.has(ma)) continue;
        da.add(ma); const f = [txt(p.funktion), txt(p.zweitfunktion)].filter((x, i, l) => x && l.indexOf(x) === i), u = urteil(ma, g.tage[d], f[0] ? f : []);
        if (u) aus.push({ montag: g.von, bi, datum: g.tage[d], ma, ...u });
      }
    } });
  }
  return aus;
}

/** La lecture, par la porte de l'app ; null = nicht gelesen. `ports` : { sGet, frisch, fehler, regeln } pour les bancs. */
export async function nachweisLesen({ weeks, mitarbeiter = null, ports = null } = {}) {
  if (!Array.isArray(weeks)) return null;
  try {
    const P = ports || await Promise.all([import("../../../lib/storage.js"), import("../../../lib/leseFehler.js"), import("../../verwaltung/logic.js"), import("../../../lib/funktionen.js"), import("../../verwaltung/medizinUrteil.js")])
      .then(([S, F, V, K, M]) => ({ vorab: M.medizinVorab, sGet: S.sGet, frisch: S.frischGelesen, fehler: F.leseFehlerFuer, regeln: { maPlanbar: V.maPlanbar, funktionenVon: V.funktionenVon, istMedizinisch: V.istMedizinisch, mitStandardFunktion: K.mitStandardFunktion } }));
    const aus = { gefallen: null }, roh = await P.sGet(NACHWEIS_KEY, null, aus);
    if ((aus.gefallen && roh == null) || P.fehler(NACHWEIS_KEY) || !P.frisch(NACHWEIS_KEY)) return null;
    const rechne = () => nachweisAus(weeks, roh, { mitarbeiter, ...P.regeln });
    return P.vorab ? await P.vorab(rechne) : rechne();   // pièces médicales masquées : on juge APRÈS le oui / non du serveur (medizinVorab), sinon tout serait « nicht gelesen »
  } catch { return null; }
}
