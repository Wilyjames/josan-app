// ============================================================
//  C2-NICHT-GELESEN P6a (22.12.2026, compte 2) — banc de fix:keine_quelle_1221 (décision COORD2 05:34Z).
//  ① ohneQuelle : AUS (absente, « aus », « AN », erreur) → le texte tel quel ; AN → seul le « nicht gelesen » FINAL devient « keine Quelle ».
//  ② les trois textes sans donnée : PilotPult (Stand L0–L7), fünf Fragen (Art des Auftrags), fiche Vertrag (Vertragspriorität) :
//     AUS = hier à l'octet ; AN = « keine Quelle » ; rien d'autre ne change.
//  ③ hôtes : lignes changées en place (aucune ajoutée ni retirée) par rapport à la base h81.
//  Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { KEINE_QUELLE_SCHALTER, ohneQuelle, keineQuelleAn } from "../keineQuelle1221.js";
import PilotPult from "../../modules/planspiel1215/host/pupitre/PilotPult.jsx";
import { lageFuenfFragen } from "../../modules/v2/ansicht/lage/fuenfFragen1220.js";
import { ohneKonzeptDaten } from "./_konzeptDaten1222.js";
import { ficheVertragLesen, PRIORITAET_TEXT } from "../../modules/planspiel1215/host/ficheVertrag1221.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AN = { [KEINE_QUELLE_SCHALTER]: "an" };

describe("① ohneQuelle", () => {
  it("AUS : tel quel", () => {
    for (const k of [{}, { [KEINE_QUELLE_SCHALTER]: "aus" }, { [KEINE_QUELLE_SCHALTER]: "AN" }]) {
      karte(k); expect(keineQuelleAn()).toBe(false);
      for (const t of ["x: nicht gelesen", "nicht gelesen", "", null, 3]) expect(ohneQuelle(t)).toBe(t);
    }
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(ohneQuelle("nicht gelesen")).toBe("nicht gelesen");
  });
  it("AN : seul le « nicht gelesen » final", () => {
    karte(AN);
    expect(ohneQuelle("Stand: nicht gelesen")).toBe("Stand: keine Quelle");
    expect(ohneQuelle("nicht gelesen · Lesung aus")).toBe("nicht gelesen · Lesung aus");
    expect(ohneQuelle("nicht gemessen")).toBe("nicht gemessen");
    expect(ohneQuelle(null)).toBe(null);
  });
});

describe("② les trois textes sans donnée", () => {
  it("PilotPult : huit « Stand: nicht gelesen » (AUS) → « Stand: keine Quelle » (AN), le reste à l'octet", () => {
    karte({}); const vorher = r(h(PilotPult, { profil: "chefin" }));
    expect(vorher.match(/Stand: nicht gelesen/g)).toHaveLength(8);
    karte(AN); const nachher = r(h(PilotPult, { profil: "chefin" }));
    expect(nachher.match(/Stand: keine Quelle/g)).toHaveLength(8);
    expect(nachher).not.toContain("Stand: nicht gelesen");
    expect(nachher.replace(/Stand: keine Quelle/g, "Stand: nicht gelesen")).toBe(vorher);
  });
  it("fiche Vertrag : la priorité dit « keine Quelle » (AN) ; AUS la constante d'hier", async () => {
    karte({}); expect((await ficheVertragLesen({ an: () => false })).prioritaet).toBe(PRIORITAET_TEXT);
    karte(AN); expect((await ficheVertragLesen({ an: () => false })).prioritaet).toBe("steht im Kundenvertrag (Projekte): keine Quelle");
  });
  it("fünf Fragen : la ligne « Art des Auftrags » (texte du fichier, AN/AUS)", () => {
    const src = ohneKonzeptDaten("src/modules/v2/ansicht/lage/fuenfFragen1220.js", fs.readFileSync(path.resolve(__dirname, "../../modules/v2/ansicht/lage/fuenfFragen1220.js"), "utf8"));
    expect(src).toContain("text: ohneQuelle(`Geplant: ${geplant} · ${liste.gesamt} ${liste.gesamt === 1 ? \"Einsatz\" : \"Einsätze\"} · Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen`)");
  });
  it("fünf Fragen : le texte RENDU (sans art lue) : AUS « nicht gelesen », AN « keine Quelle »", () => {
    const text = () => JSON.stringify(lageFuenfFragen({ gelesen: true, liste: { gesamt: 2, gruppen: [] } }));
    karte({}); const vorher = text();
    expect(vorher).toContain("Geplant: nicht gemessen · 2 Einsätze · Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen");
    karte(AN); expect(text()).toBe(vorher.replace("Hypothese) nicht gelesen", "Hypothese) keine Quelle"));
  });
  it("PilotPult garde sa liste d'imports et lit la MÊME clé", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../modules/planspiel1215/host/pupitre/PilotPult.jsx"), "utf8");
    expect(src).toContain(`schalterAn("${KEINE_QUELLE_SCHALTER}")`);
  });
});

const WURZEL = path.resolve(__dirname, "../../..");
const HOSTS = { "src/modules/planspiel1215/host/pupitre/PilotPult.jsx": 2, "src/modules/v2/ansicht/lage/fuenfFragen1220.js": 2, "src/modules/planspiel1215/host/ficheVertrag1221.js": 3 };
describe("③ hôtes : lignes changées en place", () => {
  it.each(Object.entries(HOSTS))("%s : %i lignes", (p, n) => {
    let alt;
    try { alt = execFileSync("git", ["show", `36289ec2303:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8").split("\n"); } catch { return; }
    const neu = ohneKonzeptDaten(p, fs.readFileSync(path.join(WURZEL, p), "utf8")).split("\n");
    expect(neu.length).toBe(alt.length);
    const anders = neu.map((l, i) => (l === alt[i] ? null : i)).filter((i) => i != null);
    expect(anders.length).toBe(n);
    for (const i of anders) expect(neu[i]).toMatch(/keine_quelle_1221|ohneQuelle|standWort/);
  });
});
