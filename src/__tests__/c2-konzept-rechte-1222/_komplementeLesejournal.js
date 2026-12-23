// ============================================================
//  C2-KONZEPT-RECHTE P2 (22.12.2026, concept:v2_lesejournal_1222) — LISTE FERMÉE des quatre compléments de legacy/App.jsx, mot
//  pour mot, sur des lignes existantes (aucune ligne ajoutée). Lue par ohneReiterEmoji (c2-reiter-emoji-1222/_komplemente.js,
//  choix (a) de COORD2) : les gardes des autres lots comparent le texte SANS eux à leur base. Les quatre ou aucun ; un mot changé
//  reste dans le texte, l'aide lève et la garde tombe.
// ============================================================
import { ohneMaTelefon } from "../ma-telefon-1223/_komplementeApp.js";   // MA-TELEFON 23.12 : ses cinq compléments nommés, retirés d'abord
export const LESEJOURNAL_APP = Object.freeze([
  ' import { useLesejournal, lesejournalAn } from "../lib/lesejournal1222.js";   /* C2-KONZEPT-RECHTE P2 : concept:v2_lesejournal_1222 (AUS : rien) */',
  'const Lesejournal1222=faul(()=>import("../modules/verlauf/components/Lesejournal1222.jsx"));',
  'useLesejournal(ortPfad,(props.account&&props.account.id)||"");',
  '{view==="verlauf"&&lesejournalAn()&&<Lesejournal1222 nav={NAVG} mitarbeiter={data&&data.stammdaten&&data.stammdaten.mitarbeiter} toast={props.toast}/>}',
]);
/** Le texte sans les quatre compléments ; hors App.jsx ou texte d'hier : inchangé ; incomplet ou doublé : lève. */
export function ohneLesejournal(text, pfad) {
  const t = ohneMaTelefon(text, pfad);
  if (!String(pfad || "").replace(/\\/g, "/").endsWith("src/legacy/App.jsx")) return t;
  const n = LESEJOURNAL_APP.map((k) => t.split(k).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu de concept:v2_lesejournal_1222 (${n.join(", ")})`);
  return LESEJOURNAL_APP.reduce((a, k) => a.replace(k, ""), t);
}
