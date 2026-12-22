// ============================================================
//  fix:dossier_audit_3_1219 (compte 3, K-DOSSIER-AUDIT-3, 19.12) — clé AN : une lecture tombée n'est jamais un « vide ».
//  ① le lecteur : leerText rend le texte d'hier sauf clé « an » ET lecture tombée ; auditQuellen null clé AUS.
//  ② les écrans, clé AN, avec et sans panne (registre Lesefehler ; requête en erreur) : Datencenter · Dossiers,
//    Disposition · Posteingang (3 profils), KommTeam ; le fil Dispo reste celui d'hier (fichier gardé) ; sans panne : le texte d'hier.
//  ③ gardes : chaque fichier touché a le même nombre de lignes que 96a863913d et chaque ligne changée porte la clé ;
//    DossierSchirm.jsx intouché (audité : déjà « nicht gelesen » par section) ; aucun import de paie ; aucun lookbehind ;
//    aucun px ; aucun fichier épinglé ; DispoChatFaeden.jsx intouché (garde ma-chat-sprache-ui ⑥ : seul le brouillon y passe).
//  Données inventées. Paie : jamais lue (attrape par nom, surveillant de C).
// ============================================================
import fs from "node:fs";
import { vorParcours } from "../c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { leerText, auditQuellen, dossierAudit3An, DOSSIER_AUDIT_3_SCHALTER, NICHT_GELESEN } from "../../lib/dossierAudit3_1219.js";
import DatencenterDossiers from "../../modules/datencenter/components/DatencenterDossiers.jsx";
import DispoPosteingang from "../../modules/chat/components/DispoPosteingang.jsx";
import { DispoFaden } from "../../modules/chat/components/DispoChatFaeden.jsx";
import KommTeam from "../../modules/dispoteam/komm/KommTeam.jsx";
import { ohneReiterEmoji, reiterKomplementListe } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const WURZEL = path.resolve(__dirname, "../../..");
const BASIS = "96a863913d";
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const AN = { [DOSSIER_AUDIT_3_SCHALTER]: "an" };
afterEach(() => { schalterLeserSetzen(null); _leseFehlerVergessen(); });
const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
const R = (el, client = qc()) => r(h(QueryClientProvider, { client }, el));
const tt = (x) => x;
const faellt = (...k) => k.forEach((x) => leseFehlerMelden(x, Object.assign(new Error("banc : 503"), { status: 503 })));

describe("① le lecteur", () => {
  it("clé « an » seulement ; leerText et auditQuellen", () => {
    for (const [w, e] of [["an", true], ["AN", false], ["aus", false], ["true", false], ["", false], [undefined, false]]) {
      schalterLeserSetzen(() => (w === undefined ? {} : { [DOSSIER_AUDIT_3_SCHALTER]: w }));
      expect(dossierAudit3An(), String(w)).toBe(e);
      expect(leerText(true, "neu", "alt")).toBe(e ? "neu" : "alt");
      expect(leerText(false, "neu", "alt")).toBe("alt");
      expect(auditQuellen(["k"])).toEqual(e ? ["k"] : null);
    }
  });
  it("les textes disent « nicht gelesen », jamais « keine » ni un 0", () => {
    for (const t of Object.values(NICHT_GELESEN)) { expect(t).toMatch(/nicht gelesen/); expect(t).not.toMatch(/\bkeine?\b|\b0\b/i); }
  });
});

describe("② les écrans, clé AN", () => {
  it("Datencenter · Dossiers : lecture tombée → « Dokumente nicht gelesen » ; lue et vide → le texte d'hier", () => {
    schalterLeserSetzen(() => AN);
    const d = { gruppen: [], ohneZeiger: [], systemErzeugt: [], deckungGemessen: true, fehlendeQuellen: null };
    expect(R(h(DatencenterDossiers, { dossiers: d, onFiche: () => {}, nichtGelesen: true }))).toContain(NICHT_GELESEN.dokumente);
    const ok = R(h(DatencenterDossiers, { dossiers: d, onFiche: () => {} }));
    expect(ok).toContain("Noch keine Dokumente einem Objekt zugeordnet."); expect(ok).not.toContain("nicht gelesen —");
  });
  for (const drole of ["einsatzleiter", "unterkunft", "verwaltung"]) {
    it(`Posteingang (${drole}) : index ou fil d'Abteilung tombé → « Nachrichten nicht gelesen » ; requête en erreur → idem`, () => {
      schalterLeserSetzen(() => AN);
      const P = { drole, michId: "m-banc", michName: "Banc" };
      expect(R(h(DispoPosteingang, P))).toContain("Noch keine Nachricht von einem Mitarbeiter an deine Abteilung.");
      faellt("state:chatindex");
      expect(R(h(DispoPosteingang, P))).toContain(NICHT_GELESEN.nachrichten);
      _leseFehlerVergessen(); faellt("chat:konv:a_dispo_banc");
      expect(R(h(DispoPosteingang, P))).toContain(NICHT_GELESEN.nachrichten);
      _leseFehlerVergessen(); faellt("chat:konv:b_baustelle_1");   // un fil de Baustelle : pas la boîte des Abteilungen
      expect(R(h(DispoPosteingang, P))).not.toContain(NICHT_GELESEN.nachrichten);
      _leseFehlerVergessen();
      const c = qc(); c.getQueryCache().build(c, { queryKey: ["chat-abt-buero", drole, "m-banc", 0] }).setState({ status: "error", error: new Error("banc") });
      expect(R(h(DispoPosteingang, P), c)).toContain(NICHT_GELESEN.nachrichten);
    });
  }
  it("fil Dispo (DispoChatFaeden.jsx) : NON corrigé — fichier gardé par ma-chat-sprache-ui ⑥ ; clé AN, panne : le texte d'hier", () => {
    schalterLeserSetzen(() => AN);
    faellt("chat:konv:a_dispo_banc");
    expect(R(h(DispoFaden, { faden: { id: "a_dispo_banc", abteilungId: "dispo" }, me: { id: "m-banc", name: "Banc" }, tt, drole: "einsatzleiter" }))).toContain("Noch keine Nachricht");
  });
  it("KommTeam : se rend clé AN, avec et sans panne, sans erreur ; « nicht gelesen » seulement avec la panne", () => {
    schalterLeserSetzen(() => AN);
    const K = () => R(h(KommTeam, { ich: { email: "banc@invalid.de", name: "Banc" }, dispoProfiles: {}, dispoMsgs: [], praesenz: {} }));
    const ok = K(); expect(ok).not.toContain(NICHT_GELESEN.kontakte);
    faellt("state:dispoprofiles"); const p = K();
    if (ok.includes("Keine Kontakte")) expect(p).toContain(NICHT_GELESEN.kontakte);   // le volet Kontakte n'est rendu qu'ouvert : alors le texte change
  });
});

describe("③ gardes", () => {
  const DATEIEN = ["src/modules/chat/components/DispoPosteingang.jsx", "src/modules/datencenter/components/DatencenterDossiers.jsx",
    "src/modules/datencenter/components/DatencenterView.jsx", "src/modules/ln/components/LnDossier.jsx", "src/modules/dispoteam/komm/KommTeam.jsx"];
  const TRAEGT = /leerText\(|auditQuellen\(|dossierAudit3An\(|dossierAudit3_1219\.js|nichtGelesen|jahrStelle\(|jahrStelle \}/;   // + fix:datum_jjjj_1222 (P4b, ordre COORD2 22.12 : TT.MM.JJJJ passe avant le gel)
  for (const p of DATEIEN) {
    it(`${p.split("/").pop()} : même nombre de lignes que ${BASIS}, chaque ligne changée porte la clé`, () => {
      const a = amBasis(p).split("\n"), n = lies(p).split("\n");
      expect(n.length).toBe(a.length);
      const geaendert = n.map((z, i) => [i + 1, z]).filter(([i, z]) => z !== a[i - 1]);
      expect(geaendert.length).toBeGreaterThan(0);
      for (const [i, z] of geaendert) expect(TRAEGT.test(z), `${p}:${i}`).toBe(true);
      expect(lies(p)).not.toMatch(/\(\?<[!=]/);
      expect(geaendert.map(([, z]) => z).join("\n")).not.toMatch(/lohn/i);
    });
  }
  it("DossierSchirm.jsx, DispoChatFaeden.jsx (garde ma-chat-sprache-ui ⑥) et les fichiers épinglés intouchés ; le lecteur sans paie, sans lookbehind, sans px", () => {
    const out = execFileSync("git", ["diff", "--name-only", "--diff-filter=a", BASIS, "--", "src/modules/smart/components/DossierSchirm.jsx", "src/modules/chat/components/DispoChatFaeden.jsx", "src/App.jsx", "src/styles.js", ":(glob)src/**/AssistentFrage*", ":(glob)src/**/ZwillingModulBand*", ":(glob)src/**/MeinZwilling.jsx", ":(glob)src/**/LeitstandPremium*", ":(glob)src/**/planZwilling*", ":(glob)src/**/NetzCockpit*", ":(glob)src/**/KraftstoffLeitstand*", ":(glob)src/**/PlanspielTor*"], { cwd: WURZEL, encoding: "utf8" });
    // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2) : un fichier changé n'est admis que si, ses compléments nommés retirés, il est la base à l'octet
    // 22.12.2026 : `--diff-filter=a` laisse de côté les fichiers NEUFS (plan1222/profile/MeinZwilling.jsx porte par hasard un nom épinglé, il n'existe pas à la base).
    // fix:planspiel_stand_heute_1222 (AUS : heuteLaden rend null, rien n'est posé) : LISTE FERMÉE des trois compléments de PlanspielTor.jsx ; tout autre écart reste rouge.
    // PLAN 1222 T11 (6b81a9ad37d, « Im Planspiel zeigen » ; planKonzeptAn AUS : planZielDa rend false, l'onglet « zwilling » d'avant) : ses deux compléments, nommés aussi.
    const TOR_HEUTE = [['import { planZielDa } from "./plan1222/profile/planZiel.js"; ', ""],
      ['useState(() => (planZielDa() ? "planspiel" : "zwilling"));   // PLAN 22.12 : « Im Planspiel zeigen » d\'un écran ; AUS : toujours « zwilling »', 'useState("zwilling");'],
      ['import { heuteLaden } from "./plan1222/heute/platz.js"; ', ""], [", heuteLaden(datenLaden)]).then(([gen, alt, heute]) => {", "]).then(([gen, alt]) => {"],
      [" if (heute && !app.heute) app.heute = heute;   // PLAN 1222 (fix:planspiel_stand_heute_1222 ; AUS : null, rien)", ""]];
    const ohneHeute = (t, f) => (f.endsWith("/PlanspielTor.jsx") ? TOR_HEUTE.reduce((x, [neu, alt]) => { expect(x.split(neu).length, neu).toBe(2); return x.replace(neu, alt); }, t) : t);
    // Le même lot T11 dans ZwillingModulBand.jsx (planLinkAn AUS : <Band/> seule, la bande d'avant) : l'import, le nom de la bande, l'enveloppe en fin de fichier. Rien d'autre.
    const BAND_LINK = [['import { planLinkAn } from "../../planspiel1215/host/plan1222/profile/planZiel.js"; import PlanLink from "../../planspiel1215/host/plan1222/profile/PlanLink.jsx"; import { MODUL_KARTE } from "./modulKarte.js";   // PLAN 22.12 (planspiel:plan_konzept_1222 ; AUS : la bande seule)\n', ""],
      ["\nfunction Band({ view", "\nexport default function ZwillingModulBand({ view"],
      [`
/** La bande, puis « Im Planspiel zeigen » (PLAN 22.12, T11) : chaque écran connaît son lieu dans la ville. Clé AUS : la bande d'hier. */
export default function ZwillingModulBand(p = {}) {
  const link = !!MODUL_KARTE[p.view] && p.view !== "mein_zwilling" && (p.an === undefined ? modulBandAn() : !!p.an) && planLinkAn(p.drole);
  return link ? <><Band {...p} /><PlanLink view={p.view} /></> : <Band {...p} />;
}
`, ""]];
    const ohneLink = (t, f) => (f.endsWith("/ZwillingModulBand.jsx") ? BAND_LINK.reduce((x, [neu, alt]) => { expect(x.split(neu).length, neu).toBe(2); return x.replace(neu, alt); }, t) : t);
    expect(out.split("\n").filter(Boolean).filter((f) => ohneLink(ohneHeute(ohneReiterEmoji(vorParcours(f, lies(f)), f), f), f) !== amBasis(f)).join("\n")).toBe("");
    const s = lies("src/lib/dossierAudit3_1219.js");
    expect(s).not.toMatch(/\(\?<[!=]|\d+px|lohn/i);
    expect(s.match(/^import .*$/gm)).toEqual(['import { schalterAn } from "./schalterKarte.js";']);
  });
});
