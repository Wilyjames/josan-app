import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Ablaeufe, { Buendel } from "../Ablaeufe.jsx";
import { ALLE_PROFILE, DISPO_ALLOW } from "../../../../lib/roles.js";
import { gesteFuer, SCHIRM_NAME } from "../gesten.js";
import { ablaeufeSicht, antwortenVon, buendeln, lageSatz, laufendJe, ursacheVon, gruppeVon, katalogSuchen, katalogSicht, meinSchritt } from "../sicht.js";
import { hoeren, vomServer, _serverWiederFragen } from "../laden.js";
import { handRecht } from "../handRecht.js";
import { gemerkt, merken } from "../gemerkt.js";
import { ablaeufeLesen } from "../../../planspiel1215/host/plan1222/ablaeufe/index.js";
import { katalogHeute } from "../../../planspiel1215/host/plan1222/ablaeufe/katalog700.js";
import { PROBE_HEUTE, probeDossiers, probeKetten, probeVerlauf } from "../../../planspiel1215/host/plan1222/ablaeufe/_probe.js";
import { ablaeufeBauen } from "../../../planspielFassung/direkt/ablaufBauen.js";
import { ablaufName, katalogLesbar } from "../../../planspielFassung/direkt/ablaufNamen.js";

const Q = { dossiers: probeDossiers(), kettenDossiers: probeKetten(), netzVerlauf: probeVerlauf() }, O = { heute: PROBE_HEUTE, profil: "einsatzleiter" };

describe("Abläufe nach dem Planspiel", () => {
  it("même nombre, même étape « jetzt », mêmes noms et même état que la page du Planspiel", () => {
    const { ABLAEUFE } = ablaeufeBauen({ KH: katalogLesbar(katalogHeute()), ABL: ablaeufeLesen(Q, null, O), stufen: null, deckel: null, folgen: [], fahrzeuge: null, profilName: (f) => f, jetzt: Date.parse(`${PROBE_HEUTE}T10:00:00Z`), heute: PROBE_HEUTE, kw: 52, wort: ablaufName });
    const s = ablaeufeSicht(Q, O), nachId = (l) => [...l].sort((a, b) => (a[0] < b[0] ? -1 : 1));   // l'ordre, lui, est propre à l'écran
    expect(s.zahl).toBe(ABLAEUFE.zahlen.laufend);
    expect(nachId(s.eintraege.map((e) => [e.id, e.jetzt, e.schritt, e.von, e.zustand, e.schritte.map((x) => [x.titel, x.stand === "jetzt"])])))
      .toEqual(nachId(ABLAEUFE.laufend.map((l) => [l.vorgang, l.jetzt, l.schritt, l.von, l.zustand, l.schritte.map((x) => [x.titel, x.stand === "jetzt"])])));
    expect(s.haengt + s.laeuft).toBe(s.zahl);
  });
  it("où, chez qui, depuis quand, ce qui bloque", () => {
    const e = ablaeufeSicht(Q, O).eintraege.find((x) => x.id === "v3");
    expect(e).toMatchObject({ jetzt: "Unterschrift einholen", schritt: 2, von: 3, wartet: true, anlass: "Musterprojekt West", zustandText: "Hängt" });
    expect(e.seit.text).toBe("4 Werktagen (16.12.2026)");
    expect(e.haengt[0]).toBe("„LN beim Kunden anfordern“ ist seit 16.12.2026 fertig, aber nicht weitergegeben. Dran: Tanken und LN oder die Geschäftsführung.");   // INFO-STANDARD § 1 : le travail et qui est dran, plus « Schritt 1 »
    expect(e.schritte.every((x) => x.wer)).toBe(true);
  });
  it("l'ordre : ce qui est à moi, ce qui est bloqué (Frist passée ou d'aujourd'hui, puis le plus ancien), ce qui tourne", () => {
    const l = ablaeufeSicht(Q, O).eintraege, g = l.map(gruppeVon), h = l.filter((e) => gruppeVon(e) === "haengt").map((e) => (e.fristTag && e.fristTag <= PROBE_HEUTE ? `0${e.fristTag}` : `1${(e.seit && e.seit.tag) || "9999"}`));
    expect(g).toEqual([...g].sort((a, b) => ["mir", "haengt", "laeuft"].indexOf(a) - ["mir", "haengt", "laeuft"].indexOf(b)));
    expect(new Set(g).size).toBe(3); expect(h).toEqual([...h].sort());
  });
  it("tout ce qui est bloqué a un geste ; ce qui tourne n'en montre pas", () => {
    const l = ablaeufeSicht(Q, { ...O, profil: "chefin", darf: true }).eintraege, g = (id) => l.find((e) => e.id === id).geste;
    for (const e of l) expect(!!e.geste).toBe(e.beiMir || e.zustand !== "gruen");
    expect(g("v3")).toMatchObject({ art: "weitergeben" }); expect(g("v4")).toMatchObject({ art: "schirm", schirm: "todosall" });
    expect(g("v5")).toEqual({ art: "vertretung", text: "Vertretung bestimmen" }); expect(g("k1")).toMatchObject({ text: "Freigabe ansehen", schirm: "lage" });
  });
  it("le bouton mène à l'écran du travail ; jamais à la paie, jamais sans droit", () => {
    const e = { jetzt: "Termin vereinbaren", name: "Fahrzeug: TÜV und Wartung", funktion: "lager_fuhrpark", profile: [], stand: "offen" };
    expect(gesteFuer(e, "chefin")).toEqual({ art: "schirm", text: "Termin vereinbaren", schirm: "fzwartung", ort: "TÜV & Wartung" });
    expect(gesteFuer(e, "lnb").art).toBe("detail"); expect(gesteFuer({ ...e, lohn: true }, "chefin").art).toBe("detail");
    expect(gesteFuer({ ...e, funktion: "personal_lohn", name: "x" }, "chefin").art).toBe("detail");
    expect(gesteFuer({ ...e, jetzt: "Den ganzen Vorgang mit allen Beteiligten abstimmen" }).text).toBe("TÜV & Wartung öffnen");
    for (const v of Object.keys(SCHIRM_NAME)) { expect(v).not.toMatch(/lohn/); expect(DISPO_ALLOW.master).toContain(v); }
  });
  it("la barre distingue fait, en cours et pas encore donné ; le motif d'un blocage : seulement pour la Leitung", () => {
    const h = ablaeufeSicht(Q, O).eintraege.map((e) => renderToStaticMarkup(<Ablaeufe quellen={Q} heute={PROBE_HEUTE} einzeln={e.id} darf />)).join("");   // la barre est au détail : la liste n'a que des lignes
    for (const s of ["fertig", "jetzt", "wartet", "offen"]) expect(h).toContain(`<i data-s="${s}"`);
    const D = probeDossiers(); D.ketten.find((x) => x.kette.id === "v4").lage[0].aufgabe.blockGrund = "Werkstatt hat keinen Termin";
    const v4 = (darf) => ablaeufeSicht({ ...Q, dossiers: D }, { ...O, darf }).eintraege.find((e) => e.id === "v4").haengt.join(" ");
    expect(v4(true)).toContain("Blockiert: Werkstatt hat keinen Termin."); expect(v4(false)).not.toContain("Werkstatt");
  });
  it("INFO-STANDARD : la cause et la Frist se disent toutes les deux, et ce qui attend derrière ; jamais une réponse vide", () => {
    const l = ablaeufeSicht(Q, { ...O, darf: true }).eintraege;
    for (const e of l) {
      const a = e.antworten; expect(a.bis).toBeTruthy(); expect(a.sonst).toBeTruthy(); expect(a.woher).toBeTruthy();
      if (e.zustand === "rot") expect(a.warum).toBeTruthy();
      expect(a.warum || "").not.toContain(a.bis);
      const rest = e.schritte.slice(e.schritt).filter((s) => !["fertig", "storniert"].includes(s.stand)).length;
      expect(a.sonst).toMatch(rest ? new RegExp(`^${rest} Schritte? warte`) : /letzte Schritt/);
    }
    const p = { schritt: { stand: "offen" }, frist: { tag: null, text: "Ohne Frist" }, motive: [], schritte: [{ stand: "offen" }, { stand: "offen", titel: "Lohn zahlen", profile: ["lohn"] }] };
    expect(antwortenVon(p, 0, false)).toMatchObject({ warum: null, bis: "keine Frist eingetragen", sonst: "1 Schritt wartet." });   // l'étape de la paie : comptée, pas nommée
  });
  it("pas lu : jamais 0, jamais « kein Ablauf »", () => {
    const s = ablaeufeSicht({ dossiers: null, kettenDossiers: null }, O);
    expect([s.gelesen, s.zahl, s.haengt, s.beiMir]).toEqual([false, null, null, null]);
    const h = renderToStaticMarkup(<Ablaeufe quellen={{ dossiers: null, kettenDossiers: null }} heute={PROBE_HEUTE} />);
    expect(h).toContain("nicht gelesen"); expect(h).not.toContain("Gerade läuft kein Ablauf"); expect(h).not.toMatch(/\(0\)/);
    expect(renderToStaticMarkup(<Ablaeufe quellen={{ dossiers: { ketten: [] }, kettenDossiers: [] }} heute={PROBE_HEUTE} />)).toContain("Gerade läuft kein Ablauf");
  });
  it("une seule des deux lectures tombée : le nombre reste, le manque est dit", () => {
    const s = ablaeufeSicht({ ...Q, kettenDossiers: null }, O);
    expect(s.gelesen).toBe(true); expect(s.nichtGelesen).toEqual(["Laufende Ketten nicht gelesen."]);
  });
  it("Lohn : aucun titre dans la recherche, aucune étape", () => {
    expect(katalogSicht().find((b) => b.id === "lohn").ablaeufe.every((a) => a.schritte.length === 0)).toBe(true);
    expect(katalogSuchen("lohn").every((a) => !a.lohn)).toBe(true);
    expect(katalogSuchen("tüv").length).toBeGreaterThan(0);
  });
  it("« Erledigt melden » : seulement pour la personne qui porte la tâche, jamais pour une étape qui attend", () => {
    const D = probeDossiers(), v1 = D.ketten.find((x) => x.kette.id === "v1"); v1.lage.find((z) => z.nr === 2).aufgabe.besitzerId = "konto-a";
    const q = { ...Q, dossiers: D };
    expect(meinSchritt(q, "v1", 2, { kontoId: "konto-a", drole: "verwaltung" })).toMatchObject({ aufgabeId: "kette:v1:folge_2" });
    expect(meinSchritt(q, "v1", 2, { kontoId: "konto-b", drole: "einsatzleiter" })).toBe(null);
    expect(meinSchritt(q, "v1", 2, { kontoId: "" })).toBe(null);
    expect(meinSchritt(q, "v3", 2, { kontoId: "konto-a" })).toBe(null);
  });
  it("en direct : seulement ketten et koordination réveillent l'écran, une fois par rafale", async () => {
    let ruf = null, n = 0, weg = 0;
    const stop = hoeren(() => { n += 1; }, { ruhe: 5, speicher: { subscribe: (f) => { ruf = f; return () => { weg += 1; }; } } });
    ruf({ key: "state:material" }); ruf({ key: "state:ketten" }); ruf({ key: "state:koordination" });
    await new Promise((r) => setTimeout(r, 30)); stop();
    expect([n, weg]).toEqual([1, 1]);
  });
  it("la lecture unique du serveur : même écran que les lectures d'aujourd'hui ; absente ou coupée : elles prennent la suite", async () => {
    const D = probeDossiers(), ketten = [...D.ketten.map((x) => x.kette), ...probeKetten()], todos = D.ketten.flatMap((x) => x.lage.map((z) => z.aufgabe)).filter(Boolean);
    const antwort = (l) => async () => ({ tag: PROBE_HEUTE, nichtGelesen: [], teile: { laufend: { offen: ketten.length, gezeigt: ketten.length, ketten, todos, ...l } } });
    const r = await vomServer(antwort({})), s = ablaeufeSicht({ ...r, netzVerlauf: probeVerlauf() }, O), hier = ablaeufeSicht(Q, O);
    expect(s.eintraege).toEqual(hier.eintraege); expect(s.fertig).toBe(null);
    expect((await vomServer(antwort({ fertig_heute: { ketten: [], todos: [] } }))).fertigGelesen).toBe(true);
    expect(await vomServer(antwort({ gezeigt: 1 }))).toBe(null); expect(await vomServer(async () => ({ teile: { laufend: null } }))).toBe(null);
    let n = 0; const weg = async () => { n += 1; return { fehler: true, code: "PGRST202" }; };
    expect(await vomServer(weg)).toBe(null); expect(await vomServer(weg)).toBe(null); expect(n).toBe(1); _serverWiederFragen();
  });
  it("heute erledigt : un Ablauf fini aujourd'hui sort de « Laufend » et se retrouve en bas ; fini hier : non", () => {
    const D = probeDossiers({ v9: [["erledigt", "14", "16", "22"]] }), s = ablaeufeSicht({ ...Q, dossiers: D }, O);
    expect(s.eintraege.some((e) => e.id === "v9")).toBe(false); expect(s.fertig.map((x) => x.id)).toEqual(["v9"]); expect(ablaeufeSicht(Q, O).fertig).toEqual([]);
  });
  it("le dernier résultat gardé : seulement le même compte, le même profil, le même jour", () => {
    const m = new Map(), sp = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }, w = { ich: { kontoId: "a" }, profil: "chefin", heute: PROBE_HEUTE }, sicht = ablaeufeSicht(Q, O);
    expect(merken({ ...w, sicht, am: 5 }, sp)).toBe(true); expect([...m.keys()][0]).toMatch(/^spiegel:/);
    expect(gemerkt(w, sp)).toEqual({ am: 5, sicht: JSON.parse(JSON.stringify(sicht)) });
    for (const x of [{ ich: { kontoId: "b" } }, { profil: "qm" }, { heute: "2026-12-23" }, { ich: {} }]) expect(gemerkt({ ...w, ...x }, sp)).toBe(null);
    expect(merken({ ...w, sicht: { gelesen: false } }, sp)).toBe(false);
  });
  it("un seul Ablauf (pour « Mein digitaler Zwilling ») : son détail, sans liste ni geste de la Leitung", () => {
    const h = renderToStaticMarkup(<Ablaeufe quellen={Q} heute={PROBE_HEUTE} einzeln="v3" />);
    expect(h).toContain("Unterschrift einholen"); expect(h).not.toContain("abn-wahl"); expect(h).not.toContain("abn-weitergeben"); expect(h).not.toContain("abn-abbrechen");
    expect(renderToStaticMarkup(<Ablaeufe quellen={Q} heute={PROBE_HEUTE} einzeln="weg" />)).toContain("Dieser Ablauf läuft nicht mehr.");
  });
  it("le oui d'une chaîne : bouton « Ja geben » seulement avec la main de l'app et le droit de ce pas ; sinon « ansehen »", () => {
    const an = { an: () => true }, k = (drole, o) => ablaeufeSicht(Q, { ...O, profil: drole, darf: true, hand: handRecht(drole, o) }).eintraege.find((e) => e.id === "k1");
    expect(k("chefin", an).geste).toEqual({ art: "ja", text: "Ja geben" }); expect(k("chefin", an).hand).toMatchObject({ id: "k1", schritt: "bestaetigung_anfordern" });
    expect(handRecht("chefin", { an: () => false })).toBe(null); expect(k("chefin", { an: () => false }).geste.text).toBe("Freigabe ansehen");
    expect([handRecht("chefin", an), handRecht("qm", an)].map((f) => f("abwesenheit", { code: "kundeninformation" }, "zu_genehmigen"))).toEqual([true, false]);
    const r = handRecht("chefin", an); expect(r("abwesenheit", { code: "plan_ersetzen" }, "zu_genehmigen")).toBe(false); expect(r("abwesenheit", { code: "gibt_es_nicht" }, "offen")).toBe(false);
  });
  it("une chaîne préparée attend un Ja : dit, avec son bouton ; elle ne s'arrête qu'une fois commencée, et avec le droit", () => {
    const K = (schritte) => ({ ...Q, kettenDossiers: [{ id: "neu", kette: "neuer_auftrag", kontext: { baustelle: "Übung" }, schritte }] }), an = { an: () => true };
    const e = (schritte, hand = handRecht("chefin", an)) => ablaeufeSicht(K(schritte), { ...O, profil: "chefin", darf: true, hand }).eintraege.find((x) => x.id === "neu");
    const frisch = [{ code: "baustelle_anlegen", stand: "offen" }], begonnen = [{ code: "baustelle_anlegen", stand: "erledigt", freigabe: { von: "x", am: "2026-12-22T08:00:00Z" } }, { code: "machbarkeit_entscheiden", stand: "zu_genehmigen" }];
    expect(e(frisch)).toMatchObject({ ohneJa: true, wartetJa: true, geste: { art: "ja", text: "Ja geben" }, hand: { nein: false } });
    expect(e(begonnen)).toMatchObject({ ohneJa: false, wartetJa: true, geste: { art: "ja" }, hand: { nein: true } });
    expect(e(begonnen, null).hand).toMatchObject({ recht: false, nein: false }); expect(e(frisch, null)).toMatchObject({ zustand: "rot", geste: { text: "Ablauf öffnen" } });   // sie hängt : nie ohne Knopf
    const h = renderToStaticMarkup(<Ablaeufe quellen={K(frisch)} heute={PROBE_HEUTE} einzeln="neu" hand={handRecht("chefin", an)} profil="chefin" darf />);
    expect(h).toContain("wartet auf das Ja"); expect(h).not.toContain("jetzt in Arbeit"); expect(h).not.toContain("abn-abbrechen");
  });
  it("INFO-STANDARD : une carte qui presse répond aux sept questions ; ce qui manque se dit", () => {
    const s = ablaeufeSicht(Q, { ...O, profil: "chefin", darf: true });
    for (const e of s.eintraege.filter((x) => x.zustand !== "gruen")) {
      const a = e.antworten; expect([e.id, !!e.jetzt, !!e.wer, !!(a.warum || a.bis), !!a.sonst, !!(e.geste && e.geste.text), !!a.woher]).toEqual([e.id, true, true, true, true, true, true]);
      for (const t of [a.warum || "", a.bis, a.sonst, a.woher]) expect(t).not.toMatch(/undefined|null|NaN|\d{4}-\d{2}/);
    }
    const a = (id) => s.eintraege.find((x) => x.id === id).antworten;
    expect(a("v3").warum).toBe("„LN beim Kunden anfordern“ ist seit 16.12.2026 fertig, aber nicht weitergegeben. Dran: Tanken und LN oder die Geschäftsführung.");
    expect(a("v3").woher).toBe("Schritt 1 wurde am 16.12.2026 als erledigt gemeldet."); expect(a("v4").woher).toBe("Aus der Aufgabe zu diesem Schritt, gegeben am 17.12.2026.");
    const h = s.eintraege.map((e) => renderToStaticMarkup(<Ablaeufe quellen={Q} heute={PROBE_HEUTE} profil="chefin" darf einzeln={e.id} />)).join("");
    expect(h).toContain("Sonst"); expect(h).toContain("Noch 3 Werktage (Frist 28.12.2026)");
    expect(renderToStaticMarkup(<Ablaeufe quellen={Q} heute={PROBE_HEUTE} einzeln="k2" />)).toContain("Baustelle oder Person nicht eingetragen");
  });
  it("INFO-STANDARD : une cause = une ligne, à partir de trois ; le nombre est celui de la liste ; rien ne se perd", () => {
    const e = (id, o) => ({ id, name: id, wer: "Material", zustand: "rot", stand: "offen", seit: null, ...o }), n = (id, wer = "Material") => e(id, { niemand: true, wer });
    const l = [n("a"), e("x", { stand: "blockiert" }), n("b"), n("c"), n("d", "QM"), n("f", "QM")], z = buendeln(l);
    expect(z.map((x) => (x.e ? x.e.id : `${x.text} ${x.liste.length}`))).toEqual(["heute niemand da bei Material 3", "x", "d", "f"]);
    expect(z.flatMap((x) => (x.e ? [x.e] : x.liste)).length).toBe(l.length); expect(ursacheVon(e("x", { stand: "blockiert" }))).toBe(null);
    const D = probeDossiers(), v5 = D.ketten.find((x) => x.kette.id === "v5"); for (const id of ["w1", "w2", "w3"]) D.ketten.push({ ...v5, kette: { ...v5.kette, id } });
    const q = { ...Q, dossiers: D }, s = ablaeufeSicht(q, O), h = renderToStaticMarkup(<Ablaeufe quellen={q} heute={PROBE_HEUTE} />);
    expect(s.zahl).toBe(ablaeufeSicht(Q, O).zahl + 3); expect(h).toContain("4 Abläufe: heute niemand da bei Material und Logistik"); expect(h).not.toContain('data-karte="w1"'); expect(h).not.toContain("warten dahinter");
    const b = buendeln(s.eintraege).find((x) => x.liste), auf = renderToStaticMarkup(<Buendel b={b} offen onOeffnen={() => {}} onGeste={() => {}} />);
    expect(auf).toContain('data-karte="w1"'); expect(auf).toContain("4 weitere Schritte warten dahinter.");
  });
  it("INFO-STANDARD : la phrase du haut et le catalogue comptent la même liste ; pas lu : aucun nombre", () => {
    const s = ablaeufeSicht(Q, O), L = lageSatz(s), je = laufendJe(s);
    expect(L.kopf).toMatch(new RegExp(`^${s.haengt} von ${s.zahl} Abläufen hängen`)); expect(L.alt.text).toBe("Am längsten wartet „Leistungsnachweis anfordern“, Musterprojekt West: seit 4 Werktagen (16.12.2026) bei Tanken und LN.");
    expect([...je.values()].reduce((a, z) => a + z.zahl, 0)).toBe(s.eintraege.filter((e) => e.katalogId).length); for (const z of je.values()) expect(z.zahl).toBe(z.liste.length);
    expect(lageSatz({ gelesen: false })).toBe(null); expect(laufendJe({ gelesen: false })).toBe(null); expect(lageSatz({ gelesen: true, zahl: 0, eintraege: [] })).toBe(null);
  });
  it("Ordre du Chef, 19:40 : une ligne par chose, un bouton court, cinq puis « Alle zeigen » ; l'explication est au détail, l'information dans un bloc fermé en bas", () => {
    const s = ablaeufeSicht(Q, { ...O, profil: "chefin", darf: true }), h = renderToStaticMarkup(<Ablaeufe quellen={Q} heute={PROBE_HEUTE} profil="chefin" darf />), zu = h.indexOf('<details class="abn-unten"');
    expect((h.match(/data-karte=/g) || []).length).toBe(Math.min(5, s.zahl)); expect(h).toContain(`Alle zeigen (${s.zahl})`); expect(zu).toBeGreaterThan(h.lastIndexOf("data-karte="));
    expect(h.slice(0, zu)).not.toMatch(/Sonst|Warum|Am längsten wartet|zn-karte/); expect(h.slice(zu)).toContain("Am längsten wartet"); expect(h).not.toMatch(/<details[^>]* open/);
    for (const e of s.eintraege.slice(0, 5)) expect(h).toContain(e.name.replace(/&/g, "&amp;"));
  });
  it("une lecture tombée se lit sur le bloc fermé, sans l'ouvrir", () => {
    const h = renderToStaticMarkup(<Ablaeufe quellen={{ ...Q, kettenDossiers: null }} heute={PROBE_HEUTE} />); expect(/<summary>([^<]*)<\/summary>/.exec(h)[1]).toContain("1 nicht gelesen");
  });
  it("der Tag steht in jeder Zeile, die einen hat, vor dem Titel", () => {
    const l = ablaeufeSicht(Q, O).eintraege, h = renderToStaticMarkup(<Ablaeufe quellen={Q} heute={PROBE_HEUTE} />); expect(l.find((e) => e.id === "v3").tag).toMatch(/^(seit|bis) (Mo|Di|Mi|Do|Fr|Sa|So) \d\d\.\d\d\.$/);
    for (const e of l.slice(0, 5)) if (e.tag) expect(h).toContain(`<span class="abn-tag">${e.tag}</span> · `);
  });
  it("ein persönliches Papier im freien Text: nur wer medizinische Unterlagen lesen darf", () => {
    const D = probeDossiers(); D.ketten.find((x) => x.kette.id === "v3").kette.kontext.anlass = "Aufenthaltstitel abgelaufen";
    for (const profil of ALLE_PROFILE) expect([profil, JSON.stringify(ablaeufeSicht({ ...Q, dossiers: D }, { ...O, profil })).includes("Aufenthaltstitel")]).toEqual([profil, ["master", "chefin", "verwaltung"].includes(profil)]);
  });
});
