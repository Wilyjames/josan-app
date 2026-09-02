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
import { droleListe, DISPO_ALLOW } from "../lib/roles.js";

const RACINE = process.cwd();
const GATE = fs.readFileSync(path.join(RACINE, "src", "AuthGate.jsx"), "utf8");
const APP = fs.readFileSync(path.join(RACINE, "src", "legacy", "App.jsx"), "utf8");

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
    expect(bloc).toMatch(/await supabase\.auth\.signOut\(\)/);
    expect(bloc.indexOf("abmeldungGewollt.current = true"),
      "l'armement précède l'await : un échec le laisse derrière lui")
      .toBeLessThan(bloc.indexOf("await supabase.auth.signOut()"));
  });

  it.fails("① DÉFAUT — un « Abmelden » qui échoue désarme le n°338 pour le reste de la journée", () => {
    // On rejoue EXACTEMENT la mécanique de l'écran : un ref, armé par le
    // clic, consommé seulement par l'événement de sortie.
    const abmeldungGewollt = { current: false };
    const sitzungWarDa = { current: true };      // la personne travaillait

    // Le clic « Abmelden » : arme, puis la requête meurt.
    abmeldungGewollt.current = true;
    const echec = () => { throw new Error("AuthRetryableFetchError"); };
    try { echec(); } catch { /* hors ligne : aucun SIGNED_OUT n'arrivera */ }

    // Cinquante minutes plus tard : le jeton d'une heure ne se renouvelle pas.
    const sagen = abmeldungAnzeige({
      gewollt: abmeldungGewollt.current, sitzungWarDa: sitzungWarDa.current });
    expect(sagen, "la session est tombée toute seule : l'écran doit le dire").toBe("abgelaufen");
  });

  it.fails("①bis DÉFAUT — la sortie du mode « nouveau mot de passe » a le même trou", () => {
    // AuthGate.jsx l.284-285 : même ordre, même await, même absence de reprise.
    const bloc = GATE.slice(GATE.indexOf("const setNewPassword = async"), GATE.indexOf("const loadingScreen"));
    const armement = bloc.indexOf("abmeldungGewollt.current = true");
    const sortie = bloc.indexOf("await supabase.auth.signOut()");
    expect(armement >= 0 && sortie > armement).toBe(true);
    // La réparation attendue : que l'échec REPRENNE le drapeau (catch/finally),
    // ou qu'il ne s'arme qu'une fois la sortie confirmée.
    expect(bloc, "un échec de signOut doit désarmer le drapeau qu'il a posé")
      .toMatch(/abmeldungGewollt\.current\s*=\s*false/);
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
    expect(GATE).toMatch(/if \(error\) setErr\(tt\("E-Mail oder Passwort falsch\."\)\);/);
  });

  it.fails("② DÉFAUT — la connexion ne regarde jamais POURQUOI elle a échoué", () => {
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

  it.fails("③ DÉFAUT — deux clics sur « Passwort vergessen? » partent deux fois", () => {
    const ligne = GATE.split("\n").find((l) => l.includes("onClick={forgot}"));
    expect(ligne, "la ligne existe").toBeTruthy();
    expect(ligne, "un geste qui part au réseau se ferme pendant qu'il vole")
      .toMatch(/disabled=\{busy\}/);
  });

  it.fails("③bis DÉFAUT — et la fonction elle-même n'a pas de garde de rejeu", () => {
    const bloc = GATE.slice(GATE.indexOf("const forgot = async"), GATE.indexOf("const setNewPassword"));
    expect(bloc, "un no-reentry, comme celui de sitzungTotMelden, suffirait")
      .toMatch(/if \(busy\)/);
  });

  it.fails("③ter DÉFAUT — le message du serveur sort BRUT, en anglais, sur un écran à six langues", () => {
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
//  RÈGLE MÉTIER — Wilfrid tranche. Ce test décrit, il n'impose pas.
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
//  devant Wilfrid avec sa conséquence chiffrée.
// ------------------------------------------------------------
describe("R23 · A5 — le bord d'un profil inconnu à l'entrée de l'app", () => {
  it("le repli existe, et il vaut bien master (mesure, pas supposition)", () => {
    expect(droleListe({ role: "disposition", drole: null })).toEqual(["master"]);
    expect(droleListe({ role: "disposition", drole: "unterkunft " })).toEqual(["master"]);
    expect(droleListe({ role: "disposition", droles: ["tippfehler"] })).toEqual(["master"]);
  });

  it("et « master » est bien le profil le plus large de la maison", () => {
    const tailles = Object.entries(DISPO_ALLOW).map(([k, v]) => [k, v.length]);
    const max = Math.max(...tailles.map(([, n]) => n));
    expect(DISPO_ALLOW.master.length).toBe(max);
    expect(DISPO_ALLOW.master, "diagnose est l'exclusivité de l'Administrator").toContain("diagnose");
  });

  it("le routage d'entrée consomme bien ce repli — la chaîne est réelle", () => {
    expect(APP).toMatch(/let start=account\.drole\|\|droleList\[0\]\|\|"master";/);
    expect(APP).toMatch(/if\(!droleList\.includes\(start\)\)start=droleList\[0\]\|\|"master";/);
    expect(APP).toMatch(/setSession\(\{role:"dispo",drole:start\}\)/);
  });

  it.fails("④ DÉFAUT (règle métier) — une valeur de drole inconnue ouvre une session master", () => {
    // Ce que l'on attendrait d'un système qui refuse de deviner : aucun profil
    // reconnu → aucun accès Disposition, et l'écran « Konto noch nicht
    // freigeschaltet » que le n°165 a justement appris à dire sur un fait établi.
    expect(droleListe({ role: "disposition", drole: "unterkunft " }),
      "une faute de frappe ne doit pas promouvoir administrateur")
      .toEqual([]);
  });
});
