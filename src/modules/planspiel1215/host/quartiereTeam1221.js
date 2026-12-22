// ============================================================
//  L7 P-V2-QUARTIERE-TEAM · 21.12.2026 (compte 3, ordre n°138, carte §3.2, §7.2, §7.6, §7.8) — sous la vue « Quartiere » du
//  Planspiel, le bloc « Team, Posten, Ressourcen ».
//  CORRECTIF K-PS-QUART2 (21.12, garde zeit V2_HOSTS, liste INCHANGÉE — COORD2 n°146) : ce fichier est HORS de src/modules/v2 et
//  n'importe RIEN de la V2. Il ne calcule rien de neuf : il lit le calcul de la semaine que l'app a déjà fait, rendu par le
//  lecteur des Quartiere de host/innenMotor.jsx (MONTAGE_LESER.quartiere : appStand et echt.lauf, ses cibles V2 inscrites).
//   ③ §7.8 Bett, Material, Fahrzeug je Schicht et le double retrait : FAISABLE (les verdicts de gesamtPruefen, leurs CODES) ;
//   ① §3.2 / §7.2 (carte Neue Baustelle) et ② §7.6 (postenNachPrioritaet) : BLOQUÉ — aucun hôte inscrit ne les expose ;
//      le bloc dit « Hier nicht verfügbar. ».
//  Clé planspiel:v2_quartiere_team_1221, livrée AUS (absente, illisible, ≠ « an ») : `quartiereTeamDazu` rend l'entrée ELLE-MÊME
//  (même objet), la vue n'ajoute rien — la ville à l'octet.
//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS → teamEcran1219/
//  NeueBaustelleKarte.jsx et modell/auftrag.js (postenNachPrioritaet). Clé fix:planspiel_l7_ecrans_v2_1221 (livrée AUS, pas de
//  ligne dans plan.js) : AUS = rien de changé (même objet, aucun module V2 chargé) ; AN = team1221.v2 porte le calcul déjà lu
//  (lauf, état de la semaine, droits de la ville) et le bloc monte ① la carte Neue Baustelle (§3.2, §7.2) et ② les postes par
//  priorité contractuelle (§7.6), modules chargés par ecransV2Laden() (import() dynamique, seulement sous la clé).
//  PUR : aucune lecture réseau, aucune écriture ; ce qui n'est pas lu → « nicht gelesen », jamais 0. JAMAIS de nom de personne.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { berlinTeile } from "../../../lib/dates.js";
import { planspielPraeferenzenAn, praeferenzenModell } from "./praeferenzen1221.js";   // L14 P-V2-PRAEFERENZEN 1221 (clé planspiel:v2_praeferenzen_1221 AUS : rien)
import { mitGrund } from "./ressourceGrund1222.js";

export const QUARTIERE_TEAM_SCHALTER = "planspiel:v2_quartiere_team_1221";
export function quartiereTeamAn(an = schalterAn) {
  try { return an(QUARTIERE_TEAM_SCHALTER) === true; } catch { return false; }
}
export const NG = "nicht gelesen";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (x) => (Array.isArray(x) ? x : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Le double retrait (concept 7.8) : code du moteur → son mot. Les MÊMES textes que les moteurs (v2/ressourcen : BETT_TEXT,
 *  MAT_TEXT, FZ_TEXT) — recopiés, car ce fichier n'importe pas la V2 ; le banc quartiere-team-1221 tient l'égalité mot pour mot. */
export const DOPPELT = Object.freeze({
  BETT_DOPPELT: "Dasselbe Bett ist in derselben Nacht zweimal belegt",
  BETT_ZWEI_HAEUSER: "Dieselbe Person ist in derselben Nacht in zwei Häusern eingetragen",
  MAT_DOPPELT: "Mehrere Zeilen für denselben Artikel — Absicht bitte bestätigen",
  FZ_ALLE_VERGEBEN: "Alle zulässigen Fahrzeuge sind schon vergeben",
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
const zwei = (n) => String(n).padStart(2, "0");
/** Minute epoch → { tag: "JJJJ-MM-TT", uhr: "HH:MM" } en Europe/Berlin (lib/dates.js, hors V2) ; null si illisible. */
function berlinMinute(min) {
  const t = Number.isInteger(min) ? berlinTeile(new Date(min * 60000)) : null;
  return t ? { tag: `${t.jahr}-${zwei(t.monat)}-${zwei(t.tag)}`, uhr: `${zwei(t.stunde)}:${zwei(t.minute)}` } : null;
}
function schichtText(seg, baustelle) {
  const a = seg ? berlinMinute(seg.von) : null, b = seg ? berlinMinute(seg.bis) : null;
  if (!a || !b) return `${NG} · ${txt(baustelle) || "Baustelle"}`;
  const [y, m, d] = a.tag.split("-");
  const wt = WT[new Date(Date.UTC(+y, +m - 1, +d)).getUTCDay()];
  return `${wt} ${d}.${m}.${y}, ${a.uhr}–${b.uhr} · ${txt(baustelle) || "Baustelle"}`;
}

/**
 * Le calcul de la semaine de la ville, comme host/montagen.js#quartiereLesen (même choix de semaine ; lauf est en cache dans l'app :
 * aucun calcul de plus quand Quartiere vient de l'ouvrir). `stand` / `laufen` / `montag` : ceux du lecteur des Quartiere. null = rien lu.
 */
let letzterStand = null;
export function laufDerWoche({ stand, laufen, montag = null, woche = null, heute = null } = {}) {
  try {
    let s = typeof stand === "function" ? stand() : null;
    if (s && woche) { const w = Array.isArray(s.weeks) && typeof montag === "function" ? s.weeks.find((x) => montag(x) === woche) : null; s = w ? { ...s, week: w } : null; }
    if (ecransV2An()) letzterStand = s;   // HÔTES (clé fix AN seulement) : l'état de la semaine, pour la carte Neue Baustelle
    return s && typeof laufen === "function" ? laufen(s, { heute: heute || "" }) : null;
  } catch { return null; }
}

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : la clé des écrans V2 du bloc. AUS = rien chargé. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l7_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge la carte et le moteur des postes (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = Promise.all([import("../../v2/ansicht/teamEcran1219/NeueBaustelleKarte.jsx"), import("../../v2/modell/auftrag.js")])
      .then(([k, a]) => (ecransV2 = { NeueBaustelleKarte: k.default, postenNachPrioritaet: a.postenNachPrioritaet }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les modules déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;

/** Les clés que les écrans montés lisent déjà ailleurs, lues ici par leur littéral (leurs modules schalter ne sont pas des cibles). */
export const V2_VERTRAG_PRIORITAET = "concept:v2_vertrag_prioritaet_1220";
export const TEAM_ECRAN = "concept:v2_team_ecran_1219", TEAM_UNTERKUNFT = "concept:v2_team_unterkunft_1219";
const sicher = (an, k) => { try { return an(k) === true; } catch { return false; } };

/** Le lecteur des droits que la carte attend ({ darf }), tiré des vues que le profil de la ville a déjà (ansichtenVon). */
export function leserAusRechten(rechte) {
  const r = Array.isArray(rechte) ? rechte : null;
  if (!r) return null;
  return { gelesen: true, darf: { plan: r.includes("plan"), antraege: r.includes("antraege"), unterkunft: r.includes("unterkunft") } };
}

/** ② Les postes de la semaine, par priorité contractuelle (moteur postenNachPrioritaet, `M` = ecransV2Laden()). Clé du moteur AUS →
 *  { aus: clé } ; sans droit Plan → { verweigert } ; Aufträge : aucun lecteur dans l'app → chaque poste « nicht hinterlegt ». */
export function postenModell(lauf, { rechte = null, an = schalterAn, M = ecransV2 } = {}) {
  if (!sicher(an, V2_VERTRAG_PRIORITAET)) return { aus: V2_VERTRAG_PRIORITAET };
  if (!darf(rechte, ["plan"])) return { verweigert: true };
  const a = istObj(lauf) && istObj(lauf.a) ? lauf.a : null;
  const bedarfe = a && istObj(a.eingabe) && Array.isArray(a.eingabe.bedarfe) ? a.eingabe.bedarfe : null;
  if (!bedarfe || !M || typeof M.postenNachPrioritaet !== "function") return { gelesen: false, text: `Wochenplan: ${NG}` };
  const von = txt(lauf.von), bis = txt(lauf.bis);
  const woche = bedarfe.filter((b) => { const t = b && b.segment ? berlinMinute(b.segment.von) : null; return !!t && (!von || (t.tag >= von && t.tag <= bis)); });
  const p = M.postenNachPrioritaet(woche, null);
  const schicht = new Map(woche.map((b) => [txt(b.engagementId), schichtText(b.segment, b.baustelle)]));
  return { gelesen: true, text: p.text, quelle: p.quelle, gesamt: p.gesamt, ohnePrioritaet: p.ohnePrioritaet, auftraege: NG,
    posten: liste(p.posten).map((x) => ({ schicht: schicht.get(txt(x.engagementId)) || NG, posten: `${txt(x.funktion) || "Funktion"} · Platz ${x.nr}`,   // jamais l'identifiant du poste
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
      return mitGrund({ k: R.k, wort: R.wort, zustand: d.zustand, text: ZUSTAND_WORT[d.zustand] || NG }, d);   // AU-6.18 : planspiel:ressource_grund_1222 (AUS : le même champ)
    });
    const b = e.segment ? berlinMinute(e.segment.von) : null;
    zeilen.push({ id: txt(e.engagementId), titel, tag: b ? b.tag : "", felder });
  }
  zeilen.sort((x, y) => `${x.tag}${x.titel}`.localeCompare(`${y.tag}${y.titel}`));
  return { gelesen: true, zeilen, doppelt, frei };
}

/** Ce que la couche passe à la vue : AUS → l'entrée elle-même (même objet). */
export function quartiereTeamDazu(eintrag, { an = schalterAn, lauf = null, rechte = null } = {}) {
  if (!quartiereTeamAn(an) || !eintrag || eintrag.art !== "innen" || !istObj(eintrag.modell)) return eintrag;
  let praef = false; try { praef = planspielPraeferenzenAn(an); } catch { praef = false; }   // L14 1221 : ④ Vorlieben (AUS : le modèle d'hier, mêmes clés)
  let v2 = false; try { v2 = ecransV2An(an); } catch { v2 = false; }   // HÔTES 1221 (AUS : rien de plus, même modèle)
  return { ...eintrag, modell: { ...eintrag.modell, team1221: { ressourcen: ressourcenModell(lauf, { rechte }), ...(praef ? { praeferenzen: praeferenzenModell(lauf, { rechte }) } : {}),
    ...(v2 ? { v2: { lauf, rechte, stand: letzterStand, teamAn: sicher(an, TEAM_ECRAN) && sicher(an, TEAM_UNTERKUNFT), postenAn: sicher(an, V2_VERTRAG_PRIORITAET) } } : {}) } } };
}
