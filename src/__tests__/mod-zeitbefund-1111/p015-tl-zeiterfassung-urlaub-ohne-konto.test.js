// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : le Teamleiter pose par la Zeiterfassung un Urlaub déjà « genehmigt » que le compte de congés ne décompte pas — à verdir par la correction dans src/modules/zeitbefund/components/Zeiterfassung.jsx (abwesenheitEintragen, l.623-650) ou src/modules/zeitbefund/repository.js (abwesenheitEintragen, l.550)
// ============================================================
//  PARCOURS 015 (11.11.2026) · Teamleiter · Abwesenheiten › Zeiterfassung — F4.
//
//  JOUÉ DANS L'APP (build local, monde de banc, 390×844) : Abwesenheiten ›
//  🕐 Zeiterfassung › « Abwesenheit über einen Zeitraum » › « Arvid Brachfeld;
//  Urlaub; 2026-11-23; 2026-11-24 » › « Abwesenheit eintragen ».
//  Obtenu : deux toasts — « Urlaubstage konnten NICHT vom Konto abgezogen
//  werden » puis « Abwesenheit eingetragen. » ; dans state:antraege un Urlaub
//  `genehmigt` (quelle buero) ; le Mitarbeiter reçoit « ✅ Urlaub /
//  Abwesenheit — vom Büro erfasst » ; son compte de congés n'a rien décompté.
//
//  DEUX PORTES, DEUX VÉRITÉS. Dans Anträge, le même Teamleiter ne peut PAS
//  accorder un Urlaub (darfEntscheiden exige `abwesenheit`, perdu le 24.10).
//  Dans la Zeiterfassung, la porte `zeitbefund` (qu'il a, roles.js l.1137)
//  pose l'Urlaub DÉJÀ genehmigt, puis la suite (`abwesenheitWirkung` →
//  `urlaubVerbuchen`) se heurte au domaine `urlaubkonto` qu'il n'a pas : le
//  congé existe, le solde ne bouge pas — le chiffre du compte est faux pour
//  le Mitarbeiter, la Verwaltung et la Lohnbuchhaltung.
//
//  CE QUE LE BANC MESURE : après le geste du Teamleiter, un Urlaub
//  `genehmigt` n'existe QUE si le compte l'a décompté (genommen = 2).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { abwesenheitWirkung } from "../../modules/abwesenheit/wirkung.js";

const MA = { id: "m1", name: "Pia Probe", setupOk: true };
const data = { stammdaten: { mitarbeiter: [MA], zuschlaege: { feiertage: [] } }, weeks: [] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setSchreibRechteAktuell(null);
  MEM[VERWALTUNG_KEY] = { urlaubKonto: { m1: { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 } } };
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

async function zeitraumEintragen(drole) {
  setVerlaufAkteur({ name: "Bank " + drole, rolle: drole, drole });
  const gesagt = [];
  const sage = (t, art) => gesagt.push([art || "ok", t]);
  let e;
  try {
    // Les mêmes appels, dans le même ordre, que Zeiterfassung.jsx l.641-648.
    e = await zeitbefundRepository.abwesenheitEintragen({ person: { name: MA.name }, maId: MA.id, art: "urlaub",
      von: "2026-11-23", bis: "2026-11-24", akteur: "Bank " + drole, rolle: drole, kanal: "lohn", clientRequestId: "p015-z1" });
    if (e && e.id) await abwesenheitWirkung({ vorher: null, nachher: e, data, antraege: [e], akteur: "Bank " + drole, sage, setMsgs: null, herkunft: "zeiterfassung" });
  } catch (err) { gesagt.push(["err", String(err && err.message)]); }
  const liste = await sGet("state:antraege", []);
  const genehmigt = liste.filter((a) => a && a.typ === "urlaub" && a.status === "genehmigt" && a.name === MA.name);
  return { genehmigt: genehmigt.length, genommen: MEM[VERWALTUNG_KEY].urlaubKonto.m1.genommen, gesagt };
}

describe("Parcours 015 · F4 — un Urlaub accordé est un Urlaub décompté", () => {
  it("① Teamleiter, Zeiterfassung : pas de congé « genehmigt » sans décompte du compte", async () => {
    const r = await zeitraumEintragen("teamleiter");
    // Soit le geste est refusé avant d'écrire (genehmigt = 0), soit le compte suit (genommen = 2).
    expect(r.genehmigt === 0 || r.genommen === 2, JSON.stringify(r)).toBe(true);
  });

  it("② témoin : la Lohnbuchhaltung, même geste — le congé ET le décompte", async () => {
    const r = await zeitraumEintragen("lohn");
    expect(r.genehmigt).toBe(1);
    expect(r.genommen).toBe(2);
  });
});
