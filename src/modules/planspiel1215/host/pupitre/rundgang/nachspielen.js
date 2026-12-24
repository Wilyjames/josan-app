// ============================================================
//  L12 P-RUNDGANG-RECETTE (planspiel:rundgang_recette_1221) — le REJEU, sur une copie : les six essais du concept §3.3 (E1–E6)
//  et l'essai historique H2 (§3.4, R07) recalculés par la règle commune V2 (src/modules/v2/l0/regeln.js) à chaque génération,
//  avec les données FICTIVES du banc src/modules/v2/l0/__tests__/sechs-versuche.test.js (« X », « Y », dates simulées).
//  PUR : aucune lecture, aucune écriture, aucun nom réel, aucune paie. « erhalten » = ce que la règle rend (banc : égal à la V2 vivante) ;
//  « gleich » = comparaison avec l'attendu du concept, faite ici (jamais posée à la main).
// ============================================================
// R33 / V2_HOSTS (ordre n°146) : ce fichier n'importe RIEN. La règle V2 lui est DONNÉE par regelnSetzen(regeln, zeit) — par le
//  script scripts/planspiel-rundgang-1221/rundgang-gen.mjs (qui écrit rundgang.gen.json) et par le banc (V2 vivante, égalité exigée).
//  Dans l'app, nachspielen(id, stand) rend le résultat enregistré par ce script ; rien n'est recalculé dans le navigateur.
let postenEinmal, gemeinsameTage, naechteDecken, stundenEinmal, wochenPaare, bestandEinmal, schichtSegment, NACHT;
export function regelnSetzen(r, z) {
  ({ postenEinmal, gemeinsameTage, naechteDecken, stundenEinmal, wochenPaare, bestandEinmal } = r);
  ({ schichtSegment } = z);
  NACHT = schichtSegment("2026-10-12", "22:00", "06:00");
}
const post = (id, eng, funktion, seg = NACHT) => ({ id, engagementId: eng, block: eng, funktion, segment: seg });
const zahl = (n) => (typeof n === "number" && Number.isFinite(n) ? String(n).replace("-", "−") : "nicht gelesen");
const pruefe = (was, erwartet, erhalten) => ({ was, erwartet: String(erwartet), erhalten: String(erhalten), gleich: String(erwartet) === String(erhalten) });

function e1() {
  const r = postenEinmal([post("A1", "A", "SI"), post("B1", "B", "SI")], [{ id: "X", funktionen: ["SI"] }]);
  const r37 = postenEinmal([post("A1", "A", "SI"), post("B1", "B", "SA")], [{ id: "X", funktionen: ["SI", "SA"] }]);
  const K = [{ id: "X", funktionen: ["SI", "SA"] }, { id: "Y", funktionen: ["SI"] }], P = [post("A1", "A", "SI"), post("B1", "B", "SA")];
  const r38 = postenEinmal(P, K), r38u = postenEinmal([...P].reverse(), [...K].reverse());
  const wer = (x) => x.zuteilungen.map((z) => `${z.ressourceId} auf ${z.postenId.slice(0, 1)}`).join(", ");
  const ein = postenEinmal([post("A1", "A", "SI"), post("A2", "A", "SI"), post("A3", "A", "SI")], [{ id: "X", funktionen: ["SI"] }]);
  return [
    pruefe("Zwei Nachtschichten SI (A und B), ein Mitarbeiter X: gedeckt / fehlt", "1 / 1", `${zahl(r.gedeckt)} / ${zahl(r.fehlen)}`),
    pruefe("R37 · A will SI, B will SA, nur X kann beides: fehlt", "1", zahl(r37.fehlen)),
    pruefe("R38 · Y (nur SI) dazu, beide Reihenfolgen: Zuteilung", "Y auf A, X auf B · Y auf A, X auf B", `${wer(r38)} · ${wer(r38u)}`),
    pruefe("R39 · drei SI in einem Block, ein Kandidat: fehlen / Blöcke im Defizit", "2 / 1", `${zahl(ein.fehlen)} / ${zahl(ein.bloeckeImDefizit)}`),
  ];
}
function e2() {
  const TAGE = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"];
  const r = gemeinsameTage({ tage: TAGE, personen: 2, stundenJeTag: 8, frei: { X: ["2026-12-14"], Y: ["2026-12-15"] } });
  const frei = { X: ["2026-12-14"], Y: ["2026-12-14", "2026-12-15"] };
  const mo = gemeinsameTage({ tage: TAGE, personen: 2, frei }), di = gemeinsameTage({ tage: ["2026-12-15"], personen: 2, frei });
  return [
    pruefe("R40 · X frei am Montag, Y am Dienstag: gemeinsame Tage / Std. bereit von gefragt", "0 / 0 von 16", `${r.gemeinsam.length} / ${zahl(r.stundenBereit)} von ${zahl(r.stundenGefragt)}`),
    pruefe("R41 · beide am Montag frei: Std. bereit", "16", zahl(mo.stundenBereit)),
    pruefe("R41 · Baustelle nur am Dienstag: machbar", "nein", di.machbar ? "ja" : "nein"),
  ];
}
function e3() {
  const f = { anreise: "2026-10-12", abreise: "2026-10-17" };
  const vier = naechteDecken({ ...f, personen: 4 }, [{ id: "b1", anreise: "2026-10-12", abreise: "2026-10-13", betten: 1 }]);
  const eins = naechteDecken({ ...f, personen: 1 }, [{ id: "b1", anreise: "2026-10-12", abreise: "2026-10-13", betten: 1, belegt: ["X"] }]);
  const vorher = naechteDecken({ ...f, personen: 1 }, [{ id: "b0", anreise: "2026-10-10", abreise: "2026-10-12", betten: 1 }]);
  const r43 = naechteDecken({ anreise: "2026-10-12", abreise: "2026-10-13", personen: 2 }, [
    { id: "s", anreise: "2026-10-12", abreise: "2026-10-13", betten: 2, storniert: true }, { id: "z", anreise: "2026-10-12", abreise: "2026-10-13", betten: 1 }]);
  return [
    pruefe("R06 · 4 Personen, 5 Nächte, eine Personen-Nacht gebucht: nötig / gedeckt / offen", "20 / 1 / 19", `${zahl(vier.benoetigt)} / ${zahl(vier.gedeckt)} / ${zahl(vier.offen)}`),
    pruefe("R42 · 1 Person, 5 Nächte, eine Nacht gebucht: nötig / gedeckt / offen", "5 / 1 / 4", `${zahl(eins.benoetigt)} / ${zahl(eins.gedeckt)} / ${zahl(eins.offen)}`),
    pruefe("R42 · Aufenthalt endet am Anreisetag: gedeckt", "0", zahl(vorher.gedeckt)),
    pruefe("R43 · storniert + Zimmer ohne Namen: gedeckt / namentlich / offen", "1 / 0 / 1", `${zahl(r43.gedeckt)} / ${zahl(r43.namentlich)} / ${zahl(r43.offen)}`),
  ];
}
function e4() {
  const P = [{ id: "p", segment: schichtSegment("2026-12-16", "22:00", "06:00") }];
  const r = stundenEinmal(P, [{ postenId: "p", ursache: "unterkunft" }, { postenId: "p", ursache: "material" }]);
  const sig = [{ postenId: "p", ursache: "unterkunft", segment: schichtSegment("2026-12-16", "22:00", "02:00") }, { postenId: "p", ursache: "material", segment: schichtSegment("2026-12-17", "00:00", "06:00") }];
  const teilbar = stundenEinmal([{ ...P[0], teilbar: true }], sig), fest = stundenEinmal(P, sig);
  const std = (m) => (typeof m === "number" ? zahl(m / 60) : "nicht gelesen");
  return [
    pruefe("R10/R44 · Bett und Material fehlen in derselben 8-Std.-Schicht: Std. bedroht / Blockaden", "8 / 2", `${std(r.minutenBedroht)} / ${zahl(r.blockaden)}`),
    pruefe("R44 · nur das Bett lösen / nur das Material lösen / beides: Std. gewonnen", "0 / 0 / 8", `${std(r.gewinn.unterkunft)} / ${std(r.gewinn.material)} / ${std(r.gewinnAlle)}`),
    pruefe("R45 · 22–02 Uhr Bett, 00–06 Uhr Material, teilbar: Gewinn durch das Bett", "2", std(teilbar.gewinn.unterkunft)),
    pruefe("R45 · dieselbe Schicht unteilbar: Gewinn durch das Bett", "0", std(fest.gewinn.unterkunft)),
  ];
}
function e5() {
  const M = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
  const reihe = (w) => M.map((montag, i) => ({ montag, wert: w[i] }));
  const A = [75, 90, 75, 90, 75, null], B = [null, 35, 60, 35, 60, 35];
  const r = wochenPaare(reihe(A), reihe(B)), u = wochenPaare([...reihe(A)].reverse(), [...reihe(B)].reverse());
  const flach = wochenPaare(reihe([5, 5, 5, 5, 5, 5]), reihe([1, 2, 3, 4, 5, 6]));
  const a = [{ montag: "2025-12-15", wert: 1 }, { montag: "2026-12-14", wert: 0 }, { montag: "2026-12-07", wert: 5 }, { montag: "2026-11-30", wert: 7 }];
  const b = [{ montag: "2026-12-14", wert: 3 }, { montag: "2026-12-07", wert: 2 }, { montag: "2026-11-30", wert: 1 }];
  const kurz = wochenPaare(a, b.slice(0, 1));   // 24.12.2026 (ordre du Chef, COORD 17:03) : un lien se dit dès deux semaines ; « zu wenig » = une seule semaine commune
  const ZU = { zu_wenig: "zu wenig Wochen", flach: "Reihe ohne Bewegung", gemessen: "gemessen" };
  return [
    pruefe("R46 · sechs Wochen, je eine fehlt: gemeinsame Wochen / Zusammenhang", "4 / −1", `${zahl(r.n)} / ${zahl(r.r)}`),
    pruefe("R46 · Reihenfolge umgekehrt: Zusammenhang", "−1", zahl(u.r)),
    pruefe("R47 · eine gemeinsame Woche: Ergebnis", ZU.zu_wenig, ZU[kurz.zustand] || "nicht gelesen"),
    pruefe("R47 · konstante Reihe: Ergebnis", ZU.flach, ZU[flach.zustand] || "nicht gelesen"),
  ];
}
function e6() {
  const N = NACHT;
  const [p] = bestandEinmal([{ zeileId: "z1", artikel: "Funkgerät", ort: "Lager", menge: 2, segment: N }, { zeileId: "z2", artikel: "Funkgerät", ort: "Lager", menge: 2, segment: N }], [{ artikel: "Funkgerät", ort: "Lager", menge: 2 }]);
  const z = { zeileId: "z1", artikel: "Funkgerät", ort: "Lager", menge: 2, segment: N };
  const [t] = bestandEinmal([z, { ...z }], [{ artikel: "Funkgerät", ort: "Lager", menge: 2 }]);
  const anderswo = { artikel: "Funkgerät", ort: "Lager", menge: 1, segment: N };
  const gleichzeitig = bestandEinmal([z], [{ artikel: "Funkgerät", ort: "Lager", menge: 2 }], [anderswo])[0];
  const spaeter = bestandEinmal([z], [{ artikel: "Funkgerät", ort: "Lager", menge: 2 }], [{ ...anderswo, segment: schichtSegment("2026-10-13", "08:00", "16:00") }])[0];
  return [
    pruefe("R48 · zwei Zeilen „Funkgerät 2“, Bestand 2: gebraucht / da / fehlt", "4 / 2 / 2", `${zahl(p.bedarfSpitze)} / ${zahl(p.verfuegbar)} / ${zahl(p.fehlt)}`),
    pruefe("R48 · Doppelung zur Bestätigung gemeldet", "ja", p.hinweis ? "ja" : "nein"),
    pruefe("R48 · dieselbe Zeile technisch zweimal übertragen: fehlt", "0", zahl(t.fehlt)),
    pruefe("R49 · dasselbe Gerät gleichzeitig an einer anderen Baustelle: fehlt", "1", zahl(gleichzeitig.fehlt)),
    pruefe("R49 · dasselbe Gerät erst am nächsten Tag an der anderen Baustelle: fehlt", "0", zahl(spaeter.fehlt)),
  ];
}
function h2() {
  const r = naechteDecken({ anreise: "2026-11-01", abreise: "2027-01-30", personen: 1 }, []);
  return [
    pruefe("R07 · 90 Nächte für eine Person angefragt: gezählte Nächte", "90", zahl(r.benoetigt)),
  ];
}

/** id → { datum (simulé, TT.MM.JJJJ), rechnen } ; H1 (R04, règle de repos) n'est pas rejoué ici : moteur Personal. */
export const NACHSPIEL = Object.freeze({
  E1: { datum: "12.10.2026", rechnen: e1 }, E2: { datum: "14.12.2026 bis 18.12.2026", rechnen: e2 }, E3: { datum: "12.10.2026 bis 17.10.2026", rechnen: e3 },
  E4: { datum: "16.12.2026", rechnen: e4 }, E5: { datum: "02.11.2026 bis 07.12.2026", rechnen: e5 }, E6: { datum: "12.10.2026", rechnen: e6 },
  H2: { datum: "01.11.2026 bis 30.01.2027", rechnen: h2 },
});
/** Les cas R rejoués avec leur essai (concept §0 « Limite reproduite », recette/beweise.js VERWEIS). */
export const MIT_NACHSPIEL = Object.freeze({ R01: "E1", R37: "E1", R38: "E1", R39: "E1", R40: "E2", R41: "E2", R06: "E3", R42: "E3", R43: "E3", R10: "E4", R44: "E4", R45: "E4", R46: "E5", R47: "E5", R48: "E6", R49: "E6", R07: "H2" });

/** Rejoue un essai avec la règle donnée par regelnSetzen ; une erreur de calcul (ou aucune règle) → « nicht gelesen », jamais un résultat inventé. */
export function nachrechnen(id) {
  const n = NACHSPIEL[id];
  if (!n) return null;
  try { const werte = n.rechnen(); return { id, datum: n.datum, werte, gleich: werte.every((w) => w.gleich) }; }
  catch { return { id, datum: n.datum, werte: [], gleich: false, fehler: true }; }
}

/** Le résultat enregistré (rundgang.gen.json, calculé par la règle V2) ; absent ou illisible → « nicht gelesen ». */
export function nachspielen(id, stand = null) {
  const n = NACHSPIEL[id];
  if (!n) return null;
  const x = stand && stand.nachspiel ? stand.nachspiel[id] : null;
  if (!x || !Array.isArray(x.werte)) return { id, datum: n.datum, werte: [], gleich: false, fehler: true };
  return x;
}
