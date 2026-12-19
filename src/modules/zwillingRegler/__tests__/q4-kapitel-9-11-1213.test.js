// ============================================================
//  Q4 (13.12.2026) — CONTRE-AUDIT DU CONCEPT, CHAPITRES 9, 10 ET 11, PROFIL PAR PROFIL. Chaque ligne du concept ↦ une
//  preuve EXÉCUTÉE ici (jamais une lecture du code seule). Rapport : docs/z1-rapports/q4-contre-audit-1213.md.
//   ① ch. 9  : le tableau des domaines (lignes, décisions, actions, alertes) recompté sur KATALOG-1213.json ; 1535 / 91
//   ② ch. 10 : la charge par profil recomptée (15 profils + Mitarbeiter, Sakra, Cockpit 76) ; les destinataires sont
//              les profils de l'app, jamais les 17 Funktionen ; les règles 1, 3, 5, 6, 7, 8, 9 mesurées, chaque écart
//              NOMMÉ (choix eig de la propriétaire ou règle 2) ; la distribution RÉELLE de la file, profil principal par
//              profil principal, catalogue lu, clés allumées : ce que reçoit le profil = ce que le catalogue lui donne
//   ③ ch. 11 : pour chacun des 15 profils, les objectifs de départ du concept (nombre), chaque levier relié à SA ligne
//              du catalogue qui VA à ce profil, et la boucle calculée pour le profil seul (jamais l'addition des droles) :
//              aucun objectif mesurable ne reste « nicht gemessen » faute de file quand la file entière le contient
//  Monde inventé, aucune personne réelle, aucune donnée de paie, aucun montant.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
}); import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));   // DOSSIER (19.12, A61) : zwillingRegler lit le lecteur pur — la même carte que le mock

import { entscheidungen, entscheidungenFuer, regelkreisLesen, ZWILLING_GESCHUETZT } from "../../../lib/entscheidungen.js";
import { DROLE_ORDER } from "../../../lib/roles.js";
import { verteilungStandSetzen, verteilungStand, VERTEILUNG_SCHALTER, BUERO_PROFILE, katalogGibt, katalogProfileFuerRegel } from "../stand.js";
import { RUECKBAU_SCHALTER } from "../etape8/schalter.js";
import { REGEL_ANKER } from "../anker.js";
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";
import { profilZieleVoll, zieleDefinition, HEBEL } from "../leitstand/ziele.js";

const KATALOG = JSON.parse(fs.readFileSync("docs/ZWILLING-1213/KATALOG-1213.json", "utf8"));
const BY = new Map(KATALOG.map((z) => [z.id, z]));
const STAND = (vertreten = []) => ({ zeilen: KATALOG.map((z) => ({ id: z.id, v: z.v })), vertreten, gelesenAm: "2026-12-13T08:00:00Z" });
/** Pose l'état lu comme le fait le chargeur, et rend l'état normalisé que la file utilise. */
const setzen = (vertreten = []) => { verteilungStandSetzen(STAND(vertreten)); return verteilungStand(); };

beforeEach(() => { KARTE.an = new Set(); verteilungStandSetzen(null); });

// ------------------------------------------------------------
//  ① CHAPITRE 9 — « L'inventaire … 1535 lignes » et son tableau, ligne par ligne.
// ------------------------------------------------------------
const KAP9 = {
  planung: [180, 64, 71, 45], terrain: [161, 31, 63, 67], ablaeufe: [215, 71, 130, 14], leistung: [163, 49, 83, 31],
  geld: [132, 71, 41, 20], ressourcen: [162, 43, 72, 47], konformitaet: [178, 57, 94, 27], kommunikation: [231, 47, 162, 22],
  zentral: [113, 56, 49, 8],
};
describe("① ch. 9 — le terrain de la régulation", () => {
  it("1535 lignes, 91 choix de la propriétaire, identifiants stables et uniques", () => {
    expect(KATALOG).toHaveLength(1535);
    expect(KATALOG.filter((z) => z.eig === true)).toHaveLength(91);
    expect(new Set(KATALOG.map((z) => z.id)).size).toBe(1535);
    for (const z of KATALOG) expect(z.id, z.e).toMatch(/^[0-9a-f]{10}$/);
  });
  it("le tableau des neuf domaines : lignes, décisions, actions, alertes", () => {
    const ist = {};
    for (const z of KATALOG) {
      const d = (ist[z.d] = ist[z.d] || [0, 0, 0, 0]);
      d[0] += 1; d[{ entscheidung: 1, aktion: 2, meldung: 3 }[z.art]] += 1;
    }
    expect(ist).toEqual(KAP9);
  });
  it("hors de l'app, rien : pas de relance de factures, pas de comptabilité externe ; Lexoffice seulement dans Kraftstoff", () => {
    const lex = KATALOG.filter((z) => /lexoffice/i.test(`${z.e} ${z.fr || ""}`));
    expect(lex.length).toBeGreaterThan(0);
    expect([...new Set(lex.map((z) => z.m))]).toEqual(["kraftstoff"]);
    expect(KATALOG.filter((z) => /mahnung an (den )?kunden|zahlungserinnerung an (den )?kunden|mahnlauf/i.test(z.e))).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ② CHAPITRE 10 — « Qui reçoit quoi ».
// ------------------------------------------------------------
const KAP10_LAST = {
  master: 141, chefin: 275, teamleiter: 170, einsatzleiter: 264, statistiker: 22, kraftstoff: 100, fuhrpark: 101, verwaltung: 148,
  lohn: 190, material: 132, lnb: 111, projektmanager: 70, unterkunft: 82, fahrgemeinschaft: 56, qm: 114, mitarbeiter: 186, sakra: 22,
  cockpit: 76,
};
const empf = (z, p) => z.v.includes(p) || z.v.includes("cockpit");
const nurTerrain = (z) => z.v.every((v) => v === "mitarbeiter" || v === "sakra");
/** Une règle du ch. 10 : les lignes visées, le profil, et les écarts NOMMÉS (eig = choix de la propriétaire ; sinon règle 2). */
const REGELN_KAP10 = [
  { nr: "1 Kraftstoff", zeilen: (z) => z.m === "kraftstoff" && !nurTerrain(z), profil: "kraftstoff", ausnahmen: [] },
  { nr: "1 LN", zeilen: (z) => z.m === "ln" && !nurTerrain(z), profil: "lnb", ausnahmen: [] },
  { nr: "1 Planung", zeilen: (z) => z.m === "einsatzsteuerung" && !nurTerrain(z), profil: "einsatzleiter", ausnahmen: ["a061339bca"] },
  { nr: "1 Fuhrpark", zeilen: (z) => z.m === "fuhrpark" && !nurTerrain(z), profil: "fuhrpark", ausnahmen: [] },
  { nr: "1 Fahrgemeinschaft", zeilen: (z) => z.m === "fahrgemeinschaft" && !nurTerrain(z), profil: "fahrgemeinschaft", ausnahmen: [] },
  { nr: "1 Audit (QM)", zeilen: (z) => z.m === "audit" && !nurTerrain(z), profil: "qm", ausnahmen: [] },
  { nr: "3 Lohnbuchhaltung", zeilen: (z) => ["zeitbefund", "abwesenheit", "antraege"].includes(z.m) && !nurTerrain(z), profil: "lohn",
    ausnahmen: ["1f1272c7b5", "349671324a", "db4026149b"] },
  { nr: "5 Teamleiter (Koordination)", zeilen: (z) => z.m === "koordination", profil: "teamleiter", ausnahmen: [] },
  { nr: "6 Administrator (System)", zeilen: (z) => ["rechte", "konto", "datencenter", "papierkorb"].includes(z.m) && !nurTerrain(z), profil: "master", ausnahmen: [] },
  { nr: "7 QM (Nichtkonformität, Maßnahme, Wirksamkeit)", zeilen: (z) => /nichtkonformit|wirksamkeit|maßnahme/i.test(z.e) && !nurTerrain(z), profil: "qm", ausnahmen: [] },
  { nr: "8 Arbeitsunfall → Fuhrpark", zeilen: (z) => z.m === "arbeitsunfall" && !nurTerrain(z), profil: "fuhrpark", ausnahmen: [] },
  { nr: "8 Arbeitsunfall → Verwaltung", zeilen: (z) => z.m === "arbeitsunfall" && !nurTerrain(z), profil: "verwaltung", ausnahmen: ["ad74833e77", "e39ac9a8c1"] },
  { nr: "9 Kommunikation → Cockpit", zeilen: (z) => ["dispoteam", "chat", "mitteilungen", "anforderungen"].includes(z.m) && !nurTerrain(z), profil: "cockpit",
    ausnahmen: ["022e6f2483", "07cae79eb7", "c858611f14", "e9d54a5302"] },
];

describe("② ch. 10 — qui reçoit quoi", () => {
  it("la charge par profil, au chiffre près (15 profils, Mitarbeiter, Sakra, Cockpit)", () => {
    const ist = {};
    for (const z of KATALOG) for (const v of z.v) ist[v] = (ist[v] || 0) + 1;
    expect(ist).toEqual(KAP10_LAST);
  });
  it("les destinataires sont les 15 profils de l'app (+ mitarbeiter, sakra, cockpit), jamais une Funktion du Tagesbericht", () => {
    const erlaubt = new Set([...BUERO_PROFILE, "mitarbeiter", "sakra", "cockpit"]);
    expect(new Set(BUERO_PROFILE)).toEqual(new Set(["master", ...DROLE_ORDER]));
    for (const z of KATALOG) { expect(z.v.length, z.id).toBeGreaterThan(0); for (const v of z.v) expect(erlaubt.has(v), `${z.id} ${v}`).toBe(true); }
  });
  for (const r of REGELN_KAP10) {
    it(`règle ${r.nr} : chaque ligne va au profil, sauf les écarts nommés (eig ou règle 2)`, () => {
      const ab = KATALOG.filter(r.zeilen).filter((z) => !empf(z, r.profil)).map((z) => z.id).sort();
      expect(KATALOG.filter(r.zeilen).length).toBeGreaterThan(0);
      expect(ab).toEqual([...r.ausnahmen].sort());
    });
  }
  it("chaque écart nommé est une ligne existante : choix de la propriétaire (eig) ou ligne qui va à un autre profil métier (règle 2)", () => {
    for (const r of REGELN_KAP10) for (const id of r.ausnahmen) {
      const z = BY.get(id);
      expect(z, id).toBeTruthy();
      expect(z.eig === true || z.v.some((v) => v !== r.profil), id).toBe(true);
    }
  });

  // La distribution RÉELLE, un profil principal à la fois (jamais l'addition des droles), clés allumées, catalogue lu.
  const SCHICHT = { sid: "s1-erfunden", baustelle: "Erfunden", titel: "X1", tag: "2026-12-14", beginn: "2026-12-14T06:00:00.000Z",
    autor: "Dispo (erfunden)", zeit: "2026-12-12T17:30:00.000Z", person: "Person (erfunden)" };
  const WELT = {
    jetzt: "2026-12-13T08:00:00.000Z",
    problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 3, belegeFehlen: 2, maNichtPlanbar: 1, todosUeberfaellig: 4,
    einweisungFehlt: [SCHICHT], kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [], unterkunftFehlt: [],
    fahrtNachPlanaenderung: [], lohnIstAbweichung: [],
  };
  it("profil par profil (15), catalogue lu, retrait de l'ancien allumé : la file = ce que le catalogue donne au profil", () => {
    KARTE.an = new Set([VERTEILUNG_SCHALTER, RUECKBAU_SCHALTER]);
    const st = setzen();
    const alle = entscheidungen(WELT);
    const regelnImMonde = [...new Set(alle.map((e) => e.regel))];
    expect(regelnImMonde.length).toBeGreaterThan(3);
    const nieGeben = [];
    for (const p of BUERO_PROFILE) {
      const erhalten = new Set(entscheidungenFuer(p, WELT).map((e) => e.regel));
      for (const regel of regelnImMonde) {
        if (ZWILLING_GESCHUETZT.includes(regel) || !REGEL_ANKER[regel]) continue;   // paie/absence et règle sans ligne : chemin d'hier, par dessein
        const gibt = katalogGibt(p, regel, st);
        if (erhalten.has(regel)) expect(gibt, `${p} reçoit ${regel} sans que le catalogue le lui donne`).toBe(true);
        else if (gibt) nieGeben.push(`${p}:${regel}`);
      }
    }
    // Les seuls cas où le catalogue donne et la file ne montre pas : les droits du profil (la file ne montre jamais ce que
    // le profil n'a pas le droit de voir). On les compte : chacun doit être un refus de droit, mesuré par regelkreisLesen.
    for (const c of nieGeben) {
      const [p, regel] = c.split(":");
      const l = regelkreisLesen(p, [regel], WELT);
      expect(l[regel] && l[regel].gibt, `${c} : le catalogue donne, la file ne montre rien et ce n'est pas un droit`).toBe(false);
    }
  });
  it("Vertretung (règle 11) : le profil qui couvre reçoit ce que reçoit le profil couvert, puis plus rien quand elle finit", () => {
    KARTE.an = new Set([VERTEILUNG_SCHALTER, RUECKBAU_SCHALTER]);
    const st = setzen([{ profil: "kraftstoff", durch: "fuhrpark" }]);
    expect(katalogGibt("fuhrpark", "kraftstoff_offen", st)).toBe(true);
    expect(entscheidungenFuer("fuhrpark", WELT).some((e) => e.regel === "kraftstoff_offen")).toBe(true);
    expect(katalogGibt("fuhrpark", "kraftstoff_offen", setzen())).toBe(false);
    expect(entscheidungenFuer("fuhrpark", WELT).some((e) => e.regel === "kraftstoff_offen")).toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ CHAPITRE 11 — les boucles, profil par profil.
// ------------------------------------------------------------
/** Le nombre d'objectifs de départ et de leviers du concept, profil par profil (ch. 11, relu ligne par ligne). */
const KAP11 = {
  chefin: [3, 5], teamleiter: [3, 5], master: [3, 4], einsatzleiter: [4, 5], lohn: [4, 4], verwaltung: [3, 4], lnb: [3, 4],
  projektmanager: [3, 4], kraftstoff: [3, 4], fuhrpark: [3, 4], material: [3, 4], unterkunft: [3, 4], fahrgemeinschaft: [2, 3],
  qm: [4, 5], statistiker: [2, 3],
};
const K = (aufgaben = []) => ({ gelesen: true, aufgaben, stumm: [] });

describe("③ ch. 11 — les boucles, profil par profil", () => {
  it("les 15 profils et eux seuls ont une boucle", () => {
    expect(Object.keys(PROFIL_REGELKREISE).sort()).toEqual([...BUERO_PROFILE].sort());
    expect(Object.keys(HEBEL).sort()).toEqual([...BUERO_PROFILE].sort());
    expect(Object.keys(KAP11).sort()).toEqual([...BUERO_PROFILE].sort());
  });
  for (const p of Object.keys(KAP11)) {
    it(`${p} : objectifs de départ et leviers du concept ; chaque levier a SA ligne, qui va à ce profil`, () => {
      const [nZiele, nHebel] = KAP11[p];
      expect(zieleDefinition(p).ziele, "objectifs").toHaveLength(nZiele);
      expect(HEBEL[p], "leviers").toHaveLength(nHebel);
      for (const h of HEBEL[p]) {
        expect(h.katalog, `${p} « ${h.text} » sans ligne`).toMatch(/^[0-9a-f]{10}$/);
        const z = BY.get(h.katalog);
        expect(z, `${p} « ${h.text} » : ${h.katalog} inconnu`).toBeTruthy();
        expect(empf(z, p), `${p} « ${h.text} » → ${h.katalog} « ${z.e} » ne va pas à ${p} (${z.v})`).toBe(true);
      }
      const r = profilZieleVoll(p, K([]), { heute: "2026-12-14" });
      expect(r.profil).toBe(p);
      expect(r.hebel.every((x) => !!x.katalog)).toBe(true);
    });
  }
  it("chaque règle qui mesure un objectif existe au catalogue (rattachée à une ligne)", () => {
    for (const p of Object.keys(KAP11)) for (const zl of zieleDefinition(p).ziele) for (const r of zl.regeln) {
      expect(REGEL_ANKER[r], `${p}:${zl.id} ${r}`).toBeTruthy();
      expect(BY.has(REGEL_ANKER[r].id), `${p}:${zl.id} ${r}`).toBe(true);
    }
  });

  // L'écran du profil principal, catalogue réel : un objectif dont la règle va à un autre profil se mesure sur la file
  // entière (regelkreisLesen) ; jamais « nicht gemessen » à vie, jamais « erreicht » à tort.
  const WELT2 = {
    jetzt: "2026-12-13T08:00:00.000Z", problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 4, einweisungFehlt: [], kontrolleOffen: [],
    abwesenheitOffen: [], materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [], lohnIstAbweichung: [],
    todosBlockiert: 0, lvAlarm: [], tauschOffen: [], lohnAbrechnungUngesehen: [], ketteSchritteWartend: [], dokumentAuffaelligkeiten: [],
    anforderungUeberfaelligKraftstoff: [], monatNichtAbschliessbar: [], nachweisLaeuftAb: [], pflichtVorEinsatz: [], lnUnterschriftFehlt: [],
    lnScanOhneZuordnung: [], lnZuordnungAbweichung: [], lnRuecklaufZuPruefen: [], lnKorrekturAngefordert: [], lnFreigabeOhneEmpfaenger: [],
    nkBewertungOffen: [], nkFristUeberschritten: [], nkWirksamkeitOffen: [], fahrzeugTuevLaeuftAb: [], fuehrscheinLaeuftAb: [],
    bestandNiedrig: [], materialRueckgabeUeberfaellig: [],
  };
  /** Les clés propres de quatre règles (jamais une clé interdite) : sans elles la règle ne produit rien et ne mesure rien. */
  const REGEL_SCHALTER = ["entscheidungen:lv_alarm", "entscheidungen:tausch_offen", "smart.kette_kompass", "entscheidungen:anforderung_ueberfaellig"];
  it("profil principal, catalogue réel : aucun objectif à règle « nicht gemessen » faute de file — mesuré sur la file entière", () => {
    KARTE.an = new Set([VERTEILUNG_SCHALTER, RUECKBAU_SCHALTER, "zwilling:profil_regelkreis_1213", "zwilling:leitstand_voll_1213", ...REGEL_SCHALTER]);
    const st = setzen();
    const offen = [];
    for (const p of Object.keys(KAP11)) {
      const regeln = [...new Set(zieleDefinition(p).ziele.flatMap((z) => z.regeln))];
      const gesamt = regelkreisLesen(p, regeln, WELT2);
      const kompass = K(entscheidungenFuer(p, WELT2));
      const gibt = (regel) => katalogProfileFuerRegel(regel, st) == null || katalogGibt(p, regel, st);
      const r = profilZieleVoll(p, kompass, { heute: "2026-12-14", katalogGibt: gibt, gesamt });
      for (const z of r.ziele) {
        const def = zieleDefinition(p).ziele.find((x) => x.id === z.id);
        if (def.regeln.length && z.stand === "nicht_gemessen") offen.push(`${p}:${z.id} (${z.grund}) ${JSON.stringify(def.regeln.map((x) => [x, gesamt[x] && gesamt[x].gemessen]))}`);
      }
      if (p === "chefin") {
        // « Alle Regelkreise grün » : 4 Aufgaben überfällig chez le Teamleiter → l'écart se voit chez la GF, mesuré sur la file entière
        expect(r.ziele.find((z) => z.id === "kreise_gruen")).toMatchObject({ stand: "abweichung", gesamt: true });
        expect(r.alleWahr).toBe(false);
      }
      if (p === "teamleiter") expect(r.ziele.find((z) => z.id === "blockiert_2t").stand).toBe("abweichung");
    }
    expect(offen, "objectifs jamais mesurés sur l'écran du profil").toEqual([]);
  });
  it("sans la lecture de la file entière : l'écran d'hier (« nicht gemessen », jamais « erreicht »)", () => {
    const r = profilZieleVoll("chefin", K([]), { heute: "2026-12-14", katalogGibt: (regel) => regel !== "lv_alarm", quellen: { vorschuss: [] } });
    expect(r.ziele.find((x) => x.id === "lv_takt")).toMatchObject({ stand: "nicht_gemessen" });
    expect(r.ziele.find((x) => x.id === "lv_takt").gesamt).toBeUndefined();
  });
  it("lecture de la file entière muette pour une règle d'un autre profil : « nicht gemessen », jamais « erreicht »", () => {
    const r = profilZieleVoll("chefin", K([]), { heute: "2026-12-14", katalogGibt: (regel) => regel !== "lv_alarm",
      gesamt: { lv_alarm: { gibt: false, gemessen: false, faelle: null } } });
    expect(r.ziele.find((x) => x.id === "lv_takt")).toMatchObject({ stand: "nicht_gemessen", gesamt: true });
    expect(r.alleWahr).toBe(false);
  });
});
