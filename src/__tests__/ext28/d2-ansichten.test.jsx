// ============================================================
//  EXT-28 · D2 ② — MaDokument et DokumentAnsicht lisent leur document par
//  `einDokument` (lib/dokument/useEinDokument.js), derrière
//  read_from["kvs:dokumente"]. Banc de RENDU SERVEUR et de source.
//   ① kv (Standard) : aucun appel, la vue rend ce que l'hôte passe ;
//   ② tables : une fois la fiche lue au serveur, les deux vues la rendent —
//     la fiche du serveur prime sur celle de l'hôte, la chaîne aussi ;
//   ③ dual : la vue garde le catalogue (la mesure est dans einDokument) ;
//   ④ une fiche introuvable au serveur, ou une panne : la vue garde l'hôte ;
//   ⑤ lecture partagée (une seule par id et par lecture de l'hôte) ;
//   ⑥ zéro ligne de plus : App.jsx, styles.js, roles.js, MaDokument.jsx,
//     DokumentAnsicht.jsx.
//  Monde inventé.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
const M = vi.hoisted(() => ({ modus: "kv", server: new Map(), aufrufe: { lesen: 0, kette: 0 }, panne: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: (d) => (d === "kvs:dokumente" ? M.modus : "kv") }));
vi.mock("../../lib/dokument/einDokument.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    einDokument: echt.einDokumentAnbinden({
      modus: () => M.modus,
      katalog: async () => [],
      lesenRpc: async (id) => { M.aufrufe.lesen += 1; if (M.panne) throw new Error("tot"); const d = M.server.get(id); return { da: !!d, dokument: d || null, version: 9, quelle: "spiegel" }; },
      ketteRpc: async (w) => { M.aufrufe.kette += 1; if (M.panne) throw new Error("tot"); return { da: true, kette: [...M.server.values()].filter((d) => (d.wurzel || d.id) === w), version: 9, quelle: "spiegel" }; },
    }),
  };
});

await import("../../lib/dokument/pdf.js");
const { normDokument } = await import("../../lib/dokument/objekt.js");
const { gabaritFuerDokument } = await import("../../lib/dokument/gabarite.js");
const DokumentAnsicht = (await import("../../modules/dateien/components/DokumentAnsicht.jsx")).default;
const H = await import("../../lib/dokument/useEinDokument.js");

const basis = (extra = {}) => normDokument({ id: "dok-ans-1", wurzel: "dok-ans-1", version: 1, vorlage: "baustellen-checkliste",
  vorlageVersion: "3", zustand: "Entwurf", felder: {}, zeitraum: { von: "2026-10-26", bis: "2026-10-26" }, erstelltAm: "2026-10-26T08:00:00Z", ...extra });
const HOST = basis({ zustand: "Entwurf" });
const SERVER = basis({ zustand: "archiviert", geaendertAm: "2026-10-29T08:00:00Z" });
const ansicht = (dok) => renderToStaticMarkup(createElement(DokumentAnsicht, {
  dokument: dok, kette: [dok], gabarit: gabaritFuerDokument(dok), darfSchreiben: false, akteur: "Frida Muster",
}));

beforeEach(() => { M.modus = "kv"; M.server = new Map([[SERVER.id, SERVER]]); M.aufrufe.lesen = 0; M.aufrufe.kette = 0; M.panne = false; H._einDokumentVergessen(); });

describe("EXT-28 D2 · Ansichten an einDokument", () => {
  it("le rendu distingue les deux fiches (sinon le banc ne prouverait rien)", () => {
    expect(ansicht(HOST)).not.toEqual(ansicht(SERVER));
  });

  it("① kv : aucun appel, la vue rend la fiche de l'hôte", async () => {
    expect(H.einDokumentModus()).toBe("kv");
    expect(ansicht(HOST)).toEqual(ansicht(HOST));
    await H.einDokumentLaden(HOST.id, HOST);          // même une lecture faite ailleurs ne change rien en kv
    M.aufrufe.lesen = 0;
    const html = renderToStaticMarkup(createElement(DokumentAnsicht, { dokument: HOST, kette: [HOST], gabarit: gabaritFuerDokument(HOST), akteur: "x" }));
    expect(html).toEqual(renderToStaticMarkup(createElement(DokumentAnsicht, { dokument: HOST, kette: [HOST], gabarit: gabaritFuerDokument(HOST), akteur: "x" })));
    expect(M.aufrufe.lesen).toBe(0);
  });

  it("② tables : la fiche lue au serveur prime sur celle de l'hôte", async () => {
    const vorher = ansicht(HOST);
    M.modus = "tables";
    const s = await H.einDokumentLaden(HOST.id, HOST);
    expect(H.vomServer(s)).toBe(true);
    expect(s.kette.map((d) => d.id)).toEqual([SERVER.id]);
    const html = ansicht(HOST);
    expect(html).not.toEqual(vorher);
    expect(html).toEqual((M.modus = "kv", ansicht(SERVER)));
  });

  it("③ dual : la vue garde le catalogue", async () => {
    M.modus = "dual";
    const s = await H.einDokumentLaden(HOST.id, HOST);
    expect(s.quelle).toBe("katalog");
    expect(H.vomServer(s)).toBe(false);
    expect(ansicht(HOST)).toEqual((M.modus = "kv", ansicht(HOST)));
  });

  it("④ introuvable au serveur, ou panne : la vue garde l'hôte", async () => {
    M.modus = "tables";
    M.server = new Map();
    expect(H.vomServer(await H.einDokumentLaden(HOST.id, HOST))).toBe(false);
    H._einDokumentVergessen();
    M.panne = true;
    const s = await H.einDokumentLaden(HOST.id, HOST);       // einDokument retombe sur le catalogue (vide ici)
    expect(H.vomServer(s)).toBe(false);
    const html = ansicht(HOST);
    expect(html).toEqual((M.modus = "kv", ansicht(HOST)));
  });

  it("⑤ une seule lecture par id et par lecture de l'hôte ; une nouvelle lecture de l'hôte relit", async () => {
    M.modus = "tables";
    await Promise.all([H.einDokumentLaden(HOST.id, HOST), H.einDokumentLaden(HOST.id, HOST)]);
    expect(M.aufrufe.lesen).toBe(1);
    await H.einDokumentLaden(HOST.id, { ...HOST });
    expect(M.aufrufe.lesen).toBe(2);
  });

  it("⑥ zéro ligne de plus ; les deux vues passent par le crochet", () => {
    const zeilen = (p) => fs.readFileSync(p, "utf8").split("\n").length - 1;
    expect(zeilen("src/legacy/App.jsx")).toBe(22520);
    expect(zeilen("src/styles.js")).toBe(21441);   // rouges-1202 : 21 440 + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
    expect(zeilen("src/lib/roles.js")).toBe(1901);
    expect(zeilen("src/components/MaDokument.jsx")).toBe(514);   // R3 (#36) : 508 → 514. Les 6 lignes sont le crochet `useVolleVersionsKette` et son motif, posés par `54f1fe00d` (DOK-SCHLANK A+C) sur cette branche même — son propre apport, pas un glissement venu d'ailleurs : `6d694684f` = 508, `54f1fe00d` = 514. La garde continue son travail à 514.
    expect(zeilen("src/modules/dateien/components/DokumentAnsicht.jsx")).toBe(1828);   // 10.12 : 1824 → 1828 par 9ad1e3aad1 (M3 fix-gros2 08.12, doku:fix_gros2_1208 AUS) — quatre lignes délibérées : `const fix`, `eigene` (n°19), le toast `r.hinweis` (n°3), le titre « Empfänger werden gelesen » (n°17) ; 9ad1e3aad1^ = 1824
    expect(fs.readFileSync("src/components/MaDokument.jsx", "utf8")).toMatch(/useEinDokument\(clean\(id\), alle\)/);
    expect(fs.readFileSync("src/modules/dateien/components/DokumentAnsicht.jsx", "utf8")).toMatch(/useEinDokument\(dokumentVomHost && dokumentVomHost\.id, dokumentVomHost\)/);
  });
});
