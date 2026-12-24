// JOSAN · Zwanzig weitere Fragen für die QUALITÄT (S1-FRAGEN, 24.12.2026). Was ein Profil sieht, sagt nkSichtbarFuer ; wer nur Eigenes sieht, hört es (qualitaet.js#eigene). PUR.
import { satz, zahlWort, zeitraum, inZeit, datum, txt, tagVon } from "../werkzeug.js";
import { nkSichtbarFuer, nkSichtbareMassnahmen, NK_ART_WORT } from "../../../../audit/nichtkonformitaeten.js";
import { eigene, ungelesen } from "./qualitaet.js";

const ABW = { view: "abweichungen" }, klein = (s) => txt(s).toLowerCase();
const wo = (n) => txt(n.ziel && n.ziel.bezeichnung), name = (n) => txt(n.titel) || "Ohne Titel";
/** Das Register dieses Profils, offen und abgeschlossen, auf die Baustelle der Frage verengt ; null : nicht gelesen. */
const register = (x) => (Array.isArray(x.welt.abweichungen) ? nkSichtbarFuer(x.welt.abweichungen, { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }).filter((n) => !x.f.baustelle || klein(wo(n)) === klein(x.f.baustelle)) : null);
const herkunft = (n) => txt(n.herkunft && typeof n.herkunft === "object" ? n.herkunft.art : n.herkunft);
const ortWort = (x) => (x.f.baustelle ? ` auf ${x.f.baustelle}` : ""), alt = (x, iso) => Math.max(0, Math.round((Date.parse(x.heute) - Date.parse(iso)) / 864e5));

export const MEHR_QUALITAET = {
  "qm-f14": {
    titel: "Neue und älteste Abweichungen", quelle: "Register der Abweichungen (Tag der Erfassung)",
    leser(x) {
      const R = register(x); if (!R) return ungelesen("Neue und älteste Abweichungen");
      const am = (n) => (n.erfasstAm ? tagVon(n.erfasstAm) : ""), zeile = (n) => ({ text: `${name(n)}: ${[wo(n), am(n) ? `erfasst am ${datum(am(n))}` : "ohne Datum", n.abschluss ? "abgeschlossen" : "offen"].filter(Boolean).join(", ")}`, ziel: ABW });
      if (/^älteste\b/.test(txt(x.f.text))) {
        const auf = R.filter((n) => !n.abschluss), l = auf.filter(am).sort((a, b) => am(a).localeCompare(am(b))), ohne = auf.length - l.length; if (!auf.length) return satz(`Es ist keine Abweichung offen${ortWort(x)}.`, [], { ziel: ABW });
        if (!l.length) return satz(`${zahlWort(ohne, "Abweichung ist", "Abweichungen sind")} offen${ortWort(x)}, der Tag der Erfassung fehlt.`, auf.map(zeile), { ziel: ABW, grenze: "Ohne diesen Tag kann ich nicht sagen, welche am ältesten ist." });
        const t = alt(x, am(l[0])); return satz(`Am ältesten ist „${name(l[0])}“${wo(l[0]) ? ` auf ${wo(l[0])}` : ""}, offen seit ${t ? zahlWort(t, "Tag", "Tagen") : "heute"}.`, l.map(zeile), { ziel: ABW, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "offenen Abweichung", "offenen Abweichungen")} fehlt der Tag der Erfassung.` } : {}) });
      }
      const z = zeitraum(x.f), l = R.filter((n) => inZeit(am(n), z)).sort((a, b) => am(b).localeCompare(am(a))), zu = l.filter((n) => n.abschluss).length;
      return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "neue Abweichung ist", "neue Abweichungen sind") : "Keine neue Abweichung ist"} erfasst${ortWort(x)}${zu ? `, ${zu} davon schon abgeschlossen` : ""}.`, l.map(zeile), { ziel: ABW });
    },
  },
  "qm-f12": {
    titel: "Offene Maßnahmen und wer sie macht", quelle: "Register der Abweichungen (Maßnahmen)",
    leser(x) {
      const R = register(x); if (!R) return ungelesen("Offene Maßnahmen");
      const l = R.filter((n) => !n.abschluss).flatMap((n) => nkSichtbareMassnahmen(n).filter((m) => !m.gemeldetAm).map((m) => ({ n, m }))).filter(({ m }) => !x.f.person || klein(m.verantwortlich) === klein(x.f.person)).sort((a, b) => (txt(a.m.frist) || "9").localeCompare(txt(b.m.frist) || "9"));
      const ohne = l.filter(({ m }) => !txt(m.verantwortlich)).length, wer = new Set(l.map(({ m }) => klein(m.verantwortlich)).filter(Boolean)).size;
      if (!l.length) return satz(x.f.person ? `${x.f.person} hat keine offene Maßnahme${ortWort(x)}.` : `Keine Maßnahme ist offen${ortWort(x)}.`, [], { ziel: ABW, grenze: "Gezählt sind Maßnahmen, die noch nicht als erledigt gemeldet sind." });
      return satz(`${zahlWort(l.length, "Maßnahme ist", "Maßnahmen sind")} offen${ortWort(x)}${x.f.person ? ` bei ${x.f.person}` : wer ? `, verteilt auf ${zahlWort(wer, "Person", "Personen")}` : ""}${ohne ? `, bei ${ohne} ist niemand benannt` : ""}.`,
        l.map(({ n, m }) => ({ text: `${txt(m.verantwortlich) || "Niemand benannt"}: ${txt(m.text) || NK_ART_WORT[m.art] || "Maßnahme"}, zu „${name(n)}“${wo(n) ? ` (${wo(n)})` : ""}${datum(m.frist) ? `, Frist ${datum(m.frist)}${txt(m.frist).slice(0, 10) < x.heute ? ", überfällig" : ""}` : ", ohne Frist"}`, ziel: ABW })), { ziel: ABW, max: 20 });
    },
  },
  "qm-f13": {
    titel: "Abweichungen aus einem Audit", quelle: "Register der Abweichungen (Herkunft: Audit)",
    leser(x) {
      const R = register(x); if (!R) return ungelesen("Abweichungen aus einem Audit");
      const l = R.filter((n) => herkunft(n) === "audit").sort((a, b) => txt(b.erfasstAm).localeCompare(txt(a.erfasstAm))), offen = l.filter((n) => !n.abschluss).length;
      return satz(l.length ? `${zahlWort(l.length, "Abweichung kommt", "Abweichungen kommen")} aus einem Audit, ${offen ? `${offen} davon ${offen === 1 ? "ist" : "sind"} noch offen` : "alle sind abgeschlossen"}.` : `Im Register steht keine Abweichung aus einem Audit${ortWort(x)}.`,
        l.map((n) => ({ text: `${name(n)}: ${[wo(n), datum(tagVon(n.erfasstAm)) ? `erfasst am ${datum(tagVon(n.erfasstAm))}` : "", n.abschluss ? "abgeschlossen" : "offen"].filter(Boolean).join(", ")}`, ziel: ABW })), { ziel: ABW, grenze: "Den Bericht des Prüfers selbst führt die App nicht. Was ein Prüfer heute finden würde, sage ich dir mit „Sind wir bereit für das Audit?“." });
    },
  },
};
for (const id of Object.keys(MEHR_QUALITAET)) { const L = MEHR_QUALITAET[id], lesen = L.leser; L.leser = (x) => eigene(x, lesen.call(L, x), id); }
