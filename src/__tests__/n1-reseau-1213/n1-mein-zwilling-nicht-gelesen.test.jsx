// ============================================================
//  N1 (13.12.2026, lot réseau) — « MEIN ZWILLING » (vue Fokus) : une lecture tombée n'est jamais « Alles erledigt ».
//  Avant : schritte_gelesen === false (Abläufe illisibles au serveur) ou étapes du Netz non lues (netz_schritt_ende_meine
//  en panne) → « Abläufe nicht gelesen » ET, juste dessous, le grand « Alles erledigt ».
//  ① Abläufe illisibles, rien d'autre : « Nicht alles gelesen », jamais « Alles erledigt » ;
//  ② étapes du Netz pas encore lues : « werden gelesen … » seul (le cas illisible : n1-mein-zwilling-netz-panne.test.jsx) ;
//  ③ tout lu et vide : « Alles erledigt », comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { MZ_LEER, MZ_TITEL, MZ_SATZ } from "../../modules/tagesbericht/components/MeinZwilling.jsx";
import MeinZwillingFokus, { MZF_RUHE_TITEL, MZF_NICHT_GELESEN_TITEL } from "../../modules/tagesbericht/components/MeinZwillingFokus.jsx";

const H = "2026-12-08";
afterEach(() => { schalterLeserSetzen(null); });
const LEER = { heute: H, funktionen: [{ funktion_id: "buchhaltung", name: "Buchhaltung", als: "haupt" }], schritte: [], schritte_gelesen: true,
  auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const fokus = (daten, netzStart) => renderToStaticMarkup(
  <MeinZwillingFokus daten={daten} heute={H} titel={MZ_TITEL} satz={MZ_SATZ} leerText={MZ_LEER} netzStart={netzStart} />);

describe("N1 · Mein Zwilling : « nicht gelesen » n'est pas « Alles erledigt »", () => {
  it("① Abläufe illisibles : « Nicht alles gelesen »", () => {
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an" }));
    const h = fokus({ ...LEER, schritte_gelesen: false }, []);
    expect(h).toContain(MZF_NICHT_GELESEN_TITEL);
    expect(h).toContain("Abläufe nicht gelesen.");
    expect(h).not.toContain(`>${MZF_RUHE_TITEL}<`);
  });
  it("② étapes du Netz pas encore lues : « werden gelesen … », jamais « Alles erledigt »", () => {
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:schritt_ende_1204": "an", "zwilling:mein_zwilling_1205": "an" }));
    const h = renderToStaticMarkup(<MeinZwillingFokus daten={LEER} heute={H} titel={MZ_TITEL} satz={MZ_SATZ} leerText={MZ_LEER} netzLesen={() => new Promise(() => {})} />);
    expect(h).toContain("Schritte des Netzes werden gelesen");
    expect(h).not.toContain(`>${MZF_RUHE_TITEL}<`);
  });
  it("③ tout lu et vide : « Alles erledigt »", () => {
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_profil_schritte_1208": "an" }));
    const h = fokus(LEER, []);
    expect(h).toContain(`>${MZF_RUHE_TITEL}<`);
    expect(h).not.toContain(MZF_NICHT_GELESEN_TITEL);
  });
});
