// ============================================================
//  16.11.2026 · NOMS-3g — LES SORTIES GÉNÉRÉES QUI PORTAIENT DES NOMS.
//
//  Décision de M4/M6 : les sondes, captures, instantanés et journaux venus
//  de staging ou de prod ne gardent aucun nom de personne dans l'arbre.
//    · 71 fichiers SANS lecteur sont sortis de l'arbre (archive hors dépôt,
//      privat/archiv/3g/, non suivie) ;
//    · 83 fichiers LUS par un banc ou un script restent, noms remplacés par
//      la table fictive (mêmes clés, même structure) ; l'original est archivé.
//  Ce banc échoue si un fichier sorti revient, ou (sur la machine qui porte
//  privat/) si un nom des listes privées revient dans un fichier gardé.
//  Il ne cite jamais un nom : chemins et comptes seuls.
// ============================================================
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const RACINE = resolve(__dirname, "../../..");
const git = (...a) => execFileSync("git", a, { cwd: RACINE, encoding: "utf8", maxBuffer: 1 << 26 });

const SORTIS = [
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/ABW-X04-LOHNMONAT-LO-SETZEN/fix/rouge.txt",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/ABW-X14-ACCOUNT-02-O1/fix/rouge.txt",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CATALOGUE-100SI-RELEVE/CATALOGUE-100SI-RELEVE-2026-10-22T12-07-39-044Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/M01-SCHICHT-FROID-V2/m01-froid-v2-2026-10-23T03-37-10-151Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S029-S030-sans-nom/S029-S030-sans-nom-2026-10-22T12-21-11-677Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/SUITE-COMPLETE-FUSION/suite-brute.txt",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/X16-LANG-HAUSWORT/fix/rouge.txt",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap14-explore/EXPLORE4-2026-10-21T21-05-57-823Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap3-journal/chap3-reprise-droits-2026-10-24T17-44-38-201Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap3-journal/chap3-reprise-droits-2026-10-24T17-50-46-760Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap3-journal/chap3-reprise-droits-2026-10-24T17-51-33-286Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap3-journal/chap8-verlauf-bonus-2026-10-22T12-21-41-402Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap6-7-25-creneau-chefin/creneau-chefin-2026-10-22T20-59-29-906Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/t15-ecrans/lohn-projet-p-rolle-master-2026-10-25T08-00-29-557Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/t15-oracles/oracles-mois-p-rolle-master-2026-10-25T08-02-34-704Z.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/t15-variants-detail/variants-detail-2026-10-25T08-12-15-510Z.json",
  "docs/AUTOPILOT/CPU-2210/ABW-CPU-SIGNAL-FANOUT/rouge.txt",
  "docs/AUTOPILOT/LN-511/apres-drei-schirme-mesure.json",
  "docs/AUTOPILOT/REPRISE-2026-10-01/suite-6ed1c25b-34-rouges.txt",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S36.confirm.json",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S38.fix.passe-1-22h11.json",
  "docs/AUTOPILOT/V10/ECRANE-PRUEFUNG/2026-09-04/kraftstoff+antraege.json",
  "docs/AUTOPILOT/V10/K0079-OFFENER-POSTEN-REICHWEITE.json",
  "docs/AUTOPILOT/V10/R11-A2-CHIFFRE-SUIVI-PROBE.json",
  "docs/AUTOPILOT/V10/R11-A5-QUANTITE-ZERO-PROBE.json",
  "docs/AUTOPILOT/V10/R11-A5-RUECKGABE-PLAFOND-PROBE.json",
  "docs/AUTOPILOT/V10/R11-DEUXIEME-PASSAGE-SEC.json",
  "docs/AUTOPILOT/V10/R11-L180-L221-RADAR.json",
  "docs/AUTOPILOT/V10/R11-L21-RELANCE-DISPO-VS-HOMME.json",
  "docs/AUTOPILOT/V10/R11-TEST61-UMBUCHUNG-PROBE.json",
  "docs/AUTOPILOT/V10/S06-VOIE2-RECON.json",
  "docs/AUTOPILOT/V10/S06-VOIE2-RECON2.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE3-A9.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE3.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE4-A9.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE4-R01.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE5.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-R01.json",
  "docs/AUTOPILOT/V10/SCHIRM-DIAG-VOIE5.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF-VOIE1-CHECK.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-S29N2-B.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE1-v2.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE2-C.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE2-MESUREUR2B.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE3-SUIVI.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5-S15C.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5-S15D.json",
  "docs/AUTOPILOT/V10/SCHIRM-N378-VERT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N379-VERT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N380-P7-VERT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N382-VERT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N384-AVANT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N384-P7-VERT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N385-ROUGE.json",
  "docs/AUTOPILOT/V10/SCHIRM-N385-VERT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N386-AVANT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N386-VERT.json",
  "docs/AUTOPILOT/V10/SCHIRM-N387-P7-VERT.json",
  "docs/AUTOPILOT/V10/SCHIRM-TICKET2.json",
  "docs/AUTOPILOT/V10/SCHIRM-TICKET3.json",
  "docs/AUTOPILOT/V10/SCHIRM-VOIE4-VERIF2.json",
  "docs/AUTOPILOT/V10/VT10F-NEU-a9-r07-dokumente.json",
  "docs/AUTOPILOT/V10/VT10F-NEU-k001-k016.json",
  "docs/AUTOPILOT/V10/VT10F-NEU-s46-48.json",
  "docs/AUTOPILOT/V10/VT10F-SCHIRM-STAGING.json",
  "docs/AUTOPILOT/f310-bericht-staging-angewendet.json",
  "docs/BA09-KOMM-1111/szenario-log.txt",
  "docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/exigence1-rouge-avant-correctif.txt",
  "docs/audit-w2/S0x-messung-produktion.json",
  "docs/handbuch/pdf/unterweisung-mitarbeiter.pdf",
  "docs/handbuch/unterweisung-mitarbeiter.html"
];

const GARDES = [
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S5B/mesure-s065.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S5B/mesure-tripc.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH23-CH24/chap23-24.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH27/chap27.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH28/chap28.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3/RELEVE.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S096-S097/chap19.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S113-bestaetigungen/sonde.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/T15-objet/chefin.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/T15-objet/master.json",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/s5-transversaux/brut.json",
  "docs/AUTOPILOT/MA-495/nachher/messung.json",
  "docs/AUTOPILOT/MA-495/vorher/messung.json",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/06.json",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S07.confirm.json",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S07.fix.json",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S21.confirm.json",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S21.fix.json",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/67.json",
  "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S21.fix.json",
  "docs/AUTOPILOT/V10/KAMPAGNE-STAND.json",
  "docs/AUTOPILOT/V10/R07-A14-POIDS.json",
  "docs/AUTOPILOT/V10/R12-A3-WERKSTATT-ZUORDNUNG-PROBE.json",
  "docs/AUTOPILOT/V10/R12-A6-DOUBLE-ZUORDNUNG-PROBE.json",
  "docs/AUTOPILOT/V10/R12-PERIODE-FUEHRERSCHEIN-PROBE.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE2.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE4.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE5-NAVI.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE8.json",
  "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-R07.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE3-S38S39.json",
  "docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5.json",
  "docs/AUTOPILOT/V10/SCHIRM-KORREKTOR-K1802-P5.json",
  "docs/AUTOPILOT/V10/SCHIRM-PORTE-P5.json",
  "docs/AUTOPILOT/V10/SCHIRM-PORTE-P7.json",
  "docs/AUTOPILOT/V10/SCHIRM-RONDE-A.json",
  "docs/AUTOPILOT/V10/SCHIRM-TICKET.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/BANC-ESSAI/SCHNAPPSCHUSS-BANC-2026-11-25.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/BANC-ESSAI/SCHNAPPSCHUSS-BANC-2026-11-26.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/BANC-ESSAI/SCHNAPPSCHUSS-BANC-2026-11-27.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE-GROUPES.jsonl",
  "docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE.jsonl",
  "docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M7.jsonl",
  "docs/AUTOPILOT/VT2609/LAUF-4/DECKUNG-ROT-M6.jsonl",
  "docs/AUTOPILOT/VT2609/LAUF-4/DOSSIERS/P3-ARRIVEES-NUES-5.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/DOSSIERS/P3-PORTAIL-DEUX-IDS.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/DOSSIERS/P3-T20-portail.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/DOSSIERS/P3-portail.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/HERITAGE-INVARIANTS-LAUF-4.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/HERITAGE-LAUF-4.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHIRM-HARMONIE.jsonl",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-25.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-26.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-27.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-28.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-29.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-30.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-01.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-02.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-03.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-04.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-05.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-06.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-07.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-08.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-09.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-10.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-11.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-12.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-13.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-14.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-15.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-16.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-24.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-25.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-26.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-31.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2027-01-04.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2027-01-06.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2027-01-07.json",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/anker-welt.txt",
  "docs/AUTOPILOT/f310-bericht-production-angewendet.json"
];

const FIKTIV = new Set(["Max Mustermann"]);
const plie = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

describe("NOMS-3g — générés hors arbre", () => {
  it("① les 71 fichiers sortis ne reviennent pas dans l'arbre", () => {
    const suivis = new Set(git("ls-files", "-z", "--", "docs").split("\0"));
    expect(SORTIS.filter((p) => suivis.has(p))).toEqual([]);
  });

  it("② les 83 fichiers gardés sont là (leurs lecteurs en ont besoin)", () => {
    expect(GARDES.filter((p) => !existsSync(join(RACINE, p)))).toEqual([]);
  });

  const NOMS = join(RACINE, "privat", "noms");
  it.runIf(existsSync(NOMS))("③ sur la machine qui porte privat/ : aucun nom des listes dans un fichier gardé", () => {
    const noms = new Set();
    const ramasse = (v) => {
      if (typeof v === "string") { const s = v.trim(); if (s.split(/\s+/).length >= 2 && !FIKTIV.has(s) && !/^(Mitarbeiter|TIERS)/.test(s)) noms.add(plie(s)); }
      else if (Array.isArray(v)) v.forEach(ramasse);
      else if (v && typeof v === "object") { Object.keys(v).forEach(ramasse); Object.values(v).forEach(ramasse); }
    };
    for (const f of readdirSync(NOMS).filter((x) => x.endsWith(".json"))) ramasse(JSON.parse(readFileSync(join(NOMS, f), "utf8")));
    const treffer = [];
    for (const f of GARDES) {
      const t = plie(readFileSync(join(RACINE, f), "utf8")).replace(/\s+/g, " ");
      const n = [...noms].filter((x) => t.includes(x)).length;
      if (n) treffer.push(`${f} : ${n}`);
    }
    expect(treffer).toEqual([]);
  }, 300000);
});
