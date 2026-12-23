// C2-ROLLEN16 · 23.12.2026 — drei Gesten, die angeboten und dann abgelehnt wurden: LN anfordern (QM), Matrix füllen (LN-Management),
//  Audit-Probe ins Radar legen (Einsatzleiter). Erfundene Daten.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server"; import { createElement as h } from "react";
import { DROLE_ZU_ROLLE, setRechteKatalog, setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { radarAblegen } from "../../smart/radarRepository.js";
import { boxKarte } from "../components/BoxKarte.jsx";
import GeoLauf from "../../einsatzsteuerung/components/GeoLauf.jsx";
import { distanzRepository } from "../../einsatzsteuerung/repository.js";
import { fehlendeStrecken } from "../../einsatzsteuerung/logic.js";
import { reOhneLnText } from "../rechnungLnPflicht.js";
import { SCHREIB_BEREICHE } from "../../../lib/roles.js";

const setzen = (o) => setRechteZeilen(Object.entries(o).flatMap(([permission, r]) => r.map((d) => ({ rolle: DROLE_ZU_ROLLE[d], permission }))));
beforeEach(() => { setRechteKatalog(null); setVerlaufAkteur(null);
  setzen({ "sonder.smart_radar": ["qm", "chefin"], "schreiben.ln_anforderung": ["lnb", "teamleiter"], "schreiben.plan": ["einsatzleiter"], "schreiben.dateien": ["lnb"] }); });
afterEach(() => { setRechteZeilen(null); setVerlaufAkteur(null); });

describe("Radar", () => {
  const probe = { ziel: { art: "akte", id: "A-1" }, zeilen: [{ punkt: "Fotos", gedeckt: true }] }, karte = { "smart.radar_lage": "ein" };
  it("ohne das Recht geht keine Anfrage hinaus, mit Recht wie bisher", async () => {
    const rpc = vi.fn(async () => ({ ok: true }));
    expect(await radarAblegen(probe, { rpc, karte, drole: "einsatzleiter" })).toBeUndefined(); expect(rpc).not.toHaveBeenCalled();
    await radarAblegen(probe, { rpc, karte, drole: "qm" }); expect(rpc).toHaveBeenCalledTimes(1);
    setVerlaufAkteur({ drole: "einsatzleiter", droles: ["einsatzleiter", "qm"] });
    await radarAblegen(probe, { rpc, karte }); expect(rpc).toHaveBeenCalledTimes(2);
    setVerlaufAkteur({ drole: "einsatzleiter", droles: ["einsatzleiter"] });
    await radarAblegen(probe, { rpc, karte }); expect(rpc).toHaveBeenCalledTimes(2);
  });
});

describe("LN anfordern", () => {
  const nichts = () => null;
  const ctx = (drole, zeigDateien) => ({ CHIP: {}, ContactActions: nichts, QuelleChip: nichts, data: { stammdaten: {} }, drole, lnState: {}, mgmt: {}, offeneAnfrage: () => null, boxHatUpload: () => false, boxZuGrund: () => null, boxen: [], zeigDateien, zeigLn: false });
  const box = { key: "k", bi: 0, title: "Musterbau", needsLn: true, tage: [], zaehlendTage: [], lnStatus: "fehlt", team: [] };
  it("QM: kein Knopf, sondern wer es kann; Teamleiter: Knopf", () => {
    const qm = renderToStaticMarkup(boxKarte(box, ctx("qm", false)));
    expect(qm).not.toContain('data-anker="lnb-ln-anfordern"'); expect(qm).toContain("lnb-ln-anfordern-wer"); expect(qm).toContain("Teamleiter");
    const tl = renderToStaticMarkup(boxKarte(box, ctx("teamleiter", true)));
    expect(tl).toContain('data-anker="lnb-ln-anfordern"'); expect(tl).not.toContain("lnb-ln-anfordern-wer");
  });
});

describe("Matrix füllen", () => {
  const p = { matrix: {}, mitarbeiter: [{ id: "m1", name: "Muster A", start: "Musterweg 1, 11111 Musterstadt" }], baustellen: ["Beispielstr. 2, 22222 Beispiel"], tt: (x) => x, toast: () => {} };
  it("nur wer den Plan schreibt, bekommt den Knopf", () => {
    expect(fehlendeStrecken({}, p).length).toBeGreaterThan(0); expect(distanzRepository).toBeTruthy(); expect(SCHREIB_BEREICHE.plan).toBeTruthy();
    const lnb = renderToStaticMarkup(h(GeoLauf, { ...p, drole: "lnb" })), el = renderToStaticMarkup(h(GeoLauf, { ...p, drole: "einsatzleiter" }));
    expect(lnb).not.toContain("Matrix füllen"); expect(lnb).toContain("geo-lauf-wer"); expect(lnb).toContain("Einsatzleitung");
    expect(el).toContain("Matrix füllen"); expect(el).not.toContain("geo-lauf-wer");
  });
});

describe("RE setzen ohne LN des Tages", () => {
  const an = { "db:pflichten": "ein" };
  it("sagt den Grund vorher; mit LN-Haken, mit Dokument oder bei AUS bleibt der Knopf offen", () => {
    expect(reOhneLnText({ planX: false }, an)).toMatch(/erst mit Leistungsnachweis/);
    expect(reOhneLnText({ planX: true }, an)).toBeNull(); expect(reOhneLnText({ planX: false, dokument: { id: "d" } }, an)).toBeNull();
    expect(reOhneLnText({ planX: false }, {})).toBeNull();
  });
});
