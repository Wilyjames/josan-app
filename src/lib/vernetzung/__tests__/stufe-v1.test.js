// ============================================================
//  VERNETZUNG V1 (17.12.2026) — banc du lecteur unique (client) : les cas communs, la correspondance 0–3 → 0–5,
//  le texte allemand, la pureté du fichier, et la clé AUS (aucun fichier de l'app n'importe le module).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { stufeFuer, netzZuStufe, netzDeckel, NETZ_ZU_STUFE, VERNETZUNG_SCHALTER, grundText } from "../stufe.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { FAELLE, quellenVon } from "./_faelle-v1.js";
const V2_LESER = ["src/lib/storage.js", "src/modules/bestaetigung/repository.js" /* Z4 25.12. : liest nur den Schlüssel planung:nur_einsatzleitung_1225 (nurVorschlagAn) */, "src/lib/torwache.js", "src/supabase.js", "src/modules/fuhrpark/repository.js", "src/modules/projekte/repository.js", "src/modules/projekte/nachtragTerrainRepository.js" /* K7 25.12 : pontHoerer.js seul, la file des gestes faits avant le pont */,
  "src/modules/assistent/voll1224/aushang1226.js" /* SMART-4, 26.12. : nur, wen ein Aushang erreicht (wirkung/projekteHinweise1223.js, aushangQuellen), dieselbe Regel wie der Schirm */, "src/modules/assistent/voll1224/rest1225.js" /* S2, Zug 45 : nur, wer angemeldet ist (ich.js) */, "src/modules/assistent/voll1224/lnPruefen.js" /* Zug 43 : nur, wer angemeldet ist (ich.js) */, "src/modules/assistent/voll1224/zwillingNacht.js" /* JUMEAU-2 : Einspruch, nur auf den Druck « Stoppen » */, "src/modules/zwillingNeu/steuerung/lesen.js", "src/modules/zwillingNeu/steuerung/modell.js" /* JUMEAU-2 : liest die ganze Liste und die Namen der Gesten */, "src/modules/assistent/wissen/fragen-quellen/zwilling.js", "src/lib/autopilot/autopilot.js", "src/lib/zwilling/katalog.js", "src/modules/tagesbericht/netzSteuerung.js",
  "src/modules/zwillingRegler/etape7/ReglerSeite.jsx", "src/modules/zwillingRegler/selbst/selbst.js",
  "src/data/backendFlag.js", "src/modules/zwillingRegler/vernetzung/SchutzRegler.jsx",
  "src/modules/zwillingRegler/vernetzung/KettenRegler.jsx",   // + V4 : l'écran des chaînes
  "src/modules/zwillingRegler/leitstand/einstellungSofort1225.js" /* 25.12 : relit niveaux et plafonds quand un réglage change ailleurs */, "src/modules/zwillingRegler/premium/MeinZwillingD1.jsx", "src/modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx",
  "src/modules/zwillingRegler/vernetzung/auftragKlartext.js",   // FONCTIONS-1 (25.12.) : la phrase d'une porte (`worauf`) se lit dans le registre des gestes
  "src/modules/datencenter/registerNachfuehrung.js",
  // + PUPITRE 1217 (fenêtre P) : le Steuerpult lit le niveau (stufe.js), les ordres (ausfuehren.js), les chaînes (ketten.gen.js), relit après réglage (leser.js)
  "src/modules/planspiel1215/lesen/pupitre.js", "src/modules/planspiel1215/host/pupitre/pupitreDaten.js", "src/modules/planspiel1215/host/pupitre/motor.js", "src/modules/zwillingRegler/vernetzung/pultPorten.js", "src/modules/planspiel1215/host/pupitre/probe.js", "src/modules/planspiel1215/host/innenMotor.jsx",   // + lot 53 (C, c-probe-fix 4aa7b552bd) : la Probe du pupitre lit les chaînes (ketten.gen.js) pour annoncer la Stufe wirksam, lecture seule · + innenMotor.jsx:24 : l'intérieur « zentrale » charge le lecteur de la Vernetzung (leser.js) à l'ouverture, lecture seule
  // + 18.12 (coordination, pose k) : B56 « pont » (logEreignis du Verlauf annonce la fin d'un Ablauf fait à la main, pont.js chargé clé AN) ; V2-SELBST 3b : la V2 lit le niveau ln par la Vernetzung (tore.js, zulaessigkeit.js), jamais l'inverse
  // + 18.12 (B, LOT 57-59 « pont ») : fin d'un Ablauf fait à la main, annoncée par pontEnde / pontGemeldet (pontHoerer.js, clé vernetzung:pont_1218, AUS : rien) — befehle.js, planSenden.js, unterkunft/planBedarf.js, unterkunft/repository.js
  "src/lib/befehle.js", "src/modules/einsatzsteuerung/planSenden.js", "src/modules/unterkunft/planBedarf.js", "src/modules/unterkunft/repository.js",
  // + 18.12 (B, LOT 60 « pont projekte ») : pontEnde explicite — anschlaege/hooks.js, projektierung/PlanungAusSipla.jsx, projektierung/ProjektierungBereich.jsx
  // + 23.12 (P1) : projekte/vertragsdaten.js, même appel : la fin de « Projekt aufsetzen » après l'enregistrement, l'id du projet seulement
  "src/modules/projekte/vertragsdaten.js",
  "src/modules/anschlaege/hooks.js", "src/modules/projektierung/components/PlanungAusSipla.jsx", "src/modules/projektierung/components/ProjektierungBereich.jsx",
  "src/lib/verlauf.js", "src/modules/v2/" + "ausfuehrung/tore.js", "src/modules/v2/" + "autonomie/zulaessigkeit.js",
  // + 18.12 (LOT E, fenêtre DOSSIER) : l'écran d'exécution des dossiers agit par l'exécuteur UNIQUE de la Vernetzung (ausfuehren.js, gesten.js) — clé concept:v2_ausfuehrung_1218
  "src/modules/v2/" + "ansicht/ausfuehrung/V2Ausfuehrung.jsx",
  // + 20.12 (LOT 7, dffcd79e0e, clé concept:v2_selbst_faelle_liste_1220 AUS, fiche concept-v2-selbst-faelle-liste-1220.md) : la liste des cas
  //   lit la table générée ABLAUF_DOMAENE (domaenen.gen.js, l.16) pour donner le domaine d'un Ablauf — lecteur pur, aucun exécuteur, aucune écriture
  "src/modules/v2/" + "ansicht/selbst/faelleListe1220.js",
  "src/modules/v2/" + "ansicht/entscheidung/EntscheidungAnlegen.jsx",   // A2 (19.12) : l'écran Entscheidung anlegen — stufeHandeln / neinSagen (exécuteur unique), gestenAlle ; clé concept:v2_entscheidung_anlegen_1219 AUS : non monté
  // + 18.12 (PLANSPIEL-2 E6, clé planspiel:quartier_autopilot_1218 AUS) : le quartier Autopilot / Vernetzung lit le plafond réel des
  //   Schutz-Regler (stufe.js#netzDeckel, fichier pur) — lecteur pur du Planspiel, aucune écriture, aucun exécuteur
  // + 22.12 (C2-PLAN-1222 MOTOR, ee88d163ef3, clé planspiel:plan_konzept_1222 AUS : non chargé) : la ville lit la file des ordres par la
  //   porte existante (AUFTRAG_PORTEN.lesen, seulement si ausfuehrerAn()) — lecture seule, gardée ci-dessous
  "src/modules/planspiel1215/host/plan1222/motor/lesen.js",
  // + 22.12 (K7, compte 4, clé planspiel:ville_autopilot_1222 AUS : non chargé) : les traces de l'autopilote lisent la table générée
  //   ABLAUF_DOMAENE (domaenen.gen.js) pour nommer le domaine d'un ordre — fichier pur, aucun exécuteur ; gardé ci-dessous
  "src/modules/planspiel1215/host/plan1222/ville-autopilot/spuren.js",
  // + 23.12 (K7, compte 4) : une Einspruchsfrist passée n'est plus « en cours » ; la file jugée lit la même table générée ABLAUF_DOMAENE — aucun exécuteur ; gardé ci-dessous
  "src/modules/planspiel1215/host/plan1222/motor/lauf.js",
  // + 23.12 (h96, le direct) : la page lit les niveaux réglés par la porte de lecture (leserRpc.js) et trois tables générées ; ged.js ne fait que nommer un fichier ; aucun
  //   ordre, aucun exécuteur — gardé ci-dessous
  "src/modules/planspielFassung/direkt/bauer/ged.js", "src/modules/planspielFassung/direkt/teile/ablaufBild.js",
  // + 25.12 (Zug 49) : avant une relecture, la ville oublie les niveaux gardés et les relit ; lecture seule, gardée ci-dessous
  "src/modules/planspielFassung/direkt/vergessen.js",
  // + 23.12 (C2-ANTWORTEN, clé planspiel:fassung_antwort_1223 AUS : non chargé) : l'oreille des réponses agit par l'exécuteur UNIQUE (jaSagen,
  //   neinSagen, rueckgaengigMachen), après le Ja d'une personne dans la feuille ; vertrag.js ne prend que le texte d'une limite — gardé ci-dessous
  "src/modules/planspielFassung/antwort/AntwortEmpfang.jsx", "src/modules/planspielFassung/antwort/vertrag.js",
  // + 23.12 (Z1, Z2, compte 4, clé zwilling:nach_planspiel_1223 AUS : non chargés) : Mein digitaler Zwilling et la Steuerung agissent par l'exécuteur
  //   UNIQUE (ausfuehren.js, gesten.js, lauf.js) ; beginn.js lit deux tables générées, sans exécuteur
  "src/modules/verwaltung/anforderungSammeln.js" /* JUMEAU-2 24.12. : fasst die Dokument-Bitten eines Laufs je Person in eine Glocke zusammen ; die Aufträge selbst laufen wie bisher */,
  "src/modules/zwillingNacht/ersatzTun.js" /* SMART-3 24.12. : der Ausführer des Schritts « Ersatz über die Ersatzkette einplanen » (nur im Kommentar genannt) */, "src/modules/zwillingNacht/sofortStufe.js" /* SMART-3 24.12. : liest die Stufe und stellt den Auftrag durch stufeHandeln, die gemeinsame Tür */,
  "src/modules/autopilotRessourcen/schalter.js" /* 25.12. : seul seulement si réglé exprès */, "src/modules/zwillingNeu/mein/LnStand1225.jsx" /* JUMEAU-3 : liest, ob eine LN-Anforderung angekündigt ist */, "src/modules/zwillingNeu/ablaeufe/lohnAuftraege.js" /* Z4 : die vorbereiteten Lohn-Aufträge im Lohn-Monat */, "src/modules/zwillingNeu/ablaeufe/lohnStufen.js" /* Z4 : liest, ob die fünf Lohn-Abläufe eingestellt sind */, "src/modules/zwillingNeu/mein/auftraege.js", "src/modules/zwillingNeu/mein/Auftraege.jsx" /* 39af34a8bea (24.12) : le nom de la case d'un ordre (pflege1223.js#zusatzGeste, une table) ; aucun exécuteur */, "src/modules/zwillingNeu/mein/Angekuendigt1225.jsx" /* 25.12 : « Einspruch » und Name des angekündigten Schritts */, "src/modules/zwillingNeu/mein/MeinZwillingTor.jsx", "src/modules/zwillingNeu/steuerung/Host.jsx", "src/modules/zwillingNeu/steuerung/beginn.js",
  "src/modules/planspiel1215/lesen/zentrale.js"].sort();   // + V6.verw.2 : l'inscription lit le niveau réglé (lauf.js, import dynamique sous la clé)   // + V5 : la carte des ordres   // + V3 : la carte des clés, l'écran des plafonds

describe("VERNETZUNG V1 · stufeFuer : un ordre, une réponse", () => {
  for (const f of FAELLE) it(`cas ${f.nr} — ${f.was}`, () => {
    const r = stufeFuer(f.ziel, quellenVon(f));
    expect({ stufe: r.stufe, quelle: r.quelle, deckel: r.deckel, deckelQuelle: r.deckelQuelle, wirksam: r.wirksam, ohneEinspruch: r.ohneEinspruch }).toEqual(f.soll);
  });
  it("Netz 0–3 → 0, 2, 4, 4 ; plafonds paie 0, Schutz 2, sinon 4 ; hors échelle → null", () => {
    expect([0, 1, 2, 3].map(netzZuStufe)).toEqual([0, 2, 4, 4]);
    expect([netzZuStufe(4), netzZuStufe(-1), netzZuStufe("2"), netzZuStufe(null)]).toEqual([null, null, null, null]);
    expect([netzDeckel("paie"), netzDeckel("kunde"), netzDeckel(null)]).toEqual([0, 2, 4]);
    expect(Object.isFrozen(NETZ_ZU_STUFE)).toBe(true);
  });
  it("sans source du tout : défaut 1, aucun plafond ; entrées vides tolérées", () => {
    expect(stufeFuer()).toMatchObject({ stufe: 1, quelle: "standard", wirksam: 1, deckelQuelle: "keiner" });
    expect(stufeFuer({ schritt: "x" }, { netz: { "schritt:x": 9 } }).quelle).toBe("standard");
  });
  it("le domaine se lit dans la table générée quand l'appelant ne le donne pas", () => {
    const [id, d] = Object.entries(ABLAUF_DOMAENE).find(([, x]) => x === "verw");
    expect(stufeFuer({ ablauf: id }, { domaenen: { verw: 3 }, ablaufDomaene: ABLAUF_DOMAENE })).toMatchObject({ stufe: 3, quelle: "domaene" });
    expect(d).toBe("verw");
    expect(Object.values(ABLAUF_DOMAENE).filter((x) => x === "lohn").length).toBeGreaterThan(0);
  });
  it("le texte affiché est allemand et dit le plafond", () => {
    expect(grundText(3, "katalogzeile", 4, "katalogzeile", 3)).toBe("Stufe 3 aus der Katalogzeile");
    expect(grundText(5, "katalogzeile", 1, "katalogzeile", 1)).toBe("Stufe 5 aus der Katalogzeile, gedeckelt auf 1 (Grenze der Katalogzeile)");
    expect(grundText(1, "standard", 0, "lohn", 0)).toBe("Stufe 1 Standard, gedeckelt auf 0 (Lohn)");
  });
});

// K-TROUS-FILS : git grep avec la pathspec COMPLÈTE de paie (positif « src » de 1er niveau : les exclusions tiennent).
const PAIE_PATHSPEC = [];
describe("VERNETZUNG V1 · fichier pur et clé AUS", () => {
  const RACINE = process.cwd();
  it("stufe.js n'importe rien (ni I/O, ni horloge)", () => {
    const t = fs.readFileSync(path.join(RACINE, "src/lib/vernetzung/stufe.js"), "utf8");
    expect(/^\s*import\s/m.test(t)).toBe(false);
    expect(/Date\.now|new Date|fetch\(|supabase/.test(t.replace(/\/\/.*$/gm, ""))).toBe(false);
    expect(VERNETZUNG_SCHALTER).toBe("concept:vernetzung_1217");
  });
  // V2 (17.12) : les quatre lecteurs importent leser.js (clé vernetzung:leser_1217) — la liste est FERMÉE ; personne d'autre.
  it("seuls les lecteurs branchés par V2 importent src/lib/vernetzung (liste fermée)", () => {
    let out; try { out = execFileSync("git", ["grep", "-l", "-E", "from ['\"][./]*(lib/)?vernetzung/|lib/vernetzung/", "--", "src", ...PAIE_PATHSPEC], { cwd: RACINE, encoding: "utf8" }); } catch { out = ""; }
    const nutzer = out.split("\n").filter(Boolean).filter((f) => !f.startsWith("src/lib/vernetzung/") && !f.includes("/__tests__/"));   // les bancs lisent la Vernetzung pour la prouver : hors liste
    expect(nutzer.sort()).toEqual(V2_LESER);
  });
  it("la source « Zwilling » de Wily ne fait que LIRE les ordres (24.12.)", () => {
    const t = fs.readFileSync(path.join(RACINE, "src/modules/assistent/wissen/fragen-quellen/zwilling.js"), "utf8");
    expect([...new Set([...t.matchAll(/AUFTRAG_PORTEN\.(\w+)/g)].map((m) => m[1]))].sort()).toEqual(["lesen", "stopp"]);
    expect([...t.matchAll(/AUFTRAG_PORTEN\.stopp\(([^)]*)\)/g)].map((m) => m[1])).toEqual([""]);
    // « stopp » LIT l'état du frein (aucun paramètre, une fonction « …_lesen ») : il n'arrête rien
    expect(fs.readFileSync(path.join(RACINE, "src/lib/vernetzung/ausfuehren.js"), "utf8")).toContain('stopp: () => rpc("zwilling_bereich_stopp_lesen", {}),');
    expect(t).not.toMatch(/stufeHandeln|auftragAusfuehren|faelligeAusfuehren|jaSagen|neinSagen|AUFTRAG_PORTEN\[/);
  });
  it("Wily « heute Nacht stoppen » dit seulement Non ; la Steuerung lit la file et un nom de geste (24.12.)", () => {
    const liest = (f) => fs.readFileSync(path.join(RACINE, "src/modules", f), "utf8"), n = liest("assistent/voll1224/zwillingNacht.js"), l = liest("zwillingNeu/steuerung/lesen.js"), m = liest("zwillingNeu/steuerung/modell.js");
    expect(n).toContain("neinSagen("); expect(n).not.toMatch(/stufeHandeln|auftragAusfuehren|faelligeAusfuehren|jaSagen|rueckgaengigMachen|AUFTRAG_PORTEN[.[]|\.(insert|update|upsert|delete)\(|\bsSet\(/);
    expect([...l.matchAll(/AUFTRAG_PORTEN\.(\w+)/g)].map((x) => x[1])).toEqual(["lesen"]);
    expect([...m.matchAll(/lib\/vernetzung\/([\w.]+)/g)].map((x) => x[1])).toEqual(["gesten.js"]);
    expect([...liest("assistent/voll1224/lnPruefen.js").matchAll(/lib\/vernetzung\/([\w.]+)/g)].map((x) => x[1])).toEqual(["ich.js"]);
    for (const t of [l, m]) expect(t).not.toMatch(/stufeHandeln|auftragAusfuehren|faelligeAusfuehren|jaSagen|neinSagen|AUFTRAG_PORTEN\[/);
  });
  it("plan1222/motor/lesen.js ne fait que LIRE la file : ni oui, ni non, ni ordre posé, ni retour", () => {
    const t = fs.readFileSync(path.join(RACINE, "src/modules/planspiel1215/host/plan1222/motor/lesen.js"), "utf8");
    expect([...t.matchAll(/AUFTRAG_PORTEN\.(\w+)/g)].map((m) => m[1])).toEqual(["lesen"]);
    expect(t).toContain("ausfuehrerAn() ? auftraegeGanz(AUFTRAG_PORTEN.lesen) : null");   // auftraegeGanz.js (24.12.) : la même lecture, sans perdre les ordres au-delà des 200 derniers
    expect(t).not.toMatch(/stufeHandeln|auftragAusfuehren|neinSagen|AUFTRAG_PORTEN\[/);
  });
  it("plan1222/ville-autopilot/spuren.js ne prend de la Vernetzung que la table des domaines", () => {
    const t = fs.readFileSync(path.join(RACINE, "src/modules/planspiel1215/host/plan1222/ville-autopilot/spuren.js"), "utf8");
    expect([...t.matchAll(/^import .*lib\/vernetzung\/.*$/gm)].map((m) => m[0])).toEqual(['import { ABLAUF_DOMAENE } from "../../../../../lib/vernetzung/domaenen.gen.js";', 'import { istGekuerzt } from "../../../../../lib/vernetzung/auftraegeGanz.js";']);   // istGekuerzt : pur (manque-t-il des ordres ?)
    expect(t).not.toMatch(/import\(|stufeHandeln|auftragAusfuehren|neinSagen|AUFTRAG_PORTEN/);
  });
  it("plan1222/motor/lauf.js ne prend de la Vernetzung que la table des domaines", () => {
    const t = fs.readFileSync(path.join(RACINE, "src/modules/planspiel1215/host/plan1222/motor/lauf.js"), "utf8");
    expect([...t.matchAll(/^import .*lib\/vernetzung\/.*$/gm)].map((m) => m[0])).toEqual(['import { ABLAUF_DOMAENE } from "../../../../../lib/vernetzung/domaenen.gen.js";']);
    expect(t).not.toMatch(/import\(|stufeHandeln|auftragAusfuehren|neinSagen|AUFTRAG_PORTEN/);
  });
  it("le direct (planspielFassung) ne prend de la Vernetzung que la lecture et des tables : ni oui, ni non, ni ordre", () => {
    const D = "src/modules/planspielFassung/direkt/", liest = (f) => fs.readFileSync(path.join(RACINE, D + f), "utf8");
    const aus = (t) => [...new Set([...t.matchAll(/lib\/vernetzung\/([\w./]+)/g)].map((m) => m[1]))].sort();
    const ged = liest("bauer/ged.js"), bild = liest("teile/ablaufBild.js"), weg = liest("vergessen.js");
    expect(aus(ged)).toEqual(["jaVeraltet1220.js"]);
    expect(aus(weg)).toEqual(["leser.js", "leserRpc.js"]);
    expect(aus(bild)).toEqual(["autoMax.gen.json", "ereignisse.gen.js", "leserRpc.js", "luecken.gen.js"]);
    expect([...bild.matchAll(/leserAufruf\('(\w+)'/g)].map((m) => m[1])).toEqual(["zwilling_ablauf_stufen_lesen"]);
    for (const t of [ged, bild, weg]) expect(t).not.toMatch(/stufeHandeln|auftragAusfuehren|neinSagen|AUFTRAG_PORTEN|\.(insert|update|upsert|delete)\(/);
  });
  it("l'oreille des réponses : l'exécuteur commun seulement, par des portes données, aucune écriture à elle", () => {
    const A = "src/modules/planspielFassung/antwort/", liest = (f) => fs.readFileSync(path.join(RACINE, A + f), "utf8");
    const e = liest("AntwortEmpfang.jsx"), v = liest("vertrag.js"), t = liest("tun.js");
    expect(e).toContain('import { AUFTRAG_PORTEN, jaSagen, neinSagen, rueckgaengigMachen, vorschlagAnnehmen } from "../../../lib/vernetzung/ausfuehren.js";');
    expect([...v.matchAll(/lib\/vernetzung\/([\w./]+)/g)].map((m) => m[1])).toEqual(["gesten.js"]);
    for (const q of [e, v, t]) expect(q).not.toMatch(/stufeHandeln|auftragAusfuehren|faelligeAusfuehren|\.(insert|update|upsert|delete)\(|\bsSet\(/);
  });
  it("Zwilling neu : la Steuerung lit des tables et défait ; seul « Mein digitaler Zwilling » dit Ja ou Nein ; aucun ne pose d'ordre", () => {
    const liest = (f) => fs.readFileSync(path.join(RACINE, "src/modules/zwillingNeu", f), "utf8"), aus = (t) => [...new Set([...t.matchAll(/lib\/vernetzung\/([\w./]+)/g)].map((m) => m[1]).filter((x) => /\.js$/.test(x)))].sort();
    const beginn = liest("steuerung/beginn.js"), host = liest("steuerung/Host.jsx"), mein = liest("mein/MeinZwillingTor.jsx");
    expect([...beginn.matchAll(/^import .*lib\/vernetzung\/([\w.]+)/gm)].map((m) => m[1])).toEqual(["ereignisse.gen.js", "luecken.gen.js"]);
    expect(aus(host)).toEqual(["ausfuehren.js", "gesten.js", "lauf.js"]); expect(host).not.toMatch(/stufeHandeln|auftragAusfuehren|faelligeAusfuehren|vernetzungLauf|jaSagen|neinSagen|AUFTRAG_PORTEN/);
    expect(aus(mein)).toEqual(["ausfuehren.js", "domaenen.gen.js", "gesten.js", "lauf.js"]);   /* domaenen.gen.js : une table (Ablauf → Bereich), pour dire « angehalten » */ expect(mein).not.toMatch(/stufeHandeln|AUFTRAG_PORTEN\.(?!lesen)\w+/);
  });
  it("domaenen.gen.js est à jour (généré par script)", () => {
    expect(() => execFileSync("node", ["scripts/vernetzung/domaenen-bauen.mjs", "--check"], { cwd: RACINE, encoding: "utf8" })).not.toThrow();
  });
});
