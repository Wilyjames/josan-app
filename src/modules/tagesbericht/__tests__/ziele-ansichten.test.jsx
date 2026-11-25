// ============================================================
//  TAGESBERICHT · E2 / E3 — ZIELE CÔTÉ CLIENT (25.11.2026). Données inventées (magasin de démo, section E).
//   ① ziele.js : trimestre, objectif en vigueur, objectifs proposés pour une tâche (jamais l'Entwicklungsziel d'un
//     autre), jauge de l'objectif, wiederkehrend ; la liste fermée = celle de la migration
//   ② le magasin de démo suit le serveur : formes, refus nommés (clé hors liste, Stand par un autre, Hindernis sans
//     texte, objectif d'une autre fonction), jauge sans profil_id ni uuid de personne, « klein », wiederkehrend
//   ③ la porte : chaque méthode appelle SA RPC, avec ses paramètres
//   ④ clé AUS = l'écran d'hier : pas de « Bezug zu Ziel », colonne « Zielbezüge » du Status-Spiegel présente, pas
//     d'onglet « Ziele », pas de « Meine Ziele » ; la bande reçoit les Bereiche d'hier
//   ⑤ clé AN : « Bezug zu Ziel » et « Hindernis » sous chaque tâche ; la colonne « Zielbezüge » par personne
//     disparaît ; l'onglet « Ziele » (Zielkarten, Hindernis-Tafel SANS aucun nom, « kleine Gruppe ») ; « Meine Ziele »
//     (Stand tenu par la personne) ; aucune échelle, aucun rang
//  Pas de DOM : react-dom/server, le cache de requêtes rempli à l'avance.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const Z = vi.hoisted(() => ({ karte: {}, demo: false, band: false, meldungen: [] }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.karte[k] === "an" }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({
  enteteVueAn: () => Z.band,
  useModulBandMelden: (view, daten) => { Z.meldungen.push([view, daten]); },
}));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; }, kontoAktuell: () => "konto-ich" }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));

import {
  HINDERNIS_ARTEN, quartalVon, quartalPlus, zielGilt, zieleFuerAufgabe, messStand, wiederkehrend, zeitAnteil, ZWECK_SATZ, KLEIN_TEXT,
} from "../ziele.js";
import { demoSpeicherErstellen, demoZieleErstellen, DEMO_PROFILE, DEMO_KONTEN, DEMO_THEMEN, DEMO_ZIELE, _demoZieleZuruecksetzen, _demoZuruecksetzen } from "../demo.js";
import { zieleRepository, _bancClientSetzen, istFehler } from "../repository.js";
import { zieleSchluessel, jaugeSchluessel, stammSchluessel } from "../hooks.js";
import { queryClient } from "../../../data/queryClient.js";
import { tagesberichtZieleAn } from "../schalter.js";
import StatusSpiegel from "../components/StatusSpiegel.jsx";
import ThemaKarte from "../components/ThemaKarte.jsx";
import TagEditor from "../components/TagEditor.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import ZieleTeam from "../components/ZieleTeam.jsx";
import MeineZiele from "../components/MeineZiele.jsx";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125240000_tagesbericht_ziele.sql"), "utf8");
const HEUTE = "2026-11-24";
const Q = quartalVon(HEUTE);
const AUS = { "tagesbericht:modul": "an" };
const AN = { "tagesbericht:modul": "an", "tagesbericht:ziele": "an" };
const html = (el) => renderToStaticMarkup(el);
const text = (el) => html(el).replace(/<[^>]+>/g, " ");
const neuerSpeicher = () => {
  const tb = demoSpeicherErstellen({ heute: HEUTE });
  return { tb, z: demoZieleErstellen({ heute: HEUTE, tb }) };
};
let aufrufe;
beforeEach(() => {
  Z.karte = {}; Z.demo = false; Z.band = false; Z.meldungen = [];
  aufrufe = [];
  _bancClientSetzen({ rpc: async (name, args) => { aufrufe.push([name, args]); return { data: { ok: true }, error: null }; } });
  queryClient.clear();
  _demoZuruecksetzen(); _demoZieleZuruecksetzen();
});
afterEach(() => { _bancClientSetzen(null); queryClient.clear(); });

describe("① ziele.js", () => {
  it("trimestre civil, trimestre voisin, objectif en vigueur", () => {
    expect(Q).toEqual({ von: "2026-10-01", bis: "2026-12-31", label: "Q4 2026" });
    expect(quartalVon("2027-02-28")).toEqual({ von: "2027-01-01", bis: "2027-03-31", label: "Q1 2027" });
    expect(quartalPlus(HEUTE, 1)).toBe("2027-01-01");
    expect(quartalPlus(HEUTE, -1)).toBe("2026-07-01");
    const z = { von: "2026-10-01", bis: "2026-12-31", status: "aktiv" };
    expect(zielGilt(z, HEUTE)).toBe(true);
    expect(zielGilt(z, "2027-01-01")).toBe(false);
    expect(zielGilt({ ...z, status: "abgeschlossen" }, HEUTE)).toBe(false);
    expect(zeitAnteil(z, "2026-10-01")).toBe(0);
    expect(zeitAnteil(z, "2027-01-05")).toBe(1);
  });
  it("objectifs proposés pour une tâche : la fonction de la tâche + SES Entwicklungsziele, jamais ceux d'un autre", () => {
    const { z } = neuerSpeicher();
    const alle = z.zieleLesen({ von: Q.von, bis: Q.bis }).ziele;
    const anna = zieleFuerAufgabe(alle, { funktionId: "disposition", datum: HEUTE, profilId: DEMO_PROFILE.anna }).map((x) => x.id);
    expect(anna.sort()).toEqual([DEMO_ZIELE.dispo, DEMO_ZIELE.annaEntw].sort());
    // Ben, remplaçant de la Disposition : le Funktionsziel, jamais l'Entwicklungsziel d'Anna
    const ben = zieleFuerAufgabe(alle, { funktionId: "disposition", datum: HEUTE, profilId: DEMO_PROFILE.ben }).map((x) => x.id);
    expect(ben).toContain(DEMO_ZIELE.dispo);
    expect(ben).not.toContain(DEMO_ZIELE.annaEntw);
    expect(ben).toContain(DEMO_ZIELE.benEntw);
    expect(zieleFuerAufgabe(alle, { funktionId: "abrechnung", datum: HEUTE, profilId: null }).map((x) => x.id)).toEqual([DEMO_ZIELE.abr]);
  });
  it("la jauge de l'OBJECTIF : Messpunkt (Start → dernier → Ziel), Meilensteine n/m, Ja/Nein ; jamais de note", () => {
    const m = messStand({ messart: "messpunkt", richtung: "hoechstens", startwert: 12, zielwert: 4, einheit: "offen", messpunkte: [{ datum: "2026-11-01", wert: 8 }] });
    expect(m.anteil).toBeCloseTo(0.5);
    expect(m.text).toBe("12 offen → 8 offen → 4 offen");
    expect(messStand({ messart: "messpunkt", startwert: 1, zielwert: 2, messpunkte: [] })).toMatchObject({ anteil: null, text: "noch kein Messpunkt" });
    expect(messStand({ messart: "meilensteine", schritte: [{ erledigt_am: "2026-11-01" }, { erledigt_am: null }] })).toMatchObject({ anteil: 0.5, text: "1 / 2" });
    expect(messStand({ messart: "janein", art: "funktion", erfuellt_am: null }).text).toBe("offen");
    expect(messStand({ messart: "janein", art: "person", stand: "erledigt" }).text).toBe("erfüllt");
  });
  it("wiederkehrend : ≥ 3 jours ouvrés distincts dans 10 ; la liste fermée des Arten = celle du serveur", () => {
    expect(wiederkehrend(["2026-11-02", "2026-11-05", "2026-11-13"])).toBe(true);
    expect(wiederkehrend(["2026-11-02", "2026-11-05", "2026-11-16"])).toBe(false);
    expect(wiederkehrend(["2026-11-13", "2026-11-14", "2026-11-15"])).toBe(false);
    const server = /array\['rueckmeldung'[^\]]*\]/.exec(MIG)[0].match(/'([a-z]+)'/g).map((x) => x.slice(1, -1));
    expect(HINDERNIS_ARTEN.map((a) => a.key)).toEqual(server);
    expect(ZWECK_SATZ).toMatch(/nicht der Leistungsbeurteilung einzelner Personen/);
  });
});

describe("② le magasin de démo (section E) suit le serveur", () => {
  it("lecture : formes, Bezüge de soi seul ; la leitung de démo voit tout", () => {
    const { z } = neuerSpeicher();
    const r = z.zieleLesen({ von: Q.von, bis: Q.bis });
    expect(Object.keys(r).sort()).toEqual(["bezuege", "heute", "hindernis_arten", "ziele"]);
    expect(Object.keys(r.ziele[0]).sort()).toEqual(["art", "beschreibung", "bis", "einheit", "erfuellt_am", "ergebnis", "faellig", "folgt_auf", "funktion_id",
      "id", "messart", "messpunkte", "profil_id", "richtung", "schritte", "stand", "stand_notiz", "startwert", "status", "titel", "version", "von", "warum", "zielwert"]);
    for (const z_ of r.ziele.filter((x) => x.art === "funktion")) expect(z_.profil_id).toBeNull();
    expect(r.bezuege.length).toBeGreaterThan(3);
    expect(istFehler(z.zieleLesen({ von: "2026-01-01", bis: "2027-06-01" }))).toBe(true);
    // un compte bureau (sans leitung) : jamais l'Entwicklungsziel d'un autre
    const ben = demoZieleErstellen({ heute: HEUTE, ich: DEMO_PROFILE.ben, leitung: false, tb: demoSpeicherErstellen({ heute: HEUTE }) });
    const ids = ben.zieleLesen({ von: Q.von, bis: Q.bis }).ziele.map((x) => x.id);
    expect(ids).toContain(DEMO_ZIELE.benEntw);
    expect(ids).not.toContain(DEMO_ZIELE.annaEntw);
    expect(istFehler(ben.zieleJauge({ von: Q.von, bis: Q.bis }))).toBe(true);
  });
  it("refus nommés : clé hors liste, Art inconnue, hors trimestre, Stand d'un autre, Ergebnis d'un Entwicklungsziel", () => {
    const { z } = neuerSpeicher();
    const op = { art: "ziel", id: "7b000000-0000-4000-8000-0000000c0f01", typ: "funktion", funktion_id: "verwaltung", titel: "x", von: Q.von, bis: Q.bis, messart: "janein" };
    for (const k of ["bewertung", "praemie", "note", "rang"]) expect(z.zieleSchreiben([{ ...op, [k]: 1 }]), k).toMatchObject({ code: "22023" });
    expect(z.zieleSchreiben([{ art: "bewertung" }])).toMatchObject({ code: "22023" });
    expect(z.zieleSchreiben([{ ...op, bis: "2026-11-30" }])).toMatchObject({ code: "22023", fehler: expect.stringMatching(/Quartal/) });
    expect(z.zieleSchreiben([{ art: "stand", ziel_id: DEMO_ZIELE.benEntw, stand: "erledigt", version: 1 }])).toMatchObject({ code: "42501" });
    expect(z.zieleSchreiben([{ art: "abschluss", ziel_id: DEMO_ZIELE.annaEntw, ergebnis: "erreicht", version: 1 }])).toMatchObject({ code: "22023" });
    expect(z.zieleSchreiben([{ art: "abschluss", ziel_id: DEMO_ZIELE.dispo, ergebnis: "teilweise", version: 1 }])).toMatchObject({ code: "22023", fehler: expect.stringMatching(/Warum/) });
    expect(z.zieleSchreiben([op]).angewendet).toBe(1);
    expect(z.messpunktSchreiben({ ziel_id: DEMO_ZIELE.dispo, datum: HEUTE, wert: null })).toMatchObject({ code: "22023", fehler: "Nicht gemessen — kein Messpunkt" });
    expect(z.messpunktSchreiben({ ziel_id: DEMO_ZIELE.dispo, datum: "2026-11-25", wert: 3 })).toMatchObject({ code: "22023" });
    expect(z.messpunktSchreiben({ ziel_id: DEMO_ZIELE.dispo, datum: HEUTE, wert: 6 }).at(-1)).toEqual({ datum: HEUTE, wert: 6, notiz: null });
  });
  it("Zielbezug : objectif d'une autre fonction, Entwicklungsziel d'un autre, Hindernis sans texte → 22023 ; messages du serveur", () => {
    const { tb, z } = neuerSpeicher();
    const tag = tb._stand().tage.filter((g) => g.profil_id === DEMO_PROFILE.anna && g.eintraege.some((e) => e.thema_id === DEMO_THEMEN.einsatzplanung && !e.zielbezug))
      .sort((a, b) => (a.datum < b.datum ? 1 : -1))[0];
    const thema = DEMO_THEMEN.einsatzplanung;
    expect(z.zielbezugSchreiben({ datum: tag.datum, bezuege: [{ thema_id: thema, ziel_id: DEMO_ZIELE.abr }] })).toMatchObject({ code: "22023", fehler: "Dieses Ziel passt nicht zu dieser Aufgabe" });
    expect(z.zielbezugSchreiben({ datum: tag.datum, bezuege: [{ thema_id: thema, ziel_id: DEMO_ZIELE.benEntw }] })).toMatchObject({ code: "22023" });
    expect(z.zielbezugSchreiben({ datum: tag.datum, bezuege: [{ thema_id: thema, hindernis_art: "technik" }] }).fehler).toMatch(/^Hindernis kurz beschreiben/);
    expect(z.zielbezugSchreiben({ datum: tag.datum, bezuege: [{ thema_id: thema, ziel_id: DEMO_ZIELE.dispo, bewertung: 1 }] })).toMatchObject({ code: "22023" });
    expect(z.zielbezugSchreiben({ datum: tag.datum, bezuege: [{ thema_id: thema, ziel_id: DEMO_ZIELE.dispo }] }).bezuege)
      .toContainEqual({ thema_id: thema, ziel_id: DEMO_ZIELE.dispo, hindernis_art: null });
    for (const msg of ["Dieses Ziel passt nicht zu dieser Aufgabe", "Bitte zuerst einen Text zu dieser Aufgabe speichern", "Nicht gemessen — kein Messpunkt",
      "Keine Berechtigung — den Stand führt die Person selbst", "Dieses Ziel gilt an diesem Tag nicht"]) expect(MIG, msg).toContain(msg);
  });
  it("jauge : par fonction, jamais profil_id ni uuid de personne ; Verwaltung (une seule auteure) « klein » ; wiederkehrend", () => {
    const { z } = neuerSpeicher();
    const j = z.zieleJauge({ von: Q.von, bis: Q.bis });
    const t = JSON.stringify(j);
    expect(t).not.toMatch(/profil|person|email|autor/i);
    for (const k of DEMO_KONTEN) expect(t).not.toContain(k.profil_id);
    expect(t).not.toContain(DEMO_ZIELE.annaEntw);
    expect(j.ziele.find((x) => x.funktion_id === "verwaltung")).toEqual({ ziel_id: DEMO_ZIELE.verw, funktion_id: "verwaltung", klein: true, n_bezuege: null, letzte_hindernisse: [] });
    // correctif E (seuil PAR CASE, verdict be-2b08 n° 1) : en démo, seule Anna écrit les Hindernisse de la Disposition
    // (deux auteurs sur la fonction, un seul par case) → ses cases sont tues, le total d'équipe aussi, aucun extrait
    expect(j.tafel.filter((c) => c.funktion_id === "disposition"), "cases d'une seule auteure : tues").toEqual([]);
    // k97p cl36 (R2) : part cachée d'une seule personne → comptée sans elle, Art omise à 0 (jamais une clé null)
    expect(j.team.hindernis_tage).not.toHaveProperty("rueckmeldung");
    for (const [art, n] of Object.entries(j.team.hindernis_tage)) expect(n, art).toEqual(expect.any(Number));
    expect(j.team.n_bezuege).toEqual(expect.any(Number));
    // k97p cl36 (R1) : « zuletzt » d'une Zielkarte ne cite qu'une Art dont la case est VISIBLE dans la Tafel
    for (const x of j.ziele) for (const art of x.letzte_hindernisse) {
      expect(j.tafel.some((c) => c.funktion_id === x.funktion_id && c.art === art && !c.klein), `${x.funktion_id} × ${art}`).toBe(true);
    }
    expect(j.ziele.find((x) => x.ziel_id === DEMO_ZIELE.dispo).letzte_hindernisse, "cases d'une seule auteure : « zuletzt » se tait").toEqual([]);
    expect(j.team.n_bezuege).toBeGreaterThanOrEqual(j.ziele.reduce((a, x) => a + (x.n_bezuege || 0), 0));
    expect(z.hindernisAuszuege({ funktion: "disposition", art: "rueckmeldung", von: Q.von, bis: Q.bis })).toEqual({ klein: true, auszuege: [] });
  });
  it("R2 · démo = serveur : une ligne klein par fonction klein ; total − cases visibles = 0 ou total tu ; trimestre seul (22023)", () => {
    const { z } = neuerSpeicher();
    const j = z.zieleJauge({ von: Q.von, bis: Q.bis });
    expect(j.tafel.filter((c) => c.funktion_id === "verwaltung")).toEqual([{ funktion_id: "verwaltung", art: null, klein: true, n_tage: null, wiederkehrend: null }]);
    for (const [art, n] of Object.entries(j.team.hindernis_tage)) {
      if (n == null) continue;
      const sichtbar = new Set(j.tafel.filter((c) => c.art === art && !c.klein).map((c) => c.funktion_id));
      expect(sichtbar.size, art + " : une case visible au moins").toBeGreaterThan(0);
    }
    const kleinArten = Object.entries(j.team.hindernis_tage).filter(([, n]) => n == null).map(([a]) => a);
    for (const art of kleinArten) expect(j.tafel.some((c) => c.art === art && !c.klein), art).toBe(false);
    expect(istFehler(z.zieleJauge({ von: "2026-11-01", bis: "2026-11-30" }))).toBe(true);
    expect(istFehler(z.hindernisAuszuege({ funktion: "disposition", art: "rueckmeldung", von: "2026-11-01", bis: Q.bis }))).toBe(true);
  });
});

describe("③ la porte : chaque méthode appelle SA RPC", () => {
  it("noms et paramètres", async () => {
    await zieleRepository.zieleLesen({ von: Q.von, bis: Q.bis });
    await zieleRepository.zieleSchreiben([{ art: "janein", ziel_id: "x", erfuellt: true, version: 1 }]);
    await zieleRepository.messpunktSchreiben({ ziel_id: "z", datum: HEUTE, wert: "7", notiz: "" });
    await zieleRepository.zielbezugSchreiben({ datum: HEUTE, bezuege: [{ thema_id: "t", ziel_id: "", hindernis_art: "technik" }] });
    await zieleRepository.zieleJauge({ von: Q.von, bis: Q.bis });
    await zieleRepository.hindernisAuszuege({ funktion: "disposition", art: "technik", von: Q.von, bis: Q.bis });
    expect(aufrufe).toEqual([
      ["tagesbericht_ziele_lesen", { p_von: Q.von, p_bis: Q.bis }],
      ["tagesbericht_ziele_schreiben", { p_ops: [{ art: "janein", ziel_id: "x", erfuellt: true, version: 1 }] }],
      ["tagesbericht_messpunkt_schreiben", { p_ziel_id: "z", p_datum: HEUTE, p_wert: 7, p_notiz: null }],
      ["tagesbericht_zielbezug_schreiben", { p_datum: HEUTE, p_bezuege: [{ thema_id: "t", ziel_id: null, hindernis_art: "technik" }] }],
      ["tagesbericht_ziele_jauge", { p_von: Q.von, p_bis: Q.bis }],
      ["tagesbericht_hindernis_auszuege", { p_funktion: "disposition", p_art: "technik", p_von: Q.von, p_bis: Q.bis }],
    ]);
    expect(await zieleRepository.zieleSchreiben([])).toMatchObject({ code: "22023" });
    expect(aufrufe).toHaveLength(6);
  });
  it("sous DEMO : le magasin répond, aucune requête", async () => {
    Z.demo = true;
    const r = await zieleRepository.zieleLesen({ von: Q.von, bis: Q.bis });
    expect(Array.isArray(r.ziele)).toBe(true);
    expect(aufrufe).toEqual([]);
  });
});

/** Un rapport de démo (Anna) pour l'éditeur du jour. */
const berichtAnna = (tb) => tb.lesen({ von: "2026-11-01", bis: HEUTE });
const zeilen = [{ profil_id: "p1", name: "Anna Arndt", k: { status: { buero: 3 }, themen: 4, geplant: 2, ziel: 3, erfasst: 3, offen: 1 } }];

describe("④ clé AUS (module an, tagesbericht:ziele absente ou « aus ») : l'écran d'hier", () => {
  it("aucune bascule : tagesberichtZieleAn faux ; Status-Spiegel avec « Zielbezüge » ; ThemaKarte sans bloc ; TagEditor sans « Bezug zu Ziel »", () => {
    for (const k of [{}, AUS, { ...AUS, "tagesbericht:ziele": "aus" }, { "tagesbericht:ziele": "an" }]) {
      Z.karte = k;
      expect(tagesberichtZieleAn(), JSON.stringify(k)).toBe(false);
      expect(text(createElement(StatusSpiegel, { zeilen }))).toContain("Zielbezüge");
    }
    Z.karte = AUS;
    const thema = { id: "t1", titel: "Aufgabe" };
    expect(html(createElement(ThemaKarte, { thema, nr: 1, idPraefix: "x" }))).toBe(html(createElement(ThemaKarte, { thema, nr: 1, idPraefix: "x", zusatz: null })));
    const { tb } = neuerSpeicher();
    const b = berichtAnna(tb);
    const aus = html(createElement(TagEditor, { bericht: b, datum: "2026-11-20" }));
    expect(aus).not.toMatch(/tb-ziel|Bezug zu Ziel/);
  });
  it("Tagesberichte Team : pas d'onglet « Ziele » ; la bande reçoit les Bereiche d'hier ; Mein Tagesbericht sans « Meine Ziele »", () => {
    Z.karte = AUS;
    const t = html(createElement(TagesberichteTeam, { heute: HEUTE }));
    expect(t).not.toContain('data-reiter="ziele"');
    expect(Z.meldungen.at(-1)[1].bereiche.map((x) => x.id)).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    expect(html(createElement(TagesberichteTeam, { heute: HEUTE, start: "ziele" }))).toContain('data-panel="cockpit"');
    expect(html(createElement(MeinTagesbericht, { heute: HEUTE }))).not.toContain("Meine Ziele");
  });
});

describe("⑤ clé AN", () => {
  it("TagEditor : « Bezug zu Ziel » et « Hindernis » sous chaque tâche ; Status-Spiegel sans la colonne par personne", () => {
    Z.karte = AN;
    expect(tagesberichtZieleAn()).toBe(true);
    const { tb } = neuerSpeicher();
    const b = berichtAnna(tb);
    const an = html(createElement(TagEditor, { bericht: b, datum: "2026-11-20" }));
    const n = (an.match(/class="tb-thema"/g) || []).length;
    expect(n).toBeGreaterThan(0);
    expect((an.match(/class="tb-ziel-bezug"/g) || []).length).toBe(n);
    expect(an).toContain("Bezug zu Ziel");
    expect(an).toContain("Hindernis");
    // en lecture (la GF) : rien de neuf
    expect(html(createElement(TagEditor, { bericht: b, datum: "2026-11-20", nurLesen: true }))).not.toContain("tb-ziel-bezug");
    const sp = text(createElement(StatusSpiegel, { zeilen }));
    expect(sp).not.toContain("Zielbezüge");
    expect(sp).toContain("geplante Einträge");
  });
  it("Tagesberichte Team : l'onglet « Ziele » en dernier ; la bande le reçoit", () => {
    Z.karte = AN;
    const t = html(createElement(TagesberichteTeam, { heute: HEUTE }));
    expect([...t.matchAll(/data-reiter="([a-z]+)"/g)].map((m) => m[1])).toEqual(["cockpit", "kalender", "lesen", "stamm", "ziele"]);
    expect(Z.meldungen.at(-1)[1].bereiche.map((x) => x.id)).toEqual(["cockpit", "kalender", "lesen", "stamm", "ziele"]);
    expect(html(createElement(TagesberichteTeam, { heute: HEUTE, start: "ziele" }))).toContain('data-panel="ziele"');
  });
  it("onglet « Ziele » : Zielkarten, finalité, « kleine Gruppe », Hindernis-Tafel SANS aucun nom, wiederkehrend ; aucun rang", () => {
    Z.karte = AN;
    const { tb, z } = neuerSpeicher();
    queryClient.setQueryData(zieleSchluessel(Q.von, Q.bis), z.zieleLesen({ von: Q.von, bis: Q.bis }));
    queryClient.setQueryData(jaugeSchluessel(Q.von, Q.bis), z.zieleJauge({ von: Q.von, bis: Q.bis }));
    queryClient.setQueryData(stammSchluessel(), tb.stammLesen());
    const namen = Object.fromEntries(DEMO_KONTEN.map((k) => [k.profil_id, k.name]));
    const m = html(createElement(ZieleTeam, { heute: HEUTE, namen }));
    expect(m).toContain("Rückfragen der Baustellen schneller schließen");
    expect(m).toContain("Q4 2026");
    expect(m).toContain(ZWECK_SATZ);
    expect(m).toContain("Stand der Arbeit, nicht der Person.");
    expect(m).toContain(KLEIN_TEXT);
    const tafel = m.slice(m.indexOf("tb-ziel-tafel-bereich"), m.indexOf("Entwicklungsziele</h3>"));
    // correctif E : les cases d'une seule auteure sont tues — aucun compte, aucun bouton d'extraits, ni « wiederkehrend »
    expect(tafel).not.toContain("data-zelle=");
    expect(tafel).not.toContain("wiederkehrend");
    for (const k of DEMO_KONTEN) { expect(tafel).not.toContain(k.name); expect(tafel).not.toContain(k.profil_id); }
    // une case de deux auteurs (jauge du serveur) : son compte, « wiederkehrend », toujours sans nom
    const jx = z.zieleJauge({ von: Q.von, bis: Q.bis });
    queryClient.setQueryData(jaugeSchluessel(Q.von, Q.bis), { ...jx, tafel: [...jx.tafel,
      { funktion_id: "disposition", art: "rueckmeldung", klein: false, n_tage: 4, wiederkehrend: true }] });
    const m2 = html(createElement(ZieleTeam, { heute: HEUTE, namen }));
    const tafel2 = m2.slice(m2.indexOf("tb-ziel-tafel-bereich"), m2.indexOf("Entwicklungsziele</h3>"));
    expect(tafel2).toContain('data-zelle="disposition:rueckmeldung"');
    expect(tafel2).toContain("wiederkehrend");
    for (const k of DEMO_KONTEN) expect(tafel2).not.toContain(k.name);
    // les Entwicklungsziele : listés avec leur personne, sans compte ni taux
    expect(m).toContain("Vertretung Abrechnung sicher übernehmen");
    expect(m).not.toMatch(/Rang|Platz \d|Top|Flop|Note|Punkte|Bewertungsskala|Quote/);
    expect(m).not.toMatch(/<select/);
  });
  it("Meine Ziele : la même carte, ses Entwicklungsziele avec SON Stand ; aucun compte", () => {
    Z.karte = AN;
    const { tb, z } = neuerSpeicher();
    const b = berichtAnna(tb);
    queryClient.setQueryData(zieleSchluessel(Q.von, Q.bis), z.zieleLesen({ von: Q.von, bis: Q.bis }));
    const m = html(createElement(MeineZiele, { heute: HEUTE, profilId: DEMO_PROFILE.anna, bericht: b, offenStart: true }));
    expect(m).toContain("Meine Ziele");
    expect(m).toContain("Mein Stand");
    expect(m).toContain("Vertretung Abrechnung sicher übernehmen");
    expect(m).not.toContain("Schulung Tabellenkalkulation");   // l'Entwicklungsziel de Ben, jamais chez Anna
    expect(m).not.toContain("Zielbezüge im Zeitraum");         // aucun compte côté personne
    expect(m).toContain("Messpunkt übernehmen");              // Anna tient la Disposition (haupt)
    expect(html(createElement(MeinTagesbericht, { heute: HEUTE }))).toContain("Meine Ziele");
    expect(html(createElement(MeinTagesbericht, { heute: HEUTE, nurLesen: true, profil: DEMO_PROFILE.ben }))).not.toContain("Meine Ziele");
  });
});

describe("k97p n° 10 / 11 · Ziele client", () => {
  it("n° 11 · messwertLesen : ganze Zahl 0 … 1 000 000 ; décimal, signe, lettres, trop grand → fehler ; vide → null", async () => {
    const { messwertLesen } = await import("../ziele.js");
    expect(messwertLesen("")).toEqual({ wert: null });
    expect(messwertLesen(" 7 ")).toEqual({ wert: 7 });
    expect(messwertLesen("0")).toEqual({ wert: 0 });
    for (const x of ["7.5", "7,5", "-3", "1e3", "abc", "1000001"]) expect(messwertLesen(x).fehler, x).toBeTruthy();
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/ZielKarte.jsx"), "utf8");
    expect(quelle).toContain("messwertLesen(wert)");
    expect(quelle).not.toMatch(/Number\(wert\)/);
  });
  it("n° 10 · MeineZiele : EntwicklungsStand est clé par objectif (z.id), jamais par version (la Notiz en cours survit à un Meilenstein)", () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/MeineZiele.jsx"), "utf8");
    expect(quelle).toMatch(/<EntwicklungsStand key=\{z\.id\}/);
    expect(quelle).not.toMatch(/key=\{z\.version\}/);
  });
});
