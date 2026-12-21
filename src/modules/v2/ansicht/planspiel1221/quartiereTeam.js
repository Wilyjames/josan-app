// ============================================================
//  L7 P-V2-QUARTIERE-TEAM · 21.12.2026 (compte 3, ordre n°138, carte K-PLANSPIEL-CARTE §3.2, §7.2, §7.6, §7.8) — sous la vue
//  « Quartiere » du Planspiel (bouton de l'en-tête de la ville, montage E5), le bloc « Team, Posten, Ressourcen ». Ce fichier est
//  dans v2/ansicht pour que l'hôte du Planspiel ne lise la V2 que par un écran (bancs v2/zeit V2_HOSTS et lot6-konvergenz) :
//   ① Neue Baustelle : la carte EXISTANTE NeueBaustelleKarte (v2/ansicht/teamEcran1219, montée telle quelle : équipe choisie,
//      date imposée ou négociable, équipe complète oui/non, nuits par personne) — §3.2 essais 2 et 3, §7.2 ;
//   ② Posten nach vertraglicher Priorität : le moteur EXISTANT postenNachPrioritaet (v2/modell/auftrag.js, lot 21) sur les
//      postes de la semaine que l'app a déjà calculée (lauf) — §7.6 ;
//   ③ Bett, Material, Fahrzeug je Schicht et le contrôle du double retrait : les verdicts que le calcul de la semaine a déjà
//      rendus (gesamtPruefen : bett, material, fahrzeug), leurs CODES seulement, dits par les mots des moteurs — §7.8.
//  Clé planspiel:v2_quartiere_team_1221, livrée AUS (absente, illisible, ≠ « an ») : `quartiereTeamDazu` rend l'entrée LUI-MÊME
//  (même objet), la vue n'ajoute rien, le morceau n'est jamais chargé — la ville à l'octet.
//  PUR (ce fichier) : aucune lecture réseau, aucune écriture ; ce qui n'est pas lu → « nicht gelesen », jamais 0.
//  JAMAIS de nom de personne ici : les postes sont des fonctions, les Schichten des jours et des Baustellen.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { planspielPraeferenzenAn, praeferenzenModell } from "./praeferenzen.js";   // L14 P-V2-PRAEFERENZEN 1221 (clé planspiel:v2_praeferenzen_1221 AUS : rien)
import { postenNachPrioritaet, PRIORITAET_NICHT_HINTERLEGT } from "../../modell/auftrag.js";
import { vertragPrioritaetAn, V2_VERTRAG_PRIORITAET } from "../../modell/schalter.js";
import { BETT_TEXT } from "../../ressourcen/betten.js";
import { MAT_TEXT } from "../../ressourcen/material.js";
import { FZ_TEXT } from "../../ressourcen/fahrzeug.js";
import { berlinTeile } from "../../kern/zeit.js";
import { funktionText } from "../szenarienEcht/modell.js";   // la fonction lisible des écrans V2 réels (« 100 SI »)

/** La clé (même littéral que la porte de l'hôte, planspiel1215/host/quartiereTeamTor1221.jsx ; banc : égalité). */
export const QUARTIERE_TEAM_SCHALTER = "planspiel:v2_quartiere_team_1221";
export function quartiereTeamAn(an = schalterAn) {
  try { return an(QUARTIERE_TEAM_SCHALTER) === true; } catch { return false; }
}
export const NG = "nicht gelesen";
export { V2_VERTRAG_PRIORITAET, PRIORITAET_NICHT_HINTERLEGT };

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (x) => (Array.isArray(x) ? x : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Le double retrait (concept 7.8) : même bien pris deux fois — un bett, un article, un véhicule. Code du moteur → son mot. */
export const DOPPELT = Object.freeze({
  BETT_DOPPELT: BETT_TEXT.DOPPELT, BETT_ZWEI_HAEUSER: BETT_TEXT.ZWEI_HAEUSER,
  MAT_DOPPELT: MAT_TEXT.DOPPELT, FZ_ALLE_VERGEBEN: FZ_TEXT.ALLE_VERGEBEN,
});
/** Les trois ressources, dans l'ordre de l'écran ; `k` = la clé du domaine dans gesamtPruefen. */
export const RESSOURCEN = Object.freeze([
  { k: "bett", wort: "Bett", ansichten: ["unterkunft"] },
  { k: "material", wort: "Material", ansichten: ["material", "matverfolgung"] },
  { k: "fahrzeug", wort: "Fahrzeug", ansichten: ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzereignis", "fzwartung", "fzfahrten"] },
]);
export const ZUSTAND_WORT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const darf = (rechte, ansichten) => Array.isArray(rechte) && ansichten.some((a) => rechte.includes(a));

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
function schichtText(seg, baustelle) {
  if (!seg || !Number.isInteger(seg.von) || !Number.isInteger(seg.bis)) return `${NG} · ${txt(baustelle) || "Baustelle"}`;
  const a = berlinTeile(seg.von), b = berlinTeile(seg.bis);
  const [y, m, d] = a.tag.split("-");
  const wt = WT[new Date(Date.UTC(+y, +m - 1, +d)).getUTCDay()];
  return `${wt} ${d}.${m}.${y}, ${a.uhr}–${b.uhr} · ${txt(baustelle) || "Baustelle"}`;
}

/**
 * Le calcul de la semaine de la ville, comme host/montagen.js#quartiereLesen (même choix de semaine ; lauf est en cache dans l'app :
 * aucun calcul de plus quand Quartiere vient de l'ouvrir). null = rien lu.
 */
export function laufDerWoche({ stand, laufen, montag = null, woche = null, heute = null } = {}) {
  try {
    let s = typeof stand === "function" ? stand() : null;
    if (s && woche) { const w = Array.isArray(s.weeks) && typeof montag === "function" ? s.weeks.find((x) => montag(x) === woche) : null; s = w ? { ...s, week: w } : null; }
    return s && typeof laufen === "function" ? laufen(s, { heute: heute || "" }) : null;
  } catch { return null; }
}

/** ② Les postes de la semaine, par priorité contractuelle (clé du moteur AUS → { aus: clé }). Les Aufträge : aucun lecteur dans l'app → chaque poste « nicht hinterlegt ». */
export function postenModell(lauf, { rechte = null, an = vertragPrioritaetAn } = {}) {
  let k = false; try { k = an() === true; } catch { k = false; }
  if (!k) return { aus: V2_VERTRAG_PRIORITAET };
  if (!darf(rechte, ["plan"])) return { verweigert: true };
  const a = istObj(lauf) && istObj(lauf.a) ? lauf.a : null;
  const bedarfe = a && istObj(a.eingabe) && Array.isArray(a.eingabe.bedarfe) ? a.eingabe.bedarfe : null;
  if (!bedarfe) return { gelesen: false, text: `Wochenplan: ${NG}` };
  const von = txt(lauf.von), bis = txt(lauf.bis);
  const woche = bedarfe.filter((b) => { try { const t = berlinTeile(b.segment.von).tag; return !von || (t >= von && t <= bis); } catch { return false; } });
  const p = postenNachPrioritaet(woche, null);
  const schicht = new Map(woche.map((b) => [txt(b.engagementId), schichtText(b.segment, b.baustelle)]));
  return { gelesen: true, text: p.text, quelle: p.quelle, gesamt: p.gesamt, ohnePrioritaet: p.ohnePrioritaet, auftraege: NG,
    posten: p.posten.map((x) => ({ schicht: schicht.get(txt(x.engagementId)) || NG, posten: `${funktionText(x.funktion)} · Platz ${x.nr}`,   // jamais l'identifiant du poste
      prioritaet: Number.isInteger(x.prioritaet) ? x.prioritaet : null, text: txt(x.text), art: x.artText || "Art unbekannt" })) };
}

/** ③ Bett, Material, Fahrzeug je Schicht de la semaine, et le double retrait ; un domaine sans droit : « nicht freigegeben ». */
export function ressourcenModell(lauf, { rechte = null } = {}) {
  const a = istObj(lauf) && istObj(lauf.a) ? lauf.a : null, g = istObj(lauf) && istObj(lauf.g) ? lauf.g : null;
  if (!a || !g) return { gelesen: false, text: `Wochenrechnung: ${NG}` };
  const pruef = istObj(lauf.pruef) ? lauf.pruef : {};
  const je = new Map(liste(g.jeEngagement).map((e) => [e.engagementId, e]));
  const frei = Object.fromEntries(RESSOURCEN.map((R) => [R.k, darf(rechte, R.ansichten)]));
  const zeilen = [], doppelt = [];
  for (const e of liste(a.welt && a.welt.engagements)) {
    const v = je.get(e.engagementId) || null, p = pruef[e.engagementId] || {}, titel = schichtText(e.segment, e.baustelle);
    const felder = RESSOURCEN.map((R) => {
      if (!frei[R.k]) return { k: R.k, wort: R.wort, text: "nicht freigegeben" };
      if (!(p[R.k] && p[R.k].geprueft)) return { k: R.k, wort: R.wort, text: `nicht geprüft (${txt(p[R.k] && p[R.k].grund) || NG})` };
      const d = v && v.domaene ? v.domaene[R.k] : null;
      if (!d) return { k: R.k, wort: R.wort, text: NG };
      for (const gr of liste(d.gruende)) if (DOPPELT[gr.code]) doppelt.push({ schicht: titel, wort: R.wort, text: DOPPELT[gr.code] });
      return { k: R.k, wort: R.wort, zustand: d.zustand, text: ZUSTAND_WORT[d.zustand] || NG };
    });
    zeilen.push({ id: txt(e.engagementId), titel, tag: (() => { try { return berlinTeile(e.segment.von).tag; } catch { return ""; } })(), felder });
  }
  zeilen.sort((x, y) => `${x.tag}${x.titel}`.localeCompare(`${y.tag}${y.titel}`));
  return { gelesen: true, zeilen, doppelt, frei };
}

/** Ce que la couche passe à la vue : AUS → l'entrée elle-même (même objet). */
export function quartiereTeamDazu(eintrag, { an = schalterAn, lauf = null, rechte = null } = {}) {
  if (!quartiereTeamAn(an) || !eintrag || eintrag.art !== "innen" || !istObj(eintrag.modell)) return eintrag;
  let praef = false; try { praef = planspielPraeferenzenAn(an); } catch { praef = false; }   // L14 1221 : ④ Vorlieben (AUS : le modèle d'hier, mêmes clés)
  return { ...eintrag, modell: { ...eintrag.modell, team1221: { posten: postenModell(lauf, { rechte }), ressourcen: ressourcenModell(lauf, { rechte }), ...(praef ? { praeferenzen: praeferenzenModell(lauf, { rechte }) } : {}) } } };
}
