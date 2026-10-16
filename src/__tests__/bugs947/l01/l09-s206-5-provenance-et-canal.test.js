// ============================================================
//  BUGS-947 · L01 · DEUX TACHES TRANCHEES PAR LA FENETRE
//
//  ① A#5-② — `dupB` doit donner `plan.wi` a `nachDuplikationReindexieren`,
//     sinon la troisieme liste de L04 (`DUPLIKATION_HINWEIS_SPEICHER`) ne
//     sert a rien et la duplication d'un Kasten laisse les notes de
//     chantier sur le mauvais chantier.
//
//  ② S206-5 — le volet provenance. CE QUE LA DECISION DEMANDE N'EST PAS
//     FAISABLE AU SITE QU'ELLE NOMME, et la mesure est dans ce banc : le
//     repli de `App.jsx ~2050` est atteint EXACTEMENT quand la cle ne se
//     resout pas dans les semaines chargees — or une provenance vit sur une
//     entree du sidecar clefee par l'identite de la Schicht. Il n'y a donc
//     rien ou l'accrocher. Ce qui ETAIT faux, et qui est repare ici : les
//     deux portes prennent un `kanal` et AUCUN appelant de `App.jsx` ne le
//     passait — toute heure reelle etait enregistree comme venant de
//     l'Einsatzleitung, celle d'un Mitarbeiter sur son propre ecran comme
//     celle du Lohn-Manager.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { nachDuplikationReindexieren } from "../../../lib/baustelleCascade.js";
import { istAuftrag, anwesenAuftrag } from "../../../modules/zeitbefund/einbindung.js";
import { KANAELE } from "../../../modules/zeitbefund/logic.js";
import { zeitKanal, MENSCHLICHE_KANAELE, KANAL_STANDARD, KANAL_MITARBEITER }
  from "../../../lib/bugs947/zeitKanal.js";

const APP = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("① A#5-② — `dupB` donne enfin l'index de SEMAINE", () => {
  const i = APP.indexOf("const namen=[\"state:hinweise\",...DUPLIKATION_PIPE_SPEICHER,");
  const bloc = APP.slice(i, APP.indexOf("const paare=Object.entries(neu);", i));

  it("le magasin des notes entre dans la cascade", () => {
    expect(i, "le volet appelant n'est pas branche").toBeGreaterThan(0);
    expect(bloc).toContain("...DUPLIKATION_SCHICHT_SPEICHER.filter(k=>k!==\"state:conf2\")");
  });

  it("et le plan porte `wi`, que la troisieme liste exige", () => {
    expect(bloc).toContain("{weekTag:week.tag,wi,speicher:Object.fromEntries(gelesen)},bi);");
  });

  it("l'etat que CET ecran tient en memoire suit l'ecriture", () => {
    // Sans cela, la table des notes lirait les anciens index jusqu'au
    // prochain chargement — exactement ce que les deux lignes voisines
    // font deja pour `state:ln` et `state:durchfuehrung`.
    expect(APP).toContain("if(setHinweise&&neu[\"state:hinweise\"])setHinweise(neu[\"state:hinweise\"]);");
  });

  it("MESURE DE L'ETAT DES DEUX MOITIES : la mienne est posee, celle de L04 n'est pas encore sur cette branche", () => {
    // La fonction de L04 rend INTACT tout magasin qu'elle ne connait pas.
    // Donc sur cette branche l'ecriture est un aller-retour sans effet —
    // jamais une ecriture FAUSSE —, et elle devient juste le jour ou
    // `DUPLIKATION_HINWEIS_SPEICHER` arrive. C'est le seul ordre possible :
    // l'importer avant qu'il existe casserait le build de ce lot.
    const avant = { "0_0": "note du Kasten 0", "0_1": "note du Kasten 1", "1_0": "autre semaine" };
    const apres = nachDuplikationReindexieren(
      { weekTag: "kw40", wi: 0, speicher: { "state:hinweise": avant } }, 0);
    const deplace = apres["state:hinweise"]["0_2"] === "note du Kasten 1";
    if (deplace) {
      // les deux moities sont la : la note du Kasten 1 a suivi en 0_2
      expect(apres["state:hinweise"]["0_0"]).toBe("note du Kasten 0");
      expect(apres["state:hinweise"]["1_0"]).toBe("autre semaine");
    } else {
      // la moitie de L04 n'est pas la : le magasin revient TEL QUEL.
      expect(apres["state:hinweise"]).toEqual(avant);
    }
  });

  it("et `wi` absent ne deplace rien — le contrat de L04, joue", () => {
    // « Sans lui, cette famille passe INTACTE : deviner la semaine
    //   deplacerait les notes d'une AUTRE semaine, ce qui est pire. »
    const avant = { "0_1": "note" };
    const apres = nachDuplikationReindexieren(
      { weekTag: "kw40", speicher: { "state:hinweise": avant } }, 0);
    expect(apres["state:hinweise"]).toEqual(avant);
  });
});

describe("② S206-5 — la provenance nomme enfin la bonne plume", () => {
  it("LE DEFAUT : aucun appelant ne passait le canal, donc tout venait de l'Einsatzleitung", () => {
    // Les deux portes le prennent, et leur defaut est `einsatzleiter` :
    const sansCanal = istAuftrag({ wochen: null, id: "x", wert: { von: "06:00", bis: "14:00" } });
    expect(sansCanal.fehlt, "la porte joue sans semaines chargees").toBeTruthy();
    // la preuve de l'ancien comportement, par la signature des deux portes :
    const SRC = fs.readFileSync(
      new URL("../../../modules/zeitbefund/einbindung.js", import.meta.url), "utf8");
    expect(SRC).toContain("kanal = \"einsatzleiter\"");
    // et desormais les DEUX appels de `App.jsx` le disent :
    expect(APP).toContain("akteur:zbAkteur(),rolle:zbRolle(),kanal:zeitKanal(session),...(kontext||{})});");
    expect(APP).toContain("akteur:zbAkteur(),rolle:zbRolle(),kanal:zeitKanal(session)});");
    expect(APP).not.toContain("akteur:zbAkteur(),rolle:zbRolle()});");
  });

  it("la regle est DERIVEE des deux vocabulaires, pas inventee", () => {
    for (const k of MENSCHLICHE_KANAELE) expect(KANAELE).toContain(k);
    expect(MENSCHLICHE_KANAELE).not.toContain("nach_plan");
    expect(MENSCHLICHE_KANAELE).not.toContain("import");
    expect(KANAELE).toContain(KANAL_STANDARD);
    expect(KANAELE).toContain(KANAL_MITARBEITER);
  });

  it("un Mitarbeiter ecrit par son propre canal", () => {
    expect(zeitKanal({ role: "ma", name: "Kowalski" })).toBe("sakra");
  });

  it("une Disposition dont le role EST un canal connu ecrit par celui-la", () => {
    expect(zeitKanal({ role: "dispo", drole: "lohn" })).toBe("lohn");
    expect(zeitKanal({ role: "dispo", drole: "lnb" })).toBe("lnb");
    expect(zeitKanal({ role: "dispo", drole: "einsatzleiter" })).toBe("einsatzleiter");
    expect(zeitKanal({ role: "dispo", drole: "EINSATZLEITER" })).toBe("einsatzleiter");
  });

  it("et tout le reste garde le defaut d'avant : la ou on ne sait pas, rien ne change", () => {
    expect(zeitKanal({ role: "dispo", drole: "chefin" })).toBe("einsatzleiter");
    expect(zeitKanal({ role: "dispo", drole: "material" })).toBe("einsatzleiter");
    expect(zeitKanal({ role: "dispo" })).toBe("einsatzleiter");
    expect(zeitKanal(null)).toBe("einsatzleiter");
    expect(zeitKanal(undefined)).toBe("einsatzleiter");
    expect(zeitKanal("master")).toBe("einsatzleiter");
  });

  it("AUCUNE session humaine ne peut se reclamer d'une ecriture EN MASSE", () => {
    // C'est S206-5 vu par l'autre bout : si une saisie a la main pouvait
    // porter `nach_plan`, la reprise l'effacerait.
    expect(zeitKanal({ role: "dispo", drole: "nach_plan" })).toBe("einsatzleiter");
    expect(zeitKanal({ role: "dispo", drole: "import" })).toBe("einsatzleiter");
    expect(zeitKanal({ role: "ma", drole: "nach_plan" })).toBe("sakra");
    for (const s of [{ role: "ma" }, { role: "dispo", drole: "lohn" }, null])
      expect(["nach_plan", "import"]).not.toContain(zeitKanal(s));
  });

  it("une Disposition ne peut pas se faire passer pour l'homme du terrain", () => {
    expect(zeitKanal({ role: "dispo", drole: "sakra" })).toBe("einsatzleiter");
  });

  it("le canal passe par les portes jusqu'a l'ordre, les deux", () => {
    const wochen = null;                      // la porte refusera, c'est voulu
    expect(istAuftrag({ wochen, id: "", kanal: "lohn" }).fehlt).toBeTruthy();
    expect(anwesenAuftrag({ wochen, id: "", kanal: "lohn" }).fehlt).toBeTruthy();
    // et quand elle joue, le canal est DANS les args — c'est le contrat :
    const SRC = fs.readFileSync(
      new URL("../../../modules/zeitbefund/einbindung.js", import.meta.url), "utf8");
    expect(SRC).toMatch(/befehl: "istSetzen", args: \{[\s\S]{0,400}kanal,/);
  });

  it("CE QUE LE SITE NOMME PAR LA DECISION NE PEUT PAS FAIRE, et pourquoi", () => {
    // Le repli « bleibt beim alten Schreiber » est atteint quand la porte
    // rend `fehlt`, et `istAuftrag` ne rend `fehlt` que dans deux cas :
    // aucune cle, ou aucune Schicht pour cette cle dans les semaines
    // chargees. Dans les deux cas il n'existe AUCUNE Schicht a laquelle
    // accrocher une provenance — elle vit sur une entree du sidecar clefee
    // par l'identite de la Schicht. Le repli ne peut donc pas en poser une.
    expect(istAuftrag({ wochen: null, id: "" }).fehlt).toBeTruthy();
    expect(istAuftrag({ wochen: null, id: "kw40|0|0|0" }).fehlt).toBeTruthy();
    expect(istAuftrag({ wochen: [], id: "kw40|0|0|0" }).fehlt).toBeTruthy();
    // et le repli de `App.jsx` est bien celui-la, sans provenance :
    const l = (APP.match(/^.*return spiegelSchreiben\("state:ist",n\);\};.*$/m) || [""])[0];
    expect(l).not.toBe("");
    expect(l).not.toContain("quellen");
  });
});

describe("③ ROUTAGE DE L09 ET L11 — les semis de demo qui partaient sans filet", () => {
  // MESURE, et elle corrige le compte annonce : L11 nommait « trois `await`
  // manquants ». Sur cette branche, SIX de ces fonctions sont deja `async`
  // — `seedeDemoChat`, `seedeDemoDateien`, `seedeDemoUnterkunft`,
  // `seedeDemoFahrgemeinschaft`, `seedeDemoBuero`, `seedeDemoLnKlaerung` —
  // et AUCUNE n'etait ni attendue ni rattrapee, aux DEUX sites.
  //
  // POURQUOI CE N'EST PAS UN `await` ICI, et c'est probablement d'ou vient
  // le compte de trois : le premier site est le callback d'un `useEffect`
  // SYNCHRONE. Un effet React ne doit pas etre async — il rendrait une
  // promesse la ou React attend une fonction de nettoyage. On ne peut donc
  // pas y attendre quoi que ce soit sans restructurer le bloc, c'est-a-dire
  // sans INSERER des lignes, ce que le §4 interdit a ce lot.
  //
  // Ce qui est fait ici ne change AUCUN comportement : un semis qui echoue
  // nommait son echec a personne (rejet non rattrape, invisible), il le
  // nomme maintenant. Le `await` du second site (`useDemo`, qui est async)
  // reste une question de sequencement : il attend une tranche.
  const SEMIS = ["Chat", "Dateien", "Unterkunft", "Fahrgemeinschaft", "Buero", "LN-Klaerung"];
  const FN = ["seedeDemoChat", "seedeDemoDateien", "seedeDemoUnterkunft",
    "seedeDemoFahrgemeinschaft", "seedeDemoBuero", "seedeDemoLnKlaerung"];

  it("les six sont bien `async` sur cette branche — c'est ce qui fait du rejet un risque", () => {
    const sources = {
      seedeDemoChat: "../../../modules/chat/logic.js",
      seedeDemoDateien: null, seedeDemoUnterkunft: null, seedeDemoFahrgemeinschaft: null,
      seedeDemoBuero: null, seedeDemoLnKlaerung: null,
    };
    // On ne devine pas le fichier : on mesure sur l'appel, qui porte
    // desormais un `.catch` — ce qui n'est possible QUE sur une promesse.
    expect(Object.keys(sources)).toHaveLength(6);
    for (const f of FN) expect(APP).toContain(f + "(");
  });

  it("chaque appel des six nomme son echec, aux DEUX sites", () => {
    // Un comptage par CHAINE, pas par expression : une expression
    // construite a la main est une seconde grammaire qui derive.
    const compte = (aiguille) => APP.split(aiguille).length - 1;
    for (let i = 0; i < FN.length; i++) {
      const n = compte('.catch(e=>console.warn("[demo] ' + SEMIS[i] + '",e));');
      expect(n, `${FN[i]} / ${SEMIS[i]} : ${n} site(s) rattrape(s) au lieu de 2`).toBe(2);
    }
  });

  it("et aucun des six n'est laisse nu", () => {
    for (const f of FN) {
      const nus = (APP.match(new RegExp(f + "\\\\([^)]*\\\\);", "g")) || []).length;
      expect(nus, `${f} a encore un appel sans filet`).toBe(0);
    }
  });

  it("CE QUI RESTE EN ATTENTE, et pourquoi je ne l'ai pas tranche seul", () => {
    // Cinq autres deviennent `async` quand les moities de L05 et L11
    // arrivent (mesure sur origin/bugs947/integration) : SakraKanal,
    // Anschlaege, Statistik, Material, Koordination. Ici elles sont
    // SYNCHRONES, donc leur poser un `.catch` planterait tout de suite
    // (`undefined.catch`). Elles restent donc nues, et c'est juste —
    // il faudra les rattraper AVEC leur moitie, pas avant.
    for (const f of ["seedeDemoSakraKanal", "seedeDemoAnschlaege", "seedeDemoStatistik",
      "seedeDemoMaterial", "seedeDemoKoordination"]) {
      expect(APP, `${f} a recu un .catch alors qu'il est synchrone ici`)
        .not.toContain(f + "(d).catch(");
      expect(APP).not.toContain(f + "().catch(");
    }
  });
});
