// P095-Q2 — un Urlaub dans le passé saisi au bureau par « ☎ Erfassen » passait sans question. Attendu :
// la même question que le formulaire du Mitarbeiter (« Urlaub in der Vergangenheit? »), sans bloquer.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { urlaubImVergangenen, URLAUB_VERGANGEN_TEXT } from "../../modules/abwesenheit/arbeitStattUrlaub.js";
import { isoDay } from "../../lib/dates.js";
import { ft3Heute } from "../../lib/fixTranche3_1208.js";   // M3 08.12 tranche3 n°29 : « aujourd'hui » passe par ft3Heute(ft3()) — AUS = isoDay(new Date()), comme hier

const code = zeile("if(teDatum){toast(datumFehlerWort(teDatum),\"err\");return;}");
async function tor({ teTyp, teVon, antwort, teMotiv = "", teStd = "8" }) {
  const fragen = [];
  const weiter = await ausfuehren(`return (async()=>{${code}\nreturn "weiter";})();`, { teDatum: null, teTyp, teVon, toast: () => {}, datumFehlerWort: (x) => x, tt: (x) => x,
    urlaubImVergangenen, URLAUB_VERGANGEN_TEXT, isoDay, ft3Heute, ft3: () => false, teMotiv, teStd, frage: async (f) => { fragen.push(f); return antwort; } });
  return { weiter: weiter === "weiter", fragen };
}
describe("LOT C · P095-Q2 — « ☎ Erfassen » demande avant d'écrire un Urlaub passé", () => {
  it("Urlaub de janvier 2025 : la question ; « Zurück » arrête, « Trotzdem erfassen » continue", async () => {
    const nein = await tor({ teTyp: "urlaub", teVon: "2025-01-13", antwort: false });
    expect(nein.fragen).toHaveLength(1);
    expect(nein.fragen[0]).toMatchObject({ titel: "Urlaub in der Vergangenheit?", text: URLAUB_VERGANGEN_TEXT, okLabel: "Trotzdem erfassen", abbrechenLabel: "Zurück" });
    expect(nein.weiter).toBe(false);
    expect((await tor({ teTyp: "urlaub", teVon: "2025-01-13", antwort: true })).weiter).toBe(true);
  });
  it("Urlaub à venir, ou Krankmeldung passée : aucune question (inchangé)", async () => {
    expect(await tor({ teTyp: "urlaub", teVon: "2099-01-05", antwort: false })).toEqual({ weiter: true, fragen: [] });
    expect(await tor({ teTyp: "krank", teVon: "2025-01-13", antwort: false })).toEqual({ weiter: true, fragen: [] });
  });
});
