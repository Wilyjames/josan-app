// ============================================================
//  PLANSPIEL · AU-6.18 (C2-KONZEPT-RESTE, 22.12.2026) — CE QUI MANQUE, PAR SON NOM, dans « Bett, Material, Fahrzeug je Schicht ».
//  « Une ressource manquante ou inconnue doit être identifiable. » La ligne disait « nicht möglich » sans dire pourquoi, alors que
//  le verdict du contrôle partagé porte déjà ses motifs. Rien n'est calculé ici : les motifs du verdict, sans ceux qui vont bien.
//  Clé planspiel:ressource_grund_1222 (AUS : le champ d'avant, le même objet). PUR.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const RESSOURCE_GRUND_1222 = "planspiel:ressource_grund_1222";
const GUT = new Set(["FZ_ZUGETEILT", "FZ_MEHRERE", "FZ_RESERVE", "FAHRER_OK", "MAT_REICHT", "BETT_ALLE"]);
const HOECHSTENS = 3;
const ein = (an) => { try { return an(RESSOURCE_GRUND_1222) === true; } catch { return false; } };
/** Sans les identifiants internes que le moteur met entre parenthèses (« … schon vergeben (21.12-27.12.26|0|1) »). */
const lesbar = (t) => String(t).replace(/\s*\([^()]*(?:\||fuhrpark-zuordnung:)[^()]*\)/g, "").trim();

/** Le champ d'une ressource, complété par ce qui manque ou n'est pas sûr ; prêt, AUS ou sans motif : le champ lui-même. */
export function mitGrund(feld, verdikt, an = schalterAn) {
  if (!ein(an) || !verdikt || verdikt.zustand === "bereit") return feld;
  const l = [...new Set((Array.isArray(verdikt.gruende) ? verdikt.gruende : []).filter((g) => g && g.text && !GUT.has(g.code)).map((g) => lesbar(g.text)))];
  if (!l.length) return feld;
  const mehr = l.length - HOECHSTENS;
  return { ...feld, text: `${feld.text} (${l.slice(0, HOECHSTENS).join("; ")}${mehr > 0 ? `; und ${mehr} ${mehr === 1 ? "weiterer Grund" : "weitere Gründe"}` : ""})` };
}
