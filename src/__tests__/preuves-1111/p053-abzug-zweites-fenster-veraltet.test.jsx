// ROUGE VOULU : Lohn › Abzüge ouvert dans DEUX onglets — le 1er confirme la retenue ; le 2e, encore sur l'ancien état,
// confirme aussi : la porte refuse justement (« Lohnabzug bereits bearbeitet », aucune double retenue — mesuré), mais
// la ligne du 2e onglet RESTE « ⏳ Wartet auf Entscheidung » avec « 💶 Abzug bestätigen » et « Ablehnen » armés, même
// après focus et 10 s : chaque nouveau tap rejoue le même refus — à verdir par la correction dans
// src/modules/kraftstoff/hooks.js (useLohnabzuege, l. 413-431 : `refresh()` n'est appelé qu'après un SUCCÈS ;
// le passer dans un `finally` pour bestaetigen / ablehnen / stornieren).
//
// PARCOURS 053, 11.11.2026, au navigateur (390 × 844, monde de banc local, compte p-rolle-lohn, deux onglets sur la
// même retenue de 12,00 €) : onglet 1 « ✓ Abgezogen 12,00 € » ; onglet 2 « Lohnabzug bereits bearbeitet » et la
// ligne inchangée. Le refus de la porte est la PREUVE que l'écran est périmé : c'est le moment de relire.
//
// Le banc monte le vrai hook (useLohnabzuege) et fait refuser la porte comme au navigateur : la liste « kraftstoff »
// doit être invalidée aussi après le refus.
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { useLohnabzuege } from "../../modules/kraftstoff/hooks.js";

const fang = { az: null };
function Fang({ nimm }) { const az = useLohnabzuege({ monat: null, bearbeiter: "P-ROLLE-LOHN", rolle: "lohn" }); nimm(az); return null; }
const montieren = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><Fang nimm={(az) => { fang.az = az; }} /></QueryClientProvider>);
const invalidiertKraftstoff = (spy) => spy.mock.calls.some(([f]) => f && Array.isArray(f.queryKey) && f.queryKey[0] === "kraftstoff");

afterEach(() => { vi.restoreAllMocks(); fang.az = null; });

describe("PARCOURS 053 · après « bereits bearbeitet », l'écran relit la liste", () => {
  it("témoin : un succès relit la liste « kraftstoff »", async () => {
    vi.spyOn(kraftstoffRepository, "lohnabzugBestaetigen").mockResolvedValue({ lohnabzug: { betrag: 12 }, saldo: 0 });
    const spy = vi.spyOn(queryClient, "invalidateQueries").mockImplementation(() => Promise.resolve());
    montieren();
    await fang.az.bestaetigen({ id: "la-p053" });
    expect(invalidiertKraftstoff(spy)).toBe(true);
  });

  for (const [geste, porte] of [["bestaetigen", "lohnabzugBestaetigen"], ["ablehnen", "lohnabzugAblehnen"], ["stornieren", "lohnabzugStornieren"]]) {
    it(`${geste} refusé par la porte (« Lohnabzug bereits bearbeitet ») : la liste est relue quand même, l'erreur remonte`, async () => {
      vi.spyOn(kraftstoffRepository, porte).mockRejectedValue(new Error("Lohnabzug bereits bearbeitet"));
      const spy = vi.spyOn(queryClient, "invalidateQueries").mockImplementation(() => Promise.resolve());
      montieren();
      await expect(fang.az[geste]({ id: "la-p053", grund: "P053" })).rejects.toThrow("bereits bearbeitet");
      expect(invalidiertKraftstoff(spy), "la ligne périmée doit se relire").toBe(true);
    });
  }
});
