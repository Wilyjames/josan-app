// QM-LEITWERK : la fonction unique des trois écrans du Quality Manager. Données inventées.
import { describe, it, expect } from "vitest";
import { qmLeitwerk, qmTeilVon, nkWiederholung, QM_TEILE } from "../qmLeitwerk.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN } from "../../../lib/entscheidungen.js";

const HEUTE = "2026-12-23";
const e = (regel, id, x = {}) => ({ id: `${regel}:${id}`, regel, text: `Fall ${id}`, schwere: "orange", frist: null, ziel: "plan", ...x });
const teil = (q, n) => q.teile.find((t) => t.teil === n);

describe("qmLeitwerk", () => {
  it("pas lu : jamais zéro", () => {
    const q = qmLeitwerk(null, { heute: HEUTE });
    expect([q.lage, q.n, q.ue]).toEqual(["ng", null, null]);
    for (const t of q.teile) expect([t.gelesen, t.zahl, t.faelle]).toEqual([false, null, null]);
    expect(q.satz).toMatch(/nicht gelesen/);
  });
  it("tout lu et rien d'ouvert : Ja ; registre pas lu : on le dit", () => {
    expect(qmLeitwerk([], { heute: HEUTE, abweichungen: [] })).toMatchObject({ lage: "ok", satz: "Ja: Es ist nichts offen.", n: 0 });
    const q = qmLeitwerk([], { heute: HEUTE });
    expect(q.lage).toBe("ng"); expect(q.satz).toMatch(/Abweichungen und Maßnahmen: nicht gelesen/); expect(teil(q, 3).zahl).toBe(null);
  });
  it("la phrase compte les Schichten, pas les papiers", () => {
    const x = { tag: "2026-12-24", sid: "s1", person: "Person A" };
    const q = qmLeitwerk([e("pflicht_vor_einsatz", 1, x), e("einweisung_fehlt", 2, x), e("pflicht_vor_einsatz", 3, { ...x, sid: "s2" })], { heute: HEUTE, abweichungen: [] });
    expect(q.satz).toBe("Nein: 2 Schichten morgen dürfen so nicht starten."); expect(q.lage).toBe("rot"); expect(teil(q, 1).zahl).toBe(3);
    expect(qmLeitwerk([e("einweisung_fehlt", 1, { ...x, tag: HEUTE })], { heute: HEUTE, abweichungen: [] }).satz).toBe("Nein: 1 Schicht heute darf so nicht starten.");
    expect(qmLeitwerk([e("einweisung_fehlt", 1, { ...x, tag: HEUTE }), e("einweisung_fehlt", 2, x)], { heute: HEUTE, abweichungen: [] }).satz).toBe("Nein: 1 Schicht heute und 1 morgen dürfen so nicht starten.");
  });
  it("ordre : en retard, puis bis, puis id ; le jour même n'est pas en retard", () => {
    const q = qmLeitwerk([e("rechnung_fehlt", "c"), e("rechnung_fehlt", "b", { frist: HEUTE }), e("rechnung_fehlt", "a", { frist: HEUTE }), e("rechnung_fehlt", "z", { frist: "2026-12-01" })], { heute: HEUTE, abweichungen: [] });
    expect(teil(q, 2).faelle.map((f) => f.id.split(":")[1])).toEqual(["z", "a", "b", "c"]); expect([q.n, q.ue]).toEqual([4, 1]);
    expect(q.satz).toBe("Nein: 1 Sache ist über der Frist.");
  });
  it("sécurité : ce qu'on peut encore empêcher d'abord, le passé ensuite", () => {
    const p = (id, tag) => e("pflicht_vor_einsatz", id, { tag, frist: tag, sid: id });
    const l = teil(qmLeitwerk([p("alt", "2026-12-14"), p("spaet", "2026-12-27"), p("morgen", "2026-12-24"), p("heute", HEUTE)], { heute: HEUTE, abweichungen: [] }), 1).faelle;
    expect(l.map((f) => f.id.split(":")[1])).toEqual(["heute", "morgen", "spaet", "alt"]); expect(l[3].sonst).toMatch(/vorbei/); expect(l[0].sonst).toBe("Mit Sperre darf die Person diese Schicht nicht arbeiten, ohne Sperre ist es eine Erinnerung.");
  });
  it("le nombre est celui des lignes ; stueck reste sur la ligne", () => {
    const q = qmLeitwerk([e("schicht_unbestaetigt", "gesamt", { anzahl: 7 })], { heute: HEUTE, abweichungen: [] });
    expect(teil(q, 2).zahl).toBe(1); expect(teil(q, 2).faelle[0].stueck).toBe(7);
  });
  it("un préavis dont le cas est là, et deux formes du même Nachweis : un seul cas", () => {
    const o = { person: "Person A", objekte: ["Schein"], tag: "2026-12-26" };
    const q = qmLeitwerk([e("rechnung_fehlt", 1), e("frist_droht", 9, { quelleFakt: "kompass:rechnung_fehlt:1" }), e("frist_droht", 8, { quelleFakt: "kompass:weg:1" }), e("pflicht_vor_einsatz", 1, o), e("nachweis_laeuft_ab", 1, o)], { heute: HEUTE, abweichungen: [] });
    expect(q.n).toBe(3); expect(teil(q, 5).zahl).toBe(0);
  });
  it("une source muette n'est pas un cas ; une règle inconnue se montre", () => {
    const q = qmLeitwerk([e("ln_fehlt", 1, { nichtGemessen: true }), e("ganz_neu", 1)], { heute: HEUTE, abweichungen: [] });
    expect(q.n).toBe(1); expect(teil(q, 0)).toMatchObject({ name: "Noch nicht eingeordnet", zahl: 1 });
  });
  it("chaque règle de la file a sa place, sauf la paie", () => {
    const codes = [...new Set([...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN, ...C2_REGELN, ...N3_REGELN, ...Q2_REGELN].map((r) => r.regel))];
    expect(codes.filter((c) => !qmTeilVon(c)).sort()).toEqual(["lohn_abrechnung_ungesehen", "lohn_ist_abweichung", "monat_nicht_abschliessbar"]);
  });
  it("le registre : une ligne par dossier ouvert, l'étape qui manque, la répétition, sans nom de personne", () => {
    const nk = (id, am, x = {}) => ({ id, titel: "Absperrung fehlt", erfasstAm: `${am}T08:00:00.000Z`, ziel: { art: "baustelle", id: "Baustelle A" }, massnahmen: [], ...x });
    const alle = [nk("NK-1", "2026-11-01"), nk("NK-2", "2026-12-01", { abschluss: { am: "2026-12-05" } }), nk("NK-3", "2026-12-10"), nk("NK-4", "2026-12-20"), nk("NK-5", "2026-12-21", { titel: "Anderes", ziel: { art: "person", id: "Person A" }, bewertung: { schwere: "hoch" }, sofortmassnahme: {}, ursache: { warum: [1, 2, 3, 4, 5] }, massnahmen: [{ id: "m", frist: "2026-12-22" }] })];
    const q = qmLeitwerk([e("nk_bewertung_offen", "NK-3")], { heute: HEUTE, abweichungen: alle }), l = teil(q, 3).faelle;
    expect(l.map((f) => f.id)).toEqual(["nk:NK-5", "nk:NK-1", "nk:NK-3", "nk:NK-4"]);
    expect(l[0]).toMatchObject({ ueberfaellig: true, tun: "Maßnahme nachfassen", wen: "eine Person", wo: null, schwere: "rot", stelle: 2 }); expect(JSON.stringify(l[0])).not.toMatch(/Person A/);
    expect(l[3]).toMatchObject({ mal: 3, warum: "3. gleiche Abweichung in 30 Tagen auf dieser Baustelle", tun: "Abweichung bewerten", wo: "Baustelle A" });
    expect(nkWiederholung(alle[2], alle)).toBe(2);
  });
  it("registre pas lu : les règles nk_* de la file le remplacent", () => {
    const q = qmLeitwerk([e("nk_frist_ueberschritten", 1, { frist: "2026-12-20" })], { heute: HEUTE }); expect(teil(q, 3)).toMatchObject({ gelesen: true, zahl: 1, ue: 1 });
  });
  it("Arbeitsunfall : jamais la personne ni ce qui s'est passé", () => {
    const q = qmLeitwerk([e("bg_anzeige_frist", 1, { person: "Person A", text: "Person A: Hand", ursache: "Hand", objekte: ["Hand"], frist: "2026-12-24" })], { heute: HEUTE, abweichungen: [] });
    expect(JSON.stringify(q)).not.toMatch(/Person A|Hand\b/); expect(teil(q, 1).faelle[0]).toMatchObject({ was: "Unfallanzeige", bis: "2026-12-24" });
  });
  it("mots de l'écran : aucun tiret long, aucun mot de machine", () => {
    const q = qmLeitwerk([...ENTSCHEIDUNG_REGELN].map((r, i) => ({ id: `x${i}`, regel: r.regel })), { heute: HEUTE, abweichungen: [] });
    const w = [q.satz, ...QM_TEILE.flatMap((t) => [t.name, t.leer]), ...q.teile.filter((t) => t.teil).flatMap((t) => t.faelle.flatMap((f) => [f.art, f.sonst, f.tun]))].join("\n");
    expect(w).not.toMatch(/[—–]|undefined|null|LN\b|Impakt|Kette\b/);
  });
});
