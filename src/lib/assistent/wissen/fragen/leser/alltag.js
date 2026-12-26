// JOSAN · Fragen des Alltags aller Profile (S1-FRAGEN, 24.12.2026) : was die App weiß und Josan nicht sagte. Jede Zahl kommt aus der Rechnung ihres Bildschirms.
import { verfMit } from "../../../werDaFrei1226.js"; import { artikelStand } from "../../../../../modules/material/logic.js";
import { materialRueckgabeQuelle } from "../../../../vorschau/material.js";
import { aufteilungJeBaustelle, unterkunftStatus } from "../../../../../modules/unterkunft/logic.js";
import { istMedizinisch } from "../../../../../modules/verwaltung/logic.js";
import { dispoProfile, siehtBueroPersonal } from "../../../../../modules/lohn/bueroPersonal.js";
import { gehoertZuProjekt } from "../../../../../modules/projekte/logic.js";
import { baustellenAdresse } from "../../../../baustellen-adresse.js";
import { bestaetigteFunktionen } from "../../../../funktionsliste.js";
import { ficheLueckenListe } from "../../../../../modules/stammdaten/ficheLuecken.js"; import { vertragVon } from "../../../../vertrag.js";
import { DROLE_LABEL } from "../../../../roles.js";
import { abwesenheitsListe } from "../../../../../modules/abwesenheit/logic.js";
import { funktionsLabel, funktionsCode } from "../../../../funktionen.js";
import { angabeMehr } from "./verwaltung1224.js"; import { gleicherName } from "../../../../format.js";
import { teile } from "../erkennen.js";
import { namensForm, nichtGefunden } from "../personFrage.js";
import { leuteDer } from "./abfrage1224.js"; import { projektDer } from "./dinge1224.js"; import { mehrAls } from "./einsatz.js"; import { artSichtbar, freieNachweise, NUR_SCHEINE } from "./nachweise1224.js"; import { nachweisArt, nachweise } from "./leute1224.js";
import { montagVon, satz, zahlWort, zeitraum, stunden, beruehrt, uhr, tagWort, istPerson, istOrt, schichtenIn, datum, monatWort, plusTage, txt, liste, lebt, einmal, euro, aktive, rueckfrage, spanne, leerImFeld } from "../werkzeug.js";

const PLAN = { view: "plan" }, STAMM = { view: "stamm" }, MAT = { view: "material" }, VER = { view: "matverfolgung" }, UK = { view: "unterkunft" }, PRO = { view: "projekte" }, DOK = { view: "dokumente" };
const klein = (s) => txt(s).toLowerCase();
const dreizehn = (x) => ({ von: plusTage(x.heute, -60), bis: plusTage(x.heute, 60) });
/** Der ganze Name im Satz, der längste zuerst. */
const imSatz = (x, namen) => { const s = ` ${teile(x.f.text).join(" ")} `; return namen.filter((n) => teile(n).length && s.includes(` ${teile(n).join(" ")} `)).sort((a, b) => b.length - a.length)[0] || ""; };
/** Telefon und E-Mail einer Person : nur, wer die Stammdaten öffnen darf. */
const kontakt = (x, nurMail = false) => ({ ...kontaktSatz(x, nurMail), quelle: "Stammdaten" });
function kontaktSatz(x, nurMail) {
  if (!x.menu.includes("stamm")) return { gemessen: false, recht: true, kopf: `Die Kontaktdaten von ${x.f.person} siehst du mit deinem Profil nicht.`, zeilen: [], grenze: "Sie stehen in den Stammdaten." };
  const m = aktive(x).find((p) => gleicherName(p.name, x.f.person)); if (!m) return satz(`${x.f.person} steht nicht bei den aktiven Mitarbeitern.`, [], { ziel: STAMM });
  const mail = txt(m.email), tel = txt(m.tel);
  if (nurMail) return satz(mail ? `${txt(m.name)}: ${mail}` : `${txt(m.name)}: Es ist keine E-Mail eingetragen.`, tel ? [{ text: `Telefon: ${tel}`, ziel: STAMM }] : [], { ziel: STAMM });
  return satz(tel ? `${txt(m.name)}: ${tel}` : `${txt(m.name)}: Es ist keine Telefonnummer eingetragen.`, mail ? [{ text: `E-Mail: ${mail}`, ziel: STAMM }] : [], { ziel: STAMM });
}
export const kontaktVon = kontakt;

const FACHWORT = [["lohn", /lohn|gehalt|abrechnung|vorschuss/], ["einsatzleiter", /einsatz|plan|schicht|dispo/], ["fuhrpark", /fuhrpark|fahrzeug|auto|wagen|tuv/], ["material", /material|lager|werkzeug/], ["unterkunft", /unterkunft|hotel|zimmer|bett/], ["kraftstoff", /kraftstoff|tank|sprit/],
  ["fahrgemeinschaft", /fahrgemeinschaft|mitfahr/], ["lnb", /leistungsnachweis|\bln\b/], ["qm", /qualitat|qualitats|audit|\bqm\b/], ["projektmanager", /projekt/], ["verwaltung", /verwaltung|dokument|schein|nachweis|urlaub|schulung|personal/], ["statistiker", /statisti/], ["teamleiter", /teamleit/], ["chefin", /geschaftsfuhr|chef|leitung/], ["master", /administrator|\bapp\b/]];

/** Une absence d'une personne qui touche ces jours : décidée ou signalée soi-même, et celles qui attendent. Jamais le motif. */
function abwesend(x, z) {
  const A = abwesenheitsListe({ antraege: x.q.antraege.filter(lebt), verf: verfMit(x.q.maVerfuegbar, x.leute, z.von, z.bis), mitarbeiter: x.leute, heute: `${z.von}T12:00:00` });
  return { fest: [...A.urlaub, ...A.krank, ...A.abwesend, ...A.nichtVerfuegbar].filter((a) => beruehrt(a.von, a.bis, z) && istPerson(x, a.name, a.maId)).sort((a, b) => txt(a.von).localeCompare(txt(b.von))),
    offen: x.q.antraege.filter((a) => lebt(a) && ["urlaub", "krank", "abwesend"].includes(a.typ) && ["beantragt", "eingereicht", "offen"].includes(txt(a.status)) && beruehrt(a.von, a.bis, z) && istPerson(x, a.name, a.maId || a.mitarbeiterId)) };
}
const nachTag = (a, b) => a.iso.localeCompare(b.iso) || txt(a.von).localeCompare(txt(b.von));
const wo = (e) => [txt(e.baustelle), uhr(e), txt(e.funktion) ? funktionsLabel(e.funktion) : ""].filter(Boolean).join(", ");
const FUNKTIONSWORT = [["100", /^(si|sipos?|sicherungsposten)$/], ["150", /^(sa|sakras?|sicherungsaufsicht(en)?|aufsicht(en)?)$/], ["300", /^sas$/], ["325", /^(bups?|bahnubergangsposten)$/], ["200", /^helfer$/]];

/** 5, 10, 15 … Jahre im Betrieb : im gesagten Zeitraum, sonst in den nächsten 90 Tagen. */
function jubilaeum(x) {
  const jahr = x.heute.slice(0, 4), z = /diese[sm] jahr/.test(x.f.text) ? { von: `${jahr}-01-01`, bis: `${jahr}-12-31`, wort: `Im Jahr ${jahr}` } : x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: plusTage(x.heute, 90), wort: "In den nächsten 90 Tagen" }, da = aktive(x), ohne = da.filter((m) => !datum(m.eintritt)).length, l = [];
  if (ohne === da.length) return leerImFeld("Jubiläen kann ich nicht nennen: Bei niemandem ist der Eintritt eingetragen.", STAMM);
  for (const m of da) if (datum(m.eintritt)) for (const j of einmal([z.von.slice(0, 4), z.bis.slice(0, 4)])) { const n = +j - +txt(m.eintritt).slice(0, 4), iso = `${j}-${txt(m.eintritt).slice(5, 10)}`; if (n > 0 && n % 5 === 0 && iso >= z.von && iso <= z.bis) l.push({ iso, n, name: txt(m.name) }); }
  l.sort((a, b) => a.iso.localeCompare(b.iso) || a.name.localeCompare(b.name));
  return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Person hat", "Personen haben") : "Niemand hat"} ein Jubiläum.`, l.map((e) => ({ text: `${e.name}: ${e.n} Jahre am ${datum(e.iso)}`, ziel: STAMM })), { ziel: STAMM, max: 20, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Person", "Personen")} fehlt der Eintritt.` } : {}) });
}

/** Wo Pflichtangaben in der Akte fehlen : dieselbe Regel wie der Hinweis in den Stammdaten (ficheLuecken.js). */
function akteLuecken(x) {
  const v = x.q.verwaltung, mitFunktion = !!(v && v.maFunktionen), r = ficheLueckenListe({ mitarbeiter: aktive(x).filter((m) => istPerson(x, m.name, m.id)) }, mitFunktion ? v.maFunktionen : null, x.heute);
  const l = r.liste.map((e) => ({ ...e, fehlt: mitFunktion ? e.fehlt : e.fehlt.filter((f) => f !== "Funktion") })).filter((e) => e.fehlt.length).sort((a, b) => b.fehlt.length - a.fehlt.length || a.name.localeCompare(b.name));
  return satz(l.length ? `Bei ${zahlWort(l.length, "Person", "Personen")} von ${r.aktiv} fehlen Pflichtangaben in der Akte.` : `Bei allen ${r.aktiv} aktiven Mitarbeitern sind die Pflichtangaben eingetragen.`, l.map((e) => ({ text: `${e.name}: es fehlt ${e.fehlt.map((f) => (f === "DATEV-PNr." ? "die DATEV-Personalnummer" : f === "Eintritt" ? "der Eintritt" : "die Funktion")).join(", ")}`, ziel: STAMM })), { ziel: STAMM, max: 30, grenze: `Pflichtangaben sind ${mitFunktion ? "Funktion, " : ""}DATEV-Personalnummer und Eintritt.${mitFunktion ? "" : " Die Funktion ist hier nicht mitgeprüft."} Fehlende Nachweise sage ich dir, wenn du fragst: „Wer ist nicht planbar?“` });
}

export const ALLTAG = {
  "plan-f16": {
    titel: "Wer mit wem arbeitet", quelle: "Wochenplan", ansicht: "plan", zuZweit: /\bund\b/i, braucht: ["plan"],
    leser(x) {
      const zwei = /\bund\b/i.test(x.f.roh || x.f.text || "") ? leuteDer(x) : [];
      if (zwei.length === 2) {   // MA-1 25.12 : « Sverre und Arvid zusammen gearbeitet letzte Woche? » : ja oder nein, dann die Schichten
        const z = zeitraum(x.f, "tag"), alle = schichtenIn(x, z).sort(nachTag), [a, b] = zwei.map((m) => alle.filter((e) => istPerson({ ...x, f: { ...x.f, person: m.name } }, e.name, e.maId))), am = z.art === "tag" ? `Am ${z.wort}` : z.wort, namen = `${zwei[0].name} und ${zwei[1].name}`;
        const beide = a.filter((e) => b.some((o) => o.iso === e.iso && o.week === e.week && o.block === e.block));
        return satz(`${beide.length ? "Ja" : "Nein"}. ${am}: ${namen} ${beide.length ? `stehen ${beide.length === 1 ? "einmal" : `${beide.length} Mal`} in derselben Schicht` : "stehen in keiner gemeinsamen Schicht"}.`, beide.map((e) => ({ text: `${tagWort(e.iso)}, ${wo(e)}`, ziel: PLAN })), { ziel: PLAN, max: 20, grenze: "Gelesen aus dem Wochenplan." });
      }
      if (!x.f.person) return rueckfrage("Mit wem? Nenne den Namen der Person.");
      const z = zeitraum(x.f, "tag"), alle = schichtenIn(x, z), eigen = alle.filter((e) => istPerson(x, e.name, e.maId)).sort(nachTag), am = z.art === "tag" ? `Am ${z.wort}` : z.wort;
      if (!eigen.length) return satz(`${am}: ${x.f.person} hat keine Schicht im Plan.`, [], { ziel: PLAN });
      const je = eigen.map((e) => ({ e, mit: einmal(alle.filter((o) => o.iso === e.iso && o.week === e.week && o.block === e.block && !istPerson(x, o.name, o.maId)).map((o) => o.name)) })), namen = einmal(je.flatMap((g) => g.mit));
      return satz(namen.length ? `${am}: ${x.f.person} arbeitet mit ${namen.join(", ")}.` : `${am}: ${x.f.person} ist dort allein eingeplant.`, je.map(({ e, mit }) => ({ text: `${z.art === "tag" ? "" : `${tagWort(e.iso)}, `}${wo(e)}: ${mit.length ? `mit ${mit.join(", ")}` : "allein"}`, ziel: PLAN })), { ziel: PLAN });
    },
  },
  "plan-f17": {   // Schicht, Abwesenheit oder frei : ein Satz über EINE Person, nie die Liste aller
    titel: "Stand einer Person", quelle: "Wochenplan und Abwesenheiten", ansicht: "plan", zuZweit: /\bund\b/i, braucht: ["plan"], gern: ["antraege", "maVerfuegbar"],
    leser(x) {
      const zwei = !x.einzeln && /\bund\b/i.test(x.f.roh || x.f.text || "") ? leuteDer(x) : []; if (zwei.length > 1) { const T = zwei.slice(0, 6).map((m) => ALLTAG["plan-f17"].leser({ ...x, einzeln: true, f: { ...x.f, person: m.name } })); return satz(T.map((t) => t.kopf).join(" "), T.flatMap((t, i) => t.zeilen.map((r) => ({ ...r, text: `${zwei[i].name}: ${r.text}` }))), { ziel: PLAN, grenze: T[0].grenze }); }   // « Elif und Enno, wo sind die heute? » : jede Person ihr Satz
      if (!x.f.person) return rueckfrage("Von welcher Person?");
      const wer = x.f.person, sieht = x.menu.includes("abwesenheiten") && Array.isArray(x.q.antraege), grenze = sieht ? "Den Grund einer Abwesenheit nenne ich nicht." : x.menu.includes("abwesenheiten") ? "Die Abwesenheiten: nicht gelesen." : "Abwesenheiten siehst du mit deinem Profil nicht.";
      const kommt = () => schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 90) }).filter((e) => istPerson(x, e.name, e.maId)).sort(nachTag);
      if (/nächste(?!\S*\s+(?:woche|monat|kw|tage))/i.test(x.f.text)) { const l = kommt(); return satz(l.length ? `${wer}: Die nächste Schicht ist am ${tagWort(l[0].iso)}, ${wo(l[0])}.` : `${wer}: Im geladenen Plan steht ab heute keine Schicht.`, l.slice(1, 4).map((e) => ({ text: `${tagWort(e.iso)}: ${wo(e)}`, ziel: PLAN })), { ziel: PLAN }); }
      const tag = x.f.zeit.genannt === "tag" ? x.f.zeit.tag : null, z = tag || !x.f.zeit.genannt ? { von: tag || x.heute, bis: tag || x.heute } : zeitraum(x.f), am = z.von === z.bis ? `am ${tagWort(z.von)}` : `in der Zeit ${z.wort}`;
      const leer = !x.weeks.some((w) => w && w.monday && montagVon(w) <= z.bis && plusTage(montagVon(w), 6) >= z.von), l = schichtenIn(x, z).filter((e) => istPerson(x, e.name, e.maId)).sort(nachTag), A = sieht ? abwesend(x, z) : { fest: [], offen: [] };
      const dann = sieht ? abwesend(x, { von: plusTage(z.bis, 1), bis: plusTage(z.bis, 60) }) : { fest: [], offen: [] }, spaeter = [...dann.fest.filter((a) => !A.fest.includes(a) && txt(a.von).slice(0, 10) > z.bis).map((a) => ({ text: `Später abwesend: ${spanne(a.von, a.bis)}`, ziel: PLAN })), ...dann.offen.filter((a) => txt(a.von).slice(0, 10) > z.bis).map((a) => ({ text: `Später beantragt: ${spanne(a.von, a.bis)}`, ziel: PLAN }))];
      const zeilen = [...l.map((e) => ({ text: `${z.von === z.bis ? "" : `${tagWort(e.iso)}: `}${wo(e)}`, ziel: PLAN })), ...A.fest.map((a) => ({ text: `Abwesend: ${spanne(a.von, a.bis)}`, ziel: PLAN })), ...A.offen.map((a) => ({ text: `Abwesenheit beantragt, noch nicht entschieden: ${spanne(a.von, a.bis)}`, ziel: PLAN })), ...spaeter];
      if (A.fest.length) return satz(`${/^\s*(?:kann|könnte|koennte|darf)(?!\p{L})/iu.test(txt(x.f.roh)) ? "Nein, " : ""}${wer} ist ${am} abwesend${l.length ? " und steht noch im Wochenplan" : ""}.`, zeilen, { ziel: PLAN, grenze });
      const kann = /^\s*(?:kann|könnte|koennte|darf|geht|hat\s.*\szeit)(?!\p{L})/iu.test(txt(x.f.roh)), heute = z.von === x.heute && z.bis === x.heute;
      if (l.length && kann) return satz(`Nein, ${wer} ist ${am} schon eingeplant: ${l.slice(0, 2).map(wo).join(" und ")}.`, zeilen.slice(z.von === z.bis ? Math.min(l.length, 2) : 0), { ziel: PLAN, grenze });   // S2 25.12 : « Kann X am … arbeiten? » will ja oder nein
      if (l.length === 1 && z.von === z.bis) return satz(`${wer} ist ${heute ? "heute" : am} in ${wo(l[0])}.`, zeilen.slice(1), { ziel: PLAN, grenze });   // « Wo ist X heute? » : der Ort zuerst
      if (l.length) return satz(`${wer} arbeitet ${am}.`, zeilen, { ziel: PLAN, grenze });
      if (leer) return satz(`${wer}: Für diese Zeit gibt es noch keinen Wochenplan.`, zeilen, { ziel: PLAN, grenze });
      return satz(kann && sieht ? `Ja, ${wer} ist ${am} frei: keine Schicht, keine Abwesenheit.` : sieht ? `${wer} ist ${am} frei: keine Schicht, keine Abwesenheit.` : `${wer} hat ${am} keine Schicht im Plan.`, zeilen, { ziel: PLAN, grenze });
    },
  },
  "plan-f18": {
    titel: "Stunden im Plan je Person", quelle: "Wochenplan (geplante Stunden ohne Pause)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const roh = zeitraum(x.f, mehrAls(x.f.text) != null ? "woche" : "monat"), vorbei = /gearbeitet|geleistet/i.test(x.f.text) && roh.bis >= x.heute, z = vorbei ? { ...roh, bis: plusTage(x.heute, -1), wort: `${roh.wort} bis gestern` } : roh;
      const je = new Map(); for (const e of z.bis >= z.von ? schichtenIn(x, z).filter((k) => istOrt(x, k.baustelle)) : []) { if (!je.has(e.name)) je.set(e.name, { n: 0, m: 0 }); const g = je.get(e.name); g.n += 1; g.m += e.net || 0; }
      const grenzwert = mehrAls(x.f.text); if (grenzwert != null) { const u = [...je].filter(([, g]) => g.m > grenzwert * 60).sort((a, b) => b[1].m - a[1].m); return satz(`${z.wort}: ${u.length ? `${zahlWort(u.length, "Person hat", "Personen haben")}` : "Niemand hat"} mehr als ${grenzwert} Stunden im Plan.`, u.map(([n, g]) => ({ text: `${n}: ${stunden(g.m)} in ${zahlWort(g.n, "Schicht", "Schichten")}`, ziel: PLAN })), { ziel: PLAN, max: 20, grenze: "Geplant, ohne Pause." }); }
      const l = [...je].sort((a, b) => (x.f.wenig ? a[1].m - b[1].m : b[1].m - a[1].m) || a[0].localeCompare(b[0])); if (!l.length) return satz(`${z.wort}: Es ist keine Schicht im Plan.`, [], { ziel: PLAN });
      const vorn = l.filter((e) => e[1].m === l[0][1].m).map((e) => e[0]);
      return satz(`${z.wort}: ${vorn.length > 3 ? `${vorn.length} Personen haben gleich viel` : vorn.join(" und ")}${vorn.length > 3 ? "" : vorn.length === 1 ? ` hat am ${x.f.wenig ? "wenigsten" : "meisten"}` : ` haben am ${x.f.wenig ? "wenigsten" : "meisten"}`}, ${stunden(l[0][1].m)}.`, l.map(([n, g]) => ({ text: `${n}: ${stunden(g.m)} in ${zahlWort(g.n, "Schicht", "Schichten")}`, ziel: PLAN })), { ziel: PLAN, max: 15, grenze: `${x.f.wenig ? "Wer gar keine Schicht hat, steht hier nicht. " : ""}Gezählt sind die Stunden im Wochenplan, ohne Pause. Die Ist-Zeiten stehen in der Zeiterfassung.` });
    },
  },
  "plan-f19": {
    titel: "Kunde und A-Nummer", quelle: "Wochenplan (Angaben der Baustelle)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      if (!x.f.baustelle) return rueckfrage("Von welcher Baustelle?", einmal(schichtenIn(x, dreizehn(x)).map((e) => e.baustelle)));
      const l = schichtenIn(x, { von: plusTage(x.heute, -365), bis: plusTage(x.heute, 365) }, { alle: true }).filter((e) => istOrt(x, e.baustelle)), K = einmal(l.map((e) => e.kunde)), A = einmal(l.map((e) => e.anr)), P = einmal(l.map((e) => e.pnr));
      return satz(`${x.f.baustelle}: ${K.length ? `Kunde: ${K.join(", ")}` : "kein Kunde eingetragen"}, ${A.length ? `A-Nummer: ${A.join(", ")}` : "keine A-Nummer eingetragen"}.`, P.length ? [{ text: `Projekt-Nr.: ${P.join(", ")}`, ziel: PLAN }] : [], { ziel: PLAN });
    },
  },
  "pers-f14": {
    titel: "Personen je Funktion", quelle: "Stammdaten und Verwaltung (Funktionen der aktiven Mitarbeiter)", ansicht: "stamm", braucht: ["stammdaten", "verwaltung"],   // la Zuordnung de la Verwaltung d'abord, la fiche ensuite (funktionsliste.js) : la fiche seule disait « niemand »
    leser(x) {
      const w = teile(x.f.text), code = (FUNKTIONSWORT.find(([, re]) => w.some((y) => re.test(y))) || [])[0] || w.map((y) => funktionsCode(y)).find(Boolean), von = (m) => bestaetigteFunktionen(m, x.q.verwaltung.maFunktionen).codes.map((f) => funktionsCode(f)).filter(Boolean), hat = (m, c) => von(m).includes(c), da = aktive(x);
      const eine = x.f.person ? da.find((m) => txt(m.name) === txt(x.f.person)) : null;
      if (eine) { const c = einmal(von(eine)); return satz(!c.length ? `${txt(eine.name)}: Es ist keine Funktion eingetragen.` : code && /\b(?:darf|kann|ist|könnte|dürfte)\b/i.test(x.f.text) && !/\b(?:rolle|welche|was)\b/i.test(x.f.text) ? `${hat(eine, code) ? "Ja" : "Nein"}. ${txt(eine.name)} ist als ${c.map(funktionsLabel).join(", ")} eingetragen.` : `${txt(eine.name)}: ${c.map(funktionsLabel).join(", ")}.`, [], { ziel: STAMM, grenze: "So eingetragen in den Stammdaten. Ob der Nachweis gilt, steht bei den Dokumenten." }); }   // MA-1 25.12 : « darf Bruno Sicherungsaufsicht machen »
      if (!code) { const je = new Map(); for (const m of da) for (const c of einmal(von(m))) je.set(c, (je.get(c) || 0) + 1); return satz(`${zahlWort(je.size, "Funktion ist", "Funktionen sind")} bei den aktiven Mitarbeitern eingetragen.`, [...je].sort((a, b) => b[1] - a[1]).map(([c, n]) => ({ text: `${funktionsLabel(c)}: ${zahlWort(n, "Person", "Personen")}`, ziel: STAMM })), { ziel: STAMM }); }
      const l = da.filter((m) => hat(m, code)).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b));
      return satz(`${funktionsLabel(code)}: ${l.length ? zahlWort(l.length, "Person hat", "Personen haben") : "Niemand hat"} diese Funktion.`, l.map((n) => ({ text: n, ziel: STAMM })), { ziel: STAMM, max: 30, grenze: "So eingetragen in den Stammdaten. Ob der Nachweis gilt, steht bei den Dokumenten." });
    },
  },
  "pers-f15": {
    titel: "Angaben zu einer Person", quelle: "Stammdaten", ansicht: "stamm", braucht: ["stammdaten"], gern: ["verwaltung"],
    leser(x) {
      if (/akteluecken/.test(x.f.text)) return akteLuecken(x); { const mehr = angabeMehr(x); if (mehr) return mehr; }
      if (!x.f.person && (x.f.zuletzt || x.f.zuerst) && /eintritt/.test(x.f.text)) {
        const da = aktive(x), l = da.map((m) => ({ n: txt(m.name), d: txt(m.eintritt).slice(0, 10) })).filter((e) => datum(e.d) && e.d <= x.heute).sort((a, b) => (x.f.zuletzt ? b.d.localeCompare(a.d) : a.d.localeCompare(b.d)) || a.n.localeCompare(b.n)), ohne = da.length - l.length, grenze = ohne ? `Bei ${zahlWort(ohne, "Person", "Personen")} ist kein Eintritt bis heute eingetragen.` : "";
        if (!l.length) return satz("Es ist kein Eintritt eingetragen.", [], { ziel: STAMM });
        const n = l.filter((e) => e.d === l[0].d).map((e) => e.n); return satz(`${x.f.zuletzt ? "Zuletzt" : "Zuerst"} eingetreten: ${n.join(", ")}, am ${datum(l[0].d)}.`, l.slice(n.length, n.length + 5).map((e) => ({ text: `${e.n}: ${datum(e.d)}`, ziel: STAMM })), { ziel: STAMM, ...(grenze ? { grenze } : {}) });
      }
      if (!x.f.person && /jubilaeum/.test(x.f.text)) return jubilaeum(x);
      if (!x.f.person) return rueckfrage("Von welcher Person?");
      const m = aktive(x).find((p) => gleicherName(p.name, x.f.person)); if (!m) return satz(`${x.f.person} steht nicht bei den aktiven Mitarbeitern.`, [], { ziel: STAMM });
      if (/personalnummer/.test(x.f.text)) return satz(txt(m.personalnr) ? `${txt(m.name)}: Personalnummer ${txt(m.personalnr)}.` : `${txt(m.name)}: Es ist keine Personalnummer eingetragen.`, [], { ziel: STAMM });
      if (/geburtstag/i.test(x.f.text)) { const g = datum(m.geburtstag); return satz(g ? `${txt(m.name)} hat am ${g.slice(0, 6)} Geburtstag.` : `${txt(m.name)}: Es ist kein Geburtstag eingetragen.`, [], { ziel: STAMM, ...(!g && ["verwaltung", "chefin"].includes(x.drole) ? { grenze: `Sag zum Beispiel: Trag bei ${txt(m.name)} den Geburtstag 01.02.1990 ein.` } : {}) }); }
      if (/vertrag/i.test(x.f.text)) { const v = vertragVon(m), wort = txt(v && v.label) || txt(m.vertrag); return satz(wort ? `${txt(m.name)}: ${wort}.` : `${txt(m.name)}: Es ist kein Vertrag eingetragen.`, [], { ziel: STAMM, ...(/vertrag da/.test(x.f.text) ? { grenze: "Das ist die eingetragene Art des Vertrags. Ob ein Vertrag unterschrieben ist, führt die App nicht." } : {}) }); }
      const e = datum(m.eintritt); return satz(!e ? `${txt(m.name)}: Es ist kein Eintritt eingetragen.` : txt(m.eintritt).slice(0, 10) > x.heute ? `${txt(m.name)} fängt am ${e} bei uns an.` : `${txt(m.name)} ist seit ${e} bei uns.`, [], { ziel: STAMM });
    },
  },
  "pers-f16": {   // le jour, jamais l'année ni l'âge
    titel: "Geburtstage", quelle: "Stammdaten (aktive Mitarbeiter)", ansicht: "stamm", braucht: ["stammdaten"],
    leser(x) {
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: plusTage(x.heute, 30), wort: "In den nächsten 30 Tagen" }, da = aktive(x), ohne = da.filter((m) => !datum(m.geburtstag)).length, l = [];
      for (const m of da) if (datum(m.geburtstag)) for (const j of einmal([z.von.slice(0, 4), z.bis.slice(0, 4)])) { const iso = `${j}-${txt(m.geburtstag).slice(5, 10)}`; if (iso >= z.von && iso <= z.bis) l.push({ iso, n: txt(m.name) }); }
      if (ohne === da.length) return leerImFeld("Geburtstage kann ich nicht nennen: Bei niemandem ist einer eingetragen.", STAMM);
      l.sort((a, b) => a.iso.localeCompare(b.iso) || a.n.localeCompare(b.n));
      return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Person hat", "Personen haben") : "Niemand hat"} Geburtstag.`, l.map((e) => ({ text: `${tagWort(e.iso)}: ${e.n}`, ziel: STAMM })), { ziel: STAMM, max: 20, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Person", "Personen")} ist kein Geburtstag eingetragen.` } : {}) });
    },
  },
  "unt-f11": {
    titel: "Adresse der Unterkunft", quelle: "Unterkünfte", ansicht: "unterkunft", braucht: ["unterkunft"],
    leser(x) {
      const U = liste(x.q.unterkunft.liste).filter((u) => lebt(u) && !u.archiviert), u = x.f.haus && U.find((h) => gleicherName(h.name, x.f.haus));
      if (!u) return rueckfrage("Von welcher Unterkunft?", U.filter((h) => txt(h.status) !== "Beendet").map((h) => txt(h.name)));
      return satz(txt(u.adresse) ? `${txt(u.name)}: ${txt(u.adresse)}.` : `${txt(u.name)}: Es ist keine Adresse eingetragen.`, txt(u.baustelle) ? [{ text: `Baustelle: ${txt(u.baustelle)}`, ziel: UK }] : [], { ziel: UK });
    },
  },
  "plan-f14": {
    titel: "Adresse", quelle: "Adressbuch der Baustellen", ansicht: "plan", nenntSelbst: true, braucht: ["stammdaten"],
    leser(x) {
      const buch = x.sd.baustellenAdr || {}, wo = x.f.baustelle || imSatz(x, Object.keys(buch));
      if (!wo && x.f.person) return { gemessen: false, recht: true, kopf: "Die private Adresse einer Person nenne ich hier nicht.", zeilen: [], grenze: "Sie steht in den Stammdaten.", ...(x.menu.includes("stamm") ? { ziel: STAMM } : {}) };
      if (!wo) return rueckfrage("Von welcher Baustelle?", einmal(schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 13) }).map((e) => e.baustelle)).sort((a, b) => a.localeCompare(b)));
      const adr = baustellenAdresse(buch, wo), tp = einmal(schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 13) }).filter((e) => klein(e.baustelle) === klein(wo)).map((e) => e.tp));
      return satz(adr ? `${wo}: ${adr}.` : `${wo}: Es ist keine Adresse eingetragen.`, tp.map((t) => ({ text: `Treffpunkt im Plan: ${t}`, ziel: PLAN })), { ziel: PLAN });
    },
  },
  "plan-f15": {   // l'Ansprechpartner est écrit au jour de la Baustelle ; le client n'a pas de fiche de contact dans l'app, et la réponse le dit
    titel: "Ansprechpartner", quelle: "Wochenplan (Ansprechpartner je Baustelle und Tag)", ansicht: "plan", nenntSelbst: true, braucht: ["plan", "stammdaten"],
    leser(x) {
      const l = schichtenIn(x, dreizehn(x), { alle: true }), kunde = txt(x.f.kunde) || (x.f.baustelle ? "" : imSatz(x, einmal([...l.map((e) => e.kunde), ...liste(x.sd.kunden).map((k) => (k && k.name) || k)])));
      if (!kunde && !x.f.baustelle && x.f.person) return kontakt(x);
      if (!kunde && !x.f.baustelle && x.f.unbekannt && namensForm(x.f.unbekannt)) return rueckfrage(nichtGefunden(x.f.unbekannt));
      if (!kunde && !x.f.baustelle) return rueckfrage("Von welcher Baustelle oder welchem Kunden?", einmal(l.filter((e) => e.iso >= x.heute).map((e) => e.baustelle)));
      const P = l.filter((e) => (kunde ? klein(e.kunde) === klein(kunde) : istOrt(x, e.baustelle))), je = new Map();
      for (const e of P) { const ap = txt(e.ap); if (!ap) continue; const k = `${txt(e.baustelle)}|${ap}`, g = je.get(k); if (!g) je.set(k, { ap, ort: txt(e.baustelle), bis: e.iso }); else if (e.iso > g.bis) g.bis = e.iso; }
      const G = [...je.values()].sort((a, b) => b.bis.localeCompare(a.bis) || a.ort.localeCompare(b.ort)), namen = einmal(G.map((g) => g.ap)), wer = kunde || x.f.baustelle, grenze = "Gelesen: die geladenen Wochen im Wochenplan. Telefonnummern von Kunden führt die App nicht eigens.";
      if (!namen.length) return satz(`${wer}: Im Wochenplan ist kein Ansprechpartner eingetragen.`, [], { ziel: PLAN, grenze });
      return satz(`${wer}: ${namen.length === 1 ? namen[0] : `${namen.length} Ansprechpartner`}.`, G.map((g) => ({ text: `${g.ort}: ${g.ap}, zuletzt für ${datum(g.bis)}`, ziel: PLAN })), { ziel: PLAN, grenze });
    },
  },
  "pers-f12": {
    titel: "Wer hat diesen Nachweis", quelle: "Verwaltung (Nachweise und Schulungen), dazu die selbst eingetragenen", ansicht: "dokumente", ansichtFrei: NUR_SCHEINE, braucht: ["verwaltung", "stammdaten"], gern: ["qualis"],
    leser(x) {
      const v = x.q.verwaltung, ohneWort = (w) => !["ohne", "wer", "hat", "schein", "nachweis", "einen", "eine", "den", "die", "gultigen", "gultige", "kurs", "lehrgang", "zertifikat", "ersthelfer"].includes(w);
      const roh = teile(x.f.text.replace(/\s*(?:von )?〔[^〕]*〕/g, "").replace(/ersthelfer/gi, "Erste Hilfe")).filter(ohneWort).map((w) => w.replace(/(schein|nachweis|kurs|lehrgang|zertifikat)$/, "")).filter(Boolean);
      const T0 = liste(v.dokumentTypen).filter((t) => !istMedizinisch(t.kategorie)), T = T0.filter((t) => artSichtbar(x, t.kategorie)), passt = (name) => { const l = teile(name), n = l.join(" "); return roh.length > 0 && roh.every((w) => (w === "fuhrer" ? l.some((k) => k.startsWith(w)) /* S2 26.12 : « Führerschein » ist nicht « Lokführer » */ : w.length > 3 ? n.includes(w) : l.includes(w))); }, typen = T.filter((t) => passt(t.name)); if (!typen.length && T0.some((t) => passt(t.name))) return { gemessen: false, recht: true, kopf: "Du siehst die Scheine deiner Leute. Dieses Dokument zeigt nur die Verwaltung.", zeilen: [] };
      const da = aktive(x).filter((m) => istPerson(x, m.name, m.id)), ids = new Set(da.map((m) => txt(m.id))), je = new Map(), merke = (id, bis) => { const alt = je.get(id); if (!je.has(id) || (alt && (!bis || bis > alt))) je.set(id, bis || ""); };
      for (const d of liste(v.maDokumente)) if (lebt(d) && ids.has(txt(d.mitarbeiterId)) && typen.some((t) => t.id === d.typId)) merke(txt(d.mitarbeiterId), txt(d.ablaufAm).slice(0, 10));
      const S = liste(v.schulungen).filter((s) => lebt(s) && passt(s.thema));
      for (const s of S) if (ids.has(txt(s.mitarbeiterId)) && txt(s.bisDatum || s.bis || s.datum).slice(0, 10) <= x.heute) merke(txt(s.mitarbeiterId), txt(s.ablaufAm).slice(0, 10));
      const frei = freieNachweise(x).filter((n) => passt(n.name)); for (const n of frei) if (ids.has(n.maId)) merke(n.maId, n.bis);
      if (!typen.length && !S.length && !frei.length && /ausweis|pass\b|aufenthaltstitel|arbeitserlaubnis|kündigung|zeugnis|führerschein/i.test(x.f.text)) { const was = txt(x.f.text.replace(/\s*(?:von )?〔[^〕]*〕/g, "")).split(/\s+/).filter((w) => ohneWort(teile(w)[0] || w.toLowerCase())).join(" ").replace(/^./, (c) => c.toUpperCase()); return leerImFeld(`„${was}“ ist in der Verwaltung nicht als Nachweis angelegt. Deshalb kann ich nicht sagen, ${x.f.person ? `ob von ${x.f.person} etwas da ist` : "wer ihn abgegeben hat"}.`, DOK); }
      if (!typen.length && !S.length && !frei.length && x.f.person && nachweisArt(` ${txt(x.f.text).toLowerCase()} `)) return nachweise(x);   // « SA-Schein von … », und die App führt keine solche Art : « ist nicht eingetragen », keine Auswahl
      if (!typen.length && !S.length && !frei.length) return rueckfrage("Diesen Nachweis finde ich nicht. Welchen meinst du?", einmal(T.map((t) => t.name)));
      const wort = typen.length ? txt(typen[0].name) : S.length ? txt(S[0].thema) : frei[0].name, name = (id) => txt(da.find((m) => txt(m.id) === id).name), alle = [...je].map(([id, bis]) => ({ n: name(id), bis })).sort((a, b) => a.n.localeCompare(b.n)), gut = alle.filter((e) => !e.bis || e.bis >= x.heute), weg = alle.filter((e) => e.bis && e.bis < x.heute);
      if (x.f.person) { const e = alle[0]; return satz(!da.length ? `${x.f.person} steht nicht bei den aktiven Mitarbeitern.` : `${x.f.person}: ${wort} ${!e ? "ist nicht eingetragen" : weg.length ? `ist am ${datum(e.bis)} abgelaufen` : e.bis ? `gilt bis ${datum(e.bis)}` : "ist eingetragen, ohne Ablaufdatum"}.`, [], { ziel: DOK }); }
      if (/^ohne\b/.test(x.f.text)) { const kein = da.filter((m) => !gut.some((g) => g.n === txt(m.name))); return satz(`${wort}: ${zahlWort(kein.length, "Person hat", "Personen haben")} keinen gültigen Eintrag.`, kein.map((m) => ({ text: `${txt(m.name)}${weg.some((w) => w.n === txt(m.name)) ? `: abgelaufen am ${datum(weg.find((w) => w.n === txt(m.name)).bis)}` : ""}`, ziel: DOK })), { ziel: DOK, max: 30, grenze: "Nicht jede Person braucht diesen Nachweis." }); }
      return satz(`${wort}: ${gut.length ? zahlWort(gut.length, "Person hat", "Personen haben") : "Niemand hat"} einen gültigen Eintrag${weg.length ? `, ${weg.length} ${weg.length === 1 ? "ist" : "sind"} abgelaufen` : ""}.`,
        [...gut.map((e) => ({ text: `${e.n}: ${e.bis ? `bis ${datum(e.bis)}` : "ohne Ablaufdatum"}`, ziel: DOK })), ...weg.map((e) => ({ text: `${e.n}: abgelaufen am ${datum(e.bis)}`, ziel: DOK }))], { ziel: DOK, max: 30 });
    },
  },
  "pers-f13": {   // le même droit que « Büro-Personal » dans les Stammdaten
    titel: "Zuständig im Büro", quelle: "Stammdaten (Büro-Personal)", ansicht: "stamm", darf: siehtBueroPersonal, braucht: ["bueroProfile"], gern: ["antraege"],
    leser(x) {
      const P = dispoProfile(x.q.bueroProfile).filter((p) => p.name && (p.drole !== "master" || /administrator|\bapp\b/i.test(x.f.text))), s = teile(x.f.text).join(" "), fach = (FACHWORT.find(([, re]) => re.test(s)) || [])[0], wer = (d) => P.filter((p) => p.drole === d), tel = (p) => txt((aktive(x).find((m) => gleicherName(m.name, p.name)) || {}).tel);
      const zeile = (p) => ({ text: `${DROLE_LABEL[p.drole] || p.drole}: ${p.name}${tel(p) ? `, ${tel(p)}` : ""}`, ziel: STAMM });
      if (!P.length) return satz("Für das Büro ist noch kein Name eingetragen.", [], { ziel: STAMM });
      if (/\banwesend\b/i.test(x.f.text)) {   // A1 26.12 : « Montag Büro, wer ist da » : eingetragen im Büro und an dem Tag nicht abwesend gemeldet
        const tag = x.f.zeit.genannt === "tag" ? x.f.zeit.tag : x.heute, L = x.q.antraege, namen = einmal(P.map((p) => p.name)); if (!Array.isArray(L)) return satz("Die Abwesenheiten sind nicht gelesen, deshalb weiß ich nicht, wer im Büro da ist.", [], { ziel: STAMM });
        const weg = namen.filter((n) => L.some((a) => lebt(a) && ["urlaub", "krank", "abwesend"].includes(a.typ) && txt(a.status) === "genehmigt" && gleicherName(a.name, n) && beruehrt(a.von, a.bis, { von: tag, bis: tag }))), da = namen.filter((n) => !weg.includes(n)), wt = new Date(`${tag}T12:00:00Z`).getUTCDay();
        return satz(`${tagWort(tag)}: Im Büro ${da.length === 1 ? "ist 1 Person" : `sind ${da.length} Personen`} nicht abwesend gemeldet.`, [...da.map((n) => ({ text: n, ziel: STAMM })), ...weg.map((n) => ({ text: `${n}: abwesend`, ziel: STAMM }))], { ziel: STAMM, max: 20, grenze: `${wt === 0 || wt === 6 ? "Der Tag liegt am Wochenende. " : ""}Ob jemand wirklich kommt, führt die App nicht.` }); }
      if (!fach) return satz(`Im Büro sind ${zahlWort(P.length, "Person", "Personen")} mit Namen eingetragen.`, P.map(zeile), { ziel: STAMM, max: 20 });
      const l = wer(fach); return satz(l.length ? `${DROLE_LABEL[fach]}: ${einmal(l.map((p) => p.name)).join(", ")}.` : `${DROLE_LABEL[fach]}: Es ist niemand mit Namen eingetragen.`, l.filter(tel).map((p) => ({ text: `${p.name}: ${tel(p)}`, ziel: STAMM })), { ziel: STAMM });
    },
  },
  "mat-f10": {
    titel: "Artikel im Lager", quelle: "Lager (Bestand, Ausgaben und Rückgaben)", ansicht: "material", braucht: ["material"],
    leser(x) {
      const S = liste(x.q.material.inventar).filter(lebt).map((a) => ({ a, s: artikelStand(a, x.q.material.bewegungen) })), da = S.filter((e) => e.s.imLager > 0).length, raus = S.filter((e) => e.s.draussen > 0).length;
      if (!S.length) return satz("Im Lager ist kein Artikel angelegt.", [], { ziel: MAT });
      return satz(`${zahlWort(S.length, "Artikel ist", "Artikel sind")} angelegt.`, [{ text: `Davon mit Menge im Lager: ${da}`, ziel: MAT }, { text: `Davon gerade ausgegeben: ${raus}`, ziel: VER }], { ziel: MAT, grenze: "Gezählt sind die Sorten, nicht die Stücke." });
    },
  },
  "mat-f11": {
    titel: "Ausgegebenes Material", quelle: "Lager (Ausgaben ohne Rückgabe) und Wochenplan (Ende der Baustelle)", ansicht: "matverfolgung", braucht: ["plan", "material"],
    leser(x) {
      const m = x.q.material, l = liste(m.inventar).filter(lebt).flatMap((a) => Object.entries(artikelStand(a, m.bewegungen).jeBaustelle || {}).filter(([o, n]) => n > 0 && istOrt(x, o === "—" ? "" : o)).map(([o, n]) => ({ name: txt(a.name || a.bezeichnung), o: o === "—" ? "ohne Baustelle" : o, n, e: txt(a.einheit) || "Stück" }))).sort((a, b) => a.o.localeCompare(b.o) || a.name.localeCompare(b.name));
      const spaet = materialRueckgabeQuelle({ inventar: m.inventar, bewegungen: m.bewegungen, weeks: x.weeks, rueckgaben: m.rueckgaben, jetzt: x.jetzt }).filter((r) => istOrt(x, r.baustelle)), wo = x.f.baustelle ? ` auf ${x.f.baustelle}` : "";
      if (!l.length) return satz(`Es ist gerade kein Material${wo} ausgegeben.`, [], { ziel: VER });
      const frist = (r) => spaet.find((s) => klein(s.name) === klein(r.name) && klein(s.baustelle) === klein(r.o));
      return satz(`${zahlWort(l.length, "Position ist", "Positionen sind")}${wo} noch nicht zurück, ${spaet.length ? `${spaet.length} davon ${spaet.length === 1 ? "ist" : "sind"} überfällig` : "keine ist überfällig"}.`,
        [...l].sort((a, b) => !!frist(b) - !!frist(a)).map((r) => ({ text: `${r.name}, ${r.o}: ${r.n} ${r.e}${frist(r) ? `, überfällig${frist(r).frist ? ` seit ${datum(frist(r).frist)}` : ""}` : ""}`, ziel: VER })), { ziel: VER, max: 20 });
    },
  },
  "unt-f10": {   // la somme de la carte « Miete gesamt / Monat » (UnterkunftUebersicht) : la même fonction, les mêmes maisons
    titel: "Kosten der Unterkünfte", quelle: "Unterkünfte und Verträge", ansicht: "unterkunft", braucht: ["unterkunft"],
    leser(x) {
      const U = x.q.unterkunft; if (!Array.isArray(U.vertraege)) return { gemessen: false, kopf: "Kosten der Unterkünfte: nicht gelesen.", zeilen: [], grenze: "Die Verträge konnten gerade nicht gelesen werden. Der Betrag auf der Karte allein kann veraltet sein.", ziel: UK };
      const mk = x.f.zeit.genannt ? x.f.zeit.monat : x.heute.slice(0, 7);
      const l = liste(U.liste).filter((u) => lebt(u) && !u.archiviert && istOrt(x, u.baustelle) && unterkunftStatus(u, U.zuordnungen || [], x.heute) !== "Beendet").map((u) => ({ n: txt(u.name), b: aufteilungJeBaustelle({ unterkunft: u, zuordnungen: U.zuordnungen || [], monat: mk, vertraege: U.vertraege }).betragMonat })).sort((a, b) => b.b - a.b), mit = l.filter((h) => h.b > 0), ohne = l.length - mit.length;
      if (x.f.wenig) mit.reverse();
      if (x.f.haus) { const h = l.filter((e) => gleicherName(e.n, x.f.haus)); if (h.length === 1) return satz(h[0].b > 0 ? `${monatWort(mk)}: ${h[0].n} kostet ${euro(h[0].b)}.` : `${monatWort(mk)}: Für ${h[0].n} ist kein Betrag eingetragen.`, [], { ziel: UK, grenze: "Miete laut Vertrag oder Karte der Unterkunft, für den ganzen Monat." }); }   // « Was kostet die Pension Probe? » : dieses Haus allein (A5, 24.12.)
      if ((x.f.wenig || /teuerst/i.test(x.f.text)) && mit.length) return satz(`${monatWort(mk)}: Am ${x.f.wenig ? "günstigsten" : "teuersten"} ist ${mit[0].n}, ${euro(mit[0].b)}${mit.length > 1 && mit[1].b === mit[0].b ? ", gleich viel wie " + mit.filter((h, i) => i && h.b === mit[0].b).map((h) => h.n).join(", ") : ""}.`, mit.map((h) => ({ text: `${h.n}: ${euro(h.b)}`, ziel: UK })), { ziel: UK, grenze: "Miete laut Vertrag oder Karte der Unterkunft, für den ganzen Monat." });
      if (/(?:im|pro|je|ganzes|aufs)\s+jahr|jährlich/iu.test(txt(x.f.roh || x.f.text)) && mit.length) return satz(`Im Jahr ${mit.length === 1 ? "kostet die Unterkunft" : `kosten die ${mit.length} Unterkünfte zusammen`} ${euro(mit.reduce((s, h) => s + h.b * 12, 0))}, bei der Miete von heute.`, mit.map((h) => ({ text: `${h.n}: ${euro(h.b * 12)} im Jahr, ${euro(h.b)} im Monat`, ziel: UK })), { ziel: UK, grenze: "Zwölfmal die Miete dieses Monats laut Vertrag oder Karte. Häuser, die früher enden, kosten weniger." });
      return satz(mit.length ? `${monatWort(mk)}: ${euro(mit.reduce((s, h) => s + h.b, 0))} für ${zahlWort(mit.length, "Unterkunft", "Unterkünfte")}.` : `${monatWort(mk)}: Es sind keine Kosten eingetragen.`, mit.map((h) => ({ text: `${h.n}: ${euro(h.b)}`, ziel: UK })), { ziel: UK, grenze: `Miete laut Vertrag oder Karte der Unterkunft, für den ganzen Monat.${ohne ? ` Bei ${zahlWort(ohne, "Unterkunft", "Unterkünften")} ist kein Betrag eingetragen.` : ""}` });
    },
  },
  "pro-f10": {
    titel: "Projekt und Baustellen", quelle: "Projekte und Wochenplan (Projekt-Nr. und A-Nummer)", ansicht: "projekte", nenntSelbst: true, braucht: ["projekteListe", "plan"],
    leser(x) {
      const alle = liste(x.q.projekteListe.projekte).filter((p) => !p.geloescht && !p.archiviert), name = (p) => txt(p.titel) || txt(p.pnr) || "Projekt ohne Titel", plan = schichtenIn(x, dreizehn(x));
      const orte = (p) => einmal([...liste(p.baustellen), ...plan.filter((e) => gehoertZuProjekt(p, e)).map((e) => e.baustelle)]), genannt = imSatz(x, alle.map((p) => txt(p.titel)).filter(Boolean)) || (x.f.baustelle || x.f.kunde ? "" : txt((projektDer(x) || {}).titel));
      if (!alle.length) return satz("Es ist kein Projekt angelegt.", [], { ziel: PRO });
      if (genannt) { const p = alle.find((k) => txt(k.titel) === genannt), o = orte(p), kunde = txt(p.kunde), z = p.zeitraum && txt(p.zeitraum.von) ? [{ text: `Zeitraum: ${spanne(p.zeitraum.von, p.zeitraum.bis)}`, ziel: PRO }] : [];
        if (kunde) z.push({ text: `Kunde: ${kunde}`, ziel: PRO });
        if (/\bkunde\b/i.test(x.f.text.replace(/〔[^〕]*〕/g, ""))) return satz(kunde ? `Der Kunde von ${name(p)} ist ${kunde}.` : `${name(p)}: Es ist kein Kunde eingetragen.`, o.length ? [{ text: `Baustellen: ${o.join(", ")}`, ziel: PRO }] : [], { ziel: PRO });
        return satz(o.length ? `Zu ${name(p)} ${o.length === 1 ? "gehört 1 Baustelle" : `gehören ${o.length} Baustellen`}: ${o.join(", ")}.` : `Zu ${name(p)} ist keine Baustelle eingetragen.`, z, { ziel: PRO }); }
      if (x.f.baustelle) { const P = alle.filter((p) => orte(p).some((o) => klein(o) === klein(x.f.baustelle))); return satz(P.length ? `${x.f.baustelle} gehört zu ${P.map(name).join(", ")}.` : `${x.f.baustelle} gehört zu keinem Projekt.`, [], { ziel: PRO }); }
      return rueckfrage("Welches Projekt meinst du?", alle.map(name));
    },
  },
};
export const nurHeute = (x) => (x.f.zeit.genannt ? x.f : { ...x.f, zeit: { ...x.f.zeit, tag: x.heute, genannt: "tag" } });
