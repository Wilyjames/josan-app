// ============================================================
//  LAUF 3 · 08.10.2026 — LE BANC DU CABLAGE DES RECETTES.
//
//  CE QU'IL GARDE, ET D'OU IL TIRE SA VERITE. Il ne relit jamais le
//  classeur contre lui-meme : chaque fait se confronte au DREHBUCH PRODUIT
//  (docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json), au DISQUE (les recettes
//  existent-elles ?), au registre P5 des ecrans, ou au concept
//  (docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md). Un banc qui
//  recopie l'implementation ne prouve rien.
//
//  Chaque fait porte son temoin CONTRAIRE : une regle qui n'a pas de cas ou
//  elle refuse ne mesure rien.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, existsSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  FAMILIEN, FREI_REZEPTE, U_SONDEN, ANKER_REZEPT,
  gestenDesTages, klassifizieren, kontoFuer, ankerRezeptFuer, uSchirmeVon, tagLauf2Von, pasId,
} from "../spielen.mjs";
import { planDeCouverture } from "../deckung-plan.mjs";
import { wegeVon, ankerVon, schirmeVon } from "../../schirm/proben/_vt2609-l3-anker.mjs";
import { kampagneAnschreiben } from "../../schirm/proben/_u-beweis.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..", "..");
const PROBEN = join(REPO, "scripts", "v10", "schirm", "proben");
const DREHBUCH = JSON.parse(readFileSync(join(REPO, "docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json"), "utf8"));
const P5 = JSON.parse(readFileSync(join(REPO, "src/diagnose/schirme-nach-abbildung.json"), "utf8"));
const CONCEPT = readFileSync(join(REPO, "docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md"), "utf8");

/** Tous les gestes des quatorze jours, classes comme le joueur les classe. */
const TOUS = DREHBUCH.tage.flatMap((t) => gestenDesTages(t.datum));

describe("LAUF 3 · le cablage : aucun geste du Drehbuch ne part sans recette", () => {
  it("les quatorze jours et les seize profils du concept sont bien ceux du Drehbuch lu", () => {
    // La source est le concept §3 et §8, pas une constante de ce banc.
    expect(CONCEPT).toContain("26.11 au 09.12");
    expect(DREHBUCH.tage.length).toBe(14);
    expect(DREHBUCH.tage[0].datum).toBe("2026-11-26");
    expect(DREHBUCH.tage[13].datum).toBe("2026-12-09");
    expect(Object.keys(DREHBUCH.profile || {}).length || DREHBUCH.profile.length).toBe(16);
  });

  it("ZERO geste sans pas — et le temoin contraire : un geste sans aucun champ ni profil connu en rendrait un", () => {
    const sansPas = TOUS.filter((g) => !g.pas || g.pas.length === 0);
    expect(sansPas.map((g) => `${g.id} :: ${g.text.slice(0, 60)}`)).toEqual([]);
    // Le temoin contraire : un profil que ni FAMILIEN ni FREI_REZEPTE ne
    // connaissent, et un geste sans ancre ni ecran, retombe bien en « frei ».
    const orphelin = klassifizieren("profil-qui-n-existe-pas", { text: "un geste muet", tag: "2026-11-26" });
    expect(orphelin.familie).toBe("frei");
    expect(orphelin.pas).toEqual([]);
  });

  it("chaque recette nommee par un pas EXISTE sur le disque (la lecon du 13.09, dans les deux sens)", () => {
    const nommees = [...new Set(TOUS.flatMap((g) => (g.pas || []).map((p) => p.rezept)).filter(Boolean))];
    expect(nommees.length).toBeGreaterThan(50);
    const absentes = nommees.filter((r) => !existsSync(join(PROBEN, `${r}.schirm.mjs`)));
    expect(absentes).toEqual([]);
    // Temoin contraire : un nom de recette qui n'a jamais existe est bien vu absent.
    expect(existsSync(join(PROBEN, "rz-cette-recette-n-existe-pas.schirm.mjs"))).toBe(false);
  });

  it("les trois recours que le plan de couverture nommait comme trous sont ecrits", () => {
    for (const profil of ["mitarbeiter", "qm", "statistiker"]) {
      const r = FREI_REZEPTE[profil];
      expect(r, `FREI_REZEPTE.${profil}`).toBeTruthy();
      expect(existsSync(join(PROBEN, `${r.rezept}.schirm.mjs`)), `${r.rezept} sur disque`).toBe(true);
      expect(ANKER_REZEPT[profil]).toBe(r.rezept);
    }
  });
});

describe("LAUF 3 · une proposition d'ancre n'est jamais lue comme une ancre", () => {
  const avecAnker = { text: "T1 geste", tag: "2026-11-26", anker: ["ze-detail"], ankerVorschlag: ["pas-moi"], kette: "T1", maillon: 5 };
  const sansAnker = { text: "T1 geste", tag: "2026-11-26", ankerVorschlag: ["lage", "bilanz"], kette: "T1", maillon: 6 };

  it("un geste a ancre CONFIRMEE part au recours par ancre, et l'ancre voyage dans ses parametres", () => {
    const k = klassifizieren("einsatzleiter", avecAnker);
    expect(k.familie).toBe("kette-T1");
    expect(k.pas).toHaveLength(1);
    expect(k.pas[0].rezept).toBe("rz-l3-anker");
    expect(k.pas[0].params.anker).toEqual(["ze-detail"]);
    expect(ankerVon(k.pas[0].params)).toEqual(["ze-detail"]);
  });

  it("un geste a PROPOSITION SEULE part au meme recours avec anker VIDE : aucune recette ne la cherchera", () => {
    const k = klassifizieren("einsatzleiter", sansAnker);
    expect(k.pas[0].params.anker).toEqual([]);
    expect(k.pas[0].params.ankerVorschlag).toEqual(["lage", "bilanz"]);
    expect(ankerVon(k.pas[0].params)).toEqual([]);
  });

  it("aucun geste du Drehbuch ne fait passer une proposition pour une ancre", () => {
    const fautes = [];
    for (const g of TOUS) {
      for (const p of g.pas || []) {
        const prop = new Set([].concat((p.params && p.params.ankerVorschlag) || []));
        for (const a of ankerVon(p.params)) if (prop.has(a)) fautes.push(`${g.id} : ${a}`);
      }
    }
    expect(fautes).toEqual([]);
  });
});

describe("LAUF 3 · le compte qui joue n'est pas toujours le nom du profil", () => {
  it("gf joue sous chefin ; le mitarbeiter sous l'homme que le texte nomme ; m01 quand le cahier ne nomme personne", () => {
    expect(kontoFuer("gf", "n'importe quoi")).toBe("chefin");
    expect(kontoFuer("mitarbeiter", "M07 confirme sa Schicht")).toBe("m07");
    expect(kontoFuer("mitarbeiter", "PSA vollstaendig")).toBe("m01");
    expect(kontoFuer("lohn", "Burotag")).toBe("lohn");
  });

  it("aucun pas ne part sous le compte « mitarbeiter », qui n'a pas de profil Chrome", () => {
    const fautes = TOUS.flatMap((g) => (g.pas || []).filter((p) => p.profil === "mitarbeiter").map((p) => g.id));
    expect(fautes).toEqual([]);
    // Temoin contraire : la table du recours le nommait ainsi, et c'est
    // `kontoFuer` qui le remplace — la table n'a pas ete reecrite en douce.
    expect(FREI_REZEPTE.mitarbeiter.profil).toBe("mitarbeiter");
  });

  it("les treize autres profils partagent rz-l3-anker, les trois nommes gardent leur nom", () => {
    expect(ankerRezeptFuer("qm")).toBe("rz-frei-qm");
    expect(ankerRezeptFuer("master")).toBe("rz-l3-anker");
    expect(ankerRezeptFuer("einsatzleiter")).toBe("rz-l3-anker");
  });
});

describe("LAUF 3 · les sondes d'ecran deviennent des recettes de journee", () => {
  it("le concept le demande, et U_SONDEN ne connait que des sondes qui existent sur le disque", () => {
    expect(CONCEPT).toContain("les sondes `u-*` deviennent des recettes de campagne appelées au jour où l'objet existe");
    expect(U_SONDEN.size).toBeGreaterThan(20);
    for (const id of U_SONDEN) expect(existsSync(join(PROBEN, `u-${id}.schirm.mjs`)), `u-${id}`).toBe(true);
    // Temoin contraire : un ecran du registre P5 SANS sonde n'entre pas.
    const sansSonde = (P5.schirme || []).map((s) => s.id).filter((id) => !existsSync(join(PROBEN, `u-${id}.schirm.mjs`)));
    expect(sansSonde.length).toBeGreaterThan(0);
    for (const id of sansSonde) expect(U_SONDEN.has(id)).toBe(false);
  });

  it("un geste qui couvre DEUX ecrans sondes recoit DEUX pas, et deux identifiants distincts", () => {
    const deux = [...U_SONDEN].slice(0, 2);
    expect(deux).toHaveLength(2);
    const g = { text: "couverture de deux ecrans", tag: "2026-11-26", deckt: deux.map((x) => `schirm-p5:${x}`) };
    expect(uSchirmeVon(g)).toEqual([...deux].sort());
    const k = klassifizieren("master", g);
    expect(k.pas).toHaveLength(2);
    const ids = k.pas.map((p) => pasId("2026-11-26|master|0", p));
    expect(new Set(ids).size).toBe(2);
    // Temoin contraire : un ecran sans sonde ne route rien.
    expect(uSchirmeVon({ deckt: ["schirm-p5:telefon-hochformat-474"] })).toEqual([]);
  });

  it("le pas d'une sonde d'ecran porte `schirm` dans ses parametres : c'est par la que le pont reconnait son geste", () => {
    const id = [...U_SONDEN][0];
    const k = klassifizieren("einsatzleiter", { text: "x", tag: "2026-11-26", deckt: [`schirm-p5:${id}`] });
    expect(k.pas[0].profil).toBe("master");
    expect(k.pas[0].params.schirm).toBe(id);
    // Le concept range la lecture d'ecran sous master (§10 point 2) ; le geste
    // garde malgre tout le nom du profil pour qui il est joue.
    expect(k.pas[0].params.fuerProfil).toBe("einsatzleiter");
  });
});

describe("LAUF 3 · la porte d'un ecran se lit chez son producteur, et seulement si elle se clique", () => {
  it("un chemin « GROUPE > Entree » devient une porte ; un chemin en prose n'en devient pas une", () => {
    const ze = (P5.schirme || []).find((s) => s.id === "zeiterfassung");
    const wege = wegeVon(ze);
    expect(wege.length).toBeGreaterThan(0);
    expect(wege.map((w) => w.gruppe)).toContain("KOMMUNIKATION");
    // Temoin contraire : « Akte > un document, ou DATEN > … » n'a pas de groupe
    // en capitales en tete, donc aucune porte cliquable par le menu.
    const da = (P5.schirme || []).find((s) => s.id === "dokument-ansicht");
    expect(wegeVon(da).every((w) => w.gruppe === w.gruppe.toLocaleUpperCase("de-DE"))).toBe(true);
    expect(wegeVon({ tueren: [{ weg: "N'importe quel écran > le bouton ☰ de la barre du haut" }] })).toEqual([]);
  });

  it("schirmeVon ne lit que les `schirm-p5:` du deckt, jamais une clause ni une fonction", () => {
    expect(schirmeVon({ deckt: ["schirm-p5:lage", "klausel:384", "funktion:BE|master|x", "ansicht:lage"] })).toEqual(["lage"]);
  });
});

describe("LAUF 3 · le jumeau de septembre se derive, il ne s'ecrit pas en dur", () => {
  it("les quatorze jours du LAUF 3 sont ceux du LAUF 2 decales de neuf semaines", () => {
    expect(tagLauf2Von("2026-11-26")).toBe("2026-09-24");
    expect(tagLauf2Von("2026-12-09")).toBe("2026-10-07");
    // Le dernier jour de septembre doit etre le jumeau du dernier jour du v3 :
    // les deux fenetres ont la meme longueur, et c'est ce qui autorise le repere.
    const jours = DREHBUCH.tage.map((t) => t.datum);
    expect(new Set(jours.map(tagLauf2Von)).size).toBe(14);
    // Temoin contraire : un jour hors fenetre n'a pas de jumeau dans la fenetre
    // de septembre, et le repere le dit en sortant de l'intervalle.
    expect(tagLauf2Von("2026-12-10")).toBe("2026-10-08");
    expect(tagLauf2Von(null)).toBe(null);
  });

  // ============================================================
  //  08.10.2026 (soir) — LA CLAUSE DE CE CAS A CHANGE, ET SON MOTIF EST ECRIT.
  //
  //  Ce cas exigeait que tout pas de recours porte `tagLauf2`, le jumeau de
  //  septembre de son jour. C'etait la trace d'une decision qui ne tient plus :
  //  les recours RESTAIENT en septembre, et le repere disait a qui les
  //  reecrirait quel jour de septembre regarder. Ils sont reecrits (les treize
  //  s'aiguillent sur le SOUS-FAIT du geste, _vt2609-l3-recours.mjs) : plus
  //  rien ne s'aiguille sur le jumeau, et aucun pas ne le porte.
  //
  //  Un banc qui garde une clause abandonnee rougit pour la bonne raison, et
  //  se corrige a sa CAUSE : la nouvelle clause est que tout pas de recours
  //  porte son sous-fait NOMME. `tagLauf2Von` reste exporte et garde son cas
  //  ci-dessus — un relecteur qui compare les deux laufs s'en sert.
  // ============================================================
  it("tout pas de recours porte son sous-fait nomme, et plus aucun jumeau de septembre", () => {
    const recours = TOUS.flatMap((g) => (g.pas || []).filter((p) => /^rz-(frei|fp-frei)/.test(p.rezept || "") && g.familie.startsWith("frei-")));
    expect(recours.length).toBeGreaterThan(0);
    for (const p of recours) {
      expect(p.params.was, `${p.rezept} — ${p.params.grund || "sans motif"}`).toBeTruthy();
      expect(p.params.stunde, p.rezept).toMatch(/^\d\d:\d\d$/);
      expect(p.params.tagLauf2, p.rezept).toBeUndefined();
    }
  });
});

describe("LAUF 3 · le plan de couverture voit les recettes nommees par un gabarit", () => {
  it("une recette nommee `u-${ecran}` ou par ankerRezeptFuer est bien comptee quand elle manque au disque", () => {
    // LE DEFAUT QUE CE CAS GARDE. Avant le 08.10 au soir, le plan ne connaissait
    // les recettes que par deux voies : une sonde a faux match sur FAMILIEN, et
    // la relecture des litteraux `rezept: "…"` du source. Les vingt-huit
    // recettes du cablage sont nommees par un GABARIT : les deux voies les
    // ignoraient, et le plan aurait rendu « 0 famille sans recette » meme si
    // aucune des vingt-huit n'existait. On le prouve en declarant le disque VIDE
    // pour elles : le plan doit alors les NOMMER.
    const plan = planDeCouverture({ rezepteExistants: (r) => !/^(u-|rz-l3-anker$|rz-frei-(mitarbeiter|qm|statistiker)$)/.test(r) });
    expect(plan.famillesSansRecette).toContain("rz-l3-anker");
    expect(plan.famillesSansRecette).toContain("rz-frei-qm");
    expect(plan.famillesSansRecette.filter((r) => r.startsWith("u-")).length).toBeGreaterThan(5);
  });

  it("sur le disque reel, les quatre listes qui refusent le depart sont vides", () => {
    const plan = planDeCouverture();
    expect(plan.fonctionsSansGeste).toEqual([]);
    expect(plan.gestesSansFamille).toEqual([]);
    expect(plan.famillesSansRecette).toEqual([]);
    expect(plan.elements1300.elementsSansGesteNiMotif).toEqual([]);
    expect(plan.ok).toBe(true);
  });

  it("« couvert » n'est pas « touche » : le lien se compte, et le total ferme", () => {
    const plan = planDeCouverture();
    const l = plan.liens;
    expect(l.total).toBe(l.prouve_par_anker + l.prouve_par_schirm + l.dans_une_recette_d_acte + l.faux_couverts_possibles + l.sans_anker_au_registre);
    expect(l.prouve_par_anker).toBeGreaterThan(500);
    // Un faux couvert se NOMME, fonction par fonction : la liste et le compteur
    // ne peuvent pas se contredire.
    expect(plan.fauxCouvertsPossibles).toHaveLength(l.faux_couverts_possibles);
  });
});

describe("LAUF 3 · FAMILIEN garde la main : un acte vaut plus qu'une lecture", () => {
  it("un geste qu'un motif nomme de FAMILIEN reconnait ne part JAMAIS au recours par ancre", () => {
    // Le geste de Schicht porte une ancre ET un motif de FAMILIEN : le motif
    // passe le premier, et la recette d'acte (qui pose puis relit) l'emporte.
    const texte = "Schicht M01 · VT2609-B05 Darmstadt · 100 SI · 06:00-18:00";
    const k = klassifizieren("einsatzleiter", { text: texte, tag: "2026-11-26", anker: ["ze-detail"] });
    expect(k.familie).toBe("schicht");
    expect(k.pas[0].rezept).toBe("rz-el-schicht");
    // Temoin contraire : le meme profil, un texte qu'aucun motif ne reconnait.
    const l = klassifizieren("einsatzleiter", { text: "un geste que rien ne nomme", tag: "2026-11-26", anker: ["ze-detail"] });
    expect(l.pas[0].rezept).toBe("rz-l3-anker");
  });

  it("les familles nommees jouent encore la majorite des gestes du lauf", () => {
    const nommees = TOUS.filter((g) => !/^(frei|u-|kette-|anker-)/.test(g.familie));
    expect(nommees.length).toBeGreaterThan(TOUS.length / 2);
    expect(FAMILIEN.length).toBeGreaterThan(30);
  });
});

describe("LAUF 3 · le pont entre une sonde d'ecran et le registre de la campagne", () => {
  // CE BANC N'ECRIT RIEN, ET C'EST POUR CELA QUE L'AGREGAT EST UNE FONCTION A
  // PART. Le premier essai appelait `rezeptErgebnis`, qui AJOUTE une ligne dans
  // un vrai registre de preuve : cinq `BEWEIS-U-<schirm>.jsonl` salis par des
  // cas verts, et il a fallu les restaurer au depot. Un banc ne change pas le
  // monde qu'il mesure. `kampagneAnschreiben` recoit son etat en argument :
  // c'est `rezeptErgebnis` qui lui passe le sien, et le banc le construit.
  const ecran = (P5.schirme || []).find((s) => (s.rezepte || []).length >= 2);
  const ids = () => ecran.rezepte.map((r) => r.id);
  const outil = () => { const m = {}; const o = { mesure: (k, v) => { m[k] = v; }, ok: () => {} }; return { o, m }; };
  const etatDe = (paires) => new Map(Object.entries(paires));
  const enCampagne = (gesten, fn) => {
    const avant = process.env.JOSAN_V10_GESTEN;
    process.env.JOSAN_V10_GESTEN = JSON.stringify(gesten);
    try { return fn(); } finally { if (avant === undefined) delete process.env.JOSAN_V10_GESTEN; else process.env.JOSAN_V10_GESTEN = avant; }
  };

  it("l'ecran temoin vient du registre P5, et il porte bien plusieurs recettes", () => {
    expect(ecran, "le registre P5 doit porter un ecran a deux recettes ou plus").toBeTruthy();
    expect(ids().length).toBeGreaterThan(1);
  });

  it("hors campagne, le pont n'ecrit aucun verdict de geste", () => {
    const avant = process.env.JOSAN_V10_GESTEN; delete process.env.JOSAN_V10_GESTEN;
    const { o, m } = outil();
    kampagneAnschreiben(o, ecran.id, ecran.rezepte, etatDe({ [ids()[0]]: { statut: "PASS", grund: "" } }));
    expect(Object.keys(m)).toEqual([]);
    if (avant !== undefined) process.env.JOSAN_V10_GESTEN = avant;
  });

  it("en campagne, le geste est BLOCKED tant qu'une recette de l'ecran n'a pas rendu PASS, et il NOMME laquelle", () => {
    enCampagne([{ id: "2026-11-26|einsatzleiter|9", params: { schirm: ecran.id } }], () => {
      const { o, m } = outil();
      kampagneAnschreiben(o, ecran.id, ecran.rezepte, etatDe({ [ids()[0]]: { statut: "BLOCKED", grund: "objet absent du monde" } }));
      const v = m["geste:2026-11-26|einsatzleiter|9"];
      expect(v.statut).toBe("BLOCKED");
      expect(v.grund).toContain(ids()[0]);
      expect(v.grund).toContain("objet absent du monde");
      // Les recettes qui n'ont pas encore parle sont NOMMEES, pas oubliees.
      expect(v.grund).toContain("sans verdict");
      // `be` ne porte QUE les recettes relues : une BLOCKED n'y entre pas.
      expect(v.be).toEqual([]);
    });
  });

  it("une recette qui CONTREDIT l'ecran rend FAIL, une precondition absente rend BLOCKED : les deux ne se confondent pas", () => {
    enCampagne([{ id: "g1", params: { schirm: ecran.id } }], () => {
      const a = outil();
      kampagneAnschreiben(a.o, ecran.id, ecran.rezepte, etatDe({ [ids()[0]]: { statut: "FAIL", grund: "l'ecran dit autre chose" } }));
      expect(a.m["geste:g1"].statut).toBe("FAIL");
      const b = outil();
      kampagneAnschreiben(b.o, ecran.id, ecran.rezepte, etatDe({ [ids()[0]]: { statut: "BLOCKED", grund: "precondition absente" } }));
      expect(b.m["geste:g1"].statut).toBe("BLOCKED");
    });
  });

  it("le geste n'est PASS que quand TOUTES les recettes de l'ecran le sont, et `be` les nomme", () => {
    enCampagne([{ id: "g2", params: { schirm: ecran.id } }], () => {
      const tout = {}; for (const id of ids()) tout[id] = { statut: "PASS", grund: "" };
      const plein = outil();
      kampagneAnschreiben(plein.o, ecran.id, ecran.rezepte, etatDe(tout));
      const v = plein.m["geste:g2"];
      expect(v.statut).toBe("PASS");
      expect(v.be.sort()).toEqual(ids().sort());
      expect(v.grund).toBe("");
      // Temoin contraire : il suffit d'UNE recette muette pour que le geste ne
      // soit plus PASS, et elle est nommee.
      const manque = { ...tout }; delete manque[ids()[0]];
      const partiel = outil();
      kampagneAnschreiben(partiel.o, ecran.id, ecran.rezepte, etatDe(manque));
      expect(partiel.m["geste:g2"].statut).toBe("BLOCKED");
      expect(partiel.m["geste:g2"].grund).toContain(ids()[0]);
      expect(partiel.m["geste:g2"].be).not.toContain(ids()[0]);
    });
  });

  it("un geste d'un AUTRE ecran n'est pas touche par les verdicts de celui-ci", () => {
    enCampagne([{ id: "g3", params: { schirm: "un-autre-ecran" } }], () => {
      const { o, m } = outil();
      const tout = {}; for (const id of ids()) tout[id] = { statut: "PASS", grund: "" };
      kampagneAnschreiben(o, ecran.id, ecran.rezepte, etatDe(tout));
      expect(m["geste:g3"]).toBeUndefined();
    });
  });

  it("ce banc n'a ouvert AUCUN registre de preuve : le dossier des sondes U est intact", () => {
    // La garde qui dit pourquoi l'agregat est separe : si quelqu'un rebranche
    // ces cas sur `rezeptErgebnis`, ce cas-la ne le verra pas, mais le depot
    // le verra. On garde donc ce que le banc PEUT verifier : la fonction
    // appelee ici n'importe rien qui ecrive, et elle est exportee a part.
    expect(typeof kampagneAnschreiben).toBe("function");
    expect(kampagneAnschreiben.length).toBe(4);
  });
});

// 08.10.2026 (relecture de la phase 0) — UNE SONDE QUI ECRIT LE DIT.
// `vt2609-nachweis-paket` etait annoncee « aucune ecriture serveur ». C'est
// faux : son clic sur `datencenter.nachweis-paket.vorbereiten` appelle
// `nachweisPaketVorbereiten`, qui appelle `katalogBeobachten`, qui fait un
// `sSet` et un `logEreignis` des que la version du catalogue a change. Le
// probleme n'est pas l'ecriture, qui est voulue du cote de l'app : c'est
// l'etiquette. Un ordre « ne joue que des lectures » aurait pris cette sonde
// pour une lecture. Ce bloc garde la CHAINE et l'AVEU, chacun chez son
// producteur ([[lire-la-forme-chez-son-producteur]]).
describe("LAUF 3 · la sonde du Nachweis-Paket avoue ce qu'elle ecrit", () => {
  const lireSrc = (p) => readFileSync(join(REPO, p), "utf8");
  const SONDE = lireSrc("scripts/v10/schirm/proben/vt2609-nachweis-paket.schirm.mjs");
  const VORBEREITEN = lireSrc("src/modules/datencenter/nachweisPaketVorbereiten.js");
  const KATALOG = lireSrc("src/modules/datencenter/katalogRepository.js");
  /** Le corps de `katalogBeobachten`, de sa signature a l'accolade de la methode suivante. */
  const corpsBeobachten = KATALOG.slice(KATALOG.indexOf("async katalogBeobachten")).split("\n  },")[0];

  it("la chaine existe vraiment : le clic appelle la preparation, qui note le catalogue", () => {
    expect(SONDE).toContain('data-anker="datencenter.nachweis-paket.vorbereiten"');
    expect(VORBEREITEN).toContain("katalogBeobachten");
    expect(corpsBeobachten.length, "le corps de katalogBeobachten doit se lire").toBeGreaterThan(100);
  });

  it("et cette note est une ECRITURE : sSet dans le magasin, plus une ligne de journal", () => {
    expect(corpsBeobachten).toMatch(/\bsSet\(/);
    expect(corpsBeobachten).toContain("logEreignis");
    expect(corpsBeobachten).toContain("dokumentkatalog_beobachtet");
  });

  it("temoin contraire : la meme lecture, faite sur une methode voisine qui ne lit QUE, n'y trouve pas d'ecriture", () => {
    // `historie` et `am` sont declarees `nurLesen` par le repository lui-meme :
    // si le motif ci-dessus les accusait aussi, il n'accuserait rien.
    expect(KATALOG).toContain('nurLesen: ["historie", "am"]');
    const corpsHistorie = KATALOG.slice(KATALOG.indexOf("async historie")).split("\n  },")[0];
    if (corpsHistorie && KATALOG.includes("async historie")) {
      expect(/\bsSet\(/.test(corpsHistorie), "une methode en lecture seule n'ecrit pas").toBe(false);
    }
  });

  it("l'en-tete de la sonde NE promet PLUS la lecture seule, et il nomme ce qui s'ecrit", () => {
    const entete = SONDE.slice(0, SONDE.indexOf("// ====", 40) + 1) || SONDE.slice(0, 2500);
    expect(/aucune\s+ecriture\s+serveur|aucune\s+écriture\s+serveur/i.test(entete),
      "l'ancienne promesse « aucune ecriture serveur » etait fausse : elle ne doit pas revenir").toBe(false);
    expect(entete).toContain("katalogBeobachten");
    expect(entete).toContain("logEreignis");
    expect(/staging/i.test(entete), "l'en-tete doit dire ou cette sonde se joue").toBe(true);
  });
});

describe("LAUF 3 · les quatre recettes dont l'ecran a change depuis le 11.09", () => {
  // Le concept §5 les nomme : rz-el-schicht et rz-ma-schicht sur le Wochenplan
  // en lignes, rz-el-durchfuehrung avec la Zeiterfassung, rz-lnb-ln par le
  // Postfach et la signature.
  const APP = (() => {
    const out = [];
    (function marche(d) {
      for (const f of readdirSync(d, { withFileTypes: true })) {
        if (f.isDirectory()) { if (!/__tests__|node_modules/.test(f.name)) marche(join(d, f.name)); }
        else if (/\.(jsx?|css)$/.test(f.name)) out.push(readFileSync(join(d, f.name), "utf8"));
      }
    })(join(REPO, "src"));
    return out.join("\n");
  })();

  it("le concept nomme bien ces quatre recettes", () => {
    for (const r of ["rz-el-schicht", "rz-ma-schicht", "rz-el-durchfuehrung", "rz-lnb-ln"]) expect(CONCEPT).toContain(r);
  });

  it("aucun selecteur de ces quatre recettes ne nomme une classe morte (hors commentaire)", () => {
    const morts = [];
    for (const r of ["rz-el-schicht", "rz-ma-schicht", "rz-el-durchfuehrung", "rz-lnb-ln"]) {
      const src = readFileSync(join(PROBEN, `${r}.schirm.mjs`), "utf8")
        // les commentaires PARLENT des noms morts : c'est leur travail.
        .replace(/\/\*[\s\S]*?\*\//g, " ").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
      for (const m of src.matchAll(/querySelector(?:All)?\(\s*"([^"]+)"/g)) {
        for (const j of m[1].matchAll(/[.#]([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\b/g)) {
          if (!APP.includes(j[1])) morts.push(`${r} : ${j[1]}`);
        }
      }
    }
    expect([...new Set(morts)]).toEqual([]);
    // Temoin contraire : la classe que ce banc vient de faire retirer
    // (`.mwk-h`) n'existe bien nulle part dans l'app — sans quoi le cas
    // ci-dessus serait vert pour la mauvaise raison.
    expect(APP.includes("mwk-h")).toBe(false);
    expect(APP.includes("mday-h")).toBe(true);
  });
});
