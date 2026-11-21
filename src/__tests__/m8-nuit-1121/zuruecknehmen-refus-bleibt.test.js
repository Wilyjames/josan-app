// ============================================================
//  NUIT 21.11.2026 (M8.material, n°181) — « BESTÄTIGUNG ZURÜCKNEHMEN » RETIRE LA CONFIRMATION,
//  LE REFUS RESTE. OUI de M3 POUR CODER (yh6f, DECISIONS-36 B). Constat : planung/CIRCUITS
//  (« zuruecknehmen (Dispo) efface TOUTE l'entrée de semaine du MA, refus compris »), M6 file n°181.
//
//  La Disposition reprend la confirmation d'un homme (plan, vue WhatsApp, motif exigé) :
//  `bestaetigungRepository.zuruecknehmen(tag, name, grund)` supprimait l'entrée de semaine ENTIÈRE
//  de state:conf2 — le refus que le Mitarbeiter avait donné jeudi (avec son motif) disparaissait
//  avec la confirmation de mercredi : la case redevenait « offen », la Bestätigung ne montrait plus
//  le refus, et la cloche « bitte bestätigen » repartait AUSSI pour la Schicht refusée.
//
//  Sous la clé NEUVE `bestaetigung:zuruecknehmen_refus_bleibt_1121` ("an" seul allume) : seules les
//  réponses NON refusées sont retirées ; les Schichten « abgelehnt » restent telles quelles (motif,
//  heure, empreinte) ; la cloche ne revient que pour les Schichten rendues « offen ». Sans refus :
//  l'entrée part entière, comme aujourd'hui. Clé éteinte : l'app d'hier, octet pour octet.
//  MONDE INVENTÉ, backend KV ; aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { emptyBlock } from "../../lib/woche.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { _kvBackend, _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { schichtZuweisungNotif } from "../../modules/notifications/ereignisse.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const KLE = "bestaetigung:zuruecknehmen_refus_bleibt_1121";
const TAG = "23.11-29.11.26";
const MONTAG = new Date(2026, 10, 23);
const NAME = "P-Bank-Ali";
const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const MA = { name: NAME, rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" };
const snap = (d) => ({ d, u: "07:00-15:00", b: "BST-BANK-NORD", t: "", f: "200 HELFER" });
const MI = "b0:t2:p0";
const DO = "b0:t3:p0";

/** La semaine : P-Bank-Ali (fiche M1) mercredi et jeudi. */
function woche() {
  const b = emptyBlock();
  b.titles[2] = "BST-BANK-NORD"; b.titles[3] = "BST-BANK-NORD";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "200 HELFER", gemeldet: NAME, maId: "M1", abgerechnet: "", auto: "" };
  row.perDay[3] = { funktion: "200 HELFER", gemeldet: NAME, maId: "M1", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}
const ruhe = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 40); }); };
const glocken = async () => (await _kvBackend.list({ art: "ma", id: "M1" })).filter((n) => n.typ === "schicht_zuweisung" && !n.gelesen_am);
const deckt = (n, tag) => { const z = n.ziel || {}; return Array.isArray(z.schichten) && z.schichten.length ? z.schichten.some((x) => Number(x.tag) === tag) : Number(z.tag) === tag; };
/** La cloche repart en tâche de fond : on l'attend (borne 2 s), puis on lit. */
const glockenNach = async () => { for (let i = 0; i < 40; i++) { const g = await glocken(); if (g.some((n) => deckt(n, 2))) { await ruhe(); return glocken(); } await new Promise((r) => { setTimeout(r, 50); }); } return glocken(); };
const eintrag = () => (MEM["state:conf2"] || {})[wKey(TAG, NAME)] || null;
const antwort = async (schichtKey, status, grund, d, tag) => { setVerlaufAkteur(MA);
  await bestaetigungRepository.antwort({ tag: TAG, name: NAME, maId: "M1", schichtKey, status, grund, snap: snap(d), quelle: "app",
    baustelle: "BST-BANK-NORD", ziel: { weekTag: TAG, bi: 0, tag } }); await ruhe(); };

/** Le décor : semaine au magasin, plan envoyé (cloches posées), fiche ; mercredi confirmé, jeudi refusé (motif). */
async function decor({ refus = true } = {}) {
  setVerlaufAkteur(DISPO);
  await planungRepository.writeWeek(TAG, woche());
  MEM["app:stammdaten"] = { mitarbeiter: [{ id: "M1", name: NAME }] };
  MEM["state:wa"] = { [wKey(TAG, NAME)]: "2026-11-20T10:00:00.000Z" };
  for (const tag of [2, 3]) await notificationsRepository.sende(schichtZuweisungNotif("M1", "BST-BANK-NORD", { wi: 3, weekTag: TAG, block: 0, tag }));
  await ruhe();
  await antwort(MI, "bestaetigt", undefined, "2026-11-25", 2);
  if (refus) await antwort(DO, "abgelehnt", "Arzttermin", "2026-11-26", 3);
  else await antwort(DO, "bestaetigt", undefined, "2026-11-26", 3);
}
const reprendre = async () => { setVerlaufAkteur(DISPO); await bestaetigungRepository.zuruecknehmen(TAG, NAME, "falsche Woche"); await ruhe(); };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); setVerlaufAkteur(null); });

describe("NUIT 21.11 · n°181 — Bestätigung zurücknehmen : la confirmation part, le refus reste", () => {
  it("clé AN : mercredi confirmé est retiré, le refus de jeudi RESTE (statut, motif, heure)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await decor();
    const refusAvant = eintrag().schichten[DO];
    expect(refusAvant.st).toBe("abgelehnt");
    await reprendre();
    const e = eintrag();
    expect(e, "l'entrée de semaine reste : elle porte le refus").not.toBeNull();
    expect(e.schichten[MI], "la confirmation est retirée").toBeUndefined();
    expect(e.schichten[DO], "le refus reste, octet pour octet").toEqual(refusAvant);
    expect(Object.keys(e.schichten)).toEqual([DO]);
  });

  it("clé AN : la cloche « bitte bestätigen » revient pour mercredi seulement — jamais pour le jeudi refusé", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await decor();
    await reprendre();
    const g = await glockenNach();
    expect(g.some((n) => deckt(n, 2)), "mercredi est de nouveau « offen » : sa cloche revient").toBe(true);
    expect(g.some((n) => deckt(n, 3)), "jeudi reste refusé : aucune cloche").toBe(false);
  });

  it("clé AN : sans refus dans la semaine, l'entrée part entière (comme aujourd'hui)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await decor({ refus: false });
    await reprendre();
    expect(eintrag()).toBeNull();
  });

  it("clé AN : le motif reste exigé — sans motif, rien n'est retiré", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await decor();
    const vorher = JSON.stringify(eintrag());
    setVerlaufAkteur(DISPO);
    await expect(bestaetigungRepository.zuruecknehmen(TAG, NAME, " ")).rejects.toThrow("Grund ist Pflicht");
    expect(JSON.stringify(eintrag())).toBe(vorher);
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : l'entrée de semaine part entière, refus compris — l'app d'hier`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      await decor();
      await reprendre();
      expect(eintrag()).toBeNull();
    });
});
