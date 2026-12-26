// JOSAN · Fragen des Katalogs : UNTERKUNFT (unt-f1 … unt-f9). Les calculs sont ceux de l'écran Unterkunft (ukBedarf, kapazitaetsBilanz, faelleAusPlan, erfahrung.js).
import { ukBedarf } from "../../../../../modules/unterkunft/ukBedarf.js";
import { bettKonflikte, maUnterkunftAm, unterkunftStatus, kapazitaetsBilanz, vertragsHinweis, monatsKostenAm, zahlungStatus, zahlungDifferenz, rueckstandOhneFaelligkeit } from "../../../../../modules/unterkunft/logic.js";
import { faelleAusPlan, signalFuerFall, motivText, motivListe } from "../../../../../modules/unterkunft/pruefung.js";
import { entscheidungFuerMitarbeiter, regelMitKraftstoff } from "../../../../../modules/unterkunft/entscheidung.js";
import { prognoseAusDossier, bekannteUnterkuenfte, preisProNachtAus } from "../../../../../modules/unterkunft/erfahrung.js";
import { gleicherName } from "../../../../format.js";
import { satz, zahlWort, zeitraum, inZeit, beruehrt, istOrt, istPerson, datum, spanne, tagWort, wocheWort, monatWort, txt, liste, lebt, einmal, euro, plusTage, rueckfrage, schichtenIn, einTag, ding } from "../werkzeug.js";

const UK = { view: "unterkunft" };
const nacht = (n) => zahlWort(n, "Nacht", "Nächte");
const mittag = (iso) => new Date(`${iso}T12:00:00`);
const haeuser = (x) => x.q.unterkunft.liste.filter((u) => lebt(u) && !u.archiviert);
const offeneKandidaten = (x) => x.q.unterkunftPruefung.kandidaten.filter((k) => k && !k.entfernt && !entschieden(x, k));
const entschieden = (x, k) => x.q.unterkunftPruefung.entscheidungen.some((e) => e && !e.zurueckgenommen && gleicherName(e.baustelle, k.baustelle) && beruehrt(e.von, e.bis, { von: txt(k.von), bis: txt(k.bis) || txt(k.von) })
  && (txt(e.mitarbeiterId) && txt(k.mitarbeiterId) ? txt(e.mitarbeiterId) === txt(k.mitarbeiterId) : gleicherName(e.mitarbeiterName, k.mitarbeiterName)));

/** Fahrt gegen Unterkunft pour chaque cas du plan : la même suite que l'écran (faelleAusPlan, signalFuerFall, entscheidungFuerMitarbeiter, prognoseAusDossier) ; le prix de la nuit vient du dernier séjour connu. */
function vergleich(x) {
  const p = x.q.unterkunftPruefung, u = x.q.unterkunft;
  if (!p.regeln) return null;
  const regeln = regelMitKraftstoff(p.regeln, p.kraftstoff);
  const roh = faelleAusPlan({ weeks: x.weeks, mitarbeiter: x.leute, baustellenAdr: x.sd.baustellenAdr || {}, unterkuenfte: u.liste, zuordnungen: u.zuordnungen || [], kandidaten: p.kandidaten.filter((k) => k && !k.entfernt), tankAnfragen: p.tankAnfragen,
    distanzMatrix: p.distanz, fahrgemeinschaften: p.fahrten || [], fgVorschlaege: p.vorschlaege || [], heute: x.heute, jetzt: x.jetzt });
  const bekannt = bekannteUnterkuenfte({ entscheidungen: p.entscheidungen, baustelle: x.f.baustelle, baustellenAdr: x.sd.baustellenAdr || {} }).find((b) => b.preisProNacht != null) || null;
  const faelle = roh.filter((f) => gleicherName(f.baustelle, x.f.baustelle) && !f.vorhandeneUnterkunft && istPerson(x, f.mitarbeiterName, f.mitarbeiterId)).map((f) => {
    const { kosten, signal } = signalFuerFall({ fall: f, regeln });
    const d = entscheidungFuerMitarbeiter({ signal, mitarbeiterId: f.mitarbeiterId, mitarbeiterName: f.mitarbeiterName, baustelle: f.baustelle, tage: f.tage, nachtSchicht: f.nachtSchicht === true, routeKm: f.routeKm, routeMinuten: f.routeMinuten,
      plzStufe: f.plzStufe, fahrtenProWoche: f.fahrtenProWoche, andereUnterkunft: f.andereUnterkunft || null, freiePlaetze: f.freiePlaetze == null ? null : f.freiePlaetze, heute: x.heute, regeln, angebot: bekannt ? { preisProNachtEuro: bekannt.preisProNacht } : null });
    return { name: f.mitarbeiterName, naechte: d.naechte ? d.naechte.naechte : null, p: prognoseAusDossier({ ...d, tank: kosten.proTag != null ? signal.vergleich : null }, d.unterkunft ? d.unterkunft.betrag : null) };
  });
  return { bekannt, faelle };
}

/** « Wie ist die Adresse der Unterkunft von … ? » : l'adresse de la maison, seulement pour qui a l'écran Unterkunft (la même garde que unt-f11). */
const adresseZeile = (x, u) => (/^(?:⇢\S+\s+)?adresse\b/.test(txt(x.f.text)) && (x.menu || []).includes("unterkunft") ? [{ text: txt(u.adresse) ? `Adresse: ${txt(u.adresse)}` : "Adresse: nicht eingetragen", ziel: UK }] : []);
/** Fehlt bei allen einer Baustelle dasselbe, steht es einmal da, mit den Namen dahinter. */
const jeGrund = (l) => { const m = new Map(); for (const p of l) { const k = `${p.baustelle}: Es fehlt ${p.fehlt.join(", ") || "die Adresse"}`; m.set(k, [...(m.get(k) || []), p.name]); } return [...m].map(([k, n]) => ({ text: `${k}. Betrifft ${einmal(n).join(", ")}`, ziel: UK })); };
/** Mehrere offene Monate eines Hauses stehen in einer Zeile. */
const mietenJeHaus = (l) => { const m = new Map(); for (const e of l) { const k = `${e.name}|${e.wort}`; m.set(k, [...(m.get(k) || []), e]); } return [...m.values()].map((g) => ({ text: g.length === 1 ? `${g[0].name}, ${monatWort(g[0].monat) || "ohne Monat"}: ${euro(g[0].rest)}, ${g[0].wort}` : `${g[0].name}: ${g.length} Monate (${g.map((e) => monatWort(e.monat) || "ohne Monat").join(", ").replace(/ (\d{4})(?=, \p{L}+ \1)/gu, "")}), zusammen ${euro(g.reduce((s, e) => s + e.rest, 0))}, ${g[0].wort}`, ziel: UK })); };
export const UNTERKUNFT = {
  "unt-f1": {
    titel: "Betten-Bedarf", quelle: "Wochenplan, Adressen und Unterkünfte (Bedarf der Woche)", braucht: ["plan", "stammdaten", "unterkunft"],
    leser(x) {
      const w = x.f.zeit.woche, ab = !x.f.zeit.genannt || x.f.zeit.genannt === "woche" ? x.heute : "", laeuft = !!ab && w.montag < ab && w.sonntag >= ab, wort = `${wocheWort(w)}${laeuft ? ", ab heute" : ""}`;   // une nuit passée ne se réserve plus
      const lage = ukBedarf({ kw: { jahr: w.jahr, kw: w.kw }, weeks: x.weeks, unterkuenfte: haeuser(x), mitarbeiter: x.leute, baustellenAdr: x.sd.baustellenAdr || {}, regeln: x.q.unterkunft.regeln });
      const P = lage.personen.filter((p) => istOrt(x, p.baustelle) && istPerson(x, p.name, p.maId) && (x.f.zeit.genannt !== "tag" || p.tage.includes(x.f.zeit.tag)) && (!laeuft || p.tage.some((t) => t >= ab)));
      if (!P.length) return satz(`${wort}: Es ist niemand eingeplant.`, [], { ziel: UK });
      const offen = P.filter((p) => p.status === "offen"), unklar = P.filter((p) => p.status === "pruefen");
      if (!offen.length && unklar.length === P.length) return satz(`${wort}: Ob jemand ein Bett braucht, lässt sich nicht sagen, bei ${unklar.length === 1 ? "einer Person" : `allen ${unklar.length} Einträgen`} fehlt eine Adresse.`, unklar.map((p) => ({ text: `${p.name}: ${p.baustelle}, es fehlt: ${p.fehlt.join(", ") || "Adresse"}`, ziel: UK })), { ziel: UK });
      if (!offen.length && unklar.length) return satz(`${wort}: Bei ${zahlWort(einmal(unklar.map((p) => p.name)).length, "Person", "Personen")} ist noch nicht klar, ${einmal(unklar.map((p) => p.name)).length === 1 ? "ob sie ein Bett braucht" : "ob sie ein Bett brauchen"}: Es fehlt ${einmal(unklar.flatMap((p) => liste(p.fehlt))).join(" und ") || "eine Adresse"}. Sonst braucht niemand eins.`, jeGrund(unklar), { ziel: UK });   // S2 25.12 : das Offene zuerst
      return satz(`${wort}: ${offen.length ? zahlWort(einmal(offen.map((p) => p.name)).length, "Person braucht", "Personen brauchen") : "Niemand braucht"} noch ein Bett${unklar.length ? `, bei ${zahlWort(einmal(unklar.map((p) => p.name)).length, "Person", "Personen")} ist der Bedarf zu klären` : ""}.`,
        [...offen.map((p) => ({ text: `${p.name}: ${p.baustelle}, ${spanne(p.von, p.bis)}, ${nacht(p.naechte)}${p.andereBaustelle ? ", hat ein Bett auf einer anderen Baustelle" : ""}`, ziel: UK, ...ding(txt(p.maId) && txt(p.baustelle) && `bedarf:${txt(p.maId)}:${txt(p.baustelle)}`, `${p.name}, ${p.baustelle}`, { id: p.maId, name: p.name }) })),
          ...jeGrund(unklar)], { ziel: UK });
    },
  },
  "unt-f2": {
    titel: "Freie Häuser", quelle: "Unterkünfte (Plätze, Belegungen, Zuordnungen)", braucht: ["unterkunft"],
    leser(x) {
      const z = zeitraum(x.f, "tag"), U = x.q.unterkunft, H = haeuser(x).filter((u) => !x.f.haus || gleicherName(u.name, x.f.haus));
      if (!H.length) return satz("Es ist kein Haus eingetragen.", [], { ziel: UK });
      if (!U.zuordnungen) return { gemessen: false, kopf: "Freie Häuser: nicht gelesen.", zeilen: [], grenze: "Die Zuordnungen der Häuser konnten nicht gelesen werden, deshalb nenne ich keine freien Plätze.", ziel: UK };
      const tage = []; for (let t = z.von; t <= z.bis && tage.length < 31; t = plusTage(t, 1)) tage.push(t);
      // Une période : le plus petit nombre de places libres sur ses jours.
      const l = H.map((u) => ({ u, kap: +u.plaetze || 0, zu: tage.map((t) => unterkunftStatus(u, U.zuordnungen, mittag(t))).find((s) => s !== "Aktiv" && s !== "Voll"), frei: Math.min(...tage.map((t) => kapazitaetsBilanz(u, U.zuordnungen, mittag(t)).frei)) }));
      const frei = l.filter((h) => !h.zu && h.frei > 0).sort((a, b) => b.frei - a.frei), ohne = l.filter((h) => !h.kap), summe = frei.reduce((s, h) => s + h.frei, 0);
      const belegt = H.map((u) => ({ u, kap: +u.plaetze || 0, n: Math.max(...tage.map((t) => kapazitaetsBilanz(u, U.zuordnungen, mittag(t)).tatsaechlich)) }));
      if (/steht leer/i.test(x.f.text || "")) { const offen0 = belegt.filter((h) => !(l.find((e) => e.u === h.u) || {}).zu), l0 = offen0.filter((h) => h.n === 0); return satz(`${z.wort}: ${l0.length ? zahlWort(l0.length, "Haus steht", "Häuser stehen") : "Kein Haus steht"} leer.`, (l0.length ? l0 : offen0).map((h) => ({ text: `${h.u.name}: ${h.n}${h.kap ? ` von ${h.kap}` : ""} belegt`, ziel: UK })), { ziel: UK }); }
      if (/^voll\b/i.test(x.f.text || "")) { const auf = belegt.filter((h) => h.kap && !(l.find((e) => e.u === h.u) || {}).zu), v = auf.filter((h) => h.n >= h.kap); return satz(`${z.wort}: ${v.length ? zahlWort(v.length, "Haus ist", "Häuser sind") : "Kein Haus ist"} voll.`, (v.length ? v : auf).map((h) => ({ text: `${h.u.name}: ${h.n} von ${h.kap} belegt`, ziel: UK })), { ziel: UK, ...(ohne.length ? { grenze: `Ohne eingetragene Plätze, nicht zu prüfen: ${ohne.map((h) => h.u.name).join(", ")}.` } : {}) }); }
      if (/^doppelt/i.test(x.f.text || "")) {   // « Gibt es Doppelbelegungen? » : dasselbe Bett, dieselben Nächte (bettKonflikte, wie der Bildschirm)
        const paare = H.flatMap((u) => { const da = liste(u.belegungen).filter((b) => lebt(b) && txt(b.bett) && beruehrt(b.von, b.bis || "9999-12-31", z)); const g = new Set(); return da.flatMap((b) => bettKonflikte({ ...u, belegungen: da }, b, { ausser: b.id }).map((k) => [u.name, txt(b.bett), [txt(b.name), txt(k.wer)].sort().join(" und ")].join("|"))).filter((k) => !g.has(k) && g.add(k)); });
        return satz(paare.length ? `${z.wort}: ${zahlWort(paare.length, "Bett ist", "Betten sind")} doppelt belegt.` : `${z.wort}: Kein Bett ist doppelt belegt.`, paare.map((k) => { const [h, b, w] = k.split("|"); return { text: `${h}, ${/^bett/i.test(b) ? b : `Bett ${b}`}: ${w}`, ziel: UK }; }), { ziel: UK, grenze: "Geprüft sind nur Aufenthalte mit eingetragenem Bett." });
      }
      if (/überbeleg|uberbeleg|ueberbeleg/i.test(x.f.text || "")) {
        const viel = belegt.filter((h) => h.kap && h.n > h.kap);
        return satz(viel.length ? `${z.wort}: ${zahlWort(viel.length, "Haus ist", "Häuser sind")} überbelegt.` : `${z.wort}: Kein Haus ist überbelegt.`, (viel.length ? viel : belegt).map((h) => ({ text: `${h.u.name}: ${h.n}${h.kap ? ` von ${h.kap}` : ""} belegt`, ziel: UK })), { ziel: UK, ...(ohne.length ? { grenze: `Ohne eingetragene Plätze, nicht zu prüfen: ${ohne.map((h) => h.u.name).join(", ")}.` } : {}) });
      }
      if (/(?:^n?|[^n]|[^u]n)belegt|occup|zajet|zajęt|ocupat|dolu/i.test(x.f.text || "") && !/\bfrei(?!tag)/i.test(x.f.text || "")) {
        const n = belegt.reduce((s, h) => s + h.n, 0), kap = belegt.reduce((s, h) => s + h.kap, 0);
        return satz(`${z.wort}: ${zahlWort(n, "Bett ist", "Betten sind")} belegt${kap ? ` von ${kap}` : ""}.`, belegt.map((h) => ({ text: `${h.u.name}: ${h.n}${h.kap ? ` von ${h.kap}` : ""} belegt`, ziel: UK })), { ziel: UK, ...(ohne.length ? { grenze: `Ohne eingetragene Plätze: ${ohne.map((h) => h.u.name).join(", ")}.` } : {}) });
      }
      if (z.von > x.heute && /\b(?:erst(?:mals)?|frühestens|frueh?estens)\s+(?:ab|am|zum|vom|im)\b|\bnicht vor\b/iu.test(`${txt(x.f.text)} ${txt(x.f.roh)}`)) {   // Z0 26.12 : « welche sind ERST ab dem 4. frei » : heute noch nicht, dann schon
        const vor = new Map(frei.map((h) => [h.u, kapazitaetsBilanz(h.u, U.zuordnungen, mittag(x.heute)).frei])), neu = frei.map((h) => ({ ...h, dazu: h.frei - Math.max(0, vor.get(h.u) || 0) })).filter((h) => h.dazu > 0), n = neu.reduce((t, h) => t + h.dazu, 0);
        return satz(neu.length ? `${z.wort}: ${zahlWort(n, "Bett wird", "Betten werden")} neu frei, in ${zahlWort(neu.length, "Haus", "Häusern")}.` : `${z.wort}: Es wird kein weiteres Bett frei. ${zahlWort(summe, "Bett ist", "Betten sind")} schon heute frei.`, (neu.length ? neu : frei).map((h) => ({ text: `${h.u.name}: ${neu.length ? `heute ${Math.max(0, vor.get(h.u) || 0)}, dann ${h.frei} frei` : `${h.frei} frei`}`, ziel: UK })), { ziel: UK });
      }
      return satz(frei.length ? `${z.wort}: ${zahlWort(summe, "Bett ist", "Betten sind")} frei, in ${zahlWort(frei.length, "Haus", "Häusern")}.` : `${z.wort}: ${x.f.haus ? `In ${x.f.haus} ist kein Bett frei` : x.f.baustelle ? `Für ${x.f.baustelle} ist kein Bett frei` : "Kein Haus hat ein freies Bett"}.`,
        [...frei.map((h) => ({ text: `${h.u.name}${txt(h.u.baustelle) ? ` (${txt(h.u.baustelle)})` : ""}: ${h.frei} von ${h.kap} frei`, ziel: UK })), ...l.filter((h) => h.zu).map((h) => ({ text: `${h.u.name}: ${h.zu}`, ziel: UK }))],
        { ziel: UK, ...(/#einzel/.test(x.f.text) ? { grenze: "Ob ein Bett in einem Einzelzimmer steht, ist nicht eingetragen. Die App zählt Betten." } : ohne.length ? { grenze: `Ohne eingetragene Plätze: ${ohne.map((h) => h.u.name).join(", ")}.` } : {}) });
    },
  },
  "unt-f3": {
    titel: "Wohnort", quelle: "Unterkünfte (Belegungen)", braucht: ["unterkunft", "stammdaten"],
    leser(x0) {
      const ich = /#ich\b/.test(x0.f.text) && x0.person && txt(x0.person.name), x = ich ? { ...x0, f: { ...x0.f, person: ich, zeit: x0.f.zeit.genannt === "woche" && x0.f.zeit.woche.montag > x0.heute ? { ...x0.f.zeit, genannt: "tag", tag: x0.f.zeit.woche.montag } : x0.f.zeit } } : x0;
      const tag = einTag(x) || x.heute, alle = haeuser(x);
      if (!x.f.person && x.f.baustelle && x.weeks.length) {   // « Wo schlafen die Leute in Probeheim? » : wer dort an dem Tag eingeplant ist, und sein Haus
        const wer = einmal(schichtenIn(x, { von: tag, bis: tag }).filter((e) => istOrt(x, e.baustelle)).map((e) => e.name));
        if (!wer.length) return satz(`Am ${datum(tag)} ist auf ${x.f.baustelle} niemand eingeplant.`, [], { ziel: UK });
        const wo = wer.map((n) => { const m = x.leute.find((p) => gleicherName(p.name, n)), d = (m && txt(m.id) && maUnterkunftAm(alle, txt(m.id), tag)) || maUnterkunftAm(alle, n, tag); return { n, h: d ? txt(d.unterkunft.name) : "" }; }), mit = wo.filter((w) => w.h);
        return satz(`${mit.length} von ${zahlWort(wer.length, "Person", "Personen")} auf ${x.f.baustelle} ${mit.length === 1 ? "hat" : "haben"} am ${datum(tag)} ein Bett.`, [...einmal(mit.map((w) => w.h)).map((h) => ({ text: `${h}: ${mit.filter((w) => w.h === h).map((w) => w.n).join(", ")}`, ziel: UK })), ...wo.filter((w) => !w.h).map((w) => ({ text: `${w.n}: kein Haus eingetragen`, ziel: UK }))], { ziel: UK });
      }
      if (!x.f.person && x.f.zeit.genannt && x.f.zeit.genannt !== "tag") {   // A5 24.12 : « Belegungsliste Januar » meint den ganzen Monat, nicht heute
        const z = zeitraum(x.f), l = alle.filter((u) => !x.f.haus || gleicherName(u.name, x.f.haus)).flatMap((u) => liste(u.belegungen).filter((b) => b && !b.deletedAt && txt(b.name) && beruehrt(b.von, b.bis || "9999-12-31", z)).map((b) => ({ u, b }))).sort((p, q) => txt(p.u.name).localeCompare(txt(q.u.name)) || txt(p.b.von).localeCompare(txt(q.b.von))), n = einmal(l.map((e) => txt(e.b.name))).length;
        return satz(n ? `${z.wort}: ${zahlWort(n, "Person wohnt", "Personen wohnen")} in ${x.f.haus || zahlWort(einmal(l.map((e) => txt(e.u.name))).length, "Unterkunft", "Unterkünften")}.` : `${z.wort}: Niemand ist in ${x.f.haus || "einem Haus"} eingetragen.`, l.map(({ u, b }) => ({ text: `${txt(u.name)}: ${txt(b.name)}, ${datum(b.von)} bis ${txt(b.bis) ? datum(b.bis) : "offen"}${txt(b.bett) ? `, ${/^(?:bett|zimmer)/i.test(txt(b.bett)) ? txt(b.bett) : `Bett ${txt(b.bett)}`}` : ""}`, ziel: UK })), { ziel: UK, max: 60 });
      }
      if (!x.f.person) {
        const l = alle.map((u) => ({ u, wer: liste(u.belegungen).filter((b) => maUnterkunftAm([u], txt(b.maId) || txt(b.name), tag) && beruehrt(b.von, b.bis || "9999-12-31", { von: tag, bis: tag })) })).filter((h) => h.wer.length && (!x.f.haus || gleicherName(h.u.name, x.f.haus)));
        if (x.f.haus) { const wer = l.flatMap((h) => einmal(h.wer.map((b) => b.name))); return satz(wer.length ? `${x.f.haus}: ${zahlWort(wer.length, "Person wohnt", "Personen wohnen")} dort am ${datum(tag)}.` : `${x.f.haus}: Am ${datum(tag)} ist niemand eingetragen.`, wer.map((n) => ({ text: n, ziel: UK })), { ziel: UK, max: 30 }); }
        if (!l.length) return satz(`${tagWort(tag)}: Niemand ist in einem Haus eingetragen.`, [], { ziel: UK });
        return rueckfrage(`Für welche Person? Am ${datum(tag)} wohnen dort:`, l.map((h) => `${h.u.name}: ${einmal(h.wer.map((b) => b.name)).join(", ")}`));
      }
      if (x.f.zeit.genannt && x.f.zeit.genannt !== "tag" && !/^bis\b|#/iu.test(x.f.text || "")) {   // S1 25.12 : « Wo schläft Enno nächste Woche? » meint die ganze Woche, nicht heute
        const z = zeitraum(x.f), l = alle.flatMap((u) => liste(u.belegungen).filter((b) => b && !b.deletedAt && gleicherName(b.name, x.f.person) && beruehrt(b.von, b.bis || "9999-12-31", z)).map((b) => ({ u, b })));
        return satz(l.length ? `${z.wort}: ${x.f.person} wohnt in ${einmal(l.map((e) => txt(e.u.name))).join(" und ")}.` : `${z.wort}: ${x.f.person} ist in keiner Unterkunft eingetragen.`, l.map(({ u, b }) => ({ text: `${txt(u.name)}: ${datum(b.von)} bis ${txt(b.bis) ? datum(b.bis) : "offen"}`, ziel: UK })), { ziel: UK });
      }
      const m = x.leute.find((p) => gleicherName(p.name, x.f.person)), d = (m && txt(m.id) && maUnterkunftAm(alle, txt(m.id), tag)) || maUnterkunftAm(alle, x.f.person, tag);
      if (!d) return satz(`${x.f.person} ist am ${datum(tag)} in keiner Unterkunft eingetragen.`, [], { ziel: UK });
      const b = d.belegung, mit = einmal(liste(d.unterkunft.belegungen).filter((o) => beruehrt(o.von, o.bis || "9999-12-31", { von: tag, bis: tag }) && !gleicherName(o.name, x.f.person)).map((o) => o.name));
      if (/^bis\b/i.test(x.f.text || "")) {   // « Wann zieht X aus? », « Wie lange wohnt X noch dort? » : das Ende zuerst
        const rest = b.bis ? Math.round((Date.parse(txt(b.bis).slice(0, 10)) - Date.parse(x.heute)) / 864e5) : null;
        return satz(b.bis ? `${x.f.person} wohnt bis ${datum(b.bis)} in ${d.unterkunft.name}${rest > 0 ? `, noch ${zahlWort(rest, "Tag", "Tage")}` : rest === 0 ? ", heute ist der letzte Tag" : ""}.` : `${x.f.person} wohnt in ${d.unterkunft.name}, ein Auszug ist nicht eingetragen.`, [{ text: `Seit ${datum(b.von)}`, ziel: UK }, ...(txt(d.unterkunft.baustelle) ? [{ text: `Baustelle: ${txt(d.unterkunft.baustelle)}`, ziel: UK }] : [])], { ziel: UK });
      }
      return satz(`${x.f.person} wohnt am ${datum(tag)} in ${d.unterkunft.name}${txt(b.bett) ? `, ${/^bett/i.test(txt(b.bett)) ? "" : "Bett "}${txt(b.bett)}` : ""}.`, [...(mit.length ? [{ text: `Im selben Haus: ${mit.join(", ")}`, ziel: UK }] : []), { text: `Seit ${datum(b.von)}${b.bis ? `, bis ${datum(b.bis)}` : ", ohne Ende"}`, ziel: UK }, ...(txt(d.unterkunft.baustelle) ? [{ text: `Baustelle: ${txt(d.unterkunft.baustelle)}`, ziel: UK }] : []), ...adresseZeile(x, d.unterkunft)], { ziel: UK });
    },
  },
  "unt-f4": {
    titel: "Unterkunft gegen Fahrt", quelle: "Prüfung Unterkunft (Wochenplan, Tankgeld, Entfernungen, frühere Aufenthalte)", braucht: ["plan", "stammdaten", "unterkunft", "unterkunftPruefung"],
    leser(x) {
      const haus = !x.f.baustelle && x.f.haus && haeuser(x).find((u) => gleicherName(u.name, x.f.haus));
      if (haus) {   // « Was kostet die Pension Probe? » : le coût du mois, celui de la carte de la maison
        if (!Array.isArray(x.q.unterkunft.vertraege)) return { gemessen: false, kopf: `Kosten ${txt(haus.name)}: nicht gelesen.`, zeilen: [], grenze: "Die Verträge konnten gerade nicht gelesen werden. Der Betrag auf der Karte allein kann veraltet sein.", ziel: UK };
        const mk = x.f.zeit.genannt ? x.f.zeit.monat : x.heute.slice(0, 7), k = monatsKostenAm(haus, x.q.unterkunft.vertraege, mittag(mk === x.heute.slice(0, 7) ? x.heute : `${mk}-15`));
        return { ...satz(k > 0 ? `${txt(haus.name)} kostet im ${monatWort(mk)} ${euro(k)}.` : `${txt(haus.name)}: Für ${monatWort(mk)} sind keine Kosten eingetragen.`, [], { ziel: UK, grenze: "Miete und Nebenkosten für den ganzen Monat, laut Vertrag oder Karte der Unterkunft." }), quelle: "Unterkünfte und Verträge" };
      }
      if (!x.f.baustelle) return rueckfrage("Für welche Baustelle soll ich Unterkunft und Fahrt vergleichen?", einmal([...offeneKandidaten(x).map((k) => k.baustelle), ...schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 27) }).map((e) => txt(e.baustelle))].filter(Boolean)));
      const v = vergleich(x), nie = { gemessen: false, kopf: "Unterkunft gegen Fahrt: nicht gelesen.", zeilen: [], grenze: "Die Regeln für die Fahrtkosten konnten nicht gelesen werden.", ziel: UK };
      if (!v) return nie;
      if (!v.faelle.length) return satz(`${x.f.baustelle}: Ab heute gibt es keinen Fall zu vergleichen.`, [], { ziel: UK, grenze: "Verglichen werden nur Personen, die ab heute geplant sind und dort noch kein Bett haben." });
      const mit = v.faelle.filter((f) => f.p), ohne = v.faelle.filter((f) => !f.p), summe = (k) => mit.reduce((s, f) => s + f.p[k], 0);
      const grenze = [ohne.length ? `Ohne bekannte Fahrtkosten, nicht mitgezählt: ${ohne.map((f) => f.name).join(", ")}.` : "", v.bekannt ? `Der Preis je Nacht (${euro(v.bekannt.preisProNacht)}) kommt vom letzten Aufenthalt in ${v.bekannt.name}.` : "Es ist kein Preis je Nacht bekannt, deshalb fehlt die Seite Unterkunft.", "Schätzung, keine Rechnung."].filter(Boolean).join(" ");
      if (!mit.length) return satz(`${x.f.baustelle}: Die Fahrtkosten sind nicht bekannt.`, [], { ziel: UK, grenze });
      return satz(`${x.f.baustelle}: Tägliche Fahrt ${euro(summe("pendelnEuro"))}${v.bekannt ? `, mit Unterkunft ${euro(summe("mitUnterkunftEuro"))}` : ", die Seite Unterkunft ist nicht berechenbar"}.`,
        mit.map((f) => ({ text: `${f.name}: ${f.naechte == null ? "" : `${nacht(f.naechte)}, `}Fahrt ${euro(f.p.pendelnEuro)}${f.p.mitUnterkunftEuro == null ? "" : `, mit Unterkunft ${euro(f.p.mitUnterkunftEuro)}`}`, ziel: UK })), { ziel: UK, grenze });
    },
  },
  "unt-f5": {
    titel: "Vorbereitete Entscheidungen", quelle: "Automatische Prüfung Unterkunft (Kandidaten)", braucht: ["unterkunftPruefung"],
    leser(x) {
      const l = offeneKandidaten(x).filter((k) => k.quelle === "automatisch" && (txt(k.bis) || txt(k.von)) >= x.heute && istOrt(x, k.baustelle) && istPerson(x, k.mitarbeiterName, k.mitarbeiterId) && (!x.f.zeit.genannt || beruehrt(k.von, k.bis, zeitraum(x.f)))).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
      const grenze = "Die Prüfung schlägt nur vor. Entscheiden muss ein Mensch.";
      if (!l.length) return satz("Die Prüfung hat keine offene Entscheidung vorbereitet.", [], { ziel: UK, grenze });
      return satz(`Die Prüfung hat ${zahlWort(l.length, "Entscheidung", "Entscheidungen")} vorbereitet.`, l.map((k) => ({ text: `${k.mitarbeiterName}: ${k.baustelle}, ${spanne(k.von, k.bis)}${motivText(motivListe({ motiv: k.grund })) ? `, Grund: ${motivText(motivListe({ motiv: k.grund }))}` : ""}`, ziel: UK })), { ziel: UK, grenze });
    },
  },
  "unt-f6": {
    titel: "Letzter Aufenthalt", quelle: "Entscheidungen zur Unterkunft (Rückblick, Notizen, Kosten)", braucht: ["unterkunftPruefung"],
    leser(x) {
      const l = x.q.unterkunftPruefung.entscheidungen.filter((e) => e && !e.zurueckgenommen && e.wahl === "unterkunft" && (txt(e.bis) || txt(e.von)) < x.heute && istOrt(x, e.baustelle) && istPerson(x, e.mitarbeiterName, e.mitarbeiterId)
        && (!x.f.haus || gleicherName(e.angebotName, x.f.haus)) && (!x.f.zeit.genannt || inZeit(e.bis || e.von, zeitraum(x.f)))).sort((a, b) => (txt(b.bis) || txt(b.von)).localeCompare(txt(a.bis) || txt(a.von)));
      const wo = x.f.baustelle ? ` für ${x.f.baustelle}` : x.f.haus ? ` in ${x.f.haus}` : "";
      if (!l.length) return satz(`Kein früherer Aufenthalt${wo} ist eingetragen.`, [], { ziel: UK });
      const e = l[0], r = e.rueckblick && typeof e.rueckblick.wieder === "boolean" ? e.rueckblick : null, preis = preisProNachtAus(e);
      return satz(`Letzter Aufenthalt${wo}: ${txt(e.angebotName) || "ohne Namen"}, ${spanne(e.von, e.bis)}. ${r ? (r.wieder ? "Wieder buchen: ja." : "Wieder buchen: nein.") : "Ein Rückblick wurde nicht eingetragen."}`,
        [...(r && txt(r.notiz) ? [{ text: `Rückblick: ${txt(r.notiz)}`, ziel: UK }] : []), ...(txt(e.notiz) ? [{ text: `Notiz: ${txt(e.notiz)}`, ziel: UK }] : []), ...(preis != null ? [{ text: `Preis: ${euro(preis)} je Nacht`, ziel: UK }] : []), ...(txt(e.stornoBedingungen) ? [{ text: `Storno: ${txt(e.stornoBedingungen)}`, ziel: UK }] : []), { text: `Person: ${txt(e.mitarbeiterName)}, Baustelle: ${txt(e.baustelle)}`, ziel: UK }], { ziel: UK });
    },
  },
  "unt-f7": {   // le terme de l'écran Unterkunft (logic.js#vertragsHinweis) : le contrat d'abord, sinon la fiche
    titel: "Ende der Unterkünfte", quelle: "Unterkünfte und Verträge", braucht: ["unterkunft"],
    leser(x) {
      if (!Array.isArray(x.q.unterkunft.vertraege)) return { gemessen: false, kopf: "Ende der Unterkünfte: nicht gelesen.", zeilen: [], grenze: "Die Verträge konnten gerade nicht gelesen werden. Das Datum auf der Karte allein kann veraltet sein.", ziel: UK };
      const H = haeuser(x).filter((u) => txt(u.status) !== "Beendet" && istOrt(x, u.baustelle) && (!x.f.haus || gleicherName(u.name, x.f.haus))).map((u) => ({ u, h: vertragsHinweis(u, x.q.unterkunft.vertraege, mittag(x.heute)) }));
      if (!H.length) return satz("Es ist keine laufende Unterkunft eingetragen.", [], { ziel: UK });
      if (x.f.haus && H.length === 1) { const { u, h } = H[0]; return satz(!h.ende ? `${txt(u.name)}: Es ist kein Enddatum eingetragen.` : h.tage < 0 ? `${txt(u.name)} ist seit ${datum(h.ende)} abgelaufen.` : `${txt(u.name)} ist bis ${datum(h.ende)} gebucht, ${h.tage === 0 ? "also bis heute" : `noch ${zahlWort(h.tage, "Tag", "Tage")}`}.`, [], { ziel: UK }); }
      if (x.f.zeit.genannt) {   // « diese Woche », « im Januar » : seulement ce qui finit dans la période dite
        const z = zeitraum(x.f), l = H.filter((a) => a.h.ende && inZeit(a.h.ende, z)).sort((a, b) => a.h.ende.localeCompare(b.h.ende)), offen = H.filter((a) => !a.h.ende).length;
        return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Unterkunft endet", "Unterkünfte enden") : "Keine Unterkunft endet"}.`, l.map(({ u, h }) => ({ text: `${txt(u.name)}${txt(u.baustelle) ? ` (${txt(u.baustelle)})` : ""}: am ${datum(h.ende)}`, ziel: UK })), { ziel: UK, ...(offen ? { grenze: `Bei ${zahlWort(offen, "Unterkunft", "Unterkünften")} ist kein Enddatum eingetragen.` } : {}) });
      }
      const mit = H.filter((a) => a.h.ende).sort((a, b) => a.h.ende.localeCompare(b.h.ende)), vorbei = mit.filter((a) => a.h.art === "abgelaufen"), kommt = mit.filter((a) => a.h.art !== "abgelaufen"), ohne = H.length - mit.length;
      const grenze = ohne ? `Bei ${zahlWort(ohne, "Unterkunft", "Unterkünften")} ist kein Enddatum eingetragen.` : "";
      if (!mit.length) return satz("Bei keiner Unterkunft ist ein Enddatum eingetragen.", [], { ziel: UK });
      return satz([kommt.length ? `Als Nächstes endet ${txt(kommt[0].u.name)}, am ${datum(kommt[0].h.ende)}.` : "", vorbei.length ? `${zahlWort(vorbei.length, "Unterkunft ist", "Unterkünfte sind")} schon abgelaufen.` : ""].filter(Boolean).join(" "),
        [...vorbei, ...kommt].map(({ u, h }) => ({ text: `${txt(u.name)}${txt(u.baustelle) ? ` (${txt(u.baustelle)})` : ""}: ${h.tage < 0 ? `abgelaufen seit ${datum(h.ende)}` : `bis ${datum(h.ende)}, ${h.tage === 0 ? "heute" : `noch ${zahlWort(h.tage, "Tag", "Tage")}`}`}`, ziel: UK })), { ziel: UK, ...(grenze ? { grenze } : {}) });
    },
  },  "unt-f8": {   // Einzug = der erste Tag einer Belegung, Auszug = ihr letzter Tag
    titel: "Einzüge und Auszüge", quelle: "Unterkünfte (Belegungen)", braucht: ["unterkunft", "stammdaten"],
    leser(x) {
      const z = zeitraum(x.f), ein = /einz(u|ü)g|anreis/i.test(x.f.text || ""), aus = !ein || /ausz(u|ü)g|abreis/i.test(x.f.text || "");
      const alle = haeuser(x).filter((u) => istOrt(x, u.baustelle) && (!x.f.haus || gleicherName(u.name, x.f.haus))).flatMap((u) => liste(u.belegungen).filter((b) => lebt(b) && istPerson(x, b.name, b.maId)).map((b) => ({ u, b })));
      const seite = (feld) => alle.filter((e) => inZeit(e.b[feld], z)).sort((a, b) => txt(a.b[feld]).localeCompare(txt(b.b[feld])));
      const rein = ein ? seite("von") : [], raus = aus ? seite("bis") : [], offen = aus ? alle.filter((e) => !txt(e.b.bis) && beruehrt(e.b.von, "9999-12-31", z)).length : 0;
      const teil = (l, eins, viele) => (l.length ? `${zahlWort(einmal(l.map((e) => e.b.name)).length, "Person", "Personen")} ${einmal(l.map((e) => e.b.name)).length === 1 ? eins : viele}` : `Niemand ${eins}`);
      return satz(`${z.wort}: ${[ein ? teil(rein, "zieht ein", "ziehen ein") : "", aus ? teil(raus, "zieht aus", "ziehen aus") : ""].filter(Boolean).join(", ")}.`,
        [...rein.map(({ u, b }) => ({ text: `${txt(b.name)}: Einzug ${datum(b.von)}, ${txt(u.name)}`, ziel: UK })), ...raus.map(({ u, b }) => ({ text: `${txt(b.name)}: Auszug ${datum(b.bis)}, ${txt(u.name)}`, ziel: UK }))],
        { ziel: UK, ...(offen ? { grenze: `Bei ${zahlWort(offen, "Belegung", "Belegungen")} ist kein Ende eingetragen.` } : {}) });
    },
  },
  "unt-f9": {   // les deux listes de l'écran : les échéances ouvertes, puis les mois sans échéance (UnterkunftUebersicht, AUD-D12-009)
    titel: "Offene Mieten", quelle: "Unterkünfte, Verträge und Zahlungen", braucht: ["unterkunft"],
    leser(x) {
      const { zahlungen, vertraege } = x.q.unterkunft;
      if (!Array.isArray(zahlungen) || !Array.isArray(vertraege)) return { gemessen: false, kopf: "Offene Mieten: nicht gelesen.", zeilen: [], grenze: "Die Zahlungen konnten gerade nicht gelesen werden. Das heißt nicht, dass alles bezahlt ist.", ziel: UK };
      const passt = (u) => u && istOrt(x, u.baustelle) && (!x.f.haus || gleicherName(u.name, x.f.haus)), je = new Map(x.q.unterkunft.liste.filter(lebt).map((u) => [u.id, u])), mk = x.heute.slice(0, 7);
      const faellig = zahlungen.filter(lebt).map((n) => ({ n, u: je.get(n.unterkunftId), s: zahlungStatus(n, x.heute) })).filter((e) => passt(e.u) && ["Fällig", "Überfällig", "Teilbezahlt", "In Klärung"].includes(e.s)).map((e) => ({ name: txt(e.u.name), monat: txt(e.n.monat), rest: zahlungDifferenz(e.n), wort: e.s === "In Klärung" ? "in Klärung" : e.s === "Teilbezahlt" ? "zum Teil bezahlt" : e.s === "Fällig" ? "heute fällig" : `überfällig seit ${datum(e.n.faelligAm)}` }));
      const ohne = [...je.values()].filter(passt).flatMap((u) => rueckstandOhneFaelligkeit(u, mk, zahlungen, vertraege).zeilen.filter((m) => m.soll > m.ist).map((m) => ({ name: txt(u.name), monat: m.monat, rest: m.soll - m.ist, wort: m.ist > 0 ? "zum Teil bezahlt" : "keine Zahlung eingetragen" })));
      const l = [...faellig, ...ohne].filter((e) => e.rest > 0).sort((a, b) => a.monat.localeCompare(b.monat) || a.name.localeCompare(b.name));
      if (/nächste/i.test(x.f.text)) {
        const N = zahlungen.filter(lebt).filter((n) => passt(je.get(n.unterkunftId)) && txt(n.faelligAm).slice(0, 10) >= x.heute && zahlungDifferenz(n) > 0).sort((a, b) => txt(a.faelligAm).localeCompare(txt(b.faelligAm)));
        return satz(N.length ? `Die nächste Miete ist am ${datum(N[0].faelligAm)} fällig: ${txt(je.get(N[0].unterkunftId).name)}, ${euro(zahlungDifferenz(N[0]))}.` : "Ab heute ist keine Miete mit Datum eingetragen.", [...N.slice(1, 6).map((n) => ({ text: `${datum(n.faelligAm)}: ${txt(je.get(n.unterkunftId).name)}, ${euro(zahlungDifferenz(n))}`, ziel: UK })), ...(l.length ? [{ text: `Schon offen: ${zahlWort(l.length, "Miete", "Mieten")}, zusammen ${euro(l.reduce((s, e) => s + e.rest, 0))}`, ziel: UK }] : [])], { ziel: UK, grenze: "So weit Zahlungen in der App eingetragen sind." });
      }
      if (x.f.zeit.genannt === "monat") { const k = x.f.zeit.monat, m = l.filter((e) => e.monat === k), da = zahlungen.filter(lebt).filter((n) => passt(je.get(n.unterkunftId)) && txt(n.monat) === k); return satz(`${x.f.haus ? `${x.f.haus}, ` : ""}${monatWort(k)}: ${m.length ? `${zahlWort(m.length, "Miete ist", "Mieten sind")} offen, zusammen ${euro(m.reduce((s, e) => s + e.rest, 0))}` : da.some((n) => zahlungDifferenz(n) > 0) ? "Die Miete ist noch nicht bezahlt und noch nicht fällig" : da.length ? "Die Miete ist bezahlt" : k > mk ? "Es ist noch keine Miete eingetragen" : "Keine Miete ist offen"}.`, m.map((e) => ({ text: `${e.name}: ${euro(e.rest)}, ${e.wort}`, ziel: UK })), { ziel: UK, grenze: "So weit Zahlungen in der App eingetragen sind." }); }   // S1 24.12 : der genannte Monat, nicht alle
      if (!l.length) return satz(`${x.f.haus ? `${x.f.haus}: ` : ""}Keine Miete ist offen.`, [], { ziel: UK, grenze: "So weit Zahlungen in der App eingetragen sind." });
      return satz(`${zahlWort(l.length, "Miete ist", "Mieten sind")} offen, zusammen ${euro(l.reduce((s, e) => s + e.rest, 0))}.`, mietenJeHaus(l), { ziel: UK, grenze: "So weit Zahlungen in der App eingetragen sind." });
    },
  },
};
