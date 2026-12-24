// JOSAN HANDELN 15 (A4, 24.12.2026, N3) — Material : rendre, abîmer, perdre, commander, « nicht erhalten ». Appelé par handelnRessourcen.js ; les portes sont celles des écrans.
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { txt, klein, nein, maVon, orteIm, tagLesen, rufNeu, TAGWORT, RUECKNAHME } from "../handelnBueroHilfe.js";
import { fragenStatt } from "./werMacht.js"; import { holen, frisch, schreiben, recht, ohneRecht, GEAENDERT, oeffnen } from "./rsLesen.js";

export const MT_TUER = Object.freeze({ PRUEFEN: "rueckgabeAnnehmen", ZURUECK: "rueckgabeBuchen", SCHADEN: "schadenBuchen" });
const repo = async () => (await import("../../material/repository.js")).materialRepository; const logik = () => import("../../material/logic.js");
const zahl = (n) => String(n).replace(".", ","); const stueck = (n, a) => `${zahl(n)} × ${txt(a && a.name) || "Artikel"}`; const mitDaten = (o, q) => ({ ...o, welt: { ...o.welt, wissen: { ...((o.welt && o.welt.wissen) || {}), r_material: q } } });
const wo = (t) => `${zahl(t.menge)} bei ${t.name || "ohne Namen"}${t.ort ? ` (${t.ort})` : ""}`;
/** La quantité dite : « 3 Warnleuchten », « alle Helme ». */
const mengeIm = (s) => { const m = /(?:^|\s)(\d{1,4}(?:,\d{1,2})?)(?=\s*(?:x|×|stk\.?|stück)?\s+\p{L})/iu.exec(s); return m ? Number(m[1].replace(",", ".")) : /\balle\b/iu.test(s) ? "alle" : null; };
async function lage(q, a) { const L = await logik(), s = L.artikelStand(a, q.bewegungen, { verbrauch: q.verbrauch }); const bei = Object.entries(s.jeBaustelle || {}).filter(([, m]) => m > 0).flatMap(([baustelle, menge]) => { const r = L.traegerAnteile(q.bewegungen, { artikelId: a.id, baustelle, menge }); return [...r.anteile.map((t) => ({ name: txt(t.name), id: txt(t.bewegung && t.bewegung.empfaengerId), menge: t.menge, roh: baustelle, ort: baustelle === "—" ? "" : baustelle })), ...(r.rest > 0 ? [{ name: "", id: "", menge: r.rest, roh: baustelle, ort: baustelle === "—" ? "" : baustelle }] : [])]; }); return { lager: s.imLager, bei }; }
const eng = (bei, o, person) => { const ort = [...new Set(bei.map((t) => t.ort).filter(Boolean))].find((x) => klein(o.satz).includes(klein(x))); return bei.filter((t) => (!person || klein(t.name) === klein(person.name)) && (!ort || t.ort === ort)); };

export async function zurueckLesen(o0, h) {
  const p = h.person(o0); if (p.halt || p.neu) return { halt: p.halt || p.neu }; const r = await holen(o0, "rsMaterial"); if (r.halt) return r; const { q } = r, o = mitDaten(o0, q); const fehlt = h.fehlt(o.satz, o.welt); if (fehlt) return { halt: fehlt }; const l = h.artikel(o.satz, o.welt); const art = (id) => q.inventar.find((a) => a && a.id === id);
  const offen = (q.rueckgaben || []).filter((x) => x && x.status === "pruefung" && (!p.person || klein(x.maName) === klein(p.person.name)) && (!l.length || l.some((a) => a.id === x.artikelId)));
  if (offen.length) {
    const zeilen = offen.slice(0, 8).map((x) => [txt(x.maName) || "Ohne Namen", [stueck(x.menge, art(x.artikelId)), txt(x.baustelle), txt(x.zustand) && x.zustand !== "einsatzbereit" ? `Zustand: ${txt(x.zustand)}` : ""].filter(Boolean).join(", ")]); if (offen.length > 1 && !/\balle\b|rückgaben\b/iu.test(o.satz)) return { halt: `${offen.length} Rückgaben warten. Sag den Namen dazu, oder: Nimm alle Rückgaben an`, zeilen };
    if (offen.length > 8) return { zeilen, offen: [`Es sind ${offen.length}. So viele entscheidest du besser am Bildschirm.`], schritt: oeffnen("matverfolgung", "Die Rückgaben öffnen") };
    return { zeilen, offen: [`${offen.length === 1 ? "Das Material geht" : "Alles geht"} zurück ins Lager. ${offen.length === 1 ? "Die Person bekommt" : "Die Personen bekommen"} eine Nachricht.`, ...(offen.some((x) => x.fotoId) ? ["Ein Foto hängt dran. Sieh es dir vorher in „Material-QR“ an."] : [])], schritte: offen.map((x) => ({ porte: MT_TUER.PRUEFEN, args: { id: x.id, stand: `${x.status}|${x.menge}|${x.artikelId}`, ...recht(o) }, text: `Rückgabe von ${txt(x.maName) || "ohne Namen"} annehmen: ${stueck(x.menge, art(x.artikelId))}` })) };
  }
  if (/rückgabe/iu.test(o.satz) && !l.length && !p.person) return { halt: "Keine Rückgabe wartet auf eine Entscheidung." };
  const da = []; for (const a of l.length ? l : q.inventar.filter((x) => x && !x.deletedAt && !x.archiviert && txt(x.name))) for (const t of eng((await lage(q, a)).bei, o, p.person)) da.push({ a, t });
  if (!da.length) return { halt: p.person ? `${p.person.name} hat ${l.length ? "das nicht" : "kein Material"}.` : "Davon ist gerade nichts ausgegeben." }; const zeilen = da.slice(0, 8).map(({ a, t }) => [txt(a.name), wo(t)]);
  if (da.length > 1) return { halt: "Was genau kommt zurück? Nenn bitte Artikel, Person und Baustelle.", zeilen };
  const [{ a, t }] = da; if ((q.bewegungen || []).some((b) => b && b.artikelId === a.id && b.einheitNr != null && !b.storniert)) return { zeilen, offen: ["Diese Stücke haben eine eigene Nummer. Scann oder wähl sie bitte selbst."], schritt: oeffnen("matverfolgung", "Material-QR öffnen; die Rückgabe buchst du dort") };
  const gesagt = mengeIm(h.ziffern(o.satz)), menge = gesagt === "alle" || gesagt == null ? t.menge : gesagt; if (menge > t.menge) return { halt: `So viel ist dort nicht: ${wo(t)}.`, zeilen };
  const L = await logik(); const wer = txt(o.kontext.person && o.kontext.person.name); const probe = { artikelId: a.id, typ: "rueckgabe", menge, baustelle: t.ort || null, wer, ts: "9999" }; const entlastet = L.entlasteteTraeger([...q.bewegungen, probe], probe);   // le retour doit décharger cette personne-là, pas une autre du même chantier
  if (t.name && !(entlastet.length === 1 && klein(entlastet[0].name) === klein(t.name))) return { zeilen, offen: ["Auf dieser Baustelle haben mehrere Personen dasselbe Material. Buch die Rückgabe bitte dort, damit sie bei der richtigen Person zählt."], schritt: oeffnen("matverfolgung", "Material-QR öffnen; die Rückgabe buchst du dort") };
  const nein1 = L.rueckgabeFehler({ artikel: a, baustelle: t.ort || null, menge }, q.bewegungen, q.rueckgaben || [], { verbrauch: q.verbrauch }); if (nein1) return { halt: nein1, zeilen };
  return { zeilen: [["Artikel", txt(a.name)], ["Bisher", wo(t)], ["Kommt zurück", zahl(menge)]], offen: ["Buch das erst, wenn das Material wieder da ist."], schritt: { porte: MT_TUER.ZURUECK, args: { artikelId: a.id, menge, baustelle: t.ort || null, ruf: rufNeu(), ...recht(o) }, text: `${stueck(menge, a)}${t.name ? ` von ${t.name}` : ""} zurück ins Lager buchen` } };
}

export async function defektLesen(o0, h) {
  const r = await holen(o0, "rsMaterial"); if (r.halt) return r; const { q } = r, o = mitDaten(o0, q); const fehlt = h.fehlt(o.satz, o.welt); if (fehlt) return { halt: fehlt }; const l = h.artikel(o.satz, o.welt); if (l.length !== 1) return { halt: l.length ? "Mehrere Artikel heißen so. Nenn bitte den ganzen Namen." : "Welcher Artikel? Nenn ihn bitte so wie im Material." };
  const [a] = l, s = await lage(q, a), weg = /weg|verschwund|verlor|geklaut|gestohl/iu.test(o.satz), p = h.person(o); if (p.halt) return { halt: p.halt }; const zeilen = [["Artikel", txt(a.name)], ["Im Lager", zahl(s.lager)], ["Ausgegeben", s.bei.length ? s.bei.map(wo).join(" · ") : "nichts"]];
  if (!s.bei.length) return { zeilen, offen: [`Davon ist nichts ausgegeben, es liegt alles im Lager. ${weg ? "Einen Verlust" : "Einen Schaden"} im Lager trägst du beim Bestand ein.`], schritt: oeffnen("material", "Das Material öffnen") };
  const da = eng(s.bei, o, p.person); if (da.length !== 1) return { halt: da.length ? "Bei wem? Nenn bitte die Person oder die Baustelle." : `${p.person ? p.person.name : "Dort"} hat davon nichts.`, zeilen }; const [t] = da; if (!t.ort) return { zeilen, offen: ["Bei dieser Ausgabe steht keine Baustelle."], schritt: oeffnen("material", "Das Material öffnen") };
  const gesagt = mengeIm(h.ziffern(o.satz)), menge = gesagt === "alle" ? t.menge : gesagt || 1; if (menge > t.menge) return { halt: `So viel ist dort nicht: ${wo(t)}.`, zeilen }; const grund = txt(o0.satz).replace(/[.!]+$/u, "");
  return { zeilen: [...zeilen, ["Betroffen", `${zahl(menge)}${t.name ? ` bei ${t.name}` : ""}, ${t.ort}`], ["Grund", grund]], offen: [weg ? "Der Bestand wird um diese Menge kleiner." : "Die Menge zählt danach als defekt."],
    schritt: { porte: MT_TUER.SCHADEN, args: { artikelId: a.id, art: weg ? "verlust" : "schaden", baustelle: t.ort, menge, grund, empfaenger: t.name || null, empfaengerId: t.id || null, draussen: t.menge, ruf: rufNeu(), ...recht(o) }, text: `${weg ? "Den Verlust" : "Den Schaden"} buchen: ${stueck(menge, a)}` } };
}

const BIS = new RegExp(`\\bbis\\s+(?:zum\\s+|am\\s+)?(${TAGWORT})`, "iu");
/** L'app ne commande pas : la commande devient une tâche du Material, avec un jour. */
export async function bestellenLesen(o0, h) {
  const r = await holen(o0, "rsMaterial"); if (r.halt) return r; const { q } = r, o = mitDaten(o0, q); const l = h.artikel(o.satz, o.welt); if (l.length > 1) return { halt: "Mehrere Artikel heißen so. Nenn bitte den ganzen Namen." }; const a = l[0] || null, wort = h.wort(o.satz), was = a ? txt(a.name) : wort && wort[0].toUpperCase() + wort.slice(1); if (!was) return { halt: "Was soll bestellt werden? Nenn bitte Menge und Artikel." };
  const m = mengeIm(h.ziffern(o.satz)), menge = typeof m === "number" ? m : null; const b = BIS.exec(o.satz), bis = b ? tagLesen(b[1], o.jetzt) : berlinTagPlus(berlinTag(o.jetzt), 7); if (!bis) return { halt: "Dieser Tag ist schon vorbei." }; const zeilen = [["Artikel", was], ["Menge", menge ? zahl(menge) : "nicht genannt"], ...(a ? [["Im Lager", zahl((await lage(q, a)).lager)]] : []), ["Bis", anzeigeTag(bis)]]; if (!menge) return { halt: `Wie viele? Zum Beispiel: Bestell 10 ${a ? txt(a.name) : was} nach`, zeilen };
  const { darfAufgabeZuweisen } = await import("../../koordination/logic.js"); if (!darfAufgabeZuweisen(o.kontext.drole)) return { halt: "Bestellen kann die App nicht, und dein Profil weist keine Aufgaben zu.", zeilen, weiter: fragenStatt("material", `${zahl(menge)} × ${was} nachbestellen, bis ${anzeigeTag(bis)}`) }; const titel = `${zahl(menge)} × ${was} nachbestellen`;
  return { zeilen, offen: ["Die App bestellt nicht selbst beim Händler. Es wird eine Aufgabe für das Material."], schritt: { porte: "aufgabeAnlegen", args: { an: "material", titel, bis, ruf: rufNeu(), profil: o.kontext.drole }, text: `Die Aufgabe anlegen: ${titel}` } };
}

/** « Material nicht erhalten » : la plus ancienne Meldung se règle par une sortie du Lager. */
export async function nichtErhaltenLesen(o) {
  const r = await holen(o, "rsMaterial"); if (r.halt) return r; const { q } = r; const { meldungLesen, meldungStand, NICHT_ERHALTEN_STAND } = await import("../../material/nichterhalten.js"); const l = (q.nichtErhalten || []).map(meldungLesen).filter((m) => m && meldungStand(m, q.bewegungen, { inventar: q.inventar, now: o.jetzt }) === NICHT_ERHALTEN_STAND.OFFEN).sort((a, b) => txt(a.gemeldetAm).localeCompare(txt(b.gemeldetAm)));
  if (!l.length) return { halt: "Keine Meldung über nicht erhaltenes Material ist offen." }; const m = l[0], a = q.inventar.find((x) => x && !x.deletedAt && (m.artikelId ? x.id === m.artikelId : klein(x.name) === klein(m.artikel))), leute = maVon(o.welt).filter((x) => x && klein(x.name) === klein(m.person)), menge = Number(m.menge) || 1; const lager = a ? (await lage(q, a)).lager : null;
  const zeilen = [["Offen", String(l.length)], ["Älteste", [m.menge ? `${zahl(m.menge)} ×` : "", txt(m.artikel)].filter(Boolean).join(" ")], ["Für", [txt(m.person), txt(m.baustelle), m.datum ? anzeigeTag(txt(m.datum).slice(0, 10)) : ""].filter(Boolean).join(", ")], ...(m.gemeldetAm ? [["Gemeldet am", anzeigeTag(berlinTag(new Date(m.gemeldetAm)))]] : []), ...(lager != null ? [["Im Lager", zahl(lager)]] : [])]; const orte = orteIm(o.welt);
  const warum = !a ? "Dieser Artikel steht nicht im Material." : leute.length !== 1 ? "Die Person ist nicht eindeutig." : !orte.some((x) => klein(x) === klein(m.baustelle)) ? "Diese Baustelle steht nicht mehr im Plan." : null; if (warum) return { zeilen, offen: [warum], schritt: oeffnen("material", "Das Material öffnen und die Meldung dort bearbeiten") };
  if (menge > lager) return { halt: `Im Lager ${lager === 1 ? "liegt" : "liegen"} nur ${zahl(lager)}. Zum Beispiel: Bestell ${zahl(menge)} ${txt(a.name)} nach`, zeilen };
  return { zeilen, offen: ["Damit ist die Meldung erledigt."], schritt: { porte: "materialAusgeben", args: { artikelId: a.id, menge, baustelle: txt(m.baustelle), empfaenger: txt(leute[0].name), empfaengerId: txt(leute[0].id), geplantFuer: null, orte, ruf: rufNeu(), ...recht(o) }, text: `${stueck(menge, a)} an ${txt(leute[0].name)} ausgeben` } };
}

export const mtTueren = () => ({
  [MT_TUER.PRUEFEN]: async ({ id, stand, profil: rolle, schreibRechte, von } = {}) => {
    const { q, zu } = await frisch("rsMaterial"); if (zu) return zu; const x = (q.rueckgaben || []).find((y) => y && y.id === id); if (!x) return nein("weg", "Diese Rückgabe gibt es nicht mehr."); if (`${x.status}|${x.menge}|${x.artikelId}` !== stand) return nein("geaendert", "Diese Rückgabe ist inzwischen entschieden oder geändert.");
    const R = await repo(); return schreiben(async () => { await R.rueckgabeEntscheiden({ id, status: "akzeptiert", wer: von, notiz: null, rolle, schreibRechte }); return { ok: true, id }; });
  },
  rueckgabeAnnehmenZurueck: async ({ id, profil: rolle, schreibRechte, von } = {}) => { const R = await repo(); return schreiben(async () => { await R.rueckgabeNeuEntscheiden({ id, status: "abgelehnt", wer: von, grund: RUECKNAHME, rolle, schreibRechte }); return { ok: true }; }); },
  [MT_TUER.ZURUECK]: async ({ artikelId, menge, baustelle, ruf, von, ...rest } = {}) => { const zu = ohneRecht("material", rest); if (zu) return zu; const R = await repo(); return schreiben(async () => { const b = await R.bewegungBuchen({ artikelId, typ: "rueckgabe", baustelle, menge, wer: von, zustand: "einsatzbereit", notiz: null, clientRequestId: ruf }); return { ok: true, id: b.id }; }); },
  rueckgabeBuchenZurueck: async ({ ergebnis, von, ...rest } = {}) => wegBuchen(ergebnis, von, rest),
  [MT_TUER.SCHADEN]: async ({ artikelId, art, baustelle, menge, grund, empfaenger, empfaengerId, draussen, ruf, profil: rolle, schreibRechte, von } = {}) => {
    const { q, zu } = await frisch("rsMaterial"); if (zu) return zu; const a = q.inventar.find((x) => x && x.id === artikelId); if (!a) return nein("weg", "Diesen Artikel gibt es nicht mehr."); const t = (await lage(q, a)).bei.find((x) => x.ort === baustelle && klein(x.name) === klein(empfaenger)); if (!t || t.menge !== draussen) return nein("geaendert", GEAENDERT);
    const R = await repo(); return schreiben(async () => { const b = await R.verlustBuchen({ artikelId, art, baustelle, menge, grund, wer: von, empfaenger, empfaengerId, rolle, schreibRechte, clientRequestId: ruf }); return { ok: true, id: b.id }; });
  },
  schadenBuchenZurueck: async ({ ergebnis, von, ...rest } = {}) => wegBuchen(ergebnis, von, rest),
});
async function wegBuchen(ergebnis, von, rest) {
  const zu = ohneRecht("material", rest); if (zu) return zu; const f = await frisch("rsMaterial"); if (f.zu) return f.zu; const id = (ergebnis || {}).id; if (!f.q.bewegungen.some((b) => b && b.id === id)) return nein("weg", "Diese Buchung ist nicht mehr da."); const R = await repo(); return schreiben(async () => { await R.bewegungLoeschen(id, von, RUECKNAHME); return { ok: true }; });
}
