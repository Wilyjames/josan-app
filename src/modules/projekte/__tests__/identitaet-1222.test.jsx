// V2 · §5.4 (clé concept:v2_identitaet_1222) — de bout en bout : la copie garde son origine à travers le magasin ; une Schicht
// que deux projets réclament n'est comptée pour aucun. Noms fictifs, aucun montant.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { emptyBlock, packWeek, unpackWeek } from "../../../lib/woche.js";
import { blockMitNeuenSids, wocheMitNeuenSids } from "../../../lib/schichtId.js";
import { markeSetzen, markenVon, IDENTITAET_SCHALTER } from "../../../lib/tagMarken.js";
import { tagDuplizieren, DUP_MODUS } from "../../../lib/tagDuplizieren.js";
import { gehoertZuProjekt } from "../logic.js";
import { NACHTRAG_TRACKER_SCHALTER } from "../einsatzProjekt.js";
import { WOCHENPLAN_PROJEKTE_QK } from "../wochenplanProjekte.js";
import { herkunftVon, nichtZugeordnet, projektFuer, projektUnklar } from "../identitaet1222.js";
import { wocheMessenVoll } from "../../zwillingRegler/leitstand/kette.js";
import { LN_MODUS_INFRAGO_BUERO } from "../../ln/projektBuero.js";
import { projektKaesten } from "../../ln/lnProjektPostfach.js";

const stand = vi.hoisted(() => ({ wert: null }));
vi.mock("../../v2/anschluss/QuellenBand.jsx", () => ({ useAppStand: () => stand.wert }));
vi.mock("../repository.js", async (orig) => { const m = await orig(); return { ...m, projekteRepository: { ...m.projekteRepository, liste: async () => [] } }; });
const { default: Chip } = await import("../components/EinsatzProjektChip.jsx");
const { default: Facette } = await import("../components/ProjektFacette.jsx");

const an = (mehr = {}) => _readFromFuerBank({ [IDENTITAET_SCHALTER]: "an", ...mehr });
const aus = (mehr = {}) => _readFromFuerBank({ ...mehr });
const TRACKER = { [NACHTRAG_TRACKER_SCHALTER]: "an" };
const zeile = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
const TAG = "05.10-11.10.26", MONTAG = new Date(2026, 9, 5).toISOString();

function kasten({ pnr = "", titel = "Musterbau" } = {}) {
  const b = emptyBlock();
  b.titles[0] = titel;
  Object.assign(b.days[0], { uhrzeit: "07:00-15:00", kunde: "Kunde Muster", pnr });
  b.pers = [zeile()];
  b.pers[0].perDay[0] = { funktion: "SI", gemeldet: "Anna Test", abgerechnet: "", auto: "" };
  return b;
}
const woche = (...blocks) => ({ tag: TAG, monday: MONTAG, blocks });
const relu = (w) => unpackWeek(JSON.parse(JSON.stringify(packWeek(w))));
const A = { id: "a", titel: "Alpha", pnr: "9001", lose: [] };
const B = { id: "b", titel: "Beta", pnr: "9001", lose: [] };
const html = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);

beforeEach(() => { queryClient.clear(); stand.wert = null; });
afterEach(() => { _readFromFuerBank(null); queryClient.clear(); });

describe("① une copie a sa propre identité et connaît son origine", () => {
  it("Kasten copié : sid neuf, origine = le sid copié, après un aller-retour par le magasin", () => {
    an();
    const q = kasten(), c = blockMitNeuenSids(JSON.parse(JSON.stringify(q)));
    const w = relu(woche(q, c));
    const [D0, D1] = w.blocks.map((b) => b.days[0]);
    expect(D1.sid).not.toBe(D0.sid);
    expect(D0.sid).toBe(q.days[0].sid);
    expect(markenVon(D1).ursprung).toBe(D0.sid);
    expect(markenVon(D0).ursprung).toBeUndefined();
    expect(c.days.slice(1).every((D) => !D.marken), "un jour vide n'est la copie de rien").toBe(true);
    expect(herkunftVon(D1, [w])).toEqual({ art: "gefunden", datum: "05.10.2026", baustelle: "Musterbau" });
  });
  it("semaine copiée : chaque Schicht planifiée pointe vers la sienne ; la copie d'une copie vers son modèle direct", () => {
    an();
    const w1 = woche(kasten(), kasten({ titel: "Zweitbau" }));
    const w2 = wocheMitNeuenSids(JSON.parse(JSON.stringify(w1)));
    const w3 = wocheMitNeuenSids(JSON.parse(JSON.stringify(w2)));
    w2.blocks.forEach((b, i) => expect(markenVon(b.days[0]).ursprung).toBe(w1.blocks[i].days[0].sid));
    w3.blocks.forEach((b, i) => expect(markenVon(b.days[0]).ursprung).toBe(w2.blocks[i].days[0].sid));
  });
  it("l'original déplacé reste retrouvé ; adapter la copie n'efface pas son origine", () => {
    an();
    const q = kasten(), c = blockMitNeuenSids(q);
    markeSetzen(c.days[0], "kopiertVon", null);
    expect(herkunftVon(c.days[0], [relu(woche(kasten({ titel: "Davor" }), c, q))])).toMatchObject({ art: "gefunden", baustelle: "Musterbau" });
  });
  it("jour dupliqué : l'origine se pose sur une case vide ou remplacée, jamais sur une case seulement complétée", () => {
    an();
    const q = kasten(), sid = q.days[0].sid;
    expect(markenVon(tagDuplizieren(q, 0, 1).block.days[1]).ursprung).toBe(sid);
    expect(markenVon(tagDuplizieren(q, 0, 1, { modus: DUP_MODUS.ERGAENZEN }).block.days[1]).ursprung).toBe(sid);
    q.days[2].kunde = "Anderer Kunde";
    expect(markenVon(tagDuplizieren(q, 0, 2, { modus: DUP_MODUS.ERGAENZEN }).block.days[2]).ursprung).toBeUndefined();
    expect(markenVon(tagDuplizieren(q, 0, 2).block.days[2]).ursprung).toBe(sid);
    expect(markenVon(tagDuplizieren(q, 0, 1, { teile: { infos: false, team: false } }).block.days[1]).ursprung).toBeUndefined();
  });
  it("origine pas lue ou introuvable : dit, jamais deviné", () => {
    an();
    const D = blockMitNeuenSids(kasten()).days[0];
    expect(herkunftVon(D, null)).toEqual({ art: "nicht_gelesen" });
    expect(herkunftVon(D, [])).toEqual({ art: "nicht_gefunden" });
    expect(herkunftVon(kasten().days[0], [])).toBe(null);
  });
  it("AUS : aucune marque posée, le stockage est celui d'hier", () => {
    aus();
    const q = kasten(), c = blockMitNeuenSids(q);
    expect(c.days[0].marken).toBeUndefined();
    expect({ ...c.days[0], sid: "" }).toEqual({ ...q.days[0], sid: "" });
    expect(tagDuplizieren(q, 0, 1).block.days[1].marken).toEqual({ geplant: true, kopiertVon: 0 });
  });
  it("AUS après AN : une copie de copie ne garde pas l'origine d'une autre", () => {
    an();
    const c = blockMitNeuenSids(kasten());
    aus();
    expect(blockMitNeuenSids(c).days[0].marken).toBeUndefined();
    expect(c.days[0].marken.ursprung, "la copie d'avant garde la sienne").toBeTruthy();
  });
});

describe("② un projet ambigu ne reçoit rien", () => {
  const w = () => woche(kasten({ pnr: "9001" }), kasten({ pnr: "9002", titel: "Klarbau" }));
  const C = { id: "c", titel: "Gamma", pnr: "9002", lose: [] };
  it("la mesure des heures : AUS au premier projet, AN « nicht zugeordnet », total inchangé", () => {
    const messen = () => { const m = wocheMessenVoll(w(), { projekte: [A, B, C] }).jeProjekt; return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, [v.projektId, v.glieder[1].stunden]])); };
    aus();
    const vor = messen();
    expect(vor.Alpha[0]).toBe("a");
    an();
    const nach = messen();
    expect(Object.keys(nach).sort()).toEqual(["Gamma", "nicht zugeordnet · Musterbau"]);
    expect(nach["nicht zugeordnet · Musterbau"]).toEqual([null, vor.Alpha[1]]);
    expect(nach.Gamma).toEqual(vor.Gamma);
  });
  it("AUS : projektFuer = le premier qui répond, dans tous les cas", () => {
    aus();
    for (const e of [{ pnr: "9001" }, { pnr: "9002" }, { pnr: "x" }, {}]) for (const l of [[A, B, C], [B, A], [C], []]) {
      expect(projektFuer(l, e)).toBe(l.find((p) => gehoertZuProjekt(p, e)) || null);
      expect(projektUnklar(l, e)).toBe(false);
    }
  });
  it("AN : l'ambiguïté se juge contre tous les projets, un Los unique tranche, un homonyme ne suffit pas", () => {
    an();
    expect(projektFuer([A], { pnr: "9001" }, [A, B])).toBe(null);
    const L1 = { id: "l1", baustellen: ["Musterbau"], lose: [{ id: "x", projektNr: "7001" }] }, L2 = { id: "l2", baustellen: ["Musterbau"], lose: [{ id: "y", projektNr: "7002" }] };
    expect(projektFuer([L1, L2], { pnr: "7002", baustelle: "Musterbau" })).toBe(L2);
    expect(projektFuer([L1, L2], { baustelle: "Musterbau" })).toBe(null);
    expect(projektUnklar([L1, L2], { baustelle: "Musterbau" })).toBe(true);
  });
  it("les LN de projets Büro restent à part : l'onglet « Projekte » ne perd pas un Kasten ambigu", () => {
    const buero = [A, B].map((p) => ({ ...p, ln_modus: LN_MODUS_INFRAGO_BUERO }));
    aus(); const vor = [...projektKaesten([w()], buero).keys()];
    expect(vor).toEqual([`${TAG}|0`]);
    an(); expect([...projektKaesten([w()], buero).keys()]).toEqual(vor);
  });
  it("la part non attribuée se compte ; un projet unique donne 0, pas lu donne null", () => {
    an();
    expect(nichtZugeordnet(w(), [A, B, C])).toMatchObject({ schichten: 1, ohneZeit: 0 });
    expect(nichtZugeordnet(w(), [A, B, C]).stunden).toBeGreaterThan(0);
    expect(nichtZugeordnet(w(), [A, C])).toEqual({ schichten: 0, stunden: 0, ohneZeit: 0 });
    expect(nichtZugeordnet(w(), null)).toBe(null);
  });
});

describe("③ l'écran", () => {
  it("projet ambigu : les candidats, la pièce manquante, qui tranche ; la facette compte", () => {
    an(TRACKER);
    queryClient.setQueryData(WOCHENPLAN_PROJEKTE_QK, [A, B]);
    const b = kasten({ pnr: "9001" });
    const h = html(<Chip block={b} d={0} drole="master" />);
    for (const t of ["nicht zugeordnet", ">Alpha<", ">Beta<", "Es fehlt", "Projektmanager"]) expect(h).toContain(t);
    expect(html(<Facette week={woche(b)} filters={{}} setFilters={() => {}} drole="master" />)).toMatch(/nicht zugeordnet: 1 Schicht · [\d,]+ Std\./);
  });
  it("sans le droit « projekte » : ni candidat ni total", () => {
    an(TRACKER);
    queryClient.setQueryData(WOCHENPLAN_PROJEKTE_QK, [A, B]);
    expect(html(<Chip block={kasten({ pnr: "9001" })} d={0} drole="mitarbeiter" />)).toBe("");
    expect(html(<Facette week={woche(kasten({ pnr: "9001" }))} filters={{}} setFilters={() => {}} drole="mitarbeiter" />)).toBe("");
  });
  it("copie : « Kopie von: TT.MM.JJJJ · Baustelle », ou dit que l'original n'est pas lu", () => {
    an();
    const q = kasten(), c = blockMitNeuenSids(q);
    expect(html(<Chip block={c} d={0} drole="master" />)).toContain("Original nicht gelesen");
    stand.wert = { weeks: [woche(q, c)] };
    expect(html(<Chip block={c} d={0} drole="master" />)).toContain("Kopie von: 05.10.2026 · Musterbau");
    expect(html(<Chip block={q} d={0} drole="master" />)).toBe("");
  });
  it("AUS : le rendu d'hier, mot pour mot, même sur une case marquée", () => {
    an(); const c = blockMitNeuenSids(kasten({ pnr: "9001" }));
    aus(TRACKER);
    queryClient.setQueryData(WOCHENPLAN_PROJEKTE_QK, [A, B]);
    expect(html(<Chip block={c} d={0} drole="master" />)).toBe('<span class="wchip red" data-anker="kasten-projekt-chip" data-art="mehrdeutig" title="⚠ Projekt-Nr. mehrdeutig: Alpha | Beta">⚠ Projekt-Nr. mehrdeutig: Alpha | Beta</span>');
    expect(html(<Facette week={woche(c)} filters={{}} setFilters={() => {}} drole="master" />)).not.toContain("nicht zugeordnet");
  });
});
