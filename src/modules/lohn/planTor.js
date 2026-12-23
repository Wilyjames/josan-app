// ============================================================
//  A5 · 23.12.2026 (relecture d'A6) — UNE SEMAINE D'UN MOIS D'AVANT N'EST PAS LUE : ON DEMANDE, ON NE BLOQUE PAS.
//  Le Brutto porte l'AZK-Geld et l'Ausgleich des mois passés ; la semaine qui manque peut donc le fausser. Mais une semaine
//  abîmée ne se lira jamais : un verrou fermerait tous les mois suivants. Le geste pose donc une question claire, et le
//  « oui » laisse une trace au Verlauf (qui, quel geste, quelle semaine). Aucun montant n'est calculé ici.
// ============================================================
import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";
import { logEreignis, verlaufAkteur, akteurPerson } from "../../lib/verlauf.js";

/** `kw` vide et `fehlt` faux : rien à demander. Rend `true` quand le geste peut partir. */
export async function planFrueherTor({ fehlt = false, kw = "", monat = "", geste = "", fragen = frage } = {}) {
  if (!fehlt) return true;
  const ja = await fragen({
    titel: tt("Eine frühere Woche ist nicht geladen"),
    text: `${geste}${kw ? ` · ${tt("es fehlt")} ${kw}` : ""}`,
    details: tt("AZK-Geld und Ausgleich dieses Monats können deshalb falsch sein. Am sichersten: abbrechen, die Seite neu laden und noch einmal versuchen. Wenn du weitermachst, steht das mit deinem Namen im Verlauf."),
    okLabel: tt("Trotzdem weitermachen"), gefahr: true,
  });
  if (!ja) return false;
  try { await logEreignis({ domaene: "lohn", aktion: "lohn_trotz_fehlender_woche", akteur: akteurPerson(verlaufAkteur()) || null, ref: monat, details: { geste, wochen: kw || null } }); }
  catch (e) { console.warn("[lohn] Verlauf", e); }
  return true;
}
