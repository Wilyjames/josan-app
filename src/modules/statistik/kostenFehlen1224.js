// ============================================================
//  STATISTIK · WELCHE KOSTEN FEHLEN (A4, 24.12.2026) — je Modul, was da ist und keinen Betrag hat. PUR.
//
//  Gelesen von Wily (« Welche Kosten fehlen? ») und von der einen Zeile « In diesen Kosten fehlt … » der Statistik (Schalter
//  `statistik:kosten_fehlen_1224`). Dieselbe Rechnung für beide : zwei Zahlen für dasselbe gibt es nicht.
//
//  Vier Zustände, nie verwechselt : `null` hinein = nicht gelesen ; `undefined` = gehört diesem Profil nicht, oder der Server nimmt ihm
//  den Betrag weg (dann wird nichts behauptet) ; gelesen und nichts angelegt = « leer » ; angelegt ohne Betrag = « fehlt ».
//  Ob ein Betrag stimmt, sagt diese Datei nicht. Kein Betrag wird hier erfunden.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { sollKostenMonat } from "../unterkunft/logic.js";

export const KOSTEN_FEHLEN_SCHALTER = "statistik:kosten_fehlen_1224";
export function kostenFehlenAn() { try { return schalterAn(KOSTEN_FEHLEN_SCHALTER) === true; } catch { return false; } }

const txt = (v) => String(v == null ? "" : v).trim(), l = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), plus = (x) => Number(x) > 0;
const lebt = (x) => !x.deletedAt && !x.geloescht && !x.archiviert && !x.storniert;
const wort = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const tag = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(v)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
export const wagenWort = (f) => [txt(f.kennzeichen), txt(f.name).replace(/\s*\([^)]*\)/g, "") || [f.marke, f.modell].map(txt).filter(Boolean).join(" ")].filter(Boolean).join(", ") || "Fahrzeug ohne Kennzeichen";

/** Ein Artikel ohne Preis zählt mit 0 €. Was schon draußen war, steht vorn : dort fehlt das Geld wirklich. */
function material(m) {
  const artikel = l(m.inventar).filter((a) => lebt(a) && txt(a.name)), raus = new Map();
  for (const b of l(m.bewegungen)) if (b.typ === "ausgabe" && lebt(b)) raus.set(b.artikelId, (raus.get(b.artikelId) || 0) + (Number(b.menge) || 0));
  const e = artikel.filter((a) => !plus(a.preis)).map((a) => ({ art: "preis", id: a.id, name: txt(a.name), einheit: txt(a.einheit) || "Stück", raus: raus.get(a.id) || 0 })).sort((a, b) => b.raus - a.raus || a.name.localeCompare(b.name, "de"));
  const miete = l(m.miete).filter((x) => lebt(x) && !(x.archiv && x.archiv.art) && "preis" in x && !plus(x.preis)).map((x) => ({ art: "miete", id: x.id, name: txt(x.bezeichnung) || "Mietmaterial" }));
  return { da: artikel.length, eintraege: [...e, ...miete], teile: [e.length && wort(e.length, "Artikel ohne Preis", "Artikel ohne Preis"), miete.length && wort(miete.length, "Miete ohne Preis", "Mieten ohne Preis")] };
}

/** Fahrzeuge ganz ohne Kosten, Versicherungen ohne Beitrag, erledigte Pannen ohne Betrag. */
function fuhrpark(p) {
  const autos = l(p.fahrzeuge).filter(lebt), je = new Map(autos.map((f) => [f.id, f])), K = l(p.kfzKosten).filter((k) => plus(k.betrag)), bezahlt = (v) => plus(v.beitrag) || plus(v.beitragBisJanuar) || K.some((k) => k.versicherungId === v.id);
  const V = l(p.versicherungen).filter(lebt), E = l(p.ereignisse).filter(lebt), hat = new Set([...K, ...V.filter(bezahlt), ...E.filter((e) => plus(e.kosten))].map((x) => x.fahrzeugId));
  const ohne = autos.filter((f) => !hat.has(f.id)).map((f) => ({ art: "fahrzeug", id: f.id, name: wagenWort(f), kennzeichen: txt(f.kennzeichen) || wagenWort(f) }));
  const vers = V.filter((v) => je.has(v.fahrzeugId) && !bezahlt(v)).map((v) => ({ art: "versicherung", id: v.id, name: wagenWort(je.get(v.fahrzeugId)), kennzeichen: txt(je.get(v.fahrzeugId).kennzeichen) || wagenWort(je.get(v.fahrzeugId)), nummer: txt(v.versicherungsnummer) }));
  const pannen = E.filter((e) => je.has(e.fahrzeugId) && ["panne", "unfall"].includes(e.typ) && (e.panneStatus === "erledigt" || e.status === "erledigt") && !plus(e.kosten) && !K.some((k) => k.ereignisId === e.id))
    .map((e) => ({ art: "panne", id: e.id, name: wagenWort(je.get(e.fahrzeugId)), kennzeichen: txt(je.get(e.fahrzeugId).kennzeichen) || wagenWort(je.get(e.fahrzeugId)), tag: tag(e.datum), was: e.typ === "unfall" ? "Unfall" : "Panne" }));
  return { da: autos.length, autos: autos.map((f) => ({ id: f.id, name: wagenWort(f) })), eintraege: [...ohne, ...vers, ...pannen], teile: [ohne.length && wort(ohne.length, "Fahrzeug ohne Kosten", "Fahrzeuge ohne Kosten"), vers.length && wort(vers.length, "Versicherung ohne Beitrag", "Versicherungen ohne Beitrag"), pannen.length && wort(pannen.length, "Reparatur ohne Betrag", "Reparaturen ohne Betrag")] };
}

/** Wo die Miete dieses Hauses steht (kostenEintragen1224.js) : im laufenden Vertrag, sonst am Haus ; gibt es nur Verträge anderer Zeiten, bleibt es beim Schirm. */
const mieteStelle = (h, V, mk) => { const v = V.find((x) => txt(x.von).slice(0, 7) <= mk && !(txt(x.bis) && txt(x.bis).slice(0, 7) < mk)); return v ? { vertragId: v.id } : V.length ? { nurSchirm: true } : txt(h.vertragsBeginn) ? {} : { ohneBeginn: true }; };
/** Ein Haus, das in diesem Monat weder Miete noch Zahlung hat. Ein Vertrag, der vorbei ist, fehlt nicht. */
function unterkunft(u, heute) {
  const mk = heute.slice(0, 7), haeuser = l(u.liste).filter(lebt);
  const e = haeuser.filter((h) => { const V = l(u.vertraege).filter((v) => v.unterkunftId === h.id), ende = txt(h.bis).slice(0, 10);
    if (V.length ? V.every((v) => txt(v.bis) && txt(v.bis).slice(0, 7) < mk) : ende && ende.slice(0, 7) < mk) return false;
    return !plus(sollKostenMonat(h, V, mk)) && ![...l(u.zahlungen).filter((z) => z.unterkunftId === h.id && plus(z.betragIst)), ...l(h.zahlungen).filter((z) => plus(z.betrag))].some((z) => txt(z.monat).slice(0, 7) === mk);
  }).map((h) => ({ art: "unterkunft", id: h.id, name: txt(h.name) || "Unterkunft ohne Namen", ...mieteStelle(h, l(u.vertraege).filter((v) => v.unterkunftId === h.id && lebt(v) && txt(v.status) !== "Storniert"), mk) }));
  return { da: haeuser.length, eintraege: e, teile: [e.length && wort(e.length, "Unterkunft ohne Miete", "Unterkünfte ohne Miete")] };
}
function schulungen(s) { const da = l(s).filter(lebt), e = da.filter((x) => !plus(x.kosten)).map((x) => ({ art: "schulung", id: x.id, name: txt(x.thema) || "Schulung", tag: tag(x.von || x.datum) })); return { da: da.length, eintraege: e, teile: [e.length && wort(e.length, "Schulung ohne Kosten", "Schulungen ohne Kosten")] }; }
function psa(s) { const da = l(s).filter((x) => lebt(x) && x.status !== "storniert"), e = da.filter((x) => !plus(x.betrag)).map((x) => ({ art: "psa", id: x.id, name: txt(x.artikelName) || "Schutzausrüstung", tag: tag(x.datum), ...(x.status === "geliefert" ? { geliefert: true } : {}) })); return { da: da.length, eintraege: e, teile: [e.length && wort(e.length, "PSA-Bestellung ohne Betrag", "PSA-Bestellungen ohne Betrag")] }; }

/** Der Schirm, auf dem der Betrag dieses Eintrags steht. */
export const eintragView = (e, view) => (e.art === "versicherung" ? "fzversicherung" : e.art === "panne" ? "fzereignis" : view);

/** Reihenfolge des Menüs. `view` : wo man es einträgt. */
export const FEHLT_MODULE = Object.freeze([
  { key: "material", name: "Material", view: "material", leer: "noch kein Artikel angelegt", fn: material },
  { key: "fuhrpark", name: "Fuhrpark", view: "fzkosten", leer: "noch kein Fahrzeug angelegt", fn: fuhrpark },
  { key: "unterkunft", name: "Unterkunft", view: "unterkunft", leer: "noch nichts eingetragen", fn: unterkunft },
  { key: "schulungen", name: "Schulungen", view: "schulungen", leer: "noch nichts eingetragen", fn: schulungen },
  { key: "psa", name: "PSA", view: "psakleidung", leer: "noch nichts eingetragen", fn: psa },
]);

/** q = { material, fuhrpark, unterkunft: { liste, vertraege, zahlungen }, schulungen, psa } → [{ key, name, view, stand, eintraege, text }] */
export function kostenFehlen(q, heute) {
  return FEHLT_MODULE.filter((m) => q && q[m.key] !== undefined).map(({ key, name, view, leer, fn }) => {
    if (q[key] === null) return { key, name, view, stand: "ungelesen", eintraege: [], teile: [], text: "nicht gelesen" };
    const r = fn(q[key], heute), teile = r.teile.filter(Boolean);
    return { key, name, view, stand: r.eintraege.length ? "fehlt" : r.da ? "ok" : "leer", da: r.da, ...(r.autos ? { autos: r.autos } : {}), eintraege: r.eintraege, teile, text: r.eintraege.length ? teile.join(", ") : r.da ? "alles hat einen Betrag" : leer };
  });
}

/** Module, die auch LEER genannt werden : für sie gibt es in der Zeile von Z2 kein eigenes Wort. Material, Fuhrpark und Unterkunft nennt Z2 schon selbst (« nichts erfasst »). */
const LEER_NENNEN = new Set(["schulungen", "psa"]);

/** Die eine Zeile der Statistik : `liste` (fehltInKosten1224.js, was in der Summe des Zeitraums fehlt) und dazu, was hier angelegt ist und keinen Betrag hat.
 *  Steht das Wort schon da, treten die Teile an die Stelle seines Grundes : ein Eintrag je Quelle, der, den man öffnen kann (Z2 : am Telefon ist die Zeile schon lang). Eine nicht gelesene Quelle wird nur einmal genannt. */
export function eineZeile(liste, module) {
  const M = l(module), teileVon = (m) => m.teile.map((text, i) => ({ key: `${m.key}:${i}`, text, view: m.view })), da = new Set(l(liste).map((x) => x.key));
  const alt = l(liste).map((x) => { const m = M.find((y) => y.key === x.key); return m && m.stand === "fehlt" ? { ...x, grund: x.grund === "nicht gelesen" ? x.grund : "", teile: teileVon(m) } : x; });
  // 24.12.2026 (COORD 19:39, FONCTIONS-1) : in der Produktion ist für Schulungen und PSA NICHTS eingetragen. Ein leeres Modul stand in der Zeile nicht (oder nur als
  // « Weitere Ausgaben », die nach Finanzen führen) : es wird mit seinem eigenen Wort genannt und führt mit einem Klick zu SEINEM Schirm. Nur wenn die Zeile es noch nicht nennt.
  const leer = (m) => m.stand === "leer" && LEER_NENNEN.has(m.key);
  return [...alt, ...M.filter((m) => !da.has(m.key) && (m.stand === "fehlt" || m.stand === "ungelesen" || leer(m))).map((m) => ({ key: m.key, wort: m.name, view: m.view, ...(m.stand === "fehlt" ? { grund: "", teile: teileVon(m) } : { grund: m.stand === "leer" ? "nichts erfasst" : "nicht gelesen" }) }))];
}
