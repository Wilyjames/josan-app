// 08.11.2026 · LAUF 4 · B2 — groupe côté MA (CH-06, AU-05) : modèle et aller-retour.
import { describe, it, expect } from "vitest";
import { maGruppeAnsicht, darfSchreiben, infoMitglieder, wartetAufMich, VERLASSEN_UNTERWEISUNG } from "../maGruppeAnsicht.js";
import { bestaetigenGeste, NUR_LESEN_GRUND } from "../useMaGruppe.js";
import { SEED_GRUPPE_LESEN } from "../seedPalette.maTeamB2.js";

/** Un serveur à deux côtés, mêmes règles que team_gruppe_* : la Dispo écrit, le MA lit et confirme. */
function zweiSeiten() {
  const g = { id: "g-unt", name: "Unterweisung Gleisbereich", typ: "unterweisung" };
  const msgs = []; const best = [];
  const lesenAls = (wer) => ({
    ...g, verwalter: wer === "dispo",
    mitglieder: [{ id: "ma-13", name: "MA-13", ich: wer === "ma-13" }, { id: "dispo", name: "Disposition", verwalter: true, ich: wer === "dispo" }],
    nachrichten: msgs.map((n) => {
      const bs = best.filter((b) => b.n === n.id);
      return { ...n, mein: n.von === wer, wer: n.von === "dispo" ? "Disposition" : "MA-13",
        bestaetigt: bs.some((b) => b.p === wer), bestaetigt_zahl: bs.length };
    }),
  });
  const schreibe = { n: 0 };
  return {
    dispo: { senden: (text) => { msgs.push({ id: "n" + msgs.length, von: "dispo", text, bestaetigung: true, zurueckgezogen: false, am: "2026-11-07T16:05:00Z" }); }, lesen: async () => lesenAls("dispo") },
    ma: {
      lesen: async () => lesenAls("ma-13"),
      bestaetigen: async (id) => { schreibe.n++; if (!best.some((b) => b.n === id && b.p === "ma-13")) best.push({ n: id, p: "ma-13" }); },
    },
    schreibe,
  };
}

describe("modèle du groupe vu par le MA", () => {
  it("en-tête, Info « Du » d'abord, la carte attend SA confirmation, « verlassen » inactif avec son mot", () => {
    const a = maGruppeAnsicht(SEED_GRUPPE_LESEN);
    expect(a.untertitel).toBe("Gruppe · 6 Mitglieder");
    expect(a.infoUntertitel).toBe("Gruppe · Unterweisung");
    expect(a.mitglieder[0]).toMatchObject({ name: "Du", ich: true });
    expect(a.mitglieder.map((m) => m.name)).toEqual(["Du", "Disposition", "MA-4", "MA-14", "MA-15", "MA-17"]);
    expect(a.nachrichten[0]).toMatchObject({ unterweisung: true, knopf: true, bestaetigt: false });
    expect(a.offen).toBe(1);
    expect(a.verlassen).toEqual({ aktiv: false, grund: VERLASSEN_UNTERWEISUNG });
  });

  it("G7 : jamais d'écriture du MA dans une Unterweisung, même Verwalter ; ailleurs, le Verwalter seul", () => {
    expect(darfSchreiben({ typ: "unterweisung", verwalter: true })).toBe(false);
    expect(darfSchreiben({ typ: "unterweisung", verwalter: false })).toBe(false);
    expect(darfSchreiben({ typ: "projekt", verwalter: false })).toBe(false);
    expect(maGruppeAnsicht(SEED_GRUPPE_LESEN).schreiben).toBe(false);
  });

  it("pas de bouton sur sa propre carte, une retirée ou déjà confirmée ; un texte retiré ne se montre pas", () => {
    expect(wartetAufMich({ bestaetigung: true, mein: true })).toBe(false);
    expect(wartetAufMich({ bestaetigung: true, zurueckgezogen: true })).toBe(false);
    expect(wartetAufMich({ bestaetigung: true, bestaetigt: true })).toBe(false);
    expect(wartetAufMich({ bestaetigung: false })).toBe(false);
    const a = maGruppeAnsicht({ ...SEED_GRUPPE_LESEN, nachrichten: [{ id: "z", text: "weg", zurueckgezogen: true, bestaetigung: true }] });
    expect(a.nachrichten[0]).toMatchObject({ text: null, knopf: false });
    expect(infoMitglieder(null)).toEqual([]);
  });
});

describe("aller-retour : la Dispo envoie l'Unterweisung → le MA confirme → la Dispo voit la confirmation", () => {
  it("le compteur de la Dispo passe de 0 à 1, la carte du MA n'attend plus rien", async () => {
    const s = zweiSeiten();
    s.dispo.senden("Unterweisung: Arbeiten im Gleisbereich");
    const vorher = await s.ma.lesen();
    expect(maGruppeAnsicht(vorher).offen).toBe(1);
    expect((await s.dispo.lesen()).nachrichten[0].bestaetigt_zahl).toBe(0);

    const r = await bestaetigenGeste({ server: s.ma, gruppe: vorher, nachrichtId: "n0" });
    expect(r.ok).toBe(true);
    expect(maGruppeAnsicht(r.gruppe).offen).toBe(0);
    expect((await s.dispo.lesen()).nachrichten[0].bestaetigt_zahl).toBe(1);
  });

  it("viewAs / lecture seule : rien n'est écrit, le geste dit pourquoi", async () => {
    const s = zweiSeiten();
    s.dispo.senden("Unterweisung");
    const r = await bestaetigenGeste({ server: s.ma, gruppe: await s.ma.lesen(), nachrichtId: "n0", nurLesen: true });
    expect(r).toEqual({ ok: false, grund: NUR_LESEN_GRUND });
    expect(s.schreibe.n).toBe(0);
    expect((await s.dispo.lesen()).nachrichten[0].bestaetigt_zahl).toBe(0);
  });

  it("une carte déjà confirmée ne repart pas au serveur", async () => {
    const s = zweiSeiten();
    s.dispo.senden("Unterweisung");
    await bestaetigenGeste({ server: s.ma, gruppe: await s.ma.lesen(), nachrichtId: "n0" });
    const r = await bestaetigenGeste({ server: s.ma, gruppe: await s.ma.lesen(), nachrichtId: "n0" });
    expect(r.ok).toBe(false);
    expect(s.schreibe.n).toBe(1);
  });
});
