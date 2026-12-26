// WILY · EIN PAPIER ZUR SACHE (Z1, 26.12.2026) — Die Rechnung zum Fahrzeug, der Lieferschein zur Baustelle. Nach « Ja » fragt FotoNehmen1225.jsx nach Foto oder PDF ; dann laufen die Türen, die der Schirm auch nimmt :
// das Fahrzeugpostfach (Fuhrpark) und die Fotos im Baustellen-Postfach. Clé `josan:zwilling_eins_1223` (wie foto1225.js).
// Eine Rechnung kommt nie zu den Baustellenfotos : dort sieht sie, wer keine Beträge sehen darf.
import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { txt, nein, orteIm, orteImSatz, RUECKNAHME, rufNeu } from "../handelnBueroHilfe.js"; import { recht, ohneRecht, schreiben, holen, GEAENDERT } from "./rsLesen.js"; import { fahrzeugeImSatz, fahrzeugWort } from "../../../lib/assistent/fahrzeugImSatz.js"; import { sachen } from "./fuhrWort1225.js"; import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
const ARTEN = [["rechnung", "Rechnung", /rechnung/iu], ["tuev", "TÜV-Bericht", /tüv|hu-?\s?bericht|prüfbericht/iu], ["fahrzeugschein", "Fahrzeugschein", /fahrzeugschein|zulassungsbescheinigung/iu], ["versicherung", "Versicherungsschein", /versicherung/iu]];
const LEGEN = /(?:^|\s)(?:leg|häng|heft|speicher|pack|füg|lad|tu|ablegen|anhängen|hochladen|abspeichern|dazulegen|hinterleg)\p{L}*(?!\p{L})/iu, FRAGE = /\?\s*$|^(?:bitte\s+)?(?:wer|wie\p{L}*|was|wann|wo|warum|welche\p{L}*|ist|sind|hat|haben|zeig\p{L}*|gibt|such\p{L}*|lösch\p{L}*|druck\p{L}*)(?!\p{L})/iu;
/** « Leg einen Lieferschein für Musterstadt an » : ein neuer, kein Papier zum Ablegen. */
const NEU = /(?:^|\s)leg\p{L}*\s(?:.*\s)?an$|(?:^|\s)anleg\p{L}*(?!\p{L})/iu;
const PAPIER = /(?:^|\s)(?:\p{L}*rechnung|(?:tüv|hu|prüf)-?\s?bericht|fahrzeugschein|zulassungsbescheinigung|versicherungs(?:schein|police|papiere?))(?!\p{L})/iu, LIEFER = /(?:^|\s)(?:lieferscheine?s?|lieferzettel|lieferpapiere?)(?!\p{L})/iu, NICHT = /lexoffice|erinner|aufgabe|nachricht|schreib|bescheid|erstell|gutschrift|ausgangsrechnung|kunden?rechnung|qr|(?:^|\s)(?:nicht|kein\p{L}*)(?!\p{L})/iu;
const TANK_ROLLEN = ["master", "chefin", "kraftstoff", "teamleiter", "lnb"], TANKB = /(?:^|\s)(?:tank-?\s?(?:beleg|quittung|bon|zettel)|sprit(?:beleg|quittung)|dieselbeleg)(?!\p{L})/iu, tankBetrag = (s) => { const m = /(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro(?!\p{L}))(?:\s*(\d{2})(?!\d))?/iu.exec(s); return m ? Number(m[1].replace(",", ".")) + (m[2] && !/[.,]/u.test(m[1]) ? Number(m[2]) / 100 : 0) : 0; }, tankLiter = (s) => (/(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:l|liter)(?!\p{L})/iu.exec(s) || [])[1] || "";
const FUHR = ["fuhrpark", "chefin", "master"], FOTO_ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter"], darfFoto = (drole) => rechtOderStandard("sonder.postfach_foto", drole, FOTO_ROLLEN) === true;
export const PAPIER_FORM = /^Leg (?:die Rechnung|den TÜV-Bericht|den Fahrzeugschein|den Versicherungsschein) zu .+ ab$/u, LIEFER_FORM = /^Leg den Lieferschein(?: vom \d{2}\.\d{2}\.\d{4})? zu .+ ab$/u;
/** « Häng die Werkstattrechnung an den Kombi 3 », « Lieferschein von Musterstadt hochladen » → der Satz der Karte, eine Rückfrage, oder null. PUR. */
/** « Leg den Tankbeleg von Kombi 3 ab », « Tankbeleg Kombi 3, 65 Euro, mit Foto » : Baustelle und Betrag werden gefragt, wenn sie fehlen. */
export const TANK_FORM = /^Tankbeleg(?: vom \d{2}\.\d{2}\.\d{4})? mit Foto ablegen, .{3,60}: \d[^:]*Euro/u;
/** Der Tankbeleg mit Foto kommt vor « Fotos gehören ins Bautagebuch » und vor der Liste der fehlenden Belege. */
export const tankFoto = (q, o = {}) => { const s = txt(q).replace(/[\s.!]+$/u, ""); return s ? tankSatz(s, o, (o.kontext || {}).drole) : null; };
function tankSatz(s, o, drole) {
  if (!TANKB.test(s) || s.length > 160 || s.startsWith("⇢") || !TANK_ROLLEN.includes(drole) || FRAGE.test(s) || NICHT.test(s) || /falsch|statt|genehmig|freigeb|ablehn|prüf|fehlt|fordere?|verschieb|zuordn/iu.test(s) || !(LEGEN.test(s) || /(?:^|\s)(?:fotos?|bild|fotografier\p{L}*|hier\s+ist)(?!\p{L})/iu.test(s))) return null; const d = sachen(s, o); if (d.autos.length > 1 || (d.personen || []).length) return null;
  const orte = orteImSatz(s, o.welt); if (orte.length > 1 || (orte.length && !/(?:^|\s)(?:fotos?|bild|fotografier\p{L}*|hochlad\p{L}*|lad\p{L}*|hier\s+ist)(?!\p{L})/iu.test(s))) return null; const g = tankBetrag(s), l = tankLiter(s), wann = d.tag && d.tag.iso <= d.heute ? ` vom ${d.tag.de}` : "", rest = `${l ? `, ${l} Liter` : ""}${d.auto ? `, ${d.auto}` : ""}`, satz = (ort, e) => `Tankbeleg${wann} mit Foto ablegen, ${ort}: ${e}`, euro = g ? `${g.toFixed(2).replace(".", ",")} Euro` : "";
  if (!orte.length) return { kopf: "Tankbeleg ablegen", frage: `Zu welcher Baustelle gehört ${d.auto ? `der Tankbeleg von ${d.auto}` : "der Tankbeleg"}?`, fest: true, chips: [...new Set(orteIm(o.welt))].slice(0, 6).map((x) => ({ text: x, frage: g ? satz(x, `${euro}${rest}`) : `Tankbeleg${wann} mit Foto ablegen, ${x}${d.auto ? `, ${d.auto}` : ""}` })) };
  return g ? { satz: satz(orte[0], `${euro}${rest}`) } : { kopf: "Tankbeleg ablegen", frage: "Wie viel steht auf dem Beleg?", fest: true, weiter: `Tankbeleg${wann} mit Foto ablegen, ${orte[0]}${d.auto ? `, ${d.auto}` : ""}: ` };
}
export function papierSatz(q, o = {}) {
  const s = txt(q).replace(/[\s.!]+$/u, ""), drole = (o.kontext || {}).drole; const tb = tankSatz(s, o, drole); if (tb) return tb; if (!s || s.length > 160 || s.startsWith("⇢") || FRAGE.test(s) || NICHT.test(s) || NEU.test(s) || !LEGEN.test(s)) return null; const d = sachen(s, { ...o, zurueck: true }); if (d.euro) return null;
  if (LIEFER.test(s)) { if (d.autos.length || !darfFoto(drole)) return null; const orte = orteImSatz(s, o.welt), wann = d.tag && d.tag.iso <= d.heute ? ` vom ${d.tag.de}` : ""; return orte.length === 1 ? { satz: `Leg den Lieferschein${wann} zu ${orte[0]} ab` } : orte.length ? null : { kopf: "Lieferschein ablegen", frage: "Zu welcher Baustelle gehört der Lieferschein?", chips: [...new Set(orteIm(o.welt))].slice(0, 6).map((x) => ({ text: x, frage: `Leg den Lieferschein${wann} zu ${x} ab` })) }; }
  if (!PAPIER.test(s) || !FUHR.includes(drole) || d.autos.length !== 1) return null; const a = ARTEN.find(([, , r]) => r.test(s)); return { satz: `Leg ${a[0] === "rechnung" ? "die" : "den"} ${a[1]} zu ${d.auto} ab` };
}
const ARTIKEL = (w) => (w === "Rechnung" ? "Die Rechnung" : `Den ${w}`);
export async function fahrzeugPapierLesen(o) {
  const r = await holen(o, "rsFuhrpark"); if (r.halt) return r; const l = fahrzeugeImSatz(o.satz, r.q.fahrzeuge); if (l.length !== 1) return { halt: "Zu welchem Fahrzeug? Nenn bitte das Kennzeichen oder den Namen." }; const [f] = l, [art, wort] = ARTEN.find(([, , x]) => x.test(o.satz)), n = (r.q.dokumente || []).filter((d) => d && d.fahrzeugId === f.id).length;
  return { zeilen: [["Fahrzeug", fahrzeugWort(f)], ["Papier", wort], ["Datei", "nimmst du gleich auf oder wählst sie aus"], ["Schon da", n ? `${n} ${n === 1 ? "Dokument" : "Dokumente"}` : "noch keins"]], offen: ["Das Papier liegt danach im Fahrzeugpostfach. Wily liest keinen Betrag daraus und trägt keine Kosten ein."], schritt: { porte: "fahrzeugPapier1226", args: { fahrzeugId: f.id, fahrzeug: fahrzeugWort(f), art, wort, ...recht(o) }, text: `${ARTIKEL(wort)} im Fahrzeugpostfach ablegen` } };
}
/** Der Kasten im Baustellen-Postfach, in dem dieser Tag liegt (ohne Tag : die letzte Woche bis heute). → { ort, k, von, bis, tag } | { halt } */
async function kastenDer(o, was, beispiel) {
  const orte = orteImSatz(o.satz, o.welt); if (orte.length !== 1) return { halt: `Zu welcher Baustelle? Zum Beispiel: ${beispiel}` };
  const { postfachBaustellen } = await import("../../dateien/logic.js"), weeks = ((o.welt || {}).data || {}).weeks || [], m = /(\d{2})\.(\d{2})\.(\d{4})/u.exec(o.satz), heute = berlinTag(o.jetzt), tag = m ? `${m[3]}-${m[2]}-${m[1]}` : heute, mo = (w) => { const x = txt(w && w.monday); return /T/u.test(x) ? berlinTag(new Date(x)) : x.slice(0, 10); }, zu = new Map(weeks.filter(Boolean).map((w) => [w.tag, mo(w)]));
  const l = postfachBaustellen(weeks).filter((k) => txt(k.title).toLowerCase() === orte[0].toLowerCase() && zu.get(k.weekTag)).sort((a, b) => zu.get(b.weekTag).localeCompare(zu.get(a.weekTag))), ende = (k) => new Date(Date.parse(`${zu.get(k.weekTag)}T12:00:00Z`) + 6 * 864e5).toISOString().slice(0, 10), k = m ? l.find((x) => zu.get(x.weekTag) <= tag && tag <= ende(x)) : l.find((x) => zu.get(x.weekTag) <= tag); if (!k) return { halt: `${orte[0]} hat ${m ? `am ${anzeigeTag(tag)}` : "bis heute"} keine Schicht im Plan, darum gibt es dort noch kein Postfach.`, zeilen: [["Baustelle", orte[0]]] };
  return { ort: orte[0], k, von: zu.get(k.weekTag), bis: ende(k), tag: m ? tag : "" };
}
export async function lieferscheinLesen(o) {
  if (!darfFoto(o.kontext.drole)) return { halt: "Papiere zur Baustelle legen die Einsatzleitung, die Teamleitung und die Geschäftsführung ab." }; const x = await kastenDer(o, "Lieferschein", "Leg den Lieferschein zu Hanau ab"); if (x.halt) return x; const note = `Lieferschein${x.tag ? ` vom ${anzeigeTag(x.tag)}` : ""}`;
  return { zeilen: [["Baustelle", x.ort], ["Woche", `${anzeigeTag(x.von)} bis ${anzeigeTag(x.bis)}`], ["Papier", note], ["Datei", "nimmst du gleich auf oder wählst sie aus"]], offen: ["Der Lieferschein liegt danach bei den Fotos im Baustellen-Postfach. Am Lager ändert sich nichts."], schritt: { porte: "lieferscheinFoto1226", args: { baustelleKey: x.k.key, baustelle: x.ort, note, ...recht(o) }, text: `Den Lieferschein zu ${x.ort} ablegen` } };
}
/** Der Tankbeleg im Baustellen-Postfach : dieselben zwei Türen wie dort « Tankbeleg hinzufügen » (Beleg, dann Baustelle). Er zählt zu den Kosten dieser Baustelle, er zahlt niemandem etwas aus. */
export async function tankbelegLesen(o) {
  if (!TANK_ROLLEN.includes(o.kontext.drole)) return { halt: "Tankbelege zur Baustelle legen Kraftstoff, Teamleitung, Leistungsnachweis und Geschäftsführung ab." }; const g = tankBetrag(o.satz), x = await kastenDer(o, "Tankbeleg", "Tankbeleg mit Foto ablegen, Hanau: 65 Euro"); if (x.halt) return x; if (!g) return { halt: "Wie viel steht auf dem Beleg? Zum Beispiel: 65 Euro", zeilen: [["Baustelle", x.ort]] };
  const A = sachen(o.satz, o).autos, auto = A.length === 1 ? A[0].wort : (/(?:^|\s)((?:Kombi|Bus|Kastenwagen|Kleinwagen|Transporter|Sprinter) \d{1,3})(?=$|[,:\s])/u.exec(o.satz) || [])[1] || "", l = tankLiter(o.satz), note = [auto, l ? `${l} Liter` : "", x.tag ? `getankt am ${anzeigeTag(x.tag)}` : ""].filter(Boolean).join(", ");
  return { zeilen: [["Baustelle", x.ort], ["Woche", `${anzeigeTag(x.von)} bis ${anzeigeTag(x.bis)}`], ["Betrag", `${g.toFixed(2).replace(".", ",")} €`], ...(note ? [["Notiz", note]] : []), ["Beleg", "nimmst du gleich auf oder wählst ihn aus"]], offen: ["Der Beleg zählt danach zu den Kosten dieser Baustelle. Niemand bekommt dadurch Geld."], schritt: { porte: "tankbelegFoto1226", args: { baustelleKey: x.k.key, baustelle: x.ort, betrag: g, ab: x.tag || x.von, bis: x.tag || x.bis, note, ruf: rufNeu(), ...recht(o) }, text: `Den Tankbeleg zu ${x.ort} ablegen` } };
}
export const PAPIER_GESTEN = Object.freeze([
  { id: "fz_papier", titel: "Papier zum Fahrzeug ablegen", auftrag: "aufgabe-zuweisen", ansichten: ["fzliste", "fzuebersicht"], recht: ["fuhrpark"], re: PAPIER_FORM, passt: () => true, lesen: fahrzeugPapierLesen },
  { id: "bau_lieferschein", titel: "Lieferschein ablegen", auftrag: "aufgabe-zuweisen", ansichten: ["postfach", "plan"], recht: ["dateien"], re: LIEFER_FORM, passt: () => true, lesen: lieferscheinLesen },
  { id: "bau_tankbeleg", titel: "Tankbeleg ablegen", auftrag: "aufgabe-zuweisen", ansichten: ["postfach", "fuel", "plan"], recht: ["dateien"], re: TANK_FORM, passt: () => true, lesen: tankbelegLesen },
]);
const neueId = () => `papier-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, KEINS = () => nein("nicht_bestaetigt", "Keine Datei gewählt. Es wurde nichts geändert."), nehmen = async (p) => (await import("./FotoNehmen1225.jsx")).fotoNehmen(p), fuhrRepo = async () => (await import("../../fuhrpark/repository.js")).fuhrparkRepository, datRepo = async () => (await import("../../dateien/repository.js")).dateienRepository;
/** Erst die Datei, dann die Zeile ; scheitert die Zeile, geht die Datei wieder weg. */
export async function mitDatei(datei, breite, tun) { const F = await import("../../../lib/files.js"), id = neueId(), f = await F.prepFile(datei, breite); await F.saveFile(id, f); try { return await tun(id, txt(f.name || datei.name) || "Papier"); } catch (e) { await F.dateiEntfernen(id).catch(() => {}); throw e; } }
export const papierTueren = ({ holen: bild = nehmen } = {}) => ({
  fahrzeugPapier1226: async ({ fahrzeugId, fahrzeug, art, wort, von, ...p } = {}) => {
    const zu = ohneRecht("fuhrpark", p); if (zu) return zu; const l = await bild({ titel: `${wort} für ${fahrzeug}`, text: "Nimm ein Foto auf oder wähl ein Foto oder PDF aus. Es kommt ins Fahrzeugpostfach.", okLabel: "Ablegen", accept: "image/*,application/pdf" }); if (!l) return KEINS(); const R = await fuhrRepo();
    return schreiben(() => mitDatei(l[0], undefined, async (dateiId, name) => { const d = await R.fahrzeugDokumentAnlegen({ fahrzeugId, art, titel: `${wort}, ${name}`, dateiId, dateiName: name, wer: von, rolle: p.profil, schreibRechte: p.schreibRechte, clientRequestId: dateiId }); return { ok: true, id: d.id }; }));
  },
  fahrzeugPapier1226Zurueck: async ({ fahrzeugId, von, ergebnis, ...p } = {}) => {
    const zu = ohneRecht("fuhrpark", p); if (zu) return zu; const R = await fuhrRepo(), id = (ergebnis || {}).id, d = ((await R.uebersicht()).dokumente || []).find((x) => x && x.id === id && x.fahrzeugId === fahrzeugId); if (!d) return nein("geaendert", GEAENDERT); return schreiben(async () => { await R.fahrzeugDokumentLoeschen({ id, grund: RUECKNAHME, wer: von, rolle: p.profil, schreibRechte: p.schreibRechte }); return { ok: true }; });
  },
  lieferscheinFoto1226: async ({ baustelleKey, baustelle, note, von, ...p } = {}) => {
    const zu = ohneRecht("dateien", p); if (zu) return zu; if (!darfFoto(p.profil)) return nein("kein_recht", "Dein Profil darf hier keine Papiere ablegen."); const l = await bild({ titel: `Lieferschein ${baustelle}`, text: "Fotografier das ganze Blatt, gerade und ohne Schatten, oder wähl ein PDF aus.", okLabel: "Ablegen", accept: "image/*,application/pdf" }); if (!l) return KEINS(); const R = await datRepo();
    return schreiben(() => mitDatei(l[0], 1600, async (fileId, name) => { await R.fotoHinzufuegen(baustelleKey, { fileId, name, note, von, baustelle }, p.profil); const f = (((await R.fotosList()) || {})[baustelleKey] || []).find((x) => x && x.fileId === fileId); if (!f) throw new Error("Das Postfach hat den Lieferschein nicht angenommen."); return { ok: true, id: f.id }; }));
  },
  lieferscheinFoto1226Zurueck: async ({ baustelleKey, von, ergebnis, ...p } = {}) => {
    const zu = ohneRecht("dateien", p); if (zu) return zu; const R = await datRepo(), id = (ergebnis || {}).id; if (!(((await R.fotosList()) || {})[baustelleKey] || []).some((x) => x && x.id === id)) return nein("geaendert", GEAENDERT); return schreiben(async () => { await R.fotoLoeschen(baustelleKey, id, von, p.profil, RUECKNAHME); return { ok: true }; });
  },
  tankbelegFoto1226: async ({ baustelleKey, baustelle, betrag, ab, bis, note, ruf, von, ...p } = {}) => {
    const zu = ohneRecht("dateien", p); if (zu) return zu; if (!TANK_ROLLEN.includes(p.profil)) return nein("kein_recht", "Dein Profil darf hier keine Tankbelege ablegen."); const l = await bild({ titel: `Tankbeleg ${baustelle}`, text: "Fotografier den ganzen Beleg, gerade und ohne Schatten, oder wähl ein PDF aus.", okLabel: "Ablegen", accept: "image/*,application/pdf" }); if (!l) return KEINS();
    const [{ kraftstoffRepository: F }, { lnManagementRepository: L }] = await Promise.all([import("../../kraftstoff/repository.js"), import("../../ln/managementRepository.js")]);
    return schreiben(() => mitDatei(l[0], 1600, async (dateiId) => {
      const { beleg } = await F.tankbelegDirektAnlegen({ dateiId, belegBetrag: betrag, note, akteur: von, von: ab, bis, clientRequestId: ruf });
      try { await L.tankbelegMehrfachZuordnen({ belegId: beleg.id, ziele: [{ baustelleKey, baustelle }], note, modus: "zeitraum", anr: null, zrVon: ab, zrBis: bis, akteur: von }); } catch (e) { await F.tankbelegDirektLoeschen({ belegId: beleg.id, grund: "Nicht vollständig abgelegt", akteur: von }).catch(() => {}); throw e; }
      return { ok: true, id: beleg.id };
    }));
  },
  tankbelegFoto1226Zurueck: async ({ baustelle, von, ergebnis, ...p } = {}) => {
    const zu = ohneRecht("dateien", p); if (zu) return zu; const id = (ergebnis || {}).id, [{ kraftstoffRepository: F }, { lnManagementRepository: L }] = await Promise.all([import("../../kraftstoff/repository.js"), import("../../ln/managementRepository.js")]); if (!id) return nein("geaendert", GEAENDERT);
    return schreiben(async () => { await F.tankbelegDirektLoeschen({ belegId: id, grund: RUECKNAHME, akteur: von }); await L.tankbelegAufheben({ belegId: id, akteur: von, baustelle, grund: RUECKNAHME }); return { ok: true }; });   // der Beleg liegt danach im Papierkorb, wie beim Löschen im Postfach
  },
});
