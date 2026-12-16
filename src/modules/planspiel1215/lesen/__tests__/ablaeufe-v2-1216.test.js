// ============================================================
//  ABL 16.12 (refait) — le catalogue des Abläufe TIRÉ DU CODE, sous concept:ablaeufe_v2_1216 (livré AUS).
//  À tourner en TZ=UTC ET en TZ=Europe/Berlin : TZ=UTC npx vitest run <ce fichier> ; TZ=Europe/Berlin npx vitest run <ce fichier>.
//   ① le fichier généré est exactement la sortie de scripts/ablaeufe-1216/code-scannen.mjs (le code, pas une liste) ;
//   ② chaque geste qui écrit = exactement un Schritt ;
//   ③ chaque Schritt = un profil qui a le droit dans le code (SCHREIB_BEREICHE, ligne citée) ;
//   ④ aucun Schritt hors app : un geste et un écran du code ; la paie en titre seul, sans geste ;
//   ⑤ l'hôte : AUS à l'octet, AN sans aucune lecture de plus (aucune résolution par comptes) ;
//   ⑥ chaque profil reçoit ses Schritte dans son Mein Zwilling, sans doublon.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import KAT from "../ablaeufeV2_1216.gen.json";
import V2 from "../../../tagesbericht/profilVerteilungV2.json";
import { scannen, katalogJson, BUERO } from "../../../../../scripts/ablaeufe-1216/code-scannen.mjs";
import { lesenAblaeufe, ablaufModelle, profilSchritte, JEDES } from "../ablaeufe.js";
import { lesenGeschichten } from "../geschichten.js";
import { ABLAEUFE_V2_SCHALTER, ablaeufeV2An } from "../../host/schalter.js";
import { SCHREIB_BEREICHE } from "../../../../lib/roles.js";

const ROOT = new URL("../../../../../", import.meta.url);
const zeile = (ref) => { const [f, n] = ref.split(":"); return readFileSync(new URL(f, ROOT), "utf8").split("\n")[Number(n) - 1] || ""; };
const AN = { "netz:profil_verteilung_1207": true, "netz:profil_empfang_1206": true, "netz:profil_teile_1206": true };
const KARTE_AN = { "netz:profil_verteilung_1207": "an", "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an" };
const schritte = () => KAT.ablaeufe.flatMap((a) => a.schritte.map((s) => ({ ...s, ablauf: a.id })));
const LOHN_PFAD = /lohn/i;
const MA_SCHIRM = (d) => /\/Ma[A-Z][^/]*\.jsx:/.test(d) || /^src\/modules\/(ma[A-Z-]|ma\/|zwillingMa\/|maTabbar)/.test(d) || /^src\/modules\/ma[-/]/.test(d);

const R = scannen();

describe("① le fichier généré vient du code", () => {
  it("est exactement ce que le scanner produit (on ne le modifie qu'en relançant code-scannen.mjs)", () => {
    expect(JSON.stringify(KAT)).toBe(JSON.stringify(katalogJson(R)));
    expect(KAT.version).toBe("code-1216");
  });
  it("la clé : « concept:ablaeufe_v2_1216 », seul « an » allume", () => {
    expect(ABLAEUFE_V2_SCHALTER).toBe("concept:ablaeufe_v2_1216");
    expect(ablaeufeV2An({ [ABLAEUFE_V2_SCHALTER]: "an" })).toBe(true);
    for (const v of [undefined, null, "aus", "AN", true, "true"]) expect(ablaeufeV2An({ [ABLAEUFE_V2_SCHALTER]: v })).toBe(false);
  });
});

describe("② chaque geste qui écrit = exactement un Schritt", () => {
  it("chaque geste du scan est un Schritt, une seule fois ; aucun Schritt sans geste", () => {
    const imKatalog = schritte().map((s) => s.geste);
    expect(new Set(imKatalog).size).toBe(imKatalog.length);
    const lohn = R.schritte.filter((s) => s.lohn);
    expect(imKatalog.length + KAT.nicht_anwendbar.length).toBe(R.schritte.length);
    expect(new Set(imKatalog)).toEqual(new Set(R.schritte.filter((s) => !s.lohn).map((s) => s.geste)));
    expect(KAT.nicht_anwendbar.length).toBe(lohn.length);
  });
  it("le geste écrit vraiment : la fonction citée porte une écriture (insert/update/upsert/delete, RPC, sSet)", () => {
    for (const s of R.schritte) {
      expect(s.schreibt.length).toBeGreaterThan(0);
      for (const n of s.schreibt) expect(zeile(`${s.datei}:${n}`)).toMatch(/sSet\(|\.insert\(|\.upsert\(|\.update\(|\.delete\(|\.rpc\(/);
    }
  });
  it("chaque Ablauf a au moins un Schritt ; numéros 1..n sans trou (paie comprise)", () => {
    for (const a of KAT.ablaeufe) {
      const nrs = [...a.schritte.map((s) => s.nr), ...KAT.nicht_anwendbar.filter((x) => x.ablauf_id === a.id).map((x) => x.nr)].sort((x, y) => x - y);
      expect(nrs.length).toBeGreaterThan(0);
      expect(nrs).toEqual(nrs.map((_, i) => i + 1));
    }
  });
});

describe("③ chaque Schritt = un profil qui a le droit dans le code", () => {
  it("un seul profil par Schritt ; « peut aussi » sans doublon ni le profil lui-même", () => {
    for (const s of schritte()) {
      expect(typeof s.profil).toBe("string");
      const auch = s.auch || [];
      expect(new Set(auch).size).toBe(auch.length);
      expect(auch).not.toContain(s.profil);
    }
  });
  it("le profil a le droit : SCHREIB_BEREICHE (src/lib/roles.js), l'écran du Mitarbeiter, ou l'écran réservé à l'Administrator", () => {
    for (const s of schritte()) {
      if (s.profil === "mitarbeiter") { expect(MA_SCHIRM(s.schirm)).toBe(true); continue; }
      if (s.bereich === "admin") { expect(s.profil).toBe("master"); continue; }
      if (s.rechtListe) {   // rechtOderStandard("x", …, [liste]) : la liste des profils est écrite dans le code, à la ligne citée
        const l = zeile(s.rechtZeile);
        expect(l).toMatch(/rechtOderStandard\(/);
        for (const p of [s.profil, ...(s.auch || [])]) expect(l).toContain(`"${p}"`);
        continue;
      }
      const std = (SCHREIB_BEREICHE[s.bereich] || {}).standard;
      expect(Array.isArray(std)).toBe(true);
      if (s.profil === JEDES) { for (const p of BUERO.filter((x) => !["master", "chefin", "lohn"].includes(x))) expect(std).toContain(p); continue; }
      expect(std).toContain(s.profil);
      for (const p of s.auch || []) expect(std).toContain(p);
    }
  });
  it("la ligne du droit est citée et dit bien ce domaine", () => {
    for (const s of schritte()) {
      if (s.profil === "mitarbeiter" || s.bereich === "admin") continue;
      expect(s.rechtZeile).toMatch(/^src\/.+:\d+$/);
      expect(zeile(s.rechtZeile)).toContain(s.bereich.split(".")[0]);
    }
  });
  it("aucune personne, aucun compte : ni Träger, ni titulaire, ni « kein Verantwortlicher »", () => {
    const t = JSON.stringify(KAT);
    expect(t).not.toMatch(/@|Träger|traeger|kein Verantwortlicher|konten/);
    expect(existsSync(new URL("src/modules/planspiel1215/lesen/verantwortung.js", ROOT))).toBe(false);
  });
});

describe("④ aucun Schritt hors app", () => {
  it("chaque geste est dans src/, chaque écran est un .jsx de src/ ; jamais un fichier de paie", () => {
    for (const s of schritte()) {
      const [gd] = s.geste.split(":"), [sd] = s.schirm.split(":");
      expect(gd.startsWith("src/") && existsSync(new URL(gd, ROOT))).toBe(true);
      expect(sd.startsWith("src/") && sd.endsWith(".jsx") && existsSync(new URL(sd, ROOT))).toBe(true);
      expect(LOHN_PFAD.test(gd) || LOHN_PFAD.test(sd) || /AbwesenheitenView\.jsx$/.test(sd)).toBe(false);
    }
  });
  it("la paie : en titre seul, sans geste ni écran, grise (geschuetzt) — jamais un pas joué", () => {
    for (const x of KAT.nicht_anwendbar) {
      expect(x.grund).toBe("lohn");
      expect(x.geste).toBeUndefined();
      expect(x.schirm).toBeUndefined();
    }
    const m = ablaufModelle(KAT, { teileAn: true });
    for (const x of KAT.nicht_anwendbar) {
      const s = m.find((a) => a.id === x.ablauf_id).schritte.find((y) => y.nr === x.nr);
      expect(s).toMatchObject({ geschuetzt: true, traeger: "funktion" });
    }
  });
  it("aucun signal dans ce catalogue : les signaux sont à la session SIGNALE", () => {
    expect(KAT.signale).toBeUndefined();
  });
  it("texte allemand : « Std. », jamais « h » comme unité", () => {
    expect(JSON.stringify(KAT.ablaeufe.map((a) => [a.name, a.ausloeser, a.schritte.map((s) => s.titel)]))).not.toMatch(/\d\s?h\b/);
  });
});

describe("⑤ l'hôte : AUS à l'octet, AN sans lecture de plus", async () => {
  const H = await import("../../host/quellenLeser.js");
  const q = { schalter: AN, dossiers: null, modelle: null };
  const norm = (o) => JSON.stringify(o, (k, v) => (k === ABLAEUFE_V2_SCHALTER ? undefined : typeof v === "function" ? `fn:${v.name}` : v instanceof Map ? [...v] : v));
  it("sans la clé, « aus » ou autre : la v2, à l'octet", () => {
    const ohne = norm(H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN }, profil: "kraftstoff" }));
    for (const v of ["aus", "AN", "true"]) expect(norm(H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN, [ABLAEUFE_V2_SCHALTER]: v }, profil: "kraftstoff" }))).toBe(ohne);
    const r = H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN }, profil: "kraftstoff" });
    for (const k of ["ablaeufe", "laeuft", "geschichten"]) expect(r[k].verteilung).toBe(V2);
    expect("verantwortung" in r.ablaeufe).toBe(false);
  });
  it("« an » : les lecteurs reçoivent le catalogue du code ; aucune résolution par comptes", () => {
    const r = H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN, [ABLAEUFE_V2_SCHALTER]: "an" }, profil: "kraftstoff" });
    for (const k of ["ablaeufe", "laeuft", "geschichten"]) expect(r[k].verteilung).toBe(KAT);
    expect("verantwortung" in r.ablaeufe).toBe(false);
    expect(r.fiche.ablaufModelle.ablaeufe.length).toBe(KAT.ablaeufe.length);
  });
  it("aucune lecture de plus : les mêmes lectures asynchrones qu'au 15.12 (le catalogue est un fichier statique)", () => {
    expect(Object.keys(H.LESER_PLUS).sort()).toEqual(["draehte", "ereignisStarts", "eskalation", "katalog", "leitstand", "netzVerlauf", "verteilung", "verteilungLesung"]);
    const src = readFileSync(new URL("../../host/quellenLeser.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/setInterval|fetch\(|\.rpc\(|traegerLesen|verantwortung/);
  });
});

describe("⑥ chaque profil reçoit ses Schritte dans son Mein Zwilling", () => {
  const quellen = { verteilung: KAT, schalter: AN, dossiers: null, modelle: null };
  const modelle = ablaufModelle(KAT, { teileAn: true });
  it("le profil reçoit exactement les Schritte où il est le profil, sans compte principal, sans doublon", () => {
    for (const p of [...BUERO, "mitarbeiter"]) {
      const soll = schritte().filter((s) => s.profil === p).length;
      const r = lesenAblaeufe(quellen, { profil: p, heute: "2026-12-16" });
      expect(r.stand.meineSchritte).toBe(soll);
      expect(profilSchritte(modelle, p).schritte).toBe(soll);
    }
  });
  it("chaque Schritt (hors « jedes » et paie) arrive dans un seul Mein Zwilling", () => {
    const vu = new Map();
    for (const p of [...BUERO, "mitarbeiter"]) for (const a of profilSchritte(modelle, p).ablaeufe) for (const s of a.schritte) {
      const k = `${a.id}#${s.nr}`;
      expect(vu.has(k)).toBe(false);
      vu.set(k, p);
    }
    expect(vu.size).toBe(schritte().filter((s) => s.profil !== JEDES).length);
  });
  it("Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft et Statistiker ont leur travail", () => {
    for (const p of ["fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker"]) {
      const r = lesenAblaeufe(quellen, { profil: p, heute: "2026-12-16" });
      expect(r.stand.meineSchritte).toBeGreaterThan(0);
      expect(r.eintraege.filter((e) => e.art === "ablauf").every((e) => /Dein Schritt/.test(e.text))).toBe(true);
    }
  });
  it("Überblick : chaque pas dit son profil, « auch » pour le même droit, son geste et son écran", () => {
    const r = lesenAblaeufe(quellen, { heute: "2026-12-16" });
    const ps = r.eintraege.filter((e) => e.art === "ablauf").flatMap((e) => e.schritte);
    expect(ps.length).toBe(schritte().length + KAT.nicht_anwendbar.length);
    expect(ps.some((s) => /\(auch: /.test(s.wer))).toBe(true);
    expect(ps.some((s) => s.wer === "Jedes Profil, für sich")).toBe(true);
    for (const s of ps.filter((x) => !x.geschuetzt)) expect(s.geste).toMatch(/^src\/.+:\d+$/);
  });
  it("la v2 d'hier ne change pas : aucun geste, aucun « auch »", () => {
    const t = JSON.stringify(lesenAblaeufe({ ...quellen, verteilung: V2 }, { heute: "2026-12-16" }));
    expect(t).not.toMatch(/"geste"|\(auch: |Jedes Profil/);
  });
  it("Geschichten lit le catalogue du code sans erreur", () => {
    const g = lesenGeschichten({ verteilung: KAT, schalter: KARTE_AN }, { profil: "fuhrpark", heute: "2026-12-16" });
    expect(Array.isArray(g.eintraege)).toBe(true);
  });
});
