// ============================================================
//  Audit métier 10.11.2026 · baustelle-ln M4 — le Nachtrag « genehmigt — abrechenbar » n'avait aucun chemin vers
//  la facture : le LN ne lisait aucun Nachtrag, et « abgerechnet » ne demandait aucune Rechnungs-Nr.
//  Désormais : ① « abgerechnet » exige la Rechnungs-Nr. (commande ET porte), elle est gardée sur le Nachtrag ;
//  ② le LN-Management a sa liste « Nachträge abrechenbar » et sa porte `nachtragAbrechnen` (droit `ln`, un seul pas) ;
//  ③ l'écran Projekte demande la Nr. au pas « abgerechnet ». ROUGE sur b3166c1009, VERT après.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { projekteRepository } from "../repository.js";
import { nachtragEinreichen } from "../../../lib/befehle.metier.js";
import NachtraegeAbrechenbar from "../../ln/components/NachtraegeAbrechenbar.jsx";
import { abrechenbareNachtraege } from "../../ln/nachtraegeAbrechenbar.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function genehmigter() {
  const n = await projekteRepository.nachtragErfassen({ projektId: "P1", betreff: "Mehrstunden", betrag: 500 }, "PM");
  await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
  await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
  return projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "ok", { istGf: true });
}

describe("audit 10.11 ln M4 — du Nachtrag accordé à la facture", () => {
  it("① « abgerechnet » sans Rechnungs-Nr. : refusé par la commande et par la porte ; avec : gardée", async () => {
    const g = await genehmigter();
    await expect(nachtragEinreichen({ nachtrag: g, status: "abgerechnet", akteur: "PM", drole: "projektmanager", notiz: "" })).rejects.toThrow(/Rechnungs-Nr/);
    await expect(projekteRepository.nachtragStatus(g.id, "abgerechnet", "PM")).rejects.toThrow(/Rechnungs-Nr/);
    const a = await projekteRepository.nachtragStatus(g.id, "abgerechnet", "PM", "", { rechnungNr: "26031" });
    expect(a).toMatchObject({ status: "abgerechnet", rechnungNr: "26031" });
  });

  it("② le LN-Management abrechnet (droit ln) ; un profil sans `ln` est refusé ; un seul pas, depuis genehmigt", async () => {
    const g = await genehmigter();
    setVerlaufAkteur({ name: "Test Disposition", drole: "einsatzleiter" });
    await expect(projekteRepository.nachtragAbrechnen(g.id, "26031", "X")).rejects.toThrow(/Berechtigung/);
    setVerlaufAkteur({ name: "Test LN", drole: "lnb" });
    await expect(projekteRepository.nachtragAbrechnen(g.id, "", "LN")).rejects.toThrow(/Rechnungs-Nr/);
    // le LN n'a toujours pas le reste du circuit
    await expect(projekteRepository.nachtragStatus(g.id, "abgerechnet", "LN", "", { rechnungNr: "1" })).rejects.toThrow(/Berechtigung/);
    const a = await projekteRepository.nachtragAbrechnen(g.id, "26031", "LN");
    expect(a).toMatchObject({ status: "abgerechnet", rechnungNr: "26031" });
    await expect(projekteRepository.nachtragAbrechnen(g.id, "26032", "LN")).rejects.toThrow(/genehmigter/);
  });

  it("② la liste du LN : les genehmigt seulement, avec leur projet ; l'écran la monte dans l'onglet Rechnungen", () => {
    const l = abrechenbareNachtraege([{ id: "a", nr: "N-001", projektId: "P1", status: "genehmigt", betrag: 5 },
      { id: "b", nr: "N-002", projektId: "P1", status: "eingereicht" }, { id: "c", nr: "N-003", projektId: "P1", status: "abgerechnet" }], [{ id: "P1", titel: "P-AUD-1" }]);
    expect(l.map((n) => [n.nr, n.projektTitel])).toEqual([["N-001", "P-AUD-1"]]);
    const qc = new QueryClient();
    qc.setQueryData(["projekte", "nachtraege-abrechenbar"], l);
    const html = renderToStaticMarkup(<QueryClientProvider client={qc}><NachtraegeAbrechenbar drole="lnb" /></QueryClientProvider>);
    expect(html).toContain('data-a="nachtragAbrechnen"');
    expect(html).toContain("N-001");
    const ohne = renderToStaticMarkup(<QueryClientProvider client={qc}><NachtraegeAbrechenbar drole="einsatzleiter" /></QueryClientProvider>);
    expect(ohne).toMatch(/disabled="" title="Keine Berechtigung/);
    const view = readFileSync(new URL("../../ln/components/LnManagementView.jsx", import.meta.url), "utf8");
    expect(view).toMatch(/seg === "rechnung" && <NachtraegeAbrechenbar /);
  });

  it("③ l'écran Projekte demande la Rechnungs-Nr. au pas « abgerechnet » et la transmet", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/status === "abgerechnet" \? \{ eingabe: \{ label: tt\("Rechnungs-Nr\. \(Pflicht\)"\), pflicht: true \} \}/);
    expect(src).toMatch(/nachtragEinreichen\(\{ nachtrag: n, status, akteur, drole, notiz, rechnungNr \}\)/);
  });
});
