import { describe, it, expect } from "vitest";
import { bereiche, gruppeVon } from "../modell.js";
import { bereichAuskunft, ablaufAuskunft, aufzaehlen, seitWann, faelleAblauf, fehlerGrund, EINSPRUCH_STUNDEN, SERVER_SCHRITTE, SERVER_LAUF } from "../auskunft.js";
import { AUSLOESER_SCHRITTE } from "../beginn.js";
import { gestenAlle } from "../../../../lib/vernetzung/gesten.js";
import { STOPP_BEREICHE } from "../../../planspiel1215/host/pupitre/stopp.js";
import { daten, KARTE, JETZT, pas } from "./beispiel.js";

const TAKT = { ...KARTE, "planspiel:ablaeufe_takt_1221": "an" };
const von = (d, id) => Object.fromEntries(bereichAuskunft(d, bereiche(d).find((b) => b.id === id), JETZT).map((x) => [x.id, x.zeilen.join(" ")]));

describe("Zwilling-Steuerung : ce que chaque réglage change (INFO-STANDARD)", () => {
  it("un Bereich ouvert répond aux cinq questions, sans case vide", () => {
    const d = daten({}, TAKT);
    for (const b of bereiche(d).filter((x) => x.zustand === "laeuft")) { const l = bereichAuskunft(d, b, JETZT); for (const id of ["was", "wen", "seit", "ohne"]) expect(l.find((x) => x.id === id).zeilen.length).toBeGreaterThan(0); }
    const r = von(d, "res");
    expect(r.was).toMatch(/^(Allein|Nach einem Ja): „/); expect(r.wen).toMatch(/ganze Firma/); expect(r.seit).toBe("Seit 18.12.2026, 15:05 Uhr, umgestellt von: Geschäftsführung. Vorher: „" + /„(.*)“/.exec(r.seit)[1] + "“.");
    expect(r.ohne).toMatch(/Diese Woche waren das 14 Fälle\. 2 davon warten noch/);
  });
  it("pas lu, pas connu : dit, jamais inventé", () => {
    const d = { ...daten({ verlauf: null, woche: null }), zustaendig: null, antrieb: null }, r = von(d, "plan");
    expect(r.seit).toBe("Nicht gelesen."); expect(r.ohne).toMatch(/nicht gelesen/); expect(r.wen).toMatch(/nicht gelesen/); expect(r.wann).toMatch(/nicht gelesen/);
    expect(seitWann([{ am: JETZT, ziel: "bereich:x" }], ["bereich:y"], JETZT).text).toMatch(/^Nicht bekannt: Unter den letzten 1/); expect(seitWann([], ["bereich:y"], JETZT).text).toMatch(/^Nicht bekannt/);
  });
  it("arrêté : depuis quand il est arrêté, et comment on revient ; Ausführer éteint : aucun faux effet", () => {
    const d = daten({ stopp: { an: true, darf: true, gestoppt: { res: { seit: JETZT, grund: "" } } } }), r = von(d, "res");
    expect(r.seit).toBe("Angehalten seit heute, 10:12 Uhr."); expect(r.ohne).toMatch(/2 liegen still.*Einstellung von vorher/); expect(r.wann).toBeUndefined();
    expect(Object.keys(von(d, "projekte"))).toEqual(["was", "ohne"]);
  });
  it("qui fait avancer : l'app du bureau ouverte ; le serveur seulement avec sa clé", () => {
    expect(von(daten({}, TAKT), "verw").wann).toMatch(/solange im Büro jemand die App offen hat\./); expect(von(daten({}, TAKT), "verw").wann).not.toMatch(/Server/);
    expect(von(daten({}, { ...KARTE, "planspiel:ablaeufe_takt_1221": "aus" }), "verw").wann).toMatch(/„Mein digitaler Zwilling“ öffnet/);
    expect(von(daten({}, { ...TAKT, [SERVER_LAUF]: "an" }), "verw").wann).toMatch(/4 Schritte erledigt der Server/);
  });
  it("les 24 heures et les pas du serveur sont ceux du vrai registre", async () => {
    for (const x of STOPP_BEREICHE) (await import(`../../../../lib/vernetzung/wirkung/${x}.js`)).registrieren();
    const l = gestenAlle(); expect(l.length).toBeGreaterThan(100); expect(l.filter((g) => g.einspruchStunden !== EINSPRUCH_STUNDEN).map((g) => g.id)).toEqual([]);
    expect(SERVER_SCHRITTE.filter((s) => !AUSLOESER_SCHRITTE.includes(s))).toEqual([]);
  });
  it("le nombre du Bereich = la somme de ses Abläufe", () => { const d = daten(); for (const b of bereiche(d)) expect(gruppeVon(d.pult, b.id).ablaeufe.reduce((n, a) => n + faelleAblauf(d.woche, a.id), 0)).toBe(b.faelle); });
  it("un Ablauf : réglé seul ou comme son Bereich", () => {
    const a = pas("plan", 0, 4).ablauf, s = (d) => ablaufAuskunft(d, a, 3, JETZT).find((x) => x.id === "seit").zeilen;
    expect(s(daten())[0]).toBe("Wie sein Bereich."); expect(s(daten({ stufen: { [a]: { stufe: 3, quelle: "eigen" } } }))).toEqual(["Einzeln eingestellt.", "Nicht bekannt: Unter den letzten 3 Umstellungen ist keine für diesen Ablauf."]);
  });
  it("les mots", () => { expect(aufzaehlen(["A"])).toBe("A"); expect(aufzaehlen(["A", "B"])).toBe("A und B"); expect(aufzaehlen(["A", "B", "C"])).toBe("A, B und 1 weiterer"); expect(fehlerGrund({})).toBe("Grund nicht eingetragen."); expect(fehlerGrund({ ergebnis: { fehler: "unklar" } })).toMatch(/nachsehen/); });
});
