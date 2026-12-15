// ============================================================
//  REPRISE 15.12.2026 — ce qui était DÉJÀ fait en prod (44cd4f079a), prouvé avec la carte de la prod (gt2, 1628 clés).
//  Ce banc n'importe rien de hotfix:rest_1215 : il est vert sur la prod 44cd4f079a comme sur la branche (rien n'y change).
//   R26 (correction 11) : Mein Zwilling — la vue bureau en prod est Fokus (zwilling:mein_fokus_1208 an) — ne dit « Alles
//       erledigt » que si la liste commune le permet ;
//   R53 (correction 11) : Team-Cockpit « davon N fällig, M heute noch möglich » ; Kalender « N Tage überfällig · M heute noch offen » ;
//   R56 (correction 12) : « 765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll) » ;
//   R28 (correction 14) : hotfix:periode_jeton_1215 an.
//  DONNÉES INVENTÉES (Testperson …, profils p-a…p-c), aucune donnée de paie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";
import { zustandSetzen, _zustandZuruecksetzen } from "../../modules/zwillingZustand/zustand.js";
import MeinZwillingFokus, { MZF_RUHE_TITEL } from "../../modules/tagesbericht/components/MeinZwillingFokus.jsx";
import { meinFokusAn } from "../../modules/tagesbericht/schalter.js";
import { TeamCockpitAnsicht, cockpitDaten } from "../../modules/tagesbericht/components/TeamCockpit.jsx";
import { MZ_EIGEN_TITEL } from "../../lib/lesbarErledigt1215.js";
import { kalenderLage } from "../../modules/tagesbericht/digzwLage.js";
import { katalogSatz } from "../../lib/lesbarZahlen1215.js";
import { periodeJetonAn } from "../../lib/hotfixPeriode1215.js";

const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-gt2-plus5.json", import.meta.url), "utf8"));
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
afterEach(() => { karte({}); _zustandZuruecksetzen(); });
const R = (C, p) => renderToStaticMarkup(createElement(C, p));

describe("déjà en prod, carte de la prod", () => {
  it("R26 : Mein Zwilling (Fokus, la vue bureau de la prod) — 3 points dans la liste commune : jamais « Alles erledigt »", () => {
    karte(PROD);
    expect(meinFokusAn()).toBe(true);
    const daten = { heute: "2026-12-15", funktionen: [{ funktion_id: "f1", name: "Disposition Nord" }], schritte: [], auftraege: [], signale: [], schritte_gelesen: true };
    const fakt = (i) => ({ id: `fakt-${i}`, quelle: "kompass", titel: `Punkt ${i} (erfunden)`, schwere: "info", daten: {} });
    zustandSetzen({ fakten: [fakt(1), fakt(2), fakt(3)] });
    const h = R(MeinZwillingFokus, { daten, heute: "2026-12-15", netzStart: [], premium: true });
    expect(h).toContain(MZ_EIGEN_TITEL);
    expect(h).not.toContain(MZF_RUHE_TITEL);
    expect(h).toContain("In der gemeinsamen Liste stehen noch 3\u00a0Punkte.");
  });
  it("R53 : Team-Cockpit et Kalender séparent les jours déjà dus de la journée en cours", () => {
    karte(PROD);
    const wt = (iso) => { const d = new Date(iso + "T12:00:00Z").getUTCDay(); return d >= 1 && d <= 5; };
    const bis = (b) => { const out = []; for (let i = 1; i <= Number(b.slice(8, 10)); i += 1) { const d = `2026-12-${String(i).padStart(2, "0")}`; if (wt(d)) out.push(d); } return out; };
    const tag = (datum) => ({ datum, status: "buero", von: "07:00", bis: "15:00", n_erledigt: 1, n_geplant: 0, n_ziel: 0, nachgetragen: false });
    const person = (id, tage) => ({ profil_id: id, email: `${id}@beispiel.invalid`, funktionen: [{ funktion_id: "f1", gueltig_ab: "2026-01-01", gueltig_bis: null, art: "titular" }], tage: tage.map(tag) });
    const team = { personen: [person("p-a", bis("2026-12-15")), person("p-b", bis("2026-12-11")), person("p-c", ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-07"])] };
    const d = cockpitDaten({ team, von: "2026-12-01", bis: "2026-12-31", heute: "2026-12-15", namen: { "p-a": "Testperson A", "p-b": "Testperson B", "p-c": "Testperson C" } });
    const h = R(TeamCockpitAnsicht, { daten: d, filter: null, onFilter: () => {}, onPersonOeffnen: () => {}, onMonatOeffnen: () => {} });
    expect(h).toContain("davon 6 fällig, 2 heute noch möglich");
    expect(kalenderLage({ gesamt: { soll: 33, erfasst: 25, offen: 8, heuteOffen: 2, quote: 25 / 33, ohneZeit: 0, stunden: 200, tageMitZeit: 25 }, personen: 3, periode: "Dezember 2026" }).status.text)
      .toBe("6 Tage überfällig · 2 heute noch offen");
  });
  it("R56 : « 765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll) » ; trace non lue : « nicht gelesen »", () => {
    karte(PROD);
    expect(katalogSatz({ allein: 661, bleiben: 104 }, { autopilot: true, automatisch_heute: 0 })).toBe("765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll)");
    expect(katalogSatz({ allein: 661, bleiben: 104 }, { fehler: "x" })).toBe("765 Katalogeinträge, heute: nicht gelesen");
  });
  it("R28 : le jeton de période (correction 14) est allumé en prod", () => {
    karte(PROD);
    expect(periodeJetonAn()).toBe(true);
  });
});
