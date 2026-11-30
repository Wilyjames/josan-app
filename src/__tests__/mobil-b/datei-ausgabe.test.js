// ============================================================
//  MOBIL-B (30.11.2026) · P1?-b — LA PORTE DE SORTIE DES FICHIERS (src/lib/dateiAusgabe.js).
//
//  Sur un iPhone en PWA, `window.open` après un `await` (avec `noopener`, donc toujours `null`) était refusé
//  sans un mot, et `a.download` sur une URL de Blob est peu fiable. La porte : ① `navigator.share({ files })`
//  si `canShare`, ② sinon le lecteur intégré (PDF), ③ sinon `a.download`. Au bureau, rien ne change.
//  ROUGE sur ec1f65c688 : la porte n'existe pas (import en échec). VERT sur la pointe.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { geraet, fehler, sha256 } from "./_geraet.js";
import { dateiAusgeben, dateiLeserWirtSetzen, mobilGeraet, AUSGABE, linkAussenOeffnen, dateiSichern } from "../../lib/dateiAusgabe.js";

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a, 0x25, 0xe2, 0xe3]);
let spur = null; let weg = null;
afterEach(() => { if (spur) spur.zurueck(); spur = null; if (weg) weg(); weg = null; });

describe("① le téléphone qui sait partager : la fenêtre de partage, avec la pièce", () => {
  it("un PDF part au partage, sous son nom, avec ses octets ; aucun téléchargement, aucun onglet", async () => {
    spur = geraet({ mobil: true, teilen: true });
    expect(mobilGeraet()).toBe(true);
    const r = await dateiAusgeben({ bytes: PDF, type: "application/pdf", name: "Leistungsnachweis.pdf", titel: "LN" });
    expect(r).toBe(AUSGABE.GETEILT);
    expect(spur.geteilt).toHaveLength(1);
    const f = spur.geteilt[0].files[0];
    expect(f.name).toBe("Leistungsnachweis.pdf");
    expect(f.type).toBe("application/pdf");
    expect(await sha256(f)).toBe(await sha256(new Blob([PDF])));
    expect(spur.klicks).toEqual([]);
    expect(spur.geoeffnet).toEqual([]);
  });
  it("fermée par l'utilisateur (AbortError) : une réponse, rien d'autre ne s'ouvre", async () => {
    spur = geraet({ mobil: true, teilen: true, share: () => { throw fehler("AbortError"); } });
    expect(await dateiAusgeben({ text: "a;b", type: "text/csv", name: "x.csv" })).toBe(AUSGABE.ABGEBROCHEN);
    expect(spur.klicks).toEqual([]);
  });
});

describe("② le geste perdu pendant la fabrication (NotAllowedError) : le lecteur intégré, sinon le téléchargement", () => {
  it("un PDF va au lecteur de l'app (aucun onglet que la PWA bloquerait)", async () => {
    spur = geraet({ mobil: true, teilen: true, share: () => { throw fehler("NotAllowedError"); } });
    const recu = [];
    weg = dateiLeserWirtSetzen((e) => recu.push(e));
    expect(await dateiAusgeben({ bytes: PDF, type: "application/pdf", name: "Dossier.pdf" })).toBe(AUSGABE.GELESEN);
    expect(recu).toHaveLength(1);
    expect(recu[0].name).toBe("Dossier.pdf");
    expect(await sha256(recu[0].blob)).toBe(await sha256(new Blob([PDF])));
    expect(spur.geoeffnet).toEqual([]);
  });
  it("un fichier qui n'est pas un PDF (CSV) : le téléchargement d'hier", async () => {
    spur = geraet({ mobil: true, teilen: true, share: () => { throw fehler("NotAllowedError"); } });
    weg = dateiLeserWirtSetzen(() => { throw new Error("pas pour un CSV"); });
    expect(await dateiAusgeben({ text: "a;b\r\n", type: "text/csv", name: "Liste.csv" })).toBe(AUSGABE.GELADEN);
    expect(spur.klicks).toEqual([{ href: "blob:banc/1", download: "Liste.csv" }]);
  });
  it("un téléphone qui ne sait pas partager un fichier : le PDF au lecteur, sans `window.open`", async () => {
    spur = geraet({ mobil: true, teilen: false });
    const recu = [];
    weg = dateiLeserWirtSetzen((e) => recu.push(e));
    expect(await dateiAusgeben({ bytes: PDF, type: "application/pdf", name: "a.pdf", ansehen: true })).toBe(AUSGABE.GELESEN);
    expect(recu).toHaveLength(1);
    expect(spur.geoeffnet).toEqual([]);
  });
  it("sans lecteur monté : le téléchargement (jamais rien)", async () => {
    spur = geraet({ mobil: true, teilen: false });
    expect(await dateiAusgeben({ bytes: PDF, type: "application/pdf", name: "a.pdf" })).toBe(AUSGABE.GELADEN);
    expect(spur.klicks).toHaveLength(1);
  });
  it("le bouton « Sichern / Teilen » du lecteur : un nouveau geste — partage, sinon téléchargement", async () => {
    spur = geraet({ mobil: true, teilen: true });
    expect(await dateiSichern(new Blob([PDF], { type: "application/pdf" }), "a.pdf")).toBe(AUSGABE.GETEILT);
    spur.zurueck();
    spur = geraet({ mobil: true, teilen: false });
    expect(await dateiSichern(new Blob([PDF], { type: "application/pdf" }), "a.pdf")).toBe(AUSGABE.GELADEN);
  });
});

describe("③ le bureau ne change pas", () => {
  it("le téléchargement part SYNCHRONEMENT, dans l'appel même ; jamais de partage", () => {
    spur = geraet({ mobil: false, teilen: true });
    expect(mobilGeraet()).toBe(false);
    const p = dateiAusgeben({ text: "x", type: "text/csv", name: "DATEV_Lohn_2026-11.csv" });
    expect(spur.klicks).toEqual([{ href: "blob:banc/1", download: "DATEV_Lohn_2026-11.csv" }]);
    expect(spur.geteilt).toEqual([]);
    return p.then((r) => expect(r).toBe(AUSGABE.GELADEN));
  });
  it("un PDF « à voir » : l'onglet d'hier ; bloqué, le lecteur intégré (plus de `noopener` qui rend toujours null)", async () => {
    spur = geraet({ mobil: false, open: () => ({ opener: {} }) });
    expect(await dateiAusgeben({ bytes: PDF, type: "application/pdf", name: "b.pdf", ansehen: true })).toBe(AUSGABE.GEOEFFNET);
    expect(spur.geoeffnet[0].ziel).toBe("_blank");
    spur.zurueck();
    spur = geraet({ mobil: false, open: () => null });
    const recu = [];
    weg = dateiLeserWirtSetzen((e) => recu.push(e));
    expect(await dateiAusgeben({ bytes: PDF, type: "application/pdf", name: "b.pdf", ansehen: true })).toBe(AUSGABE.GELESEN);
    expect(recu).toHaveLength(1);
  });
  it("un lien externe : l'onglet ; refusé, la page suit le lien (jamais un geste sans effet)", () => {
    spur = geraet({ mobil: true, open: () => null });
    expect(linkAussenOeffnen("https://example.org/")).toBe(true);
    expect(spur.geoeffnet.map((x) => x.ziel)).toEqual(["_blank", "assign"]);
  });
});

// MOBIL-B-FIX (relecture 30.11) — le portable Windows TACTILE est un poste de bureau. Rouge sur a4f7209741 : le seul
// `(pointer: coarse)` suffisait, et Chrome/Edge sous Windows savent partager un fichier — DATEV partait à la boîte de
// partage de Windows (asynchrone, sans « Enregistrer ») au lieu du téléchargement.
describe("③bis le poste de bureau tactile garde son téléchargement", () => {
  const poste = (ua, { coarse, fein, touch = 10 }) => {
    spur = geraet({ mobil: false, teilen: true });
    globalThis.navigator.userAgent = ua; globalThis.navigator.maxTouchPoints = touch;
    globalThis.window.matchMedia = (q) => ({ matches: /any-pointer:\s*fine/.test(q) ? fein : /pointer:\s*coarse/.test(q) ? coarse : false });
  };
  const WIN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
  for (const [titel, ua, mm] of [
    ["portable Windows à écran tactile (pavé tactile présent)", WIN, { coarse: true, fein: true }],
    ["Surface sans clavier, mode tablette (aucun pointeur fin)", WIN, { coarse: true, fein: false }],
    ["Chromebook tactile", "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36", { coarse: true, fein: false }],
  ]) {
    it(titel + " : téléchargement synchrone, aucun partage", async () => {
      poste(ua, mm);
      expect(mobilGeraet()).toBe(false);
      const p = dateiAusgeben({ text: "x", type: "text/csv", name: "DATEV_Lohn_2026-11.csv" });
      expect(spur.klicks).toEqual([{ href: "blob:banc/1", download: "DATEV_Lohn_2026-11.csv" }]);
      expect(spur.geteilt).toEqual([]);
      expect(await p).toBe(AUSGABE.GELADEN);
    });
  }
  it("un téléphone au navigateur inconnu (pointeur grossier, aucun pointeur fin) reste un téléphone", () => {
    poste("Mozilla/5.0 (Mobile; rv:48.0) Gecko/48.0 Firefox/48.0 KAIOS/2.5", { coarse: true, fein: false, touch: 5 });
    expect(mobilGeraet()).toBe(true);
  });
});
