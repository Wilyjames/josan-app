// ============================================================
//  P-INNEN-LIENS-KASTEN · 20.12.2026 (ordre n°102, lot L1, HOTFIX PROD) — les liens « kasten:<n> » des intérieurs Wochenplan et
//  Berichte. Relevé docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md : la pastille « kasten:<n> » n'ouvre rien (zielDomaene ne connaît
//  pas la sorte « kasten », le pont innenMotor#lesen rend null → « Kein eigenes Inneres »).
//  Clé fix:planspiel_innen_liens_kasten_1220 (AUS ; fiche docs/schalter/fix-planspiel-innen-liens-kasten-1220.md).
//  AN, dans la VUE seulement (le modèle ne change pas : _spezial.js lit les liens « im_kasten » pour la grille du Wochenplan) :
//   · un lien vers « kasten:X » dont le modèle connaît la Baustelle (un lien { von: "kasten:X", nach: "baustelle:<id>" }, posé par
//     le lecteur avec l'id des Stammdaten) → il ouvre cette Baustelle (`nach` = "baustelle:<id>") et garde le nom du Kasten (`titel`) ;
//   · sinon, si l'objet porte déjà un lien vers une Baustelle (Berichte : la LN pointe vers son Kasten ET vers sa Baustelle) → la
//     pastille morte est retirée (le doublon reste ouvert par l'autre lien) ;
//   · sinon → inchangé (pastille non cliquable, comme avant : aucun intérieur n'est inventé).
//  AUS (clé absente, illisible, ≠ "an") : le MÊME tableau reçu → rendu identique à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const LIENS_KASTEN_1220_SCHALTER = "fix:planspiel_innen_liens_kasten_1220";

export function liensKastenAn(an = schalterAn) {
  try { return an(LIENS_KASTEN_1220_SCHALTER) === true; } catch { return false; }
}

const istKasten = (n) => typeof n === "string" && /^kasten:./.test(n);
const istBau = (n) => typeof n === "string" && /^baustelle:./.test(n);

/**
 * Les liens d'un objet (`links`, déjà filtrés sur `von`), tels que la vue les dessine. `innen` = le modèle (ses `links`, ses `objekte`).
 * AUS → `links` lui-même.
 */
export function kastenLinks1220(innen, links, { an = schalterAn } = {}) {
  if (!Array.isArray(links) || !links.some((l) => l && istKasten(l.nach)) || !liensKastenAn(an)) return links;
  const alle = innen && Array.isArray(innen.links) ? innen.links : [];
  const objekte = innen && Array.isArray(innen.objekte) ? innen.objekte : [];
  const bauVon = (kid) => { const l = alle.find((x) => x && x.von === kid && istBau(x.nach)); return l ? l.nach : null; };
  const titelVon = (kid) => { const o = objekte.find((x) => x && x.id === kid); return o && typeof o.titel === "string" && o.titel.trim() ? o.titel : null; };
  const hatBau = links.some((l) => l && istBau(l.nach));
  const out = [];
  for (const l of links) {
    if (!l || !istKasten(l.nach)) { out.push(l); continue; }
    const bau = bauVon(l.nach);
    if (bau) { const t = titelVon(l.nach); out.push({ ...l, nach: bau, ...(t ? { titel: t } : {}) }); continue; }
    if (hatBau) continue;
    out.push(l);
  }
  return out;
}
