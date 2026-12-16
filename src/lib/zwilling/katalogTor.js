// ============================================================
//  ADAPT JUMEAU 16.12 — LA porte du catalogue des Abläufe pour tout le jumeau numérique (clé concept:jumeau_ablaeufe_1216,
//  livrée AUS). Fiche : docs/schalter/concept-jumeau-ablaeufe-1216.md. Inventaire : docs/adapt-jumeau-1216/INVENTAIRE.md.
//  Le modèle est `quellenFuer` du Planspiel (planspiel1215/host/quellenLeser.js), étendu à chaque lecteur du jumeau :
//  un lecteur ne lit plus profilVerteilungV2.json lui-même, il demande `katalogFuer()`.
//   · AUS (clé absente, « aus », autre valeur, carte illisible) : l'ancien catalogue (profilVerteilungV2.json, v2-1207),
//     le MÊME objet qu'avant, et aucun signal de plus → chaque lecteur rend l'app d'hier, à l'octet.
//   · AN : le catalogue tiré du code (ablaeufeV2_1216.gen.json, session ABL) ; et si concept:signale_v2_1216 est aussi
//     « an », les signaux de la source unique (signale1216/signalPlan.js, session SIGNALE). Rien n'est recopié ici :
//     les deux fichiers restent ceux de leurs sessions.
//  Règle de la Chefin : le responsable d'un pas est un PROFIL, jamais une personne. `jedes` (droit de tout le bureau) n'est
//  distribué à aucun Mein Zwilling ; les pas de paie (`lohn`, nicht_anwendbar) restent des titres, comptés à part.
//  Pur : aucun React, aucune I/O, aucune lecture serveur ; ne lève jamais.
// ============================================================
import V2 from "../../modules/tagesbericht/profilVerteilungV2.json";
import V2_1216 from "../../modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json";
import { schalterAn } from "../schalterKarte.js";
import { SIGNALE_V2_SCHALTER, signaleFuerProfil, planspielPlan } from "../../modules/signale1216/signalPlan.js";

export const JUMEAU_SCHALTER = "concept:jumeau_ablaeufe_1216";
/** Les profils qui ne reçoivent rien dans un Mein Zwilling : `jedes` (chacun pour soi) et `lohn` (titre seul). */
export const NICHT_VERTEILT = Object.freeze(["jedes", "lohn"]);

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const zahl = (n) => (Number.isFinite(Number(n)) ? Number(n) : 0);
const schluessel = (a, nr) => `${txt(a)}#${zahl(nr)}`;

/** `an` : une porte `(clé) => bool` (défaut : schalterAn de la carte read_from) ou une carte `{ clé: "an" }`. */
function leser(an) {
  if (typeof an === "function") return an;
  if (an && typeof an === "object") return (k) => an[k] === "an";
  return schalterAn;
}

/** La clé du jumeau. Seule la valeur exacte « an » allume ; toute erreur = AUS. */
export function jumeauAn(an = schalterAn) {
  try { return leser(an)(JUMEAU_SCHALTER) === true; } catch { return false; }
}
/** Les signaux SIGNALE dans le jumeau : les deux clés « an » (concept:jumeau_ablaeufe_1216 ET concept:signale_v2_1216). */
export function jumeauSignaleAn(an = schalterAn) {
  try { return jumeauAn(an) && leser(an)(SIGNALE_V2_SCHALTER) === true; } catch { return false; }
}

/**
 * Le catalogue que voit le jumeau. AUS : { an: false, quelle: "v2", verteilung: <profilVerteilungV2.json, même objet> }.
 * AN : { an: true, quelle: "v2-1216", verteilung: <ablaeufeV2_1216.gen.json>, signaleAn }.
 */
export function katalogFuer(an = schalterAn) {
  const ein = jumeauAn(an);
  if (!ein) return { an: false, quelle: "v2", version: V2 && V2.version, verteilung: V2, signaleAn: false };
  return { an: true, quelle: "v2-1216", version: V2_1216 && V2_1216.version, verteilung: V2_1216, signaleAn: jumeauSignaleAn(an) };
}

// ---- la table normalisée (une par catalogue, construite une fois) -------------------------------------------------------
//  Forme commune aux deux catalogues : "ablauf#nr" → { ablauf_id, ablauf, nr, titel, profile: [{ profil, teil }], auch, quelle }
//  v2-1207 : `profil` ou `teile` (plusieurs profils) ; nicht_anwendbar → à la personne qui porte la fonction ce jour.
//  v2-1216 : UN profil par Schritt (`auch` = peut aussi, jamais distribué) ; `jedes` et `lohn` ne vont à aucun profil.
const TABELLEN = new WeakMap();
export function katalogTabelle(verteilung) {
  const kat = verteilung && typeof verteilung === "object" ? verteilung : V2;
  if (TABELLEN.has(kat)) return TABELLEN.get(kat);
  const ablaufName = new Map(liste(kat.ablaeufe).map((a) => [txt(a.id), txt(a.name) || txt(a.id)]));
  const schritte = new Map();
  const neu = kat === V2_1216 || zahl(kat.format) >= 1;
  const ueberFunktion = neu ? { lohn: 0, vier_augen: 0, sonst: 0, jedes: 0, gesamt: 0 } : { lohn: 0, vier_augen: 0, sonst: 0, gesamt: 0 };   // v2-1207 : la forme d'hier, à l'octet
  for (const a of liste(kat.ablaeufe)) {
    for (const s of liste(a && a.schritte)) {
      let profile;
      if (typeof s.profil === "string" && s.profil) profile = NICHT_VERTEILT.includes(s.profil) && neu ? [] : [{ profil: s.profil, teil: null }];
      else profile = liste(s.teile).filter((t) => t && t.profil).map((t) => ({ profil: t.profil, teil: txt(t.titel) || null }));
      const quelle = neu ? (profile.length ? "v2-1216" : s.profil === "jedes" ? "jedes" : "funktion") : "v2";
      schritte.set(schluessel(a.id, s.nr), { ablauf_id: txt(a.id), ablauf: ablaufName.get(txt(a.id)), nr: zahl(s.nr), titel: txt(s.titel), profile,
        auch: liste(s.auch).filter((p) => typeof p === "string"), frist_werktage: s.frist_werktage, frist_std: s.frist_std, quelle });
      if (neu && !profile.length) { const g = s.profil === "jedes" ? "jedes" : "lohn"; ueberFunktion[g] += 1; ueberFunktion.gesamt += 1; }
    }
  }
  for (const e of liste(kat.nicht_anwendbar)) {
    const k = schluessel(e.ablauf_id, e.nr);
    if (schritte.has(k)) continue;
    schritte.set(k, { ablauf_id: txt(e.ablauf_id), ablauf: ablaufName.get(txt(e.ablauf_id)) || txt(e.ablauf_id), nr: zahl(e.nr), titel: txt(e.titel), profile: [], auch: [], quelle: "funktion" });
    const g = txt(e.grund);
    ueberFunktion[g === "lohn" || g === "vier_augen" ? g : "sonst"] += 1; ueberFunktion.gesamt += 1;
  }
  const t = { schritte, ueberFunktion, neu };
  TABELLEN.set(kat, t);
  return t;
}

/** Les profils d'un compte (drole + droles), dédoublonnés, dans l'ordre reçu. */
export function kontoProfile(drole, droles) {
  const alle = [drole, ...liste(droles)].map(txt).filter(Boolean);
  return [...new Set(alle)];
}

/**
 * Les signaux que le jumeau montre à un profil. AUS (ou signaux SIGNALE éteints) : null — le lecteur garde sa source
 * d'hier. AN : la liste de la source unique (1er palier, canal, moment) ; Lohn : [].
 */
export function signaleFuer(profil, an = schalterAn) {
  try {
    if (!jumeauSignaleAn(an)) return null;
    return signaleFuerProfil(txt(profil), { [SIGNALE_V2_SCHALTER]: "an" }) || [];
  } catch { return null; }
}

// La correspondance ancien pas → nouveau : src/lib/zwilling/entsprechung1216.gen.json (node scripts/adapt-jumeau-1216/entsprechung.mjs),
// lue par le banc « fonctions » et par les lots suivants (Regler, Netz) ; aucun écran ne la charge au lot 1 (pas d'asset de plus).

// ---- Regler (lot 3) : les étapes d'un Ablauf du NOUVEAU catalogue, dans la forme unique de katalog.js (katalogSchritte) -------
//  Additif : katalog.js n'appelle ceci que pour un id qu'il ne connaît pas (un id de l'ancien catalogue garde ses données,
//  garde-fous compris). AUS : [] — la réponse d'hier pour un id inconnu. AN : chaque Schritt devient
//  { seite: "modell", ablauf, nr, funktion: null, profil, auch, frist, ende: null, aktion, endSignal, schutz, kette: null, … } ;
//  garde-fou « paie » pour un pas de paie (profil lohn ou nicht_anwendbar) → aktion « vorbereiten » (plafonné, comme hier) ;
//  `jedes` : aucun garde-fou, porté par chacun. Jamais d'aktion automatique sur la paie.
const NEU_NACH_ID = new Map(liste(V2_1216 && V2_1216.ablaeufe).map((a) => [txt(a.id), a]));
const NEU_LOHN = new Set(liste(V2_1216 && V2_1216.nicht_anwendbar).map((e) => schluessel(e.ablauf_id, e.nr)));
const NEU_LOHN_JE = new Map();   // ablaufId → les pas de paie (titre seul) que `schritte` ne contient pas
for (const e of liste(V2_1216 && V2_1216.nicht_anwendbar)) { const k = txt(e.ablauf_id); if (!NEU_LOHN_JE.has(k)) NEU_LOHN_JE.set(k, []); NEU_LOHN_JE.get(k).push({ nr: zahl(e.nr), titel: txt(e.titel), profil: "lohn" }); }
export function jumeauKatalogSchritte(id, an = schalterAn) {
  try {
    if (!jumeauAn(an)) return [];
    const a = NEU_NACH_ID.get(txt(id));
    if (!a) return [];
    const da = new Set(liste(a.schritte).map((s) => zahl(s.nr)));
    const st = [...liste(a.schritte), ...liste(NEU_LOHN_JE.get(txt(a.id))).filter((x) => !da.has(x.nr))].sort((x, y) => zahl(x.nr) - zahl(y.nr));
    const letzte = st.length ? zahl(st[st.length - 1].nr) : 0;
    return st.map((s) => {
      const paie = s.profil === "lohn" || NEU_LOHN.has(schluessel(a.id, s.nr));
      const schutz = paie ? ["paie"] : [];
      return Object.freeze({ seite: "modell", ablauf: txt(a.id), nr: zahl(s.nr), funktion: null, profil: s.profil, auch: liste(s.auch),
        frist: Number.isFinite(s.frist_werktage) ? s.frist_werktage : null, frist_std: Number.isFinite(s.frist_std) ? s.frist_std : null,
        ende: null, aktion: paie ? "vorbereiten" : "weitergeben", endSignal: zahl(s.nr) === letzte ? `ende:${a.id}` : `schritt:${a.id}#${zahl(s.nr) + 1}`,
        schutz: Object.freeze(schutz), kette: null, ketteSchritt: null, bedingung: null, zu: null, quelle: "v2-1216" });
    });
  } catch { return []; }
}

// ---- Planspiel : la source des signaux (constat PLANSPIEL-INHALT, 16.12) ------------------------------------------------
//  concept:signale_v2_1216 « an » : le plan de SIGNALE (planspielPlan) ; sinon : AUCUN plan → le lecteur des signaux garde
//  ses ancres d'hier (le plan v2). Jamais `undefined` (le catalogue tiré du code n'a pas de `signale` : FORMAT.md).
//  Rend l'objet à étaler dans les quellen du lecteur : { signalPlan } ou {}.
export function signalPlanFuer(karte) {
  try {
    if (karte && typeof karte === "object" && karte[SIGNALE_V2_SCHALTER] === "an") return { signalPlan: planspielPlan() };
  } catch { /* plan illisible : le plan d'hier */ }
  return {};
}
