// S2, 25.12.2026 (Prüfung von Z0 : « notfall kontakt linus seine schwester, eintragen bitte, nummer kommt später ») — DER NOTFALLKONTAKT EINER PERSON : dieselben zwei Felder wie in den Stammdaten, dieselbe Tür, dasselbe Recht.
// Wer ihn dort nicht sehen darf, sieht und ändert ihn auch hier nicht. In den Verlauf kommt nur, DASS er geändert wurde, nie der Name und nie die Nummer.
import { txt, nein, maVon } from "../handelnBueroHilfe.js"; import { personenLesen } from "./personalHilfe.js"; import { stammAendern } from "./personalAkte.js"; import { stammGruppeDarf, schreibRechteAktuell } from "../../../lib/roles.js"; import { darfNotfallkontaktLesen } from "../../verwaltung/notfallkontakt.js";

export const NOTFALL_TUER = "notfallkontaktSetzen"; const NICHT_DEIN = "Den Notfallkontakt ändert dein Profil nicht. Das macht die Verwaltung.";
const NUMMER = /(\+?\d[\d\s/()-]{5,}\d)/u, wort = (k) => [k.name, k.tel].filter(Boolean).join(", ") || "leer";
async function lesen(o) {
  const drole = o.kontext.drole; if (!darfNotfallkontaktLesen(drole) || !stammGruppeDarf("mitarbeiter", drole, o.kontext.schreibRechte || schreibRechteAktuell())) return { halt: NICHT_DEIN };
  const s = txt(o.satz).replace(/[\s.!]+$/u, ""), i = s.search(/:\s/u), bsp = "Zum Beispiel: Trag bei Max Muster den Notfallkontakt ein: Schwester, 0170 1234567", p = personenLesen(i > 0 ? s.slice(0, i) : s, o.welt); if (p.halt) return p; const x = p.personen[0], m = x && maVon(o.welt).find((y) => txt(y.id) === x.maId);
  if (!m || p.personen.length > 1) return { halt: `${m ? "Bitte nur eine Person nennen." : "Welche Person?"} ${bsp}` }; const war = { name: txt(m.notfallName), tel: txt(m.notfallTel) }; if (i < 0) return { halt: `Wer ist der Kontakt? ${bsp}`, zeilen: [["Person", x.name], ["Notfallkontakt", wort(war)]] };
  const wert = txt(s.slice(i + 1)), nr = NUMMER.exec(wert), name = txt((nr ? wert.replace(nr[1], " ") : wert).replace(/[\s,;]+$/u, "").replace(/^[\s,;]+/u, "").replace(/^(?:ihre?|seine?)[nrm]?\s+(\p{L})/iu, (x, b) => b.toUpperCase())), { normTel } = await import("../../../lib/format.js"), tel = nr ? normTel(nr[1]) : ""; const neu = { name: name || war.name, tel: tel || (name && name !== war.name ? "" : war.tel) };
  if (nr && (tel.length < 6 || tel.length > 15)) return { halt: "Die Telefonnummer ist nicht vollständig.", zeilen: [["Person", x.name]] }; const zeilen = [["Person", x.name], ["Bisher", wort(war)], ["Neu", wort(neu)]]; if (neu.name === war.name && neu.tel === war.tel) return { halt: "Das steht schon so da.", zeilen, fertig: true };
  return { zeilen, offen: neu.tel ? [] : ["Die Telefonnummer fehlt noch. Sag sie später einfach dazu."], schritt: { porte: NOTFALL_TUER, args: { maId: x.maId, name: x.name, war, neu, profil: drole }, text: `Den Notfallkontakt von ${x.name} eintragen` } };
}
export const NOTFALL_GESTEN = Object.freeze([
  { id: "person_notfall", titel: "Notfallkontakt eintragen", auftrag: "aufgabe-zuweisen", ansichten: ["stamm"], re: /\bnotfall-?\s?kontakt/iu, passt: (s) => /^(?:bitte\s+)?(?:trag|änder|setz|leg|notier|korrigier)\p{L}*\s/iu.test(s) && !/\?\s*$/u.test(s), lesen },
]);
async function setzen({ maId, name, war, neu, profil } = {}) {
  if (!darfNotfallkontaktLesen(profil)) return nein("recht", NICHT_DEIN);
  const r = await stammAendern(profil, (w) => stammGruppeDarf("mitarbeiter", profil, w), (sd) => { const m = (sd.mitarbeiter || []).find((x) => x && x.id === maId); if (!m) return nein("weg", "Diese Person ist nicht mehr da."); if (txt(m.notfallName) !== war.name || txt(m.notfallTel) !== war.tel) return nein("geaendert", "Der Notfallkontakt wurde inzwischen geändert. Es wird nichts überschrieben."); return { ...sd, mitarbeiter: sd.mitarbeiter.map((x) => (x === m ? { ...m, notfallName: neu.name, notfallTel: neu.tel } : x)) }; });
  if (r.ok) { const { logEreignis } = await import("../../../lib/verlauf.js"); await logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: maId, vorher: null, nachher: null, details: { feld: "notfallkontakt", name } }).catch(() => {}); } return r;
}
export const notfallTueren = () => ({ [NOTFALL_TUER]: setzen, notfallkontaktZurueck: (a) => setzen({ ...a, war: a.neu, neu: a.war }) });
