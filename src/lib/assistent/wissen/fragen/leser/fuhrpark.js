// JOSAN · Fragen des Katalogs : FUHRPARK (fz-f1 … fz-f8). Les calculs sont ceux du module (fahrzeugFrei, halterAbweichung, wartungFaellig, fuehrerscheinStatus, effizienzDatenJeFahrzeug, mitarbeiterFuerFahrzeugAm).
import { statusInfo, fahrzeugNutzungssperre, wartungFaellig, tuevWartungInfo, fuehrerscheinStatus, mitarbeiterFuerFahrzeugAm, panneStatusInfo } from "../../../../../modules/fuhrpark/logic.js";
import { fahrzeugFrei } from "../../../../../modules/fuhrpark/planBedarf.js";
import { halterAbweichung } from "../../../../../modules/fuhrpark/fahrzeugAkte.js";
import { ohneUebergabeGlocken, planEinsaetze, OHNE_UEBERGABE_PRAEFIX } from "../../../../../modules/fuhrpark/akteLot2.js";
import { effizienzDatenJeFahrzeug } from "../../../../../modules/fuhrpark/effizienz.js";
import { satz, zahlWort, zeitraum, inZeit, istPerson, datum, spanne, tagVon, monatWort, txt, lebt, aktive, nameVon, plusTage, euro, naechsteSchicht, ding } from "../werkzeug.js";

const gleich = (a, b) => !!txt(a) && txt(a).toLowerCase() === txt(b).toLowerCase();
export const fzName = (v) => { const n = txt(v && (v.name || [v.marke, v.modell].filter(Boolean).join(" "))); return txt(v && v.kennzeichen) ? `${txt(v.kennzeichen)}${n ? ` (${n})` : ""}` : n || "Fahrzeug ohne Kennzeichen"; };
export const istFz = (x, v) => !x.f.fahrzeug || [v.kennzeichen, v.name, [v.marke, v.modell].filter(Boolean).join(" ")].some((n) => gleich(n, x.f.fahrzeug));
export const wagen = (x) => x.q.fuhrpark.fahrzeuge.filter((v) => lebt(v) && istFz(x, v));
/** Die Sachen des Zwillings hinter den Zeilen (werkzeug.js#ding). */
const tuevDing = (v) => (v.status === "stillgelegt" ? {} : ding(txt(v.id) && `fahrzeug:${txt(v.id)}`, fzName(v), null, "TÜV")), scheinDing = (m) => ding(txt(m.id) && `schein:${txt(m.id)}`, m.name, m);
const mittag = (iso) => new Date(`${iso}T12:00:00`);
const tageWort = (t) => (t < 0 ? `seit ${zahlWort(-t, "Tag", "Tagen")} abgelaufen` : t === 0 ? "läuft heute ab" : `noch ${zahlWort(t, "Tag", "Tage")}`);
/** « in den nächsten 30 Tagen » ou la période dite ; null = la règle d'alerte du module (60 jours). */
const frist = (x) => (x.f.zeit.tage ? { von: x.heute, bis: plusTage(x.heute, x.f.zeit.tage), wort: `in den nächsten ${x.f.zeit.tage} Tagen` } : x.f.zeit.genannt ? { ...zeitraum(x.f), wort: `im Zeitraum ${zeitraum(x.f).wort}`, ...(/\bbis (?!jetzt|heute)|\bvor (?:ende|dem)\b/i.test(txt(x.f.roh || x.f.text)) && zeitraum(x.f).bis >= x.heute ? { von: x.heute, wort: `bis ${datum(zeitraum(x.f).bis)}` } : {}) } : null);   // Z0 24.12 : « bis Ende Februar » ist alles ab heute, nicht nur der Februar
/** Le conducteur attribué ce jour-là : la Zuordnung datée, sinon la fiche (la règle de fahrzeugFrei). */
const fahrerAm = (x, v, iso) => { const z = mitarbeiterFuerFahrzeugAm(x.q.fuhrpark.zuordnungen, v.id, iso); return txt(z ? z.mitarbeiterId : v.mitarbeiterId); };
function fahrerSpannen(x, v, z) {
  const out = [];
  for (let t = z.von; t <= z.bis; t = plusTage(t, 1)) { const id = fahrerAm(x, v, t), l = out[out.length - 1]; if (l && l.id === id) l.bis = t; else out.push({ id, von: t, bis: t }); }
  return out.filter((s) => s.id);
}

export const FUHRPARK = {
  "fz-f1": {
    titel: "Freie Fahrzeuge", quelle: "Fuhrpark (Zuordnungen, Status, TÜV)", braucht: ["fuhrpark", "stammdaten"],
    leser(x) {
      const z = zeitraum(x.f, "tag"), ziel = { view: "fzzuord" }, alle = wagen(x), frei = [], nicht = [];
      for (const v of alle) {
        const sperre = ["werkstatt", "stillgelegt"].includes(v.status) ? statusInfo(v.status).label : fahrzeugNutzungssperre(v, mittag(z.bis)) ? "TÜV abgelaufen" : !txt(v.tuevBis) ? "ohne TÜV-Termin" : "";
        if (sperre) nicht.push({ v, warum: sperre });
        else if (fahrzeugFrei({ fahrzeug: v, zuordnungen: x.q.fuhrpark.zuordnungen, von: z.von, bis: z.bis })) frei.push(v);
        else { const s = fahrerSpannen(x, v, z); nicht.push({ v, warum: `bei ${[...new Set(s.map((a) => nameVon(x, a.id)))].join(", ")}` }); }
      }
      if (!alle.length) return satz("Im Fuhrpark ist kein Fahrzeug angelegt.", [], { ziel });
      if (!x.f.fahrzeug && frei.length && frei.length < 4 && !/wie ?viele?|insgesamt|überhaupt|anzahl/iu.test(txt(x.f.roh))) return satz(`${z.wort}: ${frei.map(fzName).join(" und ")} ${frei.length === 1 ? "ist" : "sind"} frei, die anderen ${alle.length - frei.length} nicht.`, nicht.map((n) => ({ text: `${fzName(n.v)}: ${n.warum}`, ziel })), { ziel, max: 20 });   // S2 25.12 : das Fahrzeug zuerst, nicht die Zahl
      return satz(x.f.fahrzeug && alle.length === 1 ? `${z.wort}: ${fzName(alle[0])} ist ${frei.length ? "frei" : `nicht frei (${nicht[0].warum})`}.` : `${z.wort}: ${frei.length ? zahlWort(frei.length, "Fahrzeug ist", "Fahrzeuge sind") : "Kein Fahrzeug ist"} frei${/wie ?viele?|insgesamt|überhaupt|anzahl/iu.test(txt(x.f.roh)) ? `. Insgesamt sind es ${alle.length}, davon ${nicht.filter((n) => /^bei /.test(n.warum)).length} vergeben und ${nicht.filter((n) => !/^bei /.test(n.warum)).length} nicht nutzbar` : ""}.`,
        x.f.fahrzeug ? [] : [...frei.map((v) => ({ text: `Frei: ${fzName(v)}`, ziel })), ...nicht.map((n) => ({ text: `Nicht frei: ${fzName(n.v)}, ${n.warum}`, ziel }))], { ziel, max: 20 });
    },
  },
  "fz-f2": {
    titel: "Übergabe-Protokolle", quelle: "Fuhrpark (Zuordnungen und Protokolle), Wochenplan (Fahrten von heute)", braucht: ["fuhrpark", "plan", "stammdaten"],
    leser(x) {
      const q = x.q.fuhrpark, ziel = { view: "fzprotokoll" }, da = wagen(x);
      const ids = new Set(ohneUebergabeGlocken({ fahrzeuge: da, protokolle: q.protokolle, zuordnungen: q.zuordnungen, einsaetze: planEinsaetze({ weeks: x.weeks, stammdaten: x.sd }), mitarbeiter: x.leute, tag: x.heute, jetzt: x.jetzt.getTime() }).soll.map((s) => s.slice(OHNE_UEBERGABE_PRAEFIX.length)));
      const fehlt = da.filter((v) => ids.has(`${v.id}:${x.heute}`)), uebergabe = (v) => { const id = fahrerAm(x, v, x.heute); return id ? ding(`fahrzeug:${v.id}`, fzName(v), { id, name: nameVon(x, id) }) : {}; };   // ohne Fahrer gibt es niemanden zu erinnern
      const anders = da.filter((v) => v.status !== "stillgelegt" && !fehlt.includes(v)).map((v) => ({ v, a: halterAbweichung(v, q.protokolle, (id) => nameVon(x, id)) })).filter((e) => e.a);
      return satz(`${fehlt.length ? `Bei ${zahlWort(fehlt.length, "Fahrzeug", "Fahrzeugen")} fehlt das Übergabe-Protokoll` : "Es fehlt kein Übergabe-Protokoll"}${anders.length ? `, bei ${anders.length} ${anders.length === 1 ? "passt" : "passen"} Protokoll und Zuordnung nicht zusammen` : ""}.`,
        [...fehlt.map((v) => ({ text: `${fzName(v)}: ${txt(v.mitarbeiterId) ? `bei ${nameVon(x, v.mitarbeiterId)}, ohne Protokoll` : "fährt heute laut Plan, ohne Protokoll"}`, ziel, ...uebergabe(v) })), ...anders.map((e) => ({ text: `${fzName(e.v)}: ${e.a.text}`, ziel }))], { ziel });
    },
  },
  "fz-f3": {
    titel: "TÜV", quelle: "Fuhrpark (TÜV-Termine)", braucht: ["fuhrpark"],
    leser(x) {
      const ziel = { view: "fzwartung" }, alle = wagen(x), z = frist(x);
      if (x.f.fahrzeug && alle.length === 1) { const v = alle[0], t = tuevWartungInfo(v.tuevBis, x.jetzt); return satz(t ? `${fzName(v)}: Der TÜV ${t.tage < 0 ? `ist am ${datum(v.tuevBis)} abgelaufen` : `gilt bis ${datum(v.tuevBis)} (${tageWort(t.tage)})`}.` : `${fzName(v)}: Es ist kein TÜV-Termin eingetragen.`, [], { ziel }); }
      if (/\balle[nr]?\s+(?:fahrzeuge?n?|autos|wagen)/i.test(txt(x.f.roh || x.f.text))) {   // S2 25.12 : « eine Liste mit allen Autos und TÜV » : jedes Fahrzeug, nicht nur die der nächsten 60 Tage
        const l = alle.filter((v) => v.status !== "stillgelegt").sort((a, b) => (txt(a.tuevBis) || "9").localeCompare(txt(b.tuevBis) || "9")); return satz(`${zahlWort(l.length, "Fahrzeug", "Fahrzeuge")} mit Kennzeichen und TÜV.`, l.map((v) => { const t = tuevWartungInfo(v.tuevBis, x.jetzt); return { text: `${fzName(v)}: ${t ? `bis ${datum(v.tuevBis)} (${tageWort(t.tage)})` : "kein TÜV eingetragen"}`, ziel, ...tuevDing(v) }; }), { ziel, max: 200 });
      }
      const faellig = z ? alle.map((v) => ({ fahrzeug: v, tuev: tuevWartungInfo(v.tuevBis, x.jetzt) })).filter((e) => e.tuev && (e.tuev.tage < 0 || inZeit(e.fahrzeug.tuevBis, z))).sort((a, b) => a.tuev.tage - b.tuev.tage) : wartungFaellig(alle, x.jetzt);
      const weg = faellig.filter((e) => e.tuev.tage < 0), bald = faellig.filter((e) => e.tuev.tage >= 0), ohne = alle.filter((v) => v.status !== "stillgelegt" && !tuevWartungInfo(v.tuevBis, x.jetzt)).length;
      if (/abgelaufen/i.test(x.f.text || "") && !z) return satz(weg.length ? `Bei ${zahlWort(weg.length, "Fahrzeug", "Fahrzeugen")} ist der TÜV abgelaufen.` : "Bei keinem Fahrzeug ist der TÜV abgelaufen.", weg.map((e) => ({ text: `${fzName(e.fahrzeug)}: bis ${datum(e.fahrzeug.tuevBis)} (${tageWort(e.tuev.tage)})${e.fahrzeug.status === "stillgelegt" ? ", stillgelegt" : ""}`, ziel, ...tuevDing(e.fahrzeug) })), { ziel, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Fahrzeug", "Fahrzeugen")} ist kein TÜV-Termin eingetragen.` } : {}) });
      return satz(`${bald.length ? `Bei ${zahlWort(bald.length, "Fahrzeug", "Fahrzeugen")} läuft` : "Bei keinem Fahrzeug läuft"} der TÜV ${z ? z.wort : "in den nächsten 60 Tagen"} ab${weg.length ? `, bei ${weg.length} ist er schon abgelaufen` : ""}.`,
        [...weg, ...bald].map((e) => ({ text: `${fzName(e.fahrzeug)}: bis ${datum(e.fahrzeug.tuevBis)} (${tageWort(e.tuev.tage)})${e.fahrzeug.status === "stillgelegt" ? ", stillgelegt" : ""}`, ziel, ...tuevDing(e.fahrzeug) })), { ziel, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Fahrzeug", "Fahrzeugen")} ist kein TÜV-Termin eingetragen.` } : {}) });
    },
  },
  "fz-f4": {
    titel: "Führerscheine", quelle: "Fuhrpark (Führerscheine der Mitarbeiter)", braucht: ["fuhrpark", "stammdaten"], gern: ["plan"],
    leser(x) {
      const ziel = { view: "fzfuehrerschein" }, z = frist(x), F = x.q.fuhrpark.fuehrerscheine;
      const alle = aktive(x).filter((m) => istPerson(x, m.name, m.id)).map((m) => ({ m, kl: txt((F[m.id] || {}).klasse || (F[m.id] || {}).klassen), bis: (F[m.id] || {}).gueltigBis, s: fuehrerscheinStatus(F[m.id], x.jetzt) }));
      const frei = `${txt(x.f.text)} ${txt(x.f.roh)}`, K = /klasse\s+(?!hat|haben|darf|ist|fehlt|und|oder)([a-z]{1,2}\d?e?)(?![\p{L}\d])/iu.exec(frei), haenger = /anh(?:ä|ae|a)nger|(?:^|\s)hänger/iu.test(frei), lkw = /(?:^|\s)(?:lkw|laster|lastwagen)/iu.test(frei);
      if (K || haenger || lkw || /klasse/iu.test(frei)) {   // Z1 25.12 : die eingetragene Klasse ; ob sie für einen Wagen reicht, sagt das Gewicht im Fahrzeugschein
        const mit = alle.filter((e) => e.kl && e.s.status !== "fehlt"), soll = K ? K[1].toUpperCase() : "", passt = (e) => { const T = e.kl.toUpperCase().split(/[^A-Z0-9]+/u).filter(Boolean); return soll ? T.includes(soll) : haenger ? T.some((t) => /E$/u.test(t)) : lkw ? T.some((t) => /^C/u.test(t)) : true; }, l = mit.filter(passt), zeile = (e) => `${e.m.name}: Klasse ${e.kl}${e.s.status === "abgelaufen" ? `, abgelaufen am ${datum(e.bis)}` : e.bis ? `, gilt bis ${datum(e.bis)}` : ", ohne Ablaufdatum"}`;
        const ohneK = alle.length - mit.length, grenze = `Das ist die eingetragene Klasse. Ob sie für ein Fahrzeug reicht, steht im Fahrzeugschein.${ohneK && !x.f.person ? ` Bei ${zahlWort(ohneK, "Person", "Personen")} ist keine Klasse eingetragen.` : ""}`;
        if (x.f.person && alle.length === 1) return satz(mit.length ? `${zeile(alle[0])}.` : `${alle[0].m.name}: Es ist keine Führerscheinklasse eingetragen.`, [], { ziel, ...(mit.length ? { grenze } : {}) });
        const was = soll ? `Klasse ${soll}` : haenger ? "eine Klasse für Anhänger (mit E)" : lkw ? "eine Klasse für Lkw (C)" : "eine Klasse";
        return satz(`${l.length ? zahlWort(l.length, "Person hat", "Personen haben") : "Niemand hat"} ${was} eingetragen.`, (l.length ? l : mit).map((e) => ({ text: zeile(e), ziel })), { ziel, max: 30, grenze });
      }
      if (x.f.person && alle.length === 1) { const { m, bis, s } = alle[0]; return satz(s.status === "fehlt" ? `${m.name}: Es ist kein Führerschein eingetragen.` : `${m.name}: Der Führerschein ${s.status === "abgelaufen" ? `ist am ${datum(bis)} abgelaufen` : bis ? `gilt bis ${datum(bis)}` : "ist eingetragen, ohne Ablaufdatum"}.${s.status !== "fehlt" && alle[0].kl ? ` Klasse ${alle[0].kl}.` : ""}`, [], { ziel }); }
      const weg = alle.filter((e) => e.s.status === "abgelaufen"), bald = alle.filter((e) => (z ? e.s.status !== "fehlt" && e.s.status !== "abgelaufen" && inZeit(e.bis, z) : e.s.status === "laeuft_ab"));
      const naechste = (e) => { const s = naechsteSchicht(x, e.m.name, e.m.id); return s ? `, nächste Schicht ${datum(s.iso)}${txt(s.baustelle) ? `, ${txt(s.baustelle)}` : ""}` : ""; };
      if (/gültig|gultig|gueltig/i.test(x.f.text || "") && !/nicht|kein|abl(a|ä)uf/i.test(x.f.text || "")) {   // « Wer darf fahren? »
        const darf = alle.filter((e) => e.s.status !== "fehlt" && e.s.status !== "abgelaufen"), kein = alle.length - darf.length;
        return satz(`${darf.length ? zahlWort(darf.length, "Person hat", "Personen haben") : "Niemand hat"} einen gültigen Führerschein eingetragen.`, darf.map((e) => ({ text: `${e.m.name}: ${e.kl ? `Klasse ${e.kl}, ` : ""}${e.bis ? `bis ${datum(e.bis)}` : "ohne Ablaufdatum"}`, ziel })), { ziel, max: 30, grenze: `${kein ? `Bei ${zahlWort(kein, "Person", "Personen")} fehlt der Führerschein oder er ist abgelaufen. ` : ""}Ob die eingetragene Klasse für ein Fahrzeug reicht, prüfe ich hier nicht.` });
      }
      if (/^ohne\b/.test(x.f.text)) {   // « Wer hat keinen Führerschein? »
        const f = alle.filter((e) => e.s.status === "fehlt" || e.s.status === "abgelaufen").sort((a, b) => a.m.name.localeCompare(b.m.name));
        return satz(`${f.length ? zahlWort(f.length, "Person hat", "Personen haben") : "Niemand hat"} keinen gültigen Führerschein eingetragen.`, f.map((e) => ({ text: `${e.m.name}: ${e.s.status === "fehlt" ? "nicht eingetragen" : `abgelaufen am ${datum(e.bis)}`}${naechste(e)}`, ziel, ...(e.s.status === "fehlt" ? {} : scheinDing(e.m)) })), { ziel, max: 30, grenze: "Nicht eingetragen heißt nicht, dass die Person keinen hat." });
      }
      const ohne = alle.filter((e) => e.s.status === "fehlt").length, offen = alle.filter((e) => e.s.status !== "fehlt" && !e.bis).length, nach = (a, b) => txt(a.bis).localeCompare(txt(b.bis));
      if (/abgelaufen/i.test(x.f.text || "") && !z) return satz(weg.length ? `${zahlWort(weg.length, "Person hat", "Personen haben")} einen abgelaufenen Führerschein.` : "Kein eingetragener Führerschein ist abgelaufen.", [...weg].sort((a, b) => txt(a.bis).localeCompare(txt(b.bis))).map((e) => ({ text: `${e.m.name}: abgelaufen am ${datum(e.bis)}${naechste(e)}`, ziel, ...scheinDing(e.m) })), { ziel, ...(bald.length ? { grenze: `${zahlWort(bald.length, "Führerschein läuft", "Führerscheine laufen")} in den nächsten 60 Tagen ab.` } : {}) });
      return satz(`${bald.length ? zahlWort(bald.length, "Führerschein läuft", "Führerscheine laufen") : "Kein Führerschein läuft"} ${z ? z.wort : "in den nächsten 60 Tagen"} ab${weg.length ? `, ${weg.length} ${weg.length === 1 ? "ist" : "sind"} schon abgelaufen` : ""}.`,
        [...weg.sort(nach).map((e) => ({ text: `${e.m.name}: abgelaufen am ${datum(e.bis)}${naechste(e)}`, ziel, ...scheinDing(e.m) })), ...bald.sort(nach).map((e) => ({ text: `${e.m.name}: bis ${datum(e.bis)}${naechste(e)}`, ziel, ...scheinDing(e.m) }))],
        { ziel, ...(ohne || offen ? { grenze: [ohne && `Bei ${zahlWort(ohne, "Person", "Personen")} ist kein Führerschein eingetragen.`, offen && `Bei ${zahlWort(offen, "Person", "Personen")} fehlt das Ablaufdatum.`].filter(Boolean).join(" ") } : {}) });
    },
  },
  "fz-f5": {
    titel: "Kosten je Fahrzeug", quelle: "Fuhrpark (Kfz-Kosten und Ereignisse)", braucht: ["fuhrpark"],
    leser(x) {
      const q = x.q.fuhrpark, ziel = { view: "fzkosten" }, mk = x.f.zeit.monat, alle = wagen(x);
      const sp = zeitraum(x.f, "monat"), viele = (sp.art === "spanne" || sp.art === "jahr") && sp.von.slice(0, 7) !== sp.bis.slice(0, 7), MO = [mk];   // S1 25.12 : « vom 01.01. bis 24.12. » : jeder Monat zählt, nicht nur der erste
      if (viele) { MO.length = 0; for (let j = +sp.von.slice(0, 4), m = +sp.von.slice(5, 7); `${j}-${String(m).padStart(2, "0")}` <= sp.bis.slice(0, 7) && MO.length < 36; m === 12 ? (j += 1, m = 1) : m += 1) MO.push(`${j}-${String(m).padStart(2, "0")}`); }
      const D = MO.map((monat) => effizienzDatenJeFahrzeug({ fahrzeuge: alle, ereignisse: q.ereignisse, kfzKosten: q.kfzKosten, zuordnungen: q.zuordnungen, monat, heute: x.heute }));
      const l = alle.map((v) => ({ v, n: D.reduce((k, d) => k + d[v.id].kostenMonat, 0) })).sort((a, b) => (x.f.wenig ? a.n - b.n : b.n - a.n)), mit = l.filter((e) => e.n > 0), wort = viele ? `${monatWort(MO[0])} bis ${monatWort(MO.at(-1))}` : `Im ${monatWort(mk)}`, im = viele ? `von ${wort}` : `im ${monatWort(mk)}`;
      const grenze = `Nur gebuchte Kosten aus dem Fuhrpark, ohne Kraftstoff${q.versicherungen.some((s) => alle.some((v) => v.id === s.fahrzeugId)) ? " und ohne die laufenden Versicherungs-Verträge" : ""}.${viele ? " Gezählt sind ganze Monate." : mk === x.heute.slice(0, 7) ? " Der Monat läuft noch." : ""}`;
      if (x.f.fahrzeug && l.length === 1) return satz(l[0].n > 0 ? `${fzName(l[0].v)} ${viele ? "kostete" : "kostet"} ${im} ${euro(l[0].n)}.` : `${fzName(l[0].v)}: ${wort} sind keine Kosten gebucht.`, [], { ziel, grenze });
      if (!mit.length) return satz(`${wort} ${viele ? ": Für kein Fahrzeug sind Kosten gebucht" : "sind für kein Fahrzeug Kosten gebucht"}.`.replace(" :", ":"), [], { ziel, grenze });
      return satz(`${wort} ${mit.length === 1 ? "hat 1 Fahrzeug" : `haben ${mit.length} Fahrzeuge`} Kosten, am ${x.f.wenig ? "wenigsten" : "meisten"} ${fzName(mit[0].v)} mit ${euro(mit[0].n)}.`, mit.map((e) => ({ text: `${fzName(e.v)}: ${euro(e.n)}`, ziel })), { ziel, grenze });
    },
  },
  "fz-f6": {
    titel: "Wer fährt was", quelle: "Fuhrpark (Zuordnungen)", braucht: ["fuhrpark", "stammdaten"],
    leser(x) {
      const z = zeitraum(x.f, /unterwegs|^ohne\b/.test(x.f.text) ? "tag" : "woche"), ziel = { view: "fzzuord" }, alle = wagen(x).filter((v) => v.status !== "stillgelegt"), je = alle.map((v) => ({ v, s: fahrerSpannen(x, v, z).filter((s) => istPerson(x, nameVon(x, s.id), s.id)) }));
      const mit = je.filter((e) => e.s.length), text = (e) => e.s.map((s) => `${nameVon(x, s.id)}${s.von === z.von && s.bis === z.bis ? "" : ` (${spanne(s.von, s.bis)})`}`).join(", ");
      if (x.f.fahrzeug && alle.length === 1) return satz(`${z.wort}: ${mit.length ? `${fzName(alle[0])} fährt mit ${text(mit[0])}.` : `${fzName(alle[0])} hat niemand${["werkstatt", "stillgelegt"].includes(alle[0].status) ? `, es ist ${alle[0].status === "werkstatt" ? "in der Werkstatt" : "stillgelegt"}` : ", es ist niemandem zugeordnet"}.`}`, [], { ziel });
      if (x.f.person) return satz(mit.length ? `${z.wort}: ${x.f.person} fährt ${mit.map((e) => fzName(e.v)).join(", ")}.` : `${z.wort}: ${x.f.person} hat kein Fahrzeug.`, mit.filter((e) => e.s.some((s) => s.von !== z.von || s.bis !== z.bis)).map((e) => ({ text: `${fzName(e.v)}: ${text(e)}`, ziel })), { ziel });
      if (/^kaum\b/.test(x.f.text)) {   // « Welches Auto wird kaum benutzt? » : les jours avec un conducteur attribué, sur quatre semaines ; l'app ne mesure pas les trajets
        const von = plusTage(x.heute, -27), l = alle.map((v) => { let n = 0; for (let t = von; t <= x.heute; t = plusTage(t, 1)) if (fahrerAm(x, v, t)) n++; return { v, n }; }).sort((a, b) => a.n - b.n || fzName(a.v).localeCompare(fzName(b.v)));
        if (!l.length) return satz("Im Fuhrpark ist kein Fahrzeug angelegt.", [], { ziel });
        const unten = l.filter((e) => e.n === l[0].n), wieOft = (n) => (n ? `an ${n} von 28 Tagen` : "an keinem Tag");
        return satz(unten.length === l.length ? `In den letzten 28 Tagen hatten alle Fahrzeuge gleich oft einen Fahrer (${wieOft(l[0].n)}).` : `Am wenigsten vergeben in den letzten 28 Tagen: ${unten.slice(0, 3).map((e) => fzName(e.v)).join(", ")}${unten.length > 3 ? ` und ${unten.length - 3} weitere` : ""}, ${wieOft(l[0].n)}.`,
          l.map((e) => ({ text: `${fzName(e.v)}: ${wieOft(e.n)}${e.v.status === "werkstatt" ? ", steht in der Werkstatt" : ""}`, ziel })), { ziel, max: 20, grenze: "Gezählt sind Tage mit einem zugeordneten Fahrer. Gefahrene Kilometer misst die App nicht." });
      }
      if (/^ohne\b/.test(x.f.text)) {   // « Wer hat kein Auto? » : qui n'a aucune attribution dans cette période
        const hat = new Set(je.flatMap((e) => e.s.map((s) => s.id))), l = aktive(x).filter((m) => !hat.has(txt(m.id))).sort((a, b) => txt(a.name).localeCompare(txt(b.name)));
        return satz(`${z.wort}: ${l.length ? `${zahlWort(l.length, "Person hat", "Personen haben")} kein Fahrzeug` : "Jede Person hat ein Fahrzeug"}.`, l.map((m) => ({ text: txt(m.name), ziel })), { ziel, max: 30, grenze: "Gezählt sind Fahrzeuge, die im Fuhrpark einer Person zugeordnet sind. Mitfahrten stehen in der Fahrgemeinschaft." });
      }
      return satz(`${z.wort}: ${zahlWort(mit.length, "Fahrzeug ist", "Fahrzeuge sind")} vergeben, ${alle.length - mit.length} ohne Fahrer.`,
        [...mit.map((e) => ({ text: `${fzName(e.v)}: ${text(e)}`, ziel })), ...je.filter((e) => !e.s.length).map((e) => ({ text: `${fzName(e.v)}: niemand`, ziel }))], { ziel, max: 20 });
    },
  },
  "fz-f7": {
    titel: "Offene Ereignisse", quelle: "Fuhrpark (Pannen und Anfragen der Mitarbeiter)", braucht: ["fuhrpark", "stammdaten"],
    leser(x) {
      const q = x.q.fuhrpark, ziel = { view: "fzereignis" }, je = new Map(q.fahrzeuge.map((v) => [v.id, v])), passt = (id) => !x.f.fahrzeug || (je.has(id) && istFz(x, je.get(id)));
      const pannen = q.ereignisse.filter((e) => lebt(e) && e.typ === "panne" && e.panneStatus !== "erledigt" && e.status !== "erledigt" && passt(e.fahrzeugId)).sort((a, b) => txt(a.datum).localeCompare(txt(b.datum)));
      const anfragen = q.fahrzeugAnfragen.filter((a) => lebt(a) && a.status !== "erledigt" && passt(a.fahrzeugId) && istPerson(x, a.maName, a.maId));
      const kopf = pannen.length || anfragen.length ? `${[pannen.length && zahlWort(pannen.length, "Panne", "Pannen"), anfragen.length && zahlWort(anfragen.length, "Fahrzeug-Anfrage", "Fahrzeug-Anfragen")].filter(Boolean).join(" und ")} ${pannen.length + anfragen.length === 1 ? "ist" : "sind"} offen.` : "Es ist keine Panne und keine Fahrzeug-Anfrage offen."; const vorn = x.f.fahrzeug ? `${x.f.fahrzeug}: ` : "";
      return satz(`${vorn}${kopf}`, [...pannen.map((e) => ({ text: `Panne ${je.has(e.fahrzeugId) ? fzName(je.get(e.fahrzeugId)) : "an einem gelöschten Fahrzeug"}, ${datum(e.datum) || "ohne Datum"}: ${panneStatusInfo(e.panneStatus, e).label}`, ziel, ...(je.has(e.fahrzeugId) ? ding(txt(e.id) && `panne:${txt(e.id)}`, fzName(je.get(e.fahrzeugId)), null, "Panne") : {}) })),
        ...anfragen.map((a) => ({ text: `Anfrage von ${txt(a.maName) || nameVon(x, a.maId)}${txt(a.kennzeichen) ? ` zu ${txt(a.kennzeichen)}` : ""}${datum(tagVon(a.createdAt)) ? `, ${datum(tagVon(a.createdAt))}` : ""}`, ziel }))], { ziel, grenze: "Unfälle, Wartungen und TÜV-Einträge haben keinen Stand „offen“ oder „erledigt“." });
    },
  },  "fz-f8": {   // « Wo ist der Bus 5? » : l'app ne localise rien ; elle sait l'état et qui l'a
    titel: "Stand der Fahrzeuge", quelle: "Fuhrpark (Status und Zuordnungen)", braucht: ["fuhrpark", "stammdaten"],
    leser(x) {
      const ziel = { view: "fzliste" }, alle = wagen(x), bei = (v) => { const id = fahrerAm(x, v, x.heute); return id ? `zugeordnet: ${nameVon(x, id)}` : "niemandem zugeordnet"; };
      if (!alle.length) return satz("Im Fuhrpark ist kein Fahrzeug angelegt.", [], { ziel });
      if (x.f.fahrzeug) return satz(alle.length === 1 ? `${fzName(alle[0])}: Status „${statusInfo(alle[0].status).label}“, ${bei(alle[0])}.` : `${zahlWort(alle.length, "Fahrzeug heißt", "Fahrzeuge heißen")} so.`, alle.length === 1 ? [] : alle.map((v) => ({ text: `${fzName(v)}: ${statusInfo(v.status).label}, ${bei(v)}`, ziel })), { ziel, grenze: "Wo ein Fahrzeug steht, misst die App nicht." });
      if (/^anzahl\b/.test(x.f.text)) {   // « Wie viele Autos haben wir? »
        const je = new Map(); for (const v of alle) { const l = statusInfo(v.status).label; je.set(l, (je.get(l) || 0) + 1); }
        return satz(`Im Fuhrpark ${alle.length === 1 ? "ist" : "sind"} ${zahlWort(alle.length, "Fahrzeug", "Fahrzeuge")}.`, [...je].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([l, n]) => ({ text: `${l}: ${n}`, ziel })), { ziel });
      }
      if (/^gesperrt\b/.test(x.f.text)) {   // « Welche Autos darf morgen keiner fahren? » : la même règle que « frei »
        const z = zeitraum(x.f, "tag"), l = alle.map((v) => ({ v, warum: ["werkstatt", "stillgelegt"].includes(v.status) ? statusInfo(v.status).label : fahrzeugNutzungssperre(v, mittag(z.bis)) ? "TÜV abgelaufen" : "" })).filter((e) => e.warum);
        return satz(`${z.wort}: ${l.length ? `${zahlWort(l.length, "Fahrzeug darf", "Fahrzeuge dürfen")} nicht fahren` : "Kein Fahrzeug ist gesperrt"}.`, l.map((e) => ({ text: `${fzName(e.v)}: ${e.warum}, ${bei(e.v)}`, ziel })), { ziel, grenze: "Geprüft sind Werkstatt, Stilllegung und TÜV." });
      }
      const da = alle.filter((v) => v.status === "werkstatt"), pannen = x.q.fuhrpark.ereignisse.filter((e) => lebt(e) && e.typ === "panne" && e.panneStatus !== "erledigt" && e.status !== "erledigt" && !da.some((v) => v.id === e.fahrzeugId)).length;
      return satz(da.length ? `${zahlWort(da.length, "Fahrzeug ist", "Fahrzeuge sind")} in der Werkstatt.` : "Kein Fahrzeug ist in der Werkstatt.", da.map((v) => ({ text: `${fzName(v)}, ${bei(v)}`, ziel })), { ziel, ...(pannen ? { grenze: `Dazu ${pannen === 1 ? "ist" : "sind"} ${zahlWort(pannen, "Panne", "Pannen")} offen, ohne den Status „Werkstatt“.` } : {}) });
    },
  },
};
