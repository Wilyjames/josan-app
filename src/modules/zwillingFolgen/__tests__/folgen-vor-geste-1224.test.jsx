// ============================================================
//  24.12.2026 · T2 (SMART-ZWILLING-TIEF-1224) — DIE FOLGEN VOR JEDER GESTE. Clé zwilling:folgen_vor_geste_1224. Ce que l'essai tient :
//   ① le geste devient l'événement du moteur, ou rien ; ② la ligne dit les heures et la solution du moteur, sur la semaine inventée du
//   SIMKERN (_woche.js), calculée de tête ; ③ UN SEUL CALCUL : ce que la ligne annonce AVANT le geste est ce que le Zwilling compte APRÈS,
//   quand l'absence est vraiment dans l'app ; ④ pas lu, refusé, personne inconnue : la ligne se tait ; ⑤ le coût seulement pour qui voit
//   les montants, jamais 0 ; ⑥ à l'écran (rendu sans navigateur) : la ligne, ses gestes selon les droits, « Ansehen » ouvert ;
//   ⑦ le message pour la feuille « Übernehmen » est accepté par son contrat ; ⑧ clé éteinte : l'aperçu d'hier, exactement.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { rechnen } from "../../planspiel1215/host/plan1222/simkern/index.js";
import { voll, KARTE, MO, MI, DO, SUED, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus } from "../../einsatzsteuerung/besterPlan/sicht.js";
import { wahlLesen } from "../../planspielFassung/geste/vertrag.js";
import { ereignisseAus, personId, GESTEN_NAMEN, ausPlanAenderung } from "../ereignis.js";
import { eigeneMinuten, folgenSicht, kostenSatz, std, sendenSicht } from "../sicht.js";
import { planSendenImpakt } from "../../zwillingRegler/etape5/impakt.js";
import { BesterPlanZeile } from "../../einsatzsteuerung/besterPlan/BesterPlanVorSenden.jsx";
import { mitPersonId, mitSchichtId, vorherSetzen, folgenRechnen, _workerFabrik, _folgenVergessen, tageDesGestes, mitFernenWochen, wocheHolen } from "../rechnen.js";
import FolgenTor, { FolgenImBand } from "../FolgenTor.jsx";
import { nachGeste, gesteStelle, alleAbgelehnt, ersetzteEinsaetze, antragGenehmigt, ohneAbwesenheitSchritt, aufgabeAus, anEinsatzleitung, fristNoetig, _ketteHalt } from "../kette.js";
import { FolgenZeile } from "../FolgenVorGeste.jsx";
import { folgenVorGesteAn, folgenVorGesteSetzen, FOLGEN_VOR_GESTE } from "../schalter.js";
import ImpaktVorschau from "../../zwillingRegler/etape5/ImpaktVorschau.jsx";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
afterEach(() => folgenVorGesteSetzen(null));

const antrag = (id, von, bis) => ({ id: "a1", typ: "urlaub", name: `Person ${id}`, maId: id, von, bis });
const R = (stand, ereignisse) => rechnen({ stand, heute: MO }, ereignisse);
const spiel = (id, von, bis) => R(voll(), ereignisseAus("urlaub", { antrag: antrag(id, von, bis) }).ereignisse);

describe("T2 · du geste à l'événement (ereignis.js)", () => {
  it("① Urlaub genehmigen = la personne n'est pas einsetzbar, de von à bis ; la ville ouvre sa panne", () => {
    expect(ereignisseAus("urlaub", { antrag: antrag("p3", MI, DO) })).toEqual({ ereignisse: [{ art: "ausfall", personId: "p3", von: MI, bis: DO }], wer: "Person p3", ziel: { ausfall: { wie: "person", name: "Person p3" } } });
    expect(ereignisseAus("urlaub", { antrag: { name: "Person p3", von: MI } }).ereignisse).toEqual([{ art: "ausfall", personId: "name:Person p3", von: MI, bis: MI }]);
    expect(personId({})).toBe("");
  });
  it("① Krankmeldung bestätigen = l'événement « krank » du moteur : la personne et les dates, aucune raison", () => {
    const q = ereignisseAus("krank", { antrag: { ...antrag("p3", MI, DO), typ: "krank", detail: "geheim", diagnose: "geheim" } });
    expect(q.ereignisse).toEqual([{ art: "krank", personId: "p3", von: MI, bis: DO }]);
    expect(JSON.stringify(q)).not.toMatch(/geheim/);
    expect(folgenSicht(R(voll(), q.ereignisse))).toMatchObject({ art: "folgen", zahl: "15 Std.", was: "offen in 1 Schicht" });
  });
  it("① Rückmeldung : si la personne refuse, elle manque à chacune de ses Schichten ouvertes ; la ligne dit de quelle issue elle parle", () => {
    const e = (tag, mehr = {}) => ({ id: `e${tag}`, name: "Person p1", maId: "p1", monday: "2026-12-21T11:00:00.000Z", tag, baustelle: "Nord", ...mehr });
    const q = ereignisseAus("bestaetigung", { einsaetze: [e(1), e(0), e(3, { status: "Storniert" })] });
    expect(q.ereignisse).toEqual([{ art: "ausfall", personId: "p1", von: MO, bis: MO }, { art: "ausfall", personId: "p1", von: "2026-12-22", bis: "2026-12-22" }]);
    expect(q.fall).toBe("Wenn abgelehnt");
    expect(folgenSicht(R(voll(), q.ereignisse))).toMatchObject({ art: "folgen", zahl: "30 Std.", was: "offen in 2 Schichten" });   // Nord lundi et mardi, West jeudi n'est pas touché
    expect(ereignisseAus("bestaetigung", { einsaetze: [e(0), { ...e(1), name: "Person p2", maId: "p2" }] })).toBeNull();          // deux personnes : pas une Rückmeldung
    expect(ereignisseAus("bestaetigung", { einsaetze: [{ id: "x", name: "Person p1" }] })).toBeNull();                          // sans jour lisible : rien
  });
  it("① Fuhrpark, un véhicule en Werkstatt = la panne du moteur ; Unterkunft, Vertrag beenden = la maison s'en va", () => {
    const fz = ereignisseAus("fahrzeug_aus", { fahrzeugId: "F1", kennzeichen: "XX-1" });
    expect(fz).toEqual({ ereignisse: [{ art: "panne", fahrzeugId: "F1" }], wer: "XX-1", ziel: { ausfall: { wie: "fahrzeug", name: "XX-1" } } });
    const sf = folgenSicht(R(voll(), fz.ereignisse));
    expect(sf).toMatchObject({ art: "folgen", was: "offen in 1 Schicht" });                 // Süd roule avec F1
    expect(sf.teile.map((t) => t.key)).toContain("fahrzeug");
    expect(folgenSicht(R(voll(), ereignisseAus("fahrzeug_aus", { fahrzeugId: "F2" }).ereignisse)).art).toBe("ruhig");   // F2 est libre : rien n'est touché
    const uk = ereignisseAus("unterkunft_ende", { hausId: "H1", name: "Haus Süd" });
    expect(uk.ereignisse).toEqual([{ art: "unterkunft_weg", hausId: "H1" }]);
    const su = folgenSicht(R(voll(), uk.ereignisse));
    expect(su.art).toBe("folgen");
    expect(su.teile.map((t) => t.key)).toContain("unterkunft");
    expect(ereignisseAus("fahrzeug_aus", {})).toBeNull(); expect(ereignisseAus("unterkunft_ende", {})).toBeNull();
  });
  it("① un geste inconnu, une date illisible, une fin avant le début : rien", () => {
    expect(ereignisseAus("unbekannt", { antrag: antrag("p3", MI, MI) })).toBeNull();
    expect(ereignisseAus("urlaub", {})).toBeNull();
    expect(ereignisseAus("urlaub", { antrag: antrag("p3", "23.12.", MI) })).toBeNull();
    expect(ereignisseAus("urlaub", { antrag: antrag("p3", DO, MI) })).toBeNull();
    expect(GESTEN_NAMEN).toEqual(["urlaub", "krank", "bestaetigung", "praesenz_fehlt", "fahrzeug_aus", "unterkunft_ende", "schicht_absagen", "schicht_zeit", "person_weg"]);
  });
  it("① un nom sans fiche retrouve l'id si UNE seule personne le porte", () => {
    const stand = voll();
    expect(mitPersonId([{ art: "ausfall", personId: "name:person P3", von: MI, bis: MI }], stand)[0].personId).toBe("p3");
    expect(mitPersonId([{ art: "ausfall", personId: "name:Niemand", von: MI, bis: MI }], stand)[0].personId).toBe("name:Niemand");
    const doppelt = { ...stand, sd: { mitarbeiter: [...stand.sd.mitarbeiter, { id: "p9", name: "Person p3" }] } };
    expect(mitPersonId([{ art: "ausfall", personId: "name:Person p3", von: MI, bis: MI }], doppelt)[0].personId).toBe("name:Person p3");
  });
});

describe("T2 · ce que la ligne dit (sicht.js), semaine inventée du SIMKERN", () => {
  it("② p3 absent mercredi : Süd perd sa Schicht, 15 Std. ; la meilleure option la sauve entièrement", () => {
    const r = spiel("p3", MI, MI), s = folgenSicht(r);
    expect(r.summe.minuten).toBe(900);
    expect(s).toMatchObject({ art: "folgen", zahl: "15 Std.", was: "offen in 1 Schicht" });
    expect(s.loesung).toEqual({ da: true, satz: `Beste Lösung: ${r.optionen[0].titel}. Davon bleibt nichts offen.` });
    expect(s.satz).toBe(`15 Std. offen in 1 Schicht. ${s.loesung.satz}`);
    expect(s.teile.map((t) => t.key)).toEqual(["fahrzeug"]);                        // p3 conduit F1 : le véhicule et son conducteur passent au rouge
    expect(s.teile[0].text).toBe("Süd: Fahrzeug oder Fahrer fehlt.");
    expect(s.wer.join(" ")).toMatch(/LN-Management: ohne Schicht kein Leistungsnachweis\./);
    expect(s.dazu.join(" ")).toMatch(/Unterkunft nötig: 1 Personennacht ohne Bett\./);
    expect(s.kosten).toBe("");                                                      // sans droit aux montants : aucun mot sur le coût
    expect(JSON.stringify(s)).not.toMatch(/Person p\d|NaN|undefined/);              // aucun nom dans la ligne
  });
  it("② p1 absent lundi à jeudi : trois Schichten, 45 Std.", () => {
    const s = folgenSicht(spiel("p1", MO, DO));
    expect(s).toMatchObject({ art: "folgen", zahl: "45 Std.", was: "offen in 3 Schichten" });
    expect(s.loesung.da).toBe(true);
  });
  it("② une personne de la réserve : rien n'est touché, une ligne calme", () => {
    expect(folgenSicht(spiel("p5", MO, DO))).toEqual({ art: "ruhig", satz: "Keine geplante Schicht betroffen. Der Plan bleibt, wie er ist." });
  });
  it("② le reste après la solution est la part de CE geste : ce qui était déjà ouvert avant n'y entre pas", () => {
    const r = spiel("p3", MI, MI), o = r.optionen[0];
    const teil = { ...r, lage: { ...r.lage, vorher: { ...r.lage.vorher, minutenOffen: 450 } }, optionen: [{ ...o, lage: { ...o.lage, minutenOffen: 900 } }] };
    expect(folgenSicht(teil).loesung.satz).toMatch(/Davon bleiben 7,5 Std\. offen\.$/);
  });
  it("② une Schicht déjà ouverte avant le geste : aucune heure de plus, donc jamais « 0 Std. » ; elle perd une personne, et c'est dit", () => {
    const r = spiel("p3", MI, MI), o = r.optionen[0];
    const schon = { ...r, summe: { ...r.summe, minuten: 0 }, lage: { ...r.lage, vorher: { ...r.lage.vorher, minutenOffen: 900 } } };
    const s = folgenSicht(schon);
    expect(s).toMatchObject({ zahl: "1 Schicht", was: "ist schon offen und verliert noch eine Person" });
    expect(s.satz).not.toMatch(/0 Std/);
    expect(s.loesung.satz).toBe(`Beste Lösung: ${o.titel}. Danach ist alles besetzt.`);
    const teil = folgenSicht({ ...schon, optionen: [{ ...o, lage: { ...o.lage, minutenOffen: 450 } }] });
    expect(teil.loesung.satz).toMatch(/Danach bleiben in der Woche 7,5 Std\. offen\.$/);
  });
  it("② aucun remplaçant : dit, avec la raison du moteur", () => {
    const r = spiel("p3", MI, MI), ohne = { ...r, optionen: [], ohneOption: { text: "Niemand mit gültigem Nachweis ist frei.", gruende: [] } };
    expect(folgenSicht(ohne).loesung).toEqual({ da: false, satz: "Dafür gibt es heute keinen Ersatz: Niemand mit gültigem Nachweis ist frei." });
  });
  it("③ UN SEUL CALCUL : les heures annoncées avant le geste sont celles que le Zwilling compte quand l'absence est dans l'app", () => {
    const vor = spiel("p3", MI, MI);
    const echt = voll({ antraege: [{ id: "u1", typ: "urlaub", status: "genehmigt", maId: "p3", mitarbeiterId: "p3", name: "Person p3", von: MI, bis: MI }] });
    const nach = R(echt, []);
    expect(nach.gelesen).toBe(true);
    expect(nach.lage.vorher.minutenOffen).toBe(vor.lage.danach.minutenOffen);
    expect(std(nach.lage.vorher.minutenOffen - vor.lage.vorher.minutenOffen)).toBe(folgenSicht(vor).zahl);
    expect(nach.woche.find((w) => w.schichtId === SUED).minutenOffen).toBe(vor.woche.find((w) => w.schichtId === SUED).minutenOffen);
  });
  it("④ pas lu, événement refusé, personne inconnue : la ligne se tait, rien n'est inventé", () => {
    expect(folgenSicht(null)).toBeNull();
    expect(folgenSicht(rechnen({ stand: null, heute: MO }, [{ art: "ausfall", personId: "p3", von: MI, bis: MI }]))).toBeNull();
    expect(folgenSicht(R(voll(), [{ art: "ausfall", personId: "name:Niemand", von: MI, bis: MI }]))).toBeNull();
  });
  it("⑤ le coût : seulement pour qui voit les montants ; avec le prix de la maison, sinon dit, jamais 0", () => {
    const r = spiel("p3", MI, MI);
    expect(folgenSicht(r, { geld: true, bettJeNacht: 35 }).kosten).toBe("Mehrkosten: 35 € (1 Nacht Unterkunft zu 35 €).");
    expect(folgenSicht(r, { geld: true }).kosten).toBe("1 Nacht Unterkunft zu suchen.");
    expect(folgenSicht(r, { geld: false, bettJeNacht: 35 }).kosten).toBe("");
    expect(kostenSatz({ mengen: {} }, 35)).toBe("");                                // aucune nuit à chercher : aucun mot
  });
});

describe("T2 · à l'écran (FolgenZeile) et la feuille « Übernehmen »", () => {
  const r = () => spiel("p3", MI, MI), stand = voll();
  const plan = (x) => besterPlanSicht(x, { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand) });
  it("⑥ fermée : le chiffre, la phrase, et les gestes que le profil a", () => {
    const x = r(), s = folgenSicht(x), nichts = () => {};
    const alle = renderToStaticMarkup(h(FolgenZeile, { sicht: s, plan: plan(x), geste: "urlaub", onAuf: nichts, onNehmen: nichts, onStadt: nichts }));
    expect(alle).toContain('data-anker="zwilling.folgen"');
    expect(alle).toContain(">15 Std.<");
    expect(alle).toContain("Davon bliebe nichts offen."); expect(alle).toContain(">Vorschlag</b>"); expect(alle).not.toContain("springt ein");
    for (const g of ["folgen-uebernehmen", "folgen-ansehen", "folgen-stadt"]) expect(alle).toContain(`data-geste="${g}"`);
    expect(alle).not.toContain("zwilling.folgen.auf");
    const nurLesen = renderToStaticMarkup(h(FolgenZeile, { sicht: s, plan: plan(x), geste: "urlaub", onAuf: nichts }));
    expect(nurLesen).not.toContain("folgen-uebernehmen");                           // n'écrit pas au plan : pas de bouton pour prendre
    expect(nurLesen).not.toContain("folgen-stadt");                                 // n'a pas la ville : pas de bouton pour l'ouvrir
    expect(nurLesen).toContain("folgen-ansehen");
  });
  it("⑥ un geste à deux issues nomme celle que la ligne décrit", () => {
    const x = r(), html = renderToStaticMarkup(h(FolgenZeile, { sicht: folgenSicht(x), geste: "bestaetigung", fall: "Wenn abgelehnt", onAuf: () => {} }));
    expect(html).toContain('class="zfg-fall">Wenn abgelehnt<');
  });
  it("⑥ « Ansehen » : les pas avec le nom, ce qui reste à régler, ce qui passe au rouge, qui l'apprend, le coût, puis l'aperçu d'hier", () => {
    const x = r(), s = folgenSicht(x, { geld: true, bettJeNacht: 35 });
    const html = renderToStaticMarkup(h(FolgenZeile, { sicht: s, plan: plan(x), geste: "urlaub", auf: true, onAuf: () => {}, mehr: h("i", { id: "gestern" }) }));
    expect(html).toContain("Die Lösung, Schritt für Schritt");
    expect(html).toContain("Person p5");                                            // le nom vient des Stammdaten, pas du moteur
    expect(html).toContain("Noch zu klären");
    expect(html).toContain("Fahrzeug und Fahrer");
    expect(html).toContain("Wer davon erfährt");
    expect(html).toContain("Mehrkosten: 35 €");
    expect(html).toContain("Gerechnet, nicht ausgeführt. Du entscheidest.");
    expect(html).toContain('id="gestern"');
  });
  it("⑥ rien de touché : une ligne calme, sans bouton ; en calcul : dit, et l'aperçu d'hier reste dessous", () => {
    const ruhig = renderToStaticMarkup(h(FolgenZeile, { sicht: folgenSicht(spiel("p5", MO, DO)), geste: "urlaub" }));
    expect(ruhig).toContain('data-art="ruhig"'); expect(ruhig).not.toContain("<button");
    const rechnet = renderToStaticMarkup(h(FolgenZeile, { sicht: { art: "rechnet" }, geste: "urlaub", mehr: h("i", { id: "gestern" }) }));
    expect(rechnet).toContain('data-art="rechnet"'); expect(rechnet).toContain('id="gestern"');
  });
  it("⑦ « Übernehmen » : le message vient de la même option et le contrat de la feuille l'accepte", () => {
    const x = r(), g = gesteAus(x, plan(x), { ruf: "folgen-1" });
    expect(g).toMatchObject({ art: "uebernehmen", ruf: "folgen-1" });
    expect(g.schichten.map((s) => s.id)).toEqual([SUED]);
    expect(g.schichten[0].personen.map((p) => p.id)).toEqual(["p5"]);
    expect(wahlLesen(g)).toBeTruthy();
  });
});

describe("T2 · le calcul à côté (rechnen.js)", () => {
  it("⑨ sans Worker, le calcul se fait dans la page avec l'état donné ; pas d'état : null", async () => {
    const zurueck = _workerFabrik(null);
    try {
      const e = await folgenRechnen([{ art: "ausfall", personId: "name:Person p3", von: MI, bis: MI }], { standVon: () => voll(), jetzt: Date.parse("2026-12-21T08:00:00Z") });
      expect(e.r.summe.minuten).toBe(900);                                          // le nom a retrouvé sa fiche, le même nombre que ②
      expect(await folgenRechnen([{ art: "ausfall", personId: "p3", von: MI, bis: MI }], { standVon: () => null })).toBeNull();
    } finally { zurueck(); _folgenVergessen(); }
  });
});

describe("T2 · la clé", () => {
  it("⑧ livrée éteinte ; éteinte, l'aperçu d'hier est rendu tel quel", () => {
    expect(FOLGEN_VOR_GESTE).toBe("zwilling:folgen_vor_geste_1224");
    expect(folgenVorGesteAn()).toBe(false);
    const props = { geste: "urlaub", antrag: antrag("p3", MI, MI), einsaetze: [{ id: "e1", baustelle: "Süd", uhrzeit: "06:00-14:00" }], an: true, welt: null, profil: "verwaltung", lektionen: [], q2an: false };
    const aus = renderToStaticMarkup(h(ImpaktVorschau, props));
    expect(aus).toContain('data-anker="zwilling.impakt"');
    expect(aus).not.toContain("zwilling.folgen");
    folgenVorGesteSetzen(true);
    expect(folgenVorGesteAn()).toBe(true);
    // allumée, un geste que la pièce ne joue pas encore garde l'aperçu d'hier, exactement
    const tausch = { ...props, geste: "tausch", antrag: { id: "t1", typ: "tausch", schichtRef: { baustelle: "Süd", uhrzeit: "06:00-14:00" } } };
    expect(renderToStaticMarkup(h(ImpaktVorschau, tausch))).toBe((folgenVorGesteSetzen(false), renderToStaticMarkup(h(ImpaktVorschau, tausch))));
    expect(renderToStaticMarkup(h(FolgenTor, { geste: "fahrzeug_aus", daten: { fahrzeugId: "F1" } }))).toBe("");   // la porte des écrans : éteinte, rien
    // éteinte, la Krankmeldung ne reçoit rien (elle n'avait pas d'aperçu hier)
    expect(renderToStaticMarkup(h(ImpaktVorschau, { geste: "krank", antrag: { ...antrag("p3", MI, MI), typ: "krank" }, welt: null, profil: "chefin", lektionen: [] }))).toBe("");
  });
});

describe("T2 · lot 4 · Schicht absagen (Wochenplan)", () => {
  const zelle = { datum: MI, block: 1, tag: 2, baustelle: "Süd" };
  it("le geste désigne la case ; le moteur reçoit son id « semaine|block|tag », ou rien si la semaine n'est pas chargée", () => {
    const q = ereignisseAus("schicht_absagen", zelle);
    expect(q).toEqual({ ereignisse: [{ art: "plan_aenderung", schicht: { datum: MI, block: 1, tag: 2 }, faelltAus: true }], wer: "Süd", fall: "Wenn die Schicht ausfällt", ziel: null });
    expect(mitSchichtId(q.ereignisse, voll())).toEqual([{ art: "plan_aenderung", schichtId: SUED, faelltAus: true }]);
    expect(mitSchichtId(q.ereignisse, { weeks: [] })).toEqual([{ art: "plan_aenderung", faelltAus: true }]);
    expect(mitSchichtId(ereignisseAus("schicht_absagen", { ...zelle, block: 9 }).ereignisse, voll())).toEqual([{ art: "plan_aenderung", faelltAus: true }]);
    expect(ereignisseAus("schicht_absagen", { datum: MI, block: "1", tag: 2 })).toBeNull();
    expect(ereignisseAus("schicht_absagen", { datum: "", block: 1, tag: 2 })).toBeNull();
  });
  it("la ligne dit les heures qui sortent de l'Auftrag, l'équipe libre et qui est touché ; aucune « solution », aucun « Übernehmen »", () => {
    const st = voll(), r = R(st, mitSchichtId(ereignisseAus("schicht_absagen", zelle).ereignisse, st)), s = folgenSicht(r);
    expect(r.summe.minuten).toBe(900);
    expect(s.satz).toBe("15 Std. fallen aus dem Auftrag. 2 Personen werden frei. Betroffen: LN-Management, Fahrgemeinschaft, Fuhrpark, Materialwirtschaft, Unterkunft.");
    expect(s.loesung.da).toBe(false);
    expect(s.wer).toContain("LN-Management: ohne Schicht kein Leistungsnachweis.");
    const html = renderToStaticMarkup(h(FolgenZeile, { sicht: s, geste: "schicht_absagen", fall: "Wenn die Schicht ausfällt", onNehmen: () => {}, onAuf: () => {} }));
    expect(html).toContain("fallen aus dem Auftrag");
    expect(html).not.toContain("folgen-uebernehmen");
  });
  it("une case que le moteur ne connaît pas : il refuse, la ligne ne dit rien d'inventé (null)", () => {
    const st = voll();
    expect(folgenSicht(R(st, mitSchichtId(ereignisseAus("schicht_absagen", { ...zelle, block: 9 }).ereignisse, st)))).toBeNull();
  });
  it("derrière une question : clé éteinte, rien ; allumée, un bouton discret et rien n'est calculé avant le clic", () => {
    const el = () => renderToStaticMarkup(h(FolgenTor, { geste: "schicht_absagen", frage: "Was löst eine Absage aus?", daten: zelle, rechnen: () => { throw new Error("pas avant le clic"); } }));
    expect(el()).toBe("");
    folgenVorGesteSetzen(true);
    expect(el()).toContain('data-geste="folgen-fragen"');
    expect(el()).not.toContain("zwilling.folgen\"");
  });
});

describe("T2 · lot 5 · la chaîne « Genehmigen und Ersatz übernehmen » (kette.js)", () => {
  const zeit = () => { let t = 0; return { uhr: () => t, warten: async (ms) => { t += ms; } }; };
  it("le geste arrive dans l'app : la suite s'ouvre, une fois, et son retour est rendu", async () => {
    let n = 0, auf = 0;
    const k = await nachGeste({ istDa: () => ++n >= 3, dann: async () => { auf += 1; return true; }, ...zeit() });
    expect([k, n, auf]).toEqual([{ art: "offen", wert: true }, 3, 1]);
  });
  it("le geste n'arrive pas (refusé dans sa boîte) : rien ne s'ouvre après le délai ; écran quitté : rien non plus", async () => {
    let auf = 0; const dann = async () => { auf += 1; };
    expect(await nachGeste({ istDa: () => false, dann, bis: 2000, ...zeit() })).toEqual({ art: "nicht", grund: "zeit" });
    expect(await nachGeste({ istDa: () => true, dann, bleibt: () => false, ...zeit() })).toEqual({ art: "nicht", grund: "weg" });
    expect(await nachGeste({ istDa: () => { throw new Error("pas lu"); }, dann, bis: 800, ...zeit() })).toEqual({ art: "nicht", grund: "zeit" });
    expect(auf).toBe(0);
  });
  it("une seule chaîne à la fois : la nouvelle arrête l'ancienne", async () => {
    let auf = 0; const z = zeit();
    const alt = nachGeste({ istDa: () => false, dann: async () => { auf += 1; }, ...z });
    const neu = nachGeste({ istDa: () => true, dann: async () => "b", ...z });
    expect(await alt).toEqual({ art: "nicht", grund: "neu" });
    expect(await neu).toEqual({ art: "offen", wert: "b" });
    _ketteHalt(); expect(auf).toBe(0);
  });
  it("« accordée » se lit dans l'état de l'app ; le bouton du geste est celui de la même rangée, jamais un bouton éteint", () => {
    const stand = { antraege: [{ id: "a1", status: "in_pruefung" }, { id: 7, status: "genehmigt" }] };
    expect([antragGenehmigt(stand, "a1"), antragGenehmigt(stand, "7"), antragGenehmigt(null, "a1"), antragGenehmigt(stand, null)]).toEqual([false, true, false, false]);
    const el = (reihe, wahl, knopf) => ({ closest: (s) => (s === reihe ? { querySelector: (q) => (q === wahl ? knopf : null) } : null) });
    const ok = { disabled: false }, A = (k) => el(".antrag-btns", "button.ok", k), U = (k) => el(".ub-erf", "button.bst-nein.solid", k);
    expect(gesteStelle(A(ok), "urlaub")).toEqual({ knopf: ok }); expect(gesteStelle(U(ok), "bestaetigung")).toEqual({ knopf: ok });
    expect(gesteStelle(A({ disabled: true, title: "📎 zuerst öffnen" }), "krank")).toEqual({ gesperrt: "📎 zuerst öffnen" });   // éteint : la chaîne s'arrête et le dit
    expect(gesteStelle(U({ disabled: true, title: "" }), "bestaetigung")).toEqual({ gesperrt: "Bitte zuerst den Grund angeben." });
    expect([gesteStelle(null, "urlaub"), gesteStelle({ closest: () => null }, "urlaub"), gesteStelle(A(ok), "fahrzeug_aus")]).toEqual([null, null, null]);
  });
  it("lot 15 · un refus est inscrit quand TOUTES ses Schichten le disent ; une seule encore ouverte : pas encore", () => {
    const E = [{ id: "a" }, { id: "b" }, { id: "c", status: "Storniert" }], M = (x) => new Map(Object.entries(x).map(([k, st]) => [k, { st }]));
    expect(alleAbgelehnt(M({ a: "abgelehnt", b: "abgelehnt" }), E)).toBe(true);
    const W = [0, 4].map((tag) => ({ id: `w_1_${tag}_0`, weekTag: "w", block: 1, tag }));   // lundi est passé : « Ganze Woche abgelehnt » n'inscrit que vendredi
    expect(ersetzteEinsaetze(W, ["w|1|4"]).map((e) => e.tag)).toEqual([4]); expect(ersetzteEinsaetze(W, ["w|3|2"])).toHaveLength(2);
    expect(renderToStaticMarkup(h(FolgenZeile, { sicht: folgenSicht(spiel("p3", MI, MI)), geste: "bestaetigung", onAuf: () => {}, hinweis: "Bitte zuerst den Grund angeben." }))).toContain('role="alert">Bitte zuerst den Grund angeben.');
    expect([alleAbgelehnt(M({ a: "abgelehnt", b: "offen" }), E), alleAbgelehnt(M({ a: "abgelehnt" }), E), alleAbgelehnt(null, E), alleAbgelehnt(M({}), [])]).toEqual([false, false, false, false]);
  });
  it("la feuille ne redemande pas l'absence que la chaîne vient d'inscrire ; le reste du message est intact", () => {
    const r = spiel("p3", MI, MI), plan = besterPlanSicht(r, { name: namenAus(voll()), fahrzeug: fahrzeugeAus(voll()) }), g = gesteAus(r, plan, { ruf: "t" });
    expect(g.offen.some((x) => /^Zuerst die Abwesenheit/.test(x.text))).toBe(true);
    const k = ohneAbwesenheitSchritt(g);
    expect(k.offen.some((x) => /^Zuerst die Abwesenheit/.test(x.text))).toBe(false);
    expect(k.offen.length).toBe(g.offen.length - 1);
    expect({ ...k, offen: null }).toEqual({ ...g, offen: null });
    expect(wahlLesen(k).ok).toBe(true);
    expect(ohneAbwesenheitSchritt(null)).toBeNull();
  });
  it("à l'écran : le bouton dit ce qu'il fait", () => {
    const r = spiel("p3", MI, MI), s = folgenSicht(r);
    const html = renderToStaticMarkup(h(FolgenZeile, { sicht: s, geste: "urlaub", onNehmen: () => {}, onAuf: () => {}, nehmenText: "Genehmigen und Ersatz übernehmen" }));
    expect(s.loesung.da).toBe(true);
    expect(html).toContain(">Genehmigen und Ersatz übernehmen</button>");
  });
});

describe("T2 · lot 6 · Rückmeldung : l'Einsatz de l'app, tel que l'écran le tient (weekEinsaetze : week.tag + jour, pas de date)", () => {
  const e = (tag, mehr = {}) => ({ id: `x_1_${tag}_0`, weekTag: "KW52-2026", tag, name: "Person p3", maId: "p3", block: 1, status: "", ...mehr });
  it("un événement par jour, désigné par sa semaine et son rang ; la date vient de la semaine chargée, quel que soit son nom", () => {
    const q = ereignisseAus("bestaetigung", { einsaetze: [e(2), e(3), e(2, { block: 2 })] });
    expect(q.ereignisse).toEqual([{ art: "ausfall", personId: "p3", zelle: { woche: "KW52-2026", tag: 2 } }, { art: "ausfall", personId: "p3", zelle: { woche: "KW52-2026", tag: 3 } }]);
    expect(mitSchichtId(q.ereignisse, voll())).toEqual([{ art: "ausfall", personId: "p3", von: MI, bis: MI }, { art: "ausfall", personId: "p3", von: DO, bis: DO }]);
    const anders = { weeks: [{ tag: "21.12-27.12.26", monday: "2026-12-21T11:00:00.000Z", blocks: [] }] };
    expect(mitSchichtId(ereignisseAus("bestaetigung", { einsaetze: [e(2, { weekTag: "21.12-27.12.26" })] }).ereignisse, anders)).toEqual([{ art: "ausfall", personId: "p3", von: MI, bis: MI }]);
    expect(mitSchichtId(q.ereignisse, { weeks: [] })).toEqual([{ art: "ausfall", personId: "p3" }, { art: "ausfall", personId: "p3" }]);   // semaine pas chargée : le moteur refuse, la ligne se tait
    expect(ereignisseAus("bestaetigung", { einsaetze: [e(2, { status: "Storniert" })] })).toBeNull();
    expect(ereignisseAus("bestaetigung", { einsaetze: [e(9)] })).toBeNull();
  });
  it("la ligne, de bout en bout sur la semaine inventée : la personne refuse mercredi", () => {
    const st = voll(), q = ereignisseAus("bestaetigung", { einsaetze: [e(2)] }), s = folgenSicht(R(st, mitSchichtId(q.ereignisse, st)));
    expect(s.art).toBe("folgen");
    expect(s.satz).toBe(folgenSicht(spiel("p3", MI, MI)).satz);
  });
});

describe("T2 · lot 7 · « Plan senden » : les suites de l'envoi dans la carte du meilleur plan, une seule boîte", () => {
  const lage = (namen) => ({ zuSenden: namen, einsaetze: [{ name: "Person p1", baustelle: "Nord", uhrzeit: "06:00-14:00" }, { name: "Person p1", baustelle: "Nord", uhrzeit: "06:00-14:00" }, { name: "Person p3", baustelle: "Süd", uhrzeit: "06:00-14:00" }, { name: "Person p9", baustelle: "West", uhrzeit: "06:00-14:00", status: "Storniert" }] });
  const V = (offen, schichten) => ({ gelesen: true, lage: { danach: { minutenOffen: offen, schichtenOffen: schichten } }, nichtGelesen: [] });
  it("qui reçoit le plan, ce qui attend une Bestätigung, et les heures que le moteur compte ouvertes ; jamais 0 Std.", () => {
    const i = planSendenImpakt({ lage: lage(["Person p1", "Person p3"]) });
    expect(sendenSicht(V(900, 1), i).satz).toBe("2 Personen bekommen den Plan. 3 Schichten warten danach auf Bestätigung. 15 Std. bleiben offen in 1 Schicht.");
    expect(sendenSicht(V(0, 0), i).satz).toBe("2 Personen bekommen den Plan. 3 Schichten warten danach auf Bestätigung. Alles ist besetzt.");
    expect(sendenSicht(null, i).satz).toBe("2 Personen bekommen den Plan. 3 Schichten warten danach auf Bestätigung.");   // moteur pas lu : les heures ne sont pas dites
    expect(sendenSicht(V(900, 1), planSendenImpakt({ lage: lage(["Person p3"]) })).kopf).toBe("1 Person bekommt den Plan. 1 Schicht wartet danach auf Bestätigung.");
    expect(sendenSicht(V(900, 1), i).wer).toContain("Unterkunft: Betten zum Plan.");
  });
  it("personne n'attend son plan : rien", () => {
    expect(sendenSicht(V(900, 1), planSendenImpakt({ lage: lage([]) }))).toBeNull();
    expect(sendenSicht(V(900, 1), null)).toBeNull();
  });
  it("à l'écran : la phrase est DANS la carte, dans chacun de ses états ; sans elle, la carte d'hier à l'octet", () => {
    const senden = sendenSicht(V(900, 1), planSendenImpakt({ lage: lage(["Person p1", "Person p3"]) }));
    const r = rechnen({ stand: voll(), heute: MO }, [{ art: "ausfall", personId: "p3", von: MI, bis: MI }]);
    const karte = (sicht, mehr = {}) => renderToStaticMarkup(h(BesterPlanZeile, { sicht, onAuf: () => {}, onUm: () => {}, onNehmen: () => {}, ...mehr }));
    for (const sicht of [null, { art: "bester", satz: "Dein Plan ist der beste, der heute geht." }]) {
      const html = karte(sicht, { senden });
      expect(html.match(/data-anker="plan.bester-plan"/g)).toHaveLength(1);
      expect(html).toContain('data-anker="zwilling.folgen" data-geste="plan_senden"');
      expect(html).toContain("2 Personen bekommen den Plan.");
    }
    expect(karte(null)).toBe("");
    const bester = { art: "bester", satz: "Dein Plan ist der beste, der heute geht." };
    expect(karte(bester)).not.toContain("zwilling.folgen");
    expect(r.gelesen).toBe(true);
  });
});

describe("T2 · lot 9 · Schicht ändern : dans le bandeau « Wirkung dieser Änderung », après le geste", () => {
  const band = (aenderungen, mehr = {}) => ({ id: 1, tag: "KW52-2026", aenderungen, rueckgaengig: false, ...mehr });
  const zeit = { pfad: ["blocks", "1", "days", "2", "uhrzeit"], alt: "06:00-14:00", neu: "7.30 - 15:30" };
  it("le bandeau enregistre le geste ; la pièce n'en rejoue que deux, dans une seule case : l'heure, et « Storniert »", () => {
    expect(ausPlanAenderung(band([zeit]))).toEqual({ geste: "schicht_zeit", daten: { woche: "KW52-2026", block: 1, tag: 2, alt: "06:00-14:00", neu: "7.30 - 15:30" } });
    expect(ausPlanAenderung(band([{ pfad: ["blocks", "1", "days", "2", "status"], alt: "", neu: "Storniert" }]))).toEqual({ geste: "schicht_absagen", daten: { woche: "KW52-2026", block: 1, tag: 2, vorher: { status: "" } } });
    expect(ausPlanAenderung(band([zeit], { rueckgaengig: true }))).toBeNull();
    expect(ausPlanAenderung(band([zeit, { ...zeit, pfad: ["blocks", "1", "days", "3", "uhrzeit"] }]))).toBeNull();   // deux cases : un autre geste
    expect(ausPlanAenderung(band([{ pfad: ["blocks", "1", "pers", "0", "perDay", "2", "gemeldet"], alt: "", neu: "x" }]))).toBeNull();
    expect(ausPlanAenderung(band([{ ...zeit, neu: "07:00-15:0" }]))).toBeNull();
    expect(ausPlanAenderung(null)).toBeNull();
  });
  it("l'heure : l'événement porte l'heure d'avant ; le moteur rejoue le changement sur elle, que l'app ait déjà la nouvelle ou pas", () => {
    const g = ausPlanAenderung(band([{ ...zeit, neu: "22:00-06:00" }])), q = ereignisseAus(g.geste, g.daten);
    expect(q.ereignisse).toEqual([{ art: "plan_aenderung", schicht: { woche: "KW52-2026", block: 1, tag: 2 }, von: "22:00", bis: "06:00", vorher: { uhrzeit: "06:00-14:00" } }]);
    expect(q.fall).toBe("Neue Zeit 22:00–06:00 statt 06:00–14:00");
    const schon = voll(); schon.weeks[0].blocks[1].days[2] = { ...schon.weeks[0].blocks[1].days[2], uhrzeit: "22:00-06:00" };
    const a = vorherSetzen(schon, q.ereignisse), b = vorherSetzen(voll(), q.ereignisse);
    expect(a.stand.weeks[0].blocks[1].days[2].uhrzeit).toBe("06:00-14:00");
    expect(schon.weeks[0].blocks[1].days[2].uhrzeit).toBe("22:00-06:00");   // l'état de l'app n'est pas touché
    expect(mitSchichtId(a.ereignisse, a.stand)).toEqual([{ art: "plan_aenderung", schichtId: SUED, von: "22:00", bis: "06:00" }]);
    const ra = R(a.stand, mitSchichtId(a.ereignisse, a.stand)), rb = R(b.stand, mitSchichtId(b.ereignisse, b.stand));
    expect(ra.abgelehnt).toEqual([]);
    expect(folgenSicht(ra)).toEqual(folgenSicht(rb));
    // sur la semaine inventée, ce changement n'ouvre rien (le moteur : « keine Änderung ») : pas de suite, donc pas de ligne
    expect(ra.summe.minuten).toBe(0);
    expect(folgenSicht(ra).art).toBe("ruhig");
  });
  it("« Storniert » déjà posé : le moteur rejoue l'annulation sur la Schicht d'avant, et dit les heures qui sortent de l'Auftrag", () => {
    const g = ausPlanAenderung(band([{ pfad: ["blocks", "1", "days", "2", "status"], alt: "", neu: "Storniert" }])), q = ereignisseAus(g.geste, g.daten);
    const schon = voll(); schon.weeks[0].blocks[1].days[2] = { ...schon.weeks[0].blocks[1].days[2], status: "Storniert" };
    const a = vorherSetzen(schon, q.ereignisse);
    expect(a.stand.weeks[0].blocks[1].days[2].status).toBe("");
    expect(q.fall).toBe("Die Schicht ist abgesagt");
    expect(folgenSicht(R(a.stand, mitSchichtId(a.ereignisse, a.stand))).satz).toBe("15 Std. fallen aus dem Auftrag. 2 Personen werden frei. Betroffen: LN-Management, Fahrgemeinschaft, Fuhrpark, Materialwirtschaft, Unterkunft.");
  });
  it("clé éteinte : rien dans le bandeau ; allumée et geste que le moteur ne rejoue pas : rien non plus", () => {
    expect(renderToStaticMarkup(h(FolgenImBand, { stand: band([zeit]) }))).toBe("");
    folgenVorGesteSetzen(true);
    expect(renderToStaticMarkup(h(FolgenImBand, { stand: band([{ pfad: ["blocks", "1", "kunde"], alt: "a", neu: "b" }]) }))).toBe("");
  });
});

describe("T2 · lot 10 · « An die Einsatzleitung geben » : le profil qui n'écrit pas au plan", () => {
  const r = () => spiel("p3", MI, MI), teile = () => { const x = r(), sicht = folgenSicht(x), plan = besterPlanSicht(x, { name: namenAus(voll()), fahrzeug: fahrzeugeAus(voll()) }); return { sicht, plan }; };
  it("la solution du moteur devient une Aufgabe pour la Einsatzleitung : son titre, la phrase de la ligne, un pas par ligne", () => {
    const { sicht, plan } = teile(), a = aufgabeAus({ sicht, plan, fall: "Fahrzeug in die Werkstatt", wer: { name: "Test Fuhrpark", drole: "fuhrpark" }, schluessel: "k" });
    expect(a).toMatchObject({ besitzerRolle: "einsatzleiter", titel: `Ersatz: ${plan.titel}`, prioritaet: "wichtig", quelle: "zugewiesen", zugewiesenVon: "Test Fuhrpark", gesetztVon: "fuhrpark" });
    const zeilen = a.beschreibung.split("\n");
    expect(zeilen[0]).toBe("Aus dem Digitalen Zwilling.");
    expect(zeilen[1]).toBe(`Fahrzeug in die Werkstatt: ${sicht.satz}`);
    expect(zeilen.slice(2)).toHaveLength(plan.zeilen.length);
    expect(zeilen.slice(2).every((z) => z.startsWith("- "))).toBe(true);
    expect(aufgabeAus({ sicht, plan, schluessel: "k" }).clientRequestId).toBe(a.clientRequestId);   // le même geste redonné : la même demande, pas deux Aufgaben
    expect(aufgabeAus({ sicht, plan, schluessel: "autre" }).clientRequestId).not.toBe(a.clientRequestId);
  });
  it("sans solution : rien à donner ; l'app refuse (ses règles) : le motif revient, mot pour mot", async () => {
    const { sicht, plan } = teile();
    expect(aufgabeAus({ sicht: { ...sicht, loesung: { da: false, satz: "" } }, plan })).toBeNull();
    expect(await anEinsatzleitung(null)).toEqual({ ok: false, grund: "Hier gibt es keinen Vorschlag zum Weitergeben." });
    const a = aufgabeAus({ sicht, plan, schluessel: "k" });
    expect(await anEinsatzleitung(a, { todoSpeichern: async (t) => ({ id: "t1", ...t }) })).toEqual({ ok: true, id: "t1" });
    expect(await anEinsatzleitung(a, { todoSpeichern: async () => { throw new Error("Dein Profil stellt hier keine Aufgabe."); } })).toEqual({ ok: false, grund: "Dein Profil stellt hier keine Aufgabe." });
  });
  it("à l'écran : le bouton seulement sans « Übernehmen » ; donné, il le dit et ne se redonne pas", () => {
    const { sicht } = teile(), z = (p) => renderToStaticMarkup(h(FolgenZeile, { sicht, geste: "fahrzeug_aus", onAuf: () => {}, ...p }));
    expect(z({ onWeiter: () => {} })).toContain(">An die Einsatzleitung geben</button>");
    expect(z({ onWeiter: () => {}, onNehmen: () => {} })).not.toContain("folgen-weitergeben");
    expect(z({ onWeiter: () => {}, weiter: "gegeben" })).toMatch(/data-geste="folgen-weitergeben" disabled="" title="Liegt schon bei der Einsatzleitung\.">Bei der Einsatzleitung/);
    expect(z({})).not.toContain("folgen-weitergeben");
  });
  it("la Frist : demandée seulement quand la règle des Aufgaben l'exige, saisie par la personne, jamais déduite", async () => {
    const { sicht, plan } = teile(), a = aufgabeAus({ sicht, plan, schluessel: "k" });
    expect(a.deadline).toBe(null);
    expect(await fristNoetig(a, () => true)).toBe(true);
    expect(await fristNoetig(a, () => false)).toBe(false);
    expect(await fristNoetig(null, () => true)).toBe(false);
    const b = aufgabeAus({ sicht, plan, schluessel: "k", frist: "2026-12-28" });
    expect(b.deadline).toBe("2026-12-28");
    expect(b.clientRequestId).toBe(a.clientRequestId);
    expect(await fristNoetig(b, () => true)).toBe(false);
    expect(aufgabeAus({ sicht, plan, schluessel: "k", frist: "morgen" }).deadline).toBe(null);
    const z = (p) => renderToStaticMarkup(h(FolgenZeile, { sicht, geste: "fahrzeug_aus", onAuf: () => {}, onWeiter: () => {}, frist: { wert: "", onWert: () => {} }, ...p }));
    expect(z({})).not.toContain("zwilling.folgen.frist");
    expect(z({ weiter: "frist" })).toContain("Bis wann?");
    expect(z({ weiter: "frist" })).toMatch(/data-geste="folgen-weitergeben">An Einsatzleitung geben<\/button>/);
  });
});

describe("T2 · lot 11 · la semaine pas chargée se charge, la ligne ne se tait plus à tort", () => {
  const w = (tag, monday) => ({ tag, monday: `${monday}T11:00:00.000Z`, blocks: [] }), nah = { weeks: [w("21.12-27.12.26", "2026-12-21"), w("28.12-03.01.27", "2026-12-28")] };
  const fernW = w("18.01-24.01.27", "2027-01-18"), heute = new Date("2026-12-24T10:00:00Z");
  it("les jours que le geste nomme", () => {
    expect(tageDesGestes([{ art: "ausfall", von: "2027-01-19", bis: "2027-01-21" }, { art: "plan_aenderung", schicht: { datum: "2026-12-25", block: 0, tag: 4 } }, { art: "panne" }])).toEqual(["2026-12-25", "2027-01-19", "2027-01-21"]);
  });
  it("tous les jours dans les semaines chargées : rien n'est lu, le même état", async () => {
    let n = 0; const r = await mitFernenWochen(nah, [{ von: "2026-12-22", bis: "2026-12-30" }], { laden: async () => { n += 1; return { weeks: [], ungelesen: [] }; }, heute });
    expect(r).toBe(nah); expect(n).toBe(0);
  });
  it("un jour plus loin : la semaine du plan est lue et ajoutée à une copie, dans l'ordre ; l'état de l'app n'est pas touché", async () => {
    let frage = null; const r = await mitFernenWochen(nah, [{ von: "2027-01-19", bis: "2027-01-21" }], { laden: async (o) => { frage = o; return { weeks: [fernW, nah.weeks[0]], ungelesen: [] }; }, heute });
    expect(r.weeks.map((x) => x.tag)).toEqual(["21.12-27.12.26", "28.12-03.01.27", "18.01-24.01.27"]);
    expect(nah.weeks).toHaveLength(2); expect(frage.tage).toBeGreaterThanOrEqual(28);
  });
  it("la semaine que le serveur n'a pas rendue, ou la lecture tombée : null, la ligne se tait (jamais « rien ne s'ouvre »)", async () => {
    const ev = [{ von: "2027-01-19", bis: "2027-01-21" }];
    expect(await mitFernenWochen(nah, ev, { laden: async () => ({ weeks: [], ungelesen: ["2027-01-18"] }), heute })).toBe(null);
    expect(await mitFernenWochen(nah, ev, { laden: async () => null, heute })).toBe(null);
    expect(await mitFernenWochen(nah, ev, { laden: async () => { throw new Error("netz"); }, heute })).toBe(null);
  });
  it("aucune semaine dans le plan pour ce jour : rien à ajouter ; un jour passé : le plan d'alors n'est pas rejoué", async () => {
    expect(await mitFernenWochen(nah, [{ von: "2027-01-19", bis: "2027-01-19" }], { laden: async () => ({ weeks: [], ungelesen: [] }), heute })).toBe(nah);
    let n = 0; expect(await mitFernenWochen(nah, [{ von: "2026-11-02", bis: "2026-11-03" }], { laden: async () => { n += 1; return null; }, heute })).toBe(nah); expect(n).toBe(0);
  });
  it("le Wochenplan pas encore lu dans la séance : il est lu une fois par le chemin de la maison", async () => {
    let da = false, n = 0;
    expect(await wocheHolen(() => da, async (o) => { n += 1; expect(o.sofort).toBe(true); da = true; })).toBe(true);
    expect(await wocheHolen(() => true, async () => { n += 1; })).toBe(true); expect(n).toBe(1);
    expect(await wocheHolen(() => false, async () => { throw new Error("kein Recht"); })).toBe(false);
  });
  it("de bout en bout : Urlaub hors des semaines chargées → la Schicht de la semaine lue s'ouvre dans la ligne", async () => {
    const st = voll(), zurueck = _workerFabrik(null), ev0 = () => ereignisseAus("urlaub", { antrag: antrag("p3", MI, MI) }).ereignisse; _folgenVergessen();
    try {
      const J = Date.parse("2026-12-21T08:00:00Z"), ganz = await folgenRechnen(ev0(), { standVon: () => st, jetzt: J });
      const eine = st.weeks[0], ohne = { ...st, weeks: [] }, ev = ev0();
      const leer = await folgenRechnen(ev, { standVon: () => ohne, jetzt: J });
      const mit = await folgenRechnen(ev, { standVon: () => ohne, jetzt: J, fernLaden: async () => ({ weeks: [eine], ungelesen: [] }) });
      expect(leer.r.lage ? leer.r.lage.danach.minutenOffen - leer.r.lage.vorher.minutenOffen : 0).toBe(0);   // sans la semaine : le moteur ne voit aucune Schicht
      expect(mit.r.lage).toBeTruthy();
      expect(mit.r.lage.danach.minutenOffen).toBe(ganz.r.lage.danach.minutenOffen);
      expect(mit.r.lage.danach.minutenOffen).toBeGreaterThan(mit.r.lage.vorher.minutenOffen);
    } finally { zurueck(); }
  });
});

describe("T2 · lot 12 · les heures de la personne ET de l'équipe, chaque nombre avec son mot", () => {
  it("une personne manque dans une Schicht à deux : sa part est dite à côté de l'heure de l'équipe", () => {
    const r = spiel("p3", MI, MI), s = folgenSicht(r, { wer: "Person p3" });
    expect(eigeneMinuten(r.schichten)).toBe(450);
    expect(s.zahl).toBe("15 Std.");
    expect(s.was).toBe("im Team offen in 1 Schicht, davon 7,5 Std. von Person p3");
    expect(s.satz.startsWith("15 Std. im Team offen in 1 Schicht, davon 7,5 Std. von Person p3. ")).toBe(true);
  });
  it("sans nom (véhicule, lit, Schicht) : la phrase d'avant, mot pour mot", () => {
    const r = spiel("p3", MI, MI);
    expect(folgenSicht(r).was).toBe("offen in 1 Schicht");
    expect(folgenSicht(r, { wer: "" }).satz).toBe(folgenSicht(r).satz);
  });
  it("la part égale à celle de l'équipe (personne seule), ou qui ne tombe pas juste : un seul nombre", () => {
    expect(eigeneMinuten([{ minuten: 450, personen: [], verloren: ["a"] }])).toBe(450);
    expect(eigeneMinuten([{ minuten: 100, personen: ["b", "c"], verloren: ["a"] }])).toBe(0);
    expect(eigeneMinuten([{ minuten: 900, personen: ["b"], verloren: [] }])).toBe(0);
    const r = spiel("p3", MI, MI), allein = { ...r, schichten: r.schichten.map((x) => ({ ...x, personen: [] })) };
    expect(folgenSicht(allein, { wer: "Person p3" }).was).toBe("offen in 1 Schicht");
  });
});
