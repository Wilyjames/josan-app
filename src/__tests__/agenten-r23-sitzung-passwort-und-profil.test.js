// ============================================================
//  R23 · A6/A7/A5 — CE QUE L'ÉCRAN D'ACCUEIL DIT QUAND ÇA SE PASSE MAL.
//
//  CE QUI L'A FAIT NAÎTRE. Trois défauts payés vivent dans ce fichier et
//  se surveillent l'un l'autre : n°57 (le réseau ne doit pas se faire
//  passer pour un compte), n°165 (l'accusation exige un fait établi),
//  n°338 (le départ SUBI doit se dire, le départ VOULU se taire). Leur
//  règle commune est dans `src/lib/profil-laden.js`, sans import, pour
//  qu'un test la lise sans monter Supabase ni un DOM.
//
//  Le n°338 a mis DEUX drapeaux dans `AuthGate.jsx` :
//  `abmeldungGewollt` (quelqu'un a cliqué « Abmelden ») et
//  `sitzungWarDa` (une session a vraiment vécu ici). La règle
//  `abmeldungAnzeige()` les lit et décide si l'écran annonce
//  « Deine Sitzung ist abgelaufen. » Elle est juste. Ce qui est mesuré
//  ici, c'est la façon dont l'écran ARME et DÉSARME ces drapeaux — et
//  ce qu'il dit quand une opération réseau échoue.
//
//  CE QUI EST MESURÉ, jamais supposé : le TEXTE de `src/AuthGate.jsx`
//  (l'ordre exact des instructions autour des `await`, la présence ou
//  l'absence d'un `disabled`, ce que la branche d'erreur regarde), et
//  la LOGIQUE des règles pures qu'il appelle (`abmeldungAnzeige`,
//  `droleListe`), exercée avec les bords que la vie produit.
//
//  R23 : Anmeldung et sessions. Aucun euro n'est touché ici.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { abmeldungAnzeige } from "../lib/profil-laden.js";
import { droleListe, DISPO_ALLOW, KEIN_PROFIL } from "../lib/roles.js";

const RACINE = process.cwd();
const GATE = fs.readFileSync(path.join(RACINE, "src", "AuthGate.jsx"), "utf8");
const APP = fs.readFileSync(path.join(RACINE, "src", "legacy", "App.jsx"), "utf8");
// 13.10.2026 — la regle d'entree de la porte Disposition a change d'ADRESSE, pas d'un mot :
// lib/profil-laden.js (`profilEinstieg`), depuis la double casquette (Dimitri, Nya, Arthur).
const LIB = fs.readFileSync(path.join(RACINE, "src", "lib", "profil-laden.js"), "utf8");
// 03.09.2026, R23 · batterie jouee en machine — LA REGLE DES MOTIFS DE REFUS
// A DEMENAGE, elle n'a pas disparu. `anmeldeFehlerText` vivait dans le corps
// du composant : elle ne lisait aucun etat de React et etait pourtant
// INJOUABLE la ou elle etait (ce depot n'a ni jsdom ni testing-library, donc
// personne ne pouvait lui donner un vrai objet d'erreur — d'ou les mesures
// PAR LECTURE ci-dessous). Elle est desormais dans `src/lib/sessionMeldungen.js`,
// aupres de `profil-laden.js` et `sitzung-tot.js`, et le banc
// `agenten-axe-r23-a7-die-panne-beschuldigt-niemanden.test.js` la JOUE sur les
// cinq erreurs reelles de @supabase/auth-js. Les mesures par lecture qui
// suivent restent utiles (elles tiennent l'ORDRE des causes, qu'un appel ne
// montre pas) : on leur donne le texte de l'ecran ET celui de sa regle.
const REGEL = fs.readFileSync(path.join(RACINE, "src", "lib", "sessionMeldungen.js"), "utf8");

// ------------------------------------------------------------
//  ① LE DRAPEAU « DÉPART VOULU » S'ARME AVANT UN AWAIT QUI PEUT ÉCHOUER.
//
//  AuthGate.jsx l.248-261 :
//      const signOut = async () => {
//        abmeldungGewollt.current = true;   // n°338 — départ VOULU
//        …
//        await supabase.auth.signOut();
//      };
//  Le drapeau n'est CONSOMMÉ que dans le gestionnaire `SIGNED_OUT`
//  (l.160-165) et dans `beiSitzungTot` (l.182-188). Si `signOut()`
//  échoue — hors ligne, serveur d'auth injoignable, rate-limit —
//  aucun `SIGNED_OUT` n'arrive : le drapeau RESTE ARMÉ, pour toute la
//  vie de la page, et rien ne le désarme.
//
//  LE SCÉNARIO, entrées → sortie fausse. Un Sakra en tunnel clique
//  « Abmelden » ; la requête part et meurt (`AuthRetryableFetchError`).
//  L'écran ne bouge pas : la session locale est toujours là, il
//  continue de travailler. Cinquante minutes plus tard, à la sortie du
//  tunnel, le jeton d'une heure ne se renouvelle pas et la bibliothèque
//  émet `SIGNED_OUT`. `abmeldungAnzeige({ gewollt: true, sitzungWarDa: true })`
//  répond « nichts » → l'écran repasse par « Willkommen zurück. » sans
//  un mot. C'est le défaut n°338, mot pour mot, ressuscité par un
//  drapeau qu'un échec a laissé armé.
// ------------------------------------------------------------
describe("R23 · le drapeau « départ voulu » survit à l'échec de sa propre requête", () => {
  it("la règle du n°338 est intacte — elle n'est pas en cause", () => {
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: true })).toBe("abgelaufen");
    expect(abmeldungAnzeige({ gewollt: true, sitzungWarDa: true })).toBe("nichts");
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: false })).toBe("nichts");
  });

  it("le drapeau EST bien armé avant l'appel réseau — c'est la mesure, pas la supposition", () => {
    const bloc = GATE.slice(GATE.indexOf("const signOut = async"), GATE.indexOf("const forgot ="));
    expect(bloc).toMatch(/abmeldungGewollt\.current\s*=\s*true/);
    // 24.09.2026 — le bouton porte sa portée : l'appareil courant (décision de Proprietaire).
    expect(bloc).toMatch(/await supabase\.auth\.signOut\(\{ scope: "local" \}\)/);
    expect(bloc.indexOf("abmeldungGewollt.current = true"),
      "l'armement précède l'await : un échec le laisse derrière lui")
      .toBeLessThan(bloc.indexOf('await supabase.auth.signOut({ scope: "local" })'));
  });

  // ------------------------------------------------------------
  //  02.09.2026 — PAS DE RÉPARATION : LE SCÉNARIO N'EXISTE PAS, ET LA PREUVE
  //  CHANGE DE SENS.
  //
  //  La mesure supposait que le drapeau, une fois armé par un `signOut()` qui
  //  échoue, restait armé « pour toute la vie de la page ». Deux prémisses la
  //  portaient, toutes deux fausses :
  //   1) « aucun SIGNED_OUT n'arrive, la session locale vit toujours ». Faux :
  //      `signOut()` est appelé SANS argument (scope `global`) ; dans
  //      `GoTrueClient#_signOut`, un échec réseau qui n'est ni un AuthApiError
  //      404/401/403 ni un AuthSessionMissingError — c'est précisément le cas
  //      d'un `AuthRetryableFetchError` en tunnel — retire quand même la
  //      session locale, donc l'événement part et le drapeau est CONSOMMÉ ;
  //   2) « l'homme continue de travailler ». Travailler, c'est lire — et le
  //      premier 401 déclenche `josan:sitzung-tot` (n°339), second consommateur
  //      du même drapeau, dès le PREMIER refus.
  //  Ce qui est vrai et qui compte, c'est qu'un clic ne peut silencer qu'UN
  //  retour d'écran : les deux consommateurs désarment le drapeau au moment
  //  même où ils le lisent. C'est ce comportement juste que ce banc fixe
  //  désormais, au lieu d'un trou qui n'est pas là.
  // ------------------------------------------------------------
  it("① SAIN — le drapeau « départ voulu » ne survit pas à l'événement qu'il attend", () => {
    // a) les DEUX consommateurs le lisent puis le désarment, dans cet ordre.
    const sortieBloc = GATE.slice(GATE.indexOf('if (event === "SIGNED_OUT")'), GATE.indexOf("n°339"));
    expect(sortieBloc).toContain("abmeldungAnzeige({ gewollt: abmeldungGewollt.current");
    expect(sortieBloc).toContain("abmeldungGewollt.current = false;");
    const totBloc = GATE.slice(GATE.indexOf("const beiSitzungTot = () =>"), GATE.indexOf('window.addEventListener("josan:sitzung-tot"'));
    expect(totBloc).toContain("abmeldungAnzeige({ gewollt: abmeldungGewollt.current");
    expect(totBloc).toContain("abmeldungGewollt.current = false;");

    // b) rejoué : le clic silence SON départ, et rien d'autre. La mort qui
    //    suit, elle, se dit — c'est le n°338 dans les deux sens.
    const abmeldungGewollt = { current: false };
    const sitzungWarDa = { current: true };
    abmeldungGewollt.current = true;                      // clic « Abmelden »
    const consommer = () => {                             // SIGNED_OUT ou josan:sitzung-tot
      const sagen = abmeldungAnzeige({ gewollt: abmeldungGewollt.current, sitzungWarDa: sitzungWarDa.current });
      abmeldungGewollt.current = false; sitzungWarDa.current = false;
      return sagen;
    };
    expect(consommer(), "le départ voulu se tait").toBe("nichts");
    sitzungWarDa.current = true;                          // il se reconnecte, il travaille
    expect(consommer(), "la session tombée toute seule se dit").toBe("abgelaufen");
  });

  // Même motif pour le jumeau : la sortie du mode « nouveau mot de passe »
  // arme le même drapeau et s'appuie sur les mêmes consommateurs. Ce qu'il
  // faut fixer n'est pas un catch de plus dans chaque appelant — ce serait une
  // deuxième règle — mais le fait que le désarmement n'a QU'UN seul lieu.
  it("①bis SAIN — les deux départs voulus partagent un unique point de désarmement", () => {
    const bloc = GATE.slice(GATE.indexOf("const setNewPassword = async"), GATE.indexOf("const loadingScreen"));
    expect(bloc).toContain("abmeldungGewollt.current = true");
    // 24.09.2026 — la sortie du nouveau mot de passe reste globale, et l'écrit.
    expect(bloc).toMatch(/await supabase\.auth\.signOut\(\{ scope: "global" \}\)/);
    // Le drapeau s'arme en deux endroits (le bouton, la sortie du mode) et ne
    // se désarme QUE là où il est lu : deux consommateurs, pas un de plus.
    expect(GATE.match(/abmeldungGewollt\.current = true/g)).toHaveLength(2);
    expect(GATE.match(/abmeldungGewollt\.current = false/g)).toHaveLength(2);
    // 03.09.2026, R23 — VAGUE DE REJEU : LE COMPTE CI-DESSUS NE SUFFIT PLUS À
    // DIRE LA RÈGLE. Le rejeu du 03.09 (« un "Abmelden" que la porte n'honore
    // pas ») a ajouté un TROISIÈME chemin de désarmement — et il vaut pour les
    // DEUX départs voulus, y compris celui de « Neues Passwort ». Il ne s'écrit
    // pas `abmeldungGewollt.current = false` : il passe par un point UNIQUE,
    // `absichtFallenLassen` (AuthGate l.157), ce qui est exactement ce que ①bis
    // exige — « pas un catch de plus dans chaque appelant ». Les deux comptes
    // ci-dessus restent donc justes, mais ils ne disent qu'une moitié : on
    // épingle ici l'autre, sinon un départ voulu pourrait perdre son filet sans
    // qu'aucun banc ne bouge. La RÈGLE, elle, n'a pas changé d'un mot : chaque
    // départ voulu finit désarmé, consommé par son événement ou lâché par la
    // porte qui ne l'a pas honoré.
    expect(GATE.match(/absichtFallenLassen\(abmeldungGewollt\)/g),
      "chaque départ voulu a son filet : le bouton « Abmelden » ET « Neues Passwort »").toHaveLength(2);
    const nachPasswort = GATE.slice(GATE.indexOf("const setNewPassword = async"));
    expect(nachPasswort, "le départ voulu de « Neues Passwort » passe par le filet")
      .toMatch(/absichtFallenLassen\(abmeldungGewollt\)/);
  });
});

// ------------------------------------------------------------
//  ② « E-MAIL ODER PASSWORT FALSCH. » EST LA SEULE RÉPONSE À TOUT.
//
//  AuthGate.jsx l.241-247 :
//      const { error } = await supabase.auth.signInWithPassword(…);
//      setBusy(false);
//      if (error) setErr(tt("E-Mail oder Passwort falsch."));
//  L'objet `error` n'est jamais regardé. Les n°57 et n°165 ont appris à
//  cet écran, APRÈS la connexion, à ne plus confondre « le câble manque »
//  et « ton compte n'a pas de rôle ». AVANT la connexion, la confusion
//  est restée entière — et elle est pire, parce qu'elle accuse la
//  personne.
//
//  LE SCÉNARIO. Le LIFEBOOK est sur le wifi du chantier, la passerelle
//  est tombée. Le Teamleiter tape sa bonne adresse et son bon mot de
//  passe. `signInWithPassword` rend `AuthRetryableFetchError` (échec de
//  fetch, statut 0). L'écran répond « E-Mail oder Passwort falsch. » Il
//  le retape, se croit fautif, finit par appeler la Disposition qui ne
//  trouve rien : il n'y a rien à trouver. Même famille exactement que
//  le n°57 — un message affirmatif, et faux.
//
//  Deux autres entrées mènent au même mensonge : « Email not confirmed »
//  (compte invité jamais activé) et le rate-limit d'auth
//  (« For security purposes… ») deviennent tous deux « mauvais mot de
//  passe ».
// ------------------------------------------------------------
describe("R23 · A7 — la panne accuse la personne", () => {
  it("la branche mesurée est bien celle-là", () => {
    expect(GATE).toMatch(/signInWithPassword\(\{ email: email\.trim\(\), password: pw \}\)/);
    // 02.09.2026, agents — assertion ajustee a la reparation. La phrase
    // « E-Mail oder Passwort falsch. » existe toujours, mais elle est
    // desormais le DERNIER recours de `anmeldeFehlerText`, et non plus la
    // reponse unique de la branche d echec. On l epingle la ou elle vit.
    // 03.09.2026 — et « la ou elle vit » a change de fichier : la regle est
    // dans `src/lib/sessionMeldungen.js` (voir l en-tete). L ecran, lui, doit
    // toujours l APPELER — les deux moities sont epinglees ensemble.
    expect(REGEL).toMatch(/return tt\("E-Mail oder Passwort falsch\."\);/);
    // M1.ba-08 11.11 : cette attente trouvait la ligne de « Passwort vergessen? » (qui ne doit PAS accuser un
    // mot de passe) ; elle épingle désormais la branche d'échec de la CONNEXION elle-même, son vrai sujet.
    expect(GATE, "l ecran appelle bien la regle sur la branche d echec")
      .toMatch(/if \(anmeldeFehler\) setErr\(anmeldeFehlerText\(\{ status: anmeldeFehler\.status/);
  });

  it("② DÉFAUT — la connexion ne regarde jamais POURQUOI elle a échoué", () => {
    const bloc = GATE.slice(GATE.indexOf("const login = async"), GATE.indexOf("const signOut = async"));
    // La réparation attendue : que la branche d'échec LISE le fait — statut,
    // nom d'erreur, ou code — avant de choisir sa phrase, comme profil-laden.js
    // le fait déjà après la connexion.
    expect(bloc, "un échec réseau ne doit pas se faire passer pour un mauvais mot de passe")
      .toMatch(/error\.(status|name|code)|istSitzungTot|Failed to fetch|Retryable/);
  });
});

// ------------------------------------------------------------
//  ③ « PASSWORT VERGESSEN? » N'EST GARDÉ PAR RIEN.
//
//  AuthGate.jsx l.404 :
//      <button type="button" className="jg-link" onClick={forgot}>…</button>
//  Aucun `disabled={busy}` — contrairement au bouton « Anmelden »
//  (l.401) qui, lui, le porte. Et `forgot` (l.262-269) ne consulte pas
//  `busy` à l'entrée : il le POSE. Deux clics dans la même seconde =
//  deux `resetPasswordForEmail`.
//
//  LE SCÉNARIO, entrées → sortie fausse. Le lien ne montre aucun état
//  d'attente (il n'a pas de spinner) ; l'homme qui ne voit rien se
//  passer clique deux fois. Le second appel tombe sur le rate-limit
//  d'auth de Supabase, et la ligne l.267 — `setErr(error.message)` —
//  affiche le message BRUT du serveur, en anglais :
//  « For security purposes, you can only request this after 51 seconds. »
//  Sur un écran qui possède un sélecteur de six langues, deux clics
//  produisent une phrase anglaise que personne n'a écrite ici, à la
//  place du message rassurant prévu (l.268).
//
//  Le même `error.message` brut sort aussi de `setNewPassword` (l.275).
// ------------------------------------------------------------
describe("R23 · A6 — la répétition du geste « mot de passe oublié »", () => {
  it("le bouton « Anmelden », lui, EST gardé — la comparaison est la mesure", () => {
    expect(GATE).toMatch(/<button className="jg-btn" type="submit" disabled=\{busy\}/);
  });

  it("③ DÉFAUT — deux clics sur « Passwort vergessen? » partent deux fois", () => {
    const ligne = GATE.split("\n").find((l) => l.includes("onClick={forgot}"));
    expect(ligne, "la ligne existe").toBeTruthy();
    expect(ligne, "un geste qui part au réseau se ferme pendant qu'il vole")
      .toMatch(/disabled=\{busy\}/);
  });

  it("③bis DÉFAUT — et la fonction elle-même n'a pas de garde de rejeu", () => {
    const bloc = GATE.slice(GATE.indexOf("const forgot = async"), GATE.indexOf("const setNewPassword"));
    expect(bloc, "un no-reentry, comme celui de sitzungTotMelden, suffirait")
      .toMatch(/if \(busy\)/);
  });

  it("③ter DÉFAUT — le message du serveur sort BRUT, en anglais, sur un écran à six langues", () => {
    const bruts = GATE.split("\n")
      .map((l, i) => [i + 1, l])
      .filter(([, l]) => /setErr\(error\.message\)/.test(l));
    expect(bruts, "AuthGate.jsx l.267 et l.275 : aucune phrase d'écran ne contourne tt()")
      .toEqual([]);
  });
});

// ------------------------------------------------------------
//  ④ UN PROFIL QUE PERSONNE NE RECONNAÎT ENTRE COMME MASTER.
//
//  RÈGLE MÉTIER — Proprietaire tranche. Ce test décrit, il n'impose pas.
//
//  `src/lib/roles.js` l.455-462, `droleListe(account)` : elle filtre les
//  `droles` du compte contre `DISPO_ALLOW`, puis
//      return out.length ? out : ["master"];
//  `src/legacy/App.jsx` l.452-455, au sortir de l'Anmeldung :
//      let start=account.drole||droleList[0]||"master";
//      …
//      if(!droleList.includes(start))start=droleList[0]||"master";
//      setSession({role:"dispo",drole:start});
//
//  LE SCÉNARIO, entrées → sortie fausse. La Disposition crée l'accès du
//  nouveau responsable des logements et écrit `drole = "unterkunft "`
//  (une espace de trop, collée depuis un tableau) — ou n'importe quelle
//  valeur absente de `DISPO_ALLOW`, y compris `null` sur une ligne
//  `profiles` créée avant que la colonne existe. Le compte a bien
//  `role = "disposition"` : AuthGate le laisse entrer, c'est juste.
//  Puis `droleListe` ne reconnaît rien, rend `["master"]`, la page de
//  choix ne s'affiche pas (un seul profil), et la session naît
//  `{ role:"dispo", drole:"master" }` — Datencenter, Finanzen, Löhne,
//  Diagnose, tout. Une faute de frappe promeut administrateur.
//
//  La maison a déjà payé ce chemin dans l'autre sens : n°155, « un
//  paramètre d'URL accordait le rôle master sans session ». Ici la
//  session est vraie ; c'est le DROIT qui est fabriqué par un repli.
//  `src/lib/__tests__/roles.test.js` l.32-34 ÉPINGLE ce repli comme
//  voulu — ce test-ci ne le contredit pas en silence, il le pose
//  devant Proprietaire avec sa conséquence chiffrée.
// ------------------------------------------------------------
describe("R23 · A5 — le bord d'un profil inconnu à l'entrée de l'app", () => {
  // 02.09.2026 — décision de Proprietaire, les 245 : le repli existe toujours,
  // mais il ne vaut PLUS master. Remplace la mesure « il vaut bien master ».
  it("le repli existe, et il ne vaut PLUS master (02.09, les 245)", () => {
    expect(droleListe({ role: "disposition", drole: null })).toEqual([KEIN_PROFIL]);
    expect(droleListe({ role: "disposition", drole: "unterkunft " })).toEqual([KEIN_PROFIL]);
    expect(droleListe({ role: "disposition", droles: ["tippfehler"] })).toEqual([KEIN_PROFIL]);
  });

  it("et « master » est bien le profil le plus large de la maison", () => {
    const tailles = Object.entries(DISPO_ALLOW).map(([k, v]) => [k, v.length]);
    const max = Math.max(...tailles.map(([, n]) => n));
    expect(DISPO_ALLOW.master.length).toBe(max);
    expect(DISPO_ALLOW.master, "diagnose est l'exclusivité de l'Administrator").toContain("diagnose");
  });

  it("le routage d'entrée consomme bien ce repli — la chaîne est réelle", () => {
    // 03.09.2026 — PROPRIETAIRE TRANCHE (renvoi (a) de la vague 3) : LES REPLIS
    // LITTERAUX « master » DE LA PORTE D'ENTREE SONT PARTIS. Ce banc epinglait
    // l'ETAT D'AVANT, pour que la question reste mesurable ; la question est
    // tranchee, et un banc n'a pas le droit d'interdire ce qui l'a ete. La
    // regle qu'il protege ne change pas d'un mot — un profil inconnu ne recoit
    // pas le trousseau de l'Administrator — seul le FOND DU FILET change :
    // KEIN_PROFIL (0 vue) au lieu de "master" (le trousseau le plus large,
    // `diagnose` comprise). Les lignes d'avant sont citees en negatif : elles
    // ne doivent pas revenir par megarde.
    // 13.10.2026 — LA RÈGLE A CHANGÉ D'ADRESSE, PAS D'UN MOT. La double casquette
    // (Dimitri, Nya, Arthur : Disposition UND Mitarbeiter) a fait descendre le
    // calcul de `start` dans lib/profil-laden.js (`profilEinstieg`), lisible sans
    // DOM ; App.jsx ne pose plus que son résultat. Le fond du filet est toujours
    // KEIN_PROFIL, jamais « master » — cité ici à sa nouvelle adresse, et en
    // négatif dans les DEUX fichiers.
    expect(LIB).toMatch(/const start = liste\.includes\(kontoDrole\) \? kontoDrole : \(liste\[0\] \|\| keinProfil\);/);
    expect(LIB).toMatch(/return \{ ziel: "dispo", drole: start \};/);
    expect(APP).toMatch(/const ein=profilEinstieg\(\{droleList:droleListEigen,akte:eigeneFiche,gemerkt:rem,kontoDrole:account\.drole,keinProfil:KEIN_PROFIL\}\);/);   // K3 (23.12.2026) : les profils du COMPTE (droleListe), sans le remplacement du jour
    expect(APP).toMatch(/setSession\(\{role:"dispo",drole:ein\.drole\}\)/);
    expect(APP).not.toMatch(/droleList\[0\]\|\|"master"/);
    expect(LIB).not.toMatch(/\|\| "master"/);
  });

  it("④ RÉPARÉ (02.09, les 245) — une valeur de drole inconnue n'ouvre plus de session master", () => {
    // Un système qui refuse de deviner : aucun profil reconnu → le profil
    // VIDE (KEIN_PROFIL), aucune vue, aucun droit — au lieu du profil le
    // plus puissant de la maison.
    expect(droleListe({ role: "disposition", drole: "unterkunft " }),
      "une faute de frappe ne doit pas promouvoir administrateur")
      .toEqual([KEIN_PROFIL]);
    expect(DISPO_ALLOW[KEIN_PROFIL], "le profil vide n'ouvre aucune vue").toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ⑤ LE JOUR OÙ LE SERVICE EST COUPÉ, TOUTE LA MAISON EST ACCUSÉE.
//
//  MESURÉ À L'ÉCRAN le 03.09.2026 (tick R12/A1, production
//  josan-cockpit.de). Les trois comptes de rôle ne pouvaient plus se
//  connecter. Le réseau dit la cause, sans ambiguïté :
//      POST /auth/v1/token?grant_type=password → 402
//      {"message":"Service for this project is restricted due to the
//       following violations: exceed_egress_quota. The project owner
//       must upgrade their plan or remove spend caps to restore
//       service."}
//  et l'écran, lui, répondait : « E-Mail oder Passwort falsch. »
//
//  C'est EXACTEMENT la famille des n°57 et n°165, et la réparation du
//  02.09 l'a manquée : `anmeldeFehlerText` a appris le câble (statut 0),
//  le rate-limit (429) et le compte non activé, puis retombe sur
//  l'accusation pour TOUT le reste. Or 402 n'est pas « le reste » : c'est
//  une panne de service, elle frappe les 69 en même temps, et le message
//  envoie chacun retaper un mot de passe qui n'a jamais été faux. Pire
//  que le n°57 : personne ne signale la vraie panne, puisque l'écran a
//  déjà donné une explication — fausse, mais affirmative.
//
//  Un refus exige son motif, et le motif doit être VRAI.
//
//  La phrase est en allemand SANS tt(), comme les deux voisines : le banc
//  interdit de créer une clef i18n, la demande part au module i18n.
// ------------------------------------------------------------
describe("R23 · A7 — une panne de service n'est pas un mot de passe faux", () => {
  // 03.09.2026 — la regle a demenage dans `lib/sessionMeldungen.js` (voir
  // l'en-tete du fichier). Le bloc mesure est desormais celui du module.
  const bloc = () => REGEL.slice(REGEL.indexOf("export const anmeldeFehlerText"));

  it("la branche du service restreint existe, et lit le fait", () => {
    expect(bloc(), "402 / « restricted » / quota doit être reconnu avant le repli")
      .toMatch(/402|restricted|quota|exceed_egress/i);
  });

  it("⑤ DÉFAUT — 402 ne doit pas retomber sur « E-Mail oder Passwort falsch. »", () => {
    const b = bloc();
    const iService = b.search(/402|restricted|quota|exceed_egress/i);
    const iRepli = b.indexOf('return tt("E-Mail oder Passwort falsch.");');
    expect(iService, "la cause « service coupé » doit être nommée").toBeGreaterThan(-1);
    expect(iRepli, "le repli doit toujours exister").toBeGreaterThan(-1);
    expect(iService, "elle doit être jugée AVANT le repli qui accuse la personne")
      .toBeLessThan(iRepli);
  });

  it("et le repli qui accuse reste le DERNIER mot, jamais le premier", () => {
    const b = bloc();
    expect(b.lastIndexOf('return tt("E-Mail oder Passwort falsch.");'))
      .toBe(b.indexOf('return tt("E-Mail oder Passwort falsch.");'));
  });
});
