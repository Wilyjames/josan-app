// ============================================================
//  JOSAN · « Kannst du Max Muster morgen einplanen? » EST UN ORDRE (S1-FRAGEN, 24.12.2026 ; défaut vu par C4-ABNAHME-3, en production). PUR.
//
//  Clé `josan:zwilling_eins_1223` allumée, une phrase que Josan ne reconnaît pas reçoit « Meintest du … ? » ; un ordre dit en forme de question
//  tombait dedans, et rien n'était préparé. Les gestes du bureau, eux, ne lisaient que l'impératif (« Fordere … an »).
//  Ici : la phrase polie devient l'impératif que TOUS les gestes connaissent déjà. Une seule règle, aucun geste à changer.
//
//    « Könntest du bitte die fehlenden Ist-Zeiten anfordern? » → « Fordere die fehlenden Ist-Zeiten an »
//
//  Restent des questions : « Kannst du mir sagen, wer … », « … zeigen », « … erklären », et tout verbe que Josan ne sait pas faire.
//  Une phrase niée (« … nicht einplanen ») n'est jamais tournée. Rien ne part : l'ordre attend son « Ja », comme toujours.
// ============================================================
import { fragenAn } from "./wissen/fragen/schalter.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** infinitif → impératif, écrit comme le catalogue des ordres et la grammaire l'écrivent (« Such », « Frag ») ; « + » sépare la particule. */
const DE = Object.freeze(Object.fromEntries(`
planen:Plane einplanen:Plane+ein einteilen:Plane+ein einsetzen:Plane+ein eintragen:Trag+ein nachtragen:Trag+nach
anfordern:Fordere+an fordern:Fordere mahnen:Mahne anmahnen:Mahne+an erinnern:Erinnere
schicken:Schick verschicken:Schick senden:Sende schreiben:Schreib informieren:Informiere benachrichtigen:Benachrichtige sagen:Sag geben:Gib
verschieben:Verschieb ablehnen:Lehn+ab freigeben:Gib+frei genehmigen:Genehmige abziehen:Zieh+ab anlegen:Lege+an ablegen:Lege+ab legen:Lege erfassen:Erfass melden:Melde krankmelden:Melde+krank
vorbereiten:Bereite+vor bearbeiten:Bearbeite bestätigen:Bestätige setzen:Setz festlegen:Setz
zuweisen:Weise+zu zuteilen:Teile+zu zuordnen:Ordne+zu kopieren:Kopiere duplizieren:Dupliziere übernehmen:Übernimm
füllen:Fülle auffüllen:Fülle besetzen:Besetze suchen:Such finden:Finde fragen:Frag nachfragen:Frag anfragen:Frag tauschen:Tausche zurücknehmen:Nimm+zurück
erstellen:Erstell machen:Mache zusammenstellen:Stell+zusammen einladen:Lade+ein hochladen:Lade+hoch buchen:Buche beantragen:Beantrage beenden:Beende abschließen:Schließ+ab
simulieren:Simuliere vergleichen:Vergleiche prüfen:Prüfe vorschlagen:Schlag+vor speichern:Speichere starten:Starte übersetzen:Übersetz genehmigen:Genehmige bewilligen:Bewillige stornieren:Storniere einspielen:Spiel+ein bereinigen:Bereinige ändern:Ändere umstellen:Stell+um entfernen:Entferne schließen:Schließ löschen:Lösch zurückziehen:Zieh+zurück bewerten:Bewerte festhalten:Halte+fest zurückholen:Hol+zurück holen:Hol einholen:Hol+ein vorlesen:Lies+vor
`.trim().split(/\s+/).map((z) => { const [inf, r] = z.split(":"), [imp, zu = ""] = r.split("+"); return [inf, { imp, zu }]; })));
/** « … einzuplanen », « … zu planen » : après « Wärst du so nett, … ». */
const MIT_ZU = Object.freeze(Object.fromEntries(Object.entries(DE).map(([inf, v]) => [v.zu ? `${v.zu}zu${inf.slice(v.zu.length)}` : `zu ${inf}`, v])));

const HALLO = "(?:(?:hallo|hey|hi|josan|w[iy]l+(?:[iy]e?|ey)|bitte|sag mal|und|also)[ ,!]+)*";
const DU = "(?:(?:kannst|könntest|koenntest|würdest|wuerdest|magst|möchtest|willst) du|(?:können|könnten|würden) sie|kannste|(?:kann|könnte) (?:josan|w[iy]l+(?:[iy]e?|ey)))";
const FUELL = "(?:(?:bitte|mal|kurz|doch|vielleicht|eben|gleich|auch|noch|schnell|so nett sein und|so gut sein und)[ ,]+)*";
const FRAGE = new RegExp(`^${HALLO}${DU}\\s+${FUELL}(.+)$`, "iu");
const NETT = new RegExp(`^${HALLO}(?:wärst du so (?:nett|lieb|gut)|wäre es möglich|(?:könnte|darf) ich dich bitten),?\\s+${FUELL}(.+)$`, "iu");
/** « Ich möchte Urlaub beantragen » ; « Ich muss … » n'est pas demandé à Josan. */
const ICH = new RegExp(`^${HALLO}ich (?:möchte|moechte|will|würde gerne?|wuerde gerne?|hätte gerne?)\\s+${FUELL}(?!dass\\b|wissen\\b)(.+)$`, "iu");
const BITTE = /^(?:(?:hallo|hey|hi|josan|w[iy]l+(?:[iy]e?|ey))[ ,!]+)*bitte[ ,]+(.+)$/iu;
/** À qui l'ordre rend service, pas à qui il s'adresse : « Kannst du mir … suchen? ». */
const FUER_MICH = /^(?:mir|uns|für mich|für uns)\s+(?:(?:bitte|mal|kurz)\s+)*/iu;
const AN_MICH = new Set(["sagen", "geben", "schicken", "senden", "schreiben", "vorlesen"]);
const ENDE = "(?=\\s*$|\\s*[,:]|\\s+(?:wenn|sobald|dass|ob|falls|an|am|um|bis|für|in|auf|von|zu|wegen|und)\\s)";
const NEIN = /(?:^|\s)(?:nicht(?: mehr)?|nie|niemals)\s*$|(?:^|\s)kein(?:e[nrms]?)?\s/iu;

const satzUndEnde = (s) => { const i = s.search(/:\s/u); return i > 0 ? { kopf: s.slice(0, i).trim(), text: s.slice(i) } : { kopf: s.replace(/(?:,?\s*bitte)?[\s?!.]*$/iu, ""), text: "" }; };
/** Le verbe de la phrase : le premier infinitif connu qui ferme sa proposition (« alle erinnern, die … »), hors des guillemets. */
function verbIn(kopf, karte) {
  const blind = kopf.replace(/["„“»«][^"“”»«]*["“”»«]/gu, (x) => "_".repeat(x.length));
  let da = null;
  for (const inf of Object.keys(karte)) for (const m of blind.matchAll(new RegExp(`(^|[^\\p{L}\\p{N}_-])${inf}(?![\\p{L}\\p{N}_-])${ENDE}`, "gu"))) { const von = m.index + m[1].length; if (!da || von < da.von || (von === da.von && inf.length > da.inf.length)) da = { inf, von }; }   // sans regard en arrière : Safari avant 16.4 ne le lit pas
  // « die Aufgabe an die Verwaltung geben und zuweisen » reste au premier ; « planen, einplanen » n'arrive pas.
  return da;
}
/** Une proposition avec son infinitif → l'impératif, ou null. */
function drehen(rest, karte, nurVerb = null) {
  const { kopf, text } = satzUndEnde(rest), v = verbIn(kopf, karte); if (!v || (nurVerb && !nurVerb(v, kopf))) return null;
  let vor = kopf.slice(0, v.von).trim(); const nach = kopf.slice(v.von + v.inf.length).trim(), { imp, zu } = karte[v.inf], grund = v.inf.replace(/^zu /, "").replace(/zu(?=\p{L}+en$)/u, "");
  if (NEIN.test(vor)) return null;
  if (grund === "sagen" && /^(?:mir|uns)(?: bitte)?$/iu.test(vor.replace(/\s*bescheid$/iu, "")) && !/^,?\s*(?:wenn|sobald)\b/iu.test(nach)) return null;   // « Kannst du mir sagen, wer … » demande une réponse
  if (/^(?:prüfen|suchen|finden)$/.test(grund) && /^,?\s*(?:ob|wer|wen|was|wie|wo|wann|warum|welche[rsnm]?)\b/iu.test(nach)) return null;   // « Kannst du prüfen, ob … » aussi
  if (/^(?:schicken|senden|geben)$/.test(grund) && /^(?:mir|uns)\s/iu.test(vor) && !/bescheid/iu.test(vor)) return null;   // « Kannst du mir den Plan schicken? » demande à voir quelque chose
  if (!AN_MICH.has(grund)) vor = vor.replace(FUER_MICH, "");
  vor = vor.replace(/^bitte\s+|\s+bitte$/giu, "").replace(/\s+bitte\s+/iu, " ");
  if (!vor && !nach) return null;
  // « erinnern an den Tankbeleg » : la particule reste avant ce qui suit la virgule, après ce qui complète encore le verbe.
  const m = /^(.*?)(\s*,.*)?$/u.exec(nach), mitte = txt(m[1]), schluss = m[2] || "";
  return txt(`${imp} ${vor} ${mitte} ${zu}`) + schluss.replace(/^\s+/, "") + text;
}

// ------------------------------------------------------------ les autres langues : l'impératif, que handelnSprachen.js et la grammaire lisent déjà
const falt = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/ı/g, "i");
const karteAus = (s) => new Map(s.trim().split(/\s+/).map((z) => z.split(":")).map(([a, b]) => [falt(a), b.replace(/_/g, " ")]));
const FR_IRR = karteAus("envoyer:envoie rappeler:rappelle dire:dis prévenir:préviens avertir:avertis remplir:remplis inscrire:inscris écrire:écris saisir:saisis établir:établis mettre:mets faire:fais pourvoir:pourvois");
const TR = karteAus("planlar:planla ister:iste hatırlatır:hatırlat ekler:ekle verir:ver gönderir:gönder yazar:yaz bildirir:bildir kopyalar:kopyala doldurur:doldur hazırlar:hazırla kaydeder:kaydet kaydedebilir:kaydet erteler:ertele sorar:sor bulur:bul arar:ara atar:ata söyler:söyle oluşturur:oluştur");
const PL = karteAus("zaplanować:zaplanuj przypomnieć:przypomnij wysłać:wyślij poprosić:poproś zapytać:zapytaj poinformować:poinformuj powiadomić:powiadom skopiować:skopiuj wypełnić:wypełnij znaleźć:znajdź przydzielić:przydziel przypisać:przypisz przesunąć:przesuń przygotować:przygotuj wpisać:wpisz dodać:dodaj zgłosić:zgłoś odrzucić:odrzuć dać:daj utworzyć:utwórz ponaglić:ponaglij zażądać:zażądaj");
const RO = karteAus("planifici:planifică amintești:amintește trimiți:trimite ceri:cere soliciți:solicită informezi:informează copiezi:copiază găsești:găsește cauți:caută atribui:atribuie amâni:amână pregătești:pregătește adaugi:adaugă înregistrezi:înregistrează anunți:anunță întrebi:întreabă completezi:completează ocupi:ocupă dai:dă refuzi:refuză");
const FREMD = Object.freeze([
  [/^(?:est-ce que )?(?:tu (?:peux|pourrais)|(?:peux|pourrais)[- ]tu|vous (?:pouvez|pourriez)|(?:pouvez|pourriez)[- ]vous)\s+(?:s['’]il (?:te|vous) pla[iî]t,?\s+)?(me |m['’])?(\p{L}+)\s+(.+)$/iu, (m) => {
    const v = falt(m[2]), mir = !!m[1]; if (["montrer", "expliquer", "aider"].includes(v) || (v === "dire" && !/^(?:quand|si|d[eè]s|lorsque)\b/iu.test(m[3]) && mir)) return null;
    const imp = FR_IRR.get(v) || (/er$/.test(v) ? m[2].slice(0, -1).toLowerCase() : null); return imp && `${gross(imp)}${mir && ["dire", "rappeler", "prevenir", "avertir", "informer"].includes(v) ? "-moi" : ""} ${m[3]}`;
  }],
  [/^(?:can|could|would|will) you\s+(?:please\s+|just\s+|kindly\s+)*(?!(?:show|explain|help)\b|tell (?:me|us) (?!when\b|if\b|once\b|as soon as\b))(\p{L}+\s+.+)$/iu, (m) => gross(m[1].replace(/,?\s+please\s*$/iu, ""))],
  [/^(.+?)\s+(\p{L}+)\s+m[iıuü]s[iıuü]n(?:[iıuü]z)?$/iu, (m) => { const w = m[2].toLowerCase(), v = TR.get(falt(w)) || (/[ae]bilir$/.test(falt(w)) ? w.replace(/y?[ae]bilir$/u, "") : null); return v && `${m[1]} ${v}`; }],
  [/^(?:czy\s+)?(?:możesz|mógłbyś|mogłabyś|możecie)\s+(?:proszę\s+)?(.+)$/iu, (m) => { const w = m[1].split(" "), i = w.findIndex((x) => PL.has(falt(x))); return i < 0 ? null : gross([PL.get(falt(w[i])), ...w.slice(0, i), ...w.slice(i + 1)].join(" ")); }],
  [/^(?:poți|poti|ai putea|puteți)\s+(?:te rog,?\s+)?s[aă]\s+(îmi |imi |mă |ma )?(\p{L}+)\s+(.+)$/iu, (m) => { const v = RO.get(falt(m[2])); return v && `${gross(v)}${m[1] ? (/^m/iu.test(falt(m[1])) ? "-mă" : "-mi") : ""} ${m[3]}`; }],
]);

/** La phrase polie comme un ordre (« Plane Max Muster morgen ein »), ou null : une autre phrase, ou la clé éteinte (l'écran d'hier). */
export function alsBefehl(text) {
  if (!fragenAn()) return null;
  const t = txt(text); if (!t || t.length > 600) return null;
  const b = umstellen(t); return fuerAndere(b || t) || b;
}
/** « Melde Max Muster ab morgen krank » : la Krankmeldung de cette personne, jamais celle de qui parle. */
function fuerAndere(s) {
  const m = /^melde\s+(?!mich\b|uns\b)((?:(?:herrn?|frau)\s+)?\p{Lu}[\p{L}'’-]+(?:\s+\p{Lu}[\p{L}'’-]+)*)(\s+.+?)?\s+krank\s*[.!]*$/iu.exec(s); if (!m) return null;
  const w = txt(`${m[1]}${m[2] || ""}`).split(" "), i = w.findIndex((x) => /^(?:ab|von|bis|heute|morgen|seit|für|am|vom|übermorgen)$/iu.test(x)), name = (i < 0 ? w : w.slice(0, i)).join(" ");
  return name ? `Trag eine Krankmeldung für ${name} ein${i < 0 ? "" : `, ${w.slice(i).join(" ")}`}` : null;
}
function umstellen(t) {
  let m = FRAGE.exec(t); if (m) return drehen(m[1], DE);
  m = NETT.exec(t); if (m) return drehen(m[1], MIT_ZU);
  m = ICH.exec(t); if (m) return drehen(m[1], DE);
  m = BITTE.exec(t);
  if (m) {   // « Bitte Max Muster morgen einplanen » ; « Bitte plane … » garde son impératif
    const erstes = (/^\p{L}+/u.exec(m[1]) || [""])[0].toLowerCase();
    if (IMPERATIV.has(erstes)) return gross(txt(m[1].replace(/^(\p{L}+)\s+bitte\s+/iu, "$1 ")));
    return drehen(m[1], DE, (v, kopf) => /^\s*(?:$|[,:]|(?:wenn|sobald|dass|an)\s)/iu.test(kopf.slice(v.von + v.inf.length)));
  }
  m = /^(\p{L}+)\s+(?:bitte|doch bitte|mal bitte|bitte mal)\s+(.+)$/iu.exec(t); if (m && IMPERATIV.has(m[1].toLowerCase())) return `${m[1]} ${m[2]}`;   // « Plane bitte … »
  const kern = t.replace(/[\s?!.]*$/u, "");
  for (const [re, neu] of FREMD) { m = re.exec(kern); if (m) return neu(m) || null; }
  return null;
}
const IMPERATIV = new Set(Object.values(DE).flatMap(({ imp }) => { const i = imp.toLowerCase(); return [i, i.replace(/e$/, ""), `${i.replace(/e$/, "")}e`]; }));
