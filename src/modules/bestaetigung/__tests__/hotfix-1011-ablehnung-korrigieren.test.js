// ============================================================
//  HOTFIX 10.11.2026 (Wilfrid) — UNE ABLEHNUNG SE CORRIGE, ET LES HEURES
//  COMPTENT ENSUITE.
//
//  Mot pour mot : « lorsque quelqu'un a abgelehnt une Schicht dans son app et
//  après est quand même allé travailler, ce n'est plus possible par
//  l'Einsatzleiter de corriger son Ablehnung, et quand on clique qu'il a
//  durchgeführt la Schicht ses heures ne sont pas comptées […] La correction :
//  qu'il soit possible de rattraper une Schicht qui a été abgelehnt, avec
//  Grund, donc wieder la bestätigen, et ensuite les heures doivent être
//  comptées. »
//
//  Ce que le banc mesure :
//   ① le constat « durchgeführt » seul ne libère pas la paie d'une Schicht
//     refusée — c'est la porte de confirmation (lib/woche.js, torBestaetigt) ;
//   ② l'Einsatzleitung corrige le refus (commande `ablehnungKorrigieren`) :
//     motif obligatoire, la Schicht passe « bestätigt » en Vertretung, l'ancien
//     refus et son motif restent dans l'entrée ET au Verlauf ;
//   ③ après la correction, le constat « durchgeführt » compte jusqu'à la paie ;
//   ④ le Mitarbeiter, lui, ne réécrit toujours pas sa réponse après coup ;
//   ⑤ le geste existe là où l'Einsatzleitung travaille : Durchführung et
//     Bestätigungen (y compris un refus déjà « entschieden » en Vertretung).
//
//  DONNÉES INVENTÉES (monde E2B, « Musterstadt »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { bestaetigungRepository, CONF2_KEY } from "../repository.js";
import { sKey, wKey, schnappschuss, wochenStatus } from "../logic.js";
import * as befehle from "../befehle.js";
import { dwKey } from "../../durchfuehrung/logic.js";
import { berechneLohnMonat } from "../../lohn/logic.js";
import { welt, einsaetzeVon, SD, MA_A } from "../../lohn/__tests__/e2b-welt.js";

const lies = (p) => { try { return readFileSync(new URL(p, import.meta.url), "utf8"); } catch { return ""; } };

// Mardi 29.09.2026 : P-E2B-Muster, 07:00-15:30, Musterstadt — la Schicht
// refusée dans l'app, puis travaillée quand même.
const W = () => welt();
const woche = (data) => data.weeks[0];
const dienstag = (w) => weekEinsaetze(w).find((e) => e.name === MA_A.name && e.tag === 1);
const lohnVon = (data) => {
  const res = berechneLohnMonat({ einsaetze: einsaetzeVon(data), sd: SD, konfig: {}, monat: "2026-09" });
  return res.rows.find((r) => r.name === MA_A.name) || { count: 0, net: 0 };
};
const statusVon = async (w, e) => {
  const d = await bestaetigungRepository.list(w.tag);
  return wochenStatus(w, d.conf, d.conf2).get(e.id);
};
const durchgefuehrt = (w) => setDurchfuehrung({ [dwKey(w.tag, MA_A.name)]:
  { schichten: { [sKey(dienstag(w))]: { st: "durchgefuehrt" } } } });

async function refusDansLApp(w) {
  // Lundi 28.09, 06:00 : le Mitarbeiter refuse sa Schicht du mardi, dans l'app.
  vi.setSystemTime(new Date("2026-09-28T06:00:00.000Z"));
  setVerlaufAkteur({ name: MA_A.name, drole: "mitarbeiter" });
  const e = dienstag(w);
  await befehle.schichtBestaetigen({ week: w, einsatz: e, name: e.name,
    status: "abgelehnt", grund: "Termin beim Arzt" });
  // Mardi soir : la Schicht est passée — il a travaillé quand même.
  vi.setSystemTime(new Date("2026-10-01T09:00:00.000Z"));
  setVerlaufAkteur({ name: "Nadine Einsatz", drole: "einsatzleiter" });
  await bestaetigungRepository.list(w.tag);   // la porte de la paie relit le magasin
}

const korrigiere = (w, extra = {}) => befehle.ablehnungKorrigieren({
  week: w, einsatz: dienstag(w), drole: "einsatzleiter",
  grund: "Hat doch gearbeitet — Bauleiter bestätigt telefonisch", quelle: "telefon",
  erfasstVon: "Nadine Einsatz", ...extra });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers(); setBestaetigungsTor(null); setDurchfuehrung({}); setVerlaufAkteur(null);
});

describe("① la cause : « durchgeführt » ne passe pas la porte d'une Schicht refusée", () => {
  it("refusée puis constatée durchgeführt : 0 heure à la paie (la porte de confirmation gouverne)", async () => {
    const data = W(); const w = woche(data);
    await refusDansLApp(w);
    expect((await statusVon(w, dienstag(w))).st).toBe("abgelehnt");
    durchgefuehrt(w);
    expect(dienstag(w).unbestaetigt).toBe(true);
    expect(lohnVon(data).count).toBe(0);
  });
});

describe("② l'Einsatzleitung corrige le refus, avec motif", () => {
  it("la commande existe", () => {
    expect(typeof befehle.ablehnungKorrigieren).toBe("function");
  });

  it("refus → correction → bestätigt (in Vertretung), l'ancien refus et son motif restent", async () => {
    const data = W(); const w = woche(data);
    await refusDansLApp(w);
    await korrigiere(w);
    const st = await statusVon(w, dienstag(w));
    expect(st.st).toBe("bestaetigt");
    expect(st.stellvertretend).toBe(true);
    expect(st.erfasst_von).toBe("Nadine Einsatz");
    expect(st.grund).toBe("Hat doch gearbeitet — Bauleiter bestätigt telefonisch");
    expect(st.quelle).toBe("telefon");
    // l'entrée garde le refus qu'elle remplace — rien n'est effacé
    expect(st.ablehnung_korrigiert).toMatchObject({ st: "abgelehnt", grund: "Termin beim Arzt" });
    expect(st.ablehnung_korrigiert.ts).toBeTruthy();
    // le Verlauf : le refus du Mitarbeiter ET la correction, qui et quand
    const log = await verlaufListe("bestaetigung");
    const refus = log.find((x) => x.aktion === "schicht_abgelehnt");
    const korr = log.find((x) => x.aktion === "schicht_bestaetigt");
    expect(refus && refus.grund).toBe("Termin beim Arzt");
    expect(korr).toBeTruthy();
    expect(korr.akteur).toBe("Nadine Einsatz");
    expect(korr.vorher).toBe("abgelehnt");
    expect(korr.nachher).toBe("bestaetigt");
    expect(korr.ts).toBeTruthy();
    expect(korr.details).toMatchObject({ stellvertretend: true, ablehnungKorrigiert: true,
      vorherGrund: "Termin beim Arzt" });
  });

  it("sans motif, la correction est refusée et rien ne bouge", async () => {
    const data = W(); const w = woche(data);
    await refusDansLApp(w);
    const vorher = JSON.stringify(await sGet(CONF2_KEY, {}));
    await expect(korrigiere(w, { grund: "   " })).rejects.toThrow(/Grund/);
    expect(JSON.stringify(await sGet(CONF2_KEY, {}))).toBe(vorher);
    expect((await statusVon(w, dienstag(w))).st).toBe("abgelehnt");
  });

  it("sans source, refusée aussi (le canal reste au dossier)", async () => {
    const data = W(); const w = woche(data);
    await refusDansLApp(w);
    await expect(korrigiere(w, { quelle: "" })).rejects.toThrow(/Quelle/);
  });

  it("une Schicht qui n'est pas refusée ne se « corrige » pas", async () => {
    const data = W(); const w = woche(data);
    vi.setSystemTime(new Date("2026-10-01T09:00:00.000Z"));
    await bestaetigungRepository.list(w.tag);
    await expect(korrigiere(w)).rejects.toThrow(/nicht abgelehnt/);
  });

  it("un mois clos ne bouge plus : la correction y est refusée (même garde que le retrait d'un jour)", async () => {
    const data = W(); const w = woche(data);
    await refusDansLApp(w);
    MEM["state:monatsabschluss"] = { "2026-09": { status: "geschlossen" } };
    await expect(korrigiere(w)).rejects.toThrow(/Monat abgeschlossen/);
    expect((await statusVon(w, dienstag(w))).st).toBe("abgelehnt");
  });

  it("un profil sans le domaine « Bestätigungen (stellvertretend) » est refusé (aucun droit ajouté)", async () => {
    const data = W(); const w = woche(data);
    await refusDansLApp(w);
    await expect(korrigiere(w, { drole: "lohn" })).rejects.toThrow();
    expect((await statusVon(w, dienstag(w))).st).toBe("abgelehnt");
  });
});

describe("③ après la correction, durchgeführt compte jusqu'à la paie", () => {
  it("les heures du mardi entrent dans le Lohn de septembre", async () => {
    const data = W(); const w = woche(data);
    await refusDansLApp(w);
    durchgefuehrt(w);
    expect(lohnVon(data).count).toBe(0);
    await korrigiere(w);
    await bestaetigungRepository.list(w.tag);
    const e = dienstag(w);
    expect(e.unbestaetigt).toBeFalsy();
    expect(e.wirk.lohn).toBe(true);
    const l = lohnVon(data);
    expect(l.count).toBe(1);
  });
});

describe("④ le Mitarbeiter ne réécrit pas sa réponse hors délai", () => {
  it("après la fin de la Schicht, sa propre confirmation reste refusée", async () => {
    const data = W(); const w = woche(data);
    await refusDansLApp(w);
    setVerlaufAkteur({ name: MA_A.name, drole: "mitarbeiter" });
    const e = dienstag(w);
    await expect(befehle.schichtBestaetigen({ week: w, einsatz: e, name: e.name, status: "bestaetigt" }))
      .rejects.toThrow(/vorbei/);
    expect((await statusVon(w, e)).st).toBe("abgelehnt");
    expect((await sGet(CONF2_KEY, {}))[wKey(w.tag, MA_A.name)].schichten[sKey(e)].st).toBe("abgelehnt");
  });
});

describe("⑤ le geste est là où l'Einsatzleitung travaille", () => {
  const DF = lies("../../durchfuehrung/components/DurchfuehrungBoard.jsx");
  const UB = lies("../components/UnbestaetigtBoard.jsx");
  const AK = lies("../components/AblehnungKorrigieren.jsx");

  it("Durchführung : une ligne refusée porte « Ablehnung korrigieren »", () => {
    expect(DF).toMatch(/import AblehnungKorrigieren from "\.\.\/\.\.\/bestaetigung\/components\/AblehnungKorrigieren\.jsx"/);
    expect(DF).toMatch(/<AblehnungKorrigieren\b/);
  });

  it("Bestätigungen : chaque refus de la semaine, décidé en Vertretung compris, porte le geste", () => {
    expect(UB).toMatch(/<AblehnungKorrigieren\b/);
    expect(UB).toMatch(/data-anker="bestaetigung\.abgelehnte"/);
  });

  it("le geste passe par la commande, motif obligatoire, bouton refusé qui dit pourquoi", () => {
    expect(AK).toMatch(/ablehnungKorrigieren\(/);
    expect(AK).toMatch(/erfasstVon/);
    expect(AK).not.toMatch(/window\.(confirm|prompt|alert)/);
    expect(AK).toMatch(/title=\{/);
  });
});
