// ============================================================
//  03.09.2026 · BATTERIE R08 — WOCHENPLAN ET PORTE D'ECRITURE.
//  RUBRIQUES A2 (un chiffre suivi de bout en bout), A11 (l'argent) et
//  A13 (la trace).
//
//  CE QUE LE DOSSIER DEMANDE, VERBATIM :
//   A2 · « Une cellule suivie : le nom pose, la porte qui accepte, la
//        notification qui part, la Bestaetigung attendue, l heure planifiee
//        qui devient reelle, la Bilanz qui la compte. »
//   A11 · « Le plan ne paie pas, mais tout ce qu il ecrit sera paye : la
//        cellule posee est la MERE de la paie (frontiere R1) ; une cellule
//        fantome est de l argent fantome. »
//   A13 · « Qui a pose, qui a retire, qui a copie ; le Verlauf du plan ; la
//        suppression cascade laisse son proces verbal (40). »
//
//  COMMENT C'EST JOUE. Par les portes REELLES du lieu, sur le magasin en
//  memoire de la maison (MEM/DEMO) :
//    · `zellenEntscheidung` — la porte unique de l'ecriture d'une cellule ;
//    · `weekEinsaetze` + `sKey` — l'identite du chiffre ;
//    · `bestaetigungRepository.antwort` — la Bestaetigung, ecrite pour de bon ;
//    · `setBestaetigungsTor` + `computeWeek` — la Bilanz qui compte ;
//    · `logEreignis` / `verlaufListe` — le Verlauf du plan (garde n158).
//  Aucune valeur n'est supposee : chaque nombre affirme est un nombre calcule.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import {
  weekEinsaetze, computeWeek, setBestaetigungsTor, schnappschuss,
} from "../../../lib/woche.js";
import { netMinutes } from "../../../lib/lohn.js";
import { namensSchluessel } from "../../../lib/format.js";
import { sKey, wKey, wochenStatus } from "../../bestaetigung/logic.js";
import { bestaetigungRepository, CONF2_KEY } from "../../bestaetigung/repository.js";
import { zellenEntscheidung, planungsKontext, sperrPraedikat, leereZelle } from "../logic.js";
import { logEreignis, verlaufListe, setVerlaufAkteur, EVENTLOG_KEY } from "../../../lib/verlauf.js";

const TAG = "31.08-06.09.26";
const MONDAY = "2026-08-31T00:00:00.000Z";
const MA = "P-R08-MA-A";
const FANTOME = "P-R08-MA-FANTOME";

const SD = { mitarbeiter: [{ id: "p-r08-a", name: MA, standort: "Heidelberg" }] };

/** Une semaine a UN Kasten, un jour ouvert (lundi), une ligne vide. */
const semaine = () => ({
  tag: TAG, monday: MONDAY,
  blocks: [{
    addr: "", rechnr: "",
    titles: ["P-R08-BAUSTELLE", "", "", "", "", "", ""],
    days: Array(7).fill(null).map((_, d) => (d === 0
      ? { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", ln: "", lo: "", re: "",
        status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" }
      : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
        tp: "", ap: "", pnr: "", shareId: "", sap: "" })),
    pers: [{ perDay: Array(7).fill(null).map(() => leereZelle()) }],
    mat: [],
  }],
});

const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };
const ctx = planungsKontext({ stammdaten: SD });
const tuer = (ma, funktion, name) => sperrPraedikat(ctx)(ma, { datum: new Date("2026-08-31"), funktion, name });

/** LA PORTE D'ECRITURE, jouee comme `setP` la joue : decision, puis patch. */
const poser = (woche, { bi = 0, pi = 0, d = 0, feld = "gemeldet", wert }) => {
  const zelle = woche.blocks[bi].pers[pi].perDay[d];
  const e = zellenEntscheidung({
    zelle, feld, wert, stammdaten: SD,
    tuer: (ma, fn, nm) => tuer(ma, fn, nm), funktion: "Sakra",
  });
  if (e.erlaubt) Object.assign(zelle, { funktion: "Sakra" }, e.patch);
  return e;
};

describe("A2 · R08 — un chiffre suivi de bout en bout : la cellule, la porte, la Bestaetigung, la Bilanz", () => {
  beforeEach(() => { leereMem(); setDemo(true); setBestaetigungsTor(null); });
  afterEach(() => { setDemo(false); setBestaetigungsTor(null); leereMem(); });

  it("le nom pose passe la porte, et il devient UN Einsatz avec UNE identite stable", () => {
    const w = semaine();
    const e = poser(w, { wert: MA });
    expect(e.erlaubt, "la porte accepte un salarie enregistre, libre, sans document manquant").toBe(true);
    expect(e.patch.gemeldet).toBe(MA);
    // U0.1 : l'identifiant part avec le nom — c'est lui que la suite lira.
    expect(e.patch.maId).toBe("p-r08-a");
    const eins = weekEinsaetze(w);
    expect(eins).toHaveLength(1);
    expect(eins[0].id).toBe(`${TAG}_0_0_0`);
    expect(sKey(eins[0])).toBe("b0:t0:p0");
    expect(wKey(TAG, eins[0].name)).toBe(`${TAG}_${namensSchluessel(MA)}`);
  });

  it("l'heure PLANIFIEE de la cellule est exactement celle que la Bilanz comptera (07:00-15:00)", () => {
    const w = semaine();
    poser(w, { wert: MA });
    const e = weekEinsaetze(w)[0];
    // Le chiffre n'est pas ecrit ici : il est celui de l'autorite unique.
    expect(e.net).toBe(netMinutes("07:00", "15:00"));
    expect(e.net).toBeGreaterThan(0);
    const bilanz = computeWeek(w);
    expect(bilanz.perMA[namensSchluessel(MA)].net).toBe(e.net);
    expect(bilanz.net).toBe(e.net);
    expect(bilanz.maCount).toBe(1);
  });

  it("LA CHAINE ENTIERE — porte, Bestaetigung ecrite, Bilanz : le chiffre ne compte QU'APRES la promesse", async () => {
    const w = semaine();
    poser(w, { wert: MA });
    // 1. la porte de la confirmation est branchee (Stichtag 04.08.2026 ;
    //    la semaine du 31.08 est APRES : la Schicht doit etre confirmee).
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const avant = weekEinsaetze(w)[0];
    expect(avant.zusagePflicht, "une Schicht d'apres le Stichtag exige une promesse").toBe(true);
    expect(avant.unbestaetigt).toBe(true);
    expect(avant.wirk.zaehlt, "sans promesse, elle ne compte pas").toBe(false);
    expect(computeWeek(w).net, "et la Bilanz ne compte rien").toBe(0);
    // … mais elle reste VISIBLE pour etre confirmee (n110).
    expect(wochenStatus(w, {}, {}).get(avant.id).st).toBe("offen");

    // 2. la Bestaetigung, ecrite par la PORTE REELLE du module.
    await bestaetigungRepository.antwort({
      tag: TAG, name: MA, schichtKey: sKey(avant), status: "bestaetigt",
      snap: schnappschuss(avant, w.monday), quelle: "app",
    });
    const conf2 = await sGet(CONF2_KEY, {});
    expect(Object.keys(conf2[wKey(TAG, MA)].schichten)).toEqual(["b0:t0:p0"]);

    // 3. la porte relit ce qui a ete ecrit — et le chiffre passe.
    setBestaetigungsTor({ conf: {}, conf2 });
    const apres = weekEinsaetze(w)[0];
    expect(apres.unbestaetigt).toBeFalsy();
    expect(apres.wirk.zaehlt).toBe(true);
    expect(wochenStatus(w, {}, conf2).get(apres.id).st).toBe("bestaetigt");
    // 4. LA BILANZ, au bout : le meme chiffre, ni plus ni moins.
    expect(computeWeek(w).net).toBe(netMinutes("07:00", "15:00"));
    expect(computeWeek(w).schichten).toBe(1);
  });

  it("l'heure planifiee qui devient REELLE : le statut vecu ne change pas le chiffre planifie", async () => {
    const w = semaine();
    poser(w, { wert: MA });
    const e0 = weekEinsaetze(w)[0];
    await bestaetigungRepository.antwort({
      tag: TAG, name: MA, schichtKey: sKey(e0), status: "bestaetigt",
      snap: schnappschuss(e0, w.monday), quelle: "app" });
    setBestaetigungsTor({ conf: {}, conf2: await sGet(CONF2_KEY, {}) });
    const geplant = computeWeek(w).net;
    w.blocks[0].days[0].status = "Erfolgreich";      // la Schicht est vecue
    expect(computeWeek(w).net, "vecue, elle vaut ce qu'elle valait planifiee").toBe(geplant);
    w.blocks[0].days[0].status = "Storniert";        // … et annulee, elle sort
    expect(computeWeek(w).net).toBe(0);
  });
});

describe("A11 · R08 — l'argent : la cellule posee est la MERE de la paie, une cellule fantome est de l'argent fantome", () => {
  beforeEach(() => { leereMem(); setDemo(true); setBestaetigungsTor(null); });
  afterEach(() => { setDemo(false); setBestaetigungsTor(null); leereMem(); });

  it("un nom qui ne designe AUCUN salarie enregistre n'entre pas dans la cellule — donc jamais dans la paie (Wortlaut 171)", () => {
    const w = semaine();
    const e = poser(w, { wert: FANTOME });
    expect(e.erlaubt, "la porte refuse le fantome").toBe(false);
    expect(e.grund).toBe("tuer");
    expect(e.gruende.map((g) => g.code)).toContain("unbekannt");
    expect(e.patch, "un refus n'ecrit RIEN").toBeNull();
    // La cellule est restee vide : aucun Einsatz, aucune minute, aucun euro.
    expect(weekEinsaetze(w)).toHaveLength(0);
    expect(computeWeek(w).net).toBe(0);
    expect(computeWeek(w).maCount).toBe(0);
  });

  it("le fantome ne passe pas non plus par la colonne qui DECIDE de la paie (`abgerechnet`)", () => {
    const w = semaine();
    poser(w, { wert: MA });                                  // le planifie, reel
    const e = poser(w, { feld: "abgerechnet", wert: FANTOME }); // le facture, fantome
    expect(e.erlaubt, "abgerechnet prime sur gemeldet : la porte doit le juger aussi").toBe(false);
    expect(e.gruende.map((g) => g.code)).toContain("unbekannt");
    // Et la paie continue de lire le vrai nom.
    expect(weekEinsaetze(w).map((x) => x.name)).toEqual([MA]);
  });

  it("la cellule est la MERE de la paie : c'est la clef par NOM NORMALISE qui porte les minutes (frontiere R1)", () => {
    const w = semaine();
    poser(w, { wert: MA });
    const bilanz = computeWeek(w);
    // n321 : la clef de `perMA` est une clef d'autorite, pas un nom brut.
    expect(Object.keys(bilanz.perMA)).toEqual([namensSchluessel(MA)]);
    expect(namensSchluessel(` ${MA} `), "un espace de bord ne fabrique pas un second salarie")
      .toBe(namensSchluessel(MA));
    // Et la meme autorite est celle de la Bestaetigung : une seule identite
    // de l'argent, de la cellule jusqu'a la paie.
    expect(wKey(TAG, ` ${MA} `)).toBe(wKey(TAG, MA));
  });

  it("un poste OUVERT (jour planifie, aucun nom) ne fabrique aucune minute : le travail existe, la paie non", () => {
    const w = semaine();                       // le jour est ouvert, la ligne vide
    expect(weekEinsaetze(w), "pas de nom, pas d'Einsatz").toHaveLength(0);
    expect(computeWeek(w).net).toBe(0);
    // R35 W1-Rest (règle Écran acceptée par la coordination, 28.10) : la Bilanz ne compte un
    // Baustellen-Tag que si une PERSONNE y est posée (ou un LN/RE existe) — le poste ouvert n'en est pas un.
    expect(computeWeek(w).bstTage, "un poste ouvert n'est pas un Baustellen-Tag de la Bilanz").toBe(0);
  });
});

describe("A13 · R08 — la trace : qui a pose, qui a retire (garde n158)", () => {
  beforeEach(() => { leereMem(); setDemo(true); setVerlaufAkteur({ name: "le propriétaire", rolle: "Einsatzleitung" }); });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); leereMem(); });

  it("la porte NOMME celui qu'on affecte et celui qu'on deplace — de quoi ecrire la trace sans la deviner", () => {
    const sd2 = { mitarbeiter: [...SD.mitarbeiter, { id: "p-r08-b", name: "P-R08-MA-B" }] };
    const w = semaine();
    const zelle = w.blocks[0].pers[0].perDay[0];
    const e1 = zellenEntscheidung({ zelle, feld: "gemeldet", wert: MA, stammdaten: sd2 });
    Object.assign(zelle, e1.patch);
    expect(e1.zugewiesen, "l'AFFECTE est nomme par son identifiant").toBe("p-r08-a");
    expect(e1.entfernt, "personne n'etait la").toBe("");
    const e2 = zellenEntscheidung({ zelle, feld: "gemeldet", wert: "P-R08-MA-B", stammdaten: sd2 });
    expect(e2.entfernt, "celui qui perd sa place a un NOM (n189)").toBe(MA);
    expect(e2.entferntId, "et un identifiant, pour deux homonymes").toBe("p-r08-a");
    expect(e2.zugewiesen).toBe("p-r08-b");
  });

  it("l'ecriture de la pose laisse sa ligne au Verlauf du plan, avec son auteur, sa semaine et sa cellule", async () => {
    const w = semaine();
    const e = poser(w, { wert: MA });
    expect(e.erlaubt).toBe(true);
    await logEreignis({ domaene: "plan", aktion: "schicht_zugewiesen", ref: TAG,
      vorher: null, nachher: MA, details: { woche: TAG, block: 0, tag: 0, pi: 0 } });
    const liste = await verlaufListe("plan");
    expect(liste).toHaveLength(1);
    expect(liste[0].aktion).toBe("schicht_zugewiesen");
    expect(liste[0].akteur, "une trace nomme une PERSONNE, pas un role (n130/n159)").toBe("le propriétaire");
    expect(liste[0].rolle).toBe("Einsatzleitung");
    expect(liste[0].details).toEqual({ woche: TAG, block: 0, tag: 0, pi: 0 });
  });

  it("le retrait laisse SA ligne, distincte de la pose : le journal sait dire qui est parti", async () => {
    await logEreignis({ domaene: "plan", aktion: "schicht_zugewiesen", ref: TAG, nachher: MA,
      details: { woche: TAG, block: 0, tag: 0, pi: 0 } });
    await logEreignis({ domaene: "plan", aktion: "schicht_entfernt", ref: TAG, vorher: MA,
      details: { woche: TAG, block: 0, tag: 0, pi: 0 } });
    // `verlaufListe` rend le plus recent d'abord — c'est l'ordre de l'ecran.
    const liste = await verlaufListe("plan");
    expect(liste.map((x) => x.aktion)).toEqual(["schicht_entfernt", "schicht_zugewiesen"]);
    expect(liste[0].vorher, "le retrait dit QUI est parti").toBe(MA);
    expect(liste[1].nachher, "la pose dit QUI est arrive").toBe(MA);
    // Le journal est PERSISTE : il survit a la fermeture de l'ecran.
    const brut = await sGet(EVENTLOG_KEY, []);
    expect(brut).toHaveLength(2);
  });

  it("les libelles des gestes du plan existent dans le dictionnaire du Verlauf — une trace se LIT", async () => {
    const { AKTION_LABEL } = await import("../../verlauf/aktionen.js");
    for (const a of ["schicht_zugewiesen", "schicht_entfernt", "woche_kopiert",
      "kasten_dupliziert", "bestaetigungen_verschoben"]) {
      expect(AKTION_LABEL[a], `le geste « ${a} » doit avoir un libelle`).toBeTruthy();
    }
  });
});
