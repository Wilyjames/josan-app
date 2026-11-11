// ============================================================
//  11.11.2026 · RÉGRESSION DU WAGON 3 — « QR-CODE NEU/ÄNDERN » NE FAISAIT
//  PLUS RIEN, SANS LE DIRE.
//  LE FAIT : la garde PR-verw-c-01 / P024-05 (`repository.js:804`) refuse une
//  fiche d'article périmée et, quand le magasin porte déjà exactement la
//  saisie, rend l'existant sans écrire (le double clic). Les deux gestes du
//  QR — « QR-Code neu » (`MaterialVerfolgung.jsx:1755`) et « QR-Code ändern »
//  (`MaterialQrCodes.jsx:63`) — recopient la fiche LUE entière
//  (`{ ...artikel }`, donc avec son empreinte `_fp`) et ne changent AUCUN
//  champ du formulaire : la garde voyait « gleich » et rendait l'article tel
//  quel. L'écran annonçait le nouveau code, l'étiquette gardait l'ancien.
//  LA RÈGLE : un geste de QR (`qrNeu === true`) n'est pas une écriture de
//  formulaire — la garde de péremption ne le juge pas ; c'est
//  `qrNeuErzeugen` qui décide (et qui a sa propre garde, `qrErsetzt`, contre
//  une étiquette périmée).
//  ROUGE sur 9146b55df2 (wagon 3) · VERT avec `artikel.qrNeu !== true` dans
//  la garde. Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { matArtikelCode, matQrKennung } from "../logic.js";

let ID = "";
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Lagerist A", rolle: "Materialwirtschaft" });
  MEM[MATERIAL_KEY] = { inventar: [], bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
  // L'article est POSÉ PAR LA PORTE (le chemin de l'écran) : sa fiche au magasin
  // porte donc déjà les champs dérivés (`gruppe`, `lager`, `qrAnzahl`…) et sa
  // relecture revient à l'identique — c'est l'état où la garde dit « gleich ».
  const a = await materialRepository.inventarSpeichern({ name: "Leitkegel", kategorie: "absperrung", einheit: "St\u00fcck", bestand: 10, mindest: 2, preis: 12.5, rolle: "material" });
  ID = a.id;
  MEM[MATERIAL_KEY] = { ...MEM[MATERIAL_KEY], audit: [] };
});
// Le chemin r\u00e9el de l'\u00e9cran : la fiche vient de `mat.inventar`, c.-\u00e0-d. de `uebersicht()`.
const lesen = async () => (await materialRepository.uebersicht()).inventar.find((a) => a.id === ID);
const stand = () => MEM[MATERIAL_KEY].inventar.find((a) => a.id === ID);

describe("QR-Code neu/ändern depuis la fiche lue (empreinte `_fp` au formulaire)", () => {
  it("la fiche lue porte une empreinte ET revient \u00e0 l'identique (sans quoi le banc ne prouverait rien)", async () => {
    const lu = await lesen();
    expect(lu._fp).toBeTruthy();
    // La garde de p\u00e9remption dirait « gleich » sur ce renvoi : c'est l\u00e0 que le
    // geste du QR se faisait court-circuiter.
    await expect(materialRepository.inventarSpeichern({ ...lu, rolle: "material" })).resolves.toMatchObject({ id: ID });
    expect(MEM[MATERIAL_KEY].audit.filter((e) => e && e.aktion === "material_qr_neu")).toHaveLength(0);
  });

  it("« QR-Code neu » (MaterialVerfolgung) change le code de l'étiquette", async () => {
    const artikel = await lesen();
    const codeVorher = matArtikelCode(artikel);
    const neu = await materialRepository.inventarSpeichern({ ...artikel, rolle: "material", qrNeu: true, qrErsetzt: matQrKennung(artikel) });
    expect(matArtikelCode(neu)).not.toBe(codeVorher);
    expect(matQrKennung(neu)).toMatch(/^[A-Z0-9]{6}$/);
    expect(matArtikelCode(stand())).toBe(matArtikelCode(neu));
  });

  it("« QR-Code ändern » (MaterialQrCodes, code choisi à la main) pose le code demandé", async () => {
    const artikel = await lesen();
    const neu = await materialRepository.inventarSpeichern({ ...artikel, rolle: "material", qrNeu: true, qrErsetzt: matQrKennung(artikel), qrWunsch: "ABC234" });
    expect(matQrKennung(neu)).toBe("ABC234");
    expect(matArtikelCode(stand())).toBe("M-ABC234");
  });

  it("l'ancien code est rangé dans `qrKennungAlt` et ne revient pas", async () => {
    const un = await materialRepository.inventarSpeichern({ ...(await lesen()), rolle: "material", qrNeu: true, qrErsetzt: "" });
    const deux = await materialRepository.inventarSpeichern({ ...(await lesen()), rolle: "material", qrNeu: true, qrErsetzt: matQrKennung(un) });
    expect(matQrKennung(deux)).not.toBe(matQrKennung(un));
    expect(stand().qrKennungAlt).toContain(matQrKennung(un));
  });

  it("le geste laisse une trace d'audit `material_qr_neu` (ancien code → nouveau)", async () => {
    const artikel = await lesen();
    const codeVorher = matArtikelCode(artikel);
    const neu = await materialRepository.inventarSpeichern({ ...artikel, rolle: "material", qrNeu: true, qrErsetzt: matQrKennung(artikel) });
    const spur = MEM[MATERIAL_KEY].audit.filter((e) => e && e.aktion === "material_qr_neu");
    expect(spur).toHaveLength(1);
    expect(spur[0]).toMatchObject({ artikelId: ID, vorher: { code: codeVorher }, nachher: { code: matArtikelCode(neu) } });
  });

  it("l'empreinte de lecture n'est pas persistée par le geste", async () => {
    await materialRepository.inventarSpeichern({ ...(await lesen()), rolle: "material", qrNeu: true, qrErsetzt: "" });
    expect(JSON.stringify(await sGet(MATERIAL_KEY, null))).not.toContain("_fp");
  });
});

describe("la garde de péremption reste entière (PR-verw-c-01 non défaite)", () => {
  it("une fiche de formulaire périmée est toujours refusée", async () => {
    const formA = { ...(await lesen()) };
    await materialRepository.inventarSpeichern({ ...(await lesen()), bestand: 25, rolle: "material" });
    await expect(materialRepository.inventarSpeichern({ ...formA, notiz: "Regal 3", rolle: "material" })).rejects.toThrow(/inzwischen geändert — bitte neu öffnen/);
    expect(stand().bestand).toBe(25);
  });

  it("une étiquette périmée (`qrErsetzt` qui n'est plus la Kennung en vigueur) ne tire pas de code : la garde de `qrNeuErzeugen` tient", async () => {
    const un = await materialRepository.inventarSpeichern({ ...(await lesen()), rolle: "material", qrNeu: true, qrErsetzt: "" });
    const encore = await materialRepository.inventarSpeichern({ ...(await lesen()), rolle: "material", qrNeu: true, qrErsetzt: "ZZZZZZ" });
    expect(matQrKennung(encore)).toBe(matQrKennung(un));
    expect(MEM[MATERIAL_KEY].audit.filter((e) => e && e.aktion === "material_qr_neu")).toHaveLength(1);
  });

  it("un geste de QR n'écrit pas les champs du formulaire au passage", async () => {
    const artikel = await lesen();
    await materialRepository.inventarSpeichern({ ...artikel, bestand: 999, notiz: "nicht speichern", rolle: "material", qrNeu: true, qrErsetzt: matQrKennung(artikel) });
    expect(stand()).toMatchObject({ bestand: 10, notiz: null });
  });
});
