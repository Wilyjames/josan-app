// A.l-p028 (11.11.2026) wagon 2 · R4 — erreurs de l'appareil et du navigateur.
//  · « QuotaExceededError … exceeded the quota » (mémoire de l'appareil pleine)
//    tombait dans la règle \bquota\b : « Der Dienst ist vorübergehend gesperrt —
//    bitte den Betreiber informieren » — faux.
//  · « NotAllowedError: Permission denied » (micro, caméra, presse-papiers,
//    position) tombait dans « permission denied » : « Dafür fehlt deinem Profil
//    das nötige Recht — bitte Admin … fragen » — faux, c'est le navigateur.
//  · « Loading chunk 12 failed. » / « Importing a module script failed. » nus.
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
const still = (f) => { const w = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = w; } };
const k = (e) => still(() => fehlerKlartext(e));
const FR = /\b(est|une?|les?|pas|que|par|il|moi|ici|vide|illisible|absente?s?)\b|n.est|s.écrit|préfixe/i;
const TECH = /state:|app_state|[a-z]+_[a-z]+|PGRST|SQLSTATE|undefined|\bnull\b|Error\b|chunk|JSON|constraint|relation|schema/;

describe("R4 · appareil et navigateur", () => {
  for (const roh of ["QuotaExceededError: Failed to execute 'setItem' on 'Storage': Setting the value of 'josan:spiegel' exceeded the quota.", "QuotaExceededError: The quota has been exceeded.", "QuotaExceededError"])
    it(`mémoire pleine « ${roh.slice(0, 50)} »`, () => {
      const t = k(roh);
      expect(t).toMatch(/Speicher dieses Geräts ist voll/);
      expect(t).not.toMatch(/gesperrt|Betreiber/);
    });
  for (const roh of ["NotAllowedError: Permission denied", "NotAllowedError: Permission denied by system", "NotAllowedError: The request is not allowed by the user agent or the platform in the current context, possibly because the user denied permission.", "Mikrofon: NotAllowedError: Permission dismissed"])
    it(`refus du navigateur « ${roh.slice(0, 50)} »`, () => {
      const t = k(roh);
      expect(t).toMatch(/Browser hat den Zugriff nicht erlaubt/);
      expect(t).not.toMatch(/Profil|Admin/);
    });
  it("témoin : « permission denied for table lohn » reste une Absage de droit", () => {
    expect(k("permission denied for table lohn")).toMatch(/fehlt deinem Profil/);
  });
  it("témoin : le quota du service reste « gesperrt »", () => {
    expect(k("exceed_egress_quota")).toMatch(/gesperrt/);
  });
  for (const roh of ["Loading chunk 12 failed.", "ChunkLoadError: Loading chunk 12 failed.", "Loading CSS chunk 4 failed", "Importing a module script failed.", "error loading dynamically imported module: http://127.0.0.1/assets/Lohn-abc.js"])
    it(`morceau d'app non chargé « ${roh.slice(0, 40)} »`, () => {
      const t = k(roh);
      expect(t).toMatch(/Seite neu laden/);
      expect(t).not.toMatch(/chunk|module|http/i);
    });
  it("témoin : « Failed to fetch dynamically imported module » reste « Keine Verbindung »", () => {
    expect(k("TypeError: Failed to fetch dynamically imported module: http://127.0.0.1/assets/x.js")).toMatch(/^Keine Verbindung/);
  });
});
