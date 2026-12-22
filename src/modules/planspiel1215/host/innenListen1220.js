// ============================================================
//  PS-C6 lot B · 20.12.2026 — LES LISTES À PLAT DE L'INTÉRIEUR MITARBEITER, lues À L'OUVERTURE (clé fix:planspiel_innen_listen_quellen_1220, AUS).
//  Deux sources qui ont une lecture existante, sans écriture : unterkunftRepository.liste() et fahrgemeinschaftRepository.liste()
//  (les mêmes que celles des écrans). Chacune est ramenée à la liste blanche que lit lesen/innen/mitarbeiter.js :
//   · unterkunft       [{ ma, von, bis }]        — maId + période SEULEMENT (ni nom, ni lieu, ni ville, ni prix, ni lit) ;
//   · fahrgemeinschaft [{ ma, datum, rolle }]    — rolle = fahrer | mitfahrer ; ni itinéraire, ni véhicule, ni Baustelle.
//  Une personne sans id (nom seul) n'est pas sortie (aucun nom hors de la règle des noms). Une lecture qui échoue ou rend une erreur :
//  la source n'est pas posée → le lecteur dit « nicht gelesen » (jamais 0). Seulement pour le domaine « mitarbeiter », et seulement
//  si le profil a l'écran de la source (unterkunft / fahrgemeinschaft, comme darfInnen). Aucune écriture, aucune minuterie, aucune paie.
//  AUS (ou autre domaine, ou sans droit) : l'objet reçu est rendu tel quel (le MÊME objet : rien n'est lu).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfInnen } from "../lesen/innen/_innen.js";

export const LISTEN_QUELLEN_SCHALTER = "fix:planspiel_innen_listen_quellen_1220";

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const TAG = /^\d{4}-\d{2}-\d{2}/;
const tag = (v) => (TAG.test(txt(v)) ? txt(v).slice(0, 10) : null);

/** Unterkünfte [{ belegungen: [{ maId, von, bis }] }] → [{ ma, von, bis }] ; rien d'autre ne traverse. */
export function unterkunftFlach(unterkuenfte) {
  if (!Array.isArray(unterkuenfte)) return null;
  const aus = [], vu = new Set();
  for (const u of unterkuenfte) {
    if (!istObj(u) || !Array.isArray(u.belegungen)) continue;
    for (const b of u.belegungen) {
      if (!istObj(b)) continue;
      const ma = txt(b.maId), von = tag(b.von), bis = tag(b.bis);
      if (!ma || !von) continue;
      const k = `${ma}|${von}|${bis || ""}`;
      if (vu.has(k)) continue;
      vu.add(k);
      aus.push({ ma, von, bis });
    }
  }
  return aus.sort((a, b) => a.ma.localeCompare(b.ma) || a.von.localeCompare(b.von));
}

/** Fahrten [{ datum, fahrerId, mitfahrer: [{ maId }] }] → [{ ma, datum, rolle }] (fahrer | mitfahrer). */
export function fahrgemeinschaftFlach(fahrten) {
  if (!Array.isArray(fahrten)) return null;
  const aus = [], vu = new Set();
  const dazu = (ma, datum, rolle) => { const k = `${ma}|${datum}|${rolle}`; if (!ma || !datum || vu.has(k)) return; vu.add(k); aus.push({ ma, datum, rolle }); };
  for (const f of fahrten) {
    if (!istObj(f)) continue;
    const d = tag(f.datum);
    dazu(txt(f.fahrerId), d, "fahrer");
    for (const m of Array.isArray(f.mitfahrer) ? f.mitfahrer : []) if (istObj(m)) dazu(txt(m.maId), d, "mitfahrer");
  }
  return aus.sort((a, b) => a.ma.localeCompare(b.ma) || a.datum.localeCompare(b.datum) || a.rolle.localeCompare(b.rolle));
}

/** Les lectures existantes (lecture seule) : nom attendu par le lecteur → { ansichten, lesen, flach }. */
export const LISTEN_PLAN = Object.freeze({
  mitarbeiter: Object.freeze({
    unterkunft: { ansichten: ["unterkunft"], lesen: async () => { const { unterkunftRepository } = await import("../../unterkunft/repository.js"); return unterkunftRepository.liste(); }, flach: unterkunftFlach },
    fahrgemeinschaft: { ansichten: ["fahrgemeinschaft"], lesen: async () => { const { fahrgemeinschaftRepository } = await import("../../fahrgemeinschaft/repository.js"); return fahrgemeinschaftRepository.liste(); }, flach: fahrgemeinschaftFlach },
  }),
});

const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || (istObj(r) && (r.fehler != null || r.error != null)) ? null : r), () => null);

/**
 * `basis` (les sources d'innenLesen) + les listes à plat de `domaene`. AUS, autre domaine, ou aucun droit → `basis` tel quel (même objet).
 * @param {{ rechte?: string[], an?: Function, jetzt?: () => string, plan?: object }} o
 */
export async function innenListenQuellen(domaene, basis, { rechte = null, an = schalterAn, jetzt = () => new Date().toISOString(), plan = LISTEN_PLAN } = {}) {
  let ein = false; try { ein = an(LISTEN_QUELLEN_SCHALTER) === true; } catch { ein = false; }
  if (!ein) return basis;
  const p = plan[domaene];
  if (!istObj(p)) return basis;
  const namen = Object.keys(p).filter((n) => darfInnen(rechte, p[n].ansichten));
  if (!namen.length) return basis;
  const werte = await Promise.all(namen.map((n) => sicher(p[n].lesen).then((r) => { try { return p[n].flach(r); } catch { return null; } })));
  const out = { ...(istObj(basis) ? basis : {}) };
  const am = { ...(istObj(out.quellenAm) ? out.quellenAm : {}) };
  namen.forEach((n, i) => { if (Array.isArray(werte[i])) { out[n] = werte[i]; am[n] = jetzt(); } });
  out.quellenAm = am;
  return out;
}
