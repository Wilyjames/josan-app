// ============================================================
//  fix:kein_falsches_gruen_1219 · lot C (DOSSIER, 19.12.2026, chasse aux faux verts sur la prod 5ad3b1a410) —
//  Zwilling · Zeitbefund (Zeiterfassung, clé zwilling:modul_verhalten_1213 AN en prod).
//  Avant : check-in du téléphone ou LN non lus (ou encore en lecture) → aucun contrôle de ce côté, et le panneau
//  disait « Keine Abweichung zwischen Plan, Präsenz und Ist-Zeit », « ✓ n Ist-Zeiten gesammelt freigeben », « n zur
//  Freigabe bereit » (vert). Après (AN) : « Check-in oder Leistungsnachweis nicht gelesen », la Freigabe est refusée
//  avec sa raison, les chiffres « — », aucun ✓.
//   ① AN, lecture non faite → le texte réel, aucun ✓, le geste fermé.
//   ② clé AUS (absente, « aus », « AN », « true », vide) : le HTML = celui de 5ad3b1a410 (git show), mêmes entrées.
//   ③ AN avec check-in et LN donnés (lus) : le HTML = celui de 5ad3b1a410.
//   ④ PlanIstAbgleich.jsx : même nombre de lignes que 5ad3b1a410, chaque ligne changée porte la clé ou sa valeur.
//  Données inventées. Aucun fichier de paie ouvert ni importé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ZeitbefundAbgleichPanel } from "../verhalten/PlanIstAbgleich.jsx";
import { basisOrdner } from "../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

const WURZEL = path.resolve(__dirname, "../../../..");
const PROD = "5ad3b1a410";
const KLAR = "fix:kein_falsches_gruen_1219";
const DATEI = "src/modules/zwillingRegler/verhalten/PlanIstAbgleich.jsx";
const B = basisOrdner(WURZEL);
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", ""];
const auf = (w) => karte(w === undefined ? {} : { [KLAR]: w });
const mitClient = (el) => r(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, el));

const ort = { weekTag: "14.12-20.12.26", bi: 0, d: 1 };
const zl = (name, maId) => ({ tag: "2026-12-15", ort, person: { name, maId }, baustelle: "Baustelle Nord (erfunden)", plan: { von: "07:00", bis: "15:00" },
  praesenz: { status: "offen" }, durchfuehrung: { status: "offen" }, ist: { von: "07:00", bis: "15:00", abgleich: "offen" } });
const ci = (maId, am) => ({ zuweisungRef: `14.12-20.12.26:0:1:${maId}`, mitarbeiterId: maId, am });
const P = { an: true, zeilen: [zl("Person A (erfunden)", "m1")], darf: true, onFreigeben: () => {} };

let alt;
beforeAll(async () => {
  const TMP = B.datei("src/modules/zwillingRegler/verhalten/.PlanIstAbgleich-prod-1219.tmp.jsx", execFileSync("git", ["show", `${PROD}:${DATEI}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8"));
  alt = await import(/* @vite-ignore */ TMP);
});
afterAll(() => B.weg());

describe("① AN : check-in / LN non lus → jamais « Keine Abweichung », jamais ✓", () => {
  it("le panneau dit ce qui manque et ferme la Freigabe", () => {
    karte({ [KLAR]: "an" });
    const html = mitClient(h(ZeitbefundAbgleichPanel, P));
    expect(html).toContain("Check-in oder Leistungsnachweis nicht gelesen");
    expect(html).toContain("Freigabe wartet auf Check-in und Leistungsnachweis");
    expect(html).toContain('title="Check-in oder Leistungsnachweis nicht gelesen — Freigabe erst nach Abgleich."');
    expect(html).toMatch(/disabled=""/);
    expect(html).not.toMatch(/✓|Keine Abweichung|zur Freigabe bereit<\/span><\/li>[^]*data-ton="ok"><b>1/);
    expect(html).toContain("<b>—</b><span>zur Freigabe bereit</span>");
  });
  it("contre-épreuve : la prod 5ad3b1a410 disait « Keine Abweichung » et « ✓ 1 Ist-Zeit freigeben »", () => {
    karte({ [KLAR]: "an" });
    const html = mitClient(h(alt.ZeitbefundAbgleichPanel, P));
    expect(html).toContain("Keine Abweichung zwischen Plan, Präsenz und Ist-Zeit");
    expect(html).toContain("✓ ");
  });
});

describe("② clé AUS : le HTML de 5ad3b1a410", () => {
  it("non lus, et lus", () => {
    for (const w of AUS_WERTE) {
      auf(w);
      expect(mitClient(h(ZeitbefundAbgleichPanel, P)), String(w)).toBe(mitClient(h(alt.ZeitbefundAbgleichPanel, P)));
      const L = { ...P, checkins: [ci("m1", "2026-12-15T05:55:00Z")], ln: {} };
      expect(r(h(ZeitbefundAbgleichPanel, L)), String(w)).toBe(r(h(alt.ZeitbefundAbgleichPanel, L)));
    }
  });
});

describe("③ AN, check-in et LN lus : rien ne change", () => {
  it("même HTML que la prod", () => {
    karte({ [KLAR]: "an" });
    const L = { ...P, checkins: [ci("m1", "2026-12-15T05:55:00Z")], ln: {} };
    const html = r(h(ZeitbefundAbgleichPanel, L));
    expect(html).toBe(r(h(alt.ZeitbefundAbgleichPanel, L)));
    expect(html).toContain("Ist-Zeit freigeben");
  });
});

describe("④ ligne à ligne contre 5ad3b1a410", () => {
  it(DATEI, () => {
    const a = execFileSync("git", ["show", `${PROD}:${DATEI}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8").split("\n");
    const n = fs.readFileSync(path.join(WURZEL, DATEI), "utf8").split("\n");
    expect(n.length).toBe(a.length);
    const anders = n.map((l, i) => [i + 1, l, a[i]]).filter(([, l, x]) => l !== x);
    expect(anders.length).toBe(9);   // 26.12 (JUMEAU-2) : + 2 lignes « hat abgesagt, bleibt offen » (absageTor1226) · 20.12 (K-CORR-PREEX-A) : 8 → 7, la ligne « Widersprüche » du panneau Durchführung (quelleFehlt hors portée, no-undef) rendue à la prod
    for (const [k, l] of anders) expect(/keinFalschesGruen|quelleFehlt|abgesagtSatz/.test(l), `${DATEI}:${k}`).toBe(true);
  });
});
