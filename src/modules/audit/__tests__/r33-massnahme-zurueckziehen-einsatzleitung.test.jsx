// ============================================================
//  R3.3 QM/Audit — die Einsatzleitung legt eine Maßnahme an, kann sie aber
//  nicht zurückziehen.
//
//  Die Einsatzleitung hat `nichtkonformitaet_massnahme` (Maßnahme erfassen,
//  zurückziehen, erledigt melden), aber NICHT `nichtkonformitaet`. Die Tür
//  des Registers (`massnahmeZurueckziehen`) prüft `nichtkonformitaet_massnahme`
//  und lässt sie durch; der Knopf „Zurückziehen“ am Schirm fragte aber
//  `nichtkonformitaet` — er war für sie gesperrt. Eine falsch angelegte
//  Maßnahme blieb mit Verantwortlichem und Frist stehen.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import {
  nichtkonformitaetenRepository as REGISTER, NK_QK,
} from "../../../lib/audit/nichtkonformitaeten.js";
import NkRegister from "../components/NkRegister.jsx";

const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };

const rendre = (props, daten) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(NK_QK, daten);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: qc }, createElement(NkRegister, props)));
};

/** Der Knopf mit diesem Anker, als HTML-Schnipsel. */
const knopf = (html, anker) => {
  const m = html.match(new RegExp(`<button[^>]*data-anker="${anker.replace(/\./g, "\\.")}"[^>]*>`));
  return m ? m[0] : null;
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("R3.3 · Einsatzleitung zieht ihre Maßnahme zurück", () => {
  it("die Tür lässt die Einsatzleitung durch, und der Knopf ist für sie offen", async () => {
    setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
    const e = await REGISTER.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-1", ziel: ZIEL,
      titel: "GSM-R-Gerät fehlte", jetzt: "2026-10-01T08:00:00.000Z" });
    const id = e.nichtkonformitaet.id;

    setVerlaufAkteur({ name: "Theo Muster", drole: "einsatzleiter" });
    const m = await REGISTER.massnahmeHinzufuegen({ id, art: "korrektur", text: "Gerät nachliefern",
      verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: "2026-10-02T08:00:00.000Z" });
    expect(m.refus, "Prämisse: die Einsatzleitung darf Maßnahmen anlegen").toBeUndefined();

    const html = rendre({ drole: "einsatzleiter", person: { name: "Theo Muster" } }, await REGISTER.liste());
    const k = knopf(html, "nk.geste.zuruecknehmen");
    expect(k, "der Knopf steht am Dossier").toBeTruthy();
    expect(k, "der Knopf ist für die Einsatzleitung offen").not.toMatch(/disabled/);

    const r = await REGISTER.massnahmeZurueckziehen({ id, massnahmeId: m.massnahme.id,
      grund: "Falsche Baustelle", jetzt: "2026-10-03T08:00:00.000Z" });
    expect(r.refus, "die Tür nimmt den Rückzug an").toBeUndefined();
  });

  it("ein Profil ohne Maßnahmen-Recht bleibt gesperrt", async () => {
    setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
    const e = await REGISTER.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-2", ziel: ZIEL,
      titel: "Absperrung fehlte", jetzt: "2026-10-01T08:00:00.000Z" });
    await REGISTER.massnahmeHinzufuegen({ id: e.nichtkonformitaet.id, art: "korrektur",
      text: "Absperrung stellen", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    // Ein Profil mit `nichtkonformitaet` aber OHNE `_massnahme` (Überschreibung):
    // die Tür würde es abweisen, also darf der Knopf es nicht anbieten.
    const rechte = { nichtkonformitaet: ["qm"], nichtkonformitaet_massnahme: ["chefin"] };
    const html = rendre({ drole: "qm", person: { name: "Gerda Muster" }, schreibRechte: rechte },
      await REGISTER.liste());
    expect(knopf(html, "nk.geste.zuruecknehmen")).toMatch(/disabled/);
  });
});
