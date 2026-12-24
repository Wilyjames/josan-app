// ============================================================
//  R06 · A12 — LE DROIT RETIRÉ N'EST RETIRÉ QUE DEMAIN, ET L'ÉCRAN LE
//  DIT LUI-MÊME.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R06 pose deux exigences qui se
//  répondent : A3, « ce que perd un homme rétrogradé, à l'instant où il
//  l'est (session vivante comprise) », et A12, « le droit retiré à effet
//  IMMÉDIAT, pas au prochain login ». Le panneau TEAM & ROLLEN de
//  src/legacy/App.jsx écrit l'inverse, en toutes lettres, sous le
//  tableau des comptes :
//
//      « Die Rolle wird sofort gespeichert. Die Person sieht die neue
//        Rolle beim nächsten Öffnen der App. »
//
//  Et `saveRollen` le confirme par ce qu'il ne fait pas :
//  `callAdmin({action:"setDroles"})`, `logEreignis`, `toast`,
//  `loadKonten` — quatre gestes qui touchent la BASE et l'écran de
//  CELUI QUI RÈGLE, aucun qui touche la session de celui qu'on règle.
//
//  CE QUI EST MESURÉ — le texte réel de src/legacy/App.jsx : la phrase
//  affichée, et le corps entier de `saveRollen` découpé entre sa
//  déclaration et le `return(` du composant. Aucune session simulée,
//  aucun rendu supposé.
//
//  LE SCÉNARIO, concret. Mardi 11 h, la Geschäftsführung retire le
//  profil `lohn` à quelqu'un dont l'onglet est resté ouvert depuis 8 h.
//  La base est à jour ; son navigateur, lui, tient toujours `session`,
//  `drole="lohn"` et le menu construit une fois pour toutes à l'ouverture.
//  Jusqu'à ce qu'il ferme l'app, il garde `loehne`, `lohnmonat`,
//  `lohnauto` — et le domaine `abschluss` (roles.js,
//  ["master","chefin","lohn"]) : il peut encore FERMER LE MOIS, l'acte
//  qui fige la photo de la paie. La trace de sa clôture portera son nom,
//  après le retrait de son droit.
//
//  CE QUI EST SAIN et qu'on épingle pour le protéger : le changement est
//  bien TRACÉ, avec l'avant et l'après (n°169), et le règlage ne permet
//  pas de se retirer à soi-même l'accès administrateur.
//
//  RÈGLE MÉTIER — oui. « Immédiat » suppose de couper la session vivante
//  de quelqu'un, ou de faire relire ses droits à chaque acte : c'est une
//  décision de maison (frontière R23, la session), pas un correctif de
//  banc. Proprietaire tranche ; ce banc mesure seulement que l'app promet
//  aujourd'hui le contraire de ce que le dossier demande.
//
//  ------------------------------------------------------------
//  RE-MESURÉ LE 03.09.2026, NUIT (tick de réparation R06/A12) — ce que
//  l'en-tête ci-dessus disait et qui a bougé, plus ce que la relecture
//  a trouvé de neuf. Rien n'est effacé : ce qui suit s'ajoute.
//
//  (a) LES LIGNES ONT GLISSÉ. App.jsx a grossi depuis le 02.09 :
//      `saveRollen` est à la l.8503 (et non 8283-8297), la phrase du
//      panneau à la l.8590 (et non 8371). Le banc ne cite plus de numéro
//      dans ses assertions — il découpe par le TEXTE, donc il ne vieillit
//      pas ; les numéros ne vivent plus que dans ce récit.
//
//  (b) LA VÉRITÉ FRAÎCHE ARRIVE DÉJÀ, ET ELLE EST JETÉE. Mesuré sur
//      les deux fichiers, texte à l'appui :
//        · src/AuthGate.jsx relit `profiles` (role, drole, droles) à
//          CHAQUE changement d'objet session — dépendances
//          `[session, versuch]` — et `onAuthStateChange` pose
//          `setSession(s)` sur TOUS les événements, `TOKEN_REFRESHED`
//          compris. Le commentaire n°165 le dit lui-même : « le jeton se
//          rafraîchit tout seul, donc ceci arrive AUSSI en pleine
//          session ». Avec l'expiration JWT par défaut de Supabase
//          (3 600 s, rafraîchie ~60 s avant terme), le compte relit donc
//          ses droits AU MOINS une fois par heure, sans rien changer.
//        · src/legacy/App.jsx, effet de routage : `if(routedRef.current
//          ||!account)return;` — « router UNE seule fois ». Le
//          `account` frais repasse, et le `return` le jette. `session =
//          {role:"dispo",drole:"lohn"}` reste figé pour la vie de
//          l'onglet.
//      Autrement dit : le retrait n'attend PAS « la prochaine ouverture »
//      faute d'information — l'information est là toutes les heures. Elle
//      est écartée par une garde de trois mots. C'est ce chiffre-là qui
//      rend la décision de Proprietaire bon marché.
//
//  (c) AUCUN CANAL NE PEUT POUSSER LE RETRAIT. `src/data/realtimeTabellen.js`
//      abonne 11 tables (notifications, konversationen,
//      konversation_teilnehmer, nachrichten, schichten, zuweisungen,
//      kraftstoff_anfragen, kraftstoff_transaktionen, tankbelege,
//      fahrzeuge, fahrzeug_zuordnungen). `profiles` n'y est PAS.
//
//  (d) LA CLOCHE NE SAIT PAS VISER UN COMPTE. Les quatre seules formes
//      d'adresse de `an:` sont 'dispo', 'dispo:<drole>', 'ma:*' et
//      'ma:<id>' (modules/notifications/logic.js, `passtZuWho`). Un
//      compte Dispo n'a pas d'adresse à lui : prévenir l'intéressé par
//      `dispo:lohn` préviendrait TOUS les porteurs du profil `lohn` plus
//      l'Administrator (SIEHT_ALLE_DISPO) — l'inverse exact de Q30, qui
//      prévient un domaine SANS nommer personne. La preuve ③ ne peut
//      donc pas se réparer sans inventer une adresse par compte : c'est
//      une décision d'architecture, pas un correctif de banc.
//
//  (e) CE QUE LE TICK A FAIT. Aucune ligne de src/ n'a été touchée : les
//      trois preuves portent une RÈGLE DE FOND non tranchée (A12 · la
//      frontière R23 · la session), et le dossier R06 l'écrit noir sur
//      blanc — « ne pas les retourner en it() sans rouvrir la
//      réfutation ». Les trois `it.fails` restent DEBOUT et partent à
//      Proprietaire avec leurs chiffres. Deux faits SAINS neufs sont épinglés
//      ci-dessous (la relecture horaire ; le choix de profil qui ne
//      ressuscite pas un droit retiré) : ils sont le PLANCHER sur lequel
//      la réparation de demain s'appuiera, et ils rougiront le jour où
//      quelqu'un les défera par mégarde.
//
//  ------------------------------------------------------------
//  03.09.2026, MATIN — PROPRIETAIRE A TRANCHE (Q20), ET LE BANC CHANGE DE ROLE.
//  Rien de ce qui precede n'est efface : c'est ce recit-la qui a porte la
//  question jusqu'a la decision. Voici la decision, et ce qu'elle a coute.
//
//  LA DECISION, mot pour mot : « un droit retire devient retire AU PROCHAIN
//  CHANGEMENT D'ECRAN de la personne visee : avant chaque ecriture (et a
//  chaque goto), l'app RELIT les droits du compte ». Ni la coupure de session
//  (personne ne perd son travail en cours), ni l'attente de la prochaine
//  ouverture (ce que la phrase du panneau promettait).
//
//  CE QUI EST POSE dans src/legacy/App.jsx :
//    (1) un SECOND effet, a cote du routage : quand le profil que l'onglet
//        tient ne figure plus dans `droleList` (la liste relue par AuthGate a
//        chaque changement d'objet session, jeton rafraichi compris), il est
//        lache sur-le-champ — repli sur le profil restant, ou KEIN_PROFIL.
//        Le routage INITIAL garde sa garde `routedRef` (sinon les bascules de
//        la demo seraient ecrasees) : ce n'est pas elle qu'on defait, c'est
//        son monopole.
//    (2) `go(v)`, le point d'etranglement de TOUTE la navigation Disposition,
//        consulte la liste fraiche AVANT de changer d'ecran, et refuse avec
//        son motif quand les deux se contredisent.
//    (3) la phrase du panneau suit le fait : « Wer die App gerade offen hat,
//        sieht die Aenderung beim naechsten Wechsel des Bildschirms. »
//
//  CE QUI RESTAIT DEBOUT, et pourquoi. La preuve ③ (prevenir l'interesse)
//  tenait encore : il n'existait pas d'adresse par COMPTE dans `passtZuWho`
//  ('dispo', 'dispo:<drole>', 'ma:*', 'ma:<id>'), et l'agent « notifications »
//  n'exportait pas `rechtEntzogenNotif`. Q20 le disait : « sinon tu le nommes
//  dans offen ». C'etait fait ; le it.fails restait.
//
//  ------------------------------------------------------------
//  03.09.2026, MATIN (suite) — ③ TOMBE A SON TOUR : PROPRIETAIRE A TRANCHE Q21.
//  La cinquieme forme d'adresse `konto:<id>` est posee (notifications/logic.js,
//  `istKontoZiel` / `kontoAdresse` / `passtZuWho`) et le payload
//  `rechtEntzogenNotif` existe (notifications/ereignisse.js). Il ne manquait
//  qu'un APPELANT : `saveRollen` sonne desormais UNE cloche par droit RETIRE
//  (vorher moins nachher), apres l'ecriture et apres la trace n158. Les trois
//  preuves du banc sont donc vertes ; il ne mesure plus une question ouverte,
//  il garde une decision rendue.
//  ------------------------------------------------------------
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SCHREIB_BEREICHE, darfSchreiben, DISPO_ALLOW, KEIN_PROFIL, ansichtenVon, startAnsicht, STATS_BASE } from "../lib/roles.js";
// 03.09.2026 (Q21) — la preuve ③ ne mesure plus un manque : elle mesure la
// cloche qui le comble, et son ADRESSE. On appelle donc la vraie fonction.
import { rechtEntzogenNotif } from "../modules/notifications/ereignisse.js";
import { istKontoZiel, passtZuWho } from "../modules/notifications/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
// 13.10.2026 — la regle d'entree de la porte Disposition a change d'ADRESSE, pas
// d'un mot : lib/profil-laden.js (`profilEinstieg`), lisible sans DOM, depuis la
// double casquette (Dimitri, Nya, Arthur). Ce banc la lit la ou elle vit.
const LIB = readFileSync(new URL("../lib/profil-laden.js", import.meta.url), "utf8");
// 03.09.2026 — le portail d'entrée : c'est LUI qui relit les droits, et sa
// relecture est le seul chemin par lequel un retrait pourrait devenir vivant.
const GATE = readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8");
// 29.10.2026 · EGRESS-TOUT : la carte a déménagé dans realtimeTabellenKarte.js (module pur) ; les deux fichiers sont lus.
const RT = readFileSync(new URL("../data/realtimeTabellen.js", import.meta.url), "utf8") + readFileSync(new URL("../data/realtimeTabellenKarte.js", import.meta.url), "utf8");

/** Le corps de `saveRollen`, du mot-clé jusqu'au `return(` du composant. */
const SAVE_ROLLEN = (() => {
  const a = APP.indexOf("const saveRollen=async()=>{");
  const b = APP.indexOf("return(<div>", a);
  return a >= 0 && b > a ? APP.slice(a, b) : "";
})();

describe("R06 · garde-fou du banc — on lit bien le vrai panneau des rôles", () => {
  it("le corps de `saveRollen` a été trouvé, et il écrit bien les rôles", () => {
    expect(SAVE_ROLLEN.length).toBeGreaterThan(200);
    expect(SAVE_ROLLEN).toContain('action:"setDroles"');
  });
  it("SAIN — le changement de rôle est tracé, avec l'avant et l'après", () => {
    // 04.11.2026 · AUD-D01-G1-009 : la trace est écrite par le SERVEUR
    // (admin-accounts → verlauf_anhaengen) ; la trace client doublait la sienne.
    const SRV = readFileSync(new URL("../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
    expect(SAVE_ROLLEN).not.toContain('logEreignis({domaene:"zugaenge"');
    expect(SAVE_ROLLEN).toContain("AUD-D01-G1-009");
    expect(SRV).toContain('setDroles: "rollen_geaendert"');
    expect(SRV).toMatch(/await spur\("setDroles", userId,\s*Array\.isArray\(vorZiel\.droles\)[^\n]*vorZiel\.drole, uniq/);
  });
  it("SAIN — on ne se retire pas à soi-même l'accès administrateur", () => {
    expect(SAVE_ROLLEN).toContain('mine(rollenEdit)&&!rollenSel.some(r=>r==="master"||r==="chefin")');
  });
  it("SAIN — un compte doit garder au moins un profil", () => {
    expect(SAVE_ROLLEN).toContain("if(!rollenSel.length)");
  });
  it("SAIN — le profil `lohn` porte bien une porte d'argent : la clôture du mois", () => {
    expect(SCHREIB_BEREICHE.abschluss.standard).toContain("lohn");
    expect(darfSchreiben("abschluss", "lohn")).toBe(true);
  });
});

// ------------------------------------------------------------
//  03.09.2026 — LE PLANCHER DE LA RÉPARATION DE DEMAIN.
//
//  Les trois preuves ci-dessous restent debout parce qu'une règle de
//  maison n'est pas tranchée. Mais deux faits, eux, sont ACQUIS et
//  portent tout le poids du jour où elle le sera. On les épingle
//  maintenant : si l'un tombe, la réparation de A12 devient beaucoup
//  plus chère, et personne ne s'en apercevrait.
// ------------------------------------------------------------
describe("R06 · A12 — ce qui est DÉJÀ acquis, et qu'il ne faut pas défaire", () => {
  it("SAIN — les droits sont relus à CHAQUE changement de session, jeton rafraîchi compris", () => {
    // La lecture elle-même…
    expect(GATE).toContain('supabase.from("profiles").select("role,drole,mitarbeiter_id,email,aktiv")');
    expect(GATE).toContain('.select("droles")');
    // … et ses dépendances : `session` en fait partie, donc elle rejoue.
    expect(GATE).toContain("}, [session, versuch]);");
    // Le jeton rafraîchi pose bien une NOUVELLE session — sans condition
    // sur l'événement : c'est ce qui fait rejouer la lecture en pleine
    // session, sans que personne ne ferme quoi que ce soit.
    expect(GATE).toContain("supabase.auth.onAuthStateChange((event, s) => {");
    expect(GATE).toContain("      setSession(s);");
  });

  it("SAIN — un profil retiré ne ressuscite pas par le choix mémorisé dans l'onglet", () => {
    // Le choix de profil vit dans sessionStorage (`josan_drole:<email>`).
    // Il n'est honoré que s'il figure ENCORE dans la liste du compte, et
    // le repli reste borné à cette liste : à la prochaine ouverture, le
    // droit retiré est bel et bien retiré — ce que la phrase du panneau
    // promet, et qu'elle tient.
    expect(LIB).toContain('if (gemerkt && liste.includes(gemerkt)) return { ziel: "dispo", drole: gemerkt };');
    expect(APP).toContain("gemerkt:rem,kontoDrole:account.drole,keinProfil:KEIN_PROFIL});");
    // 03.09.2026 — PROPRIETAIRE TRANCHE (renvoi (a)) : le repli n'est plus
    // `"master"` mais KEIN_PROFIL. Le banc epinglait l'ETAT D'AVANT ; il
    // epingle desormais la decision. La regle qu'il protege est INCHANGEE —
    // le repli reste borne a la liste du compte, donc un droit retire ne
    // ressuscite pas — mais le fond du filet est passe du trousseau le plus
    // LARGE (60 vues, `diagnose` comprise) au plus ETROIT (0 vue).
    expect(LIB).toContain("const start = liste.includes(kontoDrole) ? kontoDrole : (liste[0] || keinProfil);");
    expect(APP).not.toContain('start=droleList[0]||"master";');
    expect(LIB).not.toContain('|| "master"');
    expect(LIB).toContain("if (liste.length + (akte ? 1 : 0) > 1) return { ziel: \"wahl\" };");
    expect(APP).toContain('if(ein.ziel==="wahl"){setScreen("profilwahl");routedRef.current=true;return;}');
    // Et la déconnexion efface le choix mémorisé — sinon il sauterait le
    // sélecteur au re-login avec un profil devenu faux.
    expect(GATE).toContain('if (k && k.indexOf("josan_drole") === 0) sessionStorage.removeItem(k);');
  });

  it("le coût de la question garde sa forme — tout le socle commun et 4 domaines d'écriture restent ouverts", () => {
    // Ce que garde, jusqu'à la fermeture de l'onglet, quelqu'un dont on
    // vient de retirer `lohn`. Ces nombres sont ceux portés à Proprietaire.
    // 11.09.2026 (ordre de Proprietaire) : DE 19 A 20. L ecran `dokumentation`
    // rejoint STATS_BASE — « chaque Abteilung doit pouvoir telecharger une
    // documentation de tout ce qui se fait dans son Abteilung ». Le chiffre
    // porte a Proprietaire monte d une vue, et c est bien une vue de plus qui reste
    // ouverte jusqu a la fermeture de l onglet : ce que cette vue MONTRE, en
    // revanche, depend de `schreibRechte` relu a chaque geste, pas du menu.
    //
    // 01.10.2026 · QM3 — CE POINT FIGEAIT UN CHIFFRE, ET LE CHIFFRE A MONTE
    // POUR UNE BONNE RAISON. « abweichungen » (le registre des ecarts) est
    // entre au socle commun le 30.09 : le Lohn passe donc de vingt vues a
    // vingt et une, et le banc rougissait pour un GAIN. Deux fois deja, en
    // septembre, le meme point avait du etre rehausse a la main. Il tient
    // desormais la REGLE que ce chiffre servait a prouver, et non le chiffre :
    // le menu retire reste NON VIDE, il porte TOUT le socle commun, il ne
    // repete aucune vue, et les quatre vues de la paie y sont nommees. Le
    // compte du jour est ecrit ici pour l histoire, pas dans une attente :
    // vingt et une vues au 01.10.2026.
    expect(DISPO_ALLOW.lohn.length).toBeGreaterThan(STATS_BASE.length);
    expect(new Set(DISPO_ALLOW.lohn).size,
      "une vue comptee deux fois gonflerait le cout sans ouvrir un ecran")
      .toBe(DISPO_ALLOW.lohn.length);
    for (const v of STATS_BASE)
      expect(DISPO_ALLOW.lohn, `le socle commun a perdu ${v}`).toContain(v);
    expect(DISPO_ALLOW.lohn).toContain("dokumentation");
    expect(DISPO_ALLOW.lohn).toContain("loehne");
    expect(DISPO_ALLOW.lohn).toContain("lohnmonat");
    expect(DISPO_ALLOW.lohn).toContain("lohnauto");
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q25). Le compte passe de DEUX à TROIS :
    // `buero` (la saisie des heures de bureau) était jusqu'ici une liste
    // recopiée dans BueroTab.jsx — invisible de cette mesure alors qu'elle
    // valait exactement le même droit. Le chiffre porté à Proprietaire ne monte
    // pas parce qu'un droit a été donné : il monte parce qu'un droit qui
    // existait déjà entre enfin dans le tableau où on le compte.
    // 03.09.2026, R21 (defaut ④) — DE TROIS A QUATRE, meme raison exactement.
    // Le domaine `dateien` (fichiers et Baustellen-Postfach) n'existait pas :
    // la Lohnbuchhaltung posait DEJA des statuts sur les Lohnabrechnungen du
    // Datencenter (`datencenter/logic.js`, categorie `lohn`), par une liste
    // recopiee au milieu de l'ecran — invisible de cette mesure alors qu'elle
    // valait le meme droit. Le chiffre porte a Proprietaire monte parce qu'un
    // droit deja exerce entre dans le tableau, pas parce qu'on l'a donne.
    const schreibt = Object.keys(SCHREIB_BEREICHE).filter((b) => darfSchreiben(b, "lohn"));
    // 04.09 (ronde ABC, decision C5 sur recommandation) : lohn_abzuege et lohn_export — des droits que la
    // Lohnbuchhaltung exercait DEJA a l ecran (LohnabzuegeTab, les quatre exports) entrent dans la matrice.
    // + « lohn » (13 h) : la Freigabe du salaire entre dans la matrice (superviseur ABC).
    // 11.09.2026 (ordre de Proprietaire) : + « dokumentation ». Produire la
    // documentation de SON Abteilung et la faire sortir de la maison est un
    // acte : il entre dans la matrice, réglable, pour les quatorze profils —
    // « CHAQUE Abteilung doit pouvoir télécharger une documentation ». Le
    // chiffre porté à Proprietaire monte donc d'un domaine ici aussi ; ce que la
    // Lohnbuchhaltung peut documenter, en revanche, reste SA seule Abteilung.
    // 17.09.2026 (ordre de Proprietaire, Gate Sweep) : + SIX. La Lohnbuchhaltung
    // traitait deja les Antraege (LohnabzuegeTab joue `abzugStornieren` et
    // `vorschussAbziehen`), inscrivait deja une Abwesenheit, ecrivait deja ses
    // messages, ses taches, ses cloches et ses quittances de lecture — six
    // metiers qui n avaient AUCUN domaine ou ce droit puisse se lire ni se
    // retirer. Le chiffre monte parce que six droits deja exerces entrent dans
    // le tableau, pas parce qu on les a donnes.
    // 29.09 (Z1, clause 226) : « zeitbefund », l'entrée UNIQUE de la saisie
    // des heures de chantier, entre dans la matrice — juste après durchfuehrung.
    // 29.09 (Wortlaut 243, décision de Proprietaire) : + « akte ». Ouvrir le
    // dossier d'un chantier est un geste des quatorze profils (« le bouton
    // doit s'afficher pour tout le monde »). Ici, le chiffre porté à Proprietaire
    // monte d'un domaine parce que Proprietaire l'a DONNÉ, et c'est écrit.
    // 30.09 (Wortlaut 251, « oui pour tous les profils, continue ») : +
    // « dokument-senden ». Envoyer un document dans l'app, PDF joint, aux
    // concernés : un droit DONNÉ aux quatorze, retirable par la GF.
    // 01.10.2026 (QM1, Wortlaut 286) : + « nichtkonformitaet_melden ». SIGNALER
    // un écart est ouvert à TOUS les profils, et c'est le seul des trois
    // domaines du registre qui le soit : l'ÉVALUER et le FERMER restent à la
    // Geschäftsführung, au Teamleiter et au Qualitätsmanagement, et la
    // fermeture au seul couple Geschäftsführung-Administrator. Le chiffre
    // porté à Proprietaire monte donc d'un domaine pour la Lohnbuchhaltung, et il
    // monte parce qu'un droit lui a été DONNÉ — celui de dire qu'elle a vu
    // quelque chose qui ne va pas. Les deux autres sont absents de cette liste,
    // et leur absence est la preuve que le cloisonnement tient.
    // 27.10.2026 R3.3 Inhaber-Entscheid : + « lohnkosten_ablage » — le droit de DÉPOSER l agregat des
    // coûts salariaux par chantier (state:lohnkosten) lui est DONNÉ ; un domaine neuf, rien d autre ne bouge.
    // 28.10.2026 · Koordinator 28.10, 13:3x (PR #18) : neue Domäne `dossier`, qm verpasst vier statt drei
    // Schreibrechte — Lücke state:dossiers ohne Matrixzeile geschlossen. La Lohnbuchhaltung tenait DÉJÀ ses
    // dossiers (dossierRepository, jugé « est-ce un profil ») : un droit déjà exercé entre dans le tableau.
    expect(schreibt).toEqual(["durchfuehrung", "zeitbefund", "abschluss", "buero", "dateien",
      "lohnkosten_ablage", "lohn", "lohn_abzuege", "lohn_export", "dokumentation",
      "antraege", "abwesenheit", "nachrichten", "koordination", "akte", "dokument-senden",
      "nichtkonformitaet_melden", "dossier", "urlaubkonto", "meldungen", "lesequittung"]);   // + urlaubkonto : QCM B7 b (Inhaber 30.10.2026, « la paie … peut lire et écrire » les congés) — un domaine neuf DONNÉ, rien d autre ne bouge
    for (const eng of ["nichtkonformitaet", "nichtkonformitaet_abschluss"]) {
      expect(schreibt, `la Lohnbuchhaltung ne doit pas pouvoir « ${eng} »`).not.toContain(eng);
    }
  });

  // ------------------------------------------------------------
  //  03.09.2026 (17 h) — CE QUI RESTAIT APRÈS Q20, ET QUI EST FERMÉ.
  //
  //  Q20 avait posé la relecture (l'effet qui lâche un profil disparu du
  //  compte, et `go()` qui consulte la liste fraîche). Re-mesuré ce soir : la
  //  session vivante gardait encore TROIS choses, toutes du côté de
  //  `abschluss`, le domaine qui fige la photo de la paie.
  //   (1) LE MENU LATÉRAL appelait `setView(id)` NU : la surface de
  //       navigation la plus empruntée de l'app contournait le point
  //       d'étranglement de Q20 — la garde existait, le chemin réel ne la
  //       traversait pas.
  //   (2) LE MENU SE CALCULAIT SUR `ansichtenVon(drole)` SEUL, sans la liste
  //       fraîche du compte : dans le rendu qui précède l'effet, les 19 vues
  //       du profil retiré étaient encore listées, et cliquables.
  //   (3) L'ÉCRAN DÉJÀ OUVERT SURVIVAIT AU RETRAIT : `view` était un
  //       `useState` reposé par un effet, donc APRÈS le rendu. Quelqu'un
  //       ASSIS sur `lohnmonat` gardait l'écran et ses boutons d'écriture —
  //       « au prochain écran » ne dit rien à qui ne change pas d'écran.
  //
  //  La règle est extraite en fonction PURE (`dispoSitzung`) et jouée une
  //  branche après l'autre par le banc voisin
  //  `src/__tests__/agenten-reparatur-app-die-schale-der-drei-loecher.test.js`.
  //  Ici on épingle le BRANCHEMENT, pour qu'il ne se défasse pas en silence.
  // ------------------------------------------------------------
  it("SAIN — menu, écran RENDU et domaines d'écriture viennent d'UNE seule dérivation", () => {
    expect(APP).toContain("export const dispoSitzung=({drole,droleList=null,ansicht=null,schreibRechte=null}={})=>{");
    expect(APP).toContain("const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});");
    expect(APP).toContain("const allow=sitzung.menu;");
    expect(APP).toContain("const view=sitzung.ansicht;");
    // (1) le menu latéral traverse enfin `go()`.
    // AUDIT-2 G1 (07.11, jeton A ld37) : la tête comptée ouvre l'écran qui porte le compte (zentraleZiel) ; toujours par go(), le menu se ferme seulement si go() a ouvert.
    expect(APP).toContain("onClick={()=>{if(go(zk?zentraleZiel(zk.glieder,zaehler,id):id))setMenuOpen(false);}}");
    expect(APP).not.toContain("onClick={()=>{setView(id);setMenuOpen(false);}}");
    // (3) l'état ne porte plus que le CHOIX de l'onglet.
    expect(APP).toContain("const[gewaehlteAnsicht,setView]=useState(()=>startAnsicht(drole));");
    // …et l'effet de rangement écoute AUSSI la liste fraîche du compte.
    expect(APP).toContain('},[drole,(props.droleList||[]).join("|")]);');
  });
});

describe("R06 · A12 — l'effet d'un retrait de droit", () => {
  // 03.09.2026 — RESTE DEBOUT, ET C'EST VOULU. La phrase dit AUJOURD'HUI
  // la vérité : `routedRef` fige `session.drole` pour la vie de l'onglet.
  // L'effacer sans changer le comportement transformerait une phrase
  // gênante mais exacte en silence trompeur — la personne qui règle ne
  // saurait plus que le retrait attend. Elle ne peut donc partir qu'AVEC
  // la décision de Proprietaire (question A du rapport de ce tick).
  // 03.09.2026 — RETOURNEE EN it(). La phrase disait la verite tant que
  // `routedRef` figeait `session.drole` pour la vie de l'onglet ; Q20 a defait
  // ce monopole, donc la phrase est devenue FAUSSE et devait partir avec lui.
  // L'ancienne redaction est citee ici, en negatif, pour qu'elle ne revienne
  // pas par megarde le jour ou quelqu'un « restaurerait » l'ecran.
  it("① l'écran ne promet plus que le retrait attend la prochaine ouverture", () => {
    expect(APP).not.toContain("Die Person sieht die neue Rolle beim nächsten Öffnen der App.");
    expect(APP).toContain("Die Rolle wird sofort gespeichert. Wer die App gerade offen hat, sieht die Änderung beim nächsten Wechsel des Bildschirms.");
  });

  // ------------------------------------------------------------
  //  03.09.2026 — ② A CHANGE DE QUESTION, PARCE QUE PROPRIETAIRE A TRANCHE.
  //
  //  L'ancienne redaction exigeait un mot de COUPURE dans `saveRollen`
  //  (`signOut|abmelden|revoke|sitzung|invalidate`) : c'etait UNE des trois
  //  lectures possibles portees a Proprietaire, pas la regle. La regle rendue est
  //  la deuxieme : on ne coupe pas la session — on RELIT les droits. Un banc
  //  n'a pas le droit d'interdire ce qui a ete tranche : il mesure desormais
  //  la relecture, et il rougira si elle disparait.
  //
  //  Ce qui est mesure, dans le texte reel de src/legacy/App.jsx :
  //   · le second effet existe et compare le profil de l'onglet a la liste
  //     fraiche du compte ;
  //   · son repli est KEIN_PROFIL, jamais "master" ;
  //   · `go()` relit AVANT de changer d'ecran ;
  //   · et le routage INITIAL garde sa garde `routedRef` — le monopole tombe,
  //     pas la garde (sinon les bascules de la demo seraient ecrasees).
  // ------------------------------------------------------------
  it("② un rôle retiré est relu par la session vivante — au prochain écran", () => {
    // (1) l'effet de relecture, et sa comparaison
    expect(APP).toContain("if(!jetzt||droleList.includes(jetzt))return;");
    expect(APP).toContain("const neu=droleList[0]||KEIN_PROFIL;");
    expect(APP).toContain('setSession({role:"dispo",drole:neu});');
    // (2) le choix memorise de l'onglet ne ressuscite pas le droit retire
    expect(APP).toContain("if(sessionStorage.getItem(droleKey)===jetzt)sessionStorage.removeItem(droleKey);");
    // (3) `go()` relit AVANT le changement d'ecran
    expect(APP).toContain("const droleFrisch=props.droleList;");
    expect(APP).toContain("const rechtNochDa=()=>!Array.isArray(droleFrisch)||!droleFrisch.length||droleFrisch.includes(drole);");
    // 30.09.2026 · D5 — `go()` prend une ANCRE en second argument (section 4A,
    // règle ④ : « la file, les cloches et la recherche envoient à l'endroit
    // exact »). La garde de Q20 ne bouge pas d'une lettre — elle est relue
    // AVANT le changement d'écran, comme hier — et le banc exige en plus que
    // l'ancre soit portée, et portée SANS animation (la digue du 23.09).
    expect(APP).toContain("const go=(v,ziel)=>{if(ziel&&ziel.genau&&rechtNochDa()&&allow.includes(v)){");   // FONCTIONS-1 24.12 : die genaue Stelle fragt dasselbe Recht
    expect(APP).toContain("if(rechtNochDa()&&allow.includes(v)){setView(v);");
    expect(APP).toContain("if(ziel&&ziel.anker)zumAnker(ziel.anker);");
    expect(APP).toContain('behavior:"instant"');
    // (4) et le refus n'est pas muet — decision du 11.08, « plus de clic en silence »
    expect(APP).toContain("Deine Rolle wurde geändert. Diese Ansicht ist für dein Profil nicht mehr freigegeben.");
  });

  it("② — la porte d'entrée ne replie plus sur le trousseau du Master", () => {
    // Les TROIS replis « master » de la porte d'entree sont partis.
    expect(APP).not.toContain('let start=account.drole||droleList[0]||"master";');
    expect(APP).not.toContain('drole={session?.drole||"master"}');
    expect(LIB).toContain("const start = liste.includes(kontoDrole) ? kontoDrole : (liste[0] || keinProfil);");
    expect(APP).toContain('setSession({role:"dispo",drole:ein.drole});');
    expect(APP).toContain("drole={session?.drole||KEIN_PROFIL}");
    // Et le compte sans profil connu LE LIT, au lieu d'un menu vide muet.
    expect(APP).toContain("{drole===KEIN_PROFIL&&");
    expect(APP).toContain("tt(KEIN_PROFIL_TEXT)");
    // Le chiffre de la decision : 0 vue contre 19 (le profil `lohn` du recit).
    expect(ansichtenVon(KEIN_PROFIL)).toEqual([]);
    expect(startAnsicht(KEIN_PROFIL)).toBe("konto");
  });

  it("le contexte de ② est mesuré, pas supposé — `profiles` n'est pas dans la carte du temps réel", () => {
    expect(RT).toContain("const KARTE = {");
    expect(RT).not.toContain("profiles:");
    expect(APP).toContain("if(routedRef.current||!account)return;");
  });

  // ------------------------------------------------------------
  //  03.09.2026, MATIN — ③ SE RETOURNE EN it(), PARCE QUE Q21 A ÉTÉ TRANCHÉE.
  //
  //  L'ancienne rédaction (conservée ci-dessous en récit) mesurait un MANQUE :
  //  « la maison a une cloche et elle sait viser un profil ; le changement de
  //  droits ne l'emprunte pas » — et la relecture du 03.09 avait chiffré
  //  pourquoi la réparation était bloquée : `passtZuWho` ne connaissait que
  //  'dispo', 'dispo:<drole>', 'ma:*' et 'ma:<id>'. Un compte Dispo n'avait
  //  pas d'adresse à lui ; prévenir par `dispo:lohn` aurait prévenu les 1..n
  //  porteurs du profil ET l'Administrator — l'inverse de ce qu'on veut dire.
  //
  //  Q21 a posé les deux pièces qui manquaient : la CINQUIÈME forme d'adresse
  //  `konto:<id>` (notifications/logic.js) et le payload `rechtEntzogenNotif`
  //  (notifications/ereignisse.js). Il ne restait qu'un appelant : `saveRollen`
  //  l'a. La preuve ne mesure donc plus un manque — elle mesure la cloche, son
  //  adresse, et le fait qu'elle ne sonne QUE pour un droit RETIRÉ.
  // ------------------------------------------------------------
  it("③ le retrait est signalé à l'intéressé, il ne se découvre pas au hasard", () => {
    // (1) `saveRollen` emprunte bien la cloche — l'assertion d'origine, mot
    //     pour mot, pour que le retournement se lise sans interprétation.
    expect(SAVE_ROLLEN).toMatch(/meldungsDienst|notification|melde/i);
    // (2) …et c'est la cloche de Q21, pas une autre.
    expect(APP).toContain("rechtEntzogenNotif");
    expect(SAVE_ROLLEN).toContain("rechtEntzogenNotif({");
    expect(SAVE_ROLLEN).toContain("kontoId:ziel.id");
    expect(SAVE_ROLLEN).toContain("notificationsRepository.sende(n)");
    // (3) elle sonne pour ce qui est RETIRÉ (vorher moins nachher), jamais
    //     pour un droit AJOUTÉ : la question posée est « qu'est-ce que je
    //     perds ». L'AVANT est capturé avant l'écriture, sinon il n'existerait
    //     plus au moment de le comparer.
    expect(SAVE_ROLLEN).toContain("const entzogen=altListe.filter(d=>!rollenSel.includes(d));");
    expect(SAVE_ROLLEN).toContain("const altListe=droleListe(rollenEdit);");
    // …et `ziel`, la ligne que le banc n°169 ⑥ épingle : ce banc-là découpe
    // le handler au DERNIER `const ` avant l'appel admin, donc la ligne neuve
    // se range AVANT elle. (04.11.2026 · AUD-D01-G1-009 : `alt` est parti avec
    // la trace client ; l'avant/après est tracé par le serveur.)
    expect(SAVE_ROLLEN).toContain("const ziel=rollenEdit;");
    expect(SAVE_ROLLEN.indexOf("const altListe=droleListe(rollenEdit);"))
      .toBeLessThan(SAVE_ROLLEN.indexOf("const ziel=rollenEdit;"));
    expect(SAVE_ROLLEN.indexOf("const altListe=droleListe(rollenEdit);"))
      .toBeLessThan(SAVE_ROLLEN.indexOf('callAdmin({action:"setDroles"'));
    // (4) le domaine d'écriture n'est nommé que s'il est VRAIMENT perdu — un
    //     profil restant peut encore l'ouvrir.
    expect(SAVE_ROLLEN).toContain("darfSchreiben(b,d,srMatrix)&&!rollenSel.some(r=>darfSchreiben(b,r,srMatrix))");
    // (5) après l'écriture (dont la trace serveur fait partie, AUD-D01-G1-009) :
    //     une cloche perdue se rattrape, un enregistrement annulé par une cloche, non.
    expect(SAVE_ROLLEN.indexOf('callAdmin({action:"setDroles"'))
      .toBeLessThan(SAVE_ROLLEN.indexOf("rechtEntzogenNotif({"));
    expect(SAVE_ROLLEN).toContain('.catch(e=>console.warn("[rollen] notification",e))');
  });

  it("③ — l'avis va au COMPTE, pas aux 1..n porteurs du profil", () => {
    const n = rechtEntzogenNotif({ kontoId: "KTO-7", name: "Anna Weber",
      drole: "Lohnbuchhaltung", bereich: "Monatsabschluss", wer: "Proprietaire" });
    expect(istKontoZiel(n.an), "la cinquième forme d'adresse").toBe(true);
    expect(n.an).toBe("konto:KTO-7");
    // L'intéressée le reçoit…
    expect(passtZuWho(n, { art: "dispo", drole: "lohn", kontoId: "KTO-7" })).toBe(true);
    // … son collègue du MÊME profil, non — c'est tout l'objet de Q21.
    expect(passtZuWho(n, { art: "dispo", drole: "lohn", kontoId: "KTO-9" })).toBe(false);
    // … et l'Administrator, qui voit pourtant TOUT le trafic Dispo, non plus.
    expect(passtZuWho(n, { art: "dispo", drole: "master" })).toBe(false);
    // `kritisch` : elle ne se perd pas dans un défilement de cloche.
    expect(n.prioritaet).toBe("kritisch");
  });
});
