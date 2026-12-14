// ============================================================
//  AUTO-GELD (14.12.2026, INCIDENT 21:49Z) — l'écran Kraftstoff après 20261214160200 : plus de « Läuft bald automatisch »,
//  plus d'« Automatische Freigabe: … », plus d'« Einspruch » pour Lexoffice ; « Bereit zum Senden — bitte prüfen » et le
//  bouton « Vor dem Senden prüfen », qui demande à la ligne Lexoffice du Beleg d'ouvrir SA feuille (rien n'est libéré ici).
//  Rouge avant (ni le drapeau, ni le bouton, ni l'écoute n'existent à 7d2fdad49a), vert après.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { geldAutopilotKarte } from "../../modules/kraftstoff/geldAutopilot1214.js";
import { GeldAutopilotAnsicht } from "../../modules/kraftstoff/components/GeldAutopilotKarte.jsx";
import { lexofficePruefenBitten, lexofficePruefenHoeren, LEXOFFICE_PRUEFEN_EREIGNIS } from "../../modules/kraftstoff/lexofficeVorschau1214.js";

const ANTWORT = { an: true, allein: false, lexoffice_nie_automatisch: true, frist_stunden: 72, heute_automatisch: 0, wartet_auf_dich: 0, demnaechst: 2,
  liste: [{ beleg_id: "bl-1", teil_id: null, voucher_nummer: "TB-0a1b2c3d4e", beleg_datum: "2026-11-12", freigabe_um: null, einspruch: false },
    { beleg_id: "bl-2", teil_id: "t2", voucher_nummer: "TB-0f1e2d3c4b", beleg_datum: "2026-11-15", freigabe_um: null, einspruch: false }] };
const echtesFenster = globalThis.window;
afterEach(() => { if (echtesFenster === undefined) delete globalThis.window; else globalThis.window = echtesFenster; });

describe("la carte : jamais automatique pour Lexoffice", () => {
  it("le serveur dit lexoffice_nie_automatisch → « Bereit zum Senden — bitte prüfen », bouton de la feuille, ni heure ni Einspruch", () => {
    const k = geldAutopilotKarte(ANTWORT);
    expect(k).toMatchObject({ allein: false, nieAutomatisch: true, demnaechst: 2 });
    expect(k.satz).toBe("Tankbelege gehen nie automatisch an Lexoffice: jeden Beleg vor dem Senden prüfen und selbst senden.");
    const html = renderToStaticMarkup(<GeldAutopilotAnsicht k={k} onEinspruch={() => {}} onPruefen={() => {}} />);
    expect(html).toContain("Bereit zum Senden — bitte prüfen");
    expect((html.match(/>Vor dem Senden prüfen<\/button>/g) || []).length).toBe(2);
    expect(html).toContain('data-anker="kraftstoff.geld-autopilot-pruefen"');
    expect(html).not.toMatch(/Läuft bald automatisch|Automatische Freigabe|Einspruch|automatisch an Lexoffice, wenn/);
  });
  it("même si un vieux serveur disait encore « allein », le drapeau l'emporte : rien d'automatique à l'écran", () => {
    const k = geldAutopilotKarte({ ...ANTWORT, allein: true });
    expect(k.allein).toBe(false);
    const html = renderToStaticMarkup(<GeldAutopilotAnsicht k={k} onEinspruch={() => {}} onPruefen={() => {}} />);
    expect(html).not.toMatch(/Automatische Freigabe|>Einspruch</);
  });
  it("« Vor dem Senden prüfen » : la ligne Lexoffice du Beleg (et de l'unité) ouvre sa feuille ; une autre ligne ne bouge pas", () => {
    globalThis.window = new EventTarget();
    const z1 = [{ status: "gesendet" }, { status: "wartet_freigabe", teil_id: null }];
    const z2 = [{ status: "wartet_freigabe", teil_id: "t1" }, { status: "wartet_freigabe", teil_id: "t2" }];
    const a = vi.fn(), b = vi.fn();
    const weg1 = lexofficePruefenHoeren("bl-1", z1, a), weg2 = lexofficePruefenHoeren("bl-2", z2, b);
    expect(lexofficePruefenBitten({ belegId: "bl-2", teilId: "t2" })).toBe(true);
    expect(b).toHaveBeenCalledWith(1); expect(a).not.toHaveBeenCalled();
    lexofficePruefenBitten({ belegId: "bl-1" });
    expect(a).toHaveBeenCalledWith(1);
    weg1(); weg2();
    lexofficePruefenBitten({ belegId: "bl-1" });
    expect(a).toHaveBeenCalledTimes(1);
    expect(LEXOFFICE_PRUEFEN_EREIGNIS).toBe("josan:lexoffice-pruefen");
  });
  it("sans DOM (rendu serveur) : rien", () => {
    delete globalThis.window;
    expect(lexofficePruefenBitten({ belegId: "bl-1" })).toBe(false);
    expect(lexofficePruefenHoeren("bl-1", [], () => {})).toBeUndefined();
  });
  it("branché : la ligne Lexoffice écoute avec SON geste (la feuille sous la clé, le formulaire d'hier sinon) ; la carte appelle la demande", () => {
    const st = fs.readFileSync(new URL("../../modules/kraftstoff/components/LexofficeStatus.jsx", import.meta.url), "utf8");
    expect(st).toContain("useEffect(() => lexofficePruefenHoeren(belegId, zeilen, (i) => oeffnenRoh(i)), [belegId, zeilen]);");
    const ka = fs.readFileSync(new URL("../../modules/kraftstoff/components/GeldAutopilotKarte.jsx", import.meta.url), "utf8");
    expect(ka).toContain("onPruefen={(z) => pruefen({ belegId: z.belegId, teilId: z.teilId })}");
    expect(ka).toContain('import { lexofficePruefenBitten } from "../lexofficeVorschau1214.js";');
  });
});
