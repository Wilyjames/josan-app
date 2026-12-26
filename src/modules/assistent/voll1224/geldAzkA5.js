// JOSAN HANDELN 17 (A5, 24.12.2026) — das Arbeitszeitkonto : der Monatsentscheid des Lohn-Monats als Auftrag.
// « Zahl Max Muster die Überstunden aus », « Trag die Überstunden von Max Muster vor », « Gleiche das Minus von Max Muster aus dem Konto aus ».
// Dieselbe Tür wie der Bildschirm (azkEinstellungenRepository.entscheiden), dieselben Zeilen (lohnKetteLesen → D.azk) ; nichts geht ohne « Ja ».
import { txt, nein, stand } from "../handelnBueroHilfe.js";
import { jeder } from "./alleJe1226.js"; import { eine, monatText, wer } from "./geldHilfe.js";
import { monatDesSatzes, lesenMonat } from "./geldMonat.js";

export const AZK_TUER = Object.freeze({ ENTSCHEID: "azkMonatsentscheid" });
const NICHT = "Der Lohn-Monat ist nicht gelesen. Es wird nichts geändert.";
const KONTO = "(?:überstunden|plusstunden|mehrstunden|arbeitszeitkonto|azk|stundenkonto|zeitkonto)";
const std = (x) => `${(Math.round((+x || 0) * 100) / 100).toLocaleString("de-DE")} Std.`;
const monatPlus = (m, n) => { const [j, mo] = String(m).split("-").map(Number), d = new Date(Date.UTC(j, mo - 1 + n, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
const lesen = (o, monat) => (o.lesen.lohnMonat || lesenMonat)(monat, o.kontext.drole);
const wertVon = (ent) => (ent && ent.wert !== undefined && ent.wert !== null ? ent.wert : null);
/** « 10 Überstunden », « 7,5 Stunden » : ein Teil. `null` : alles. */
const teilIm = (satz) => { const m = /(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:std\.?|stunden|h|überstunden|plusstunden|mehrstunden)(?![\p{L}])/iu.exec(txt(satz)); return m ? Math.round(Number(m[1].replace(",", ".")) * 100) / 100 : null; };

/** Die Zeile der Person im Monatsentscheid, oder warum es nicht geht. */
async function zeileVon(o, bsp) {
  const p = eine(o.satz, o, { muss: `Für wen? ${bsp}` }); if (p.halt) return p;
  const D = await lesen(o, monatDesSatzes(o.satz, o.jetzt)); if (!D || D.darf === false) return { halt: "Das gehört nicht zu deinem Bereich." }; const zeilen = D.monat ? [["Monat", monatText(D.monat)], ["Person", p.person.name]] : [];
  if (D.planFehlt || D.planFrueher) return { zeilen, halt: `Nicht gelesen: ${D.planFehlt || D.planFrueher}. Es wird nichts geändert.` }; if (!D.jePerson) return { zeilen, halt: "Das kann nur, wer die Beträge je Person sieht." };
  if (!Array.isArray(D.azk)) return { zeilen, halt: NICHT };
  const ab = D.abschluss && D.abschluss[D.monat]; if (ab && ab.status === "geschlossen") return { zeilen, halt: `${monatText(D.monat)} ist abgeschlossen, der Entscheid ist eingefroren. Das geht: Öffne den Monat ${monatText(D.monat)} wieder` };
  const z = D.azk.find((x) => x && String(x.maId) === String(p.person.maId)); if (z) zeilen.push(["Konto vorher", std(z.saldoVor)]);
  if (!z) return { zeilen, halt: `${p.person.name} hat im ${monatText(D.monat)} keine Mehr- oder Minusstunden aus Schichten, über die zu entscheiden ist. Von Hand gebuchte Stunden bleiben auf dem Konto stehen.` };
  return { z, D, p: p.person, zeilen };
}
const schritt = (o, A, monat, feld, wert, vorher, text) => ({ porte: AZK_TUER.ENTSCHEID, args: { maId: String(A.z.maId), name: A.p.name, monat, feld, wert, vorher, ...wer(o) }, text });

// ---- 1. auszahlen · 2. vortragen : der Aufbau ------------------------------------------------
const BSP_AUS = "Zum Beispiel: Zahl Max Muster die Überstunden aus"; const BSP_VOR = "Zum Beispiel: Trag die Überstunden von Max Muster vor";
async function aufbauLesen(o, wahl) {
  const A = await zeileVon(o, wahl === "auszahlen" ? BSP_AUS : BSP_VOR); if (!A.z) return A; const { z, D, zeilen } = A, vor = monatPlus(D.monat, -1), folge = monatPlus(D.monat, 1), halb = wahl === "auszahlen" && /(?:^|\s)(?:hälfte|halb\p{L}*)(?=\s|$)/iu.test(o.satz);
  // ① der einbehaltene Aufbau des Vormonats, der in DIESEM Monat fließt ; sonst ② der Aufbau dieses Monats, der im Folgemonat fließt
  const jetzt = z.vormonatVerfuegbar > 0, spaeter = !jetzt && z.einbehalten > 0; if (!jetzt && !spaeter) return { zeilen, halt: `${A.p.name} hat im ${monatText(D.monat)} keine Überstunden, über die zu entscheiden ist.` };
  const max = jetzt ? z.vormonatVerfuegbar : z.einbehalten, teil = halb ? Math.round(max * 2) / 4 : wahl === "auszahlen" ? teilIm(o.satz) : null, ent = jetzt ? z.entscheidVormonat : z.entscheidFolge, gilt = wertVon(ent), vorschlag = (jetzt ? z.vormonatVorschlagH > 0 : z.folgeVorschlag > 0) ? "auszahlen" : "vortragen";
  if (teil != null && !(teil > 0)) return { zeilen, halt: "Wie viele Stunden? Eine Zahl über 0." }; if (teil != null && teil > max) return { zeilen, halt: `So viele Stunden sind nicht da: höchstens ${std(max)}.` };
  const wert = teil != null && teil < max ? teil : wahl, wirk = jetzt ? D.monat : folge; zeilen.push([`Aufbau aus ${monatText(jetzt ? vor : D.monat)}`, std(max)]);
  if ((gilt == null ? vorschlag : gilt) === wert) return { zeilen, halt: gilt == null ? `Das ist schon der Vorschlag der Regel: ${wert === "auszahlen" ? `${std(max)} werden im ${monatText(wirk)} ausgezahlt` : "die Stunden bleiben im Konto"}. Es ist nichts zu ändern.` : "So ist es schon entschieden." };
  const was = wert === "vortragen" ? "bleiben im Konto" : `werden im Lohn ${monatText(wirk)} ausgezahlt`; zeilen.push(["Entscheid", wert === "vortragen" ? "vortragen" : `auszahlen: ${std(typeof wert === "number" ? wert : max)}`]);
  return { zeilen, offen: [`Die Stunden ${was}. Den Betrag rechnet der Lohn-Monat danach neu.`, ...(typeof wert === "number" ? [`Der Rest, ${std(max - wert)}, bleibt im Konto.`] : []), "Ist der Lohn dieser Person schon freigegeben, zählt die Freigabe danach nicht mehr."],
    schritt: schritt(o, A, wirk, "vormonatAufbau", wert, gilt, wert === "vortragen" ? `Die Überstunden von ${A.p.name} im Konto lassen` : `Die Überstunden von ${A.p.name} im ${monatText(wirk)} auszahlen`) };
}

// ---- 3. das Minus aus dem Konto ausgleichen : der Abbau ---------------------------------------
const BSP_MINUS = "Zum Beispiel: Gleiche das Minus von Max Muster aus dem Konto aus";
async function abbauLesen(o, will = "ausgleichen") {
  const A = await zeileVon(o, BSP_MINUS); if (!A.z) return A; const { z, D, zeilen } = A, gilt = wertVon(z.entscheidAbbau); zeilen.push(["Unter dem Soll", std(Math.max(0, z.defizit))]);
  if (!(z.defizit > 0)) return { zeilen, halt: `${A.p.name} liegt im ${monatText(D.monat)} nicht unter dem Soll. Es gibt nichts auszugleichen.` }; if (!(z.saldoVor > 0)) return { zeilen, halt: "Auf dem Konto steht nichts, aus dem ausgeglichen werden kann." };
  if (will === "vortragen") {   // S2 25.12 : das Minus bleibt stehen, der Bildschirm nennt es « vortragen »
    if (gilt === "vortragen") return { zeilen, halt: "So ist es schon entschieden.", fertig: true }; zeilen.push(["Entscheid", "nicht ausgleichen, das Konto bleibt, wie es ist"]);
    return { zeilen, offen: ["Die fehlenden Stunden werden dann nicht aus dem Konto bezahlt. Den Betrag rechnet der Lohn-Monat danach neu.", "Ist der Lohn dieser Person schon freigegeben, zählt die Freigabe danach nicht mehr."], schritt: schritt(o, A, D.monat, "abbau", "vortragen", gilt, `Das Minus von ${A.p.name} im ${monatText(D.monat)} nicht aus dem Konto ausgleichen`) };
  }
  const vorschlag = "ausgleichen"; if ((gilt == null ? vorschlag : gilt) === "ausgleichen") return { zeilen, halt: gilt == null ? `Das ist schon der Vorschlag der Regel: ${std(z.abbauVorschlag)} kommen aus dem Konto. Es ist nichts zu ändern.` : "So ist es schon entschieden." };
  zeilen.push(["Entscheid", `ausgleichen: höchstens ${std(Math.min(z.defizit, z.saldoVor))}`]);
  return { zeilen, offen: ["Die fehlenden Stunden werden aus dem Konto bezahlt, höchstens bis zum Stand des Kontos. Den Betrag rechnet der Lohn-Monat danach neu.", "Ist der Lohn dieser Person schon freigegeben, zählt die Freigabe danach nicht mehr."],
    schritt: schritt(o, A, D.monat, "abbau", "ausgleichen", gilt, `Das Minus von ${A.p.name} im ${monatText(D.monat)} aus dem Konto ausgleichen`) };
}

/** « Zahl allen die Überstunden aus, außer Hanno » (S1 26.12, alleJe1226.js) : der Monat wird einmal gelesen. */
const JE = { lesen: { lohnMonat: (o, m, d) => lesenMonat(m, d) }, je: /^(?:Aufbau|Entscheid|Unter dem Soll)/u, leer: [[/keine (?:Mehr- oder Minusstunden|Überstunden)|nicht unter dem Soll|steht nichts, aus dem/u, "Nichts zu entscheiden"], [/schon der Vorschlag|schon entschieden/u, "Ist schon so"]] };
const aufbauJe = (wahl) => jeder((o) => aufbauLesen(o, wahl), { ...JE, keiner: "Es ist bei niemandem etwas zu ändern." }), abbauJe = (will) => jeder((o) => abbauLesen(o, will), { ...JE, keiner: "Es ist bei niemandem etwas zu ändern." });
const NICHT_AUS = /\bnicht\s+aus\b/iu;
export const AZK_GESTEN = Object.freeze([
  { id: "azk-auszahlen", titel: "Überstunden auszahlen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], recht: ["lohn"], re: new RegExp(`^(?:bitte\\s+)?(?:zahl|zahle|überweis|überweise)\\b.*(?:^|[^\\p{L}])${KONTO}(?![\\p{L}]).*\\baus\\s*[.!]*$`, "iu"), passt: (s) => !NICHT_AUS.test(s), lesen: aufbauJe("auszahlen") },
  { id: "azk-vortragen", titel: "Überstunden vortragen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], recht: ["lohn"], re: new RegExp(`^(?:bitte\\s+)?(?:(?:trag|trage|schieb|schiebe|nimm)\\b.*(?:^|[^\\p{L}])${KONTO}(?![\\p{L}]).*\\b(?:vor|mit|in\\s+den\\s+nächsten\\s+monat)\\s*[.!]*|lass\\S*\\b.*(?:^|[^\\p{L}])${KONTO}(?![\\p{L}]).*\\b(?:im|auf\\s+dem)\\s+(?:konto|arbeitszeitkonto|azk|stundenkonto)\\b.*|(?:zahl|zahle)\\b.*(?:^|[^\\p{L}])${KONTO}(?![\\p{L}]).*\\bnicht\\s+aus\\s*[.!]*)$`, "iu"), lesen: aufbauJe("vortragen") },
  { id: "azk-ausgleichen", titel: "Minus aus dem Konto ausgleichen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:gleich|gleiche)\b.*\b(?:minus|minusstunden|fehlstunden|defizit|fehlenden\s+stunden)\b.*\baus\s*[.!]*$/iu, passt: (s) => !NICHT_AUS.test(s), lesen: abbauJe() },
  { id: "azk-minus-lassen", titel: "Minus nicht ausgleichen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:(?:gleich|gleiche)(?!\p{L}).*(?:^|[^\p{L}])(?:minus|minusstunden|fehlstunden|defizit)(?!\p{L}).*\snicht\s+aus|lass\S*\s.*(?:^|[^\p{L}])(?:minus|minusstunden|fehlstunden|defizit)(?!\p{L}).*\s(?:stehen|so|im\s+konto|auf\s+dem\s+konto))\s*[.!]*$/iu, lesen: abbauJe("vortragen") },
]);
export const istAzkOrdre = (s) => AZK_GESTEN.some((g) => g.re.test(s) && (!g.passt || g.passt(s)));

export const azkTueren = () => {
  const gilt = async (monat, maId, feld) => { const [{ AZK_EINSTELLUNGEN_KEY }, { azkMonatsentscheidAm }] = await Promise.all([import("../../lohn/azkEinstellungenRegel.js"), import("../../lohn/azkMonatsentscheidRegel.js")]); const l = await stand(AZK_EINSTELLUNGEN_KEY, []); return Array.isArray(l) ? { wert: wertVon(azkMonatsentscheidAm(l, monat, maId)[feld]) } : null; };
  const setzen = async ({ maId, name, monat, feld, wert, von }) => { const { azkEinstellungenRepository } = await import("../../lohn/azkEinstellungen.js"); await azkEinstellungenRepository.entscheiden({ maId, name, monat, werte: { [feld]: wert }, akteur: von });
    try { (await import("../../../data/queryClient.js")).queryClient.invalidateQueries({ queryKey: ["nachweis"] }); } catch { /* der Entscheid steht */ } };
  return {
    [AZK_TUER.ENTSCHEID]: async ({ maId, name, monat, feld, wert, vorher = null, von } = {}) => {
      const g = await gilt(monat, maId, feld); if (!g) return nein("nicht_gelesen", NICHT); if (g.wert === wert) return { ok: true, neu: false, hinweis: "So war es schon entschieden." };
      if (g.wert !== vorher) return nein("geaendert", "Der Entscheid wurde inzwischen geändert. Es wird nichts überschrieben."); await setzen({ maId, name, monat, feld, wert, von });
      const da = await gilt(monat, maId, feld); return da && da.wert === wert ? { ok: true, neu: true } : nein("doppelt", "Derselbe Entscheid wurde gerade eben eingetragen und zurückgenommen. Bitte in einer Minute noch einmal.");   // die Tür schreibt denselben Inhalt nicht zweimal in einer Minute
    },
    azkMonatsentscheidZurueck: async ({ maId, name, monat, feld, wert, vorher = null, ergebnis, von } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: so war es schon entschieden."); const g = await gilt(monat, maId, feld); if (!g) return nein("nicht_gelesen", NICHT);
      if (g.wert !== wert) return nein("geaendert", "Der Entscheid wurde inzwischen geändert. Es wird nichts überschrieben."); await setzen({ maId, name, monat, feld, wert: vorher, von }); return { ok: true };
    },
  };
};
