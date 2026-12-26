// ============================================================
//  A5 · 26.12.2026 — « Wer fehlt morgen? » (plan-f8, Abwesenheiten) : unverändert aus planung.js, in seiner eigenen kleinen Datei. So antwortet Wily an schwacher Leitung
//  darauf, bevor sein ganzer Code da ist (lib/assistent/sofort1226.js) : derselbe Leser, dieselben Worte. planung.js führt ihn weiter in seiner Liste. PUR.
// ============================================================
import { abwesenheitsListe } from "../../../../../modules/abwesenheit/logic.js"; import { gleicherName } from "../../../../format.js"; import { istNachtEinsatz } from "../../../../planung/planLeser1225.js"; import { isoWeek } from "../../../../dates.js";
import { satz, zahlWort, zeitraum, schichtenIn, beruehrt, istPerson, datum, spanne, tagWort, txt, lebt, einmal, plusTage } from "../werkzeug.js";

const PLAN = { view: "plan" };
/** Qui manque au jour `heute` depuis longtemps : les absences qui se touchent comptent ensemble. Les noms et la durée, jamais pourquoi. */
function langeWeg(x, [, zahl, einheit], ziel) {
  const n = ({ ein: 1, eine: 1, einer: 1, einen: 1, zwei: 2, drei: 3, vier: 4, sechs: 6 })[zahl.toLowerCase()] || Number(zahl) || 1, mehrAls = n * (/^w/i.test(einheit) ? 7 : /^m/i.test(einheit) ? 30 : 1), wort = `${mehrAls} ${mehrAls === 1 ? "Tag" : "Tage"}`;
  const A = abwesenheitsListe({ antraege: x.q.antraege.filter(lebt), verf: x.q.maVerfuegbar || {}, mitarbeiter: x.leute, heute: `${x.heute}T12:00:00` }), je = new Map();
  for (const a of [...x.q.antraege.filter((a) => lebt(a) && a.status === "genehmigt" && ["urlaub", "krank", "abwesend"].includes(a.typ) && a.von), ...A.nichtVerfuegbar]) { const k = txt(a.name).toLowerCase(); if (k) je.set(k, [...(je.get(k) || []), { name: txt(a.name), von: txt(a.von).slice(0, 10), bis: txt(a.bis || a.von).slice(0, 10) }]); }
  const l = [];
  for (const teileVon of je.values()) { let v = null; for (const a of teileVon.sort((p, q) => p.von.localeCompare(q.von))) v = v && a.von <= plusTage(v.bis, 1) ? { ...v, bis: a.bis > v.bis ? a.bis : v.bis } : v && v.von <= x.heute && v.bis >= x.heute ? v : { ...a }; if (v && v.von <= x.heute && v.bis >= x.heute) { const t = Math.round((Date.parse(v.bis) - Date.parse(v.von)) / 864e5) + 1; if (t > mehrAls) l.push({ ...v, t }); } }
  l.sort((a, b) => b.t - a.t); return satz(l.length ? `${zahlWort(l.length, "Person fehlt", "Personen fehlen")} länger als ${wort}.` : `Niemand fehlt gerade länger als ${wort}.`, l.map((a) => ({ text: `${a.name}: ${datum(a.von)} bis ${datum(a.bis)}, ${a.t} Tage`, ziel })), { ziel, grenze: "Gezählt sind alle Abwesenheiten von heute. Den Grund nenne ich nicht." });
}
/** « Können A und B gleichzeitig Urlaub haben? » : ce que le plan et les demandes en disent ; la décision reste à qui l'accorde. */
function beideWeg(x, ziel) {
  const w = (s) => txt(s).toLowerCase().split(/[^\p{L}\d-]+/u).filter(Boolean), rede = w(x.f.text), voll = x.leute.filter((m) => w(m.name).length > 1 && ` ${rede.join(" ")} `.includes(` ${w(m.name).join(" ")} `)), rest = rede.filter((t) => !voll.some((m) => w(m.name).includes(t)));
  const einzeln = rest.map((t) => x.leute.filter((m) => w(m.name).includes(t))).filter((l) => l.length === 1).map((l) => l[0]), leute = [...new Set([...voll, ...einzeln])];
  if (leute.length < 2) return satz("Nenn bitte beide Personen mit Vor- und Nachnamen.", [], { ziel });
  const [a, b] = leute, z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: plusTage(x.heute, 90), wort: "in den nächsten 90 Tagen" }, wer = `${txt(a.name)} und ${txt(b.name)}, ${z.wort}`;
  const da = x.q.antraege.filter((q) => lebt(q) && ["urlaub", "krank", "abwesend"].includes(q.typ) && ["genehmigt", "beantragt", "eingereicht", "in_pruefung", "offen"].includes(txt(q.status)) && beruehrt(q.von, q.bis, z)), von = (m) => da.filter((q) => gleicherName(q.name, m.name)).sort((p, q) => txt(p.von).localeCompare(txt(q.von)));
  const plan = Array.isArray(x.q.plan) ? schichtenIn(x, z) : null, S = (m) => (plan || []).filter((e) => gleicherName(e.name, m.name)), sa = S(a), sb = S(b), zusammen = sa.filter((e) => sb.some((f) => f.iso === e.iso && f.baustelle === e.baustelle));
  const andere = einmal(da.filter((q) => q.status === "genehmigt" && ![a, b].some((m) => gleicherName(q.name, m.name))).map((q) => txt(q.name)));
  const zeile = (m, l) => { const q = von(m); return { text: `${txt(m.name)}: ${plan ? (l.length ? zahlWort(l.length, "Schicht", "Schichten") : "keine Schicht im Plan") : "Plan nicht gelesen"}${q.length ? `, abwesend ${q.slice(0, 3).map((y) => `${datum(y.von)} bis ${datum(y.bis || y.von)}${y.status === "genehmigt" ? "" : " (beantragt)"}`).join(", ")}` : ""}`, ziel }; };
  const kopf = !plan ? `${wer}: Der Plan ist nicht gelesen.` : zusammen.length ? `${wer}: Beide stehen ${zahlWort(zusammen.length, "Mal", "Mal")} zusammen im Plan, dann fehlen zwei auf derselben Baustelle.` : sa.length || sb.length ? `${wer}: Es stehen noch ${zahlWort(sa.length + sb.length, "Schicht", "Schichten")} im Plan, aber nie beide zusammen.` : `${wer}: Im Plan spricht nichts dagegen.`;
  return satz(kopf, [zeile(a, sa), zeile(b, sb), ...(zusammen.length ? [{ text: `Zusammen: ${zusammen.slice(0, 4).map((e) => `${tagWort(e.iso)}, ${txt(e.baustelle)}`).join(" · ")}`, ziel: PLAN }] : []), { text: andere.length ? `Sonst schon weg: ${andere.slice(0, 6).join(", ")}` : "Sonst fehlt niemand.", ziel }], { ziel, grenze: x.f.zeit.genannt ? "Entscheiden tut, wer Urlaub genehmigt." : "Nenn die Tage, dann ist die Antwort genauer. Entscheiden tut, wer Urlaub genehmigt." });
}

/** « Urlaub », « frei genommen » : nur der Urlaub ist gemeint ; mit einem dieser anderen Worte jede Abwesenheit. */
const NUR_URLAUB = /\burlaub|\bfrei\s?(?:genommen|gemacht|nehmen)\b/i, ANDERE_ART = /\b(?:fehl|abwesend|weg|nicht da|krank)/i;
export const nachtPosten = (p) => { const u = /(\d{1,2}[:.]\d{2})\D+(\d{1,2}[:.]\d{2})/.exec(txt(p.uhrzeit)); return !!u && istNachtEinsatz({ von: u[1].replace(".", ":"), bis: u[2].replace(".", ":"), monday: montagDer(p.iso), tag: (new Date(`${p.iso}T12:00:00Z`).getUTCDay() + 6) % 7 }); };
export const montagDer = (iso) => plusTage(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
function naechsteWoche(x) {
  const montag = plusTage(x.f.zeit.woche.montag, 7), d = new Date(`${montag}T12:00:00`);
  return { woche: { ...x.f.zeit.woche, montag, sonntag: plusTage(montag, 6), kw: kwVon(d) }, genannt: "woche" };
}
const kwVon = (d) => isoWeek(d);

export const ABWESEND = {
    titel: "Abwesenheiten", quelle: "Abwesenheiten (genehmigte und selbst gemeldete)", zuZweit: /\bbeide\b/i, braucht: ["antraege"], gern: ["maVerfuegbar", "plan"],
    leser(x) {   // la liste et le compte de l'écran « Abwesenheiten » (abwesenheitsListe, heuteAbwesend), pour le jour ou la période dite
      const jetzt = !x.f.zeit.genannt && /\b(krank|gerade|jetzt|momentan|aktuell|fehlt)\b/i.test(x.f.text), weiter = !!x.f.person && !x.f.zeit.genannt && !jetzt, f = x.f.zeit.genannt || weiter ? x.f : { ...x.f, zeit: { ...x.f.zeit, ...(jetzt ? { tag: x.heute, genannt: "tag" } : /betroffen/i.test(txt(x.f.roh)) ? {} : naechsteWoche(x)) } };
      const z = weiter ? { art: "lang", von: x.heute, bis: plusTage(x.heute, 365), wort: "Ab heute" } : zeitraum(f), ziel = { view: "abwesenheiten" }, tag = z.art === "tag", V = x.q.maVerfuegbar;
      const A = abwesenheitsListe({ antraege: x.q.antraege.filter(lebt), verf: V || {}, mitarbeiter: x.leute, heute: `${z.von}T12:00:00` });
      const fest = [...A.urlaub, ...A.krank, ...A.abwesend, ...A.nichtVerfuegbar].filter((a) => beruehrt(a.von, a.bis, z) && istPerson(x, a.name, a.maId)).sort((a, b) => a.von.localeCompare(b.von) || txt(a.name).localeCompare(txt(b.name)));
      const beantragt = x.q.antraege.filter((a) => lebt(a) && ["urlaub", "krank", "abwesend"].includes(a.typ) && ["beantragt", "eingereicht", "offen"].includes(txt(a.status)) && beruehrt(a.von, a.bis, z) && istPerson(x, a.name, a.maId || a.mitarbeiterId));
      const wer = einmal(fest.map((a) => a.name)), geplant = (n) => tag && schichtenIn(x, z).some((e) => gleicherName(e.name, n)), doppelt = wer.filter(geplant), wo = x.f.person ? "" : " im ganzen Betrieb";
      // Wer die Seite « Anträge » oder « Abwesenheiten » hat, liest dort die Art (Krank, Urlaub) mit dem Namen : Wily sagt dasselbe, nicht mehr und nicht weniger (COORD2, 24.12.). Ohne diese Seite : wie bisher, keine Art.
      const sieht = x.menu.includes("antr") || x.menu.includes("abwesenheiten"), artVon = (a) => { const k = txt(a.art || a.typ).toLowerCase(); return k === "krank" ? "krank" : k === "urlaub" ? "urlaub" : k.startsWith("nicht") ? "frei" : "abwesend"; };   // der Server gibt die Krankmeldung eines anderen nur dem Profil mit dem Recht als « krank », sonst als « abwesend » : hier wird nichts dazugelernt
      const nurKrank = sieht && /\bkrank/i.test(x.f.text) && !x.f.person;
      const grenze = [doppelt.length ? `${zahlWort(doppelt.length, "davon steht", "davon stehen")} an dem Tag noch im Wochenplan.` : "", V ? "" : "Selbst gemeldete freie Tage: nicht gelesen.", "Den Grund einer Abwesenheit nenne ich nicht."].filter(Boolean).join(" ");
      const zeile = (a, dazu) => ({ text: `${txt(a.name)}: ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}${dazu}`, ziel });
      const dauer = /\bdauer (\S+) (tag|woche|monat)/i.exec(x.f.text); if (dauer) return langeWeg(x, dauer, ziel);
      if (/\bbeide\b/i.test(x.f.text)) return beideWeg(x, ziel);
      if (/überschneide/i.test(x.f.text) && !x.f.person) {   // A1 26.12 : « Überschneiden sich im Januar Urlaube » : zwei Personen, dieselben Tage
        const U = [...fest.filter((a) => artVon(a) === "urlaub" || A.urlaub.includes(a)).map((a) => ({ n: txt(a.name), von: txt(a.von).slice(0, 10), bis: txt(a.bis || a.von).slice(0, 10) })), ...beantragt.filter((a) => a.typ === "urlaub").map((a) => ({ n: txt(a.name), von: txt(a.von).slice(0, 10), bis: txt(a.bis || a.von).slice(0, 10), offen: true }))], paare = [];
        if (!sieht) return satz("Ob es Urlaub ist, sieht dein Profil hier nicht.", [], { ziel });
        U.forEach((a, i) => U.slice(i + 1).forEach((b) => { const von = [a.von, b.von, z.von].sort().at(-1), bis = [a.bis, b.bis, z.bis].sort()[0]; if (!gleicherName(a.n, b.n) && von <= bis) paare.push({ von, text: `${a.n}${a.offen ? " (beantragt)" : ""} und ${b.n}${b.offen ? " (beantragt)" : ""}: ${datum(von)}${bis !== von ? ` bis ${datum(bis)}` : ""}`, ziel }); }));
        return satz(paare.length ? `${z.wort}: ${zahlWort(paare.length, "Überschneidung", "Überschneidungen")} beim Urlaub.` : `${z.wort}: Kein Urlaub überschneidet sich.`, paare.sort((a, b) => a.von.localeCompare(b.von)).map(({ text, ziel: y }) => ({ text, ziel: y })), { ziel, grenze: /fahrer/i.test(x.f.text) ? "Gezeigt sind alle Personen. Wer davon Fahrer ist, prüfe ich hier nicht." : "" }); }
      if (weiter && (/zurück|\bbis wann\b.*\babwesend/i.test(x.f.text) || /\b(?:komm(?:t|en)|ist)\b.*\bwieder(?: da| hier| im dienst| gesund)?\s*\??$/i.test(txt(x.f.roh || x.f.text)))) {   // « Wann kommt Max wieder? » : la fin de l'absence en cours, les suivantes collées comprises
        let ende = ""; for (const a of fest) { const v = a.von.slice(0, 10), b = txt(a.bis || a.von).slice(0, 10); if (v <= (ende ? plusTage(ende, 1) : x.heute) && b > ende) ende = b; }
        const naechste = [...fest, ...beantragt.map((a) => ({ ...a, offen: true }))].filter((a) => txt(a.von).slice(0, 10) > (ende || x.heute)).sort((a, b) => a.von.localeCompare(b.von))[0];
        const laeuft = !ende && beantragt.filter((a) => txt(a.von).slice(0, 10) <= x.heute && txt(a.bis || a.von).slice(0, 10) >= x.heute)[0];   // Z0 25.12 : eine Meldung ohne Entscheidung ist nicht « nicht abwesend gemeldet »
        if (laeuft) return satz(`${x.f.person}: ${sieht ? { krank: "Krankmeldung", urlaub: "Urlaub" }[artVon(laeuft)] || "Abwesenheit" : "Abwesenheit"} ${datum(laeuft.von)}${laeuft.bis && laeuft.bis !== laeuft.von ? ` bis ${datum(laeuft.bis)}` : ""}, noch nicht entschieden.`, [], { ziel, grenze });
        return satz(ende ? `${x.f.person} ist ab ${tagWort(plusTage(ende, 1))} wieder da.` : `${x.f.person} ist heute nicht abwesend gemeldet.`, naechste ? [zeile(naechste, `, die nächste Abwesenheit${naechste.offen ? " (beantragt)" : ""}`)] : [], { ziel, grenze });
      }
      if (/zurück/i.test(x.f.text)) {   // « Wer kommt nächste Woche zurück? » : le dernier jour d'absence tombe la veille ou dans la période
        const l = fest.filter((a) => { const b = plusTage(txt(a.bis || a.von).slice(0, 10), 1); return b >= z.von && b <= z.bis; });
        return satz(`${z.wort}: ${l.length ? zahlWort(einmal(l.map((a) => a.name)).length, "Person kommt", "Personen kommen") : "Niemand kommt"} zurück.`, l.map((a) => ({ text: `${txt(a.name)}: ab ${tagWort(plusTage(txt(a.bis || a.von).slice(0, 10), 1))} wieder da`, ziel })), { ziel, grenze });
      }
      if (sieht && x.f.person && NUR_URLAUB.test(txt(x.f.roh || x.f.text)) && !ANDERE_ART.test(txt(x.f.roh || x.f.text))) {   // Z0 25.12 : « wann hat Alba Urlaub » : eine Krankmeldung ist kein Urlaub
        const l = [...fest.filter((a) => artVon(a) === "urlaub" || A.urlaub.includes(a)), ...beantragt.filter((a) => a.typ === "urlaub").map((a) => ({ ...a, offen: true }))].sort((a, b) => a.von.localeCompare(b.von)), rest = fest.length + beantragt.length - l.length, [a] = l;
        return satz(a ? `${x.f.person}: ${a.offen ? "Urlaub beantragt" : "Urlaub"} ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}${a.offen ? ", noch nicht entschieden" : ""}.` : `${z.wort}: Für ${x.f.person} ist kein Urlaub eingetragen.`, l.slice(1).map((b) => zeile(b, b.offen ? " (beantragt)" : "")), { ziel, grenze: rest > 0 ? `${zahlWort(rest, "andere Abwesenheit ist", "andere Abwesenheiten sind")} eingetragen, das ist kein Urlaub.` : "" });
      }
      if (weiter) {   // « Wann hat Nico Urlaub? » : ses absences à partir d'aujourd'hui, jamais la liste de tous
        const n = fest.length + beantragt.length;
        return satz(n ? `${x.f.person}: ${zahlWort(n, "Abwesenheit", "Abwesenheiten")} ab heute, die nächste ${spanne([...fest, ...beantragt].map((a) => a.von).sort()[0])}.` : `${x.f.person}: Ab heute ist keine Abwesenheit eingetragen.`, [...fest.map((a) => zeile(a, "")), ...beantragt.map((a) => zeile(a, " (beantragt)"))], { ziel, grenze });
      }
      if (nurKrank) {   // die Art, wie der Server sie diesem Profil gibt : « krank » nur mit dem Recht, sonst « abwesend » ohne Art ; nie der Text der Meldung
        const k = fest.filter((a) => artVon(a) === "krank"), kb = beantragt.filter((a) => a.typ === "krank"), n = einmal(k.map((a) => a.name)).length, ohne = einmal(fest.filter((a) => artVon(a) === "abwesend").map((a) => a.name)).length, rest = wer.length - n - ohne;
        const dazu = [ohne ? `Bei ${zahlWort(ohne, "weiteren Person", "weiteren Personen")} steht nur „abwesend“, ohne Art.` : "", rest > 0 ? `${zahlWort(rest, "Person ist", "Personen sind")} im Urlaub oder nicht verfügbar.` : "", doppelt.length ? `${zahlWort(doppelt.length, "Abwesender steht", "Abwesende stehen")} an dem Tag noch im Wochenplan.` : "", "Den Text einer Meldung und eine Diagnose nenne ich nicht."].filter(Boolean).join(" ");
        const zk = (a, mehr) => ({ text: `${txt(a.name)}: ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}${mehr}`, ziel });
        return satz(`${z.wort}: ${n ? `${zahlWort(n, "Person ist", "Personen sind")} krank gemeldet` : ohne ? "Keine Krankmeldung, die dein Profil mit der Art sieht" : "Niemand ist krank gemeldet"}${kb.length ? `, ${zahlWort(kb.length, "Krankmeldung wartet", "Krankmeldungen warten")} noch auf Entscheidung` : ""}.`,
          [...k.map((a) => zk(a, geplant(a.name) ? ", steht noch im Wochenplan" : "")), ...kb.map((a) => zk(a, " (noch nicht entschieden)"))], { ziel, grenze: dazu }); }
      if (sieht && /\bwer\b/i.test(txt(x.f.roh || x.f.text)) && NUR_URLAUB.test(txt(x.f.roh || x.f.text)) && !x.f.person && !ANDERE_ART.test(txt(x.f.roh || x.f.text))) {   // Z0 25.12 : « wer hat zwischen den Jahren Urlaub » nannte auch den Kranken
        const u = fest.filter((a) => artVon(a) === "urlaub" || A.urlaub.includes(a)), ub = beantragt.filter((a) => a.typ === "urlaub"), namen = einmal(u.map((a) => txt(a.name))), rest = wer.length - namen.length;
        return satz(`${z.wort}: ${namen.length ? `${namen.length <= 3 ? namen.join(" und ") : zahlWort(namen.length, "Person", "Personen")} ${namen.length === 1 ? "hat" : "haben"} Urlaub` : "Niemand hat Urlaub"}${ub.length ? `, ${zahlWort(ub.length, "Antrag wartet", "Anträge warten")} noch auf Entscheidung` : ""}.`, [...u.map((a) => zeile(a, geplant(a.name) ? ", steht noch im Wochenplan" : "")), ...ub.map((a) => zeile(a, " (beantragt)"))], { ziel, grenze: rest > 0 ? `${zahlWort(rest, "weitere Person ist", "weitere Personen sind")} aus einem anderen Grund nicht da.` : "" }); }
      if (!fest.length && !beantragt.length) return satz(x.f.person ? `${z.wort}: Es ist keine Abwesenheit gemeldet, auch kein Urlaub.` : `${z.wort}: Niemand ist abwesend gemeldet.`, [], { ziel, grenze });
      return satz(`${z.wort}: ${wer.length ? zahlWort(wer.length, "Person ist", "Personen sind") : "Niemand ist"}${wo} abwesend${beantragt.length ? `, ${zahlWort(beantragt.length, "Antrag wartet", "Anträge warten")} noch auf Entscheidung` : ""}.`,
        [...fest.map((a) => zeile(a, geplant(a.name) ? ", steht noch im Wochenplan" : "")), ...beantragt.map((a) => zeile(a, " (beantragt)"))], { ziel, grenze });
    },
  };
