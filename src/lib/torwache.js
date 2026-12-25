// ============================================================
//  LA GARDE DE LA PORTE — le droit d'écrire, jugé DEVANT le magasin.
//
//  POURQUOI CE FICHIER EXISTE (17.09.2026, ordre de Proprietaire : « GATE SWEEP ·
//  REPOSITORY-TORE doit être corrigé et tout vert »). Le balayage du bloc BF
//  a posé la même question à 477 portes — « un refus de droit est-il écrit
//  avant le magasin ? » — et 267 ont répondu non. Pas par négligence : la
//  maison a une matrice des droits (lib/roles.js, SCHREIB_BEREICHE), des
//  écrans qui la lisent, et une poignée de portes qui la lisent aussi
//  (`planRechtFehler`, `rollenSperre`, `lnEntscheider`). Ce qui manquait,
//  c'est que la garde soit à la PORTE plutôt que dans chaque geste : une
//  vérification recopiée 267 fois s'oublie à la 268e — et la 268e est
//  toujours celle qu'on ajoute le vendredi soir.
//
//  CE QU'ELLE JUGE, ET AVEC QUOI. L'ACTEUR DE SESSION (lib/verlauf.js,
//  `setVerlaufAkteur`, posé au login et à chaque changement de profil) porte
//  son `drole` — le CODE de la matrice, ajouté le 10.09 précisément pour
//  qu'« une garde de repository puisse lire QUI pousse la porte ». La garde
//  demande à `darfSchreiben(bereich, drole, schreibRechteAktuell())`, donc à
//  la matrice ET à la surcharge réglée dans les Stammdaten. Rien n'est
//  recopié ici : une seconde liste de droits finit toujours par diverger.
//
//  HORS SESSION, ELLE SE TAIT. Pas de `drole` — un banc, un semis, un
//  Mitarbeiter (qui n'a pas de profil Dispo), un rejeu serveur — et la garde
//  rend `null`. C'est EXACTEMENT la règle que `planRechtFehler` applique
//  depuis le 10.09 (`if (!drole) return null`), et c'est ce qui fait qu'ajouter
//  cette garde ne retire rien à personne : celui qui pouvait écrire hier
//  écrit encore aujourd'hui. Ce qui change, c'est qu'un profil Dispo qui n'a
//  RIEN à faire dans un domaine n'y écrit plus — par l'écran, par un chemin
//  d'écran périmé ou par le réseau, la porte est la même.
//
//  LE REFUS SE TRACE, ET N'ATTEND PAS. `zugriffVerweigert` dé-doublonne à la
//  minute et ne lève jamais ; on ne l'attend pas, comme `rechteDienst.fehler`
//  (S59) : un refus ne doit pas se faire attendre pour être refusé.
//
//  CE QU'ELLE NE JUGE PAS. Les CASCADES — une porte appelée par une autre
//  porte, qui a déjà jugé le droit de l'homme (retrait d'un Mitarbeiter,
//  archivage d'un mois clos, cloche envoyée par un module). Les juger deux
//  fois, avec le domaine du SECOND module, casserait une chaîne parfaitement
//  légitime : la Verwaltung qui retire un homme n'est pas « du Fuhrpark », et
//  pourtant c'est elle qui rend la voiture. Elles se déclarent `ohneWache`,
//  avec leur motif, et le balayage VÉRIFIE l'appel (le fichier appelant doit
//  exister et contenir l'appel) — une tolérance invérifiable est refusée.
// ============================================================
import { darfSchreiben, schreibRechteAktuell, DROLE_LABEL, SCHREIB_BEREICHE, istProfil } from "./roles.js";
import { verlaufAkteur, zugriffVerweigert } from "./verlauf.js"; import { tt } from "../i18n.js"; import { pontFrueh } from "./vernetzung/pontHoerer.js"; // (même ligne : les lignes 68-93 sont citées par LAUF-4, voir la note en fin de fichier)

/** La garde d'un repository : rend le message de refus, ou `null`.
 *
 *  @param bereich  le domaine de la matrice (roles.js, SCHREIB_BEREICHE)
 *  @param ohneWache  les portes CASCADE (appelées par une autre porte, qui a
 *             déjà jugé le droit) et les portes SYSTÈME (migration, mise à
 *             niveau, rapprochement) qui tournent au démarrage pour tout le
 *             monde. Le balayage du bloc BF les VÉRIFIE : l'appel doit exister
 *             dans un autre fichier de code, ou le nom doit être celui d'un
 *             geste système — sinon la tolérance tombe et la porte redevient
 *             rouge.
 *  @param je  le domaine particulier de certaines portes du même magasin
 *             (`{ zielSpeichern: "ziele" }`) — un repository n'a pas toujours
 *             un seul métier.
 */
export function torWache(bereich, { ohneWache = [], je = null, auch = null } = {}) {   // `auch` (24.12.2026) : { porte: () => boolean }, un droit PROPRE à cette porte qui vaut à la place du domaine
  const ausnahmen = new Set(ohneWache);
  return Object.assign(function wache(porte) {
    if (ausnahmen.has(porte)) return null;
    const b = (je && je[porte]) || bereich;
    const a = verlaufAkteur();
    const drole = a && a.drole ? String(a.drole).trim() : "";
    if (!drole) return null;                       // hors session : rien à juger
    // ET « mitarbeiter » N'EST PAS UN PROFIL. La session d'un homme porte
    // `drole: "mitarbeiter"` — un mot qui ne figure dans AUCUN domaine de la
    // matrice : le juger reviendrait à lui refuser de déposer son propre
    // Nachweis, de rendre son matériel ou de confirmer sa Schicht (mesuré :
    // huit bancs LN rouges d'un coup). La matrice ne parle QUE des profils de
    // la Disposition ; devant tout autre mot, la garde se tait — c'est déjà
    // mot pour mot ce que fait `rollenSperre` (anschlaege/repository.js:61).
    if (!istProfil(drole)) return null;
    if (darfSchreiben(b, drole, schreibRechteAktuell()) || (auch && typeof auch[porte] === "function" && auch[porte]() === true)) return null;
    const label = (SCHREIB_BEREICHE[b] && SCHREIB_BEREICHE[b].label) || b;
    const text = tt("Keine Berechtigung: Rolle „{rolle}“ darf im Bereich „{bereich}“ nicht schreiben")
      .replace("{rolle}", DROLE_LABEL[drole] || drole).replace("{bereich}", label);
    try { zugriffVerweigert({ domaene: b, porte, rolle: drole, grund: text }); }
    catch { /* une trace qui échoue ne change pas un refus */ }
    return text;
  }, { still: (porte) => stillesUrteil(bereich, ausnahmen, je, porte) });   // W4 · 27.10.2026 : voir fin de fichier
}

/** Le même verrou pour un repository qui n'est PAS sérialisé (objet nu).
 *  `seriellesRepository` porte le sien ; ceux-là n'ont que celui-ci.
 *  `nurLesen` se déclare ici comme là-bas : une LECTURE ne se refuse pas —
 *  le droit de regarder vit dans les vues (DISPO_ALLOW), pas dans la
 *  matrice d'écriture, et un refus posé ici viderait des écrans entiers. */
export function mitWache(repo, wache, { nurLesen = [], still = [] } = {}) {   // W4 · 27.10.2026 : `still`, voir fin de fichier
  if (!wache) return repo;
  const lesen = new Set(nurLesen);
  const raus = {};
  for (const name of Object.keys(repo)) {
    const wert = repo[name];
    if (typeof wert !== "function" || lesen.has(name)) { raus[name] = wert; continue; }
    // LE REFUS GARDE LA FORME DE LA PORTE. Une porte `async` rend toujours une
    // promesse : lever SYNCHRONEMENT devant elle casse l'appelant qui attend
    // (`expect(...).rejects`, un `.catch()` posé sur le retour) — mesuré sur le
    // banc du plan, deux clauses rouges pour un refus pourtant juste. On
    // rejette donc la promesse pour une porte async, et on lève pour une porte
    // synchrone, exactement comme le ferait son propre corps.
    //
    // 16.10.2026 · BUGS-947 · S086-3 — POURQUOI ON NE DEMANDE PAS A LA PORTE.
    // Le constat est juste : `constructor.name` ne dit pas si une porte REND
    // une promesse, seulement si elle est ECRITE `async`. Une fonction
    // ordinaire qui rend une promesse recevrait donc une levee synchrone, et
    // un `.catch()` pose sur son retour ne verrait jamais le refus.
    //
    // MAIS LA CORRECTION PROPOSEE PAR L'AUDIT — « appeler la methode
    // d'origine dans un try, et si son resultat est un thenable, rendre
    // Promise.reject » — EST REFUSEE, et c'est la seule reponse possible :
    // appeler la porte pour deviner sa forme, c'est EXECUTER l'ecriture que
    // le refus vient d'interdire. Une garde qui joue le geste qu'elle refuse
    // n'est pas une garde. Mesure du 16.10 sur les quatre repositories
    // construits par `mitWache` (notifications 22 portes, lohnkosten 2,
    // dokumentation 11, projekte 12) : UNE SEULE porte n'est pas `async`,
    // `dokumentation.fuerEmpfaenger`, elle est declaree `nurLesen` — donc
    // elle n'atteint jamais ce chemin — et son corps est franchement
    // synchrone (`return r.dok`), si bien que la levee est deja la bonne
    // forme pour elle. Le defaut ne se reproduit sur aucune porte vivante.
    //
    // CE QUI RESTE EST UN PIEGE POUR PLUS TARD, et c'est lui qu'on ferme :
    // le banc `src/__tests__/bugs947/l15/s086-3-wache-refus-forme.test.js`
    // exige que toute porte gardee par `mitWache` soit `async` ou vraiment
    // synchrone. Une porte ecrite demain `list: () => sGet(KEY, [])` fait
    // rougir le banc au lieu de rendre un refus de la mauvaise forme.
    const istAsync = wert.constructor && wert.constructor.name === "AsyncFunction";
    raus[name] = (...a) => {
      if (still.includes(name) && wache.still && wache.still(name)) return istAsync ? Promise.resolve({ gesetzt: false, still: true }) : { gesetzt: false, still: true }; const fehler = wache(name);
      if (fehler) {
        const e = new Error(fehler);
        if (istAsync) return Promise.reject(e);
        throw e;
      }
      return wert.apply(repo, a);
    };
  }
  return pontFrueh(raus);   // K7 25.12 : la file du pont des Abläufe
}

// ============================================================
//  23.10.2026 — LE MOTIF SE TRADUIT SUR SON GABARIT (trouvaille d'O1,
//  extension écrite du lot Istzeiten ; règle ③ de formulierung.js : « une
//  phrase qui porte un nom n'est pas une clé »). Le CADRE passe par `tt()`
//  comme clé de patron (`{rolle}`/`{bereich}`, i18n.auto.js ×5), les morceaux
//  variables se posent APRÈS — en allemand, la clé EST le texte, donc le
//  refus reste byte-identique à l'historique que la chaîne LAUF-4 cite mot
//  pour mot (kontrollen.mjs:61, kontrollen.test.js fenêtre 77-83). L'import
//  de `tt` partage la ligne 46 et ce commentaire vit en FIN de fichier pour
//  ne décaler AUCUNE ligne citée (68, 77-81, 93).
//  Banc : src/lib/__tests__/sim5-torwache-motif-uebersetzt.test.js.
// ============================================================


// ============================================================
//  W4 · 27.10.2026 — LE JUGEMENT SILENCIEUX DES GESTES DE FOND.
//  Smoke Staging des 16 rôles (Deploy-Agent) : un écran ouvert en lecture
//  (Präsenz du plan, planFolger du Postfach, Aktualität des FG) tentait une
//  écriture de fond ; la garde la refusait, l'inscrivait au Verlauf
//  (« zugriff_verweigert ») et l'écran disait « Keine Berechtigung ». Un geste
//  de fond qui n'a pas le droit ne se TENTE pas : `wache.still(porte)` rend le
//  même verdict et le même motif que `wache(porte)`, sans trace au Verlauf.
//  L'écran qui grise ses champs à l'ouverture (`useSchreibWache`) le prend
//  aussi : un lecteur qui OUVRE n'a rien tenté. Le geste de la main garde la
//  garde pleine (trace + motif).
// ============================================================
function stillesUrteil(bereich, ausnahmen, je, porte) {
  if (ausnahmen.has(porte)) return null;
  const b = (je && je[porte]) || bereich;
  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole).trim() : "";
  if (!drole || !istProfil(drole)) return null;
  if (darfSchreiben(b, drole, schreibRechteAktuell())) return null;
  const label = (SCHREIB_BEREICHE[b] && SCHREIB_BEREICHE[b].label) || b;
  return tt("Keine Berechtigung: Rolle „{rolle}“ darf im Bereich „{bereich}“ nicht schreiben")
    .replace("{rolle}", DROLE_LABEL[drole] || drole).replace("{bereich}", label);
}
