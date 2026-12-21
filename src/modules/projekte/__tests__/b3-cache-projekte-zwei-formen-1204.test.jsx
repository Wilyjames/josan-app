// ============================================================
//  04.12.2026 · M10-B3 (erreurs de circuit) — LA CLÉ ["projekte"] SOUS DEUX FORMES.
//  Le fait : `ProjekteBereich` range sous PROJEKTE_QK un OBJET { projekte, nachtraege, kataloge } ;
//  cinq autres écrans (Akte, PhaseCSchirme, LN-Management, Audit-Mappe, Audit-Parcours) rangent sous
//  la clé littérale ["projekte"] le TABLEAU de `projekteRepository.liste()`. Tant que les deux clés
//  sont la même, le premier écran visité impose sa forme à l'autre pendant le staleTime (30 s) :
//    · LN-Management puis Projekte → « 0 Projekte », la liste est vide alors que la lecture a réussi ;
//    · Projekte puis Akte/Checkliste → `projekte` est un objet, `checklisteAbgleich` cesse de vérifier.
//  ROUGE sur ecb654f141 (prod), VERT après. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { projekteRepository, PROJEKTE_QK } from "../repository.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";

const TITEL = "B3-Erfundene Maßnahme Nordkurve";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); queryClient.clear(); });

/** La lecture des cinq écrans « tableau », mot pour mot (AkteAnsicht.jsx:204, PhaseCSchirme.jsx:130, LnManagementView.jsx:275,
 *  AuditMappe.jsx:236, AuditParcours.jsx:96). */
const listeLesenWieDieAkte = () => queryClient.fetchQuery({ queryKey: ["projekte"], queryFn: () => projekteRepository.liste() });
const rendre = () => renderToStaticMarkup(
  <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole="master" toast={() => {}} /></QueryClientProvider>);

describe("B3 · la clé [\"projekte\"] ne porte qu'UNE forme", () => {
  it("① LN-Management/Akte lu d'abord, puis l'écran Projekte : le projet reste dans la liste — avant : liste vide, lecture « réussie »", async () => {
    await projekteRepository.anlegen({ titel: TITEL, kunde: "B3-Kunde GmbH" }, "B3-Akteur");
    const liste = await listeLesenWieDieAkte();
    expect(Array.isArray(liste) && liste.length, "le monde inventé porte bien un projet").toBe(1);
    const html = rendre();
    expect(html, "l'écran Projekte ne prend pas le tableau d'un autre écran pour une lecture réussie (avant : « 0 Projekte » pour un projet existant)").not.toContain("0 Projekte");
    const d = queryClient.getQueryData(PROJEKTE_QK);
    expect(d === undefined || (d && Array.isArray(d.projekte)), "sous PROJEKTE_QK : rien, ou l'objet de l'écran — jamais le tableau").toBe(true);
  });
  it("② l'écran Projekte lu d'abord, puis l'Akte : la clé littérale [\"projekte\"] ne rend jamais l'objet de l'écran", () => {
    queryClient.setQueryData(PROJEKTE_QK, { projekte: [{ id: "p1", titel: TITEL, budget: {}, baustellen: [], anrs: [] }], nachtraege: [], kataloge: {} });
    const d = queryClient.getQueryData(["projekte"]);
    expect(d === undefined || Array.isArray(d), "sous [\"projekte\"] : rien, ou un tableau (la forme que lisent Akte, PhaseC, LN, Audit)").toBe(true);
  });
  it("③ PROJEKTE_QK reste SOUS la racine \"projekte\" : chaque écriture (invalidiere) et le temps réel le rafraîchissent encore", async () => {
    expect(PROJEKTE_QK[0]).toBe("projekte");
    queryClient.setQueryData(PROJEKTE_QK, { projekte: [], nachtraege: [], kataloge: {} });
    await queryClient.invalidateQueries({ queryKey: ["projekte"] });
    expect(queryClient.getQueryState(PROJEKTE_QK).isInvalidated).toBe(true);
  });
  it("④ garde de source : personne ne range un objet sous la clé littérale [\"projekte\"], et les lecteurs « tableau » y lisent tous liste()", () => {
    const racine = join(process.cwd(), "src"); const fichiers = [];
    const marche = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (n === "__tests__" || n === "node_modules") continue; if (statSync(p).isDirectory()) marche(p); else if (/\.(js|jsx)$/.test(n) && !/\.test\./.test(n)) fichiers.push(p); } };
    marche(racine);
    const fautifs = [];
    for (const f of fichiers) {
      const src = readFileSync(f, "utf8"); const re = /queryKey: \["projekte"\], queryFn: ([^\n]{0,60})/g; let m;
      while ((m = re.exec(src))) if (!m[1].startsWith("() => projekteRepository.liste()")) fautifs.push(`${f.slice(racine.length + 1)} → ${m[1]}`);
    }
    expect(fautifs).toEqual([]);
    expect(PROJEKTE_QK, "la clé de l'écran n'est pas la clé nue des lecteurs « tableau »").not.toEqual(["projekte"]);
  });
});
