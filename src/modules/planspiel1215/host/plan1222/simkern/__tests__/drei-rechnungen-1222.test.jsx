// SIMKERN 1222 — AU-6.23 : un même cas, trois entrées (Ziel suchen, Lage/Wochenplan, neuer Auftrag A/B), une seule réponse. Clé AUS : rien. Données inventées.
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import * as SK from "../../../../../../lib/schalterKarte.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze } from "../../../../../fuhrpark/logic.js";
import { echteVerdikte, lauf, nichtGeprueftText } from "../../../../../v2/anschluss/echt.js";
import { zielEcht } from "../../../../../v2/ansicht/inverse/reelWelt.js";
import { vorschlagAus, endpruefungAn, ENDPRUEFUNG_SCHALTER } from "../../../../../v2/anschluss/endpruefung1222.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { endpruefung, funktionenVon, platzPruefen, pruefungFuer } from "../pruefen.js";
import { Pruefung } from "../Pruefzeile.jsx";
import { voll, bloecke, kasten, KARTE, TAG, MO, FR, materialWerkzeuge } from "./_woche.js";

beforeAll(() => { _readFromFuerBank({ ...KARTE, "fix:v2_fahrer_echt_1219": "an" }); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
afterEach(() => SK.schalterLeserSetzen(null));
const AN = () => SK.schalterLeserSetzen(() => ({ ...KARTE, [ENDPRUEFUNG_SCHALTER]: "an" }));
const SI = [{ funktion: "SIPO", anzahl: 1 }], OST = `${TAG}|3|4`;
// vendredi 08–16, Ost cherche une SIPO ; `weg` : qui est en congé toute la semaine
const welt = (weg = []) => voll({ blocks: [...bloecke(), kasten("Ost", [[4, "08:00-16:00"]], [["SIPO", null]], SI)], antraege: weg.map((id) => ({ id, typ: "urlaub", status: "genehmigt", mitarbeiterId: id, maId: id, von: MO, bis: "2026-12-27" })) });
const E = (s) => ({ stand: s, heute: MO, jetzt: berlinMinuten(MO, "05:00") });
const L = (mehr = {}) => ({ profil: "einsatzleiter", gelesen: true, darf: { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true }, ...mehr });

describe("un même cas, trois entrées", () => {
  it("la maison peut : Ziel suchen suppose un renfort extérieur, la vérification dit qu'il n'est peut-être pas nécessaire ; la place vide et A/B disent la même chose", () => {
    AN(); const s = welt(), v = zielEcht(s, { heute: MO, rolle: "chefin" }).varianten.map(vorschlagAus).find((l) => l.some((b) => b.schichtId === OST));
    const ziel = endpruefung(E(s), { besetzung: v }), platz = platzPruefen(E(s), OST), wer = platz.kandidaten.find((k) => k.stand !== "ausgeschlossen").personId;
    const neu = endpruefung(E(s), { neu: [{ baustelle: "Neu", tage: [FR], von: "08:00", bis: "16:00", posten: SI, personIds: [wer] }] });
    expect([ziel.stand, ziel.je.map((x) => x.schichtId), neu.stand, platz.stand]).toEqual(["vorbehalt", [OST], "vorbehalt", "vorbehalt"]);
    expect(ziel.je[0].bedingungen[1]).toMatch(/In der Firma kann jemand diesen Platz übernehmen/);
  });
  it("personne ne peut : la Lage dit offen, la place vide « keine Lösung » ; Ziel suchen propose un renfort : condition, jamais « möglich »", () => {
    AN(); const s = welt(["p1", "p3", "p5", "p7"]), lage = echteVerdikte(s, { heute: MO }).find((x) => x.id.includes(OST) || x.engagementId === OST);
    const v = zielEcht(s, { heute: MO, rolle: "chefin" }).varianten.map(vorschlagAus).find((l) => l.some((b) => b.schichtId === OST && b.personId.startsWith("extern:")));
    const r = endpruefung(E(s), { besetzung: v.filter((b) => b.schichtId === OST) });
    expect([lage.zustand, platzPruefen(E(s), OST).stand, r.stand]).toEqual(["nicht_moeglich", "keine", "vorbehalt"]);
    expect(r.je[0].bedingungen[0]).toMatch(/nur angenommen/); expect(r.je[0].bedingungen.join()).not.toMatch(/In der Firma/);
  });
});
describe("un besoin non enregistré (gesamtEcht.js)", () => {
  it("« zu prüfen », jamais tu ; « nicht gelesen » reste un autre mot ; l'état ne bouge pas ; AUS : le texte d'hier, même sans relancer le calcul", () => {
    const s = welt(), texte = () => echteVerdikte(s, { heute: MO }).map((v) => v.gruende.at(-1)).join("\n"), zust = () => echteVerdikte(s, { heute: MO }).map((v) => [v.id, v.zustand]);
    SK.schalterLeserSetzen(() => ({ ...KARTE })); const alt = texte(), z = zust(), w = nichtGeprueftText(lauf(s, { heute: MO }));
    expect(alt).toMatch(/\((kein|keine) [^)]*\)/); expect(alt + w).not.toMatch(/zu prüfen/);
    AN(); expect(texte()).toBe(alt.replace(/\((keine? )/g, "(zu prüfen: $1")); expect(zust()).toEqual(z);
    expect(nichtGeprueftText(lauf(s, { heute: MO }))).toMatch(/zu prüfen: kein/);
    const leer = { ...s, fuhrpark: null }; expect(echteVerdikte(leer, { heute: MO })[0].gruende.at(-1)).toMatch(/Fahrzeug \(Fahrzeuge nicht gelesen\)/);
  });
});
describe("la ligne à l'écran", () => {
  const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const neu = (b) => ({ baustelle: b, tage: [FR], von: "08:00", bis: "16:00", posten: SI, personIds: ["p5"], fahrzeug: false, naechte: false });
  it("dit le mot, la raison et chaque Schicht ; sans droit sur le plan : rien ; un plan qui ne change rien : pas de ligne", () => {
    const r = endpruefung(E(welt()), { neu: [neu("A"), neu("B")] }), t = text(<Pruefung r={pruefungFuer(r, L())} />);
    expect(t).toMatch(/Prüfung über die ganze Firma: keine Lösung/); expect(t).toMatch(/zur gleichen Zeit auch für „B“/); expect(t).not.toMatch(/undefined|null|\.\./);
    expect(pruefungFuer(r, L({ darf: { plan: false } }))).toBeNull();
    expect(renderToStaticMarkup(<Pruefung r={pruefungFuer(endpruefung(E(welt()), { besetzung: [{ schichtId: `${TAG}|0|0`, personId: "p1", funktion: "100" }] }), L())} />)).toBe("");
  });
  it("les fonctions à demander : celles du plan, même sans Soll enregistré ; rien de lu : le catalogue, jamais une liste vide", () => {
    const ohneSoll = welt().weeks.map((w) => ({ ...w, blocks: w.blocks.map((b) => ({ ...b, soll: undefined })) }));
    expect(funktionenVon(ohneSoll)).toEqual(["100 SI", "150 SA"]); expect(funktionenVon(null).length).toBeGreaterThan(10);
  });
  it("clé AUS : aucune donnée de plus dans le modèle d'hier", () => {
    SK.schalterLeserSetzen(() => ({ ...KARTE })); expect(endpruefungAn()).toBe(false);
    expect(zielEcht(welt(), { heute: MO }).varianten.some((v) => "zuteilungen" in v)).toBe(false);
  });
});
