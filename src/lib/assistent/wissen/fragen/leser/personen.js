// JOSAN · Fragen des Katalogs : PERSONEN UND VERWALTUNG (pers-f1 … pers-f8). Les calculs sont ceux de la Verwaltung (verwaltung/logic.js, abwesenheit/resturlaub.js).
// SANTÉ : aucune pièce médicale n'est nommée ; un blocage médical ne porte son nom que pour qui a dokumente.medizinisch.select ; pour les autres « Pflichtnachweis ».
import { laeuftAbListe, schulungenAngereichert, psaBestellungenSumme, istMedizinisch, dokumentPruefung } from "../../../../../modules/verwaltung/logic.js"; import { nachweiseOffenText } from "../../../../../modules/verwaltung/medizinUrteil.js";
import { resturlaubJeName } from "../../../../../modules/abwesenheit/resturlaub.js";
import { abwesenheitUnentschieden } from "../../../../../modules/abwesenheit/logic.js"; import { nachStichtag } from "../../../../antraegeWarten1225.js";   // Z1 25.12 : dieselbe Zahl wie Lage, Cockpit und Stadt
import { antraegeFuer, antragWartetAufEntscheidung, typInfo, sichtbarTyp, ANTRAG_TYP } from "../../../../../modules/antraege/logic.js";
import { einweisungFehltListe } from "../../../../smart/qmQuellen.js";
import { unterweisungStand } from "../../../../unterweisung-stand.js";
import { funktionsLabel } from "../../../../funktionen.js";
import { ding, satz, zahlWort, zeitraum, schichtenIn, wochenIn, inZeit, istOrt, istPerson, datum, tagWort, txt, liste, lebt, einmal, zaehlen, euro, zahl, aktive, nameVon, plusTage, rueckfrage, zeitpunkt, sehenKann, siehtNicht, wartetSeit, leerImFeld } from "../werkzeug.js";
import { ketteAntwort } from "../../../bestellKette1226.js"; import { BUERO_PROFILE } from "../../szenario.js"; import { darfKrankZahl } from "./mehrLohn.js"; import { berlinTag } from "../../../../dates.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { kontaktVon } from "./alltag.js"; import { freieNachweise, KEIN_SCHEIN, NUR_SCHEINE } from "./nachweise1224.js";
import { vorsorge, standUrlaub, psaBestand } from "./verwaltung1224.js"; import { gleicherName } from "../../../../format.js";
import { gesperrte, gruendeFuer, nurAls } from "../../planbar1224.js"; import { scheineZwischen } from "../../../../../modules/verwaltung/scheineEnde1224.js";

const DOK = { view: "dokumente" }, SCHULUNG = { view: "schulungen" };
const tageWort = (t) => (t == null ? "" : t < 0 ? `seit ${zahlWort(-t, "Tag", "Tagen")} abgelaufen` : t === 0 ? "läuft heute ab" : `noch ${zahlWort(t, "Tag", "Tage")}`);
/** « Welche laufen in 7 Tagen ab? » : le nombre dit ; une période dite ; sinon 30 jours. */
function frist(x) {
  const z = x.f.zeit;
  if (z.tage) return { von: x.heute, bis: plusTage(x.heute, z.tage), wort: `in den nächsten ${z.tage} Tagen` };
  if (z.genannt) { const p = zeitraum(x.f); return { ...p, wort: p.art === "monat" ? `im ${p.wort}` : p.art === "tag" ? `am ${p.wort}` : p.art === "woche" ? `in der ${p.wort}` : p.wort }; }
  return { von: x.heute, bis: plusTage(x.heute, 30), wort: "in den nächsten 30 Tagen" };
}
const fragtSchein = (x) => NUR_SCHEINE.includes(x.drole) || /\bschein(?:e|en|s)?\b/iu.test(x.f.text || "");
const sperren = (x) => gesperrte(x.q.verwaltung, aktive(x), x.jetzt, x.sd.einstellungen || null);
const OFFEN = (n) => (n ? { grenze: `${nachweiseOffenText()}.` } : {});
/** Les motifs que CE profil peut lire : la pièce médicale par son nom seulement avec le droit, sinon « Pflichtnachweis » (wissen/planbar1224.js). */
const gruende = (x, l) => gruendeFuer(x.drole, x.q.verwaltung, l);

/** Was sonst am Urlaubskonto gefragt wird : genommen, Anspruch, Rest aus dem Vorjahr, was verfällt, wer nichts mehr hat. `null` : die Frage nach dem Rest. */
function urlaubsKonto(x, l, t, tage, ziel) {
  const art = (/\b(ohne genommen|genommen|anspruch|vorjahr|verfall|aufgebraucht|zuviel)/.exec(t) || [])[1]; if (!art) return null;
  const mit = l.filter((r) => !r.unbekannt), fehlt = l.length - mit.length, grenze = fehlt ? { grenze: `Bei ${zahlWort(fehlt, "Person", "Personen")} fehlt der Anspruch, sie ${fehlt === 1 ? "ist" : "sind"} nicht mitgezählt.` } : {}, leute = (k, wort) => k.map((r) => ({ text: `${r.name}: ${wort(r)}`, ziel }));
  if (x.f.person && (art === "genommen" || art === "anspruch")) {
    const r = l[0]; if (!r || r.unbekannt) return null;
    return art === "genommen" ? satz(`${r.name} hat ${r.jahr} schon ${tage(r.genommen)} Urlaub genommen.`, [{ text: `Noch übrig: ${tage(r.wert)}`, ziel }], { ziel }) : satz(`${r.name} hat ${r.jahr} Anspruch auf ${tage(r.anspruch)} Urlaub.`, [...(r.uebertrag > 0 ? [{ text: `Dazu aus dem Vorjahr: ${tage(r.uebertrag)}`, ziel }] : []), { text: `Noch übrig: ${tage(r.wert)}`, ziel }], { ziel });
  }
  if (!mit.length) return null;
  if (art === "genommen") { const k = mit.filter((r) => r.genommen > 0).sort((a, b) => b.genommen - a.genommen || a.name.localeCompare(b.name)); return satz(k.length ? `${zahlWort(k.length, "Person hat", "Personen haben")} ${mit[0].jahr} zusammen ${tage(k.reduce((s, r) => s + r.genommen, 0))} Urlaub genommen.` : `Dieses Jahr ist noch kein Urlaub genommen.`, leute(k, (r) => tage(r.genommen)), { ziel, max: 30, ...grenze }); }
  if (art === "vorjahr") { const k = mit.map((r) => ({ ...r, alt: Math.min(r.uebertrag, r.wert) })).filter((r) => r.alt > 0).sort((a, b) => b.alt - a.alt || a.name.localeCompare(b.name)); return satz(k.length ? `${zahlWort(k.length, "Person hat", "Personen haben")} noch Urlaub aus dem Vorjahr.` : "Niemand hat noch Urlaub aus dem Vorjahr.", leute(k, (r) => tage(r.alt)), { ziel, ...grenze }); }
  if (art === "verfall") {   // la règle de la maison : le report d'une année vaut jusqu'au 31.03. de la suivante (uebertragVerfaelltAm)
    const heute = x.heute, vor = heute.slice(5) < "04-01" && mit.some((r) => r.uebertrag > 0 && r.wert > 0), rest = (r) => (vor ? Math.min(r.uebertrag, r.wert) : r.wert), k = mit.filter((r) => rest(r) > 0).sort((a, b) => rest(b) - rest(a) || a.name.localeCompare(b.name)), jahr = +heute.slice(0, 4) + (vor ? 0 : 1);
    return satz(k.length ? `${zahlWort(k.length, "Person hat", "Personen haben")} Urlaub, der nur bis zum 31.03.${jahr} gilt.` : "Bei niemandem ist Urlaub übrig, der verfallen kann.", leute(k, (r) => tage(rest(r))), { ziel, grenze: ["Ob er dann verfällt, zeigt die Verwaltung unter Urlaub.", grenze.grenze].filter(Boolean).join(" ") });
  }
  if (art === "aufgebraucht") { const k = mit.filter((r) => r.wert <= 0).sort((a, b) => a.name.localeCompare(b.name)); return satz(k.length ? `${zahlWort(k.length, "Person hat", "Personen haben")} keinen Resturlaub mehr.` : "Alle haben noch Resturlaub.", leute(k, (r) => (r.wert < 0 ? `${tage(-r.wert)} zu viel genommen` : "aufgebraucht")), { ziel, max: 30, ...grenze }); }
  if (art === "zuviel") { const k = mit.filter((r) => r.wert < 0).sort((a, b) => a.wert - b.wert || a.name.localeCompare(b.name)); return satz(k.length ? `${zahlWort(k.length, "Person hat", "Personen haben")} mehr Urlaub genommen, als der Anspruch hergibt.` : "Niemand hat mehr Urlaub genommen, als der Anspruch hergibt.", leute(k, (r) => `${tage(-r.wert)} zu viel`), { ziel, max: 30, ...grenze }); }
  if (art === "ohne genommen") { const k = mit.filter((r) => !(r.genommen > 0)).sort((a, b) => a.name.localeCompare(b.name)); return satz(k.length ? `${zahlWort(k.length, "Person hat", "Personen haben")} dieses Jahr noch keinen Urlaub genommen.` : "Alle haben dieses Jahr schon Urlaub genommen.", leute(k, (r) => `noch ${tage(r.wert)}`), { ziel, max: 30, ...grenze }); }
  return null;
}

export const PERSONEN = {
  "pers-f1": {
    titel: "Nachweise", quelle: "Verwaltung (Nachweise der Mitarbeiter), dazu die selbst eingetragenen", braucht: ["verwaltung", "stammdaten"], ansichtFrei: NUR_SCHEINE, gern: ["qualis"],
    leser(x) {
      const arzt = /untersuchung|vorsorge/i.test(x.f.text || ""), auchSchein = arzt && /\b(?:sipo|schein\w*|ausweis\w*|erste hilfe|führerschein\w*)\b/i.test(x.f.roh || x.f.text || ""); if (arzt && !auchSchein) return vorsorge(x);   // S1 25.12 (Z0) : « SiPo oder G25 » : der SiPo-Schein wird genannt, zur Untersuchung steht der Hinweis dabei ; Name und Datum einer Untersuchung nennt Wily in keinem Profil
      if (/ungeprüft|nicht geprüft/i.test(x.f.text || "")) {   // la règle du Prüfbüro du Zwilling (dokumentPruefung), sans la santé, comme lui
        const v0 = x.q.verwaltung, je = new Map(liste(v0.dokumentTypen).filter((t) => !istMedizinisch(t.kategorie)).map((t) => [t.id, t])), da = new Set(aktive(x).map((m) => txt(m.id)));
        const l = liste(v0.maDokumente).filter((d) => lebt(d) && je.has(d.typId) && da.has(txt(d.mitarbeiterId)) && ["ungeprueft", "unklar"].includes(dokumentPruefung(d)) && istPerson(x, "", d.mitarbeiterId)).sort((a, b) => txt(a.createdAt).localeCompare(txt(b.createdAt)));
        return satz(l.length ? `${zahlWort(l.length, "Dokument ist", "Dokumente sind")} noch nicht geprüft.` : x.f.person ? "Alle Dokumente sind geprüft." : "Alle Dokumente der Mitarbeiter sind geprüft.", l.map((d) => ({ text: `${nameVon(x, d.mitarbeiterId)}: ${txt(je.get(d.typId).name)}${datum(d.createdAt) ? `, vom ${datum(d.createdAt)}` : ""}`, ziel: DOK })), { ziel: DOK, grenze: `Ohne Gesundheits-Nachweise.${l.length ? " Abgelaufene Dokumente, die niemand geprüft hat, zählen mit." : ""}` });
      }
      if (/\babgelehnt\b/i.test(x.f.text || "")) {   // refusé à la vérification = « ungültig » (PRUEF_STATUS)
        const v0 = x.q.verwaltung, je = new Map(liste(v0.dokumentTypen).filter((t) => !istMedizinisch(t.kategorie)).map((t) => [t.id, t])), da = new Set(aktive(x).map((m) => txt(m.id)));
        const l = liste(v0.maDokumente).filter((d) => lebt(d) && je.has(d.typId) && da.has(txt(d.mitarbeiterId)) && dokumentPruefung(d) === "ungueltig" && istPerson(x, "", d.mitarbeiterId));
        return satz(l.length ? `${zahlWort(l.length, "Dokument ist", "Dokumente sind")} bei der Prüfung als ungültig markiert.` : "Kein Dokument ist bei der Prüfung als ungültig markiert.", l.map((d) => ({ text: `${nameVon(x, d.mitarbeiterId)}: ${txt(je.get(d.typId).name)}${datum(d.createdAt) ? `, vom ${datum(d.createdAt)}` : ""}`, ziel: DOK })), { ziel: DOK, grenze: "Ohne Gesundheits-Nachweise." });
      }
      const v = x.q.verwaltung, z = frist(x), aktiv = new Set(aktive(x).map((m) => txt(m.id)));
      // Tout ce qui a une échéance dans la fenêtre, avec la règle « un exemplaire plus long couvre » de la Verwaltung : laeuftAbListe reçoit une fenêtre d'alerte assez large.
      const ohneArzt = arzt ? `${vorsorge(x).kopf} ${vorsorge(x).grenze}` : "Ohne Gesundheits-Nachweise.", schein = fragtSchein(x), typen = liste(v.dokumentTypen).filter((t) => !istMedizinisch(t.kategorie) && !(schein && KEIN_SCHEIN.has(t.kategorie))).map((t) => ({ ...t, warnungTage: [x.f.person ? 4000 : 400] }));
      const l = laeuftAbListe(liste(v.maDokumente).filter((d) => aktiv.has(txt(d.mitarbeiterId)) && typen.some((t) => t.id === d.typId)), typen, x.leute, x.jetzt).concat(freieNachweise(x).filter((n) => n.bis && n.bis <= plusTage(x.heute, x.f.person ? 4000 : 400)).map((n) => ({ frei: true, maName: n.maName, mitarbeiterId: n.maId, typName: n.name, ablaufAm: n.bis, tage: Math.round((Date.parse(n.bis) - Date.parse(x.heute)) / 864e5) }))).filter((d) => istPerson(x, d.maName, d.mitarbeiterId));
      const bald = l.filter((d) => d.tage >= 0 && inZeit(d.ablaufAm, z)), weg = l.filter((d) => d.tage < 0);
      const zeile = (d) => ({ text: `${d.maName}: ${d.typName}, bis ${datum(d.ablaufAm)} (${tageWort(d.tage)})`, ziel: DOK, ...ding(!d.frei && txt(d.id) && `dokument:${txt(d.id)}`, `${d.maName}, ${d.typName}`, { id: d.mitarbeiterId, name: d.maName }) });
      // Le plus pressé d'abord (INFO-STANDARD §2) : ce qui est déjà périmé, puis la prochaine échéance.
      const wort1 = schein ? "Schein" : "Nachweis", wortN = schein ? "Scheine" : "Nachweise", nachTag = (a, b) => txt(a.ablaufAm).localeCompare(txt(b.ablaufAm)), kommt = `${bald.length ? zahlWort(bald.length, `${wort1} läuft`, `${wortN} laufen`) : `Kein ${wort1} läuft`} ${z.wort} ab`;
      // Z0 26.12 : « bis wann gilt der Schein von Elif » : das Datum selbst, nicht « läuft in 30 Tagen nicht ab »
      if (x.f.person && !x.f.zeit.genannt && /bis wann|gilt|gültig|wie lang/iu.test(x.f.roh || x.f.text || "")) { const g = `${x.f.roh || ""} ${x.f.text || ""}`, art = /sipo/iu.test(g) ? /sipo/iu : /aufsicht|(?:^|\s)sa(?:kra)?(?=\s|$)/iu.test(g) ? /aufsicht|sakra|(?:^|\s)sa(?=\s|$)/iu : /erste.?hilfe/iu.test(g) ? /erste.?hilfe/iu : null, p = l.filter((d) => !art || art.test(txt(d.typName))).sort((a, b) => txt(b.ablaufAm).localeCompare(txt(a.ablaufAm)));
        if (p.length === 1 || (art && p.length)) return satz(`${p[0].maName}: ${p[0].typName} ${p[0].tage < 0 ? `ist seit ${datum(p[0].ablaufAm)} abgelaufen` : `gilt bis ${datum(p[0].ablaufAm)}`}.`, l.filter((d) => d !== p[0]).sort(nachTag).map(zeile), { ziel: DOK, grenze: ohneArzt });
        if (art && !p.length) return satz(`${x.f.person}: Dafür ist kein Ablaufdatum eingetragen.`, l.sort(nachTag).map(zeile), { ziel: DOK, grenze: ohneArzt });
        if (p.length) return satz(`${p[0].maName}: ${zahlWort(p.length, "Nachweis", "Nachweise")} mit Ablaufdatum, als Nächstes ${p.at(-1).typName} am ${datum(p.at(-1).ablaufAm)}.`, [...p].reverse().map(zeile), { ziel: DOK, grenze: ohneArzt }); }
      // S2 26.12 : « wessen Erste-Hilfe-Schein läuft ab » bekam alle Scheine ; nur die genannte Art, und ein klares Nein, wenn es keinen gibt
      { const g = `${x.f.roh || ""} ${x.f.text || ""}`, A = [[/sipo/iu, "SiPo"], [/erste.?hilfe|ersthelfer/iu, "Erste Hilfe"], [/ketten ?säge/iu, "Kettensäge"], [/bahn ?übergang|(?:^|\s)büp?(?=\s|$)/iu, "BÜP"]].filter(([re]) => re.test(g)); if (!x.f.person && schein && A.length === 1) { const [re, art] = A[0], p = [...weg, ...bald].filter((d) => re.test(txt(d.typName))).sort(nachTag), nein = p.filter((d) => d.tage >= 0).length, alt = p.length - nein, spaeter = l.filter((d) => re.test(txt(d.typName)) && d.tage >= 0 && !bald.includes(d)).sort(nachTag); return satz(`${art}: ${p.length ? [alt ? `${zahlWort(alt, "Schein ist", "Scheine sind")} abgelaufen` : "", nein ? `${zahlWort(nein, "Schein läuft", "Scheine laufen")} ${z.wort} ab` : ""].filter(Boolean).join(", ") : `Kein Schein läuft ${z.wort} ab`}.`, [...p, ...spaeter.slice(0, 5)].map(zeile), { ziel: DOK, grenze: `${p.length || spaeter.length ? "" : "Mit Ablaufdatum ist dazu nichts eingetragen. "}${ohneArzt}` }); } }
      // Ein Zeitraum ist genannt (Z3 24.12, « Welche Scheine laufen im Dezember ab? ») : erst was in ihm endet, je Sorte gezählt, dann das alte.
      if (schein && x.f.zeit.genannt && bald.some((d) => !d.frei)) {   // die Zahl ist die der Zeile in der Lage : die Scheine der Verwaltung ; selbst eingetragene stehen dabei, mit eigener Zahl
        const amt = bald.filter((d) => !d.frei).sort(nachTag), frei = bald.filter((d) => d.frei).sort(nachTag), n = einmal(amt.map((d) => d.mitarbeiterId)).length;
        return satz(`${zahlWort(amt.length, "Schein läuft", "Scheine laufen")} ${z.wort} ab${amt.length > 1 ? `, bei ${zahlWort(n, "Person", "Personen")}` : ""}.${frei.length ? ` Dazu ${zahlWort(frei.length, "selbst eingetragener", "selbst eingetragene")}.` : ""}${weg.length ? ` Schon abgelaufen: ${weg.length}.` : ""}`,
          [...(amt.length > 8 ? zaehlen(amt, (d) => txt(d.typName)).map(([name, k]) => ({ text: `${k} × ${name}`, ziel: DOK })) : []), ...[...amt, ...frei, ...weg.sort(nachTag)].map(zeile)], { ziel: DOK, grenze: ohneArzt });
      }
      return satz(weg.length ? `${zahlWort(weg.length, `${wort1} ist`, `${wortN} sind`)} schon abgelaufen${bald.length ? `, ${bald.length} ${bald.length === 1 ? "läuft" : "laufen"} ${z.wort} ab` : `. ${kommt}`}.` : `${kommt}.`,
        [...weg.sort(nachTag), ...bald.sort(nachTag)].map(zeile), { ziel: DOK, grenze: ohneArzt });
    },
  },
  "pers-f2": {
    titel: "Nicht planbar", quelle: "Verwaltung (Pflicht-Nachweise je Funktion)", braucht: ["verwaltung", "stammdaten"], ansichtFrei: NUR_SCHEINE,
    leser(x) {
      // Z0 24.12 : « Wer ist nächsten Monat nicht planbar? » gab den Stand von heute unter « Januar 2027 ». Ein genannter Zeitraum in der Zukunft : der Stand an seinem letzten Tag, was bis dahin abläuft zählt mit.
      const z = x.f.zeit && x.f.zeit.genannt ? zeitraum(x.f, "monat") : null, spaeter = z && z.bis > x.heute ? z : null;
      const { liste: l, offen } = spaeter ? gesperrte(x.q.verwaltung, aktive(x), new Date(`${spaeter.bis}T12:00:00`), x.sd.einstellungen || null) : sperren(x), vor = spaeter ? `${spaeter.wort}: ` : "", dann = spaeter ? { grenze: `Gerechnet für den ${datum(spaeter.bis)}: Nachweise, die bis dahin ablaufen, zählen mit.${offen ? ` ${nachweiseOffenText()}.` : ""}` } : OFFEN(offen);
      if (/^dokumente personal\b/.test(txt(x.f.text))) {   // Recht 6 (Chef 24.12., 18:44) : « Welche Dokumente fehlen? » der Verwaltung ; ein Gesundheits-Nachweis heißt hier nur « Pflichtnachweis », ohne Datum
        const wen = x.f.person || "", eine = wen ? l.filter((p) => gleicherName(p.name, wen)) : l;
        if (wen) return satz(eine.length ? `${wen}: Es fehlt ein Pflicht-Nachweis oder er ist abgelaufen.` : offen ? `Ob bei ${wen} ein Pflicht-Nachweis fehlt, kann ich nicht sagen.` : `Bei ${wen} fehlt kein Pflicht-Nachweis.`, eine.flatMap((p) => gruendeFuer("", x.q.verwaltung, p.gruende)).map((text) => ({ text, ziel: DOK })), { ziel: DOK, grenze: [offen ? `${nachweiseOffenText()}.` : "", "Lohn und Gesundheit nenne ich hier nicht."].filter(Boolean).join(" ") });
        const z = l.map((p) => ({ text: `${p.name}: ${gruendeFuer("", x.q.verwaltung, p.gruende).join(", ")}`, ziel: DOK })), grenze = [offen ? `${nachweiseOffenText()}.` : "", "Gezählt sind die Pflicht-Nachweise je Funktion. Lohn und Gesundheit nenne ich hier nicht."].filter(Boolean).join(" ");
        return satz(l.length ? `Beim Personal fehlt bei ${zahlWort(l.length, "Person", "Personen")} ein Pflicht-Nachweis oder er ist abgelaufen.` : offen ? "Ob beim Personal ein Pflicht-Nachweis fehlt, kann ich nicht sagen." : "Beim Personal fehlt kein Pflicht-Nachweis.", z, { ziel: DOK, grenze });
      }
      // Z3 24.12 : « Wer darf ab dem 1. Januar nicht mehr arbeiten? » : auch wessen Schein bis dahin endet und wen keine Sperre zurückhält. Sonst hieße es « alle planbar », und 46 Personen haben keinen gültigen Schein mehr.
      if (spaeter) {
        const v = x.q.verwaltung, da = new Set(l.map((p) => txt(p.id))), stehtSchon = (d) => da.has(txt(d.maId)), enden = scheineZwischen({ maDokumente: v.maDokumente, dokumentTypen: v.dokumentTypen, mitarbeiter: aktive(x), jetzt: x.jetzt, von: x.heute, bis: plusTage(spaeter.von, spaeter.art === "tag" ? -1 : 0) }).filter((d) => !stehtSchon(d));
        const leute = einmal(enden.map((d) => d.maId)); if (leute.length) return satz(`${vor}${l.length ? `${zahlWort(l.length, "Person ist", "Personen sind")} nicht oder nur teilweise planbar. Dazu endet bei ` : "Bei "}${zahlWort(leute.length, "Person", "Personen")}${l.length ? "" : " endet"} vorher ein Schein, ohne neuen Schein dürfen sie diese Arbeit nicht machen.`,
          [...l.map((p) => ({ text: `${p.name}${nurAls(p)}: ${gruende(x, p.gruende).join(", ")}`, ziel: DOK })), ...leute.map((id) => { const k = enden.filter((d) => d.maId === id); return { text: `${k[0].name}: ${k.map((d) => `${d.typ} bis ${datum(d.bis)}`).join(", ")}`, ziel: DOK }; })], { ziel: DOK, grenze: `Die Plansperre hält sie nicht von selbst zurück.${offen ? ` ${nachweiseOffenText()}.` : ""}` });
      }
      if (!l.length) return satz(offen ? `${vor}Ob alle planbar sind, kann ich nicht sagen.` : `${vor}Alle aktiven Mitarbeiter sind planbar.`, [], { ziel: DOK, ...dann });
      return satz(`${vor}${zahlWort(l.length, "Person ist", "Personen sind")} nicht oder nur teilweise planbar.`,
        l.map((p) => ({ text: `${p.name}${nurAls(p)}: ${gruende(x, p.gruende).join(", ")}`, ziel: DOK })), { ziel: DOK, ...dann });
    },
  },
  "pers-f3": {
    titel: "Planbar werden", quelle: "Verwaltung (Pflicht-Nachweise je Funktion)", braucht: ["verwaltung", "stammdaten"],
    leser(x) {
      const { liste: l, offen } = sperren(x);
      if (!x.f.person) return l.length ? rueckfrage("Für welche Person? Diese sind gerade nicht voll planbar:", l.map((p) => p.name)) : satz(offen ? "Ob alle planbar sind, kann ich nicht sagen." : "Alle aktiven Mitarbeiter sind planbar.", [], { ziel: DOK, ...OFFEN(offen) });
      const p = l.find((y) => gleicherName(y.name, x.f.person));
      if (!p && offen) return satz(`Bei ${x.f.person} kann ich nicht alles prüfen.`, [], { ziel: DOK, ...OFFEN(offen) });
      if (!p) {   // planbar heißt nicht: alles gültig. Was abgelaufen ist und nicht sperrt, steht dabei, wie auf dem Schirm.
        const v = x.q.verwaltung, typen = liste(v.dokumentTypen).filter((t) => !istMedizinisch(t.kategorie)), weg = laeuftAbListe(liste(v.maDokumente).filter((d) => typen.some((t) => t.id === d.typId)), typen, x.leute, x.jetzt).filter((d) => d.tage < 0 && istPerson(x, d.maName, d.mitarbeiterId));
        return satz(`${x.f.person} ist planbar, es fehlt kein Pflicht-Nachweis${weg.length ? `. ${zahlWort(weg.length, "Nachweis ist", "Nachweise sind")} aber abgelaufen` : ""}.`, weg.map((d) => ({ text: `${d.typName}: abgelaufen am ${datum(d.ablaufAm)}`, ziel: DOK })), { ziel: DOK });
      }
      const g = gruende(x, p.gruende);
      return satz(`${p.name} fehlt noch: ${g.join(", ")}.`, !nurAls(p) ? [{ text: "Bis dahin für keine Funktion planbar.", ziel: DOK }] : liste(p.gesperrteFunktionen).map((c) => ({ text: `Nicht planbar als ${funktionsLabel(c)}`, ziel: DOK })), { ziel: DOK });
    },
  },
  "pers-f4": {
    titel: "Unterweisungen", quelle: "Wochenplan (Einweisung je Schicht), Verwaltung (Unterweisungen mit Ablauf)", braucht: ["plan", "verwaltung"],
    leser(x) {
      const g = zeitraum(x.f), z = x.f.zeit.genannt || g.von >= x.heute ? g : { ...g, von: x.heute };
      const tage = wochenIn(x, z).flatMap((w) => einweisungFehltListe(w, x.jetzt) || []).filter((e) => inZeit(e.tag, z) && istOrt(x, e.baustelle));
      // Les personnes planifiées là-bas dont une Unterweisung est expirée au jour de leur Schicht.
      const leute = new Map(); for (const e of schichtenIn(x, z)) if (istOrt(x, e.baustelle) && txt(e.maId) && !leute.has(txt(e.maId))) leute.set(txt(e.maId), e);
      const jeThema = new Map();
      for (const s of liste(x.q.verwaltung.schulungen).filter(lebt)) for (const id of txt(s.mitarbeiterId) ? [txt(s.mitarbeiterId)] : [...leute.keys()]) {
        if (!leute.has(id) || !s.ablaufAm) continue; const k = `${id}|${txt(s.thema).toLowerCase()}`, alt = jeThema.get(k); if (!alt || txt(s.ablaufAm) > txt(alt.ablaufAm)) jeThema.set(k, { ...s, id });
      }
      const weg = [...jeThema.values()].filter((s) => unterweisungStand(s.ablaufAm, new Date(`${leute.get(s.id).iso}T12:00:00`)).stand === "abgelaufen");
      const ort = x.f.baustelle ? ` für ${x.f.baustelle}` : "";
      if (!tage.length && !weg.length) return satz(`${z.wort}${ort}: Keine Unterweisung fehlt, soweit eingetragen.`, [], { ziel: SCHULUNG, grenze: "Welche Unterweisungen eine Baustelle verlangt, steht nicht als Liste in der App. Geprüft sind: offene Einweisung im Wochenplan und abgelaufene Unterweisungen." });
      return satz(`${z.wort}${ort}: ${[tage.length ? `an ${zahlWort(tage.length, "Tag", "Tagen")} ist die Einweisung offen` : "", weg.length ? zahlWort(weg.length, "Unterweisung ist abgelaufen", "Unterweisungen sind abgelaufen") : ""].filter(Boolean).join(", ")}.`,
        [...tage.map((e) => ({ text: `${tagWort(e.tag)}, ${e.baustelle || "ohne Baustelle"}: Einweisung offen`, ziel: { view: "plan" } })), ...weg.map((s) => ({ text: `${nameVon(x, s.id)}: ${txt(s.thema)}, abgelaufen am ${datum(s.ablaufAm)}`, ziel: SCHULUNG }))], { ziel: SCHULUNG });
    },
  },
  "pers-f5": {
    titel: "Resturlaub", quelle: "Verwaltung (Urlaubskonto), Anträge, Bürotage", braucht: ["verwaltung", "antraege", "buero", "stammdaten"],
    leser(x) {
      const v = x.q.verwaltung, ziel = { view: "urlaubverw" };
      const M = resturlaubJeName({ mitarbeiter: aktive(x), urlaubKonto: v.urlaubKonto || {}, antraege: x.q.antraege, buero: x.q.buero, schulungen: v.schulungen || [], sd: x.sd, now: x.jetzt });
      const l = [...M].map(([name, r]) => ({ name, ...r })).filter((r) => istPerson(x, r.name));
      const unbekannt = l.filter((r) => r.unbekannt), mit = l.filter((r) => !r.unbekannt && r.wert > 0).sort((a, b) => b.wert - a.wert || a.name.localeCompare(b.name));
      const tage = (n) => `${zahl(n, Number.isInteger(n) ? 0 : 1)} ${n === 1 ? "Tag" : "Tage"}`;
      const t = txt(x.f.text), sonder = urlaubsKonto(x, l, t, tage, ziel); if (sonder) return sonder;
      if (x.f.person) { const r = l[0]; return !r ? satz(`${x.f.person} steht nicht bei den aktiven Mitarbeitern.`, [], { ziel }) : r.unbekannt ? satz(`${r.name}: Der Urlaubsanspruch ist nicht eingetragen, deshalb gibt es keinen Rest.`, [], { ziel, ...(["verwaltung", "chefin"].includes(x.drole) ? { grenze: `Sag zum Beispiel: Setz den Urlaubsanspruch von ${r.name} auf 28 Tage.` } : {}) }) : satz(`${r.name} hat noch ${tage(r.wert)} Urlaub.`, [], { ziel }); }
      if (!mit.length) return unbekannt.length ? { gemessen: true, leer: true, kopf: `Resturlaub: Bei ${zahlWort(unbekannt.length, "Person", "Personen")} ist kein Anspruch eingetragen, deshalb gibt es dort keinen Rest.`, zeilen: [], ziel, stelle: unbekannt[0].name, ...(l.length > unbekannt.length ? { grenze: `Von den anderen ${l.length - unbekannt.length} hat niemand mehr Resturlaub.` } : {}) } : satz("Niemand hat noch Resturlaub.", [], { ziel });
      return satz(`${zahlWort(mit.length, "Person hat", "Personen haben")} noch Resturlaub, zusammen ${tage(mit.reduce((s, r) => s + r.wert, 0))}.`, mit.map((r) => ({ text: `${r.name}: ${tage(r.wert)}`, ziel })),
        { ziel, ...(unbekannt.length ? { grenze: `Bei ${zahlWort(unbekannt.length, "Person", "Personen")} fehlt der Anspruch, sie sind nicht mitgezählt.` } : {}) });
    },
  },
  "pers-f6": {
    titel: "Offene Anträge", quelle: "Anträge (Abwesenheit, Schicht-Tausch und andere)", braucht: ["antraege", "sonstige"], gern: ["plan"],
    leser(x) {
      if (/Stand Urlaub/.test(x.f.text) && x.f.person) return standUrlaub(x);
      if (/\babgelehnt\b/.test(txt(x.f.text))) {   // le jour et la personne ; le motif reste dans la demande
        const l = x.q.antraege.filter((a) => lebt(a) && a.typ === "urlaub" && a.status === "abgelehnt" && (!x.f.zeit.genannt || inZeit(a.von, zeitraum(x.f))) && istPerson(x, a.name, a.maId || a.mitarbeiterId)).sort((a, b) => txt(b.von).localeCompare(txt(a.von))), wer = x.f.person ? `Von ${x.f.person} ` : "";
        return satz(l.length ? `${wer}${wer ? (l.length === 1 ? "ist" : "sind") : ""} ${zahlWort(l.length, "Urlaubsantrag", "Urlaubsanträge")}${wer ? "" : l.length === 1 ? " ist" : " sind"} abgelehnt.`.trim().replace(/\s+/g, " ") : `${wer}${wer ? "ist kein" : "Kein"} Urlaubsantrag${wer ? "" : " ist"} abgelehnt.`, l.map((a) => ({ text: `${txt(a.name)}: ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}`, ziel: { view: "antr" } })), { ziel: { view: "antr" }, grenze: "Den Grund nenne ich hier nicht, er steht im Antrag." });
      }
      const neuKrank = krankEingang(x); if (neuKrank) return neuKrank;
      const nurUrlaub = /nur Urlaub/i.test(x.f.text) || (/\burlaubs?\s?antr[aä]e?g/i.test(txt(x.f.roh)) && !/krank|tausch|vorschuss|andere|\bund\b/i.test(txt(x.f.roh))), ziel = { view: "antr" }, alle = nurUrlaub ? [] : antraegeFuer(x.q.sonstige, x.drole).filter((a) => lebt(a) && nachStichtag(a) && antragWartetAufEntscheidung(a.status) && istPerson(x, a.name || a.maName, a.maId || a.mitarbeiterId));
      // Une avance est de la paie : comptée à part, sans nom (la règle du Planspiel : direkt/profile/zaehlen.js, « Lohn » à part).
      const vorn = alle.filter((a) => a.typ !== "vorschuss"), lohn = alle.length - vorn.length;
      const abw = x.q.antraege.filter((a) => lebt(a) && nachStichtag(a) && (!nurUrlaub || a.typ === "urlaub") && abwesenheitUnentschieden(a.status) && istPerson(x, a.name, a.maId || a.mitarbeiterId));
      const verdeckt = (p) => ANTRAG_TYP.some((t) => !sichtbarTyp(p, t)), zu = !nurUrlaub && verdeckt(x.drole) ? `Andere Anträge, zum Beispiel Schicht-Tausch, siehst du nicht. ${sehenKann(BUERO_PROFILE.filter((p) => !verdeckt(p)), x.drole, "pers-f6")}` : "";
      const andere = vorn, grenze = ["Beträge und Gründe nenne ich hier nicht.", zu, lohn ? `Dazu ${zahlWort(lohn, "Antrag", "Anträge")} aus dem Lohn, hier nicht gezählt.` : ""].filter(Boolean).join(" ");
      const wort = (a) => (["urlaub", "krank", "abwesend"].includes(a.typ) ? "Abwesenheit" : a.typ === "zeit" || a.typ === "zeitmeldung" ? "Zeitmeldung" : "Antrag");
      // Pourquoi ça presse : la personne est encore au plan ces jours-là.
      const imPlan = (a) => { const von = txt(a.von).slice(0, 10), bis = txt(a.bis || a.von).slice(0, 10); if (!von) return ""; const n = einmal(schichtenIn(x, { von, bis }).filter((e) => (txt(e.maId) && txt(a.maId || a.mitarbeiterId) ? txt(e.maId) === txt(a.maId || a.mitarbeiterId) : gleicherName(e.name, a.name))).map((e) => e.iso)).length; return n ? `, steht an ${zahlWort(n, "Tag", "Tagen")} noch im Wochenplan` : ""; };
      const zeilen = [...abw.map((a) => ({ seit: txt(a.createdAt || a.ts), text: `${txt(a.name) || "ohne Namen"}: ${wort(a)}${a.von ? ` ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}` : ""}${imPlan(a)}`, ...ding(txt(a.id) && `abwesenheit:${txt(a.id)}`, txt(a.name), { id: a.maId || a.mitarbeiterId, name: a.name }) })),
        ...andere.map((a) => ({ seit: txt(a.createdAt || a.ts), text: `${txt(a.name || a.maName) || nameVon(x, a.mitarbeiterId || a.maId)}: ${typInfo(a.typ).label}`, ...ding(txt(a.id) && `antrag:${txt(a.id)}`, txt(a.name || a.maName), { id: a.maId || a.mitarbeiterId, name: a.name || a.maName }) }))]
        .sort((a, b) => a.seit.localeCompare(b.seit)).map(({ ding: d, ...l }) => ({ ...(d ? { ding: d } : {}), text: `${l.text}${l.seit ? `, eingegangen ${zeitpunkt(l.seit)}${wartetSeit(x, l.seit) ? `, ${wartetSeit(x, l.seit)}` : ""}` : ""}`, ziel }));
      if (!zeilen.length && zu) return siehtNicht("Die offenen Anträge", `Zu Abwesenheiten wartet keiner. ${zu}`, ziel);
      if (!zeilen.length) return satz(nurUrlaub ? "Kein Urlaubsantrag wartet auf eine Entscheidung." : "Kein Antrag wartet auf eine Entscheidung.", [], { ziel, ...(lohn ? { grenze } : {}) });
      return satz(`${zahlWort(zeilen.length, nurUrlaub ? "Urlaubsantrag wartet" : "Antrag wartet", nurUrlaub ? "Urlaubsanträge warten" : "Anträge warten")} auf eine Entscheidung.`, zeilen, { ziel, grenze });
    },
  },
  "pers-f7": {
    titel: "Schutzausrüstung", quelle: "Verwaltung (Bestellungen von Schutzausrüstung und Kleidung)", braucht: ["verwaltung"],
    leser(x) {
      if (/^(?:⇢\S+\s+)?bestand /.test(txt(x.f.text))) return psaBestand(x);
      const jahr = (/^\d{4}/.exec(x.f.zeit.genannt === "monat" ? x.f.zeit.monat : x.heute) || [])[0], ziel = { view: "psakleidung" };
      const z = x.f.zeit.genannt === "monat" ? zeitraum(x.f) : { von: `${jahr}-01-01`, bis: `${jahr}-12-31`, wort: `Im Jahr ${jahr}` };
      if (!Array.isArray(x.q.verwaltung.psaBestellungen)) return leerImFeld("Es ist noch keine Bestellung für Kleidung und Schutzausrüstung eingetragen.", ziel);
      if (/bestellkette/.test(x.f.text || "")) { const k = ketteAntwort(x.q.verwaltung.psaBestellungen.filter(lebt), txt(x.f.text).replace(/^.*?bestellkette\s*/, ""), { zahl }); return satz(k.kopf, k.zeilen.map((r) => ({ text: r.text, ziel })), { ziel, max: 15, grenze: "Gezählt sind die Bestellungen unter „PSA & Kleidung“. Einen Liefertag führt die App nicht." }); }   // Z1 26.12
      if (/bestellliste/.test(x.f.text || "")) {   // was bestellt wurde, mit Stand : der Betrag steht in der Frage nach den Kosten
        const l = x.q.verwaltung.psaBestellungen.filter((b) => lebt(b) && b.status !== "offen" && inZeit(b.datum || b.bestelltAm || b.createdAt, z)).sort((a, b) => txt(b.datum || b.createdAt).localeCompare(txt(a.datum || a.createdAt)));
        return satz(`${z.wort.replace(/^./, (c) => c.toUpperCase())} ${l.length ? `${l.length === 1 ? "ist eine Bestellung" : `sind ${l.length} Bestellungen`}` : "ist keine Bestellung"} für Kleidung und Schutzausrüstung eingetragen.`, l.map((b) => ({ text: `${txt(b.artikelName) || "ohne Namen"}${+b.menge ? `, ${zahl(+b.menge)} Stück` : ""}, vom ${datum(b.datum || b.bestelltAm || b.createdAt)}: ${b.status === "geliefert" ? "geliefert" : "noch nicht geliefert"}`, ziel })), { ziel });
      }
      if (/brauch|offen|fehl/i.test(x.f.text || "")) {   // la commande ne nomme personne : qui en a besoin, l'app ne le sait pas
        const auf = x.q.verwaltung.psaBestellungen.filter((b) => lebt(b) && b.status !== "geliefert").sort((a, b) => txt(a.datum || a.createdAt).localeCompare(txt(b.datum || b.createdAt)));
        return satz(auf.length ? `${zahlWort(auf.length, "Bestellung", "Bestellungen")} für Kleidung und Schutzausrüstung ${auf.length === 1 ? "ist" : "sind"} noch nicht geliefert.` : "Keine Bestellung für Kleidung und Schutzausrüstung ist offen.", auf.map((b) => ({ text: `${txt(b.artikelName) || "ohne Namen"}${+b.menge ? `, ${zahl(+b.menge)} Stück` : ""}${datum(b.datum || b.createdAt) ? `, vom ${datum(b.datum || b.createdAt)}` : ""}`, ziel })), { ziel, grenze: /lieferung/.test(x.f.text || "") ? "Den Tag einer Lieferung führt die App nicht. Bestellungen gibt es hier nur für Kleidung und Schutzausrüstung." : "Wer noch etwas braucht, steht nicht in der App. Eine Bestellung nennt nur den Artikel." });
      }
      const l = x.q.verwaltung.psaBestellungen.filter((b) => lebt(b) && inZeit(b.datum || b.bestelltAm || b.createdAt, z));
      const geliefert = psaBestellungenSumme(l, { nur: "geliefert" }), offen = psaBestellungenSumme(l.filter((b) => b.status !== "geliefert")), ohne = l.filter((b) => b.betrag == null || b.betrag === "").length;
      const je = new Map(); for (const b of l) je.set(txt(b.artikelName) || "ohne Namen", (je.get(txt(b.artikelName) || "ohne Namen") || 0) + (+b.betrag || 0));
      if (!l.length) return satz(`${z.wort}: Es ist keine Bestellung eingetragen.`, [], { ziel });
      return satz(`${z.wort}: ${euro(geliefert)} geliefert${offen ? `, ${euro(offen)} noch offen` : ""}.`, [...je].sort((a, b) => b[1] - a[1]).map(([n, b]) => ({ text: `${n}: ${euro(b)}`, ziel })),
        { ziel, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Bestellung", "Bestellungen")} fehlt der Betrag.` } : {}) });
    },
  },
  "pers-f9": {
    titel: "Mitarbeiter", quelle: "Stammdaten (aktive Mitarbeiter)", ansicht: "stamm", braucht: ["stammdaten"],
    leser(x) {
      const l = aktive(x), buero = l.filter((m) => istBuero(m)).length, ziel = { view: "stamm" };
      if (!l.length) return satz("In den Stammdaten steht kein aktiver Mitarbeiter.", [], { ziel });
      return satz(`${zahlWort(l.length, "Mitarbeiter ist", "Mitarbeiter sind")} aktiv.`, buero ? [{ text: `Für Baustellen: ${l.length - buero}`, ziel }, { text: `Im Büro: ${buero}`, ziel }] : [], { ziel });
    },
  },
  "pers-f11": {
    titel: "Telefonnummer", quelle: "Stammdaten", ansicht: "stamm", braucht: ["stammdaten"],
    leser(x) {
      const ziel = { view: "stamm" }; if (!x.f.person && /^ohne\b/.test(txt(x.f.text))) { const da = aktive(x), l = da.filter((m) => !txt(m.tel)).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b)); return satz(l.length ? `Bei ${zahlWort(l.length, "Person", "Personen")} ist keine Telefonnummer eingetragen.` : `Bei allen ${da.length} aktiven Mitarbeitern ist eine Telefonnummer eingetragen.`, l.map((text) => ({ text, ziel })), { ziel, max: 30 }); }
      if (!x.f.person) return rueckfrage("Von welcher Person?"); if (/\bmail\b/i.test(x.f.text)) return kontaktVon(x, true);
      const m = aktive(x).find((p) => gleicherName(p.name, x.f.person)); if (!m) return satz(`${x.f.person} steht nicht bei den aktiven Mitarbeitern.`, [], { ziel });
      return satz(txt(m.tel) ? `${txt(m.name)}: ${txt(m.tel)}` : `${txt(m.name)}: Es ist keine Telefonnummer eingetragen.`, [], { ziel });
    },
  },
  "pers-f10": {
    titel: "Neue Mitarbeiter", quelle: "Stammdaten (Eintritt)", ansicht: "stamm", braucht: ["stammdaten"],
    leser(x) {
      const ziel = { view: "stamm" }, jahr = x.heute.slice(0, 4), z = /dieses jahr/i.test(txt(x.f.text)) ? { von: `${jahr}-01-01`, bis: `${jahr}-12-31`, wort: `Im Jahr ${jahr}` } : x.f.zeit.genannt ? zeitraum(x.f) : { von: plusTage(x.heute, -90), bis: plusTage(x.heute, 60), wort: "In den letzten 90 Tagen" }, alle = aktive(x), ohne = alle.filter((m) => !datum(m.eintritt)).length;
      const l = alle.filter((m) => inZeit(m.eintritt, z)).sort((a, b) => txt(b.eintritt).localeCompare(txt(a.eintritt))), da = l.filter((m) => txt(m.eintritt) <= x.heute).length, kommt = l.length - da;
      if (ohne === alle.length) return leerImFeld("Wer neu ist, kann ich nicht sagen: Bei niemandem ist der Eintritt eingetragen.", ziel);
      return satz(`${z.wort}: ${da ? zahlWort(da, "Person hat", "Personen haben") : "Niemand hat"} neu angefangen${kommt ? `, ${kommt} ${kommt === 1 ? "kommt" : "kommen"} noch` : ""}.`, l.map((m) => ({ text: `${txt(m.name)}: ${txt(m.eintritt) <= x.heute ? "seit" : "ab"} ${datum(m.eintritt)}`, ziel })), { ziel, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Person", "Personen")} fehlt der Eintritt.` } : {}) });
    },
  },
  "pers-f8": {
    titel: "Schulungen", quelle: "Verwaltung (Schulungen)", braucht: ["verwaltung", "stammdaten"],
    leser(x) {
      if (!Array.isArray(x.q.verwaltung.schulungen)) return leerImFeld("Es ist noch keine Schulung eingetragen.", SCHULUNG);
      const alle = schulungenAngereichert(x.q.verwaltung.schulungen.filter(lebt), x.leute, x.jetzt).filter((s) => !x.f.person || (s.maName && istPerson(x, s.maName, s.mitarbeiterId)));
      const ende = (s) => txt(s.bis || s.bisDatum || s.von || s.datum).slice(0, 10);
      if (x.f.zeit.genannt) {   // « Welche Schulungen sind im Januar? » : was den genannten Zeitraum berührt
        const z = zeitraum(x.f), anf = (s) => txt(s.von || s.datum || s.bis || s.bisDatum).slice(0, 10), l = alle.filter((s) => anf(s) && anf(s) <= z.bis && ende(s) >= z.von).sort((a, b) => anf(a).localeCompare(anf(b)));
        return satz(l.length ? `${z.wort}: ${zahlWort(l.length, "Schulung ist", "Schulungen sind")} eingetragen.` : `${z.wort}: Keine Schulung ist eingetragen.`, l.map((s) => ({ text: `${txt(s.thema)}, ${s.mitarbeiterId ? s.maName : "alle"}: ${anf(s) === ende(s) ? datum(anf(s)) : `${datum(anf(s))} bis ${datum(ende(s))}`}`, ziel: SCHULUNG })), { ziel: SCHULUNG });
      }
      const laufend = alle.filter((s) => ende(s) >= x.heute).sort((a, b) => ende(a).localeCompare(ende(b)));
      const gueltig = alle.filter((s) => s.ablaufAm && ende(s) < x.heute).sort((a, b) => txt(a.ablaufAm).localeCompare(txt(b.ablaufAm)));
      const wer = (s) => (s.mitarbeiterId ? s.maName : "alle");
      if (/auffrischen/.test(x.f.text || "")) {   // la plus récente par personne et par thème ; périmée ou bientôt
        const da = new Set(aktive(x).map((m) => txt(m.id))), je = new Map(); for (const s of alle) { if (!s.ablaufAm || (txt(s.mitarbeiterId) && !da.has(txt(s.mitarbeiterId)))) continue; const k = `${txt(s.mitarbeiterId)}|${txt(s.thema).toLowerCase()}`, alt = je.get(k); if (!alt || txt(s.ablaufAm) > txt(alt.ablaufAm)) je.set(k, s); }
        const bis = plusTage(x.heute, 30), l = [...je.values()].filter((s) => txt(s.ablaufAm).slice(0, 10) <= bis).sort((a, b) => txt(a.ablaufAm).localeCompare(txt(b.ablaufAm))), weg = l.filter((s) => txt(s.ablaufAm).slice(0, 10) < x.heute).length;
        return satz(!l.length ? "Keine Unterweisung und keine Schulung ist abgelaufen oder läuft in den nächsten 30 Tagen ab." : `${zahlWort(l.length, "Unterweisung oder Schulung muss", "Unterweisungen oder Schulungen müssen")} erneuert werden${!weg ? "" : l.length === 1 ? ", sie ist schon abgelaufen" : `, ${weg} davon ${weg === 1 ? "ist" : "sind"} schon abgelaufen`}.`, l.map((s) => ({ text: `${wer(s)}: ${txt(s.thema)}, ${txt(s.ablaufAm).slice(0, 10) < x.heute ? "abgelaufen am" : "gilt bis"} ${datum(s.ablaufAm)}`, ziel: SCHULUNG })), { ziel: SCHULUNG, max: 30, grenze: "Gezählt ist, was ein Ablaufdatum hat." });
      }
      if (/termine/.test(x.f.text || "") && x.f.zeit.genannt) {
        const z = zeitraum(x.f), von = (s) => txt(s.von || s.datum).slice(0, 10), l = alle.filter((s) => von(s) && von(s) <= z.bis && (ende(s) || von(s)) >= z.von).sort((a, b) => von(a).localeCompare(von(b)));
        return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Schulung ist", "Schulungen sind") : "Keine Schulung ist"} eingetragen.`, l.map((s) => ({ text: `${txt(s.thema)}, ${wer(s)}: ${datum(von(s))}${ende(s) && ende(s) !== von(s) ? ` bis ${datum(ende(s))}` : ""}`, ziel: SCHULUNG })), { ziel: SCHULUNG });
      }
      return satz(laufend.length ? `${zahlWort(laufend.length, "Schulung läuft oder kommt", "Schulungen laufen oder kommen")}, die nächste endet am ${datum(ende(laufend[0]))}.` : `Keine Schulung läuft oder ist geplant${gueltig.length ? `, ${zahlWort(gueltig.length, "Nachweis hat", "Nachweise haben")} ein Ablaufdatum` : ""}.`,
        [...laufend.map((s) => ({ text: `${txt(s.thema)}, ${wer(s)}: endet am ${datum(ende(s))}`, ziel: SCHULUNG })), ...gueltig.map((s) => ({ text: `${txt(s.thema)}, ${wer(s)}: gültig bis ${datum(s.ablaufAm)}${s.tage < 0 ? " (abgelaufen)" : ""}`, ziel: SCHULUNG }))], { ziel: SCHULUNG });
    },
  },
};

/** « Welche Krankmeldungen sind heute seit 12:00 Uhr eingegangen? » (Z0, 25.12.2026) : nur Krankmeldungen, nach der Uhr ihres Eingangs in Berlin ; vorher kamen alle offenen Anträge. Nur wer Krankmeldungen liest ; nie ein Grund. */
function krankEingang(x) {
  const t = txt(x.f.text); if (!/\bkrankmeldung(?:en)?\b/iu.test(t) || !/\b(?:eingegangen|reingekommen|gekommen|neue?)\b/iu.test(t) || !darfKrankZahl(x.drole)) return null;
  const u = /\bseit\s+(\d{1,2})(?::(\d{2}))?\s*uhr/iu.exec(t), ab = u ? `${u[1].padStart(2, "0")}:${u[2] || "00"}` : "", z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: x.heute };
  const wann = (a) => { const d = new Date(txt(a.erstellt || a.createdAt || a.ts)); return Number.isNaN(+d) ? null : { tag: berlinTag(d), uhr: new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d) }; };
  const alle = x.q.antraege.filter((a) => lebt(a) && a.typ === "krank").map((a) => ({ a, w: wann(a) })), l = alle.filter(({ w }) => w && inZeit(w.tag, z) && (!ab || w.uhr >= ab)).sort((p, q) => `${q.w.tag}${q.w.uhr}`.localeCompare(`${p.w.tag}${p.w.uhr}`)), ohne = alle.filter(({ w }) => !w).length;
  const wort = `${z.von === x.heute && z.bis === x.heute ? "Heute" : z.von === z.bis ? `Am ${datum(z.von)}` : `Vom ${datum(z.von)} bis ${datum(z.bis)}`}${ab ? ` seit ${ab} Uhr` : ""}`, ziel = { view: "antr" };
  return satz(l.length ? `${wort} ${l.length === 1 ? "ist eine Krankmeldung" : `sind ${zahlWort(l.length, "Krankmeldung", "Krankmeldungen")}`} eingegangen.` : `${wort} ist keine Krankmeldung eingegangen.`, l.map(({ a, w }) => ({ text: `${txt(a.name) || "ohne Namen"}: ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}, eingegangen ${z.von === z.bis ? "" : `${datum(w.tag)} `}um ${w.uhr} Uhr`, ziel })), { ziel, grenze: `Gezählt sind Krankmeldungen in der App, keine Nachricht im Chat.${ohne ? ` Bei ${zahlWort(ohne, "Krankmeldung", "Krankmeldungen")} fehlt die Uhrzeit des Eingangs.` : ""}` });
}
