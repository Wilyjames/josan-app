// JOSAN · Fragen des Katalogs : LOHN MIT BETRÄGEN (lohn-f13 … lohn-f17). Ordre du Chef, 23.12.2026, 22:43 : « même sur la paye ».
// Les montants sont ceux de l'écran Lohn-Monat (sa recette, par le livre Lohn) ; rien n'est calculé ici que la différence de deux mois. Droit : la vue Lohn-Monat ; un Vorschuss, son montant : la règle de l'écran.
// Un taux : seulement les Stundensätze de l'écran, au même droit (Z0, ordre du Chef 24.12., 21:39). Jamais le mot « krank » : une absence payée se dit « bezahlte Abwesenheit ».
import { abwesenheitUnentschieden } from "../../../../../modules/abwesenheit/logic.js";
import { abzugStand, vorschussBetragSichtbar } from "../../../../../modules/antraege/logic.js";
import { darfZeitMeldungEntscheiden, REKLAMATION } from "../../../../../modules/zeitMeldung/logic.js";
import { hatRecht } from "../../../../rechte.js";
import { istOrt, nichtGelesen, rueckfrage, satz, zahlWort, istPerson, datum, tagVon, monatWort, txt, liste, lebt, euro, stunden, einmal, aktive, zeitraum, inZeit, tagWort, zahl } from "../werkzeug.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { gleicherName } from "../../../../format.js";

/** Die Regel des Bildschirms (LohnBetragHinweis.jsx) : Beträge je Person nur für Lohn, Geschäftsführung und Administrator. Das QM öffnet den Lohn-Monat, aber ohne Beträge. */
export const darfLohnGeld = (drole) => !!drole && ["lohn.betraege_lesen", "lohn.select"].every((r) => hatRecht(r, drole, ["master", "chefin", "lohn"]));

const MONAT = { view: "lohnmonat" }, LOHNZ = { view: "lohn" };
const rund = (n) => Math.round(n * 100) / 100;
const TEILE = [["grund", "Grundlohn"], ["zuschlagSum", "Zuschläge"], ["katBetrag", "Bezahlte Abwesenheit"], ["mindest", "Aufstockung auf Mindeststunden"], ["azkAuszahlung", "Stundenkonto"], ["ausgleich", "Ausgleich aus einem früheren Monat"], ["vma", "Verpflegung"], ["abzuege", "Abzüge", -1], ["rundung", "Rundung"]];
const laeuft = (x, mk) => mk >= x.heute.slice(0, 7);
const grenzeVon = (...M) => { const n = einmal(M.flatMap((m) => (m ? m.nichtGelesen : []))); return n.length ? `Nicht gelesen: Abzüge aus ${n.join(" und ")}. Der Betrag kann deshalb niedriger sein.` : ""; };
const frueher = (x) => (x.q.lohnGeld.frueherFehlt ? "Eine frühere Woche im Wochenplan ist nicht gelesen. Stundenkonto und Ausgleich können falsch sein." : "");
const BUERO = "Das Büro wird getrennt abgerechnet und steht hier nicht.";
/** « 2025 » seul, ou « von Oktober bis November » : l'écran compte mois par mois, Josan ne répond pas pour un autre mois. */
const nurEinMonat = (x) => (/\b20\d{2}\b/.test(x.f.text) && !x.f.zeit.monate.length && x.f.zeit.genannt !== "tag") || (x.f.zeit.monate.length > 1);
const zeileVon = (x, M) => (M ? M.zeilen.filter((z) => istPerson(x, z.name, z.maId)) : []);
/** Zwei Zeilen für eine Person (gleicher Name): nie addiert, der Mensch schaut nach. */
const ohneSatz = (x, M, z) => (x.f.person ? z.ohneSatz : M.zeilen.reduce((n, e) => n + e.ohneSatz, 0));
const doppelt = (x) => satz(`${x.f.person} steht mehrmals in der Abrechnung. Bitte im Lohn-Monat ansehen.`, [], { ziel: MONAT });
const G = ["lohnGeld"];
const nettoSatz = (x) => (/\bnetto/i.test(x.f.roh || "") ? "Das Netto nach Steuern rechnet das Steuerbüro, nicht die App." : "");
/** Bis wann die Stunden gehen, im ersten Satz (A6, 26.12) : « Dezember 2026, Stand heute » ; ohne genannten Monat « November 2026 (Dezember 2026 ist noch nicht dabei) ». */
export const standWort = (x, mk) => (laeuft(x, mk) ? `${monatWort(mk)}, Stand heute` : x.f.zeit && !x.f.zeit.genannt ? `${monatWort(mk)} (${monatWort(x.heute)} ist noch nicht dabei)` : monatWort(mk));
/** Soll und Ist : in einem laufenden Monat fehlt nichts, er ist nur nicht zu Ende. */
export const sollIst = (x, mk, K, std) => (laeuft(x, mk) ? `Bis heute gearbeitet ${std(K.ist)}, Soll im ganzen Monat ${std(K.soll)}` : `Soll ${std(K.soll)}, gearbeitet ${std(K.ist)}`);
/** Was auf dem Stundenkonto steht ; im laufenden Monat, ob er schon darauf gebucht ist. */
export const kontoWort = (x, mk, K) => (laeuft(x, mk) && K.vor === K.nach ? `, aus ${monatWort(mk)} ist noch nichts gebucht` : "");
const bisherWort = (x) => (laeuft(x, x.q.lohnGeld.mk) ? " bisher" : "");

/** « Wer verdient mehr als im letzten Monat? », « Wer kriegt zu viel? » : la différence de deux mois finis, par personne. Zu viel, c'est un humain qui le dit. */
function vergleichAntwort(x) {
  const { mk, vor, jetzt, davor } = x.q.lohnGeld, neu = monatWort(mk), alt = monatWort(vor), weniger = /weniger|wenig\b/.test(x.f.text), urteil = /^vergleich zu\b/.test(x.f.text), je = new Map(davor.zeilen.map((z) => [z.maId || z.name, z]));
  const paare = jetzt.zeilen.map((n) => ({ n, a: je.get(n.maId || n.name) })), gut = paare.filter((p) => p.a && !p.n.ohneSatz && !p.a.ohneSatz), ohne = paare.length - gut.length;
  const l = gut.map((p) => ({ name: p.n.name, d: rund(p.n.auszahlung - p.a.auszahlung), n: p.n.auszahlung, a: p.a.auszahlung })).filter((e) => (weniger ? e.d < 0 : e.d > 0)).sort((p, r) => Math.abs(r.d) - Math.abs(p.d) || p.name.localeCompare(r.name)), wort = weniger ? "weniger" : "mehr";
  const grenze = [urteil ? `Ob ein Betrag zu ${weniger ? "niedrig" : "hoch"} ist, entscheidet ein Mensch.` : "", ohne ? `${zahlWort(ohne, "Person ist", "Personen sind")} nicht verglichen: Es fehlt ein Stundensatz oder die Abrechnung im ${alt}.` : "", x.f.zeit.genannt ? "" : `${monatWort(x.heute.slice(0, 7))} läuft noch, verglichen ist der letzte fertige Monat.`, frueher(x) || grenzeVon(jetzt, davor)].filter(Boolean).join(" ");
  if (!gut.length) return satz(`${neu}: Der Vergleich mit ${alt} geht bei keiner Person.`, [], { ziel: MONAT, grenze });
  return satz(`${neu}: ${l.length ? zahlWort(l.length, "Person bekommt", "Personen bekommen") : "Niemand bekommt"} ${wort} als im ${alt}.`, l.map((e) => ({ text: `${e.name}: ${euro(Math.abs(e.d))} ${wort} (${euro(e.n)}, davor ${euro(e.a)})`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze });
}
/** « Ist der Lohn überwiesen? » : la confirmation « Lohn bezahlt » (auszahlung1224.js), sans montant. Le serveur sans cette porte : l'app ne le sait pas, et le dit. */
function bezahltAntwort(x) {
  const { mk, jetzt } = x.q.lohnGeld, wort = monatWort(mk), B = x.q.lohnBezahlt; if (B && B.da === false) return satz("Ob ein Lohn überwiesen ist, steht nicht in der App.", [], { ziel: MONAT, grenze: "Ich kann dir sagen, wessen Lohn freigegeben ist." });
  if (!B) return { gemessen: false, kopf: `Ob der Lohn für ${wort} bezahlt ist: nicht gelesen.`, zeilen: [], grenze: "Das heißt nicht, dass er offen ist.", ziel: MONAT };
  const da = new Map(B.liste.filter((e) => e.monat === mk && !e.zurueck).map((e) => [e.person, e])), Z = x.f.person ? zeileVon(x, jetzt) : jetzt.zeilen, am = (z) => da.get(z.maId || (x.leute.find((m) => gleicherName(m.name, z.name)) || {}).id), grenze = "„Bezahlt“ trägt die Administration nach der Überweisung ein. Die App überweist nichts.";
  if (!Z.length) return satz(`${wort}: ${x.f.person || "Niemand"} hat ${x.f.person ? "keine" : "eine"} Abrechnung bei den Baustellen.`, [], { ziel: MONAT, grenze: BUERO });
  if (x.f.person) { const e = am(Z[0]); return satz(e ? `Der Lohn von ${x.f.person} für ${wort} ist als bezahlt eingetragen${datum(e.bezahltAm) ? `, am ${datum(e.bezahltAm)}` : ""}.` : `Der Lohn von ${x.f.person} für ${wort} ist noch nicht als bezahlt eingetragen.`, e ? [] : [{ text: Z[0].frei ? "Er ist freigegeben" : "Er ist auch noch nicht freigegeben", ziel: MONAT }], { ziel: MONAT, grenze }); }
  const offen = Z.filter((z) => !am(z)).map((z) => `${z.name}${z.frei ? "" : ", noch nicht freigegeben"}`).sort((a, b) => a.localeCompare(b));
  return satz(offen.length ? `${wort}: Bei ${offen.length} von ${zahlWort(Z.length, "Person", "Personen")} ist der Lohn noch nicht als bezahlt eingetragen.` : `${wort}: Der Lohn ist bei allen ${Z.length} Personen als bezahlt eingetragen.`, offen.map((text) => ({ text, ziel: MONAT })), { ziel: MONAT, max: 20, grenze: `${grenze} ${BUERO}` });
}
const ARTEN = [["Kraftstoff", /kraftstoff|sprit|benzin|diesel/], ["Vorschuss", /vorsch/], ["Fuhrpark", /schaden|schäden|fuhrpark/]];
/** Trois listes du mois pour toute la maison : les colonnes de l'écran, jamais un taux ; une absence payée ne dit pas son motif. */
const LOHN_LISTEN = {
  ort(x) {   // Grundlohn und Zuschläge der Schichten, je Baustelle : dieselbe Rechnung wie im Lohn-Monat
    const { mk, jetzt } = x.q.lohnGeld, wort = monatWort(mk), bisher = laeuft(x, mk) ? " bisher" : ""; if (!Array.isArray(jetzt.jeOrt)) return { gemessen: false, kopf: `Lohn je Baustelle im ${wort}: nicht gelesen.`, zeilen: [], ziel: MONAT };
    const l = jetzt.jeOrt.filter((g) => istOrt(x, g.ort)).sort((a, b) => b.eur - a.eur || a.ort.localeCompare(b.ort)), ohne = l.reduce((n, g) => n + g.ohneSatz, 0), alle = l.reduce((n, g) => n + g.n, 0), eur = rund(l.reduce((n, g) => n + g.eur, 0));
    const grenze = [ohne ? `${zahlWort(ohne, "Schicht hat", "Schichten haben")} keinen Stundensatz: Der Betrag ist zu niedrig.` : "", "Grundlohn und Zuschläge. Aufstockung und bezahlte Abwesenheit gehören zu keiner Baustelle."].filter(Boolean).join(" "), wer = x.f.baustelle || `${zahlWort(l.length, "Baustelle", "Baustellen")}`;
    if (!l.length) return satz(`${x.f.baustelle ? `${x.f.baustelle}, ` : ""}${wort}: Es gibt keine Schicht in der Abrechnung.`, [], { ziel: MONAT });
    if (ohne >= alle) return satz(`${wer}, ${wort}: Der Betrag lässt sich nicht sagen, der Stundensatz fehlt.`, [], { ziel: MONAT });
    return satz(`${wer}, ${wort}:${bisher}${ohne ? " mindestens" : ""} ${euro(eur)} Lohn in ${zahlWort(alle, "Schicht", "Schichten")}.`, x.f.baustelle ? [] : l.map((g) => ({ text: `${g.ort}: ${g.ohneSatz >= g.n ? "Stundensatz fehlt" : `${g.ohneSatz ? "mindestens " : ""}${euro(g.eur)}`} in ${zahlWort(g.n, "Schicht", "Schichten")}`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze });
  },
  abzuege(x) {
    const { mk, jetzt } = x.q.lohnGeld, wort = monatWort(mk), art = (ARTEN.find(([, re]) => re.test(x.f.text.toLowerCase())) || [])[0] || null, von = (z) => rund(art ? (z.abzugJe || {})[art] || 0 : z.abzuege), was = art ? `Abzüge für ${art}` : "Abzüge";
    if (art && jetzt.nichtGelesen.includes(art)) return { gemessen: false, kopf: `${was} im ${wort}: nicht gelesen.`, zeilen: [], grenze: "Das ist keine Null.", ziel: MONAT };
    const l = jetzt.zeilen.filter((z) => istPerson(x, z.name, z.maId)).map((z) => ({ z, b: von(z) })).filter((e) => e.b).sort((a, b) => b.b - a.b || a.z.name.localeCompare(b.z.name)), summe = rund(l.reduce((s, e) => s + e.b, 0));
    const teile = (z) => (art ? "" : ARTEN.map(([k]) => [k, rund((z.abzugJe || {})[k] || 0)]).filter(([, b]) => b).map(([k, b]) => `${k} ${b < 0 ? `plus ${euro(-b)}` : euro(b)}`).join(", ")), grenze = [grenzeVon(jetzt), "Gezählt sind bestätigte Abzüge."].filter(Boolean).join(" ");
    if (!l.length) return satz(`${wort}:${bisherWort(x)} ${art ? `kein Abzug für ${art}` : "keine Abzüge"}.`, [], { ziel: MONAT, grenze });
    return satz(`${wort}:${bisherWort(x)} ${euro(summe)} ${was} bei ${zahlWort(l.length, "Person", "Personen")}.`, l.map((e) => ({ text: `${e.z.name}: ${e.b < 0 ? `${euro(-e.b)} zurück` : euro(e.b)}${teile(e.z) ? ` (${teile(e.z)})` : ""}`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze });
  },
  fortzahlung(x) {
    const { mk, jetzt } = x.q.lohnGeld, wort = monatWort(mk), l = jetzt.zeilen.filter((z) => z.katBetrag > 0 && istPerson(x, z.name, z.maId)).sort((a, b) => b.katBetrag - a.katBetrag || a.name.localeCompare(b.name)), summe = rund(l.reduce((s, z) => s + z.katBetrag, 0));
    return satz(l.length ? `${wort}:${bisherWort(x)} ${euro(summe)} für bezahlte Abwesenheit bei ${zahlWort(l.length, "Person", "Personen")}.` : `${wort}:${bisherWort(x)} keine bezahlte Abwesenheit.`, l.map((z) => ({ text: `${z.name}: ${euro(z.katBetrag)}`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze: `Den Grund einer Abwesenheit nenne ich nicht. ${BUERO}` });
  },
  ueberstunden(x) {
    const { mk, jetzt } = x.q.lohnGeld, wort = standWort(x, mk), Z = jetzt.zeilen.filter((z) => istPerson(x, z.name, z.maId)), l = Z.filter((z) => z.uezStd > 0).sort((a, b) => b.uezStd - a.uezStd || a.name.localeCompare(b.name)), ohne = Z.reduce((n, z) => n + z.ohneSatz, 0), std = (h) => stunden(Math.round(h * 60)), K = x.f.person && x.q.lohnAzk && Array.isArray(x.q.lohnAzk.zeilen) ? x.q.lohnAzk.zeilen.find((e) => istPerson(x, e.name, e.maId)) : null;   // S2 25.12 : beide Zahlen in einer Antwort
    if (x.f.person) return satz(`${wort}: ${x.f.person} hat${bisherWort(x)} ${l.length ? `${std(l.reduce((s, z) => s + z.uezStd, 0))} bezahlte Überstunden` : "keine bezahlten Überstunden"}${K ? `. Auf dem Stundenkonto stehen ${std(K.nach)}${kontoWort(x, mk, K)}` : ""}.`, K ? [{ text: sollIst(x, mk, K, std), ziel: MONAT }] : [], { ziel: MONAT, grenze: [ohne ? `${zahlWort(ohne, "Schicht hat", "Schichten haben")} keinen Stundensatz, dort rechnet der Lohn keine Überstunden.` : "", K ? "" : "Das Stundenkonto ist eine andere Zahl. Frag mich: Was steht auf dem Stundenkonto?"].filter(Boolean).join(" ") });
    return satz(l.length ? `${wort}: ${l.length === 1 ? "1 Person hat" : `${l.length} Personen haben`}${bisherWort(x)} bezahlte Überstunden, zusammen ${std(l.reduce((s, z) => s + z.uezStd, 0))}.` : `${wort}: Niemand hat${bisherWort(x)} bezahlte Überstunden.`, l.map((z) => ({ text: `${z.name}: ${std(z.uezStd)}`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze: [ohne ? `${zahlWort(ohne, "Schicht hat", "Schichten haben")} keinen Stundensatz, dort rechnet der Lohn keine Überstunden.` : "", "Gezählt sind Stunden mit Überstunden-Zuschlag im Lohn-Monat.", BUERO].filter(Boolean).join(" ") });
  },
};

/** « Spesen » : la Verpflegung du Lohn-Monat, la même somme que la ligne « Verpflegung » de l'écran. */
export function verpflegungAntwort(x) {
  if (nurEinMonat(x)) return rueckfrage("Ich rechne immer einen Monat. Welchen meinst du?");
  const M = x.q.lohnGeld.jetzt, mk = x.q.lohnGeld.mk, wort = monatWort(mk), bisher = laeuft(x, mk) ? " bisher" : "", grenze = [frueher(x), "Spesen heißen im Lohn-Monat „Verpflegung“. Andere Auslagen stehen nicht dabei."].filter(Boolean).join(" ");
  if (!M) return { gemessen: false, kopf: `Verpflegung im ${wort}: nicht gelesen.`, zeilen: [], ziel: MONAT };
  const Z = zeileVon(x, M); if (x.f.person && Z.length > 1) return doppelt(x);
  if (x.f.person) return satz(!Z.length ? `${x.f.person} hat für ${wort} keine Abrechnung bei den Baustellen.` : Z[0].vma ? `${x.f.person}, ${wort}:${bisher} ${euro(Z[0].vma)} Verpflegung.` : `${x.f.person}, ${wort}:${bisher} keine Verpflegung.`, [], { ziel: MONAT, grenze });
  const l = M.zeilen.filter((z) => z.vma).sort((a, b) => (x.f.wenig ? a.vma - b.vma : b.vma - a.vma));
  return satz(l.length ? `${wort}:${bisher} ${euro(M.summe.vma)} Verpflegung für ${zahlWort(l.length, "Person", "Personen")}.` : `${wort}:${bisher} keine Verpflegung.`, l.map((z) => ({ text: `${z.name}: ${euro(z.vma)}`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze });
}

export const LOHN_GELD = {
  "lohn-f13": {
    titel: "Warum sich ein Betrag geändert hat", quelle: "Lohn-Monat (zwei Monate, mit Abzügen)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: G,
    leser(x) {
      const { mk, vor, jetzt, davor } = x.q.lohnGeld, neu = monatWort(mk), alt = monatWort(vor);
      if (/^ueberzahlt\b/.test(x.f.text)) {   // S1 26.12 : « Wem haben wir zu viel gezahlt? » : was die Abrechnung als Ausgleich des Vormonats wieder abzieht (lohn/lohnAusgleich.js)
        const l = jetzt.zeilen.filter((z) => rund(z.ausgleich || 0) < 0).sort((p, r) => p.ausgleich - r.ausgleich); return satz(l.length ? `${neu}: Bei ${zahlWort(l.length, "Person", "Personen")} zieht der Lohn wieder ab, was im Vormonat zu viel gezahlt war, zusammen ${euro(-l.reduce((s, z) => s + z.ausgleich, 0))}.` : `${neu}: Der Lohn kennt niemanden, dem im Vormonat zu viel gezahlt wurde.`, l.map((z) => ({ text: `${txt(z.name)}: ${euro(-z.ausgleich)}`, ziel: MONAT })), { ziel: MONAT, max: 30, grenze: `Gezeigt wird der Ausgleich aus einem Monat, der nach der Auszahlung neu gerechnet wurde. ${BUERO}${frueher(x) ? ` ${frueher(x)}` : ""}` });
      }
      if (laeuft(x, mk)) return satz(`${neu} läuft noch. Der Vergleich mit ${alt} geht erst am Monatsende.`, [], { ziel: MONAT });
      if (!davor) return { gemessen: false, kopf: `${alt}: nicht gelesen.`, zeilen: [], grenze: "Ohne den Monat davor kann ich nicht vergleichen.", ziel: MONAT };
      if (/^vergleich\b/.test(x.f.text) && !x.f.person) return vergleichAntwort(x);
      const a = x.f.person ? zeileVon(x, davor) : [davor.summe], n = x.f.person ? zeileVon(x, jetzt) : [jetzt.summe], wer = x.f.person || "Alle Personen der Baustellen";
      if (a.length > 1 || n.length > 1) return doppelt(x);
      if (!a.length && !n.length) return satz(`${wer} hat in ${alt} und ${neu} keine Abrechnung bei den Baustellen.`, [], { ziel: MONAT, grenze: BUERO });
      if (!a.length || !n.length) return satz(a.length ? `${wer} hat für ${neu} keine Abrechnung. In ${alt} waren es ${euro(a[0].auszahlung)}.` : `${wer} hat erst ab ${neu} eine Abrechnung: ${euro(n[0].auszahlung)}.`, [], { ziel: MONAT, grenze: BUERO });
      const luecke = [[alt, davor, a[0]], [neu, jetzt, n[0]]].map(([w, M, z]) => ({ w, n: ohneSatz(x, M, z) })).filter((e) => e.n);
      if (luecke.length) return satz(`${wer}: Der Vergleich geht noch nicht, es fehlen Stundensätze.`, luecke.map((e) => ({ text: `${e.w}: ${zahlWort(e.n, "Schicht", "Schichten")} ohne Stundensatz`, ziel: MONAT })), { ziel: MONAT, grenze: "Ohne Stundensatz zählt eine Schicht mit 0 €. Der Unterschied wäre falsch." });
      const [A, N] = [a[0], n[0]], d = rund(N.auszahlung - A.auszahlung), min = N.netMin - A.netMin, sch = N.count - A.count;
      const teile = TEILE.map(([k, wort, vz = 1]) => ({ k, wort, d: rund(vz * (N[k] - A[k])), a: A[k], n: N[k] })).filter((t) => t.d).sort((p, r) => Math.abs(r.d) - Math.abs(p.d));
      const zeilen = teile.map((t) => ({ text: `${t.wort}: ${euro(Math.abs(t.d))} ${t.k === "abzuege" ? (t.d < 0 ? "höher" : "niedriger") : t.d > 0 ? "mehr" : "weniger"} (${euro(t.n)}, davor ${euro(t.a)})`, ziel: MONAT }));
      if (min || sch) zeilen.push({ text: `Gearbeitet: ${stunden(N.netMin)} in ${zahlWort(N.count, "Schicht", "Schichten")}, davor ${stunden(A.netMin)} in ${zahlWort(A.count, "Schicht", "Schichten")}`, ziel: MONAT });
      const erster = teile[0], grund = !erster ? "" : ` Der größte Grund: ${erster.k === "abzuege" ? (erster.d < 0 ? "höhere Abzüge" : "niedrigere Abzüge") : erster.k === "grund" && min && (min > 0) === (erster.d > 0) ? `${min > 0 ? "mehr" : "weniger"} gearbeitete Stunden` : erster.wort}.`;
      return satz(d ? `${wer}: Im ${neu} sind es ${euro(Math.abs(d))} ${d > 0 ? "mehr" : "weniger"} als im ${alt} (${euro(N.auszahlung)} statt ${euro(A.auszahlung)}).${grund}` : `${wer}: Der ${neu} und der ${alt} sind gleich hoch, ${euro(N.auszahlung)}.`, zeilen, { ziel: MONAT, grenze: [frueher(x) || grenzeVon(jetzt, davor) || "Auszahlung heißt hier: vor Steuern und Sozialabgaben.", nettoSatz(x)].filter(Boolean).join(" ") });
    },
  },
  "lohn-f14": {
    titel: "Abrechnung in Zahlen", quelle: "Lohn-Monat (mit Abzügen)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: G, gern: ["lohnAzk"],
    leser(x) {
      if (nurEinMonat(x)) return rueckfrage("Ich rechne immer nur einen Monat. Für welchen Monat?");
      const { mk, jetzt } = x.q.lohnGeld, wort = monatWort(mk), bisher = laeuft(x, mk) ? " bisher" : "", Z = x.f.person ? zeileVon(x, jetzt) : [jetzt.summe];
      if (Z.length > 1) return doppelt(x);
      const sonder = (/^(abzuege|fortzahlung|ueberstunden|ort)\b/.exec(x.f.text) || [])[1]; if (sonder) return LOHN_LISTEN[sonder](x);
      if (/^stunden\b/.test(x.f.text) && !x.f.person && jetzt.zeilen.length) return satz(`${wort}:${bisher} ${stunden(jetzt.summe.netMin)} in ${zahlWort(jetzt.summe.count, "Schicht", "Schichten")} abgerechnet, für ${zahlWort(jetzt.zeilen.length, "Person", "Personen")}.`, [...jetzt.zeilen].sort((a, b) => b.netMin - a.netMin || a.name.localeCompare(b.name)).slice(0, 10).map((z) => ({ text: `${z.name}: ${stunden(z.netMin)}`, ziel: MONAT })), { ziel: MONAT, grenze: `Das sind die Stunden, die der Lohn zählt. ${BUERO}` });   // « Wie viele Stunden wurden abgerechnet? »
      if (/^anzahl\b/.test(x.f.text) && !x.f.person) return satz(`${wort}: ${jetzt.zeilen.length ? zahlWort(jetzt.zeilen.length, "Person hat", "Personen haben") : "Niemand hat"}${bisher} eine Abrechnung bei den Baustellen.`, [...jetzt.zeilen].sort((a, b) => a.name.localeCompare(b.name)).map((z) => ({ text: z.name, ziel: MONAT })), { ziel: MONAT, max: 40, grenze: BUERO });   // « Wie viele Leute bekommen Lohn? » : les lignes de l'écran, sans montant
      if (/rangliste/.test(x.f.text) && !x.f.person && jetzt.zeilen.length) {   // « Wer verdient am meisten? » : l'Auszahlung de l'écran, jamais un taux ; qui n'a pas de Stundensatz est nommé, pas classé
        const l = jetzt.zeilen.filter((z) => !z.ohneSatz).sort((a, b) => (x.f.wenig ? a.auszahlung - b.auszahlung : b.auszahlung - a.auszahlung) || a.name.localeCompare(b.name)), ohne = jetzt.zeilen.length - l.length; if (!l.length) return satz(`${wort}: Das lässt sich nicht sagen, es fehlen Stundensätze.`, [], { ziel: MONAT });
        const vorn = l.filter((z) => z.auszahlung === l[0].auszahlung).map((z) => z.name);
        return satz(`${wort}:${bisher} die ${x.f.wenig ? "niedrigste" : "höchste"} Auszahlung ${vorn.length > 3 ? `haben ${vorn.length} Personen gleich` : vorn.length > 1 ? `haben ${vorn.slice(0, -1).join(", ")} und ${vorn.at(-1)} gleich` : `hat ${vorn[0]}`}, ${euro(l[0].auszahlung)}.`, l.slice(vorn.length > 3 ? 0 : vorn.length, vorn.length + 5).map((z) => ({ text: `${z.name}: ${euro(z.auszahlung)}`, ziel: MONAT })), { ziel: MONAT, grenze: [ohne ? `${zahlWort(ohne, "Person zählt", "Personen zählen")} hier nicht mit, der Stundensatz fehlt.` : "", frueher(x), grenzeVon(jetzt) || "Vor Steuern und Sozialabgaben.", BUERO].filter(Boolean).join(" ") });
      }
      if (/^(?:nichts|durchschnitt)\b/.test(x.f.text) && !x.f.person && jetzt.zeilen.length) {
        const gut = jetzt.zeilen.filter((z) => !z.ohneSatz), offen = jetzt.zeilen.length - gut.length, luecke = offen ? ` Bei ${zahlWort(offen, "Person", "Personen")} fehlt ein Stundensatz, sie ${offen === 1 ? "zählt" : "zählen"} nicht mit.` : "";
        if (/^nichts/.test(x.f.text)) {
          const ohneZeile = aktive(x).filter((m) => !istBuero(m) && !jetzt.zeilen.some((z) => (z.maId ? z.maId === txt(m.id) : gleicherName(z.name, m.name)))).map((m) => ({ n: txt(m.name), w: "keine Abrechnung" })), l = [...gut.filter((z) => !(z.auszahlung > 0)).map((z) => ({ n: z.name, w: "Auszahlung 0 €" })), ...ohneZeile].sort((a, b) => a.n.localeCompare(b.n));
          return satz(`${wort}: ${l.length ? zahlWort(l.length, "Person hat", "Personen haben") : "Niemand hat"}${bisher} keine Auszahlung.`, l.map((e) => ({ text: `${e.n}: ${e.w}`, ziel: MONAT })), { ziel: MONAT, max: 30, grenze: `${BUERO}${luecke}` });
        }
        if (!gut.length) return satz(`${wort}: Das lässt sich nicht sagen, es fehlen Stundensätze.`, [], { ziel: MONAT });
        return satz(`${wort}:${bisher} im Schnitt ${euro(rund(gut.reduce((s, z) => s + z.auszahlung, 0) / gut.length))} je Person, bei ${zahlWort(gut.length, "Person", "Personen")}.`, [], { ziel: MONAT, grenze: `Auszahlung vor Steuern und Sozialabgaben. ${BUERO}${luecke}` });
      }
      if (!Z.length || (!x.f.person && !jetzt.zeilen.length)) return satz(`${x.f.person || "Niemand"} hat für ${wort} ${x.f.person ? "keine" : "eine"} Abrechnung bei den Baustellen.`, [], { ziel: MONAT, grenze: BUERO });
      const A = Z[0], ohne = ohneSatz(x, jetzt, A), wer = x.f.person || `${zahlWort(jetzt.zeilen.length, "Person", "Personen")} der Baustellen`;
      if (x.f.person && /^abzug\b/.test(x.f.text)) return satz(A.abzuege ? `${wer}, ${wort}:${bisher} ${A.abzuege < 0 ? `${euro(-A.abzuege)} zurück, es war zu viel abgezogen.` : `${euro(A.abzuege)} Abzug.`}` : `${wer}, ${wort}:${bisher} kein Abzug.`, ohne ? [] : [{ text: `Auszahlung: ${euro(A.auszahlung)}`, ziel: MONAT }], { ziel: MONAT, grenze: frueher(x) || grenzeVon(jetzt) || "Vor Steuern und Sozialabgaben." });
      if (x.f.person && /^stunden\b/.test(x.f.text)) return satz(`${wer}, ${wort}:${bisher} ${stunden(A.netMin)} in ${zahlWort(A.count, "Schicht", "Schichten")} abgerechnet.`, [], { ziel: MONAT, grenze: "Das sind die Stunden, die der Lohn zählt. Geplante Stunden stehen im Wochenplan." });   // « Wie viele Stunden hat … abgerechnet? » : les heures du Lohn, pas celles du plan
      if (ohne && ohne >= A.count) return satz(`${wer}, ${wort}: Der Betrag lässt sich nicht sagen, der Stundensatz fehlt.`, [{ text: `Gearbeitet: ${stunden(A.netMin)} in ${zahlWort(A.count, "Schicht", "Schichten")}`, ziel: MONAT }], { ziel: MONAT, ...(x.f.person ? { grenze: `Sag zum Beispiel: Trag für ${x.f.person} einen Stundensatz von 18 Euro ein.` } : {}) });   // gelesen ist, dass er fehlt : das steht oben, nicht unter « Zu beachten »
      return satz(`${wer}, ${wort}:${bisher}${ohne ? " mindestens" : ""} ${euro(A.auszahlung)}.`,
        [...TEILE.filter(([k]) => A[k]).map(([k, w]) => ({ text: `${w}: ${k !== "abzuege" ? euro(A[k]) : A[k] < 0 ? `plus ${euro(-A[k])}, war zu viel abgezogen` : `minus ${euro(A[k])}`}`, ziel: MONAT })), { text: `Gearbeitet: ${stunden(A.netMin)} in ${zahlWort(A.count, "Schicht", "Schichten")}`, ziel: MONAT },
          ...(ohne ? [{ text: `${zahlWort(ohne, "Schicht hat", "Schichten haben")} keinen Stundensatz: Der Betrag ist zu niedrig`, ziel: MONAT }] : []), ...(x.f.person ? [{ text: A.frei ? "Lohn ist freigegeben" : "Lohn ist noch nicht freigegeben", ziel: MONAT }] : [])],
        { ziel: MONAT, grenze: [frueher(x) || grenzeVon(jetzt) || "Vor Steuern und Sozialabgaben.", nettoSatz(x)].filter(Boolean).join(" ") });
    },
  },
  "lohn-f15": {
    titel: "Offene Vorschüsse", quelle: "Anträge (Vorschuss) und Lohnabzüge", ansicht: "lohn", darf: darfLohnGeld, braucht: ["sonstige"],
    leser(x) {
      const darf = vorschussBetragSichtbar(x.drole), geld = (n) => (darf ? `, ${euro(n)}` : ""), V = x.q.sonstige.filter((a) => a && a.typ === "vorschuss" && lebt(a) && istPerson(x, a.name, a.mitarbeiterId));
      const wartet = V.filter((a) => ["beantragt", "kollege", "pruefung", "rueckfrage"].includes(a.status)), offen = V.map((a) => ({ a, s: a.status === "genehmigt" ? abzugStand(a, x.jetzt) : null })).filter((e) => e.s && e.s.rest > 0).sort((p, r) => txt(p.s.faellig).localeCompare(txt(r.s.faellig)));
      const ANTR = x.menu.includes("antr") ? { view: "antr" } : LOHNZ, wo = x.f.person ? `${x.f.person}: ` : "", summe = rund(offen.reduce((s, e) => s + e.s.rest, 0));
      if (!offen.length && !wartet.length) return satz(`${wo}Kein Vorschuss ist offen.`, [], { ziel: LOHNZ });
      return satz(`${wo}${offen.length ? `${zahlWort(offen.length, "Vorschuss ist", "Vorschüsse sind")} noch abzuziehen${darf ? `, zusammen ${euro(summe)}` : ""}` : "Kein Vorschuss ist noch abzuziehen"}${wartet.length ? `, ${zahlWort(wartet.length, "Antrag wartet", "Anträge warten")} auf Entscheidung` : ""}.`,
        [...offen.map(({ a, s }) => ({ text: `${txt(a.name)}${geld(s.rest)} offen${s.teilweise && darf ? ` von ${euro(s.soll)}` : ""}${datum(s.faellig) ? `, ${s.stufe === "ueberfaellig" ? "fällig seit" : "fällig am"} ${datum(s.faellig)}` : ""}`, ziel: LOHNZ })),
          ...wartet.map((a) => ({ text: `${txt(a.name)}${geld(+a.betrag || 0)}, beantragt am ${datum(tagVon(a.createdAt || a.erstellt))}`, ziel: ANTR }))], { ziel: offen.length ? LOHNZ : ANTR });
    },
  },
  "lohn-f16": {   // la règle de l'écran : une Freigabe dont le Brutto a changé ne vaut plus
    titel: "Lohn noch nicht freigegeben", quelle: "Lohn-Monat (Freigaben)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: G, gern: ["lohnBezahlt"],
    leser(x) {
      if (/^bezahlt\b/.test(x.f.text)) return bezahltAntwort(x);
      const { mk, jetzt } = x.q.lohnGeld, wort = monatWort(mk), Z = x.f.person ? zeileVon(x, jetzt) : jetzt.zeilen, offen = Z.filter((z) => !z.frei).map((z) => z.name).sort((a, b) => a.localeCompare(b));
      if (!Z.length) return satz(`${wort}: ${x.f.person || "Niemand"} hat ${x.f.person ? "keine" : "eine"} Abrechnung bei den Baustellen.`, [], { ziel: MONAT, grenze: BUERO });
      if (x.f.person) return satz(`${wort}: Der Lohn von ${x.f.person} ist ${offen.length ? "noch nicht" : "schon"} freigegeben.`, [], { ziel: MONAT });
      if (/^frei\b/.test(x.f.text)) { const frei = Z.filter((z) => z.frei).map((z) => z.name).sort((a, b) => a.localeCompare(b)); return satz(frei.length ? `${wort}: Bei ${frei.length} von ${zahlWort(Z.length, "Person", "Personen")} ist der Lohn freigegeben.` : `${wort}: Noch kein Lohn ist freigegeben.`, frei.map((n) => ({ text: n, ziel: MONAT })), { ziel: MONAT, max: 30, grenze: `Hat sich der Betrag nach der Freigabe geändert, zählt sie nicht mehr. ${BUERO}` }); }   // « Wer ist freigegeben? » : die Freigegebenen zuerst
      return satz(offen.length ? `${wort}: Bei ${offen.length} von ${zahlWort(Z.length, "Person", "Personen")} ist der Lohn noch nicht freigegeben.` : `${wort}: Der Lohn ist bei allen ${Z.length} Personen freigegeben.`, offen.map((n) => ({ text: n, ziel: MONAT })), { ziel: MONAT, grenze: `Hat sich der Betrag nach der Freigabe geändert, zählt sie nicht mehr. ${BUERO}` });
    },
  },
  "lohn-f17": {
    titel: "Stundensätze", quelle: "Lohn (Stundensätze und Lohn-Monat)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: G,
    leser(x) {
      const { mk, jetzt } = x.q.lohnGeld, wort = monatWort(mk), l = jetzt.zeilen.filter((z) => z.ohneSatz && istPerson(x, z.name, z.maId)).sort((a, b) => b.ohneSatz - a.ohneSatz), n = l.reduce((s, z) => s + z.ohneSatz, 0);
      const S0 = x.q.lohnGeld.saetze, eur = (s) => `${euro(s.satz)} je Stunde`;   // die Zellen des Schirms « Stundensätze je Mitarbeiter & Funktion »
      if (/^satz\b/.test(x.f.text)) {
        if (!Array.isArray(S0)) return nichtGelesen("Stundensätze", "Die Stundensätze sind gerade nicht gelesen. Das heißt nicht, dass keiner eingetragen ist.", LOHNZ);
        if (x.f.person) {
          const m = S0.filter((s) => istPerson(x, s.name, s.maId)); if (m.length > 1) return doppelt(x);
          const s = m[0]; if (!s || (!s.std && !s.fn.length)) return satz(`Für ${x.f.person} ist kein Stundensatz eingetragen.`, n ? [{ text: `${wort}: ${zahlWort(n, "Schicht zählt", "Schichten zählen")} mit 0 €`, ziel: MONAT }] : [], { ziel: LOHNZ });
          if (/erhoehung/.test(x.f.text)) return satz(!s.std ? `Für ${x.f.person} ist kein Grundlohn eingetragen, nur Sätze je Funktion.` : !datum(s.std.ab) ? `Seit wann der Stundensatz von ${x.f.person} gilt, ist nicht eingetragen.` : s.std.davor == null ? `${x.f.person} bekommt seit ${datum(s.std.ab)} ${eur(s.std)}. Ein früherer Stundensatz ist nicht eingetragen.` : `${x.f.person} bekommt seit ${datum(s.std.ab)} ${s.std.satz > s.std.davor ? "mehr" : "weniger"}: ${euro(s.std.satz)} statt ${euro(s.std.davor)} je Stunde.`, s.std && !datum(s.std.ab) ? [{ text: `Heute gilt: ${eur(s.std)}`, ziel: LOHNZ }] : [], { ziel: LOHNZ, grenze: "Gelesen aus den Stundensätzen mit ihrem Datum „gültig ab“." });   // S1 25.12 : die letzte Änderung, mit dem Satz davor
          return satz(s.std ? `${x.f.person} bekommt ${eur(s.std)}.` : `Für ${x.f.person} ist kein Grundlohn eingetragen, nur Sätze je Funktion.`, [...(s.std && datum(s.std.ab) ? [{ text: `Gilt ab ${datum(s.std.ab)}`, ziel: LOHNZ }] : []), ...s.fn.filter((f) => !s.std || f.satz !== s.std.satz).map((f) => ({ text: `${f.f}: ${eur(f)}`, ziel: LOHNZ }))], { ziel: LOHNZ, max: 20, grenze: "Ohne Zuschläge. Es ist der Lohn, nicht der Preis für den Kunden." });
        }
        const mit = S0.filter((s) => s.std).sort((a, b) => b.std.satz - a.std.satz || a.name.localeCompare(b.name));
        const rang = /^satz (hoe?chster|niedrigster)\b/.exec(x.f.text); if (rang && mit.length) { const l2 = rang[1] !== "niedrigster" ? mit : [...mit].reverse(), w = l2[0].std.satz, V = l2.filter((s) => s.std.satz === w), viele = V.length > 3; return satz(`Den ${rang[1] !== "niedrigster" ? "höchsten" : "niedrigsten"} Stundensatz ${V.length === 1 ? "hat" : "haben"} ${viele ? `${V.length} Personen` : liste(V.map((s) => s.name))}: ${eur(l2[0].std)}.`, l2.map((s) => ({ text: `${s.name}: ${eur(s.std)}`, ziel: LOHNZ })), { ziel: LOHNZ, max: 30, grenze: "Ohne Zuschläge und ohne Sätze je Funktion." }); }
        return satz(mit.length ? `Bei ${mit.length} von ${zahlWort(S0.length, "Person", "Personen")} ist ein Grundlohn eingetragen.` : "Es ist noch kein Grundlohn eingetragen.", mit.map((s) => ({ text: `${s.name}: ${eur(s.std)}`, ziel: LOHNZ })), { ziel: LOHNZ, max: 30, grenze: "Ohne Zuschläge und ohne Sätze je Funktion." });
      }
      if (x.f.person) return satz(!zeileVon(x, jetzt).length ? `${x.f.person} hat für ${wort} keine Abrechnung bei den Baustellen.` : l.length ? `${x.f.person}, ${wort}: Der Stundensatz fehlt bei ${zahlWort(n, "Schicht", "Schichten")}. Sie ${n === 1 ? "zählt" : "zählen"} mit 0 €.` : `${x.f.person}, ${wort}: Kein Stundensatz fehlt.`, [], { ziel: MONAT });
      return satz(l.length ? `${wort}: Bei ${zahlWort(l.length, "Person", "Personen")} fehlt der Stundensatz, ${zahlWort(n, "Schicht zählt", "Schichten zählen")} mit 0 €.` : `${wort}: Kein Stundensatz fehlt.`, l.map((z) => ({ text: `${z.name}: ${zahlWort(z.ohneSatz, "Schicht", "Schichten")}`, ziel: x.menu.includes("loehne") ? { view: "loehne", name: z.name } : MONAT })), { ziel: MONAT });
    },
  },
};
/** Les heures contestées par une personne (type « reklamation », M1.ba-13) : qui les tranche les voit. Aucun montant, aucun motif. */
export const LOHN_REKLAMATION = {
  "lohn-f18": {
    titel: "Stunden-Reklamationen", quelle: "Anträge (Stunden-Reklamationen)", ansicht: "lohn", darf: (drole) => darfZeitMeldungEntscheiden(drole, REKLAMATION), braucht: ["antraege"],
    leser(x) {
      const ziel = { view: "antr" }, l = x.q.antraege.filter((a) => a && a.typ === REKLAMATION && lebt(a) && abwesenheitUnentschieden(a.status) && istPerson(x, a.name, a.maId || a.mitarbeiterId)).sort((a, b) => txt(a.createdAt || a.ts).localeCompare(txt(b.createdAt || b.ts)));
      return satz(l.length ? `${x.f.person ? `${x.f.person}: ` : ""}${zahlWort(l.length, "Stunden-Reklamation ist", "Stunden-Reklamationen sind")} offen.` : "Es ist keine Stunden-Reklamation offen.", l.map((a) => ({ text: `${txt(a.name)}${datum(tagVon(a.createdAt || a.ts)) ? `, gemeldet am ${datum(tagVon(a.createdAt || a.ts))}` : ""}`, ziel })), { ziel });
    },
  },
};
/** Der Vorschuss der Person selbst (Mitarbeiter) : ses demandes, avec les montants que son écran « Anträge » lui montre déjà. */
export const MEIN_VORSCHUSS = {
  "ma-f16": {
    titel: "Mein Vorschuss", quelle: "Meine Anträge (Vorschuss)", braucht: ["maVorschuss"],
    leser(x) {
      const ziel = { view: "antraege" }, l = [...liste(x.q.maVorschuss)].sort((a, b) => txt(b.createdAt).localeCompare(txt(a.createdAt)));
      if (!l.length) return satz("Du hast keinen Vorschuss beantragt.", [], { ziel });
      const WORT = { beantragt: "wartet auf Antwort", kollege: "wartet auf Antwort", pruefung: "wird geprüft", rueckfrage: "das Büro hat eine Frage an dich", genehmigt: "genehmigt", abgelehnt: "abgelehnt", abgezogen: "ganz abgezogen", entfallen: "zurückgezogen" };
      const z = l.map((a) => ({ a, s: abzugStand(a, x.jetzt) })), rest = rund(z.reduce((n, e) => n + (e.s && e.s.stufe !== "abgezogen" ? e.s.rest : 0), 0)), wartet = z.filter((e) => ["beantragt", "kollege", "pruefung", "rueckfrage"].includes(e.a.status)).length;
      const neu = l[0], wort = ["genehmigt", "abgelehnt"].includes(neu.status) && /genehmigt|bewilligt|abgelehnt|angenommen/.test(x.f.text) ? `Dein Vorschuss über ${euro(+neu.betrag || 0)} ist ${WORT[neu.status]}. ` : "";   // « Ist mein Vorschuss genehmigt? » : zuerst die Antwort
      return satz(wort && !rest && !wartet ? wort.trim() : wort + (rest ? `Von deinem Vorschuss werden noch ${euro(rest)} abgezogen.${wartet ? ` ${zahlWort(wartet, "Antrag wartet", "Anträge warten")} auf Antwort.` : ""}` : wartet ? `Von dir ${wartet === 1 ? "wartet 1 Vorschuss-Antrag" : `warten ${wartet} Vorschuss-Anträge`} auf Antwort.` : "Dir wird gerade kein Vorschuss abgezogen."),
        z.map(({ a, s }) => ({ text: `${euro(+a.betrag || 0)}${datum(tagVon(a.createdAt || a.erstellt)) ? `, beantragt am ${datum(tagVon(a.createdAt || a.erstellt))}` : ""}: ${WORT[a.status] || txt(a.status)}${s && s.teilweise ? `, noch ${euro(s.rest)} offen` : ""}${s && s.stufe !== "abgezogen" && datum(s.faellig) ? `, Abzug am ${datum(s.faellig)}` : ""}`, ziel })), { ziel });
    },
  },
  // MA-3, 25.12.2026 (COORD) : sein Feiertagszuschlag in Euro, nur für ihn ; gerechnet mit der Funktion der Lohnabrechnung. Der Stundensatz wird nie gesagt.
  "ma-f43": {
    titel: "Mein Feiertagszuschlag", quelle: "Meine Schichten an Feiertagen", braucht: ["plan", "maZeiten", "maFeiertag"],
    leser(x) {
      const ziel = { tab: "stunden" }, r = x.q.maFeiertag.rechner({ weeks: x.weeks, karte: x.q.maZeiten.karte, jetzt: x.jetzt }), FRAG = "Fragen dazu beantwortet die Lohnbuchhaltung.";
      if (r.fehlt) return satz("Deinen Feiertagszuschlag kann ich nicht ausrechnen: Für dich ist noch kein Stundenlohn eingetragen.", [], { ziel, grenze: FRAG });
      const gesagt = x.f.zeit.genannt, z = zeitraum(x.f, "monat"), drin = r.zeilen.filter((e) => inZeit(e.iso, z)), ohne = !gesagt && !drin.length, vor = ohne ? r.zeilen.filter((e) => e.iso < z.von).at(-1) : null, nach = ohne ? r.zeilen.find((e) => e.iso > z.bis) : null, l = ohne ? [nach || vor].filter(Boolean) : drin;
      if (!l.length) return satz(gesagt ? `${z.wort}: Du hast keine Schicht an einem Feiertag.` : "In deinem Plan steht keine Schicht an einem Feiertag.", [], { ziel, grenze: "Den Feiertagszuschlag gibt es nur, wenn du an einem Feiertag arbeitest." });
      const zahlt = l.filter((e) => e.eur > 0 && !e.alt), fest = zahlt.filter((e) => !e.geplant), plan = zahlt.filter((e) => e.geplant), summe = (y) => euro(rund(y.reduce((n, e) => n + e.eur, 0))), wartet = l.some((e) => e.wartet), alt = l.some((e) => e.alt), wort = ohne ? tagWort(l[0].iso) : z.wort;
      const zeilen = l.map((e) => ({ text: `${tagWort(e.iso)}: ${e.wartet ? "das Büro prüft die Schicht noch" : e.alt ? "steht in deiner Lohnabrechnung" : e.ohne ? "kein Zuschlag" : `${stunden(Math.round(e.stunden * 60))}, ${euro(e.eur)}${e.proz ? ` (${zahl(e.proz)} % mehr)` : ""}${e.geplant ? ", geplant" : ""}`}`, ziel }));
      const kopf = fest.length && plan.length ? `Du bekommst bisher ${summe(fest)} Feiertagszuschlag. Mit den geplanten Schichten sind es ${summe(zahlt)}.` : fest.length ? `Du bekommst ${summe(fest)} Feiertagszuschlag.` : plan.length ? `Du bekommst ${summe(plan)} Feiertagszuschlag, wenn du wie geplant arbeitest.`
        : wartet ? "Dein Feiertagszuschlag steht noch nicht fest." : alt ? "Den Feiertagszuschlag findest du in deiner Lohnabrechnung, im Profil." : "Für diese Schicht bekommst du keinen Feiertagszuschlag.";
      if (zahlt.length) zeilen.push({ text: "Das ist brutto und kommt zu deinem Lohn dazu. Es gilt, was in deiner Lohnabrechnung steht.", ziel });
      return satz(`${wort}: ${kopf}`, zeilen, { ziel, grenze: FRAG });
    },
  },
};
