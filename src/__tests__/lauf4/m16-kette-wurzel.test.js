// ============================================================
//  LAUF 4 · M16 · LA CHAÎNE D'EMBAUCHE A SA RACINE (K1-M16-BAU, 31.10.2026).
//
//  D'OÙ L'ON VIENT. K1-M16-KETTE (#43 6538676852, `wip/k1-m16-kette`
//  @ a8f7635e3) a mesuré les 107 gestes de la chaîne M16 (10.12 → 16.12) :
//  103 rouges, et trois causes indépendantes, figées dans sa « Messbank »
//  comme une LIMITE. Ce banc est cette Messbank retournée : chaque clause qui
//  disait « ça manque » dit maintenant « c'est là », et elle était ROUGE sur
//  le Zugkopf `ext/train-r363.4s` @ 64fe97ac2 avant le bau.
//
//  ① LA PORTE EXISTE. L'anlage de « + Mitarbeiter » vit dans
//     src/modules/verwaltung/mitarbeiterAnlegen.js, exportée ; la fermeture
//     d'App.jsx l'appelle avec SA uid, SON journal et SA sperre (même fiche,
//     même trace, même double-clic). La porte hors écran
//     (`stammdaten.neuerMitarbeiterMitSpur` = `mitarbeiterAnlegen`) pose une
//     fiche sous une clef FIXE, par le chemin d'écriture de
//     `mutiereStammdaten`, sous la garde du bouton (`stammGruppeDarf
//     ("mitarbeiter")`) : aucun droit donné, aucun changé.
//  ② M16 EST UN HOMME DU MONDE. `woche3.einstellung.mitarbeiter` (généré par
//     generieren.mjs) porte `m16` « Nadia Schäfer » — le nom de test que le
//     Drehbuch emploie ; `maVon` le résout en second, les quinze du J0
//     restent quinze. Le compte `p-vt2609-m16` désigne donc quelqu'un.
//  ③ LES NEUF TÂCHES SONT ÉCRITES. Le titre cherché suit le titre écrit
//     quand un geste l'écrit (12-14, 12-15) ; quand aucun ne l'écrivait
//     (12-11, 12-16), le geste qui la donne est ajouté au 10.12.
//  ④ LA RACINE SE JOUE AU BANC : `banc.spielbar` vrai, la porte se résout.
//
//  Il lit les gestes par leur id, jamais par un numéro de ligne.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { liesDrehbuch, RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { akteurAus } from "../../../scripts/v10/lauf4/banc/akteure.mjs";
import { torAufloesen } from "../../../scripts/v10/lauf4/banc/tore.mjs";
import { ortDatei } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { standardFunktion } from "../../lib/funktionen.js";
import { stammdatenLesen } from "../../lib/lohnsaetze.js";
import { neueFicheSperre } from "../../modules/verwaltung/neueFiche.js";
import * as anlage from "../../modules/verwaltung/mitarbeiterAnlegen.js";
import { DATENSATZ, maVon } from "../vt2609/welt/welt.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const RACINE_ID = "2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3";
const TUER = "src/modules/verwaltung/mitarbeiterAnlegen.js";
const lire = (p) => readFileSync(join(RACINE, p), "utf8");
const { gesten } = liesDrehbuch();
const parId = new Map(gesten.map((g) => [g.id, g]));

describe("LAUF 4 · M16 · ① la porte de l'embauche existe, même comportement à l'écran", () => {
  it("le module exporte l'anlage ; App.jsx ne la porte plus en fermeture, il l'appelle", () => {
    expect(typeof anlage.neuerMitarbeiterMitSpur).toBe("function");
    expect(typeof anlage.mitarbeiterAnlegen).toBe("function");
    expect(anlage.stammdaten.neuerMitarbeiterMitSpur).toBe(anlage.mitarbeiterAnlegen);
    const app = quelle();
    expect(app).toContain('import { neuerMitarbeiterMitSpur as ficheMitSpurAnlegen } from "../modules/verwaltung/mitarbeiterAnlegen.js";');
    expect(app).toMatch(/const neuerMitarbeiterMitSpur=\(\)=>ficheMitSpurAnlegen\(\{sperre:stammNeueFiche,uid,standardFunktion,logEreignis/);
    expect(app).not.toMatch(/const m=\{id:uid\(\),name:"Neuer Mitarbeiter"/);
    // le corps de `add` commence toujours par l'appel direct (agenten-r22, S21)
    expect(app).toContain("const add=()=>{const m=neuerMitarbeiterMitSpur();");
  });

  it("« + Mitarbeiter » : la même fiche, la même trace, et le double-clic rend la MÊME fiche", () => {
    const spuren = [];
    const log = (z) => { spuren.push(z); return Promise.resolve(); };
    const sperre = neueFicheSperre({ jetzt: () => 0 });
    let n = 0;
    const a = anlage.neuerMitarbeiterMitSpur({ sperre, uid: () => `x${++n}`, standardFunktion, logEreignis: log });
    expect(a).toEqual({ id: "x1", name: "Neuer Mitarbeiter", start: "", tel: "", email: "", funktionen: [standardFunktion()] });
    const b = anlage.neuerMitarbeiterMitSpur({ sperre, uid: () => `x${++n}`, standardFunktion, logEreignis: log });
    expect(b).toBe(a);
    expect(spuren).toEqual([{ domaene: "stammdaten", aktion: "mitarbeiter_angelegt", ref: "x1", vorher: null, nachher: "Neuer Mitarbeiter", details: { id: "x1" } }]);
    // une clef FIXE, seulement si on la demande
    expect(anlage.neueMitarbeiterFiche({ id: "m16" }).id).toBe("m16");
    expect(anlage.neueMitarbeiterFiche({ uid: () => "zz" }).id).toBe("zz");
  });
});

describe("LAUF 4 · M16 · ① bis la porte hors écran pose une fiche à clef fixe, sous la garde du bouton", () => {
  beforeEach(async () => {
    setDemo(true);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "m01", name: "Bert Bauprobe" }] });
  });
  afterEach(() => setVerlaufAkteur(null));

  it("Verwaltung : la fiche m16 est écrite, ses champs posés, la trace dit angelegt puis geaendert par champ", async () => {
    setVerlaufAkteur({ name: "VT2609 Verwaltung", drole: "verwaltung" });
    const r = await anlage.mitarbeiterAnlegen({ maId: "m16", name: "Nadia Schäfer", personalNr: "P-VT2609-M16", funktionen: ["150 SA", "200 ARB"] });
    expect(r.angelegt).toBe(true);
    const sd = await stammdatenLesen();
    const m = sd.mitarbeiter.find((x) => x.id === "m16");
    expect(m).toMatchObject({ id: "m16", name: "Nadia Schäfer", personalnr: "P-VT2609-M16", funktionen: ["150 SA", "200 ARB"] });
    expect(sd.mitarbeiter.map((x) => x.id).sort()).toEqual(["m01", "m16"]);
    const zeilen = (await verlaufListe("stammdaten")).filter((e) => e.ref === "m16").map((e) => e.aktion);
    expect(zeilen).toContain("mitarbeiter_angelegt");
    expect(zeilen.filter((x) => x === "mitarbeiter_geaendert").length).toBe(3);
    // le même geste rejoué n'est pas une seconde personne
    const r2 = await anlage.mitarbeiterAnlegen({ maId: "m16", name: "Nadia Schäfer" });
    expect(r2.angelegt).toBe(false);
    expect((await stammdatenLesen()).mitarbeiter.filter((x) => x.id === "m16")).toHaveLength(1);
  });

  it("un rôle sans le bouton « + Mitarbeiter » est refusé, et rien n'est écrit", async () => {
    setVerlaufAkteur({ name: "VT2609 Mitarbeiter", drole: "mitarbeiter" });
    await expect(anlage.mitarbeiterAnlegen({ maId: "m16", name: "Nadia Schäfer" })).rejects.toThrow(/Keine Berechtigung/);
    expect((await stammdatenLesen()).mitarbeiter.map((x) => x.id)).toEqual(["m01"]);
  });
});

describe("LAUF 4 · M16 · ② M16 est un homme du monde, les quinze restent quinze", () => {
  it("le monde généré porte m16 « Nadia Schäfer » hors de la liste du J0", () => {
    const welt = JSON.parse(lire("src/__tests__/vt2609/welt/datensatz.json"));
    expect(welt.woche3.einstellung.mitarbeiter).toMatchObject({ id: "m16", name: "Nadia Schäfer", personalnr: "P-VT2609-M16" });
    expect(welt.mitarbeiter).toHaveLength(15);
    expect(welt.mitarbeiter.map((m) => m.id)).not.toContain("m16");
    expect(DATENSATZ.mitarbeiter).toHaveLength(15);
    // l'homme anonyme de la variante K7 n'est pas touché
    expect(welt.woche3.k7.neuerMann.maId).toBe("m16-anon");
    // et le générateur, pas une main, l'y a mis
    expect(lire("src/__tests__/vt2609/welt/generieren.mjs")).toMatch(/mitarbeiter: \{ id: "m16", testRolle: "M16"/);
  });

  it("le compte p-vt2609-m16 et le nom de test désignent M16", () => {
    expect(maVon("m16")).toMatchObject({ id: "m16", name: "Nadia Schäfer" });
    expect(maVon("Nadia Schäfer").id).toBe("m16");
    expect(maVon("M16").id).toBe("m16");
    expect(akteurAus({ profil: "mitarbeiter", konto: "p-vt2609-m16" })).toMatchObject({ maId: "m16", name: "Nadia Schäfer", drole: "mitarbeiter" });
    // le premier homme du monde se résout toujours en premier
    expect(maVon("m01").id).toBe("m01");
  });
});

describe("LAUF 4 · M16 · ③ les neuf tâches que la chaîne cherche sont écrites", () => {
  it("chaque titre cherché est trouvé par la règle du banc (égal, ou les 40 premiers caractères)", () => {
    const titresEcrits = gesten
      .filter((g) => /todoSpeichern$/.test(String(g.tor)) && g.eingabe && g.eingabe.titel && (g.eingabe.besitzerRolle || g.eingabe.besitzerId))
      .map((g) => String(g.eingabe.titel));
    const ecrit = (titre) => titresEcrits.some((t) => t === titre || t.includes(titre.slice(0, 40)));
    const NEUF = [
      "2026-12-11|verwaltung|aufgabe-erledigt|onboarding-M16#woche3",
      "2026-12-11|teamleiter|aufgabe-pruefen|onboarding-M16#woche3",
      "2026-12-14|verwaltung|aufgabe-erledigt|M16-unterweisung#woche3",
      "2026-12-14|teamleiter|aufgabe-pruefen|M16-unterweisung#woche3",
      "2026-12-15|einsatzleiter|aufgabe-erledigt|M16-onboarding#woche3",
      "2026-12-15|einsatzleiter|aufgabe-pruefen-refus|M16-onboarding#woche3",
      "2026-12-15|teamleiter|aufgabe-pruefen|M16-onboarding#woche3",
      "2026-12-16|verwaltung|aufgabe-erledigt|M16#woche3",
      "2026-12-16|teamleiter|aufgabe-pruefen|M16#woche3",
    ];
    for (const id of NEUF) {
      const g = parId.get(id);
      expect(g, `${id} n'est plus au Drehbuch`).toBeTruthy();
      expect(g.tor).toBe("koordinationRepository.todoStatus");
      const titre = String(g.eingabe.aufgabe || g.eingabe.titel || "");
      expect(ecrit(titre), `${id} : « ${titre} » n'est écrit par aucun geste`).toBe(true);
    }
    // ce qui est aligné garde sa trace : l'ancien titre n'est pas perdu
    expect(parId.get("2026-12-14|verwaltung|aufgabe-erledigt|M16-unterweisung#woche3").titelAngeglichen.vorher)
      .toBe("Sicherheitsunterweisung Nadia Schäfer (M16) vor dem ersten Einsatz");
  });

  it("qui donne la tâche est nommé par son code de rôle, comme l'app l'écrit", () => {
    for (const id of ["2026-12-10|teamleiter|onboarding-aufgaben|M16#woche3", "2026-12-10|teamleiter|onboarding-aufgabe|M16-lohn#woche3",
      "2026-12-10|teamleiter|onboarding-aufgabe|M16-einsatz#woche3", "2026-12-13|teamleiter|aufgabe-unterweisung|M16#stoerung"])
      expect(parId.get(id).eingabe.zugewiesenVon, id).toBe("teamleiter");
    expect(parId.get("2026-12-13|teamleiter|aufgabe-unterweisung|M16#stoerung").eingabe.besitzerRolle).toBe("verwaltung");
  });
});

describe("LAUF 4 · M16 · ④ la racine se joue au banc", () => {
  it("la racine est jouable, nomme M16 par sa clef, et sa porte se résout dans le module", async () => {
    const g = parId.get(RACINE_ID);
    expect(g.tor).toBe("stammdaten.neuerMitarbeiterMitSpur");
    expect(g.banc.spielbar).toBe(true);
    expect(g.banc.hinweis).toMatch(/porte inexistante/);   // le motif d'avant est gardé
    expect(g.eingabe.maId).toBe("m16");
    expect(g.eingabe.name).toBe("Nadia Schäfer");
    //  31.10.2026 · FEHLER 82 (clauses 5/6) — OÙ EST LA PORTE, ET OÙ EST SA
    //  CITATION : deux questions, et elles n'ont pas la même réponse depuis
    //  M16. Le registre SIGNÉ nomme encore `App.mutiereStammdaten` comme
    //  écrivain de cette porte, donc `torOrt` cite sa définition
    //  (src/legacy/App.jsx), et c'est ce que le ⑨ de woche3 vérifie. Le
    //  JOUEUR, lui, a besoin du fichier qui EXPORTE la porte : il lit
    //  `geste.torDatei` d'abord, et seulement sinon le fichier de la
    //  citation (spieler.mjs:264). Ce banc demande donc la même chose que le
    //  joueur, par le même chemin — sinon il mesurerait l'un et le banc
    //  l'autre.
    expect(g.torDatei || ortDatei(g.torOrt), "le joueur résout la porte dans le module").toBe(TUER);
    const tor = await torAufloesen(g.tor, { torDatei: g.torDatei || ortDatei(g.torOrt) });
    expect(tor.datei).toBe(TUER);
    expect(typeof tor.fn).toBe("function");
  });
});
