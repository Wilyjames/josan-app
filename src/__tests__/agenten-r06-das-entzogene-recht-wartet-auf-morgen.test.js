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
//  banc. Wilfrid tranche ; ce banc mesure seulement que l'app promet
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
//      rend la décision de Wilfrid bon marché.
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
//      Wilfrid avec leurs chiffres. Deux faits SAINS neufs sont épinglés
//      ci-dessous (la relecture horaire ; le choix de profil qui ne
//      ressuscite pas un droit retiré) : ils sont le PLANCHER sur lequel
//      la réparation de demain s'appuiera, et ils rougiront le jour où
//      quelqu'un les défera par mégarde.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SCHREIB_BEREICHE, darfSchreiben, DISPO_ALLOW } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
// 03.09.2026 — le portail d'entrée : c'est LUI qui relit les droits, et sa
// relecture est le seul chemin par lequel un retrait pourrait devenir vivant.
const GATE = readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8");
const RT = readFileSync(new URL("../data/realtimeTabellen.js", import.meta.url), "utf8");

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
    expect(SAVE_ROLLEN).toContain('aktion:"rollen_geaendert"');
    expect(SAVE_ROLLEN).toContain("vorher:alt");
    expect(SAVE_ROLLEN).toContain("nachher:rollenSel.join");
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
    expect(APP).toContain("if(rem&&droleList.includes(rem))start=rem;");
    expect(APP).toContain('if(!droleList.includes(start))start=droleList[0]||"master";');
    expect(APP).toContain("if(droleList.length>1&&!(rem&&droleList.includes(rem))){");
    // Et la déconnexion efface le choix mémorisé — sinon il sauterait le
    // sélecteur au re-login avec un profil devenu faux.
    expect(GATE).toContain('if (k && k.indexOf("josan_drole") === 0) sessionStorage.removeItem(k);');
  });

  it("le coût de la question est CHIFFRÉ — 19 vues et 2 domaines d'écriture restent ouverts", () => {
    // Ce que garde, jusqu'à la fermeture de l'onglet, quelqu'un dont on
    // vient de retirer `lohn`. Ces nombres sont ceux portés à Wilfrid.
    expect(DISPO_ALLOW.lohn).toHaveLength(19);
    expect(DISPO_ALLOW.lohn).toContain("loehne");
    expect(DISPO_ALLOW.lohn).toContain("lohnmonat");
    expect(DISPO_ALLOW.lohn).toContain("lohnauto");
    const schreibt = Object.keys(SCHREIB_BEREICHE).filter((b) => darfSchreiben(b, "lohn"));
    expect(schreibt).toEqual(["durchfuehrung", "abschluss"]);
  });
});

describe("R06 · A12 — l'effet d'un retrait de droit", () => {
  // 03.09.2026 — RESTE DEBOUT, ET C'EST VOULU. La phrase dit AUJOURD'HUI
  // la vérité : `routedRef` fige `session.drole` pour la vie de l'onglet.
  // L'effacer sans changer le comportement transformerait une phrase
  // gênante mais exacte en silence trompeur — la personne qui règle ne
  // saurait plus que le retrait attend. Elle ne peut donc partir qu'AVEC
  // la décision de Wilfrid (question A du rapport de ce tick).
  it.fails("① l'écran ne promet pas que le retrait attend la prochaine ouverture", () => {
    expect(APP).not.toContain("Die Person sieht die neue Rolle beim nächsten Öffnen der App.");
  });

  it.fails("② retirer un rôle touche la session vivante de la personne visée", () => {
    // Un seul de ces mots suffirait : couper la session, la marquer périmée,
    // ou invalider ce que son navigateur tient. Aucun n'est là.
    //
    // 03.09.2026 — et aucun canal ne pourrait le pousser non plus : la
    // carte du temps réel n'abonne pas `profiles` (voir l'assertion de
    // contexte juste dessous). Le seul chemin ouvert reste la relecture
    // horaire du jeton, que `routedRef` jette. Trois lectures possibles,
    // chiffrées, sont portées à Wilfrid (question A).
    expect(SAVE_ROLLEN).toMatch(/signOut|abmelden|revoke|sitzung|invalidate/i);
  });

  it("le contexte de ② est mesuré, pas supposé — `profiles` n'est pas dans la carte du temps réel", () => {
    expect(RT).toContain("const KARTE = {");
    expect(RT).not.toContain("profiles:");
    expect(APP).toContain("if(routedRef.current||!account)return;");
  });

  it.fails("③ le retrait est signalé à l'intéressé, il ne se découvre pas au hasard", () => {
    // La maison a une cloche (`meldungsDienst`) et elle sait viser un
    // profil ; le changement de droits ne l'emprunte pas.
    //
    // 03.09.2026 — mesuré : « viser un profil » est justement le
    // problème. `passtZuWho` ne connaît que 'dispo', 'dispo:<drole>',
    // 'ma:*' et 'ma:<id>' ; un compte Dispo n'a pas d'adresse à lui.
    // Prévenir par `dispo:lohn` préviendrait les 1..n porteurs du profil
    // ET l'Administrator. Il manque une adresse par COMPTE — décision
    // d'architecture portée à Wilfrid (question B).
    expect(SAVE_ROLLEN).toMatch(/meldungsDienst|notification|melde/i);
  });
});
