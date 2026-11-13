// ============================================================
//  T29 · 12.11.2026 — ARCHIVER UNE BAUSTELLE SE DÉFAIT EN 8 s, PAR LA MÊME PORTE.
//  ROUGE sur la prod @bcf6e6d236 : `BaustellenAdressenPanel.jsx` y archive, dit
//  « Baustelle archiviert ✓ » (2,6 s) et n'offre rien ; `archivRueckgaengig.js`
//  et le bandeau n'y existent pas.
//  Le banc du concept : « annulation restaure tout » — après le « Rückgängig »,
//  les Stammdaten sont ceux d'avant le geste, champ pour champ.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const KARTE = {};
vi.mock("../../../data/backendFlag.js", () => ({ schalterAn: (k) => KARTE[k] === "an" }));

import { archivAngebot, archivStand, ARCHIVIERT_TEXT } from "../../stammdaten/archivRueckgaengig.js";
import { angebotAnnehmen, RUECKGAENGIG_MS } from "../angebot.js";
import RueckgaengigLeiste from "../RueckgaengigLeiste.jsx";
import BaustellenAdressenPanel from "../../stammdaten/BaustellenAdressenPanel.jsx";
import { istBaustelleArchiviert, mitBaustelleArchiviert } from "../../../lib/baustellenArchiv.js";

const SCHALTER = "ui:toast_rueckgaengig";
// Données inventées : aucun nom de personne, aucune donnée de paie.
const SD = () => ({
  firma: "Josan", baustellenAdr: { "Bf Musterheim": "Beispielweg 1, 00000 Musterheim" },
  baustellenOrt: { "Bf Musterheim": { lat: 49, lon: 8 } }, mitarbeiter: [{ id: "x1" }],
});

/** Une porte `mutiereStammdaten` comme celle du panneau : elle rejoue la
 *  fonction sur la lecture fraîche et garde la trace de chaque passage. */
function porte(start) {
  const etat = { sd: start, durch: 0 };
  return { etat, tuer: async (fn) => { etat.durch += 1; etat.sd = fn(etat.sd); return etat.sd; } };
}

beforeEach(() => { for (const k of Object.keys(KARTE)) delete KARTE[k]; });

describe("T29 · archiver se défait", () => {
  it("① AUS : aucune offre — l'app d'aujourd'hui à l'identique", () => {
    const { tuer } = porte(SD());
    expect(archivAngebot({ holeStammdaten: () => SD(), mutiereStammdaten: tuer, name: "Bf Musterheim", warArchiviert: false, drole: "verwaltung" })).toBe(null);
    expect(renderToStaticMarkup(createElement(RueckgaengigLeiste, { angebot: null, onZurueck: () => {} }))).toBe("");
  });

  it("② EIN : l'annulation RESTAURE TOUT, par la même porte (mutiereStammdaten)", async () => {
    KARTE[SCHALTER] = "an";
    const vorher = SD();
    const p = porte(vorher);
    // le geste : archiver (c'est le panneau qui l'écrit, par la porte)
    await p.tuer((sd) => mitBaustelleArchiviert(sd, "Bf Musterheim", { am: "2026-11-12T08:00:00Z", wer: "verwaltung" }));
    expect(istBaustelleArchiviert(p.etat.sd, "Bf Musterheim")).toBe(true);
    expect(p.etat.durch).toBe(1);

    const a = archivAngebot({ holeStammdaten: () => p.etat.sd, mutiereStammdaten: p.tuer, name: "Bf Musterheim", warArchiviert: false, drole: "verwaltung", text: ARCHIVIERT_TEXT });
    expect(a.bis - Date.now()).toBeGreaterThan(RUECKGAENGIG_MS - 1000);
    expect(a.text).toBe(ARCHIVIERT_TEXT);

    expect(await angebotAnnehmen({ angebot: a })).toEqual({ status: "zurueck", was: "archiviert" });
    expect(p.etat.durch).toBe(2);                                   // la MÊME porte, une seconde fois : aucune porte neuve
    expect(istBaustelleArchiviert(p.etat.sd, "Bf Musterheim")).toBe(false);
    expect(p.etat.sd.baustellenAdr).toEqual(vorher.baustellenAdr);   // rien d'autre n'a bougé
    expect(p.etat.sd.baustellenOrt).toEqual(vorher.baustellenOrt);
    expect(p.etat.sd.mitarbeiter).toEqual(vorher.mitarbeiter);
    expect(p.etat.sd.firma).toBe("Josan");
    expect(archivStand(p.etat.sd, "Bf Musterheim")).toBe("frei");
  });

  it("③ EIN : « Zurückholen » se défait aussi — la marque revient, rien n'est supprimé", async () => {
    KARTE[SCHALTER] = "an";
    const p = porte(mitBaustelleArchiviert(SD(), "Bf Musterheim", { am: "2026-11-11T08:00:00Z", wer: "verwaltung" }));
    await p.tuer((sd) => ({ ...sd, baustellenArchiv: {} }));
    const a = archivAngebot({ holeStammdaten: () => p.etat.sd, mutiereStammdaten: p.tuer, name: "Bf Musterheim", warArchiviert: true, drole: "verwaltung" });
    expect(a.stand).toBe("frei");
    expect((await angebotAnnehmen({ angebot: a })).status).toBe("zurueck");
    expect(istBaustelleArchiviert(p.etat.sd, "Bf Musterheim")).toBe(true);
    expect(p.etat.sd.baustellenAdr).toEqual(SD().baustellenAdr);     // jamais de DELETE : l'adresse reste
  });

  it("④ quelqu'un a désarchivé entre-temps : on ne défait RIEN et on le dit", async () => {
    KARTE[SCHALTER] = "an";
    const p = porte(mitBaustelleArchiviert(SD(), "Bf Musterheim", { am: "2026-11-12T08:00:00Z", wer: "verwaltung" }));
    const a = archivAngebot({ holeStammdaten: () => p.etat.sd, mutiereStammdaten: p.tuer, name: "Bf Musterheim", warArchiviert: false, drole: "verwaltung" });
    await p.tuer((sd) => ({ ...sd, baustellenArchiv: {} }));          // un collègue, un autre onglet
    const avant = p.etat.durch;
    expect((await angebotAnnehmen({ angebot: a })).status).toBe("geaendert");
    expect(p.etat.durch).toBe(avant);                                 // la porte n'a pas été rouverte
    expect(istBaustelleArchiviert(p.etat.sd, "Bf Musterheim")).toBe(false);
  });

  it("⑤ le panneau ne change pas d'écran du seul fait de l'interrupteur (AUS = EIN tant que rien n'est archivé)", () => {
    const MONTAG = new Date("2026-11-09T00:00:00.000Z").toISOString();
    const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" };
    const weeks = [{ tag: "09.11-15.11.26", monday: MONTAG, blocks: [{ addr: "", titles: Array(7).fill("Bf Musterheim"), days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }), pers: [{ perDay: Array(7).fill({ funktion: "100 SI", gemeldet: "Muster A." }) }], mat: [] }] }];
    const props = { weeks, stammdaten: SD(), mutiereStammdaten: async (fn) => fn(SD()), drole: "verwaltung", toast: () => {} };
    const aus = renderToStaticMarkup(createElement(BaustellenAdressenPanel, props));
    KARTE[SCHALTER] = "an";
    const ein = renderToStaticMarkup(createElement(BaustellenAdressenPanel, props));
    expect(aus).toBe(ein);
    expect(aus).not.toContain("rueckgaengig");
    expect(aus).toContain('data-testid="baustelle-archivieren"');
  });

  it("⑥ le bandeau : un seul bouton, la classe de la maison, aucune règle CSS neuve", () => {
    const h = renderToStaticMarkup(createElement(RueckgaengigLeiste, { angebot: { id: "r1", text: ARCHIVIERT_TEXT, bis: Date.now() + RUECKGAENGIG_MS }, onZurueck: () => {}, anker: "baustellen-adressen.rueckgaengig" }));
    expect(h).toContain('class="wm-dup-zurueck no-print"');
    expect(h).toContain('role="status"');
    expect(h).toContain('data-anker="baustellen-adressen.rueckgaengig"');
    expect(h).toContain("Rückgängig");
    expect(h).toContain(ARCHIVIERT_TEXT);
    expect(h.split("<button").length - 1).toBe(1);
  });
});
