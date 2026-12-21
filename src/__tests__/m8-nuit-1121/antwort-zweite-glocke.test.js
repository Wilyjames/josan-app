// ============================================================
//  NUIT 21.11.2026 (M8.planung) — LA DEUXIÈME RÉPONSE IDENTIQUE DU MITARBEITER
//  NE SONNE PAS CHEZ L'EINSATZPLANUNG.
//
//  La cloche de retour (« <Name>: abgelehnt », `zuweisungStatusNotif`) porte un id fixe
//  (`zuweisung-status:<maId>:<tag>:<schichtKey>:<status>`) et son texte ne porte aucune heure.
//  `notificationsRepository.sende` garde une réémission À L'IDENTIQUE telle quelle, avec son
//  « gelesen ». Le Mitarbeiter refuse une Schicht (motif « krank ») : la cloche sonne, la
//  Disposition la lit et corrige le refus. Il refuse DE NOUVEAU la même Schicht, même motif :
//  même id, même texte → rien ne sonne, la cloche lue d'hier reste lue. Pareil pour
//  « Ganze Woche bestätigen » rejoué après un plan changé (`zuweisung-status-woche:<maId>:<tag>`).
//  Même famille que fz-zuordnung et ks-chat (cette nuit) : la cloche porte l'instant de l'acte.
//  Le banc joue le backend KV réel (`_kvBackend`). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const TAG = "23.11-29.11.26";
const SNAP = { d: "2026-11-25", u: "07:00-15:00", b: "BST-BANK-NORD", t: "", f: "200 HELFER" };
const als = (wer) => setVerlaufAkteur(wer);
const MA = { name: "P-Bank-Ali", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" };
const antwort = (status, grund) => { als(MA); return bestaetigungRepository.antwort({ tag: TAG, name: MA.name, maId: "M1", schichtKey: "b0:t2:p0", status, grund,
  snap: SNAP, quelle: "app", baustelle: "BST-BANK-NORD", ziel: { weekTag: TAG, bi: 0, tag: 2 } }); };
const woche = (sk = "b0:t2:p0", snap = SNAP) => { als(MA); return bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: MA.name, maId: "M1",
  faellige: [{ name: MA.name, schichtKey: sk, snap, maId: "M1" }] }); };
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 8); }); };
const glocken = async () => (await _kvBackend.list(DISPO)).filter((n) => n.typ === "zuweisung_status");
const ungelesen = async (re) => (await glocken()).filter((n) => re.test(String(n.id)) && !n.gelesen_am);
const allesLesen = async () => { for (const n of await glocken()) await _kvBackend.markGelesen(DISPO, n.id); };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
});

describe("NUIT 21.11 · Bestätigung — une réponse répétée sonne de nouveau chez l'Einsatzplanung", () => {
  it("témoin : le premier refus sonne, une seule ligne", async () => {
    await antwort("abgelehnt", "krank"); await ruhe();
    expect(await ungelesen(/:abgelehnt$/)).toHaveLength(1);
    expect(await glocken()).toHaveLength(1);
  });

  it("refus lu, refus corrigé, puis le MÊME refus de nouveau : une cloche NON LUE", async () => {
    await antwort("abgelehnt", "krank"); await ruhe(); await allesLesen();
    await antwort("bestaetigt"); await ruhe(); await allesLesen();
    await antwort("abgelehnt", "krank"); await ruhe();
    expect(await ungelesen(/:abgelehnt$/)).toHaveLength(1);
    expect((await glocken()).filter((n) => /:abgelehnt$/.test(String(n.id)))).toHaveLength(1);   // toujours UNE ligne par (personne, Schicht, réponse)
  });

  it("« Ganze Woche bestätigen » rejoué après lecture : une cloche NON LUE", async () => {
    await woche(); await ruhe();
    expect(await ungelesen(/^zuweisung-status-woche:/)).toHaveLength(1);
    await allesLesen();
    // le plan gagne une Schicht le jeudi : il confirme de nouveau « la semaine entière »
    const n = await woche("b0:t3:p0", { ...SNAP, d: "2026-11-26" }); await ruhe();
    expect(n).toBe(1);
    expect(await ungelesen(/^zuweisung-status-woche:/)).toHaveLength(1);
  });
});
