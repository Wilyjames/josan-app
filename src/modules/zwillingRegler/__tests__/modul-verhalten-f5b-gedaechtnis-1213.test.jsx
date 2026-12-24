// ============================================================
//  Z1 · F5b (13.12.2026) — BANC DU GROUPE « GEDÄCHTNIS » (module 10, clé zwilling:modul_verhalten_1213) :
//  verlauf, speicher, diagnose, msgs, berichte, gfcockpit. Pour chacun : la règle pure (rouge/orange/calme), AUS = rien
//  rendu et rien lu, le montage sur une ligne existante de l'hôte, le nombre de lignes de l'hôte = celui de la base.
//  Données INVENTÉES (scènes f5b-szenen-gedaechtnis.js), aucune personne réelle, aucun montant, aucune donnée de santé.
// ============================================================
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});

import { verlaufBefund, speicherBefund, objektText } from "../verhalten/gedaechtnisZwilling.js";
import { VerlaufZwillingPanel, SpeicherZwillingPanel } from "../verhalten/GedaechtnisZwilling.jsx";
import { diagnoseBefund, VORHERSAGE_SATZ } from "../verhalten/diagnoseZwilling.js";
import DiagnoseZwillingPanel from "../verhalten/DiagnoseZwilling.jsx";
import { msgsBefund } from "../verhalten/msgsZwilling.js";
import MsgsZwillingPanel from "../verhalten/MsgsZwilling.jsx";
import { berichteBefund, kettenBefund, aufgabeHemmnis } from "../verhalten/leitungZwilling.js";
import { BerichteZwillingPanel, KettenZwillingPanel } from "../verhalten/LeitungZwilling.jsx";
import { VERHALTEN } from "../verhalten/register.js";
import { VL, LN_STATE, DIAG, MSGS, WOCHE_KOMMEND, WOCHE_LAUFEND, BERICHTE, TODOS, SZENEN_GEDAECHTNIS } from "./browser/f5b-szenen-gedaechtnis.js";

// recopiés du banc modèle (modul-verhalten-f5b-1213.test.jsx) : l'importer y enregistrerait ses propres blocs.
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}
const SCHALTER = "zwilling:modul_verhalten_1213";
const BASIS = "a0b5dde6bc";
const basisZeilen = (f) => execSync(`git show ${BASIS}:${f}`, { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").length;
const zeilenGleich = (f) => expect(lies(f).split("\n").length, f).toBe(basisZeilen(f));
const JETZT = Date.parse("2026-12-13T16:30:00Z");
const MA = [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bero Probe" }, { id: "m3", name: "Carl Muster" }, { id: "m4", name: "Dora Test" }];
const AUS_FREI = (html) => { expect(html).toBe(""); expect(GELESEN.keys).toEqual([]); };

beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; });

describe("verlauf : nachspielen, belegen, rückgängig (ce qui existe seulement)", () => {
  it("sans Urheber → rouge ; Löschung → orange, rückgängig seulement par le Papierkorb ; ≥ 3 entrées d'un objet → une Spur à nachspielen", () => {
    const go = vi.fn();
    const b = verlaufBefund({ eintraege: VL, nachspielen: go });
    expect(b.zeilen.map((z) => z.ton)).toEqual(["rot", "orange", "info"]);
    expect(b.zeilen[1].grund).toMatch(/Papierkorb/);
    expect(b.zeilen[2].tag).toBe("4×");
    b.aktion.los();
    expect(go).toHaveBeenCalledWith(objektText(VL[0]));   // le texte que la recherche de l'écran retrouve
    expect(verlaufBefund({ eintraege: VL.slice(0, 2) }).ruhig).toBe(true);
    expect(verlaufBefund({ eintraege: [] }).ruhigText).toMatch(/kein Eintrag/);
  });
  it("AUS : rien rendu, rien lu ; AN : le panneau ; monté sur une ligne existante, même nombre de lignes", () => {
    AUS_FREI(r(h(VerlaufZwillingPanel, { eintraege: VL })));
    KARTE.an.add(SCHALTER);
    expect(r(h(VerlaufZwillingPanel, { eintraege: VL }))).toContain("ohne Beleg des Urhebers");
    const f = "src/modules/verlauf/components/VerlaufView.jsx";
    aufBestehenderZeile(f, "<VerlaufZwillingPanel eintraege={quelle} nachspielen={setQ} />");
    aufBestehenderZeile(f, 'import { VerlaufZwillingPanel } from "../../zwillingRegler/verhalten/GedaechtnisZwilling.jsx";');
    zeilenGleich(f);
  });
});

describe("speicher : le Beleg avant la Freigabe", () => {
  it("Woche avec LN ungeprüft → orange ; Woche toute geprüft → prête ; déjà freigegeben ignoré ; vide → calme ; aucune action", () => {
    const b = speicherBefund({ lnState: LN_STATE });
    expect(b.zeilen.map((z) => [z.tag, z.ton])).toEqual([["07.12-13.12.26", "orange"], ["30.11-06.12.26", "ok"]]);
    expect(b.zahlen[0].n).toBe(2); expect(b.aktion).toBe(null);
    expect(speicherBefund({ lnState: {} }).ruhig).toBe(true);
  });
  it("AUS : rien ; monté sur une ligne existante ; même nombre de lignes", () => {
    AUS_FREI(r(h(SpeicherZwillingPanel, { lnState: LN_STATE })));
    const f = "src/modules/dateien/SpeicherView.jsx";
    aufBestehenderZeile(f, "<SpeicherZwillingPanel lnState={lnState}/>");
    aufBestehenderZeile(f, 'import { SpeicherZwillingPanel } from "../zwillingRegler/verhalten/GedaechtnisZwilling.jsx";');
    zeilenGleich(f);
  });
});

describe("diagnose : Frische der Messungen, Fehler, Vorhersage gegen Ist", () => {
  it("erreurs 24 Std. regroupées → rouge ; contrôle non lu, canal interrompu → « nicht gemessen » ; Vorhersage jamais inventée", () => {
    const b = diagnoseBefund(DIAG);
    expect(b.zahlen.map((z) => z.n)).toEqual(["9/12", 3, "—"]);
    expect(b.zeilen.filter((z) => z.ton === "rot").map((z) => z.tag)).toEqual(["2×", "1×"]);
    expect(b.zeilen.filter((z) => z.klein === "nicht gemessen").map((z) => z.wer)).toEqual(["Kosten", "Rollen", "Meldungen", "Echtzeit-Kanal"]);
    const ruhig = diagnoseBefund({ pruefung: { befunde: [{}], nichtGeprueft: [] }, fehler: [], jetzt: JETZT });
    expect(ruhig.ruhig).toBe(true); expect(ruhig.ruhigSub).toBe(VORHERSAGE_SATZ);
    expect(diagnoseBefund({ pruefung: null, jetzt: JETZT }).zeilen[0].wer).toBe("Auto-Prüfung");
  });
  it("AUS : rien ; monté sur une ligne existante ; même nombre de lignes", () => {
    AUS_FREI(r(h(DiagnoseZwillingPanel, DIAG)));
    const f = "src/modules/diagnose/components/DiagnoseView.jsx";
    aufBestehenderZeile(f, "<DiagnoseZwillingPanel pruefung={autoPruefung} fehler={fehler} sync={sync} serverSpeicher={serverSpeicher} />");
    aufBestehenderZeile(f, 'import DiagnoseZwillingPanel from "../../zwillingRegler/verhalten/DiagnoseZwilling.jsx";');
    zeilenGleich(f);
  });
});

describe("msgs : offene Anfragen nach Wirkung, an ihrem Objekt", () => {
  it("Schicht demain → rouge d'abord ; Problem → orange ; sans Schicht → info ; répondu → absent ; aucun texte de message repris", () => {
    const go = vi.fn();
    const b = msgsBefund({ msgs: MSGS, mitarbeiter: MA, weeks: [WOCHE_KOMMEND], heute: "2026-12-13", jetzt: JETZT, oeffnen: go });
    expect(b.zeilen.map((z) => [z.wer, z.ton])).toEqual([["Anna Beispiel", "rot"], ["Bero Probe", "orange"], ["Carl Muster", "info"]]);
    expect(b.zeilen[0].was).toMatch(/^Schicht Mo 14\.12\. 07:00 · Baustelle Nord/);
    expect(JSON.stringify(b)).not.toContain("erfunden");   // le texte des messages ne sort pas
    b.aktion.los(); expect(go).toHaveBeenCalledWith("m1");
    expect(msgsBefund({ msgs: MSGS, mitarbeiter: MA, weeks: [], heute: "2026-12-13", jetzt: JETZT, sichtbar: (m) => m.topic === "allgemein" }).zeilen.map((z) => z.wer)).toEqual(["Anna Beispiel"]);
    expect(msgsBefund({ msgs: [], mitarbeiter: MA, heute: "2026-12-13", jetzt: JETZT }).ruhig).toBe(true);
  });
  it("AUS : rien ; monté sur une ligne existante ; même nombre de lignes", () => {
    AUS_FREI(r(h(MsgsZwillingPanel, { msgs: MSGS, mitarbeiter: MA, weeks: [] })));
    const f = "src/modules/mitteilungen/MsgsView.jsx";
    aufBestehenderZeile(f, '<MsgsZwillingPanel msgs={msgs} mitarbeiter={mas} weeks={data.weeks} sichtbar={vis} oeffnen={(id)=>{setSel(id);setMobV("thread");}}/>');
    aufBestehenderZeile(f, 'import MsgsZwillingPanel from "../zwillingRegler/verhalten/MsgsZwilling.jsx";');
    zeilenGleich(f);
  });
});

describe("berichte et gfcockpit : la cause et la chaîne", () => {
  it("Bericht + Aufgabe blockiert/kritisch → rouge, überfällig → orange, avec la chaîne ; neu > 3 jours → orange ; erledigt ignoré", () => {
    const go = vi.fn();
    const b = berichteBefund({ berichte: BERICHTE, todos: TODOS, jetzt: new Date(JETZT), oeffnen: go });
    expect(b.zeilen.map((z) => [z.key, z.ton])).toEqual([["b1", "rot"], ["b2", "orange"], ["b3", "orange"]]);
    expect(b.zeilen[0].warum.join(" | ")).toMatch(/Bericht \(material · 07\.12\.\) \| → Aufgabe „Baken nachbestellen“ \(blockiert, kritisch, Frist 10\.12\. überschritten\) \| → getragen von material/);
    b.aktion.los(); expect(go).toHaveBeenCalledWith(BERICHTE[0]);
    expect(aufgabeHemmnis({ status: "erledigt", prioritaet: "kritisch" })).toEqual([]);
    expect(berichteBefund({ berichte: [], todos: [] }).ruhig).toBe(true);
  });
  it("la chaîne de la semaine (Stundenkette réutilisée) : pertes par chantier, goulot en rouge, conditions de la file ; sans plan → nicht gemessen", () => {
    const k = SZENEN_GEDAECHTNIS.cockpit_kette[0];
    const b = kettenBefund(k.daten);
    expect(b.titel).toMatch(/^22,5 Std\. fehlen in der Kette dieser Woche — Engpass: Nachgewiesen/);
    expect(b.zeilen[0]).toMatchObject({ ton: "rot", tag: "Nachgewiesen", wer: "Baustelle West an der Autobahnausfahrt" });
    expect(b.zeilen.find((z) => z.key === "b|material").grund).toBe("15 Std. im Plan blockiert");
    expect(b.sub).toMatch(/Durchgeführt: .+ · Freigegeben: .+ · Bilanz: /); expect(b.sub).not.toMatch(/nicht gemessen/i);
    expect(kettenBefund({ week: null }).ruhigText).toMatch(/nicht gemessen/);
    expect(WOCHE_LAUFEND.blocks).toHaveLength(3);
  });
  it("AUS : rien ; Berichte monté sur une ligne existante de GfCockpit ; une seule chaîne sur le cockpit (GfKette de HF3) ; même nombre de lignes", () => {
    AUS_FREI(r(h(BerichteZwillingPanel, { berichte: BERICHTE, todos: TODOS })));
    AUS_FREI(r(h(KettenZwillingPanel, { week: WOCHE_LAUFEND, lnState: {} })));
    KARTE.an.add(SCHALTER);
    expect(r(h(KettenZwillingPanel, { week: null }))).toContain("nicht gemessen");
    const f = "src/modules/koordination/components/GfCockpit.jsx";
    aufBestehenderZeile(f, "<BerichteZwillingPanel berichte={ko.berichte} todos={ko.todos} oeffnen={lesen} />");
    aufBestehenderZeile(f, 'import { BerichteZwillingPanel } from "../../zwillingRegler/verhalten/LeitungZwilling.jsx";');
    // Z1 (13.12) : la chaîne n'apparaît qu'une fois sur le cockpit, par le GfKette de HF3 ; F5b n'y monte plus KettenZwillingPanel.
    const src = fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
    expect(src).not.toMatch(/KettenZwillingPanel/);
    expect(src).not.toMatch(/onPeriode = null, week = null, lnState = null/);
    expect(Object.values(VERHALTEN).some((v) => (v.montiert || []).includes(f) && /leitungZwilling\.js$/.test(v.datei) && /Kette/.test(v.text))).toBe(false);
    zeilenGleich(f);
  });
});
