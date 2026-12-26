// JOSAN · Zwanzig weitere Fragen für die UNTERKUNFT (S1-FRAGEN, 24.12.2026) : wer wo schläft, Kündigung, Kaution, Schlüssel, Vermieter, Preis je Nacht, Entfernung. Die Rechnung ist die des Bildschirms (monatsKostenAm, kuendigungsEmpfehlung, kautionSaldo).
import { belegungAm, unterkunftStatus, monatsKostenAm, kuendigungsDeadline, kuendigungsEmpfehlung, vertragStorniert } from "../../../../../modules/unterkunft/logic.js";
import { kautionSaldo, schluesselAusgegeben } from "../../../../../modules/unterkunft/kautionSchluessel.js";
import { gleicherName } from "../../../../format.js";
import { satz, zahlWort, zahl, schichtenIn, istOrt, istPerson, datum, tagWort, monatWort, plusTage, txt, liste, lebt, einmal, euro, einTag } from "../werkzeug.js";

const UK = { view: "unterkunft" }, U = ["unterkunft"], mittag = (iso) => new Date(`${iso}T12:00:00`), am = (x) => (einTag(x) ? einTag(x) : x.f.zeit.genannt === "woche" && x.f.zeit.woche && x.f.zeit.woche.montag > x.heute ? x.f.zeit.woche.montag : x.heute);   // « nächste Woche » : der Montag dieser Woche, der Tag steht in der Antwort
const haeuser = (x) => liste(x.q.unterkunft.liste).filter((u) => lebt(u) && !u.archiviert && txt(u.status) !== "Beendet" && (!x.f.haus || gleicherName(u.name, x.f.haus)));
const kein = () => satz("Es ist keine laufende Unterkunft eingetragen.", [], { ziel: UK });
/** Wer an dem Tag wirklich eingetragen ist, je Haus : die Zählung des Bildschirms (belegungAm). */
const bewohner = (x, u, tag) => belegungAm(u, mittag(tag)).filter((b) => lebt(b) && txt(b.name)).map((b) => ({ n: txt(b.name), id: txt(b.maId), b }));
const vertragNichtGelesen = (was) => ({ gemessen: false, kopf: `${was}: nicht gelesen.`, zeilen: [], grenze: "Die Verträge konnten gerade nicht gelesen werden. Das ist keine Null.", ziel: UK });
const vertraege = (x, H) => liste(x.q.unterkunft.vertraege).filter((v) => lebt(v) && !vertragStorniert(v) && H.some((u) => u.id === v.unterkunftId));

export const MEHR_UNTERKUNFT = {
  "unt-f12": {
    titel: "Wer in den Unterkünften wohnt", quelle: "Unterkünfte (Belegungen)", ansicht: "unterkunft", braucht: [...U, "stammdaten"], gern: ["plan"],
    leser(x) {
      const tag = am(x), H = haeuser(x).map((u) => ({ u, l: bewohner(x, u, tag).filter((e) => istPerson(x, e.n, e.id)) })), alle = H.flatMap((h) => h.l.map((e) => ({ ...e, u: h.u }))), da = H.filter((h) => h.l.length); if (!H.length) return kein();
      const kopf = tagWort(tag);
      if (/^allein/.test(x.f.text)) { const l = da.filter((h) => h.l.length === 1); return satz(`${kopf}: ${l.length ? zahlWort(l.length, "Person wohnt", "Personen wohnen") : "Niemand wohnt"} allein in einem Haus.`, l.map((h) => ({ text: `${h.l[0].n}: ${txt(h.u.name)}`, ziel: UK })), { ziel: UK, max: 20, grenze: "Gezählt ist das ganze Haus, nicht das Zimmer." }); }
      if (/^ohne/.test(x.f.text)) {
        if (!x.weeks.length) return { gemessen: false, kopf: "Bewohner ohne Schicht: nicht gelesen.", zeilen: [], grenze: "Der Wochenplan konnte gerade nicht gelesen werden.", ziel: UK };
        const bis = plusTage(tag, 6), S = schichtenIn(x, { von: tag, bis }), hat = (e) => S.some((s) => (e.id && txt(s.maId) ? e.id === txt(s.maId) : gleicherName(s.name, e.n))), l = alle.filter((e) => !hat(e));
        return satz(`${l.length ? `${zahlWort(einmal(l.map((e) => e.n)).length, "Person hat", "Personen haben")} ein Bett, aber von heute` : "Alle, die ein Bett haben, haben von heute"} bis ${datum(bis)} ${l.length ? "keine" : "eine"} Schicht.`.replace("von heute", tag === x.heute ? "von heute" : `vom ${datum(tag)}`), l.map((e) => ({ text: `${e.n}: ${txt(e.u.name)}${txt(e.b.bis) ? `, eingetragen bis ${datum(e.b.bis)}` : ", ohne Auszug"}`, ziel: UK })), { ziel: UK, max: 20 });
      }
      return satz(`${kopf}: ${alle.length ? `${zahlWort(einmal(alle.map((e) => e.n)).length, "Person wohnt", "Personen wohnen")} in ${zahlWort(da.length, "Unterkunft", "Unterkünften")}` : "Niemand ist in einer Unterkunft eingetragen"}.`, da.map((h) => ({ text: `${txt(h.u.name)}: ${h.l.map((e) => e.n).join(", ")}`, ziel: UK })), { ziel: UK, max: 30 });
    },
  },
  "unt-f13": {
    titel: "Vermieter", quelle: "Unterkünfte (Eigentümer, Kontakt, Vertragspartner)", ansicht: "unterkunft", braucht: U,
    leser(x) {
      const H = haeuser(x), V = vertraege(x, H); if (!H.length) return kein();
      const wer = (u) => txt(u.eigentuemer) || einmal(V.filter((v) => v.unterkunftId === u.id && (!txt(v.bis) || txt(v.bis).slice(0, 10) >= x.heute)).map((v) => v.partner))[0] || "", zeile = (u) => [wer(u) || "kein Vermieter eingetragen", txt(u.kontakt) ? `Kontakt: ${txt(u.kontakt)}` : ""].filter(Boolean).join(", ");
      if (H.length === 1) return satz(`${txt(H[0].name)}: ${zeile(H[0])}.`, [], { ziel: UK });
      const ohne = H.filter((u) => !wer(u)).length; return satz(ohne ? `Bei ${ohne} von ${zahlWort(H.length, "Unterkunft", "Unterkünften")} ist kein Vermieter eingetragen.` : `Zu allen ${H.length} Unterkünften ist ein Vermieter eingetragen.`, H.map((u) => ({ text: `${txt(u.name)}: ${zeile(u)}`, ziel: UK })), { ziel: UK, max: 20 });
    },
  },
  "unt-f14": {
    titel: "Kaution und Schlüssel", quelle: "Verträge der Unterkünfte", ansicht: "unterkunft", braucht: U,
    leser(x) {
      const H = haeuser(x), name = (v) => txt((H.find((u) => u.id === v.unterkunftId) || {}).name) || "Unterkunft"; if (!H.length) return kein(); if (!Array.isArray(x.q.unterkunft.vertraege)) return vertragNichtGelesen("Kaution und Schlüssel"); const V = vertraege(x, H);
      if (/^schl|#schluessel/i.test(x.f.text)) {
        const l = V.flatMap((v) => schluesselAusgegeben(v).map((k) => ({ v, k }))), alle = V.some((v) => liste(v.schluessel).length);
        return satz(l.length ? `${zahlWort(l.length, "Schlüssel ist", "Schlüssel sind")} ausgegeben.` : alle ? "Alle eingetragenen Schlüssel sind zurück." : x.f.haus ? `Für ${x.f.haus} ist kein Schlüssel eingetragen.` : "Zu keiner Unterkunft ist ein Schlüssel eingetragen.", l.map(({ v, k }) => ({ text: `${name(v)}: ${txt(k.bezeichnung) || "Schlüssel"}${txt(k.maName || k.name || k.an) ? ` bei ${txt(k.maName || k.name || k.an)}` : ""}${datum(k.seit) ? `, seit ${datum(k.seit)}` : ""}`, ziel: UK })), { ziel: UK, ...(alle ? {} : { grenze: "Wo ein Schlüssel liegt, weiß die App nur, wenn er beim Vertrag eingetragen ist." }) });
      }
      const S = V.map((v) => ({ v, s: kautionSaldo(v) })).filter((e) => e.s.soll || e.s.gezahlt), summe = (k) => S.reduce((n, e) => n + e.s[k], 0); if (!S.length) return satz("In keinem Vertrag ist eine Kaution eingetragen.", [], { ziel: UK });
      const gez = summe("gezahlt"); return satz(gez ? `${euro(gez)} Kaution ist als gezahlt eingetragen, ${euro(summe("offen"))} liegt noch beim Vermieter.` : `${euro(summe("soll"))} Kaution ist vereinbart, eine Zahlung ist nicht eingetragen.`, S.map(({ v, s }) => ({ text: `${name(v)}: vereinbart ${euro(s.soll)}, gezahlt ${euro(s.gezahlt)}${s.zurueck ? `, zurück ${euro(s.zurueck)}` : ""}${s.einbehalten ? `, einbehalten ${euro(s.einbehalten)}` : ""}`, ziel: UK })), { ziel: UK });
    },
  },
  "unt-f15": {   // was der Bildschirm als « nicht mehr gebraucht » zeigt, dazu die leeren Häuser und jede Frist
    titel: "Kündigen", quelle: "Unterkünfte, Zuordnungen und Verträge (Kündigungsfrist)", ansicht: "unterkunft", braucht: U,
    leser(x) {
      const H = haeuser(x), Q = x.q.unterkunft; if (!H.length) return kein(); if (!Array.isArray(Q.vertraege) || !Array.isArray(Q.zuordnungen)) return vertragNichtGelesen("Kündigung"); const V = vertraege(x, H);
      const l = H.map((u) => { const e = kuendigungsEmpfehlung(u, Q.zuordnungen, V.filter((v) => v.unterkunftId === u.id), { datum: mittag(x.heute), monat: x.heute.slice(0, 7) }), spaeter = liste(u.belegungen).some((b) => lebt(b) && (!txt(b.bis) || txt(b.bis).slice(0, 10) >= x.heute)) || Q.zuordnungen.some((z) => z && z.unterkunftId === u.id && !z.beendet && (!txt(z.bis) || txt(z.bis).slice(0, 10) >= x.heute)); const v = V.filter((k) => k.unterkunftId === u.id && (!txt(k.bis) || txt(k.bis).slice(0, 10) >= x.heute))[0]; return { u, e, leer: !spaeter, v, frist: v ? kuendigungsDeadline(v) : null }; });
      const geht = l.filter((h) => h.v && (h.e || h.leer)), grenze = "Vorgeschlagen wird nur, was nach den eingetragenen Belegungen nicht mehr gebraucht wird. Kündigen entscheidet ein Mensch.";
      const fristWort = (h) => (h.frist ? (h.frist < x.heute ? `, Frist war am ${datum(h.frist)}` : `, kündbar bis ${datum(h.frist)}`) : `, keine Kündigungsfrist eingetragen`);
      if (x.f.haus && l.length === 1) { const h = l[0]; if (!h.v) return satz(`${txt(h.u.name)}: Es ist kein laufender Vertrag eingetragen, also auch keine Kündigungsfrist.`, [], { ziel: UK }); return satz(h.frist ? `${txt(h.u.name)}: ${h.frist < x.heute ? `Die Kündigungsfrist war am ${datum(h.frist)}` : `Kündigen geht bis ${datum(h.frist)}`}${txt(h.v.bis) ? `, der Vertrag endet am ${datum(h.v.bis)}` : ""}.` : `${txt(h.u.name)}: Eine Kündigungsfrist ist nicht eingetragen${txt(h.v.bis) ? `, der Vertrag endet am ${datum(h.v.bis)}` : ", auch kein Vertragsende"}.`, [{ text: geht.includes(h) ? (h.e ? `Gebraucht wird das Haus bis ${datum(h.e.bedarfsEnde)}` : "Es ist niemand mehr eingetragen") : "Nach den Belegungen wird das Haus noch gebraucht", ziel: UK }], { ziel: UK, grenze: "Kündigen entscheidet ein Mensch." }); }   // « Bis wann muss ich Haus X kündigen? »
      return satz(geht.length ? `${zahlWort(geht.length, "Unterkunft wird", "Unterkünfte werden")} nach dem Stand von heute nicht mehr gebraucht.` : "Nach dem Stand von heute wird jede Unterkunft mit Vertrag noch gebraucht.", [...geht.map((h) => ({ text: `${txt(h.u.name)}: ${h.e ? `gebraucht bis ${datum(h.e.bedarfsEnde)}` : "niemand eingetragen"}${fristWort(h)}`, ziel: UK })), ...l.filter((h) => h.v && !geht.includes(h)).map((h) => ({ text: `${txt(h.u.name)}: noch gebraucht${fristWort(h)}`, ziel: UK }))], { ziel: UK, max: 20, grenze });
    },
  },
  "unt-f16": {
    titel: "Unterkunft und Baustelle", quelle: "Unterkünfte (Baustelle, Entfernung, Adresse)", ansicht: "unterkunft", nenntSelbst: true, braucht: U,
    leser(x) {
      const H = haeuser(x); if (!H.length) return kein(); const ort = txt((/〔([^〕]*)〕/.exec(x.f.text) || [])[1]) || txt(x.f.baustelle), k = (s) => txt(s).toLowerCase();
      const km = (u) => (+u.entfernungKm > 0 ? `${zahl(+u.entfernungKm, Number.isInteger(+u.entfernungKm) ? 0 : 1)} km bis ${txt(u.baustelle) || "zur Baustelle"}` : `${txt(u.baustelle) ? `gehört zu ${txt(u.baustelle)}, ` : ""}keine Entfernung eingetragen`), haus = H.find((u) => ort && k(u.name) === k(ort));
      const l = haus ? [haus] : ort ? H.filter((u) => (x.f.baustelle && istOrt(x, u.baustelle)) || [u.baustelle, u.adresse, u.name].some((s) => k(s).includes(k(ort)))) : H;
      if (!l.length) return satz(`Für ${ort} ist keine Unterkunft eingetragen.`, H.map((u) => ({ text: `${txt(u.name)}: ${km(u)}`, ziel: UK })), { ziel: UK, max: 10 });
      if (/^weit/.test(x.f.text)) return satz(l.length === 1 ? `${txt(l[0].name)}: ${km(l[0])}.` : `${l.filter((u) => +u.entfernungKm > 0).length} von ${l.length} Unterkünften haben eine Entfernung eingetragen.`, l.length === 1 ? [] : [...l].sort((a, b) => (+a.entfernungKm || 9e9) - (+b.entfernungKm || 9e9)).map((u) => ({ text: `${txt(u.name)}: ${km(u)}`, ziel: UK })), { ziel: UK, max: 20 });
      return satz(`${ort ? `Für ${ort}` : "Insgesamt"} ${l.length === 1 ? "ist 1 Unterkunft" : `sind ${l.length} Unterkünfte`} eingetragen${l.length === 1 ? `: ${txt(l[0].name)}` : ""}.`, l.map((u) => ({ text: `${txt(u.name)}: ${[txt(u.adresse), +u.plaetze ? zahlWort(+u.plaetze, "Platz", "Plätze") : "", km(u)].filter(Boolean).join(", ")}`, ziel: UK })), { ziel: UK, max: 20 });
    },
  },
  "unt-f17": {
    titel: "Preis je Nacht", quelle: "Unterkünfte und Verträge (Kosten im Monat)", ansicht: "unterkunft", braucht: U,
    leser(x) {
      const H = haeuser(x); if (!H.length) return kein(); if (!Array.isArray(x.q.unterkunft.vertraege)) return vertragNichtGelesen("Preis je Nacht");
      const mk = x.f.zeit.genannt ? x.f.zeit.monat : x.heute.slice(0, 7), [j, m] = mk.split("-").map(Number), tage = new Date(j, m, 0, 12).getDate(), tag = mk === x.heute.slice(0, 7) ? x.heute : `${mk}-15`;
      const l = H.filter((u) => unterkunftStatus(u, liste(x.q.unterkunft.zuordnungen), mittag(tag)) !== "Beendet").map((u) => ({ u, k: monatsKostenAm(u, x.q.unterkunft.vertraege, mittag(tag)), p: +u.plaetze || 0 })).filter((e) => e.k > 0), bett = (e) => e.k / tage / e.p, mit = l.filter((e) => e.p), summe = mit.reduce((s, e) => s + e.k, 0), betten = mit.reduce((s, e) => s + e.p, 0);
      if (!l.length) return satz(`${monatWort(mk)}: Es sind keine Kosten eingetragen.`, [], { ziel: UK });
      const zeile = (e) => `${txt(e.u.name)}: ${euro(e.k / tage)} je Nacht für das Haus${e.p ? `, ${euro(bett(e))} je Bett` : ""}`;
      const spitze = /teuerst|billigst|günstigst|guenstigst/.exec(txt(x.f.roh || x.f.text).toLowerCase());
      if (spitze && mit.length > 1) {   // Z0 k40 : das teuerste Bett ist nicht das teuerste Haus
        const teuer = spitze[0] === "teuerst", monat = (e) => Math.round((e.k / e.p) * 100) / 100, r = [...mit].sort((a, b) => (teuer ? monat(b) - monat(a) : monat(a) - monat(b))), vorn = r.filter((e) => monat(e) === monat(r[0])), wie = teuer ? "Am teuersten" : "Am günstigsten";
        return satz(vorn.length === r.length ? `Alle ${r.length} Unterkünfte kosten je Bett gleich viel: ${euro(monat(r[0]))} im Monat.` : `${wie} je Bett: ${vorn.map((e) => txt(e.u.name)).join(" und ")} mit ${euro(monat(r[0]))} im Monat.`, r.map((e) => ({ text: `${txt(e.u.name)}: ${euro(monat(e))} je Bett im Monat, ${euro(bett(e))} je Nacht`, ziel: UK })), { ziel: UK, max: 20, grenze: "Gerechnet: Kosten im Monat geteilt durch alle Betten, auch die leeren." });
      }
      const T = ` ${txt(x.f.roh || x.f.text).toLowerCase()} `, dies = l.filter((e) => T.includes(txt(e.u.name).toLowerCase())); if (dies.length === 1 && l.length > 1) { const e = dies[0]; return satz(e.p ? `${txt(e.u.name)}: ${euro(bett(e))} je Bett und Nacht im ${monatWort(mk)}.` : `${zeile(e)}.`, [{ text: `${euro(e.k / tage)} je Nacht für das ganze Haus, ${euro(e.k)} im Monat`, ziel: UK }], { ziel: UK, grenze: `Gerechnet: Kosten im Monat geteilt durch ${tage} Nächte und alle Betten, auch die leeren.` }); }   // S2 26.12 : das Haus der Frage zuerst
      return satz(l.length === 1 ? `${zeile(l[0])}.` : betten ? `${monatWort(mk)}: im Schnitt ${euro(summe / tage / betten)} je Bett und Nacht.` : `${monatWort(mk)}: ${euro(l.reduce((s, e) => s + e.k, 0) / tage)} je Nacht für alle Häuser.`, l.length === 1 ? [] : [...l].sort((a, b) => b.k - a.k).map((e) => ({ text: zeile(e), ziel: UK })), { ziel: UK, max: 20, grenze: `Gerechnet: Kosten im Monat geteilt durch ${tage} Nächte und alle Betten, auch die leeren.` });
    },
  },
};
