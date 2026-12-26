// WILY · EINE EIGENE FUNKTION ANLEGEN (A1, 26.12.2026, FEHLT-1225 : « neue funktion anlegen, 200, bauhelfer ») — die App kann es : Stammdaten › « Funktionen, eigene ergänzen ». Bisher sagte Wily, es gehe nicht.
// Derselbe Eintrag, dieselben Rechte und dieselbe Prüfung wie auf dem Schirm (eigeneFunktionGrund). Die dreizehn festen Codes bleiben unberührt. Zurück geht nur, solange niemand damit eingeplant ist.
import { txt, klein, nein, sdVon } from "../handelnBueroHilfe.js"; import { profil } from "./haus-hilfe.js"; import { stammAendern } from "./personalAkte.js"; import { antwortBauen } from "./rechnen.js"; import { zahlwort } from "./klartextWorte.js";
import { stammGruppeDarf, darfBetriebsregeln, schreibRechteAktuell } from "../../../lib/roles.js"; import { FUNKTIONS_KATALOG, FRUEHERE_NAMEN, EINGEBAUTE_CODES, eigeneFunktionGrund, setEigeneFunktionen, funktionsCode } from "../../../lib/funktionen.js";

export const FUNKTION_FORM = /^(?:bitte\s+)?(?:(?:leg|erstell|mach|trag|nimm|füg)\p{L}*\s+(?:mir\s+)?(?:bitte\s+)?(?:(?:eine|ne|ein|die|als)\s+)?(?:neue\s+|eigene\s+)*funktion(?!\p{L})|(?:neue|eigene)\s+funktion(?!\p{L}))/iu;
const BSP = "Zum Beispiel: Leg eine neue Funktion an: 450, FLAPO, Flaggenposten", gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), darfEs = (drole, rechte) => darfBetriebsregeln(drole) && stammGruppeDarf("funktionen", drole, rechte || undefined);
/** « 450, FLAPO, Flaggenposten », « 450 bauhelfer » → { code, kuerzel, name }. Ohne eigenes Kürzel gilt das Wort selbst, höchstens acht Zeichen, wie im Plan. */
export function funktionIm(satz) {
  const rest = txt(satz).replace(FUNKTION_FORM, " ").replace(/(?:^|\s)(?:an|anlegen|hinzufügen|dazu|ein|namens|mit|dem|der|code|kürzel|nummer|bezeichnung|name|heißt|heisst)(?=[\s:,.]|$)/giu, " ").replace(/^[\s:,;.–-]+/u, "");
  const m = /(?:^|[^\d])(\d{1,4})(?!\d)/u.exec(rest), code = m ? m[1] : (() => { const w = rest.split(/[\s,;:]+/u).map((x) => zahlwort(x)).find((n) => n != null && n >= 100 && n < 1000); return w ? String(w) : ""; })();
  const worte = rest.replace(/\d+/gu, ",").split(/[,;:]+/u).map((x) => txt(x).replace(/^[„"'(]+|[)"“'.!]+$/gu, "")).filter((x) => x && !(code && String(zahlwort(x)) === code)), kz = worte.find((w) => /^[\p{Lu}\d][\p{Lu}\d ./-]{0,9}$/u.test(w)) || "", name = worte.find((w) => w !== kz) || "";
  return { code, name: gross(name || kz), kuerzel: kz || name.replace(/[^\p{L}\d]+/gu, "").slice(0, 8).toUpperCase() };
}
const frei = (sd) => { const da = new Set([...FUNKTIONS_KATALOG.map((f) => String(f.code)), ...((sd && sd.funktionen) || []).map((f) => txt(f && f.code))]); return [450, 475, 500, 525, 550, 575, 600].map(String).filter((c) => !da.has(c)); };
async function lesen(o) {
  const rechte = o.kontext.schreibRechte || schreibRechteAktuell(); if (!darfEs(o.kontext.drole, rechte)) return { halt: "Eine neue Funktion legt die Geschäftsführung an. Dein Profil darf das nicht." };
  const sd = sdVon(o.welt); if (!sd) return { halt: "Die Stammdaten sind nicht gelesen. Es wird nichts angelegt." };
  const f = funktionIm(o.satz), zeilen = [["Code", f.code || "fehlt"], ["Kürzel", f.kuerzel || "fehlt"], ["Bezeichnung", f.name || "fehlt"]], ja = (c) => `Leg eine neue Funktion an: ${c}, ${f.kuerzel}, ${f.name}`, knopf = (kopf) => (f.kuerzel ? { weiter: antwortBauen(kopf, { chips: frei(sd).slice(0, 3).map((c) => ({ text: `Code ${c}`, frage: ja(c) })) }) } : {});
  if (!f.kuerzel) return { halt: `Wie heißt die Funktion? ${BSP}`, zeilen }; if (!f.code) { const kopf = "Welchen Code soll sie haben? Er hat drei Ziffern und darf noch nicht vergeben sein."; return { halt: kopf, zeilen, ...knopf(kopf) }; }
  const da = FUNKTIONS_KATALOG.find((x) => String(x.code) === f.code); if (da) { const alt = (FRUEHERE_NAMEN[da.code] || [])[0], kopf = `Der Code ${f.code} ist schon vergeben: ${da.code} ${da.kuerzel}, ${da.name}${alt ? ` (früher ${alt})` : ""}. Welchen freien Code nehmen wir?`; return { halt: kopf, zeilen, ...knopf(kopf) }; }
  const gleich = FUNKTIONS_KATALOG.find((x) => klein(x.kuerzel) === klein(f.kuerzel) || klein(x.name) === klein(f.name)); if (gleich) return { halt: `Diese Funktion gibt es schon: ${gleich.code} ${gleich.kuerzel}, ${gleich.name}.`, zeilen };
  const g = eigeneFunktionGrund(f, sd); if (!g.ok) return { halt: g.text, zeilen, ...knopf(g.text) };
  return { zeilen, offen: ["Sie steht danach im Wochenplan zur Auswahl.", "Im Lohn-Nachweis kommt eine Spalte dazu. Einen Zuschlag hat sie erst, wenn du ihn einträgst."], schritt: { porte: "funktionNeu1226", args: { ...f, ...profil(o) }, text: `Die Funktion ${f.code} ${f.kuerzel} anlegen` } };
}
const spur = async (z) => { try { const { logEreignis } = await import("../../../lib/verlauf.js"); await logEreignis({ domaene: "stammdaten", ...z }); } catch { /* der Eintrag steht, nur die Spur fehlt */ } };
const zeileVon = (sd, code) => ((sd && sd.funktionen) || []).find((x) => txt(x && x.code) === code) || null;
export const funktionNeuTueren = () => ({
  funktionNeu1226: async ({ code, kuerzel, name, profil: p } = {}) => {
    let liste = null; const r = await stammAendern(p, (w) => darfEs(p, w), (sd) => { if (zeileVon(sd, code) || EINGEBAUTE_CODES.includes(code)) return nein("schon_da", "Diesen Code hat inzwischen jemand vergeben. Es ist nichts geändert."); const g = eigeneFunktionGrund({ code, kuerzel, name }, sd); if (!g.ok) return nein("ungueltig", g.text); liste = [...(sd.funktionen || []), g.wert]; return { ...sd, funktionen: liste }; });
    if (r && r.ok) { setEigeneFunktionen(liste); await spur({ aktion: "funktion_angelegt", ref: code, vorher: "—", nachher: `${code} ${kuerzel}` }); } return r;
  },
  funktionNeu1226Zurueck: async ({ code, kuerzel, name, profil: p } = {}) => {
    const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), plan = await (async () => (await wochenLesen(((await planungRepository.listWeeks()) || []).filter(Boolean), { basis: false })).filter(Boolean))().catch(() => null); if (!Array.isArray(plan)) return nein("nicht_gelesen", "Der Wochenplan ist nicht gelesen. Es wird nichts gelöscht."); const { schichtenMitFunktion } = await import("../../../lib/fixGros1.js"), n = schichtenMitFunktion(plan, code, funktionsCode); if (n) return nein("benutzt", `Mit dieser Funktion ${n === 1 ? "ist schon eine Schicht" : `sind schon ${n} Schichten`} geplant. Es wird nichts gelöscht.`);
    let liste = null; const r = await stammAendern(p, (w) => darfEs(p, w), (sd) => { const x = zeileVon(sd, code); if (!x) return nein("weg", "Diese Funktion gibt es nicht mehr."); if (txt(x.kuerzel) !== kuerzel || txt(x.name) !== name) return nein("geaendert", "Diese Funktion wurde inzwischen geändert. Es wird nichts gelöscht."); liste = sd.funktionen.filter((y) => y !== x); return { ...sd, funktionen: liste }; });
    if (r && r.ok) { setEigeneFunktionen(liste); await spur({ aktion: "funktion_entfernt", ref: code, vorher: `${code} ${kuerzel}`, nachher: "—" }); } return r;
  },
});
export const FUNKTIONNEU_GESTEN = Object.freeze([{ id: "funktion_neu", titel: "Neue Funktion anlegen", auftrag: "aufgabe-zuweisen", ansichten: ["stamm"], recht: null, re: FUNKTION_FORM, passt: (s) => !/\?\s*$|(?:^|\s)(?:für|von|bei)\s|tagesbericht|(?:^|\s)(?:in\s+der\s+app|wily)(?!\p{L})/iu.test(s), lesen }]);
