// ============================================================
//  03.09.2026 — REJEU FONCTIONNEL D'UN « REFUTE A LA MESURE » (R10).
//
//  LE CAS REJOUE (bilan du 02.09, « les 39 graves refutes ») :
//    « R10 — Le point ROUGE "Ist-Zeiten fehlen" lit les heures du PLAN — il
//      ne peut jamais se lever. »
//  MOTIF DU REFUS D'ALORS : « regle de fond deguisee en bug, et
//  l'affirmation "ne peut jamais se lever" est fausse dans le code tel qu'il
//  est » — le refutateur avait raison sur la LETTRE (le point se leve, sur
//  une Schicht sans horaire au plan) et tort sur le FOND : il se levait pour
//  la mauvaise raison, et jamais parce que le REEL manquait. Verdict rendu
//  en lisant la chaine, jamais en la jouant.
//
//  CE QUE CE BANC FAIT DE PLUS. Il produit les DEUX etats par la chaine
//  reelle et regarde la lampe :
//    ① une Schicht avec horaire au PLAN (07:00-15:00), constatee
//       « durchgefuehrt », et AUCUNE Ist-Zeit saisie. L'ancienne regle
//       (`z.von && z.bis`, l.198) repondait « heures saisies » — la lampe
//       restait eteinte alors que la paie allait compter 0 heure. C'est
//       l'ETAT DENONCE : on verifie qu'il ne se produit plus.
//    ② la meme Schicht, une fois les Ist-Zeiten saisies dans `state:ist` —
//       la lampe s'eteint, et pour la bonne raison.
//  Et le cas que le refutateur citait pour sa defense (une Schicht SANS
//  horaire au plan) est joue aussi : il ne suffit plus a lever la lampe.
//
//  PORTES REELLES EMPRUNTEES : `durchfuehrungRepository.setzen` (le constat
//  de ligne), `arbeitsliste` (la liste de travail de l'ecran), le magasin
//  `state:ist` de src/lib/storage.js — la table meme que la paie relit —,
//  puis `abschlussDatenJeSchicht` et `abschlussAmpel`, les deux fonctions
//  que DurchfuehrungBoard.jsx l.180-183 appelle dans cet ordre.
//
//  VERDICT RENDU ICI : DEFAUT DEJA REPARE (02.09, les 245) — et la
//  reparation TIENT, mesuree ici sur la chaine et non sur le texte. Le banc
//  reste comme garde-fou.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { durchfuehrungRepository } from "../repository.js";
import { arbeitsliste, dsKey } from "../logic.js";
import { abschlussDatenJeSchicht, abschlussAmpel } from "../abschluss.js";

const MA = "P-R10-MA-A";
const IST_KEY = "state:ist";
const AKTEUR = "P-R10-EINSATZLEITER";
// Vendredi 07.08.26, 18 h : la Schicht du mercredi est finie depuis deux jours.
const JETZT = new Date(2026, 7, 7, 18, 0);

/** Semaine du lundi 03.08.26 : UNE Schicht le mercredi.
 *  `uhrzeit` vide = la Schicht sans horaire au plan (le cas que le
 *  refutateur citait pour sa defense). */
function KW32({ uhrzeit = "07:00-15:00" } = {}) {
  const b = emptyBlock();
  b.titles[2] = "P-R10-BAUSTELLE";
  b.days[2] = { ...b.days[2], uhrzeit, kunde: "P-R10-KUNDE", tp: "Gleis 1", status: "Erfolgreich" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
}

/** La chaine de l'ecran, jouee de bout en bout : constat -> liste -> lampe. */
async function lampe(w) {
  const einsaetze = weekEinsaetze(w);
  const state = await durchfuehrungRepository.list();
  const liste = arbeitsliste(w, state, JETZT, einsaetze);
  const ist = await sGet(IST_KEY, {});
  const statusVon = (block, tag) => (((w.blocks || [])[block] || {}).days || [])[tag] &&
    w.blocks[block].days[tag].status;
  const daten = abschlussDatenJeSchicht(liste, statusVon, ist);
  return { einsaetze, liste, daten, ampeln: daten.map(abschlussAmpel) };
}

const rotWegen = (a, mot) => a.punkte.some((p) => p.schwer && String(p.was).includes(mot));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  vi.useFakeTimers();
  vi.setSystemTime(JETZT);
});
afterEach(() => { vi.useRealTimers(); });

describe("R10 rejoue · le point ROUGE « Ist-Zeiten fehlen »", () => {
  it("L'ETAT DENONCE, produit par les portes — plan avec horaire, constat pose, AUCUNE Ist-Zeit", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    await durchfuehrungRepository.setzen({ tag: w.tag, name: MA, schichtKey: dsKey(e),
      status: "durchgefuehrt", akteur: AKTEUR, rolle: "einsatzleiter" });
    const { liste, daten, ampeln } = await lampe(w);
    // La ligne existe, elle est constatee, et le PLAN porte bien un horaire.
    expect(liste, "la Schicht est dans la liste de travail").toHaveLength(1);
    expect([liste[0].von, liste[0].bis], "les heures du PLAN sont la").toEqual(["07:00", "15:00"]);
    expect(await sGet(IST_KEY, {}), "et aucune heure REELLE n'a ete saisie").toEqual({});
    // L'ancienne regle (`z.von && z.bis`) aurait dit « saisies ». La chaine
    // reparee dit le contraire — et c'est le fait, pas le texte, qui le dit.
    expect(daten[0].zeitenErfasst, "la question porte sur le REEL, pas sur le plan").toBe(false);
    expect(rotWegen(ampeln[0], "Ist-Zeiten fehlen"),
      "le point ROUGE se leve : la Schicht compterait 0 heure").toBe(true);
  });

  it("SAIN — la lampe s'eteint des que les Ist-Zeiten sont saisies, et pour cette raison-la", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    await durchfuehrungRepository.setzen({ tag: w.tag, name: MA, schichtKey: dsKey(e),
      status: "durchgefuehrt", akteur: AKTEUR, rolle: "einsatzleiter" });
    // La table que PraesenzKontrolle remplit et que la paie relit, clef =
    // id de l'Einsatz — ecrite dans le magasin de la maison, pas en argument.
    await sSet(IST_KEY, { [e.id]: { von: "06:30", bis: "16:10" } });
    const { daten, ampeln } = await lampe(w);
    expect(daten[0].zeitenErfasst).toBe(true);
    expect(rotWegen(ampeln[0], "Ist-Zeiten fehlen")).toBe(false);
  });

  it("SAIN — une Ist-Zeit A MOITIE saisie (von sans bis) ne suffit pas : la lampe reste", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    await durchfuehrungRepository.setzen({ tag: w.tag, name: MA, schichtKey: dsKey(e),
      status: "durchgefuehrt", akteur: AKTEUR, rolle: "einsatzleiter" });
    await sSet(IST_KEY, { [e.id]: { von: "06:30", bis: "" } });
    const { daten, ampeln } = await lampe(w);
    expect(daten[0].zeitenErfasst, "la regle du module voisin : von ET bis").toBe(false);
    expect(rotWegen(ampeln[0], "Ist-Zeiten fehlen")).toBe(true);
  });

  it("SAIN — l'Ist-Zeit d'une AUTRE Schicht n'eteint pas celle-ci (la clef est l'Einsatz, pas le jour)", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    await durchfuehrungRepository.setzen({ tag: w.tag, name: MA, schichtKey: dsKey(e),
      status: "durchgefuehrt", akteur: AKTEUR, rolle: "einsatzleiter" });
    await sSet(IST_KEY, { "P-R10-ANDERE_0_0_0": { von: "06:30", bis: "16:10" } });
    const { daten } = await lampe(w);
    expect(daten[0].zeitenErfasst).toBe(false);
  });

  it("SAIN — le cas que le refutateur citait (aucun horaire au PLAN) ne decide plus de la lampe", async () => {
    // Sa defense etait : « le point PEUT se lever — sur une Schicht sans
    // horaire ». C'etait vrai, et c'etait le probleme : il se levait pour une
    // question qui n'etait pas la sienne. Ici le plan est vide d'horaire ET le
    // reel est saisi : la lampe des Ist-Zeiten reste eteinte, parce que la
    // seule question qu'elle pose — « le reel a-t-il ete saisi ? » — a sa
    // reponse.
    const w = KW32({ uhrzeit: "" });
    const e = weekEinsaetze(w)[0];
    expect(e.von || "", "aucun horaire au plan").toBe("");
    expect(e.bis || "").toBe("");
    await durchfuehrungRepository.setzen({ tag: w.tag, name: MA, schichtKey: dsKey(e),
      status: "durchgefuehrt", akteur: AKTEUR, rolle: "einsatzleiter" });
    await sSet(IST_KEY, { [e.id]: { von: "06:30", bis: "16:10" } });
    const { daten, ampeln } = await lampe(w);
    expect(daten[0].zeitenErfasst).toBe(true);
    expect(rotWegen(ampeln[0], "Ist-Zeiten fehlen")).toBe(false);
  });
});
