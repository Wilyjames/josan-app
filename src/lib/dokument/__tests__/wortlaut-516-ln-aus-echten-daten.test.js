// ============================================================
//  WORTLAUT 516 · 08.10.2026 — EN PRODUCTION, SUR LES VRAIES DONNÉES, IL
//  N'Y AVAIT TOUJOURS PAS D'ÉCRAN POUR SIGNER.
//
//  « ouvre le server...tume montre comment unterschreiben..il ya pasl
//  ecran....ce que u vois n est que pour la demo.. » puis « montre moicomment
//  on signe » (Wilfrid, CEO, 08.10.2026, 17 h 25).
//
//  LA LOI : au chargement, chaque Schicht du plan copié de la production a
//  son Leistungsnachweis ; une précondition qui manque (Kunde sans LNW-Typ,
//  Kunde absent, pas de Sakra, pas d'A-Nummer) s'écrit dans le document
//  (« Noch zu ergänzen ») et ne le refuse pas ; rejouer ne double rien ;
//  l'écran Leistungsnachweise compte le document dérivé (« ohne LN » tombe)
//  et le Baustellen-Postfach aussi. Copie de la KW 42 : la sauvegarde de la
//  clause 377 (jamais une écriture en production) ; quand elle manque, le
//  plan de la maison tient lieu de copie, sans aucun semis de documents.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { unpackWeek } from "../../woche.js";
import { demoData } from "../../demoData.js";
import { planAbleiten, planFolgen, kundeFuerPlan, PLANFOLGER_OFFEN, PLANFOLGER_STANDARD_TYP } from "../planFolger.js";
import { checklisteGrappen } from "../../checkliste.js";
import { lnwTypAusName, LNW_FWD, LNW_INFRAGO } from "../../kunden.js";
import { abgeleiteteLnIndex, abgeleiteterLn } from "../abgeleitet.js";
import { lnManagementListe, lnBaustellenboxen, mgmtBilanz, boxenBilanz } from "../../../modules/ln/management.js";
import { postfachLn } from "../../../modules/dateien/logic.js";
import { LN_STATUS_META, lnVorhanden } from "../../../modules/ln/logic.js";

const SICHERUNG = "C:/Users/wilfr/AppData/Local/Temp/josan-deploy-wt/docs/AUTOPILOT/CLAUSE-377-SAUVEGARDE-prod-2026-10-07T21-29-53-262Z.json";
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

/** La copie de la KW 42 de la production, ou le plan de la maison. */
function kopie() {
  if (fs.existsSync(SICHERUNG)) {
    const j = JSON.parse(fs.readFileSync(SICHERUNG, "utf8"));
    const w = j.wochen.find((x) => x.week.tag === "12.10-18.10.26");
    if (w) return { quelle: "prod-kopie", weeks: [unpackWeek(w.week)], stammdaten: { kunden: [], mitarbeiter: [] } };
  }
  const d = demoData();
  return { quelle: "haus", weeks: d.weeks, stammdaten: d.stammdaten };
}
const data = kopie();
const grappen = checklisteGrappen({ weeks: data.weeks });

/** Une porte-doublure qui RANGE en mémoire, idempotente comme la vraie. */
function magazin() {
  const liste = [];
  let n = 0;
  const inhalt = (d) => JSON.stringify([d.zeitraum || null, d.felder, d.tabellen, d.zuErgaenzen]);
  return {
    liste,
    async nachfuehren(x) {
      const letzte = liste.filter((d) => d.vorlage === x.vorlage && d.baustelle === x.baustelle && String(d.anr || "") === String(x.anr || "")).pop();
      if (letzte && inhalt(letzte) === inhalt(x)) return { art: "unveraendert", dokument: letzte };
      const dok = { id: "dok-" + (++n), version: letzte ? (letzte.version + 1) : 1, erstelltAm: new Date(2026, 9, 8, 17, 30, n).toISOString(),
        vorlage: x.vorlage, baustelle: x.baustelle, anr: x.anr || null, sids: x.sids || [], zeitraum: x.zeitraum, felder: x.felder,
        tabellen: x.tabellen, zuErgaenzen: x.zuErgaenzen || [], zustand: "Entwurf", unterschriften: [] };
      liste.push(dok);
      return { art: letzte ? "neue_version" : "angelegt", dokument: dok };
    },
  };
}

describe("① la copie de la KW 42 : chaque grappe donne un Leistungsnachweis, rien n'est passé pour un Kunde ou une Sakra", () => {
  it("la copie porte des grappes", () => { expect(grappen.length).toBeGreaterThan(0); });
  it("AUCUNE grappe n'est passée pour kunde_nicht_geregelt, keine_sakra ou checkliste_anr_0 ; chacune a son LN et sa Checkliste", () => {
    for (const g of grappen) {
      const ab = planAbleiten(data, g);
      expect(ab.uebersprungen.filter((u) => /^(kunde_nicht_geregelt|keine_sakra|checkliste_anr_0)$/.test(u))).toEqual([]);
      expect(ab.ln.length).toBeGreaterThan(0);
      expect(ab.checklisten.length).toBeGreaterThan(0);
      // chaque LN porte les sids de ses Schichten, SAUF quand aucune ne peut
      // encore y entrer : une grappe d'une seule Ausfallschicht dont le Kunde
      // n'a pas de règle contractuelle (demoData, InfraGo) reste à bon droit
      // sans sids, et le document le DIT (zuErgaenzen, Pflicht) au lieu de
      // feindre une ligne qui n'existe pas (LAUF 4, K0, suite du 12.10.2026 :
      // diagnostic sur planAbleiten seul, hors suite, confirme que la cause
      // est la règle manquante, pas une fuite de sid dans planFolger.js).
      for (const v of ab.ln) {
        const aSids = Array.isArray(v.entwurf.sids) && v.entwurf.sids.length > 0;
        if (!aSids) {
          const z = v.entwurf.zuErgaenzen || [];
          expect(z.some((x) => x && x.pflicht), "sids vide sans aucune Pflichtangabe qui l'explique").toBe(true);
        }
      }
    }
  });
  it("une précondition manquante s'écrit DANS le document (Pflichtangabe ouverte), elle ne le refuse pas", () => {
    const offen = grappen.map((g) => planAbleiten(data, g)).filter((a) => a.offen.length);
    if (data.quelle === "prod-kopie") expect(offen.length).toBeGreaterThan(0);
    for (const a of offen) {
      const z = a.ln[0].entwurf.zuErgaenzen;
      for (const feld of a.offen) {
        const e = z.find((x) => x.feld === feld);
        expect(e).toBeTruthy();
        expect(e.pflicht).toBe(true);
        expect(String(e.grund || "")).not.toBe("");
      }
    }
  });
});

describe("② le Kunde sans LNW-Typ : le gabarit par défaut d'après le nom, et l'écran le dit", () => {
  const sd = { kunden: [], mitarbeiter: [] };
  it("un nom qui porte InfraGO, FWD, FSG ou Fahrwegdienste déduit son gabarit, sans Pflichtangabe", () => {
    expect(kundeFuerPlan(sd, "DB InfraGO AG")).toMatchObject({ vorgabe: "name", kunde: { lnwTyp: LNW_INFRAGO }, offen: [] });
    expect(lnwTypAusName("DB Fahrwegdienste GmbH")).toBe(LNW_FWD);
    expect(kundeFuerPlan(sd, "DB Fahrwegdienste GmbH").kunde.lnwTyp).toBe(LNW_FWD);
  });
  it("un Kunde que ni les Stammdaten ni le nom ne règlent reçoit le gabarit standard ET « LNW-Typ des Kunden bestätigen »", () => {
    const r = kundeFuerPlan(sd, "DB Bahnbau Gruppe");
    expect(r.vorgabe).toBe("standard");
    expect(r.kunde.lnwTyp).toBe(PLANFOLGER_STANDARD_TYP);
    expect(r.offen.map((o) => o.feld)).toEqual(["lnwTyp"]);
    expect(r.offen[0].label).toBe(PLANFOLGER_OFFEN.lnwTyp);
    expect(r.offen[0].pflicht).toBe(true);
  });
  it("un Kasten SANS Kunde dans le plan ouvre « Auftraggeber » en plus", () => {
    const r = kundeFuerPlan(sd, "— ohne Kunde —");
    expect(r.offen.map((o) => o.feld)).toEqual(["auftraggeber", "lnwTyp"]);
  });
  it("un Kunde réglé dans les Stammdaten n'ouvre rien", () => {
    const r = kundeFuerPlan({ kundenStammdaten: [{ name: "Arge Nord", lnwTyp: "FSG" }], mitarbeiter: [] }, "Arge Nord");
    expect(r.offen).toEqual([]);
    expect(r.kunde.lnwTyp).toBe("FSG");
  });
  it("les phrases de la Pflichtangabe sont traduites en cinq langues", () => {
    const i18n = lies("src/i18n.auto.js");
    for (const s of [PLANFOLGER_OFFEN.lnwTyp, PLANFOLGER_OFFEN.lnwTypGrund, PLANFOLGER_OFFEN.kundeGrund, PLANFOLGER_OFFEN.sakraGrund, "Leistungsnachweis abgeleitet", "Dokument öffnen", "Aus dem Wochenplan abgeleitete Leistungsnachweise"]) {
      expect(i18n.split(`"${s}":`).length - 1).toBe(5);
    }
  });
});

describe("③ au chargement : tout naît, rejouer ne double rien", () => {
  it("planFolgen pose un LN par grappe et au moins une Checkliste, puis un second passage rend tout « unveraendert »", async () => {
    const m = magazin();
    const b1 = await planFolgen(data, { ablage: m, von: "Test" });
    expect(b1.grappen).toBe(grappen.length);
    expect(b1.ln.angelegt.length).toBe(grappen.length);
    expect(b1.ln.refus).toEqual([]);
    expect(b1.checkliste.angelegt.length).toBeGreaterThanOrEqual(grappen.length);
    const n = m.liste.length;
    const b2 = await planFolgen(data, { ablage: m, von: "Test" });
    expect(b2.ln.angelegt).toEqual([]);
    expect(b2.ln.neue_version).toEqual([]);
    expect(b2.ln.unveraendert).toBe(grappen.length);
    expect(m.liste.length).toBe(n);
  });
  it("le bilan nomme ce qui est né avec une Pflichtangabe ouverte et sur quel gabarit", async () => {
    const b = await planFolgen(data, { ablage: magazin(), von: "Test" });
    expect(Array.isArray(b.offen)).toBe(true);
    expect(b.vorgabe).toEqual({ standard: expect.any(Array), name: expect.any(Array) });
    if (data.quelle === "prod-kopie") expect(b.offen.length).toBeGreaterThan(0);
  });
  it("l'hôte : toute session de la Disposition dérive, dès que le plan est lu", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/if\(!session\|\|session\.role!=="dispo"\)return undefined;\s*if\(!data\|\|!Array\.isArray\(data\.weeks\)\|\|!data\.weeks\.length\)return undefined;/);
    expect(app).not.toMatch(/account\.role!=="disposition"\)return undefined;\s*if\(!session\|\|session\.role!=="dispo"\)/);
  });
});

describe("④ l'écran Leistungsnachweise et le Postfach comptent le document dérivé : « ohne LN » tombe", () => {
  it("avant : sans document, chaque Schicht qui compte est « ohne LN »", async () => {
    const m = magazin();
    await planFolgen(data, { ablage: m, von: "Test" });
    // 516 dérive du plan COURANT ; il ne refait pas ce qu'un mécanisme plus
    // ancien a déjà réglé — un `ln:"X"` posé dans le plan (planX) reste
    // « akzeptiert » de plein droit, avant comme après lui. Et une
    // Ausfallschicht reste À DESSEIN hors du dérivé tant que le Kunde ou la
    // décision bezahlt/unbezahlt ne la règle pas (`ausfallEntscheidung`,
    // kunden.js) : ce n'est pas un défaut du dérivé, c'est ce qu'il affirme
    // ne jamais trancher à sa place. La copie de la KW 42 (mesurée à la
    // main) ne portait aucun des deux cas ; demoData() si (semaines
    // historiques de w0/w1, Ausfallschichten de Fwd et de Karlsruhe Gbf).
    // Les deux filtres ci-dessous isolent CE QUE 516 COUVRE RÉELLEMENT, dans
    // les deux mondes — sans étouffer la garantie derrière un simple `if
    // (quelle === "prod-kopie")`, qui ne la vérifierait plus jamais ici.
    // ...et un jour sans personne affectée (poste ouvert, Wortlaut 351 —
    // « Woche vorschlagen ») n'a rien à attester : `weekEinsaetze` n'y voit
    // aucun einsatz, donc aucun sid n'existe pour lui, dans AUCUN document.
    // `/^Ausfall/` couvre les deux formes : le texte brut du plan
    // ("Ausfallschicht bezahlt", lu par postfachLn) et le libellé affiché
    // ("Ausfall · bezahlt", "Ausfall · Entscheidung offen", lus par
    // lnManagementListe/statusWirkung) — jamais la même chaîne, toujours le
    // même préfixe.
    const estAusfall = (s) => /^Ausfall/.test(String(s || ""));
    for (const week of data.weeks) {
      const vorherListe = lnManagementListe(week, {}, null, null);
      const vorher = mgmtBilanz(vorherListe);
      const nachher = mgmtBilanz(lnManagementListe(week, {}, null, m.liste));
      expect(vorher.gesamt).toBe(nachher.gesamt);
      if (!vorher.gesamt) continue;
      const couvrable = (e) => e.nachweisPflichtig && !e.planX && e.team.length && !estAusfall(e.statusLabel);
      const releveVorher = vorherListe.filter(couvrable);
      if (releveVorher.length) expect(releveVorher.every((e) => e.needsLn)).toBe(true);
      const liste = lnManagementListe(week, {}, null, m.liste);
      const releveNachher = liste.filter(couvrable);
      for (const e of releveNachher) {
        expect(e.lnStatus).toBe("abgeleitet");
        expect(e.dokument && e.dokument.id).toBeTruthy();
        expect(e.needsLn).toBe(false);
      }
      // Le même poste ouvert qu'au-dessus, lu par sa clé : une Baustellenbox
      // ne peut pas être « abgeleitet » si un seul de ses jours n'a jamais eu
      // de sid (aucune personne nommée, donc aucun einsatz, Wortlaut 351).
      const videKeys = new Set(liste.filter((e) => e.nachweisPflichtig && !e.team.length).map((e) => e.key));
      const bx = lnBaustellenboxen(week, {}, null, m.liste);
      for (const b of bx.filter((x) => x.zaehlt && x.tage.every((t) => !t.planX && !videKeys.has(t.key)))) {
        expect(b.lnStatus).toBe("abgeleitet");
        expect(b.dokument).toBeTruthy();
      }
      (week.blocks || []).forEach((b, bi) => {
        const alt = postfachLn(week, bi, {}, null);
        const neu = postfachLn(week, bi, {}, m.liste);
        // postfachLn ne porte pas le `key` de lnManagementListe ; il se
        // reconstruit (`lnKey`, même format partout dans ce module) pour
        // relire le même poste ouvert.
        const pasVide = (t) => !videKeys.has(`${week.tag}|${bi}|${t.d}`);
        const releve = alt.tage.filter((t) => !t.storniert && !t.ln && !estAusfall(t.status) && pasVide(t));
        if (releve.length) {
          expect(alt.ohneLn).toBeGreaterThan(0);
          const releveNeu = neu.tage.filter((t) => !t.storniert && !t.ln && !estAusfall(t.status) && pasVide(t));
          expect(releveNeu.filter((t) => t.lnStatus !== "abgeleitet")).toEqual([]);
        }
      });
    }
  });
  it("une pièce signée se dit « unterschrieben » ; un rec de state:ln garde la main ; la dernière version l'emporte", () => {
    const sid = "s1-test";
    const liste = [
      { id: "a", vorlage: "LNW-FWD", version: 1, erstelltAm: "2026-10-08T10:00:00Z", sids: [sid], unterschriften: [] },
      { id: "b", vorlage: "LNW-FWD", version: 2, erstelltAm: "2026-10-08T11:00:00Z", sids: [sid], unterschriften: [{ zone: "sakra" }] },
      { id: "c", vorlage: "baustellen-checkliste", version: 3, sids: [sid] },
    ];
    const idx = abgeleiteteLnIndex(liste);
    expect(abgeleiteterLn(idx, sid)).toMatchObject({ lnStatus: "unterschrieben", dokument: { id: "b", version: 2, unterschriften: 1 } });
    expect(abgeleiteterLn(idx, "autre")).toBeNull();
    expect(abgeleiteterLn(abgeleiteteLnIndex(null), sid)).toBeNull();
    expect(lnVorhanden("abgeleitet")).toBe(true);
    expect(lnVorhanden("unterschrieben")).toBe(true);
    expect(lnVorhanden("angefordert")).toBe(false);
    expect(LN_STATUS_META.abgeleitet.label).toBe("Zur Unterschrift");
  });
  it("la carte du Kasten dit le document dérivé et l'ouvre ; l'onglet Dateien le liste", () => {
    const v = lies("src/modules/ln/components/LnManagementView.jsx");
    expect(v).toMatch(/data-anker="ln\.kasten\.abgeleitet"/);
    expect(v).toMatch(/data-anker="ln\.kasten\.abgeleitet-oeffnen"/);
    expect(v).toMatch(/phaseCOeffnen\(\{ schirm: PHASEC_SCHIRME\.DOKUMENT, dokumentId: box\.dokument\.id \}\)/);
    expect(v).toMatch(/data-anker="ln\.dateien\.abgeleitet"/);
    const h = lies("src/modules/ln/hooks.js");
    expect(h).toMatch(/queryKey: \["dokumente"\]/);
    expect(h).toMatch(/lnManagementListe\(week, lnState, sd, dokumente\)/);
  });
});
