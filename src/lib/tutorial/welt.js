// ============================================================
//  TUTORIAL · LE MONDE D'EXERCICE. (Wortlaut 346 et 347 ; concept, section 4.)
//
//  LE FAIT. Le Tutorial ne touche jamais aux vraies données. Il ne fabrique
//  pas un second monde : il entre dans le mode de démonstration que l'app
//  porte déjà (`josan_demo`, mémoire de l'appareil, aucune écriture vers le
//  serveur), et il laisse à côté un ORDRE de mission, lu après le
//  rechargement : quel profil, quel chapitre, et d'où l'on venait.
//
//  Chaque chapitre part d'un rechargement, donc d'un monde neuf : le geste
//  d'un chapitre (une Schicht confirmée, un document signé) ne reste pas pour
//  le suivant, et un chapitre se rejoue autant de fois qu'on veut.
//
//  Ce fichier ne touche ni l'écran ni `location` : le stockage de session lui
//  est INJECTÉ, et c'est l'hôte qui recharge.
// ============================================================
const txt = (v) => String(v == null ? "" : v).trim();

export const DEMO_KEY = "josan_demo";
export const AUFTRAG_KEY = "josan_tutorial";
export const ANGEBOTEN_KEY = "josan:tutorial:angeboten";
export const PROFIL_MITARBEITER = "mitarbeiter";

/** D'où l'on est entré : du vrai monde (« echt » : la sortie le rend), ou
 *  d'une démonstration déjà ouverte (« demo » : la sortie y laisse). */
export const HERKUNFT = Object.freeze(["echt", "demo"]);

/**
 *  L'ordre de mission. `null` quand il n'y en a pas, ou quand il ne se lit
 *  pas : dans les deux cas l'app démarre comme d'habitude, et rien ne s'ouvre.
 */
export function auftragLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  try {
    const roh = speicher.getItem(AUFTRAG_KEY);
    if (!roh) return null;
    const o = JSON.parse(roh);
    if (!o || typeof o !== "object" || !txt(o.profil)) return null;
    return { profil: txt(o.profil), kapitel: txt(o.kapitel) || null, von: o.von === "demo" ? "demo" : "echt" };
  } catch { return null; }
}

/**
 *  Pose l'ordre et lève la démonstration. Rend `true` si les deux sont écrits :
 *  l'hôte ne recharge QUE dans ce cas (un stockage refusé, et l'on rechargerait
 *  dans le vrai monde en croyant s'exercer).
 */
export function auftragSetzen(speicher, { profil, kapitel = null, von = "echt" } = {}) {
  if (!speicher || typeof speicher.setItem !== "function" || !txt(profil)) return false;
  try {
    speicher.setItem(AUFTRAG_KEY, JSON.stringify({ profil: txt(profil), kapitel: txt(kapitel) || null, von: von === "demo" ? "demo" : "echt" }));
    speicher.setItem(DEMO_KEY, "1");
    return speicher.getItem(DEMO_KEY) === "1" && !!auftragLesen(speicher);
  } catch { return false; }
}

/**
 *  Quitte le Tutorial. Venu du vrai monde, la démonstration tombe avec
 *  l'ordre ; venu d'une démonstration, elle reste. Rend ce qu'il faut faire :
 *  « neu_laden » ou « bleiben ».
 */
export function auftragBeenden(speicher) {
  const a = auftragLesen(speicher);
  try {
    if (speicher && typeof speicher.removeItem === "function") {
      speicher.removeItem(AUFTRAG_KEY);
      if (!a || a.von === "echt") speicher.removeItem(DEMO_KEY);
    }
  } catch { /* le rechargement dira la vérité */ }
  return !a || a.von === "echt" ? "neu_laden" : "bleiben";
}

/**
 *  Sous quel rôle de démonstration un profil s'exerce. Un profil de bureau
 *  garde le sien ; un Mitarbeiter joue le Mitarbeiter d'exemple de la
 *  démonstration, jamais son propre nom (ses vraies Schichten n'y sont pas).
 *  Rend la valeur que `applyDemoRole` attend, ou `null` si la démonstration
 *  n'a aucun Mitarbeiter.
 */
export function demoRolle(profil, mitarbeiter, { bevorzugt = "Dorian Hellmann" } = {}) {
  const p = txt(profil);
  if (!p) return null;
  if (p !== PROFIL_MITARBEITER) return "d:" + p;
  const liste = Array.isArray(mitarbeiter) ? mitarbeiter.filter((m) => m && txt(m.name)) : [];
  if (!liste.length) return null;
  const m = liste.find((x) => x.name === bevorzugt) || liste.find((x) => x.setupOk) || liste[0];
  return "m:" + m.name;
}

/** Le profil d'une session : le métier de bureau, ou « mitarbeiter ». */
export function profilVon(session) {
  if (!session) return null;
  if (session.role === "ma") return PROFIL_MITARBEITER;
  return txt(session.drole) || null;
}

/**
 *  L'ancre qui ouvre la vue d'un chapitre : l'onglet du Mitarbeiter, ou
 *  l'entrée du menu. Les deux existent déjà, et les recettes d'écran les
 *  emploient : le Tutorial ouvre une vue comme une personne l'ouvre.
 */
export function sichtAnker(profil, sicht) {
  const s = txt(sicht);
  if (!s) return null;
  return (txt(profil) === PROFIL_MITARBEITER ? "ma-tab-" : "menue-eintrag-") + s;
}

/**
 *  L'invitation de la première fois (concept, 2.2) : une seule fois par
 *  appareil. `null` quand le stockage ne se lit pas : on n'invite pas à
 *  l'aveugle, sinon la feuille reviendrait à chaque ouverture.
 */
export function schonAngeboten(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  try { return speicher.getItem(ANGEBOTEN_KEY) === "1"; } catch { return null; }
}
export function angebotenMerken(speicher) {
  try { speicher.setItem(ANGEBOTEN_KEY, "1"); return true; } catch { return false; }
}
