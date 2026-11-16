// ===========================================================================
//  SIM5 O1 · ABW-PLAN-CHAMPS-PERDUS-01, NOUVELLE PREUVE — LA SORTIE QUI
//  N ECRIT RIEN. 23.10.2026 · MESURE, PAS CORRECTIF.
//
//  L ORDRE EST DE MESURER, PAS DE CORRIGER : la principale decide qui repare,
//  parce qu elle tient `einsatzsteuerung`. Ce banc fixe donc les FAITS DE
//  STRUCTURE que j ai mesures sur la tete du train (sim5/train-3-compo), et
//  rien de ce que je n ai pas mesure.
//
//  LA PREUVE DE S1-PLANUNG (e580aa7b1) : Alice Muster posee dans Musterstadt A
//  (lundi KW45, 150 SA, 08:00-16:30), nom ACCEPTE sans refus, 4 PATCH
//  app_state a 200, POST rpc/glocke_senden — et AUCUNE requete
//  `plan_woche_schreiben`, ni succes ni demi-succes, sur 12s+2s d attente
//  active. Apres rechargement complet : le champ est vide.
//
//  LA CHAINE, RELEVEE LIGNE A LIGNE (train) :
//   App.jsx:9810  `setP` -> `mut(w=>Object.assign(w.blocks[bi].pers[pi].perDay[d], e.patch))`
//   App.jsx:2421  `updateWeek` -> `saveWeekDebounced(w)`
//   App.jsx:2377  `saveT.plane` -> `planungRepository.writeWeekZusammengefuehrt`
//   planung.js:908 `writeWeekZusammengefuehrt`, et c est la que tout se joue.
//
//  TROIS SORTIES, ET UNE SEULE N ECRIT RIEN DU TOUT :
//   ① `planBasis` absent -> `wocheSchreiben` (ecrit).
//   ② `unveraendert` (planung.js:932) -> `return { gespeichert: false }`
//      SANS appeler `wocheSchreiben`. Ni table, NI KV.
//   ③ le chemin normal -> `wocheSchreiben` (ecrit).
//  La sortie ② est la SEULE qui explique les DEUX faits a la fois : zero
//  `plan_woche_schreiben` ET la perte au rechargement. Une ecriture de table
//  qui echoue, elle, aurait laisse la copie KV — et le rechargement, en
//  backend non-« tables », relit le KV (planung.js:794) : le champ serait
//  revenu. Il n est pas revenu.
//
//  ET LA GARDE DE CETTE SORTIE NE COUVRE PAS CE CAS-LA. `!_kvOffen.has(tag)`
//  vient du correctif d O3 du 22.10 sur CE MEME ecart (planung.js:555) : il
//  marque le tag quand l ecriture KV ATTEND ENCORE dans la file hors-ligne.
//  Mesure : sur un succes, `quittung()` fait `_kvOffen.delete(tag)`. Donc la
//  garde protege d une ecriture KV EN ATTENTE ou RATEE, jamais d une
//  ecriture KV REUSSIE — et « inchangee » peut donc se conclure d une valeur
//  qui n existe QUE dans le KV.
//
//  CE QUE JE NE TRANCHE PAS, ET JE LE DIS. Un TypeError
//  « Failed to fetch … a ga._useSession » est tombe dans la meme fenetre. Je
//  n ai ni navigateur ni compte staging : je ne peux pas savoir si la
//  sauvegarde a TOURNE et pris la sortie ②, ou si elle n a JAMAIS tourne. Les
//  deux donnent la meme trace reseau. UNE mesure les separe, et elle est a
//  S1-planung : poser la valeur, puis lire `planungRepository.offeneKonflikte`
//  / le retour de la sauvegarde — `gespeichert: false, unveraendert: true` dit
//  la sortie ②, une absence totale de retour dit le TypeError.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const PLAN = fs.readFileSync(path.resolve("src/data/repositories/planung.js"), "utf8");

/** Le corps d une fonction, borne par la PROCHAINE declaration de meme
 *  indentation — jamais une fenetre de taille fixe (« chantier des fenetres »,
 *  17.10 : `SRC.slice(i, i+900)` est la forme malade). */
const corpsDe = (src, entete) => {
  const i = src.indexOf(entete);
  if (i < 0) return "";
  const creux = (entete.match(/^\s*/) || [""])[0];
  const re = new RegExp("^" + creux + "\\S", "m");
  const reste = src.slice(i + entete.length);
  const j = reste.search(re);
  return j < 0 ? reste : reste.slice(0, j);
};

describe("ABW-PLAN-CHAMPS-PERDUS-01 · la sortie qui n ecrit rien", () => {
  it("① la chaine va bien de la cellule a la porte", () => {
    expect(APP, "le patch de la cellule personne")
      .toContain("Object.assign(w.blocks[bi].pers[pi].perDay[d]");
    expect(APP, "updateWeek pousse dans la file de sauvegarde")
      .toContain("saveWeekDebounced(w)");
    expect(APP, "et la file appelle la porte de fusion")
      .toContain("planungRepository.writeWeekZusammengefuehrt(tag,w)");
  });

  it("② LA SORTIE SANS ECRITURE EXISTE, et elle est avant tout appel d ecriture", () => {
    const corps = corpsDe(PLAN, "  async writeWeekZusammengefuehrt(tag, week) {");
    expect(corps, "la porte a bien ete lue").toBeTruthy();
    const iUnver = corps.indexOf("unveraendert");
    const iEcrit = corps.indexOf("wocheSchreiben(tag, f.ergebnis");   // R34 · R1′ : + la base serveur du droit
    expect(iUnver, "la garde `unveraendert` existe").toBeGreaterThan(-1);
    expect(iEcrit, "l ecriture du chemin normal existe").toBeGreaterThan(-1);
    expect(iUnver, "la sortie sans ecriture est AVANT l ecriture")
      .toBeLessThan(iEcrit);
    //  Et elle rend « pas enregistre » sans avoir rien ecrit.
    expect(corps).toMatch(/unveraendert[\s\S]{0,200}gespeichert:\s*false/);
  });

  it("③ sa garde ne couvre qu une ecriture KV EN ATTENTE ou RATEE, jamais une REUSSIE", () => {
    //  C est le point exact ou le correctif du 22.10 s arrete. Sur un succes,
    //  `quittung()` RETIRE le tag — donc `!_kvOffen.has(tag)` est vrai, et
    //  « inchangee » peut se conclure d une valeur qui n est QUE dans le KV.
    expect(PLAN, "la garde est bien celle-la")
      .toMatch(/unveraendert = !_kvOffen\.has\(tag\)/);
    expect(PLAN, "et le tag est retire des que la copie KV est acquittee")
      .toMatch(/_kvOffen\.delete\(tag\); return true;/);
  });

  it("④ en backend non-« tables », la reconciliation des tables n est JAMAIS atteinte", () => {
    //  Ce qui ferme la derniere porte de secours : `tabellenAbgleichen` (qui
    //  recopierait le KV plus riche vers la table) vit APRES un retour
    //  anticipe. Une valeur restee au KV seul n a donc aucun second chemin
    //  vers la table.
    //
    //  SIM5 T4 · PREMISSE REECRITE AVEC SA SOURCE — 9d0963d99
    //  (ABW-PLAN-MAGAZIN-STANDARD-01) : `readWeek` ne DEVINE plus le magasin
    //  par l appel synchrone `planungBackend()`, il ATTEND la decision d equipe
    //  (`await planungBackendBereit()`). Le fait mesure ici ne change pas : le
    //  retour anticipe du backend non-tables est toujours avant toute
    //  reconciliation, dans la meme fenetre de 300 caracteres.
    const corps = corpsDe(PLAN, "  async readWeek(tag, { basis = true } = {}) {");
    expect(corps, "la lecture a bien ete lue").toBeTruthy();
    expect(corps, "le retour anticipe du backend non-tables")
      .toMatch(/\(await planungBackendBereit\(\)\) !== "tables"[\s\S]{0,300}return w;/);
  });

  it("⑤ ET UNE CAUSE QUI EXPLIQUE MIEUX LA TRACE : le drapeau du backend arrive APRES", () => {
    //  TROUVE EN RELISANT, et elle explique l ABSENCE TOTALE de
    //  `plan_woche_schreiben` sans avoir besoin de la sortie ② :
    //  `planungBackend()` lit `localStorage["v2:read_from"]`, sinon declenche
    //  `ladeAppConfigFlag()` — qui pose `appConfigGeladen = true` TOUT DE
    //  SUITE et remplit `appConfigFlag` DANS UNE PROMESSE. Le code le dit
    //  lui-meme : « asynchrone, best-effort — le defaut reste 'kv' en
    //  attendant ». Et sur echec (app_config absente, RLS) : « on reste sur
    //  'kv' », en silence.
    //
    //  LA FENETRE : une ecriture faite AVANT que le drapeau arrive choisit
    //  `dual`/`kv` -> `kv.writeWeek` seul (PATCH app_state), et AUCUN
    //  `plan_woche_schreiben` ne part — `wocheAblage.ablegen` ne va aux
    //  tables que si `backend === "tables"`. Une lecture faite APRES, ou
    //  apres un rechargement ou le drapeau est la, va aux TABLES, qui n ont
    //  jamais eu la valeur. C est mot pour mot ce que S1-planung a mesure :
    //  4 PATCH app_state a 200, zero plan_woche_schreiben, champ vide apres
    //  rechargement.
    //
    //  Le banc d O3 sur cet ecart (data/repositories/__tests__/
    //  abw-plan-champs-perdus-01.test.js, clause ⑥) epingle DEJA la sortie ②
    //  — mais son harnais pose `v2:read_from = "tables"` (l.146) et fait
    //  TOMBER le rapprochement. En mode « tables » une requete
    //  `plan_woche_schreiben` part, meme pour echouer. La trace de
    //  S1-planung n en montre AUCUNE : son build n etait donc pas dans ce
    //  mode-la, et son cas est une SECONDE entree, que ce banc-ci nomme.
    //
    //  SIM5 T4 · PREMISSE REECRITE AVEC SA SOURCE — 9d0963d99
    //  (ABW-PLAN-MAGAZIN-STANDARD-01) a CORRIGE exactement la cause que cette
    //  clause nommait : la fenetre « drapeau pas encore arrive -> kv en
    //  silence » n existe plus. Ce que la clause epinglait (appConfigGeladen
    //  pose tout de suite, « le defaut reste 'kv' en attendant », « on reste
    //  sur 'kv' ») a ete RETIRE par ce commit ; la clause epingle donc
    //  desormais que la cause NE REVIENT PAS, et ce qui l a remplacee. Le
    //  comportement est mesure par data/__tests__/
    //  sim5-plan-magazin-standard-ohne-flag.test.js (hote muet).
    expect(PLAN, "l ancienne fenetre (drapeau pose avant la reponse) est fermee")
      .not.toContain("appConfigGeladen = true;");
    expect(PLAN, "le defaut kv pendant l attente n est plus dit par le code")
      .not.toMatch(/le d[ée]faut reste 'kv' en attendant/);
    expect(PLAN, "l echec de lecture ne retombe plus en silence sur kv")
      .not.toMatch(/on reste sur 'kv'/);
    expect(PLAN, "en mode equipe, le defaut est le fait des deux mondes")
      .toContain('const TEAM_STANDARD = "tables";');
    expect(corpsDe(PLAN, "export function planungBackend() {"), "et c est lui que rend l appel synchrone")
      .toContain("return TEAM_STANDARD;");
    expect(PLAN, "l echec de lecture laisse son motif, jamais un silence")
      .toContain("appConfigGrund = String((e && e.message) || e);");
    //  Et la porte d ecriture choisit par CETTE fonction, au moment du geste.
    //  Borne par la PROCHAINE declaration de meme indentation — ma premiere
    //  version de cette clause lisait `PLAN.slice(i, i + 400)`, c est-a-dire
    //  la fenetre de taille fixe que l en-tete de ce banc denonce. Elle a
    //  rougi pour cette raison, et c etait juste.
    const ablegen = corpsDe(PLAN, "  async ablegen(tag, roh) {");
    expect(ablegen, "l ablage a bien ete lue").toBeTruthy();
    //  9d0963d99 : la decision d equipe est ATTENDUE avant le geste, pas devinee.
    expect(ablegen, "le backend est choisi au moment du geste, decision d equipe attendue")
      .toContain("const backend = await planungBackendBereit();");
    expect(ablegen, "les tables ne sont servies que sous ce nom")
      .toMatch(/backend === "tables"[\s\S]*?tabellenSchreiben/);
    expect(ablegen, "et sinon c est le KV seul, la table au mieux mise en file")
      .toMatch(/kv\.writeWeek\(tag, week\)[\s\S]*?backend === "dual"[\s\S]*?queueTablesWrite/);
  });
});
