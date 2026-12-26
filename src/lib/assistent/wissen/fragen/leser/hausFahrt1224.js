// JOSAN · HAUS UND FAHRT, GENAUER (A5, 24.12.2026) : die Fragen des Examens, für die es noch keinen Leser gab. unt-f18 ein Haus im Einzelnen, unt-f19 Nächte, Auslastung und Vergleich, fg-f10 die Fahrten geprüft.
// « #wort » am Ende des Satzes sagt, was genau gefragt ist (gesprochenHausFahrt1224.js). Wofür es kein Feld gibt, das sagt die Antwort, und sie zeigt die Notiz des Hauses. PUR.
import { hausFahrtFrage } from "../../../gesprochenHausFahrt1224.js";
import { belegungAm, monatsKostenAm, vertragStorniert, bettenListe } from "../../../../../modules/unterkunft/logic.js";
import { unterkunftNaechte, SUCHE_KMH } from "../../../../../modules/unterkunft/buchhaltung.js";
import { freiePlaetze } from "../../../../../modules/fahrgemeinschaft/logic.js"; import { fahrtenAm } from "../../../../../modules/fahrgemeinschaft/fahrtenTag1225.js";
import { fuehrerscheinStatus } from "../../../../../modules/fuhrpark/logic.js";
import { planungsDistanz, MATRIX_ART } from "../../../../../modules/einsatzsteuerung/logic.js";
import { baustellenAdresse } from "../../../../baustellen-adresse.js";
import { gleicherName } from "../../../../format.js";
import { probleme } from "./fahrt.js";
import { satz, zahlWort, zahl, zeitraum, tagWort, datum, plusTage, txt, liste, lebt, einmal, euro, istOrt, istPerson, monatWort, aktive, rueckfrage, nichtGelesen, uhr, schichtenIn } from "../werkzeug.js";

const UK = { view: "unterkunft" }, FG = { view: "fahrgemeinschaft" }, mittag = (iso) => new Date(`${iso}T12:00:00`);
/** Ohne « #wort » (das Modell davor ruft « ⇢unt-f18 <Satz> ») sagt es der Satz selbst. */
const ausSatz = (x) => { const w = { personen: [x.f.person].filter(Boolean), baustellen: [x.f.baustelle].filter(Boolean), haeuser: [x.f.haus].filter(Boolean) }, t = txt(x.f.roh || x.f.text).replace(/^⇢\S+\s*/, ""); return (/#([a-z]+)/.exec(hausFahrtFrage(t, w, "unterkunft") || "") || /#([a-z]+)/.exec(hausFahrtFrage(t, w, "fahrgemeinschaft") || "") || [])[1] || ""; };
const was = (x) => (/#([a-z]+)/.exec(txt(x.f.text)) || [])[1] || ausSatz(x);
const klein = (s) => txt(s).toLowerCase(), glatt = (s) => klein(s).replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
const laufend = (x) => liste(x.q.unterkunft.liste).filter((u) => lebt(u) && !u.archiviert && txt(u.status) !== "Beendet");
/** Das genannte Haus ; sonst das einzige seiner Art (« die Pension ») ; sonst alle. */
export function haeuserDerFrage(x) {
  const H = laufend(x); if (x.f.haus) return H.filter((u) => gleicherName(u.name, x.f.haus));
  const t = glatt(x.f.text), voll = H.filter((u) => txt(u.name) && ` ${t} `.includes(` ${glatt(u.name)} `)); if (voll.length) return voll;   // « von Haus Muster bis Bahnhof Muster » : das Wort beider Namen ging an die Baustelle
  const art = (/\b(pension|hotel|wohnung|haus|hostel|gasthof|apartment)\b/.exec(t) || [])[1], l = art ? H.filter((u) => glatt(u.name).split(/\s+/).includes(art) || glatt(u.typ) === art) : []; return l.length ? l : H;
}
const vertraegeVon = (x, u) => liste(x.q.unterkunft.vertraege).filter((v) => lebt(v) && !vertragStorniert(v) && v.unterkunftId === u.id);
const notizen = (x, u) => einmal([txt(u.notiz), ...vertraegeVon(x, u).map((v) => v.notiz)]);

/** Wort → [Titel, was in der Notiz dafür steht, der Satz, wenn es kein Feld gibt]. */
const ANGABE = {
  ausstattung: ["Ausstattung", /wlan|wifi|internet|kuche|kochen|waschmasch|trockner|parkplatz|dusche|\bbad\b|fernseh|\btv\b|kuhlschrank|bettwasche|handtuch/, "WLAN, Küche und andere Ausstattung"],
  checkin: ["Einzug, Uhrzeit", /check|anreise|ankunft|schlusselkasten|\buhr\b|ab \d/, "Die Uhrzeit für den Einzug"],
  storno: ["Storno", /storn|absag|kostenlos|frist/, "Die Stornobedingungen"],
  reinigung: ["Reinigung", /reinig|putz|sauber/, "Wann zuletzt geputzt wurde,"],
  tuercode: ["Türcode", /code|schlusselkasten|\bpin\b|safe/, "Einen Türcode"],
  regeln: ["Hausordnung", /ruhe|rauch|haustier|hausordnung|besuch/, "Hausregeln"],
};
function angabe(x, H, w) {
  const [titel, re, feld] = ANGABE[w], frueher = w === "storno" && x.q.unterkunftPruefung ? liste(x.q.unterkunftPruefung.entscheidungen).filter((e) => txt(e.stornoBedingungen)) : [];
  const l = H.map((u) => ({ u, t: [...notizen(x, u).flatMap((n) => n.split(/[.;]\s+|\n+|\s·\s/).map((s) => txt(s).replace(/\.$/, ""))).filter((s) => s && re.test(glatt(s))), ...frueher.filter((e) => gleicherName(e.angebotName, u.name)).map((e) => txt(e.stornoBedingungen))] })), da = l.filter((e) => e.t.length);
  const alleNotizen = l.filter((e) => !e.t.length && notizen(x, e.u).length).map((e) => ({ text: `Notiz zu ${txt(e.u.name)}: ${notizen(x, e.u).join(" ")}`, ziel: UK })), ruf = H.length === 1 && txt(H[0].telefon || H[0].kontakt) ? [{ text: `Fragen kannst du: ${einmal([H[0].kontakt, H[0].telefon]).join(", ")}`, ziel: UK }] : [];
  if (da.length) return satz(H.length === 1 ? `${txt(da[0].u.name)}, ${titel}: ${einmal(da[0].t).join(". ")}.` : `${titel}: bei ${da.length} von ${zahlWort(H.length, "Unterkunft", "Unterkünften")} steht etwas in der Notiz.`, H.length === 1 ? [] : da.map((e) => ({ text: `${txt(e.u.name)}: ${einmal(e.t).join(". ")}`, ziel: UK })), { ziel: UK, grenze: "Aus der Notiz der Unterkunft." });
  return satz(`${H.length === 1 ? `${txt(H[0].name)}: ` : ""}${feld} ${H.length === 1 ? "ist nicht eingetragen" : "ist bei keiner Unterkunft eingetragen"}.`.replace(/^(.*?)(WLAN, Küche und andere Ausstattung|Die Stornobedingungen|Hausregeln) ist/, "$1$2 sind").replace(/^([^:]*: )?([A-Z])/, (a) => a), [...alleNotizen, ...ruf], { ziel: UK, grenze: "Dafür gibt es kein eigenes Feld. Schreib es in die Notiz der Unterkunft, dann sage ich es beim nächsten Mal." });
}
const wohntAm = (u, tag) => belegungAm(u, mittag(tag)).filter((b) => lebt(b) && txt(b.name));
/** « 4 Mann », « vier Leute », « drei Wochen », « 21 Nächte » : die Zahlen eines Vergleichs. */
const ZAHLWORT = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10 };
const menge = (t, wort) => { const m = new RegExp(`\\b(\\d{1,3}|${Object.keys(ZAHLWORT).join("|")}) (?:${wort})\\b`).exec(t); return m ? +m[1] || ZAHLWORT[m[1]] : null; };
const quartal = (iso, minus = 0) => { const j = +iso.slice(0, 4), q = Math.floor((+iso.slice(5, 7) - 1) / 3) - minus, J = j + Math.floor(q / 4), Q = ((q % 4) + 4) % 4, m = Q * 3 + 1; return { von: `${J}-${String(m).padStart(2, "0")}-01`, bis: `${J}-${String(m + 2).padStart(2, "0")}-${new Date(J, m + 2, 0, 12).getDate()}`, wort: `${monatWort(`${J}-${String(m).padStart(2, "0")}`).split(" ")[0]} bis ${monatWort(`${J}-${String(m + 2).padStart(2, "0")}`)}` }; };

/** Haus → Baustelle in Kilometern : die Entfernung des Hauses, sonst die berechnete Strecke zwischen den beiden Adressen ; null, wenn keine da ist. */
function strecke(x, u, ort) {
  if (+u.entfernungKm > 0 && klein(u.baustelle) === klein(ort)) return { km: +u.entfernungKm, wie: "beim Haus eingetragen" };
  const m = x.q.unterkunftPruefung && x.q.unterkunftPruefung.distanz, adr = baustellenAdresse(x.sd.baustellenAdr || {}, ort); if (!m || !txt(u.adresse) || !adr) return null;
  for (const art of [MATRIX_ART.BAU_BAU, MATRIX_ART.MA_BAU]) { const d = planungsDistanz(m, { art, von: txt(u.adresse), nach: adr }); if (d.km != null) return { km: d.km, wie: d.rankfaehig ? "berechnete Strecke" : "geschätzte Strecke" }; }
  return null;
}
const minuten = (km) => { const m = Math.max(5, Math.round((km / SUCHE_KMH) * 60 / 5) * 5); return m < 60 ? `etwa ${m} Minuten` : `etwa ${zahl(m / 60, m % 60 ? 1 : 0)} Stunden`; }, kmWort = (km) => `${zahl(km, Number.isInteger(km) ? 0 : 1)} km`;

export const HAUS_FAHRT = {
  "unt-f18": {
    titel: "Unterkunft im Einzelnen", quelle: "Unterkünfte, Verträge und gemeldete Probleme", ansicht: "unterkunft", braucht: ["unterkunft"], gern: ["unterkunftProbleme", "unterkunftPruefung"],
    leser(x) {
      const H = haeuserDerFrage(x), w = was(x); if (!H.length) return satz("Es ist keine laufende Unterkunft eingetragen.", [], { ziel: UK });
      if (ANGABE[w]) return angabe(x, H, w);
      if (w === "mangel") {
        const P = x.q.unterkunftProbleme; if (!Array.isArray(P)) return nichtGelesen("Gemeldete Probleme", "Die gemeldeten Probleme konnten gerade nicht gelesen werden. Das heißt nicht, dass keines gemeldet ist.", UK);
        const T = glatt(x.f.text), thema = ["heizung", "dusche", "toilette", "klo", "wasser", "strom", "licht", "fenster", "tur", "herd", "schimmel", "internet", "wlan", "bett", "kuhlschrank"].find((k) => new RegExp(`\\b${k}`).test(T)), nurDas = H.length < laufend(x).length;
        const l = P.filter((p) => p && (!nurDas || H.some((u) => u.id === p.unterkunftId || gleicherName(u.name, p.haus)))).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))), passt = thema ? l.filter((p) => glatt(p.text).includes(thema)) : l, offen = passt.filter((p) => p.status !== "erledigt"), wo = nurDas ? H.map((u) => txt(u.name)).join(", ") : "", T1 = thema ? { klo: "Toilette", tur: "Tür", kuhlschrank: "Kühlschrank", wlan: "WLAN" }[thema] || thema[0].toUpperCase() + thema.slice(1) : "";
        const stand = { offen: "offen", in_bearbeitung: "in Bearbeitung", erledigt: "erledigt" }, zeile = (p) => ({ text: `${txt(p.haus) || "ohne Haus"}: ${txt(p.text)}, ${stand[p.status] || "offen"}${datum(p.ts) ? `, gemeldet am ${datum(p.ts)}` : ""}${txt(p.von) ? ` von ${txt(p.von)}` : ""}`, ziel: UK });
        if (thema && !passt.length) return satz(`${wo ? `${wo}: ` : ""}Zu „${T1}“ ist nichts gemeldet.`, l.filter((p) => p.status !== "erledigt").map(zeile), { ziel: UK, grenze: "Du kannst es mir sagen, zum Beispiel: „Melde, dass die Heizung nicht geht.“" });
        return satz(`${wo ? `${wo}: ` : ""}${thema ? `Ja, ${T1}: ` : ""}${offen.length ? `${zahlWort(offen.length, "Problem ist", "Probleme sind")} gemeldet und noch nicht erledigt` : passt.length ? "alles Gemeldete ist erledigt" : "Es ist kein Problem gemeldet"}.`, (offen.length ? offen : passt.slice(0, 5)).map(zeile), { ziel: UK, max: 20 });
      }
      const karte = (u) => { const B = liste(u.betten).length ? bettenListe(u) : [], n = wohntAm(u, x.heute).length; return [+u.plaetze ? zahlWort(+u.plaetze, "Platz", "Plätze") : "Plätze nicht eingetragen", B.length ? `Betten: ${B.map((b) => txt(b && b.name ? b.name : b)).filter(Boolean).join(", ")}` : "", `heute ${n} belegt`].filter(Boolean).join(", "); };
      if (w === "zimmer") return satz(H.length === 1 ? `${txt(H[0].name)} hat ${karte(H[0])}.` : `${zahlWort(H.length, "Unterkunft", "Unterkünfte")} mit zusammen ${zahlWort(H.reduce((s, u) => s + (+u.plaetze || 0), 0), "Platz", "Plätzen")}.`, H.length === 1 ? [] : H.map((u) => ({ text: `${txt(u.name)}: ${karte(u)}`, ziel: UK })), { ziel: UK, grenze: "Wie viele Zimmer es sind, ist nicht eingetragen. Die App zählt Betten." });
      if (H.length > 1) return rueckfrage("Von welcher Unterkunft?", H.map((u) => txt(u.name)));
      const u = H[0], V = vertraegeVon(x, u)[0]; return satz(`${txt(u.name)}: ${karte(u)}.`, [txt(u.adresse) && `Adresse: ${txt(u.adresse)}`, txt(u.baustelle) && `Baustelle: ${txt(u.baustelle)}`, V && txt(V.bis) && `Vertrag bis ${datum(V.bis)}`, ...notizen(x, u).map((n) => `Notiz: ${n}`)].filter(Boolean).map((text) => ({ text, ziel: UK })), { ziel: UK });
    },
  },
  "unt-f19": {
    titel: "Nächte und Auslastung", quelle: "Unterkünfte (Belegungen, Plätze und Verträge)", ansicht: "unterkunft", braucht: ["unterkunft", "stammdaten"],
    leser(x) {
      const w = was(x), H = haeuserDerFrage(x), alle = liste(x.q.unterkunft.liste).filter(lebt), T = glatt(x.f.text);
      const zaehle = (z, U = alle) => { const bis = z.bis > x.heute && z.von <= x.heute ? x.heute : z.bis; return { bis, n: unterkunftNaechte({ von: z.von, bis, unterkuenfte: U, vertraege: x.q.unterkunft.vertraege || [] }).naechte }; };
      if (w === "auszug") {   // « Wann ist Bruno ausgezogen? » : das letzte eingetragene Ende
        if (!x.f.person) return rueckfrage("Für welche Person?"); const l = alle.flatMap((u) => liste(u.belegungen).filter((b) => lebt(b) && istPerson(x, b.name, b.maId)).map((b) => ({ u, b }))).sort((a, b) => txt(b.b.von).localeCompare(txt(a.b.von)));
        const jetzt = l.find((e) => txt(e.b.von).slice(0, 10) <= x.heute && (!txt(e.b.bis) || txt(e.b.bis).slice(0, 10) >= x.heute)), alt = l.filter((e) => txt(e.b.bis) && txt(e.b.bis).slice(0, 10) < x.heute).sort((a, b) => txt(b.b.bis).localeCompare(txt(a.b.bis)))[0], zeile = (e) => ({ text: `${txt(e.u.name)}: ${datum(e.b.von)} bis ${datum(e.b.bis) || "offen"}`, ziel: UK });
        return satz(jetzt ? `${x.f.person} ist nach den Eintragungen noch nicht ausgezogen: ${txt(jetzt.u.name)}, ${datum(jetzt.b.bis) ? `bis ${tagWort(jetzt.b.bis)}` : "ohne Auszug"}.` : alt ? `${x.f.person} ist am ${tagWort(alt.b.bis)} aus ${txt(alt.u.name)} ausgezogen.` : `${x.f.person} war noch in keiner Unterkunft eingetragen.`, l.slice(0, 6).map(zeile), { ziel: UK });
      }
      if (w === "naechte") {
        const z = x.f.zeit.genannt ? zeitraum(x.f) : zeitraum(x.f, "monat"), { n, bis } = zaehle(z, x.f.haus ? H : alle), je = new Map(); for (const e of n) if (!x.f.person || istPerson(x, e.person)) { const k = x.f.person ? e.haus : e.person; if (!je.has(k)) je.set(k, new Set()); je.get(k).add(e.datum); }
        const r = [...je].map(([k, s]) => ({ k, n: s.size })).sort((a, b) => b.n - a.n), summe = r.reduce((s, e) => s + e.n, 0);
        return satz(`${z.wort}${bis < z.bis ? ", bis heute" : ""}: ${x.f.person ? `${x.f.person} war ${summe ? zahlWort(summe, "Nacht", "Nächte") : "keine Nacht"} in einer Unterkunft` : `${zahlWort(summe, "Übernachtung", "Übernachtungen")} von ${zahlWort(r.length, "Person", "Personen")}`}.`, r.map((e) => ({ text: `${e.k}: ${zahlWort(e.n, "Nacht", "Nächte")}`, ziel: UK })), { ziel: UK, max: 20, grenze: "Gezählt nach den Belegungen, Einzugstag und Auszugstag zählen mit." });
      }
      if (w === "vergleich") {
        if (!Array.isArray(x.q.unterkunft.vertraege)) return nichtGelesen("Kostenvergleich", "Die Verträge konnten gerade nicht gelesen werden.", UK);
        const p = menge(T, "mann|leute|personen|person|mitarbeiter|kollegen") || 1, n = (menge(T, "wochen|woche") || 0) * 7 || menge(T, "nachte|nacht|tage|tag") || (menge(T, "monate|monat") || 0) * 30 || 7, tage = new Date(+x.heute.slice(0, 4), +x.heute.slice(5, 7), 0, 12).getDate();
        const arten = ["pension", "hotel", "wohnung", "haus"].filter((a) => new RegExp(`\\b${a}\\b`).test(T)), L = laufend(x).filter((u) => arten.length < 2 || arten.some((a) => glatt(u.name).split(/\s+/).includes(a) || glatt(u.typ) === a));
        const l = L.map((u) => { const k = monatsKostenAm(u, x.q.unterkunft.vertraege, mittag(x.heute)), pl = +u.plaetze || 0; return { u, pl, frei: pl - wohntAm(u, x.heute).length, eur: k > 0 && pl ? (k / tage / pl) * p * n : null }; }).sort((a, b) => (a.eur ?? 9e9) - (b.eur ?? 9e9)), mit = l.filter((e) => e.eur != null);
        if (!mit.length) return satz("Bei keiner Unterkunft sind Kosten und Plätze eingetragen, deshalb kann ich nicht vergleichen.", [], { ziel: UK });
        const cent = (e) => Math.round(e.eur * 100), alleGleich = mit.length > 1 && mit.every((e) => cent(e) === cent(mit[0]));
        return satz(alleGleich ? `${zahlWort(p, "Person", "Personen")}, ${zahlWort(n, "Nacht", "Nächte")}: ${mit.length === 2 ? "Beide kosten" : `Alle ${mit.length} kosten`} gleich viel, ${euro(mit[0].eur)}.` : `${zahlWort(p, "Person", "Personen")}, ${zahlWort(n, "Nacht", "Nächte")}: Am günstigsten ist ${txt(mit[0].u.name)} mit ${euro(mit[0].eur)}.`, l.map((e) => ({ text: `${txt(e.u.name)}: ${e.eur == null ? "keine Kosten eingetragen" : euro(e.eur)}, ${zahlWort(e.pl, "Platz", "Plätze")}, heute ${Math.max(0, e.frei)} frei${e.pl && e.pl < p ? `, zu klein für ${p} Personen` : ""}`, ziel: UK })), { ziel: UK, max: 10, grenze: "Gerechnet: Kosten im Monat, geteilt durch Nächte und Plätze. Ein Angebot kann anders sein." });
      }
      const Z = /quartal/.test(T) ? (/\b(?:letzte\w*|vorige\w*|vergangene\w*)\b/.test(T) ? [quartal(x.heute), quartal(x.heute, 1)] : [quartal(x.heute)]) : [x.f.zeit.genannt ? zeitraum(x.f) : zeitraum(x.f, "monat")];
      const U = H.filter((u) => +u.plaetze > 0); if (!U.length) return satz("Bei keiner Unterkunft sind Plätze eingetragen, deshalb gibt es keine Auslastung.", [], { ziel: UK });
      const R = Z.map((z) => { const { n, bis } = zaehle(z, U), tage = Math.round((Date.parse(bis) - Date.parse(z.von)) / 864e5) + 1, je = U.map((u) => ({ u, n: new Set(n.filter((e) => e.hausId === u.id).map((e) => `${e.datum}|${e.person}`)).size, max: +u.plaetze * tage })); return { z, bis, je, q: je.reduce((s, e) => s + e.n, 0) / Math.max(1, je.reduce((s, e) => s + e.max, 0)) }; }), pr = (q) => `${zahl(q * 100)} Prozent`, rang = /vollste|leerste/.exec(T);
      if (rang) { const l = [...R[0].je].sort((a, b) => (rang[0] === "vollste" ? 1 : -1) * (b.n / b.max - a.n / a.max)), q = (e) => Math.round((e.n / e.max) * 1000), S0 = l.filter((e) => q(e) === q(l[0])).map((e) => txt(e.u.name)); return satz(`${R[0].z.wort}${R[0].bis < R[0].z.bis ? " (bis heute)" : ""}: Am ${rang[0] === "vollste" ? "vollsten" : "leersten"} ${S0.length > 1 ? "sind" : "ist"} ${S0.length > 1 ? `${S0.slice(0, -1).join(", ")} und ${S0.at(-1)}` : S0[0]}, ${pr(l[0].n / l[0].max)} belegt.`, l.map((e) => ({ text: `${txt(e.u.name)}: ${pr(e.n / e.max)}, heute ${wohntAm(e.u, x.heute).length} von ${+e.u.plaetze} Plätzen`, ziel: UK })), { ziel: UK, max: 20 }); }   // S1 26.12 : « Welches Haus ist am vollsten? »
      return satz(R.map((r) => `${r.z.wort}${r.bis < r.z.bis ? " (bis heute)" : ""}: ${pr(r.q)} der Betten belegt`).join(". ") + ".", R.flatMap((r) => r.je.map((e) => ({ text: `${txt(e.u.name)}${R.length > 1 ? `, ${r.z.wort.split(" ").slice(0, 3).join(" ")}` : ""}: ${pr(e.n / e.max)}, ${zahlWort(e.n, "Nacht", "Nächte")} von ${e.max}`, ziel: UK }))), { ziel: UK, max: 20, grenze: "Gerechnet mit allen Plätzen und jedem Tag der Zeit, auch wenn das Haus erst später gemietet wurde." });
    },
  },
  "fg-f10": {
    titel: "Fahrten geprüft", quelle: "Fahrgemeinschaften, Wochenplan und Fuhrpark", ansicht: "fahrgemeinschaft", braucht: ["fahrtListe"], gern: ["plan", "stammdaten", "fuhrpark", "unterkunft", "unterkunftPruefung"],
    leser(x) {
      const w = was(x), z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: plusTage(x.heute, 7), wort: "In den nächsten 7 Tagen" }, tage = []; for (let t = z.von; t <= z.bis && tage.length < 40; t = plusTage(t, 1)) if (t >= x.heute || z.bis < x.heute) tage.push(t);
      const am = (t) => fahrtenAm(x.q.fahrtListe.gemeinschaften, x.q.fahrtListe.hand, t, x.heute);
      const F = tage.flatMap((t) => am(t).map((f) => ({ ...f, tag: t }))).filter((f) => istOrt(x, f.baustelle)), nach = (f) => txt(f.baustelle) || txt(f.zielOrt) || "ohne Ziel", wer = (f) => txt(f.fahrerName) || "Fahrer offen", ab = (f) => (txt(f.abfahrtZeit) ? `${txt(f.abfahrtZeit)} Uhr` : "ohne Uhrzeit"), leute = (f) => [{ n: txt(f.fahrerName), id: txt(f.fahrerId) }, ...liste(f.mitfahrer).map((m) => ({ n: txt(m.name), id: txt(m.maId) }))].filter((p) => p.n), eins = tage.length === 1, tagDavor = (f) => (eins ? "" : `${tagWort(f.tag)}: `);
      const keine = () => satz(`${z.wort}: Es ist keine Fahrt eingetragen${x.f.baustelle ? ` nach ${x.f.baustelle}` : ""}.`, [], { ziel: FG }), eingeplant = (t) => { const g = new Set(); return schichtenIn(x, { von: t, bis: t }).filter((e) => istOrt(x, e.baustelle)).filter((e) => { const k = `${txt(e.maId) || klein(e.name)}|${klein(e.baustelle)}`; return !g.has(k) && g.add(k); }); };
      if (w === "weg") {
        if (!x.q.unterkunft) return nichtGelesen("Weg zur Baustelle", "Die Unterkünfte konnten gerade nicht gelesen werden.", FG); const H = haeuserDerFrage(x); if (!x.f.baustelle) return rueckfrage("Zu welcher Baustelle?");
        const l = H.map((u) => ({ u, s: strecke(x, u, x.f.baustelle) })), da = l.filter((e) => e.s).sort((a, b) => a.s.km - b.s.km);
        if (!da.length) return satz(`Die Strecke ${H.length === 1 ? `von ${txt(H[0].name)} ` : "von den Unterkünften "}nach ${x.f.baustelle} ist noch nicht berechnet.`, H.map((u) => ({ text: `${txt(u.name)}: ${txt(u.adresse) || "keine Adresse eingetragen"}`, ziel: UK })).concat(baustellenAdresse(x.sd.baustellenAdr || {}, x.f.baustelle) ? [{ text: `${x.f.baustelle}: ${baustellenAdresse(x.sd.baustellenAdr || {}, x.f.baustelle)}` }] : [{ text: `${x.f.baustelle}: keine Adresse eingetragen` }]), { ziel: FG, grenze: "Mit beiden Adressen öffnet die Karte dir den Weg." });
        const e = da[0]; return satz(H.length === 1 ? `Von ${txt(e.u.name)} nach ${x.f.baustelle} sind es ${kmWort(e.s.km)}, ${minuten(e.s.km)}.` : `Am nächsten an ${x.f.baustelle} liegt ${txt(e.u.name)}: ${kmWort(e.s.km)}, ${minuten(e.s.km)}.`, H.length === 1 ? [] : l.filter((o) => o !== e).map((o) => ({ text: `${txt(o.u.name)}: ${o.s ? kmWort(o.s.km) : "Strecke noch nicht berechnet"}`, ziel: UK })), { ziel: FG, grenze: `${e.s.wie[0].toUpperCase()}${e.s.wie.slice(1)}. Die Zeit ist mit ${SUCHE_KMH} km in der Stunde gerechnet, ohne Stau.` });
      }
      if (w === "fahrerfrei") {
        const t = x.f.zeit.genannt === "tag" ? x.f.zeit.tag : plusTage(x.heute, 1); if (!x.q.fuhrpark || !x.q.fuhrpark.fuehrerscheine) return nichtGelesen("Fahrer", "Die Führerscheine konnten gerade nicht gelesen werden.", FG);
        const S = x.q.fuhrpark.fuehrerscheine, gilt = (m) => !["fehlt", "abgelaufen"].includes(fuehrerscheinStatus(S[m.id], x.jetzt).status), faehrt = am(t), E = eingeplant(t), M = aktive(x), finde = (e) => M.find((m) => (txt(e.maId) ? txt(m.id) === txt(e.maId) : gleicherName(m.name, e.name)));
        const l = E.map((e) => ({ e, m: finde(e) })).filter((o) => o.m && !faehrt.some((f) => (txt(f.fahrerId) ? txt(f.fahrerId) === txt(o.m.id) : gleicherName(f.fahrerName, o.m.name)))), darf = l.filter((o) => gilt(o.m)), ohne = l.filter((o) => !gilt(o.m));
        if (!E.length) return satz(`${tagWort(t)}: Es ist niemand eingeplant${x.f.baustelle ? ` auf ${x.f.baustelle}` : ""}.`, M.filter(gilt).slice(0, 10).map((m) => ({ text: `${m.name}: Führerschein gültig, nicht eingeplant` })), { ziel: FG });
        return satz(`${tagWort(t)}: ${darf.length ? `${zahlWort(darf.length, "eingeplante Person kann", "eingeplante Personen können")} noch fahren` : "Von den eingeplanten Personen kann niemand mehr fahren"}.`, [...darf.map((o) => ({ text: `${o.m.name}: ${txt(o.e.baustelle)}${uhr(o.e) ? `, Schicht ${uhr(o.e)}` : ""}` })), ...ohne.map((o) => ({ text: `${o.m.name}: kein gültiger Führerschein eingetragen` }))], { ziel: FG, max: 20, grenze: "Eingeplant, mit gültigem Führerschein und noch nicht als Fahrer eingetragen. Welche Klasse jemand fahren darf, prüfe ich hier nicht." });
      }
      if (w === "zusammen") {   // « Passen Alba und Cleo am Mittwoch in eine Fahrt? » : dieselbe Baustelle, dieselbe Schicht
        const T = glatt(x.f.roh || x.f.text), P = aktive(x).filter((m) => glatt(m.name).split(/[\s-]+/).some((t) => t.length > 2 && new RegExp(`\\b${t}s?\\b`).test(T)) && (!glatt(m.name).split(/[\s-]+/).every((t) => t.length <= 2))), t = x.f.zeit.genannt === "tag" ? x.f.zeit.tag : plusTage(x.heute, 1), E = schichtenIn(x, { von: t, bis: t });
        if (P.length < 2) { const m = P[0]; if (!m) return rueckfrage("Welche beiden Personen?"); const ich = E.filter((e) => (txt(e.maId) ? txt(e.maId) === txt(m.id) : gleicherName(e.name, m.name))), mit = E.filter((e) => ich.some((i) => klein(i.baustelle) === klein(e.baustelle) && i !== e) && !gleicherName(e.name, m.name)); return satz(ich.length ? `${tagWort(t)}: ${mit.length ? `${zahlWort(einmal(mit.map((e) => e.name)).length, "Person arbeitet", "Personen arbeiten")} auf derselben Baustelle wie ${m.name}` : `${m.name} ist allein auf ${txt(ich[0].baustelle)}`}.` : `${m.name} ist am ${tagWort(t)} nicht eingeplant.`, mit.map((e) => ({ text: `${txt(e.name)}: ${txt(e.baustelle)}${uhr(e) ? `, Schicht ${uhr(e)}` : ""}` })), { ziel: FG, max: 20, grenze: "Wie nah die Personen beieinander wohnen, sage ich nicht. Private Adressen nenne ich nie." }); }
        const l = P.slice(0, 4).map((m) => ({ m, e: E.find((e) => (txt(e.maId) ? txt(e.maId) === txt(m.id) : gleicherName(e.name, m.name))) })), da = l.filter((o) => o.e), gleicherOrt = da.length === l.length && new Set(da.map((o) => klein(o.e.baustelle))).size === 1, gleicheZeit = new Set(da.map((o) => txt(uhr(o.e)))).size === 1;
        return satz(`${tagWort(t)}: ${da.length < l.length ? `Nein, ${l.filter((o) => !o.e).map((o) => o.m.name).join(" und ")} ${l.length - da.length === 1 ? "ist" : "sind"} nicht eingeplant` : gleicherOrt && gleicheZeit ? `Ja, ${l.map((o) => o.m.name).join(" und ")} haben dieselbe Baustelle und dieselbe Schicht` : gleicherOrt ? `${l.map((o) => o.m.name).join(" und ")} haben dieselbe Baustelle, aber nicht dieselbe Schicht` : `Nein, ${l.map((o) => o.m.name).join(" und ")} arbeiten auf verschiedenen Baustellen`}.`, da.map((o) => ({ text: `${o.m.name}: ${txt(o.e.baustelle)}${uhr(o.e) ? `, ${uhr(o.e)}` : ""}` })), { ziel: FG });
      }
      if (!F.length) return keine();
      if (w === "doppelt") {
        const je = new Map(); for (const f of F) for (const p of leute(f)) { const k = `${f.tag}|${p.id || klein(p.n)}`; if (!je.has(k)) je.set(k, { p, l: [] }); je.get(k).l.push(f); } const d = [...je.values()].filter((e) => e.l.length > 1);
        return satz(`${z.wort}: ${d.length ? zahlWort(d.length, "Person steht", "Personen stehen") : "Niemand steht"} am selben Tag in mehreren Fahrten.`, d.map((e) => ({ text: `${e.p.n}, ${tagWort(e.l[0].tag)}: ${e.l.map((f) => `${wer(f)} nach ${nach(f)}, ${ab(f)}`).join(" und ")}`, ziel: FG })), { ziel: FG, grenze: `Geprüft: ${zahlWort(F.length, "Fahrt", "Fahrten")}.` });
      }
      if (w === "ohnetreffpunkt") { const o = F.filter((f) => !txt(f.abfahrtOrt)); return satz(`${z.wort}: ${o.length ? `Bei ${zahlWort(o.length, "Fahrt", "Fahrten")} fehlt der Treffpunkt` : "Jede Fahrt hat einen Treffpunkt"}.`, (o.length ? o : F).map((f) => ({ text: `${tagDavor(f)}${wer(f)} nach ${nach(f)}, ${ab(f)}${txt(f.abfahrtOrt) ? `, ${txt(f.abfahrtOrt)}` : ""}`, ziel: FG })), { ziel: FG, max: 20 }); }
      if (w === "treffpunkt") { return satz(F.length === 1 ? `${tagWort(F[0].tag)}, ${nach(F[0])}: Treffpunkt ${txt(F[0].abfahrtOrt) || "nicht eingetragen"}, ${ab(F[0])}.` : `${z.wort}: ${zahlWort(F.length, "Fahrt", "Fahrten")}${x.f.baustelle ? ` nach ${x.f.baustelle}` : ""}, Treffpunkt ${einmal(F.map((f) => f.abfahrtOrt)).join(" oder ") || "nicht eingetragen"}.`, F.length === 1 ? [] : F.map((f) => ({ text: `${tagDavor(f)}${wer(f)} nach ${nach(f)}, ${ab(f)}, ${txt(f.abfahrtOrt) || "Treffpunkt nicht eingetragen"}`, ziel: FG })), { ziel: FG, max: 20, grenze: "Das ist der Stand von jetzt. Wer ihn geändert hat, steht im Verlauf." }); }
      if (w === "frueheste") { const l = F.filter((f) => txt(f.abfahrtZeit)).sort((a, b) => a.tag.localeCompare(b.tag) || txt(a.abfahrtZeit).localeCompare(txt(b.abfahrtZeit))), f = l[0]; if (!f) return satz(`${z.wort}: Bei keiner Fahrt ist eine Uhrzeit eingetragen.`, F.map((o) => ({ text: `${wer(o)} nach ${nach(o)}`, ziel: FG })), { ziel: FG }); return satz(`${tagWort(f.tag)}: Als Erster fährt ${wer(f)} um ${ab(f)} nach ${nach(f)}.`, l.slice(1).map((o) => ({ text: `${tagDavor(o)}${ab(o)}: ${wer(o)} nach ${nach(o)}`, ziel: FG })), { ziel: FG, max: 10 }); }
      if (w === "einer") { const l = F.filter((f) => leute(f).length === 1); return satz(`${z.wort}: ${l.length ? `In ${zahlWort(l.length, "Auto", "Autos")} sitzt nur eine Person` : "In keinem Auto sitzt nur eine Person"}.`, l.map((f) => ({ text: `${tagDavor(f)}${wer(f)} nach ${nach(f)}, ${ab(f)}`, ziel: FG })), { ziel: FG, max: 20, grenze: `Geprüft: ${zahlWort(F.length, "Fahrt", "Fahrten")}.` }); }
      if (w === "zusammenlegen") {
        const je = new Map(); for (const f of F) { const k = `${f.tag}|${klein(nach(f))}`; if (!je.has(k)) je.set(k, []); je.get(k).push(f); } const g = [...je.values()].filter((l) => l.length > 1).map((l) => ({ l, frei: l.map((f) => (f.plaetze == null || f.plaetze === "" ? null : freiePlaetze(f))) })), geht = g.filter(({ l, frei }) => l.some((f, i) => l.some((o, j) => i !== j && frei[j] != null && frei[j] >= leute(f).length)));
        return satz(`${z.wort}: ${geht.length ? `Bei ${zahlWort(geht.length, "Baustelle", "Baustellen")} ${geht.length === 1 ? "könnte" : "könnten"} ein Auto wegbleiben` : g.length ? "Zur selben Baustelle fahren mehrere Autos, aber keines hat genug Platz für ein anderes" : "Zu keiner Baustelle fahren zwei Autos"}.`, (geht.length ? geht : g).map(({ l, frei }) => ({ text: `${tagWort(l[0].tag)}, ${nach(l[0])}: ${l.map((f, i) => `${wer(f)} mit ${zahlWort(leute(f).length, "Person", "Personen")}${frei[i] == null ? "" : `, ${zahlWort(Math.max(0, frei[i]), "Platz", "Plätze")} frei`}`).join(" · ")}`, ziel: FG })), { ziel: FG, grenze: "Ob die Abfahrtszeiten zusammenpassen, entscheidest du." });
      }
      if (w === "anzahl") { const je = tage.map((t) => ({ t, l: F.filter((f) => f.tag === t) })).filter((e) => e.l.length); return satz(`${z.wort}: ${zahlWort(F.length, "Auto fährt", "Autos fahren")}${x.f.baustelle ? ` nach ${x.f.baustelle}` : ""}${je.length > 1 ? `, an ${je.length} Tagen` : ""}.`, je.map((e) => ({ text: `${tagWort(e.t)}: ${zahlWort(e.l.length, "Auto", "Autos")}, ${e.l.map(wer).join(", ")}`, ziel: FG })), { ziel: FG, max: 14, grenze: "Gezählt sind eingetragene Fahrten." }); }
      const krumm = F.map((f) => ({ f, p: probleme(x, f) })).filter((e) => e.p.length);   // bestätigt heißt nicht in Ordnung : TÜV, Fahrer und Mitfahrer wie auf der Karte
      if (krumm.length && !/bestätig|bescheid|zugesagt|gelesen/iu.test(txt(x.f.roh || x.f.text))) return satz(`${z.wort}: ${krumm.length} von ${zahlWort(F.length, "Fahrt", "Fahrten")} ${krumm.length === 1 ? "hat" : "haben"} ein Problem.`, krumm.map(({ f, p }) => ({ text: `${tagDavor(f)}${wer(f)} nach ${nach(f)}, ${ab(f)}: ${p.join(", ")}`, ziel: FG })), { ziel: FG });
      const G = x.q.fahrtListe.gemeinschaften.filter((f) => f && tage.includes(f.datum) && istOrt(x, f.baustelle) && !["Beendet", "Storniert"].includes(f.status)), ja = G.filter((f) => f.status === "Bestätigt"), offen = G.filter((f) => !ja.includes(f));   // « Haben alle Bescheid gesagt? »
      if (!G.length) return satz(`${z.wort}: ${zahlWort(F.length, "Fahrt ist", "Fahrten sind")} von Hand eingetragen. Dafür gibt es keine Bestätigung.`, F.map((f) => ({ text: `${tagDavor(f)}${wer(f)} nach ${nach(f)}`, ziel: FG })), { ziel: FG });
      return satz(`${z.wort}: ${offen.length ? `${ja.length} von ${zahlWort(G.length, "Fahrt", "Fahrten")} ${ja.length === 1 ? "ist" : "sind"} bestätigt` : G.length === 1 ? "Ja, die Fahrt ist bestätigt" : `Ja, alle ${G.length} Fahrten sind bestätigt`}.`, [...offen, ...ja].map((f) => ({ text: `${eins ? "" : `${tagWort(f.datum)}: `}${txt(f.fahrer && f.fahrer.name) || "Fahrer offen"} nach ${txt(f.baustelle)}: ${f.status}`, ziel: FG })), { ziel: FG, max: 20 });
    },
  },
};
