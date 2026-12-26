// WILY · WER WAR ES UND WANN (A1, 26.12.2026) — drei Fragen, deren Antwort in den Daten steht und die bisher am Ziel vorbei gingen (FEHLT-1225) :
// « wer hat den Nachtrag freigegeben » (Schritte am Nachtrag), « wer macht die Mängelliste » (Titel der Aufgabe), « wer hat beim Auftrag A-… etwas geändert » (Verlauf dieses Projekts). PUR, schreibt nichts.
import { satz, zahlWort, txt, liste, lebt, datum, zeitpunkt, tagVon, plusTage, inZeit, einmal } from "../werkzeug.js";
import { DROLE_LABEL } from "../../../../roles.js";
import { flachWorte } from "../../../themaWahl1224.js";
import { massgeblicheFrist, istUeberfaellig } from "../../../../../modules/koordination/logic.js"; import { istOffeneAufgabe } from "../../../../../modules/todo/logic.js";

const PRO = { view: "projekte" }, wer = (a) => { const n = txt(typeof a === "string" ? a : (a || {}).name); return !n ? "ohne Namen" : /^\S+@\S+$/u.test(n) ? "Konto ohne Namen" : DROLE_LABEL[n] || n; };
/** A-Nummer in einem Satz, in der Schreibweise der App ; "" ohne. */
export const auftragNr = (t) => { const m = /(?:^|[^\p{L}\d])a\s?-?\s?(\d{3,6})(?!\d)/iu.exec(txt(t)); return m ? `A-${m[1]}` : ""; };

// ---- der Nachtrag ----------------------------------------------------------------------------------------
const SCHRITT = [[/ (?:freigegeben|freigab\w*|genehmigt|angenommen|akzeptiert|bewilligt|zugestimmt) /, "genehmigt", "genehmigt"], [/ (?:abgelehnt|zuruckgewiesen) /, "abgelehnt", "abgelehnt"], [/ (?:eingereicht|abgeschickt|gestellt|geschickt) /, "eingereicht", "eingereicht"], [/ (?:abgerechnet|berechnet) /, "abgerechnet", "abgerechnet"], [/ (?:storniert) /, "storniert", "storniert"], [/ (?:erfasst|angelegt|geschrieben|gemacht) /, "erfasst", "erfasst"]];
/** nt : die Nachträge des Projekts. → Antwort oder null (die Frage meint etwas anderes). */
export function nachtragWer(t, nt, kopf, name) {
  if (!/ (?:wer|wem) /.test(t) || !nt.length) return null; const s = SCHRITT.find(([re]) => re.test(t)); if (!s) return null;
  const stand = (k) => liste(k.verlauf).filter((v) => v && txt(v.nach) === s[1]).at(-1) || null, anfang = (k) => (s[1] === "erfasst" && !stand(k) && txt(k.erfasstVon) ? { akteur: k.erfasstVon, ts: k.ts || k.angelegt } : null);
  const zeile = (k) => { const v = stand(k) || anfang(k), z = v && v.ts ? zeitpunkt(v.ts) : ""; return v ? `${name(k)}: ${s[2]}, eingetragen von ${wer(v.akteur)}${z ? `, ${z}` : ""}` : txt(k[`${s[1]}Ts`]) ? `${name(k)}: ${s[2]} am ${datum(tagVon(k[`${s[1]}Ts`]))}, von wem ist nicht eingetragen` : null; };
  const ja = nt.map((k) => [k, zeile(k)]).filter(([, z]) => z), nein = nt.filter((k) => !ja.some(([j]) => j === k)), rest = nein.map((k) => ({ text: ["beauftragt", "abgerechnet"].includes(txt(k.status)) && s[1] !== txt(k.status) ? `${name(k)}: ${txt(k.status)}, aber nicht eingetragen, wer ihn ${s[2]} hat` : `${name(k)}: nicht als ${s[2]} eingetragen`, ziel: PRO }));
  if (!ja.length) return satz(`${kopf}: ${nt.length === 1 ? `Beim Nachtrag „${name(nt[0])}“` : "Bei keinem Nachtrag"} ist ${nt.length === 1 ? "nicht " : ""}eingetragen, wer ihn ${s[2]} hat.`, rest, { ziel: PRO, grenze: "Wer es war, steht nur da, wenn der Schritt in der App gemacht wurde." });
  return satz(ja.length === 1 ? `${kopf}: ${ja[0][1]}.` : `${kopf}: ${ja.length} Nachträge sind ${s[2]}.`, [...(ja.length > 1 ? ja.map(([, z]) => ({ text: z, ziel: PRO })) : []), ...rest], { ziel: PRO });
}

// ---- die Aufgabe mit diesem Titel ------------------------------------------------------------------------
const LEER = new Set(["wer", "macht", "die", "der", "das", "den", "aufgabe", "titel", "von", "fur", "in", "und"]);
/** « Wer macht die Aufgabe Mängelliste Probeheim #titel » : jedes Wort muss im Titel stehen ; sonst nur das erste, und das wird gesagt. */
export function aufgabeTitel(x) {
  const roh = txt(x.f.roh || x.f.text).replace(/^⇢\S+\s+/u, "").replace(/#\S+/gu, " "), w = flachWorte(roh).split(" ").filter((k) => k.length > 2 && !LEER.has(k)); if (!w.length) return null;
  const alle = x.menu.includes("todosall"), ziel = { view: alle ? "todosall" : "todos" }, ich = x.kontext && txt(x.kontext.kontoId), A = liste((x.q.kooListe || {}).todos).filter((a) => lebt(a) && (alle || txt(a.besitzerRolle) === x.drole || (ich && txt(a.besitzerId) === ich))), hat = (a, k) => ` ${flachWorte(`${a.titel} ${a.beschreibung || ""}`)}`.includes(` ${k}`);
  const ganz = A.filter((a) => w.every((k) => hat(a, k))), da = ganz.length ? ganz : A.filter((a) => hat(a, w[0])), l = [...da].sort((a, b) => Number(istOffeneAufgabe(b)) - Number(istOffeneAufgabe(a))), wort = roh.replace(/^.*?aufgabe\s+/iu, "").trim();
  const traegt = (a) => [txt(a.besitzerName), DROLE_LABEL[txt(a.besitzerRolle)] || ""].filter(Boolean).join(", ") || "noch niemand", frist = (a) => { const f = massgeblicheFrist(a); return istOffeneAufgabe(a) ? `${istUeberfaellig(a, x.jetzt) ? "überfällig, " : ""}${f ? `Frist ${datum(tagVon(f))}` : "ohne Frist"}` : "erledigt"; }, zeile = (a) => ({ text: `${txt(a.titel)}: ${traegt(a)}, ${frist(a)}`, ziel, aufgabe: txt(a.titel) });
  if (!l.length) return satz(`Eine Aufgabe „${wort}“ ${alle ? "gibt es nicht" : "steht nicht bei deinen Aufgaben"}.`, [], { ziel, grenze: alle ? "Du kannst sie anlegen und jemandem geben." : "Mit deinem Profil siehst du nur die Aufgaben deines Bereichs." });
  if (!ganz.length) return satz(`Eine Aufgabe „${wort}“ finde ich nicht. ${l.length === 1 ? "Diese passt am ehesten:" : "Diese passen am ehesten:"}`, l.slice(0, 8).map(zeile), { ziel });
  return satz(l.length === 1 ? `${txt(l[0].titel)}: ${traegt(l[0])}, ${frist(l[0])}.` : `${zahlWort(l.length, "Aufgabe passt", "Aufgaben passen")} dazu.`, l.length === 1 ? [] : l.slice(0, 10).map(zeile), { ziel });
}

// ---- der Verlauf eines Auftrags --------------------------------------------------------------------------
/** « wer hat beim Auftrag A-9003 den Preis geändert » : nur, was dieses Projekt betrifft. null : keine A-Nummer, oder die Projekte sind nicht gelesen. */
export function verlaufAuftrag(x, zeile) {
  const nr = auftragNr(x.f.roh || x.f.text); if (!nr || !x.q.projekteListe || x.drole === "verwaltung") return null; const ziel = { view: "verlauf" }, p = liste(x.q.projekteListe.projekte).find((k) => lebt(k) && liste(k.anrs).some((a) => auftragNr(a) === nr));
  if (!p) return satz(`${nr} finde ich in keinem Projekt.`, [], { ziel: PRO });
  const g = x.f.zeit && x.f.zeit.genannt, seit = g === "tag" ? x.f.zeit.tag : g === "woche" ? x.f.zeit.woche.montag : plusTage(x.heute, -30), bis = g === "tag" ? seit : g === "woche" ? plusTage(seit, 6) : x.heute, wort = g ? (seit === bis ? datum(seit) : `${datum(seit)} bis ${datum(bis)}`) : "Letzte 30 Tage", preis = /preis|betrag|satz/iu.test(txt(x.f.roh || x.f.text));
  const l = liste(x.q.verlauf).filter((e) => txt(e.projektId) === txt(p.id) && inZeit(tagVon(e.ts), { von: seit, bis })).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))), leute = einmal(l.map((e) => wer(e.akteur))), grenze = `Der Verlauf nennt Person, Zeit und Aktion.${preis ? " Ob es der Preis war, und den alten Wert, nennt er nicht immer." : ""}`;
  return satz(l.length ? `${nr}, ${wort}: ${zahlWort(l.length, "Änderung", "Änderungen")} von ${leute.length < 4 ? leute.join(", ") : `${leute.length} Personen`}. Zuletzt ${zeile(l[0])}.` : `${nr}, ${wort}: Im Verlauf steht keine Änderung an diesem Projekt.`, l.slice(1, 20).map((e) => ({ text: zeile(e), ziel })), { ziel, grenze });
}
