// ============================================================
//  06.11.2026 · K3/fn-retours (1/2) — L'ÉCRAN DU RETOUR ARRIÈRE DE LA
//  LIBÉRATION DE PAIE PAR LOT (`lohnSammelRepository.sammelZuruecknehmen`).
//
//  Avant : la porte (FEHLER 70) n'avait aucun appelant — atteignable par aucun
//  bouton. Ce banc tient :
//   ① ATTEIGNABLE : LohnBereich monte `SammelRuecknahmeKnopf` (ancre
//     `lohn.sammelruecknahme`) à côté de la libération par lot.
//   ② INTERRUPTEUR ÉTEINT (défaut) : le bouton n'existe pas ; allumé : il existe.
//   ③ DROIT : sans le droit `lohn`, ou mois clos : pas de bouton.
//   ④ DEUX ÉTAPES : refuser la question ou ne pas donner de motif = rien écrit ;
//     « Ja, zurücknehmen » + motif = la porte écrit (Verlauf compris).
//   ⑤ LE SERVEUR JUGE AUSSI : rôle sans droit -> refus nommé dans le toast ;
//     mois clos entre-temps -> chaque homme nommé avec sa phrase, rien écrit.
//   ⑥ `schalter:` n'est jamais passé par l'écran.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { LOHN_FREIGABE_KEY, lohnRepository } from "../repository.js";

const H = vi.hoisted(() => ({ an: false, antworten: [], gefragt: [] }));

vi.mock("react", async (orig) => ({ ...(await orig()), useState: (v) => [v, () => {}] }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (d) => H.an && d === "lohn:sammelruecknahme" }));
vi.mock("../../../lib/frage.js", () => ({
  frage: async (o) => { H.gefragt.push(o); return H.antworten.shift(); } }));
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, sendeAlle: async (l) => l, zurueckziehen: async () => {} } };
});

import SammelRuecknahmeKnopf from "../components/SammelRuecknahmeKnopf.jsx";

const MONAT = "2026-09";
const zeilen = [{ name: "RN-MA 01" }, { name: "RN-MA 02" }];
const maIdVon = (n) => "ma-rn-" + Number(n.slice(-2));
const FREI = { [`${MONAT}|ma-rn-1`]: { status: "freigegeben" }, [`${MONAT}|ma-rn-2`]: { status: "freigegeben" } };

const baum = (props = {}) => SammelRuecknahmeKnopf({ monat: MONAT, zeilen, freigaben: FREI, darf: true,
  drole: "lohn", maIdVon, toast: (t, a) => H.toasts.push([t, a]), monatZu: false, ...props });
const knopfVon = (el) => (el && el.props.children && el.props.children.props) || null;

async function freigeben() {
  for (const i of [1, 2]) await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: "ma-rn-" + i,
    name: "RN-MA 0" + i, akteur: "RN-LOHN", drole: "lohn" });
}
const karte = () => sGet(LOHN_FREIGABE_KEY, {});

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  queryClient.clear(); setActiveLang("de");
  H.an = true; H.antworten = []; H.gefragt = []; H.toasts = [];
});

describe("① atteignable", () => {
  it("LohnBereich monte le bouton, avec son ancre", () => {
    const b = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    expect(b).toContain("<SammelRuecknahmeKnopf");
    expect(readFileSync("src/modules/lohn/components/SammelRuecknahmeKnopf.jsx", "utf8"))
      .toContain('data-anker="lohn.sammelruecknahme"');
  });
});

describe("② l'interrupteur `lohn:sammelruecknahme` (défaut éteint)", () => {
  it("éteint : le bouton n'existe pas", () => { H.an = false; expect(baum()).toBeNull(); });
  it("allumé : le bouton existe, ancre et nombre", () => {
    const p = knopfVon(baum());
    expect(p["data-anker"]).toBe("lohn.sammelruecknahme");
    expect(p.children.join("")).toContain("(2)");
    expect(baum()).not.toBeNull();   // il PEINT : interrupteur allumé + des Freigaben
  });
});

describe("③ droit et mois clos", () => {
  it("sans le droit : pas de bouton ; mois clos : pas de bouton ; rien de freigegeben : pas de bouton", () => {
    expect(baum({ darf: false })).toBeNull();
    expect(baum({ monatZu: true })).toBeNull();
    expect(baum({ freigaben: {} })).toBeNull();
  });
});

describe("④ deux étapes avant l'écriture", () => {
  it("la question refusée : rien écrit, une seule question posée", async () => {
    await freigeben(); const vor = await karte();
    H.antworten = [false];
    await knopfVon(baum()).onClick();
    expect(H.gefragt).toHaveLength(1);
    expect(await karte()).toEqual(vor);
  });
  it("oui puis pas de motif : rien écrit", async () => {
    await freigeben(); const vor = await karte();
    H.antworten = [true, { ok: true, text: "  " }];
    await knopfVon(baum()).onClick();
    expect(await karte()).toEqual(vor);
    expect((await verlaufListe()).filter((e) => e.aktion === "lohn_freigabe_zurueckgenommen")).toEqual([]);
  });
  it("oui, puis « Ja, zurücknehmen » avec motif : la porte écrit, le Verlauf porte le motif", async () => {
    await freigeben();
    H.antworten = [true, { ok: true, text: "Monat neu gerechnet" }];
    await knopfVon(baum()).onClick();
    expect(H.gefragt).toHaveLength(2);
    expect(H.gefragt[1].okLabel).toBe("Ja, zurücknehmen");
    expect(H.gefragt[1].eingabe.pflicht).toBe(true);
    const k = await karte();
    expect(k[`${MONAT}|ma-rn-1`].status).toBe("zurückgenommen");
    expect(k[`${MONAT}|ma-rn-2`].freigabeZurueckGrund).toBe("Monat neu gerechnet");
    const v = (await verlaufListe()).filter((e) => e.aktion === "lohn_freigabe_zurueckgenommen");
    expect(v).toHaveLength(2);
    expect(H.toasts[0][0]).toContain("2 Freigaben zurückgenommen");
  });
});

describe("⑤ le serveur juge aussi — refus nommés, jamais d'écran blanc", () => {
  it("rôle sans droit (la porte refuse) : le refus est nommé dans le toast, rien écrit", async () => {
    await freigeben(); const vor = await karte();
    H.antworten = [true, { ok: true, text: "Grund" }];
    await expect(knopfVon(baum({ drole: "fuhrpark" })).onClick()).resolves.toBeUndefined();
    expect(await karte()).toEqual(vor);
    expect(H.toasts).toHaveLength(1);
    expect(H.toasts[0][1]).toBe("err");
    expect(H.toasts[0][0]).toMatch(/^Nur .*(Lohn|dürfen|darf)/is);
  });
  it("mois clos depuis le rendu : chaque homme nommé avec sa phrase, rien écrit", async () => {
    await freigeben(); const vor = await karte();
    await sSet(ABSCHLUSS_KEY, { [MONAT]: { monat: MONAT, status: "geschlossen", geschlossenAm: "2026-10-01T00:00:00.000Z" } });
    H.antworten = [true, { ok: true, text: "Grund" }];
    await knopfVon(baum()).onClick();
    expect(await karte()).toEqual(vor);
    const [text, art] = H.toasts[0];
    expect(art).toBe("err");
    expect(text).toContain("RN-MA 01"); expect(text).toContain("RN-MA 02");
    expect(text).toContain("geschlossen");
    expect(text).toContain("0 Freigaben zurückgenommen");
  });
});

describe("⑥ l'écran ne passe jamais `schalter:`", () => {
  it("la source du bouton n'a pas de `schalter:`", () => {
    const s = readFileSync("src/modules/lohn/components/SammelRuecknahmeKnopf.jsx", "utf8")
      .split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(s).not.toMatch(/\bschalter\s*:/);
  });
});
