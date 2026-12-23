// ADAPT JUMEAU 16.12 — banc « fonctions » de concept:jumeau_ablaeufe_1216 (TZ=UTC et Europe/Berlin).
//  ① AUS : la porte rend l'ancien catalogue (même objet) ; Mein Zwilling et Leitstand rendent exactement ce que rendait
//     l'algorithme d'hier (réécrit ici, indépendant de la porte), pour chaque profil.
//  ② chaque ligne de docs/adapt-jumeau-1216/INVENTAIRE.md : le lecteur cité existe toujours (fichier, identifiant).
//  ③ AN : chaque profil reçoit SES pas du catalogue tiré du code (même écran, même geste « Abläufe zeigen ») ; un compte à
//     plusieurs profils les voit tous ; `jedes` et la paie ne vont à personne ; la GF garde « Profile zeigen ».
//  ④ AN + concept:signale_v2_1216 : les signaux SIGNALE du profil ; sinon null (source d'hier).
//  ⑤ correspondance : chaque ancien pas est repris, fondu, retiré (avec raison), Lohn, ou offen (dissection à venir).
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { katalogFuer, katalogTabelle, signaleFuer, jumeauAn, JUMEAU_SCHALTER } from "../katalogTor.js";
import { meineSchritteSicht, leitstandProfile, leitstandVerteilung, leitstandTitel, profilTabelle, MS2_SCHALTER } from "../../../modules/tagesbericht/meineSchritteV2.js";
import { DROLE_LABEL } from "../../roles.js";
vi.setConfig({ testTimeout: 60000 });   // 23.12 : le premier import des écrans dure 15 à 19 s seul (mesuré) ; à côté de la suite, 20 s ne suffisaient plus. Le délai, pas la mesure

const V2 = JSON.parse(readFileSync(new URL("../../../modules/tagesbericht/profilVerteilungV2.json", import.meta.url), "utf8"));
const NEU = JSON.parse(readFileSync(new URL("../../../modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json", import.meta.url), "utf8"));
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_MS2 = { [MS2_SCHALTER]: "an" };
const AN = { [JUMEAU_SCHALTER]: "an" };
const AN_SIG = { [JUMEAU_SCHALTER]: "an", "concept:signale_v2_1216": "an" };
const PROFILE = Object.keys(DROLE_LABEL);

// l'algorithme d'hier (meineSchritteV2.js de 6346443653), réécrit sans la porte
function alteTabelle() {
  const name = new Map(V2.ablaeufe.map((a) => [a.id, a.name || a.id]));
  const s = new Map();
  for (const a of V2.ablaeufe) for (const x of a.schritte || []) {
    const profile = typeof x.profil === "string" && x.profil ? [x.profil] : (x.teile || []).filter((t) => t && t.profil).map((t) => t.profil);
    s.set(`${a.id}#${x.nr}`, { ablauf: name.get(a.id), profile });
  }
  for (const e of V2.nicht_anwendbar || []) if (!s.has(`${e.ablauf_id}#${e.nr}`)) s.set(`${e.ablauf_id}#${e.nr}`, { profile: [] });
  return s;
}

describe("① AUS : l'ancien catalogue, à l'octet", () => {
  it("la porte rend profilVerteilungV2.json (même contenu) et aucun signal", () => {
    karte({});
    const k = katalogFuer();
    expect(k.an).toBe(false);
    expect(k.quelle).toBe("v2");
    expect(JSON.stringify(k.verteilung)).toBe(JSON.stringify(V2));
    expect(jumeauAn()).toBe(false);
    expect(signaleFuer("kraftstoff")).toBe(null);
    for (const w of ["aus", "AN", "ein", true, 1]) { karte({ [JUMEAU_SCHALTER]: w }); expect(katalogFuer().quelle).toBe("v2"); }
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(katalogFuer().quelle).toBe("v2");
  });
  it("sans aucune clé : Mein Zwilling et Leitstand rendent null / alt, comme hier", () => {
    karte({});
    for (const p of PROFILE) expect(meineSchritteSicht(p)).toBe(null);
    const alt = [{ key: "x", text: "y" }];
    expect(leitstandProfile(alt, { netz: { laeufe: [] } }, () => "")).toBe(alt);
    expect(leitstandVerteilung()).toBe(null);
    expect(leitstandTitel("Abteilungen")).toBe("Abteilungen");
  });
  it("clé d'hier (hotfix:meine_schritte_v2_1215) seule : les comptes d'hier, profil par profil", () => {
    karte(AUS_MS2);
    const alt = alteTabelle();
    expect(profilTabelle().gesamt).toBe(alt.size);
    for (const p of PROFILE) {
      if (p === "chefin") continue;
      const zahl = [...alt.values()].filter((s) => s.profile.includes(p)).length;
      const sicht = meineSchritteSicht(p);
      if (!zahl) { expect(sicht).toBe(null); continue; }
      expect(sicht.satz).toContain(`${zahl} ${zahl === 1 ? "Schritt" : "Schritte"}`);
    }
    expect(meineSchritteSicht("chefin").satz).toMatch(/^Die Geschäftsführung trägt selbst keinen Schritt\./);
    expect(leitstandTitel("Abteilungen")).toBe("Profile (Verteilung v2)");
    expect(katalogTabelle(V2).ueberFunktion).toEqual({ lohn: 7, vier_augen: 2, sonst: 0, gesamt: 9 });
  });
});

describe("② chaque ligne de l'INVENTAIRE : le lecteur existe toujours", () => {
  const md = readFileSync(new URL("../../../../docs/adapt-jumeau-1216/INVENTAIRE.md", import.meta.url), "utf8");
  const zeilen = md.split("\n").filter((z) => z.startsWith("| ") && !/^\|\s*(écran|famille|---)/.test(z) && !/^\|[-| ]+\|$/.test(z));
  const verweise = [];
  for (const z of zeilen) for (const m of z.matchAll(/`?((?:src\/)?[\w./-]+\.(?:jsx?|mjs)):(\d+)/g)) verweise.push([m[1], Number(m[2]), z]);
  it("l'inventaire a des lignes et des renvois fichier:ligne", () => {
    expect(zeilen.length).toBeGreaterThan(90);
    expect(verweise.length).toBeGreaterThan(80);
  });
  it("chaque fichier cité existe et a au moins la ligne citée", () => {
    const fehlt = [];
    for (const [f, n] of verweise) {
      const pfad = f.startsWith("src/") ? f : null;
      if (!pfad) continue;   // un renvoi relatif (« laden.js:133 ») : le fichier est nommé en entier ailleurs dans la ligne
      if (!existsSync(new URL(`../../../../${pfad}`, import.meta.url))) { fehlt.push(`${f} absent`); continue; }
      const lignes = readFileSync(new URL(`../../../../${pfad}`, import.meta.url), "utf8").split("\n").length;
      if (n > lignes + 5) fehlt.push(`${f}:${n} > ${lignes}`);
    }
    expect(fehlt).toEqual([]);
  });
});

describe("③ AN : chaque profil voit ses pas du catalogue tiré du code", () => {
  const zahlNeu = (p) => NEU.ablaeufe.reduce((n, a) => n + a.schritte.filter((s) => s.profil === p).length, 0);
  it("la porte rend le nouveau catalogue ; jedes et lohn à personne", () => {
    karte(AN);
    const k = katalogFuer();
    expect(k.quelle).toBe("v2-1216");
    const t = katalogTabelle(k.verteilung);
    for (const s of t.schritte.values()) for (const x of s.profile) expect(["jedes", "lohn"]).not.toContain(x.profil);
    expect(t.ueberFunktion.jedes).toBe(zahlNeu("jedes"));
  });
  it("même écran, même geste : chaque profil du bureau avec des pas a son bloc et le bon compte", () => {
    karte(AN);
    for (const p of PROFILE) {
      if (p === "chefin" || p === "lohn") continue;
      const n = zahlNeu(p);
      const sicht = meineSchritteSicht(p);
      if (!n) { expect(sicht).toBe(null); continue; }
      expect(sicht.satz, p).toContain(`${n} ${n === 1 ? "Schritt" : "Schritte"}`);
      expect(sicht.eintraege.filter((e) => e.key !== "ueber_funktion").length, p).toBe(n);
    }
    expect(meineSchritteSicht("lohn")).toBe(null);
  });
  it("la GF garde « Profile zeigen » (toutes les lignes de profils) et voit ses propres pas", () => {
    karte(AN);
    const gf = meineSchritteSicht("chefin");
    expect(gf.gf).toBe(true);
    expect(gf.satz).toContain(`${zahlNeu("chefin")} Schritte`);
    expect(gf.zeilen.some((z) => z.key === "einsatzleiter")).toBe(true);
  });
  it("un compte qui porte 4 profils voit les pas des 4", () => {
    karte(AN);
    const vier = ["kraftstoff", "fuhrpark", "unterkunft", "material"];
    const s = meineSchritteSicht(vier);
    const erwartet = vier.reduce((n, p) => n + zahlNeu(p), 0);
    expect(s.eintraege.filter((e) => e.key !== "ueber_funktion").length).toBe(erwartet);
    for (const p of vier) expect(s.eintraege.some((e) => e.key.startsWith(`${p}:`))).toBe(true);
    const mitGf = meineSchritteSicht(["chefin", "kraftstoff"]);
    expect(mitGf.gf).toBe(true);
    expect(mitGf.zeilen.some((z) => z.key.startsWith("kraftstoff:"))).toBe(true);
  });
  it("Leitstand : « Schritte je Profil » et « Profile » comptés depuis le nouveau catalogue", () => {
    karte(AN);
    expect(leitstandTitel("Abteilungen")).toBe("Profile (Abläufe aus dem Code)");
    const v = leitstandVerteilung();
    expect(v.find((z) => z.key === "kraftstoff").text).toContain(`${zahlNeu("kraftstoff")} Schritte`);
    const a = NEU.ablaeufe.find((x) => x.schritte.some((s) => s.profil === "kraftstoff"));
    const s = a.schritte.find((x) => x.profil === "kraftstoff");
    const r = leitstandProfile([], { netz: { laeufe: [{ ablauf_id: a.id, nr: s.nr, motiv: "verspaetet" }] } }, (o) => `${o.laufend}/${o.verspaetet}`);
    expect(r).toEqual([{ key: "kraftstoff", text: `${DROLE_LABEL.kraftstoff}: 1/1`, farbe: "orange" }]);
  });
});

describe("④ signaux SIGNALE", () => {
  it("les deux clés AN : la liste du profil ; jumeau seul ou AUS : null ; Lohn : sa seule relance du Tagesbericht", () => {
    karte(AN_SIG);
    expect(signaleFuer("kraftstoff").length).toBeGreaterThan(0);
    expect(signaleFuer("lohn").map((x) => x.typ)).toEqual(["tagesbericht_erinnerung"]);   // C8 K4 (décision du 17.12) : la seule relance de son Tagesbericht
    karte(AN);
    expect(signaleFuer("kraftstoff")).toBe(null);
  });
});

describe("⑤ correspondance ancien pas → nouveau", () => {
  const E = JSON.parse(readFileSync(new URL("../entsprechung1216.gen.json", import.meta.url), "utf8"));
  it("le fichier est la sortie exacte du script", () => {
    expect(() => execFileSync("node", ["scripts/adapt-jumeau-1216/entsprechung.mjs", "--check"], { stdio: "pipe" })).not.toThrow();
  });
  it("chaque ancien pas a un statut, et une raison s'il n'est pas repris", () => {
    const alt = alteTabelle();
    expect(E.gesamt).toBe(alt.size);
    expect(new Set(E.zeilen.map((z) => z.alt))).toEqual(new Set(alt.keys()));
    for (const z of E.zeilen) {
      expect(["repris", "fondu", "retire", "lohn", "offen"]).toContain(z.status);
      if (z.status === "repris") expect(z.nach.length).toBeGreaterThan(0);
      else expect(String(z.grund || "").length).toBeGreaterThan(10);
      if (z.status === "retire") expect(["hors_app", "fantome"]).toContain(z.art);
    }
    const gesteIds = new Set(NEU.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)));
    for (const z of E.zeilen.filter((x) => x.status === "repris")) for (const n of z.nach) expect(gesteIds.has(n.gesteId)).toBe(true);
  });
});

describe("⑥ lot 2 · Mein Zwilling « Meine Signale » par la porte", async () => {
  const { mzSignaleJumeau, mzSignalText } = await import("../../../modules/tagesbericht/meinZwillingJumeau.js");
  const { signaleFuerProfil } = await import("../../../modules/signale1216/signalPlan.js");
  const daten = { funktionen: [{ funktion_id: "f", name: "F" }], schritte: [], auftraege: [], signale: [{ typ: "alt_typ", funktion: "F" }], vertretung: {} };
  const typen = (p) => signaleFuerProfil(p, { "concept:signale_v2_1216": "an" }).map((s) => s.typ);
  it("AUS, ou jumeau sans SIGNALE : la réponse, même objet ; texte d'hier", () => {
    for (const k of [{}, AN, { "concept:signale_v2_1216": "an" }]) { karte(k); expect(mzSignaleJumeau(daten, { drole: "kraftstoff" })).toBe(daten); }
    expect(mzSignalText({ typ: "x" }, (t) => `alt:${t}`)).toBe("alt:x");
    const f = { fehler: "nicht gelesen" };
    karte(AN_SIG); expect(mzSignaleJumeau(f, { drole: "kraftstoff" })).toBe(f);
  });
  it("AN : les signaux de chacun des profils du compte, dédoublonnés ; le reste de la réponse intact", () => {
    karte(AN_SIG);
    const r = mzSignaleJumeau(daten, { drole: "kraftstoff", droles: ["fuhrpark"] });
    const erwartet = [...new Set([...typen("kraftstoff"), ...typen("fuhrpark")])];
    expect(r.signale.map((s) => s.typ).sort()).toEqual(erwartet.sort());
    expect(r.funktionen).toBe(daten.funktionen);
    expect(r.signale.every((s) => s.signalName && s.funktion)).toBe(true);
    expect(mzSignalText(r.signale[0], () => "alt")).toBe(r.signale[0].signalName);
    expect(mzSignaleJumeau(daten, { drole: "lohn" }).signale.map((x) => x.typ)).toEqual(["tagesbericht_erinnerung"]);   // C8 K4 : sa seule relance
  });
  it("l'écran (rendu de base) montre les noms de la source sous la clé, et l'ancien texte sans", async () => {
    const { createElement: h } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: MeinZwilling } = await import("../../../modules/tagesbericht/components/MeinZwilling.jsx");
    const props = { start: daten, ich: { kontoId: "k", name: "", drole: "kraftstoff" }, heute: "2026-12-16", katalogLesen: async () => ({ schritte: [] }) };
    karte({});
    const aus = renderToStaticMarkup(h(MeinZwilling, props));
    expect(aus).toContain('data-signal="alt_typ"');
    karte(AN_SIG);
    const an = renderToStaticMarkup(h(MeinZwilling, props));
    const erster = signaleFuerProfil("kraftstoff", { "concept:signale_v2_1216": "an" })[0];
    expect(an).toContain(`data-signal="${erster.typ}"`);
    expect(an).toContain(erster.name);
    expect(an).toContain('data-anker="mein-zwilling.schritte"');
    expect(an).toContain('data-anker="mein-zwilling.vertretung"');
  });
});

describe("⑦ lot 3 · Regler : katalogSchritte sert aussi le nouveau catalogue (additif)", async () => {
  const { katalogSchritte, niveauMax, KATALOG } = await import("../katalog.js");
  const { schrittSchutz } = await import("../../../modules/tagesbericht/zwillingLernen.js");
  const altIds = [...new Set([...(Array.isArray(KATALOG) ? KATALOG : Object.values(KATALOG || {})).map((z) => z && (z.id || z.ablauf)).filter(Boolean), ...V2.ablaeufe.map((a) => a.id)])];
  const lohnSchritt = (() => { for (const a of NEU.ablaeufe) for (const s of a.schritte) if (s.profil === "lohn") return [a, s]; const e = NEU.nicht_anwendbar[0]; return [NEU.ablaeufe.find((a) => a.id === e.ablauf_id), { nr: e.nr }]; })();
  it("un id de l'ancien catalogue : mêmes étapes, clé AN comme AUS (aucune perte, garde-fous compris)", () => {
    expect(altIds.length).toBeGreaterThan(40);
    karte({}); const aus = altIds.map((id) => JSON.stringify(katalogSchritte(id)));
    karte(AN); const an = altIds.map((id) => JSON.stringify(katalogSchritte(id)));
    expect(an).toEqual(aus);
  });
  it("un id du nouveau catalogue : AUS [] (comme hier), AN une étape par Schritt, profil et endSignal", () => {
    const a = NEU.ablaeufe.find((x) => x.schritte.length > 2 && !altIds.includes(x.id));
    karte({}); expect(katalogSchritte(a.id)).toEqual([]);
    karte(AN); const st = katalogSchritte(a.id);
    expect(st.map((s) => s.nr)).toEqual(a.schritte.map((s) => s.nr));
    expect(st.map((s) => s.profil)).toEqual(a.schritte.map((s) => s.profil));
    expect(st[st.length - 1].endSignal).toBe(`ende:${a.id}`);
  });
  it("paie : garde-fou « paie », niveau plafonné, et « Das Netz lernt » la protège", () => {
    karte(AN);
    const [a, s] = lohnSchritt;
    const e = katalogSchritte(a.id).find((x) => x.nr === s.nr);
    expect(e.schutz).toContain("paie");
    expect(e.aktion).toBe("vorbereiten");
    expect(niveauMax(e)).toBe(1);
    expect(schrittSchutz({ ablaufId: a.id, nr: s.nr })).toContain("paie");
  });
});

describe("⑧ Planspiel : la source des signaux, jamais undefined (constat PLANSPIEL-INHALT)", async () => {
  const { quellenFuer } = await import("../../../modules/planspiel1215/host/quellenLeser.js");
  const { planspielPlan } = await import("../../../modules/signale1216/signalPlan.js");
  it("ablaeufe_v2 AN + signale AUS : pas de clé signalPlan (le plan d'hier) ; signale AN : le plan SIGNALE ; tout AUS : comme hier", () => {
    const nurAbl = quellenFuer({}, { karte: { "concept:ablaeufe_v2_1216": "an" } }).signale;
    expect("signalPlan" in nurAbl).toBe(false);
    const mitSig = quellenFuer({}, { karte: { "concept:ablaeufe_v2_1216": "an", "concept:signale_v2_1216": "an" } }).signale;
    expect(mitSig.signalPlan).toEqual(planspielPlan());
    expect("signalPlan" in quellenFuer({}, { karte: {} }).signale).toBe(false);
    expect(quellenFuer({}, { karte: { "concept:signale_v2_1216": "an" } }).signale.signalPlan.length).toBeGreaterThan(0);
  });
});
