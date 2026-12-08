// ============================================================
//  M3 · 08.12.2026 — gros-3 : les correctifs sous projekte:fix_gros3_1208, AUS et EIN.
//  Fiche : docs/schalter/projekte-fix-gros3-1208.md. DONNÉES INVENTÉES.
//  Ce qu'un rendu statique ne peut pas cliquer (panneaux, blur, double appui) se prouve par la fonction pure
//  appelée par l'écran, puis par la lecture de l'endroit qui l'appelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REGISTER, NK_QK } from "../../lib/audit/nichtkonformitaeten.js";
import { nkVerantwortlichArg, NK_MASSNAHME_MA_SCHALTER } from "../../lib/audit/nkMassnahmeMa.js";
import { AUDIT_MAPPE_QK, mappeNormalisieren } from "../../data/repositories/auditMappe.js";
import { korrekturZuweisen } from "../../modules/audit/parcours.js";
import AuditMappe from "../../modules/audit/components/AuditMappe.jsx";
import { maGelesen } from "../../modules/dispoteam/komm/maFaeden.js";
import { fokusMerken, feldGeaendert } from "../../modules/projekte/feldWert.js";
import { FIX_GROS3_SCHALTER, fixGros3An, verantwortlichNachId, postMaFinden, kontoSchluessel, blasenName } from "../../lib/fixGros31208.js";

const EIN = { [FIX_GROS3_SCHALTER]: "an" };
const quelle = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
const MAS = [{ id: "M-1", name: "Anna Beispiel" }, { id: "M-2", name: "Doppel Name" }, { id: "M-3", name: "Doppel Name" }];
const ruhig = () => new Promise((r) => { setTimeout(r, 40); });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); _readFromFuerBank({}); });
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); setDemo(false); _readFromFuerBank(null); });

describe("la clé", () => {
  it("seul « an » allume ; carte vide ou autre valeur : AUS", () => {
    expect(FIX_GROS3_SCHALTER).toBe("projekte:fix_gros3_1208");
    expect(fixGros3An()).toBe(false);
    _readFromFuerBank({ [FIX_GROS3_SCHALTER]: "ein" }); expect(fixGros3An()).toBe(false);
    _readFromFuerBank(EIN); expect(fixGros3An()).toBe(true);
  });
});

describe("n°6 / n°8 — le responsable choisi PAR ID reçoit la cloche, même avec un homonyme", () => {
  async function dossier() {
    setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
    const e = await REGISTER.erfassen({ herkunft: "kontrolle", herkunftRef: "K-9", ziel: { art: "baustelle", id: "B", bezeichnung: "B" },
      titel: "Absperrung fehlte", jetzt: "2026-12-08T08:00:00.000Z" });
    return e.nichtkonformitaet.id;
  }
  it("AUS (avant) : par le nom, deux homonymes → aucun responsable identifié, aucune cloche", async () => {
    _readFromFuerBank({ [NK_MASSNAHME_MA_SCHALTER]: "an" });
    expect(nkVerantwortlichArg(MAS, "Doppel Name")).toEqual({});
  });
  it("EIN : l'ID du second homonyme part avec la mesure, la cloche sonne ma:M-3", async () => {
    _readFromFuerBank({ [NK_MASSNAHME_MA_SCHALTER]: "an", ...EIN });
    const sende = vi.spyOn(notificationsRepository, "sende");
    const v = verantwortlichNachId(MAS, "M-3");
    expect(v).toEqual({ name: "Doppel Name", verantwortlichId: "M-3" });
    expect(verantwortlichNachId(MAS, "")).toBeNull();
    expect(verantwortlichNachId(MAS, "M-9")).toBeNull();
    const id = await dossier();
    const r = await REGISTER.massnahmeHinzufuegen({ id, art: "korrektur", text: "Gitter stellen", verantwortlich: v.name, frist: "2026-12-12", verantwortlichId: v.verantwortlichId });
    expect(r.refus).toBeUndefined();
    expect(r.massnahme.verantwortlich).toBe("Doppel Name");
    await ruhig();
    expect(sende.mock.calls.map(([n]) => n.an).filter((a) => String(a).startsWith("ma:"))).toEqual(["ma:M-3"]);
  });
  it("n°8 : korrekturZuweisen transmet verantwortlichId ; sans lui, l'appel d'hier mot pour mot", async () => {
    const reg = { erfassen: vi.fn(async () => ({ nichtkonformitaet: { id: "NK-1" } })), massnahmeHinzufuegen: vi.fn(async (a) => a) };
    const mappe = { id: "AM-1", titel: "T" }, luecke = { aNummer: "A-1", glied: "sicherungsplan", wort: "Plan" };
    await korrekturZuweisen({ register: reg, mappe, luecke, nks: [], text: "x", verantwortlich: "Doppel Name", frist: "2026-12-12", ruf: "r1" });
    expect(Object.keys(reg.massnahmeHinzufuegen.mock.calls[0][0])).toEqual(["id", "art", "text", "verantwortlich", "frist", "clientRequestId"]);
    await korrekturZuweisen({ register: reg, mappe, luecke, nks: [], text: "x", verantwortlich: "Doppel Name", frist: "2026-12-12", ruf: "r2", verantwortlichId: "M-3" });
    expect(reg.massnahmeHinzufuegen.mock.calls[1][0].verantwortlichId).toBe("M-3");
  });
  it("NkRegister : l'option porte l'ID sous la clé (lecture de l'endroit)", () => {
    const s = quelle("modules/audit/components/NkRegister.jsx");
    expect(s).toMatch(/value=\{perId \? m\.id : m\.name\}/);
    expect(s).toMatch(/verantwortlich: vId \? vId\.name : "", frist, \.\.\.\(vId \? \{ verantwortlichId: vId\.verantwortlichId \} : \{\}\)/);
  });
});

describe("n°7 / n°8 — Audit-Parcours", () => {
  const MAPPE = mappeNormalisieren({
    id: "AM-20261008-0001", titel: "Audit (Bank)", version: 3,
    versionen: [{ version: 1, am: "2026-10-08T08:00:00.000Z", von: "Theo Muster", geste: "angelegt" }],
    rahmen: { art: "auftraggeber", anforderungen: ["V4"] },
    auswahl: { zeitraum: { von: "2026-09-01", bis: "2026-10-07" }, kunde: "InfraGo", stichprobe: null, graine: null },
    umfang: { kunde: "InfraGo", graine: null, ausWievielen: 1 },
    baustellen: [{ aNummer: "A-431", name: "Musterstadt Hbf" }],
  });
  const rendre = (schritt) => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(AUDIT_MAPPE_QK, [MAPPE]); qc.setQueryData(["projekte"], []); qc.setQueryData(NK_QK, []);
    qc.setQueryData(["audit", "mappe-quellen"], { weeks: null, wochenFehlend: 0, lnState: null, durchfuehrung: null, elkontrolle: null, nks: null, qualis: null, dokumente: null });
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(AuditMappe, { drole: "qm", heute: "2026-10-08", parcours: true, anfangsSchritt: schritt, mitarbeiter: MAS })));
  };
  it("n°8 AUS : le champ libre d'hier ; EIN : le choix dans l'annuaire", () => {
    const aus = rendre(5);
    expect(aus).toContain('data-anker="parcours.korrektur.zuweisen"');
    expect(aus).toMatch(/<input[^>]*data-anker="parcours\.korrektur\.verantwortlich"/);
    _readFromFuerBank(EIN);
    const ein = rendre(5);
    expect(ein).toContain('data-anker="parcours.korrektur.zuweisen"');
    expect(ein).not.toMatch(/<input[^>]*data-anker="parcours\.korrektur\.verantwortlich"/);
    expect(ein).toContain("— Person wählen —");
  });
  it("n°7 : le pas ⑥ lit le cadre enregistré (rahmen6) sous la clé", () => {
    const s = quelle("modules/audit/components/AuditParcours.jsx");
    expect(s).toMatch(/const rahmen6 = fixGros3An\(\) && mappe \? rahmenAusMappe\(mappe\) : rahmen;/);
    const sechs = s.slice(s.indexOf('data-anker="parcours.pruefmappe.kopf"'), s.indexOf('data-anker="parcours.pruefmappe.summe"'));
    expect(sechs).not.toMatch(/\brahmen\./);
    expect(sechs).not.toMatch(/\bartWort\b/);
    expect(rendre(6)).toContain("01.09.2026 – 07.10.2026");
  });
});

describe("n°9 — le Mitarbeiter du fil Postfach", () => {
  const VERZ = [{ id: "X-1", name: "Hans Muster" }, { id: "X-2", name: "Hans Muster" }, { id: "X-3", name: "Eva Solo" }];
  it("par ID d'abord, même si un homonyme le précède", () => {
    expect(postMaFinden(VERZ, { maId: "X-2", wer: "Hans Muster" })).toBe(VERZ[1]);
    // avant : le premier homonyme gagnait
    expect(VERZ.find((m) => (m.id === "X-2") || (m.name === "Hans Muster"))).toBe(VERZ[0]);
  });
  it("par nom seulement s'il est unique", () => {
    expect(postMaFinden(VERZ, { maId: "", wer: "Eva Solo" })).toBe(VERZ[2]);
    expect(postMaFinden(VERZ, { maId: "", wer: "Hans Muster" })).toBeNull();
    expect(postMaFinden(VERZ, null)).toBeNull();
  });
  it("KommTeam l'appelle sous la clé, le find d'hier sinon", () => {
    expect(quelle("modules/dispoteam/komm/KommTeam.jsx")).toMatch(/fixGros3An\(\) \? postMaFinden\(maVerz, postFaden\) : maVerz\.find\(\(m\) => \(postFaden\.maId && m\.id === postFaden\.maId\) \|\| \(postFaden\.wer && m\.name === postFaden\.wer\)\)/);
  });
});

describe("n°11 / n°12 / n°32 / n°38 / n°40 — Komm-Team", () => {
  const s = quelle("modules/dispoteam/komm/KommTeam.jsx");
  it("n°11 : sous la clé, aufgabeErledigt d'abord, le todo seulement si le message est fermé", () => {
    const zeile = s.split("\n").find((l) => l.includes("if (fixGros3An()) { const r = await dispoNachrichtenRepository.aufgabeErledigt"));
    expect(zeile).toBeTruthy();
    expect(zeile.indexOf("aufgabeErledigt")).toBeLessThan(zeile.indexOf("todoStatus"));
    expect(zeile).toMatch(/if \(tid && r && r\.gesetzt\)/);
  });
  it("n°12 : la quittance en fonction garde un message arrivé entre-temps ; la copie locale l'effaçait", () => {
    const lokal = [{ id: "a", maId: "M1", from: "ma", rd: false }];
    const frisch = [...lokal, { id: "b", maId: "M2", from: "ma", rd: false }];   // arrivé chez un autre poste
    const alt = maGelesen(lokal, "M1");
    expect(alt.map((m) => m.id)).toEqual(["a"]);   // écrire ceci effacerait « b »
    const fn = (x) => maGelesen(Array.isArray(x) ? x : [], "M1");
    expect(fn(frisch).map((m) => [m.id, m.rd])).toEqual([["a", true], ["b", false]]);
    expect(s).toMatch(/setMsgs\(\(alt\) => maGelesen\(Array\.isArray\(alt\) \? alt : \[\], maIdAus\(z\.id\), themen\)\)/);
  });
  it("n°32 / n°38 / n°40 : l'id du fichier, Weiterleiten « Alle », la relecture séparée", () => {
    expect(s).toMatch(/dateiId = fixGros3An\(\) \? eingabe\.id \+ "-datei" : neueId\(\)/);
    expect(s).toMatch(/alleDarf: !!alleZ\.darfSchreiben && !\(alleTk && fixGros3An\(\)\)/);
    expect(s).toMatch(/if \(fixGros3An\(\)\) \{ try \{ setAnfLesung\(await anforderungenRepository\.lesen\(\)\); \} catch/);
  });
  it("n°33 : la clé localStorage du compte ; n°35 : le nom entier si deux prénoms se ressemblent", () => {
    expect(kontoSchluessel("komm.team.wand", "K-1", false)).toBe("komm.team.wand");
    expect(kontoSchluessel("komm.team.wand", "K-1", true)).toBe("komm.team.wand:K-1");
    expect(kontoSchluessel("komm.team.wand", "", true)).toBe("komm.team.wand");
    const mg = [{ name: "Hans Muster" }, { name: "Hans Beispiel" }, { name: "Eva Solo" }];
    expect(blasenName("Hans Muster", mg, false)).toBe("Hans");
    expect(blasenName("Hans Muster", mg, true)).toBe("Hans Muster");
    expect(blasenName("Eva Solo", mg, true)).toBe("Eva");
    expect(blasenName("", mg, false)).toBe("");
  });
});

describe("n°28 / n°29 / n°31 — Projekte", () => {
  const s = quelle("modules/projekte/components/ProjekteBereich.jsx");
  it("n°28 : un blur sans frappe n'écrit pas (la règle F2/F5 du Budget)", () => {
    fokusMerken("soll.h.SIPO")({ target: { value: "12.5" } });
    expect(feldGeaendert("soll.h.SIPO", { target: { value: "12.5" } })).toBe(false);
    fokusMerken("soll.h.SIPO")({ target: { value: "12.5" } });
    expect(feldGeaendert("soll.h.SIPO", { target: { value: "13" } })).toBe(true);
    for (const k of ["h", "p", "i"]) {
      expect(s).toContain(`onFocus={fixGros3An() ? fokusMerken("soll.${k}." + c) : undefined}`);
      expect(s).toContain(`if (fixGros3An() && !feldGeaendert("soll.${k}." + c, e)) return;`);
    }
  });
  it("n°29 : les pas du Nachtrag passent par la garde ; n°31 : Anlegen grisé avec motif", () => {
    expect((s.match(/onClick=\{\(\) => statusSetzenEinmal\(n, s\)\}/g) || []).length).toBe(2);
    expect(s).not.toMatch(/onClick=\{\(\) => statusSetzen\(n, s\)\}/);
    expect(s).toMatch(/if \(ntLaeuft\.current\[n\.id\]\) return;/);
    expect(s).toMatch(/fixGros3An\(\) && !form\.titel\.trim\(\) && !form\.pnr\.trim\(\) \? \{ disabled: true, title: tt\("Titel oder Projekt-Nr angeben"\) \}/);
  });
});
