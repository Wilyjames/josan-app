// ============================================================
//  BUGS-947 · LOT L09 — LE ZEITBEFUND : UN CHAMP VIDE, UN CENT, UN MOIS CLOS
//  ET DEUX PLUMES SUR LA MÊME CASE.
//
//  S205-5 (`abrechnung.js`) — `Number(" ")` vaut 0 : `minutenZahl("  ")`
//  rendait 0, et `abrechnungFehler` ne refusait que la chaîne EXACTEMENT
//  vide. Un champ qu'on croit vide passait donc pour « enlever toutes les
//  heures » — un droit de la clause 223, pas un champ laissé.
//
//  S205-6 (`abrechnung.js`) — `Math.round` arrondit le demi vers +infini :
//  −1,5 rend −1 et +1,5 rend +2. Un écart négatif tombant pile sur un
//  demi-cent valait un cent de moins que le positif de même taille.
//
//  S205-8 (`adapter.js`) — un `ist` qui porte un `abgleich`, un `planNetto`
//  ou une `pause` mais pas d'horaire repartait en `wert: null` — « retire la
//  case » — et le marqueur que la paie relit disparaissait.
//
//  S206-5 (`repository.js`) — la reprise « nach Plan » ne lisait que le
//  CANAL. L'écran legacy écrit encore `state:ist` en direct sans toucher à
//  `quellen.ist` : des heures saisies à la main gardaient la provenance
//  `nach_plan`, et la reprise les effaçait.
//
//  S206-8 (`repository.js`) — les deux portes qui écrivent sur une PÉRIODE
//  ne passaient que le premier jour au verrou du mois : une absence du 28.09
//  au 03.10 entrait entièrement alors qu'octobre était clos.
//
//  S207-1 (`repository.js`) — `state:ist` était lu UNE fois avant la boucle,
//  puis la boucle attendait le verrou du mois pour chaque ligne : la garde
//  « schon erfasst » regardait un instantané périmé.
//
//  S206-1 / S206-2 (`components/Zeiterfassung.jsx`) — la saisie était vidée
//  avant que l'écriture ait réussi ; et un refus au milieu d'une boucle
//  sautait `merkeRuecknahme`, rendant impossible l'annulation de ce qui était
//  pourtant déjà posé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { minutenZahl, abrechnungFehler, abweichungVon }
  from "../../../modules/zeitbefund/abrechnung.js";
import { zurueckInAlteSchluessel, eKey } from "../../../modules/zeitbefund/adapter.js";
import { zeitbefundRepository } from "../../../modules/zeitbefund/repository.js";

const VUE = readFileSync(
  new URL("../../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

const TAG = "28.09-04.10.26";          // lundi 28.09.2026, dimanche 04.10.2026
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const NAME = "Selin Aydemir (erfunden)";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

const schliesse = (monat) => abschlussRepository.schliessen({
  monat, akteur: "P-DP-CH Chefin", rolle: "chefin", notiz: "BUGS-947 L09 · banc" });

// ------------------------------------------------------------
describe("S205-5 — un champ d'espaces n'est pas un zéro", () => {
  it("LE CAS MESURÉ : des espaces et une tabulation ne rendent plus 0", () => {
    for (const leer of ["  ", "\t", " \n ", ""]) {
      expect(minutenZahl(leer), JSON.stringify(leer)).toBe(null);
    }
    expect(minutenZahl(null)).toBe(null);
    expect(minutenZahl(undefined)).toBe(null);
  });

  it("et la porte refuse alors le décompte, au lieu de l'accepter", () => {
    const arg = (minuten) => ({ kategorie: "fehler_im_plan", text: "Wartezeit am Tor", minuten });
    expect(abrechnungFehler(arg("  ")), "il passait pour « enlever toutes les heures »")
      .toBeTruthy();
    expect(abrechnungFehler(arg("\t"))).toBeTruthy();
  });

  it("un VRAI zéro reste recevable — la clause 223 n'est pas touchée", () => {
    expect(minutenZahl(0)).toBe(0);
    expect(minutenZahl("0")).toBe(0);
    expect(abrechnungFehler({ kategorie: "fehler_im_plan", text: "alles weg", minuten: 0 })).toBe("");
  });

  it("et un nombre ordinaire se lit comme avant, virgule comprise", () => {
    expect(minutenZahl(90)).toBe(90);
    expect(minutenZahl(" 90 ")).toBe(90);
    expect(minutenZahl("90,0")).toBe(90);
    expect(minutenZahl("90,5"), "une minute ne se coupe pas en deux").toBe(null);
  });
});

// ------------------------------------------------------------
describe("S205-6 — un cent se compte pareil des deux côtés de zéro", () => {
  // 1 minute à 90 ct/h = 1,5 ct : le demi-cent exact.
  const vgl = (abr, vor) => abweichungVon({ abrechnungMinuten: abr,
    vorschlagMinuten: vor, satzCentProStunde: 90 });

  it("LE CAS MESURÉ : +1 minute et −1 minute pèsent le même cent", () => {
    const plus = vgl(1, 0), minus = vgl(0, 1);
    expect(plus.minuten).toBe(1);
    expect(minus.minuten).toBe(-1);
    expect(Math.abs(minus.euroCent), "−1,5 ct rendait −1, +1,5 ct rendait +2")
      .toBe(Math.abs(plus.euroCent));
    expect(plus.euroCent).toBe(2);
    expect(minus.euroCent).toBe(-2);
  });

  it("un écart symétrique reste symétrique, quel que soit le pas", () => {
    for (const m of [1, 3, 5, 7, 11, 60, 125]) {
      expect(Math.abs(vgl(0, m).euroCent), `${m} min`).toBe(Math.abs(vgl(m, 0).euroCent));
    }
  });

  it("zéro reste zéro, et un taux inconnu reste `null`", () => {
    expect(vgl(60, 60).euroCent).toBe(0);
    expect(abweichungVon({ abrechnungMinuten: 60, vorschlagMinuten: 0 }).euroCent)
      .toBe(null);
  });
});

// ------------------------------------------------------------
describe("S205-8 — une décision sans horaire ne s'efface plus", () => {
  const zb = (ist) => ({ ort: ORT, person: { name: NAME }, ist, praesenz: null,
    durchfuehrung: null });

  it("LE CAS MESURÉ : un `abgleich` seul reste rangé", () => {
    const r = zurueckInAlteSchluessel(zb({ abgleich: "ok" }));
    expect(r.ist.wert, "`wert: null` effaçait la case").not.toBe(null);
    expect(r.ist.wert.st).toBe("ok");
  });

  it("un `planNetto` seul et une `pause` seule aussi", () => {
    expect(zurueckInAlteSchluessel(zb({ planNetto: 480 })).ist.wert).toMatchObject({ plan: 480 });
    expect(zurueckInAlteSchluessel(zb({ pause: 30 })).ist.wert).toMatchObject({ pause: 30 });
  });

  it("un `ist` VRAIMENT vide efface toujours la case — c'est son rôle", () => {
    expect(zurueckInAlteSchluessel(zb(null)).ist.wert).toBe(null);
    expect(zurueckInAlteSchluessel(zb({})).ist.wert).toBe(null);
    expect(zurueckInAlteSchluessel(zb({ von: "", bis: "", abgleich: "",
      planNetto: null, pause: null })).ist.wert).toBe(null);
  });

  it("et des heures repartent comme avant", () => {
    expect(zurueckInAlteSchluessel(zb({ von: "06:00", bis: "14:00", abgleich: "ok" })).ist.wert)
      .toMatchObject({ von: "06:00", bis: "14:00", st: "ok" });
  });
});

// ------------------------------------------------------------
describe("S206-8 — une période qui traverse deux mois est jugée sur les deux", () => {
  const EL = { akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter", kanal: "einsatzleiter" };
  // Du lundi 28.09.2026 au samedi 03.10.2026 : septembre ET octobre.
  const ZEITRAUM = { von: "2026-09-28", bis: "2026-10-03" };
  const eintragen = (o = {}) => zeitbefundRepository.abwesenheitEintragen({
    person: { name: NAME }, art: "Urlaub", ...ZEITRAUM, ...EL, grund: "", ...o });

  it("LE CAS MESURÉ : octobre clos refuse une absence du 28.09 au 03.10", async () => {
    await schliesse("2026-10");            // septembre reste OUVERT
    await expect(eintragen(), "seul le premier jour était jugé").rejects.toThrow();
    expect((await sGet("state:antraege", [])).length).toBe(0);
  });

  it("…et septembre seul, ouvert, laisse passer la même absence", async () => {
    await eintragen();
    expect((await sGet("state:antraege", [])).length).toBe(1);
  });

  it("la reprise est jugée sur toute la période, elle aussi", async () => {
    await eintragen();
    const antrag = (await sGet("state:antraege", []))[0];
    await schliesse("2026-10");
    // `sakra` n'est pas un profil qui corrige un mois clos : c'est le MOIS qui
    // refuse ici, et la mesure suivante le prouve.
    await expect(zeitbefundRepository.abwesenheitZuruecknehmen({ antragId: antrag.id,
      akteur: "Sakra (erfunden)", rolle: "sakra", grund: "Antrag war falsch" }))
      .rejects.toThrow();
    expect((await sGet("state:antraege", [])).length, "l'Antrag n'a pas bougé").toBe(1);
  });

  it("…et sans mois clos, cette même reprise passe : le refus venait du mois", async () => {
    await eintragen();
    const antrag = (await sGet("state:antraege", []))[0];
    await zeitbefundRepository.abwesenheitZuruecknehmen({ antragId: antrag.id,
      akteur: "Sakra (erfunden)", rolle: "sakra", grund: "Antrag war falsch" });
    expect((await sGet("state:antraege", [])).length).toBe(0);
  });

  it("une période ENTIÈREMENT dans un mois ouvert passe comme avant", async () => {
    await schliesse("2026-08");
    await zeitbefundRepository.abwesenheitEintragen({ person: { name: NAME },
      art: "Urlaub", von: "2026-09-28", bis: "2026-09-30", ...EL, grund: "" });
    expect((await sGet("state:antraege", [])).length).toBe(1);
  });
});

// ------------------------------------------------------------
describe("S206-5 / S207-1 — deux plumes sur la même case `state:ist`", () => {
  const EL = { akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" };
  const K = eKey(TAG, 0, 0, 0);
  const eintrag = () => ({ ort: ORT, sid: `${TAG}|0|0|0`, tag: "2026-09-28",
    person: { name: NAME }, von: "06:00", bis: "14:00", planNetto: 480 });

  it("S206-5 — la provenance garde les bornes que `nach Plan` a posées", async () => {
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag()], ...EL });
    const Z = await sGet("state:zeitbefunde", {});
    const q = Object.values(Z).map((x) => x && x.quellen && x.quellen.ist).find(Boolean);
    expect(q).toMatchObject({ kanal: "nach_plan", von: "06:00", bis: "14:00" });
  });

  it("S206-5 — LE CAS MESURÉ : des heures changées à la main ne sont plus effacées", async () => {
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag()], ...EL });
    // L'écran legacy écrit `state:ist` en direct, SANS toucher au sidecar.
    const I = (await sGet("state:ist", {})) || {};
    await sSet("state:ist", { ...I, [K]: { ...I[K], von: "05:30", bis: "15:10" } });

    const r = await zeitbefundRepository.kastenNachPlanZuruecknehmen({
      eintraege: [eintrag()], ...EL, grund: "Plan war falsch" });
    expect(r.anzahl, "la reprise effaçait une saisie humaine").toBe(0);
    expect(r.uebersprungen.map((u) => u.grund)).toEqual(["von Hand geändert"]);
    expect((await sGet("state:ist", {}))[K], "les heures saisies sont encore là")
      .toMatchObject({ von: "05:30", bis: "15:10" });
  });

  it("S206-5 — ce que `nach Plan` a posé se reprend toujours", async () => {
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag()], ...EL });
    const r = await zeitbefundRepository.kastenNachPlanZuruecknehmen({
      eintraege: [eintrag()], ...EL, grund: "Plan war falsch" });
    expect(r.anzahl).toBe(1);
    expect((await sGet("state:ist", {}))[K]).toBeUndefined();
  });

  it("S207-1 — la garde « schon erfasst » se pose dans la file du magasin", () => {
    const SRC = readFileSync(
      new URL("../../../modules/zeitbefund/repository.js", import.meta.url), "utf8");
    const k = korpus(SRC, "async function spiegelEintragWennFrei(key, schluessel, wert, eigene = async (da) => da) {");
    expect(k, "spiegelEintragWennFrei introuvable").not.toBe("");
    expect(k).toMatch(/return sSeriell\(key, async \(\) => \{/);
    expect(k).toMatch(/const frisch = \(await sGet\(key, \{\}\)\) \|\| \{\};/);
    expect(k).toMatch(/if \(da && \(clean\(da\.von\) \|\| clean\(da\.bis\)\)\) return false;/);
    const nach = korpus(SRC, "async kastenNachPlan({ bestaetigt = false, eintraege = [], akteur, rolle } = {}) {");
    expect(nach).toMatch(/const gelegt = await spiegelEintragWennFrei\("state:ist", k,/);
    expect(nach).toMatch(/if \(!gelegt\) \{/);
    expect(nach, "c'était exactement le relevé S207-1")
      .not.toMatch(/await spiegelEintrag\("state:ist", k, \{ von: v, bis: b, ts,/);
  });

  it("S207-1 — une heure écrite entre-temps n'est plus écrasée", async () => {
    // L'instantané d'avant la boucle dit « vide » ; le magasin, lui, porte
    // déjà des heures quand l'écriture arrive.
    await sSet("state:ist", { [K]: { von: "05:30", bis: "15:10", ts: "2026-09-28T15:20:00.000Z" } });
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag()], ...EL });
    expect(r.anzahl).toBe(0);
    expect((await sGet("state:ist", {}))[K]).toMatchObject({ von: "05:30", bis: "15:10" });
  });
});

// ------------------------------------------------------------
describe("S206-1 — la saisie n'est vidée qu'après l'écriture", () => {
  const k = korpus(VUE, "const speichern = async () => {");

  it("les deux portes sont ATTENDUES, et le vidage vient après", () => {
    expect(k, "speichern introuvable").not.toBe("");
    expect(k).toMatch(/await nachtrag\.onNachtrag\(/);
    expect(k).toMatch(/await onAbrechnen\(/);
    const iVidage = k.indexOf('setOffen("");');
    expect(iVidage).toBeGreaterThan(k.indexOf("await onAbrechnen("));
    expect(k.indexOf("catch"), "c'était exactement le relevé S206-1").toBeLessThan(iVidage);
  });

  it("un refus garde les six champs à l'écran", () => {
    const iCatch = k.indexOf("catch");
    const bloc = k.slice(iCatch, k.indexOf('setOffen("");'));
    expect(bloc).toMatch(/return;/);
    for (const feld of ["setMinuten", "setKategorie", "setText", "setNachtragGrund", "setBelegId"]) {
      expect(k.indexOf(`${feld}("")`), feld).toBeGreaterThan(iCatch);
    }
  });
});

describe("S206-2 — ce qui a été posé reste reprenable même si la boucle casse", () => {
  const k = korpus(VUE, "const kastenAnwesend = (k) => mitLauf(async () => {");

  it("les ordres RÉELLEMENT passés sont collectés", () => {
    expect(k, "kastenAnwesend introuvable").not.toBe("");
    // Z3 26.12 : la boucle vit dans zeitbefundReiheLegen, qui rend les lignes passées même quand elle casse (zeitbefund-zuerst-gelegt-1226)
    expect(k).toMatch(/const r = await zeitbefundReiheLegen\("qualifizieren", auftraege, \(a, x\) => zeitbefundRepository\.qualifizieren\(\{ \.\.\.a, \.\.\.x \}\)/);
    expect(k).toMatch(/gelegt = r\.gelegt; if \(r\.fehler\) throw r\.fehler;\s*\n\s*\} finally \{/);
  });

  it("et la pile les reçoit dans tous les cas — `finally`", () => {
    expect(k).toMatch(/\} finally \{/);
    const iFinally = k.indexOf("} finally {");
    expect(k.indexOf("merkeRuecknahme({"), "c'était exactement le relevé S206-2")
      .toBeGreaterThan(iFinally);
    expect(k).toMatch(/merkeRuecknahme\(\{ art: "qualifizierung", zeilen: gelegt,/);
    expect(k, "une pile vide ne se pose pas").toMatch(/if \(gelegt\.length\) \{/);
  });

  it("le compte annoncé est celui des lignes posées, pas des lignes prévues", () => {
    expect(k).toMatch(/\$\{tt\("Gesetzt"\)\}: \$\{gelegt\.length\}/);
  });
});

describe("BUGS-947 — les deux erreurs de lint que la base portait ici", () => {
  it("la frappe de la clef d'envoi vit au niveau du MODULE", () => {
    const i = VUE.indexOf("const neuerRuf = ");
    const j = VUE.indexOf("export default function");
    expect(i, "neuerRuf introuvable").toBeGreaterThan(-1);
    expect(i, "elle était dans le corps du composant (react-hooks/purity)").toBeLessThan(j);
    expect(VUE).toMatch(/^const neuerRuf = \(\) => "r-" \+ Math\.random\(\)/m);
  });
});
