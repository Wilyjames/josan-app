// ============================================================
//  TAGESBERICHT · DESIGN3C (M8 design3c, 26.11.2026) — LES ÉCRANS SOUS LA CLÉ tagesbericht:design (clé AN).
//  Ce que la gérante a demandé sur ses captures de la prod (3.png, 4.png) et ses planches, vérifié au rendu :
//   COCKPIT  : 4 chiffres clés en grand + 6 dans la bande secondaire (aucune tuile orpheline : 6 = 2 × 3 = 3 × 2) ;
//              l'unité à part ; plus de « · Nov » dans chaque carte ; 0 % et « noch nie » en pastille warn ;
//              un seul tableau, NOV non répété quand le dernier mois EST la période (même calcul), répété sinon ;
//              aucune infobulle native (title) dans les tableaux ; aucune chaleur or (n° 10) ; liste au téléphone.
//   OFFENE PUNKTE : vide = une ligne (data-leer) ; avec des points = une carte, la liste et ses actions.
//  Les MÊMES données : aucun appel neuf (les hooks sont des doubles ; le bench team-cockpit garde l'absence d'écriture).
//  MONDE INVENTÉ : prénoms fictifs, aucune donnée réelle.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const D = vi.hoisted(() => ({ offen: null }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  usePunkteOffen: () => ({ offen: D.offen, laedt: false, fehler: null, neuLaden: () => {} }),
  useDialogAktion: () => ({ ausfuehren: async () => ({}), laeuft: false }),
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { cockpitDaten, TeamCockpitAnsicht, wertTeile, HAUPT_KACHELN, NEBEN_KACHELN } from "../components/TeamCockpit.jsx";
import OffenePunkte from "../components/OffenePunkte.jsx";

const AN = { "tagesbericht:modul": "an", "tagesbericht:design": "an", "tagesbericht:dialog": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => { karte(undefined); D.offen = null; });

const plus = (iso, n) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + n)).toISOString().slice(0, 10);
const werktage = (von, bis) => { const o = []; for (let d = von; d <= bis; d = plus(d, 1)) { const w = new Date(d + "T12:00:00Z").getUTCDay(); if (w >= 1 && w <= 5) o.push(d); } return o; };
const tag = (datum) => ({ datum, status: "buero", von: "09:00", bis: "17:00", nachgetragen: false, n_erledigt: 1, n_geplant: 0, n_ziel: 0 });
const funk = (ab) => ({ funktion_id: "f-a", art: "haupt", gueltig_ab: ab, gueltig_bis: null });
const TEAM = {
  standard: { von: "09:00", bis: "17:00" },
  personen: [
    { profil_id: "p-ida", email: "ida@example.test", person: null, funktionen: [funk("2026-09-01")], tage: werktage("2026-09-01", "2026-11-24").map(tag) },
    { profil_id: "p-ole", email: "ole@example.test", person: null, funktionen: [funk("2026-11-01")], tage: [] },
  ],
};
const NAMEN = { "p-ida": "Ida Imker", "p-ole": "Ole Ohm" };
const ansicht = (von, bis, matrixVon) => renderToStaticMarkup(<TeamCockpitAnsicht daten={cockpitDaten({ team: TEAM, von, bis, heute: "2026-11-25", namen: NAMEN, ...(matrixVon ? { matrixVon } : {}) })} />);
const kopf = (h, art) => { const a = h.indexOf(`data-matrix="${art}"`); return (h.slice(a, h.indexOf("</thead>", a)).match(/<th[^>]*>([^<]*)<\/th>/g) || []).map((x) => x.replace(/<[^>]+>/g, "")); };
const tabelle = (h, art) => { const a = h.indexOf(`data-matrix="${art}"`); return h.slice(a, h.indexOf("</table>", a)); };

describe("design3c · Cockpit (clé design AN)", () => {
  it("① 4 chiffres clés + 6 dans la bande secondaire, les dix tuiles d'hier, l'unité à part", () => {
    karte(AN);
    const h = ansicht("2026-11-01", "2026-11-30", "2026-01-01");
    expect([...HAUPT_KACHELN, ...NEBEN_KACHELN].sort()).toEqual(["einsatz", "erfasst", "mitarbeiter", "nachgetragen", "offen", "ohneZeit", "quote", "schnitt", "soll", "stunden"]);
    const haupt = h.slice(h.indexOf('data-reihe="haupt"'), h.indexOf('data-reihe="neben"'));
    expect([...haupt.matchAll(/data-kachel="([^"]+)"/g)].map((m) => m[1])).toEqual(["quote", "offen", "stunden", "schnitt"]);
    const neben = h.slice(h.indexOf('data-reihe="neben"'));
    expect([...neben.matchAll(/class="tb-cp-mini" data-kachel="([^"]+)"/g)].map((m) => m[1])).toHaveLength(6);
    expect(wertTeile("1316 Std.")).toEqual({ zahl: "1316", einheit: "Std." });
    expect(wertTeile("85 %")).toEqual({ zahl: "85", einheit: "%" });
    expect(wertTeile("—")).toEqual({ zahl: "—", einheit: "" });
    expect(haupt).toMatch(/<span class="tb-cp-einheit">Std\.<\/span>/);
    expect(h).not.toMatch(/title="Liste nach dieser Kennzahl zeigen"/);
  });

  it("② Schnellzugriff : le mois dans l'en-tête, plus dans les cartes ; « noch nie » et 0 % en pastille warn", () => {
    karte(AN);
    const h = ansicht("2026-11-01", "2026-11-30", "2026-01-01");
    const p = h.slice(h.indexOf('data-block="personen"'), h.indexOf('data-block="matrix-tage"'));
    expect(p).toContain("Quote im Monat Nov");
    expect(p).not.toContain("% · Nov");
    const ole = p.slice(p.indexOf('data-person="p-ole"'));
    expect(ole).toMatch(/data-ton="warn">0 %/);
    expect(ole).toMatch(/data-ton="warn">Noch nie erfasst/);
    const ida = p.slice(p.indexOf('data-person="p-ida"'), p.indexOf('data-person="p-ole"'));
    expect(ida).not.toContain("data-ton");
    expect(ida).toContain("Zuletzt erfasst");
  });

  it("③ « Erfasste Tage » : NOV n'est plus répété en vue Monat (le groupe du mois) ; tous les mois restent en vue Jahr", () => {
    karte(AN);
    const m = ansicht("2026-11-01", "2026-11-30", "2026-01-01");
    for (const art of ["tage", "stunden"]) {
      const k = kopf(m, art);
      expect(k.filter((x) => x === "Nov")).toHaveLength(1);              // une seule fois : l'en-tête de groupe
      expect(k.slice(0, 2)).toEqual(["Person", "Nov"]);
      expect(k).toContain("Sep");
    }
    // le chiffre d'Erfasst = celui de la colonne NOV d'hier (même teamKennzahlen, mêmes bornes) et il ouvre le mois
    const ida = tabelle(m, "tage").split('data-person="p-ida"')[1].split("</tr>")[0];
    expect(ida).toMatch(/data-spalte="erfasst"[^>]*><button[^>]*data-monat="2026-11"/);
    const j = ansicht("2026-01-01", "2026-12-31");
    const kj = kopf(j, "tage");
    expect(kj).toContain("Zeitraum");
    expect(kj).toContain("Nov");
    expect(kj).toContain("Dez");
  });

  it("④ aucune infobulle native, aucune chaleur or (n° 10), gras seulement sur la Quote, Offen > 0 en warn", () => {
    karte(AN);
    const h = ansicht("2026-11-01", "2026-11-30", "2026-01-01");
    for (const art of ["tage", "stunden"]) {
      const t = tabelle(h, art);
      expect(t).not.toMatch(/ title="/);
      expect(t).not.toMatch(/tb-heat-\d/);
      expect(t).toMatch(/aria-label="Ida Imker · Sep: /);
    }
    expect(tabelle(h, "tage")).toMatch(/tb-cp-offen" data-warn="ja"/);
    expect(tabelle(h, "tage")).toMatch(/tb-cp-quote-zahl/);
  });

  it("⑤ au téléphone : une liste où chaque ligne porte le nom (aucune colonne collante)", () => {
    karte(AN);
    const h = ansicht("2026-11-01", "2026-11-30", "2026-01-01");
    const l = h.slice(h.indexOf('class="tb-cp-liste"'));
    expect(l).toMatch(/data-person-liste="p-ida"[\s\S]*?Ida Imker/);
    expect(l).toMatch(/data-person-liste="TEAM"/);
  });
});

describe("design3c · Offene Punkte (clés dialog + design AN)", () => {
  it("vide : UNE ligne discrète, sans tuile ni carte", () => {
    karte(AN);
    D.offen = { punkte: [], darf_schliessen: true };
    const h = renderToStaticMarkup(<OffenePunkte namen={{}} onTagOeffnen={() => {}} />);
    expect(h).toContain('data-leer="ja"');
    expect(h).toContain("Keine offenen Punkte.");
    expect(h).not.toContain("tb-kachel");
  });
  it("avec des points : une carte, le compte, la liste et ses actions", () => {
    karte(AN);
    D.offen = { punkte: [{ id: "x1", profil_id: "p-ida", datum: "2026-11-24", titel: "Einkauf", dringend: true, anliegen: "Bitte freigeben." }], darf_schliessen: true };
    const h = renderToStaticMarkup(<OffenePunkte namen={{ "p-ida": "Ida Imker" }} onTagOeffnen={() => {}} />);
    expect(h).not.toContain("data-leer");
    expect(h).toContain("Braucht GF · 1");
    expect(h).toMatch(/data-ton="gefahr">1 dringend/);
    expect(h).toContain("Öffnen");
    expect(h).toContain("Erledigt");
    expect(h).toContain('aria-expanded="true"');
  });
});
