// ============================================================
//  11.11.2026 · MOD-DATEIEN — AUDIT DU DOMAINE `dateien`.
//  Un banc de COMPORTEMENT par faute corrigée ; chacun était rouge sur la
//  tête du train 27+28 (f5d1a3d6f2). Mondes inventés, aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import BaustellenPostfach from "../components/BaustellenPostfach.jsx";
import { zielBefund, postfachBaustellen } from "../logic.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY, FOTOS_PAPIERKORB_KEY, FOTOS_QK } from "../repository.js";

// Les mondes de ce banc sont écrits en heure de BERLIN (« 22:00Z = minuit à Berlin », `monday` stocké comme le fait
// packWeek depuis un appareil allemand) : le fuseau est épinglé ici, au chargement, comme dans les autres bancs datés —
// sans lui, la machine en UTC lisait le lundi comme un dimanche et le banc rougissait sans faute du code.
process.env.TZ = "Europe/Berlin";

const WOCHE = { tag: "03.08-09.08.26", monday: "2026-08-02T22:00:00.000Z",
  blocks: [{ addr: "Gleis 4", titles: Array(7).fill("Nordbogen"), days: [{ uhrzeit: "07:00-15:00", anr: "A-100" }, { uhrzeit: "07:00-15:00", anr: "A-100" }], pers: [], mat: [] }] };
const KEY = `${WOCHE.tag}|0`;

describe("④ une entrée vide dans le plan ou le dossier ne blanchit pas l'écran", () => {
  const client = (fotos) => { const c = new QueryClient(); if (fotos) c.setQueryData(FOTOS_QK, fotos); return c; };
  const zeige = (weeks, fotos = null) => renderToStaticMarkup(h(QueryClientProvider, { client: client(fotos) },
    h(BaustellenPostfach, { data: { weeks, stammdaten: {} }, lnState: {}, drole: "master", updateWeek: () => {}, toast: () => {} })));

  it("le ciblage tolère une semaine vide et un bloc vide, comme la liste des dossiers", () => {
    const weeks = [null, { ...WOCHE, blocks: [null, WOCHE.blocks[0]] }];
    expect(postfachBaustellen(weeks).map((b) => b.key)).toEqual([`${WOCHE.tag}|1`]);
    const b = zielBefund(weeks, { name: "Nordbogen", vonISO: "2026-08-03", bisISO: "2026-08-09" });
    expect(b.ziele.map((z) => z.key)).toEqual([`${WOCHE.tag}|1`]);
    expect(b.ziele[0].tage).toEqual([0, 1]);
  });
  it("le dossier s'ouvre, panneau « Dokument hinzufügen » compris, avec une semaine vide dans le plan", () => {
    const html = zeige([null, WOCHE]);
    expect(html).toContain("Nordbogen");
    expect(html).toContain("DOKUMENT HINZUFÜGEN");
  });
  it("une photo vide dans la liste du Kasten n'empêche ni l'affichage ni le retrait des autres", async () => {
    const liste = [null, { id: "foto-a", fileId: "fa", name: "Gleis.jpg", von: "Carla Testmann", ts: "2026-08-03T08:00:00.000Z" }];
    const html = zeige([WOCHE], { [KEY]: liste });
    expect(html).toContain("bau-postfach.foto.foto-a");
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    MEM[BAUSTELLENFOTOS_KEY] = { [KEY]: liste };
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "fa", name: "Gleis-neu.jpg", von: "Carla Testmann" });
    expect(MEM[BAUSTELLENFOTOS_KEY][KEY].filter(Boolean).map((f) => f.name)).toEqual(["Gleis-neu.jpg"]);
    await dateienRepository.fotoLoeschen(KEY, "foto-a", "Carla Testmann", "", "falscher Kasten");
    expect(MEM[BAUSTELLENFOTOS_KEY][KEY].filter(Boolean)).toEqual([]);
    expect(MEM[FOTOS_PAPIERKORB_KEY].map((f) => f.id), "et la pièce est à la corbeille").toEqual(["foto-a"]);
  });
});
