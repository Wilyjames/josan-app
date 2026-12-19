// ============================================================
//  V2-MZ · AUDIT 10.4 · E-7 — « Bett prüfen ouvre la nuitée concernée ; Material bereitstellen ouvre les unités requises ».
//  Le cas arrive au module par l'adresse : `?v2fall=` (le lien du cas : id, Baustelle, Schicht en texte) et `?v2tag=` (le jour
//  ISO de la Schicht, posé par mz/modulWeg.js sous la clé). Lecteur PUR, sans paie, sans stockage ; clé
//  concept:v2_audit_10_4_1219 (AUS : null, l'adresse n'est pas lue). Lu par unterkunft/components/FallNacht.jsx et
//  material/components/FallEinheiten.jsx.
// ============================================================
import { v2Audit104An } from "../../audit104/schalter.js";
import { fallAusSuche } from "../warum/adresse.js";
import { berlinTeile } from "../../kern/index.js";

export const TAG_PARAM = "v2tag";
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** « Mo 14.12. » pour un jour ISO (date seule, en UTC : même texte partout). */
export function tagText(iso) {
  if (!ISO.test(String(iso || ""))) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${WT[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.`;
}

/** La chaîne de requête → { id, baustelle, schicht, tag } ou null (pas de cas, ou clé AUS). `tag` : ISO ou null. */
export function fallOrt(search = "", an = v2Audit104An) {
  if (!an()) return null;
  const l = fallAusSuche(search);
  if (!l || !l.baustelle) return null;
  let tag = null;
  try { const t = new URLSearchParams(String(search || "").replace(/^\?/, "")).get(TAG_PARAM); tag = ISO.test(String(t || "")) ? t : null; } catch { tag = null; }
  const o = { id: l.id, baustelle: l.baustelle, schicht: l.schicht || "", tag };
  return "ergebnis" in l ? { ...o, frist: l.frist, ergebnis: l.ergebnis } : o;   // A53 (lien v2fall:2) : l'échéance et le retour attendu
}

/** A53 · la ligne « Frist … · Erwartet … » d'un cas venu par un lien v2fall:2 ; "" sinon (lien d'hier). */
export function fristZeile(ort) {
  if (!ort || !("ergebnis" in ort)) return "";
  const t = Number.isInteger(ort.frist) ? berlinTeile(ort.frist) : null;
  const frist = t ? `Frist bis ${tagText(t.tag)} ${t.uhr} Uhr` : "Frist: nicht gemessen";
  return `${frist} · Erwartet: ${ort.ergebnis || "nicht gemessen"}`;
}

/** L'adresse actuelle (navigateur) → fallOrt, ou null. Ne lève jamais. */
export function fallOrtHier(an = v2Audit104An) {
  try { return typeof window !== "undefined" && window.location ? fallOrt(window.location.search, an) : null; } catch { return null; }
}
