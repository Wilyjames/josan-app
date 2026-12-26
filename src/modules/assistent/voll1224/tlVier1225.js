// ============================================================
//  DER TEAMLEITER, VIERTE LISTE (MA-3, 25.12.2026, 40 Sätze mit Tippfehlern und Dialekt). PUR. Gerufen von tlAuftrag1225.js, vor den drei anderen Listen.
//  Kurz getippt, das Wichtigste zuerst : « maßnahme testdorf neue lampen bis 5.1. linus verantwortlich », « alle in testdorf: helmpflicht ».
//  → null · Text des klaren Satzes
// ============================================================
/** Häufig vertippt : nur ganze Wörter, die es so nicht gibt. */
import { euroGesagt } from "../../../lib/format.js";
const TIPP = { kanst: "kannst", kanste: "kannst du", erinern: "erinnern", erinere: "erinnere", erinnerug: "Erinnerung", abhohlen: "abholen", hohlen: "holen", mitwoch: "Mittwoch", mittwoh: "Mittwoch", donerstag: "Donnerstag", dientag: "Dienstag", freitg: "Freitag", samsatg: "Samstag", bescheit: "Bescheid", bescheidt: "Bescheid", gmeldt: "gemeldet", gemeldt: "gemeldet", verschloofe: "verschlafen", verschloffe: "verschlafen", ofange: "anfangen", ofanga: "anfangen", nachich: "Nachricht", nachrich: "Nachricht", nachrict: "Nachricht", aufgbe: "Aufgabe", augabe: "Aufgabe", baustele: "Baustelle", bausstelle: "Baustelle", leistungnachweis: "Leistungsnachweis", leistungsnachwies: "Leistungsnachweis", massname: "Maßnahme", "maßname": "Maßnahme", abweichnug: "Abweichung", urlab: "Urlaub", spedder: "später" };
export const getippt = (s) => String(s).replace(/\p{L}+/gu, (w) => TIPP[w.toLowerCase()] || w);
export function tlVier(z) {
  const { s, hat, R, ort, ortRe, orte, wer, WER, tag, vor, nach, heute, D, text, gross, abt, ABT_ALLE, TAG } = z; let m; const nimm = (x) => (m = R(x).exec(s));
  const amTag = vor && vor <= heute ? vor : heute, ohneTag = (t) => t.replace(R(`[\\s,]*\\bbis\\s+(?:zum\\s+)?${TAG}(?![\\p{L}\\d])`), " ").replace(/\s+/gu, " ").trim();
  const frage = hat("^(?:wer|wann|wo|wie|warum|was|welche\\p{L}*|ist|sind|hat|kann)\\s"); if (frage) return null;

  //  Erst der Inhalt, dann « sag ihm das » : es ist eine Nachricht und keine Abmeldung
  if (wer && nimm(`^(?:${WER}\\s*)+[,:]?\\s+(.{6,}?)[,.]?\\s+(?:sag|schreib|gib|schick)\\p{L}*\\s+(?:es\\s+|das\\s+)?(?:ihm|ihr)(?:\\s+(?:das|es|bescheid|mal|bitte|noch))*$`)) return /^(?:ist|hat|war|soll|muss|kann|kommt|fehlt)\s/iu.test(m[1]) ? null : `Schick ${wer} eine Nachricht: ${text(m[1])}`;

  //  Erinnerung und Notiz in zwei Worten
  if (nimm("^(?:erinnerung|wecker)\\s+(?:(?:für|auf)\\s+)?(heute\\s+|morgen\\s+|übermorgen\\s+)?(?:um\\s+)?(\\d{1,2}(?:[:.]\\d\\d)?)(?:\\s*uhr\\s*|\\s*[:,]\\s*)[:,]?\\s*(.{3,})$")) return `Erinnere mich ${(m[1] || "heute").trim().toLowerCase()} um ${m[2].replace(".", ":")} Uhr: ${text(m[3])}`;
  if (nimm("^notiz\\s*[:,]\\s*(.{4,})$")) return `Notier: ${text(m[1])}`;

  //  Kurz an die Abteilung oder an das Team
  const an = (w, t, bis) => `Weise ${abt(w).replace(/^die /u, "der ").replace(/^den /u, "dem ").replace(/^das /u, "dem ")} eine Aufgabe zu: ${t}, bis ${D(bis || heute)}`;
  if (!wer && nimm(`^(?:info|nachricht|meldung|hinweis)\\s+an\\s+(?:die\\s+|den\\s+|das\\s+)?(${ABT_ALLE})\\s*[,:]?\\s+(.{4,})$`)) return an(m[1], text(m[2]));
  if (nimm(`^(?:an)?frage\\s+an\\s+(?:die\\s+|den\\s+|das\\s+)?(${ABT_ALLE})\\s*[,:]\\s*(.{6,})$`)) return `Frag ${abt(m[1])}: ${text(m[2])}?`;
  if (!wer && nimm(`^(?:der\\s+|die\\s+|dem\\s+)?(${ABT_ALLE})\\s+(?:bitte\\s+)?(?:bescheid\\s+(?:geben|sagen)|informieren)\\s*[,:]\\s*(.{4,})$`)) return an(m[1], text(m[2]));
  if (!wer && nimm(`^aufgabe\\s+(?:an|für)\\s+(?:die\\s+|den\\s+|das\\s+)?(${ABT_ALLE})\\s*[,:]?\\s+(.{4,})$`)) return an(m[1], text(ohneTag(m[2])), nach && nach >= heute ? nach : heute);
  if (ort && !wer && nimm(`^(?:an\\s+)?alle\\s+(?:in|auf|bei|von)\\s+${ortRe}\\s*[:,]\\s*(.{4,})$`)) return `Gib dem Team in ${ort} Bescheid: ${text(m[1])}`;
  if (ort && !wer && nimm(`^(?:schreib|poste?|stell)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*in\\s+die\\s+gruppe\\s+(?:von\\s+)?${ortRe}\\s*[:,]\\s*(.{4,})$`)) return `Gib dem Team in ${ort} Bescheid: ${text(m[1])}`;

  //  Maßnahme, Ziel
  if (ort && nimm(`^(?:neue\\s+)?ma(?:ß|ss)nahme\\s+(?:in\\s+|für\\s+|zu\\s+)?${ortRe}\\s*[,:]?\\s+(.{4,})$`) && !hat("\\b(?:erledigt|fertig|gemacht|abgeschlossen|umgesetzt|durch|offen|prüfen|länger|später|verlängern|verschieben)$")) {
    const v = wer ? R(`[\\s,]*(?:verantwortlich\\s+(?:ist\\s+)?(?:${WER}\\s*)+|(?:${WER}\\s*)+\\s*(?:ist\\s+)?(?:verantwortlich|macht\\s+(?:das|es)|kümmert\\s+sich))`) : null, t = ohneTag(v ? m[1].replace(v, " ") : m[1]);
    if (t.length > 3 && (!v || v.test(m[1]))) return `Lege eine Maßnahme für ${ort} an: ${text(t)}${wer ? `, verantwortlich ${wer}` : ""}${nach && nach >= heute ? `, bis ${D(nach)}` : ""}`;
  }
  if (nimm("^(?:unser\\s+|mein\\s+)?ziel\\s+(?:für\\s+)?(?:die|diese|der|dieser)\\s+woche\\s*[:,]\\s*(.{3,})$")) return `Setz das Wochenziel: ${text(m[1])}`;

  //  Anwesenheit, Ist-Zeit
  if (wer && tag && vor && vor < heute && nimm(`^(?:${WER}\\s+)+(?:war\\s+)?${TAG}\\s+(?:war\\s+)?(?:abwesend|gefehlt|nicht\\s+da)(?:[\\s,:]+(.{3,}))?$`)) return `Trag ${wer} am ${D(vor)} als abwesend ein${m[1] ? `: ${m[1]}` : ""}`;
  if (!wer && nimm(`^(?:übernimm\\s+)?(?:alle|die)\\s+plan(?:zeiten|stunden)\\s+(?:von|vom)\\s+${TAG}\\s*(?:übernehmen|als\\s+ist(?:-?zeiten)?(?:\\s+übernehmen)?|freigeben)?$`)) return `Übernimm alle Planzeiten vom ${D(amTag)} als Ist-Zeiten`;

  //  Wer später kommt : die gesagte Zeit bleibt dabei
  const EL = (x, abteilung = "der Einsatzleitung") => `Weise ${abteilung} eine Aufgabe zu: ${x}, bis ${D(heute)}`;
  if (wer && nimm(`^(?:${WER}\\s+)+(?:hat\\s+)?verschlafen[\\s,]+(?:und\\s+)?kommt\\s+(?:erst\\s+)?((?:gegen|um|ab|in|\\d)\\s?.{1,30})$`)) return EL(`${wer} hat verschlafen und kommt ${m[1]}`);
  if (wer && nimm(`^(?:${WER}\\s+)+(steht\\s+im\\s+stau|hat\\s+(?:eine\\s+)?panne|zug\\s+verpasst|hat\\s+den\\s+(?:zug|bus)\\s+verpasst)(?:[\\s,]+(?:und\\s+)?(?:kommt\\s+)?(?:erst\\s+|ca\\.?\\s+|etwa\\s+)*(.{2,30}))?$`)) return EL(`${wer} ${m[1].replace(/\b(?:stau|panne|zug|bus)\b/giu, gross).replace(/^Zug/u, "hat den Zug").replace(/^hat Panne/u, "hat eine Panne")}${m[2] ? ` und kommt ${m[2]}` : ""}`);

  //  Der Kunde lobt oder beschwert sich
  if (ort && !wer && hat("\\bkunden?\\b") && hat("\\blob\\b|\\b(?:sehr\\s+)?zufrieden\\b|\\bgelobt\\b") && hat("\\b(?:team|leute|leuten|jungs|allen|weitergeben|weitersagen|ausrichten)\\b") && !hat("\\b(?:nicht|un)\\s*zufrieden\\b")) return `Gib dem Team in ${ort} Bescheid: Der Kunde ist zufrieden mit eurer Arbeit`;
  if (ort && !wer && nimm(`^(?:der\\s+)?kunde\\s+(?:in\\s+|von\\s+|bei\\s+)?${ortRe}\\s+(?:ist\\s+)?(?:unzufrieden|sauer|verärgert|beschwert\\s+sich)(?:\\s+(?:wegen|über|weil)\\s+(.{3,}))?$`)) {
    const x = m[1] ? `Beschwerde vom Kunden: ${gross(m[1])}` : "Beschwerde vom Kunden";
    return { kopf: `${x} (${ort}).`, mehr: ["Eingetragen ist noch nichts."], frage: "Was soll ich tun?", chips: [{ text: "Abweichung erfassen", frage: `Erfasse eine Abweichung in ${ort}: ${x.replace(": ", ", ")}` }, { text: "Der Einsatzleitung melden", frage: EL(`${x.replace(": ", ", ")} (${ort})`) }] };
  }

  //  Eine andere Zeit im Plan : das ändert die Einsatzleitung, mit Tag und Name
  const amT = nach && nach >= heute ? nach : null;
  if (wer && amT && nimm(`^(?:${WER}\\s+)+(?:soll\\s+)?${TAG}\\s+(früh|spät|nacht|tag)(?:schicht)?\\s+statt\\s+(früh|spät|nacht|tag)(?:schicht)?$`)) return EL(`${wer} am ${D(amT)} bitte ${gross(m[1])}schicht statt ${gross(m[2])}schicht`);
  if (ort && !wer && nimm(`^(schichtbeginn|beginn|anfang|schichtende|ende|feierabend|pause)\\s+(?:in\\s+|auf\\s+)?${ortRe}\\s+(?:${TAG}\\s+)?(?:um\\s+)?(\\d{1,2}(?:[:.]\\d\\d)?)(?:\\s*(uhr|minuten|min))?\\s+statt\\s+(?:um\\s+)?(\\d{1,2}(?:[:.]\\d\\d)?)(?:\\s*(?:uhr|minuten|min))?$`)) {
    const p = /^pause$/iu.test(m[1]), e = p ? "Minuten" : "Uhr", x = `${gross(m[1].toLowerCase())} ${p ? "" : "um "}${m[2]} ${e} statt ${m[4]} ${e}`, d = amT || heute;
    return { kopf: `${ort}, ${D(d)}: ${x}.`, mehr: ["Geändert ist noch nichts."], frage: "Wem soll ich es sagen?", chips: [{ text: "Der Einsatzleitung", frage: EL(`${ort} am ${D(d)}: ${x}, bitte im Plan ändern`) }, { text: "Dem Team", frage: d === heute ? `Gib dem Team in ${ort} Bescheid: ${x}` : `Schick dem Team von ${ort} am ${D(d)} eine Nachricht: ${x}` }] };
  }

  //  Unterwiesen, Schlüssel, Tanken, Zimmer
  if (ort && !wer && (nimm(`^alle\\s+(?:in|auf)\\s+${ortRe}\\s+(?:sind\\s+|wurden\\s+)?(?:${TAG}\\s+)?(?:unterwiesen|eingewiesen)$`))) return EL(`In ${ort} sind am ${D(amTag)} alle unterwiesen, bitte eintragen`, "der Verwaltung");
  if (wer && nimm(`^(?:der\\s+|die\\s+)?schlüssel\\s+(?:von|vom|für)\\s+(?:dem\\s+)?((?:kombi|bus|kastenwagen|wagen|auto|transporter|sprinter|kleinwagen)\\s*\\d*)\\s+(?:ist\\s+|liegt\\s+)?(?:jetzt\\s+)?(?:bei|hat)\\s+(?:${WER}\\s*)+$`)) return EL(`Der Schlüssel von ${gross(m[1])} ist bei ${wer}`, "dem Fuhrpark");
  if (!wer && nimm("^(?:der\\s+)?((?:kombi|bus|kastenwagen|wagen|auto|transporter|sprinter|kleinwagen)\\s*\\d+)\\s+(?:muss|müsste)\\s+(?:noch\\s+|mal\\s+)*(?:getankt|betankt)\\s+werden$")) return EL(`${gross(m[1])} muss getankt werden`, "der Kraftstoffabteilung");
  if (ort && !wer && amT && nimm(`^(?:das\\s+)?(?:hotel|zimmer|unterkunft|pension)\\s+(?:in|für)\\s+${ortRe}\\s+(?:für\\s+(\\d+|zwei|drei|vier)\\s*(?:leute|mann|personen)?\\s+)?bis\\s+(?:zum\\s+)?${TAG}\\s+verlängern$`)) return EL(`Bitte die Unterkunft in ${ort}${m[1] ? ` für ${m[1]} Personen` : ""} bis ${D(amT)} verlängern`);
  if (wer && nimm(`^(?:die\\s+)?stunden\\s+(?:von|bei)\\s+(?:${WER}\\s+)+(?:sind\\s+|stimmen\\s+)?(?:falsch|nicht|nicht\\s+richtig)[\\s,]+(?:bitte\\s+)?(?:prüfen|kontrollieren|korrigieren)$`)) return EL(`Die Stunden von ${wer} stimmen nicht, bitte prüfen`);

  //  Fünfte Liste : Aufgabe mit Namen, Lektion, Wirksamkeit, Material, Zimmer, und zwei Worte als Frage
  if (wer && nimm(`^(?:${WER}\\s+)+(?:bitte\\s+|mal\\s+)?(?:anschreiben|schreiben|informieren)\\s*[:,]\\s*(.{4,})$`)) return `Schick ${wer} eine Nachricht: ${text(m[1])}`;
  if (!wer && !ort && nimm("^(?:die\\s+)?aufgabe\\s+(?!(?:ist|von|für|an|in|auf|bis|nicht|noch|schon|erledigt)\\s)([\\p{L}\\d][\\p{L}\\d\\s-]{2,30}?)\\s+(?:ist\\s+)?(?:erledigt|fertig|gemacht)$")) return `Markier die Aufgabe „${gross(m[1])}“ als erledigt`;
  if (!wer && !ort && nach && nach > heute && nimm(`^(?:die\\s+)?aufgabe\\s+(?!(?:ist|von|für|an|in|auf|bis)\\s)([\\p{L}\\d][\\p{L}\\d\\s-]{2,30}?)\\s+(?:auf|bis)\\s+${TAG}\\s+(?:verschieben|verlegen|verlängern)$`)) return `Verschieb die Aufgabe „${gross(m[1])}“ auf ${D(nach)}`;
  if (nimm("^lektion\\s*[:,]\\s*(.{4,})$")) { const x = text(m[1]), l = (orte || []).slice(0, 4); return ort || !l.length ? `Schreib eine Lektion für ${ort || "eine Baustelle"}: ${x}` : { kopf: `Lektion: ${x}.`, mehr: ["Gespeichert ist noch nichts."], frage: "Für welche Baustelle?", chips: l.map((o) => ({ text: o, frage: `Schreib eine Lektion für ${o}: ${x}` })) }; }
  if (ort && !wer && nimm(`^(?:die\\s+)?wirksamkeit\\s+(?:der\\s+|von\\s+)?(?:ma(?:ß|ss)nahme\\s+)?(?:in\\s+|von\\s+)?${ortRe}\\s+(?:ist\\s+)?(ok|okay|gut|gegeben|geprüft|nicht\\s+(?:ok|gut|gegeben))$`)) return `Trag die Wirksamkeit der Maßnahme in ${ort} ein: ${/^nicht/iu.test(m[1]) ? "nicht wirksam" : "wirksam"}`;
  if (ort && !wer && (nimm(`^material\\s+(?:für|nach|in)\\s+${ortRe}\\s*[:,]\\s*(.{4,})$`))) return EL(`Material für ${ort}: ${gross(m[1])}`, "der Materialwirtschaft");
  if (ort && !wer && nimm(`^(?:die\\s+|alle\\s+)?((?:\\d+\\s+)?\\p{L}{4,})\\s+(?:von|aus)\\s+${ortRe}\\s+(?:wieder\\s+)?zurück\\s+(?:ins|zum)\\s+lager$`)) return EL(`${gross(m[1])} von ${ort} zurück ins Lager bringen`, "der Materialwirtschaft");
  if (ort && !wer && amT && nimm(`^(?:unterkunft|hotel|zimmer)\\s+für\\s+(\\d+)\\s*(?:leute|mann|personen)?\\s+(?:in|bei)\\s+${ortRe}\\s+ab\\s+${TAG}$`)) return `Buche eine Unterkunft für ${m[1]} ${m[1] === "1" ? "Person" : "Personen"} in ${ort} ab ${D(amT)}`;
  if (nimm("^(?:den\\s+)?(?:bericht\\s+(?:der|für\\s+die|von\\s+der)\\s+woche)\\s+(?:schicken|senden|schreiben|abschicken|machen)$")) return "Schreib den Wochenbericht";
  if (ort && !wer && nimm(`^(?:das\\s+)?wetter\\s+(?:(${TAG})\\s+)?(?:in\\s+|für\\s+)?${ortRe}(?:\\s+(${TAG}))?$`)) return `Wie wird das Wetter ${(m[1] || m[2] || "heute").toLowerCase()} in ${ort}?`;
  if (ort && !wer && nimm(`^(?:die\\s+)?(?:sperrzeit(?:en)?|sperrpausen?)\\s+(?:in\\s+|für\\s+|von\\s+)?${ortRe}$`)) return `Welche Sperrzeiten gelten in ${ort}?`;
  if (ort && !wer && nimm(`^(?:die\\s+)?(?:route|anfahrt|weg)\\s+(?:nach|zu|zur|für)\\s+${ortRe}$`)) return `Zeig mir die Route nach ${ort}`;

  //  Siebte Liste : was kommt, was der Anwohner sagt, wer neu ist
  if (ort && !wer && nimm(`^treffpunkt\\s+(?:ist\\s+)?(?:(${TAG})\\s+)?(?:in\\s+)?${ortRe}\\s+(?:ist\\s+)?(?:um\\s+)?(\\d{1,2}(?:[:.]\\d\\d)?)(?:\\s*uhr)?\\s+(.{3,}?)[\\s,]+(?:bitte\\s+)?(?:allen|den\\s+leuten|dem\\s+team|an\\s+alle)\\s+(?:sagen|schreiben|weitergeben|bescheid\\s+(?:geben|sagen))$`)) { const x = `Treffpunkt ist um ${m[2].replace(".", ":")} Uhr ${m[3]}`; return amT && amT > heute ? `Schick dem Team von ${ort} am ${D(amT)} eine Nachricht: ${x}` : `Gib dem Team in ${ort} Bescheid: ${x}`; }
  if (ort && !wer && nimm(`^(?:der\\s+|die\\s+|das\\s+)?(kran|bagger|lkw|container|material|lieferung|bus|zug|prüfer|kunde|beton|schotter)\\s+kommt\\s+(.{3,}?)[\\s,]+(?:bitte\\s+)?(?:weitergeben|weitersagen|allen\\s+sagen|dem\\s+team\\s+sagen)$`) && amT) { const x = `${gross(m[1].toLowerCase())} kommt ${m[2].replace(new RegExp(`\\s*(?:nach|in|auf|zur?)\\s+${ortRe}`, "iu"), "").replace(/(^|\s)(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)/iu, (g, a, b) => `${a}am ${gross(b)}`).replace(/am\s+am/iu, "am")}`; return `Schick dem Team von ${ort} am ${D(amT)} eine Nachricht: ${x}`; }
  if (ort && !wer && nimm(`^(?:lärm)?beschwerde\\s+(?:vo[nm]\\s+)?(?:den\\s+|dem\\s+|einem\\s+)?(anwohnern?|nachbarn?)\\s+(?:in\\s+|bei\\s+)?${ortRe}$`)) { const x = `${/^lärm/iu.test(s) ? "Beschwerde wegen Lärm" : "Beschwerde"} von Anwohnern`; return { kopf: `${x} (${ort}).`, mehr: ["Eingetragen ist noch nichts."], frage: "Was soll ich tun?", chips: [{ text: "Abweichung erfassen", frage: `Erfasse eine Abweichung in ${ort}: ${x}` }, { text: "Der Einsatzleitung melden", frage: EL(`${x} (${ort})`) }] }; }
  if (ort && !wer && nimm(`^(?:die\\s+)?neue[nr]?\\s+(?:leute|mitarbeiter|kollegen|mann)\\s+(?:${TAG}\\s+)?(?:in\\s+|auf\\s+)${ortRe}\\s+(?:einweisen|unterweisen)$`)) return `Erinnere mich ${amT && amT > heute ? `am ${D(amT)} um 7 Uhr` : "in 1 Stunde"}: Neue Leute in ${ort} einweisen`;
  if (ort && !wer && nimm(`^(?:bitte\\s+)?(?:noch\\s+)?(\\d+)\\s+(?:zimmer|betten?)\\s+mehr\\s+(?:in|für)\\s+${ortRe}$`)) return EL(`Bitte ${m[1]} Zimmer mehr in ${ort} buchen`);
  if (ort && !wer && nimm(`^(?:vielen\\s+)?danke?\\s+(?:ans?|an\\s+das|an\\s+die)\\s+(?:ganze\\s+)?(?:team|leute|jungs|alle)\\s+(?:in|von|auf)\\s+${ortRe}(?:\\s+(für\\s+.{3,}))?$`)) return `Gib dem Team in ${ort} Bescheid: Danke${m[1] ? ` ${m[1]}` : ""}`;
  if (!wer && nimm("^(?:wir\\s+)?brauchen?\\s+(?:dringend\\s+|noch\\s+)*(diesel|benzin|kraftstoff|sprit)\\s+für\\s+(?:den|die|das)\\s+(\\p{L}{4,}(?:\\s+\\d+)?)$")) return EL(`${gross(m[1].toLowerCase())} für ${/^(?:bagger|kran|kombi|bus|generator|radlader|stapler|wagen)/iu.test(m[2]) ? "den " : ""}${gross(m[2])} fehlt`, "der Kraftstoffabteilung");

  if (!wer && !ort && nimm("^(?:(?:das|der|die|ein|eine|mein|unser)\\s+)?(?:funkgerät|bohrmaschine|leiter|handlampe|warnleuchte|rottenwarngerät|akku|kabel|aggregat)\\s+(?:ist|geht)\\s+(?:kaputt|defekt|hin)$")) return EL(gross(s), "der Materialwirtschaft");

  //  Fahren oder übernachten
  if (nimm("^(?:vergleich\\p{L}*\\s+|was\\s+ist\\s+billiger\\s*[,:]?\\s*)?(?:fahren|fahrt|pendeln)\\s+(?:oder|und|gegen)\\s+(?:hotel|unterkunft|übernachten|zimmer|pension)\\b[\\s,:]*(.*)$")) {
    const w = m[1], L = /(\d+)\s*(?:leute|personen|mann)/iu.exec(w), K = /(\d+)\s*(?:km|kilometer)/iu.exec(w), T = /(\d+)\s*(?:tage?|nächte?)/iu.exec(w), P = /(\d+(?:,\d\d)?)\s*(?:euro|€)/iu.exec(w);
    return `Vergleiche Fahrt und Unterkunft${L ? ` für ${L[1]} Leute` : ""}${[K && `${K[1]} km`, T && `${T[1]} Tage`, P && `${euroGesagt(P[1])} die Nacht`].filter(Boolean).map((x) => `, ${x}`).join("")}`;
  }
  return null;
}
