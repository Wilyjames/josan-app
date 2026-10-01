// ============================================================
//  01.10.2026 · CLAUSE 305 (mission MENU-305) : LES DEUX SOURCES `nk*` POUR
//  LA PASTILLE DU MENU.
//
//  Les règles `nk_wirksamkeit_offen` et `nk_frist_ueberschritten` visent la
//  vue « postfach ». Les deux cockpits les nourrissaient, la coque du menu
//  non : elles y disaient « nicht gemessen » pour toujours.
//
//  DEUX ÉTAGES.
//    UNITÉ  `nkQuellen` est `nkOffeneSchritte` sous les deux clés de la file,
//           et une liste non lue ne devient jamais une liste vide.
//    CHAÎNE le vrai registre : une mesure en retard, puis une correction
//           déclarée, puis une efficacité vérifiée ; la pastille suit chaque
//           pas, et la file dit « erledigt ».
//
//  DONNÉES INVENTÉES : « AKTE-2026-0042 », « Theo Muster », « Gerda Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import {
  nichtkonformitaetenRepository as REG, nkOffeneSchritte, nkQuellen,
} from "../nichtkonformitaeten.js";
import { zaehlerFuerMenue, entscheidungenFuer, entscheidungAbgleich, ABSCHLUSS } from "../../entscheidungen.js";
import { weltFuerKoordination, unbekannteQuellen } from "../../../modules/koordination/sichten.js";
import { ABSCHLUSS_BEDINGUNG } from "../../kompass.js";

const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const HEUTE = "2026-10-12T08:00:00.000Z";

describe("UNITÉ · deux clés, un seul calcul", () => {
  it("non lue : deux `undefined`, et le monde laisse les deux clés absentes", () => {
    for (const roh of [undefined, null, {}, "x"]) {
      const q = nkQuellen(roh, { jetzt: HEUTE });
      expect(q).toEqual({ nkWirksamkeitOffen: undefined, nkFristUeberschritten: undefined });
      expect(Object.keys(weltFuerKoordination(q))).toEqual([]);
    }
  });

  it("lue : exactement `nkOffeneSchritte`, rien de recompté", () => {
    const alle = [
      { id: "NK-1", titel: "A", massnahmen: [{ id: "M1", gemeldetAm: "2026-10-02" }] },
      { id: "NK-2", titel: "B", massnahmen: [{ id: "M2", frist: "2026-10-05", verantwortlich: "Theo Muster" }] },
    ];
    const s = nkOffeneSchritte(alle, { jetzt: HEUTE });
    const q = nkQuellen(alle, { jetzt: HEUTE });
    expect(q.nkWirksamkeitOffen).toEqual(s.wirksamkeitOffen);
    expect(q.nkFristUeberschritten).toEqual(s.fristUeberschritten);
    expect(q.nkWirksamkeitOffen).toHaveLength(1);
    expect(q.nkFristUeberschritten).toHaveLength(1);
    expect(nkQuellen([], { jetzt: HEUTE })).toEqual({ nkWirksamkeitOffen: [], nkFristUeberschritten: [] });
    expect(unbekannteQuellen(weltFuerKoordination(q))).toEqual([]);
  });

  it("les deux règles servies ont leur condition de clôture", () => {
    expect(ABSCHLUSS_BEDINGUNG.nk_wirksamkeit_offen).toBeTruthy();
    expect(ABSCHLUSS_BEDINGUNG.nk_frist_ueberschritten).toBeTruthy();
  });
});

describe("CHAÎNE · le vrai registre, pas à pas jusqu'à la pastille", () => {
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
    setVerlaufAkteur({ name: "Gerda Muster", drole: "chefin" });
  });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

  const weltAus = async () => weltFuerKoordination({ jetzt: HEUTE, ...nkQuellen(await REG.liste(), { jetzt: HEUTE }) });
  const nkFakten = (w) => entscheidungenFuer("teamleiter", w)
    .filter((e) => e.regel.startsWith("nk_") && !e.nichtGemessen).map((e) => e.regel).sort();

  it("retard, puis correction déclarée, puis efficacité vérifiée : la pastille « postfach » suit chaque pas", async () => {
    // Registre vide et LU : aucune entrée, et surtout pas « nicht gemessen ».
    let w = await weltAus();
    expect(nkFakten(w)).toEqual([]);
    expect(entscheidungenFuer("teamleiter", w).filter((e) => e.regel.startsWith("nk_") && e.nichtGemessen)).toEqual([]);

    const n = (await REG.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-1", ziel: ZIEL,
      titel: "GSM-R-Gerät fehlte bei der Kontrolle", beschreibung: "Drei vorgesehen, zwei vorhanden.",
      jetzt: "2026-10-01T08:00:00.000Z" })).nichtkonformitaet;
    expect(n && n.id).toBeTruthy();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    expect(m.refus).toBeUndefined();

    // L'échéance du 10 est passée le 12 : une mesure en retard.
    w = await weltAus();
    expect(nkFakten(w)).toEqual(["nk_frist_ueberschritten"]);
    expect(zaehlerFuerMenue("teamleiter", w).postfach).toBe(1);

    // La correction est déclarée : plus de retard, l'efficacité attend.
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id });
    w = await weltAus();
    expect(nkFakten(w)).toEqual(["nk_wirksamkeit_offen"]);
    expect(zaehlerFuerMenue("teamleiter", w).postfach).toBe(1);

    // L'efficacité est vérifiée par une autre personne : plus rien n'attend.
    setVerlaufAkteur({ name: "Theo Muster", drole: "teamleiter" });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" });
    w = await weltAus();
    expect(nkFakten(w)).toEqual([]);
    const id = `nk_wirksamkeit_offen:${n.id}`;
    expect(entscheidungAbgleich([id], w)).toEqual({ [id]: ABSCHLUSS.ERLEDIGT });
  });
});
