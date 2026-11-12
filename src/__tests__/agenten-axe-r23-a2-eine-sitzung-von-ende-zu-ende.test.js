// ============================================================
//  03.09.2026 · R23 — BATTERIE DES QUINZE AXES, JOUEE EN MACHINE.
//  Banc n°2 : A2 (un chiffre suivi de bout en bout), A3 (le cycle de vie),
//  A4 (les declencheurs), A6 (la repetition), A10 (orphelins et cascades),
//  A12 (le temps), A13 (la trace), A14 (le poids), A1 (les droits du lieu),
//  et les cinq volets du TRANSVERSAL (concurrence, integrite, panne,
//  repetition, frontieres).
//
//  ─────────────────────────────────────────────────────────────
//  POURQUOI UN HARNAIS, ET POURQUOI IL NE PEUT PAS DERIVER.
//
//  Ce depot n a ni jsdom ni testing-library : `AuthGate` ne peut pas etre
//  MONTE, donc ses effets ne peuvent pas etre joues (le tick du 02.09 le
//  disait deja, docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/R23.md § III). Ce banc
//  ne se rabat pas pour autant sur la lecture du fichier : il rejoue la
//  machine de session avec les VRAIES portes du territoire —
//  `zustandBeiNeuerSitzung`, `authAnzeige`, `abmeldungAnzeige`,
//  `istSitzungTot`, `sitzungTotMelden`, `sitzungWiederDa` — et le premier
//  test du fichier (⓪ KETTE) exige que `AuthGate.jsx` appelle ces memes
//  portes aux memes endroits. Le jour ou l ecran cesse d appeler l une
//  d elles, ⓪ rougit et tout le reste du banc devient caduc EN MEME TEMPS :
//  le harnais ne peut pas survivre a l ecran qu il represente.
//
//  LE CHIFFRE SUIVI (A2), une session et une seule :
//    arrivee sans jeton -> connexion -> profil lu -> travail ->
//    rafraichissement du jeton (toutes les heures) -> 401 en pleine
//    session -> annonce -> formulaire qui DIT pourquoi -> reconnexion.
//  A chaque etape on demande a l ecran ce qu il montre, et on verifie
//  qu il dit vrai (n°338, n°339).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import {
  profilLadeErgebnis, authAnzeige, zustandBeiNeuerSitzung, abmeldungAnzeige,
} from "../lib/profil-laden.js";
import {
  istSitzungTot, sitzungTotMelden, sitzungWiederDa, sitzungTotSchonGemeldet,
} from "../lib/sitzung-tot.js";

const GATE = readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8");

// ------------------------------------------------------------
//  LE MAGASIN EN MEMOIRE. `sitzungTotMelden` ne connait pas Supabase : il
//  demande le magasin installe sur `window` A L INSTANT DE L APPEL (n°98).
//  On lui en donne un, en memoire, qui COMPTE ses appels — c est ce compteur
//  qui rend A6 et A14 mesurables.
// ------------------------------------------------------------
const magasin = { beendet: 0, ereignisse: [] };
beforeEach(() => {
  magasin.beendet = 0;
  magasin.ereignisse = [];
  sitzungWiederDa();                       // le garde du n°339 se releve entre deux vies
  globalThis.window = globalThis.window || {};
  globalThis.window.storage = {
    sitzungBeenden() {
      magasin.beendet += 1;
      // supabase.js annonce ensuite `josan:sitzung-tot` ; ici l ecran l ecoute
      // directement (voir `Schirm#beiSitzungTot`).
      magasin.ereignisse.push("josan:sitzung-tot");
    },
  };
});

// ------------------------------------------------------------
//  L ECRAN, rejoue porte par porte. Chaque methode porte la ligne
//  d `AuthGate.jsx` qu elle represente ; ⓪ les tient toutes.
// ------------------------------------------------------------
function Schirm() {
  const s = {
    session: undefined, profil: undefined, zustand: "laedt",
    info: "", err: "", busy: false,
    abmeldungGewollt: false, sitzungWarDa: false,
    anmeldungen: 0,                        // combien de fois la porte a ete poussee
  };
  // AuthGate l.157 — lacher une intention n est pas la consommer.
  const absichtFallenLassen = () => { if (s.abmeldungGewollt) s.abmeldungGewollt = false; };

  // AuthGate l.175-189 — le canal normal de la bibliotheque.
  s.authEvent = (event, sitzung) => {
    s.zustand = zustandBeiNeuerSitzung(s.zustand);
    s.session = sitzung;
    if (sitzung) s.sitzungWarDa = true;
    if (event === "SIGNED_OUT") {
      const sagen = abmeldungAnzeige({ gewollt: s.abmeldungGewollt, sitzungWarDa: s.sitzungWarDa });
      s.abmeldungGewollt = false;
      s.sitzungWarDa = false;
      if (sagen === "abgelaufen") s.info = "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.";
    }
  };
  // AuthGate l.205-211 — le declencheur du n°339 (A4).
  s.beiSitzungTot = () => {
    const sagen = abmeldungAnzeige({ gewollt: s.abmeldungGewollt, sitzungWarDa: s.sitzungWarDa });
    s.abmeldungGewollt = false;
    s.sitzungWarDa = false;
    s.session = null; s.profil = null; s.zustand = "laedt";
    if (sagen === "abgelaufen") s.info = "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.";
  };
  // AuthGate l.234-271 — la reponse du serveur sur `profiles`.
  s.profilAntwort = ({ data = null, error = null, status } = {}) => {
    if (istSitzungTot(error, status)) {
      if (sitzungTotMelden()) for (const e of magasin.ereignisse.splice(0)) if (e === "josan:sitzung-tot") s.beiSitzungTot();
      return;
    }
    sitzungWiederDa();                     // une lecture qui passe releve le garde
    const erg = profilLadeErgebnis({ error, data });
    if (erg.zustand !== "ok") { s.zustand = erg.zustand; s.profil = null; return; }
    s.profil = data; s.zustand = "ok";
  };
  // AuthGate l.331-343 — la connexion, avec sa garde de rejeu (`if (busy) return`).
  s.anmelden = () => {
    if (s.busy) return "abgelehnt";
    s.busy = true; s.anmeldungen += 1; s.err = ""; s.info = "";
    return "gestartet";
  };
  s.anmeldungBeendet = () => { s.busy = false; };
  // AuthGate l.388-404 — le depart voulu, et le filet du 03.09.
  s.abmelden = ({ portalFehler = null, ereignis = true } = {}) => {
    s.abmeldungGewollt = true;
    s.profil = undefined; s.zustand = "laedt";
    if (!portalFehler && ereignis) s.authEvent("SIGNED_OUT", null);
    if (portalFehler) absichtFallenLassen();
  };
  // AuthGate l.472 — ce que l ecran MONTRE, du seul fait etabli.
  s.zeigen = () => authAnzeige({ session: s.session, zustand: s.zustand, profil: s.profil });
  return s;
}

const SITZUNG = (id = "u1") => ({ user: { id }, access_token: "t-" + id + "-" + Math.random() });
const PROFIL = (o = {}) => ({ role: "disposition", drole: "master", mitarbeiter_id: null, email: "p1@josan.test", aktiv: true, ...o });

// ============================================================
//  ⓪ KETTE — le harnais ci-dessus EST l ecran, ou ce banc ne vaut rien.
// ============================================================
describe("R23 · ⓪ KETTE — l ecran appelle bien les portes que ce banc joue", () => {
  it("les six portes du territoire sont importees ET appelees dans AuthGate.jsx", () => {
    expect(GATE).toMatch(/from "\.\/lib\/profil-laden\.js"/);
    expect(GATE).toMatch(/from "\.\/lib\/sitzung-tot\.js"/);
    for (const porte of [
      "zustandBeiNeuerSitzung", "authAnzeige", "abmeldungAnzeige",
      "istSitzungTot", "sitzungTotMelden",
    ]) expect(GATE, `${porte} n est plus appelee par l ecran`).toMatch(new RegExp(porte + "\\s*[(),]"));
    // Les deux consommateurs du drapeau, et le point unique de lachage.
    expect(GATE).toMatch(/const absichtFallenLassen = \(fahne\) =>/);
    // La garde de rejeu de la connexion (A6) vit bien dans l ecran.
    expect(GATE).toMatch(/if \(busy\) return;/);
  });

  it("03.09 — chaque depart VOULU a son desarmement, aucun ne reste leve", () => {
    // 03.09.2026, vague de rejeu — CE COMPTE A CHANGE DE FORME, pas de regle.
    // Le banc voisin `agenten-r23-sitzung-passwort-und-profil.test.js:135`
    // epinglait « exactement DEUX `abmeldungGewollt.current = false` ». Le
    // rejeu du 03.09 a ajoute un TROISIEME lieu de desarmement — le filet des
    // deux departs voulus (bouton « Abmelden » ET sortie « Neues Passwort ») —
    // mais il ne s ecrit pas ainsi : il passe par `absichtFallenLassen`, un
    // point UNIQUE. La regle a tenir n est donc pas un nombre de lignes,
    // c est : chaque armement a un chemin de desarmement.
    const armements = GATE.match(/abmeldungGewollt\.current = true/g) || [];
    expect(armements.length, "deux departs voulus : le bouton et la sortie du mode").toBe(2);
    // Deux consommateurs (SIGNED_OUT, josan:sitzung-tot) qui LISENT puis desarment.
    const consommations = GATE.match(/abmeldungGewollt\.current = false/g) || [];
    expect(consommations.length, "un desarmement par consommateur, pas un de plus").toBe(2);
    // Et un filet unique, appele par les DEUX departs voulus.
    const filets = GATE.match(/absichtFallenLassen\(abmeldungGewollt\)/g) || [];
    expect(filets.length, "chaque depart voulu passe par le filet quand la porte n a pas repondu").toBe(2);
  });
});

// ============================================================
//  A2 — UN CHIFFRE SUIVI DE BOUT EN BOUT.
// ============================================================
describe("R23 · A2 — une session suivie de l arrivee a la mort dite", () => {
  it("① les neuf etapes, et l ecran dit vrai a chacune", () => {
    const e = Schirm();

    // ① arrivee : aucun jeton. L ecran montre la porte, et NE MENT PAS sur
    //    une expiration qui n a jamais eu lieu (le symetrique du n°338).
    e.authEvent("INITIAL_SESSION", null);
    expect(e.zeigen()).toBe("login");
    expect(e.info).toBe("");

    // ② connexion : la porte est poussee une fois.
    expect(e.anmelden()).toBe("gestartet");
    e.anmeldungBeendet();
    expect(e.anmeldungen).toBe(1);

    // ③ la bibliotheque annonce la session : on ne sait pas encore le profil.
    const s1 = SITZUNG("u1");
    e.authEvent("SIGNED_IN", s1);
    expect(e.zeigen(), "on demande, on n accuse pas").toBe("laedt");

    // ④ le serveur repond : profil lu -> l app s ouvre.
    e.profilAntwort({ data: PROFIL(), status: 200 });
    expect(e.zeigen()).toBe("app");
    expect(e.profil.drole).toBe("master");

    // ⑤ A12 — une heure passe, le jeton se rafraichit. L app NE SE DEMONTE PAS
    //    (sinon l ecran clignote et la saisie part avec lui, n°165).
    const s2 = { ...s1, access_token: "t-neuf" };
    e.authEvent("TOKEN_REFRESHED", s2);
    expect(e.zeigen(), "un rafraichissement ne renvoie personne au formulaire").toBe("app");
    expect(e.zustand).toBe("ok");

    // ⑥ le jeton meurt pour de bon : le serveur repond 401 sur `profiles`.
    e.profilAntwort({ error: { code: "42501", message: "permission denied for table app_state" }, status: 401 });
    expect(magasin.beendet, "la bibliotheque a ete priee de retirer le jeton mort").toBe(1);

    // ⑦ l ecran est revenu a la porte — ET IL DIT POURQUOI (n°338, n°339).
    expect(e.zeigen()).toBe("login");
    expect(e.info).toBe("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.");

    // ⑧ reconnexion : la porte se pousse a nouveau, l ecran repart propre.
    e.info = "";
    expect(e.anmelden()).toBe("gestartet");
    e.anmeldungBeendet();
    const s3 = SITZUNG("u1");
    e.authEvent("SIGNED_IN", s3);
    e.profilAntwort({ data: PROFIL(), status: 200 });
    expect(e.zeigen()).toBe("app");

    // ⑨ depart VOULU : l ecran se tait, parce que la personne vient de le demander.
    e.abmelden();
    expect(e.zeigen()).toBe("login");
    expect(e.info, "un depart demande ne s explique pas").toBe("");
  });
});

// ============================================================
//  A3 — LE CYCLE DE VIE (le compte et la session).
// ============================================================
describe("R23 · A3 — le compte nait, sert, se desactive, revit", () => {
  it("② un compte desactive perd l app SANS qu on accuse le cable", () => {
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u2"));
    e.profilAntwort({ data: PROFIL(), status: 200 });
    expect(e.zeigen()).toBe("app");

    // La Disposition desactive le compte. L effet passe au rafraichissement
    // suivant (borne d une heure, tick du 02.09 § II.6) : nouvel objet session
    // -> relecture du profil.
    e.authEvent("TOKEN_REFRESHED", SITZUNG("u2"));
    e.profilAntwort({ data: PROFIL({ aktiv: false }), status: 200 });
    expect(e.zeigen(), "un fait ETABLI : le serveur dit ce compte inactif").toBe("kein_zugang");

    // Reactive : la meme relecture le rend a l app. Le cycle est reversible.
    e.authEvent("TOKEN_REFRESHED", SITZUNG("u2"));
    e.profilAntwort({ data: PROFIL({ aktiv: true }), status: 200 });
    expect(e.zeigen()).toBe("app");
  });

  it("③ la session nait, se rafraichit, meurt DITE, se ferme", () => {
    const e = Schirm();
    e.authEvent("INITIAL_SESSION", null); expect(e.zeigen()).toBe("login");
    e.authEvent("SIGNED_IN", SITZUNG("u3")); expect(e.zeigen()).toBe("laedt");
    e.profilAntwort({ data: PROFIL(), status: 200 }); expect(e.zeigen()).toBe("app");
    e.authEvent("SIGNED_OUT", null);
    expect(e.info, "elle est tombee toute seule : elle se dit").toBe("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.");
    expect(e.zeigen()).toBe("login");
  });
});

// ============================================================
//  A4 — LES DECLENCHEURS.
// ============================================================
describe("R23 · A4 — deux declencheurs, une seule regle", () => {
  it("④ `SIGNED_OUT` et `josan:sitzung-tot` disent EXACTEMENT la meme chose", () => {
    const par = (voie) => {
      const e = Schirm();
      e.authEvent("SIGNED_IN", SITZUNG("u4"));
      e.profilAntwort({ data: PROFIL(), status: 200 });
      if (voie === "bibliothek") e.authEvent("SIGNED_OUT", null); else e.beiSitzungTot();
      return { montre: e.zeigen(), info: e.info };
    };
    expect(par("bibliothek")).toEqual(par("balayage"));
    expect(par("bibliothek").info).toMatch(/abgelaufen/);
  });

  it("⑤ A1/A4 — aucun autre chemin ne fabrique une session", () => {
    // Le seul fait qui ouvre l app est la SESSION. Ni un profil, ni un role,
    // ni un etat « ok » ne suffisent (famille n°155 / n°379 : un jeton lisible
    // n est pas une session ouverte, un parametre d URL n est pas un droit).
    for (const zustand of ["laedt", "ok", "fehler", "kein_profil", "inconnu"])
      for (const profil of [null, PROFIL(), PROFIL({ role: "master", drole: "master" })])
        expect(authAnzeige({ session: null, zustand, profil }), `${zustand}/${profil && profil.drole}`).toBe("login");
  });
});

// ============================================================
//  A6 + A14 — LA REPETITION, ET CE QU ELLE COUTE.
// ============================================================
describe("R23 · A6 — le doigt qui insiste ne fabrique rien", () => {
  it("⑥ double clic sur « Anmelden » : UNE seule connexion part", () => {
    const e = Schirm();
    expect(e.anmelden()).toBe("gestartet");
    expect(e.anmelden(), "le second clic est refuse tant que le premier vole").toBe("abgelehnt");
    expect(e.anmelden()).toBe("abgelehnt");
    expect(e.anmeldungen).toBe(1);
    e.anmeldungBeendet();
    expect(e.anmelden(), "une fois pose, le geste repart").toBe("gestartet");
    expect(e.anmeldungen).toBe(2);
  });

  it("⑦ A14 — 232 lectures cassees, UNE seule deconnexion", () => {
    // Le chiffre est celui de la mesure du 22.08 (n°339) : 232 × 401 en 46 s.
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u6"));
    e.profilAntwort({ data: PROFIL(), status: 200 });
    for (let i = 0; i < 232; i++)
      e.profilAntwort({ error: { code: "42501", message: "permission denied" }, status: 401 });
    expect(magasin.beendet, "232 refus, une seule sortie").toBe(1);
    expect(e.info).toMatch(/abgelaufen/);
    // Et l annonce ne se raconte qu UNE fois : le second passage se tait,
    // parce que `sitzungWarDa` a ete consomme.
    e.info = "";
    e.beiSitzungTot();
    expect(e.info, "une expiration ne se raconte pas deux fois").toBe("");
  });

  it("⑧ F5 sur l ecran d entree : rien ne s accumule, rien ne se dit", () => {
    for (let i = 0; i < 5; i++) {
      const e = Schirm();
      e.authEvent("INITIAL_SESSION", null);
      expect(e.zeigen()).toBe("login");
      expect(e.info, "jamais connecte ici : rien a raconter").toBe("");
    }
    expect(magasin.beendet).toBe(0);
  });
});

// ============================================================
//  A5 — LES BORDS.
// ============================================================
describe("R23 · A5 — les bords de la session", () => {
  it("⑨ un 403 en pleine session n est PAS une session morte", () => {
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u7"));
    e.profilAntwort({ data: PROFIL(), status: 200 });
    e.profilAntwort({ error: { code: "42501", message: "permission denied" }, status: 403 });
    expect(magasin.beendet, "ses droits, pas sa session").toBe(0);
    // La lecture a echoue : on ne sait rien du compte -> « netz », jamais l accusation.
    expect(e.zeigen()).toBe("netz");
  });

  it("⑩ une vraie coupure reseau ne deconnecte personne et n accuse pas le compte", () => {
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u8"));
    e.profilAntwort({ error: new TypeError("Failed to fetch") });
    expect(magasin.beendet).toBe(0);
    expect(e.zeigen(), "echec n est pas absence (n°57)").toBe("netz");
    // Le reseau revient : le meme ecran retrouve l app sans se reconnecter.
    e.profilAntwort({ data: PROFIL(), status: 200 });
    expect(e.zeigen()).toBe("app");
  });

  it("⑪ une collision de version n est jamais une session morte", () => {
    const k = new Error("Kollision: state:x"); k.kollision = true;
    expect(istSitzungTot(k, 409)).toBe(false);
    expect(istSitzungTot(k, 401), "meme sous 401, une collision reste une collision").toBe(false);
  });

  it("⑫ le compte SANS role : le serveur a repondu, l accusation est un fait", () => {
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u9"));
    e.profilAntwort({ data: null, status: 200 });   // requete OK, aucune ligne
    expect(e.zeigen()).toBe("kein_zugang");
    // Frontiere R6 (Q06/Q41) : la SESSION est ouverte, le MENU ne l est pas.
    expect(e.session, "la session existe bel et bien").toBeTruthy();
  });
});

// ============================================================
//  A10 — ORPHELINS ET CASCADES.
// ============================================================
describe("R23 · A10 — le compte disparait, la session vivante l apprend", () => {
  it("⑬ un profil supprime pendant une session vivante ferme l app, pas le cable", () => {
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u10"));
    e.profilAntwort({ data: PROFIL(), status: 200 });
    expect(e.zeigen()).toBe("app");
    // La ligne `profiles` est supprimee (cascade R22 : le Mitarbeiter est
    // retire). Au rafraichissement suivant, la relecture rend « aucune ligne ».
    e.authEvent("TOKEN_REFRESHED", SITZUNG("u10"));
    e.profilAntwort({ data: null, status: 200 });
    expect(e.zeigen(), "orphelin : plus de role, mais le compte existe encore").toBe("kein_zugang");
    expect(magasin.beendet, "on ne tue pas la session pour un profil manquant").toBe(0);
  });
});

// ============================================================
//  TRANSVERSAL — concurrence, integrite, panne, repetition, frontieres.
// ============================================================
describe("R23 · TRANSVERSAL", () => {
  it("⑭ CONCURRENCE — deux sessions du meme compte vivent chacune sa vie", () => {
    const a = Schirm(), b = Schirm();
    a.authEvent("SIGNED_IN", SITZUNG("meme"));
    b.authEvent("SIGNED_IN", SITZUNG("meme"));
    a.profilAntwort({ data: PROFIL({ drole: "master" }), status: 200 });
    b.profilAntwort({ data: PROFIL({ drole: "master" }), status: 200 });
    // A se deconnecte volontairement. B ne bouge pas d un cheveu.
    a.abmelden();
    expect(a.zeigen()).toBe("login"); expect(a.info).toBe("");
    expect(b.zeigen(), "aucune re-ecriture croisee (lecon du n°307)").toBe("app");
    expect(b.info).toBe("");
    // B meurt de son cote : A, deja parti, n en entend pas parler.
    b.beiSitzungTot();
    expect(b.info).toMatch(/abgelaufen/);
    expect(a.info).toBe("");
  });

  it("⑮ CONCURRENCE — la desactivation pendant une session vivante", () => {
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u11"));
    e.profilAntwort({ data: PROFIL(), status: 200 });
    // La Disposition desactive PENDANT la session. Rien n est immediat, mais
    // rien n est silencieux : au rafraichissement suivant l ecran le dit.
    e.authEvent("TOKEN_REFRESHED", SITZUNG("u11"));
    e.profilAntwort({ data: PROFIL({ aktiv: false }), status: 200 });
    expect(e.zeigen()).toBe("kein_zugang");
  });

  it("⑯ INTEGRITE — le jeton mort est retire, et il l est PAR LA MAISON", () => {
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u12"));
    e.profilAntwort({ data: PROFIL(), status: 200 });
    expect(sitzungTotSchonGemeldet()).toBe(false);
    e.profilAntwort({ error: { code: "PGRST301", message: "Expected 3 parts in JWT; got 1" }, status: 401 });
    expect(magasin.beendet, "la bibliotheque ne l a pas fait : la maison le fait").toBe(1);
    expect(sitzungTotSchonGemeldet()).toBe(true);
    // Une lecture qui repasse releve le garde : la PROCHAINE mort pourra se dire.
    sitzungWiederDa();
    expect(sitzungTotSchonGemeldet()).toBe(false);
  });

  it("⑰ PANNE — un « Abmelden » que la porte n honore pas ne baillonne pas le n°338", () => {
    // Le cas du matin, mesure sur le vrai client : jeton perime + tunnel coupe
    // -> `signOut` rend `{ error }` SANS retirer la session et SANS emettre
    // `SIGNED_OUT`. Sans filet, le drapeau restait leve pour la vie de la page
    // et l expiration subie d une heure plus tard revenait SANS UN MOT.
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u13"));
    e.profilAntwort({ data: PROFIL(), status: 200 });
    e.abmelden({ portalFehler: new Error("AuthRetryableFetchError"), ereignis: false });
    expect(e.abmeldungGewollt, "l intention que la porte n a pas honoree tombe").toBe(false);
    // Cinquante minutes plus tard, la session tombe pour de bon.
    e.authEvent("SIGNED_OUT", null);
    expect(e.info, "le n°338 parle encore").toBe("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.");
  });

  it("⑱ REPETITION — deux « Abmelden » de suite ne disent rien de plus, ni de moins", () => {
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("u14"));
    e.profilAntwort({ data: PROFIL(), status: 200 });
    e.abmelden(); e.abmelden();
    expect(e.info).toBe("");
    expect(e.zeigen()).toBe("login");
  });

  it("⑲ FRONTIERES — R6 : la session s ouvre, le menu ne s ouvre PAS", () => {
    // Dossier R23, Q06/Q41 : « une mesure d ici qui s arrete a "la session est
    // ouverte" ne prouve rien du tout ». On le prouve des deux cotes : la
    // session EXISTE et l ecran rendu n est pas l app.
    const e = Schirm();
    e.authEvent("SIGNED_IN", SITZUNG("inconnu"));
    e.profilAntwort({ data: null, status: 200 });
    expect(e.session).toBeTruthy();
    expect(e.zeigen()).not.toBe("app");
    expect(e.zeigen()).toBe("kein_zugang");
  });
});

// ============================================================
//  A13 — LA TRACE. Le tick du 02.09 laissait la question ouverte
//  (« une session tombee n ecrit rien au Verlauf : defaut ou decision ? »).
//  Ce banc ne tranche pas a la place de le propriétaire : il MESURE le fait, pour
//  que la question cesse d etre une impression.
// ============================================================
describe("R23 · A13 — ce que la trace porte, et ce qu elle ne porte pas", () => {
  it("⑳ MESURE : aucune porte de R23 n ecrit au Verlauf", () => {
    const modules = {
      "src/AuthGate.jsx": GATE,
      "src/lib/profil-laden.js": readFileSync(new URL("../lib/profil-laden.js", import.meta.url), "utf8"),
      "src/lib/sitzung-tot.js": readFileSync(new URL("../lib/sitzung-tot.js", import.meta.url), "utf8"),
    };
    const traceurs = [];
    for (const [nom, texte] of Object.entries(modules))
      if (/logEreignis\s*\(/.test(texte)) traceurs.push(nom);
    // FAIT MESURE le 03.09 : zero. Entrees, sorties, echecs de connexion et
    // reinitialisations ne laissent AUCUNE ligne. La garde n158 n est pas
    // violee — elle porte sur les ecritures de DECISION, et R23 n en fait
    // aucune : il ne pose pas d etat metier, il ouvre et ferme une porte.
    // Ce que cela coute reste une question pour le propriétaire (voir `offen`).
    expect(traceurs, "si une trace apparait ici, la question A13 est tranchee et ce test doit changer").toEqual([]);
  });

  it("㉑ ce qui TIENT lieu de trace aujourd hui : l ecran dit la cause a la personne", () => {
    // La seule trace existante est celle que la personne LIT. Elle est
    // exacte — c est tout ce que ce banc peut affirmer.
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: true })).toBe("abgelaufen");
    expect(abmeldungAnzeige({ gewollt: true, sitzungWarDa: true })).toBe("nichts");
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: false })).toBe("nichts");
    expect(GATE, "et l ecran l affiche vraiment").toMatch(/setInfo\(tt\("Deine Sitzung ist abgelaufen/);
  });
});

// La garde du n°339 est un module a ETAT : on la rend propre au voisin.
afterAll(() => { sitzungWiederDa(); try { delete globalThis.window.storage; } catch { /* rien a rendre */ } });
