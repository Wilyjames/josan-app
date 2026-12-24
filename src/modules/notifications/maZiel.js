import { postfachZielMerken } from "../dateien/postfachZiel.js"; import { glockeSpringen } from "../maHeute/knoepfe1224.js";
import { glockenFaden } from "../chat/privatFaeden.js"; import { zustandNeuLesen } from "../../lib/leseFehler.js"; import { schalterAn } from "../../data/backendFlag.js";   // NUIT-1121 : notifications:ma_ziel_unterkunft_1121 (plus bas) ======================
//  05.11.2026 · Lot E5 — LE LIEN PROFOND D'UNE CLOCHE DU MITARBEITER OUVRE
//  TOUJOURS UN ONGLET QUI EXISTE.
//  L'app du salarié a six onglets dans sa barre (App.jsx, tabbar `ma-tabbar`) et deux écrans hors barre. Le clic de
//  la cloche faisait `setTab(z.tab)` tel quel : un `tab` inconnu (« lohn »,
//  « unbest », « assistent » ont déjà existé dans des avis, voir lohn/
//  repository.js l.749, durchfuehrung/repository.js l.417, assistent/
//  veille.js l.240) posait un écran VIDE ; un avis sans `tab` mais avec sa
//  semaine laissait l'homme sur l'onglet où il était. Ici : l'onglet s'il
//  existe, sinon le Plan pour un avis qui vise une Schicht, les Anträge pour
//  un avis qui vise un panneau ou une fenêtre, sinon « Heute ».
// ============================================================
// 07.11.2026 · hotfix rouges prod — la barre du bas de l'app MA (v22) : Heute, Plan, Stunden, Team (« chat »),
// Tank, Material. « tank » manquait : un avis de cloche vers le Tank retombait sur « Heute ». « antr » (Anträge)
// et « profil » ne sont plus dans la barre, mais restent des écrans (App.jsx `tab==="antr"` / `tab==="profil"`) :
// ils restent des cibles valables d'un lien profond.
export const MA_LEISTE = Object.freeze(["heute", "plan", "stunden", "chat", "tank", "material"]);
export const MA_TABS = Object.freeze([...MA_LEISTE, "antr", "profil"]);

export function maZielTab(z) {
  if (!z || typeof z !== "object") return null;
  if (z.tab && MA_TABS.includes(z.tab)) return z.tab;
  if (z.weekTag || (z.block != null && z.tag != null)) return "plan";
  if (z.bereich || z.modal) return "antr";
  if (z.team && typeof z.team === "object") return "chat"; if (z.view === "unterkunft" && schalterAn("notifications:ma_ziel_unterkunft_1121")) return "profil";   // 18.11 HF-GLOCKE-ZIEL : la cloche d'un groupe Team / d'Alle (sans « tab » avant 130000) → Team · NUIT-1121 : « Unterkunft zugewiesen / geändert / freigegeben » portent la forme de la Disposition ({ view }) ; le logement du Mitarbeiter est au Profil (« MEINE UNTERKUNFT »), « Heute » n'en montre rien. AUS : « heute », comme avant
  return "heute";
}

/** A5 (23.12) — le clic d'une cloche de message RELIT le fil qu'il ouvre. La cloche peut être là avant le message (temps réel coupé :
 *  le relevé passe toutes les 20 s) : le fil s'ouvrait alors sans le message annoncé. Les deux portes existent déjà ; rien n'est écrit. */
export function glockeNeuLesen(n, { zustand = zustandNeuLesen, abfragen = null } = {}) {
  postfachZielMerken(n && n.ziel); glockeSpringen(n);   /* 24.12 : le rappel du bureau ouvre le geste lui-même (zwilling:loest_alles_1224) */   // A5 : « Foto hinzugefügt » ouvre SA Baustelle, plus la première de la semaine
  if (n && (n.typ === "mitteilung" || String(n.id || "").startsWith("ma-nachricht:"))) return void zustand(["state:msgs"]);
  if (n && n.typ === "schicht_morgen_abend" && n.ziel && n.ziel.weekTag) return void zustand([`plan:week:${n.ziel.weekTag}`, "state:wa"]);   // MA-1 24.12 : la cloche du soir dit le plan du serveur, la page ouverte le relit
  const f = glockenFaden(n);
  if (f && abfragen) abfragen.invalidateQueries({ queryKey: ["chat", f.konvId] });
}

// 18.11 HF-GLOCKE-ZIEL : la cible de départ de Team (teamZiel.js, teamStartUnter) pour une cloche de groupe ou d'Alle —
// { gruppe: <id> } ouvre LE groupe, { alle: true } le fil Alle ; toute autre cloche : null (Team s'ouvre sur sa liste). Pur.
export function maTeamStart(z, n = null) {
  const f = glockenFaden(n); if (f) return f;   // A5 (23.12) : « Neue Nachricht » ouvre LE fil (avant : la liste de Team, la personne cherchait)
  if (n && n.typ === "mitteilung") return { dispo: true };   // « Neue Mitteilung » : le fil de la Disposition
  if (n && /^anschlag(_|$)/.test(String(n.typ || ""))) return { brett: true };   // A5 : « Neuer Aushang am Schwarzen Brett » ouvre le Brett, plus la liste
  const t = z && typeof z === "object" ? z.team : null;
  if (!t || typeof t !== "object") return null;
  if (t.art === "gruppe" && t.gruppeId) return { gruppe: String(t.gruppeId) };
  if (t.art === "alle") return { alle: true };
  return null;
}

// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°159) — LA CLOCHE UNTERKUNFT MÈNE AU BLOC « Unterkunft » DU PROFIL.
//  Sous notifications:ma_ziel_unterkunft_1121 (déjà « an » en prod), la cloche « Unterkunft zugewiesen / geändert /
//  freigegeben » ouvre l'onglet Profil — en haut de page : le Mitarbeiter cherchait son logement plus bas.
//  Ici, sous une clé NEUVE et AUS `notifications:ma_ziel_unterkunft_anker_1121` (exigée EN PLUS de la première,
//  pour que rien ne change au déploiement) : la cible porte l'ancre « mitarbeiter-unterkunft » (celle du bloc,
//  App.jsx et ProfilMaquette.jsx), et l'écran y défile — EN TÂCHE DE FOND, sans jamais bloquer le clic.
//  La cible est lue au clic (pas à l'envoi) : les cloches déjà en base en profitent, aucune ligne serveur ne change.
//  Fiche : docs/schalter/notifications-ma-ziel-unterkunft-anker-1121.md
// ============================================================
export const MA_UNTERKUNFT_ANKER = "mitarbeiter-unterkunft";
export const MA_ZIEL_ANKER_SCHALTER = "notifications:ma_ziel_unterkunft_anker_1121";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };

/** L'ancre où la cloche mène dans l'écran ouvert, ou null. Pur (hors lecture des clés). */
export function maZielAnker(z) {
  if (!z || typeof z !== "object" || z.view !== "unterkunft") return null;
  if (!an(MA_ZIEL_ANKER_SCHALTER) || !an("notifications:ma_ziel_unterkunft_1121")) return null;
  return typeof z.anker === "string" && /^[a-z0-9][a-z0-9.-]{0,79}$/.test(z.anker) ? z.anker : MA_UNTERKUNFT_ANKER;
}

/** Défile jusqu'à l'ancre quand l'écran l'a posée (quelques essais, ~2 s). Ne lève jamais, ne rend rien. */
export function maAnkerSpringen(anker, { doc = typeof document !== "undefined" ? document : null, versuche = 20, takt = 100 } = {}) {
  if (!anker || !doc || typeof doc.querySelector !== "function") return;
  let n = 0;
  const schritt = () => {
    try {
      const el = doc.querySelector(`[data-anker="${anker}"]`);
      if (el && typeof el.scrollIntoView === "function") { el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    } catch { return; }
    if (++n < versuche) setTimeout(schritt, takt);
  };
  setTimeout(schritt, 0);
}
