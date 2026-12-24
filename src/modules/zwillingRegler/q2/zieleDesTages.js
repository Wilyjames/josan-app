// ============================================================
//  Z1 · Q2 6.A3 (13.12.2026, clé zwilling:q2_konzept_1213) — « les objectifs du jour viennent de sa boucle ».
//
//  Le Tagesbericht de la personne montre, pour SON profil principal (drole), les objectifs de sa boucle
//  (profilRegelkreis, étape 4) qui sont en écart aujourd'hui et ses trois actions au plus, mesurés dans la file de
//  décisions déjà lue par la coque (le menueWelt → kompassFuerProfil). Rien n'est écrit tout seul : chaque action
//  peut passer dans « Geplant » par le geste déjà existant (geplantZusatz du TagEditor), comme une frappe.
//  Sans source, l'écran le dit : profil sans boucle → « kein Regelkreis » ; file non lue → « nicht gemessen ».
//  Pur : ni React, ni réseau, aucune donnée de paie, aucun motif.
// ============================================================
import { kompassFuerProfil } from "../../../lib/kompass.js";
import { regelkreisLesen } from "../../../lib/entscheidungen.js";
import { profilRegelkreis, regelnDesProfils } from "../etape4/profilRegelkreis.js";
import { themenAmTag } from "../../tagesbericht/logic.js";

const txt = (v) => String(v == null ? "" : v).replace(/[\r\n]+/g, " ").trim();

/** A2-TERRAIN 23.12.2026 : OÙ et QUAND, tels que la file les porte (« Baustelle · TT.MM. ») — sans eux, trois « Rechnung fehlt »
 *  se ressemblent et rien ne se fait. Jamais une personne, jamais un lieu deviné : "" quand la file ne le dit pas. */
export function ortVon(a) {
  const d = /^\d{4}-(\d{2})-(\d{2})/.exec(String((a && a.tag) || ""));
  return [txt(a && a.baustelle), d ? `${d[2]}.${d[1]}.` : ""].filter(Boolean).join(" · ");
}

/** La ligne de « Geplant » d'une action : son texte, le nombre de cas s'il dépasse un. */
export function zielZeile(a) {
  if (!a || !txt(a.text)) return "";
  const teile = [txt(a.text), txt(a.ort)].filter(Boolean);
  if (Number.isFinite(a.anzahl) && a.anzahl > 1) teile.push(`${a.anzahl} Fälle`);
  return teile.join(" · ");
}

/** La première tâche du jour (là où la ligne va) — `null` si le jour n'en a aucune. */
export function ersteThemaId(bericht, datum) {
  for (const g of themenAmTag(bericht, datum)) for (const t of g.themen || []) if (t && t.id) return t.id;
  return null;
}

/**
 * @param {{ drole:string, welt:object|null, bericht?:object|null, datum?:string, heute?:string, jetzt?:string }} p
 * @returns {{ stand:"kein_regelkreis" } | { stand:"nicht_gemessen", rolle } |
 *           { stand:"gemessen", rolle, ziele:[{id,text,faelle,stunden,geschaetzt}], offen:number, gesamt:number,
 *             aktionen:[{id,text,ort,anzahl,stunden,geschaetzt,zeile}], themaId:string|null, uebernehmbar:boolean }}
 */
export function zieleDesTages({ drole = "", welt = null, bericht = null, datum = "", heute = "", jetzt = "" } = {}) {
  let kompass;
  try { kompass = kompassFuerProfil(drole, welt, { jetzt }); } catch { kompass = { gelesen: false }; }
  // les règles que la file ne donne pas à ce profil sont lues à part (correctif « fremd » de l'étape 4) : jamais « erreicht » à tort
  let lesen = null;
  try { lesen = welt ? regelkreisLesen(drole, regelnDesProfils(drole), welt) : null; } catch { lesen = null; }
  const r = profilRegelkreis(drole, kompass, lesen);
  if (!r) return { stand: "kein_regelkreis" };
  if (!r.gelesen) return { stand: "nicht_gemessen", rolle: r.rolle };
  const messbar = r.ziele.filter((z) => z.stand === "abweichung" || z.stand === "erreicht");
  const ziele = r.ziele.filter((z) => z.stand === "abweichung")
    .map((z) => ({ id: z.id, text: z.text, faelle: z.faelle, stunden: z.stunden, geschaetzt: z.geschaetzt }));
  const ort = new Map((kompass.aufgaben || []).map((a) => [a.id, ortVon(a)]));
  const aktionen = r.aktionen.filter((a) => !a.nurSehen).map((a) => ({ id: a.id, text: a.text, ort: ort.get(a.id) || "", anzahl: a.anzahl, stunden: a.stunden, geschaetzt: a.geschaetzt }))
    .map((a) => ({ ...a, zeile: zielZeile(a) }))
    .filter((a) => a.zeile);
  const themaId = ersteThemaId(bericht, datum);
  const tagOk = /^\d{4}-\d{2}-\d{2}$/.test(String(datum)) && (!heute || String(datum) <= String(heute));
  return { stand: "gemessen", rolle: r.rolle, ziele, offen: ziele.length, gesamt: messbar.length, aktionen, themaId, uebernehmbar: !!(themaId && tagOk) };
}
