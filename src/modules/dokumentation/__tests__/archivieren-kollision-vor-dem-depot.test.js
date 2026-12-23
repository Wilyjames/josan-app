// ============================================================
//  LAUF 4 · D3 — LA COLLISION SE DIT AVANT LE DÉPÔT.
//
//  LE FAIT (banc LAUF 4, STALE VERSION/CAS, 06.12) : `monatArchivieren`
//  refusé (« Daten wurden zwischenzeitlich geändert », collision du registre
//  `state:dokumentationen`) laissait pourtant des lignes neuves dans
//  `state:fileindex` ; `erstellen` et `senden` sous collision, une pièce de
//  plus (fileindex 59 au lieu de 58). Même cause pour les trois : la porte
//  commune `archivieren` déposait le PDF AVANT de relire le carnet, et le
//  refus ne venait qu'après, dans la file.
//
//  LE CORRECTIF. Le carnet est RELU juste avant le dépôt, avec la même règle
//  que la file (`archivEintragEinfuegen`) : une collision déjà là refuse SANS
//  rien déposer ; une pièce déjà rangée ailleurs sous la même empreinte est
//  rendue (neu:false) sans dépôt. La file garde sa garde pour ce qui arrive
//  PENDANT le dépôt (archivieren-kein-dateientfernen ①②).
//
//  AUCUN RETRAIT : rien n'est retiré, ni fichier ni ligne de fileindex ; un
//  orphelin d'avant reste au magasin et à l'index (⑤).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { KOLLISION_MELDUNG } from "../../../lib/storage.js";
import { normArchiv, archivEintragBauen } from "../archiv.js";
import { ABTEILUNGEN } from "../logic.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
// Le dessin du PDF n'est pas l'objet : une pièce d'octets fixes, pour que
// chaque archive dépose vraiment (sinon « Pièce nicht abgelegt » masquerait tout).
vi.mock("../../../lib/export/pdf.js", () => ({
  pdfDatenUrl: async (d) => ({ name: (d && d.dateiname) || "doku.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" }),
  pdfBytes: async () => new Uint8Array([37, 80, 68, 70]),
}));
await import("../repository.js");
await import("../../../lib/files.js");
await import("../../../lib/fileindex.js");
vi.resetModules();

const CARNET = "state:dokumentationen";
const INDEX = "state:fileindex";
const JETZT = new Date("2026-12-06T08:00:00.000Z");
const SPANNE = { art: "monat", schluessel: "2026-11", label: "November 2026" };
const stueck = (titel) => ({
  dok: { titel, meta: [["Nummer", "vorläufig"]], dateiname: titel + ".pdf",
    bloecke: [{ typ: "abschnitt", ebene: 1, titel: "Inhalt" }, { typ: "tabelle", zeilen: [["Anna", "40"]] }] },
  datei: { name: titel + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" },
});

function welt() {
  const tisch = new Map(); const lager = new Map();
  // `nachLesen(key)` : ce qu'un AUTRE appareil écrit juste après qu'une
  // lecture du carnet est partie (la réponse porte l'état d'avant).
  const zustand = { nachLesen: null };
  const geloescht = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        const r = tisch.get(key);
        const antwort = r ? { value: r.value, version: r.version, da: true } : null;
        if (zustand.nachLesen) zustand.nachLesen(key);
        return antwort;
      },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da && (!r || r.version !== erwartung.v)) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: (r ? r.version : 0) + 1 });
        return { version: (r ? r.version : 0) + 1 };
      },
      async delete(key) { geloescht.push(key); tisch.delete(key); },
      subscribe() { return () => {}; },
    },
  });
  const lies = (key) => { const r = tisch.get(key); return r && r.value != null ? JSON.parse(r.value) : null; };
  return {
    tisch, zustand, lies, geloescht,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    andererSchreibt: (key, wert) => { const r = tisch.get(key); tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1 }); },
    dateien: () => [...tisch.keys()].filter((k) => k.startsWith("file:") && lies(k) != null),
    index: () => lies(INDEX) || [],
  };
}
/** Ce qu'un autre appareil a rangé : une pièce « Fremd » par service, chacune
 *  tirant le compteur de son service — toute première archive d'ici collisionne. */
const fremdFuer = (ids) => ids.reduce((acc, abteilungId) =>
  archivEintragBauen(acc, { abteilungId, art: SPANNE.art, schluessel: SPANNE.schluessel, fokus: "Fremd",
    dok: stueck("Fremd " + abteilungId).dok, jetzt: JETZT }).archiv, normArchiv(null));
/** Arme la collision : à la PREMIÈRE lecture du carnet, l'autre appareil écrit. */
const kollisionNachErsterLesung = (U, ids) => {
  let fois = 0;
  U.zustand.nachLesen = (key) => { if (key === CARNET && !fois++) U.andererSchreibt(CARNET, fremdFuer(ids)); };
};

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("D3 · collision du carnet : refus ET fileindex inchangé", () => {
  it("① archivieren : la collision est déjà là au moment du dépôt → refus, aucun fichier, aucune ligne de fileindex", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    kollisionNachErsterLesung(U, ["verwaltung"]);
    await expect(doku.archivieren({ abteilungId: "verwaltung", spanne: SPANNE, ...stueck("Personalbuch November 2026"),
      akteur: "Chefin", drole: "chefin", jetzt: JETZT }))
      .rejects.toMatchObject({ kollision: true, message: KOLLISION_MELDUNG, grund: "zaehler:2026|VW" });
    expect(U.index(), "fileindex inchangé").toEqual([]);
    expect(U.dateien(), "aucun fichier déposé").toEqual([]);
    expect(U.geloescht).toEqual([]);
  });

  it("② erstellen sous collision : archivFehler dit, fileindex inchangé", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    kollisionNachErsterLesung(U, ["verwaltung"]);
    const vorbereitet = { dok: stueck("Personalbuch November 2026").dok, abteilung: { id: "verwaltung", label: "Verwaltung" },
      spanne: SPANNE, stand: "vorlaeufig", eintraege: [], ausArchiv: 0, abschnitte: [], varianten: {} };
    const r = await doku.erstellen({ abteilungId: "verwaltung", vorbereitet, akteur: "Chefin", drole: "chefin", jetzt: JETZT });
    expect(r.archivFehler).toBe(KOLLISION_MELDUNG);
    expect(U.index(), "fileindex inchangé").toEqual([]);
    expect(U.dateien()).toEqual([]);
  });

  it("③ senden sous collision : l'envoi part avec SON seul fichier (+1, pas +2)", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    kollisionNachErsterLesung(U, ["verwaltung"]);
    const s = stueck("Personalbuch November 2026");
    const r = await doku.senden({ abteilungId: "verwaltung", spanne: SPANNE, an: "chefin", datei: s.datei, dok: s.dok,
      akteur: "Chefin", drole: "chefin", variante: "", clientRequestId: "d3-senden-1" });
    expect(r.archivFehler).toBe(KOLLISION_MELDUNG);
    expect(U.index().length, "une seule pièce : celle de l'envoi").toBe(1);
    expect(U.dateien()).toEqual(["file:" + r.dateiId]);
  });

  it("③b senden sans serveur : la pièce est déposée, l'envoi rend le motif de la cloche, et le Verlauf le porte", async () => {   // A5 (23.12.2026)
    const U = welt(); U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js"), { notificationsRepository: N } = await import("../../notifications/repository.js");
    const s = stueck("Personalbuch November 2026"), sende = vi.spyOn(N, "sende").mockRejectedValue(new Error("Keine Verbindung zum Server: Die Meldung wurde nicht gesendet."));
    try { const r = await doku.senden({ abteilungId: "verwaltung", spanne: SPANNE, an: "chefin", datei: s.datei, dok: s.dok, akteur: "Chefin", drole: "chefin", variante: "", clientRequestId: "d3-senden-2" });
      expect(r.meldung).toBe(null); expect(r.meldungFehler).toMatch(/nicht gesendet/); expect(U.dateien()).toContain("file:" + r.dateiId); } finally { sende.mockRestore(); }
    const ui = (await import("node:fs")).readFileSync("src/modules/dokumentation/components/DokumentationBereich.jsx", "utf8"); expect(ui).toContain("if (res.meldungFehler) sagen("); expect(ui).toContain("if (!res.meldungFehler) setVorschau(");
  });

  it("④ monatArchivieren sous collision : l'Abteilung refusée est nommée, et aucune ligne de fileindex n'est sans pièce au carnet", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    kollisionNachErsterLesung(U, ABTEILUNGEN.map((a) => a.id));
    const r = await doku.monatArchivieren({ monat: "2026-11", akteur: "Proprietaire", drole: "master", jetzt: JETZT });
    expect(r.fehler.map((f) => f.fehler), "le refus est nommé").toContain(KOLLISION_MELDUNG);
    const benannt = new Set((U.lies(CARNET).eintraege || []).map((e) => e.dateiId).filter(Boolean));
    const { fileindexIds } = await import("../../../lib/fileindex.js");
    const ohnePiece = fileindexIds(U.index()).filter((id) => !benannt.has(id));
    expect(ohnePiece, "aucun dépôt du refusé au fileindex").toEqual([]);
    expect(U.geloescht).toEqual([]);
  }, 180000);

  it("⑤ l'orphelin d'avant reste : ni sa ligne ni son fichier ne bougent, fileindexZeilenPruefen le compte toujours", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    U.saeen("file:doku-alt", { name: "alt.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" });
    U.saeen(INDEX, [{ id: "doku-alt", name: "alt.pdf" }]);
    const { dokumentationRepository: doku } = await import("../repository.js");
    kollisionNachErsterLesung(U, ["verwaltung"]);
    await expect(doku.archivieren({ abteilungId: "verwaltung", spanne: SPANNE, ...stueck("Personalbuch November 2026"),
      akteur: "Chefin", drole: "chefin", jetzt: JETZT })).rejects.toMatchObject({ kollision: true });
    expect(U.index()).toEqual([{ id: "doku-alt", name: "alt.pdf" }]);
    expect(U.dateien()).toEqual(["file:doku-alt"]);
    const { fileindexZeilenPruefen, verwaisteDateien } = await import("../../../lib/fileindex.js");
    const p = await fileindexZeilenPruefen();
    expect(p.geprueft).toBe(1);
    expect(p.zeilen).toBe(1);
    // l'orphelin (aucune pièce du carnet ne le nomme) se constate toujours
    expect(verwaisteDateien(U.index(), []).verwaist).toEqual(["doku-alt"]);
  });
});
