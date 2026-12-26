// ============================================================
//  DIE KURZE NACHFRAGE (A5, 24.12.2026) : « Von wem? », « Seit wann? », « Von welcher Baustelle? », « Wer ist dafür zuständig? », « Wie hoch sind die? », « Und welche noch? », « Welche hatte die meisten? ».
//  Mesuré dans l'app montée, 12 profils, 60 phrases de suite : 14 finissaient par « nichts gefunden » ou ouvraient le Wochenplan, alors que la réponse d'avant portait le mot demandé.
//  PUR : rien n'est lu de nouveau, donc rien de plus n'est montré. Ce que la réponse d'avant ne dit pas est dit tel quel, jamais inventé.
// ============================================================
import { FOLGEN } from "./folgen.js";
import { DROLE_LABEL } from "../../../roles.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim(), L = (l) => (Array.isArray(l) ? l : []);
const F = (kopf, mehr = []) => ({ f: { sprache: "de", art: "antwort", folge: true, saetze: [{ text: kopf, kopf: true }, ...mehr.slice(0, 20).map((text) => ({ text }))], gesten: [] } });
const NOCH = "(?: denn| noch| schon| eigentlich| jetzt| genau)*";
const WEM = new RegExp(`^(?:(?:von|bei|für|mit) wem${NOCH}(?: ist das| sind (?:die|das)| fehl(?:t|en) (?:es|das|die|sie|der))?|(?:wen|wem) betrifft (?:das|es)${NOCH}|(?:um |von |bei )?welche[nr]? (?:personen|leuten?|mitarbeitern?|person)${NOCH})$`, "u");
const WO = new RegExp(`^(?:(?:von|auf|für|bei|in|an) )?welche[rnm]? baustellen?${NOCH}(?: ist das| sind (?:das|die)| betrifft das)?$`, "u");
const SEIT = new RegExp(`^(?:seit wann|wie lange)${NOCH}(?: ist das so| ist (?:das|die|sie|es)| sind (?:die|sie)| fehl(?:t|en) (?:das|die|sie|es|der))?${NOCH}(?: offen| so)?$`, "u");
const REST = /^(?:(?:welche|wer|was)(?: denn)? (?:noch|sonst|außerdem|sonst noch)(?: alles)?|(?:nenn|zeig)\S*(?: mir)? (?:alle|den rest|die anderen)|die anderen)$/u;
const BETRAG = /^(?:wie hoch (?:ist|sind|war|waren) (?:das|die|der|es|sie)|wie ?viel (?:ist|sind|macht|kostet) (?:das|es|die|sie)(?: zusammen| insgesamt)?|wie teuer (?:ist|sind|war) (?:das|es|die|sie)|(?:was|wie ?viel) (?:kostet|kosten) (?:das|es|sie|die)(?: uns)?(?: im monat| zusammen| insgesamt)?)$/u;
const ZUST = /^wer (?:(?:ist|sind|war)(?: denn)?(?: dafür| da| dafuer)? (?:zuständig|verantwortlich|dran)(?: dafür)?|kümmert sich(?: darum)?(?: gerade)?|macht das|muss das (?:machen|tun|erledigen|entscheiden))$/u;
const MEIST = /^(?:welche[rs]?(?: (?:baustelle|person|mitarbeiter(?:in)?|fahrzeug|auto|haus|unterkunft|kunde|projekt))?|wer) (?:hat|hatte|macht|machte|ist|war|kostet|kostete)(?: denn)?(?: davon)?(?: die| das| am)? (meisten?|höchsten?|größten?|wenigsten?|niedrigsten?|kleinsten?)(?: davon| stunden| kosten| schichten)?$/u;
const MEHRZAHL = { EUR: "€" };
const wert = (z) => { const m = /^(.{2,80}?): (-?\d[\d.]*(?:,\d+)?) ?(€|Std\.|h|Stück|Schichten?|Anfragen?|Liter|km|Tage?)(?![\p{L}])/u.exec(z); return m ? { name: m[1], n: Number(m[2].replace(/\./g, "").replace(",", ".")), einheit: (MEHRZAHL[m[3]] || m[3]).replace(/^(Schicht|Anfrage|Tag)(?:en|n|e)?$/u, "$1"), text: z } : null; };
const LEER = /^(?:[^.:]{0,60}: )?(?:kein|keine[rs]?|niemand|es (?:ist|sind|gibt) (?:kein|keine|niemand)|nichts)(?![\p{L}])/iu;
const kommt = (z, name) => ` ${z} `.includes(name);

/**
 *  @param k  la phrase sans « und » ni point d'interrogation
 *  @param G  ce que Wily garde de la réponse d'avant (faden1224.js)
 *  → null (ce n'est pas une relance, ou la réponse d'avant n'aide pas) · { f } · { satz }
 */
export function nachfrageLesen(k0, G) {
  const k = txt(k0).toLowerCase(), S = (G && G.stand) || {}, id = txt(S.id), zeilen = L(G && G.zeilen).map(txt).filter((z) => z && !/\?$/u.test(z)); if (!G || G.refus || !k || k.length > 80) return null;
  //  « Wann muss er zum TÜV? » nach « Wer fährt den Bus 6? » : er ist der Bus
  //  « der TÜV » ist kein Fürwort ; nennt der Satz selbst ein Fahrzeug, oder fragt er nach allen, gilt nicht das von eben
  const FW = /(^|\s)(?:er|sie|es|der(?!\s+(?:tüv|stand|schaden|unfall|termin|ölwechsel|kilometer|reifen|wagen|fuhrpark))|das auto|der wagen|das fahrzeug)(?=\s|$)/iu, NENNT = /(?:^|\s)(?:bus|kombi|kasten(?:wagen)?|kleinwagen|sprinter|transporter)\s*\d|\b\p{L}{1,3}[- ]\p{L}{1,2}\s?\d{1,4}\b|(?:^|\s)(?:welche\S*|alle\S*|keine\S*|fahrzeuge\S*|autos|wer|eine[mrn]?\s+(?:auto|wagen|fahrzeug))(?=\s|$)|(?:^|\s)(?:gab|gibt|gäbe)\s+es(?=\s|$)/iu;   /* « gab es einen Schaden » : dieses es ist kein Fahrzeug (S2 26.12) */
  if (S.fahrzeug && !NENNT.test(k) && /tüv|hauptuntersuchung|werkstatt|versicher|wartung|kilometer|getankt|schaden|unfall|inspektion/u.test(k) && FW.test(k)) return { satz: `${txt(k0).replace(FW, (_, v) => `${v}der ${S.fahrzeug.replace(/^\p{L}/u, (c) => c.toUpperCase())}`)}?` };
  if (/^mat-/.test(id) && /^wann (?:kommt|kommen|bekomme ich|kriege ich|kriegen wir|bekommen wir) (?:es|sie|er|das|die|der|den)(?: wieder)? (?:zurück|wieder)$/u.test(k)) return { satz: "Welche Rückgaben sind offen?" };
  const art = WEM.test(k) ? "wem" : WO.test(k) ? "wo" : SEIT.test(k) ? "seit" : REST.test(k) ? "rest" : BETRAG.test(k) ? "betrag" : ZUST.test(k) ? "zust" : MEIST.test(k) ? "meist" : null; if (!art) return null;
  if (art === "meist") { const w = zeilen.map(wert).filter(Boolean); if (w.length < 2 || !w.every((x) => x.einheit === w[0].einheit)) return null; const wenig = /wenig|niedrig|klein/u.test(k), l = [...w].sort((a, b) => (wenig ? a.n - b.n : b.n - a.n)), gleich = l.filter((x) => x.n === l[0].n);
    return gleich.length > 1 ? F(`${gleich.map((x) => x.name).join(" und ")} liegen gleichauf.`, gleich.map((x) => x.text)) : F(l[0].text, [l[1].text]); }
  if (!zeilen.length && LEER.test(txt(G.kopf))) return art === "rest" || art === "wo" || art === "wem" || art === "seit" || art === "betrag" || art === "zust" ? F(txt(G.kopf), ["Deshalb gibt es dazu nichts weiter zu sagen."]) : null;
  if (art === "betrag") { const l = zeilen.filter((z) => /€/u.test(z)), im = /€/u.test(txt(G.kopf)); if (l.length || im) return F(im ? txt(G.kopf) : l[0], im ? l : l.slice(1)); if (/^unt-/.test(id)) return { satz: S.haus ? `Was kostet ${S.haus}?` : "Was kosten die Unterkünfte?" }; return null; }
  if (art === "zust") { const l = zeilen.filter((z) => /zuständig: \S/iu.test(z)); if (l.length) { const n = [...new Set(l.map((z) => /zuständig: ([^,;(]+)/iu.exec(z)[1].trim()))]; return F(n.length === 1 ? `Zuständig ist ${n[0]}.` : `Zuständig sind ${n.slice(0, -1).join(", ")} und ${n.at(-1)}.`, l); }
    const d = FOLGEN[id] && FOLGEN[id].dran; return d && DROLE_LABEL[d] ? F(`Darum kümmert sich: ${DROLE_LABEL[d]}.`, FOLGEN[id].tun ? [FOLGEN[id].tun] : []) : null; }
  if (!zeilen.length) { if (art === "rest") return F("Das war alles, was ich dazu gelesen habe.", [txt(G.kopf)]); if (!txt(G.kopf)) return null; zeilen.push(txt(G.kopf)); }
  if (art === "rest") return F(zeilen.length === 1 ? "Das ist alles, was dazu da ist:" : `Das sind alle ${zeilen.length}, die ich dazu gelesen habe:`, zeilen);
  if (art === "seit") { const l = zeilen.filter((z) => /\d{1,2}\.\d{1,2}\.\d{4}|(?:^|\s)seit\s|\d+ Tage?n?(?![\p{L}])/iu.test(z)); return l.length ? F(l[0], l.slice(1)) : /^mat-/.test(id) ? null : F("In der Antwort davor steht dazu kein Datum."); }
  const namen = L(art === "wem" ? G.personen : G.orte).filter((n) => zeilen.some((z) => kommt(z, n))); if (!namen.length) return F(art === "wem" ? "In der Antwort davor steht dazu keine Person." : "In der Antwort davor steht dazu keine Baustelle.");
  return F(namen.length === 1 ? `${namen[0]}.` : `${namen.slice(0, -1).join(", ")} und ${namen.at(-1)}.`, zeilen.filter((z) => namen.some((n) => kommt(z, n))));
}
