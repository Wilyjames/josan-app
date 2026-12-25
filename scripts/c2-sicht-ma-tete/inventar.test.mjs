// ============================================================
//  C2-SICHT-MA-TETE (lot I152) — QUELS ÉCRANS V2 UN COMPTE MITARBEITER ATTEINT-IL ? (banc pur, arbre de travail)
//  Fermeture des imports (scripts/c2-sicht-ma/pruefen.mjs : importsDe/aufloesen/erreichbar ; App.jsx jamais traversé, la paie
//  jamais lue ni suivie) depuis les racines de l'app MA : MA_WURZELN de pruefen.mjs + les modules que le composant `MA`
//  d'App.jsx (l. ~19530, `screen==="ma"`) monte (relevé à la main, ci-dessous). Le banc fige l'inventaire : un nouvel écran
//  V2 atteint par l'app MA le fait passer au rouge — il faut alors l'ajouter au banc Chromium (sicht-ma-tete.chromium.test.mjs).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { erreichbar, estPaie, HINTER_TUER, MA_WURZELN, kette } from "../c2-sicht-ma/pruefen.mjs";

vi.mock("../../src/lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => ["josan:zwilling_eins_1223", "planspiel:fassung_1223", "planung:bester_plan_vor_senden_1224", "zwilling:stadt_sprechen_1224", "zwilling:nacht_probe_1224"].includes(k) }));
const { ersatzplanGezeigt } = vi.hoisted(() => ({ ersatzplanGezeigt: vi.fn() }));
vi.mock("../../src/modules/zwillingNacht/sofortZeigen.jsx", () => ({ sofortZeigen: ersatzplanGezeigt }));
const { markenTorGeladen } = vi.hoisted(() => ({ markenTorGeladen: vi.fn(async () => false) }));
vi.mock("../../src/modules/v2/anschluss/SignalMarken.jsx", () => ({ torLaden: markenTorGeladen }));
vi.mock("../../src/modules/planspiel1215/host/schalter.js", async (o) => ({ ...(await o()), fassungAn: () => true }));

const WURZEL = process.cwd();
const leser = {
  existe: (rel) => fs.existsSync(path.join(WURZEL, rel)) && fs.statSync(path.join(WURZEL, rel)).isFile(),
  lire: (rel) => { if (estPaie(rel)) throw new Error(`paie : ${rel} n'est jamais lu`); try { return fs.readFileSync(path.join(WURZEL, rel), "utf8"); } catch { return null; } },
};

// modules montés par le composant MA d'App.jsx (imports statiques et `faul(() => import(…))` de ces noms)
export const MA_APP = Object.freeze([
  "src/modules/ma-design/MaHeuteTor.jsx", "src/modules/zwillingRegler/raccord7/MaZwilling.jsx", "src/modules/ma-suche/MaC2SucheTor.jsx",
  "src/modules/ma-einreichen/MaC2Antrag.jsx", "src/modules/chat/components/MaChatSchichten.jsx", "src/modules/assistent/components/AssistentFrage.jsx",
  "src/modules/anschlaege/components/MaAnschlaege.jsx", "src/components/SakraMappe.jsx", "src/modules/material/components/MaterialMaBereich.jsx",
  "src/modules/kraftstoff/components/KraftstoffBereich.jsx", "src/modules/smart/components/JosanBand.jsx", "src/components/MaDokument.jsx",
  "src/modules/notation/components/MaStellungnahme.jsx", "src/modules/maDesign2/stunden/Stunden.jsx", "src/modules/unterkunft/components/MaUnterkunftKommend.jsx",
  "src/modules/maTabbar/MaNav.jsx", "src/modules/smart/components/JosanKnopf.jsx", "src/modules/notifications/components/NotificationBell.jsx",
]);

// EIN KOPF (S7-EINS, clé josan:zwilling_eins_1223 AUS) : Josan charge le jumeau à la demande, derrière la porte de rôle de kopf.js
// (`darf` : qui ouvre la ville ; `buero` : les profils du bureau). Un compte Mitarbeiter n'y passe jamais : le banc « la porte » ci-dessous
// le prouve, clé AN. Ces chargements sont donc nommés mot pour mot, chacun avec son nombre exact ; un de plus est rouge.
// 23.12 (soir) : la même porte sert aussi la liste d'Ersatz (7f3f3c9b313, 398300ef667 : handelnErsatz.js, antwort.js trois fois) et la liste
// « Was brennt? » montrée tout de suite (fe19296cc4b : liegt.js deux fois). Tous sont dans zwillingAntwort, que Josan n'appelle qu'après un oui de zwillingFragt.
export const NUR_BUERO = Object.freeze({
  ...HINTER_TUER,
  // le second chargement du même fichier : marken.js, l'état des marques en mémoire (aucun écran), derrière la même porte
  "src/modules/signale1216/anbindung.js": [...HINTER_TUER["src/modules/signale1216/anbindung.js"], ['import("../v2/anschluss/marken.js")', 1]],
  "src/modules/planspielFassung/josan/kopf.js": [["import('./antwort.js')", 4], ["import('./lesung.js')", 1], ["import('./rechenwerk.js')", 1], ["import('./liegt.js')", 5], ["import('../stadtSprechen/antwort.js')", 2], ["import('../stadtSprechen/genehmigen.js')", 1], ["import('./warum1224.js')", 1], ["import('../../assistent/handelnErsatz.js')", 1], ["import('../../einsatzsteuerung/besterPlan/josan.js')", 2]],   // 24.12 (fe5bede39d8) : « beste Plan » (question et geste « Übernehmen »), à qui écrit au plan seulement
  // 24.12 (15ee740e5e7, S5) : « Josan macht es » lit les Stammdaten et les Anfragen seulement pour qui tatVon() rend un geste ; Mitarbeiter : toujours null, prouvé plus bas
  "src/modules/smart/josanTat.js": [['import("../planspiel1215/host/innen.js")', 1], ['import("../anforderungen/anforderungen.js")', 1]],
  // 24.12 (5a57d9559c5, planspiel:vorbereiten_1224, AUS) : prépare la ville au repos ; un compte qui n'est pas dans PLANSPIEL_PROFILE s'arrête après schalter.js, prouvé plus bas
  "src/modules/planspielFassung/vorbereiten/anstoss.js": [['import("../../zwillingNeu/kern/anschluss.js")', 1], ['import("../../zwillingNeu/kern/faelle.js")', 1], ['import("../../tagesbericht/schalter.js")', 1], ['import("../../tagesbericht/index.js")', 1], ['import("./leitwerk.js")', 1], ['import("../../zwillingNeu/steuerung/schalter.js")', 1], ['import("../../zwillingRegler/etape7/stand.js")', 1], ['import("../../zwillingNeu/steuerung/lesen.js")', 1], ['import("./gemerkt.js")', 1], ['import("../../zwillingNeu/steuerung/Eingang.jsx")', 1], ['import("../../planspiel1215/host/fassungRecht1223.js")', 1], ['import("../../planspiel1215/host/schalter.js")', 2], ['import("../direkt/arbeiter/teileVorab.js")', 1], ['import("../../../supabase.js")', 1], ['import("./stadtDateien.js")', 1], ['import("./stadt.js")', 1]],
});
const ohneBuero = (rel, t) => (NUR_BUERO[rel] || []).reduce((x, [i]) => x.replaceAll(i, "null"), t);
const leserMa = { ...leser, lire: (rel) => { const t = leser.lire(rel); return t == null ? t : ohneBuero(rel, t); } };

// les écrans V2 (.jsx) que l'app MA atteint, et par où ils s'affichent
export const MA_V2_SCHIRME = Object.freeze({
  "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx": "Heute (v2TerrainHeld) — banc Chromium ①②",
  "src/modules/v2/ansicht/maoptionen/MaOptionen.jsx": "sous la carte terrain — banc Chromium ① ; c2-sicht-ma/sicht-ma-c2.test.jsx",
  "src/modules/v2/ansicht/ArbeitsstandMarke.jsx": "dans la carte terrain — banc Chromium ① ; sicht-ma-c2.test.jsx",
  "src/modules/v2/ansicht/Teile.jsx": "dans la carte terrain (V2Stil, NeuMarke, KopieBand) — banc Chromium ①",
  "src/modules/v2/quellen/montage.jsx": "tampon « Stand … » de la carte terrain — banc Chromium ①",
  "src/modules/v2/quellen/QuellStempel.jsx": "idem",
  "src/modules/v2/anschluss/QuellenBand.jsx": "importé par Teile.jsx, non rendu par la carte terrain (aucune ancre) — banc Chromium ①",
  "src/modules/v2/anschluss/QuellenZeitVoll.jsx": "K-R3 : importé par QuellenBand.jsx, rendu seulement avec le droit plan (Mitarbeiter : refus avant) et la clé concept:v2_quellen_zeit_voll_1219 — non rendu",
  // K-R5 (19.12, décision COORD3 (A)) : les lignes par domaine du Büro. Ne peut PAS s'afficher pour un MA : importé par QuellenBand.jsx
  // seulement, que la carte terrain MA ne rend pas (aucune ancre — banc Chromium ①) ; clé concept:v2_domaenen_alle_1219 AUS → jamais monté ;
  // AN, chaque ligne passe le filtre des droits du Verlauf : sans droit, « nicht freigegeben » (ni chiffre ni V1). Couper l'import demandait
  // un fichier épinglé (f5bAppHosts.js, banc ecrans-echt-1218 ⑤) : refusé.
  "src/modules/v2/anschluss/DomaenenZeilen1219.jsx": "importé par QuellenBand.jsx, non rendu par la carte terrain ; clé AUS ; sans droit « nicht freigegeben » — banc Chromium ①",
  // 257dcc3c461 (train 6, V2-MESSWERT, clé fix:v2_messwert_luecken_1220 AUS) : importé par QuellenBand.jsx seulement, monté
  // seulement avec L.darf.plan (Mitarbeiter : non) + la clé + v2QuellenZeitAn ; la carte terrain MA ne rend pas QuellenBand.
  "src/modules/v2/anschluss/MesswertBand1220.jsx": "importé par QuellenBand.jsx, non rendu par la carte terrain ; clé AUS ; sans droit plan rien n'est monté — banc Chromium ①",
  // f319c651f8b (C2-QUELLEN-UNTEN, clé css:v2_quellen_unten_1221 AUS) : Teile.jsx#KopieBand → quellenUnten1221Punkt.js → ce fichier ;
  // il n'enveloppe que <QuellenBand /> (AUS : l'élément tel quel), que la carte terrain MA ne rend pas (aucune ancre — banc Chromium ①).
  "src/modules/v2/ansicht/quellenUnten1221.jsx": "enveloppe QuellenBand dans KopieBand (Teile.jsx), non rendu par la carte terrain ; clé AUS : l'élément tel quel — banc Chromium ①",
  "src/modules/v2/ansicht/warum/Warum.jsx": "importé par Teile.jsx, non rendu par la carte terrain (aucune ancre v2.warum) — banc Chromium ①",
  "src/modules/v2/ansicht/libellen/LibellZeile.jsx": "importé par KraftstoffZwilling.jsx ; l'app MA (KraftstoffAnfrage) n'en rend que KraftstoffPlanHinweis — non rendu",
});

// hôtes et écrans V2 du Büro : jamais atteints par l'app MA
const BUERO = ["ansicht/pilot/pilotHost.jsx", "ansicht/tafel/tafelHost.jsx", "ansicht/stammqualitaet/stammHost.jsx", "ansicht/ressourcen/nachweisHost.jsx",
  "ansicht/fristen/fristenHost.jsx", "ansicht/ergebnis/ergebnisHost.jsx", "ansicht/stadt/stadtHost.jsx", "ansicht/planHost.jsx", "ansicht/mz/host.jsx",
  "ansicht/V2LageKopf.jsx", "ansicht/V2Krise.jsx", "ansicht/V2Dossier.jsx", "ansicht/V2Vergleich.jsx", "ansicht/V2Selbst.jsx", "ansicht/V2WochenplanBand.jsx",
  "ansicht/zwilling/V2Zwilling.jsx", "ansicht/terrain/V2TerrainLeitung.jsx", "kern/appFaul.js"].map((f) => `src/modules/v2/${f}`);

describe("C2-SICHT-MA-TETE · inventaire des écrans V2 de l'app Mitarbeiter", () => {
  const racines = [...MA_WURZELN, ...MA_APP];
  const p = erreichbar(racines, leserMa);

  it("la porte : les chargements du bureau sont nommés, uniques, et fermés à un compte Mitarbeiter, clé allumée", async () => {
    for (const [f, l] of Object.entries(NUR_BUERO)) {
      const t = leser.lire(f);
      expect(l.map(([i]) => t.split(i).length - 1)).toEqual(l.map(([, n]) => n));
      expect((ohneBuero(f, t).replace(/^\s*(\/\/|\*|\/\*).*$/gm, "").match(/\bimport\(/g) || []).length).toBe(0);
    }
    const { zwillingFragt, warumSache, zwillingWaermen, zwillingOeffnen } = await import("../../src/modules/planspielFassung/josan/kopf.js");
    const fragen = ["Was liegt bei mir?", "Was brennt heute?", "Wer kann einspringen?", "Was passiert, wenn Max Muster morgen ausfällt?", "Wer kann die Schicht übernehmen?", "Was ist der beste Plan für diese Woche?", "Zeig mir, was morgen gefährlich ist.", "Was passiert, wenn ich den Urlaub von Max Muster genehmige?"];
    expect(fragen.map((q) => !!zwillingFragt(q, { drole: "chefin" }))).toEqual(fragen.map(() => true));   // contre-épreuve : la porte s'ouvre au bureau
    expect(warumSache("Warum steht das hier?", { drole: "chefin" })).not.toBe(null);
    for (const drole of ["mitarbeiter", "", null, undefined]) {
      expect(fragen.map((q) => zwillingFragt(q, { drole }))).toEqual(fragen.map(() => null));
      expect(warumSache("Warum steht das hier?", { drole })).toBe(null);   // 25.12 : « warum » (warum1224.js), même porte du bureau
      expect(zwillingFragt("Welche Rechnungen sind überfällig?", { drole })).toBe(null);   // 24.12 : le troisième chargement (« thema ») passe par la même porte du bureau
      expect(zwillingOeffnen({ ziel: { haus: "wochenplan" } }, { drole }).ok).toBe(false);
      expect(zwillingOeffnen({ ziel: { uebernehmen: {} } }, { drole }).ok).toBe(false);   // le geste « Übernehmen » du meilleur plan : même porte
      expect(zwillingWaermen({ drole })).toBe(undefined);
    }
    // « Ersatzplan » (sofortTor.js) : la porte de rôle est avant le chargement ; contre-épreuve : la cheffe le reçoit
    const { ausfallSofort, fahrzeugSofort } = await import("../../src/modules/zwillingNacht/sofortTor.js"), { akteurLeserSetzen } = await import("../../src/lib/akteurKarte.js");
    const { setRechteZeilen } = await import("../../src/lib/rechteSpeicher.js");
    setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "ansicht.plan" }]);   // la table des droits, lue : le Mitarbeiter n'y a pas le Wochenplan
    for (const drole of ["mitarbeiter", "", null]) { akteurLeserSetzen(() => ({ drole })); ausfallSofort({ maId: "p1" }); fahrzeugSofort("F1"); }
    akteurLeserSetzen(() => ({ drole: "chefin" })); ausfallSofort({ maId: "p1" });
    await vi.waitFor(() => expect(ersatzplanGezeigt).toHaveBeenCalled()); await new Promise((r) => setTimeout(r, 50));
    expect(ersatzplanGezeigt.mock.calls).toEqual([[{ antrag: { maId: "p1" } }]]); akteurLeserSetzen(null); setRechteZeilen([]);
    // 25.12 : la maison quittée passe par la même porte ; le dossier sous les boutons et la mémoire de la ville ont la leur ; contre-épreuve : la cheffe
    const { hausSofortVor } = await import("../../src/modules/zwillingNacht/sofortTor.js");
    akteurLeserSetzen(() => ({ drole: "mitarbeiter" })); expect((await hausSofortVor("H1"))()).toBe(false); akteurLeserSetzen(null);
    const { dossierLaden } = await import("../../src/components/loesen/dossierTor.js"), geholt = vi.fn(async () => "da");
    for (const drole of ["mitarbeiter", "", null, undefined]) expect(await dossierLaden({ drole }, geholt)).toBe(null);
    expect(await dossierLaden(null, geholt)).toBe(null); expect(geholt).not.toHaveBeenCalled(); expect(await dossierLaden({ drole: "chefin" }, geholt)).toBe("da");
    const { hausLesen, kennt } = await import("../../src/lib/zwilling/loesen/beweis-ressourcen.js"), stand = vi.fn(async () => null), ding = [{ id: "fahrzeug:F1" }];
    for (const drole of ["mitarbeiter", "", null]) { akteurLeserSetzen(() => ({ drole })); await expect(hausLesen("fuhrpark", { stand, jetzt: () => new Date() })).rejects.toThrow("nicht gelesen"); }
    expect(stand).not.toHaveBeenCalled(); akteurLeserSetzen(() => ({ drole: "mitarbeiter" })); expect(kennt("fahrzeug", ding)).toBe(false); akteurLeserSetzen(() => ({ drole: "chefin" })); expect(kennt("fahrzeug", ding)).toBe(true);
    await expect(hausLesen("fuhrpark", { stand, jetzt: () => new Date() })).rejects.toThrow("nicht gelesen"); expect(stand).toHaveBeenCalledTimes(1); akteurLeserSetzen(null);   // contre-épreuve : la cheffe arrive jusqu'à la lecture
    const { handFensterMelden } = await import("../../src/modules/planspiel1215/host/plan1222/hand/fenster.js");
    for (const drole of ["mitarbeiter", "", null, undefined]) expect(handFensterMelden({ weeks: [] }, () => true, () => drole)).toBe(null);   // toutes les clés allumées
    expect(handFensterMelden({ weeks: [] }, () => true, () => "chefin")).not.toBe(null); handFensterMelden(null);
    const { stadtLesung, stadtOffen } = await import("../../src/lib/gedaechtnisEins1224/stadtTor.js");
    expect(stadtOffen("chefin")).toBe(true); for (const drole of ["mitarbeiter", "", null, undefined]) { expect(stadtOffen(drole)).toBe(false); expect(await stadtLesung(drole)).toBe(null); }
    // « Schon getan » (anbindung.js) : les marques des signaux ne sont jamais chargées pour un Mitarbeiter ; contre-épreuve : la cheffe
    const { signalMarkenBereit } = await import("../../src/modules/signale1216/anbindung.js");
    for (const drole of ["mitarbeiter", "", null, undefined]) await signalMarkenBereit(drole);
    expect(markenTorGeladen).not.toHaveBeenCalled();
    await signalMarkenBereit("chefin"); expect(markenTorGeladen).toHaveBeenCalledTimes(1);
    const { tatVon } = await import("../../src/modules/smart/josanTat.js"), sache = { was: "Etwas fehlt", bei: "einsatzleiter" };
    expect(tatVon(sache, "chefin")).toMatchObject({ art: "relais" });   // contre-épreuve : au bureau, Josan a un geste
    for (const drole of ["mitarbeiter", "", null, undefined]) for (const e of [sache, { ...sache, bei: "" }, { ...sache, meins: false }]) expect(tatVon(e, drole)).toBe(null);
    const { vorbereiten, _vergessen } = await import("../../src/modules/planspielFassung/vorbereiten/anstoss.js"), { PLANSPIEL_PROFILE } = await import("../../src/modules/planspiel1215/host/schalter.js");
    for (const [profil, soll] of [["mitarbeiter", []], ["chefin", ["seiten", "liste", "stadt"]]]) {
      const ruf = []; _vergessen();
      await vorbereiten({ an: () => true, wer: () => "k1", profil: () => profil, darf: async (p) => PLANSPIEL_PROFILE.includes(p), seiten: async () => { ruf.push("seiten"); }, liste: async () => { ruf.push("liste"); }, stadt: async () => { ruf.push("stadt"); } });
      expect(ruf, profil).toEqual(soll);
    }
  }, 60_000);   // le premier import de Josan compile tout son arbre : 10 s machine chargée

  it("toutes les racines existent", () => {
    expect(racines.filter((r) => !leser.existe(r))).toEqual([]);
  });

  it("les écrans V2 (.jsx) atteints sont exactement ceux de MA_V2_SCHIRME", () => {
    const v2 = [...p.keys()].filter((f) => /^src\/modules\/v2\/.*\.jsx$/.test(f)).sort();
    expect(v2).toEqual(Object.keys(MA_V2_SCHIRME).sort());
  });

  it("aucun hôte ni écran V2 du Büro, ni la porte des écrans à la demande (appFaul), n'est atteint", () => {
    const da = BUERO.filter((f) => p.has(f)).map((f) => kette(p, f).join(" > "));
    expect(da).toEqual([]);
  });

  it("le composant MA d'App.jsx ne monte aucun relais V2 d'App (ZwVh / f5bAppHosts)", () => {
    const app = fs.readFileSync(path.join(WURZEL, "src/legacy/App.jsx"), "utf8").split("\n");
    const von = app.findIndex((l) => /^function MA\(\{/.test(l));
    expect(von).toBeGreaterThan(0);
    const bis = app.findIndex((l, i) => i > von && /^function (?!Ma)[A-Z]/.test(l));
    const teil = app.slice(von, bis < 0 ? app.length : bis).join("\n");
    expect(teil).not.toMatch(/\bZwVh\./);
    expect(teil).not.toMatch(/modules\/v2\//);
  });
});
