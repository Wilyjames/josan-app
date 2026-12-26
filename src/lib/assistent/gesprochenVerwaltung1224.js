// ============================================================
//  JOSAN · DIE FRAGEN DER VERWALTUNG, KURZ UND GESPROCHEN (A6, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  « bei wem läuft die g25 bald ab », « hat elif ihre warnjacke schon gekriegt », « geburtstage im januar wer alles » : bei der Prüfung von Z0 blieben
//  25 dieser Sätze ohne Antwort oder bekamen eine andere. Jede Zeile nennt die eine Frage (« ⇢id … »), mit dem Namen und der Zeit aus dem Satz.
//  Verstehen ist nicht erlauben : ob ein Profil die Antwort sieht, entscheidet danach der Leser (menu, darf). Ein Auftrag wird hier nie gelesen.
// ============================================================
import { normalisieren } from "./lesehilfe.js";
import { nameImSatz } from "./wissen/fragen/personFrage.js";

const flach = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss")).replace(/[^a-z0-9]+/g, " ").trim();
const PROFILE = new Set(["verwaltung", "chefin", "master", "lohn", "teamleiter", "einsatzleiter"]);
/** Le mot parlé → le mot écrit ; un nom de la maison ne change jamais. */
const WORT = { is: "ist", net: "nicht", ned: "nicht", nich: "nicht", nix: "nichts", jetz: "jetzt", grad: "gerade", gekriegt: "bekommen", kriegt: "bekommt", lauft: "lauft", hamwa: "haben wir", hamma: "haben wir", wieviel: "wie viel", wieviele: "wie viele", dies: "dieses", heut: "heute", nochma: "nochmal", krankenschein: "krankmeldung", krankenscheine: "krankmeldungen", geburztag: "geburtstag" };
/** La seule personne que la phrase nomme, avec le nom de la fiche ; deux personnes ou aucune : "". */
export function einePerson(text, leute = []) {
  const w = flach(text).split(" "), l = [...new Set(leute)].map((n) => ({ n, k: flach(n).split(" ").filter((x) => x.length >= 3) })).filter((x) => x.k.length), da = (k) => w.some((x) => x === k || (k.length >= 4 && x === `${k}s`));
  const ganz = l.filter((x) => x.k.length > 1 && x.k.every(da)); if (ganz.length) return ganz.length === 1 ? ganz[0].n : "";
  const teil = l.filter((x) => x.k.some(da)); return teil.length === 1 ? teil[0].n : "";
}
const MONAT = "januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember", SCHOEN = { marz: "März" };
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** La période dite, écrite comme les lecteurs la lisent. */
export function zeitVon(t) {
  { const m = /\b(?:in den |die )?((?:nachsten|kommenden|letzten|vergangenen) (?:\d{1,3}|zwei|drei|vier|funf|sechs|sieben|acht|zehn|vierzehn|dreissig) (?:tagen?|wochen|monaten?))\b/.exec(t); if (m) return `in den ${m[1].replace("nachsten", "nächsten").replace("funf", "fünf")}`; }   // A1 26.12 : « in den nächsten zwei Wochen » wurde diese Woche
  let m = /\b(?:im |in dem )?(ersten|zweiten|dritten|vierten|1|2|3|4) quartal\b/.exec(t); if (m) return `im ${m[1]} Quartal`;
  m = new RegExp(`\\b(${MONAT})(?: (20\\d\\d))?\\b`).exec(t); if (m) return `im ${SCHOEN[m[1]] || gross(m[1])}${m[2] ? ` ${m[2]}` : ""}`;
  if (/\bzwischen (?:den jahren|den feiertagen|weihnachten und (?:neujahr|silvester))\b/.test(t)) return "zwischen den Jahren";
  m = /\b(silvester|neujahr|weihnachten|heiligabend|heilig abend)\b/.exec(t); if (m) return `an ${gross(m[1].replace(" ", ""))}`; if (/\bzwischen den jahren\b/.test(t)) return "zwischen den Jahren";
  m = /\b(diese|nachste|letzte|kommende|vorige)n?r? (woche|monat|jahr)\b/.exec(t); if (m) { const n = { nachste: "nächste" }[m[1]] || m[1]; return m[2] === "monat" ? `${n}n Monat` : m[2] === "jahr" ? `${n}s Jahr` : `${n} Woche`; }
  m = /\b(heute|morgen|ubermorgen|gestern)\b/.exec(t); if (m) return m[1].replace("uber", "über"); m = /\bkw ?(\d{1,2})\b/.exec(t); return m ? `KW ${m[1]}` : "";
}
const PAPIER = [["erste hilfe|ersthelfer", "Erste Hilfe"], ["aufenthalts(?:erlaubnis|titel)", "Aufenthaltstitel"], ["arbeitserlaubnis", "Arbeitserlaubnis"], ["fuhrerschein\\w*", "Führerschein"], ["personalausweis\\w*|perso", "Personalausweis"], ["reisepass|pass", "Reisepass"], ["si ?po ?(?:schein|ausweis)?\\w*", "SiPo"], ["bahnerden|erdungs?\\w*", "Bahnerden"], ["kundigung\\w*", "Kündigung"], ["arbeitsvertrag|vertrag", "Arbeitsvertrag"], ["fuhrungszeugnis", "Führungszeugnis"], ["gesundheitszeugnis", "Gesundheitszeugnis"], ["(?:lichtbild|dienst|firmen)ausweis", "Dienstausweis"]];
const papier = (t) => { for (const [re, w] of PAPIER) if (new RegExp(`\\b(?:${re})\\b`).test(t)) return w; return ""; };
const PSA = "((?:warn|sicherheits|arbeits|schutz|winter|regen)?(?:westen?|jacken?|hosen?|schuhe?|stiefel|helme?|brillen?|handschuhe?|kleidung))", PSA_RE = new RegExp(`\\b${PSA}\\b`), DING = { schuhe: "Schuhe", helm: "Helm" };
const ding = (roh, t) => { const m = PSA_RE.exec(t); if (!m) return ""; const wort = String(roh).split(/[^\p{L}]+/u).find((w) => flach(w) === m[1]); return gross(wort || DING[m[1]] || m[1]); };
const ARZT = /\b(?:g ?(?:20|25|26|37|41|42)|betriebsarzt\w*|vorsorge\w*|untersuchung\w*|arbeitsmedizin\w*|tauglichkeit\w*)\b/;
const AUFTRAG = /^(?:bitte )?(?:trag|mach|leg|setz|schreib|schick|sag|gib|bestell|fordere?|erinner|losch|andere?|kleb|pack|stell|genehmig|lehn|erfass|meld|buch|erstell|zieh|nimm|termin)\w*\b/;

/** Chaque règle : (t : la phrase aplatie, d : { roh, p : la personne, zeit }) → « ⇢id … » ou null. */
const REGELN = [
  // la santé : la date chez qui la lit déjà à l'écran, jamais un avis médical
  (t, d) => (ARZT.test(t) && !/\bneu gultig\b|\bunfall/.test(t) ? Z("pers-f1", `vorsorge ${(/\bg ?(\d\d)\b/.exec(t) || [])[1] ? `G${/\bg ?(\d\d)\b/.exec(t)[1]} ` : ""}${d.p ? "" : d.zeit}`, d.p) : null),
  (t, d) => (/\b(?:krankmeldung|bescheinigung|attest|au|zettel)\b.*\bfehl|\bfehl\w*\b.*\b(?:krankmeldung(?:en)?|attest|bescheinigung (?:vom|von einem) arzt|arztliche bescheinigung|au)\b|\bkrank\w* ohne (?:schein|zettel|attest|au|bescheinigung|krankmeldung)\b/.test(t) ? Z("pers-f22", d.zeit, d.p) : null),
  // Anträge
  (t, d) => (/\burlaubsantr\w+\b/.test(t) && /\b(?:liegen|liegt|rum|offen\w*|da|warte\w*|neue?|noch)\b/.test(t) && !/\b(?:abgelehnt|genehmigt|von mir)\b/.test(t) ? Z("pers-f6", "nur Urlaub", d.p) : null),
  (t, d) => (d.p && /\burlaub\w*\b/.test(t) && /\b(?:genehmigt|durch|bewilligt|entschieden|bestatigt)\b/.test(t) && /^(?:hat|ist|wurde|ob|habt|haben|wie|und)\b/.test(t) ? Z("pers-f6", "Stand Urlaub", d.p) : null),
  // une personne : ses angaben
  (t, d) => (d.p && /\b(?:schuhgrosse|kleidergrosse|konfektionsgrosse|hosengrosse|jackengrosse|grosse)\b/.test(t) ? Z("koo-f7", "groessen") : null),
  (t, d) => (d.p && /\bsprache\b|\bspricht\b/.test(t) && !/\bnachricht\b/.test(t) ? Z("pers-f15", "appsprache", d.p) : null),
  (t, d) => (d.p && /\bnotfall\w*\b|\b(?:anrufen|bescheid geben|erreichen|verstandigen)\b.*\b(?:passiert|unfall|zustosst|ernstfall)\b|\bangehorige\w*\b/.test(t) ? Z("pers-f15", "notfallkontakt", d.p) : null),
  (t, d) => (d.p && /^(?:adresse|anschrift|wo wohnt|wohnt|wie ist die (?:adresse|anschrift)|welche (?:adresse|anschrift))\b|\b(?:adresse|anschrift)\b.*\b(?:noch|alte|aktuell|stimmt)\b/.test(t) ? Z("pers-f15", "anschrift", d.p) : null),
  (t, d) => (d.p && /\b(?:seit wann|wie lange|wann)\b.*\b(?:bei uns|in der firma|dabei|angefangen|eingetreten|im betrieb|eingestellt)\b/.test(t) && !/\bschicht\b/.test(t) ? Z("pers-f15", "eintritt", d.p) : null),
  (t, d) => (d.p && /\bkrank\b/.test(t) && /\b(?:wie oft|wie viele? (?:tage|mal)|wie lange insgesamt)\b/.test(t) ? Z("koo-f7", "krankheit") : null),
  // papiers
  (t, d) => (/\b(?:papiere|nachweise|scheine|unterlagen)\b/.test(t) && d.p && /\b(?:gultig\w*|komplett|vollstandig|in ordnung|alles|da)\b/.test(t) ? Z("pers-f3", "", d.p) : null),
  (t, d) => (d.p && d.drole === "verwaltung" && /\bfehl\w*\b/.test(t) && /\b(?:akte|personalakte|unterlagen|dokumente?|papiere|nachweise|scheine)\b/.test(t) ? Z("pers-f2", "dokumente personal", d.p) : null),
  (t, d) => { const was = papier(t); if (!was || !d.p || !/\b(?:gultig|bis wann|wie lange|abgelegt|da|haben wir|liegt|vorhanden|hinterlegt|lauft|abgelaufen|noch gut|hat|unterlagen|akte)\b/.test(t) || /\bvertrag\b/.test(t) && !/\b(?:abgelegt|unterlagen|akte)\b/.test(t)) return null; return Z("pers-f12", `${was}${/\bausweis|\bpass\b/.test(t) && !/ausweis|pass/i.test(was) ? " Schein" : ""}`, d.p); },
  (t, d) => { const was = papier(t); return was && !d.p && !/vertrag|Kündigung/.test(was) && /\b(?:irgend\w*|jemand\w*|wem|wer|wessen|alle|alles|liste)\b/.test(t) && !/\b(?:fahrt|auto|dabei)\b/.test(t) ? Z("pers-f12", `${/\b(?:keinen?|ohne|fehlt|nicht)\b/.test(t) ? "ohne " : ""}${was}`) : null; },
  (t, d) => (d.p && PSA_RE.test(t) && /\b(?:bekommen|erhalten|ausgegeben|gegeben|hat)\b/.test(t) && /^(?:hat|wann|haben|ob|was)\b/.test(t) ? Z("pers-f17", `artikel ${ding(d.roh, t)}`, d.p) : null),
  (t, d) => (PSA_RE.test(t) && !d.p && /\b(?:lager|noch|bestand|da|bestellen|vorrat|reichen)\b/.test(t) && /\b(?:noch|bestand|lager|vorrat|wie viele?|reichen|haben wir)\b/.test(t) && !/\b(?:bekommen|erhalten|wer|welche|letzte)\b/.test(t) && !AUFTRAG.test(t) ? Z("pers-f7", `bestand ${ding(d.roh, t)}${(/\b(?:grosse |gr |in )(xxl|xxxl|xl|xs|s|m|l|\d\d)\b/.exec(t) || [])[1] ? ` groesse ${/\b(?:grosse |gr |in )(xxl|xxxl|xl|xs|s|m|l|\d\d)\b/.exec(t)[1].toUpperCase()}` : ""}`) : null),
  // tous
  (t, d) => (/\bgeburtstage?\b/.test(t) && (d.zeit || /\bgeburtstage\b/.test(t)) && !d.p && !/\bwann hat\b/.test(t) && !AUFTRAG.test(t) ? Z("pers-f16", d.zeit) : null),
  (t, d) => (/\bvertrage?\b|\barbeitsvertrage?\b|\bbefrist\w+\b/.test(t) && /\b(?:lauf\w*|end\w*|aus)\b/.test(t) && /\b(?:befrist\w*|arbeitsvertr\w*)\b/.test(t) && !AUFTRAG.test(t) ? Z("pers-f18", `ende ${d.zeit}`, d.p) : null),
  (t, d) => (/\b(?:schulung(?:en)?|lehrgange?|kurse?)\b/.test(t) && /\b(?:steh\w* .*\ban|geplant|dran|wer muss|muss hin|anstehen\w*|kommen)\b/.test(t) && !AUFTRAG.test(t) ? Z("pers-f8", `termine ${d.zeit}`, d.p) : null),
  (t) => (/\b(?:jahres)?unterweisung\w*\b/.test(t) && /\bunterschr\w+|\bunterzeichn\w+/.test(t) && !AUFTRAG.test(t) ? Z("koo-f7", "unterweisungschrift") : null),
  (t) => (/\b(?:fest angestellt|festangestellt\w*|in festanstellung|unbefristet)\b/.test(t) && /\b(?:wie viele?|wer|welche|liste)\b/.test(t) ? Z("pers-f18", "arten") : null),
  (t, d) => (!d.p && /\bzu viele?\b.*\b(?:weg|urlaub|frei|krank|nicht da)\b|\b(?:wie viele|wer)\b.*\b(?:silvester|weihnachten|neujahr|heiligabend)\b/.test(t) && d.zeit && !/\b(?:arbeite\w*|eingeplant|schicht|dienst|einsatz)\b/.test(t) ? Z("plan-f8", d.zeit) : null),
  (t) => { const m = /^(?:wer|welche (?:leute|mitarbeiter|personen)|wie viele)\b.*\b(?:darf|durfen|kann|konnen|sind|ist|haben)\b.*\b(sicherungsaufsicht\w*|sakra\w*|sicherungsposten|sipo|hib|bup|sas|sa|si|helfer|bahnerder\w*|planer|bahnubergangsposten)\b/.exec(t); return m && !/\b\d{1,2} \d{1,2}\b|\b(?:heute|morgen|frei|woche|einspringen|ubernehmen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|schein|ausweis|abgelaufen|krank)\b/.test(t) ? Z("pers-f14", `kann ${m[1]}`) : null; },
];
function Z(id, rest, person = "") { return `⇢${id} ${[rest, person ? `〔${person}〕` : ""].filter(Boolean).join(" ")}`.replace(/\s+/g, " ").trim(); }

/** La phrase du bureau → la question exacte, ou null (gesprochen.js lit comme avant). */
export function verwaltungFrage(text, woerter = null, drole = null) {
  const roh = String(text == null ? "" : text).trim(); if (!PROFILE.has(String(drole || "")) || !roh || roh.startsWith("⇢") || roh.length > 160 || /〔/.test(roh)) return null;
  const leute = (woerter && woerter.personen) || [], namen = new Set(leute.flatMap((n) => flach(n).split(" ")));
  const t = flach(roh).split(" ").map((w) => (namen.has(w) ? w : WORT[w] || w)).join(" ").replace(/^(?:wily|josan|sag mal|du) /, "").replace(/\b(?:denn|eigentlich|mal|bitte) /g, "");
  if (AUFTRAG.test(t) || ((woerter && woerter.baustellen) || []).some((b) => flach(b).length > 3 && t.includes(flach(b)))) return null;   // une Baustelle dite : la question est au plan
  const d = { roh, drole, p: einePerson(roh, leute), zeit: zeitVon(t) }, name = nameImSatz(roh, leute);
  if (name && !/^irgend|^jemand|^niemand/.test(flach(name)) && !papier(flach(name)) && !leute.some((n) => { const k = flach(n).split(" "); return flach(name).split(" ").every((w) => k.includes(w)); })) return null;   // « Karl Muster » n'est pas « Max Muster » : l'app dit qu'elle ne le trouve pas
  for (const r of REGELN) { const z = r(t, d); if (z) return z; } return null;
}
