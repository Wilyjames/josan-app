// WILY HANDELN (A5, 25.12.2026) — « Joris ist ab morgen wieder gesund », « Verlängere die Krankmeldung von Dario bis zum 31.12. ».
// Der Bildschirm kennt nur Stornieren und Eintragen ; hier dieselben zwei Türen (abwesenheit/ohneSchirm1224.js) in einem « Ja » : früher gesund = die alte Meldung stornieren und bis zum letzten kranken Tag neu eintragen, länger krank = die Tage danach dazu eintragen.
// Recht, abgeschlossener Monat und « inzwischen geändert » prüfen diese Türen. Ohne « Ja » geschieht nichts.
import { txt, klein, maVon, nein, rufNeu, RUECKNAHME, TAGWORT, tagLesen } from "../handelnBueroHilfe.js";
import { personenImSatz } from "../handelnEmpfaenger.js"; import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js";
import { antraegeLesen, UNGELESEN, kern, weitergeben } from "./personalAbwesenheit.js";

const tag = (v) => txt(v).slice(0, 10), spanne = (a, b) => (a === b ? anzeigeTag(a) : `${anzeigeTag(a)} bis ${anzeigeTag(b)}`);
const GESUND = /^(?:bitte\s+)?beend\S*\s+die\s+krankmeldung\s+von\b/iu, LANG = /^(?:bitte\s+)?verl[äa]nger\S*\s+die\s+krankmeldung\s+von\b/iu;
const tagNach = (s, wort, jetzt) => { const m = new RegExp(`\\b(?:${wort})\\s+(?:zum\\s+|dem\\s+|einschließlich\\s+)?(${TAGWORT})(?=[\\s,;:.!]|$)`, "iu").exec(s); return m ? tagLesen(m[1], jetzt) : null; };

async function lesen(o) {
  const k = await kern(), drole = o.kontext.drole; if (!k.darfAbwesenheitEntscheiden(drole, "krank")) return weitergeben(o, "krank", k, "macht");
  const p = personenImSatz(o.satz, maVon(o.welt)); if (p.personen.length !== 1) return { halt: "Wer ist gemeint? Nenn bitte genau eine Person." }; const x = p.personen[0], heute = berlinTag(o.jetzt), lang = LANG.test(o.satz), zeilen = [["Person", x.name]];
  const roh = await antraegeLesen(o); if (!Array.isArray(roh)) return UNGELESEN;
  const da = roh.filter((a) => a && a.typ === "krank" && !a.deletedAt && a.von && ["genehmigt", "eingereicht"].includes(a.status) && (txt(a.maId) && x.maId ? txt(a.maId) === txt(x.maId) : klein(a.name) === klein(x.name))).sort((a, b) => tag(b.bis || b.von).localeCompare(tag(a.bis || a.von)));
  const a = da.find((y) => tag(y.von) <= heute && tag(y.bis || y.von) >= berlinTagPlus(heute, lang ? -14 : 0)) || da.find((y) => tag(y.von) > heute); if (!a) return { zeilen, halt: `Für ${x.name} ist gerade keine Krankmeldung eingetragen.` };
  const von = tag(a.von), bis = tag(a.bis || a.von); zeilen.push(["Krank gemeldet", spanne(von, bis)]);
  if (lang) {
    const neu = tagNach(o.satz, "bis", o.jetzt); if (!neu) return { zeilen, halt: `Bis wann? Zum Beispiel: Verlängere die Krankmeldung von ${x.name} bis Freitag` }; if (neu <= bis) return { zeilen, halt: `Die Krankmeldung läuft schon bis ${anzeigeTag(bis)}.` };
    const ab = berlinTagPlus(bis, 1), zu = await k.monatsFrage({ von: ab, bis: neu, drole, grund: "Verlängerung" }); if (zu) return { zeilen, halt: zu.text };
    return { zeilen: [...zeilen, ["Dazu kommt", spanne(ab, neu)]], offen: ["Das gilt sofort, und die Person bekommt eine Nachricht.", "Die neue Bescheinigung vom Arzt lädst du bei den Anträgen oder in der Akte hoch."], schritt: { porte: "krankVerlaengern", args: { ab, bis: neu, profil: drole, fall: { id: rufNeu(), maId: x.maId || null, name: x.name } }, text: `Die Krankmeldung von ${x.name} bis ${anzeigeTag(neu)} verlängern` } };
  }
  const ab = tagNach(o.satz, "ab|am", o.jetzt) || heute, ende = berlinTagPlus(ab, -1); if (ende >= bis) return { zeilen, halt: `Die Krankmeldung endet schon am ${anzeigeTag(bis)}. Ab ${anzeigeTag(ab)} gilt ${x.name} ohnehin als gesund.` };
  const zu = await k.monatsFrage({ von, bis, drole, grund: "Wieder gesund" }); if (zu) return { zeilen, halt: zu.text }; const kurz = ende >= von;
  return { zeilen: [...zeilen, ["Wieder gesund ab", anzeigeTag(ab)], ["Krank bleibt", kurz ? spanne(von, ende) : "kein Tag"]], offen: ["Frei gewordene Schichten kommen nicht von selbst zurück. Sieh danach bitte in den Wochenplan.", ...(a.fileId ? ["Die Bescheinigung vom Arzt bleibt bei der alten Meldung."] : [])],
    schritt: { porte: "krankBeenden", args: { id: a.id, erwartet: a.status, ab: von, bis, ende: kurz ? ende : null, profil: drole, fall: { id: rufNeu(), maId: x.maId || null, name: x.name } }, text: `${x.name} ab ${anzeigeTag(ab)} gesund melden` } };
}

const eintragen = (k, f, von, bis, profil, notiz, data) => k.erfasseAbwesenheit({ id: f.id, typ: "krank", maId: f.maId, name: f.name, von, bis, notiz, art: "", std: null, drole: profil, data });
const weg = (k, id, erwartet, status, profil, grund, data) => k.entscheideAbwesenheit({ id, status, grund, erwartet, drole: profil, data });
export const krankEndeTueren = () => ({
  krankBeenden: async ({ id, erwartet, ab: von, bis, ende, profil, fall } = {}) => {
    const k = await kern(), data = await k.abwesenheitDaten(von, bis), r = await weg(k, id, erwartet, "storniert", profil, "Wieder gesund", data); if (!r.ok) return nein(r.code, r.text); let rest = null;
    if (ende) { const e = await eintragen(k, fall, von, ende, profil, "Früher wieder gesund", data); if (!e.ok) { await weg(k, id, "storniert", erwartet, profil, RUECKNAHME, data); await k.schirmeNachlesen(); return nein(e.code, `${e.text} Die Krankmeldung ist wieder wie vorher.`); } rest = e.nachher.status; }
    await k.schirmeNachlesen(); return { ok: true, id, rest };
  },
  krankBeendenZurueck: async ({ id, erwartet, ab: von, bis, profil, fall, ergebnis } = {}) => {
    const k = await kern(), data = await k.abwesenheitDaten(von, bis), rest = ergebnis && ergebnis.rest; if (rest) { const e = await weg(k, fall.id, rest, "storniert", profil, RUECKNAHME, data); if (!e.ok) return nein(e.code, e.text); }
    const r = await weg(k, id, "storniert", erwartet, profil, RUECKNAHME, data); await k.schirmeNachlesen(); return r.ok ? { ok: true } : nein(r.code, r.text);
  },
  krankVerlaengern: async ({ ab, bis, profil, fall } = {}) => { const k = await kern(), r = await eintragen(k, fall, ab, bis, profil, "Verlängerung", await k.abwesenheitDaten(ab, bis)); await k.schirmeNachlesen(); return r.ok ? { ok: true, id: fall.id, rest: r.nachher.status } : nein(r.code, r.text); },
  krankVerlaengernZurueck: async ({ ab, bis, profil, fall, ergebnis } = {}) => { const k = await kern(), r = await weg(k, fall.id, (ergebnis || {}).rest || "genehmigt", "storniert", profil, RUECKNAHME, await k.abwesenheitDaten(ab, bis)); await k.schirmeNachlesen(); return r.ok ? { ok: true } : nein(r.code, r.text); },
});
const g = (id, titel, re) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, schirme: ["antr", "abwesenheiten"], re, lesen });
export const KRANK_ENDE_GESTEN = Object.freeze([g("krank_ende", "Wieder gesund", GESUND), g("krank_lang", "Krankmeldung verlängern", LANG)]);
