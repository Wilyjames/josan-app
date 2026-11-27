// ============================================================
//  TAGESBERICHT · BANC DU TEAM-COCKPIT (lot A6).
//  Une forme Team de DÉMO (quatre personnes inventées, aucune donnée réelle) et des
//  DOUBLES de hooks.js (A3) et logic.js (A2) : ce banc juge l'écran, pas le calcul.
//  Pas de DOM dans le dépôt : le rendu se lit en HTML statique (react-dom/server), et les
//  clics se jouent sur l'arbre des éléments (les composants de l'écran sont purs ;
//  seul TeamCockpit porte des hooks, et il est jugé par le rendu statique).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// ---------- les doubles ----------
const wochentag = (iso) => { const d = new Date(iso + "T12:00:00Z").getUTCDay(); return d >= 1 && d <= 5; };
const plus = (iso, n) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + n)).toISOString().slice(0, 10);
const tageVonBis = (von, bis) => { const out = []; for (let d = von; d <= bis; d = plus(d, 1)) out.push(d); return out; };
const stundenVon = (t) => { if (!t.von || !t.bis) return null; const m = (s) => +s.slice(0, 2) * 60 + +s.slice(3, 5); return (m(t.bis) - m(t.von)) / 60; };
const erfasstD = (t) => (t.n_erledigt + t.n_geplant + t.n_ziel) > 0 || ["urlaub", "krank", "frei"].includes(t.status);

const LOGIK = vi.hoisted(() => ({ form: "liste", aufrufe: 0 }));
const SCHREIBEN = vi.hoisted(() => ({ tagSchreiben: vi.fn(), stammSchreiben: vi.fn(), useTagSpeichern: vi.fn(), useStamm: vi.fn(), useBericht: vi.fn() }));
let HOOK = null;

function sollD(von, bis, { heute, ab } = {}) {
  const a = ab && ab > von ? ab : von, b = heute && heute < bis ? heute : bis;
  return a > b ? [] : tageVonBis(a, b).filter(wochentag);
}
function kennzahlenD(person, von, bis, heute) {
  const tage = person.tage.filter((t) => t.datum >= von && t.datum <= bis && t.datum <= heute);
  const ab = person.funktionen.map((f) => f.gueltig_ab).sort()[0];
  const feiertag = new Set(tage.filter((t) => t.status === "feiertag").map((t) => t.datum));
  const soll = sollD(von, bis, { heute, ab }).filter((d) => !feiertag.has(d));
  const erf = tage.filter(erfasstD);
  const erfWerk = erf.filter((t) => wochentag(t.datum) && soll.includes(t.datum));
  const mitZeit = erf.filter((t) => stundenVon(t) !== null);
  const ohneZeit = erf.filter((t) => stundenVon(t) === null && !["urlaub", "krank", "frei", "feiertag"].includes(t.status));
  const stunden = mitZeit.reduce((a, t) => a + stundenVon(t), 0);
  const status = {};
  for (const t of tage) if (t.status) status[t.status] = (status[t.status] || 0) + 1;
  return {
    erfasst: erfWerk.length, soll: soll.length, offen: soll.length - erfWerk.length,
    wochenende: erf.filter((t) => !wochentag(t.datum)).length, stunden, tageMitZeit: mitZeit.length,
    ohneZeit: ohneZeit.length, schnitt: mitZeit.length ? stunden / mitZeit.length : null,
    quote: soll.length ? Math.min(1, erfWerk.length / soll.length) : null, einsatz: mitZeit.length, status,
    themen: tage.reduce((a, t) => a + t.n_erledigt, 0), geplant: tage.reduce((a, t) => a + t.n_geplant, 0),
    ziel: tage.reduce((a, t) => a + t.n_ziel, 0), nachgetragen: tage.filter((t) => t.nachgetragen).length,
  };
}
function teamKennzahlenD(team, von, bis, heute) {
  LOGIK.aufrufe += 1;
  const liste = team.personen.map((p) => ({ profil_id: p.profil_id, ...kennzahlenD(p, von, bis, heute) }));
  if (LOGIK.form === "karte") return { personen: Object.fromEntries(liste.map((k) => [k.profil_id, { kennzahlen: k }])) }; // sans total : l'écran somme
  return { personen: liste, gesamt: null };
}

vi.mock("../logic.js", () => ({
  teamKennzahlen: (...a) => teamKennzahlenD(...a),
  sollTage: (...a) => sollD(...a),
  stundenText: (n) => String(Math.round(n * 10) / 10).replace(".", ",") + " Std.",
}));
vi.mock("../hooks.js", () => ({
  useTeam: () => HOOK, useTagSpeichern: SCHREIBEN.useTagSpeichern, useStamm: SCHREIBEN.useStamm, useBericht: SCHREIBEN.useBericht,
}));
vi.mock("../repository.js", () => ({
  tagesberichtRepository: { lesen: vi.fn(), team: vi.fn(), stammLesen: vi.fn(), tagSchreiben: SCHREIBEN.tagSchreiben, stammSchreiben: SCHREIBEN.stammSchreiben },
}));

import TeamCockpit, { TeamCockpitAnsicht, cockpitDaten, teamZustand, monateIn, KACHELN } from "../components/TeamCockpit.jsx";
import KachelReihe from "../components/KachelReihe.jsx";
import PersonenKarten, { farbeFuer, monogramm } from "../components/PersonenKarten.jsx";
import MonatsMatrix, { heatTage, heatStunden } from "../components/MonatsMatrix.jsx";
import StatusSpiegel, { balkenTeile } from "../components/StatusSpiegel.jsx";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";
import { REGISTERFARBEN, STATUS } from "../konstanten.js";

// ---------- la forme Team de démo (personnes inventées) ----------
const VON = "2026-10-01", BIS = "2026-11-30", HEUTE = "2026-11-24";
const tag = (datum, x = {}) => ({ datum, status: "buero", von: "09:00", bis: "17:30", nachgetragen: false, n_erledigt: 2, n_geplant: 1, n_ziel: 1, ...x });
const werktage = (von, bis) => tageVonBis(von, bis).filter(wochentag);
const funk = (ab, art = "haupt", id = "f-buero") => ({ funktion_id: id, art, gueltig_ab: ab, gueltig_bis: null });

function demoTeam() {
  const anna = werktage(VON, HEUTE).map((d) => tag(d));
  anna.push(tag("2026-11-21", { status: "einsatz", von: "08:00", bis: "12:00", n_geplant: 0, n_ziel: 0 }));   // un samedi
  const ben = werktage(VON, "2026-11-20").map((d) =>
    d === "2026-11-10" ? tag(d, { status: "urlaub", von: null, bis: null, n_erledigt: 0, n_geplant: 0, n_ziel: 0 })
      : d === "2026-11-12" ? tag(d, { von: null, bis: null, n_geplant: 0, n_ziel: 0 })
        : d === "2026-10-15" ? tag(d, { nachgetragen: true }) : tag(d));
  const clara = werktage("2026-11-02", HEUTE).map((d) =>
    d === "2026-11-05" || d === "2026-11-06" ? tag(d, { status: "einsatz", von: "07:00", bis: "16:00" })
      : d === "2026-11-16" ? tag(d, { status: "krank", von: null, bis: null, n_erledigt: 0, n_geplant: 0, n_ziel: 0 }) : tag(d));
  const david = [tag("2026-10-01"), tag("2026-10-02", { n_erledigt: 0, n_geplant: 0, n_ziel: 0 })];   // statut seul : pas saisi
  return {
    standard: { von: "09:00", bis: "17:30" },
    personen: [
      { profil_id: "p-ben", email: "ben.bauer@example.test", person: null, funktionen: [funk("2026-10-01"), funk("2026-10-01", "vertretung", "f-lager")], tage: ben },
      { profil_id: "p-anna", email: "anna.arndt@example.test", person: { std_von: "09:00", std_bis: "17:30", farbe: "saphir" }, funktionen: [funk("2026-01-01")], tage: anna },
      { profil_id: "p-david", email: "david.dorn@example.test", person: null, funktionen: [funk("2026-10-01", "haupt", "f-lager")], tage: david },
      { profil_id: "p-clara", email: "clara.conrad@example.test", person: { std_von: "08:00", std_bis: "16:30", farbe: "smaragd" }, funktionen: [funk("2026-11-02")], tage: clara },
    ],
  };
}
const NAMEN = { "p-anna": "Anna Arndt", "p-ben": "Ben Bauer", "p-clara": "Clara Conrad" };   // David : pas de nom → l'e-mail
const FUNKTIONEN = { "f-buero": "Büroorganisation", "f-lager": "Lager" };

// ---------- un rendu d'arbre, pour jouer les clics sans DOM ----------
function entfalten(n) {
  if (Array.isArray(n)) return n.map(entfalten);
  if (!n || typeof n !== "object") return n;
  if (typeof n.type === "function") return entfalten(n.type(n.props));
  const kinder = n.props && n.props.children !== undefined ? entfalten(n.props.children) : undefined;
  return { type: n.type, props: { ...n.props, children: kinder } };
}
function alle(n, pruef, out = []) {
  if (Array.isArray(n)) { n.forEach((x) => alle(x, pruef, out)); return out; }
  if (!n || typeof n !== "object") return out;
  if (pruef(n)) out.push(n);
  alle(n.props.children, pruef, out);
  return out;
}
const text = (n) => (Array.isArray(n) ? n.map(text).join("") : n == null || typeof n === "boolean" ? "" : typeof n !== "object" ? String(n) : text(n.props.children));
const knopf = (baum, inhalt) => alle(baum, (n) => n.type === "button" && text(n).includes(inhalt))[0];
const klassen = (n) => String(n.props.className || "").split(/\s+/);

const daten = () => cockpitDaten({ team: demoTeam(), von: VON, bis: BIS, heute: HEUTE, namen: NAMEN, funktionsNamen: FUNKTIONEN });
const ansicht = (props = {}) => entfalten(createElement(TeamCockpitAnsicht, { daten: daten(), filter: null, onFilter: () => {}, ...props }));

beforeEach(() => { LOGIK.form = "liste"; HOOK = { team: demoTeam(), laedt: false, fehler: null }; Object.values(SCHREIBEN).forEach((f) => f.mockClear()); });

describe("TeamCockpit — l'écran entier (useTeam + teamKennzahlen)", () => {
  it("les six blocs, dans l'ordre du classeur", () => {
    const h = renderToStaticMarkup(<TeamCockpit von={VON} bis={BIS} heute={HEUTE} namen={NAMEN} />);
    const ordre = [...h.matchAll(/data-block="([a-z-]+)"/g)].map((m) => m[1]);
    expect(ordre).toEqual(["kacheln", "personen", "matrix-tage", "matrix-stunden", "spiegel", "legende"]);
    expect(h).toContain("Erfasste Tage je Monat");
    expect(h).toContain("Arbeitsstunden je Monat");
  });

  it("les dix tuiles : libellés du classeur et valeurs de l'équipe", () => {
    const h = renderToStaticMarkup(<TeamCockpit von={VON} bis={BIS} heute={HEUTE} namen={NAMEN} />);
    const kacheln = [...h.matchAll(/data-kachel="([A-Za-z]+)"/g)].map((m) => m[1]);
    expect(kacheln).toEqual(["mitarbeiter", "erfasst", "soll", "offen", "einsatz", "stunden", "schnitt", "quote", "ohneZeit", "nachgetragen"]);
    for (const l of ["Mitarbeiter", "erfasste Tage", "Soll bis heute", "offene Tage", "Einsatztage", "Gesamtstunden", "Ø Std./Tag", "Erfassungsquote", "ohne Zeit", "nachgetragen"])
      expect(h).toContain(l);
    const d = daten();
    expect(d.personen).toHaveLength(4);
    const summe = (key) => d.personen.reduce((a, p) => a + p.k[key], 0);
    expect(d.gesamt.erfasst).toBe(summe("erfasst"));
    expect(d.gesamt.offen).toBe(summe("offen"));
    expect(d.gesamt.nachgetragen).toBe(1);
    expect(d.gesamt.ohneZeit).toBeGreaterThan(0);
    expect(h).toMatch(/data-kachel="mitarbeiter"[^>]*><span class="tb-kachel-wert">4</);
    expect(h).toContain("am Wochenende");   // le samedi d'Anna, compté à part
  });

  it("les noms : la prop namen, sinon l'e-mail ; triés", () => {
    const d = daten();
    expect(d.personen.map((p) => p.name)).toEqual(["Anna Arndt", "Ben Bauer", "Clara Conrad", "david.dorn@example.test"]);
  });

  it("le résultat de teamKennzahlen se lit aussi en dictionnaire, et sans total l'écran somme", () => {
    LOGIK.form = "karte";
    const d = daten();
    LOGIK.form = "liste";
    const ref = daten();
    expect(d.gesamt.erfasst).toBe(ref.gesamt.erfasst);
    expect(d.gesamt.soll).toBe(ref.gesamt.soll);
    expect(d.personen.map((p) => p.k.offen)).toEqual(ref.personen.map((p) => p.k.offen));
  });

  it("chargement, accès refusé, équipe vide", () => {
    HOOK = { laedt: true };
    expect(renderToStaticMarkup(<TeamCockpit von={VON} bis={BIS} heute={HEUTE} />)).toContain("Lade Tagesberichte");
    HOOK = { fehler: { fehler: "permission denied", code: "42501" } };
    const h = renderToStaticMarkup(<TeamCockpit von={VON} bis={BIS} heute={HEUTE} />);
    expect(h).toContain("tb-fehler");
    expect(h).toContain("Kein Zugriff");
    HOOK = { data: { standard: {}, personen: [] }, isLoading: false };
    expect(renderToStaticMarkup(<TeamCockpit von={VON} bis={BIS} heute={HEUTE} />)).toContain("Noch keine Person");
  });

  it("teamZustand lit les formes possibles de useTeam", () => {
    const t = demoTeam();
    expect(teamZustand({ team: t }).team).toBe(t);
    expect(teamZustand({ daten: t }).team).toBe(t);
    expect(teamZustand({ data: t, isLoading: false }).team).toBe(t);
    expect(teamZustand(t).team).toBe(t);
    expect(teamZustand({ data: { fehler: "Ungültig", code: "22023" } }).fehler).toEqual({ text: "Ungültig", code: "22023" });
    expect(teamZustand(undefined).laedt).toBe(true);
  });

  it("les mois de la période, bornés", () => {
    expect(monateIn("2026-10-15", "2026-12-03").map((m) => [m.monat, m.von, m.bis])).toEqual([
      [10, "2026-10-15", "2026-10-31"], [11, "2026-11-01", "2026-11-30"], [12, "2026-12-01", "2026-12-03"]]);
    expect(monateIn("2026-12-01", "2027-01-31").map((m) => m.label)).toEqual(["Dez 2026", "Jan 2027"]);
    expect(monateIn("2026-12-01", "2026-11-01")).toEqual([]);
  });
});

describe("KachelReihe — une tuile filtre la liste", () => {
  it("clic sur « offene Tage » → filtre ; la liste nomme les personnes et les dates manquantes", () => {
    const onFilter = vi.fn();
    knopf(ansicht({ onFilter }), "offene Tage").props.onClick();
    expect(onFilter).toHaveBeenCalledWith("offen");

    const baum = ansicht({ filter: "offen", onFilter });
    const liste = alle(baum, (n) => n.props["data-filter"] === "offen")[0];
    expect(liste).toBeTruthy();
    const personen = alle(liste, (n) => n.type === "tr" && n.props["data-person"]).map((n) => n.props["data-person"]);
    expect(personen).not.toContain("p-anna");                    // tout saisi
    expect(personen).toEqual(expect.arrayContaining(["p-ben", "p-david"]));
    const ben = alle(liste, (n) => n.props["data-person"] === "p-ben")[0];
    const tage = alle(ben, (n) => n.props["data-tage"] !== undefined)[0].props["data-tage"].split(",");
    expect(tage).toEqual(["2026-11-23", "2026-11-24"]);           // Urlaub compte comme saisi
    expect(text(ben)).toContain("23.11. · 24.11.");
    const david = alle(liste, (n) => n.props["data-person"] === "p-david")[0];
    expect(alle(david, (n) => n.props["data-tage"] !== undefined)[0].props["data-tage"]).toContain("2026-10-02");   // statut seul : manque

    // la tuile active le dit, et un second clic lève le filtre
    const aktiv = alle(baum, (n) => n.props["data-kachel"] === "offen")[0];
    expect(aktiv.props["aria-pressed"]).toBe("true");
    aktiv.props.onClick();
    expect(onFilter).toHaveBeenLastCalledWith(null);
    knopf(liste, "Filter aufheben").props.onClick();
    expect(onFilter).toHaveBeenLastCalledWith(null);
  });

  it("« ohne Zeit » et « nachgetragen » listent leurs jours ; un nom ouvre la personne", () => {
    const onPersonOeffnen = vi.fn();
    const oz = alle(ansicht({ filter: "ohneZeit", onPersonOeffnen }), (n) => n.props["data-filter"] === "ohneZeit")[0];
    const zeilen = alle(oz, (n) => n.type === "tr" && n.props["data-person"]);
    expect(zeilen.map((z) => z.props["data-person"])).toEqual(["p-ben"]);   // l'Urlaub de Ben et le Krank de Clara n'ont pas à porter d'heure
    expect(alle(zeilen[0], (n) => n.props["data-tage"] !== undefined)[0].props["data-tage"]).toBe("2026-11-12");
    knopf(zeilen[0], "Ben Bauer").props.onClick();
    expect(onPersonOeffnen).toHaveBeenCalledWith("p-ben");
    const na = alle(ansicht({ filter: "nachgetragen" }), (n) => n.props["data-filter"] === "nachgetragen")[0];
    expect(text(na)).toContain("15.10.");
  });

  it("chaque tuile est un bouton (aria-pressed), et la liste se tait sans filtre", () => {
    const h = renderToStaticMarkup(<KachelReihe kacheln={[{ key: "a", label: "A", wert: 1 }, { key: "b", label: "B", wert: 2, hinweis: "x" }]} aktiv="b" />);
    expect(h.match(/<button type="button" class="tb-kachel"/g)).toHaveLength(2);
    expect(h).toContain('aria-pressed="false"');
    expect(h).toContain('aria-pressed="true"');
    expect(alle(ansicht(), (n) => n.props["data-filter"])).toHaveLength(0);
    for (const k of KACHELN) expect(alle(ansicht({ filter: k.key }), (n) => n.props["data-filter"] === k.key)).toHaveLength(1);
  });
});

describe("PersonenKarten — Schnellzugriff", () => {
  it("une carte par personne : couleur, monogramme, nom, quote du mois, dernier jour, fonctions", () => {
    const baum = ansicht();
    const karten = alle(baum, (n) => n.type === "button" && klassen(n).includes("tb-person-karte"));
    expect(karten.map((k) => k.props["data-person"])).toEqual(["p-anna", "p-ben", "p-clara", "p-david"]);
    expect(klassen(karten[0])).toContain("tb-farbe-saphir");
    expect(klassen(karten[2])).toContain("tb-farbe-smaragd");
    const mono = alle(karten[0], (n) => klassen(n).includes("tb-monogramm"))[0];
    expect(text(mono)).toBe("AA");
    expect(klassen(mono)).toContain("tb-farbe-saphir");
    expect(text(karten[0])).toContain("Anna Arndt");
    expect(text(karten[0])).toContain("100 %");
    expect(text(karten[0])).toContain("Zuletzt erfasst: 24.11.2026");
    expect(text(karten[1])).toContain("Zuletzt erfasst: 20.11.2026");
    expect(text(karten[1])).toContain("Büroorganisation · Lager (Vertretung)");
    expect(text(karten[3])).toContain("david.dorn@example.test");
    expect(text(alle(karten[3], (n) => klassen(n).includes("tb-monogramm"))[0])).toBe("DD");
  });

  it("sans couleur : une rotation STABLE sur REGISTERFARBEN (même id, même couleur, quel que soit l'ordre)", () => {
    const keys = REGISTERFARBEN.map((f) => f.key);
    expect(keys).toContain(farbeFuer("p-ben", null));
    expect(farbeFuer("p-ben", null)).toBe(farbeFuer("p-ben", undefined));
    expect(farbeFuer("p-ben", "kein-jeton")).toBe(farbeFuer("p-ben", null));
    expect(farbeFuer("p-ben", "rubin")).toBe("rubin");
    const ids = Array.from({ length: 40 }, (_, i) => "id-" + i);
    expect(new Set(ids.map((i) => farbeFuer(i))).size).toBeGreaterThan(6);   // la rotation se répartit
    const p = (id) => ({ profil_id: id, name: id, quoteText: "", letzterTagText: "", funktionen: [] });
    const farbeIn = (h, id) => new RegExp(`tb-person-karte tb-farbe-([a-z]+)" data-person="${id}"`).exec(h)[1];
    const h1 = renderToStaticMarkup(<PersonenKarten personen={[p("x1"), p("x2")]} />);
    const h2 = renderToStaticMarkup(<PersonenKarten personen={[p("x2"), p("x1")]} />);
    expect(farbeIn(h1, "x1")).toBe(farbeIn(h2, "x1"));
    expect(monogramm("ben.bauer@example.test")).toBe("BB");
    expect(monogramm("")).toBe("?");
  });

  it("clic sur une carte → onPersonOeffnen(profil_id)", () => {
    const onPersonOeffnen = vi.fn();
    const karte = alle(ansicht({ onPersonOeffnen }), (n) => n.props["data-person"] === "p-clara" && n.type === "button")[0];
    karte.props.onClick();
    expect(onPersonOeffnen).toHaveBeenCalledWith("p-clara");
  });
});

describe("MonatsMatrix — personne × mois", () => {
  const matrix = (baum, art) => alle(baum, (n) => n.props["data-matrix"] === art)[0];
  const zeile = (m, id) => alle(m, (n) => n.type === "tr" && n.props["data-person"] === id)[0];
  const zellen = (z) => alle(z, (n) => n.type === "td" || (n.type === "th" && n.props.scope === "row")).map(text);

  it("« Erfasste Tage je Monat » : Okt · Nov · Erfasst · Soll · Offen · Quote, et TEAM GESAMT = la somme", () => {
    const m = matrix(ansicht(), "tage");
    expect(alle(m, (n) => n.type === "th" && n.props.scope === "col").map(text)).toEqual(["Person", "Okt", "Nov", "Erfasst", "Soll", "Offen", "Quote"]);
    const d = daten();
    const team = zellen(zeile(m, "TEAM"));
    expect(team[0]).toBe("TEAM GESAMT");
    const okt = d.personen.reduce((a, p) => a + p.proMonat[0].erfasst, 0);
    const nov = d.personen.reduce((a, p) => a + p.proMonat[1].erfasst, 0);
    expect(team.slice(1, 3)).toEqual([String(okt), String(nov)]);
    expect(Number(team[3])).toBe(okt + nov);
    expect(team[5]).toBe(String(d.gesamt.offen));
    const anna = zellen(zeile(m, "p-anna"));
    expect(anna[6]).toBe("100 %");
    expect(zellen(zeile(m, "p-clara"))[1]).toBe("0");         // affectée en novembre : rien en octobre
  });

  it("carte de chaleur : tb-heat-0…4 sur chaque case", () => {
    const m = matrix(ansicht(), "tage");
    const anna = alle(zeile(m, "p-anna"), (n) => n.type === "button");
    expect(klassen(anna[0])).toContain("tb-heat-4");
    const david = alle(zeile(m, "p-david"), (n) => n.type === "button");
    expect(klassen(david[0])).toContain("tb-heat-1");
    expect(klassen(david[1])).toContain("tb-heat-0");
    expect(heatTage({ soll: 0, erfasst: 0 })).toBe(0);
    expect(heatTage({ soll: 4, erfasst: 3 })).toBe(3);
    expect(heatTage({ soll: 4, erfasst: 2 })).toBe(2);
    expect(heatStunden(0, 10)).toBe(0);
    expect(heatStunden(10, 10)).toBe(4);
    expect(heatStunden(1, 10)).toBe(1);
  });

  it("clic sur une case → onMonatOeffnen(profil_id, jahr, monat)", () => {
    const onMonatOeffnen = vi.fn();
    const m = matrix(ansicht({ onMonatOeffnen }), "tage");
    alle(zeile(m, "p-ben"), (n) => n.type === "button" && n.props["data-monat"] === "2026-11")[0].props.onClick();
    expect(onMonatOeffnen).toHaveBeenCalledWith("p-ben", 2026, 11);
    const s = matrix(ansicht({ onMonatOeffnen }), "stunden");
    alle(zeile(s, "p-anna"), (n) => n.type === "button" && n.props["data-monat"] === "2026-10")[0].props.onClick();
    expect(onMonatOeffnen).toHaveBeenLastCalledWith("p-anna", 2026, 10);
    expect(alle(zeile(m, "TEAM"), (n) => n.type === "button")).toHaveLength(0);   // le total ne s'ouvre pas
  });

  it("« Arbeitsstunden je Monat » : heures, Gesamt, Ø Std./Tag, Einsatztage", () => {
    const m = matrix(ansicht(), "stunden");
    expect(alle(m, (n) => n.type === "th" && n.props.scope === "col").map(text)).toEqual(["Person", "Okt", "Nov", "Gesamt", "Ø Std./Tag", "Einsatztage"]);
    const d = daten();
    const anna = d.personen.find((p) => p.profil_id === "p-anna");
    const z = zellen(zeile(m, "p-anna"));
    expect(z[3]).toBe(new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(anna.k.stunden));
    expect(z[4]).toBe(new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(anna.k.schnitt));
    expect(z[5]).toBe(String(anna.k.einsatz));
    const team = zellen(zeile(m, "TEAM"));
    const total = d.personen.reduce((a, p) => a + p.k.stunden, 0);
    expect(team[3]).toBe(new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(total));
  });

  it("téléphone : chaque grille défile dans son cadre (jamais la page) — par la feuille, sans style en ligne", () => {
    // A9b (24.11, banc visuel TB.2) : le défilement passe des styles en ligne à la feuille (src/styles/tagesbericht.js).
    const h = renderToStaticMarkup(<MonatsMatrix art="tage" monate={[{ jahr: 2026, monat: 11, label: "Nov" }]} zeilen={[]} summe={{ proMonat: [{}], gesamt: {} }} />);
    expect(h).toMatch(/class="tb-matrix"/);
    expect(h).not.toMatch(/<div class="tb-matrix"[^>]*style=/);
    const s = renderToStaticMarkup(<StatusSpiegel zeilen={[]} />);
    expect(s).toMatch(/class="tb-spiegel"/);
    expect(s).not.toMatch(/<div class="tb-spiegel"[^>]*style=/);
    for (const k of ["tb-matrix", "tb-spiegel"]) {
      const regel = TAGESBERICHT_CSS.match(new RegExp("\\n\\." + k + "\\{([^}]*)\\}"));
      expect(regel && regel[1], k).toMatch(/overflow-x:auto/);
      expect(regel && regel[1], k).toMatch(/max-width:100%/);
    }
  });
});

describe("StatusSpiegel", () => {
  it("par personne : les 10 statuts, Themeneinträge, geplante, Zielbezüge, erfasste et offene Tage, barre empilée", () => {
    const baum = ansicht();
    const sp = alle(baum, (n) => klassen(n).includes("tb-spiegel"))[0];
    const kopf = alle(sp, (n) => n.type === "th" && n.props.scope === "col").map(text);
    expect(kopf).toEqual(["Person", ...STATUS.map((s) => s.label), "Themeneinträge", "geplante Einträge", "Zielbezüge", "erfasste Tage", "offene Tage", "Verteilung"]);
    const clara = alle(sp, (n) => n.type === "tr" && n.props["data-person"] === "p-clara")[0];
    const zelle = (key) => text(alle(clara, (n) => n.props["data-status"] === key && n.type === "td")[0]);
    expect(zelle("einsatz")).toBe("2");
    expect(zelle("krank")).toBe("1");
    expect(zelle("urlaub")).toBe("0");
    const balken = alle(clara, (n) => klassen(n).includes("tb-spiegel-balken"))[0];
    const teile = alle(balken, (n) => n.type === "span");
    expect(teile.map((t) => t.props.className)).toEqual(["tb-status-buero", "tb-status-einsatz", "tb-status-krank"]);
    const breite = teile.reduce((a, t) => a + parseFloat(t.props.style.width), 0);
    expect(breite).toBeGreaterThan(99.5);
    expect(breite).toBeLessThan(100.5);
    expect(alle(sp, (n) => n.type === "tr" && n.props["data-person"] === "TEAM")).toHaveLength(1);
    const d = daten();
    const wert = (key) => text(alle(alle(sp, (n) => n.props["data-person"] === "TEAM")[0], (n) => n.props["data-wert"] === key)[0]);
    expect(wert("themen")).toBe(String(d.gesamt.themen));
    expect(wert("offen")).toBe(String(d.gesamt.offen));
    expect(balkenTeile({})).toEqual([]);
  });
});

describe("Légende", () => {
  it("Feiertag, Urlaub, Krank, Frei, Eintrag fehlt, Heute — chacun avec sa pastille", () => {
    const h = renderToStaticMarkup(<TeamCockpit von={VON} bis={BIS} heute={HEUTE} />);
    const leg = h.slice(h.indexOf('class="tb-legende"'));
    expect([...leg.matchAll(/data-legende="([^"]+)"/g)].map((m) => m[1])).toEqual(["Feiertag", "Urlaub", "Krank", "Frei", "Eintrag fehlt", "Heute"]);
    for (const k of ["tb-status-feiertag", "tb-status-urlaub", "tb-status-krank", "tb-status-frei", "tb-monat-tag--offen", "tb-monat-tag--heute"])
      expect(leg).toContain("tb-legende-punkt " + k);
  });
});

describe("hygiène du lot : lecture seule, classes du contrat, pas de couleur, pas de paie", () => {
  const DATEIEN = ["TeamCockpit.jsx", "KachelReihe.jsx", "PersonenKarten.jsx", "MonatsMatrix.jsx", "StatusSpiegel.jsx"];
  const quelle = (f) => readFileSync(fileURLToPath(new URL("../components/" + f, import.meta.url)), "utf8");
  const vertrag = readFileSync(fileURLToPath(new URL("../../../../docs/tagesbericht/VERTRAG-STUFE-A.md", import.meta.url)), "utf8");
  const bloc = vertrag.slice(vertrag.indexOf("## 4."), vertrag.indexOf("## 5."));
  const ERLAUBT = new Set([...bloc.matchAll(/\btb-[a-z0-9-]+/g)].map((m) => m[0]).filter((k) => !k.endsWith("-")));
  // M8 design3c (clé tagesbericht:design) : les classes du lot portent le préfixe tb-cp- (Cockpit) et réemploient la
  //  pastille tb-d3- de la couche commune ; chacune est déclarée dans la feuille (styles.test ①, « EN CLAIR … existe »).
  const PRAEFIXE = ["tb-farbe-", "tb-status-", "tb-heat-", "tb-cp-", "tb-d3-"];
  for (const s of STATUS) ERLAUBT.add("tb-status-" + s.key);              // tb-status-<STATUS_KEYS>
  for (const f of REGISTERFARBEN) ERLAUBT.add("tb-farbe-" + f.key);       // tb-farbe-<REGISTERFARBEN.key>
  const ohneKommentare = (q) => q.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");

  it("aucun appel d'écriture : ni hook d'écriture, ni repository, ni RPC", () => {
    renderToStaticMarkup(<TeamCockpit von={VON} bis={BIS} heute={HEUTE} namen={NAMEN} />);
    for (const f of Object.values(SCHREIBEN)) expect(f).not.toHaveBeenCalled();
    for (const f of DATEIEN) expect(ohneKommentare(quelle(f)), f).not.toMatch(/tagSchreiben|stammSchreiben|useTagSpeichern|useStamm|repository|supabase|\.rpc\(|fetch\(/);
  });

  it("seulement les classes tb-* du contrat §4 (les préfixes construits : farbe, status, heat)", () => {
    const fremd = [];
    for (const f of DATEIEN) {
      for (const m of quelle(f).matchAll(/\btb-[a-z0-9-]*[a-z0-9-]/g)) {
        const k = m[0];
        if (ERLAUBT.has(k)) continue;
        if (PRAEFIXE.includes(k) || k === "tb-cp" || PRAEFIXE.some((p) => p.endsWith("-") && /^tb-(cp|d3)-/.test(p) && k.startsWith(p))) continue;
        fremd.push(f + ": " + k);
      }
    }
    expect(fremd).toEqual([]);
    expect(ERLAUBT.has("tb-kachel")).toBe(true);   // témoin : la liste du contrat est lue
  });

  it("aucune couleur en dur, aucun import de la paie ni du Stundenzettel, aucun nom réel", () => {
    for (const f of DATEIEN) {
      const q = quelle(f);
      expect(q, f).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(q, f).not.toMatch(/rgba?\(|hsla?\(|\b(color|background|border-?color)\s*:/i);
      expect(q, f).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|zeitbefund|stundenzettel)[^"']*["']/i);
    }
  });
});
