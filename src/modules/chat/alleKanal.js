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

// ------------------------------------------------------------
//  11.11.2026 · rev-chat (revue en profondeur, collisions)
// ------------------------------------------------------------
/** L'id d'envoi appartient à UNE rédaction (texte + citation). Le serveur est
 *  idempotent par id (`on conflict do nothing`) : rejouer le MÊME texte sous le
 *  même id ne poste qu'une ligne ; mais un texte CORRIGÉ après un échec dont la
 *  réponse seule s'était perdue partait sous l'ancien id, le serveur gardait
 *  l'ancien texte et l'écran vidait la saisie — la correction disparaissait
 *  sans un mot. Texte ou citation changés = nouvelle rédaction = nouvel id. */
export function entwurfFuer(alt, text, zitatId = null, neueId = neueAlleId) {
  const z = zitatId || null;
  if (alt && alt.id && alt.text === text && (alt.zitat || null) === z) return alt;
  return { id: neueId(), text, zitat: z };
}

/** Le repère de la relecture légère : le `ts` le plus récent du fil lu. */
export function alleSeit(antwort) {
  let max = null;
  for (const n of (antwort && Array.isArray(antwort.nachrichten) ? antwort.nachrichten : [])) {
    const t = n && (n.ts || n.am);
    if (t && (max === null || Date.parse(t) > Date.parse(max))) max = t;
  }
  return max;
}

/** Mêle ce que `team_alle_lesen(p_seit)` rend (les messages PLUS RÉCENTS que le
 *  repère, et les compteurs) au fil déjà lu : un id connu est remplacé, un id
 *  neuf s'ajoute, l'ordre reste celui du serveur (`ts`). `null` = le serveur
 *  dit « plus membre » : le fil se retire. */
export function alleDeltaMischen(antwort, delta) {
  if (delta == null) return null;
  if (!delta || typeof delta !== "object" || !Array.isArray(delta.nachrichten)) return antwort;
  if (!antwort || !Array.isArray(antwort.nachrichten)) return delta;
  const neu = new Map(delta.nachrichten.map((n) => [n.id, n]));
  const liste = antwort.nachrichten.map((n) => (neu.has(n.id) ? neu.get(n.id) : n));
  const bekannt = new Set(antwort.nachrichten.map((n) => n.id));
  for (const n of delta.nachrichten) if (!bekannt.has(n.id)) liste.push(n);
  const zeit = (n) => Date.parse(n.ts || n.am || "") || 0;
  const sortiert = liste.map((n, i) => [n, i]).sort((a, b) => zeit(a[0]) - zeit(b[0]) || a[1] - b[1]).map((x) => x[0]);
  return { ...antwort, nachrichten: sortiert, zaehler: delta.zaehler || antwort.zaehler };
}
