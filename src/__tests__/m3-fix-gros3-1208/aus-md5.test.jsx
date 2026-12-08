// ============================================================
//  M3 · 08.12.2026 — gros-3 : l'interrupteur projekte:fix_gros3_1208 ÉTEINT rend les écrans d'avant, octet pour octet.
//  Ce banc n'importe RIEN du correctif : il tourne tel quel sur la base (b27562e58a) et sur la branche ; les
//  empreintes md5 doivent être égales (la base les écrit dans GROS3_MD5_AUS, la branche les compare).
//  Écrans rendus : NkRegister (un dossier, deux homonymes dans l'annuaire), Audit-Parcours (pas 5 et 6),
//  ProjekteBereich (la liste). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { createHash } from "node:crypto";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REGISTER, NK_QK } from "../../lib/audit/nichtkonformitaeten.js";
import { AUDIT_MAPPE_QK, mappeNormalisieren } from "../../data/repositories/auditMappe.js";
import { PROJEKTE_QK } from "../../modules/projekte/repository.js";
import NkRegister from "../../modules/audit/components/NkRegister.jsx";
import AuditMappe from "../../modules/audit/components/AuditMappe.jsx";
import ProjekteBereich from "../../modules/projekte/components/ProjekteBereich.jsx";

const md5 = (s) => createHash("md5").update(s).digest("hex");
const MAS = [{ id: "M-1", name: "Anna Beispiel" }, { id: "M-2", name: "Doppel Name" }, { id: "M-3", name: "Doppel Name" }];
const MAPPE = mappeNormalisieren({
  id: "AM-20261008-0001", titel: "Audit (Bank)", version: 3,
  versionen: [{ version: 1, am: "2026-10-08T08:00:00.000Z", von: "Theo Muster", geste: "angelegt" }],
  rahmen: { art: "auftraggeber", anforderungen: ["V4"] },
  auswahl: { zeitraum: { von: "2026-09-01", bis: "2026-10-07" }, kunde: "InfraGo", stichprobe: null, graine: null },
  umfang: { kunde: "InfraGo", graine: null, ausWievielen: 1 },
  baustellen: [{ aNummer: "A-431", name: "Musterstadt Hbf" }],
});
const PROJEKTE = [{ id: "p1", titel: "Musterstadt Hbf", kunde: "InfraGo", anrs: ["A-431"], zeitraum: { von: "2026-09-01", bis: "2026-09-30" } }];
const QUELLEN = { weeks: null, wochenFehlend: 0, lnState: null, durchfuehrung: null, elkontrolle: null, nks: null, qualis: null, dokumente: null };

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); _readFromFuerBank({}); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); _readFromFuerBank(null); });

async function bilder() {
  setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
  const e = await REGISTER.erfassen({ herkunft: "kontrolle", herkunftRef: "K-1", ziel: { art: "baustelle", id: "Musterstadt Hbf", bezeichnung: "Musterstadt Hbf" },
    titel: "Absperrung fehlte", jetzt: "2026-10-01T08:00:00.000Z" });
  await REGISTER.massnahmeHinzufuegen({ id: e.nichtkonformitaet.id, art: "korrektur", text: "Absperrung stellen", verantwortlich: "Doppel Name", frist: "2026-10-10", jetzt: "2026-10-02T08:00:00.000Z" });
  const liste = await REGISTER.liste();
  const qc1 = new QueryClient({ defaultOptions: { queries: { retry: false } } }); qc1.setQueryData(NK_QK, liste);
  const nk = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc1 },
    createElement(NkRegister, { drole: "qm", person: { name: "Gerda Muster" }, mitarbeiter: MAS, baustellen: [{ id: "Musterstadt Hbf", name: "Musterstadt Hbf" }] })));
  const parcours = (schritt) => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(AUDIT_MAPPE_QK, [MAPPE]); qc.setQueryData(["projekte"], PROJEKTE); qc.setQueryData(["audit", "mappe-quellen"], QUELLEN); qc.setQueryData(NK_QK, []);
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(AuditMappe, { drole: "qm", heute: "2026-10-08", parcours: true, anfangsSchritt: schritt, mitarbeiter: MAS })));
  };
  const qc3 = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc3.setQueryData(PROJEKTE_QK, { projekte: [{ id: "p1", titel: "Musterstadt Hbf", kunde: "InfraGo", pnr: "P-1", budget: { gesamt: 1000 }, baustellen: [], anrs: ["A-431"] }], nachtraege: [], kataloge: {} });
  const pj = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc3 }, createElement(ProjekteBereich, { data: { weeks: [] }, drole: "master", toast: () => {} })));
  return { nkRegister: nk, parcours5: parcours(5), parcours6: parcours(6), projekte: pj };
}

describe("gros-3 · AUS = l'app d'avant (md5)", () => {
  it("les quatre rendus ont l'empreinte de la base", async () => {
    const b = await bilder();
    const sum = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, md5(v)]));
    for (const v of Object.values(b)) expect(v.length).toBeGreaterThan(200);
    console.log("[gros3-md5]", process.env.TZ || "(TZ ?)", JSON.stringify(sum));
    const datei = process.env.GROS3_MD5_AUS;
    if (datei && process.env.GROS3_MD5_SCHREIBEN === "1") writeFileSync(datei, JSON.stringify(sum));
    else if (datei && existsSync(datei)) expect(sum).toEqual(JSON.parse(readFileSync(datei, "utf8")));
  });
});
