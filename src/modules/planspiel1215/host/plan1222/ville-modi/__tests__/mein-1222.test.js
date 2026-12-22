// « Mein Platz » (10.4) : les règles viennent de v2 (mzModell, ersterSchirm, alertes) ; ici ce que la ville en montre. Données inventées.
import { describe, it, expect } from "vitest";
import { platzBild, meinLesen, betroffen, ortDer } from "../mein.js";
import { diensteAus } from "../modell.js";
import { merken, zurueckholen, setzen, modusSetzen } from "../zustand.js";
import * as M from "../../../../../v2/ansicht/mz/modell.js";
import * as E from "../../../../../v2/audit104/erster.js";
import * as P from "../../../../../v2/audit104/pflichtAlarm.js";
import * as U from "../../../../../v2/audit104/suite.js";
import { zusagen, HEUTE, JETZT } from "./_probe.js";

const dienste = diensteAus(zusagen(), { jetzt: JETZT, bauIds: { Musterhausen: "bau.1", Probeheim: "bau.2" } });
const d = dienste.find((x) => x.baustelle === "Probeheim");
const verdikt = (i, o = {}) => ({ id: `v${i}`, kurz: `K${i}`, zustand: "nicht_moeglich", baustelle: "Probeheim", gruende: [], fehlend: [], quellen: {}, segment: { von: d.beginn + i, bis: d.ende }, tag: "Do 24.12.", team: "", ...o });
const lesen = (verdikte, daten, profil = "einsatzleiter", o = {}) => meinLesen({ profil, heute: HEUTE, jetzt: JETZT, daten }, { module: async () => [M, E, P, U,
  { v2LageFuerLeser: () => ({ verdikte }) }, { aktuellerLeser: () => ({}) }, { heuteVerdikte: (s, h, L, r) => ({ daten: r(s), grund: null }) }, { appStand: () => (o.ohnePlan ? null : {}), appStandZeiten: () => ({}) }, { zieleQuelleLesen: async () => o.ziele || null }] })
  .then((w) => platzBild({ ...w, dienste, profil }));
const DATEN = { schritte: [], auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };

describe("Mein Platz", () => {
  it("trois actions en tête, le reste consultable, aucune perdue", async () => {
    const b = await lesen([0, 1, 2, 3, 4].map((i) => verdikt(i)), DATEN);
    expect(b.oben).toHaveLength(3); expect(b.rest).toHaveLength(2); expect(b.fremd).toBe(0);
    const spaet = await lesen([0, 1, 2, 3, 4].map((i) => verdikt(i, { segment: { von: JETZT - 60 - i, bis: JETZT + 400 } })), DATEN); expect(spaet.oben).toHaveLength(3); expect(spaet.restDringend).toBe(2);
    expect(b.satz).toBe("5 eigene Schritte heute offen"); expect(b.rolle).toBe("Einsatzleitung");
  });
  it("une alerte obligatoire urgente reste devant, sans prendre la place d'une urgence", async () => {
    const b = await lesen([0, 1, 2, 3].map((i) => verdikt(i)), { ...DATEN, signale: [{ typ: "x", pflicht: true, frist: HEUTE, funktion: "Einsatzleitung" }] });
    expect(b.oben[0].art).toBe("alarm"); expect(b.oben[0].dringend).toBe(true); expect(b.oben.length + b.rest.length + b.fremd).toBe(5);
  });
  it("le cas retrouve son service de la ville : maison, heures en jeu, jamais un gain annoncé", async () => {
    const b = await lesen([verdikt(0)], DATEN), a = b.oben[0];
    expect(a.bau).toBe("bau.2"); expect(a.gewinn).toMatch(/^15 Std\. betroffen/); expect(a.ort).toBe("prof.einsatzleiter");
    expect(betroffen({ ...d, stufe: "bereit" })).toBe(null); expect(ortDer({ verb: "Bestätigung nachfassen", profil: "einsatzleiter" })).toBe("g3");
  });
  it("zéro réel : dit son périmètre ; lecture incomplète : jamais un zéro", async () => {
    const leer = await lesen([], DATEN); expect(leer.satz).toBe("Keine eigene Aufgabe offen"); expect(leer.leer).toMatch(/^Geprüft: 0 Einsätze/); expect(leer.unvollstaendig).toBe(null);
    for (const b of [await lesen([], { fehler: "x" }), await lesen([], DATEN, "einsatzleiter", { ohnePlan: true }), await lesen([], null)]) { expect(b.satz).toBe("Noch nicht vollständig geprüft"); expect(b.leer).toBe(null); expect(b.unvollstaendig.length).toBeGreaterThan(0); }
    expect((await lesen([], null)).vertretung.gelesen).toBe(false);
  });
  it("suppléance : mission, durée, périmètre, restitution ; objectif du jour non lu = dit", async () => {
    const b = await lesen([], { ...DATEN, vertretung: { ich_vertrete: [{ funktion_id: "material", funktion: "Materialwirtschaft", datum: HEUTE, titular: "" }], mich_vertreten: [] } });
    expect(b.vertretung.da[0]).toMatchObject({ funktion: "Materialwirtschaft", dauer: "heute", ort: "prof.material" }); expect(b.vertretung.da[0].umfang).toContain("Material bereitstellen"); expect(b.vertretung.da[0].rueckgabe).toMatch(/Rückgabe/);
    expect(b.ziel).toBe("Tagesziel: nicht gelesen");
  });
  it("Im Blick : ce qu'un autre règle, séparé de mes actions", async () => {
    const b = await lesen([verdikt(0, { zustand: "zu_bestaetigen" })], DATEN, "chefin");
    expect(b.oben).toHaveLength(0); expect(b.blick).toHaveLength(1); expect(b.blick[0].wer).toBe("Einsatzleitung");
  });
  it("retour : « Mein Platz » et l'action choisie sont rendus une fois", () => {
    const m = new Map(), lager = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
    modusSetzen(null); setzen({ frage: "platz", auswahl: "v2:a" }); merken("chefin", lager); modusSetzen(null);
    expect(zurueckholen("chefin", lager)).toMatchObject({ frage: "platz", auswahl: "v2:a", modus: null }); expect(zurueckholen("chefin", lager)).toBe(null);
  });
});

describe("droits d'ouverture", () => {
  it("chaque geste vise un écran qui existe ; il n'est offert qu'au profil qui l'ouvre", async () => {
    const { darfAnsicht } = await import("../quellen.js"), { KNOTEN } = await import("../modell.js"), { ansichtenVon, ALLE_PROFILE } = await import("../../../../../../lib/roles.js");
    for (const k of Object.values(KNOTEN)) { expect(ALLE_PROFILE.some((p) => ansichtenVon(p).includes(k.ansicht)), k.ansicht).toBe(true); expect(darfAnsicht(k.profil, k.ansicht), `${k.profil} ${k.ansicht}`).toBe(true); }
    expect(darfAnsicht("fuhrpark", "unbest")).toBe(false); expect(darfAnsicht("chefin", "zwilling_regler")).toBe(true); expect(darfAnsicht("einsatzleiter", "unbest")).toBe(true);
  });
});
