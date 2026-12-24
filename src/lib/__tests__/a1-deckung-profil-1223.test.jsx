// R8 / R13 / R6 (23.12.2026) — la prévision de la Deckung ne dépend plus en silence du profil. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { setRechteZeilen } from "../rechteSpeicher.js";
import { emptyBlock } from "../woche.js";
import { bedarfsprognose } from "../bedarfsprognose.js";
import { abdeckung4Wochen } from "../../modules/zwillingRegler/etape6/vorausblick.js";
import { abdeckungBefund } from "../../modules/zwillingRegler/verhalten/appZwilling.js";
import { vorausblickRechnen } from "../../modules/zwillingRegler/etape6/components/Vorausblick.jsx";
import VorausblickPremium from "../../modules/zwillingRegler/premium/VorausblickPremium.jsx";
import { bandPrognose } from "../../modules/zwillingRegler/q2/bandPrognose.js";
import { schnappschuss } from "../../modules/zwillingRegler/q2rest/prognoseIst.js";
import { lesestandMelden } from "../../modules/verwaltung/leseFehlerUrteil.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, medizinVorab } from "../../modules/verwaltung/medizinUrteil.js";
import { leereZeile } from "../../modules/einsatzsteuerung/logic.js";

const JETZT = new Date();
const montag = (() => { const d = new Date(JETZT); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7); return d; })();
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const kasten = () => { const b = emptyBlock(), z = leereZeile();
  for (let d = 0; d < 5; d++) { b.titles[d] = "Probeort"; Object.assign(b.days[d], { active: true, uhrzeit: "07:00-15:00", sid: `s${d}` }); z.perDay[d] = { ...z.perDay[d], funktion: "100 SI", gemeldet: "Anna Muster", maId: "ma-a" }; }
  b.pers = [z]; return b; };
const Q = () => ({ weeks: [{ tag: "naechste", monday: iso(montag), blocks: [kasten()] }], sd: { mitarbeiter: [{ id: "ma-a", name: "Anna Muster" }] }, verf: {}, antraege: [], qualis: [{ maId: "ma-a", name: "SiPo", ablauf: "2099-01-01" }],
  vw: { schulungen: [], maDokumente: [], dokumentTypen: [{ id: "t-med", name: "Untersuchung", kategorie: "medizinisch", pflicht: true }] } });
const rechnen = () => { const q = Q(); return abdeckung4Wochen(bedarfsprognose({ ...q, ...q.vw, projekte: null, jetzt: JETZT })); };
const ja = async (fragen) => fragen.map(() => ({ planbar: true, gruende: [] }));
const nein = async () => { throw Object.assign(new Error("keine Berechtigung"), { code: "42501" }); };

beforeEach(() => { medizinZuruecksetzen(); F._readFromFuerBank({ "hotfix:abdeckung_1214": "an", "hotfix:chiffres_einsatz_1215": "an", "zwilling:q2_konzept_1213": "an" }); });
afterEach(() => { medizinZuruecksetzen(); F._readFromFuerBank({}); setRechteZeilen(null); });

describe("la Deckung, vue de plusieurs profils", () => {
  it("un profil qui peut demander lit le même nombre que la direction, une fois la réponse arrivée", async () => {
    let rufe = 0; medizinRpcSetzen(async (f) => { rufe += 1; return ja(f); });
    medizinProfilSetzen("einsatzleiter");
    expect(rechnen()).toMatchObject({ stand: "nicht_gemessen", grund: "laedt", wochen: [] });   // trop tôt : pas de nombre
    const w = await medizinVorab(rechnen);
    expect(w.grund).toBeUndefined(); expect(w.wochen.map((x) => [x.bedarf, x.defizit])).toEqual([[5, 0]]);
    expect(rufe).toBe(1); expect((await medizinVorab(rechnen)).wochen).toHaveLength(1); expect(rufe).toBe(1);
  });
  it("un profil refusé : aucun nombre, la raison, et une seule question au serveur", async () => {
    let rufe = 0; medizinRpcSetzen(async () => { rufe += 1; return nein(); });
    medizinProfilSetzen("fuhrpark");
    for (let i = 0; i < 3; i++) expect(await medizinVorab(rechnen)).toEqual({ stand: "nicht_gemessen", grund: "gesperrt", wochen: [] });
    expect(rufe).toBe(1);
  });
  it("la table des droits le dit d'avance : aucune question ; un droit donné rouvre", async () => {
    let rufe = 0; medizinRpcSetzen(async (f) => { rufe += 1; return ja(f); });
    const alle = ["plan.anlegen", "schreiben.plan", "lohn.write", "schreiben.lohn", "sonder.lohnsperren_baustelle", "dokumente.medizinisch.select"].map((permission) => ({ rolle: "administrator", permission }));
    setRechteZeilen(alle); medizinProfilSetzen("fuhrpark");
    expect((await medizinVorab(rechnen)).grund).toBe("gesperrt"); expect(rufe).toBe(0);
    setRechteZeilen([...alle, { rolle: "fuhrpark", permission: "plan.anlegen" }]);
    expect((await medizinVorab(rechnen)).wochen).toHaveLength(1); expect(rufe).toBe(1);
  });
  it("une panne n'est ni un manque ni un refus : « nicht gemessen », et l'app redemandera", async () => {
    medizinRpcSetzen(async () => { throw new Error("Netz"); }); medizinProfilSetzen("einsatzleiter");
    expect((await medizinVorab(rechnen)).grund).toBe("fehler");
  });
  it("sans type médical au catalogue, chacun garde son nombre", async () => {
    medizinRpcSetzen(nein); medizinProfilSetzen("fuhrpark"); const q = Q();
    const w = abdeckung4Wochen(bedarfsprognose({ ...q, ...q.vw, dokumentTypen: [], projekte: null, jetzt: JETZT }));
    expect(w.wochen.map((x) => x.defizit)).toEqual([0]);
  });
});

describe("chaque écran de la même source se tait et dit pourquoi", () => {
  const GESPERRT = { stand: "nicht_gemessen", grund: "gesperrt", wochen: [] };
  it("Vorausblick, bande, carte du Wochenplan ; rien n'entre dans la photographie du jour", () => {
    const v = html(h(VorausblickPremium, { d: { abdeckung: GESPERRT, ablauf: { stand: "gemessen", treffer: [] } } }));
    expect(v).toContain("Nur für Einsatzleitung und Verwaltung"); expect(v).not.toMatch(/−\d|Wochenplan ist nicht geladen/);
    expect(bandPrognose("unterkunft", { r: { abdeckung: GESPERRT }, am: 1 })).toEqual({ art: "abdeckung", ton: "offen", text: "Prognose nur für Einsatzleitung und Verwaltung" });
    expect(bandPrognose("unterkunft", { r: { abdeckung: { ...GESPERRT, grund: "laedt" } }, am: 1 }).text).toBe("Prognose wird geladen …");
    expect(abdeckungBefund({ abdeckung: GESPERRT })).toMatchObject({ titel: "Abdeckung der nächsten Wochen: nur für Einsatzleitung und Verwaltung", zahlen: [], zeilen: [] });
    expect(schnappschuss({ abdeckung: GESPERRT, heute: "2026-12-23" }).abdeckung).toEqual([]);
  });
  it("la Machbarkeit de la Lage juge les mêmes Nachweise : elle se tait aussi", async () => {
    F._readFromFuerBank({ "hotfix:abdeckung_1214": "an", "zwilling:q3_konzept_1213": "an" });
    medizinRpcSetzen(nein); medizinProfilSetzen("projektmanager"); let geprueft = 0;
    const f = { prognose: bedarfsprognose, vorschau: () => null, jetzt: JETZT, o2: { pruefen: () => { geprueft += 1; return { gelesen: true, posten: 9, luecken: 9 }; }, basis: null, prognose: null } };
    const r = await medizinVorab(() => vorausblickRechnen(Q(), f));
    expect(r.o2.machbarkeit).toEqual({ stand: "nicht_gemessen", grund: "gesperrt", wochen: [] }); expect(geprueft).toBe(0);
  });
  it("le dossier du personnel n'est pas encore lu : « wird geladen », jamais « 32 von 35 » ; puis le nombre juste", () => {
    lesestandMelden("laedt");
    expect(rechnen()).toMatchObject({ stand: "nicht_gemessen", grund: "laedt", wochen: [] });
    lesestandMelden("fehler");
    expect(rechnen()).toMatchObject({ grund: "fehler", wochen: [] });
    lesestandMelden(null);
    expect(rechnen().wochen.map((w) => w.bedarf)).toEqual([5]);
  });
});
