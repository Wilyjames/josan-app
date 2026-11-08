// C.aud-notif · AUDIT-2 S1/S2/S3/S5 — l'assistant et ses cloches. DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
import { planSchreibenTuer } from "../../lib/assistent/planTuer.js";
import { PLANUNG_IST_STILL } from "../../modules/einsatzsteuerung/planStille.js";
import { relaisVorschlagen, relaisAlsAuftrag, relaisAntworten } from "../../lib/assistent/staffelstab.js";
import { auftragAusfuehren } from "../../lib/assistent/auftragLauf.js";
import { zuAuftrag } from "../../lib/assistent/auftragKatalog.js";
import { wacheNeu } from "../../lib/assistent/veille.js";


const zelle = (o = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const woche = () => ({
  tag: "2026-KW41", monday: "2026-10-05",
  blocks: [{
    addr: "", rechnr: "",
    titles: ["Kandel", "Kandel", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Infrago", status: "" })),
    pers: [
      { perDay: Array(7).fill(null).map(() => zelle({ funktion: "150 SA" })) },
      { perDay: Array(7).fill(null).map(() => zelle({ funktion: "250 BÜP" })) },
      { perDay: Array(7).fill(null).map(() => zelle({ funktion: "150 SA", gemeldet: "Malik Sow", maId: "m2" })) },
    ],
    mat: [],
  }],
});
const STAMM = { mitarbeiter: [{ id: "m1", name: "Alain Nguemnang" }, { id: "m2", name: "Malik Sow" }, { id: "m3", name: "Doppel" }, { id: "m4", name: "Doppel" }] };
const JETZT = new Date(2026, 9, 7, 9, 0, 0);
const ja = () => ({ erlaubt: true, gruende: [] });
const ARGS = { was: "plane", person: "Alain Nguemnang", ort: "Kandel", funktion: "SA", zeit: { iso: "2026-10-06" } };

const welt = (darf = ja) => {
  const zaehler = { darf: 0, update: 0, log: [], sende: [] };
  const w = woche();
  const tuerDarf = (...a) => { zaehler.darf += 1; return darf(...a); };
  return {
    zaehler, w,
    host: {
      weeks: () => [w], anzeige: () => 0, stammdaten: () => STAMM, darf: tuerDarf, jetzt: () => JETZT,
      updateWeek: (i, mut) => { zaehler.update += 1; mut(w); },
      logEreignis: async (e) => { zaehler.log.push(e); },
      sende: async (n) => { zaehler.sende.push(n); },
    },
  };
};

describe("S1 · « plane … » par l'assistant respecte la planification silencieuse", () => {
  it("ROUGE : PLANUNG_IST_STILL → aucune cloche avant « Plan senden »", async () => {
    const { host, zaehler } = welt();
    const r = await planSchreibenTuer(host)({ ...ARGS, von: "W" });
    expect(r.ok).toBe(true);
    expect(PLANUNG_IST_STILL).toBe(true);
    expect(zaehler.sende).toHaveLength(0);
  });
});

describe("S2 · la réponse d'un relais revient au profil demandeur", () => {
  it("ROUGE : an = dispo:einsatzleiter, pas dispo:<nom>", async () => {
    const v = relaisVorschlagen(null, { profil: "einsatzleiter", besitzer: "lohn", refus: { code: "kein_recht" }, frage: "Lohn KW45?" });
    const spy = vi.fn(async (n) => n);
    await auftragAusfuehren(relaisAlsAuftrag(v), { akteur: { name: "Anna Schmidt", rolle: "einsatzleiter" }, tueren: { sende: spy, logEreignis: async () => {} } });
    expect(spy).toHaveBeenCalled();
    expect(relaisAntworten(spy.mock.calls[0][0], "ja", { profil: "lohn" }).an).toBe("dispo:einsatzleiter");
  });
});

describe("S3 · « Erinnere <Name> … » adresse une personne ou échoue", () => {
  it("ROUGE : une cloche à un nom n'est pas « erledigt »", async () => {
    const r = zuAuftrag({ verb: "erinnere", person: "Jan Kowalski", roh: "Erinnere Jan Kowalski an den Stundenzettel" });
    expect(r.auftrag).toBeTruthy();
    const spy = vi.fn(async (n) => n);
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: { name: "W" }, tueren: { sende: spy, logEreignis: async () => {} } });
    const an = spy.mock.calls[0] ? String(spy.mock.calls[0][0].an || "") : "";
    expect(/^(ma:|dispo|konto:)/.test(an) || lauf.ok === false).toBe(true);
  });
});

describe("S5 · deux veilles sur deux lieux ne se confondent pas", () => {
  it("ROUGE : LN Hanau ≠ LN Köln", () => {
    expect(wacheNeu({ art: "ln", ziel: "Hanau" }).id).not.toBe(wacheNeu({ art: "ln", ziel: "Köln" }).id);
  });
});
