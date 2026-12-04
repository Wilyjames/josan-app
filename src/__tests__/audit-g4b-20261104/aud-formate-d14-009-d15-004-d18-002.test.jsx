// ============================================================
//  AUDIT G4b · 04.11.2026 — formats (PROMPT §5.3).
//  AUD-D14-009 : période du projet en ISO (« 📆 2026-11-02 → 2026-11-06 »).
//  AUD-D15-004 : registre NK — date ISO et adresse e-mail du compte comme auteur.
//  AUD-D18-002 : Datencenter, colonne « Von » = adresse e-mail du compte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REG, NK_QK } from "../../lib/audit/nichtkonformitaeten.js";
import NkRegister from "../../modules/audit/components/NkRegister.jsx";
import { werWort } from "../../modules/datencenter/hausWorte.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("formats du lot G4b", () => {
  it("AUD-D14-009 · la période du projet s'écrit TT.MM.JJJJ", () => {
    const src = readFileSync(new URL("../../modules/projekte/components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/\{projekt\.zeitraum\.von \|\| "…"\}/);   // M12 04.12 : l'emoji 📆 devient l'icône au trait ; le format reste gardé
    expect(src).toMatch(/\{projekt\.zeitraum\.von \? berlinDatum\(projekt\.zeitraum\.von\)/);
  });
  it("AUD-D15-004 · registre : TT.MM.JJJJ, et le profil au lieu de l'adresse du compte", async () => {
    setVerlaufAkteur({ name: "p-rolle-einsatzleiter@josan-test.invalid", drole: "einsatzleiter" });
    const { nichtkonformitaet: n } = await REG.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-F", ziel: { art: "akte", id: "AKTE-F", bezeichnung: "AUDIT" },
      titel: "AUDIT Format", beschreibung: "x", jetzt: "2026-10-30T08:00:00.000Z" });
    await REG.massnahmeHinzufuegen({ id: n.id, art: "korrektur", text: "x", verantwortlich: "AUDIT V", frist: "2026-11-20", jetzt: "2026-10-30T09:00:00.000Z" });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(NK_QK, await REG.liste());
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(NkRegister, { drole: "qm" })));
    expect(html).not.toContain("@josan-test.invalid");
    expect(html).not.toMatch(/>2026-1[01]-\d\d</);
    expect(html).toContain("30.10.2026");
    expect(html).toContain("20.11.2026");
  });
  it("AUD-D18-002 · Datencenter « Von » : une adresse e-mail n'est pas un nom", () => {
    expect(werWort("p-rolle-fuhrpark@josan-test.invalid")).toBe("Konto");
    expect(werWort("Anna Beispiel")).toBe("Anna Beispiel");
  });
});
