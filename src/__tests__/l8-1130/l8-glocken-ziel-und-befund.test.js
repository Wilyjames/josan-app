// ============================================================
//  M3 · nuit 30.11.2026 — lot L8 (C49 cohérence cloche ↔ panneau, C53, C54).
//
//  Trois défauts mesurés en prod (agrégat des cloches des 120 derniers jours,
//  par profil destinataire / typ / vue cible, comparé au menu du profil) :
//   ① `ln_abgelehnt_eskalation` → einsatzleiter / projektmanager avec
//      ziel « ln », absent de leur menu : clic replié sur la Monatsübersicht ;
//   ② `verlauf_richtiggestellt` → la boîte du rôle corrigé (einsatzleiter,
//      lohn…) avec ziel « verlauf », absent de son menu : même repli ;
//   ③ C54 : la clôture d'un Befund ne sonne pas chez son porteur (les deux
//      autres sorties, zurückgenommen / wieder offen, y sonnent) — sous
//      l'interrupteur AUS statistik:befund_abschluss_besitzer_1130.
//  Monde inventé, aucune donnée personnelle (les acteurs sont des profils).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, logEreignis } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { ansichtenVon } from "../../lib/roles.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { zielErreichbar } from "../../modules/notifications/logic.js";
import { lnAblehnungEskalieren } from "../../modules/ln/managementRepository.js";
import { verlaufRepository } from "../../modules/verlauf/repository.js";
import { befundRepository, _befundGlockenRuhe } from "../../modules/statistik/befunde.js";

let gesendet;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  gesendet = [];
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); _resetDemo(); });

const spion = () => vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return n; });
/** Le clic ouvre-t-il un écran du menu du destinataire (sans repli) ? */
const offen = (n) => { const d = String(n.an).slice(6); return !n.ziel || !n.ziel.view || ansichtenVon(d).includes(n.ziel.view); };

describe("① LN abgelehnt — la cible suit le menu de qui reçoit", () => {
  it("einsatzleiter et projektmanager reçoivent une cible de LEUR menu (jamais un repli)", async () => {
    spion();
    await lnAblehnungEskalieren({ key: "01.06-07.06.26|0|2", baustelle: "BAU-TEST", motiv: "Stunden fehlen", datum: "2026-06-03" });
    const esk = gesendet.filter((n) => n.typ === "ln_abgelehnt_eskalation");
    expect(esk.map((n) => n.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:projektmanager"]);
    for (const n of esk) expect(offen(n), `${n.an} → ${n.ziel && n.ziel.view}`).toBe(true);
    expect(esk.find((n) => n.an === "dispo:einsatzleiter").ziel).toEqual({ view: "todos" });
    expect(esk.find((n) => n.an === "dispo:projektmanager").ziel).toEqual({ view: "projekte" });
  });
});

describe("② Verlauf richtiggestellt — la boîte sans menu « verlauf » n'a pas de clic mort", () => {
  it("la boîte du rôle corrigé : pas de cible hors menu ; l'Administrator garde « verlauf »", async () => {
    setVerlaufAkteur({ name: "Admin", rolle: "master" });
    const orig = await logEreignis({ domaene: "durchfuehrung", aktion: "ist_akzeptiert", akteur: "EL-1", rolle: "einsatzleiter",
      grund: "Test", vorher: "13:00–20:00", nachher: "akzeptiert", ref: { datum: "2026-06-03", baustelle: "BAU-TEST" } });
    spion();
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "Akteur falsch", richtig: "akteur=EL-2" });
    expect(r.glocken).toBe(2);
    const gl = gesendet.filter((n) => n.typ === "verlauf_richtiggestellt");
    expect(gl.map((n) => n.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:master"]);
    for (const n of gl) expect(offen(n), `${n.an} → ${n.ziel && n.ziel.view}`).toBe(true);
    expect(gl.find((n) => n.an === "dispo:master").ziel).toEqual({ view: "verlauf" });
    const el = gl.find((n) => n.an === "dispo:einsatzleiter");
    expect(el.ziel).toBeUndefined();
    expect(zielErreichbar(el, { art: "dispo", drole: "einsatzleiter" })).toBe(true);
  });
});

const BEFUND = {
  baustelle: "BAU-TEST", titel: "Doppelte Position", beschreibung: "Erfundene Welt.",
  besitzerRolle: "verwaltung", frist: "2026-10-10",
  nachweis: "Eine der beiden Positionen ist storniert.", betrag: 100, vorherWert: -500,
  monat: "2026-09", belege: [{ art: "kostenposition", id: "KP-A" }, { art: "kostenposition", id: "KP-B" }],
};
async function befundSchliessen() {
  setVerlaufAkteur({ name: "Stat", rolle: "Statistiker", drole: "statistiker" });
  const b = await befundRepository.befundAnlegen(BEFUND, "statistiker");
  spion();
  await befundRepository.befundAbschliessen({ id: b.id, nachherWert: 0, grund: "Korrektur nachgewiesen", akteur: "statistiker" });
  await _befundGlockenRuhe();
  return gesendet.filter((n) => n.typ === "statistik_befund" && /abgeschlossen/.test(n.titel)).map((n) => n.an).sort();
}

describe("③ C54 — la clôture d'un Befund chez son porteur", () => {
  it("AUS (absent) : la liste d'avant, mot pour mot (statistiker, chefin)", async () => {
    _readFromFuerBank({});
    expect(await befundSchliessen()).toEqual(["dispo:chefin", "dispo:statistiker"]);
  });
  it("AN : le porteur (verwaltung) apprend aussi la clôture, une seule fois", async () => {
    _readFromFuerBank({ "statistik:befund_abschluss_besitzer_1130": "an" });
    expect(await befundSchliessen()).toEqual(["dispo:chefin", "dispo:statistiker", "dispo:verwaltung"]);
  });
});
