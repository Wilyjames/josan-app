// ============================================================
//  ZWILLING · REJEU GLOBAL (M10, 04.12 ; lot G1, clé zwilling:rejeu_global_1204) — LA PREUVE : sous AN, le rejeu global d'un
//  réglage (ce que l'écran calcule : rejeuGlobalSchritte — jumeau RAPIDE, par tranches, « avant » en mémoire — piloté par
//  globalRechnen) = le jumeau COMPLET d'hier (reglerSimulation.js, rejoue) lancé sur tout le réseau avec ce réglage appliqué,
//  À L'OCTET sur la différence (JSON.stringify égal).
//  Le réglage appliqué est construit ICI, à la main, sans le code du lot R : Frist / Träger écrits dans le modèle (et la fonction des
//  étapes réelles du pas), puis l'échéance de chaque étape recalculée (verlaufBasis, R3) ; Stufe : la ligne de niveau ajoutée au
//  réglage ; paliers : fusionnés ; chaîne d'une étape : la ligne « erinnern » de l'étape.
//  Volume : 12 Abläufe du volume du lot R (≈ 1/4) — l'ancien jumeau y coûte quelques secondes par passe ; GLOBAL_VOLL=1 : le volume
//  réel entier (48 Abläufe, ≈ 3 700 étapes, 5 000 gestes ; ≈ 1–2 min par passe de l'ancien jumeau). Mode réel ET mode test.
//  + les effets de bord : une scène où une Stufe d'un Ablauf retient, par la grenze « Glocken je Empfänger und Tag », le rappel
//  d'un AUTRE Ablauf — le global le montre, le lot R (un Ablauf) ne le voit pas. DONNÉES INVENTÉES.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeEach } from "vitest";
import { rejoue, STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { rejoueZerlegt, rejoueSchnell } from "../../../lib/zwilling/reglerSimulationSchnell.js";
import { aenderungAus, verlaufBasis, rejeuHistorieSchritte, rejeuVergleich, laufen } from "../rejeuReglage.js";
import { rejeuGlobalSchritte, rejeuGlobalErgebnisSchritte, verlaufBasisAlleSchritte, globalEinheiten, rejeuGlobal, _bancGlobalSpeicherLeeren,
  globalZeilen, grenzenZeilen, rollenZeilen, ablaufZeile, zwillingRejeuGlobalAn, REJEU_GLOBAL_SCHALTER } from "../rejeuGlobal.js";
import { globalRechnen } from "../../zwillingRechner/rejeuGlobalRechner.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { regelVolumen } from "./browser/_regel-volumen.js";
import { VERLAUF, KARTE_R } from "./_rejeu-global-daten.js";

const VOLL = process.env.GLOBAL_VOLL === "1";
const melden = (s) => { process.stderr.write(`${s}\n`); };
/** Le volume du lot R, réduit à `n` Abläufe (les premiers ; « urlaubsantrag » et « krankmeldung » en sont). */
function teil(v, n) {
  const ids = new Set(v.ablaeufe.slice(0, n).map((a) => a.id));
  const hier = (x) => ids.has(x.ablauf_id);
  return { ...v, ablaeufe: v.ablaeufe.filter((a) => ids.has(a.id)), vorgaenge: v.vorgaenge.filter(hier), aktionen: v.aktionen.filter(hier),
    vorschlaege: v.vorschlaege.filter(hier), dossiers: v.dossiers.filter((d) => ids.has(d.modell)),
    schutz: { ...Object.fromEntries(Object.entries(v.schutz).filter(([k]) => [...ids].some((i) => k === `ablauf:${i}` || k.startsWith(`schritt:${i}#`)))), "signal:glocke:glocke_typ_1": null } };
}
const ECHT = (() => { const g = regelVolumen(VERLAUF); return VOLL ? { ...g, schutz: { ...g.schutz, "signal:glocke:glocke_typ_1": null } } : teil(g, 12); })();
const TEST = { ...ECHT, einstellungen: { ...ECHT.einstellungen, werte: { ...ECHT.einstellungen.werte, testmodus: true, max_glocken_pro_empfaenger_tag: 2 } } };

/** Le réglage appliqué, à la main (sans verlaufMit / einstellungMit du lot R). → { verlauf (avant R3), einstellung } */
function vonHand(v, e) {
  const basis = { werte: v.einstellungen.werte, stufen: v.stufen };
  const schritt = (f) => ({ ...v, ablaeufe: v.ablaeufe.map((a) => (a.id !== e.ablaufId ? a : { ...a, schritte: a.schritte.map((s) => (s.nr === e.nr ? f(s) : s)) })) });
  if (e.art === "frist") return { verlauf: schritt((s) => ({ ...s, frist_werktage: e.wert })), einstellung: basis };
  if (e.art === "traeger") {
    const w = schritt((s) => ({ ...s, funktion_id: e.wert }));
    return { verlauf: { ...w, vorgaenge: w.vorgaenge.map((x) => (x.ablauf_id === e.ablaufId && x.nr === e.nr ? { ...x, funktion_id: e.wert } : x)) }, einstellung: basis };
  }
  const zeile = (art, element, aktion, stufe) => ({ verlauf: v, einstellung: { werte: basis.werte, stufen: [...basis.stufen.filter((z) => !(z.art === art && z.element === element && (z.aktion || "alle") === aktion)), { art, element, aktion, stufe }] } });
  if (e.art === "stufe" && e.signal) return zeile("signal", e.signal, "alle", e.wert);
  if (e.art === "stufe") return e.nr == null ? zeile("ablauf", e.ablaufId, "alle", e.wert) : zeile("schritt", `${e.ablaufId}#${e.nr}`, "alle", e.wert);
  if (e.art === "eskalation" && e.wert.every((p) => !p.includes(":"))) return zeile("schritt", `${e.ablaufId}#${e.nr}`, "erinnern", e.wert.includes("leitung") ? 2 : 1);
  const p = Object.fromEntries(e.wert.map((x) => x.split(":")).map(([k, n]) => [k, Number(n)]));
  return { verlauf: v, einstellung: { werte: { ...basis.werte, paliers: { ...basis.werte.paliers, ...p } }, stufen: basis.stufen } };
}
/** LA RÉFÉRENCE : le jumeau complet d'hier (rejoue), tout le réseau, réglage appliqué ; la même lecture de la différence. */
function referenz(v, e) {
  const a = aenderungAus(e, v);
  const h = vonHand(v, e);
  const vAlt = verlaufBasis(v, null); const vNeu = verlaufBasis(h.verlauf, null);
  const o = { stichtag: v.stichtag, takt: 15 };
  const ra = rejoue(vAlt, { werte: v.einstellungen.werte, stufen: v.stufen }, o);
  const rn = rejoue(vNeu, h.einstellung, o);
  const plan = { a, stichtag: v.stichtag, von: v.von, vAlt, vNeu, ein: null };
  const r = laufen(rejeuGlobalErgebnisSchritte(plan, ra, rn, laufen(rejeuHistorieSchritte(plan))));
  return { a, r };
}
/** CE QUE L'ÉCRAN CALCULE : le pilote par tranches, le jumeau rapide, la mémoire de « avant ». */
async function bildschirm(v, a, zaehler = null) {
  const rejeu = zaehler ? function* zaehlend(x, roh, o) { zaehler.n += 1; return yield* rejoueZerlegt(x, roh, o); } : undefined;
  const l = globalRechnen(rejeuGlobalSchritte(v, a, rejeu ? { rejeu } : {}), { gesamt: globalEinheiten(v), budgetMs: 8 });
  return (await l.ergebnis).wert;
}
const ohneSteuerung = (r) => JSON.stringify({ ...r, steuerung: undefined });

const FAELLE = {
  frist: { art: "frist", ablaufId: "urlaubsantrag", nr: 2, wert: 20 },
  frist_kurz: { art: "frist", ablaufId: "krankmeldung", nr: 1, wert: 0 },
  traeger: { art: "traeger", ablaufId: "urlaubsantrag", nr: 2, wert: "personal_buero" },
  stufe_ablauf: { art: "stufe", ablaufId: "krankmeldung", nr: null, wert: 3 },
  stufe_schritt: { art: "stufe", ablaufId: "urlaubsantrag", nr: 2, wert: 0 },
  stufe_signal: { art: "stufe", signal: "glocke:glocke_typ_1", wert: 3 },
  kette: { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung", "vertretung", "leitung"] },
  paliers: { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung:3", "vertretung:5", "leitung:8"] },
};
const AUSWAHL = VOLL ? ["frist", "stufe_ablauf"] : Object.keys(FAELLE);

beforeEach(() => { _bancGlobalSpeicherLeeren(); schalterLeserSetzen(null); });

describe("ZWILLING · rejeu global — la preuve : écran (jumeau rapide, tranches) = jumeau complet d'hier, réglage appliqué", () => {
  it("« avant » par tranches = verlaufBasis(verlauf, null) du lot R ; le point d'entrée rapide = rejoue() d'hier", () => {
    expect(JSON.stringify(laufen(verlaufBasisAlleSchritte(ECHT)))).toBe(JSON.stringify(verlaufBasis(ECHT, null)));
    const o = { stichtag: VERLAUF.stichtag, takt: 15 };
    const ein = { werte: VERLAUF.einstellungen.werte, stufen: [] };
    expect(JSON.stringify(laufen(rejoueZerlegt(verlaufBasis(VERLAUF, null), ein, o)))).toBe(JSON.stringify(rejoue(verlaufBasis(VERLAUF, null), ein, o)));
    expect(JSON.stringify(laufen(rejoueZerlegt(VERLAUF, ein, o)))).toBe(JSON.stringify(rejoueSchnell(VERLAUF, ein, o)));
  });
  for (const [modus, V] of [["réel", ECHT], ["test", TEST]]) {
    for (const k of AUSWAHL) {
      it(`${modus} · ${k} : à l'octet`, async () => {
        const { a, r: soll } = referenz(V, FAELLE[k]);
        expect(a.fehler, JSON.stringify(a)).toBeUndefined();
        const t = Date.now();
        const zaehler = { n: 0 };
        const ist = await bildschirm(V, a, zaehler);
        const dauer = Date.now() - t;
        expect(ohneSteuerung(ist)).toBe(ohneSteuerung(soll));
        expect(ist.global).toBe(true);
        expect(zaehler.n).toBe(2);
        // un 2e clic (autre réglage du même verlauf lu) : « avant » vient de la mémoire — un seul rejeu, même différence
        const zweit = { n: 0 };
        expect(ohneSteuerung(await bildschirm(V, a, zweit))).toBe(ohneSteuerung(soll));
        expect(zweit.n).toBe(1);
        // le réglage envoyé à « Übernehmen » (Stufe / Eskalation) : celui du lot R, inchangé
        if (!a.eigen) expect(ist.steuerung).toEqual(rejeuVergleich(V, a).steuerung);
        // lisible et sans « zu groß », sans « nicht mitgerechnet »
        const text = [...globalZeilen(ist), ...grenzenZeilen(ist), ...rollenZeilen(ist), ...ist.ablaeufe.map((x) => ({ text: ablaufZeile(x) }))].map((z) => z.text).join("\n");
        expect(text).not.toMatch(/Zu viele|nicht mitgerechnet|nachgespielt wurde nur/);
        expect(ist.hinweise.join(" ")).toMatch(/das ganze Netz/);
        melden(`GLEICH ${modus} ${k} : ${ist.gesten.geaendert} Gesten (${ist.ablaeufe.length} Abläufe, Nebenwirkungen ${ist.nebenwirkung.gesten}) · écran ${dauer} ms`);
      }, VOLL ? 1_800_000 : 300_000);
    }
  }
  it("une escalade sans Ablauf de plus de 1 500 lignes : le lot R dit « zu groß », le global la rejoue (= l'ancien jumeau)", async () => {
    const a = { ...aenderungAus(FAELLE.paliers, ECHT), ablaufId: null, nr: null };
    expect(rejeuVergleich(ECHT, a)).toMatchObject({ zuGross: true });
    const r = await bildschirm(ECHT, a);
    expect(r.fehler).toBeUndefined();
    const ref = referenz(ECHT, FAELLE.paliers).r;
    expect(JSON.stringify(r.ablaeufe)).toBe(JSON.stringify(ref.ablaeufe));
    expect(r.gesten).toEqual(ref.gesten);
  }, 300_000);
});

// ---- les effets de bord : deux Abläufe, une même fonction, une cloche par destinataire et par jour (mode test) ----
const NEBEN = {
  format: 2, stichtag: "2026-11-27", von: "2026-10-30", tage: 28, schalter: { stufen_an: false },
  einstellungen: { version: 1, werte: { ...STANDARD, testmodus: true, max_glocken_pro_empfaenger_tag: 1 } },
  stufen: [{ art: "ablauf", element: "b_ablauf", aktion: "alle", stufe: 2 }],
  ablaeufe: [{ id: "a_ablauf", schritte: [{ nr: 1, funktion_id: "lager", frist_werktage: 1 }] }, { id: "b_ablauf", schritte: [{ nr: 1, funktion_id: "lager", frist_werktage: 1 }] }],
  schutz: { "ablauf:a_ablauf": null, "schritt:a_ablauf#1": null, "ablauf:b_ablauf": null, "schritt:b_ablauf#1": null },
  stand: "fedcba9876543210fedcba9876543210", feiertage: [],
  funktionen: [{ id: "lager", ohne_traeger: [], ohne_vertretung: [] }, { id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }], gf_anzahl: 1,
  vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: ["a_ablauf", "b_ablauf"].map((ab, i) => ({ id: `00000000-0000-4000-8000-00000000070${i}`, ablauf_id: ab, nr: 1, anlass: `pt_00000000070${i}`, signal: null,
    herkunft: "dossier", funktion_id: "lager", traeger_da: true, frist: "2026-11-24", eroeffnet_am: "2026-11-23T08:00:00Z", stand: "offen", geschlossen_am: null,
    durch_motor: false, grund: null, vorschlag_id: null })),
};

describe("ZWILLING · rejeu global — les effets de bord sur les autres Abläufe", () => {
  it("Stufe 2 de a_ablauf : ses rappels prennent la cloche du jour de « lager » — celui de b_ablauf est retenu ; le lot R ne le voit pas", async () => {
    const a = aenderungAus({ art: "stufe", ablaufId: "a_ablauf", nr: null, wert: 2 }, NEBEN);
    const r = await bildschirm(NEBEN, a);
    expect(ohneSteuerung(r)).toBe(ohneSteuerung(referenz(NEBEN, { art: "stufe", ablaufId: "a_ablauf", nr: null, wert: 2 }).r));
    const b = r.ablaeufe.find((x) => x.ablauf_id === "b_ablauf");
    expect(b).toBeTruthy();
    expect(b.eigen).toBe(false);
    expect(b.neben).toBeGreaterThan(0);
    expect(r.nebenwirkung).toEqual({ ablaeufe: 1, gesten: b.neben });
    expect(r.ablaeufe[0]).toMatchObject({ ablauf_id: "a_ablauf", eigen: true });
    expect(r.grenzen.empfaenger.neu).toBeGreaterThan(r.grenzen.empfaenger.alt);
    const lotR = rejeuVergleich(NEBEN, a);
    expect(lotR.ausschnitt).toBe(true);
    expect(lotR.gesten.geaendert).toBe(r.gesten.geaendert - r.nebenwirkung.gesten);   // le lot R ne voit que l'Ablauf touché
    expect(globalZeilen(r).map((z) => z.text)).toContain(`Nebenwirkungen in anderen Abläufen: ${b.neben} ${b.neben === 1 ? "Geste" : "Gesten"} in 1 Ablauf`);
    melden(`NEBEN : ${JSON.stringify(r.ablaeufe.map((x) => [x.ablauf_id, x.geaendert, x.neben]))} · Grenze je Empfänger ${JSON.stringify(r.grenzen.empfaenger)}`);
  });
  it("« nicht gelesen » : un verlauf illisible, et un rejeu sans rapport ni sommes — jamais « in Ordnung »", () => {
    expect(rejeuGlobal(null, { art: "frist" })).toMatchObject({ nichtGelesen: true });
    const a = aenderungAus({ art: "stufe", ablaufId: "a_ablauf", nr: null, wert: 2 }, NEBEN);
    const plan = { a, stichtag: NEBEN.stichtag, von: NEBEN.von, vAlt: NEBEN, vNeu: NEBEN, ein: null };
    const r = laufen(rejeuGlobalErgebnisSchritte(plan, { aktionen: [] }, { aktionen: [] }, { verspaetung: null, last: [], gekappt: false }));
    const t = [...globalZeilen(r), ...grenzenZeilen(r), ...rollenZeilen(r)].map((z) => z.text);
    expect(t).toContain("Glocken gesamt: nicht gelesen");
    expect(t).toContain("Überfällig am Ende (alle Schritte): nicht gelesen");
    expect(t).toContain("Obergrenzen: nicht gelesen");
    expect(t).toContain("Glocken je Empfänger: nicht gelesen");
  });
  it("la clé : seul « an » allume, et seulement avec le lot R", () => {
    const mit = (k) => { schalterLeserSetzen(() => k); try { return zwillingRejeuGlobalAn(); } finally { schalterLeserSetzen(null); } };
    expect(mit({ ...KARTE_R, [REJEU_GLOBAL_SCHALTER]: "an" })).toBe(true);
    for (const w of [undefined, "aus", "AN", "true", "", "1"]) expect(mit({ ...KARTE_R, [REJEU_GLOBAL_SCHALTER]: w })).toBe(false);
    expect(mit({ ...KARTE_R, "zwilling:rejeu_reglage_1203": "aus", [REJEU_GLOBAL_SCHALTER]: "an" })).toBe(false);
    expect(mit({ ...KARTE_R, "tagesbericht:netz": "aus", [REJEU_GLOBAL_SCHALTER]: "an" })).toBe(false);
  });
});
