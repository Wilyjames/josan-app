// ============================================================
//  04.09.2026, ronde ABC — BANC DE CONSTRUCTION · LA CASCADE DEMANDE ENFIN
//  QUI PARLE (liste B, [lib] : « baustelleCascade sans role — garde = le
//  menu »).
//
//  CE QUI ETAIT MESURE. Les deux portes de `baustelleCascade.js` ne
//  recevaient que `{wer, grund}` — un NOM, jamais un DROIT. Le seul garde
//  etait l'ecran d'ou l'on part. Or la fonction supprime dans une
//  cinquantaine de magasins, detruit les binaires ET leurs lignes d'index,
//  et — pour `verwaisteBaustellendatenBereinigen` — l'a deja fait sur 215
//  chantiers REELS d'une seule pression (n°122).
//
//  LA REGLE POSEE, jouee ici de bout en bout :
//   ① un `drole` DECLARE hors administration (istAdmin) est REFUSE ;
//   ② le refus ne detruit RIEN — ni un magasin, ni un fichier, ni une ligne ;
//   ③ le refus laisse une ligne de Verlauf (akteur, role, vorher → nachher,
//     grund) : un « non » muet est un mensonge ;
//   ④ un `drole` NON DECLARE se comporte comme avant, et l'audit le DIT
//     (`rolleGeprueft:false`) au lieu de laisser croire a un controle.
//
//  Rien n'est lu dans le texte des sources : on joue les PORTES sur le
//  magasin en memoire (DEMO/MEM), puis on demande au magasin, a l'audit et
//  au Verlauf ce qu'ils portent.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { setDemo, MEM } from "../storage.js";
import { verlaufListe } from "../verlauf.js";
import { istAdmin } from "../roles.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen,
  verwaisteBaustellendatenBereinigen, darfKaskade, KASKADE_SPERRWORT,
  BAUSTELLE_DELETE_AUDIT_KEY } from "../baustelleCascade.js";

const BAU = "ABC-BAU-ROLLE-01";
const AUTRE = "ABC-BAU-ROLLE-02";
const TAG = "31.08-06.09.26";

const woche = () => ({
  tag: TAG, monday: "2026-08-31T00:00:00.000Z",
  blocks: [{
    addr: "", rechnr: "", titles: [BAU, "", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })),
    pers: [], mat: [],
  }],
});
const plan = () => baustellenLoeschplan([woche()], { baustelle: BAU });

/** Ce que la cascade DETRUIRAIT si elle passait : une ligne de materiel et
 *  une ecriture financiere qui nomment le chantier. */
const daten = () => {
  MEM["state:material"] = { bewegungen: [{ id: "m1", baustelle: BAU, menge: 4 },
    { id: "m2", baustelle: AUTRE, menge: 1 }] };
  MEM["state:finanzen"] = { rechnungen: [{ id: "r1", baustelle: BAU, betrag: 900 }] };
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const HORS_ADMIN = ["einsatzleiter", "teamleiter", "lohn", "verwaltung", "material",
  "lnb", "kraftstoff", "fuhrpark", "statistiker", "unterkunft", "fahrgemeinschaft",
  "projektmanager", "kein_profil", "toString"];

describe("① la question posee — `darfKaskade`, une seule autorite", () => {
  it("l'administration passe, et elle seule", () => {
    for (const r of ["master", "chefin"]) {
      expect(istAdmin(r), r).toBe(true);
      expect(darfKaskade(r), r).toEqual({ ok: true, geprueft: true, grund: null });
    }
    for (const r of HORS_ADMIN) {
      const d = darfKaskade(r);
      expect(d.ok, `${r} ne supprime pas une Baustelle`).toBe(false);
      expect(d.geprueft, `${r} : le droit a bien ete DEMANDE`).toBe(true);
      expect(d.grund).toBe("keine_verwaltungsrolle");
    }
  });

  // HOTFIX 06.11.2026 (audit prod, H1.1) : « l'appelant d'avant se comporte comme avant » était
  //  le passe-droit — le rôle inconnu est désormais un REFUS ; l'appelant muet est jugé sur la
  //  session (`kaskadeRolle`), et la DEMO sans rôle passe comme avant (④ ci-dessous, en DEMO).
  it("un role NON declare n'invente pas un droit — il est REFUSÉ, et NOMMÉ", () => {
    for (const x of [null, undefined, ""]) {
      const d = darfKaskade(x);
      expect(d.ok, "aucun rôle connu : refus (H1.1)").toBe(false);
      expect(d.geprueft, "…et l'etat le dit : aucun controle n'a eu lieu").toBe(false);
      expect(d.grund).toBe("rolle_nicht_erklaert");
    }
  });

  it("le mot du refus est ecrit UNE fois, pour ne pas vieillir en six endroits", () => {
    expect(typeof KASKADE_SPERRWORT).toBe("string");
    expect(KASKADE_SPERRWORT.length).toBeGreaterThan(20);
  });
});

describe("② la porte d'UNE Baustelle refuse le role sans droit — et ne detruit rien", () => {
  it("refus nomme, magasins INTACTS, aucun audit de suppression", async () => {
    daten();
    const e = await baustelleSidecarsLoeschen(plan(), { wer: "Osman Yilmaz", drole: "einsatzleiter" })
      .then(() => null, (x) => x);
    expect(e, "un refus se jette, il ne se resout pas en silence").toBeTruthy();
    expect(e.verweigert).toBe(true);
    expect(e.drole).toBe("einsatzleiter");
    expect(e.message).toBe(KASKADE_SPERRWORT);
    expect(MEM["state:material"].bewegungen.map((x) => x.id),
      "③ rien n'est parti : la suppression n'a pas commence").toEqual(["m1", "m2"]);
    expect(MEM["state:finanzen"].rechnungen).toHaveLength(1);
    expect(MEM[BAUSTELLE_DELETE_AUDIT_KEY], "aucun audit de suppression").toBeFalsy();
  });

  it("la ligne de Verlauf du REFUS est relue : qui, quel role, avant → apres, motif", async () => {
    daten();
    await baustelleSidecarsLoeschen(plan(), { wer: "Osman Yilmaz", drole: "material" })
      .then(() => null, () => null);
    const log = await verlaufListe();
    const l = log.find((x) => x.aktion === "baustelle_loeschen_verweigert");
    expect(l, "un « non » muet est un mensonge").toBeTruthy();
    expect(l.akteur).toBe("Osman Yilmaz");
    expect(l.rolle).toBe("material");
    expect(l.vorher).toBe("steht");
    expect(l.nachher, "le chantier est TOUJOURS debout").toBe("steht");
    expect(l.grund).toBe(KASKADE_SPERRWORT);
    expect(l.details.ziel).toBe(BAU);
    expect(l.details.verweigert).toBe(true);
    expect(l.ts, "jamais un nom seul : chaque evenement est date (cahier §1)").toBeTruthy();
  });

  it("les douze profils hors administration se heurtent tous a la meme porte", async () => {
    for (const r of HORS_ADMIN) {
      Object.keys(MEM).forEach((k) => delete MEM[k]);
      daten();
      const e = await baustelleSidecarsLoeschen(plan(), { wer: "X", drole: r })
        .then(() => null, (x) => x);
      expect(e && e.verweigert, `${r} est passe`).toBe(true);
      expect(MEM["state:material"].bewegungen, r).toHaveLength(2);
    }
  });
});

describe("③ l'administration passe, et l'audit dit avec QUEL droit", () => {
  it("master supprime, et l'audit porte le role CONTROLE", async () => {
    daten();
    const audit = await baustelleSidecarsLoeschen(plan(), { wer: "Sarah Kim", drole: "master" });
    expect(audit.drole).toBe("master");
    expect(audit.rolleGeprueft, "le droit a ete demande ET obtenu").toBe(true);
    expect(MEM["state:material"].bewegungen.map((x) => x.id),
      "la ligne du chantier part, l'autre reste").toEqual(["m2"]);
    const log = await verlaufListe();
    const l = log.find((x) => x.aktion === "baustelle_geloescht");
    expect(l, "la suppression laisse sa trace").toBeTruthy();
    expect(l.rolle, "le journal nomme le DROIT a cote de la personne").toBe("master");
  });

  it("la chefin aussi — « voller Zugriff (wie Master) » (n°304) tient ici", async () => {
    daten();
    const audit = await baustelleSidecarsLoeschen(plan(), { wer: "Julia Frank", drole: "chefin" });
    expect(audit.rolleGeprueft).toBe(true);
    expect(MEM["state:material"].bewegungen.map((x) => x.id)).toEqual(["m2"]);
  });

  it("④ l'appelant qui ne declare rien passe comme avant — et l'audit le NOMME", async () => {
    daten();
    const audit = await baustelleSidecarsLoeschen(plan(), { wer: "Sarah Kim" });
    expect(audit.drole, "aucun role n'a ete declare").toBeNull();
    expect(audit.rolleGeprueft,
      "l'etat est dit, jamais dissimule : aucun controle n'a eu lieu").toBe(false);
    expect(MEM["state:material"].bewegungen.map((x) => x.id)).toEqual(["m2"]);
  });
});

describe("④ le NETTOYAGE DES ORPHELINS — la ou le garde compte le plus (n°122)", () => {
  it("hors administration : refus AVANT le balayage, avant le backup", async () => {
    daten();
    const e = await verwaisteBaustellendatenBereinigen([], { wer: "Osman", drole: "einsatzleiter" })
      .then(() => null, (x) => x);
    expect(e && e.verweigert, "215 chantiers reels tenaient a ce garde").toBe(true);
    expect(MEM["state:material"].bewegungen, "rien n'a ete balaye").toHaveLength(2);
    expect(MEM["backup:admin_reset:latest"],
      "pas meme le backup automatique : le refus part en premier").toBeFalsy();
    const log = await verlaufListe();
    const l = log.find((x) => x.aktion === "verwaiste_baustellen_bereinigen_verweigert");
    expect(l, "le refus du geste le plus lourd se dit").toBeTruthy();
    expect(l.rolle).toBe("einsatzleiter");
    expect(l.nachher).toBe("steht");
  });

  it("l'administration passe, et son role VOYAGE jusqu'a la cascade", async () => {
    // Aucune semaine chargee : tout ce qui nomme un chantier est orphelin.
    daten();
    const r = await verwaisteBaustellendatenBereinigen([], { wer: "Sarah Kim", drole: "master" });
    expect(r.namen, "les deux chantiers orphelins sont nommes").toContain(BAU);
    expect(r.rolleGeprueft,
      "le role ne s'arrete pas a la premiere porte : il descend dans la cascade").toBe(true);
    expect(r.drole).toBe("master");
  });
});
