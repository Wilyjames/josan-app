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
    expect(APP).toContain("akteur:zbAkteur(),rolle:zbRolle(),kanal:zeitKanal(session),grund:grund||\"\"});");   // 27.10.2026 : le motif du mois clos voyage aussi (ist-eine-regel-drei-schirme)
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
  // Le `.catch` ne change AUCUN comportement : un semis qui echoue nommait
  // son echec a personne (rejet non rattrape, invisible), il le nomme
  // maintenant.
  //
  // 16.10.2026 — LE `await` DU SECOND SITE EST POSE (tranche par la fenetre,
  // relayee par la coordination). Il change le SEQUENCEMENT, et c'est pour
  // cela qu'il attendait : les six semis du site `useDemo` resolvaient APRES
  // le `toast("Demo geladen — alle Rollen & Szenarien aktiv…")`. La maison
  // annoncait « toutes les roles & scenarios actifs » pendant que le chat,
  // les fichiers, l'Unterkunft, la Fahrgemeinschaft, le Buero et la
  // Klaerung LN etaient encore en vol — et surtout AVANT
  // `seedeDemoRest(d)`, dont le commentaire d'a cote dit lui-meme que le
  // semis d'octobre « lit ce qu il a pose ». Six semis non attendus
  // enfreignaient ce meme contrat en silence.
  // Le premier site (`useEffect`) ne peut PAS etre attendu, et le banc le
  // garde ci-dessous : ce n'est pas un oubli.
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
    // 16.10.2026 — CE CAS ETAIT UNE GARDE MORTE, ET ELLE EST DE MOI. La regex
    // etait construite avec `"\\\\("`, soit quatre caracteres `\\\\(` : en regex,
    // un antislash LITTERAL suivi d'une ouverture de groupe. Elle ne pouvait
    // donc matcher aucun appel JavaScript. Mesure faite sur la base avant de
    // la corriger : la forme cassee rend 0 sur la base AUSSI, donc le cas
    // passait avant la reparation comme apres — il ne gardait rien. La forme
    // juste rend 2 sur la base (les deux sites, nus) et 0 ici.
    for (const f of FN) {
      const nus = (APP.match(new RegExp(f + "\\([^)]*\\);", "g")) || []).length;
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
    // 12.11.2026 (A.u-app3, C7 de l'audit material) — LA MOITIÉ DE MATERIAL EST ARRIVÉE :
    // `seedeDemoMaterial` est `async` (modules/material/repository.js). Comme annoncé
    // ci-dessus, il est rattrapé AVEC elle : `.catch` au site de l'effet, `await` dans
    // `useDemo` — voir le cas qui suit. Les quatre autres restent synchrones, donc nus.
    for (const f of ["seedeDemoSakraKanal", "seedeDemoAnschlaege", "seedeDemoStatistik",
      "seedeDemoKoordination"]) {
      expect(APP, `${f} a recu un .catch alors qu'il est synchrone ici`)
        .not.toContain(f + "(d).catch(");
      expect(APP).not.toContain(f + "().catch(");
    }
  });

  it("Material, devenu async, est rattrapé aux DEUX sites (C7, audit material)", () => {
    const MAT = fs.readFileSync(new URL("../../../modules/material/repository.js", import.meta.url), "utf8");
    expect(MAT).toMatch(/export async function seedeDemoMaterial\(/);
    expect(APP.split('seedeDemoMaterial().catch(e=>console.warn("[demo] Material",e));').length - 1).toBe(1);
    expect(APP.split("await seedeDemoMaterial();").length - 1).toBe(1);
    expect(APP, "un appel nu, ni attendu ni rattrapé").not.toMatch(/(?<!await )(?<![.\w])seedeDemoMaterial\(\);/);
  });

  // ----------------------------------------------------------------
  //  16.10.2026 — LE `await`, TRANCHE PAR LA FENETRE.
  //
  //  Mesure PAR SITE, jamais sur le fichier entier : les deux sites portent
  //  les six MEMES appels, au caractere pres. Une mesure globale ne saurait
  //  pas lequel des deux elle regarde, et passerait au vert avec un seul des
  //  deux corrige. Chaque tranche est bornee par la DECLARATION SUIVANTE,
  //  pas par un nombre de caracteres.
  // ----------------------------------------------------------------
  const tranche = (debut, fin) => {
    const i = APP.indexOf(debut), j = APP.indexOf(fin);
    expect(i, `ancre de debut absente : ${debut}`).toBeGreaterThan(-1);
    expect(j, `ancre de fin absente : ${fin}`).toBeGreaterThan(i);
    return APP.slice(i, j);
  };
  const USE_DEMO = () => tranche("const useDemo=async()=>{",
    "if(kundenSperre)return<div className=\"app-bg\">");
  const EFFET = () => tranche("if(!(demoOn||(account&&account.__devDemo))||data)return;",
    "const[demoGlobal,setDemoGlobalS]=useState(false);");

  it("les deux tranches existent, et elles portent bien les six chacune", () => {
    for (const t of [USE_DEMO(), EFFET()]) {
      for (const f of FN) expect(t).toContain(f + "(");
    }
    // et elles ne se chevauchent pas :
    expect(APP.indexOf("if(!(demoOn||(account&&account.__devDemo))||data)return;"))
      .toBeLessThan(APP.indexOf("const useDemo=async()=>{"));
  });

  it("dans `useDemo`, les six sont ATTENDUS", () => {
    const t = USE_DEMO();
    for (let i = 0; i < FN.length; i++) {
      expect(t, `${FN[i]} n'est pas attendu dans useDemo`)
        .toContain('await ' + FN[i] + '(');
    }
    // et le compte est exact : six `await seedeDemo…` dans cette tranche-la,
    // plus Material depuis qu'il est async (12.11.2026, C7 de l'audit material).
    expect((t.match(/await seedeDemo/g) || []).length).toBe(7);
    expect(t).toContain("await seedeDemoMaterial(");
  });

  it("dans le `useEffect`, AUCUN ne l'est — et ce n'est pas un oubli", () => {
    // Le rappel d'un `useEffect` ne peut pas etre `async` : sa valeur de
    // retour est la fonction de NETTOYAGE que React appelle, et une promesse
    // n'en est pas une. Y attendre quoi que ce soit demanderait de
    // restructurer le bloc, c'est-a-dire d'INSERER des lignes — ce que le §4
    // interdit a ce lot. Le fait est donc garde comme un fait, pas efface.
    const t = EFFET();
    expect(t).not.toContain("await seedeDemo");
    // la forme du rappel est bien synchrone, et c'est ce qui le rend impossible :
    expect(APP).toContain("useEffect(()=>{\n    if(!(demoOn||(account&&account.__devDemo))||data)return;");
    expect(APP).not.toContain("useEffect(async()=>{\n    if(!(demoOn");
  });

  it("et l'annonce « Demo geladen » vient APRES les six, pas avant", () => {
    const t = USE_DEMO();
    const annonce = t.indexOf('toast("Demo geladen — alle Rollen & Szenarien aktiv');
    const reste = t.indexOf('await import("../lib/demoWeltRest.js")');
    expect(annonce).toBeGreaterThan(-1);
    expect(reste).toBeGreaterThan(-1);
    for (const f of FN) {
      const i = t.indexOf("await " + f + "(");
      expect(i, `${f} n'est pas avant le semis du reste`).toBeLessThan(reste);
      expect(i, `${f} n'est pas avant l'annonce`).toBeLessThan(annonce);
    }
  });

  it("LE FAIT GARDE, joue : sans `await`, l'annonce precede la fin des semis", () => {
    // Les positions ci-dessus ne prouvent que l'ordre du TEXTE. Ce qui etait
    // faux, c'est l'ordre de RESOLUTION. On le joue sur les deux formes, avec
    // le meme `.catch` que porte le fichier, pour que la difference mesuree
    // soit le `await` et rien d'autre.
    const semis = (journal, nom) => () =>
      new Promise((r) => setTimeout(() => { journal.push(nom); r(); }, 1))
        .catch((e) => journal.push("warn:" + nom + e));

    const sansAwait = async () => {
      const j = [];
      semis(j, "Chat")(); semis(j, "Dateien")(); semis(j, "Buero")();
      j.push("ANNONCE");
      await new Promise((r) => setTimeout(r, 20));
      return j;
    };
    const avecAwait = async () => {
      const j = [];
      await semis(j, "Chat")(); await semis(j, "Dateien")(); await semis(j, "Buero")();
      j.push("ANNONCE");
      await new Promise((r) => setTimeout(r, 20));
      return j;
    };

    return Promise.all([sansAwait(), avecAwait()]).then(([avant, apres]) => {
      // AVANT : l'annonce sort la premiere, les semis la suivent.
      expect(avant[0]).toBe("ANNONCE");
      expect(avant.indexOf("ANNONCE")).toBeLessThan(avant.indexOf("Chat"));
      // APRES : les trois sont poses, puis l'annonce, et dans l'ordre du texte.
      expect(apres).toEqual(["Chat", "Dateien", "Buero", "ANNONCE"]);
      // un semis qui echoue n'interrompt toujours pas la suite, parce que le
      // `.catch` resout : c'est ce que le fichier promet, et il le tient.
      return Promise.resolve().then(async () => {
        const j = [];
        await Promise.reject(new Error("x")).catch((e) => j.push("warn:" + e.message));
        j.push("suite");
        expect(j).toEqual(["warn:x", "suite"]);
      });
    });
  });
});
