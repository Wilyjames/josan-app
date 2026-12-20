// ============================================================
//  V2 · fix:v2_dossier_ohne_id_1220 (compte 3, K-ROUGES-T6 → C3 08:44Z, 20.12.2026) — livrée AUS.
//  Le grund « DOPPELT_EINGEPLANT » du moteur personnel (personal/motor.js) écrit les engagementIds bruts entre parenthèses
//  (« … zweimal eingeteilt (KW51-2026|0|0 und KW51-2026|1|0). … ») : un id technique en clair dans le Dossier, la Lage (Warum?)
//  et le Wochenplan. Même règle que concept:v2_ohne_id_null_1219 (I : « là où la Kennung servait de nom, on écrit la Baustelle
//  et la Schicht ») : AN → « (Baustelle Nord · Mo 14.12., 22–6 Uhr und Baustelle Süd · Mo 14.12., 22–6 Uhr) ». Un id sans
//  Schicht lue → « eine andere Schicht » (jamais l'id). Aucun nom ajouté : le début de la phrase (la personne, telle que le
//  moteur l'affiche déjà) est repris tel quel.
//  Même canal, même défaut, même règle : le grund « RESSOURCE_GETEILT » (« … in der gemeinsamen Lösung bei KW51-2026|1|0
//  eingeteilt … », liste d'ids séparés par « , ») → « … bei Baustelle Ost · Mi 16.12., 6–14 Uhr eingeteilt … ».
//  AUS (clé absente, « aus », illisible) : le texte du moteur, tel quel (même chaîne). Le moteur n'est pas touché.
//  PUR : aucune écriture, aucun réseau, aucune paie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_DOSSIER_OHNE_ID = "fix:v2_dossier_ohne_id_1220";
export const dossierOhneIdAn = () => { try { return schalterAn(V2_DOSSIER_OHNE_ID) === true; } catch { return false; } };

export const ANDERE_SCHICHT = "eine andere Schicht";
const DOPPELT = /^(.*) ist im Plan zur selben Zeit zweimal eingeteilt \((.+) und (.+)\)\. Nur eine Einteilung kann gelten\.$/s;
const GETEILT = /^(.*) könnte (.+) übernehmen, ist aber in der gemeinsamen Lösung bei (.+) eingeteilt und kann nur an einer Stelle arbeiten\.$/s;

/** La Schicht lisible d'un engagementId, lue dans les bedarfe de la saisie ; sinon « eine andere Schicht ». */
export function schichtName(id, bedarfe, segmentText) {
  const b = (Array.isArray(bedarfe) ? bedarfe : []).find((x) => x && x.engagementId === id);
  if (!b) return ANDERE_SCHICHT;
  const ort = b.baustelle == null ? "" : String(b.baustelle).trim();
  const zeit = b.segment ? segmentText(b.segment) : "";
  return [ort ? `Baustelle ${ort}` : "", zeit].filter(Boolean).join(" · ") || ANDERE_SCHICHT;
}

/** Le texte d'un grund pour l'écran. AUS : `g.text` (la même chaîne). AN : DOPPELT_EINGEPLANT et RESSOURCE_GETEILT sans id. */
export function grundOhneId(g, bedarfe, segmentText, an = dossierOhneIdAn) {
  if (!g || (g.code !== "DOPPELT_EINGEPLANT" && g.code !== "RESSOURCE_GETEILT") || !an()) return g ? g.text : g;
  const n = (id) => schichtName(id, bedarfe, segmentText);
  if (g.code === "DOPPELT_EINGEPLANT") {
    const m = DOPPELT.exec(String(g.text));
    return m ? `${m[1]} ist im Plan zur selben Zeit zweimal eingeteilt (${n(m[2])} und ${n(m[3])}). Nur eine Einteilung kann gelten.` : g.text;
  }
  const m = GETEILT.exec(String(g.text));
  return m ? `${m[1]} könnte ${m[2]} übernehmen, ist aber in der gemeinsamen Lösung bei ${m[3].split(", ").map(n).join(", ")} eingeteilt und kann nur an einer Stelle arbeiten.` : g.text;
}
