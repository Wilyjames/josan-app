// ============================================================
//  LAUF 4 · K9 · LA PREUVE D'ÉCRAN AU FORMAT DU LAUF 2 (Wortlaut 540, Wortlaut 541).
//
//  Le registre de la Seitenabdeckung se régénère depuis les preuves d'écran
//  du lauf (concept §6 point 5), par ancre : la ligne BEWEIS doit donc garder
//  les clés du LAUF 2 (scripts/v10/kampagne/spielen.mjs l.1022-1033), porter
//  `be` seulement sur un geste PASS, et ne jamais porter un secret. Ce banc
//  le garde, avec la séparation du jeu à blanc (TROCKEN, jamais BEWEIS).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import {
  beweisZeile, pruefeBeweisZeile, beweisSchreiben, beweisDatei, statusLesen, beVonDeckt, geheimnisSpur, LAUF2_SCHLUESSEL, BEWEIS_DIR,
} from "../../../scripts/v10/lauf4/ecran/beweis.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const G = {
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M03", tag: "2026-11-26", uhr: "2026-11-26T05:40", quelle: "v3",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" }, tor: "bestaetigungRepository.antwort", eingabe: { antwort: "ja" },
  erwartet: { ergebnis: "ok" }, deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen", "tor:bestaetigungRepository.antwort"],
  rezept: { familie: "bestaetigung" }, kette: "T1", glied: 2, text: "M03 confirme sa Schicht", herkunft: "DREHBUCH-14-TAGE.json#2026-11-26/mitarbeiter/0",
};

describe("LAUF 4 · K9 · la ligne BEWEIS", () => {
  it("① les clés du LAUF 2, dans leur ordre, puis celles du LAUF 4", () => {
    // La forme complète, `be` compris (posé le 14.09), est celle du bloc BE ; les registres du 11.09 la précèdent, sans `be`.
    const probe = join(RACINE, "docs", "AUTOPILOT", "VT2609", "PROBE");
    const vollstaendig = JSON.parse(readFileSync(join(probe, "BEWEIS-BE-master.jsonl"), "utf8").split("\n")[0]);
    expect(Object.keys(vollstaendig)).toEqual([...LAUF2_SCHLUESSEL]);
    const lauf2 = readdirSync(join(probe, "LAUF-2-2026-09-11")).find((f) => f.startsWith("BEWEIS-"));
    const ancienne = JSON.parse(readFileSync(join(probe, "LAUF-2-2026-09-11", lauf2), "utf8").split("\n")[0]);
    expect(Object.keys(ancienne)).toEqual(LAUF2_SCHLUESSEL.filter((k) => k !== "be"));
    // 15.10 : un PASS sur une porte porte sa trace (`bezeugt`), sinon la garde
    // de la porte D le refuse — cet essai bénissait un vert qui ne disait pas
    // ce qui avait agi.
    const z = beweisZeile(G, { statut: "PASS", grund: "", assertions: [{ ok: true, phrase: "relu" }], dauer_s: 3.2, bezeugt: { art: "pas", grund: "un pas a agi dans l'app" } });
    expect(Object.keys(z).slice(0, LAUF2_SCHLUESSEL.length)).toEqual([...LAUF2_SCHLUESSEL]);
    expect(z).toMatchObject({ lauf: 4, seite: "ecran", modus: "spiel", uhr: G.uhr, tor: G.tor, kette: "T1", glied: 2, profil_geste: "mitarbeiter", spieler: "p-vt2609-m03", ref: G.herkunft, exit: 0 });
    expect(pruefeBeweisZeile(z)).toEqual([]);
  });

  it("② be : les ancres du registre des fonctions, seulement sur un geste PASS", () => {
    expect(beVonDeckt(G.deckt)).toEqual(["mitarbeiter-schicht-bestaetigen"]);
    expect(beVonDeckt(["funktion:BE|x|inconnue-du-registre"], new Map())).toEqual(["inconnue-du-registre"]);
    const rot = beweisZeile(G, { statut: "FAIL", grund: "lu « ? »", ursache: "wert", klasse: "ecart" });
    expect(rot.be).toEqual([]);
    expect(rot).toMatchObject({ exit: 1, ursache: "wert", klasse: "ecart" });
    expect(pruefeBeweisZeile({ ...rot, be: ["x"] }).join()).toMatch(/be ne se pose que sur un geste PASS/);
    expect(pruefeBeweisZeile({ ...rot, grund: "" }).join()).toMatch(/motif/);
  });

  it("③ aucun secret : jeton, en-tête, clé, mot de passe", () => {
    expect(geheimnisSpur({ a: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abc" })).toMatch(/JWT/);
    expect(geheimnisSpur({ headers: { authorization: "x" } })).toMatch(/clé/);
    expect(geheimnisSpur({ t: "Bearer abcdefghijklmnop" })).toMatch(/Bearer/);
    expect(geheimnisSpur({ verbot: { basis: { anfrage: { methode: "PATCH", pfad: "/rest/v1/app_state?key=eq.x" } } } })).toBe(null);
    const z = beweisZeile({ ...G, eingabe: { access_token: "x" } }, { statut: "PASS" });
    expect(() => beweisSchreiben("/nirgends.jsonl", z, { anhaengen: () => {}, mkdir: () => {} })).toThrow(/secret/);
  });

  it("④ le jeu à blanc écrit TROCKEN-<jour>, jamais BEWEIS-<jour>", () => {
    expect(beweisDatei("2026-11-26")).toBe(join(BEWEIS_DIR, "BEWEIS-2026-11-26.jsonl"));
    expect(beweisDatei("2026-11-26", { trocken: true })).toBe(join(BEWEIS_DIR, "TROCKEN-2026-11-26.jsonl"));
    expect(BEWEIS_DIR).toBe(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4"));
    const t = beweisZeile(G, { statut: "ANKER_OK", modus: "trocken" });
    expect(pruefeBeweisZeile(t, { trocken: true })).toEqual([]);
    expect(pruefeBeweisZeile(t).join()).toMatch(/statut inconnu|à blanc/);
  });

  it("⑤ écrire puis relire le dernier statut de chaque geste (reprise d'un jour)", () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-beweis-"));
    try {
      const f = beweisDatei("2026-11-26", { dir });
      beweisSchreiben(f, beweisZeile(G, { statut: "FAIL", grund: "x", ursache: "wert" }));
      beweisSchreiben(f, beweisZeile(G, { statut: "PASS", bezeugt: { art: "pas", grund: "un pas a agi dans l'app" } }));
      expect(statusLesen(f).get(G.id)).toBe("PASS");
      expect(readFileSync(f, "utf8").trim().split("\n")).toHaveLength(2);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

// ============================================================
//  15.10.2026 · K9 · LA PORTE D DANS LA PREUVE : « L'EXÉCUTEUR ÉCRIT LA PREUVE
//  PAR GESTE ».
//
//  La loi du verdict est posée dans le joueur (`gesteBezeugt`, spielen.mjs) :
//  un PASS exige une trace mesurée du geste, un pas qui agit ou une écriture
//  sur le fil. Mais la LIGNE, elle, ne portait pas cette trace — or la règle de
//  la maison est que ce qui a agi sur le verdict doit être LISIBLE dans le
//  verdict (c'est elle qui a fait écrire `aufruf.modus` le 13.10). Sans elle,
//  un vert d'écran ne se relit pas sans rouvrir le joueur, et une refonte du
//  joueur pourrait rendre le PASS sans que rien ne s'en aperçoive.
//
//  Mesuré avant d'ajouter la garde : ZÉRO ligne de preuve d'écran existe dans
//  le dépôt (une seule ligne TROCKEN, à blanc, du 26.11). Rien n'est donc
//  invalidé rétroactivement — « PASS écran = 0 » est l'état normal de la
//  préparation, et la colonne se remplira par le JEU, sous cette garde.
// ============================================================
describe("LAUF 4 · K9 · la preuve porte la trace du geste (porte D)", () => {
  it("⑦ un PASS de jeu réel sur une porte est refusé s'il ne dit pas ce qui a agi", () => {
    const sans = beweisZeile(G, { statut: "PASS", grund: "" });
    expect(pruefeBeweisZeile(sans).join(" ; ")).toMatch(/trace du geste|bezeugt/i);

    const parLePas = beweisZeile(G, { statut: "PASS", grund: "", bezeugt: { art: "pas", grund: "un pas a agi dans l'app" } });
    expect(parLePas.bezeugt).toMatchObject({ art: "pas" });
    expect(pruefeBeweisZeile(parLePas)).toEqual([]);

    const parLeFil = beweisZeile(G, { statut: "PASS", grund: "", schreibungen: [{ methode: "POST", pfad: "/rest/v1/x" }], bezeugt: { art: "fil", grund: "1 écriture(s) mesurée(s) sur le fil" } });
    expect(pruefeBeweisZeile(parLeFil)).toEqual([]);

    // une trace sans sorte nommée ne vaut rien
    expect(pruefeBeweisZeile(beweisZeile(G, { statut: "PASS", bezeugt: { grund: "" } })).join(" ; ")).toMatch(/trace du geste|bezeugt/i);
  });

  it("⑧ la garde ne mord ni la lecture, ni l'essai interdit, ni le jeu à blanc, ni un rouge", () => {
    const lecture = { ...G, tor: null, lesen: [{ profil: "mitarbeiter", schirm: "ma/plan", anker: "x" }] };
    expect(pruefeBeweisZeile(beweisZeile(lecture, { statut: "PASS", grund: "" }))).toEqual([]);
    const refus = { ...G, erwartet: { ergebnis: "refus", motif: "pas le droit" } };
    expect(pruefeBeweisZeile(beweisZeile(refus, { statut: "PASS", grund: "" }))).toEqual([]);
    expect(pruefeBeweisZeile(beweisZeile(G, { statut: "ANKER_OK", modus: "trocken" }), { trocken: true })).toEqual([]);
    expect(pruefeBeweisZeile(beweisZeile(G, { statut: "BLOCKED", grund: "rien à cliquer", ursache: "rezept" }))).toEqual([]);
  });
});
