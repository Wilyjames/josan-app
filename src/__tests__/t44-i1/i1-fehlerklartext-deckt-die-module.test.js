// ============================================================
//  T44 · I1 (16.11.2026, DIAG) — fiche 42-I1 : LES MESSAGES D'ERREUR DES
//  MODULES PASSENT PAR fehlerKlartext.
//  Au gel 8b2c35a640, 73 sites (49 fichiers, hors exceptions) mettent `e.message` brut dans
//  un état affiché (setFehler, setMeldung, setRefus …) : « TypeError: Failed
//  to fetch », textes PostgREST anglais, RAISE français. Les toasts, eux,
//  passent déjà par toastText (App.jsx).
//  REMÈDE : chaque site enveloppe son texte dans klartextBreit(…)
//  (src/lib/klartextBreit.js), derrière la clé `fehler:klartext_breit`, livrée
//  ÉTEINTE : AUS, klartextBreit rend son argument tel quel (l'écran d'hier) ;
//  AN, il rend fehlerKlartext(argument) (un deutscher Satz).
//  Le balayage : chaque site brut restant est un rouge.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { relevé, ausnahme, rohStellen } from "./_rohStellen.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import * as breit from "../../lib/klartextBreit.js";

const ROOT = new URL("../../../", import.meta.url).pathname;
const karte = (m) => schalterLeserSetzen(() => m);
afterEach(() => schalterLeserSetzen(null));

describe("I1 · balayage : aucun message brut dans un état affiché", () => {
  it("chaque site setXxx(… .message …) passe par klartextBreit ou fehlerKlartext (hors exceptions déclarées)", () => {
    const rest = relevé(ROOT).filter((r) => !ausnahme(r.datei)).map((r) => `${r.datei}:${r.zeile}  ${r.text}`);
    expect(rest).toEqual([]);
  });

  it("les exceptions sont justes : MaChatSchichten ne montre son texte brut que dans title", () => {
    const s = readFileSync(`${ROOT}src/modules/chat/components/MaChatSchichten.jsx`, "utf8");
    expect(s).toContain("title={oeffnenFehler}");
    expect(s).not.toMatch(/>\s*\{oeffnenFehler\}/);
  });

  it("le relevé voit un site brut, et ignore commentaires, toast et console (auto-contrôle du balayage)", () => {
    const probe = [
      "try { x(); } catch (e) { setFehler(e && e.message ? e.message : \"Unbekannter Fehler\"); }",
      "// setFehler(e.message) dans un commentaire",
      "catch (e) { setA(() => { toast(e.message, \"err\"); console.warn(e.message); return 1; }); }",
      "catch (e) { setB(klartextBreit(String((e && e.message) || e))); }",
      "catch (e) { setC({ ok: false, text: klartextBreit((e && e.message) || \"x\") }); }",
      "catch (e) { setD([(e && e.message) || \"x\"]); }",
    ].join("\n");
    expect(rohStellen(probe).map((r) => r.zeile)).toEqual([1, 6]);
  });
});

describe("I1 · klartextBreit derrière fehler:klartext_breit (livrée AUS)", () => {
  it("la clé porte le nom de la fiche", () => {
    expect(breit.KLARTEXT_BREIT_SCHALTER).toBe("fehler:klartext_breit");
  });

  it("AUS (carte vide, ou clé absente, ou « ein ») : le texte reste exactement celui d'hier", () => {
    for (const m of [null, {}, { "fehler:klartext_breit": "aus" }, { "fehler:klartext_breit": "ein" }]) {
      if (m) karte(m); else schalterLeserSetzen(null);
      for (const t of ["TypeError: Failed to fetch", "new row violates row-level security policy for table \"x\"", "Nicht gespeichert", "", "[object Object]"]) {
        expect(breit.klartextBreit(t)).toBe(t);
      }
    }
  });

  it("AN : le texte passe par fehlerKlartext (un deutscher Satz)", () => {
    karte({ "fehler:klartext_breit": "an" });
    const roh = "TypeError: Failed to fetch";
    expect(breit.klartextBreit(roh)).toBe(fehlerKlartext(roh));
    expect(breit.klartextBreit(roh)).not.toBe(roh);
    expect(breit.klartextBreit(roh)).toMatch(/Verbindung/);
    expect(breit.klartextBreit("Nicht gespeichert")).toBe("Nicht gespeichert");
  });

  it("un lecteur de carte qui lève = AUS", () => {
    schalterLeserSetzen(() => { throw new Error("carte"); });
    expect(breit.klartextBreit("TypeError: Failed to fetch")).toBe("TypeError: Failed to fetch");
  });
});
