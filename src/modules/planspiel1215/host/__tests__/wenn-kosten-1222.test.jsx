// ============================================================
//  PLANSPIEL · WENN-EINS P11 (recette R07, R12, R19, R60 ; audit §8 ; clé planspiel:plan_konzept_1222) — les prix d'une variante, l'envoi retenu.
//  Valeurs À LA MAIN sur _wennEinsWelt.js : SA-1 absent → A Carla SA-3, B Tausch, C une personne de l'extérieur, une nuit de 8 Std. sur Nord (aucun lit demandé là).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as M from "../wennEinsModell1222.js";
import * as V from "../wennEinsVarianten1222.js";
import * as T from "../WennEinsVarianten1222.jsx";
import * as G from "../wennEinsKosten1222.js";
import * as B from "../WennEinsKosten1222.jsx";
import { WennEinsOptionen } from "../WennEinsOptionen1222.jsx";
import { Angebot } from "../WennEinsHand1222.jsx";
import { aktionenVon } from "../wennEinsHand1222.js";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { weltStand, H, P, LESER, leserMit } from "./_wennEinsWelt.js";

beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }))); afterEach(() => schalterLeserSetzen(null));
const rechnen = async (w) => gesamtPruefen(w);
const spiel = async (wer = "SA1", st = weltStand(), leser = LESER) => { const b = M.basisLesen(st, { heute: H, profil: "chefin", leser }), E = [M.ereignis("person", P[wer], { tag: H })], r = M.durchspielen(b, E), x = await V.variantenRechnen(b, E, r, { rechnen }); return { b, E, r, x, L: x.optionen.map((o, i) => ({ ...o, buchstabe: "ABC"[i] })) }; };
const pr = (o) => ({ ...G.OHNE_PREISE, ...o }), w = (o) => ({ id: 1, text: "Bahn", anzahl: "", betrag: "", fuer: null, ...o });

describe("les prix viennent de la personne", () => {
  it("sans prix : l'extérieur dit ce qui manque, jamais 0 € ; l'Ersatz sans rien à payer le dit", async () => {
    const { b, L } = await spiel(), a = G.kostenAlle(b, L, G.OHNE_PREISE); expect(a.K.get("ersatz").satz).toBe("Dieser Weg hat keine Mehrkosten, die hier gerechnet werden.");
    expect(a.K.get("verstaerkung")).toMatchObject({ vollstaendig: false, satz: "Kein Preis angegeben. Noch offen: Preis für „Hilfe von außen“ fehlt." }); expect(a.gegen.find((g) => g.id === "verstaerkung").text).toBe("C gegen A: Nicht vergleichbar: Es fehlen Preise.");
  });
  it("8 Std. × 40 € = 320 € ; plus 145 € : 465 €, coût en plus distinct du total (R12) ; 90 × 50 = 4.500 € (R07)", async () => {
    const { b, L } = await spiel(); expect(G.mengenVon(b, L.find((o) => o.id === "verstaerkung").r)).toMatchObject({ stunden: 8 });
    const a = G.kostenAlle(b, L, pr({ std: "40", weitere: [w({ betrag: "145", fuer: "verstaerkung" })] })); expect(a.K.get("verstaerkung").summeCt).toBe(46500); expect(a.gegen.find((g) => g.id === "verstaerkung").text).toBe("C gegen A: 465 € mehr."); expect(a.K.get("ersatz").summeCt).toBe(0);
    expect(G.kostenFuer(b, L[0], pr({ weitere: [w({ text: "Nächte", anzahl: "90", betrag: "50" })] })).summeCt).toBe(450000);
  });
  it("un prix monte en route : hausse, limite dépassée, repli, nouveau oui (R60 : 465 → 480, limite 470, repli 320 + 90)", async () => {
    const { b, L } = await spiel(), vor = pr({ weitere: [w({ betrag: "465", fuer: "verstaerkung" }), w({ id: 2, betrag: "320", fuer: "ersatz" })] }), K = G.kostenFuer(b, L.find((o) => o.id === "verstaerkung"), pr({ std: "0", weitere: vor.weitere }));
    const n = G.kostenAlle(b, L, pr({ std: "0", grenze: "470", ausstieg: "90", zurueck: "ersatz", plan: { id: "verstaerkung", K }, weitere: [w({ betrag: "480", fuer: "verstaerkung" }), vor.weitere[1]] })).neu;
    expect(n).toMatchObject({ hoeherCt: 1500, ueberGrenzeCt: 1000, neuesJa: true, rueckfallCt: 41000, weiterMehrCt: 7000 });
  });
  it("sans droit ou non lu : les lits sont dits, le total n'est pas complet ; une saisie illisible n'est pas 0", async () => {
    const o = await spiel("SA1", weltStand(), leserMit(["unterkunft"])); expect(G.kostenFuer(o.b, o.L[0], G.OHNE_PREISE).offen).toContain("Betten: keine Berechtigung");
    expect(G.unlesbar("abc")).toBe(true); expect(G.unlesbar("")).toBe(false); expect(G.unlesbar("55,50")).toBe(false);
    const { b, L } = await spiel(); expect(G.kostenFuer(b, L[0], pr({ weitere: [w({ betrag: "abc" })] })).vollstaendig).toBe(false); expect(G.kostenFuer(b, L[0], pr({ weitere: [w({ anzahl: "x", betrag: "5" })] })).vollstaendig).toBe(false);
  });
  it("à l'écran : champs vides, aucun <select>, le coût dans chaque carte", async () => {
    const { b, E, r, x } = await spiel(), h = renderToStaticMarkup(createElement(WennEinsOptionen, { b, ereignisse: E, r, namen: new Map(), rechnen, schluessel: "s", Zeile: () => null, start: x, Hand: { Angebot: () => null }, Varianten: { ...V, ...T, ...G, ...B }, was: "x", name: (id) => M.nameVon(b, id) }));
    for (const t of ["Was kostet es?", "Hilfe von außen je Std., in €", "Meine Grenze, in €", "deine Annahme", "Bett je Nacht, in €", "Kein Preis angegeben."]) expect(h).toContain(t); expect(h).not.toMatch(/<select|undefined|NaN/);   // le lit : dans le Tausch, Carla SA-3 va à Süd, où aucune nuit ne l'attend
  });
});
describe("une condition bloquante ouverte retient l'envoi", () => {
  const ohneWagen = () => { const s = weltStand(); return { ...s, fuhrpark: { ...s.fuhrpark, fahrzeuge: s.fuhrpark.fahrzeuge.map((f) => ({ ...f, status: "werkstatt" })) } }; };
  it("tout tient : l'envoi vient en dernier, après les tâches", async () => { const { b, x } = await spiel("SA2"), a = aktionenVon(b, x.optionen.find((o) => o.id === "ersatz").r); expect(a.gehalten).toEqual([]); expect(a.aktionen.at(-1).art).toBe("plan.senden"); });
  it("Süd reste impossible (aucun véhicule) : pas d'envoi, un point dans la tâche, et la personne le lit avant son Ja", async () => {
    const { b, x } = await spiel("SA2", ohneWagen()), r = x.optionen.find((o) => o.id === "ersatz").r, a = aktionenVon(b, r); expect(r.zeilen.find((z) => z.wo === "Süd").nachher).toBe("nicht_moeglich");
    expect(a.gehalten).toHaveLength(1); expect(a.aktionen.map((y) => y.art)).not.toContain("plan.senden"); expect(a.aktionen.find((y) => y.werte.besitzerRolle === "einsatzleiter").werte.beschreibung).toMatch(/Plan KW51\/2026 erst senden, wenn geklärt ist: „Süd“/);
    expect(renderToStaticMarkup(createElement(Angebot, { b, r, starten: () => {} }))).toContain("Der Plan wird noch nicht gesendet.");
  });
});
