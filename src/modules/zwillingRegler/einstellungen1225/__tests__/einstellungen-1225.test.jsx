import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { RECHTE_ALLE, probeQuellen } from "../../../planspiel1215/host/plan1222/regler/_probe.js";
import * as REGLER from "../../../planspiel1215/host/plan1222/regler/index.js";
import { standardSatz } from "../../../standardwerte/katalog.js";
import { LOHN, THEMEN, filtern, standardText, standardVon, wirktText, zahlLesen, zeilenBauen } from "../themen1225.js";
import { EINGESTELLT, betriebZeilen, quelleBauen, wertRegler } from "../laden1225.js";
import { BETRIEBSWERTE, betriebswert, betriebswerteVergessen } from "../../../../lib/betriebswerte1225.js";
import { EinstellungenSicht } from "../EinstellungenThemen.jsx";

const stand = (zeilen = null, mehr = {}) => ({ satz: standardSatz(zeilen), darf: true, gelesen: true, fehler: false, ...mehr });
const kat = () => REGLER.reglerKatalog({ quellen: probeQuellen(), profil: "master", rechte: RECHTE_ALLE });
const alle = () => zeilenBauen({ regler: kat().regler, quellen: probeQuellen(), werte: wertRegler(stand()) });
const thema = (id) => THEMEN[alle().find((z) => z.id === id).thema].name;
const BETR = { gr: [["uk1", "Unterkunft", "unterkunft", ""], ["lohn", "Lohn", "lohn", ""], ["probe", "Annahmen", "chefin", ""]], w: [["uk.kandidatAbKm", 0, "Kandidat ab (km, einfache Fahrt)", "80 km", "60 km", 1, ""], ["uk.max", 0, "Kostenmodell", "leer", "leer", 2, ""], ["lohn.z", 1, "Zuschläge", "im Lohnbereich", "", 5, ""], ["probe.bett", 2, "Preis für eine Nacht", "fehlt", "", 2, ""]] };

describe("Einstellungen nach Themen", () => {
  it("chaque réglage du catalogue est sur l'écran, une seule fois, dans un thème et une partie", () => {
    const l = alle(), ids = l.map((z) => z.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of kat().regler) expect(ids).toContain(r.id);
    expect(l.every((z) => THEMEN[z.thema] && z.teil >= 0 && z.teil <= 5)).toBe(true);
    expect(ids).toContain("aufgabe.z1");
  });
  it("les thèmes de la ville : un exemple par maison", () => {
    expect(thema("frist.vorwarnung.abfahrt")).toBe("Planung und Schichten");
    expect(thema("frist.vorwarnung.nachweis")).toBe("Personen und Nachweise");
    expect(thema("frist.objektiv.ln_3t")).toBe("Leistungsnachweise");
    expect(thema("frist.vorwarnung.fahrzeug_tuev_laeuft_ab#1")).toBe("Fahrzeuge und Fahrten");
    expect(thema("soll.bedingung.kraftstoff")).toBe("Kraftstoff");
    expect(thema("soll.glied.7")).toBe("Geld und Bilanz");
    expect(thema("selbst.global")).toBe("Der Zwilling");
    expect(thema("wert.nacht")).toBe("Unterkunft");
    expect(thema("aufgabe.z1")).toBe("Planung und Schichten");
  });
  it("le Lohn est ensemble : ses Fristen et objectifs se règlent, qui voit la paie reste fermé", () => {
    const l = alle().filter((z) => z.regler && z.regler.lohn);
    expect(l.length).toBeGreaterThan(5);
    expect(l.every((z) => z.thema === LOHN)).toBe(true);
    expect(alle().filter((z) => z.regler && z.regler.fest && z.thema !== LOHN)).toEqual([]);
    expect(l.filter((z) => !z.regler.fest).length).toBeGreaterThan(2);
  });
  it("d'où vient la valeur : Standard, Von der Leitung avec le standard, In der App leer", () => {
    const k = kat(), t = (id) => standardText(REGLER.reglerNach(k, id));
    expect(t("frist.objektiv.entscheidung_2t")).toBe("Standard");
    expect(t("frist.objektiv.ln_3t")).toMatch(/^Von der Leitung · Standard: \d+ Werktage?$/);
    expect(t("soll.gesamt")).toMatch(/^In der App leer · Startwert: /);
    expect(standardVon(REGLER.reglerNach(k, "frist.objektiv.ln_3t")).wert).not.toBe(5);
    expect(wirktText(REGLER.reglerNach(k, "frist.objektiv.plan_bestaetigt"))).toContain("Schichten bestätigt");
  });
  it("chercher et filtrer", () => {
    const l = alle();
    expect(filtern(l, { such: "tüv letzte" }).map((z) => z.id)).toEqual(["frist.vorwarnung.fahrzeug_tuev_laeuft_ab#3"]);
    expect(filtern(l, { ansicht: "leitung" }).every((z) => z.regler.heute.herkunft.key === "leitung")).toBe(true);
    expect(filtern(l, { ansicht: "leer" }).map((z) => z.id)).toContain("soll.gesamt");
    expect(filtern(l, { ansicht: "neu", neu: ["autonomie.z1"] }).map((z) => z.id)).toEqual(["aufgabe.z1"]);
  });
  it("une saisie : allemande, dans les bornes, entière où il faut", () => {
    const r = (g, ganz) => ({ grenzen: g, ganz });
    expect(zahlLesen(r({ min: 1, max: 336, einheit: "stunden" }), "72")).toBe(72);
    expect(zahlLesen(r({ min: 1, max: 336, einheit: "stunden" }), "400")).toBe(null);
    expect(zahlLesen(r({ min: 1, max: 30, einheit: "tage" }), "2,5")).toBe(null);
    expect(zahlLesen(r({ min: 1, max: 100, einheit: "prozent" }), "94,5")).toBe(94.5);
    expect(zahlLesen(r({ min: 0.01, max: 5 }, false), "0,35")).toBe(0.35);
    expect(zahlLesen(r({ min: 1, max: 100000 }, false), "1.250")).toBe(1250);
    expect(zahlLesen(r({ min: 1, max: 5 }), "abc")).toBe(null);
  });
  it("les valeurs de l'entreprise : leur standard et l'endroit où elles se changent ; rien en double", () => {
    const l = betriebZeilen(BETR);
    expect(l.map((b) => b.id)).toEqual(["betrieb.uk.kandidatAbKm", "betrieb.uk.max", "betrieb.lohn.z"]);
    expect(l[0]).toMatchObject({ standard: "Von der Leitung · Standard: 60 km", eigen: true, ziel: { view: "unterkunft" } });
    expect(l[1].leer).toBe(true);
  });
  it("les Standardwerte : pas lus, ils ne se règlent pas ; sans droit, la raison est dite ; clé éteinte, aucune ligne", () => {
    expect(wertRegler(null)).toEqual([]);
    expect(wertRegler(stand(null, { gelesen: false }))[0].darf.ja).toBe(false);
    expect(wertRegler(stand(null, { darf: false }))[0].darf.warum).toContain("Geschäftsführung");
    expect(wertRegler(stand([{ schluessel: "nacht", wert: 42 }]))[0]).toMatchObject({ heute: { wert: 42, herkunft: { key: "leitung" } }, standard: { wert: 35 } });
  });
});

const FRISTEN = () => ({ werte: BETRIEBSWERTE.map((d) => ({ schluessel: d.key, wert: d.standard })), darf_regeln: true });
async function quelle(o = {}) {
  const speichern = vi.fn(async () => {}), gesetzt = vi.fn();
  const R = { ...REGLER, reglerLesen: async () => probeQuellen(), reglerUebernehmen: async (r, w) => { gesetzt(r.id, w); return { ok: true, beleg: { id: r.id, vorher: r.heute.wert } }; } };
  const q = await quelleBauen({ profil: "master", R, recht: async () => "", standard: { stand: () => stand(), speichern }, betrieb: { lesen: async () => BETR }, fristen: { lesen: async () => FRISTEN(), setzen: async (...a) => { gesetzt(...a); } }, darf: () => true, ...o });
  await new Promise((r) => setTimeout(r, 0)); return { q, speichern, gesetzt };
}
describe("lire et écrire", () => {
  it("catalogue illisible : dit, pas d'écran vide", async () => { expect((await quelleBauen({ profil: "master", R: { ...REGLER, reglerLesen: async () => ({}) } })).fehler).toBe(true); });
  it("« Übernehmen » : par la porte du catalogue, et l'événement part", async () => {
    const { q, gesetzt } = await quelle(), hoert = []; globalThis.window = globalThis.window || new EventTarget(); const f = (e) => hoert.push(e.detail.id); window.addEventListener(EINGESTELLT, f);
    const r = q.lage.nach("frist.objektiv.entscheidung_2t"); q.lage.waehlen(r, 3); await q.lage.uebernehmen();
    expect(gesetzt).toHaveBeenCalledWith("frist.objektiv.entscheidung_2t", 3); expect(hoert).toEqual(["frist.objektiv.entscheidung_2t"]); window.removeEventListener(EINGESTELLT, f); q.ab();
  });
  it("une valeur standard : enregistrée, puis « Rückgängig » remet le standard de l'app", async () => {
    const { q, speichern } = await quelle(); q.lage.waehlen(q.lage.nach("wert.nacht"), 40);
    const { getan } = await q.lage.uebernehmen(); expect(speichern).toHaveBeenLastCalledWith("nacht", 40);
    await q.lage.zurueck(getan); expect(speichern).toHaveBeenLastCalledWith("nacht", null); q.ab();
  });
  it("un délai de l'entreprise : enregistré avec la valeur vue, l'app compte aussitôt avec, puis rendu ; refus : la raison", async () => {
    const { q, gesetzt } = await quelle(); q.lage.waehlen(q.lage.nach("betriebswert.deadline_bestaetigung_h"), 36);
    const { getan } = await q.lage.uebernehmen(); expect(gesetzt).toHaveBeenLastCalledWith("deadline_bestaetigung_h", 36, 24); expect(betriebswert("deadline_bestaetigung_h")).toBe(36);
    expect(standardText(q.lage.nach("betriebswert.deadline_bestaetigung_h"))).toBe("Von der Leitung · Standard: 24 Stunden");
    await q.lage.zurueck(getan); expect(gesetzt).toHaveBeenLastCalledWith("deadline_bestaetigung_h", 24, 36); expect(betriebswert("deadline_bestaetigung_h")).toBe(24); q.ab(); betriebswerteVergessen();
    const zu = (await quelle({ fristen: { lesen: async () => { throw new Error("x"); } } })).q; expect(zu.lage.nach("betriebswert.vorabfahrt_alarm_h").darf.ja).toBe(false); zu.ab();
    const r = (await quelle({ fristen: { lesen: async () => FRISTEN(), setzen: async () => { throw { code: "22023", hint: "reihenfolge" }; } } })).q; r.lage.waehlen(r.lage.nach("betriebswert.vorabfahrt_alarm_h"), 60);
    expect((await r.lage.uebernehmen()).fehler["betriebswert.vorabfahrt_alarm_h"]).toContain("Reihenfolge"); r.ab();
  });
  it("sans le droit « tief » : l'objectif est fermé avec sa raison, la Frist reste ouverte", async () => {
    const { q } = await quelle({ darf: () => false });
    expect(q.lage.nach("soll.glied.2").darf).toEqual({ ja: false, warum: "Das stellt nur der Administrator ein." }); q.ab();
  });
});
describe("l'écran", () => {
  it("tout est ouvert : chaque ligne du thème montre sa valeur et sa main ; aucun <details>, aucun <select>", async () => {
    const { q } = await quelle(), html = renderToStaticMarkup(<EinstellungenSicht quelle={q} standard={stand()} start={{ thema: 5 }} />);
    expect(html).toContain("TÜV: letzte Warnung"); expect(html).toContain("Einstellung suchen"); expect(html).toContain("Kosten je Kilometer"); expect(html).toContain("Standard");
    expect(html).not.toMatch(/<details|<select/); q.ab();
  });
  it("tous les thèmes : au Lohn, ce qui se règle a sa main (Chef, 25.12.), qui voit la paie dit pourquoi non ; les valeurs de l'entreprise mènent à leur place", async () => {
    const { q } = await quelle(), html = renderToStaticMarkup(<EinstellungenSicht quelle={q} standard={stand()} start={{ thema: -1 }} />);
    expect(html).toContain("Ändern in Unterkunft"); expect(html).not.toContain("nur ansehen"); expect(html).toContain("Wer den Lohn sieht, ist ein Recht."); expect(html).not.toContain("Lohn stellst du im Lohnbereich ein"); q.ab();
  });
  it("regarder seulement : aucune main", async () => {
    const { q } = await quelle(), html = renderToStaticMarkup(<EinstellungenSicht quelle={q} standard={stand()} nurLesen start={{ thema: 0 }} />);
    expect(html.match(/<input/g)).toHaveLength(1); q.ab();
  });
});
