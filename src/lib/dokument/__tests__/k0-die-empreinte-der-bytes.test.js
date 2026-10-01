// ============================================================
//  K0 · 30.09.2026 — concept Datencenter (clause 267), constat C6 :
//  « Aucune empreinte de contenu. La Prüfung passe `hash: dateiId` au
//  rapprochement ①. » Ce banc prouve que l'empreinte pèse les OCTETS, qu'elle
//  naît au dépôt (`saveFile`), qu'une valeur apportée par l'appelant n'est pas
//  crue, et que le verdict d'intégrité distingue ce qu'on sait de ce qu'on
//  ne sait pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../storage.js";
import { saveFile, getFile, dateiEmpreinte } from "../../files.js";
import { datenUrlBytes, sha256Hex, sha256VonDatenUrl, empreinteBeurteilen, EMPREINTE_STAENDE } from "../empreinte.js";

// SHA-256 de « abc », valeur publiée (FIPS 180-2, exemple B.1).
const ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
const ABC_B64 = "data:text/plain;base64,YWJj";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("les octets d'un data URL", () => {
  it("décode le base64 et le texte encodé pour l'URL", () => {
    expect([...datenUrlBytes("data:text/plain;base64,QUJD")]).toEqual([65, 66, 67]);
    expect([...datenUrlBytes("data:,ROH")]).toEqual([82, 79, 72]);
    expect([...datenUrlBytes("data:text/plain,%C3%A4")]).toEqual([0xc3, 0xa4]);
  });

  it("ce qui n'est pas un data URL n'a pas d'octets connus (jamais le hash du texte)", () => {
    expect(datenUrlBytes("abc")).toBe(null);
    expect(datenUrlBytes("")).toBe(null);
    expect(datenUrlBytes(null)).toBe(null);
    expect(datenUrlBytes("data:text/plain;base64,@@@")).toBe(null);
    expect(datenUrlBytes("data:,%E0%A4%A")).toBe(null);
  });
});

describe("le SHA-256", () => {
  it("rend la valeur publiée pour « abc » (témoin positif)", async () => {
    expect(await sha256Hex(new TextEncoder().encode("abc"))).toBe(ABC);
    expect(await sha256VonDatenUrl(ABC_B64)).toBe(ABC);
  });

  it("pèse le contenu, pas l'enveloppe : même octets sous deux types, même empreinte", async () => {
    expect(await sha256VonDatenUrl("data:application/pdf;base64,YWJj")).toBe(ABC);
    expect(await sha256VonDatenUrl("data:,abc")).toBe(ABC);
    expect(await sha256VonDatenUrl("data:,abd")).not.toBe(ABC);
  });

  it("rend null quand il ne peut pas peser honnêtement", async () => {
    expect(await sha256VonDatenUrl("pas un data url")).toBe(null);
    expect(await sha256Hex("abc")).toBe(null);
  });
});

describe("saveFile pose l'empreinte au dépôt", () => {
  it("le fichier enregistré porte le SHA-256 de ses octets", async () => {
    await saveFile("f-abc", { name: "abc.txt", type: "text/plain", data: ABC_B64 });
    const f = await getFile("f-abc");
    expect(f.sha256).toBe(ABC);
    expect(f.data).toBe(ABC_B64);
    expect(f.name).toBe("abc.txt");
  });

  it("une empreinte apportée par l'appelant n'est pas crue : elle est recalculée", async () => {
    await saveFile("f-faux", { name: "abc.txt", type: "text/plain", data: ABC_B64, sha256: "0".repeat(64) });
    expect((await getFile("f-faux")).sha256).toBe(ABC);
  });

  it("un contenu qu'on ne sait pas peser n'invente pas d'empreinte (le champ est absent)", async () => {
    await saveFile("f-roh", { name: "scan", type: "", data: "pas-un-data-url" });
    const f = await getFile("f-roh");
    expect(f.data).toBe("pas-un-data-url");
    expect("sha256" in f).toBe(false);
  });

  it("le reste de la porte est inchangé : un fichier vide est refusé", async () => {
    await expect(saveFile("vide", { name: "x", type: "", data: "" })).rejects.toThrow(/leer/i);
  });
});

describe("le verdict d'intégrité", () => {
  it("connaît ses six états", () => {
    expect(EMPREINTE_STAENDE).toEqual(["geprueft", "abweichend", "nachgerechnet", "datei_fehlt", "nicht_berechenbar", "nicht_lesbar"]);
  });

  it("geprueft : l'empreinte du dépôt égale celle d'aujourd'hui", async () => {
    await saveFile("f-1", { name: "a", type: "text/plain", data: ABC_B64 });
    expect(await dateiEmpreinte("f-1")).toEqual({ dateiId: "f-1", sha256: ABC, gespeichert: ABC, stand: "geprueft" });
  });

  it("abweichend : le contenu a changé depuis le dépôt", async () => {
    await saveFile("f-2", { name: "a", type: "text/plain", data: ABC_B64 });
    MEM["file:f-2"] = { ...MEM["file:f-2"], data: "data:,abd" };
    const r = await dateiEmpreinte("f-2");
    expect(r.stand).toBe("abweichend");
    expect(r.gespeichert).toBe(ABC);
    expect(r.sha256).not.toBe(ABC);
  });

  it("nachgerechnet : un fichier d'avant K0 n'a pas d'empreinte de dépôt, jamais « geprueft »", async () => {
    await sSet("file:alt", { name: "alt", type: "text/plain", data: ABC_B64 });
    expect(await dateiEmpreinte("alt")).toEqual({ dateiId: "alt", sha256: ABC, gespeichert: null, stand: "nachgerechnet" });
  });

  it("datei_fehlt et nicht_berechenbar se distinguent", async () => {
    expect((await dateiEmpreinte("nirgends")).stand).toBe("datei_fehlt");
    expect((await dateiEmpreinte("")).stand).toBe("datei_fehlt");
    expect((await empreinteBeurteilen({ data: "kein-data-url" })).stand).toBe("nicht_berechenbar");
  });
});
