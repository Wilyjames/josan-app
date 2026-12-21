// ============================================================
//  L14 P-V2-PRAEFERENZEN · 21.12.2026 (compte 3, ordre n°138, carte K-PLANSPIEL-CARTE §7.3) — les VORLIEBEN du bureau dans le
//  Planspiel, sous « Quartiere » (bloc « Team, Posten, Ressourcen » du lot L7) : lire, ajouter, retirer une préférence
//  (Fahrzeug, Material, Büro), que le solveur V2 n'utilise QUE pour départager deux solutions équivalentes (lot 22,
//  concept:v2_praeferenzen_1220 ; décision du Chef 20.12 21:22Z : jamais une contrainte, sans saisie aucun effet).
//  PUR (ce fichier) : la liste lue (RPC v2_praeferenzen_lesen, lot 22) et l'état déjà chargé de l'app entrent, des lignes
//  d'affichage sortent ; les écritures passent par les RPC EXISTANTES du lot 22 (v2_praeferenz_setzen, v2_praeferenz_loeschen),
//  appelées par la vue, jamais ici. CORRECTIF K-PS-QUART2 : ces appels sont BLOQUÉS (garde V2_HOSTS : aucune porte ; garde
//  planspiel-1215 H4 ③ : aucune fonction serveur hors relevé 6346443653 depuis le Planspiel) — la vue dit « Hier nicht verfügbar. » ;
//  les fonctions PURES ci-dessous restent (bancs), prêtes si une voie est ouverte.
//  Projekt : refusé dans le Planspiel (Projekte reste manuel, décision du Chef) — ni proposé à la saisie, ni lu pour l'affichage
//  au-delà de la phrase du moteur (« Projekt: ohne Wirkung … »).
//  Clé planspiel:v2_praeferenzen_1221 (AUS par défaut) : AUS, le modèle des Quartiere est celui d'hier et la partie jamais rendue.
//  CORRECTIF K-PS-QUART2 (21.12, garde zeit V2_HOSTS, liste INCHANGÉE — COORD2 n°146) : HORS de src/modules/v2, n'importe RIEN
//  de la V2. Les mots et la normalisation du lot 22 (ziel/praeferenzenSaisie1220.js : PRAEF_TEXT, PRAEF_REGEL,
//  PROJEKT_OHNE_WIRKUNG, praeferenzenNormal ; szenario/praeferenzen1220.js : la clé) sont RECOPIÉS ici ; le banc praeferenzen-1221
//  tient l'égalité mot pour mot et sortie pour sortie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

/** Copies du lot 22 (banc : égalité avec v2/ziel/praeferenzenSaisie1220.js et v2/szenario/praeferenzen1220.js). */
export const V2_PRAEFERENZEN = "concept:v2_praeferenzen_1220";
export const PRAEF_ARTEN = Object.freeze(["fahrzeug", "material", "projekt", "buero"]);
export const PRAEF_TEXT = Object.freeze({ fahrzeug: "Fahrzeug", material: "Material", projekt: "Projekt", buero: "Büro" });
export const PRAEF_REGEL = "Nur bei sonst gleichwertigen Varianten (gleiche Pflichten, gleicher Umfang, gleiche Reserve, gleiche Kosten, gleiche Änderungen): mehr erfasste Vorlieben zuerst. Eine Vorliebe ist nie eine Pflicht.";
export const PROJEKT_OHNE_WIRKUNG = "Projekt: ohne Wirkung (keine Zuteilung trägt ein Los; Projekte manuell)";
/** Vrai seulement si la clé du lot 22 dit « an » (carte passée, sinon la carte read_from déjà lue). Ne lève jamais. */
export function praeferenzenAn(karte) {
  try {
    if (karte && typeof karte === "object") return karte[V2_PRAEFERENZEN] === "an";
    return schalterAn(V2_PRAEFERENZEN) === true;
  } catch { return false; }
}
/** Les préférences lisibles, figées ; une ligne invalide est ignorée (jamais devinée). */
export function praeferenzenNormal(liste) {
  const out = [];
  const gesehen = new Set();
  for (const p of Array.isArray(liste) ? liste : []) {
    if (!p || typeof p !== "object") continue;
    const art = txt(p.art), ressourceId = txt(p.ressourceId ?? p.ressource_id);
    if (!PRAEF_ARTEN.includes(art) || !ressourceId) continue;
    const engagementId = txt(p.engagementId ?? p.engagement_id) || null, baustelle = txt(p.baustelle) || null;
    const k = `${art}|${ressourceId}|${engagementId || ""}|${klein(baustelle)}`;
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    out.push(Object.freeze({ art, ressourceId, engagementId, baustelle }));
  }
  return Object.freeze(out);
}

export const PRAEFERENZEN_SCHALTER = "planspiel:v2_praeferenzen_1221";
export const LESEN_RPC = "v2_praeferenzen_lesen";
export const SETZEN_RPC = "v2_praeferenz_setzen", LOESCHEN_RPC = "v2_praeferenz_loeschen";
/** Les sortes proposées à la saisie dans le Planspiel : Projekt est REFUSÉ (domaine manuel). */
export const PLANSPIEL_ARTEN = Object.freeze(["fahrzeug", "material", "buero"]);
export const ART_WORT = Object.freeze({ fahrzeug: PRAEF_TEXT.fahrzeug, material: PRAEF_TEXT.material, buero: "Büro (Person für einen Posten)" });
export const NG = "nicht gelesen";
export const MAX_KANDIDATEN = 12;

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (x) => (Array.isArray(x) ? x : []);
const klein = (v) => txt(v).toLowerCase();

export function planspielPraeferenzenAn(an = schalterAn) {
  try { return an(PRAEFERENZEN_SCHALTER) === true; } catch { return false; }
}

/**
 * Les ressources de la semaine, par sorte, avec l'id QUE LE SOLVEUR PORTE (lauf.a.welt.fahrzeug.fahrzeuge, lauf.a.welt.material.artikel,
 * lauf.a.eingabe.ressourcen) : une préférence saisie ici vise exactement ce que le départage compare. null = non lues (jamais inventées).
 */
export function kandidatenAusLauf(lauf) {
  const a = lauf && typeof lauf === "object" && lauf.a && typeof lauf.a === "object" ? lauf.a : {};
  const w = a.welt && typeof a.welt === "object" ? a.welt : {};
  const fz = w.fahrzeug && Array.isArray(w.fahrzeug.fahrzeuge) ? w.fahrzeug.fahrzeuge : null;
  const mat = w.material && Array.isArray(w.material.artikel) ? w.material.artikel : null;
  const pers = a.eingabe && Array.isArray(a.eingabe.ressourcen) ? a.eingabe.ressourcen.filter((r) => r && !["fahrzeug", "artikel", "bett"].includes(txt(r.typ))) : null;
  const eig = (x, k) => (x && x.eigenschaften && typeof x.eigenschaften === "object" ? txt(x.eigenschaften[k]) : "");
  const je = (l, name) => (l ? [...new Map(l.filter((x) => x && txt(x.id)).map((x) => [txt(x.id), { id: txt(x.id), name: name(x) || txt(x.id) }])).values()].sort((x, y) => x.name.localeCompare(y.name, "de")) : null);
  return {
    fahrzeug: je(fz, (x) => eig(x, "kennzeichen") || txt(x.name)),
    material: je(mat, (x) => txt(x.name)),
    buero: je(pers, (x) => txt(x.name) || eig(x, "name")),
  };
}

/** Les noms des personnes (Büro) depuis la Stammdaten déjà chargée (stand.sd.mitarbeiter) ; sans elle : l'identifiant, jamais un nom inventé. */
export function mitNamen(kandidaten, stand) {
  const k = kandidaten && typeof kandidaten === "object" ? kandidaten : {};
  const ma = stand && stand.sd && Array.isArray(stand.sd.mitarbeiter) ? stand.sd.mitarbeiter : null;
  if (!ma || !Array.isArray(k.buero)) return k;
  const n = new Map(ma.filter((x) => x && txt(x.id) && txt(x.name)).map((x) => [txt(x.id), txt(x.name)]));
  return { ...k, buero: k.buero.map((x) => (n.has(x.id) ? { ...x, name: n.get(x.id) } : x)).sort((x, y) => x.name.localeCompare(y.name, "de")) };
}

/** Filtre de recherche (texte libre) : au plus MAX_KANDIDATEN ; `mehr` = combien restent cachés. */
export function kandidatenFiltern(l, suche = "") {
  if (!Array.isArray(l)) return { liste: null, mehr: 0 };
  const q = klein(suche);
  const treffer = q ? l.filter((x) => klein(x.name).includes(q)) : l;
  return { liste: treffer.slice(0, MAX_KANDIDATEN), mehr: Math.max(0, treffer.length - MAX_KANDIDATEN) };
}

/** Les Baustellen de la semaine (portée facultative) : noms des Schichten déjà calculées ; null = non lues. */
export function baustellenAusLauf(lauf) {
  const b = lauf && lauf.a && lauf.a.eingabe && Array.isArray(lauf.a.eingabe.bedarfe) ? lauf.a.eingabe.bedarfe : null;
  if (!b) return null;
  return [...new Set(b.map((x) => txt(x && x.baustelle)).filter(Boolean))].sort((x, y) => x.localeCompare(y, "de"));
}

/**
 * Les préférences lues → lignes d'affichage. `roh` : la réponse de la RPC (null = non lue) ; `kandidaten` : kandidatenAusStand.
 * → { gelesen:false } | { gelesen:true, zeilen:[{ id, art, wort, ressource, bereich, regel }], projektOhneWirkung }
 */
export function praeferenzenZeilen(roh, kandidaten = {}) {
  if (!Array.isArray(roh)) return { gelesen: false, text: `Vorlieben: ${NG}` };
  const namen = (art, id) => { const l = kandidaten && Array.isArray(kandidaten[art]) ? kandidaten[art] : null; const k = l ? l.find((x) => x.id === id) : null; return k ? k.name : `${ART_WORT[art] || "Ressource"} (Name ${NG})`; };
  const ids = new Map(roh.filter((r) => r && typeof r === "object").map((r) => [`${txt(r.art)}|${txt(r.ressource_id ?? r.ressourceId)}|${txt(r.engagement_id ?? r.engagementId)}|${klein(r.baustelle)}`, r.id]));
  const norm = praeferenzenNormal(roh);
  const zeilen = norm.filter((p) => p.art !== "projekt").map((p) => ({
    id: ids.get(`${p.art}|${p.ressourceId}|${p.engagementId || ""}|${klein(p.baustelle)}`) ?? null,
    art: p.art, wort: ART_WORT[p.art], ressource: namen(p.art, p.ressourceId),
    bereich: p.engagementId ? "für einen Einsatz" : p.baustelle ? `für die Baustelle ${p.baustelle}` : "überall",
  }));
  return { gelesen: true, zeilen, projektOhneWirkung: norm.some((p) => p.art === "projekt") ? PROJEKT_OHNE_WIRKUNG : null };
}

/** Le texte allemand d'une erreur de RPC (code PostgREST/Postgres) ; jamais le message brut du serveur. */
export function fehlerText(code) {
  const c = txt(code);
  if (c === "55000") return "Nicht gespeichert: der Schalter concept:v2_praeferenzen_1220 ist auf dem Server aus.";
  if (c === "42501") return "Nicht gespeichert: dein Profil darf den Wochenplan nicht ändern.";
  if (c === "PGRST202" || c === "42883") return "Nicht gespeichert: die Server-Funktion fehlt (Migration nicht gelesen).";
  if (c === "22023") return "Nicht gespeichert: die Angabe ist ungültig.";
  if (c === "ohne_client") return "Nicht gespeichert: keine Verbindung zur App.";
  return "Nicht gespeichert: der Server hat abgelehnt.";
}

/** Le modèle de la partie ④ (porté par modell.team1221.praeferenzen) : sans droit Plan → { verweigert } ; sinon les candidats et les Baustellen de la semaine. */
export function praeferenzenModell(lauf, { rechte = null } = {}) {
  if (!Array.isArray(rechte) || !rechte.includes("plan")) return { verweigert: true };
  return { kandidaten: kandidatenAusLauf(lauf), baustellen: baustellenAusLauf(lauf) };
}

/** Les paramètres de v2_praeferenz_setzen (lot 22) ; null si la saisie est incomplète ou Projekt. */
export function setzenParameter({ art, ressourceId, baustelle = null } = {}) {
  if (!PLANSPIEL_ARTEN.includes(art) || !txt(ressourceId)) return null;
  return { p_art: art, p_ressource_id: txt(ressourceId), p_engagement_id: null, p_baustelle: txt(baustelle) || null };
}
