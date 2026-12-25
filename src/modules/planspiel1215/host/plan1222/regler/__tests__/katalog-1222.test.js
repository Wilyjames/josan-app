// PLAN 1222 · REGLER — le catalogue pur : contrat, mots simples, origine, conseil, droits, trois par lieu. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { reglerPruefen, GRUPPEN, reglerKatalog, reglerNach, reglerFuer, reglerNurFuer, reglerSuchen, wertPruefen } from "../index.js";
import { FRIST } from "../namen.js";
import { probeQuellen, RECHTE_ALLE } from "../_probe.js";
import { FRISTEN_KATALOG, F2B_FRISTEN, Q1_FRISTEN, BEDINGUNG_FRISTEN, LN_FRISTEN } from "../../../../../zwillingRegler/leitstand/fristenWirken.js";
import { SIGNAL_FRISTEN } from "../../../../../signale1216/signalStandard.js";
import { GLIED_PARAMETER } from "../../../../../zwillingRegler/leitstand/ReglerVoll.jsx";
import { BEDINGUNG_PARAMETER } from "../../../../../zwillingRegler/leitstand/bedingungParameter.js";
import { SCHWELLEN } from "../../../../../zwillingRegler/leitstand/ziele.js";

const bauen = (profil = "chefin", q = probeQuellen(), rechte = RECHTE_ALLE) => reglerKatalog({ quellen: q, profil, rechte });
const alle = (k) => [...k.regler, reglerNach(k, "verteilung.z1"), reglerNach(k, "autonomie.z1"), reglerNach(k, "verteilung.z2"), reglerNach(k, "autonomie.z2")];

describe("le contrat", () => {
  it("chaque réglage est conforme, son id est unique, et les quatre choix du concept sont servis", () => {
    const k = bauen();
    expect(alle(k).flatMap(reglerPruefen)).toEqual([]);
    expect(new Set(k.regler.map((r) => r.id)).size).toBe(k.regler.length);
    expect(new Set(k.regler.map((r) => r.gruppe))).toEqual(new Set(Object.keys(GRUPPEN)));
    expect(k.nichtGelesen).toEqual([]);
  });
  it("sans aucune lecture : tout est « nicht gelesen », rien n'est conseillé, aucun zéro, et le contrat tient", () => {
    const k = reglerKatalog({ quellen: { bekannt: probeQuellen().bekannt }, profil: "chefin" });
    expect(k.regler.flatMap(reglerPruefen)).toEqual([]);
    expect(k.regler.filter((r) => !r.heute.nichtGelesen).map((r) => r.id)).toEqual([]);
    expect(k.regler.filter((r) => r.empfohlen || r.darf.ja).map((r) => r.id)).toEqual([]);
    expect(k.nichtGelesen.length).toBeGreaterThan(8);
  });
  it("aucun mot technique à l'écran", () => {
    for (const r of alle(bauen())) {
      const t = [r.name, r.satz, r.heute.text, r.heute.herkunft && r.heute.herkunft.text, r.empfohlen && r.empfohlen.text, r.empfohlen && r.empfohlen.warum, r.darf.warum, r.zurueck.text, ...(r.grenzen.optionen || []).map((o) => o.text)].filter(Boolean).join(" | ");
      expect(t, r.id).not.toMatch(/\bRPC\b|Schalter|Stufe [0-5]|_|undefined|null|NaN|#\d|firma:|glied:/);
    }
  });
});

describe("les mots couvrent toutes les Fristen de l'app", () => {
  it("mêmes (sorte, élément) que les listes de l'app", () => {
    const app = [...FRISTEN_KATALOG, ...F2B_FRISTEN, ...Q1_FRISTEN, ...BEDINGUNG_FRISTEN, ...SIGNAL_FRISTEN, ...LN_FRISTEN].filter((f) => !f.element.includes("<")).map((f) => `${f.art}:${f.element}`);
    expect(Object.keys(FRIST).sort()).toEqual(app.sort());
  });
  it("chaque Stellschraube du Leitstand est rangée au même maillon ou à la même condition, avec ses effets", () => {
    for (const [nr, l] of Object.entries(GLIED_PARAMETER)) if (nr !== "6") for (const p of l) { const f = FRIST[`${p.art}:${p.element}`]; expect(f.glieder, p.element).toContain(Number(nr)); for (const w of p.wirkt) if (w !== 6) expect(f.wirkt, p.element).toContain(w); }
    for (const [key, l] of Object.entries(BEDINGUNG_PARAMETER)) for (const p of l) if (p.element) expect(FRIST[`${p.art}:${p.element}`].bed, p.element).toContain(key);
    for (const s of Object.keys(SCHWELLEN)) { const [p, z] = s.split(":"); if (FRIST[`objektiv:${z}`]) expect(FRIST[`objektiv:${z}`].profil).toBe(p); }
  });
});

describe("valeur, origine, conseil", () => {
  it("une Frist réglée par la Leitung, une autre au standard, une étape d'Ablauf", () => {
    const k = bauen(), a = reglerNach(k, "frist.objektiv.ln_3t"), b = reglerNach(k, "frist.objektiv.ruecklauf_2t"), s = reglerNach(k, "frist.schritt.ersatz#1");
    expect([a.heute.text, a.heute.herkunft.key, a.empfohlen]).toEqual(["5 Werktage", "leitung", null]);   // 25.12. : le conseil vient de la mesure, jamais « zurück zum Standard »
    expect([b.heute.text, b.heute.herkunft.key, b.empfohlen]).toEqual(["2 Werktage", "standard", null]);
    expect([s.name, s.heute.text, s.orte]).toEqual(["Frist: Ersatz suchen", "1 Werktag", ["abl.ersatz"]]);
  });
  it("les trois portées : la Baustelle hérite, puis a sa propre valeur ; le profil aussi", () => {
    const k = bauen(), a = reglerNach(k, "frist.objektiv.ln_3t");
    const p = reglerNurFuer(k, a, { projekt: "Baustelle A" });
    expect([p.id, p.heute.text, p.heute.herkunft.text]).toEqual(["frist.objektiv.ln_3t@projekt:Baustelle A", "5 Werktage", "Wie im ganzen Betrieb"]);
    expect(reglerNach(k, "frist.objektiv.ln_3t@projekt:Baustelle B").heute).toMatchObject({ wert: 2, herkunft: { key: "leitung" } });
    expect(reglerNurFuer(k, a, { profil: "lnb" }).orte).toEqual(["prof.lnb"]);
    expect(reglerNurFuer(k, reglerNach(k, "frist.relance.aufgabe_eskalation"), { projekt: "Baustelle A" })).toBe(null);
  });
  it("Soll : dérivé → conseillé à confirmer ; un maillon non mesuré ne se règle pas", () => {
    const k = bauen(), g3 = reglerNach(k, "soll.glied.3"), g4 = reglerNach(k, "soll.glied.4");
    expect(g3.heute.herkunft.key).not.toBe("leitung"); expect(g3.empfohlen.warum).toMatch(/Übernehmen/); expect(wertPruefen(g3, g3.heute.wert)).toBe("");
    expect(g4.darf).toEqual({ ja: false, warum: expect.stringMatching(/nicht gemessen/) });
    expect(reglerNach(k, "soll.gesamt").empfohlen.wert).toBe(95);
  });
  it("Vertretung manquante, profil sans titulaire, Selbstständigkeit : le conseil est rempli", () => {
    const k = bauen();
    expect(reglerNach(k, "vertretung.lnb").empfohlen).toMatchObject({ wert: "projektmanager" });
    expect(reglerNach(k, "vertretung.qm").empfohlen).toBe(null);
    expect(reglerNach(k, "traeger.fuhrpark").empfohlen).toMatchObject({ wert: ["k2"], text: "Konto Zwei" });
    expect(reglerNach(k, "selbst.global").empfohlen).toMatchObject({ wert: 4 });
    expect(reglerNach(k, "autonomie.z1").empfohlen).toMatchObject({ wert: 3 });
    expect(reglerNach(k, "selbst.bereich.geld").empfohlen).toBe(null);
  });
});

describe("droits et choses fermées", () => {
  it("un autre profil voit tout, ne règle rien, et sait pourquoi", () => {
    const l = alle(bauen("einsatzleiter")); expect(l.filter((r) => r.darf.ja)).toEqual([]); expect(l.every((r) => r.darf.warum.length > 5)).toBe(true);
  });
  it("l'Administrator règle Fristen et Vertretungen, jamais la Selbstständigkeit ni une décision de la Geschäftsführung", () => {
    const k = bauen("master");
    expect(reglerNach(k, "frist.objektiv.ln_3t").darf.ja).toBe(true); expect(reglerNach(k, "vertretung.lnb").darf.ja).toBe(true);
    for (const id of ["selbst.global", "autonomie.z1", "ablauf.D1.x", "verteilung.z2"]) expect(reglerNach(k, id).darf, id).toMatchObject({ ja: false, warum: expect.stringMatching(/Geschäftsführung/) });
  });
  it("le droit du serveur gagne : sans lui, rien", () => { expect(alle(bauen("chefin", probeQuellen(), {})).filter((r) => r.darf.ja)).toEqual([]); });
  it("Lohn se règle comme le reste (Chef, 25.12.) ; fermé : qui VOIT la paie, et l'Ablauf tant que son effet est éteint ; jamais un conseil de monter seul", () => {
    const les = (q) => { const k = bauen("chefin", q); return [k, [...k.regler, reglerNach(k, "autonomie.zl"), reglerNach(k, "verteilung.zl")].filter((r) => r.lohn)]; };
    const [k, lohn] = les(probeQuellen()), zu = lohn.filter((r) => r.fest).map((r) => r.id);
    expect(lohn.length).toBeGreaterThan(8); expect(zu.filter((id) => !/^(vertretung|traeger|verteilung|ablauf)\./.test(id))).toEqual(["soll.profil.lohn.au_3t"]);   // sans mesure : sa propre phrase, pas « Lohn »
    for (const id of ["frist.objektiv.vorschuss_2t", "autonomie.zl"]) expect(reglerNach(k, id).darf.ja, id).toBe(true);
    expect(reglerNach(bauen("master"), "autonomie.zl").darf.ja).toBe(false); expect(reglerNach(bauen("lohn"), "frist.objektiv.vorschuss_2t").darf.ja).toBe(false);
    expect(lohn.filter((r) => ["ablauf", "autonomie"].includes(r.art) && r.empfohlen && r.empfohlen.wert > 3)).toEqual([]);
    const an = les({ ...probeQuellen(), lohnWirktAn: true })[1].filter((r) => r.art === "ablauf"); expect(an.length).toBeGreaterThan(0); expect(lohn.filter((r) => r.art === "ablauf" && !r.fest)).toEqual([]);
    expect(an.some((r) => !r.fest) || an.every((r) => /noch nicht verbunden/.test(r.fest.satz))).toBe(true);
    expect(reglerNach(k, "vertretung.lnb").grenzen.optionen.find((o) => o.wert === "lohn").gesperrt).toBe(true);
  });
});

describe("choisir", () => {
  it("trois au plus par lieu, le reste derrière « Mehr », les conseils d'abord", () => {
    const k = bauen();
    for (const ort of ["g2", "g3", "g5", "g7", "bed.fahrzeug", "bed.person_regel", "prof.lnb", "prof.chefin", "soll", "regler", "abl.ersatz", "kat.z1", "proj.Baustelle A"]) { const f = reglerFuer(k, ort); expect(f.zuerst.length, ort).toBeGreaterThan(0); expect(f.zuerst.length).toBeLessThanOrEqual(3); }
    expect(reglerFuer(k, "prof.lnb").zuerst[0].id).toBe("vertretung.lnb");
    expect(reglerFuer(k, "nichts")).toEqual({ zuerst: [], mehr: [] });
  });
  it("chercher par mots trouve un réglage et une ligne du catalogue", () => {
    const k = bauen(); expect(reglerSuchen(k, "tüv warnung").length).toBe(3); expect(reglerSuchen(k, "plan senden").map((r) => r.id)).toEqual(["verteilung.z1", "autonomie.z1"]); expect(reglerSuchen(k, " ")).toEqual([]);
  });
});
