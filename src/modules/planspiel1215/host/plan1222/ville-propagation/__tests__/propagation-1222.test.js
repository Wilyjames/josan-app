// PLANSPIEL 1222 · VILLE-PROPAGATION — le modèle et la lecture, avec le VRAI moteur v2/propagation. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { EREIGNISSE, SERVER_PROFILE } from "../../../../../v2/propagation/ereignisse.js";
import { dossiersBilden } from "../../../../../v2/propagation/dossier.js";
import { signaleBilden } from "../../../../../v2/propagation/benachrichtigung.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { lauf, _laufLeeren } from "../../../../../v2/anschluss/echt.js";
import { appStandMelden, _appStandLeeren } from "../../../../../v2/anschluss/appStand.js";
import { echtStand } from "../../../../../v2/anschluss/__tests__/_echtWelt.js";
import { VILLE_PROPAGATION_SCHALTER, villePropagationAn } from "../tor.js";
import * as lot from "../../compte4/lots/ville-propagation.js";
import { compte4Anlegen, LOTS } from "../../compte4/tor.js";
import { WEGE, ORT_VON, PRUEFEN, PROFIL_NAME } from "../orte.js";
import { vorgaengeBilden, linien, linienWeg, geradePassiert, geradeErledigt, offenJeOrt, brueckenZeilen, dringende, vorgangVon, direkteSchichten, wannText } from "../modell.js";
import { bueroFaktenLesen, folgenLesen, frischLesen, nichtGelesen, standJetzt, ausfallEreignisse, _lesenLeeren, PLAN_SCHLUESSEL, TEIL_SCHLUESSEL } from "../lesen.js";

afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _lesenLeeren(); _laufLeeren(); });

const M = (tag, uhr) => berlinMinuten(tag, uhr);
const ALLES = { gelesen: true, profil: "chefin", darf: { plan: true, fuhrpark: true, unterkunft: true, material: true, verwaltung: true } };
const JETZT = M("2026-12-14", "09:00");
const schichten = Object.fromEntries([["a1", "Nord", "14"], ["a2", "Nord", "15"], ["a3", "Nord", "16"], ["b1", "Süd", "15"], ["c1", "Ost", "17"]].map(([id, baustelle, t]) => [id, { baustelle, von: M(`2026-12-${t}`, "10:00"), bis: M(`2026-12-${t}`, "18:00") }]));
const zu = [["p1", "a1"], ["p1", "a2"], ["p1", "a3"], ["p2", "a1"], ["p2", "b1"], ["p3", "c1"]].map(([ressourceId, engagementId]) => ({ ressourceId, engagementId }));
const leute = {}; for (const z of zu) (leute[z.engagementId] = leute[z.engagementId] || []).push(z.ressourceId);
const ev = (typ, id, extra = {}) => ({ typ, objektRef: `${typ}|${id}`, engagementIds: [id], frist: schichten[id].von, ...extra });
const roh = (ereignisse, extra = {}) => { const { dossiers } = dossiersBilden({ ereignisse, zuteilungen: zu }); return { dossiers, signale: signaleBilden(dossiers, { jetzt: JETZT }), schichten, woche: new Set(Object.keys(schichten)), leute, sperre: {}, jetzt: JETZT, ...extra }; };
const bilden = (r, o = {}) => vorgaengeBilden(r, { profil: "chefin", L: ALLES, geld: true, ...o });

describe("la clé", () => {
  it("AN seulement « an » ; AUS : le même app, rien de chargé", () => {
    expect(VILLE_PROPAGATION_SCHALTER).toBe("planspiel:ville_propagation_1222");
    expect(villePropagationAn((k) => k === VILLE_PROPAGATION_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(villePropagationAn(an)).toBe(false);
    const app = Object.freeze({ a: 1 }); let geladen = 0;
    expect(compte4Anlegen(app, { lots: [{ an: lot.an, laden: async () => { geladen += 1; return {}; } }] })).toBe(app);
    expect(geladen).toBe(0);
  });
  it("AN : branché dans le socle commun, teil.js exporte montieren", async () => {
    expect(LOTS.some((l) => l.an === lot.an && l.laden === lot.laden)).toBe(true);
    expect(typeof (await lot.laden()).montieren).toBe("function");
  });
});

describe("réunir et régler", () => {
  it("un fait que le serveur adresse au lecteur se voit, même hors de ses domaines ; sans adresse : non", () => {
    const d = { dossiers: [{ id: "dossier:person:x", quelle: "person:x", ursachen: [{ ereignis: "ereignis:aufnahme:person:x", typ: "aufnahme" }], engagements: [], pfade: [], reagieren: ["material", "verwaltung"], frist: null }], signale: [], schichten: {}, woche: null, jetzt: JETZT }, L = { ...ALLES, darf: { material: true } };
    expect(bilden(d, { profil: "material", L }).vorgaenge).toEqual([]); expect(bilden({ ...d, eigene: new Set(["ereignis:aufnahme:person:x"]) }, { profil: "material", L }).vorgaenge.map((v) => v.titel)).toEqual(["Aufnahme"]);
  });
  it("même équipe, même chantier : le conducteur ou le matériel qui manque plusieurs jours = un seul dossier ; un autre chantier reste à part", () => {
    for (const typ of ["fahrer_fehlt", "material_fehlt"]) { const v = bilden(roh([ev(typ, "a1"), ev(typ, "a2"), ev(typ, "a3"), ev(typ, "c1")])).vorgaenge; expect(v.map((x) => x.offen).sort(), typ).toEqual([1, 3]); }
  });
  it("un fait qui ne touche que des Schichten passées ne s'annonce pas et ne marque pas le pont", () => {
    const spaet = { jetzt: M("2026-12-15", "09:00") }, alt = bilden(roh([], spaet)), neu = bilden(roh([ev("panne", "a1")], spaet));
    expect(neu.vorgaenge[0].vorbei).toBe(true); expect(geradePassiert(alt, neu)).toEqual([]); expect(offenJeOrt(neu)).toEqual({});
  });
  it("une cause réglée dans un dossier encore ouvert se dit, avec ce qui reste ; une nuit de moins sur trois n'est pas un règlement", () => {
    const alt = bilden(roh([ev("unterkunft_weg", "a1"), ev("unterkunft_weg", "a2"), ev("material_fehlt", "a1")])), neu = bilden(roh([ev("unterkunft_weg", "a1"), ev("unterkunft_weg", "a2")]));
    const [e] = geradeErledigt(alt, neu); expect(e.titel).toBe("Material fehlt"); expect(e.offen.titel).toBe("Unterkunft fehlt");
    expect(geradeErledigt(neu, bilden(roh([ev("unterkunft_weg", "a1")])))).toEqual([]);
  });
});

describe("les 17 chemins = le catalogue du code du jour", () => {
  it("chaque ligne du moteur a un lieu, des profils nommés et des mots pour tout ce qui est à contrôler", () => {
    expect(WEGE.map((w) => w.typ)).toEqual(EREIGNISSE.map((e) => e.id));
    for (const e of EREIGNISSE) {
      expect(ORT_VON[e.id], e.id).toMatch(/^(g[1-7]|bed\.\w+|prof\.\w+)$/);
      for (const p of e.pruefen) expect(PRUEFEN[p], p).toBeTruthy();
      for (const p of e.reagieren) if (p !== "lohn") expect(PROFIL_NAME[p], p).toBeTruthy();
    }
  });
  it("chaque chemin allume au moins un profil ; le Lohn n'est jamais tracé", () => {
    for (const w of WEGE) { const l = linienWeg(w); expect(l.length, w.typ).toBeGreaterThan(0); expect(l.some((x) => /lohn/.test(x.nach))).toBe(false); }
    expect(SERVER_PROFILE.aufnahme).toContain("lohn"); expect(WEGE.find((w) => w.typ === "aufnahme").reagieren).toEqual(["verwaltung", "material", "qm"]);
  });
});

describe("un incident et toutes ses suites = un dossier", () => {
  it("la même Schicht sans conducteur, sans lit et sans matériel : un dossier, trois causes, l'heure comptée une fois", () => {
    const s = bilden(roh([ev("fahrer_fehlt", "a2"), ev("unterkunft_weg", "a2"), ev("material_fehlt", "a2")]));
    expect(s.vorgaenge).toHaveLength(1);
    const v = s.vorgaenge[0];
    expect(v.ursachen.map((u) => u.typ).sort()).toEqual(["fahrer_fehlt", "material_fehlt", "unterkunft_weg"]);
    expect(v.teile).toHaveLength(3); expect(v.schichten.map((x) => x.id)).toEqual(["a2"]); expect(v.minuten).toBe(480);
  });
  it("une personne absente trois jours : un dossier ; une autre absence reste à part", () => {
    const e = ["a1", "a2", "a3", "c1"].map((id) => ev("nicht_verfuegbar", id));
    const sperre = { a1: ["p1"], a2: ["p1"], a3: ["p1"], c1: ["p3"] };
    const s = bilden(roh(e, { sperre }));
    expect(s.vorgaenge.map((v) => v.schichten.map((x) => x.id))).toEqual([["a1", "a2", "a3"], ["c1"]]);
    expect(s.vorgaenge[0].minuten).toBe(3 * 480);
  });
  it("sans la même personne empêchée, deux Schichten restent deux dossiers, même si les équipes se croisent", () => {
    const s = bilden(roh([ev("nicht_verfuegbar", "a1"), ev("nicht_verfuegbar", "b1")], { sperre: { a1: ["p1"], b1: ["p9"] } }));
    expect(s.vorgaenge).toHaveLength(2);
    expect(s.vorgaenge[0].folge).toBeGreaterThan(0);   // les autres Schichten des mêmes personnes : dites, jamais fusionnées
  });
  it("le lit manque plusieurs nuits à la même équipe du même chantier : un dossier ; un autre chantier : un autre", () => {
    const s = bilden(roh([ev("unterkunft_weg", "a1"), ev("unterkunft_weg", "a2"), ev("unterkunft_weg", "b1")]));
    expect(s.vorgaenge.map((v) => v.schichten.length)).toEqual([2, 1]);
  });
  it("une panne sur deux Schichten : un dossier par véhicule", () => {
    const s = bilden(roh(["a1", "b1"].map((id) => ({ typ: "panne", objektRef: "fahrzeug|kz:XX", engagementIds: [id], frist: schichten[id].von }))));
    expect(s.vorgaenge).toHaveLength(1); expect(s.vorgaenge[0].schichten).toHaveLength(2); expect(s.jeTyp).toEqual({ panne: 1 });
  });
  it("le même fait par deux canaux compte une fois", () => {
    const s = bilden(roh([ev("material_fehlt", "c1"), ev("material_fehlt", "c1", { kanal: "chat" })]));
    expect(s.vorgaenge).toHaveLength(1); expect(s.vorgaenge[0].ursachen[0]).toMatchObject({ anzahl: 1, meldungen: 2 });
  });
  it("un fait sans Schicht (LN refusé) a son dossier, sans heures inventées", () => {
    const v = bilden(roh([{ art: "ln_abgelehnt", objektArt: "ln", objektRef: "x9" }])).vorgaenge[0];
    expect(v).toMatchObject({ titel: "LN abgelehnt", ort: "g5", minuten: null, fristText: null });
    expect(v.profile.filter((p) => p.rolle !== "prueft").map((p) => p.id)).toEqual(["lnb", "qm", "projektmanager", "sakra"]);
  });
  it("une Schicht terminée ne compte plus d'heures ; la prochaine échéance est à venir", () => {
    const jetzt = M("2026-12-15", "09:00"), v = bilden({ ...roh([ev("unterkunft_weg", "a1"), ev("unterkunft_weg", "a2")]), jetzt }).vorgaenge[0];
    expect(v).toMatchObject({ offen: 1, minuten: 480, vorbei: false, fristText: `bis ${wannText(schichten.a2.von)}` });
    const alt = bilden({ ...roh([ev("unterkunft_weg", "a1")]), jetzt }).vorgaenge[0];
    expect(alt.vorbei).toBe(true); expect(alt.fristText).toBe("überfällig seit 14.12.2026, 10:00 Uhr");
  });
  it("les Schichten directes : jamais celles atteintes de proche en proche", () => {
    const { dossiers } = dossiersBilden({ ereignisse: [ev("nicht_verfuegbar", "a1")], zuteilungen: zu });
    expect(dossiers[0].engagements.length).toBeGreaterThan(1); expect(direkteSchichten(dossiers[0])).toEqual(["a1"]);
  });
});

describe("qui le voit", () => {
  const r = () => roh([ev("fahrer_fehlt", "a1"), ev("material_fehlt", "c1"), { typ: "rechnung", objektRef: "p7" }]);
  it("un domaine que le lecteur ne lit pas est absent ; l'argent seulement pour qui voit les montants", () => {
    expect(bilden(r()).vorgaenge).toHaveLength(3);
    expect(bilden(r(), { geld: false }).vorgaenge).toHaveLength(2);
    expect(bilden(r(), { L: { ...ALLES, darf: { ...ALLES.darf, material: false } } }).jeTyp).not.toHaveProperty("material_fehlt");
  });
  it("hors Leitung : seulement ce qui le touche ; droits pas lus : « nicht gelesen » (null), jamais zéro", () => {
    expect(bilden(r(), { profil: "fuhrpark" }).vorgaenge.map((v) => v.titel)).toEqual(["Fahrer fällt aus"]);
    expect(bilden(r(), { L: { gelesen: false } })).toBeNull(); expect(bilden(null)).toBeNull();
  });
  it("sans droit sur le plan : aucun fait du plan, donc aucun nom de chantier", () => {
    const s = bilden(roh([ev("fahrer_fehlt", "a1")]), { L: { ...ALLES, darf: { fuhrpark: true } } });
    expect(JSON.stringify(s)).not.toContain("Nord");
  });
});

describe("les traits et le moment du fait", () => {
  it("un trait par profil touché, depuis le lieu du fait ; les autres causes y mènent", () => {
    const v = bilden(roh([ev("nicht_verfuegbar", "a1"), ev("fahrer_fehlt", "a1")])).vorgaenge[0], l = linien(v);
    for (const p of v.profile) expect(l.some((x) => x.von === v.ort && x.nach === p.ort), p.id).toBe(true);
    expect(l.filter((x) => x.art === "fehlt")).toEqual([{ von: v.ort, nach: "g3", art: "fehlt", text: "8 Std. gefährdet" }, { von: v.ursachen[1].ort, nach: v.ort, art: "fehlt", text: v.ursachen[1].titel }]);
    expect(v.profile[0].rolle).toBe("handelt");
  });
  it("première lecture ou lecture manquante : rien n'« arrive » ; ensuite neu, dazu et erledigt", () => {
    const a = bilden(roh([ev("material_fehlt", "a1")])), b = bilden(roh([ev("material_fehlt", "a1"), ev("fahrer_fehlt", "a1"), ev("material_fehlt", "c1")]));
    expect(geradePassiert(undefined, a)).toEqual([]); expect(geradePassiert(null, a)).toEqual([]); expect(geradePassiert(a, a)).toEqual([]);
    expect(geradePassiert(a, b).map((x) => [x.art, x.titel, x.ort]).sort()).toEqual([["dazu", "Fahrer fällt aus", "bed.fahrt"], ["neu", "Material fehlt", "bed.material"]]);
    expect(geradeErledigt(b, a).map((e) => [e.titel, !!e.offen])).toEqual([["Material fehlt", false], ["Fahrer fällt aus", true]]);
    expect(offenJeOrt(b)).toEqual({ "bed.material": 2, "bed.fahrt": 1 }); expect(offenJeOrt(null)).toEqual({});
    expect(brueckenZeilen([["in Ordnung", "z-leise"]], 2)).toEqual([["2 Vorfälle offen", "z-gelb"]]); expect(brueckenZeilen([["in Ordnung", "z-leise"]], undefined)).toEqual([["in Ordnung", "z-leise"]]);
    expect(vorgangVon(b, a.vorgaenge[0].id).teile).toHaveLength(2);   // le choix tient quand le dossier grandit
  });
});

describe("la lecture : l'état de l'app, la chaîne de « Meine Signale »", () => {
  const an = () => schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an", "concept:v2_audit_terrain_1218": "an", "fix:v2_signal_domaenen_1219": "an" }));
  const lesen = (stand, extra = {}) => folgenLesen({ jetzt: JETZT, stand, fakten: null, lauf: async (s, o) => lauf(s, o), ...extra });
  it("rien de déposé : null", async () => { an(); expect(await folgenLesen({ jetzt: JETZT })).toBeNull(); });
  it("une absence au plan devient un fait, sans motif ni nom ; plusieurs jours : un seul dossier", async () => {
    an(); const vor = bilden(await lesen(echtStand()));
    const roh2 = await lesen(echtStand({ antraege: [{ id: "x", typ: "krank", maId: "e02", status: "genehmigt", von: "2026-12-14", bis: "2026-12-18" }] }));
    const nach = bilden(roh2), neu = geradePassiert(vor, nach);
    expect(neu).toHaveLength(1); expect(neu[0].titel).toBe("Schicht ohne Besetzung");
    expect(neu[0].v.schichten.map((s) => s.baustelle)).toEqual(expect.arrayContaining(["Nord", "Nord"]));
    expect(JSON.stringify(nach)).not.toMatch(/krank|MA-0|Person |e02/i);
  });
  it("les faits du serveur entrent (même id) ; un fait de santé jamais", async () => {
    an(); const f = (art) => ({ id: `ereignis:${art}:projekt:abc`, quelle: "ereignis", herkunft: art, objekt_art: "projekt", objekt_ref: "abc", offen: true });
    const s = bilden(await lesen(echtStand(), { fakten: [f("neuer_auftrag"), f("krankmeldung")] }));
    expect(s.jeTyp.anfrage).toBe(1); expect(s.vorgaenge.filter((v) => v.ursachen.some((u) => u.typ === "anfrage"))).toHaveLength(1);
  });
  it("une Schicht passée n'ouvre pas de fait d'absence", () => {
    const b = [{ engagementId: "x", segment: { von: 0, bis: 10 } }];
    expect(ausfallEreignisse({ bedarfe: b, sperre: { x: ["p"] }, jetzt: 5 })).toHaveLength(1); expect(ausfallEreignisse({ bedarfe: b, sperre: { x: ["p"] }, jetzt: 10 })).toHaveLength(0);
  });
  it("à la sonnette : la lecture de l'app remplace l'état ; un échec garde l'ancien ; le Wochenplan rouvert reprend la main", async () => {
    an(); const alt = echtStand(), neu = echtStand({ antraege: [{ id: "n" }] });
    appStandMelden(alt); expect(standJetzt().antraege).toBe(alt.antraege);
    expect(await frischLesen({ laden: async () => ({ v2WocheLaden: async () => null }) })).toBe(false); expect(standJetzt().antraege).toBe(alt.antraege);
    expect(await frischLesen({ laden: async () => ({ v2WocheLaden: async () => neu }) })).toBe(true);
    expect(standJetzt().antraege).toBe(neu.antraege); expect(standJetzt()).toBe(standJetzt());
    const dritt = echtStand(); appStandMelden(dritt); expect(standJetzt().antraege).toBe(dritt.antraege);
  });
  it("une part que personne n'a déposée est lue par la ville ; refusée, elle est dite « nicht gelesen »", async () => {
    an(); appStandMelden(echtStand()); expect(nichtGelesen(standJetzt())).toContain("Vertretungsplan");
    expect(await frischLesen({ plan: false, teile: true, laden: async () => ({ v2ZusatzLaden: async () => null, v2VertretungLaden: async () => null }) })).toBe(false);
    expect(nichtGelesen(standJetzt())).toContain("Vertretungsplan");
    const plan = { tage: [] };
    expect(await frischLesen({ plan: false, teile: true, laden: async () => ({ v2ZusatzLaden: async () => null, v2VertretungLaden: async () => plan }) })).toBe(true);
    expect(standJetzt().vertretungsplan).toBe(plan); expect(nichtGelesen(standJetzt())).not.toContain("Vertretungsplan"); expect(nichtGelesen(null)).toEqual([]);
  });
  it("les faits de tout le bureau : seulement les événements, joints aux siens sans doublon ; refus : null", async () => {
    const offen = [{ id: "ereignis:neuer_auftrag:projekt:abc", titel: "x", frist: "2026-12-20" }, { id: "kompass:etwas", titel: "Geheim" }];
    const b = await bueroFaktenLesen({ an: () => true, rpc: async () => ({ offen }) });
    expect(b).toEqual([{ id: "ereignis:neuer_auftrag:projekt:abc", quelle: "ereignis", herkunft: "neuer_auftrag", objekt_art: "projekt", objekt_ref: "abc", frist: "2026-12-20", offen: true }]);
    expect(await bueroFaktenLesen({ an: () => true, rpc: async () => { throw new Error("42501"); } })).toBe(null); expect(await bueroFaktenLesen({ an: () => false, rpc: async () => ({ offen }) })).toBe(null);
    an(); appStandMelden(echtStand()); expect(bilden(await folgenLesen({ jetzt: JETZT, buero: b })).jeTyp.anfrage).toBe(1); expect(bilden(await folgenLesen({ jetzt: JETZT, buero: b, fakten: b })).jeTyp.anfrage).toBe(1);
  });
  it("seules les clés qui changent un verdict sonnent ; jamais la paie", () => {
    for (const k of ["plan:week:21.12-27.12.26", "app:stammdaten", "state:antraege", "state:verf", "state:qualis"]) expect(PLAN_SCHLUESSEL.test(k), k).toBe(true);
    for (const k of ["state:fuhrpark", "state:material", "state:unterkunft", "state:verwaltung"]) expect(TEIL_SCHLUESSEL.test(k), k).toBe(true);
    for (const k of ["state:lohn", "state:chat", "state:ist", ""]) expect(PLAN_SCHLUESSEL.test(k) || TEIL_SCHLUESSEL.test(k), k).toBe(false);
  });
});

describe("audit du Chef : une Schicht, plusieurs dépendances (AU-5.7) ; les urgences uniques (AU-3.4)", () => {
  const drei = ["nicht_verfuegbar", "panne", "unterkunft_weg"];
  it("absence, véhicule et lit sur la même Schicht : un incident, ses heures une fois, trois raisons ; le véhicule seul ne ferme rien", () => {
    const alt = bilden(roh(drei.map((t) => ev(t, "c1")))), [v] = alt.vorgaenge;
    expect(alt.vorgaenge).toHaveLength(1); expect(v.minuten).toBe(8 * 60); expect(v.ursachen).toHaveLength(3); expect(v.schichten[0].gruende).toHaveLength(3);
    const neu = bilden(roh(["nicht_verfuegbar", "unterkunft_weg"].map((t) => ev(t, "c1")))), [e] = geradeErledigt(alt, neu);
    expect(e.titel).toBe("Panne am Fahrzeug"); expect(e.offen.minuten).toBe(8 * 60); expect(e.offen.schichten[0].gruende).toHaveLength(2); expect(neu.vorgaenge).toHaveLength(1);
  });
  it("cinq métiers touchés = un incident ; rouge dans les 24 h, orange après ; sans échéance à part ; pas lu = null", () => {
    const st = bilden(roh([ev("nicht_verfuegbar", "a1"), ev("unterkunft_weg", "a1"), ev("nicht_verfuegbar", "c1")])), d = dringende(st, M("2026-12-14", "09:00"));
    expect(st.vorgaenge.find((v) => v.schichten.some((s) => s.id === "a1")).profile.length).toBeGreaterThan(4);
    expect([d.anzahl, d.rot.length, d.orange.length, d.ohneFrist.length, d.minuten]).toEqual([2, 1, 1, 0, 16 * 60]); expect(d.naechste).toBe(M("2026-12-14", "10:00"));
    expect(dringende(null, 0)).toBe(null);
  });
});
