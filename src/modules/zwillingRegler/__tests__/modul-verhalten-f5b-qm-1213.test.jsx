// ============================================================
//  Z1 · F5b (13.12.2026) — BANC DU GROUPE « qm » (clé zwilling:modul_verhalten_1213) : abweichungen, auditmappe,
//  qmcockpit, ueberwachung, koord, todosall. Pour chacun : la règle pure (rouge / orange / calme), AUS = "" et rien
//  lu, le montage sur une ligne existante, le nombre de lignes de l'hôte = la base. Données INVENTÉES.
// ============================================================
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => { GELESEN.keys.push(k); return d; } }));
const NK_LISTE = vi.hoisted(() => ({ n: 0 }));
vi.mock("../../../lib/audit/nichtkonformitaeten.js", async (orig) => {
  const echt = await orig();
  return { ...echt, nichtkonformitaetenRepository: { ...echt.nichtkonformitaetenRepository, liste: async () => { NK_LISTE.n++; return []; } } };
});

import { ohneMassnahme, wirksamkeitBefund, wiederkehr, mappeUrsacheBefund, kontrollRisikoBefund, koordAufgabenBefund, aufgabenReiheBefund, nkObjekt } from "../verhalten/qmZwilling.js";
import { NkWirksamkeitPanel, MappeUrsachePanel, QmRisikoPanel, KoordZwillingPanel } from "../verhalten/QmZwilling.jsx";
import { QM_NKS, QM_KETTEN, QM_FAELLE, QM_TODOS } from "./browser/f5b-szenen-qm.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
/** Recopié de modul-verhalten-f5b-1213.test.jsx : le morceau est là une fois, sur une ligne qui porte du code d'hier. */
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}
const SCHALTER = "zwilling:modul_verhalten_1213";
const BASE = "a0b5dde6bc";
const mitClient = (el) => r(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, el));
const zeilenBasis = (f) => execSync(`git show ${BASE}:${f}`, { encoding: "utf8" }).split("\n").length;
const HOSTS = {
  nk: "src/modules/audit/components/NkRegister.jsx",
  mappe: "src/modules/audit/components/AuditMappe.jsx",
  qm: "src/modules/audit/components/QmUebersicht.jsx",
  tl: "src/modules/koordination/components/TeamleiterBereich.jsx",
};
beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; NK_LISTE.n = 0; });

describe("abweichungen — ist die Abweichung wiedergekommen?", () => {
  it("même objet + même titre après la mesure = rouge ; autre écart au même objet = orange ; sans objet = nicht gemessen", () => {
    const b = wirksamkeitBefund({ nks: QM_NKS });
    expect(b.zahlen.map((z) => z.n)).toEqual([1, 1, 1]);
    expect(b.zeilen[0].ton).toBe("rot");
    expect(b.zeilen[0].grund).toContain("Wirksamkeit bestätigt");
    expect(b.zeilen.find((z) => z.ton === "orange").wer).toBe("Baustelle West an der Autobahnausfahrt");
    expect(b.zeilen.find((z) => z.ton === "info").grund).toContain("Nicht gemessen");
    expect(nkObjekt({ ziel: { art: "", id: "" } })).toBe("");
  });
  it("calme : mesures sans retour ; registre non lu → jamais « aucun écart »", () => {
    expect(wirksamkeitBefund({ nks: [QM_NKS[4]] }).ruhig).toBe(true);
    const nl = wirksamkeitBefund({ nks: null });
    expect(nl.ruhig).toBe(true); expect(nl.ruhigText).toContain("nicht gemessen");
    expect(wiederkehr([QM_NKS[1]])).toEqual([]);
  });
  it("Z3 25.12 : bewertet ohne Maßnahme, oder nach einer Maßnahme ohne Wirkung ; das Schwerste zuerst, der Knopf nur mit Recht", () => {
    const nk = (id, x) => ({ id, titel: `Fall ${id}`, ziel: { art: "baustelle", id: "b1", bezeichnung: "Probe Süd" }, erfasstAm: "2026-12-20T08:00:00.000Z", massnahmen: [], ...x }), m = (x) => ({ id: "M01", art: "korrektur", text: "x", verantwortlich: "Max Muster", frist: "2026-12-30", am: "2026-12-20T09:00:00.000Z", ...x });
    const wirkt = { gemeldetAm: "2026-12-21T08:00:00.000Z" }, nein = { wirksam: false, am: "2026-12-22T08:00:00.000Z", geprueftAm: "2026-12-22T08:00:00.000Z" };
    const nks = [nk("neu", {}), nk("mittel", { bewertung: { schwere: "mittel" } }), nk("hoch", { bewertung: { schwere: "hoch" } }), nk("laeuft", { bewertung: { schwere: "hoch" }, massnahmen: [m({})] }), nk("zurueck", { bewertung: { schwere: "gering" }, massnahmen: [m({ zurueckgezogenAm: "2026-12-21T08:00:00.000Z" })] }),
      nk("ohneWirkung", { bewertung: { schwere: "mittel" }, erfasstAm: "2026-12-21T08:00:00.000Z", massnahmen: [m(wirkt)], wirksamkeit: nein }), nk("zweite", { bewertung: { schwere: "hoch" }, massnahmen: [m(wirkt), m({ id: "M02" })], wirksamkeit: nein }), nk("zu", { bewertung: { schwere: "hoch" }, abschluss: { am: "2026-12-22" } })];
    expect(ohneMassnahme(nks).map((x) => x.n.id)).toEqual(["hoch", "mittel", "ohneWirkung", "zurueck"]);
    const g = [], b = wirksamkeitBefund({ nks, offene: true, massnahme: (id) => g.push(id) }); expect(b.titel).toBe("4 Abweichungen ohne Maßnahme"); expect(b.zahlen[0]).toMatchObject({ n: 4, ton: "rot" }); expect(b.zeilen[0]).toMatchObject({ klein: "hoch", ton: "rot" }); b.zeilen[0].knoepfe.liste[0].los(); expect(g).toEqual(["hoch"]);
    expect(wirksamkeitBefund({ nks, offene: true }).zeilen[0].knoepfe).toBeUndefined(); expect(wirksamkeitBefund({ nks }).zeilen.some((z) => /\|o$/.test(z.key))).toBe(false);
  });
  it("AUS : rien ; AN : le panneau", () => {
    expect(r(h(NkWirksamkeitPanel, { nks: QM_NKS }))).toBe("");
    expect(r(h(NkWirksamkeitPanel, { nks: QM_NKS, an: true }))).toContain("wiedergekommen");
  });
});

describe("auditmappe — Abweichung mit ihrer Ursache in der Kette", () => {
  it("sans Ursache = rouge, Ursache incomplète = orange, complète = ok ; le maillon de la chaîne est cité", () => {
    const b = mappeUrsacheBefund({ ketten: QM_KETTEN, nks: QM_NKS });
    expect(b.zahlen.map((z) => z.n)).toEqual([2, 1, 2]);
    expect(b.zeilen[0].ton).toBe("rot");
    expect(b.zeilen.find((z) => z.ton === "orange").grund).toContain("2 von 5 Warum");
    expect(b.zeilen.find((z) => z.ton === "ok").warum.join(" ")).toContain("Glied „Abweichungen“");
  });
  it("calme : aucune NK, pas de Umfang, registre non lu", () => {
    expect(mappeUrsacheBefund({ ketten: QM_KETTEN, nks: [] }).ruhig).toBe(true);
    expect(mappeUrsacheBefund({ ketten: [], nks: QM_NKS }).ruhig).toBe(true);
    expect(mappeUrsacheBefund({ ketten: QM_KETTEN, nks: null }).ruhigText).toContain("nicht gemessen");
  });
  it("AUS : rien", () => {
    expect(r(h(MappeUrsachePanel, { ketten: QM_KETTEN, nks: QM_NKS }))).toBe("");
    expect(r(h(MappeUrsachePanel, { ketten: QM_KETTEN, nks: QM_NKS, an: true }))).toContain("ohne Ursache");
  });
});

describe("qmcockpit · ueberwachung — Kontrollen nach Risiko", () => {
  it("ordre fixe : NK hoch, wiedergekommen, rouge, ouvertes, orange", () => {
    const b = kontrollRisikoBefund({ faelle: QM_FAELLE, nks: QM_NKS, oeffnen: () => {} });
    expect(b.zeilen.map((z) => z.wer)).toEqual(["Baustelle Nord", "Baustelle West an der Autobahnausfahrt", "Baustelle Süd"]);
    expect(b.titel).toContain("Baustelle Nord");
    expect(b.zeilen[0].ton).toBe("rot");
    expect(b.aktion.text).toBe("Abweichungen öffnen");
  });
  it("registre non lu : dit « nicht gemessen » ; rien de mesuré → calme", () => {
    const ohneReg = kontrollRisikoBefund({ faelle: QM_FAELLE, nks: null });
    expect(ohneReg.sub).toContain("nicht gemessen"); expect(ohneReg.zahlen[1].text).toBe("Register nicht gemessen");
    expect(kontrollRisikoBefund({ faelle: [], nks: [] }).ruhig).toBe(true);
    expect(kontrollRisikoBefund({}).ruhigText).toContain("nicht gemessen");
    expect(kontrollRisikoBefund({ faelle: [{ ...QM_FAELLE[0], nichtGemessen: true }], nks: [] }).ruhig).toBe(true);
  });
  it("AUS : rien rendu, le registre n'est pas lu ; AN : une lecture NK_QK", async () => {
    expect(mitClient(h(QmRisikoPanel, { welt: null }))).toBe("");
    expect(r(h(QmRisikoPanel, { welt: null }))).toBe("");   // sans QueryClient : AUS ne touche à aucune requête
    expect(r(h(KoordZwillingPanel, { view: "ueberwachung", ko: { gelesen: true, todos: [] }, welt: {} }))).toBe("");
    expect(NK_LISTE.n).toBe(0);
    expect(mitClient(h(QmRisikoPanel, { welt: null, an: true }))).toContain("Zwilling · Kontrollen nach Risiko");
  });
});

describe("koord — Aufgabe aus Abweichung, Abnahme wenn verschwunden", () => {
  it("fait disparu (source répondue) → zur Abnahme ; fait sans tâche → Aufgabe anlegen ; source muette → nicht gemessen", () => {
    const b = koordAufgabenBefund({ faelle: QM_FAELLE, todos: QM_TODOS, abgleich: { "ln_fehlt:b9": "erledigt", "schicht_problem:s1": "offen", "kontrolle_offen:b3": "unklar" }, jetzt: "2026-12-13T16:30:00Z" });
    expect(b.zeilen[0].grund).toContain("zur Abnahme");
    expect(b.zahlen.map((z) => z.n)).toEqual([1, 2, 1]);
    expect(b.zeilen.some((z) => z.grund.includes("Nicht gemessen"))).toBe(true);
  });
  it("calme ; tâches non lues", () => {
    expect(koordAufgabenBefund({ faelle: [], todos: [] }).ruhig).toBe(true);
    expect(koordAufgabenBefund({ faelle: [], todos: null }).ruhigText).toContain("nicht gemessen");
  });
  it("AUS : rien", () => {
    expect(r(h(KoordZwillingPanel, { view: "koord", ko: { gelesen: true, todos: QM_TODOS }, welt: {} }))).toBe("");
  });
});

describe("todosall — nach Wirkung gereiht, an ihrem Objekt", () => {
  it("les tâches d'un fait d'abord, par effet (heures), puis par Frist ; sans objet signalé", () => {
    const b = aufgabenReiheBefund({ faelle: QM_FAELLE, todos: QM_TODOS, jetzt: "2026-12-13T16:30:00Z" });
    expect(b.zeilen[0].wer).toBe("Problem der Schicht klären");
    expect(b.zeilen[1].wer).toBe("Kontrolle abschließen");
    expect(b.zahlen.map((z) => z.n)).toEqual([2, 1, 5]);
    expect(b.zeilen.find((z) => z.wer === "Schulungsplan 2027 entwerfen").grund).toContain("ohne Objekt");
    expect(b.zeilen.find((z) => z.wer === "LN nachfordern").grund).toContain("nicht mehr in der Liste");
  });
  it("calme : aucune tâche ouverte", () => {
    expect(aufgabenReiheBefund({ faelle: [], todos: [{ id: "x", status: "erledigt" }] }).ruhig).toBe(true);
  });
  it("AUS : rien", () => {
    expect(r(h(KoordZwillingPanel, { view: "todosall", ko: { gelesen: true, todos: QM_TODOS }, welt: {} }))).toBe("");
    expect(r(h(KoordZwillingPanel, { view: "todosall", ko: { gelesen: true, todos: QM_TODOS }, welt: null, an: true }))).toContain("Aufgaben nach Wirkung");
  });
});

describe("montage sur des lignes existantes, rien d'autre ne bouge", () => {
  it("chaque hôte : l'import et le composant collés à une ligne d'hier, nombre de lignes = base", () => {
    aufBestehenderZeile(HOSTS.nk, `import { NkWirksamkeitPanel } from "../../zwillingRegler/verhalten/QmZwilling.jsx";`);
    aufBestehenderZeile(HOSTS.nk, "<NkWirksamkeitPanel nks={gelesen ? alle : null}");
    aufBestehenderZeile(HOSTS.mappe, `import { MappeUrsachePanel } from "../../zwillingRegler/verhalten/QmZwilling.jsx";`);
    aufBestehenderZeile(HOSTS.mappe, "<MappeUrsachePanel ketten={ketten} nks={quellen ? quellen.nks : null} />");
    aufBestehenderZeile(HOSTS.qm, `import { QmRisikoPanel } from "../../zwillingRegler/verhalten/QmZwilling.jsx";`);
    aufBestehenderZeile(HOSTS.qm, "<QmRisikoPanel welt={welt} profil={profil}");
    aufBestehenderZeile(HOSTS.tl, `import { KoordZwillingPanel } from "../../zwillingRegler/verhalten/QmZwilling.jsx";`);
    for (const v of ["koord", "todosall", "ueberwachung"]) aufBestehenderZeile(HOSTS.tl, `<KoordZwillingPanel view="${v}"`);
    for (const f of Object.values(HOSTS)) if (f !== HOSTS.qm) expect(lies(f).split("\n").length, f).toBe(zeilenBasis(f));   // A2 1223 : la QM-Übersicht vit (ordre du Chef, 21.12 : pas de nombre de lignes épinglé)
  });
  it("aucun <select>, aucun champ date, aucune file (melde) dans les fichiers du groupe", () => {
    for (const f of ["src/modules/zwillingRegler/verhalten/qmZwilling.js", "src/modules/zwillingRegler/verhalten/QmZwilling.jsx"]) {
      const t = lies(f);
      expect(t).not.toContain("<select"); expect(t).not.toContain('type="date"'); expect(t).not.toMatch(/useAssistentMelden|\bmelde\(/);
    }
    expect(KARTE.an.has(SCHALTER)).toBe(false);
  });
});
