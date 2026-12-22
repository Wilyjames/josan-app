// ============================================================
//  PS-C6 lot C · 20.12.2026 — L'UNTERKUNFT D'UNE BAUSTELLE, lue à l'ouverture (clé fix:planspiel_innen_listen_baustelle_1220, AUS).
//  Deux lectures existantes, sans écriture : unterkunftRepository.liste() (les belegungen) et unterkunftZuordnungRepository.liste()
//  (quelle Baustelle loge quelle Unterkunft, quand). Ramenées à la liste blanche de lesen/innen/baustelle.js :
//    unterkunft [{ ma, baustelle, von, bis }] — id de la personne, id de la Baustelle (par le nom, comme baustellenIndex), période.
//  Ni nom, ni lieu, ni ville, ni prix, ni lit. Une belegung sans id de personne, ou une Zuordnung dont la Baustelle est inconnue,
//  n'est pas sortie. Échec ou erreur de lecture → source non posée (« nicht gelesen »). Seulement le domaine « baustelle », et seulement
//  avec l'écran « unterkunft ». AUS : le MÊME objet, rien n'est lu. Aucune écriture, aucune paie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfInnen, baustellenIndex } from "../lesen/innen/_innen.js";

export const LISTEN_BAUSTELLE_SCHALTER = "fix:planspiel_innen_listen_baustelle_1220";

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const TAG = /^\d{4}-\d{2}-\d{2}/;
const tag = (v) => (TAG.test(txt(v)) ? txt(v).slice(0, 10) : null);

/** belegungen ∩ Zuordnung : { ma, baustelle (id), von, bis } ; l'intersection des deux périodes (bis vide = ouvert). */
export function unterkunftBaustelleFlach(unterkuenfte, zuordnungen, baustellen) {
  if (!Array.isArray(unterkuenfte) || !Array.isArray(zuordnungen)) return null;
  const bauId = baustellenIndex(baustellen);
  if (!bauId) return null;
  const aus = [], vu = new Set();
  for (const z of zuordnungen) {
    if (!istObj(z)) continue;
    const bid = bauId(z.baustelle), zv = tag(z.von), zb = tag(z.bis);
    const u = unterkuenfte.find((x) => istObj(x) && txt(x.id) && txt(x.id) === txt(z.unterkunftId));
    if (!bid || !zv || !u || !Array.isArray(u.belegungen)) continue;
    for (const b of u.belegungen) {
      if (!istObj(b)) continue;
      const ma = txt(b.maId), bv = tag(b.von), bb = tag(b.bis);
      if (!ma || !bv) continue;
      const von = bv > zv ? bv : zv;
      const bis = !bb ? zb : !zb ? bb : bb < zb ? bb : zb;
      if (bis && bis < von) continue;
      const k = `${ma}|${bid}|${von}|${bis || ""}`;
      if (vu.has(k)) continue;
      vu.add(k);
      aus.push({ ma, baustelle: bid, von, bis });
    }
  }
  return aus.sort((a, b) => a.baustelle.localeCompare(b.baustelle) || a.ma.localeCompare(b.ma) || a.von.localeCompare(b.von));
}

export const BAUSTELLE_LESEN = Object.freeze({
  unterkuenfte: async () => { const { unterkunftRepository } = await import("../../unterkunft/repository.js"); return unterkunftRepository.liste(); },
  zuordnungen: async () => { const { unterkunftZuordnungRepository } = await import("../../unterkunft/repository.js"); return unterkunftZuordnungRepository.liste(); },
});

const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || (istObj(r) && (r.fehler != null || r.error != null)) ? null : r), () => null);

/** `basis` + `unterkunft` pour le domaine « baustelle » ; AUS, autre domaine, sans droit ou sans Baustellen lues → `basis` tel quel. */
export async function innenListenBaustelle(domaene, basis, { rechte = null, an = schalterAn, jetzt = () => new Date().toISOString(), lesen = BAUSTELLE_LESEN } = {}) {
  let ein = false; try { ein = an(LISTEN_BAUSTELLE_SCHALTER) === true; } catch { ein = false; }
  if (!ein || domaene !== "baustelle" || !istObj(basis)) return basis;
  if (!darfInnen(rechte, ["unterkunft"]) || !Array.isArray(basis.baustellen)) return basis;
  const [uk, zu] = await Promise.all([sicher(lesen.unterkuenfte), sicher(lesen.zuordnungen)]);
  let flach = null; try { flach = unterkunftBaustelleFlach(uk, zu, basis.baustellen); } catch { flach = null; }
  if (!Array.isArray(flach)) return basis;
  return { ...basis, unterkunft: flach, quellenAm: { ...(istObj(basis.quellenAm) ? basis.quellenAm : {}), unterkunft: jetzt() } };
}
