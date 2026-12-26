// Z1 · 25.12.2026 — zwei Fragen, die Wily mit einer anderen beantwortete : « Wie viele Tagesberichte fehlen? » (sagte, wer abwesend ist) und
//  « Wie viele Stunden darf ich höchstens planen? » (sagte die geplanten Stunden). Die Zahlen sind die des Schirms : Leitwerk (tagesbericht/logic.js#teamKennzahlen)
//  und Stammdaten › Planung nach Vertrag (vertragsKontingent.js). PUR ; nicht gelesen ist nie « alles geschrieben ».
import { satz, txt, einmal, datum, tagWort, zahl, zahlWort, zeitraum, nichtGelesen } from "../werkzeug.js";
import { kontingentAn, kontingentSperreAn, kontingentToleranz, kontingentBasis, KONTINGENT_TOLERANZ_PROZENT } from "../../../../planung/vertragsKontingent.js";

import { rechtOderStandard } from "../../../../rechteSpeicher.js"; import { schalterAn } from "../../../../schalterKarte.js";
const darfStand = (d) => { try { return schalterAn("tagesbericht:modul") && schalterAn("tagesbericht:erinnerung") && rechtOderStandard("sonder.tagesbericht_stand", d, ["master", "chefin", "qm"]); } catch { return false; } };
const LEITWERK = { view: "tagesberichte_team" }, LW = LEITWERK, STAMM = { view: "stamm" };
const klein = (s) => txt(s).toLowerCase(), LEER = new Set("wer wen wem was welche welcher welches welchen vertritt vertreten vertretung funktion funktionen tragt tragen trägt hat haben die der das den dem fur für ist sind nicht gedeckt ungedeckt offen niemand heute morgen gestern diese dieser nachste nächste nachster nächster woche am im in von montag dienstag mittwoch donnerstag freitag".split(" "));
/** Die Zeit der Vertretung : ein Tag oder eine Woche ; ohne Angabe die Woche des Plans. */
export const vertretungZeit = (f) => { const z = zeitraum(f, "woche"); return z.art === "monat" || z.art === "jahr" ? zeitraum({ ...f, zeit: { ...f.zeit, genannt: null, jahrSpanne: null } }, "woche") : z; };
/** Was die Frage über die Abläufe wissen will. */
const ablaufThema = (f) => { const t = klein(f.roh || f.text); return /weitergabe/.test(t) ? "weitergaben" : /automatisch|selbst|allein|von sich/.test(t) ? "selbst" : "laufen"; };
/** Die Zeit der Frage : ein genannter Tag, eine Woche, ein Monat ; ohne Angabe heute, bei der Quote der laufende Monat. */
export const berichtZeit = (f) => zeitraum(f, /quote|prozent/i.test(txt(f.roh || f.text)) ? "monat" : "tag");
const BASIS = { woche: "nach der Woche", monat: "nach dem Monat", beide: "nach Woche und Monat, das strengere zählt", vertrag: "Monatsvertrag nach dem Monat, Wochenvertrag nach der Woche" };

export const LEITWERK_FRAGEN = {
  "koo-f22": {   // S2 26.12 : das QM hat « Tagesbericht · Stand » und bekommt dessen Zahl (Tage bis gestern)
    titel: "Fehlende Tagesberichte", quelle: "Leitwerk (Tagesberichte des Teams)", ansicht: "todosall", darf: (d) => d === "chefin" || d === "master" || (d === "qm" && darfStand(d)), braucht: ["tagesberichte"], nenntSelbst: true,
    leser(x) {
      const LEITWERK = x.drole === "qm" ? { view: "tagesbericht_stand" } : LW, bisGestern = x.drole === "qm" ? "Gezählt sind die Arbeitstage bis gestern, wie auf « Tagesbericht · Stand »." : "";
      const q = x.q.tagesberichte, z = berichtZeit(x.f); if (!q || !Array.isArray(q.personen) || !q.gesamt) return nichtGelesen("Tagesberichte", "", LEITWERK);
      const eins = z.von === z.bis, g = q.gesamt, o = { ziel: LEITWERK, max: 20, ...(bisGestern ? { grenze: bisGestern } : {}) }, hd = g.heuteOffen || 0;
      if (z.von > x.heute) return satz(`${z.wort}: Diese Zeit kommt erst noch.`, [], o);
      const l = q.personen.filter((p) => p.offen > 0).sort((a, b) => b.offen - a.offen || txt(a.name).localeCompare(txt(b.name), "de")), quote = g.quote == null ? "" : `${zahl(Math.round(g.quote * 100))} %`;
      if (!g.offen) return satz(g.soll || g.erfasst ? `${z.wort}: Alle Tagesberichte sind geschrieben.` : `${z.wort}: Es ist kein Tagesbericht fällig.`, [], o);
      if (eins) return satz(`${z.wort}: Bei ${zahlWort(l.length, "Person", "Personen")} fehlt der Tagesbericht${z.von === x.heute ? " noch" : ""}.`, l.map((p) => ({ text: p.name, ziel: LEITWERK })), o);
      return satz(`${z.wort}: ${zahlWort(g.offen, "Tagesbericht fehlt", "Tagesberichte fehlen")}, bei ${zahlWort(l.length, "Person", "Personen")}.${hd && hd < g.offen ? ` ${g.offen - hd} davon ${g.offen - hd === 1 ? "ist" : "sind"} überfällig, ${hd} noch von heute.` : ""}${quote ? ` Erfassungsquote: ${quote}.` : ""}`,
        l.map((p) => ({ text: `${p.name}: ${zahlWort(p.offen, "Tag offen", "Tage offen")}${p.offeneTage.length ? `, zuletzt ${datum([...p.offeneTage].sort().pop())}` : ""}`, ziel: LEITWERK })), { ...o, grenze: bisGestern || "Gezählt sind Arbeitstage bis heute. Abwesenheit, Feiertag und Wochenende zählen nicht." });
    },
  },
  "koo-f23": {
    titel: "Vertretung der Funktionen", quelle: "Leitwerk (Vertretung)", ansicht: "todosall", darf: (d) => d === "chefin" || d === "master", braucht: ["vertretungsplan"], nenntSelbst: true,
    leser(x) {
      const q = x.q.vertretungsplan, z = vertretungZeit(x.f); if (!q || !Array.isArray(q.funktionen)) return nichtGelesen("Vertretung", "", LEITWERK);
      const o = { ziel: LEITWERK, max: 20 }, worte = klein(x.f.roh || x.f.text).split(/[^\p{L}]+/u).filter((w) => w.length > 3 && !LEER.has(w));
      const genannt = q.funktionen.filter((f) => worte.some((w) => klein(f.name).includes(w))), l = genannt.length ? genannt : q.funktionen, tage = q.tage.filter((d) => d >= z.von && d <= z.bis);
      if (!q.funktionen.length) return satz("Im Leitwerk ist noch keine Funktion eingetragen.", [], o); if (!tage.length) return satz(`${z.wort}: Das ist kein Arbeitstag, der Plan der Vertretung ist dafür leer.`, [], o);
      const zelle = (f, d) => f.zellen[d] || {}, offen = l.flatMap((f) => tage.filter((d) => d >= x.heute && zelle(f, d).art === "ungedeckt").map((d) => ({ f, d }))), fremd = l.flatMap((f) => tage.filter((d) => zelle(f, d).art === "vertreten").map((d) => ({ f, d, wer: zelle(f, d).wer })));
      const je = (reihe, wort) => einmal(reihe.map((e) => `${e.f.name}|${e.wer || ""}`)).map((k) => reihe.filter((e) => `${e.f.name}|${e.wer || ""}` === k)).map((g) => ({ text: `${g[0].f.name}: ${wort(g[0])}, ${g.length > 3 ? `${g.length} Tage, ab ${tagWort(g[0].d)}` : g.map((e) => tagWort(e.d)).join(" und ")}`, ziel: LEITWERK }));
      const zeilen = [...je(offen, () => "niemand"), ...je(fremd, (e) => `vertreten von ${e.wer || "ohne Namen"}`), ...(genannt.length ? genannt.flatMap((f) => { const wer = [...new Set(tage.filter((d) => zelle(f, d).art === "gehalten").map((d) => zelle(f, d).wer).filter(Boolean))]; return wer.length ? [{ text: `${f.name}: ${wer.join(", ")}`, ziel: LEITWERK }] : []; }) : [])];
      const was = genannt.length ? genannt.map((f) => f.name).join(", ") : "Jede Funktion";
      return satz(`${z.wort}: ${offen.length ? `${zahlWort(offen.length, "Tag ist", "Tage sind")} ungedeckt, bei ${zahlWort(new Set(offen.map((e) => e.f.name)).size, "Funktion", "Funktionen")}.` : `${was} ${genannt.length > 1 ? "sind" : "ist"} gedeckt.`}${fremd.length ? ` An ${zahlWort(new Set(fremd.map((e) => e.d)).size, "Tag", "Tagen")} vertritt jemand.` : ""}`, zeilen, { ...o, grenze: "Funktionen des Büros aus dem Leitwerk. Den Ersatz für eine Schicht frag mich mit Namen und Tag." });
    },
  },
  "koo-f24": {
    titel: "Laufende Abläufe", quelle: "Leitwerk (Entscheidungen & Abläufe)", ansicht: "todosall", darf: (d) => d === "chefin" || d === "master", braucht: ["netzAblaeufe"],
    leser(x) {
      const q = x.q.netzAblaeufe, o = { ziel: LEITWERK, max: 20 }, was = ablaufThema(x.f); if (!q) return nichtGelesen("Abläufe", "", LEITWERK);
      if (was === "selbst") { if (q.selbst == null && q.komm == null) return nichtGelesen("Was heute von selbst lief", "", LEITWERK);
        return satz(`Heute automatisch erledigt: ${zahl((q.selbst || 0) + (q.komm || 0))}.`, [...(q.selbst == null ? [] : [{ text: `Abläufe des Netzes: ${zahl(q.selbst)}`, ziel: LEITWERK }]), ...(q.komm == null ? [] : [{ text: `Kommunikation: ${zahl(q.komm)}`, ziel: LEITWERK }])], o); }
      if (was === "weitergaben") { const l = q.wartet, n = l.length + (q.kommWartet || 0); return satz(n ? `${zahlWort(n, "Weitergabe wartet", "Weitergaben warten")}.` : "Es wartet keine Weitergabe.", [...l.map((t) => ({ text: t, ziel: LEITWERK })), ...(q.kommWartet ? [{ text: `Auf dich: ${zahlWort(q.kommWartet, "Weitergabe", "Weitergaben")}`, ziel: LEITWERK }] : [])], o); }
      return satz(q.laufen.length ? `${zahlWort(q.laufen.length, "Ablauf läuft", "Abläufe laufen")} gerade.` : "Gerade läuft kein Ablauf.", q.laufen.map((k) => ({ text: `${k.name}${k.anlass ? ` (${k.anlass})` : ""}: ${k.fertig} von ${k.gesamt} Schritten fertig, jetzt ${k.schritt || "der nächste Schritt"} bei ${k.bei}`, ziel: LEITWERK })), o);
    },
  },
  "plan-f48": {
    titel: "Höchstens planbare Stunden", quelle: "Stammdaten (Planung nach Vertrag)", ansicht: "stamm", braucht: ["stammdaten"],
    leser() {
      if (!kontingentAn()) return satz("Die Planung nach Vertrag ist aus: Die App begrenzt die Wochenstunden nicht nach dem Vertrag.", [], { ziel: STAMM });
      const t = kontingentToleranz() ?? KONTINGENT_TOLERANZ_PROZENT, sperre = kontingentSperreAn(), b = BASIS[kontingentBasis()], bsp = Math.round(40 * (100 + t)) / 100;
      return satz(`Höchstens die Stunden des Vertrags${t ? ` plus ${zahl(t)} %` : ""}. ${sperre ? "Darüber sperrt die App die Einplanung, bis jemand sie für die Woche freigibt." : "Darüber warnt die App nur, sie sperrt nicht."}`,
        [{ text: `Beispiel: 40 Std. im Vertrag, geplant werden dürfen ${zahl(bsp, Number.isInteger(bsp) ? 0 : 1)} Std.`, ziel: STAMM }, ...(b ? [{ text: `Gezählt wird ${b}.`, ziel: STAMM }] : [])], { ziel: STAMM });
    },
  },
};
