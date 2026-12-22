// C2-PS-INNEN-W1 · 22.12.2026 — DOMAINE « Baustelle » (UNE Baustelle, `ziel` = son id ; contrat CONTRAT-INNEN-1222). Pur, voir _w1.js.
// Le bâtiment de la Baustelle : Bedarf → Besetzung → Bestätigung → Vorbereitung (matériel, lits, véhicules) → Bereit → Einsatz →
// Nachweis (preuves, Tagesberichte) → Ablage. Les Schichten et l'équipe se tiennent là où leur travail s'arrête. Sans `ziel` : le tri des Baustellen (baustellen.js).
import { kontext, schichtenLesen, schichtObjekt, personenAus, personUrteil, lnObjekt, lnFaellig, nichtGelesenVon, istGelesen, modellBauen, verweigertModell, geste, gesteSatz, nurEchte, zahlWort, datum, isoTag, istObj, txt, inKw, namenListe, NG, personRaum, heutiges, vorgangObjekt, summe, rund, std } from "./_w1.js";
import { raumFuerAblauf, raumFuerSignal } from "./_raeume.js";
import { lesenInnenBaustelle } from "../../baustelle.js";
import { modell as alleBaustellen } from "./baustellen.js";
import { ueberlapptKw } from "../../kw.js";
import { lvBedingungen, postenBedingung, festgestelltBedingung } from "./_auftrag1222.js";
import { gehoertZu } from "./projekte.js";
import { STUECK_QUELLEN, stueckObjekte } from "./_stuecke1222.js";

export const DOMAENE = "baustelle";
export const FRAGE = "Kann diese Baustelle jeden Tag wie geplant arbeiten?";
export const QUELLEN = Object.freeze(["weeks", "sperren", "bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "baustellen", "mitarbeiter", "fahrzeuge", "unterkunft", "tagesberichte", "ersatz", ...STUECK_QUELLEN]);

/** L'Auftrag de cette Baustelle, là où elle commence : contrat, LV, places à pourvoir, heures constatées. */
function auftragObjekte(K, S) {
  const lebt = S.filter((s) => !s.storniert && !s.ausfall);
  return K.q.auftraege.filter((a) => istObj(a) && lebt.some((s) => gehoertZu(a, s))).map((a) => {
    const meine = lebt.filter((s) => gehoertZu(a, s)), h = summe(meine.map((s) => (s.je == null ? null : s.je * s.personen.length)));
    const B = [{ id: "nummer", name: a.pnr ? `Projekt-Nr. ${a.pnr}` : a.anrs.length ? `A-Nummer ${a.anrs.join(", ")}` : "Über den Namen der Baustelle zugeordnet", zustand: "ok" }, { id: "vertrag", name: a.stunden > 0 ? `Stunden im Vertrag: ${std(a.stunden)}` : "Stunden im Vertrag: nicht eingetragen", zustand: a.stunden > 0 ? "ok" : "offen" },
      ...lvBedingungen(a), { id: "plan", name: `Diese Woche geplant: ${zahlWort(meine.length, "Schicht", "Schichten")}${h ? `, ${std(rund(h))}` : ""}`, zustand: "ok" }, ...postenBedingung(meine), ...festgestelltBedingung(K, meine).B];
    const w = ["blockiert", "offen"].map((z) => B.find((b) => b.zustand === z)).find(Boolean), gesten = nurEchte([geste(K, "projekt", "Projekt ansehen", { view: "projekte" })]);
    return { id: `projekt:${a.id}`, art: "projekt", name: a.titel || a.pnr || "Auftrag", titel: `Auftrag ${a.titel || a.pnr || ""}`.trim(), stufe: "bedarf", zustand: w ? (w.zustand === "blockiert" ? "offen" : w.zustand) : "ok", grund: w ? `${w.name}.` : null, verantwortlich: w ? (/^(posten|gearbeitet)$/.test(w.id) ? "Einsatzleitung" : "Projektmanager") : null, frist: null, stunden: h ? rund(h) : null, links: meine.map((s) => s.id), bedingungen: B, gesten,
      fuenf: { geplant: `${zahlWort(meine.length, "Schicht", "Schichten")} diese Woche für diesen Auftrag.`, getan: `${meine.filter((s) => s.vorbei).length} davon vorbei.`, beweise: a.von && a.bis ? `Vertrag vom ${datum(a.von)} bis ${datum(a.bis)}.` : "Zeitraum des Vertrags: nicht eingetragen.", fehlt: B.filter((b) => /^(blockiert|offen)$/.test(b.zustand)).map((b) => b.name).join(" · ") || "Nichts.", geste: gesteSatz(gesten) } };
  });
}

export function modell(opt = {}) {
  if (!txt(opt.ziel)) return alleBaustellen(opt);
  const K = kontext(opt), ziel = txt(opt.ziel);
  if (!K.sichten.includes("plan")) return verweigertModell(FRAGE);
  const alt = heutiges(lesenInnenBaustelle, opt), bau = { plan: "baustelle", alt };
  const nichtGelesen = nichtGelesenVon(K.q, QUELLEN);
  const alle = K.g ? schichtenLesen(K) : null;
  if (!K.g) nichtGelesen.push({ id: "kw", name: "Kalenderwoche" });
  const stamm = (Array.isArray(K.q.baustellen) ? K.q.baustellen : []).find((b) => istObj(b) && txt(b.id) === ziel);
  const name = (stamm && txt(stamm.name)) || "Baustelle";
  if (!alle) return modellBauen({ frage: FRAGE, ...bau, kw: K.g ? K.g.kw : null, nichtGelesen, titel: name, leer: `Wochenplan: ${NG}.` });
  const adresse = alt && istObj(alt.objekte) && !/^nicht gelesen/i.test(txt(alt.objekte.adresse)) ? txt(alt.objekte.adresse) || null : null;
  const S = alle.filter((s) => s.bauId === ziel), am = (iso) => (K.g.tage.indexOf(isoTag(iso)));
  const objekte = [];
  for (const s of S) {
    objekte.push(schichtObjekt(K, s, { name: `Schicht ${datum(s.datum)}` }));
    if (lnFaellig(s)) objekte.push(lnObjekt(K, s, /^(akzeptiert|unterschrieben)$/.test(s.ln.st || "") ? "ablage" : "nachweis"));
    if (!s.storniert && !s.ausfall) s.material.forEach((m, i) => {
      const gesten = m.offen ? nurEchte([geste(K, "material", "Material klären", { view: "material", montag: s.montag, bereich: "material" })]) : [];
      const menge = [m.menge, m.einheit].filter(Boolean).join(" ");
      objekte.push({ id: `material:${s.bi}-${s.d}-${i}`, art: "material", name: m.name, titel: menge ? `${m.name}, ${menge}` : m.name, kurz: `${menge || "Menge fehlt"} · ${m.offen ? "offen" : "ok"}`, stufe: "vorbereitung", zustand: m.offen ? "offen" : "ok", grund: m.offen ? `Stand: ${m.status}.` : null,
        verantwortlich: m.offen ? "Material" : null, frist: m.offen && !s.vorbei ? datum(s.datum) : null, stunden: null, links: [s.id],
        bedingungen: [{ id: "geplant", name: "Im Wochenplan eingetragen", zustand: "ok" }, { id: "stand", name: `Stand: ${m.status || "nicht eingetragen"}`, zustand: m.offen ? "offen" : m.status ? "ok" : "ohne" }], gesten,
        fuenf: { geplant: `${menge || "Menge nicht eingetragen"} für den ${datum(s.datum)}.`, getan: m.status ? `Stand im Plan: ${m.status}.` : "Kein Stand eingetragen.", beweise: m.status ? "Der Stand im Wochenplan." : "Keine.", fehlt: m.offen ? `Klärung: ${m.status}.` : m.status ? "Nichts." : "Der Stand.", geste: gesteSatz(gesten) } });
    });
  }
  const mine = (k) => (istGelesen(K.q, k) ? K.q[k].filter((z) => istObj(z) && txt(z.baustelle) === ziel) : null);
  const betten = mine("unterkunft"), leute = personenAus(S).filter((x) => !x.maId || K.sieht(x.maId));
  for (const x of leute) {
    const eigene = betten && x.maId ? betten.filter((u) => txt(u.ma) === x.maId && ueberlapptKw(isoTag(u.von) || null, isoTag(u.bis) || null, K.g)) : null;
    const bett = !betten ? null : eigene && eigene[0] ? `ab ${datum(eigene[0].von)}${eigene[0].bis ? ` bis ${datum(eigene[0].bis)}` : ""}` : "";
    const u = personUrteil(K, x, { bett });
    objekte.push({ id: x.maId ? `mitarbeiter:${x.maId}` : `person:${x.key}`, art: "person", name: x.anzeige, stufe: personRaum(K, x, u.bedingungen), ...u, links: [...new Set(x.einsaetze.map(([s]) => s.id))] });
  }
  for (const [i, u] of (betten || []).filter((z) => ueberlapptKw(isoTag(z.von) || null, isoTag(z.bis) || null, K.g) && (!txt(z.ma) || K.sieht(txt(z.ma)))).entries()) {
    const tage = S.filter((s) => s.personen.some((p) => p.maId && p.maId === txt(u.ma)) && !s.storniert && !s.ausfall), ohne = tage.filter((s) => s.datum < isoTag(u.von) || (isoTag(u.bis) && s.datum > isoTag(u.bis)));
    const gesten = nurEchte([ohne.length ? geste(K, "bett", "Unterkunft verlängern", { view: "unterkunft", bereich: "unterkunft" }) : geste(K, "bett_ansehen", "Unterkunft ansehen", { view: "unterkunft" })]);
    const wer = K.anzeige(txt(u.ma)), zeit = `${datum(u.von)} bis ${datum(u.bis) || "offen"}`;
    objekte.push({ id: `bett:${txt(u.ma) || i}:${isoTag(u.von)}`, art: "bett", bild: { plaetze: 1, belegt: 1 }, name: `Bett ${wer}`, titel: `Bett für ${wer}`, stufe: "vorbereitung", zustand: ohne.length ? "offen" : "ok", grund: ohne.length ? `Kein Bett am ${ohne.map((s) => datum(s.datum)).join(", ")}.` : null,
      verantwortlich: ohne.length ? "Unterkunft" : null, frist: ohne.length ? datum(ohne[0].datum) : null, stunden: null, links: nurEchte([txt(u.ma) && `mitarbeiter:${txt(u.ma)}`, ...tage.map((s) => s.id)]),
      bedingungen: [{ id: "zeitraum", name: `Belegt: ${zeit}`, zustand: "ok" }, { id: "deckt", name: ohne.length ? "Deckt nicht alle Schichten" : tage.length ? "Deckt alle Schichten" : "Keine Schicht in dieser Woche", zustand: ohne.length ? "offen" : tage.length ? "ok" : "ohne" }], gesten,
      fuenf: { geplant: `Bett ${zeit}.`, getan: "Die Belegung ist eingetragen.", beweise: "Eintrag in der Unterkunft.", fehlt: ohne.length ? `Bett am ${ohne.map((s) => datum(s.datum)).join(", ")}.` : "Nichts.", geste: gesteSatz(gesten) } });
  }
  const autos = new Map();
  for (const f of mine("fahrzeuge") || []) { const t = am(f.datum), n = txt(f.fahrzeug); if (n && t >= 0) { if (!autos.has(n)) autos.set(n, []); autos.get(n).push([t, f.kasten]); } }
  for (const [n, l] of autos) {
    const tage = [...new Set(l.map(([t]) => t))].sort(), sid = S.filter((s) => l.some(([t, k]) => t === s.d && (k == null || Number(k) === s.bi)));
    const gesten = nurEchte([geste(K, "fahrzeug", "Fahrzeug ansehen", { view: "fzliste" })]);
    objekte.push({ id: `fahrzeug:${n}`, art: "fahrzeug", name: n, stufe: "vorbereitung", zustand: "ok", grund: null, verantwortlich: null, frist: null, stunden: null, links: sid.map((s) => s.id),
      bedingungen: [{ id: "zugeordnet", name: `Zugeordnet am ${tage.map((t) => datum(K.g.tage[t])).join(", ")}`, zustand: "ok" }], gesten,
      fuenf: { geplant: `Fährt an ${zahlWort(tage.length, "Tag", "Tagen")} zu dieser Baustelle.`, getan: `Die Zuordnung zu einer eingeteilten Person ist eingetragen.`, beweise: "Zuordnung im Fuhrpark.", fehlt: "Nichts an der Zuordnung.", geste: gesteSatz(gesten) } });
  }
  const jeTag = new Map();
  for (const t of mine("tagesberichte") || []) if (inKw(isoTag(t.datum), K.g)) { const d = am(t.datum); if (!jeTag.has(d)) jeTag.set(d, []); jeTag.get(d).push(txt(t.status)); }
  for (const [d, l] of jeTag) {
    const da = l.filter(Boolean).length,   // le statut d'un jour peut nommer une absence : on ne montre que « eingetragen » ou non
      fehlt = l.length - da, vorbei = K.heute && K.g.tage[d] < K.heute;
    const gesten = nurEchte([geste(K, "berichte", fehlt ? "An den Tagesbericht erinnern" : "Tagesberichte ansehen", { view: "berichte" })]);
    objekte.push({ id: `tagesbericht:${K.g.tage[d]}`, art: "dokument", name: `Bericht ${datum(K.g.tage[d])}`, titel: `Tagesberichte ${datum(K.g.tage[d])}`, kurz: `${da} von ${l.length} da`, stufe: fehlt ? "nachweis" : "ablage", zustand: fehlt ? "offen" : "ok", grund: fehlt ? `${zahlWort(fehlt, "Bericht ist", "Berichte sind")} noch leer.` : null,
      verantwortlich: fehlt ? "die eingeteilten Personen" : null, frist: null, stunden: null, links: S.filter((s) => s.d === d).map((s) => s.id),
      bedingungen: [{ id: "eingetragen", name: `Eingetragen: ${da} von ${l.length}`, zustand: fehlt ? "offen" : "ok" }], gesten,
      fuenf: { geplant: `${zahlWort(l.length, "Bericht", "Berichte")}.`, getan: `${da} eingetragen.`, beweise: "Die Berichte in der App.", fehlt: fehlt ? `${fehlt} ${vorbei ? "überfällig" : "offen"}.` : "Nichts.", geste: gesteSatz(gesten) } });
  }
  if (K.sichten.includes("projekte")) { if (!istGelesen(K.q, "auftraege")) nichtGelesen.push({ id: "auftraege", name: "Aufträge und LV" }); else objekte.push(...auftragObjekte(K, S)); }
  const kaesten = new Set(schichtenLesen(K, () => true).filter((s) => s.bauId === ziel).map((s) => `${s.montag}|${s.bi}`));   // toutes les semaines lues
  objekte.push(...stueckObjekte(K, S, (montag, bi) => kaesten.has(`${montag}|${bi}`)));
  // les Abläufe en cours et les signaux de cette Baustelle : ce que l'intérieur d'aujourd'hui en dit déjà (motifs retirés)
  for (const v of alt && Array.isArray(alt.ketten) ? alt.ketten : []) if (istObj(v) && txt(v.ketteId)) objekte.push(vorgangObjekt(v, raumFuerAblauf("baustelle", v.modellId)));
  for (const [i, g] of (alt && Array.isArray(alt.signale) ? alt.signale : []).entries()) if (istObj(g) && txt(g.name)) objekte.push({ id: `signal:${i}:${txt(g.id)}`, art: "signal", name: txt(g.name), stufe: raumFuerSignal("baustelle", g.id), zustand: "offen", grund: `Meldung${g.datum ? ` vom ${datum(g.datum)}` : ""}: ${txt(g.name)}.`, verantwortlich: "Einsatzleitung", frist: null, stunden: null, links: g.datum ? S.filter((s) => s.datum === isoTag(g.datum)).map((s) => s.id) : [],
    bedingungen: [{ id: "gemeldet", name: "Gemeldet, noch offen", zustand: "offen" }], gesten: [], fuenf: { geplant: "Eine Meldung der App.", getan: "Die Meldung liegt vor.", beweise: g.datum ? `Meldung vom ${datum(g.datum)}.` : "Die Meldung in der App.", fehlt: "Die Klärung.", geste: "Nichts zu tun." } });
  const schichten = objekte.filter((o) => o.art === "schicht" && !(o.grund || "").match(/^(Storniert|Ausfall)/)), nein = schichten.filter((o) => o.zustand === "blockiert"), offen = schichten.filter((o) => o.zustand === "offen");
  return modellBauen({ frage: FRAGE, titel: name, adresse, ...bau, kw: K.g ? K.g.kw : null, objekte, nichtGelesen,
    antwort: !schichten.length ? null : nein.length ? `Nein: ${nein[0].grund}` : offen.length ? `Noch nicht sicher: ${offen[0].grund}` : schichten.some((o) => o.zustand === "ohne") ? "Nicht sicher: es fehlt eine Lesung." : `Ja, mit ${namenListe(leute)}.`,
    leer: S.length ? null : `Keine Schicht in der ${K.kwText}.` });
}
export default modell;
