// ============================================================
//  24.09.2026 — ORDRE DE LE PROPRIÉTAIRE (« fais tout pour avoir 100 % de
//  Seitenabdeckung ») : LES DEUX PORTES DU VORSCHLAG AUTOMATIQUE ÉTAIENT
//  MORTES.
//
//  `tankbelegZuordnungFreigeben`/`tankbelegZuordnungVerwerfen` existent
//  depuis le 17.09 (managementRepository.js), gardées par `torWache("ln",
//  …)` — mais AUCUN écran ne les appelait. La fiche d'Abbildung
//  (`lnb-tankbeleg`) les nomme comme l'étape ④ du même geste que
//  `tankbelegZuordnen` : « une proposition MACHINE doit être VALIDÉE par un
//  humain avant de compter dans un chiffre » (Wortlaut 25.07, §34).
//
//  LA VRAIE CAUSE, mesurée en amont des deux portes : `tankbelegDateien`
//  (management.js) lisait `z.automatisch`/`z.status` du sidecar
//  (`state:tankbelegzuordnung`, écrit par `kraftstoff/repository.js#
//  belegAutoZuordnen`) mais ne les RENDAIT jamais au composant — la carte
//  ne pouvait donc pas savoir qu'une ligne « zugeordnet » n'était encore
//  qu'un Vorschlag. `vorschlagOffen` comble ce trou, en réutilisant la MÊME
//  autorité que `statistik/sammler.js` (`istZuordnungFreigegeben`) au lieu
//  d'une seconde lecture recopiée.
//
//  DEUX ÉTAGES (n°303 : ni jsdom ni testing-library ici) :
//   UNIT  — `tankbelegDateien` (pure) et les deux portes réelles.
//   KETTE — la source des deux écrans (hooks.js, LnManagementView.jsx).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { istZuordnungFreigegeben } from "../../kraftstoff/logic.js";
import { tankbelegDateien } from "../management.js";
import { lnManagementRepository, TANKBELEG_ZUORDNUNG_KEY } from "../managementRepository.js";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});
afterEach(() => setVerlaufAkteur(null));

const BELEG_ID = "p-kette-rz24-beleg-1";
const KASTEN = { baustelleKey: "24.09-30.09.26|0", baustelle: "P-KETTE-RZ24-Baustelle" };
const fuelreqAvec = (dateiId = "p-kette-rz24-datei-1") => ({
  belege: [{ id: BELEG_ID, dateiId, status: "eingereicht", belegBetrag: 42.5, createdAt: "2026-09-24T06:00:00.000Z",
    transaktionId: "tx-1" }],
  transaktionen: [{ id: "tx-1", anfrageId: "anf-1" }],
  anfragen: [{ id: "anf-1", maId: "ma-rz24" }],
});

// ------------------------------------------------------------
//  UNIT — la fonction pure : le champ manquant
// ------------------------------------------------------------
describe("tankbelegDateien · vorschlagOffen (management.js)", () => {
  it("① une proposition MACHINE non libérée porte `vorschlagOffen: true`", () => {
    const Z = { [BELEG_ID]: { ...KASTEN, automatisch: true, status: "vorschlag",
      note: "Vorschlag aus der Prüfung — bitte freigeben" } };
    const [b] = tankbelegDateien(fuelreqAvec(), null, Z);
    expect(b.zugeordnet, "elle POINTE déjà un Kasten").toBe(true);
    expect(b.vorschlagOffen, "…mais rien ne la compte encore").toBe(true);
  });

  it("② la MÊME proposition, libérée, porte `vorschlagOffen: false`", () => {
    const Z = { [BELEG_ID]: { ...KASTEN, automatisch: true, status: "freigegeben" } };
    const [b] = tankbelegDateien(fuelreqAvec(), null, Z);
    expect(b.zugeordnet).toBe(true);
    expect(b.vorschlagOffen, "libérée — elle compte").toBe(false);
  });

  it("③ une attribution HUMAINE (sans `automatisch`) n'a jamais été un Vorschlag", () => {
    const Z = { [BELEG_ID]: { ...KASTEN, note: "Diesel Materialfahrt", von: "Kemal" } };
    const [b] = tankbelegDateien(fuelreqAvec(), null, Z);
    expect(b.vorschlagOffen).toBe(false);
  });

  it("④ sans aucune Zuordnung, ni `zugeordnet` ni `vorschlagOffen`", () => {
    const [b] = tankbelegDateien(fuelreqAvec(), null, {});
    expect(b.zugeordnet).toBe(false);
    expect(b.vorschlagOffen).toBe(false);
  });

  it("⑤ `vorschlagOffen` est l'EXACT inverse de `istZuordnungFreigegeben` — une seule autorité, jamais deux lectures", () => {
    for (const z of [
      { ...KASTEN, automatisch: true, status: "vorschlag" },
      { ...KASTEN, automatisch: true, status: "freigegeben" },
      { ...KASTEN },
    ]) {
      const [b] = tankbelegDateien(fuelreqAvec(), null, { [BELEG_ID]: z });
      expect(b.vorschlagOffen).toBe(!istZuordnungFreigegeben(z));
    }
  });
});

// ------------------------------------------------------------
//  UNIT — les deux portes réelles (torWache("ln", …) au repository)
// ------------------------------------------------------------
describe("lnManagementRepository · freigeben / verwerfen un Vorschlag", () => {
  async function vorschlagSemer() {
    await sSet(TANKBELEG_ZUORDNUNG_KEY, { [BELEG_ID]: { ...KASTEN, automatisch: true,
      status: "vorschlag", note: "Vorschlag aus der Prüfung — bitte freigeben",
      von: "Kraftstoff", ts: "2026-09-24T06:05:00.000Z" } });
  }

  it("⑥ `lnb` libère le Vorschlag — status devient « freigegeben », rien n'est détruit", async () => {
    await vorschlagSemer();
    setVerlaufAkteur({ name: "Kemal", drole: "lnb" });
    const rec = await lnManagementRepository.tankbelegZuordnungFreigeben({ belegId: BELEG_ID, akteur: "Kemal" });
    expect(rec.status).toBe("freigegeben");
    const Z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    expect(Z[BELEG_ID].status).toBe("freigegeben");
    expect(Z[BELEG_ID].baustelleKey, "le Kasten proposé reste le Kasten retenu").toBe(KASTEN.baustelleKey);
  });

  it("⑦ `master` écarte le Vorschlag avec un motif — la ligne disparaît du sidecar (elle ne repollue pas la file)", async () => {
    await vorschlagSemer();
    setVerlaufAkteur({ name: "Admin", drole: "master" });
    await lnManagementRepository.tankbelegZuordnungVerwerfen({ belegId: BELEG_ID, akteur: "Admin",
      grund: "Falscher Kasten — anderer Sakra auf dieser Baustelle" });
    const Z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    expect(Z[BELEG_ID]).toBeUndefined();
  });

  it("⑧ sans motif, `verwerfen` refuse — rien n'est retiré", async () => {
    await vorschlagSemer();
    setVerlaufAkteur({ name: "Admin", drole: "master" });
    await expect(lnManagementRepository.tankbelegZuordnungVerwerfen({ belegId: BELEG_ID, akteur: "Admin", grund: "" }))
      .rejects.toThrow(/Grund/);
    const Z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    expect(Z[BELEG_ID].status, "le refus n'a rien écrit").toBe("vorschlag");
  });

  it("⑨ un profil hors domaine « ln » (le Kraftstoff-Manager) reste refusé — la porte, pas seulement l'écran", async () => {
    await vorschlagSemer();
    setVerlaufAkteur({ name: "Tank", drole: "kraftstoff" });
    await expect(lnManagementRepository.tankbelegZuordnungFreigeben({ belegId: BELEG_ID, akteur: "Tank" }))
      .rejects.toThrow();
    const Z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    expect(Z[BELEG_ID].status, "refus = zéro écriture").toBe("vorschlag");
  });

  it("⑩ chaque geste laisse SA trace au Verlauf", async () => {
    await vorschlagSemer();
    setVerlaufAkteur({ name: "Kemal", drole: "lnb" });
    await lnManagementRepository.tankbelegZuordnungFreigeben({ belegId: BELEG_ID, akteur: "Kemal" });
    const spuren = await verlaufListe();
    expect(spuren.some((x) => x.aktion === "tankbeleg_zuordnung_freigegeben" && x.ref === BELEG_ID)).toBe(true);
  });
});

// ------------------------------------------------------------
//  KETTE — écran → hook → porte (source : ni jsdom ni testing-library, n°303)
// ------------------------------------------------------------
describe("Vorschlag Tankbeleg · KETTE écran → porte", () => {
  const HOOKS = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  const VIEW = readFileSync(new URL("../components/LnManagementView.jsx", import.meta.url), "utf8");
  const MGMT = readFileSync(new URL("../management.js", import.meta.url), "utf8");

  it("management.js lit `istZuordnungFreigegeben` — une seule autorité, importée, jamais recopiée", () => {
    expect(MGMT).toMatch(/import \{ istZuordnungFreigegeben \} from "\.\.\/kraftstoff\/logic\.js"/);
    expect(MGMT).toContain("vorschlagOffen: !!(z && !istZuordnungFreigegeben(z))");
  });

  it("le hook expose les deux gestes à l'écran — sans eux, `mgmt.tankbelegZuordnungFreigeben` n'existe pour personne", () => {
    expect(HOOKS).toMatch(/lnManagementRepository\.tankbelegZuordnungFreigeben\(\{\s*belegId:\s*b\.belegId,\s*akteur:\s*ref\.current\.akteur\s*\}\)/);
    expect(HOOKS).toMatch(/lnManagementRepository\.tankbelegZuordnungVerwerfen\(\{\s*belegId:\s*b\.belegId,\s*akteur:\s*ref\.current\.akteur,\s*grund:/);
    expect(HOOKS).toMatch(/tankbelegZuordnungFreigeben,\s*tankbelegZuordnungVerwerfen,/);
  });

  it("`verwerfen` exige le motif à l'écran — la boîte de la maison le capture (n°237)", () => {
    const i = HOOKS.indexOf("const tankbelegZuordnungVerwerfen");
    const bloc = koerperAb(HOOKS, i);
    expect(bloc).toMatch(/eingabe:\s*\{\s*label:\s*tt\("Grund"\),\s*pflicht:\s*true\s*\}/);
  });

  it("les deux boutons ne s'offrent qu'à un Vorschlag encore OUVERT (`b.vorschlagOffen`)", () => {
    expect(VIEW).toMatch(/\{b\.vorschlagOffen &&\s*\n?\s*<span className="wchip amber">/);
    expect(VIEW).toMatch(/\{b\.vorschlagOffen && darfFreigeben &&[\s\S]{0,80}tankbelegZuordnungFreigeben/);
    expect(VIEW).toMatch(/\{b\.vorschlagOffen && darfFreigeben &&[\s\S]{0,80}tankbelegZuordnungVerwerfen/);
  });

  it("le droit qui garde les deux boutons est le MÊME domaine que la porte (`ln`, roles.js) — pas un droit inventé à l'écran", () => {
    expect(VIEW).toMatch(/darfFreigeben=\{darfEntscheidungZurueck\}/);
  });

  it("les trois portes de ce Vorschlag (aufheben/freigeben/verwerfen) restent visibles côte à côte — aucune n'a été retirée", () => {
    // 14.10.2026 — LA FENÊTRE DEVIENT STRUCTURELLE (décision de la coordination,
    // fenêtre « Ancres d'app »). Elle comptait 1 700 CARACTÈRES : les trois ancres
    // du groupe IV que le brief de CET demande sur ces trois boutons
    // (ln.ln-management.tankbeleg-aufheben / -zuordnung-freigeben /
    // -zuordnung-verwerfen) poussaient le dernier appel à i+1 792 — et à i+1 757
    // même en posant l'identité UNE SEULE FOIS sur la rangée, comme K16 l'exige.
    // Le banc rougissait alors qu'AUCUNE porte n'avait été retirée : c'est la
    // mesure qui mordait le code, pas le code qui glissait.
    // Un nombre plus grand serait le même défaut un cran plus loin, et un nom
    // raccourci casserait le schéma de K16 pour satisfaire une heuristique : la
    // tranche suit donc les PARENTHÈSES du bloc, de l'ouverture de
    // `g.belege.map((b) => (` jusqu'à celle qui le ferme. L'INVARIANT NE CHANGE
    // PAS D'UN MOT — les trois portes restent exigées côte à côte dans ce bloc.
    const i = VIEW.indexOf("g.belege.map((b) => (");
    const ouvre = VIEW.indexOf("(", i + "g.belege.map".length);
    let profondeur = 0, ferme = ouvre;
    for (let k = ouvre; k < VIEW.length; k++) {
      const c = VIEW[k];
      if (c === "(") profondeur++;
      else if (c === ")" && --profondeur === 0) { ferme = k + 1; break; }
    }
    const bloc = VIEW.slice(i, ferme);
    expect(bloc).toContain("mgmt.tankbelegAufheben(b)");
    expect(bloc).toContain("mgmt.tankbelegZuordnungFreigeben(b)");
    expect(bloc).toContain("mgmt.tankbelegZuordnungVerwerfen(b)");
  });
});
