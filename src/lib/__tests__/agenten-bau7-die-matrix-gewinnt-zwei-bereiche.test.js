// ============================================================
//  04.09.2026, ronde 7 — BANC DE CONSTRUCTION · « LA MATRICE GAGNE DEUX
//  DOMAINES, ET PERSONNE NE PERD UN DROIT ».
//
//  CE QUI ÉTAIT MESURÉ (ronde-6-offen, lignes rendues à la session par trois
//  constructeurs hors de leur propriété) :
//   ① `ln/managementRepository.js` lit DÉJÀ la surcharge `schreibRechte.ln`
//     (`lnEntscheider`), mais `ln` n'existait pas dans `SCHREIB_BEREICHE` :
//     l'écran des Schreibrechte ne rend QUE les clés de cette table, donc la
//     surcharge était inproduisible. Un droit réglable par la fonction et
//     inatteignable par la Geschäftsführung.
//   ② `verwaltung/repository.js:158` porte `EINSATZ_FREIGABE_ROLLEN` en dur,
//     lue par la porte ET par l'écran : reprendre une Einsatz-Freigabe rend —
//     ou retire — les jours de congé d'un homme, et personne ne pouvait dire
//     qui en répond le jour où l'Einsatzleitung est absente.
//   ③ le Wortlaut nomme le Teamleiter parmi ceux qui changent les règles
//     d'écriture (`DARF_RECHTE_AENDERN`), l'écran le laisse passer
//     (`Stammdaten#darfRegelnAendern`), et `stamm` n'était pas dans sa liste
//     de vues : `go()` filtre sur cette liste — le clic ne menait nulle part.
//
//  LA RÈGLE DE LA RONDE, jouée ici : « aucun rôle ne doit perdre un droit
//  qu'il avait ». Ce banc PHOTOGRAPHIE l'avant (les listes que le code portait
//  en dur, recopiées ici comme témoins) et prouve que l'après les contient
//  EXACTEMENT — pas un profil de plus, pas un de moins.
//
//  Rien n'est lu dans le texte des sources : on interroge les FONCTIONS de la
//  maison (`schreibRollen`, `darfSchreiben`, `unentziehbar`, `ansichtenVon`).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  SCHREIB_BEREICHE, DARF_RECHTE_AENDERN, DISPO_ALLOW,
  schreibRollen, darfSchreiben, unentziehbar, schreibRechteFehler,
  istProfil, ansichtenVon, startAnsicht, BETRIEBSREGELN_ROLLEN } from "../roles.js";
import { LN_ENTSCHEIDER_STANDARD } from "../../modules/ln/managementRepository.js";
import { EINSATZ_FREIGABE_ROLLEN } from "../../modules/verwaltung/repository.js";

const PROFILE = Object.keys(DISPO_ALLOW);

// ------------------------------------------------------------
//  L'ÉTAT D'AVANT, recopié à la main — le seul témoin qui vaille pour
//  « personne ne perd rien » : les vues de chaque profil AVANT cette ronde.
//  (Une comparaison contre `DISPO_ALLOW` lui-même ne prouverait rien.)
// ------------------------------------------------------------
const VORHER_STAMM = ["master", "chefin", "verwaltung"];

describe("① le domaine « ln » — le droit d'invalider un Leistungsnachweis devient lisible", () => {
  it("le domaine existe, avec son étiquette", () => {
    expect(SCHREIB_BEREICHE.ln, "aucun domaine « ln » dans la matrice").toBeTruthy();
    expect(SCHREIB_BEREICHE.ln.label).toBe("Leistungsnachweise");
  });

  it("la liste est EXACTEMENT celle que le repository portait en dur — mesure, pas arbitrage", () => {
    expect([...schreibRollen("ln")].sort())
      .toEqual([...LN_ENTSCHEIDER_STANDARD].sort());
  });

  it("les trois habilités passent, et personne d'autre", () => {
    for (const r of LN_ENTSCHEIDER_STANDARD)
      expect(darfSchreiben("ln", r), `${r} décidait déjà des LN`).toBe(true);
    for (const r of PROFILE.filter((p) => !LN_ENTSCHEIDER_STANDARD.includes(p)))
      expect(darfSchreiben("ln", r), `${r} ne doit RIEN gagner`).toBe(false);
  });

  it("master et chefin ne se laissent pas décocher (Q9)", () => {
    expect(unentziehbar("ln").sort()).toEqual(["chefin", "master"]);
    expect(schreibRechteFehler("ln", ["lnb"]),
      "retirer la GF d'un domaine où le standard la porte doit être REFUSÉ et DIT")
      .toMatch(/behalten ihr Schreibrecht/);
  });

  it("une surcharge valable remplace la liste — c'est tout l'objet de l'entrée", () => {
    const r = schreibRollen("ln", { ln: ["lohn"] });
    expect(r, "l'Administrator n'est JAMAIS retirable").toContain("master");
    expect(r).toContain("lohn");
    expect(darfSchreiben("ln", "lnb", { ln: ["lohn"] }),
      "une surcharge REMPLACE, elle ne s'ajoute pas").toBe(false);
  });
});

describe("② le domaine « einsatz_freigabe » — reprendre le congé d'un homme", () => {
  it("le domaine existe et porte le geste dans son étiquette", () => {
    expect(SCHREIB_BEREICHE.einsatz_freigabe).toBeTruthy();
    expect(SCHREIB_BEREICHE.einsatz_freigabe.label).toBe("Einsatz-Freigabe zurücknehmen");
  });

  it("MÊME ENSEMBLE que la constante du repository — à l'ordre près", () => {
    expect([...schreibRollen("einsatz_freigabe")].sort())
      .toEqual([...EINSATZ_FREIGABE_ROLLEN].sort());
  });

  it("aucun autre profil n'entre par la porte de derrière", () => {
    for (const r of PROFILE.filter((p) => !EINSATZ_FREIGABE_ROLLEN.includes(p)))
      expect(darfSchreiben("einsatz_freigabe", r), `${r} ne décide pas de l'Einsatz`).toBe(false);
  });

  it("master et chefin restent indécochables", () => {
    expect(unentziehbar("einsatz_freigabe").sort()).toEqual(["chefin", "master"]);
  });
});

describe("les deux domaines respectent le contrat de la table", () => {
  it("chaque domaine a un label ET une liste standard de VRAIS profils", () => {
    for (const b of ["ln", "einsatz_freigabe"]) {
      const def = SCHREIB_BEREICHE[b];
      expect(typeof def.label, `${b} sans étiquette lisible`).toBe("string");
      expect(def.label.length).toBeGreaterThan(2);
      expect(Array.isArray(def.standard)).toBe(true);
      for (const r of def.standard)
        expect(istProfil(r), `${b} : « ${r} » n'est pas un profil de la matrice`).toBe(true);
    }
  });

  it("la liste standard sort en COPIE — la matrice ne se mute pas depuis l'appelant (R06)", () => {
    const a = schreibRollen("ln");
    a.push("material");
    expect(schreibRollen("ln"), "la matrice a été mutée par un appelant").not.toContain("material");
  });

  it("AUCUN domaine préexistant n'a bougé d'un profil", () => {
    // Les treize domaines d'avant, avec leur liste exacte : si l'un d'eux
    // change en passant, ce banc le dit — c'est la clause « personne ne perd ».
    const AVANT = {
      // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire ». Le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) ; il garde la VUE. Clause remplacee 1:1. Les trois domaines ci-dessous perdent son nom ; les douze autres de cette carte ne bougent pas d un profil, et c est ce que la clause garde.
      plan: ["master", "chefin", "einsatzleiter"],
      material: ["master", "chefin", "einsatzleiter", "material"],
      fuhrpark: ["master", "chefin", "fuhrpark"],
      bestaetigung: ["master", "chefin", "einsatzleiter"],
      durchfuehrung: ["master", "chefin", "einsatzleiter", "teamleiter", "lohn"],
      nachtrag: ["master", "chefin", "projektmanager"],
      nachtrag_entscheiden: ["master", "chefin"],
      abschluss: ["master", "chefin", "lohn"],
      buero: ["master", "chefin", "lohn"],
      kraftstoff: ["master", "chefin", "kraftstoff"],
      unterkunft: ["master", "chefin", "einsatzleiter", "verwaltung", "unterkunft"],
      fahrgemeinschaft: ["master", "chefin", "einsatzleiter", "fuhrpark", "fahrgemeinschaft"],
      dateien: ["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"],
      kosten: ["master", "chefin", "statistiker"],
      entscheidung: ["master", "chefin", "teamleiter"],
    };
    for (const [b, liste] of Object.entries(AVANT))
      expect(schreibRollen(b), `le domaine « ${b} » a changé de main`).toEqual(liste);
  });
});

describe("③ « stamm » pour le Teamleiter — le droit existait, l'écran était fermé", () => {
  it("le constat : il PEUT changer les règles, l'écran qui les porte le laisse passer", () => {
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect(DARF_RECHTE_AENDERN, "Inhaber 27.10 : plus le Teamleiter").not.toContain("teamleiter");
    expect(BETRIEBSREGELN_ROLLEN, "les règles d'exploitation lui restent").toContain("teamleiter");
  });

  it("il atteint enfin l'écran des Stammdaten", () => {
    expect(ansichtenVon("teamleiter"), "sans « stamm », go() ignore le clic en silence")
      .toContain("stamm");
  });

  it("les trois porteurs d'AVANT gardent « stamm » — c'est un ajout, pas un déplacement", () => {
    for (const r of VORHER_STAMM)
      expect(ansichtenVon(r), `${r} a PERDU les Stammdaten`).toContain("stamm");
    const mit = PROFILE.filter((d) => ansichtenVon(d).includes("stamm")).sort();
    expect(mit, "exactement les trois d'avant, plus le Teamleiter")
      .toEqual([...VORHER_STAMM, "teamleiter", "einsatzleiter", "qm"].sort());   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
  });

  it("sa vue d'atterrissage ne bouge PAS (n°156 : allow[0])", () => {
    expect(ansichtenVon("teamleiter")[0]).toBe("unterkunft");
    expect(startAnsicht("teamleiter"), "le Teamleiter n'atterrit pas dans les Stammdaten")
      .not.toBe("stamm");
  });

  it("AUCUN autre profil ne gagne « stamm » au passage", () => {
    for (const r of PROFILE.filter((p) => ![...VORHER_STAMM, "teamleiter", "einsatzleiter", "qm"].includes(p)))   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
      expect(ansichtenVon(r), `${r} ne doit PAS voir les Stammdaten`).not.toContain("stamm");
  });

  // 07.10.2026 · SMART v2 (clause 384, réponse 1) — « lage » entre au SOCLE
  // COMMUN comme « dokumentation » et « abweichungen » : ce n'est pas un gain du
  // Teamleiter, c'est celui de la maison, et c'est l'écran par lequel chacun
  // entre désormais. Un gain non annoncé reste un rouge : le voici annoncé.
  it("aucun profil ne perd une seule de ses vues : la liste du Teamleiter est un SUR-ENSEMBLE", () => {
    const AVANT_TEAMLEITER = ["unterkunft", "fahrgemeinschaft", "koord", "todosall", "ziele",
      "ueberwachung", "cockpit", "plan", "quartal", "bilanz", "monat", "postfach", "datencenter",
      "finanzen", "fuel", "material", "matverfolgung", "ln", "wa", "unbest", "durchfuehrung",
      "msgs", "antr", "abwesenheiten", "notation", "verlauf", "projekte", "todos", "konto", "showroom"];
    const jetzt = ansichtenVon("teamleiter");
    for (const v of AVANT_TEAMLEITER)
      expect(jetzt, `le Teamleiter a PERDU « ${v} »`).toContain(v);
    // 11.09.2026 — « dokumentation » entre au socle commun de TOUS les profils
    // (Wortlaut 189) : ce n'est pas un gain du Teamleiter, c'est celui de la maison.
    //
    // 17.09.2026 — « rentab » entre sur DECISION DE LE PROPRIÉTAIRE (« le teamleiter peut
    // trancher »). Ce garde n'est pas assoupli : il continue d'exiger la liste
    // EXACTE des gains, et c'est bien pour cela qu'il a arrete le premier essai.
    // Le bloc BE avait releve que le domaine « entscheidung » nomme le Teamleiter
    // et que `entscheidungUmsetzen` le juge sur ce domaine, alors que le seul
    // ecran qui porte la commande (WirtschaftCockpit, monte sous la vue
    // « rentab ») ne lui etait pas ouvert : un droit adresse a quelqu'un qui ne
    // pouvait pas l'atteindre. Un agent avait voulu refermer ce trou de lui-meme ;
    // ce garde l'a attrape, et la matrice n'a bouge qu'apres la parole du
    // proprietaire. Un gain non annonce reste un rouge.
    // 01.10.2026 · QM2 — « abweignungen » n'existe pas : c'est « abweichungen »,
    // l'écran du registre des écarts, et il entre au SOCLE COMMUN comme
    // « dokumentation » l'avait fait. Ce n'est pas un gain du Teamleiter, c'est
    // celui de la maison : SIGNALER un écart est ouvert aux quinze profils
    // depuis QM1, et un droit sans porte n'est pas un droit. Ce que chacun y
    // VOIT reste borné par `nkSichtbarFuer` — les onze qui ne peuvent que
    // signaler n'y voient que ce qu'ils ont signalé — et ses gestes par
    // `torWache`. Ce garde a fait exactement son travail : il a arrêté le gain
    // tant qu'il n'était pas annoncé ici.
    expect(jetzt.filter((v) => !AVANT_TEAMLEITER.includes(v)),
      "quatre ajouts, nommés : le socle commun (dokumentation 11.09, abweichungen 01.10), stamm, et rentab (décision du 17.09)")
      .toEqual(["lage", "dokumentation", "abweichungen", "assistent", "stamm", "rentab"]);
  });

  it("les vues réservées à l'Administrator ne se sont pas ouvertes en même temps", () => {
    // « diagnose » est la seule vue que le Wortlaut 161 réserve nommément.
    expect(PROFILE.filter((d) => ansichtenVon(d).includes("diagnose"))).toEqual(["master", "qm"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
    // Et le socle du n°156 tient toujours pour tout le monde.
    for (const d of PROFILE) {
      expect(ansichtenVon(d), `${d} sans Wochenplan`).toContain("plan");
      expect(ansichtenVon(d), `${d} sans son propre compte`).toContain("konto");
    }
  });
});

// ============================================================
//  23.09.2026 · BLOC BE, OBJECTIF 100 % — PROPOSER N EST PAS TRANCHER.
//  Le Statistiker recoit « entscheidung_vorschlag » (fiches statistiker-
//  entscheidung-vorschlagen / -korrigieren de l Abbildung du 05.09) ;
//  « entscheidung » ne bouge pas d un profil : sa fiche de profil lui refuse
//  de faire avancer une decision. Le Gate Sweep 1f0173cb avait pose la porte
//  « entscheidung » sur vorschlagen aussi : la proposition, verte le 17.09,
//  tombait au tour suivant. Decision de droit, dite a le propriétaire.
// ============================================================
describe("④ « entscheidung_vorschlag » : le Statistiker propose et corrige, il ne tranche pas", () => {
  it("le domaine existe, avec EXACTEMENT les trois qui tranchent plus le Statistiker", () => {
    expect(SCHREIB_BEREICHE.entscheidung_vorschlag).toBeTruthy();
    expect(schreibRollen("entscheidung_vorschlag")).toEqual(["master", "chefin", "teamleiter", "statistiker"]);
  });
  it("« entscheidung » reste a ceux qui tranchent", () => {
    expect(schreibRollen("entscheidung")).toEqual(["master", "chefin", "teamleiter"]);
    expect(darfSchreiben("entscheidung", "statistiker")).toBe(false);
  });
  it("personne d autre ne gagne la proposition, le Projektmanager compris", () => {
    const mit = ["master", "chefin", "teamleiter", "statistiker"];
    for (const r of PROFILE.filter((p) => !mit.includes(p)))
      expect(darfSchreiben("entscheidung_vorschlag", r), r).toBe(false);
  });
  it("master, chefin indecochables (Q9 resserree) ; le Statistiker ET le Teamleiter se retirent d un clic", () => {
    // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter »). `unentziehbar` ne filtre plus `DARF_RECHTE_AENDERN` mais `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
    expect(unentziehbar("entscheidung_vorschlag").sort()).toEqual(["chefin", "master"]);
    expect(schreibRechteFehler("entscheidung_vorschlag", ["master", "chefin", "teamleiter"])).toBeNull();
  });
  it("chaque porteur voit l ecran ou il ecrit (« rentab »)", () => {
    for (const r of SCHREIB_BEREICHE.entscheidung_vorschlag.standard)
      expect(ansichtenVon(r), r).toContain("rentab");
  });
});
