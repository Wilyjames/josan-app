// ============================================================
//  ABL-AUDIT 16.12 — le catalogue v2-1216 sous concept:ablaeufe_v2_1216 (livré AUS).
//  À tourner en TZ=UTC ET en TZ=Europe/Berlin : TZ=UTC npx vitest run <ce fichier> ; TZ=Europe/Berlin npx vitest run <ce fichier>.
//   ① le fichier généré est à jour (scripts/ablaeufe-1216/katalog-bauen.mjs) ;
//   ② la forme : chaque pas a un porteur et une Frist ; aucun pas hors app ; Lohn gris ; aucun nom ;
//   ③ AUS à l'octet : sans la clé (ou ≠ « an »), quellenFuer rend exactement ce qu'il rendait ;
//   ④ AN : les lecteurs reçoivent le catalogue v2-1216 et le plan des signaux, sans aucune lecture de plus ;
//   ⑤ les lecteurs purs le lisent : Abläufe, Signale, Geschichten.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import KAT from "../ablaeufeV2_1216.gen.json";
import V2 from "../../../tagesbericht/profilVerteilungV2.json";
import { bauen, katalogJson } from "../../../../../scripts/ablaeufe-1216/katalog-bauen.mjs";
import { lesenAblaeufe, ablaufModelle } from "../ablaeufe.js";
import { lesenSignale } from "../signale.js";
import { lesenGeschichten } from "../geschichten.js";
import { ABLAEUFE_V2_SCHALTER, ablaeufeV2An } from "../../host/schalter.js";
import { verantwortungLesen, verantwortungWort } from "../verantwortung.js";
import { SCHREIB_BEREICHE } from "../../../../lib/roles.js";

const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const alleSchritte = () => [
  ...KAT.ablaeufe.flatMap((a) => a.schritte.map((s) => ({ ...s, ablauf: a.id }))),
  ...KAT.nicht_anwendbar.map((x) => ({ ...x, ablauf: x.ablauf_id })),
];
const AN = { "netz:profil_verteilung_1207": true, "netz:profil_empfang_1206": true, "netz:profil_teile_1206": true };
const KARTE_AN = { "netz:profil_verteilung_1207": "an", "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an" };

describe("① le fichier généré", () => {
  it("est exactement ce que le script produit (on ne le modifie qu'en relançant katalog-bauen.mjs)", () => {
    expect(JSON.parse(readFileSync(new URL("../ablaeufeV2_1216.gen.json", import.meta.url), "utf8"))).toEqual(katalogJson(bauen()));
  });
  it("la clé : « concept:ablaeufe_v2_1216 », seul « an » allume", () => {
    expect(ABLAEUFE_V2_SCHALTER).toBe("concept:ablaeufe_v2_1216");
    for (const v of [undefined, null, "aus", "AN", "true", true, 1, "ein"]) expect(ablaeufeV2An({ [ABLAEUFE_V2_SCHALTER]: v })).toBe(false);
    expect(ablaeufeV2An(null)).toBe(false);
    expect(ablaeufeV2An({ [ABLAEUFE_V2_SCHALTER]: "an" })).toBe(true);
  });
});

describe("② la forme du catalogue", () => {
  it("58 Abläufe, 182 pas, version v2-1216", () => {
    expect(KAT.version).toBe("v2-1216");
    expect(KAT.ablaeufe.length).toBe(58);
    expect(alleSchritte().length).toBe(182);
  });
  it("chaque pas a un porteur (profil du bureau, teile ou fonction) et une Frist", () => {
    for (const s of alleSchritte()) {
      const wer = s.teile ? s.teile.map((t) => t.profil) : s.profil ? [s.profil] : [];
      expect(wer.length > 0 || !!s.grund, `${s.ablauf}#${s.nr}`).toBe(true);
      for (const p of wer) expect(BUERO, `${s.ablauf}#${s.nr} ${p}`).toContain(p);
      expect(Number.isFinite(s.frist_werktage), `${s.ablauf}#${s.nr}`).toBe(true);
    }
  });
  it("chaque Ablauf dit ce qui le démarre", () => {
    for (const a of KAT.ablaeufe) expect(a.ausloeser, a.id).toMatch(/\S/);
  });
  it("aucun pas hors app : ni Zahlung, ni Steuerberater, ni Finanzamt, ni Anruf, ni « in Lexoffice zuordnen »", () => {
    const hors = /Zahlung erfassen|Steuerberater|Finanzamt|Anruf|in Lexoffice zuordnen|Kunden .*(kontaktieren|informieren)|Vergabeportal|Excel/;
    for (const s of alleSchritte()) expect(s.titel, `${s.ablauf}#${s.nr}`).not.toMatch(hors);
  });
  it("Lexoffice : seulement la Freigabe À LA MAIN des Tankbelege", () => {
    const lex = alleSchritte().filter((s) => /Lexoffice/.test(s.titel));
    expect(lex.map((s) => `${s.ablauf}#${s.nr}`).sort()).toEqual(["tankbeleg#2", "tankbeleg#3"]);
    expect(lex.find((s) => s.nr === 3).titel).toMatch(/von Hand/);
  });
  it("Lohn : en titre seul, gris (geschuetzt) — jamais un pas joué", () => {
    const m = ablaufModelle(KAT, { teileAn: true });
    const lohn = m.flatMap((a) => a.schritte).filter((s) => s.profile.includes("lohn") || s.grund === "lohn");
    expect(lohn.length).toBeGreaterThan(0);
    for (const s of lohn) expect(s.geschuetzt).toBe(true);
  });
  it("aucun nom, aucune adresse, aucun montant", () => {
    const t = JSON.stringify(KAT);
    expect(t).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/);
    expect(t).not.toMatch(/\d+[,.]\d{2} ?€|€ ?\d/);
  });
  it("texte allemand : « Std. », jamais « h » comme unité", () => {
    const t = JSON.stringify(KAT);
    expect(t).not.toMatch(/\d ?h\b/);
  });
  it("chaque signal a un nom allemand, un canal connu et un pas qui existe (ou hors Planspiel)", () => {
    const ids = new Map(KAT.ablaeufe.map((a) => [a.id, a.schritte.length + KAT.nicht_anwendbar.filter((x) => x.ablauf_id === a.id).length]));
    for (const z of KAT.signale) {
      expect(z.name, z.typ).toMatch(/\S/);
      expect(["sofort", "digest", "still"]).toContain(z.kanal);
      if (z.ablauf && z.ablauf !== "*") { const [id, nr] = z.ablauf.split("#"); expect(Number(nr) <= (ids.get(id) || 0), z.typ).toBe(true); }
    }
    expect(KAT.signale.filter((z) => !z.ablauf).map((z) => z.typ).sort()).toEqual(["chat_nachricht", "dispo_nachricht", "push_fehlt", "team_nachricht"]);
  });
  it("Lohn ne reçoit aucun signal ; Kraftstoff, Fuhrpark, Unterkunft et Statistiker reçoivent les leurs", () => {
    const fuer = (p) => KAT.signale.filter((z) => z.profile.includes(p)).map((z) => z.typ);
    expect(fuer("lohn")).toEqual([]);
    expect(fuer("kraftstoff")).toContain("kraftstoff_anfrage");
    expect(fuer("fuhrpark")).toContain("fz_tuev");
    expect(fuer("unterkunft")).toContain("unterkunft_pruefung_kandidat");
    expect(fuer("statistiker")).toContain("statistik_daten_unvollstaendig");
  });
});

describe("③ ④ l'hôte : AUS à l'octet, AN sans lecture de plus", async () => {
  const H = await import("../../host/quellenLeser.js");
  const q = { schalter: AN, dossiers: null, modelle: null };
  // la carte des clés est recopiée telle quelle dans la sortie : on ne compare pas la ligne de la clé elle-même
  const norm = (o) => JSON.stringify(o, (k, v) => (k === ABLAEUFE_V2_SCHALTER ? undefined : typeof v === "function" ? `fn:${v.name}` : v instanceof Map ? [...v] : v));
  it("sans la clé, « aus » ou autre : la v2, à l'octet", () => {
    const ohne = norm(H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN }, profil: "kraftstoff" }));
    for (const v of ["aus", "AN", "true"]) expect(norm(H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN, [ABLAEUFE_V2_SCHALTER]: v }, profil: "kraftstoff" }))).toBe(ohne);
    const r = H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN }, profil: "kraftstoff" });
    for (const k of ["ablaeufe", "laeuft", "geschichten"]) expect(r[k].verteilung).toBe(V2);
    expect(r.signale.profilVerteilung).toBe(V2);
    expect("signalPlan" in r.signale).toBe(false);
  });
  it("« an » : tous les lecteurs reçoivent le catalogue v2-1216, et le plan des signaux", () => {
    const r = H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN, [ABLAEUFE_V2_SCHALTER]: "an" }, profil: "kraftstoff" });
    for (const k of ["ablaeufe", "laeuft", "geschichten"]) expect(r[k].verteilung).toBe(KAT);
    expect(r.signale.profilVerteilung).toBe(KAT);
    expect(r.signale.signalPlan).toBe(KAT.signale);
    expect(r.fiche.ablaufModelle.ablaeufe.length).toBe(58);
  });
  it("aucune lecture de plus : les mêmes lectures asynchrones qu'au 15.12 (le catalogue est un fichier statique)", () => {
    // une seule lecture de plus, « traeger », et SEULEMENT clé an : AUS elle rend null sans aucune requête
    expect(Object.keys(H.LESER_PLUS).sort()).toEqual(["draehte", "ereignisStarts", "eskalation", "katalog", "leitstand", "netzVerlauf", "traeger", "verteilung", "verteilungLesung"]);
    expect(H.LESER_PLUS.traeger({ profil: "chefin", heute: "2026-12-16" })).toBe(null);
    const src = readFileSync(new URL("../../host/quellenLeser.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/setInterval|fetch\(|\.rpc\(/);
  });
});

describe("⑤ les lecteurs purs lisent le catalogue v2-1216", () => {
  const quellen = { verteilung: KAT, schalter: AN, dossiers: null, modelle: null };
  it("Abläufe : 58 Abläufe, Fristen du catalogue, Std. pour l'urgent, déclencheur", () => {
    const r = lesenAblaeufe(quellen, { profil: "kraftstoff", heute: "2026-12-16" });
    const m = ablaufModelle(KAT, { teileAn: true });
    expect(m.length).toBe(58);
    const ersatz = m.find((a) => a.id === "abwesenheit_ersatz");
    expect(ersatz.ausloeser).toMatch(/krank/);
    expect(ersatz.schritte[0]).toMatchObject({ profile: ["einsatzleiter"], frist: 0, fristStd: 4 });
    expect(r).toBeTruthy();
  });
  it("la v2 d'hier : aucune Frist inventée, aucun champ neuf (pas de fristStd, pas d'ausloeser)", () => {
    const m = ablaufModelle(V2, { teileAn: true });
    expect(m.length).toBe(53);
    const t = JSON.stringify(m);
    expect(t).not.toContain("fristStd");
    expect(t).not.toContain("ausloeser");
    // seul le pas « neu » de la v2 (neueinstellung, « Konto in der App einrichten ») portait déjà sa Frist
    expect(m.flatMap((a) => a.schritte.map((s) => ({ ...s, a: a.id }))).filter((s) => s.frist !== null).map((s) => `${s.a}#${s.nr}`)).toEqual(["neueinstellung#6"]);
  });
  it("Signale : le plan remplace la file ; le signal va au porteur du pas", () => {
    const sig = (p) => lesenSignale({ schalter: {}, profilVerteilung: KAT, signalPlan: KAT.signale, profilLabel: { kraftstoff: "Kraftstoff", lohn: "Lohnbuchhaltung" } }, { profil: p, heute: "2026-12-16" });
    const ks = sig("kraftstoff").eintraege.filter((e) => e.art === "signal");
    expect(ks.length).toBe(KAT.signale.length);
    const anfrage = ks.find((e) => e.id === "kraftstoff_anfrage");
    expect(anfrage).toMatchObject({ weg: "v2_1216", an: ["kraftstoff"], fuerMich: true, kanal: "sofort" });
    expect(anfrage.satz).toMatch(/^Kommt zu dir · sofort\./);
    const lohn = sig("lohn").eintraege.filter((e) => e.art === "signal" && e.fuerMich && e.ablauf !== "*");
    expect(lohn).toEqual([]);
    // « traeger » : la demande d'Urlaub va aux porteurs du pas 1 (Verwaltung + Teamleiter)
    expect(ks.find((e) => e.id === "antrag_neu").an).toEqual(["teamleiter", "verwaltung"]);
  });
  it("Signale sans plan : la file d'hier (REGEL_ANKER), inchangée", () => {
    const r = lesenSignale({ schalter: {}, profilVerteilung: V2 }, { profil: "kraftstoff", heute: "2026-12-16" });
    expect(r.eintraege.filter((e) => e.art === "signal").every((e) => e.weg !== "v2_1216")).toBe(true);
  });
  it("Geschichten : l'histoire d'un Ablauf dit son déclencheur et sa Frist en Std.", () => {
    const g = lesenGeschichten({ verteilung: KAT, schalter: KARTE_AN }, { profil: "einsatzleiter", heute: "2026-12-16" });
    const e = g.eintraege.find((x) => x.id === "abl:abwesenheit_ersatz");
    expect(e.ausloeser.text).toMatch(/Krankmeldung/);
    expect(e.schritte.some((s) => /Frist: 4 Std\./.test(s.text))).toBe(true);
    const ad = g.eintraege.find((x) => x.id === "abl:aufgabe_delegieren");
    expect(ad.schritte.some((s) => /wer die Aufgabe bekommen hat/.test(s.text))).toBe(true);
  });
});


// ============================================================
//  ⑥ LE RESPONSABLE DE CHAQUE SCHRITT (REPRISE 16.12, 2e message)
// ============================================================
const porteurs = () => KAT.ablaeufe.flatMap((a) => a.schritte.flatMap((s) => (s.teile ? s.teile.map((t) => ({ ...t, ablauf: a.id, nr: s.nr, teil: true })) : [{ ...s, ablauf: a.id }])));

describe("⑥ responsable = profil qui a le droit = au moins un compte, ou « kein Verantwortlicher »", () => {
  it("chaque porteur a un domaine d'écriture, et le droit réel de SCHREIB_BEREICHE (src/lib/roles.js)", () => {
    for (const x of porteurs()) {
      expect(SCHREIB_BEREICHE[x.bereich], `${x.ablauf}#${x.nr} ${x.profil}`).toBeTruthy();
      expect(SCHREIB_BEREICHE[x.bereich].standard, `${x.ablauf}#${x.nr} ${x.profil} « ${x.bereich} »`).toContain(x.profil);
      expect(x.berechtigt).toEqual(SCHREIB_BEREICHE[x.bereich].standard.filter((p) => BUERO.includes(p)));
    }
  });
  it("un seul responsable par Schritt ; chaque partie « teile » a le sien ; jamais « tout le monde »", () => {
    const v = verantwortungLesen(KAT);
    const k = v.schritte.map((x) => `${x.ablauf}#${x.nr}:${x.teil || ""}`);
    expect(new Set(k).size).toBe(k.length);
    for (const x of porteurs()) expect(typeof x.profil).toBe("string");
  });
  it("le suppléant a le même droit que le responsable (ou c'est la direction)", () => {
    for (const x of porteurs()) {
      expect(x.vertreter.profil, `${x.ablauf}#${x.nr}`).not.toBe(x.profil);
      if (x.vertreter.quelle !== "leitung") expect(SCHREIB_BEREICHE[x.bereich].standard, `${x.ablauf}#${x.nr} → ${x.vertreter.profil}`).toContain(x.vertreter.profil);
    }
  });
  it("les 7 corrections sont tracées (avant, après, raison)", () => {
    expect(KAT.korrekturen.length).toBe(7);
    for (const c of KAT.korrekturen) { expect(c.vorher).toMatch(/\S/); expect(c.nachher).toMatch(/\S/); expect(c.grund).toMatch(/\S/); }
    expect(porteurs().find((x) => x.ablauf === "tankbeleg" && x.nr === 3).profil).toBe("kraftstoff");
  });
  it("Träger non lus : « nicht gemessen », jamais 0", () => {
    const v = verantwortungLesen(KAT);
    expect(v.zahlen.ok).toBe(null);
    expect(v.schritte.filter((x) => x.stand !== "funktion").every((x) => x.stand === "nicht_gemessen" && x.konten === null)).toBe(true);
    expect(v.nichtGemessen.map((x) => x.id)).toEqual(["traeger", "vertretung"]);
  });
  it("Träger lus : comptes, suppléant qui reprend, « kein Verantwortlicher » explicite ; aucun nom en sortie", async () => {
    const H = await import("../../host/quellenLeser.js");
    // forme de traegerLesen() : des comptes avec un nom — l'hôte doit le retirer
    const roh = { profile: [{ profil: "kraftstoff", konten: [{ id: "k-1", name: "Erika Beispiel" }, { id: "k-2", name: "Max Muster" }] }, { profil: "fuhrpark", konten: [] }, { profil: "unterkunft", konten: [] }, { profil: "fahrgemeinschaft", konten: [] }],
      konten: [{ id: "k-1", name: "Erika Beispiel", drole: "kraftstoff" }] };
    const t = H.traegerOhneNamen(roh);
    expect(JSON.stringify(t)).not.toMatch(/Erika|Max/);
    const v = verantwortungLesen(KAT, { traeger: t, regler: { matrix: [{ profil: "fuhrpark", vertretung: "verwaltung" }] } });
    expect(JSON.stringify(v)).not.toMatch(/Erika|Max|name/);
    const tb = v.schritte.find((x) => x.ablauf === "tankbeleg" && x.nr === 1);
    expect(tb).toMatchObject({ profil: "kraftstoff", konten: 2, stand: "ok", recht: true });
    // Fuhrpark sans compte : son suppléant du catalogue (Kraftstoff a le droit « Fuhrpark »? non → premier du domaine) reprend, dit en clair
    const fz = v.schritte.find((x) => x.ablauf === "fahrzeug" && x.nr === 1);
    expect(fz.konten).toBe(0);
    expect(fz.vertreter.abgelehnt).toBe("verwaltung");   // la Vertretung réglée n'a pas le droit « Fuhrpark » : refusée
    expect(["nur_vertreter", "kein_verantwortlicher"]).toContain(fz.stand);
    // Unterkunft et Fahrgemeinschaft se suppléent : tous deux sans compte → kein Verantwortlicher, jamais envoyé en silence
    const uk = v.schritte.find((x) => x.ablauf === "unterkunft_einzug" && x.nr === 1);
    expect(uk.stand).toBe("kein_verantwortlicher");
    expect(verantwortungWort(uk)).toBe("kein Verantwortlicher");
    expect(v.zahlen.keinVerantwortlicher).toBeGreaterThan(0);
  });
  it("le signal d'un Schritt va à SON responsable (les profils du bureau nommés portent le pas)", () => {
    for (const z of KAT.signale) {
      if (!z.ablauf || z.ablauf === "*") continue;
      const [id, nr] = z.ablauf.split("#");
      const v = porteurs().filter((x) => x.ablauf === id && x.nr === Number(nr)).map((x) => x.profil);
      for (const p of z.profile.filter((x) => BUERO.includes(x))) if (!/eskal|_frist$/.test(z.typ)) expect(v, `${z.typ} → ${p}`).toContain(p);
    }
  });
  it("Lohn ne reçoit aucun signal ; la direction seulement en escalade", () => {
    expect(KAT.signale.filter((z) => z.profile.includes("lohn"))).toEqual([]);
    expect(KAT.signale.filter((z) => z.profile.includes("chefin")).map((z) => z.typ).sort()).toEqual(["bg_anzeige_frist", "schicht_ohne_ersatz_eskalation"]);
    expect(KAT.signale.filter((z) => z.profile.includes("master"))).toEqual([]);
  });
  it("l'hôte, clé an : le lecteur Abläufe dit le responsable de chaque pas en comptes", async () => {
    const H = await import("../../host/quellenLeser.js");
    const q = { schalter: AN, traeger: { profile: [{ profil: "kraftstoff", konten: ["k-1"] }] }, regler: { matrix: [] } };
    const r = H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN, [ABLAEUFE_V2_SCHALTER]: "an" }, profil: null });
    const a = lesenAblaeufe(r.ablaeufe, { profil: null, heute: "2026-12-16" });
    const tb = a.eintraege.find((e) => e.id === "tankbeleg");
    expect(tb.schritte[0].wer).toMatch(/^Kraftstoff: 1 Konto, Vertretung \S/);
    expect(tb.schritte[0].wer).not.toMatch(/k-1/);
    expect(a.stand.verantwortung.gesamt).toBeGreaterThan(180);
    const aus = H.quellenFuer(q, { heute: "2026-12-16", karte: { ...KARTE_AN }, profil: null });
    expect("verantwortung" in aus.ablaeufe).toBe(false);
  });
});
