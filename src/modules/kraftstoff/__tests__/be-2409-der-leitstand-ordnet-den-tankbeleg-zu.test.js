// ============================================================
//  24.09.2026 (bloc BE, tour 6c) — LE KRAFTSTOFF POSE LA ZUORDNUNG QUE SON
//  LEITSTAND LUI OFFRE. Decision de Proprietaire : « corrige et fait selon ton
//  vorschlag » — ouvrir la porte, pas retirer les boutons.
//
//  Mesure a l ecran (ancre kraftstoff-zuordnung-manuell) : « ✓ Zuordnen »
//  clique au volet « 🛠 Zuordnung », toast « Keine Berechtigung: Rolle
//  „Kraftstoff“ darf im Bereich „Leistungsnachweise“ nicht schreiben ». Le
//  Leitstand passe ses quatre gestes de pose par `onZuordnen` → App.jsx
//  `tbZuordnen` → `lnManagementRepository.tankbelegZuordnen`, garde
//  `torWache("ln")` : le Kraftstoff pouvait defaire (`tankbelegAufheben`,
//  domaine `dateien`) mais pas poser.
//
//  Le remede est un domaine ETROIT, `tankbeleg_zuordnung` (roles.js) :
//  EXACTEMENT `ln` plus le Kraftstoff, pour cette seule porte.
//
//  CE QUE LA PORTE OUVERTE PERMET AUSSI, MESURE ET NON PROMIS (relecture du
//  meme jour, clauses ⑩b a ⑩d) : poser REMPLACE ce que le Beleg portait, sans
//  Grund — une proposition de la machine devient comptable sans Freigabe, une
//  Zuordnung du LN-Management change de chantier. Le journal le dit depuis ce
//  jour (`vorher`, `nachher`, `details.ersetzt`). Le refuser a un profil hors
//  `ln` est une question de droit posee a Proprietaire, pas une regle de ce banc.
//
//  DEUX ETAGES (n°303 : ni jsdom ni testing-library ici) :
//   UNIT  — la vraie porte, sous l acteur de session de chaque profil.
//   KETTE — l ecran → App.jsx → la porte, lus a la source.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";
import { dirname, join, relative, sep } from "node:path";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import {
  SCHREIB_BEREICHE, schreibRollen, darfSchreiben, unentziehbar, setSchreibRechteAktuell, ALLE_PROFILE,
} from "../../../lib/roles.js";
import { lnManagementRepository, TANKBELEG_ZUORDNUNG_KEY } from "../../ln/managementRepository.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const SRC_DIR = join(HIER, "..", "..", "..");
const lies = (...p) => readFileSync(join(SRC_DIR, ...p), "utf8");

const BELEG = "p-be2409-beleg-1";
const KASTEN = { baustelleKey: "05.10-11.10.26|0", baustelle: "BE-Probe Zuordnung" };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

const als = (drole, name = drole) => setVerlaufAkteur({ name, drole });
const poser = (akteur, note = "Diesel Materialfahrt") => lnManagementRepository.tankbelegZuordnen({
  belegId: BELEG, ...KASTEN, note, akteur });
const zuordnung = async () => (await sGet(TANKBELEG_ZUORDNUNG_KEY, {}))[BELEG];

/** `zugriffVerweigert` n est pas attendu par la garde (un refus ne se fait
 *  pas attendre) : sa ligne arrive un tour de boucle plus tard. */
async function refusTrace(porte, rolle) {
  for (let i = 0; i < 100; i++) {
    const l = await verlaufListe();
    const e = l.find((x) => x.aktion === "zugriff_verweigert" && x.ref === porte && x.rolle === rolle);
    if (e) return e;
    await new Promise((r) => setTimeout(r, 10));
  }
  return null;
}

// ------------------------------------------------------------
//  UNIT — la matrice : un domaine etroit, une mesure et pas un arbitrage
// ------------------------------------------------------------
describe("roles.js · tankbeleg_zuordnung — `ln` plus le Kraftstoff, rien d autre", () => {
  it("① la liste standard est EXACTEMENT celle de `ln`, plus kraftstoff", () => {
    expect(SCHREIB_BEREICHE.tankbeleg_zuordnung, "le domaine existe").toBeTruthy();
    expect([...SCHREIB_BEREICHE.tankbeleg_zuordnung.standard].sort())
      .toEqual([...SCHREIB_BEREICHE.ln.standard, "kraftstoff"].sort());
    expect(SCHREIB_BEREICHE.tankbeleg_zuordnung.label, "le libelle que l ecran dit deja").toBe("Tankbeleg zuordnen");
  });

  it("② le Kraftstoff n entre PAS dans `ln` : rien d autre de la famille LN ne lui est ouvert", () => {
    expect(darfSchreiben("ln", "kraftstoff")).toBe(false);
    expect(SCHREIB_BEREICHE.ln.standard, "la liste LN n a pas bouge").toEqual(["master", "chefin", "lnb"]);
  });

  it("③ reglable comme les autres, et `unentziehbar` protege master + chefin (Q9)", () => {
    expect(unentziehbar("tankbeleg_zuordnung").sort()).toEqual(["chefin", "master"]);
    const ohne = { tankbeleg_zuordnung: ["master", "chefin", "lnb"] };
    expect(darfSchreiben("tankbeleg_zuordnung", "kraftstoff", ohne), "la Geschaeftsfuehrung peut le retirer").toBe(false);
    expect(schreibRollen("tankbeleg_zuordnung", null)).toContain("kraftstoff");
  });
});

// ------------------------------------------------------------
//  UNIT — la vraie porte, profil par profil
// ------------------------------------------------------------
describe("lnManagementRepository.tankbelegZuordnen · qui pose, qui est refuse", () => {
  it("④ le Kraftstoff POSE la Zuordnung, et la trace est ecrite a son nom", async () => {
    als("kraftstoff", "Tank Manager");
    const r = await poser("Tank Manager");
    expect(r.rec.baustelleKey).toBe(KASTEN.baustelleKey);
    const z = await zuordnung();
    expect(z.baustelle).toBe(KASTEN.baustelle);
    expect(z.note).toBe("Diesel Materialfahrt");
    expect(z.von, "l auteur est ecrit dans l enregistrement").toBe("Tank Manager");
    const spur = (await verlaufListe()).find((e) => e.aktion === "tankbeleg_zugeordnet" && e.ref === BELEG);
    expect(spur, "une ligne au Verlauf").toBeTruthy();
    expect(spur.akteur).toBe("Tank Manager");
    expect(spur.details && spur.details.baustelle).toBe(KASTEN.baustelle);
    // Une premiere pose ne remplace rien : la ligne garde sa forme d hier.
    expect(spur.vorher == null && spur.nachher == null, "ni vorher ni nachher").toBe(true);
    expect(spur.details.ersetzt, "rien de remplace").toBeUndefined();
  });

  it("⑤ …et la DEFAIT (motif obligatoire), comme hier — les deux sens du meme geste", async () => {
    als("kraftstoff", "Tank Manager");
    await poser("Tank Manager");
    await lnManagementRepository.tankbelegAufheben({ belegId: BELEG, akteur: "Tank Manager",
      baustelle: KASTEN.baustelle, grund: "Falscher Kasten" });
    expect(await zuordnung(), "le Beleg retourne a la file libre").toBeUndefined();
    const spur = (await verlaufListe()).find((e) => e.aktion === "tankbeleg_aufgehoben" && e.ref === BELEG);
    expect(spur && spur.grund).toBe("Falscher Kasten");
  });

  it("⑥ l Einsatzleitung reste refusee — zero ecriture, et le refus est trace", async () => {
    als("einsatzleiter", "Nina");
    await expect(poser("Nina")).rejects.toThrow(/Keine Berechtigung: Rolle „Einsatzleitung“ darf im Bereich „Tankbeleg zuordnen“ nicht schreiben/);
    expect(await zuordnung(), "refus = rien dans le magasin").toBeUndefined();
    expect((await verlaufListe()).some((e) => e.aktion === "tankbeleg_zugeordnet"), "aucune trace de pose").toBe(false);
    const t = await refusTrace("tankbelegZuordnen", "einsatzleiter");
    expect(t, "zugriff_verweigert au Verlauf").toBeTruthy();
    expect(t.details && t.details.domaene).toBe("tankbeleg_zuordnung");
  });

  it("⑦ le Statistiker reste refuse — zero ecriture", async () => {
    als("statistiker", "Stat");
    await expect(poser("Stat")).rejects.toThrow(/Keine Berechtigung/);
    expect(await zuordnung()).toBeUndefined();
  });

  it("⑧ les autres profils que la decision ne nomme pas restent dehors (teamleiter, fuhrpark, verwaltung, lohn)", async () => {
    for (const p of ["teamleiter", "fuhrpark", "verwaltung", "lohn"]) {
      als(p);
      await expect(poser(p), p).rejects.toThrow(/Keine Berechtigung/);
    }
    expect(await zuordnung()).toBeUndefined();
  });

  it("⑨ lnb, chefin et master posent comme avant", async () => {
    for (const p of ["lnb", "chefin", "master"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      als(p);
      await poser(p, `Notiz ${p}`);
      const z = await zuordnung();
      expect(z && z.note, p).toBe(`Notiz ${p}`);
    }
  });

  it("⑩ les PORTES Freigeben et Verwerfen restent fermees au Kraftstoff (domaine `ln`) — ce qui ne veut pas dire que l effet d une Freigabe lui reste ferme : voir ⑩b", async () => {
    await sSet(TANKBELEG_ZUORDNUNG_KEY, { [BELEG]: { ...KASTEN, automatisch: true, status: "vorschlag",
      note: "Vorschlag", von: "Kraftstoff", ts: "2026-09-24T06:05:00.000Z" } });
    als("kraftstoff", "Tank Manager");
    await expect(lnManagementRepository.tankbelegZuordnungFreigeben({ belegId: BELEG, akteur: "Tank Manager" }))
      .rejects.toThrow(/Leistungsnachweise/);
    await expect(lnManagementRepository.tankbelegZuordnungVerwerfen({ belegId: BELEG, akteur: "Tank Manager", grund: "x" }))
      .rejects.toThrow(/Leistungsnachweise/);
    expect((await zuordnung()).status, "rien n a bouge").toBe("vorschlag");
  });

  it("⑩b MESURE, PAS PROMESSE : poser PAR-DESSUS une proposition de la machine la rend comptable sans Freigabe — la trace dit ce qui a ete remplace", async () => {
    await sSet(TANKBELEG_ZUORDNUNG_KEY, { [BELEG]: { ...KASTEN, automatisch: true, status: "vorschlag",
      note: "Vorschlag aus der Prüfung — bitte freigeben", von: "Kraftstoff", ts: "2026-09-24T06:05:00.000Z" } });
    als("kraftstoff", "Tank Manager");
    await poser("Tank Manager", "Geprüft, passt");
    const z = await zuordnung();
    expect(z.automatisch, "la marque de la machine est partie : la Zuordnung compte").toBeUndefined();
    const l = await verlaufListe();
    expect(l.some((e) => e.aktion === "tankbeleg_zuordnung_freigegeben"), "aucune Freigabe au journal").toBe(false);
    const spur = l.find((e) => e.aktion === "tankbeleg_zugeordnet" && e.ref === BELEG);
    expect(spur.vorher).toBe(`${KASTEN.baustelle} (Vorschlag)`);
    expect(spur.nachher).toBe(KASTEN.baustelle);
    expect(spur.details.ersetzt).toEqual({ von: "Kraftstoff", note: "Vorschlag aus der Prüfung — bitte freigeben",
      automatisch: true, status: "vorschlag", mehrfach: false });
  });

  it("⑩c changer de chantier une Zuordnung de l LN-Management : sans Grund, mais la trace dit d ou part l euro, qui l avait posee et avec quelle note", async () => {
    await sSet(TANKBELEG_ZUORDNUNG_KEY, { [BELEG]: { baustelleKey: "01.10-04.10.26|1", baustelle: "Kasten A",
      note: "LN", von: "LN-Mgmt", ts: "2026-09-24T06:05:00.000Z" } });
    als("kraftstoff", "Tank Manager");
    await poser("Tank Manager");
    expect((await zuordnung()).baustelle, "l euro a change de chantier").toBe(KASTEN.baustelle);
    const spur = (await verlaufListe()).find((e) => e.aktion === "tankbeleg_zugeordnet" && e.ref === BELEG);
    expect(spur.vorher).toBe("Kasten A");
    expect(spur.nachher).toBe(KASTEN.baustelle);
    expect(spur.details.ersetzt).toEqual({ von: "LN-Mgmt", note: "LN", automatisch: false, status: null, mehrfach: false });
  });

  it("⑩d aplatir un rattachement multiple (Zeitraum / A-Nr) : la trace nomme les chantiers d avant", async () => {
    await sSet(TANKBELEG_ZUORDNUNG_KEY, { [BELEG]: { ziele: [
      { baustelleKey: "01.10-04.10.26|1", baustelle: "Kasten A" },
      { baustelleKey: "01.10-04.10.26|2", baustelle: "Kasten B" }],
      note: "Zeitraum", modus: "zeitraum", von: "LN-Mgmt", ts: "2026-09-24T06:05:00.000Z" } });
    als("kraftstoff", "Tank Manager");
    await poser("Tank Manager");
    const z = await zuordnung();
    expect(z.ziele, "un seul chantier reste").toBeUndefined();
    const spur = (await verlaufListe()).find((e) => e.aktion === "tankbeleg_zugeordnet" && e.ref === BELEG);
    expect(spur.vorher).toBe("Kasten A + Kasten B");
    expect(spur.details.ersetzt.mehrfach).toBe(true);
  });

  it("⑩e MESURE, PAS PROMESSE : la breche ne date pas de ce jour — `tankbelegMehrfachZuordnen` (domaine `dateien`) remplacait deja une proposition de la machine, pour l Einsatzleitung aussi, qui est refusee a `tankbelegZuordnen`", async () => {
    // Aucun ecran ne l offre sur un Beleg deja rattache (le Postfach ne
    // l appelle que sur un Beleg qu il vient de creer) : c est la porte seule
    // qui le permet. La question posee a Proprietaire couvre donc DEUX portes.
    await sSet(TANKBELEG_ZUORDNUNG_KEY, { [BELEG]: { ...KASTEN, automatisch: true, status: "vorschlag",
      note: "Vorschlag aus der Prüfung — bitte freigeben", von: "Kraftstoff", ts: "2026-09-24T06:05:00.000Z" } });
    als("einsatzleiter", "Nina");
    await expect(poser("Nina")).rejects.toThrow(/Keine Berechtigung/);
    await lnManagementRepository.tankbelegMehrfachZuordnen({ belegId: BELEG,
      ziele: [{ baustelleKey: KASTEN.baustelleKey, baustelle: KASTEN.baustelle }],
      note: "Zeitraum", modus: "zeitraum", akteur: "Nina" });
    const z = await zuordnung();
    expect(z.automatisch, "la proposition est remplacee par un rattachement humain").toBeUndefined();
    expect(z.ziele).toHaveLength(1);
  });

  it("⑪ la surcharge des Stammdaten mord sur la porte : retire au tableau des droits, le Kraftstoff est refuse", async () => {
    setSchreibRechteAktuell({ tankbeleg_zuordnung: ["master", "chefin", "lnb"] });
    als("kraftstoff", "Tank Manager");
    await expect(poser("Tank Manager")).rejects.toThrow(/Tankbeleg zuordnen/);
    expect(await zuordnung()).toBeUndefined();
  });

  it("⑫ MESURE, PAS PROMESSE : une session Mitarbeiter n est pas jugee par la garde (torwache.js : « mitarbeiter n est pas un profil ») — c est l absence de tout ecran qui la tient dehors (clause KETTE ⑯)", async () => {
    // La garde se tait devant tout mot qui n est pas un profil de la
    // Disposition — la regle de toutes les portes depuis le 17.09. Cette
    // clause le DIT au lieu de le laisser croire : aucun refus de droit ne
    // tombe ici pour un Mitarbeiter, ni hier ni aujourd hui.
    als("mitarbeiter", "M01");
    await poser("M01");
    expect(await zuordnung(), "la porte ecrit : la garde n a rien juge").toBeTruthy();
  });
});

// ------------------------------------------------------------
//  KETTE — ecran → App.jsx → porte (source)
// ------------------------------------------------------------
describe("KETTE · le volet « 🛠 Zuordnung » du Leitstand jusqu a la porte", () => {
  const LEIT = lies("modules", "kraftstoff", "components", "LeitstandZuordnung.jsx");
  const APP = lies("legacy", "App.jsx");
  const MGMT = lies("modules", "ln", "managementRepository.js");

  it("⑬ les quatre gestes de pose du volet passent par `onZuordnen`, et le volet n appelle aucune porte lui-meme", () => {
    // zuordnen (« ✓ Zuordnen », aussi apres « 🛠 Doch einer Baustelle
    // zuordnen » / « Andere Baustelle wählen » qui ouvrent le panneau),
    // autoUebernehmen (« ✓ Vorschlag übernehmen »), alleAutoUebernehmen.
    expect(LEIT.match(/await onZuordnen\(/g) || []).toHaveLength(3);
    expect(LEIT).toMatch(/onClick=\{\(\) => zuordnen\(t\)\}/);
    expect(LEIT).toMatch(/onClick=\{\(\) => autoUebernehmen\(t\)\}/);
    expect(LEIT).toMatch(/onClick=\{alleAutoUebernehmen\}/);
    expect(LEIT).toMatch(/onClick=\{\(\) => start\(t\)\}/);
    expect(LEIT, "aucun repository importe par le volet").not.toMatch(/Repository/);
  });

  it("⑭ App.jsx cable `onZuordnen` sur `tankbelegZuordnen` et `onAufheben` sur `tankbelegAufheben`", () => {
    // 22.10.2026 · ABW-QM-TANKANFRAGEN — cette clause citait la ligne MOT
    // POUR MOT. Depuis que le QM VOIT la file sans pouvoir la bouger, les
    // deux mains passent sous la condition du droit d ecriture : le volet
    // lit son droit dans la PRESENCE des deux mains (`kannZuordnen` =
    // `!!(onZuordnen && onAufheben)`, KraftstoffLeitstand.jsx:33), donc ne
    // rien passer EST le refus, et c est le seul refus que le volet sache
    // lire. Le FAIT que cette clause tient — les deux mains vont aux deux
    // portes du repository — est intact ; sa MESURE datait d avant le droit
    // de regard. Elle reste au mot pres, condition comprise.
    expect(APP).toMatch(/onZuordnen=\{kann\?tbZuordnen:undefined\} onAufheben=\{kann\?tbAufheben:undefined\}/);
    const zu = APP.slice(APP.indexOf("const tbZuordnen=async("));
    expect(zu.slice(0, 200)).toMatch(/lnManagementRepository\.tankbelegZuordnen\(\{belegId,baustelleKey,baustelle,note,akteur:wer\}\)/);
    const auf = APP.slice(APP.indexOf("const tbAufheben=async("));
    expect(auf.slice(0, 900)).toMatch(/lnManagementRepository\.tankbelegAufheben\(/);
  });

  it("⑮ chaque profil a qui le Leitstand s ouvre (`kann`) peut poser ET defaire a la porte — l ecran ne promet plus ce que la porte refuse", () => {
    // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ des Inhabers geht vor) : `kann` fragt schreiben.tankbeleg_zuordnung UND schreiben.dateien über darfSchreiben (Rückfall = Schreibmatrix = Katalog, Bank w4-rechte-listen-gleich-katalog) ; Standard daher master, chefin, kraftstoff UND lnb — wie Prod 85caef48e.
    //  Chaque profil du STANDARD de `kann` tient les deux droits : poser ET défaire.
    // rot-j 10.12 : sous app:fix_tranche3_1208 (ft3, bd391de374) la matrice enregistrée des Stammdaten est lue ; AUS = null
    //  comme avant — mêmes deux droits, même porte darfSchreiben (le calcul ci-dessous joue le Standard, rückfall null).
    const m = new RegExp("function KraftstoffFuelView\\(props\\)\\{[\\s\\S]{0,200}?" + /const kann=darfSchreiben\("tankbeleg_zuordnung",drole\|\|"",ft3\(\)\?\(\(props\.data\.stammdaten\|\|\{\}\)\.schreibrechte\|\|null\):null\)&&darfSchreiben\("dateien",drole\|\|"",ft3\(\)\?\(\(props\.data\.stammdaten\|\|\{\}\)\.schreibrechte\|\|null\):null\);/.source).exec(APP);
    expect(m, "`kann` de KraftstoffFuelView est lisible").toBeTruthy();
    const kann = ALLE_PROFILE.filter((p) => darfSchreiben("tankbeleg_zuordnung", p, null) && darfSchreiben("dateien", p, null));
    expect(kann).toContain("kraftstoff");
    for (const p of kann) {
      expect(darfSchreiben("tankbeleg_zuordnung", p, null), `${p} pose`).toBe(true);
      expect(darfSchreiben("dateien", p, null), `${p} defait`).toBe(true);
    }
  });

  it("⑯ la porte `tankbelegZuordnen` n a que deux appelants d ecran — le Leitstand (App.jsx) et le LN-Management (ln/hooks.js) ; aucun ecran du Mitarbeiter", () => {
    const rufer = [];
    const lauf = (d) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) { if (n !== "__tests__") lauf(p); continue; }
        if (!/\.(js|jsx)$/.test(n)) continue;
        if (/lnManagementRepository\.tankbelegZuordnen\(/.test(readFileSync(p, "utf8")))
          rufer.push(relative(SRC_DIR, p).split(sep).join("/"));
      }
    };
    lauf(SRC_DIR);
    expect(rufer.sort()).toEqual(["legacy/App.jsx", "modules/ln/hooks.js"]);
  });

  it("⑰ la garde du depot range `tankbelegZuordnen` sous `tankbeleg_zuordnung`, et elle seule ; Freigeben/Verwerfen restent sous `ln`", () => {
    const je = /wache:\s*torWache\("ln",\s*\{\s*je:\s*\{([^}]*)\}/.exec(MGMT);
    expect(je, "la carte `je` est lisible").toBeTruthy();
    const karte = Object.fromEntries([...je[1].matchAll(/([A-Za-z_$][\w$]*)\s*:\s*"([^"]+)"/g)].map((x) => [x[1], x[2]]));
    expect(karte.tankbelegZuordnen).toBe("tankbeleg_zuordnung");
    expect(Object.entries(karte).filter(([, b]) => b === "tankbeleg_zuordnung").map(([p]) => p)).toEqual(["tankbelegZuordnen"]);
    expect(karte.tankbelegAufheben, "defaire ne change pas de domaine").toBe("dateien");
    expect(karte.tankbelegZuordnungFreigeben).toBeUndefined();
    expect(karte.tankbelegZuordnungVerwerfen).toBeUndefined();
  });
});
