// ============================================================
//  R3.3 · 27.10.2026 — Inhaber-Entscheid (Etappe 2, Punkt 3): „Wirksamkeit
//  prüfen“ erst, wenn ALLE Maßnahmen erledigt gemeldet sind.
//
//  Der Knopf im Register wartete schon darauf. Die Warteschlange
//  (`nk_wirksamkeit_offen`), der Filter „Wirksamkeit offen“ und die Tür
//  `wirksamkeitPruefen` begnügten sich mit EINER gemeldeten Korrektur: der QM
//  wurde zum Prüfen gerufen und hatte keinen Knopf.
//  Beispiel: Korrektur M01 gemeldet, Vorbeugung M02 noch offen.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import {
  nichtkonformitaetenRepository as NK, NK_QK, nkOffeneSchritte,
} from "../nichtkonformitaeten.js";
import NkRegister from "../../../modules/audit/components/NkRegister.jsx";

const T = (d) => `2026-10-${String(d).padStart(2, "0")}T08:00:00.000Z`;

async function dossier() {
  setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
  const { nichtkonformitaet: n } = await NK.erfassen({ herkunft: "kontrolle", titel: "Absperrung fehlte",
    ziel: { art: "baustelle", id: "Musterstadt Hbf", bezeichnung: "Musterstadt Hbf" }, jetzt: T(1) });
  setVerlaufAkteur({ name: "Theo Muster", drole: "einsatzleiter" });
  const m1 = await NK.massnahmeHinzufuegen({ id: n.id, art: "korrektur", text: "Absperren",
    verantwortlich: "Theo Muster", frist: "2026-12-10", jetzt: T(2) });
  const m2 = await NK.massnahmeHinzufuegen({ id: n.id, art: "vorbeugung", text: "Unterweisung",
    verantwortlich: "Theo Muster", frist: "2026-12-20", jetzt: T(2), clientRequestId: "zweite" });
  await NK.korrekturMelden({ id: n.id, massnahmeId: m1.massnahme.id, jetzt: T(3) });
  return { id: n.id, m2: m2.massnahme.id };
}

const filterZahl = (html, code) => {
  const i = html.indexOf(`data-anker="nk.filter.${code}"`);
  const m = /<span class="nk-f-z">(\d+)<\/span>/.exec(html.slice(i));
  return m ? Number(m[1]) : null;
};
const rendre = (daten) => {
  const qc = new QueryClient();
  qc.setQueryData(NK_QK, daten);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(NkRegister, { drole: "qm", person: { name: "Gerda Muster" } })));
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("R3.3 · Wirksamkeit erst, wenn alle Maßnahmen zu sind", () => {
  it("eine Maßnahme offen: keine Warteschlange, kein Filter, die Tür lehnt ab", async () => {
    const { id } = await dossier();
    const alle = await NK.liste();
    expect(nkOffeneSchritte(alle, { jetzt: T(4) }).wirksamkeitOffen).toEqual([]);
    expect(filterZahl(rendre(alle), "wirksamkeit")).toBe(0);
    setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
    const r = await NK.wirksamkeitPruefen({ id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
    expect(r.refus && r.refus.code).toBe("massnahme_offen");
  });

  it("alle gemeldet: Warteschlange, Filter und Tür sind sich einig", async () => {
    const { id, m2 } = await dossier();
    await NK.korrekturMelden({ id, massnahmeId: m2, jetzt: T(5) });
    const alle = await NK.liste();
    expect(nkOffeneSchritte(alle, { jetzt: T(6) }).wirksamkeitOffen.map((x) => x.id)).toEqual([id]);
    expect(filterZahl(rendre(alle), "wirksamkeit")).toBe(1);
    setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
    const r = await NK.wirksamkeitPruefen({ id, wirksam: true, nachweis: "Foto", jetzt: T(6) });
    expect(r.refus).toBeUndefined();
  });
});
