// ============================================================
//  AUDIT G4b · 04.11.2026 — QM, la clôture d'un écart.
//  AUD-D15-002 (S2) : un dossier se fermait malgré « Sofortmaßnahme fehlt » et
//    « Ursachenanalyse unvollständig » : `schliessen` ne lisait que la
//    Wirksamkeit. R13 (concept DB, en-tête de nichtkonformitaeten.js) : les six
//    étapes. Attendu : refus `schritte_offen` qui nomme les étapes ; une
//    Ausnahme motivée ferme et se trace ; un dossier complet ferme sans elle.
//  AUD-D15-001 (S2) : « Wirksamkeit prüfen » manquait sans un mot tant qu'une
//    Korrektur (automatique, portée par un autre) était « Offen ». La règle
//    (Inhaber 27.10, R3.3 : toutes les mesures d'abord) reste ; l'écran dit
//    pourquoi et QUI doit agir. MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REG, NK_QK } from "../../lib/audit/nichtkonformitaeten.js";
import NkRegister from "../../modules/audit/components/NkRegister.jsx";

const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const T = (h) => `2026-10-0${h}T08:00:00.000Z`;
const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  sitzung("Gerda Muster", "chefin");
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function bisWirksam({ sofort = false, warum = 2 } = {}) {
  const { nichtkonformitaet: n } = await REG.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-AUD", ziel: ZIEL,
    titel: "AUDIT Bake fehlt", beschreibung: "1 Bake fehlt", jetzt: T(1) });
  await REG.bewerten({ id: n.id, schwere: "mittel", wesentlich: false, jetzt: T(2) });
  if (sofort) await REG.sofortmassnahme({ id: n.id, text: "Bake nachgestellt", jetzt: T(2) });
  await REG.ursacheFesthalten({ id: n.id, warum: Array.from({ length: warum }, (_, i) => "Warum " + (i + 1)), ergebnis: "Aufbaukontrolle fehlt", jetzt: T(2) });
  const m = await REG.massnahmeHinzufuegen({ id: n.id, art: "korrektur", text: "Checkliste abhaken", verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(3) });
  await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, text: "erledigt", jetzt: T(4) });
  await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(5) });
  return n.id;
}

describe("AUD-D15-002 · la clôture attend les six étapes, ou une Ausnahme motivée", () => {
  it("Wirksamkeit bestätigt mais ni Sofortmaßnahme ni cinq Warum → refus schritte_offen, nommé", async () => {
    const id = await bisWirksam();
    const r = await REG.schliessen({ id, text: "erledigt", jetzt: T(6) });
    expect(r.refus, "le dossier s'est fermé sans Sofortmaßnahme ni Ursachen").toBeTruthy();
    expect(r.refus.code).toBe("schritte_offen");
    expect(r.refus.fehlt).toEqual(["sofortmassnahme", "ursache_unvollstaendig"]);
  });
  it("avec une Ausnahme motivée : fermé, l'Ausnahme est dans le dossier", async () => {
    const id = await bisWirksam();
    const r = await REG.schliessen({ id, text: "erledigt", ausnahme: "Sofortmaßnahme vor Ort nicht nötig", jetzt: T(6) });
    expect(r.refus, r.refus && r.refus.text).toBeFalsy();
    expect(r.nichtkonformitaet.status).toBe("geschlossen");
    expect(r.nichtkonformitaet.abschluss.ausnahme).toEqual({ fehlt: ["sofortmassnahme", "ursache_unvollstaendig"], grund: "Sofortmaßnahme vor Ort nicht nötig" });
  });
  it("dossier complet : fermé sans Ausnahme", async () => {
    const id = await bisWirksam({ sofort: true, warum: 5 });
    const r = await REG.schliessen({ id, text: "erledigt", jetzt: T(6) });
    expect(r.refus, r.refus && r.refus.text).toBeFalsy();
    expect(r.nichtkonformitaet.abschluss.ausnahme).toBeUndefined();
  });
});

describe("AUD-D15-001 · l'écran dit pourquoi « Wirksamkeit prüfen » manque, et qui doit agir", () => {
  it("une Korrektur encore offen : le mot et le nom du Verantwortlich", async () => {
    const { nichtkonformitaet: n } = await REG.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-AUD2", ziel: ZIEL,
      titel: "AUDIT Absperrung", beschreibung: "x", jetzt: T(1) });
    await REG.massnahmeHinzufuegen({ id: n.id, art: "korrektur", text: "Bake nachstellen", verantwortlich: "Ali Muster", frist: "2026-10-10", jetzt: T(2) });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(NK_QK, await REG.liste());
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(NkRegister, { drole: "qm" })));
    expect(html).not.toContain("nk.geste.wirksamkeit\"");
    expect(html, "le bouton manque sans un mot").toContain("nk.wirksamkeit-wartet");
    expect(html).toMatch(/Wirksamkeit prüfbar, sobald alle Maßnahmen erledigt gemeldet sind[^<]*offen bei:[^<]*Ali Muster/);
  });
});
