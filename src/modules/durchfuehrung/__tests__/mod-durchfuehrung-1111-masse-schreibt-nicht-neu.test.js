// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « durchfuehrung » (MOD-DF-1111) — ⑥ LE GESTE DE MASSE NE
//  RÉÉCRIT PAS UN CONSTAT DÉJÀ « DURCHGEFÜHRT » : ni son auteur, ni son heure,
//  ni sa note (le motif d'une correction de mois clos y vit).
//  Mondes inventés, aucune personne réelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { EVENTLOG_KEY, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { durchfuehrungRepository } from "../repository.js";
import { DURCH_KEY, dwKey } from "../logic.js";

const durchLog = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Testleitung Eins", rolle: "einsatzleiter" });
});

describe("⑥ le geste de masse ne réécrit pas ce qui est déjà « durchgeführt »", () => {
  const TAG = "05.10-11.10.26";
  const zeile = { name: "Erfundene Zwei", schichtKey: "b0:t0:p0", datum: "2026-10-05" };

  it("l'auteur, l'heure et la note du premier constat survivent ; aucune ligne de Verlauf", async () => {
    await durchfuehrungRepository.setzen({ tag: TAG, name: zeile.name, schichtKey: zeile.schichtKey,
      status: "durchgefuehrt", notiz: "telefonisch bestätigt", akteur: "Testleitung Eins",
      schichtDatum: zeile.datum });
    const vorher = (await sGet(DURCH_KEY, {}))[dwKey(TAG, zeile.name)].schichten[zeile.schichtKey];
    const logVorher = (await durchLog()).length;

    await new Promise((r) => setTimeout(r, 5));
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [zeile], akteur: "Testleitung Zwei" });

    const nachher = (await sGet(DURCH_KEY, {}))[dwKey(TAG, zeile.name)].schichten[zeile.schichtKey];
    expect(nachher).toEqual(vorher);
    expect(nachher.notiz).toBe("telefonisch bestätigt");
    expect(nachher.akteur).toBe("Testleitung Eins");
    expect((await durchLog()).length).toBe(logVorher);
  });

  it("une ligne ouverte à côté est bien écrite, et elle seule", async () => {
    await durchfuehrungRepository.setzen({ tag: TAG, name: zeile.name, schichtKey: zeile.schichtKey,
      status: "durchgefuehrt", akteur: "Testleitung Eins", schichtDatum: zeile.datum });
    const offen = { name: "Erfundener Drei", schichtKey: "b0:t0:p1", datum: "2026-10-05" };
    const logVorher = (await durchLog()).length;
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [zeile, offen], akteur: "Testleitung Zwei" });
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, offen.name)].schichten[offen.schichtKey]).toMatchObject({ st: "durchgefuehrt", akteur: "Testleitung Zwei" });
    expect(S[dwKey(TAG, zeile.name)].schichten[zeile.schichtKey].akteur).toBe("Testleitung Eins");
    expect((await durchLog()).length).toBe(logVorher + 1);
  });

  it("le démenti d'un constat négatif reste écrit (règle du 02.09, inchangée)", async () => {
    await durchfuehrungRepository.setzen({ tag: TAG, name: zeile.name, schichtKey: zeile.schichtKey,
      status: "nicht_durchgefuehrt", grundId: "krank", akteur: "Testleitung Eins" });
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [zeile], akteur: "Testleitung Zwei" });
    const e = (await sGet(DURCH_KEY, {}))[dwKey(TAG, zeile.name)].schichten[zeile.schichtKey];
    expect(e).toMatchObject({ st: "durchgefuehrt", akteur: "Testleitung Zwei" });
  });
});
