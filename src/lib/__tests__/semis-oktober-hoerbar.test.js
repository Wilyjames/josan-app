// ============================================================
//  LE SEMIS D'OCTOBRE NOMMAIT CELUI QUI ÉCHOUE, ET PERSONNE NE L'ENTENDAIT.
//
//  `seedeDemoOktober` rend `{ stand, fehler }` : c'est écrit dans son en-tête,
//  « il les appelle dans l'ordre, relève ce que chacun dit avoir posé, et
//  NOMME celui qui échoue au lieu de se taire ». Ses deux appelants, dans
//  `src/legacy/App.jsx`, jetaient ce retour et n'attrapaient qu'une exception
//  que le `try` de la boucle empêche justement de sortir. Un semis de module
//  raté était donc muet par construction.
//
//  CE QUE ÇA A COÛTÉ, mesuré le 07.10.2026 : le registre des Abweichungen
//  était à zéro sur ses cinq filtres alors que le semis « qualitaet » doit y
//  poser cinq dossiers, et rien ne l'a dit. Cinq pas d'un chapitre du
//  Tutorial visaient des ancres qui, faute de dossier, n'existaient pas.
//
//  CE BANC A DEUX ÉTAGES. En UNIT il juge la phrase, et surtout ses TROIS
//  ÉTATS : un retour absent n'est pas un semis réussi, une liste d'échecs
//  vide n'est pas un inconnu. En KETTE il relit `App.jsx` : la phrase ne sert
//  à rien si l'appelant la jette de nouveau, et c'est exactement le défaut
//  qu'on répare ici.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { semisOktoberSatz, seedeDemoOktober, DEMO_OKTOBER_SCHRITTE, lageVon } from "../demoWeltOktober.js";

const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");

describe("UNIT · la phrase du semis, et ses trois états", () => {
  it("témoin positif : la fonction sait se taire ET sait parler", () => {
    expect(semisOktoberSatz({ stand: {}, fehler: [] })).toBeNull();
    expect(semisOktoberSatz({ stand: {}, fehler: ["qualitaet: boum"] })).toBeTruthy();
  });

  it("un retour ABSENT n'est pas un semis réussi : il se dit « pas lu »", () => {
    for (const rien of [null, undefined, 0, "", "ok"]) {
      expect(semisOktoberSatz(rien), String(rien)).toMatch(/kein Ergebnis gelesen/);
    }
  });

  it("une liste d'échecs qui MANQUE n'est pas une liste VIDE", () => {
    // `{}` ne dit pas « tout a posé » : il dit qu'on n'a pas lu.
    expect(semisOktoberSatz({ stand: {} })).toMatch(/kein Ergebnis gelesen/);
    // La liste vide, elle, est une réponse : rien à dire.
    expect(semisOktoberSatz({ stand: {}, fehler: [] })).toBeNull();
  });

  it("la phrase NOMME chaque semis en cause, et compte sur le total", () => {
    const satz = semisOktoberSatz({ stand: {}, fehler: ["qualitaet: Tür zu", "kontrolle: nichts"] });
    expect(satz).toContain("qualitaet");
    expect(satz).toContain("kontrolle");
    expect(satz).toContain(String(DEMO_OKTOBER_SCHRITTE.length));
    // Le motif technique ne part pas à l'écran : le nom du module suffit à agir.
    expect(satz).not.toContain("Tür zu");
  });
});

describe("KETTE · le semis échoue pour de vrai, et la phrase le nomme", () => {
  // Le monde minimal que la garde d entree exige : des Mitarbeiter et une
  // semaine. Sans eux le semis refuse AVANT d appeler un module, et son refus
  // est lui aussi nomme (le cas est juge plus bas).
  const D = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Person A" }] }, weeks: [{ tag: "kw41-2026" }, { tag: "kw42-2026" }] };

  it("un module qui jette est nommé dans « fehler », et la phrase le reprend", async () => {
    const r = await seedeDemoOktober(D, {
      schritte: [["qualitaet", async () => ({ seede: async () => { throw new Error("Tür zu"); } })]],
    });
    expect(Array.isArray(r.fehler)).toBe(true);
    expect(r.fehler.join(" ")).toContain("qualitaet");
    expect(semisOktoberSatz(r)).toContain("qualitaet");
  });

  it("quand tout pose, la phrase est null : on ne dérange personne pour rien", async () => {
    const r = await seedeDemoOktober(D, {
      schritte: [["qualitaet", async () => ({ seede: async () => "5 Fälle" })]],
    });
    expect(r.fehler).toEqual([]);
    expect(semisOktoberSatz(r)).toBeNull();
  });

  it("sans Mitarbeiter ni semaine, le refus est NOMMÉ, jamais silencieux", async () => {
    const r = await seedeDemoOktober(null);
    expect(semisOktoberSatz(r)).toMatch(/unvollständig|kein Ergebnis/);
  });

  it("la forme de `lage` que les semis reçoivent n'a pas changé", () => {
    expect(Object.keys(lageVon(D)).sort()).toEqual(["data", "ma", "w0", "w1", "w2"]);
  });
});

describe("KETTE · les deux appelants LISENT ce que la porte rend", () => {
  it("les deux appels passent par la phrase", () => {
    const n = (APP.match(/semisOktoberSatz\(/g) || []).length;
    expect(n, "un appel par site, et il y en a deux").toBe(2);
  });

  it("la forme qui JETAIT le retour n'existe plus nulle part", () => {
    expect(APP).not.toMatch(/\.then\(\(m\)=>m\.seedeDemoOktober\(d\)\)\.catch\(/);
  });

  it("la phrase atteint la personne, pas seulement la console", () => {
    // Chaque lecture est suivie d'un toast dans les deux cents caractères :
    // un avertissement qui ne sort que dans la console est un silence pour
    // celui qui regarde l'écran.
    for (const m of APP.matchAll(/semisOktoberSatz\(/g)) {
      const suite = APP.slice(m.index, m.index + 200);
      expect(suite, "le toast manque après " + m.index).toMatch(/toast\(/);
    }
  });

  it("l'échec de l'import lui-même se dit aussi", () => {
    // Le `.catch` ne couvre plus un cas déjà avalé par la boucle : il couvre
    // le chargement du module. Il doit donc parler, lui aussi.
    const n = (APP.match(/Demo-Saat fehlgeschlagen/g) || []).length;
    expect(n, "un catch parlant par site").toBe(2);
  });
});
