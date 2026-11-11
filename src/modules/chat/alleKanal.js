// ============================================================
//  07.11.2026 · LOT team-alle-offen (B.k2) — LE FIL « ALLE MITARBEITER »
//  À L'ÉCRAN, OUVERT EN ÉCRITURE À TOUS (décision de l'Inhaber du 07.11,
//  relayée B37/B38 : « dans le canal Alle Mitarbeiter, tout le monde peut
//  écrire, bureau comme terrain »).
//
//  OÙ LE DROIT SE DÉCIDE — lu avant d'écrire une ligne :
//   · serveur : `team_alle_mitglied` (20261108202200, posée en prod) — tout
//     compte actif, role disposition OU mitarbeiter, hors compte de test, lit
//     et écrit (`team_alle_senden`). Rien à ouvrir : aucune migration ;
//   · roles.js / role_permissions : AUCUN domaine ni recht « alle ». Les
//     thèmes (ROLE_TOPICS) et la matrice (SCHREIB_BEREICHE) parlent de
//     state:msgs et des domaines métier, pas de ce fil ;
//   · écran : le fil n'avait AUCUN écran. Le bouton « 📢 An ALLE »
//     (App.jsx, MsgsView `broadcast`) est AUTRE CHOSE : il écrit un message
//     PAR salarié dans state:msgs, gardé par `allTopics` (les profils qui
//     lisent les six thèmes : master, chefin, teamleiter). Il reste tel quel.
//
//  CE FICHIER EST PUR : il ne fait qu'assembler ce que le serveur rend. Le
//  serveur juge ; l'écran ne promet que ce que le serveur tiendra :
//   · membre = `team_alle_lesen` rend un objet ; null = pas membre → rien ;
//   · écrire = membre ET pas en « Nur-Ansicht » (viewAs : on n'écrit jamais
//     au nom d'un autre) ;
//   · AUCUNE diffusion : ce fil n'écrit qu'une ligne, dans ce fil.
// ============================================================

/** Le bandeau du fil : « N Dispo · M Baustelle · alle sehen alles ». */
export function alleKanalKopf(zaehler, tt = (s) => s) {
  const z = zaehler && typeof zaehler === "object" ? zaehler : {};
  const n = (x) => (Number.isFinite(Number(x)) && Number(x) >= 0 ? Number(x) : 0);
  return `${n(z.dispo)} ${tt("Dispo")} · ${n(z.baustelle)} ${tt("Baustelle")} · ${tt("alle sehen alles")}`;
}

/** Ce que l'écran a le droit de proposer, d'après la réponse du serveur. */
export function alleKanalZustand(antwort, { nurLesen = false } = {}) {
  const mitglied = !!(antwort && typeof antwort === "object" && Array.isArray(antwort.nachrichten));
  return {
    mitglied,
    darfLesen: mitglied,
    darfSchreiben: mitglied && !nurLesen,
    nachrichten: mitglied ? antwort.nachrichten : [],
    zaehler: mitglied ? antwort.zaehler || null : null,
  };
}

/** Le texte tel que le serveur l'accepte (1 à 2000 signes), ou null. */
export function alleKanalText(roh) {
  const t = String(roh == null ? "" : roh).trim();
  return t.length >= 1 && t.length <= 2000 ? t : null;
}

/** Un id d'envoi : le serveur est idempotent PAR id, donc un double clic sur
 *  le même brouillon ne poste qu'une ligne. Le même id se garde tant que le
 *  texte n'est pas parti. */
export function neueAlleId(zufall = Math.random, jetzt = Date.now) {
  return `alle_${jetzt().toString(36)}_${Math.floor(zufall() * 1e9).toString(36)}`;
}

/** Le geste « Senden », sans écran : il n'appelle le serveur que si l'écran
 *  avait le droit de le proposer, et UNE seule fois, dans CE fil. */
export async function alleSendenSchritt({ server, zustand, text, id }) {
  if (!zustand || !zustand.darfSchreiben) return { gesendet: false, grund: zustand && zustand.mitglied ? "nur_lesen" : "kein_mitglied" };
  const t = alleKanalText(text);
  if (!t) return { gesendet: false, grund: String(text == null ? "" : text).trim().length > 2000 ? "zu_lang" : "text" };   // P087-F3 : trop long ≠ vide
  const r = await server.alleSenden(id, t);
  return { gesendet: true, antwort: r || null };
}
