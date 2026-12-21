// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — LA DEUXIÈME ATTRIBUTION DU MÊME VÉHICULE
//  AU MÊME MITARBEITER NE SONNAIT PAS, ET LE DEUXIÈME RETRAIT NON PLUS.
//
//  La cloche de l'attribution porte un id fixe (`fz-zuordnung:<fz>:<ma>`), celle
//  du retrait aussi (`fz-entzug:<fz>:<ma>`), et leur texte ne porte aucune date.
//  `notificationsRepository.sende` garde une réémission À L'IDENTIQUE telle
//  quelle, avec son âge et son « gelesen » (règle des Wächter). Un véhicule du
//  pool rendu puis redonné au même homme : même id, même texte → aucune cloche.
//  Il lit encore « ist dir nicht mehr zugeordnet » alors qu'il a la voiture, et
//  au retrait suivant il n'apprend rien : il reste comptable d'un véhicule qu'il
//  n'a plus (le motif même du commentaire de meldeZuordnung).
//  Le banc joue le backend KV réel (`_kvBackend`) : en démo le « gelesen » vit sur
//  l'objet et masque le défaut. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const WER = { art: "ma", id: "M1", name: "P-Bank-Ali" };
const ETAT = () => ({
  fahrzeuge: [{ id: "F-POOL", kennzeichen: "B-PL 1", name: "Pool-Caddy", typ: "auto", status: "verfuegbar", mitarbeiterId: null, tuevBis: "2030-01-01" }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { M1: { nummer: "BANK-1", klasse: "B", gueltigBis: "2031-01-01", geprueftAm: "2026-11-01", geprueftVon: "Bank" } },
  dokumente: [], fahrzeugAnfragen: [], protokolle: [],
});
const geben = () => fuhrparkRepository.zuordnen({ fahrzeugId: "F-POOL", mitarbeiterId: "M1", mitarbeiterName: "P-Bank-Ali", akteur: "Fuhrpark-Bank" });
const nehmen = () => fuhrparkRepository.zuordnen({ fahrzeugId: "F-POOL", mitarbeiterId: null, akteur: "Fuhrpark-Bank" });
const glocken = async () => (await _kvBackend.list(WER)).filter((n) => /^fz-(zuordnung|entzug):/.test(String(n.id)));
const ungelesen = async (typ) => (await glocken()).filter((n) => n.typ === typ && !n.gelesen_am);
const juengste = async () => (await glocken()).slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0].typ;
const pause = () => new Promise((r) => { setTimeout(r, 5); });   // deux actes ne tombent pas dans la même milliseconde
const allesLesen = async () => { for (const n of await glocken()) await _kvBackend.markGelesen(WER, n.id); };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();   // le chemin KV : celui qui tourne en production (le « gelesen » vit dans un sidecar)
  setVerlaufAkteur({ name: "Fuhrpark-Bank", rolle: "fuhrpark", drole: "fuhrpark" });
  await sSet(FUHRPARK_KEY, ETAT());
});

describe("NUIT 21.11 · Fuhrpark — une attribution répétée sonne de nouveau", () => {
  it("témoin : la première attribution et le premier retrait sonnent", async () => {
    await geben();
    expect(await ungelesen("fahrzeug_zugeordnet")).toHaveLength(1);
    await allesLesen();
    await nehmen();
    expect(await ungelesen("fahrzeug_entzogen")).toHaveLength(1);
  });
  it("le véhicule redonné au même Mitarbeiter : une cloche NON LUE, la plus récente", async () => {
    await geben(); await allesLesen();
    await nehmen(); await allesLesen(); await pause();
    await geben();
    expect(await ungelesen("fahrzeug_zugeordnet")).toHaveLength(1);
    expect(await juengste()).toBe("fahrzeug_zugeordnet");   // la dernière cloche dit l'état vrai
  });
  it("le deuxième retrait : une cloche NON LUE, la plus récente", async () => {
    await geben(); await allesLesen();
    await nehmen(); await allesLesen();
    await geben(); await allesLesen(); await pause();
    await nehmen();
    expect(await ungelesen("fahrzeug_entzogen")).toHaveLength(1);
    expect(await juengste()).toBe("fahrzeug_entzogen");
  });
});
