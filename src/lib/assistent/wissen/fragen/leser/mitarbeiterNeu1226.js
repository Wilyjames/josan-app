// WILY · FÜNF ANTWORTEN, DIE FEHLTEN (MA-3, 26.12.2026, Ordre von COORD) : bin ich eingecheckt, wann hatte ich zuletzt frei, was wurde aus meiner Meldung, ist mein Unfall eingetragen ;
// und für den Teamleiter die wirklichen Stunden seines Teams an einem Tag. Nur die eigenen Zeilen (fragen-quellen/mitarbeiter.js) ; was die App nicht weiss, sagt die Antwort. PUR.
import { satz, zahlWort, datum, tagWort, plusTage, txt, liste, wochenIn, ohnePlan, stunden, zeitraum, schichtenIn, uhr } from "../werkzeug.js";
import { amTag, nochNicht, ohneAkte, schicht, zielTag } from "./mitarbeiter.js";
import { tagesStand, anwesenZeile } from "../../../../../modules/maHeute/tagesStand.js";
import { checkinRef } from "../../../../../modules/antraege/logic.js";
import { teamAm, derselbe, TEAM_IST } from "./team1225.js";

const HEUTE = { tab: "heute" }, PLAN = { tab: "plan" }, TEAM = { tab: "chat" }, ZEITEN = { view: "monat" };
const um = (ts) => { const d = ts ? new Date(ts) : null; return d && !Number.isNaN(d.getTime()) ? new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d) : ""; };
const STAND = { beantragt: "ist angekommen und wartet auf Antwort", kollege: "ist angekommen und wartet auf Antwort", pruefung: "wird geprüft", in_pruefung: "wird geprüft", rueckfrage: "ist gelesen, das Büro hat eine Frage an dich", genehmigt: "ist erledigt", angenommen: "ist erledigt", abgelehnt: "ist abgelehnt", entfallen: "ist zurückgezogen", zurueckgezogen: "ist zurückgezogen", umgesetzt: "ist erledigt" };

export const MITARBEITER_NEU = {
  "ma-f44": {
    titel: "Mein Check-in", quelle: "Meine Meldung „Vor Ort“", braucht: ["plan", "maVorOrt"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, HEUTE); if (zu) return zu;
      const V = x.q.maVorOrt, gestern = plusTage(x.heute, -1), alle = amTag(x, { von: gestern, bis: x.heute }), laeuft = new Set(nochNicht(x).map((e) => `${e.iso}|${e.id}|${e.block}`));
      const heute = alle.filter((e) => e.iso === x.heute || laeuft.has(`${e.iso}|${e.id}|${e.block}`)); if (!wochenIn(x, { von: x.heute, bis: x.heute }).length) return ohnePlan(x, this.titel, null, PLAN);
      if (!heute.length) return satz("Heute steht keine Schicht von dir im Plan. Darum gibt es auch keinen Check-in.", [], { ziel: HEUTE });
      const stand = (e) => { const id = txt(x.person.maId), ref = checkinRef(e.week || { tag: e.weekTag }, e, id); return tagesStand({ anw: anwesenZeile(V.anwesen, { id: e.id, name: txt(x.person.name), maId: id }), checkin: liste(V.checkins).find((c) => c.zuweisungRef === ref) || null }); };
      const l = heute.map((e) => ({ e, s: stand(e) })), wort = ({ s }) => { const z = s && um(s.ts), t = z ? ` seit ${z} Uhr` : ""; return !s ? "noch nicht eingecheckt" : s.st === "vorort" ? `Vor Ort${t}` : s.st === "unterwegs" ? `unterwegs${t}, noch nicht vor Ort` : `Feierabend${z ? ` um ${z} Uhr` : ""}`; };
      const n = l.find((y) => y.s && y.s.st === "vorort") || l.find((y) => y.s) || l[0], ort = txt(n.e.baustelle) || "deine Schicht";
      const kopf = !n.s ? `Nein, für ${ort} bist du noch nicht eingecheckt.` : n.s.st === "vorort" ? `Ja, du bist eingecheckt: ${ort}, ${wort(n)}.` : n.s.st === "unterwegs" ? `Noch nicht. Gemeldet ist: ${wort(n)}.` : `Ja, und du bist schon ausgecheckt: ${ort}, ${wort(n)}.`;
      return satz(kopf, l.filter((y) => y !== n).map((y) => ({ text: `${schicht(y.e)}: ${wort(y)}`, ziel: zielTag(y.e) })), { ziel: HEUTE, ...(n.s ? {} : { grenze: "Bist du da, tippe auf „Ich bin vor Ort“. Ohne Netz bleibt die Meldung auf deinem Handy, bis du wieder Netz hast." }) });
    },
  },
  "ma-f45": {
    titel: "Mein letzter freier Tag", quelle: "Mein Wochenplan", braucht: ["plan"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu; if (!wochenIn(x, { von: x.heute, bis: x.heute }).length) return ohnePlan(x, this.titel, null, PLAN);
      const s = txt(x.f.roh || x.f.text).toLowerCase(), nur = /sonn\s?tag|sonnta/u.test(s) ? 0 : /samstag|sonnabend/u.test(s) ? 6 : null, wochenende = /wochen\s?ende/u.test(s), stueck = /am stück|in folge|hinter\s?einander|serie|durch|unter ?brechung|ohne (?:pause|frei)/u.test(s) && !/letzte\S*\s+frei|zuletzt/u.test(s);
      const belegt = new Set(amTag(x, { von: plusTage(x.heute, -400), bis: x.heute }).map((e) => e.iso)), tag = (iso) => new Date(`${iso}T12:00:00`).getDay(), da = (iso) => !!wochenIn(x, { von: iso, bis: iso }).length, frei = (iso) => !belegt.has(iso);
      let serie = 0, t = belegt.has(x.heute) ? x.heute : plusTage(x.heute, -1); while (da(t) && !frei(t)) { serie += 1; t = plusTage(t, -1); } const ende = !da(t), n = zahlWort(serie, "Tag", "Tage");
      const grenze = "Frei heißt hier: keine Schicht im Plan. Gelesen sind nur die geladenen Wochen.";
      if (stueck) return satz(!serie ? `Gerade arbeitest du nicht am Stück. ${frei(x.heute) ? "Heute hast du frei." : ""}`.trim() : ende ? `Du arbeitest seit mindestens ${serie === 1 ? "1 Tag" : `${serie} Tagen`} am Stück. Weiter zurück ist der Plan nicht geladen.` : `Du arbeitest ${n} am Stück${belegt.has(x.heute) ? ", heute mitgezählt" : ", bis gestern"}.`, ende || !serie ? [] : [{ text: `Davor frei: ${tagWort(t)}`, ziel: PLAN }], { ziel: PLAN, grenze: serie > 6 ? "Das ist lange. Sag der Einsatzleitung Bescheid, wenn du eine Pause brauchst." : grenze });
      for (let i = 1; i <= 400; i += 1) { const d = plusTage(x.heute, -i); if (!da(d)) break; if (wochenende ? tag(d) === 0 && frei(d) && da(plusTage(d, -1)) && frei(plusTage(d, -1)) : (nur == null || tag(d) === nur) && frei(d))
        return satz(wochenende ? `Dein letztes freies Wochenende war am ${datum(plusTage(d, -1))} und ${datum(d)}.` : `Zuletzt hattest du ${i === 1 ? "gestern" : `am ${tagWort(d)}`} frei.`, [...(serie > 1 && !ende ? [{ text: `Seitdem arbeitest du ${n} am Stück`, ziel: PLAN }] : [])], { ziel: PLAN, grenze }); }
      return satz(`In den geladenen Wochen finde ich ${wochenende ? "kein freies Wochenende" : nur === 0 ? "keinen freien Sonntag" : nur === 6 ? "keinen freien Samstag" : "keinen freien Tag"} vor heute.`, [], { ziel: PLAN, grenze: "Weiter zurück ist der Plan hier nicht geladen. Das Büro kann dort nachsehen." });
    },
  },
  "ma-f46": {
    titel: "Meine Meldungen", quelle: "Meine Anliegen an das Büro", braucht: ["maMeldungen"],
    leser(x) {
      const l = [...liste(x.q.maMeldungen)].sort((a, b) => txt(b.am).localeCompare(txt(a.am))), wort = (a) => STAND[a.status] || "ist angekommen und wartet auf Antwort", was = (a) => `${datum(a.am) ? `vom ${datum(a.am)}` : "ohne Datum"}${a.text ? `, „${a.text.length > 70 ? `${a.text.slice(0, 67)}…` : a.text}“` : ""}`;
      const grenze = "Nachrichten im Chat zählen hier nicht. Die Antwort darauf steht im Chat.";
      if (!l.length) return satz("Von dir ist kein Anliegen eingetragen. Hast du im Chat geschrieben, steht die Antwort dort.", [], { ziel: TEAM });
      const [a] = l; return satz(`Deine letzte Meldung (${was(a)}) ${wort(a)}.`, [...(a.antwort ? [{ text: `Antwort vom Büro: ${a.antwort}`, ziel: TEAM }] : []), ...l.slice(1, 6).map((y) => ({ text: `Meldung ${was(y)}: ${wort(y).replace(/^ist /u, "")}`, ziel: TEAM }))], { ziel: TEAM, grenze });
    },
  },
  "ma-f47": {
    titel: "Mein Unfall", quelle: "Meine Unfallmeldungen", braucht: ["maUnfaelle"],
    leser(x) {
      const { liste: roh, wartet } = x.q.maUnfaelle, l = [...liste(roh)].sort((a, b) => txt(b.am).localeCompare(txt(a.am))), was = (a) => `${datum(a.am) ? `vom ${datum(a.am)}` : "ohne Datum"}${a.baustelle ? `, ${a.baustelle}` : ""}`;
      const bg = (a) => (a.bg === "erstattet" ? `der Berufsgenossenschaft gemeldet${datum(a.bgAm) ? ` am ${datum(a.bgAm)}` : ""}` : a.bg === "nicht_noetig" ? "eine Meldung an die Berufsgenossenschaft ist nicht nötig" : "eine Meldung an die Berufsgenossenschaft ist noch nicht eingetragen");
      const w = wartet ? [{ text: `${zahlWort(wartet, "Unfallmeldung ist", "Unfallmeldungen sind")} noch auf deinem Handy und noch nicht gesendet`, ziel: TEAM }] : [];
      if (!l.length) return satz(wartet ? "Dein Unfall ist noch auf deinem Handy. Er wird gesendet, sobald du Netz hast." : "Von dir ist kein Unfall eingetragen.", [], { ziel: TEAM, grenze: wartet ? "" : "War es ein Arbeitsunfall? Dann melde ihn jetzt. Sag: „Arbeitsunfall melden“." });
      const [a] = l; return satz(`Ja, dein Unfall ${was(a)} ist eingetragen.`, [{ text: `Stand: ${bg(a)}`, ziel: TEAM }, ...w, ...l.slice(1, 5).map((y) => ({ text: `Unfall ${was(y)}: eingetragen, ${bg(y)}`, ziel: TEAM }))], { ziel: TEAM, grenze: "Fragen zur Berufsgenossenschaft beantwortet die Verwaltung." });
    },
  },
  "plan-f73": {
    titel: "Stunden meines Teams", quelle: "Wochenplan und eingetragene Ist-Zeiten", ansicht: "plan", darf: (d) => ["teamleiter", "einsatzleiter", "chefin", "master"].includes(d), braucht: ["plan", "teamZeiten"], ohnePerson: true,
    leser(x) {
      const z0 = zeitraum(x.f, "tag"), tag = z0.von;
      if (tag > x.heute) return satz(`${tagWort(tag)} kommt erst noch. Gearbeitete Stunden gibt es dort noch keine.`, [], { ziel: ZEITEN });
      const team = teamAm(x, tag); if (!team.length) return satz("Du stehst in dieser Woche nicht im Plan oder allein. Darum gibt es dort kein Team von dir.", [], { ziel: ZEITEN });
      const S = schichtenIn(x, { von: tag, bis: tag }).filter((e) => team.some((m) => derselbe(m, e.name, e.maId))).map((e) => ({ e, ...x.q.teamZeiten.zeit(e) })); if (!S.length) return satz(`${tagWort(tag)}: Dein Team hat keine Schicht im Plan.`, [], { ziel: ZEITEN, grenze: TEAM_IST });
      const mit = S.filter((y) => y.ist && !y.weg), ohne = S.filter((y) => !y.ist && !y.weg), summe = (l) => l.reduce((n, y) => n + (+y.netto || 0), 0), wort = tag === x.heute ? "Heute" : tagWort(tag);
      return satz(mit.length ? `${wort}: Dein Team hat ${stunden(summe(mit))} gearbeitet${ohne.length ? `. Bei ${zahlWort(ohne.length, "Person fehlt", "Personen fehlt")} die Ist-Zeit noch` : ""}.` : `${wort}: Für dein Team ist noch keine Ist-Zeit eingetragen. Geplant sind ${stunden(summe(S.filter((y) => !y.weg)))}.`,
        S.map((y) => ({ text: `${txt(y.e.name)}: ${y.weg ? "abwesend" : y.ist ? `${stunden(+y.netto || 0)} gearbeitet` : `Ist-Zeit fehlt, geplant ${uhr(y.e) || "ohne Uhrzeit"}`}`, ziel: ZEITEN })), { ziel: ZEITEN, max: 30, grenze: `${TEAM_IST} Ohne Pause gezählt.` });
    },
  },
};
