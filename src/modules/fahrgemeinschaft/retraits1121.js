// ============================================================
//  21.11.2026 · n°188 C « fg-retraits » (M8, nuit ; constat Projektierung n°7, 8, 9) — TROIS CLOCHES QUI RESTAIENT.
//  §11.1 : la cloche tombe quand le fait est réglé, retirée par son émetteur.
//   n°7 — fg-ausfall:<fg>:<ma> (« Fahrer ausgefallen — die Einsatzleitung organisiert neu ») : 3 émissions, 0 retrait.
//         Le nouveau conducteur posé (fahrerWechseln) règle le fait : la cloche tombe chez tout l'équipage.
//   n°8 — fg-empfang:<fg>:<wer> (« X kommt mit », chez le conducteur) : restait quand X retire sa Zusage ou se désiste.
//   n°9 — fg-fahrer-fehlt:<ma>:<jour> « Fahrer fehlt — Mitarbeiter entfernt » : la cascade du départ coupe le lien
//         (maId: null, doctrine S33), donc fahrerWechseln ne savait plus quelle cloche retirer. Sous la clé, la
//         cascade garde l'id parti dans un champ À PART (fahrerEntferntId, le lien de la ligne reste coupé), et le
//         changement de conducteur retire « Fahrer fehlt » du jour, sauf si une autre FG du même jour l'attend encore.
//  Clé neuve AUS `fahrgemeinschaft:retraits_1121` (fiche docs/schalter) : AUS = aujourd'hui, octet pour octet —
//  aucun retrait demandé, aucun champ écrit. Les retraits passent par `zieheZurueck` du module (tâche de fond).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { fgFahrerFehltGlockenId } from "./glocken.js";

export const FG_RETRAITS_SCHALTER = "fahrgemeinschaft:retraits_1121";
export function fgRetraitsAn() { try { return schalterAn(FG_RETRAITS_SCHALTER) === true; } catch { return false; } }

const mitglieder = (fg) => [fg && fg.fahrer, ...((fg && fg.mitfahrer) || [])].map((m) => m && m.maId).filter(Boolean);

/** n°7 + n°9 — après fahrerWechseln. `alt` : la liste AVANT le geste ; `fg` : la FG avant ; `neu` : après. */
export function fgRetraitsNachWechsel(alt, fg, neu, zieheZurueck) {
  if (!fgRetraitsAn() || !fg) return;
  const ids = [...new Set([...mitglieder(fg), ...mitglieder(neu)])].map((ma) => `fg-ausfall:${fg.id}:${ma}`);
  const weg = fg.fahrerFehlt && fg.fahrerFehltGrund === "Mitarbeiter entfernt" && fg.fahrerEntferntId;
  if (weg) {
    const tag = String(fg.datum || "").slice(0, 10);
    const noch = (alt || []).some((x) => x && x.id !== fg.id && x.fahrerFehlt && x.fahrerEntferntId === weg && String(x.datum || "").slice(0, 10) === tag);
    if (!noch) ids.push(fgFahrerFehltGlockenId(weg, tag));
  }
  return zieheZurueck(ids);
}

/** n°9 — la cascade du départ : le champ à part, sous la clé seulement. Rend `neu` (modifié ou non). */
export function fgEntferntMerken(neu, maId) {
  if (fgRetraitsAn() && maId) neu.fahrerEntferntId = maId;
  return neu;
}

/** n°8 — la Zusage retirée ou l'Absage : la cloche « X kommt mit » tombe chez le conducteur. */
export function fgEmpfangWeg(id, wer, zieheZurueck) {
  if (!fgRetraitsAn() || !id || !wer) return;
  return zieheZurueck([`fg-empfang:${id}:${wer}`]);
}
