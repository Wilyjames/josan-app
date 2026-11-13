// M2.a2-durch (13.11) — FAUTE-A2-partiels-09, partie Aushang (OUI M1) : l'Aushang
// se confirme sur place, dans « Für dich » ET dans la carte du chat, sous
// read_from["anforderungen.antwort_vor_ort"]. AUS : seulement le lien, comme avant.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { fuerDichKarte, ANTWORT_VOR_ORT_SCHALTER } from "../../modules/anforderungen/fuerDichAnsicht.js";
import { anforderungKarte } from "../../modules/chat/maKanaele/todoKarten.js";

const A = { id: "anf-1", typ: "aushang_lesebestaetigung", details: { text: "Hausordnung" }, faelligkeit: {} };
afterEach(() => _readFromFuerBank(null));

describe("FAUTE-A2-partiels-09 · « Gelesen & verstanden » sur place", () => {
  it("le nom de l'interrupteur", () => expect(ANTWORT_VOR_ORT_SCHALTER).toBe("anforderungen.antwort_vor_ort"));

  it("AUS : « Für dich » sans réponse sur place ; le chat ne fait que mener", () => {
    _readFromFuerBank({});
    expect(fuerDichKarte(A).vorOrt).toBe(null);
    expect(anforderungKarte(A).knoepfe.every((k) => !k.antwort)).toBe(true);
  });

  it("EIN : « Für dich » répond ja=true ; le chat a la réponse ET le lien", () => {
    _readFromFuerBank({ [ANTWORT_VOR_ORT_SCHALTER]: "an" });
    expect(fuerDichKarte(A).vorOrt).toEqual({ label: "Gelesen & verstanden", antwort: { ja: true } });
    const kn = anforderungKarte(A).knoepfe;
    expect(kn.find((k) => k.antwort)).toMatchObject({ label: "Gelesen & verstanden", antwort: { ja: true } });
    expect(kn.some((k) => !k.antwort)).toBe(true);
  });

  it("EIN ne touche pas les autres types", () => {
    _readFromFuerBank({ [ANTWORT_VOR_ORT_SCHALTER]: "an" });
    expect(fuerDichKarte({ ...A, typ: "ln_anfordern" }).vorOrt).toBe(null);
  });

  it("l'écran « Für dich » rend le bouton et répond avec la réponse de la carte", () => {
    const J = readFileSync(new URL("../../modules/anforderungen/components/MaFuerDich.jsx", import.meta.url), "utf8");
    expect(J).toContain('data-anker="fuer-dich-vor-ort"');
    expect(J).toContain("gesehen(k, k.vorOrt.antwort, \"Bestätigt\")");
  });
});
