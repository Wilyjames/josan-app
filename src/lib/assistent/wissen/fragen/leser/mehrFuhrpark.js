// JOSAN · Zwanzig weitere Fragen für den FUHRPARK (S1-FRAGEN, 24.12.2026) : Übergaben, Versicherung, Reparaturen, Bußgelder, Sitze, Verbrauch. Die Regeln sind die der Fuhrpark-Bildschirme.
import { sitzplaetze } from "../../../../../modules/fahrgemeinschaft/sitze.js";
import { wagen, fzName } from "./fuhrpark.js";
import { leerImFeld, satz, zahlWort, zahl, zeitraum, inZeit, istPerson, nameVon, datum, tagVon, zeitpunkt, txt, liste, lebt, euro, rueckfrage } from "../werkzeug.js";

const F = ["fuhrpark"], eins = (x, alle) => (x.f.fahrzeug && alle.length === 1 ? alle[0] : null), kein = (ziel) => satz("Im Fuhrpark ist kein Fahrzeug angelegt.", [], { ziel });
/** Das ganze Jahr, wenn keine Zeit gesagt ist : eine Reparatur im Monat ist selten. */
const imJahr = (x) => (x.f.zeit.genannt ? zeitraum(x.f) : { von: `${x.heute.slice(0, 4)}-01-01`, bis: `${x.heute.slice(0, 4)}-12-31`, wort: `Im Jahr ${x.heute.slice(0, 4)}` });

export const MEHR_FUHRPARK = {
  "fz-f11": {
    titel: "Übergaben", quelle: "Fuhrpark (Übergabe-Protokolle)", ansicht: "fzprotokoll", braucht: [...F, "stammdaten"],
    leser(x) {
      const ziel = { view: "fzprotokoll" }, alle = wagen(x), je = new Map(alle.map((v) => [v.id, v])), v = eins(x, alle), z = x.f.zeit.genannt ? zeitraum(x.f) : null; if (!alle.length) return kein(ziel);
      const am = (p) => txt(p.zeitpunkt || p.ts || p.createdAt), wer = (p) => txt(p.maName) || nameVon(x, p.maId), art = (p) => (p.art === "rueckgabe" ? "zurückgegeben von" : "übernommen von");
      const P = liste(x.q.fuhrpark.protokolle).filter((p) => lebt(p) && je.has(p.fahrzeugId) && am(p) && istPerson(x, wer(p), p.maId) && (!z || inZeit(tagVon(am(p)), z))).sort((a, b) => am(b).localeCompare(am(a)));
      const zeile = (p) => `${art(p)} ${wer(p)} am ${zeitpunkt(am(p))}`;
      if (!P.length) return satz(`${v ? `${fzName(v)}: ` : ""}${z ? `${z.wort}: ` : ""}Es ist keine Übergabe eingetragen.`, [], { ziel, grenze: "Gezählt sind die Übergabe-Protokolle im Fuhrpark." });
      return satz(`${fzName(je.get(P[0].fahrzeugId))}: zuletzt ${zeile(P[0])}.`, P.slice(1).map((p) => ({ text: `${v ? "" : `${fzName(je.get(p.fahrzeugId))}: `}${zeile(p)}`, ziel })), { ziel, max: 12 });
    },
  },
  "fz-f12": {
    titel: "Versicherung der Fahrzeuge", quelle: "Fuhrpark (Versicherungen)", ansicht: "fzversicherung", braucht: F,
    leser(x) {
      const ziel = { view: "fzversicherung" }, alle = wagen(x).filter((v) => x.f.fahrzeug || v.status !== "stillgelegt"), v = eins(x, alle); if (!alle.length) return kein(ziel);
      const V = liste(x.q.fuhrpark.versicherungen), aktiv = (s) => !/gekünd|beendet|inaktiv|abgelaufen/i.test(txt(s.status)) && (!txt(s.bis) || txt(s.bis).slice(0, 10) >= x.heute) && (!txt(s.von) || txt(s.von).slice(0, 10) <= x.heute);
      const je = alle.map((f) => { const da = V.filter((s) => s && s.fahrzeugId === f.id), gut = da.filter(aktiv).sort((a, b) => (txt(b.bis) || "9999").localeCompare(txt(a.bis) || "9999"))[0], alt = da.filter((s) => txt(s.bis) && txt(s.bis).slice(0, 10) < x.heute).sort((a, b) => txt(b.bis).localeCompare(txt(a.bis)))[0]; return { f, gut, alt }; });
      const wort = (e) => (e.gut ? `versichert${txt(e.gut.bis) ? ` bis ${datum(e.gut.bis)}` : ", ohne Enddatum"}` : e.alt ? `am ${datum(e.alt.bis)} abgelaufen` : "keine Versicherung eingetragen"), grenze = "Das zeigt, was im Fuhrpark eingetragen ist. Ob der Versicherer das Fahrzeug führt, steht auf der Police.";
      if (v) return satz(`${fzName(v)}: ${wort(je[0])}.`, [], { ziel, grenze });
      const ohne = je.filter((e) => !e.gut);
      return satz(ohne.length ? `Bei ${ohne.length} von ${zahlWort(alle.length, "Fahrzeug", "Fahrzeugen")} ist keine gültige Versicherung eingetragen.` : `Für alle ${alle.length} Fahrzeuge ist eine Versicherung eingetragen.`, [...ohne, ...je.filter((e) => e.gut)].map((e) => ({ text: `${fzName(e.f)}: ${wort(e)}`, ziel })), { ziel, max: 20, grenze });
    },
  },
  "fz-f13": {   // ein Ereignis, das schon als Kfz-Kosten gebucht ist, zählt einmal (effizienz.js, AUD-D10-308)
    titel: "Reparaturen", quelle: "Fuhrpark (Kfz-Kosten und Ereignisse)", ansicht: "fzkosten", braucht: F,
    leser(x) {
      const ziel = { view: "fzkosten" }, z = imJahr(x), alle = wagen(x), je = new Map(alle.map((v) => [v.id, v])), q = x.q.fuhrpark, gebucht = new Set(liste(q.kfzKosten).map((k) => k.ereignisId).filter(Boolean)); if (!alle.length) return kein(ziel);
      const l = [...liste(q.kfzKosten).filter((k) => lebt(k) && k.art === "reparatur").map((k) => ({ id: k.fahrzeugId, d: k.datum, n: +k.betrag || 0, w: "Reparatur" })), ...liste(q.ereignisse).filter((e) => lebt(e) && ["panne", "unfall", "wartung"].includes(e.typ) && !gebucht.has(e.id)).map((e) => ({ id: e.fahrzeugId, d: e.datum, n: +e.kosten || 0, w: { panne: "Panne", unfall: "Unfall", wartung: "Wartung" }[e.typ] }))]
        .filter((e) => je.has(e.id) && inZeit(e.d, z)).sort((a, b) => txt(b.d).localeCompare(txt(a.d))), mit = l.filter((e) => e.n > 0), ohne = l.length - mit.length, wer = x.f.fahrzeug && alle.length === 1 ? ` für ${fzName(alle[0])}` : "";
      const grenze = `${ohne ? `Bei ${zahlWort(ohne, "Eintrag", "Einträgen")} ist noch kein Betrag eingetragen. ` : ""}Gezählt sind Reparatur, Panne, Unfall und Wartung.`;
      if (!l.length) return satz(`${z.wort}: Es ist keine Reparatur${wer} eingetragen.`, [], { ziel });
      if (!mit.length) return satz(`${z.wort}: Bei den Reparaturen${wer} ist noch kein Betrag eingetragen.`, l.map((e) => ({ text: `${fzName(je.get(e.id))}: ${e.w}, ${datum(e.d)}`, ziel })), { ziel });
      return satz(`${z.wort}: ${euro(mit.reduce((s, e) => s + e.n, 0))} für Reparaturen${wer}, bei ${zahlWort(mit.length, "Eintrag", "Einträgen")}.`, mit.map((e) => ({ text: `${fzName(je.get(e.id))}: ${euro(e.n)}, ${e.w}, ${datum(e.d)}`, ziel })), { ziel, max: 15, grenze });
    },
  },
  "fz-f14": {   // das Auto, der Tag, der Betrag ; wer gefahren ist, bestätigt der Fuhrpark im Ereignis, Josan rät keinen Namen
    titel: "Bußgelder", quelle: "Fuhrpark (Ereignisse)", ansicht: "fzereignis", braucht: F,
    leser(x) {
      const ziel = { view: "fzereignis" }, z = imJahr(x), je = new Map(wagen(x).map((v) => [v.id, v])), l = liste(x.q.fuhrpark.ereignisse).filter((e) => lebt(e) && e.typ === "bussgeld" && (je.has(e.fahrzeugId) || !x.f.fahrzeug) && inZeit(e.datum, z)).sort((a, b) => txt(b.datum).localeCompare(txt(a.datum))), summe = l.reduce((s, e) => s + (+e.kosten || 0), 0);
      const grenze = "Wer gefahren ist, steht im Ereignis im Fuhrpark. Ich nenne hier keinen Namen.";
      return satz(`${z.wort}: ${l.length ? `${zahlWort(l.length, "Bußgeld ist", "Bußgelder sind")} eingetragen${summe ? `, zusammen ${euro(summe)}` : ""}` : "Es ist kein Bußgeld eingetragen"}.`, l.map((e) => ({ text: `${je.has(e.fahrzeugId) ? fzName(je.get(e.fahrzeugId)) : "Gelöschtes Fahrzeug"}: ${datum(e.datum)}${+e.kosten ? `, ${euro(+e.kosten)}` : ", noch ohne Betrag"}`, ziel })), { ziel, max: 15, ...(l.length ? { grenze } : {}) });
    },
  },
  "fz-f15": {
    titel: "Sitze und Verbrauch", quelle: "Fuhrpark (Fahrzeuge)", ansicht: "fzliste", braucht: F,
    leser(x) {
      const ziel = { view: "fzliste" }, alle = wagen(x).filter((v) => x.f.fahrzeug || v.status !== "stillgelegt"), v = eins(x, alle); if (!alle.length) return kein(ziel);
      if (/^(?:⇢\S+\s+)?antrieb/i.test(x.f.text)) return satz("Ob ein Fahrzeug Benzin oder Diesel tankt, steht nicht in der App.", [], { ziel, grenze: "Du kannst es am Fahrzeug als Notiz eintragen lassen." });
      if (/verbrauch|braucht|brauchen|schluck|frisst|zieht/i.test(x.f.text)) {
        const l = (f) => `${zahl(+f.verbrauch, 1)} Liter auf 100 Kilometer`, da = alle.filter((f) => +f.verbrauch > 0).sort((a, b) => (x.f.wenig ? a.verbrauch - b.verbrauch : b.verbrauch - a.verbrauch)), ohne = alle.length - da.length, grenze = `Das ist der eingetragene Verbrauch, nicht gemessen.${ohne && !v ? ` Bei ${zahlWort(ohne, "Fahrzeug", "Fahrzeugen")} fehlt er.` : ""}`;
        if (v) return satz(da.length ? `${fzName(v)}: ${l(v)}.` : `${fzName(v)}: Es ist kein Verbrauch eingetragen.`, [], { ziel, ...(da.length ? { grenze } : {}) });
        if (!da.length) return leerImFeld("Der Verbrauch ist bei keinem Fahrzeug eingetragen.", ziel);
        const G = /(über|mehr als|ab|unter|weniger als)\s+(\d+(?:[.,]\d+)?)\s*(?:l\b|liter|auf)/iu.exec(txt(x.f.roh) || txt(x.f.text));   // Z1 25.12 : « mehr als 12 Liter auf 100 » : nur die über der Grenze
        if (G) { const n = Number(G[2].replace(",", ".")), drunter = /unter|weniger/iu.test(G[1]), hier = da.filter((f) => (drunter ? +f.verbrauch < n : /^ab$/iu.test(G[1]) ? +f.verbrauch >= n : +f.verbrauch > n)), wort = `${drunter ? "weniger als" : /^ab$/iu.test(G[1]) ? "mindestens" : "mehr als"} ${zahl(n, 1)} Liter auf 100 Kilometer`; return satz(hier.length ? `${zahlWort(hier.length, "Fahrzeug braucht", "Fahrzeuge brauchen")} ${wort}.` : `Kein Fahrzeug braucht ${wort}. Am meisten braucht ${fzName(da[0])}, ${l(da[0])}.`, hier.map((f) => ({ text: `${fzName(f)}: ${l(f)}`, ziel })), { ziel, max: 20, grenze }); }
        return satz(`Am ${x.f.wenig ? "wenigsten" : "meisten"} braucht ${fzName(da[0])}, ${l(da[0])}.`, da.slice(1).map((f) => ({ text: `${fzName(f)}: ${l(f)}`, ziel })), { ziel, max: 20, grenze });
      }
      const s = (f) => (+f.sitze > 0 ? `${zahlWort(Math.floor(+f.sitze), "Platz", "Plätze")} für Mitfahrer` : `keine Sitze eingetragen, gerechnet wird mit ${sitzplaetze(f)} Plätzen für Mitfahrer`);
      if (v) return satz(`${fzName(v)}: ${s(v)}.`, [], { ziel, grenze: "Der Fahrer ist nicht mitgezählt." });
      return x.f.unbekannt ? rueckfrage("Welches Fahrzeug meinst du?", alle.map(fzName)) : satz(`${zahlWort(alle.length, "Fahrzeug", "Fahrzeuge")}, zusammen ${alle.reduce((n, f) => n + sitzplaetze(f), 0)} Plätze für Mitfahrer.`, alle.map((f) => ({ text: `${fzName(f)}: ${s(f)}`, ziel })), { ziel, max: 20, grenze: "Der Fahrer ist nicht mitgezählt." });
    },
  },
};
