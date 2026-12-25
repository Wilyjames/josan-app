// ============================================================
//  DER BEWEIS · FUHRPARK, MATERIAL, UNTERKUNFT, FAHRGEMEINSCHAFT (A4, 25.12.2026). Vertrag : beweis.js ; aufgerufen von beweis-leser.js. Schreibt nie.
//  Geurteilt wird mit dem Modell, das das Problem in der Stadt gezeigt hat (planspiel1215/lesen/innen/modell1222/domaenen), auf frisch gelesenen Quellen.
//    blockiert, offen → das Problem steht noch da, mit dem Satz von jetzt          ok → weg
//    das Ding steht nicht mehr im Modell → weg, aber nur wenn die Quelle es wirklich kennt (sonst kein Urteil, nie « geprüft »)
//  Ein Druck kann ein Problem in ein anderes verwandeln (nicht angekommen, Vertrag läuft aus und jemand wohnt noch dort) : FOLGE sagt es, dann ist es nicht gelöst.
// ============================================================
const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), txt = (x) => String(x ?? "").trim(), tag = (x) => txt(x).slice(0, 10);
const FEHLT = (was) => new Error(`${was} nicht gelesen`), OFFEN = new Set(["blockiert", "offen"]);
const mitId = (l, id) => L(l).some((x) => txt(x.id) === id), person = (g, id) => mitId(g.mitarbeiter, id);

/** Je Art : was gelesen sein muss (`aus`), und ob die Quelle das Ding kennt. `ohne` : auch « ohne » heißt hier entschieden. Ein verworfener Vorschlag wird gelöscht : fehlt er in der Liste, ist er weg. */
const UNTERKUNFT = { ort: "unterkunft", speicher: ["state:unterkunft"] }, MATERIAL = { ort: "material", speicher: ["state:material"] }, FUHRPARK = { ort: "fuhrpark", speicher: ["state:fuhrpark"] }, FAHRT = { ort: "fahrgemeinschaft", speicher: ["state:fahrgemeinschaften", "state:fahrgemeinschaft"] };
const haus = (g, id) => mitId(g.unterkuenfte, id.split(":")[0]), belegung = (g, id) => L(g.unterkuenfte).some((u) => mitId(u.belegungen, id)), lager = (g) => g.uebersicht || {}, artikel = (g, id) => mitId(lager(g).inventar, id.split(/[:#]/)[0]), fahrt = (feld) => ({ ...FAHRT, aus: [feld], kennt: (g, id, W) => L(g[feld]).some((f) => txt(f.id) === id && W(f.datum)) });
const jeTag = { ...FAHRT, aus: ["fahrgemeinschaften", "fahrten", "schichten", "autos"], kennt: (_g, id, W) => W(id.slice(0, 10)) };
export const ARTEN = Object.freeze({
  bett: { ...UNTERKUNFT, aus: ["unterkuenfte"], kennt: haus }, ueberbelegt: { ...UNTERKUNFT, aus: ["unterkuenfte"], kennt: haus }, belegung: { ...UNTERKUNFT, aus: ["unterkuenfte"], kennt: belegung }, zweibetten: { ...UNTERKUNFT, aus: ["unterkuenfte"], kennt: person },
  ohnebett: { ...UNTERKUNFT, aus: ["unterkuenfte", "zuordnungen", "schichten"], kennt: person }, vertrag: { ...UNTERKUNFT, speicher: ["state:unterkunft", "state:unterkunft_vertraege"], aus: ["unterkuenfte", "vertraege"], kennt: (g, id) => mitId(g.vertraege, id) },
  problem: { ...UNTERKUNFT, speicher: ["state:unterkunft_probleme"], aus: ["probleme"], kennt: (g, id) => mitId(g.probleme, id) },
  wohnbedarf: { ort: null, speicher: ["state:unterkunft", "app:stammdaten"] },   // « bedarf:<Person>:<Baustelle> » : gerechnet wie der Bildschirm Bedarf (u-wohnen-fahrt-tueren.js)
  planbedarf: { ort: null, speicher: ["state:material"] },   // « planbedarf:<Dossier> » : was der Sicherungsplan verlangt und noch in keiner Schicht steht (projektierung/planBedarf1225.js)
  bedarf: { ...MATERIAL, aus: ["uebersicht", "bedarf"], kennt: () => false }, artikel: { ...MATERIAL, aus: ["uebersicht"], kennt: artikel }, defekt: { ...MATERIAL, aus: ["uebersicht"], kennt: artikel }, draussen: { ...MATERIAL, aus: ["uebersicht"], kennt: artikel }, stueckdoppelt: { ...MATERIAL, aus: ["uebersicht"], kennt: artikel },
  uebergabe: { ...MATERIAL, aus: ["uebersicht"], kennt: (g, id) => mitId(lager(g).bewegungen, id) }, rueckgabe: { ...MATERIAL, aus: ["uebersicht"], kennt: (g, id) => mitId(lager(g).rueckgaben, id), ohne: true }, verlust: { ...MATERIAL, aus: ["uebersicht"], kennt: (g, id) => mitId(lager(g).verlustMeldungenMa, id) },
  nichterhalten: { ...MATERIAL, aus: ["uebersicht"], kennt: (g, id) => mitId(lager(g).nichtErhalten, id) }, miete: { ...MATERIAL, aus: ["uebersicht"], kennt: (g, id) => mitId(lager(g).miete, id) },
  fahrzeug: { ...FUHRPARK, aus: ["uebersicht"], kennt: (g, id) => mitId(lager(g).fahrzeuge, id) }, panne: { ...FUHRPARK, aus: ["uebersicht"], kennt: (g, id) => mitId(lager(g).ereignisse, id) }, schein: { ...FUHRPARK, speicher: ["state:fuhrpark", "state:verwaltung"], aus: ["uebersicht"], kennt: () => false }, anfrage: { ...FUHRPARK, aus: ["uebersicht"], kennt: (g, id) => mitId(lager(g).fahrzeugAnfragen, id) },
  fahrgemeinschaft: fahrt("fahrgemeinschaften"), fahrt: fahrt("fahrten"), vorschlag: { ...fahrt("vorschlaege"), speicher: ["state:fahrgemeinschaft_vorschlaege"], kennt: (g, id) => !mitId(g.vorschlaege, id) }, fahrtproblem: { ...FAHRT, speicher: ["state:fahrgemeinschaft_probleme"], aus: ["probleme"], kennt: (g, id) => mitId(g.probleme, id) }, selbstfahrt: jeTag, fahrtpruefen: jeTag, ohnefahrt: jeTag,
});
/** « problem: » gibt es in zwei Häusern ; unter « fahrzeug » ist es das der Fahrt. « anfrage: » ist sonst eine Tankanfrage (beweis-leser.js). */
export function artVon(ursache, id) { const m = /^([a-z]+):(.+)$/s.exec(txt(id)); if (!m) return null; const art = m[1] === "problem" && ["fahrzeug", "fahrt"].includes(ursache) ? "fahrtproblem" : m[1] === "bedarf" && !m[2].includes("|") ? "wohnbedarf" : m[1]; return Object.hasOwn(ARTEN, art) && (art !== "anfrage" || ursache === "fahrzeug") ? { art, id: m[2] } : null; }
export const kennt = (ursache, dinge) => dinge.length > 0 && dinge.every((d) => artVon(ursache, d.id));

/** Was danach statt des alten Problems dasteht. → Grund ; "" : nichts Besonderes, das Modell urteilt ; false : wirklich erledigt */
const FOLGE = {
  uebergabe: (g, id) => { const l = L(lager(g).bewegungen), b = l.find((x) => txt(x.id) === id); if (!b || !(b.fehlgeschlagen || ["teilweise", "abgelehnt"].includes(txt(b.annahme)))) return ""; const wann = (x) => txt(x.ts || x.createdAt);
    const neu = l.filter((x) => x.typ === "ausgabe" && !x.storniert && !x.fehlgeschlagen && wann(x) > wann(b) && ["artikelId", "baustelle", "empfaengerId"].every((k) => txt(x[k]) === txt(b[k]))); return !neu.length ? (b.fehlgeschlagen ? "Das Material ist nicht angekommen." : "Die Übergabe wurde nicht ganz angenommen.") : neu.some((x) => txt(x.annahme) === "voll" || (!txt(x.annahme) && (x.empfangBestaetigt || x.uebergabeArt !== "depot"))) ? false : "Neu ausgegeben. Die Bestätigung fehlt noch."; },
  vertrag: (g, id, heute) => { const v = L(g.vertraege).find((x) => txt(x.id) === id), bis = tag(v && v.bis), u = v && L(g.unterkuenfte).find((x) => txt(x.id) === txt(v.unterkunftId)); if (!bis || !u || txt(v.status) !== "Beendet" || L(g.vertraege).some((w) => w !== v && txt(w.unterkunftId) === txt(v.unterkunftId) && !["Storniert", "Beendet"].includes(txt(w.status)) && (!tag(w.bis) || tag(w.bis) > bis))) return "";
    const n = L(u.belegungen).filter((b) => tag(b.von) && !b.deletedAt && !/storn/i.test(txt(b.status)) && (!tag(b.bis) || (tag(b.bis) > bis && tag(b.bis) > heute))).length; return n ? `Nach dem Ende des Vertrags ${n === 1 ? "ist noch 1 Person" : `sind noch ${n} Personen`} eingetragen.` : ""; },
};

/** Das Modell eines Hauses auf frischen Quellen. → { gelesen, objekte, heute, woche } ; für Bänke austauschbar (Q.haus). */
export async function hausLesen(ort, Q) {
  const [I, J, W, S, R, K, D, T, A] = await Promise.all([import("../../../modules/planspiel1215/host/innen.js"), import("../../../modules/planspiel1215/host/innenQuellenJe.js"), import("../../../modules/planspiel1215/host/innenW2Modell1222.js"), import("../../../modules/planspiel1215/host/serverSicht1223.js"), import("../../roles.js"), import("../../../modules/planspiel1215/lesen/innen/kw.js"), import("../../../modules/planspielFassung/direkt/schalterDirekt.js"), import("../../dates.js"), import("../../akteurKarte.js")]);
  const profil = (A.verlaufAkteur() || {}).drole || null, stand = await Q.stand(), heute = T.berlinTag(Q.jetzt()); if (!profil || !stand || !Array.isArray(stand.weeks)) throw FEHLT("Plan");
  const basis = I.innenQuellen({ leitstand: { weeks: stand.weeks, projekte: stand.projekte } }, { stammdatenMitarbeiter: (stand.sd || {}).mitarbeiter, baustellenNamen: (stand.sd || {}).baustellen, an: D.direktAn }), rechte = S.leseAnsichten(R.ansichtenVon(profil) || [], basis), mod = await W.W2_MODELLE[ort]();
  const gelesen = W.mitSchichtende(await J.innenQuellenJe(ort, basis, { mod, rechte, profil, an: D.direktAn })), kw = K.kwGrenzen(K.kwVon(heute)), M = mod.modell({ gelesen, heute, rechte, profil }); if (!M || M.verweigert) throw FEHLT(ort);
  return { gelesen, objekte: L(M.objekte), heute, woche: kw };
}

/** Wer braucht hier noch ein Bett ? → Map(id → LAGE) */
async function wohnen(l, Q) {
  const je = await (Q.wohnbedarf || (async (ids, namen) => (await import("./tueren.js")).ALLE_TUEREN.wfWohnBedarf({ dinge: ids, namen })))(l.map(({ d }) => d.id), Object.fromEntries(l.filter(({ d }) => d.name).map(({ d }) => [d.id, d.name]))); if (!je) throw FEHLT("Bedarf");
  return new Map(l.map(({ d }) => { const p = L(je.get(d.id)), fehlt = [...new Set(p.flatMap((x) => L(x.fehlt)))]; return [d.id, p.length ? { offen: true, grund: fehlt.length ? `Es fehlt noch: ${fehlt.join(", ")}.` : "Hier ist noch kein Bett eingetragen." } : { offen: false, eingetragen: true }]; }));
}

/** Was verlangt der Sicherungsplan noch ? Dieselbe Rechnung wie in der Stadt, auf dem frisch gelesenen Plan. → Map(id → LAGE) */
async function plaene(l, Q) {
  const [roh, lager, weeks, { planBedarf }, T] = await Promise.all([Q.lies("state:projektierung_index", []), Q.lies("state:material", null), Q.wochen(null), import("../../../modules/projektierung/planBedarf1225.js"), import("../../dates.js")]); if (!lager || !Array.isArray(lager.inventar)) throw FEHLT("Lager");
  const heute = T.berlinTag(Q.jetzt()), alle = Array.isArray(roh) ? roh : L(roh && roh.eintraege), m = new Set(l.map(({ a }) => a.id)), je = L(await (Q.nachlesen || (async (x, y) => (await import("../../../modules/projektierung/repository.js")).bedarfNachlesen(x, y)))(alle.filter((x) => x && m.has(txt(x.id))), { weeks, heute }));
  return new Map(l.map(({ d, a }) => { const e = je.find((x) => txt(x.id) === a.id); if (!e || !("bedarf" in e)) return [d.id, null]; const b = planBedarf({ eintrag: e, weeks, lager, heute }), o = b ? b.offen : []; return [d.id, o.length ? { offen: true, weiter: true, grund: `Im Wochenplan ${o.length === 1 ? "fehlt" : "fehlen"} noch: ${o.slice(0, 3).join(", ")}${o.length > 3 ? ` und ${o.length - 3} weitere` : ""}.` } : { offen: false, eingetragen: true }]; }));
}

export async function ressourcen(ursache, dinge, Q) {
  const l = dinge.map((d) => ({ d, a: artVon(ursache, d.id) })).filter((x) => x.a), speicher = [...new Set(l.flatMap(({ a }) => ARTEN[a.art].speicher))]; await Promise.all(speicher.map((k) => Q.lies(k, {})));   // eine Kopie des Geräts ist kein Beweis : fällt eine Quelle, wirft es hier
  const orte = new Map(await Promise.all([...new Set(l.map(({ a }) => ARTEN[a.art].ort).filter(Boolean))].map(async (o) => [o, await (Q.haus || hausLesen)(o, Q)]))), w = l.filter(({ a }) => a.art === "wohnbedarf"), p = l.filter(({ a }) => a.art === "planbedarf"), aus = new Map([...(w.length ? await wohnen(w, Q) : []), ...(p.length ? await plaene(p, Q) : [])]), mehrere = l.length > 1;
  for (const { d, a } of l) { if (!ARTEN[a.art].ort) continue;
    const A = ARTEN[a.art], H = orte.get(A.ort), g = H.gelesen; if (A.aus.some((k) => !g[k] || typeof g[k] !== "object")) throw FEHLT(A.ort);
    const o = H.objekte.find((x) => x.id === d.id), W = (t) => !!H.woche && tag(t) >= H.woche.von && tag(t) <= H.woche.bis, folge = FOLGE[a.art] ? FOLGE[a.art](g, a.id, H.heute) : "";
    aus.set(d.id, folge ? { offen: true, grund: folge } : folge === false ? { offen: false, eingetragen: true } : o && OFFEN.has(o.zustand) ? { offen: true, grund: mehrere && txt(o.name) && !txt(o.grund).startsWith(txt(o.name).split(" · ")[0]) ? `${txt(o.name)}: ${txt(o.grund)}` : txt(o.grund), ...(/Zusage fehlt/.test(txt(o.grund)) ? { eingetragen: true, zugesagt: false } : {}) } : (o && (o.zustand === "ok" || (A.ohne && o.zustand === "ohne"))) || (!o && A.kennt(g, a.id, W)) ? { offen: false, eingetragen: true } : null);   // « ohne » (nicht beurteilt) und Unbekanntes : kein Urteil
  }
  return aus;
}
