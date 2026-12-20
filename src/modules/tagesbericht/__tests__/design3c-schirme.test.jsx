// ============================================================
//  TAGESBERICHT · DESIGN3C (M8 design3c, 26.11.2026) — LES ÉCRANS SOUS LA CLÉ tagesbericht:design (clé AN).
//  Ce que la gérante a demandé sur ses captures de la prod (3.png, 4.png) et ses planches, vérifié au rendu :
//   COCKPIT  : 4 chiffres clés en grand + 6 dans la bande secondaire (aucune tuile orpheline : 6 = 2 × 3 = 3 × 2) ;
//              l'unité à part ; plus de « · Nov » dans chaque carte ; 0 % et « noch nie » en pastille warn ;
//              un seul tableau, NOV non répété quand le dernier mois EST la période (même calcul), répété sinon ;
//              aucune infobulle native (title) dans les tableaux ; aucune chaleur or (n° 10) ; liste au téléphone.
//   OFFENE PUNKTE : vide = une ligne (data-leer) ; avec des points = une carte, la liste et ses actions.
//   LESEN    : deux panneaux — la liste à gauche (la personne active : aria-current), le rapport à droite (nurLesen) ;
//              sans personne, un état vide impersonnel (n° 11) ; « ‹ Andere Person » reste (le téléphone).
//   ZIELE    : grandes cartes (surtitre, titre, stand en grand chiffre, jauge fine, temps), gestes repliés sous
//              « Bearbeiten » ; carte d'appel « Neues Ziel » avec le formulaire d'hier ; Entwicklungsziele en lignes.
//   KALENDER : les noms dans une colonne à côté du cadre qui défile (pas de sticky), chaque rangée garde son nom
//              (rowheader) ; aucune infobulle native ; pastille seulement pour les absences ; une carte par
//              personne au téléphone (mois en sept colonnes, le décalage du premier jour).
//  Les MÊMES données : aucun appel neuf (les hooks sont des doubles ; le bench team-cockpit garde l'absence d'écriture).
//  MONDE INVENTÉ : prénoms fictifs, aucune donnée réelle.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const D = vi.hoisted(() => ({ offen: null, ziele: null }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  usePunkteOffen: () => ({ offen: D.offen, laedt: false, fehler: null, neuLaden: () => {} }),
  useZiele: () => ({ ziele: D.ziele, laedt: false, fehler: null }),
  useZieleJauge: () => ({ jauge: { ziele: [{ ziel_id: "z1", n_bezuege: 6, klein: false, letzte_hindernisse: [] }], tafel: [], team: { n_bezuege: 6, hindernis_tage: {} } } }),
  useStamm: () => ({ stamm: { funktionen: [{ id: "f-a", name: "Disposition", position: 1 }], zuordnungen: [] }, laedt: false, fehler: null }),
  useZieleSchreiben: () => ({ schreiben: async () => ({}), messpunkt: async () => ({}), auszuege: async () => ({}) }),
  useDialogAktion: () => ({ ausfuehren: async () => ({}), laeuft: false }),
}));

vi.mock("../components/MeinTagesbericht.jsx", () => ({ default: (p) => "BERICHT " + p.profil + " " + (p.ansicht || "-") + (p.nurLesen ? " nurLesen" : "") }));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { cockpitDaten, TeamCockpitAnsicht, wertTeile, HAUPT_KACHELN, NEBEN_KACHELN } from "../components/TeamCockpit.jsx";
import OffenePunkte from "../components/OffenePunkte.jsx";
import PersonLeser from "../components/PersonLeser.jsx";
import ZieleTeam from "../components/ZieleTeam.jsx";
import TeamKalender from "../components/TeamKalender.jsx";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

const AN = { "tagesbericht:modul": "an", "tagesbericht:design": "an", "tagesbericht:dialog": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => { karte(undefined); D.offen = null; D.ziele = null; });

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

  it("⑥ retour GF (« chiffres mal placés », Spiegel coupé) : chiffres seuls, Offen en warn à partir de 5, Spiegel en familles sans doublon", () => {
    karte(AN);
    const h = ansicht("2026-11-01", "2026-11-30", "2026-01-01");
    for (const art of ["tage", "stunden"]) {
      const t = tabelle(h, art);
      expect(t).not.toMatch(/tb-cp-mini-balken|tb-cp-balken/);
    }
    const t = tabelle(h, "tage");
    expect(t).toMatch(/<span class="tb-cp-zahl">\d+<\/span><span class="tb-cp-von"> \/ \d+<\/span>/);
    for (const m of t.matchAll(/<span class="tb-cp-offen"( data-warn="ja")?>(\d+)<\/span>/g)) expect(!!m[1]).toBe(Number(m[2]) >= 5);
    expect(t).toMatch(/<span class="tb-cp-offen">[1-4]<\/span>/);
    const sp = h.slice(h.indexOf('class="tb-spiegel"'));
    expect(sp).toMatch(/class="tb-cp-sp-gruppe">Präsenz<\/th>[\s\S]*>Abwesenheit<\/th>[\s\S]*>Einträge<\/th>/);
    expect(sp).not.toMatch(/data-wert="(erfasst|offen)"/);
    expect(sp).toContain('aria-label="Aufgabeneinträge"');
    expect(sp).toMatch(/data-null="ja">0</);
    const css = TAGESBERICHT_CSS.replace(/\s+/g, " ");
    expect(css).toContain(".tb-modul[data-design] nav.tb-navi.tb-navi-team::before{content:\"\";position:absolute;top:0;left:0;width:calc(3 * 104px + 8px);height:40px;border-radius:10px;background:var(--tbd-line-weich)}");
    expect(css).toContain(".tb-modul[data-design] .tb-cp .tb-personen.tb-cp-personen{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))");
    expect(css).toContain(".tb-modul[data-design] .tb-cp .tb-spiegel>table{width:100%;table-layout:fixed;");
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
    // retour coordinatrice : pas d'or en rafale — « Öffnen » en secondaire (contour), « Erledigt » en fantôme
    expect(h).toMatch(/class="tb-knopf tb-cp-oeffnen">Öffnen</);
    expect(h).toMatch(/class="tb-knopf tb-knopf--leise">Erledigt</);
    expect(h).not.toContain("tb-knopf-prim");
    expect(h).toContain('aria-expanded="true"');
  });
});

describe("design3c · Lesen (clé design AN)", () => {
  const PERS = [{ profil_id: "p-ida", email: "ida@example.test", funktionen: [{ funktion_id: "f" }] }, { profil_id: "p-ole", email: "ole@example.test", funktionen: [] }];
  it("le choix : la liste à gauche, l'état vide à droite, aucune personne active", () => {
    karte(AN);
    const h = renderToStaticMarkup(<PersonLeser profil={null} personen={PERS} namen={NAMEN} onWahl={() => {}} />);
    expect(h).toContain('data-anker="tagesbericht.leser.wahl"');
    expect(h).toMatch(/class="tb-lz-liste"[\s\S]*data-profil="p-ida"[\s\S]*data-profil="p-ole"/);
    expect(h).toContain("tb-lz-leer");
    expect(h).toContain("Wessen Bericht lesen?");
    expect(h).not.toMatch(/\bSie\b|Wähle/);
    expect(h).not.toContain("aria-current");
    expect(h).toContain("1 Funktion");
  });
  it("une personne lue : la liste reste, elle seule est active ; le rapport à droite en lecture seule", () => {
    karte(AN);
    const h = renderToStaticMarkup(<PersonLeser profil="p-ole" personen={PERS} namen={NAMEN} ansicht="monat" onWahl={() => {}} />);
    expect(h).toContain('data-anker="tagesbericht.leser"');
    expect(h).toContain('data-gewaehlt="ja"');
    expect((h.match(/aria-current="true"/g) || []).length).toBe(1);
    expect(h).toMatch(/data-profil="p-ole" aria-current="true"/);
    expect(h).toMatch(/class="tb-lz-bericht">[\s\S]*data-anker="tagesbericht.leser.andere"[\s\S]*BERICHT p-ole monat nurLesen/);
  });
});

describe("design3c · Ziele (clé design AN)", () => {
  const ZIELE = { ziele: [
    { id: "z1", art: "funktion", funktion_id: "f-a", titel: "Rückfragen senken", von: "2026-10-01", bis: "2026-12-31", status: "aktiv", messart: "messpunkt",
      richtung: "hoechstens", startwert: 12, zielwert: 4, einheit: "offen", messpunkte: [{ datum: "2026-11-20", wert: 7 }], schritte: [], version: 1 },
    { id: "z2", art: "person", profil_id: "p-ida", titel: "Schulung", von: "2026-11-01", bis: "2027-04-30", status: "aktiv", messart: "meilensteine", stand: "offen", schritte: [] },
  ] };
  it("la grande carte : surtitre, chiffre, jauge, gestes repliés ; l'appel « Neues Ziel » ; les Entwicklungsziele en lignes", () => {
    karte(AN);
    D.ziele = ZIELE;
    const h = renderToStaticMarkup(<ZieleTeam heute="2026-11-25" namen={NAMEN} />);
    expect(h).toContain('class="tb-ziele tb-zt"');
    const k = h.slice(h.indexOf('data-ziel="z1"'));
    expect(k).toMatch(/class="tb-zt-ueber">Disposition</);
    expect(k).toMatch(/class="tb-zt-gross">63<span class="tb-zt-einheit">%/);
    expect(k).toContain("6 Bezüge in Berichten");
    expect(k).toMatch(/<details class="tb-zt-aktionen"><summary class="tb-knopf tb-knopf--leise">Bearbeiten<\/summary>/);
    expect(h).toMatch(/class="tb-zt-neu"[\s\S]*data-anker="tagesbericht.ziele.neu"/);
    expect(h).toMatch(/class="tb-zt-zeile"[\s\S]*Ida Imker[\s\S]*Schulung/);
    expect(h).not.toMatch(/<select/);
  });
});

describe("design3c · Kalender (clé design AN)", () => {
  const TK = { personen: [{ profil_id: "p-ida", email: "ida@example.test", person: null, funktionen: [funk("2026-11-01")],
    tage: [tag("2026-11-02"), { ...tag("2026-11-03"), status: "urlaub", n_erledigt: 0 }] }] };
  it("retour coordinatrice puis GF : des points pleins de 8 px (anneau plein pour « offen »), un fond très doux pour « erfasst », le week-end muted, Heute en filet or", () => {
    const css = TAGESBERICHT_CSS.replace(/\s+/g, " ");
    expect(css).toContain(".tb-tk .tb-teamkal-zelle.tb-tk-zelle::after{content:\"\";display:block;width:8px;height:8px;");
    expect(css).toContain(".tb-tk .tb-tk-tag.tb-monat-tag--heute{background:transparent;box-shadow:inset 0 2px 0 var(--tbd-or-tief)}");
    expect(css).toContain(".tb-tk .tb-tk-zelle.tb-monat-tag--erfasst{background:color-mix(in oklab,var(--tbd-ok-fl) 55%,var(--tbd-card))}");
    expect(css).toContain(".tb-tk .tb-tk-zelle.tb-monat-tag--offen::after{border:2px solid var(--tbd-warn)");
    expect(css).not.toMatch(/tb-tk[^{}]*::after\{[^}]*dashed/);
    // le week-end vient APRÈS « erfasst » (même poids) : il garde son fond muted
    expect(css.indexOf(".tb-tk .tb-tk-zelle.tb-monat-tag--we{")).toBeGreaterThan(css.indexOf(".tb-tk .tb-tk-zelle.tb-monat-tag--erfasst{"));
  });
  // M3 · légende (27.11.2026, demande de la propriétaire) : le libellé de l'état se lit AU SURVOL — chaque case porte un
  //  title, le même texte que son aria-label (avant : « aucune infobulle ») ; la case porte son marqueur (data-marke).
  it("la grille : noms à part, rangées nommées, infobulle = aria-label (légende 27.11), aujourd'hui marqué ; la carte du téléphone", () => {
    karte(AN);
    const h = renderToStaticMarkup(<TeamKalender team={TK} von="2026-11-01" bis="2026-11-30" heute="2026-11-25" namen={NAMEN} />);
    expect(h).toMatch(/class="tb-tk-namen" aria-hidden="true">[\s\S]*data-profil-name="p-ida"[\s\S]*Ida Imker/);
    expect(h).toMatch(/data-profil="p-ida"><span class="tb-tk-sr" role="rowheader">Ida Imker<\/span>/);
    for (const [, t, a] of h.matchAll(/<button[^>]* aria-label="([^"]*)" title="([^"]*)"/g)) expect(a).toBe(t);
    expect(h).toMatch(/ title="Ida Imker · 03\.11\.2026 · Urlaub"/);
    expect(h).toMatch(/tb-tk-tag tb-monat-tag--heute" role="columnheader" data-datum="2026-11-25"/);
    expect(h).toMatch(/data-datum="2026-11-03" data-marke="urlaub" aria-label="Ida Imker · 03\.11\.2026 · Urlaub"/);
    const liste = h.slice(h.indexOf('class="tb-tk-liste"'));
    expect(liste).toMatch(/data-profil-liste="p-ida"/);
    expect((liste.match(/class="tb-tk-mini-leer"/g) || []).length).toBe(6);   // le 01.11.2026 est un dimanche
    const leg = h.slice(h.indexOf("tb-tk-legende"));
    expect(leg).toContain("Urlaub");
    expect(leg).not.toContain("Büro");
  });
});
