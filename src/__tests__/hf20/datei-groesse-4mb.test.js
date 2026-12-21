// ============================================================
//  17.11.2026 · HF20 — hotfix propriétaire (13:16Z) : « à l'upload, l'app refuse les LN plus grands que 2,5 Mo ;
//  augmente légèrement la taille acceptable ». Décision M6 : ~4 Mo de fichier (data-URL ≤ 5 500 000 caractères),
//  derrière la clé NEUVE datei:groesse_4mb = "an" (AUS : la borne d'hier, 3 400 000, et son message).
//  La borne de prepFile est la porte de TOUS les dépôts (LN papier, pièces, photos déjà compressées).
//  Les Sprachnachrichten et la Projektierung gardent la borne d'hier (module feuille dateiGrenze.js, inchangé).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { prepFile, dateiDataUrlMax, dateiZuGrossText, DATEI_DATA_URL_MAX, DATEI_GROESSE_4MB_SCHALTER } from "../../lib/files.js";
import { DATEI_DATA_URL_MAX as BLATT, DATEI_DATA_URL_MAX_4MB } from "../../lib/dateiGrenze.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { AUDIO_MAX_TEXT } from "../../modules/dispoteam/audio/vertrag.js";

const KOPF = "data:application/pdf;base64,".length;
/** Un « PDF » dont la data-URL fait exactement `zeichen` caractères (base64 : 4 caractères par 3 octets). */
const pdf = (zeichen) => new File([new Uint8Array(((zeichen - KOPF) / 4) * 3)], "ln.pdf", { type: "application/pdf" });
const an = () => _readFromFuerBank({ [DATEI_GROESSE_4MB_SCHALTER]: "an" });
const aus = () => _readFromFuerBank({});

beforeEach(() => {
  globalThis.FileReader = class { readAsDataURL(b) { b.arrayBuffer().then((buf) => { this.result = "data:" + b.type + ";base64," + globalThis.Buffer.from(buf).toString("base64"); this.onload(); }, (e) => this.onerror(e)); } };
});
afterEach(() => { delete globalThis.FileReader; aus(); });

describe("HF20 · la taille acceptée à l'upload", () => {
  it("les deux bornes : 3 400 000 (hier) et 5 500 000 (~4 Mo de fichier) ; la clé", () => {
    expect(BLATT).toBe(3400000); expect(DATEI_DATA_URL_MAX).toBe(3400000);
    expect(DATEI_DATA_URL_MAX_4MB).toBe(5500000);
    expect(Math.floor(((DATEI_DATA_URL_MAX_4MB - KOPF) / 4) * 3)).toBeGreaterThan(4000000);   // plus de 4 Mo d'octets
    expect(DATEI_GROESSE_4MB_SCHALTER).toBe("datei:groesse_4mb");
  });
  it("clé éteinte (défaut) : la borne et le message d'hier, à l'identique", async () => {
    aus();
    expect(dateiDataUrlMax()).toBe(3400000); expect(dateiZuGrossText()).toBe("Datei zu groß (max. ~2,5 MB)");
    expect((await prepFile(pdf(3400000))).data.length).toBe(3400000);
    await expect(prepFile(pdf(3400004))).rejects.toThrow("Datei zu groß (max. ~2,5 MB)");
  });
  it("clé allumée : un LN de 3 Mo et un de 4 Mo passent ; au-delà de 5 500 000 caractères, refus avec le message à jour", async () => {
    an();
    expect(dateiDataUrlMax()).toBe(5500000); expect(dateiZuGrossText()).toBe("Datei zu groß (max. ~4 MB)");
    expect((await prepFile(pdf(3400004))).data.length).toBe(3400004);   // refusé hier
    const vier = await prepFile(new File([new Uint8Array(4000000)], "ln-4mb.pdf", { type: "application/pdf" }));
    expect(vier.type).toBe("application/pdf"); expect(vier.data.length).toBeLessThanOrEqual(5500000);
    expect((await prepFile(pdf(5500000))).data.length).toBe(5500000);
    await expect(prepFile(pdf(5500004))).rejects.toThrow("Datei zu groß (max. ~4 MB)");
  });
  it("une valeur autre que \"an\" laisse la borne d'hier", () => {
    for (const w of ["ein", "aus", "", "true", null]) { _readFromFuerBank({ [DATEI_GROESSE_4MB_SCHALTER]: w }); expect(dateiDataUrlMax(), String(w)).toBe(3400000); }
  });
  it("ce qui ne bouge pas : Sprachnachrichten et Projektierung restent sur la borne d'hier ; le module feuille n'importe rien", () => {
    an();
    expect(AUDIO_MAX_TEXT).toBe("Sprachnachricht zu groß (max. 2,5 MB)");
    const S = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
    expect(S("lib/dateiGrenze.js")).not.toMatch(/^\s*import\s/m);
    expect(S("modules/projektierung/ablage.js")).toContain("datenUrl.length > DATEI_DATA_URL_MAX)");
    expect(S("lib/files.js")).toContain("if(data.length>dateiDataUrlMax())throw new Error(dateiZuGrossText());");
    expect(readFileSync(new URL("../../../docs/schalter/datei-groesse-4mb.md", import.meta.url), "utf8")).toContain("datei:groesse_4mb");
  });
});

describe("HF20 · le sous-titre de « LOHNABRECHNUNG HOCHLADEN » dit la borne en vigueur", () => {
  const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
  const ZEILE = APP.split("\n").find((z) => z.includes('t="LOHNABRECHNUNG HOCHLADEN"'));
  it("clé éteinte : le texte d'hier reste l'attribut, à l'identique", () => {
    expect(ZEILE).toContain('sub="PDF oder Foto (max. ~2,5 MB). Der Mitarbeiter sieht sie sofort in seinem Profil."');
  });
  it("clé allumée : « max. ~4 MB », posé seulement quand la borne de prepFile est la grande", () => {
    expect(ZEILE).toContain('{...(dateiDataUrlMax()>DATEI_DATA_URL_MAX?{sub:"PDF oder Foto (max. ~4 MB). Der Mitarbeiter sieht sie sofort in seinem Profil."}:{})}');
    expect(APP).toMatch(/import \{[^}]*\bdateiDataUrlMax, DATEI_DATA_URL_MAX \} from "\.\.\/lib\/files\.js";/);
    aus(); expect(dateiDataUrlMax() > DATEI_DATA_URL_MAX).toBe(false);
    an(); expect(dateiDataUrlMax() > DATEI_DATA_URL_MAX).toBe(true);
  });
});
