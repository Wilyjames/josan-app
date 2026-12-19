// ============================================================
//  V2 · ÉCRANS · zweiter/zweiterStand.js (A32, audit DOSSIER K1 « second responsable sans écran » ; concept 17.1 L6
//  l. 1307 « Un second responsable retrouve le dossier », 11.3). PUR : les réponses serveur sont PASSÉES ; aucune
//  lecture, aucune horloge, aucun React, aucune paie.
//   · Droit de l'écran : role_permissions (hatRecht), `ansicht.entscheidungen` (menu « Entscheidungen ») — jamais un
//     nom de rôle écrit dans le code. Le serveur juge en plus (zwilling_regler_garde, 42501 hors Büro).
//   · Comptes proposés : les comptes du Büro que lit zwilling_buero_offen_lesen (profil « lohn » jamais rendu) ; illisible
//     → null = « nicht gelesen », aucune liste devinée.
// ============================================================
import { zweiterText, zweiterAn } from "../../dossier/zweiter.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";   // A60 : le même acteur que verlauf.js (qui y pose son lecteur), sans rechte.js ni fixProfileSicht1216 (ils tirent la paie par roles.js)
import { dossierZeile } from "../ausfuehrung/stand.js";

export const ZWEITER_RECHT = "ansicht.entscheidungen";
/** Tous les profils du compte : l'union `droles`, à défaut `drole` — la règle de fixProfileSicht1216.meineProfile, sans son
 *  import. `ich` : banc ; absent → l'acteur courant. */
export function meineProfile(ich = undefined) {
  try {
    const a = ich !== undefined ? ich : verlaufAkteur();
    if (!a) return [];
    const l = Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : [];
    return [...new Set(l.map(String).filter(Boolean))];
  } catch { return []; }
}

/** La porte de l'écran : clé (avec le dossier stocké) ET le droit role_permissions d'un des profils du compte.
 *  A60 : le lecteur du droit est INJECTÉ par l'hôte (`recht(name, profile)` = lib/rechte.js hatRecht, puis la porte appTor) ;
 *  ce fichier ne tire plus la paie. Clé AUS → faux sans rien lire d'autre ; aucun profil, ou pas de lecteur → faux. */
export function zweiterSichtbar({ karte = undefined, ich = undefined, recht = undefined } = {}) {
  if (!zweiterAn(karte)) return false;
  const profile = meineProfile(ich);
  if (!profile.length || typeof recht !== "function") return false;
  try { return recht(ZWEITER_RECHT, profile) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Les comptes du Büro, une fois chacun, triés par nom (puis id). Réponse illisible → null (« nicht gelesen »). */
export function kandidaten(antwort) {
  if (!antwort || typeof antwort !== "object" || antwort.fehler || !Array.isArray(antwort.profile)) return null;
  const m = new Map();
  for (const p of antwort.profile) {
    if (!p || txt(p.profil) === "lohn" || !Array.isArray(p.konten)) continue;
    for (const k of p.konten) {
      const id = txt(k && k.id);
      if (!id || m.has(id)) continue;
      m.set(id, Object.freeze({ id, name: txt(k.name) && txt(k.name) !== "—" ? txt(k.name) : "Büro-Konto" }));
    }
  }
  return Object.freeze([...m.values()].sort((a, b) => a.name.localeCompare(b.name, "de") || a.id.localeCompare(b.id)));
}

/** La ligne d'un dossier de `zwilling_entscheidungen_meine` : objet, mon rôle, le second (nommé par la liste, jamais deviné),
 *  et qui peut être proposé (ni le premier responsable ni la personne qui a décidé : refus 22023 du serveur, 550000 + 570000). */
export function zweiterZeile(d, konten = null) {
  const z = dossierZeile(d);
  const namen = new Map((konten || []).map((k) => [k.id, k.name]));
  const zweiter = txt(d && d.zweiter);
  const ausschluss = new Set([txt(d && d.erstellt_von), txt(d && d.entschieden_von)].filter(Boolean));
  const ich = d && d.rolle === "zweiter" ? "zweiter" : "erster";
  return Object.freeze({
    id: z.id,
    objekt: z.objekt,
    rolle: ich,
    rolleText: ich === "zweiter" ? "Sie tragen die zweite Verantwortung" : "Sie tragen die erste Verantwortung",
    zweiteText: zweiterText(zweiter ? { zweiter } : null, zweiter ? namen.get(zweiter) || null : null),
    zweiter: zweiter || null,
    kannBenennen: ich === "erster" && !!d && d.phase !== "verworfen",
    auswahl: konten ? Object.freeze(konten.filter((k) => !ausschluss.has(k.id))) : null,
  });
}

/** Le refus du serveur ou du client, en allemand ; jamais un code brut. */
export function fehlerText(r) {
  if (!r) return "Nicht gespeichert — bitte erneut versuchen.";
  if (r.fehler && typeof r.fehler === "string") return r.fehler;
  if (r.grund === "nicht_buero" || r.code === "42501") return "Nur die verantwortliche Person oder die Leitung";
  if (r.code === "22023") return "Nicht möglich: Dossier verworfen oder Person ungültig";
  if (r.code === "55000" || r.grund === "aus") return "Zweite Verantwortung ist ausgeschaltet";
  return "Nicht gespeichert — bitte erneut versuchen.";
}
