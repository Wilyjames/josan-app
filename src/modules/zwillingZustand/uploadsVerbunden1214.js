// ============================================================
//  ULTRA (14.12.2026) — LES UPLOADS BRANCHÉS AU ZWILLING, PART CLIENT (clé zwilling:uploads_verbunden_1214, avec
//  zwilling:ein_zustand_1213). Relevé : travail/ULTRA/UPLOADS-1214.md (bus). Part serveur : 20261214200000.
//
//  LE LN DÉPOSÉ DEPUIS LE PLAN DU MITARBEITER (MaPlan.jsx `upLn`, servi aussi par maDesign2/plan/Plan.jsx) écrit state:ln
//  directement : ln_fehlt se ferme déjà (Kompass), mais la Glocke « ln_eingereicht » (Draht R03 → ln_anforderung#3) et la
//  fermeture de l'Anforderung « Leistungsnachweis senden » ne partaient pas, contrairement au dépôt par
//  lnRepository.einreichen. Ici, rien n'est reprogrammé : les DEUX portes existantes sont appelées telles quelles —
//  `meldeEingereicht` (ln/repository.js, la même cloche, le même identifiant `ln-eingereicht:<clé>`) et
//  `lnAnforderungSchliessen` (son propre interrupteur ln:anforderung_schliessen, AUS par défaut).
//  UNE cloche par dépôt (la clé du premier jour), comme un dépôt du Sakra ; un dépôt en file hors ligne attend sa vraie
//  écriture (l'appelant ne branche que `ok && !wartet`). Best-effort : rien ne remonte, le dépôt n'est jamais touché.
//  AUS : rien n'est appelé — l'app d'aujourd'hui.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const UPLOADS_SCHALTER = "zwilling:uploads_verbunden_1214";
const ZUSTAND = "zwilling:ein_zustand_1213";

/** Vrai seulement avec la clé ET l'état unique. `karte` (facultatif) : une carte read_from à juger, pour les bancs. */
export function uploadsVerbundenAn(karte = null) {
  try {
    if (karte) return karte[UPLOADS_SCHALTER] === "an" && karte[ZUSTAND] === "an";
    return schalterAn(UPLOADS_SCHALTER) === true && schalterAn(ZUSTAND) === true;
  } catch { return false; }
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})/;
/** « 14.12.–16.12.2026 » (un seul jour : « 14.12.2026 ») ; "" si les dates manquent. */
export function lnDatumLabel(von, bis) {
  const a = ISO.exec(String(von || "")), b = ISO.exec(String(bis || "")) || a;
  if (!a) return "";
  if (!b || (a[1] === b[1] && a[2] === b[2] && a[3] === b[3])) return `${a[3]}.${a[2]}.${a[1]}`;
  return `${a[3]}.${a[2]}.${a[1] === b[1] ? "" : a[1]}–${b[3]}.${b[2]}.${b[1]}`;
}

/** Après un dépôt RÉUSSI depuis le Plan : la cloche du LN-Management et la fermeture de l'Anforderung, par les portes
 *  existantes. Rend { glocke, anforderungZu } ou null (AUS, rien à faire, échec). */
export async function lnPlanVerbinden({ keys, meta, vorher = null, an = uploadsVerbundenAn(), melde = null, schliessen = null } = {}) {
  if (!an || !meta || !meta.fileId || !Array.isArray(keys) || !keys.length || !keys[0]) return null;
  try {
    const m = melde || (await import("../ln/repository.js")).meldeEingereicht;
    const s = schliessen || (await import("../ln/anforderungSchliessen.js")).lnAnforderungSchliessen;
    const key = String(keys[0]);
    await m({ key, wer: meta.wer, baustelle: meta.baustelle, datumLabel: lnDatumLabel(meta.von, meta.bis), fileId: meta.fileId }, vorher, meta);
    const zu = await s({ fileId: meta.fileId });
    return { glocke: key, anforderungZu: zu || null };
  } catch { return null; }
}

// ------------------------------------------------------------
//  LA PHOTO DU SIGNALEMENT D'ÉCART (MaAbweichungMelden). Le champ existait et ne s'affichait jamais : aucun hôte ne
//  passait `onFoto`. Clé AN, le composant prend cette fonction : le magasin EXISTANT range l'image (prepFile + saveFile,
//  images seulement), et l'identifiant « nkf-… » voyage dans herkunftRef — la référence que la porte du registre porte
//  déjà. Le préfixe dit au registre que c'est une photo : elle ne compte pas dans « le même fait » (R3.3).
// ------------------------------------------------------------
export const NK_FOTO_PRAEFIX = "nkf-";
export const istNkFoto = (ref) => typeof ref === "string" && ref.startsWith(NK_FOTO_PRAEFIX) && ref.length > NK_FOTO_PRAEFIX.length;

/** Range la photo et rend son identifiant. `prep` / `save` : les portes du magasin (injectables pour les bancs). */
export async function abweichungFotoAblegen(file, { prep = null, save = null } = {}) {
  const files = prep && save ? null : await import("../../lib/files.js");
  const p = prep || files.prepFile;
  const s = save || files.saveFile;
  const fertig = await p(file, 1600, { erlaubt: ["image/"] });
  const id = NK_FOTO_PRAEFIX + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  await s(id, fertig);
  return id;
}
