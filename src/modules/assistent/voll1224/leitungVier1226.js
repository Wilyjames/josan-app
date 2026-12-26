// WILY · VIERTE RUNDE (A1, 26.12.2026) — vierzig neue Fragen als Beweis für die dritte : 7 richtig, 14 halb, 19 falsch. Das Wissen war fast immer da, der Satz fand es nicht. Gerufen nur von leitungFrage1226.js. PUR.
// Aus einer Frage nach etwas Geschehenem (« hat angeblich bekommen, kann das sein ») wurde eine Karte : das darf nie sein.
import { anzeigeTag, berlinTagPlus } from "../../../lib/dates.js"; import { feiertagKalenderNamen } from "../../../lib/feiertagListe.js";

const chip = (text, frage) => ({ text, frage }), AN = (d) => `am ${anzeigeTag(d)}`;
/** Der Fragende fragt nach sich selbst, sein Konto hat keine Personalakte : das sagen, statt etwas anderes zu zeigen. */
const ohneAkte = (was, frage) => ({ kopf: `Zu deinem Konto finde ich keine Personalakte. Deshalb sehe ich ${was} nicht.`, mehr: [], frage: "Soll ich die Verwaltung fragen?", chips: [chip("Ja, fragen", `Frag die Verwaltung: ${frage}`)] });
const montag = (d) => { let m = d; while (new Date(`${m}T12:00:00Z`).getUTCDay() !== 1) m = berlinTagPlus(m, -1); return m; };

export function vierteRunde(c) {
  const { k, hat, P, O, T, J, heute, m, zeit, monat, fuehrt, eigen, jahr = +heute.slice(0, 4) } = c, frei = !P.length && !O.length, wer = P.length === 1 ? P[0] : "", tag = T.length === 1 ? T[0] : "", ichSelbst = /(?:^|\s)(?:ich|mir|mich|meine?[rnms]?)(?!\p{L})/u.test(k);
  //  ---- Eine Person : ist sie weg, bis wann, kommt sie wieder
  if (wer && !O.length) {
    if (hat(/(?:auf|in)\s+welche[nr]?\s+(?:schichten?|einsätzen?|baustellen?)|welche\s+(?:schichten?|einsätze)/u) && hat(/krank|fehlt|ausfällt|fällt\s+aus|weg(?=\s)/u)) { const bis = hat(/nächste\s+woche/u) ? berlinTagPlus(montag(heute), 13) : berlinTagPlus(montag(heute), 6); return hat(/nächste\s+woche/u) ? [`Wo arbeitet ${wer} vom ${anzeigeTag(heute)} bis ${anzeigeTag(berlinTagPlus(montag(heute), 6))}?`, `Wo arbeitet ${wer} vom ${anzeigeTag(berlinTagPlus(montag(heute), 7))} bis ${anzeigeTag(bis)}?`] : `Wo arbeitet ${wer} vom ${anzeigeTag(heute)} bis ${anzeigeTag(bis)}?`; }
    if (hat(/bis\s+wann|wie\s+lange?|wann/u) && hat(/krank\p{L}*|abwesend|weg(?=\s)|ausfällt/u) && !hat(/zuletzt|letzte|war\s|lohnfortzahlung|sechs\s+wochen|einspring/u)) { const einsatz = hat(/einplan|einsetz|verplan|wieder\s+rechnen/u); return einsatz && tag ? [`⇢plan-f8 Bis wann ist ${wer} abwesend`, `⇢plan-f8 Ist ${wer} ${AN(tag)} abwesend`] : `⇢plan-f8 Bis wann ist ${wer} abwesend`; }
    if (tag && hat(/(?:^|\s)(?:wieder|wieda|zurück|zruck|z'rück|da(?=\s))(?!\p{L})/u) && hat(/(?:^|\s)(?:kommt|kimmt|ist|is|isch)(?=\s)/u) && !hat(/werkstatt|geld|auto|bus/u)) return [`⇢plan-f8 Ist ${wer} ${AN(tag)} abwesend`, `Wo arbeitet ${wer} ${AN(tag)}?`];
    if (hat(/urlaub/u) && hat(/eingetragen|eingereicht|beantragt|gestellt|genehmigt|abgegeben/u) && !hat(/abgelehnt|resturlaub|anspruch|wie\s*viele?/u) && !tag) return `⇢pers-f33 Welchen Urlaub hat ${wer} beantragt`;
    if (hat(/kündig\p{L}*|gekündigt|aufhören|aufhört|hört\s+auf|austritt|verlässt|weggehen|schmeißt\s+hin/u) && !hat(/wohnung|vertrag\s+der|haus|unterk/u)) return `Hat ${wer} gekündigt?`;
    if (hat(/sicherheitsschuh|arbeitsschuh|(?:^|\s)schuhe?(?!\p{L})|helm|weste|handschuh|jacke|schutzbrille|gehörschutz|(?:^|\s)psa(?=\s)/u) && hat(/bekommen|gekriegt|erhalten|kriegt|geholt|ausgegeben/u) && !hat(/größe|bestell|lager|geld|lohn/u)) return `Welche Schutzausrüstung hat ${wer}?`;
  }
  //  ---- Ich selbst
  if (ichSelbst && !eigen && !P.length && !O.length) {
    if (hat(/(?:meine?[rn]?|ich)\s+(?:\p{L}+\s+){0,3}(?:krankmeldung|krankschreibung|(?:^|\s)au(?=\s)|attest)/u) && hat(/angekommen|eingereicht|abgegeben|da(?=\s)|richtig|geschickt|bekommen/u) && !hat(/(?:^|\s)(?:wem|wer)(?=\s)/u)) return ohneAkte("deine Krankmeldung", "Ist meine Krankmeldung bei euch angekommen?");
    if (hat(/(?:muss|soll|brauch\p{L}*)\s+ich|bei\s+mir|meine?\s+(?:nachweise|scheine)/u) && hat(/lehrgang|schulung|nachweis|schein|unterweisung/u) && hat(/gültig|machen|ablauf|läuft|abgelaufen|fällig|erneuern/u) && !hat(/freigeb|prüfen|für\s+die\s+leute/u)) return ohneAkte("deine Nachweise und Lehrgänge", "Sind meine Nachweise noch gültig, und muss ich einen Lehrgang machen?");
  }
  //  ---- Abwesenheiten der ganzen Firma
  if (frei && hat(/urlaub/u) && tag && hat(/zurück|zruck|z'rück|wieder\s+da|wieder/u) && hat(/^\s(?:\p{L}+,?\s+)?wer\s/u)) return `Wer kommt ${AN(tag)} aus dem Urlaub zurück?`;
  if (frei && hat(/urlaub/u) && hat(/(?:gar\s+)?kein\p{L}*|nicht|null\s+tage/u) && hat(/genommen|gehabt|gemacht|eingereicht/u) && hat(/(?:^|\s)(?:wer|welche)(?=\s)/u)) return `⇢pers-f34 Wer hat ${zeit("dieses Jahr")} noch keinen Urlaub`;
  if (frei && hat(/gleichzeitig|auf\s+einmal|zu\s+viele|die\s+meisten/u) && hat(/(?:^|\s)(?:weg|abwesend|urlaub|fehlen|frei)(?=\s)/u) && hat(/welche[nm]?\s+tag|wann\s/u)) return `⇢plan-f8 Abwesende je Tag ${zeit("die nächsten vier Wochen")}`;
  if (frei && hat(/krank/u) && m && hat(/mehr|weniger|gegenüber|vergleich|als\s/u) && hat(/davor|vorjahr|letzte[ns]?\s+jahr|jahr\s+davor/u)) { const x = m[1][0].toUpperCase() + m[1].slice(1); return `⇢pers-f32 Krank im Vergleich ${x} ${+m[2] || jahr}`; }
  //  ---- Projekte, Kunden, Geld
  if (frei && !J.length && hat(/welche[sm]?\s+projekt/u) && hat(/am\s+meisten|die\s+meisten/u) && hat(/leute|personal|mitarbeiter|mannschaft/u)) return "Welches Projekt hat die meisten Leute?";
  if (!P.length && !O.length && hat(/nachtr[aä]g/u)) { if (hat(/abgelehnt|ablehnung|abgeschmettert|nein\s+gesagt/u) && !hat(/(?:^|\s)lehn/u)) return "⇢pro-f16 Vom Kunden abgelehnte Nachträge"; if (hat(/projekt/u) && hat(/kein\p{L}*|ohne/u) && hat(/welche/u)) return "⇢pro-f16 Projekte ohne Nachtrag"; }
  if (frei && !J.length && hat(/kunden?|auftraggeber/u) && hat(/prozent\p{L}*|anteil|abhängig|hängen\s+wir|klumpen/u) && !hat(/zuschlag|budget/u)) return "⇢wi-f13 Umsatz je Kunde in Prozent";
  if (frei && hat(/(?:^|\s)wer(?=\s)/u) && hat(/am\s+(?:schon\s+)?längsten|dienstälteste|jubiläum/u) && hat(/arbeitet|dabei|bei\s+uns|betrieb|firma/u) && !hat(/schicht|heute|stunden|woche/u)) return "Wer ist am längsten bei uns?";
  if (frei && hat(/(?:^|\s)wer(?=\s)/u) && hat(/verdient|lohn|gehalt/u) && hat(/am\s+wenigsten|niedrigste/u) && !hat(/stunden(?:lohn|satz)|(?:die|pro|je)\s+stunde/u)) return "Wer verdient am wenigsten?";
  if (!P.length && hat(/material|westen|lampen|werkzeug/u) && hat(/gekostet|ausgegeben|kosten|bezahlt/u) && hat(/^\s(?:was|wie\s*viel)/u) && !hat(/miet/u)) return `⇢wi-f9 Kosten für Material ${m ? monat() : zeit("diesen Monat")}`;
  if (!P.length && hat(/zuschl[aä]g/u) && hat(/wie\s*viel|summe|hoch|zahlen\s+wir/u) && !hat(/prozent|kunde/u)) return `⇢lohn-f21 ${hat(/feiertag/u) ? "art feiertag" : hat(/nacht/u) ? "art nacht" : hat(/sonntag/u) ? "art sonntag" : "Zuschläge"} ${m ? monat() : `im ${["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"][+heute.slice(5, 7) - 1]}`}`;
  if (!P.length && hat(/bankverbindung|iban|bankdaten|kontonummer/u) && hat(/fehlt|fehlen|hat|haben|wem|wer/u) && !hat(/firma|unsere/u)) return hat(/steuer\p{L}*\s*-?\s*(?:id|nummer)|steuerid|sozialversicherung/u) ? [fuehrt("bank"), "Wo steht die Steuernummer?"] : fuehrt("bank");
  //  ---- Einsatz
  if (O.length === 1 && !P.length && hat(/bauleit\p{L}*|bauüberwach|ansprechpartner|zuständig/u) && hat(/(?:^|\s)wer(?=\s)/u) && !hat(/kunde/u)) return `Wer ist Bauleiter in ${O[0]}?`;
  if (O.length === 1 && !P.length && hat(/führerschein/u) && hat(/(?:^|\s)(?:wer|welche)(?=\s)/u) && !hat(/abläuft|läuft/u)) return `⇢fz-f4 Führerscheine der Leute in ${O[0]}`;
  if (frei && (tag || !hat(/(?:^|\s)(?:mo|di|mi|do|fr|sa)(?=\s)/u)) && hat(/autos?|fahrzeuge?|wagen|busse?|karren/u) && hat(/ungenutzt|rum(?=\s)|herum|frei(?=\s)|unbenutzt|übrig/u) && hat(/steh|sind|haben|gibt/u) && hat(/welche|wie\s*viele/u)) return `Welche Fahrzeuge sind ${tag ? AN(tag) : "heute"} frei?`;
  if (frei && hat(/nachricht|geschrieben|(?:^|\s)chat/u) && hat(/stand|steht|drin|geschrieben\s+hat|nochmal/u) && hat(/^\s(?:\p{L}+,?\s+){0,5}?was\s/u) && !hat(/schreib\s|gemacht|erledigt|fertig/u)) return "⇢kom-f1 Welche neuen Nachrichten gibt es seit letzte Woche";
  if (hat(/unterk[uü]nft|wohnung|häuser|mietvertr/u) && hat(/verlänger|ausläuft|läuft\s.*aus|endet|enden/u) && hat(/welche/u) && !P.length) return "Wann enden die Mietverträge der Unterkünfte?";
  if (frei && hat(/krank\p{L}*|(?:^|\s)au(?:['’]s)?(?=\s)/u) && hat(/laufen\s.*aus|enden|zu\s+ende|folgebescheinigung|folgekrank/u) && hat(/welche|wer|wem/u)) return ["⇢pers-f32 Krankmeldungen, die diese Woche enden", "Bei wem fehlt die Bescheinigung vom Arzt?"];
  { const f = hat(/neujahr/u) ? `${jahr + (heute.slice(5) > "01-01" ? 1 : 0)}-01-01` : hat(/ostermontag|karfreitag|pfingstmontag|himmelfahrt|fronleichnam/u) ? (() => { const n = Object.entries({ ...feiertagKalenderNamen(jahr), ...feiertagKalenderNamen(jahr + 1) }).find(([d, w]) => d >= heute && k.includes(w.toLowerCase().replace("christi ", ""))); return n ? n[0] : ""; })() : ""; if (f && frei && hat(/schicht|arbeitet|einsatz|eingeteilt/u) && hat(/wie\s*viele?|wer|welche/u)) { const a = `Welche Schichten sind ${AN(f)}?`; return hat(/wann|erste|uhr/u) ? [a, `Um wie viel Uhr geht es ${AN(f)} los?`] : a; } }
  return null;
}
