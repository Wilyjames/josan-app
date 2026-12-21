// ============================================================
//  K3-LN-MITTEL · 30.10.2026 — ZUSATZ (Leitstand-3) : 13-K1, 13-K2.
//  (12-10 est dans lib/__tests__/k3-ln-mittel-planfolger-netz ; 12-9 et
//  12-11 ne sont pas de la logique bâtie ici : voir le RENDU.)
//
//  13-K1 — « Fehlende Unterschrift anfordern » ne faisait qu'un texte à
//  copier. La demande part en cloche aux destinataires de la Fassung (le Sakra
//  de chaque Schicht, sinon l'équipe — `dokumentEmpfaenger`), une cloche par
//  personne, id déterministe ; sans adresse, rien n'est inventé.
//  13-K2 — la Sakra-Mappe du MA se calculait à chaque rendu, directement dans
//  le JSX ; elle passe par un useMemo (une fois par minute et par entrée).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { async sende(n) { return n; } } }));
const { unterschriftGlocken, unterschriftAnfordern, KEIN_EMPFAENGER } = await import("../unterschriftAnfordern.js");

const SRC = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const DOSSIER = { id: "dok-w", wurzel: "dok-w", version: 2, dokumentId: "dok-w2" };

describe("Audit 13-K1 — la signature manquante se demande dans l'app", () => {
  it("une cloche par destinataire joignable, id stable par dossier, version et personne", () => {
    const g = unterschriftGlocken({ dossier: DOSSIER, text: "Es fehlt die Unterschrift: Bauüberwacher",
      empfaenger: [{ name: "P-Sakra A", an: "ma:m1" }, { name: "P-Ohne Akte", an: null }] });
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ id: "ln-unterschrift:dok-w:v2:ma:m1", an: "ma:m1", typ: "ln_unterschrift_angefordert",
      text: "Es fehlt die Unterschrift: Bauüberwacher", ziel: { tab: "heute" } });
    // relancer = la même id : la cloche est remplacée, pas empilée
    expect(unterschriftGlocken({ dossier: DOSSIER, text: "x", empfaenger: [{ name: "P-Sakra A", an: "ma:m1" }] })[0].id).toBe(g[0].id);
  });

  it("sans destinataire joignable : refus nommé, rien n'est envoyé ; sans texte : rien", async () => {
    const sende = vi.fn(async () => {});
    const leer = await unterschriftAnfordern({ dossier: DOSSIER, dokument: { id: "dok-w2", baustelle: "x" }, data: { weeks: [], stammdaten: {} }, text: "t" }, { sende });
    expect(leer.refus.text).toBe(KEIN_EMPFAENGER);
    expect((await unterschriftAnfordern({ dossier: DOSSIER, dokument: { id: "d" }, data: {}, text: "  " }, { sende })).refus.code).toBe("ohne_text");
    expect(sende).not.toHaveBeenCalled();
  });

  it("le bouton du Postfach envoie par la porte, sous le droit « Korrektur anfordern »", () => {
    const JSX = SRC("src/modules/ln/components/LnPostfach.jsx");
    expect(JSX).toContain('data-anker="ln-postfach.anfrage-senden" disabled={!rechte.korrektur.darf');
    expect(JSX).toContain("mitPorte(async () => { const r = await unterschriftAnfordern({ dossier: offenesDossier");   // Nachtrag ② : la phrase vient de anforderungMeldung
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

describe("Audit 13-K2 — la Sakra-Mappe ne se recalcule plus à chaque rendu", () => {
  it("useMemo avant le JSX, et le JSX lit le résultat", async () => {
    const APP = SRC("src/legacy/App.jsx");
    expect(APP).toContain("const maMappe=useMemo(()=>sakraMappeFn?sakraMappeFn(data,name,{jetzt:new Date(),lnState,");
    expect(APP).toContain(",maMinute]);");
    expect(APP).toContain("        mappe={maMappe}\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const { transformWithOxc } = await import("vite");
    await expect(transformWithOxc(APP, "App.jsx", { lang: "jsx" })).resolves.toBeTruthy();
  });
});
