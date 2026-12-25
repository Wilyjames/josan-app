// JOSAN · Zwanzig weitere Fragen für das LN-MANAGEMENT (S1-FRAGEN, 24.12.2026). Jeder Tag, jeder Stand kommt aus derselben Liste wie der Schirm (ln.js#tage) : dieselbe Zahl, dasselbe Wort. PUR.
import { satz, zahlWort, zeitraum, wochenIn, inZeit, datum, tagWort, plusTage, tagVon, txt, zahl } from "../werkzeug.js";
import { gleicherName } from "../../../../format.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { tage, auchImProjekt } from "./ln.js"; import { seineTage } from "./frei.js";

const LNZ = { view: "ln" }, QUELLE = "Wochenplan und LN-Management", JE_TAG = "Gezählt je Tag im geladenen Plan.";
const ORT = (x) => (x.f.baustelle ? ` für ${x.f.baustelle}` : "");
const seit = (x, iso) => Math.max(0, Math.round((Date.parse(x.heute) - Date.parse(iso)) / 864e5)), tagen = (n) => (n ? `seit ${zahlWort(n, "Tag", "Tagen")}` : "seit heute");
const inZ = (x, sonst) => { const z = x.f.zeit.genannt || sonst ? zeitraum(x.f, sonst || "woche") : null; return { z, l: z ? tage(x, wochenIn(x, z)).filter((e) => inZeit(e.iso, z)) : tage(x, x.weeks) }; };
/** « Ist der November für A-9004 abgerechnet? » : das Gegenteil von « bereit für die Rechnung ». Gezählt sind die Tage, an denen die Rechnung abgehakt ist. */
const schonBerechnet = (x) => { const t = txt(x.f.roh || x.f.text).toLowerCase(); return /\babgerechnet\b|\bin rechnung gestellt\b/.test(t) && !/\bnicht\b|\bwerden\b|\bkann\b|\bkönnen\b|\bohne\b/.test(t); };
function berechnet(x) {
  const { z, l } = inZ(x), wo = [z ? z.wort : "Im geladenen Plan", x.f.baustelle, x.f.auftrag].filter(Boolean).join(", "), da = l.filter((e) => e.iso <= x.heute), R = da.filter((e) => e.reFlag), O = da.filter((e) => !e.reFlag);
  if (!da.length) return satz(`${wo}: Es ist kein Tag geplant, der einen Leistungsnachweis braucht.`, [], { ziel: LNZ });
  const kopf = !R.length ? `Nein. ${wo}: Bei ${da.length === 1 ? "dem einen Tag ist die Rechnung nicht" : `keinem der ${da.length} Tage ist die Rechnung`} abgehakt.` : !O.length ? `Ja. ${wo}: Bei ${da.length === 1 ? "dem einen Tag" : `allen ${da.length} Tagen`} ist die Rechnung abgehakt.` : `Zum Teil. ${wo}: Bei ${R.length} von ${da.length} Tagen ist die Rechnung abgehakt.`;
  const Z = [...je(da, (e) => e.title)].map(([ort, s]) => ({ text: `${ort}: ${s.filter((e) => e.reFlag).length} von ${zahlWort(s.length, "Tag", "Tagen")} abgerechnet`, ziel: LNZ }));
  return satz(kopf, Z, { ziel: LNZ, max: 20, grenze: "Gezählt ist jeder Tag, der einen Leistungsnachweis braucht und an dem die Rechnung im LN-Management abgehakt ist." });
}
const je = (l, von) => { const m = new Map(); for (const e of l) { const k = von(e); if (!m.has(k)) m.set(k, []); m.get(k).push(e); } return m; };

export const MEHR_LN = {
  "ln-f9": auchImProjekt({   // « abgeleitet » : fertig vorbereitet, der Kunde muss noch unterschreiben ; abgelehnt mit dem Grund « Unterschrift fehlt » : derselbe Mangel
    titel: "Unterschrift des Kunden", quelle: QUELLE, ansicht: "ln", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const { z, l } = inZ(x), wo = `${z ? `${z.wort}` : "Im geladenen Plan"}${ORT(x)}`;
      if (/^da\b/.test(txt(x.f.text))) {
        const u = l.filter((e) => e.lnStatus === "unterschrieben"), a = l.filter((e) => e.lnStatus === "akzeptiert").length;
        return satz(`${wo}: ${u.length ? `${zahlWort(u.length, "Leistungsnachweis ist", "Leistungsnachweise sind")} unterschrieben und noch zu prüfen` : "Kein unterschriebener Leistungsnachweis wartet auf die Prüfung"}${a ? `, ${zahlWort(a, "ist", "sind")} schon angenommen` : ""}.`, u.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}`, ziel: LNZ })), { ziel: LNZ, max: 20, grenze: `${JE_TAG} Bei einem Scan sieht erst die Prüfung, ob unterschrieben ist.` });
      }
      const f = l.filter((e) => e.iso <= x.heute && (e.lnStatus === "abgeleitet" || (e.lnStatus === "abgelehnt" && /unterschrift/i.test(`${e.grundId || ""} ${e.motiv || ""}`))));
      if (!f.length) return satz(`${wo}: Bei keinem Leistungsnachweis ist eine fehlende Unterschrift des Kunden vermerkt.`, [], { ziel: LNZ, grenze: "Ein Nachweis, der noch gar nicht da ist, zählt hier nicht." });
      return satz(`${wo}: ${zahlWort(f.length, "Leistungsnachweis wartet", "Leistungsnachweise warten")} auf die Unterschrift des Kunden. Am längsten ${f[0].title}, ${tagen(seit(x, f[0].iso))}.`,
        f.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}${e.lnStatus === "abgelehnt" ? ", ohne Unterschrift abgelehnt" : ", liegt zur Unterschrift bereit"}${txt(e.kunde) ? `, Kunde: ${txt(e.kunde)}` : ""}`, ziel: LNZ })), { ziel: LNZ, max: 20, grenze: "Gezählt vom Tag der Schicht an." });
    },
  }),
  "ln-f10": {
    titel: "Leistungsnachweise je Person", quelle: QUELLE, ansicht: "ln", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const { z, l } = inZ(x), wo = z ? z.wort : "Im geladenen Plan", P = x.f.person;
      if (P) {
        const s = l.filter((e) => gleicherName(e.sakra, P) && e.iso <= x.heute), fehlt = s.filter((e) => e.lnStand === "fehlt"), kommt = s.filter((e) => e.lnStand === "kommt").length, da = s.length - fehlt.length - kommt;
        const mit = s.length ? [] : l.filter((e) => e.iso <= x.heute).filter(seineTage(x, z)), offen = mit.filter((e) => e.lnStand === "fehlt");   // Z0 25.12 : er gibt sie nicht selbst ab, aber seine Schichten brauchen welche
        if (mit.length) return satz(`${wo}: ${P} gibt selbst keinen Leistungsnachweis ab. Für ${mit.length === 1 ? "seine Schicht" : `die ${mit.length} Schichten`} ${offen.length ? `${offen.length === 1 ? "fehlt 1 Nachweis" : `fehlen ${offen.length} Nachweise`}` : "fehlt keiner"}.`, offen.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}${e.lnStatus === "abgelehnt" ? ", abgelehnt" : ""}${txt(e.sakra) ? `, zuständig: ${txt(e.sakra)}` : ""}`, ziel: LNZ })), { ziel: LNZ, max: 20, grenze: "Den Nachweis gibt die Person ab, die im Plan als Sicherungsaufsicht oder BÜP steht." });
        if (!s.length) return satz(`${wo}: ${P} musste keinen Leistungsnachweis abgeben.`, [], { ziel: LNZ, grenze: "Den Nachweis gibt die Person ab, die im Plan als Sicherungsaufsicht oder BÜP steht." });
        return satz(`${wo}: ${fehlt.length ? `Von ${P} ${fehlt.length === 1 ? "fehlt 1 Leistungsnachweis" : `fehlen ${fehlt.length} Leistungsnachweise`}, ${zahlWort(da, "ist", "sind")} da` : `${P} hat alles abgegeben, ${zahlWort(da, "Leistungsnachweis", "Leistungsnachweise")}`}.`,
          fehlt.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}${e.lnStatus === "abgelehnt" ? ", abgelehnt" : ""}`, ziel: LNZ })), { ziel: LNZ, max: 20, grenze: `${JE_TAG}${kommt ? " Die Schicht von heute zählt noch nicht." : ""}` });
      }
      if (/^dauer\b/.test(txt(x.f.text))) {   // vom Tag der Schicht bis zum Eingang ; ohne Eingangszeit zählt der Nachweis nicht
        const G = [...je(l.filter((e) => e.rec && !e.gedecktVon && e.sakra && tagVon(e.rec.ts)), (e) => e.sakra)].map(([n, s]) => ({ n, a: s.length, d: s.reduce((k, e) => k + Math.max(0, Math.round((Date.parse(tagVon(e.rec.ts)) - Date.parse(e.iso)) / 864e5)), 0) / s.length })).sort((a, b) => b.d - a.d || a.n.localeCompare(b.n));
        const d = (g) => (g.d < 0.05 ? "am selben Tag" : `im Schnitt ${zahl(g.d, Number.isInteger(g.d) ? 0 : 1)} ${g.d === 1 ? "Tag" : "Tage"} nach der Schicht`);
        if (!G.length) return satz(`${wo}: Zu keinem Leistungsnachweis ist der Tag des Eingangs bekannt.`, [], { ziel: LNZ });
        return satz(G[0].d < 0.05 ? `${wo}: Niemand gibt zu spät ab, alle Leistungsnachweise kamen am Tag der Schicht.` : `${wo}: Am längsten dauert es bei ${G[0].n}, ${d(G[0])}.`, G.map((g) => ({ text: `${g.n}: ${d(g)}, ${zahlWort(g.a, "Leistungsnachweis", "Leistungsnachweise")}`, ziel: LNZ })), { ziel: LNZ, max: 20, grenze: "Gezählt sind nur die Nachweise, die da sind. Was fehlt, sage ich dir mit „Wer schuldet mir noch einen LN?“." });
      }
      const F = l.filter((e) => e.lnStand === "fehlt"), G = [...je(F, (e) => txt(e.sakra) || "")].sort((a, b) => !a[0] - !b[0] || b[1].length - a[1].length || a[0].localeCompare(b[0])), n = G.filter(([k]) => k).length;
      if (!F.length) return satz(`${wo}: Es fehlt kein Leistungsnachweis.`, [], { ziel: LNZ });
      return satz(`${wo}: ${zahlWort(F.length, "Leistungsnachweis fehlt", "Leistungsnachweise fehlen")}${n ? ` von ${zahlWort(n, "Person", "Personen")}` : ", bei keinem steht ein Verantwortlicher im Plan"}.`, G.map(([k, s]) => ({ text: `${k || "Ohne Verantwortlichen im Plan"}: ${s.length}, der älteste vom ${datum(s[0].iso)} (${s[0].title})`, ziel: LNZ })), { ziel: LNZ, max: 20, grenze: JE_TAG });
    },
  },
  "ln-f11": auchImProjekt({
    titel: "Alle Leistungsnachweise eines Zeitraums", quelle: QUELLE, ansicht: "ln", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const { z, l } = inZ(x, "monat"), n = (f) => l.filter(f).length;
      if (!l.length) return satz(`${z.wort}${ORT(x)}: Es ist kein Tag geplant, der einen Leistungsnachweis braucht.`, [], { ziel: LNZ });
      const ab = n((e) => e.lnStand === "fehlt" && e.lnStatus === "abgelehnt"), Z = [["angenommen", n((e) => e.lnStatus === "akzeptiert")], ["da, noch zu prüfen", n((e) => ["eingereicht", "unterschrieben"].includes(e.lnStatus))], ["zur Unterschrift beim Kunden", n((e) => e.lnStatus === "abgeleitet" && !e.lnStand)], ["fehlen", n((e) => e.lnStand === "fehlt")], ["kommen noch, die Schicht ist nicht fertig", n((e) => e.lnStand === "kommt")]].filter((k) => k[1]);
      const erste = x.weeks.map((w) => isoDay(dayDate(w.monday, 0))).filter(Boolean).sort()[0];
      return satz(`${z.wort}${ORT(x)}: ${zahlWort(l.length, "Tag braucht", "Tage brauchen")} einen Leistungsnachweis, ${n((e) => e.lnStatus === "akzeptiert")} davon ${n((e) => e.lnStatus === "akzeptiert") === 1 ? "ist" : "sind"} angenommen.`, Z.map(([w, k]) => ({ text: `${k} ${k === 1 && w === "fehlen" ? "fehlt" : k === 1 ? w.replace("kommen", "kommt") : w}${w === "fehlen" && ab ? ` (${ab} abgelehnt)` : ""}`, ziel: LNZ })),
        { ziel: LNZ, grenze: erste && erste > z.von ? `Der geladene Plan beginnt am ${datum(erste)}, davor ist nichts gezählt.` : JE_TAG });
    },
  }),
  "ln-f12": {   // die Regel der Glocke « abrechenbar » (ln/abrechenbarGlocke.js) : angenommen, und die Rechnung ist für den Tag noch nicht abgehakt
    titel: "Bereit für die Rechnung", quelle: QUELLE, ansicht: "ln", braucht: ["plan", "lnMagazin"],
    leser(x) {
      if (schonBerechnet(x)) return berechnet(x);
      const { z, l } = inZ(x), wo = `${z ? `${z.wort}` : "Im geladenen Plan"}`, montag = (iso) => plusTage(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
      const G = [...je(l, (e) => `${e.title}|${montag(e.iso)}`).values()].map((s) => ({ ort: s[0].title, von: montag(s[0].iso), gut: s.filter((e) => e.lnStatus === "akzeptiert" && e.needsRe).length, offen: s.filter((e) => e.lnStatus !== "akzeptiert").length })).filter((g) => g.gut);
      const fertig = G.filter((g) => !g.offen), halb = G.filter((g) => g.offen), zeile = (g) => ({ text: `${g.ort}, Woche ab ${datum(g.von)}: ${zahlWort(g.gut, "Tag", "Tage")} angenommen${g.offen ? `, ${zahlWort(g.offen, "Tag ist", "Tage sind")} noch offen` : ""}`, ziel: LNZ });
      const nochOhne = l.filter((e) => e.lnStatus !== "akzeptiert" && e.iso <= x.heute);   // S2 25.12 : « Was fehlt für die Rechnung von …? » nennt die Tage
      if (x.f.baustelle && !G.length && nochOhne.length) return satz(`Für die Rechnung von ${x.f.baustelle} ${nochOhne.length === 1 ? "fehlt noch 1 angenommener Leistungsnachweis" : `fehlen noch ${nochOhne.length} angenommene Leistungsnachweise`}.`, nochOhne.slice(-12).map((e) => ({ text: `${tagWort(e.iso)}: ${{ abgelehnt: "abgelehnt", eingereicht: "da, noch zu prüfen", unterschrieben: "da, noch zu prüfen", abgeleitet: "zur Unterschrift beim Kunden" }[e.lnStatus] || "fehlt"}`, ziel: LNZ })), { ziel: LNZ, max: 12 });
      const kopf = x.f.baustelle ? (fertig.length ? `Ja, für ${x.f.baustelle} ${fertig.length === 1 ? "ist 1 Woche" : `sind ${fertig.length} Wochen`} bereit für die Rechnung.${halb.length ? ` In ${zahlWort(halb.length, "Woche", "Wochen")} ${halb.reduce((n, g) => n + g.offen, 0) === 1 ? "fehlt" : "fehlen"} noch ${zahlWort(halb.reduce((n, g) => n + g.offen, 0), "angenommener Leistungsnachweis", "angenommene Leistungsnachweise")}.` : ""}` : halb.length ? `Noch nicht ganz: Für ${x.f.baustelle} fehlen noch ${zahlWort(halb.reduce((n, g) => n + g.offen, 0), "angenommener Leistungsnachweis", "angenommene Leistungsnachweise")}.` : `Nein, für ${x.f.baustelle} wartet kein angenommener Leistungsnachweis auf eine Rechnung.`)
        : fertig.length ? `${wo}: ${zahlWort(fertig.length, "Woche einer Baustelle ist", "Wochen von Baustellen sind")} bereit für die Rechnung, alle Leistungsnachweise sind angenommen.` : halb.length ? `${wo}: Keine Woche ist ganz bereit, bei ${halb.length} fehlen noch angenommene Leistungsnachweise.` : `${wo}: Kein angenommener Leistungsnachweis wartet auf eine Rechnung.`;
      const jeOrt = fertig.length > 12 ? [...je(fertig, (g) => g.ort)].map(([ort, s]) => ({ text: `${ort}: ${zahlWort(s.length, "Woche", "Wochen")}, zuletzt die ab ${datum(s.map((g) => g.von).sort().at(-1))}`, ziel: LNZ })) : null;   // eine lange Liste sagt weniger als eine Zeile je Baustelle
      return satz(kopf, jeOrt ? [...jeOrt, ...halb.slice(-6).map(zeile)] : [...fertig, ...halb].map(zeile), { ziel: LNZ, max: 20, grenze: "Bereit heißt: angenommen, und die Rechnung ist für den Tag noch nicht abgehakt. Schreiben tut sie ein Mensch." });
    },
  },
  "ln-f13": {
    titel: "Ohne A-Nummer", quelle: "Wochenplan (A-Nummer je Tag)", ansicht: "ln", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const { z, l } = inZ(x), wo = z ? z.wort : "Im geladenen Plan", o = l.filter((e) => !txt(e.anr)), G = [...je(o, (e) => e.title)].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
      if (!o.length) return satz(`${wo}: Jeder Tag, der einen Leistungsnachweis braucht, hat eine A-Nummer.`, [], { ziel: LNZ });
      return satz(`${wo}: Bei ${zahlWort(o.length, "Tag", "Tagen")} fehlt die A-Nummer, auf ${zahlWort(G.length, "Baustelle", "Baustellen")}.`, G.map(([k, s]) => ({ text: `${k}: ${zahlWort(s.length, "Tag", "Tage")}, ab ${datum(s[0].iso)}`, ziel: { view: "plan" } })), { ziel: LNZ, max: 20, grenze: "Die A-Nummer steht im Wochenplan am Tag der Baustelle." });
    },
  },
};
