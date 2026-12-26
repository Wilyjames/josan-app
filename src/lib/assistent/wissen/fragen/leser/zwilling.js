// JOSAN · DER ZWILLING, BEI WILY ERFRAGT (JUMEAU-2, 24.12.2026 ; ordre du Chef : Wily auf jeder Seite des Zwillings). PUR.
// zw-f1 was auf mein Ja wartet · zw-f2 was der Zwilling heute getan hat · zw-f3 was er von selbst tut · zw-f4 was hängt · zw-f5 bei wem der nächste Schritt liegt · zw-f6 was ich bei EINER Sache tun soll · zw-f7 was er heute Nacht allein tut.
// Die Zahlen sind die der Seiten « Mein digitaler Zwilling » und « Abläufe » (fragen-quellen/zwilling.js). Nicht gelesen : gesagt, nie eine Null. Der Lohn nennt keinen Namen und keinen Betrag.
import { satz, zahlWort, txt, liste, nichtGelesen, plusTage } from "../werkzeug.js"; import { zeitDer } from "./abfrage1224.js"; import { zeitLesen } from "../erkennen.js";

const MEIN = { view: "mein_zwilling" }, LEITUNG = { view: "tagesberichte_team" };
const summe = (l) => l.reduce((n, g) => n + (Number(g.anzahl) || 0), 0);
const meine = (A, status) => liste(A.gruppen).filter((g) => g.meins && g.status === status);
const ab = (A) => (A.mindestens ? "Mindestens " : "");
const uhrVon = (iso) => { const d = new Date(iso); return iso && !Number.isNaN(d.getTime()) ? d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(",", " um") + " Uhr" : ""; };
const gruppeText = (g) => `${txt(g.thema)}: ${g.anzahl}`;
const ohneAuftraege = (x, titel) => (x.q.zwAuftraege ? null : nichtGelesen(titel, "Die Aufträge des Zwillings konnten gerade nicht gelesen werden. Das heißt nicht, dass es keine gibt.", MEIN));
/** « Ansehen » : die Liste « Heute passiert » der Zwilling-Steuerung, mit « Rückgängig » an jeder Zeile. */
const HEUTE = { view: "zwilling_regler", anker: "zst.heute" };
const personenWort = (g) => (g.personen ? ` (${zahlWort(g.personen, "Person", "Personen")})` : "");
const uhrTag = (t) => `${t.slice(11)} Uhr am ${t.slice(8, 10)}.${t.slice(5, 7)}.`;
/** Wie es nach dem Schritt weitergeht, nur wo die Regel des Schritts es sagt (wirkung/verwVerwaltungDok.js : eine offene Anfrage wird nicht wiederholt). */
const NACHFASSEN = Object.freeze({ "vw.nachweisAblauf.dokumentAnfordern": "Solange die Anfrage offen ist, fragt er nicht doppelt." });
const name = (e) => [txt(e.name), txt(e.anlass)].filter(Boolean).join(", ");
const punkt = (t) => txt(t).replace(/[.\s]+$/, "");
/** Die Leitung öffnet den Schirm der ganzen Firma, die anderen ihre eigene Seite. */
const tuer = (A) => (A && A.ganz ? LEITUNG : MEIN);
const NUR_DEINE = "Du siehst hier nur die Abläufe, die bei dir liegen. Alle Abläufe der Firma sieht die Geschäftsführung.";
const ablZeile = (ABL) => (e) => ({ text: `${name(e)}: ${e.jetzt ? `Schritt ${e.schritt} von ${e.von}, ${punkt(e.jetzt)}, ` : ""}bei ${txt(e.wer) || "niemandem"}${e.beiMir ? " (du)" : ""}${liste(e.haengt)[0] ? `. ${punkt(e.haengt[0])}` : ""}${e.tag ? `, ${e.tag}` : ""}`, ziel: ABL });
const klein = (t) => txt(t).toLowerCase().replace(/[„“"»«‚‘']/g, "").replace(/[\s,.:;?!()]+/g, " ").trim();
/** Die Sache aus dem Satz : der längste Titel der Liste, der im Satz steht ; steht der Ort auch darin, geht sie vor. */
export function sacheAus(satzText, l) {
  const t = ` ${klein(satzText)} `, wert = (e) => { const was = [e.was, e.kurz].map(klein).filter((w) => w.length > 3 && t.includes(` ${w} `)).sort((a, b) => b.length - a.length)[0]; return was ? was.length + (klein(e.wo) && t.includes(klein(e.wo)) ? 1000 : 0) : 0; };
  const m = liste(l).map((e) => [e, wert(e)]).filter(([, w]) => w), best = Math.max(0, ...m.map(([, w]) => w));
  return m.filter(([, w]) => w === best).map(([e]) => e);
}

/** SMART-1 26.12 : ein anderer Tag als heute, eine Woche, ein Monat ; und was er vorgeschlagen hat. « gestern » bekam die Antwort von heute. */
function zwRueck(x, T, z, vorschlag) {
  const ziel = { ...MEIN, wort: "Ansehen" }, w = z.von === x.heute && z.bis === x.heute ? "Heute" : z.von === z.bis && z.von === plusTage(x.heute, -1) ? "Gestern" : txt(z.wort) ? `${{ tag: "Am", monat: "Im", woche: "In", quartal: "Im", jahr: "Im Jahr" }[z.art] || ""} ${z.wort}`.trim() : "In dieser Zeit", fuer = T.ganz ? "" : " für dich", l = liste(T.zeilen).filter((a) => a.tag >= z.von && a.tag <= z.bis), da = l.filter((a) => (vorschlag ? a.art === "vorschlag" : a.art === "allein" || a.art === "nachJa"));
  if (z.von > x.heute) return satz("Das liegt noch vor uns. Ich zeige dir, was der Zwilling schon getan hat.", [], { ziel });
  const m = new Map(); for (const a of da) { const g = m.get(a.thema) || { thema: a.thema, anzahl: 0, p: new Set() }; g.anzahl += 1; if (a.person) g.p.add(a.person); m.set(a.thema, g); }
  const S = [...m.values()].sort((a, b) => b.anzahl - a.anzahl || a.thema.localeCompare(b.thema, "de")).map((g) => ({ text: `${g.thema}: ${g.anzahl}${personenWort({ personen: g.p.size })}`, ziel: MEIN })), n = da.length, ja = da.filter((a) => a.art === "nachJa").length, zur = l.filter((a) => a.art === "zurueck").length, f = l.filter((a) => a.art === "fehler").length;
  const grenze = [!vorschlag && zur ? `${zahlWort(zur, "Schritt wurde", "Schritte wurden")} zurückgenommen.` : "", !vorschlag && f ? `${zahlWort(f, "Schritt hat", "Schritte haben")} nicht geklappt.` : "", T.gekuerzt ? "Die ältesten Aufträge sind nicht gelesen, es können mehr sein." : "", z.von < plusTage(x.heute, -61) ? "Ich lese die letzten zwei Monate." : "", T.ganz ? "Schritte der Lohnabrechnung zählen hier nicht mit." : ""].filter(Boolean).join(" ");
  return satz(vorschlag ? (n ? `${w} hat der Zwilling${fuer} ${zahlWort(n, "Schritt", "Schritte")} vorgeschlagen.` : `${w} hat der Zwilling${fuer} nichts vorgeschlagen.`) : n ? `${w} hat der Zwilling ${zahlWort(n, "Schritt", "Schritte")}${fuer} erledigt: ${ja === n ? (n === 1 ? "nach einem Ja" : "alle nach einem Ja") : ja ? `${n - ja} allein, ${ja} nach einem Ja` : n === 1 ? "allein" : "alle allein"}.` : `${w} hat der Zwilling${fuer} nichts erledigt.`, S, { ziel, max: 12, ...(grenze ? { grenze } : {}) });
}
/** Die eine Zeile unter der eigenen Liste eines Profils. Nicht gelesen : gesagt, nie « nichts ». */
export function zwillingZeile(id, q) {
  if (id === "zw-f1") {
    const A = q && q.zwAuftraege; if (!A) return "Was beim Zwilling auf dein Ja wartet, ist gerade nicht gelesen.";
    const n = summe(meine(A, "wartet_ja")); return n ? `Beim Zwilling ${n === 1 ? "wartet" : "warten"} ${ab(A).toLowerCase()}${zahlWort(n, "Sache", "Sachen")} auf dein Ja.` : "Beim Zwilling wartet nichts auf dein Ja.";
  }
  const A = q && q.zwAblaeufe; if (!A) return "Die laufenden Abläufe sind gerade nicht gelesen.";
  return A.haengt ? `Von den laufenden Abläufen ${A.haengt === 1 ? "hängt" : "hängen"} ${A.haengt}${A.ganz ? "" : " bei dir"}.` : `Von den laufenden Abläufen hängt ${A.ganz ? "keiner" : "bei dir keiner"}.`;
}
export const ZWILLING_QUELLE = Object.freeze({ "zw-f1": "zwAuftraege", "zw-f4": "zwAblaeufe" });

export const ZWILLING = {
  "zw-f1": {
    titel: "Was auf dein Ja wartet", quelle: "Aufträge des Zwillings und Auftragsbuch von Wily", ansicht: "assistent", braucht: ["zwAuftraege"], gern: ["smartAuftraege"],
    leser(x) {
      const nein = ohneAuftraege(x, "Was auf dein Ja wartet"); if (nein) return nein;
      const A = x.q.zwAuftraege, g = meine(A, "wartet_ja"), n = summe(g), v = summe(meine(A, "vorschlag")), buch = x.q.smartAuftraege && x.q.smartAuftraege.liste, eigene = liste(buch).filter((a) => a.stand === "offen");
      const zeilen = [...g.map((y) => ({ text: gruppeText(y), ziel: MEIN })), ...eigene.map((a) => ({ text: `Dein Auftrag an Wily: ${txt(a.titel)}` }))];
      const grenze = [v ? `Dazu ${v === 1 ? "kommt 1 Vorschlag" : `kommen ${v} Vorschläge`} des Zwillings, die du ansehen kannst.` : "", Array.isArray(buch) ? "" : "Deine eigenen Aufträge an Wily sind gerade nicht gelesen.", n ? "Dein Ja gibst du auf „Mein digitaler Zwilling“ unter „Vorschläge“." : ""].filter(Boolean).join(" ");
      const kopf = n + eigene.length ? `${ab(A)}${zahlWort(n + eigene.length, "Sache wartet", "Sachen warten")} auf dein Ja.` : "Auf dein Ja wartet gerade nichts.";
      return satz(kopf, zeilen, { ziel: MEIN, max: 8, ...(grenze ? { grenze } : {}) });
    },
  },
  "zw-f2": {
    titel: "Was der Zwilling getan hat", quelle: "Aufträge des Zwillings", ansicht: "assistent", braucht: ["zwTag"],
    leser(x) {
      const T = x.q.zwTag; if (!T) return nichtGelesen("Was der Zwilling heute getan hat", "Was heute erledigt wurde, konnte gerade nicht gelesen werden.", MEIN);
      { const t = klein(x.f && (x.f.roh || x.f.text)), vor = /(?:^| )vor(?:geschlagen|schläge|schlägt)(?= |$)/u.test(t), Z = x.f && x.f.zeit && x.f.zeit.genannt ? x.f.zeit : zeitLesen(txt(x.f && (x.f.roh || x.f.text)), x.jetzt || new Date(`${x.heute}T12:00:00Z`)), z = Z && Z.genannt ? zeitDer({ ...x, f: { ...x.f, zeit: Z } }, "tag") : { von: x.heute, bis: x.heute }; if (Array.isArray(T.zeilen) && (vor || z.von !== x.heute || z.bis !== x.heute)) return zwRueck(x, T, z.bis > x.heute && z.von <= x.heute ? { ...z, bis: x.heute } : z, vor); }
      const h = T.heute, ziel = T.ganz ? HEUTE : MEIN, ansehen = { ...ziel, wort: "Ansehen" }, fuer = T.ganz ? "" : " für dich", nachJa = h.nachJa ? `${h.allein} allein, ${h.nachJa} nach einem Ja` : "alle allein";
      const grenze = [h.zurueck ? `${zahlWort(h.zurueck, "Schritt wurde", "Schritte wurden")} zurückgenommen.` : "", h.fehler ? `${zahlWort(h.fehler, "Schritt hat", "Schritte haben")} nicht geklappt.` : "", T.gekuerzt ? "Die ältesten Aufträge sind nicht gelesen, es können mehr sein." : "", T.ganz ? "Schritte der Lohnabrechnung zählen hier nicht mit." : ""].filter(Boolean).join(" ");
      return satz(h.zahl ? `Heute hat der Zwilling ${zahlWort(h.zahl, "Schritt", "Schritte")}${fuer} erledigt${h.zahl > 1 || h.nachJa ? `: ${h.zahl === 1 ? "nach einem Ja" : nachJa}` : ""}.` : `Heute hat der Zwilling${fuer} noch nichts erledigt.`,
        h.sorten.map((g) => ({ text: `${g.thema}: ${g.anzahl}${personenWort(g)}`, ziel })), { ziel: ansehen, max: 12, ...(grenze ? { grenze } : {}) });
    },
  },
  "zw-f7": {
    titel: "Was der Zwilling heute Nacht allein tut", quelle: "Aufträge des Zwillings", ansicht: "assistent", braucht: ["zwTag"],
    leser(x) {
      const T = x.q.zwTag; if (!T) return nichtGelesen("Was der Zwilling heute Nacht tut", "Was für heute Nacht angekündigt ist, konnte gerade nicht gelesen werden.", MEIN);
      const n = T.nacht, halt = n.angehalten == null ? "Ob ein Bereich angehalten ist, ist nicht gelesen." : n.angehalten ? `${zahlWort(n.angehalten, "Schritt ist", "Schritte sind")} angehalten und ${n.angehalten === 1 ? "läuft" : "laufen"} nicht.` : "";
      const grenze = [n.zahl ? `Gezählt ist, was bis ${n.bis} Uhr von selbst läuft.` : "", halt, T.gekuerzt ? "Die ältesten Aufträge sind nicht gelesen, es können mehr sein." : ""].filter(Boolean).join(" ");
      return { ...satz(n.zahl ? `Heute Nacht macht der Zwilling ${zahlWort(n.zahl, "Schritt", "Schritte")} allein${n.personen ? `, bei ${zahlWort(n.personen, "Person", "Personen")}` : ""}.` : "Heute Nacht macht der Zwilling nichts allein.",
        n.sorten.map((g) => ({ text: `${g.thema}: ${g.anzahl}${personenWort(g)}${g.ab ? `, ab ${uhrTag(g.ab)}` : ", als Nächstes"}${NACHFASSEN[g.geste] ? `${g.ab ? "" : "."} ${NACHFASSEN[g.geste]}` : ""}`, ziel: MEIN, ...(g.ids.length ? { tun: { text: "Stoppen", frage: `Stoppe „${g.thema}“ vom Zwilling heute Nacht`, sofort: true } } : {}) })), { ziel: { ...MEIN, wort: "Ansehen" }, max: 12, ...(grenze ? { grenze } : {}) }),
        ...(n.sorten.filter((g) => g.ids.length).length > 1 ? { nachfrage: { frage: "Soll davon heute Nacht nichts laufen?", text: "Alles davon stoppen", satz: "Stoppe, was der Zwilling heute Nacht allein macht", sofort: true } } : {}) };
    },
  },
  "zw-f3": {
    titel: "Was der Zwilling von selbst tut", quelle: "Aufträge des Zwillings", ansicht: "assistent", braucht: ["zwAuftraege"],
    leser(x) {
      const nein = ohneAuftraege(x, "Was der Zwilling von selbst tut"); if (nein) return nein;
      const A = x.q.zwAuftraege, g = [...meine(A, "einspruch_frist"), ...meine(A, "faellig")], n = summe(g), ja = summe(meine(A, "wartet_ja")), G = A.getan, z = G ? liste(G.zeilen).length : null;
      const grenze = [ja ? `${zahlWort(ja, "Sache wartet", "Sachen warten")} auf dein Ja: Das tut er nicht von selbst.` : "", z ? `Heute hat er schon ${zahlWort(z, "Schritt", "Schritte")} für dich getan.` : ""].filter(Boolean).join(" ");
      return satz(n ? `${ab(A)}${zahlWort(n, "Schritt läuft", "Schritte laufen")} von selbst, wenn du nichts sagst.` : "Gerade tut der Zwilling für dich nichts von selbst.", g.map((y) => ({ text: `${gruppeText(y)}${uhrVon(y.bis) ? `, frühestens am ${uhrVon(y.bis)}` : ""}`, ziel: MEIN })), { ziel: MEIN, max: 8, ...(grenze ? { grenze } : {}) });
    },
  },
  "zw-f4": {
    titel: "Abläufe, die hängen", quelle: "Laufende Abläufe", ansicht: "assistent", braucht: ["zwAblaeufe"],
    leser(x) {
      const A = x.q.zwAblaeufe; if (!A) return nichtGelesen("Abläufe", "Die laufenden Abläufe konnten gerade nicht gelesen werden.", MEIN);
      const ABL = tuer(A); if (!A.zahl) return satz(A.ganz ? "Gerade läuft kein Ablauf." : "Bei dir liegt gerade kein Ablauf.", [], { ziel: ABL, ...(A.ganz ? {} : { grenze: NUR_DEINE }) });
      const l = liste(A.eintraege).filter((e) => e.zustand !== "gruen");
      const eins = A.zahl === 1, kopf = !A.haengt ? (eins ? "Der eine Ablauf läuft gut." : `Alle ${A.zahl} Abläufe laufen gut.`) : A.ganz ? `${A.haengt} von ${zahlWort(A.zahl, "Ablauf", "Abläufen")} ${A.haengt === 1 ? "hängt" : "hängen"}.` : `${zahlWort(A.haengt, "Ablauf hängt", "Abläufe hängen")} bei dir.`;
      return satz(kopf, l.map(ablZeile(ABL)), { ziel: ABL, max: 6, ...(!A.ganz ? { grenze: NUR_DEINE } : A.beiMir ? { grenze: `${zahlWort(A.beiMir, "Ablauf liegt", "Abläufe liegen")} bei dir.` } : {}) });
    },
  },
  "zw-f5": {
    titel: "Bei wem der nächste Schritt liegt", quelle: "Laufende Abläufe", ansicht: "assistent", braucht: ["zwAblaeufe"],
    leser(x) {
      const A = x.q.zwAblaeufe; if (!A) return nichtGelesen("Abläufe", "Die laufenden Abläufe konnten gerade nicht gelesen werden.", MEIN);
      const ABL = tuer(A); if (!A.zahl) return satz(A.ganz ? "Gerade läuft kein Ablauf." : "Bei dir liegt gerade kein Ablauf.", [], { ziel: ABL, ...(A.ganz ? {} : { grenze: NUR_DEINE }) });
      const mir = liste(A.eintraege).filter((e) => e.beiMir);
      if (!A.ganz) return satz(`Bei dir liegt der nächste Schritt in ${zahlWort(A.beiMir, "Ablauf", "Abläufen")}.`, mir.map(ablZeile(ABL)), { ziel: ABL, max: 6, grenze: NUR_DEINE });
      const je = new Map(); for (const e of liste(A.eintraege)) { const w = txt(e.wer) || "Niemand zugeteilt"; je.set(w, (je.get(w) || 0) + 1); }
      const wer = [...je].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de")).map(([w, n]) => ({ text: `${w}: ${zahlWort(n, "Ablauf", "Abläufe")}`, ziel: ABL }));
      return satz(A.beiMir ? `Bei dir liegt der nächste Schritt in ${zahlWort(A.beiMir, "Ablauf", "Abläufen")} von ${A.zahl}.` : `Bei dir liegt kein Schritt. ${A.zahl === 1 ? "1 Ablauf läuft" : `${A.zahl} Abläufe laufen`} bei anderen.`, [...mir.slice(0, 4).map(ablZeile(ABL)), ...wer], { ziel: ABL, max: 10 });
    },
  },
  "zw-f6": {
    titel: "Was bei dieser Sache zu tun ist", quelle: "Liste von „Mein digitaler Zwilling“", ansicht: "assistent", braucht: ["zwListe"], nenntSelbst: true,
    leser(x) {
      const l = x.q.zwListe; if (!Array.isArray(l)) return nichtGelesen("Diese Sache", "Die Liste deines Zwillings konnte gerade nicht gelesen werden.", MEIN);
      const da = sacheAus(txt(x.f.roh) || txt(x.f.text), l), e = da[0];
      if (!e) return satz("Diese Sache steht gerade nicht mehr in deiner Liste.", [], { ziel: MEIN, grenze: "Vielleicht ist sie schon erledigt. Was offen ist, zeigt „Mein digitaler Zwilling“." });
      const mal = da.length > 1 ? `Das steht ${da.length} Mal in deiner Liste. Zuerst: ` : "", titel = `${punkt(e.was)}${e.wo && !e.was.includes(e.wo) ? `, ${e.wo}` : ""}`;
      return satz(`${mal}${titel}.`, [e.geste ? { text: `Zu tun: ${punkt(e.geste)}`, ...(e.ziel ? { ziel: e.ziel } : {}) } : null, e.wann ? { text: `Wann: ${punkt(e.wann)}` } : null, e.folge ? { text: `Sonst: ${punkt(e.folge)}` } : null, e.warumDu ? { text: `Warum du: ${punkt(e.warumDu)}` } : null,
        ...da.slice(1, 5).map((y) => ({ text: `Auch: ${punkt(y.was)}${y.wo ? `, ${y.wo}` : ""}${y.wann ? `, ${punkt(y.wann)}` : ""}`, ...(y.ziel ? { ziel: y.ziel } : {}) }))].filter(Boolean), { ziel: e.ziel || MEIN, max: 9, ...(e.meins ? {} : { grenze: "Das liegt nicht bei dir, du siehst es nur mit." }) });
    },
  },
};
