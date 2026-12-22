// ============================================================
//  SIMKERN 1222 — L'EXACTITUDE : une semaine construite à la main (_woche.js), dont chaque réponse est calculée ici de tête.
//  Une Schicht = 2 personnes × 8 Std., sans 30 min de Pause = 2 × 450 = 900 min ; la semaine = 4 Schichten = 3600 min. Outils des métiers : les vrais (sauf le stock).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../../../fahrgemeinschaft/logic.js";
import { REGEL_ANKER } from "../../../../../zwillingRegler/anker.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { ART, WERTE } from "../../hand/_vertrag.js";
import { rechnen, vergleichen, SIGNALE } from "../index.js";
import { ABLAEUFE } from "../ablaeufe.js";
import { voll, stand, bloecke, kasten, KARTE, MO, DI, MI, DO, FR, NORD_MO, NORD_DI, SUED, WEST, TAG, materialWerkzeuge } from "./_woche.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const R = (ereignisse, mehr = {}, opt = {}) => rechnen({ stand: voll(), heute: MO, ...mehr }, ereignisse, opt);
const kette = (r) => r.kette.map((g) => g.minuten), ids = (r) => r.schichten.map((s) => s.schichtId);
const rot = (r) => r.bedingungen.filter((b) => b.neuRot).map((b) => b.key), arten = (o) => o.aktionen.map((a) => a.art);
const AUFTRAG = { art: "auftrag_neu", baustelle: "Ost", tage: [FR], von: "06:00", bis: "14:00", posten: [{ funktion: "SIPO", anzahl: 1 }] };
/** Ce qui doit être vrai de TOUT résultat. */
function stimmt(r) {
  expect(r.schreibt).toBe(false);
  for (const l of [r.lage.vorher, r.lage.danach, ...r.optionen.map((o) => o.lage)]) expect(l.minutenGefordert).toBe(l.minutenGedeckt + l.minutenOffen);
  expect(r.kette).toHaveLength(7); expect(r.bedingungen).toHaveLength(8);
  expect(r.kette.reduce((n, g) => n + g.minuten, 0)).toBe(r.summe.minuten);
  expect(r.lage.vorher.minutenGedeckt - r.lage.danach.minutenGedeckt).toBe(r.summe.minuten - r.schichten.filter((s) => s.vorher == null).reduce((n, s) => n + s.minuten, 0) - (r.lage.danach.minutenGefordert - r.lage.vorher.minutenGefordert - r.schichten.filter((s) => s.vorher == null).reduce((n, s) => n + s.minuten, 0) + r.schichten.filter((s) => s.danach === "faellt_weg").reduce((n, s) => n + s.minuten, 0)));
  for (const o of r.optionen) {
    expect(r.lage.danach.minutenOffen - o.lage.minutenOffen).toBe(o.minutenGerettet);
    expect(o.minutenSicher).toBeLessThanOrEqual(o.minutenGerettet);
    for (const a of o.aktionen) { expect(Object.values(ART)).toContain(a.art); for (const f of WERTE[a.art].split(" ").filter((x) => !x.endsWith("?"))) expect(a.werte[f], `${a.art}.${f}`).toBeDefined(); }
  }
  const text = JSON.stringify({ ...r, optionen: r.optionen.map((o) => ({ ...o, aktionen: [] })) });
  expect(text).not.toMatch(/Person p\d/);                 // aucun nom dans un texte
  expect(text).not.toMatch(/NaN|undefined/);
  return r;
}

describe("① sans événement : rien ne bouge", () => {
  it("4 Schichten, 60 Std., 0 offen, aucune option, l'état reçu est intact", () => {
    const s = voll(), davor = JSON.stringify(s), r = stimmt(rechnen({ stand: s, heute: MO }, []));
    expect(r.lage.vorher).toMatchObject({ minutenGefordert: 3600, minutenOffen: 0, schichten: 4 });
    expect([kette(r), r.schichten, r.optionen, r.profile, r.marken]).toEqual([[0, 0, 0, 0, 0, 0, 0], [], [], [], []]);
    expect(JSON.stringify(s)).toBe(davor);
  });
  it("Wochenplan absent : « nicht gelesen », aucun chiffre", () => {
    for (const s of [null, {}, { weeks: [] }, { weeks: null }]) expect(rechnen({ stand: s, heute: MO }, [])).toMatchObject({ gelesen: false, lage: null, summe: null, grund: "Der Wochenplan ist nicht gelesen." });
    expect(rechnen({ stand: voll() }, [])).toMatchObject({ gelesen: false });
  });
  it("une source non lue est null, jamais « gut »", () => {
    const b = Object.fromEntries(rechnen({ stand: stand(), heute: MO }, []).bedingungen.map((x) => [x.key, x.danach]));
    expect(b).toMatchObject({ fahrzeug: null, fahrt: null, unterkunft: null, material: null, kraftstoff: null, system: null, einweisung: null });
  });
});

describe("② les 8 perturbations", () => {
  it("Krankmeldung p1 lundi : Nord lundi perdu (900), pas mardi ni jeudi ; 3 remplaçants possibles, 900 sauvées", () => {
    const r = stimmt(R([{ art: "krank", personId: "p1", von: MO, bis: MO }]));
    expect([kette(r), ids(r)]).toEqual([[0, 0, 900, 0, 0, 0, 0], [NORD_MO]]);
    expect(r.optionen.map((o) => o.schritte[0].personId)).toEqual(["p3", "p5", "p7"]);       // les 3 autres SIPO, tous reposés (Süd mercredi 06:00)
    expect(r.optionen.map((o) => [o.minutenGerettet, o.minutenSicher])).toEqual([[900, 900], [900, 900], [900, 900]]);
    expect(r.optionen[0].aktionen[0]).toMatchObject({ art: "plan.ersatz", werte: { weekTag: TAG, block: 0, tag: 0, pi: 0, abwesender: "Person p1", ersatz: "Person p3", ersatzMaId: "p3" } });
    expect(arten(r.optionen[0])).toEqual(["plan.ersatz", "plan.senden"]);
    expect(r.profile.map((p) => p.key).sort()).toEqual(["einsatzleiter", "fahrgemeinschaft", "lnb", "lohn", "unterkunft"]);   // ch. 13
    expect(r.profile.find((p) => p.key === "lohn").minuten).toBeNull();
  });
  it("Krankmeldung sans fin : toute la semaine de p1 (Nord ×2, West) = 2700", () => {
    const r = stimmt(R([{ art: "krank", personId: "p1", von: MO }]));
    expect([kette(r)[2], ids(r)]).toEqual([2700, [NORD_MO, NORD_DI, WEST]]);
    expect(r.optionen[0].minutenGerettet).toBe(2700);
  });
  it("Planänderung : Süd 10 Std. et 2 SIPO → 3 × 540 = 1620 à trouver, au maillon Geplant ; un SIPO la ferme", () => {
    const r = stimmt(R([{ art: "plan_aenderung", schichtId: SUED, von: "10:00", bis: "20:00", posten: [{ funktion: "SIPO", anzahl: 2 }, { funktion: "SAKRA", anzahl: 1 }] }]));
    expect([kette(r), r.lage.danach.minutenGefordert]).toEqual([[0, 1620, 0, 0, 0, 0, 0], 4320]);
    expect(r.optionen[0].minutenGerettet).toBe(1620);
  });
  it("Schicht abgesagt : 900 au maillon Beauftragt, rien à remplacer", () => {
    const r = stimmt(R([{ art: "plan_aenderung", schichtId: SUED, faelltAus: true }]));
    expect([kette(r), r.optionen, r.schichten[0].danach]).toEqual([[900, 0, 0, 0, 0, 0, 0], [], "faellt_weg"]);
    expect(r.ohneOption.text).toMatch(/fehlen im Auftrag/);
  });
  it("Neuer Auftrag vendredi 1 SIPO 8 Std. : 450 à besetzen ; à inscrire à la main (la main ne crée pas de place)", () => {
    const r = stimmt(R([AUFTRAG]));
    expect([kette(r), r.lage.danach.minutenGefordert, r.optionen[0].minutenGerettet]).toEqual([[0, 450, 0, 0, 0, 0, 0], 4050, 450]);
    expect(r.optionen[0].handarbeit[0].text).toMatch(/^Im Wochenplan eintragen/);
  });
  it("Baustellenende West jeudi : 900 au maillon 1", () => { const r = stimmt(R([{ art: "baustelle_ende", baustelle: "West", ab: DO }])); expect([kette(r)[0], ids(r)]).toEqual([900, [WEST]]); });
  it("Aufnahme : aucune heure perdue ; la nouvelle personne peut remplacer, mais jamais « sicher » sans dossier", () => {
    expect(kette(stimmt(R([{ art: "aufnahme", funktionen: ["SIPO"], ab: DI }])))).toEqual([0, 0, 0, 0, 0, 0, 0]);
    const nurNeu = R([{ art: "aufnahme", funktionen: ["SIPO"], ab: DI }, ...["p1", "p3", "p5", "p7"].map((personId) => ({ art: "krank", personId, von: DO, bis: DO }))]);
    const o = nurNeu.optionen[0];
    expect(o.schritte[0].personId).toMatch(/^spiel:person:/);
    expect(o.minutenSicher).toBe(0);
    expect([arten(o), o.handarbeit.map((h) => h.profil)]).toEqual([[], ["verwaltung"]]);
  });
  it("Nachweis läuft ab, règle LOT 4g (titre manquant = « bitte bestätigen ») : 0 heure perdue, 3 Schichten à confirmer, dit en mots", () => {
    const r = stimmt(R([{ art: "nachweis_ab", personId: "p1", ab: DI }]));
    expect(kette(r)).toEqual([0, 0, 0, 0, 0, 0, 0]);
    // le titre finit lundi 24:00 : la nuit de lundi finit mardi 06:00, elle est donc touchée aussi
    expect(ids(r)).toEqual([NORD_MO, NORD_DI, WEST]);
    expect(r.bedingungen[0]).toMatchObject({ vorher: "gut", danach: "achtung", neuRot: false });
    expect(r.ohneOption.text).toMatch(/neu bestätigt/);
  });
  it("LN abgelehnt Süd : 900 au maillon Nachgewiesen ; la seule réponse est de le redemander", () => {
    const r = stimmt(R([{ art: "ln_abgelehnt", baustelle: "Süd" }]));
    expect([kette(r), arten(r.optionen[0]), r.optionen[0].minutenSicher]).toEqual([[0, 0, 0, 0, 900, 0, 0], ["ln.anfordern"], 0]);
    expect(r.profile[0].key).toBe("lnb");
  });
  it("Arbeitsunfall p2 : l'alarme va à la Geschäftsführung ; ses 3 Schichten = 2700", () => {
    const r = stimmt(R([{ art: "unfall", personId: "p2", schichtId: NORD_MO }]));
    expect([r.alarm.profil, kette(r)[2]]).toEqual(["chefin", 2700]);
    expect(r.profile.map((p) => p.key)).toContain("chefin");
  });
});

describe("③ véhicule, permis, maison, matériel", () => {
  it("Panne F1 et TÜV F1 : Süd perdu au maillon 4, condition Fahrzeug rouge ; F2 le sauve", () => {
    for (const e of [{ art: "panne", fahrzeugId: "F1" }, { art: "tuev_ab", fahrzeugId: "F1", ab: MI }]) {
      const r = stimmt(R([e]));
      expect([kette(r), rot(r)]).toEqual([[0, 0, 0, 900, 0, 0, 0], ["fahrzeug"]]);
      expect(r.optionen[0].aktionen).toEqual([expect.objectContaining({ art: "fahrzeug.zuordnen", werte: { fahrzeugId: "F2", mitarbeiterId: "p3", mitarbeiterName: "Person p3" } })]);
    }
    expect(kette(R([{ art: "tuev_ab", fahrzeugId: "F1", ab: DO }]))).toEqual([0, 0, 0, 0, 0, 0, 0]);   // après la Schicht : rien
  });
  it("Führerschein p3 : p4 n'a pas de permis → Süd perdu ; seul p5 (SIPO avec permis) le sauve, à échanger à la main", () => {
    const r = stimmt(R([{ art: "fuehrerschein_ab", personId: "p3", ab: MI }]));
    expect([kette(r)[3], rot(r)]).toEqual([900, ["fahrzeug"]]);
    expect(r.optionen.map((o) => o.schritte[0].personId)).toEqual(["p5"]);
    expect(arten(r.optionen[0])).not.toContain("plan.ersatz");
    expect(r.optionen[0].handarbeit[0].text).toMatch(/austauschen/);
  });
  it("Unterkunft weg : Süd perdu, condition Unterkunft ; deux lits à chercher, jamais « sicher »", () => {
    const r = stimmt(R([{ art: "unterkunft_weg", hausId: "H1" }]));
    expect([kette(r)[3], rot(r), r.optionen[0].minutenSicher]).toEqual([900, ["unterkunft"], 0]);
    expect(r.optionen[0].effekte[0]).toMatchObject({ profil: "unterkunft" });
  });
  it("Material fehlt : Süd perdu ; aucune personne ne remplace du matériel", () => {
    const r = stimmt(R([{ art: "material_fehlt", name: "Funkgerät" }]));
    expect([kette(r)[3], rot(r), r.optionen, r.ohneOption.gruende]).toEqual([900, ["material"], [], ["Süd: Material fehlt"]]);
  });
});

describe("④ les combinaisons", () => {
  const DREI = ["p1", "p3", "p5"].map((personId) => ({ art: "krank", personId, von: MO }));
  it("3 malades + 1 panne + 1 Auftrag : tout tombe (4050) ; p7 seul, 11 Std. de repos → au mieux Nord ×2 + West + Ost = 3150", () => {
    const r = stimmt(R([...DREI, { art: "panne", fahrzeugId: "F1" }, AUFTRAG]));
    expect([kette(r), r.lage.danach.minutenOffen]).toEqual([[0, 450, 3600, 0, 0, 0, 0], 4050]);
    expect(rot(r)).toEqual(["fahrzeug"]);
    expect(r.optionen[0].minutenGerettet).toBe(3150);
    expect(new Set(r.optionen[0].schritte.map((s) => s.personId))).toEqual(new Set(["p7"]));
  });
  it("l'ordre des événements ne change pas le résultat ; une heure n'est comptée qu'une fois", () => {
    const l = [...DREI, { art: "panne", fahrzeugId: "F1" }, AUFTRAG], a = R(l), b = R([...l].reverse());
    expect([kette(b), b.lage, b.optionen.map((o) => o.minutenGerettet)]).toEqual([kette(a), a.lage, a.optionen.map((o) => o.minutenGerettet)]);
    expect(kette(R([{ art: "krank", personId: "p3", von: MI }, { art: "krank", personId: "p4", von: MI }, { art: "panne", fahrzeugId: "F1" }, { art: "unterkunft_weg", hausId: "H1" }]))).toEqual([0, 0, 900, 0, 0, 0, 0]);
  });
  it("Baustellenende + malade ailleurs : ceux qui sont libérés peuvent aider", () => {
    const r = stimmt(R([{ art: "baustelle_ende", baustelle: "Süd", ab: MI }, { art: "krank", personId: "p1", von: MI }]));
    expect(kette(r)).toEqual([900, 0, 900, 0, 0, 0, 0]);
    expect(r.optionen[0].minutenGerettet).toBe(900);
  });
  it("les Schichten confirmées ne bougent pas : aucune option ne touche une Schicht qui n'a rien perdu", () => {
    const r = R([...DREI, AUFTRAG]), offen = new Set(r.schichten.filter((s) => s.danach === "offen").map((s) => s.schichtId));
    for (const o of r.optionen) for (const s of o.schritte) expect(offen.has(s.schichtId)).toBe(true);
  });
  it("une Schicht déjà finie n'est pas recalculée", () => {
    const r = stimmt(R([{ art: "krank", personId: "p1", von: MO }], { heute: MO, jetzt: berlinMinuten(MI, "10:00") }));
    expect(ids(r)).toEqual([WEST]);
  });
  it("vergleichen : deux résultats côte à côte", () => {
    const [a, b] = vergleichen([R([{ art: "krank", personId: "p1", von: MO, bis: MO }]), R([{ art: "baustelle_ende", baustelle: "West", ab: DO }])]);
    expect([a.minutenVerloren, a.minutenGerettet, a.minutenOffenDanach, b.minutenVerloren, b.minutenGerettet]).toEqual([900, 900, 0, 900, 0]);
  });
});

describe("⑤ l'oracle : l'événement joué = le même fait inscrit dans l'app", () => {
  const nurLage = (r) => [r.lage.danach.minutenOffen, r.woche.map((s) => [s.schichtId, s.minutenOffen])];
  it("krank : comme l'absence genehmigt dans antraege", () => {
    const antraege = [{ id: "a", typ: "krank", status: "genehmigt", mitarbeiterId: "p1", maId: "p1", von: DI, bis: DO }];
    expect(nurLage(R([{ art: "krank", personId: "p1", von: DI, bis: DO }]))).toEqual(nurLage(rechnen({ stand: voll({ antraege }), heute: MO }, [])));
  });
  it("Auftrag : comme le Kasten déjà dans la semaine", () => {
    const s = voll(); s.weeks = [{ ...s.weeks[0], blocks: [...bloecke(), kasten("Ost", [[4, "06:00-14:00"]], [], [{ funktion: "SIPO", anzahl: 1 }])] }];
    expect(nurLage(R([AUFTRAG]))).toEqual(nurLage(rechnen({ stand: s, heute: MO }, [])));
  });
  it("Schicht abgesagt : comme la semaine sans ce Kasten", () => {
    const s = voll(); s.weeks = [{ ...s.weeks[0], blocks: bloecke().filter((_, i) => i !== 2) }];
    expect(R([{ art: "plan_aenderung", schichtId: WEST, faelltAus: true }]).lage.danach).toEqual(rechnen({ stand: s, heute: MO }, []).lage.danach);
  });
  it("Panne : comme le véhicule en atelier dans le Fuhrpark", () => {
    const f = voll().fuhrpark, s = voll({ fuhrpark: { ...f, fahrzeuge: f.fahrzeuge.map((x) => (x.id === "F1" ? { ...x, status: "werkstatt" } : x)) } });
    expect(nurLage(R([{ art: "panne", fahrzeugId: "F1" }]))).toEqual(nurLage(rechnen({ stand: s, heute: MO }, [])));
  });
});

describe("⑥ les 46 signaux et les 53 Abläufe", () => {
  const FELD = { personId: "p1", von: MO, ab: MO, schichtIds: [SUED], baustelle: "Süd", fahrzeugId: "F1", hausId: "H1", name: "Funkgerät", tage: [FR], funktionen: ["SIPO"], posten: [{ funktion: "SIPO", anzahl: 1 }] };
  it("la liste est celle de l'app : 46 codes, aucun oublié", () => { expect(Object.keys(SIGNALE).sort()).toEqual(Object.keys(REGEL_ANKER).sort()); expect(Object.keys(SIGNALE)).toHaveLength(46); });
  it.each(Object.keys(SIGNALE))("signal %s : calculé, ou dit « ohne Rechnung »", (code) => {
    const uhr = SIGNALE[code][1] === "auftrag_neu", r = stimmt(R([{ art: "signal", code, ...FELD, ...(uhr ? { von: "06:00", bis: "14:00" } : {}), ...(SIGNALE[code][1] === "fuehrerschein_ab" ? { personId: "p3" } : {}) }]));
    expect([r.abgelehnt, r.ereignisse.length]).toEqual([[], 1]);
    expect(r.ereignisse[0].satz.length).toBeGreaterThan(10);
    if (!SIGNALE[code][1]) expect([r.summe.minuten, r.ereignisse[0].wirkt]).toEqual([0, false]);
    else expect(r.ereignisse[0].wirkt).toBe(true);
    if (SIGNALE[code][1] === "stunden_offen") expect(r.kette[SIGNALE[code][2] - 1].minuten).toBe(900);
    if (SIGNALE[code][3]) expect(rot(r)).toContain(SIGNALE[code][3]);
  });
  it("53 Abläufe, chacun calculé ou dit ; le Lohn jamais", () => {
    expect(Object.keys(ABLAEUFE)).toHaveLength(53);
    for (const [ablaufId, [art]] of Object.entries(ABLAEUFE)) {
      const r = stimmt(R([{ art: "ablauf", ablaufId, ablaufName: "Probe", ...FELD, ...(art === "auftrag_neu" ? { baustelle: "Ost", von: "06:00", bis: "14:00" } : {}), ...(art === "fuehrerschein_ab" ? { personId: "p3" } : {}) }]));
      expect([ablaufId, r.abgelehnt, r.ereignisse.length]).toEqual([ablaufId, [], 1]);
      if (!art) expect(r.summe.minuten).toBe(0);
    }
    for (const a of ["monatsabschluss_lohn", "urlaub_antrag", "vorschuss"]) expect(R([{ art: "ablauf", ablaufId: a }]).ereignisse[0].satz).toBe("Der Lohn wird hier nie gerechnet.");
  });
});

describe("⑦ les refus, en mots", () => {
  it.each([
    [{ art: "krank" }, /Es fehlt: die Person, der Beginn/], [{ art: "krank", personId: "x9", von: MO }, /nicht in den Stammdaten/], [{ art: "krank", personId: "p1", von: DI, bis: MO }, /Ende liegt vor/],
    [{ art: "panne", fahrzeugId: "F9" }, /nicht im Fuhrpark/], [{ art: "unterkunft_weg", hausId: "H9" }, /gibt es nicht/], [{ art: "signal", code: "x" }, /kennt die App nicht/], [{ art: "ablauf", ablaufId: "x" }, /kennt die App nicht/],
    [{ art: "blitz" }, /kennt die Simulation nicht/], [{ ...AUFTRAG, von: "6 Uhr" }, /Uhrzeit/], [null, /kennt die Simulation nicht/],
  ])("%j", (e, grund) => { const r = stimmt(R([e, { art: "krank", personId: "p1", von: MO, bis: MO }])); expect(r.abgelehnt[0].grund).toMatch(grund); expect(r.summe.minuten).toBe(900); });
});
