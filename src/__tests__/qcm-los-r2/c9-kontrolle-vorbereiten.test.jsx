// ============================================================
//  QCM C9 · Inhaber 30.10.2026 — « Préparer les contrôles : QM et chef de projet »
//  a) « Nouveau droit pour EL, QM et chef de projet, écran QM comme écran métier ».
//  ROT AUF DER BASIS : kein Recht `sonder.kontrolle_vorbereiten`, das Écran
//  kennt nur « Dateien & Postfach » ; metierAnsicht("qm") = "postfach".
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { metierAnsicht, startAnsicht, darfSchreiben } from "../../lib/roles.js";
import KontrolleVorbereiten from "../../modules/projekte/components/KontrolleVorbereiten.jsx";

const SCHIRM = readFileSync(new URL("../../modules/phasec/PhaseCSchirme.jsx", import.meta.url), "utf8");
const week = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }], pers: [] }] };
const zeige = (p) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
  h(KontrolleVorbereiten, { week, bi: 0, startTag: 0, onVorbereiten: () => {}, ...p })));

describe("C9 · Kontrollen vorbereiten : neues Recht für EL, QM, Projektmanager", () => {
  it("das Recht steht im Katalog, Standard EL + QM + PL (+ master)", () => {
    expect([...standardRollen("sonder.kontrolle_vorbereiten")].sort()).toEqual(["einsatzleiter", "master", "projektmanager", "qm"]);
  });
  it("QM und PL schreiben « Dateien » nicht — das neue Recht ist ihr Weg", () => {
    for (const r of ["qm", "projektmanager"]) expect(darfSchreiben("dateien", r, null), r).toBe(false);
  });
  it("der Host fragt « Dateien ODER das neue Recht » — nichts wird entzogen", () => {
    expect(SCHIRM).toMatch(/const kannKontrolleVorbereiten = kannSchreiben \|\| \(!!drole && hatRecht\("sonder\.kontrolle_vorbereiten", drole\)\);/);
    expect(SCHIRM).toContain("darfVorbereiten={kannKontrolleVorbereiten}");
    expect(SCHIRM).toContain("onVorbereiten={kannKontrolleVorbereiten ? kontrolleVorbereitenGeste : undefined}");
  });
  it("das Écran : mit dem Recht der Knopf, ohne Dateien-Schreibrecht ; ohne Recht der benannte Grund", () => {
    const mit = zeige({ darfSchreiben: false, darfVorbereiten: true });
    expect(mit).toContain("kvb-vorbereiten");
    expect(mit).not.toContain("kvb-ohne-recht");
    const ohne = zeige({ darfSchreiben: false, darfVorbereiten: false });
    expect(ohne).not.toContain("kvb-vorbereiten");
    expect(ohne).toContain("Baustellenkontrolle vorbereiten");
  });
  it("écran QM comme écran métier : die Lage des QM führt zur QM-Übersicht", () => {
    expect(metierAnsicht("qm")).toBe("qmcockpit");
    expect(startAnsicht("qm"), "das Atterrissage bleibt die Lage").toBe("lage");
  });
});
