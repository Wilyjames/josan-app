// ============================================================
//  JOSAN · LA FICHE ET LE CONTRAT (A6, 24.12.2026, ordre du Chef) : clé `josan:zwilling_eins_1223` (appelé par handelnBuero.js).
//  « Ändere die Telefonnummer von … auf … », « Stell … ab 01.02. auf Teilzeit 80 um », « Setz die Wochenstunden von … auf 35 ab … »,
//  « Setz den Urlaubsanspruch von … auf 28 ». La carte montre l'ancien et le nouveau ; après le « Ja », la même écriture que l'écran : fiche relue,
//  un seul champ changé, ligne au Verlauf. Un mois clos reste clos. Entfernen (Austritt) : l'écran demande le mot LÖSCHEN, Josan montre et ouvre.
// ============================================================
import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js";
import { stammGruppeDarf, darfSchreiben, schreibRechteAktuell, DROLE_LABEL } from "../../../lib/roles.js"; import { darfLohnsaetzePflegen, stammdatenLesen, stammdatenSchreiben } from "../../../lib/lohnsaetze.js";
import { VERTRAGSARTEN, vertragsart, vertragWechsel, vertragAm } from "../../../lib/vertrag.js"; import { wochenstundenSetzen, vertragsWochenstunden, wochenstundenEintraege } from "../../../lib/vertragsWochen.js";
import { berlinTag, anzeigeTag } from "../../../lib/dates.js"; import { STUFE } from "../../../lib/assistent/auftraege.js";
import { txt, klein, nein, RUECKNAHME, maVon, sdVon, stand } from "../handelnBueroHilfe.js"; import { schichten, schichtZeile } from "../handelnBueroMehr.js"; import { zeitraumLesen, personenLesen, namen, ohneNamen } from "./personalHilfe.js";

export const AKTE_TUER = Object.freeze({ FELD: "personFeldSetzen", VERTRAG: "vertragsartSetzen", STUNDEN: "wochenstundenSetzen", KONTO: "urlaubskontoSetzen" });
const NICHT = "Diese Person steht gerade nicht in den Stammdaten. Es wird nichts geändert.", PANNE = "Die Personen sind nicht gelesen: Der Server hat zweimal nicht geantwortet. Es wird nichts geändert.", wort = (v) => (v == null || v === "" ? "leer" : String(v));
const rechte = (o) => (sdVon(o.welt) || {}).schreibrechte || o.kontext.schreibRechte || schreibRechteAktuell();
const FELD = Object.freeze({
  tel: { titel: "Telefon", re: /\b(?:telefon\p{L}*|handy\p{L}*|mobil\p{L}*|rufnummer)/iu }, email: { titel: "E-Mail", re: /\b(?:e-?mail|mail)(?:-?adresse)?(?![\p{L}])/iu },
  geburtstag: { titel: "Geburtstag", re: /\b(?:geburtstag|geburtsdatum)/iu, tag: true }, eintritt: { titel: "Eintritt", re: /\b(?:eintritt\p{L}*|eintrittsdatum)/iu, tag: true }, start: { titel: "Startpunkt", re: /\b(?:startpunkt|wohnort|anschrift|adresse|wohnadresse)/iu } });
const zeig = (f, v) => (!v ? "leer" : FELD[f].tag && /^\d{4}-\d{2}-\d{2}$/.test(v) ? anzeigeTag(v) : v);
/** « … auf X », « …: X », « … ist jetzt X », « trag … X … ein » ; la phrase sans cette valeur, où se cherchent les noms. */
function wertIm(satz) {
  const s = txt(satz).replace(/[\s.!]+$/u, ""); const m = /^(.*?):\s+(\S.*)$/u.exec(s) || /^(.*\S)\s+auf\s+(\S.*?)(?:\s+(?:um|ein|fest))?$/iu.exec(s) || /^(.*\S)\s+(?:ist|lautet)\s+(?:jetzt|nun|ab\s+jetzt)\s+(\S.*)$/iu.exec(s) || /^(.*?)\s+(\S+@\S+|\+?\d[\d\s/()-]{5,}\d|\d{1,2}\.\d{1,2}\.\d{4})\s+ein$/iu.exec(s);
  return m ? { kopf: m[1], wert: txt(m[2]) } : { kopf: s, wert: "" };
}
const vollerTag = (s) => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(s); if (!m) return ""; const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])); return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[1] ? d.toISOString().slice(0, 10) : ""; };

async function feldLesen(o) {
  const f = Object.keys(FELD).find((k) => FELD[k].re.test(wertIm(o.satz).kopf)), { kopf, wert } = wertIm(o.satz), drole = o.kontext.drole, titel = FELD[f].titel;
  if (!stammGruppeDarf(f === "email" ? "email" : "mitarbeiter", drole, rechte(o))) return { halt: `${titel} ändert dein Profil nicht. Das macht die Verwaltung.` };
  const p = personenLesen(kopf, o.welt); if (p.halt) return p; const x = p.personen[0], m = x && maVon(o.welt).find((y) => txt(y.id) === x.maId), bsp = `Zum Beispiel: Ändere die Telefonnummer von ${x ? x.name : "Max Muster"} auf 0170 1234567`;
  if (!x || p.personen.length > 1) return { halt: `${x ? "Bitte nur eine Person nennen." : "Wily braucht die Person."} ${bsp}` }; if (!m) return { halt: NICHT };
  if (!wert) return { halt: `Der neue Wert fehlt. ${bsp}`, zeilen: [["Person", x.name], [titel, zeig(f, m[f])]] };
  const hin = f === "tel" && /\bhinten\s+(\d+)\s+(?:statt|nicht)\s+(\d+)/iu.exec(wert), da = hin && txt(m.tel); if (hin && !da.replace(/\D/gu, "").endsWith(hin[2])) return { halt: da ? `Die Nummer endet nicht auf ${hin[2]}. Nenn bitte die ganze neue Nummer.` : "Hier ist noch keine Nummer eingetragen. Nenn bitte die ganze Nummer.", zeilen: [["Person", x.name], [titel, zeig(f, m[f])]] };
  let neu = hin ? `${da.replace(/\D+$/u, "").slice(0, -hin[2].length)}${hin[1]}` : wert; const offen = [], heute = berlinTag(o.jetzt), zeilen = (n) => [["Person", x.name], [`${titel} bisher`, zeig(f, m[f])], [`${titel} neu`, zeig(f, n)]];
  if (f === "tel") { const { normTel } = await import("../../../lib/format.js"), z = neu.replace(/\D/gu, "").length; if (z < 6 || z > 15) return { halt: "Die Telefonnummer ist nicht vollständig.", zeilen: zeilen(neu) }; neu = normTel(neu); }
  if (f === "email") { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(wert)) return { halt: "Die E-Mail ist nicht vollständig.", zeilen: zeilen(wert) }; const { emailWarnungen } = await import("../../stammdaten/kontoFix1208.js"); offen.push(...emailWarnungen({ m, neu: wert, konto: null, mitarbeiter: maVon(o.welt) }), "Ob schon ein Konto mit der alten Adresse besteht, steht in den Stammdaten."); }
  if (FELD[f].tag) { neu = vollerTag(wert); const { eintrittFehler } = await import("../../stammdaten/eintritt.js"), { geburtstagSchritt } = await import("../../stammdaten/maAnlage.js"); const fe = !neu ? "Das ist kein gültiger Tag. Schreib ihn so: 01.02.2027" : f === "eintritt" ? eintrittFehler(neu, heute) : geburtstagSchritt(neu, heute).schreiben ? "" : "Der Geburtstag ist kein gültiger Tag."; if (fe) return { halt: fe, zeilen: zeilen(neu || wert) }; }
  if (txt(m[f]) === neu) return { halt: "Das steht schon so da.", zeilen: zeilen(neu) }; if (f === "start") offen.push("Die berechneten Strecken dieser Person werden neu gemessen.");
  return { zeilen: zeilen(neu), offen, schritt: { porte: AKTE_TUER.FELD, args: { maId: x.maId, name: x.name, feld: f, vorher: m[f] ?? "", neu, profil: drole }, text: `${titel} von ${x.name} ändern` } };
}

/** La Vertragsart dite, seulement si une seule du catalogue convient. */
export function vertragsartIm(s) {
  const t = klein(s), ohne = /ohne\s+zuschl/u.test(t), art = /vollzeit/u.test(t) ? "vollzeit" : /teilzeit/u.test(t) ? "teilzeit" : /werkstudent/u.test(t) ? "werkstudent" : /minijob|geringf/u.test(t) ? "geringfuegig" : ""; if (!art) return { l: [] };
  const h = (/(?:vollzeit|teilzeit|werkstudent|minijob|geringf\p{L}*)\D{0,12}?(\d{2,3})(?!\.)/u.exec(t) || /(\d{2,3})\s*(?:h|std|stunden)/u.exec(t) || [])[1]; return { l: VERTRAGSARTEN.filter((v) => v.id.startsWith(art) && (!h || v.stunden === Number(h)) && (art !== "teilzeit" || v.id.endsWith("_oz") === ohne)) };
}
async function lohnRecht(o) { return darfSchreiben("lohn", o.kontext.drole, rechte(o)) && darfLohnsaetzePflegen(o.kontext.drole) ? null : { halt: `Verträge und Vertragsstunden ändert dein Profil nicht. Das macht: ${["lohn", "chefin"].filter((d) => d !== o.kontext.drole && darfLohnsaetzePflegen(d)).map((d) => DROLE_LABEL[d]).join(" oder ") || "Geschäftsführung"}.` }; }
const abIm = (s, jetzt) => { const m = /\b(?:ab|zum|seit)\s+(.+)$/iu.exec(s), v = m && zeitraumLesen(m[1], jetzt); return v ? v.von : null; };

async function vertragLesen(o) {
  const nicht = await lohnRecht(o); if (nicht) return nicht; const p = personenLesen(o.satz, o.welt); if (p.halt) return p; const { l } = vertragsartIm(o.satz), bsp = "Zum Beispiel: Stell Max Muster ab 01.02. auf Teilzeit 80 um";
  if (!p.personen.length || !l.length) return { halt: `Wily braucht ${[!p.personen.length && "die Person", !l.length && "die Vertragsart"].filter(Boolean).join(" und ")}. ${bsp}`, zeilen: [["Vertragsarten", VERTRAGSARTEN.map((v) => v.label).join(" · ")]] };
  if (l.length > 1) return { halt: `Mehrere Vertragsarten passen: ${l.map((v) => v.label).join(" · ")}. Nenn bitte die Stunden.` }; const [{ vertragMonatZu }, { vertragAbDatumAn, ersterDesFolgemonats }] = await Promise.all([import("../../lohn/vertragAbFrage.js"), import("../../lohn/vertragAbDatum.js")]);
  const heute = berlinTag(o.jetzt), ma = p.personen.map((x) => maVon(o.welt).find((m) => txt(m.id) === x.maId)); if (ma.some((m) => !m)) return { halt: NICHT }; const gesagt = abIm(ohneNamen(o.satz, p.personen), o.jetzt), ab = gesagt || (vertragAbDatumAn() && ma.some((m) => m.vertrag) ? ersterDesFolgemonats(heute) : heute), neu = l[0], um = ma.filter((m) => m.vertrag !== neu.id);
  const zeilen = [["Neuer Vertrag", neu.label], ["Gilt ab", anzeigeTag(ab)], ...ma.map((m) => [txt(m.name), `bisher ${(vertragsart(vertragAm(m, ab)) || {}).label || "kein Vertrag"}`])]; if (!um.length) return { halt: "Dieser Vertrag gilt schon.", zeilen };
  const zu = await (o.lesen.vertragMonatZu || vertragMonatZu)(ab.slice(0, 7)); if (zu) return { halt: zu, zeilen };
  return { zeilen, offen: [...(gesagt ? [] : ["Du hast kein Datum genannt."]), "Bis zum Vortag gilt der bisherige Vertrag. Soll-Stunden, Krankengeld und Urlaubsanspruch folgen dem neuen.", "Der Stundensatz ändert sich nicht."],
    schritt: { porte: AKTE_TUER.VERTRAG, args: { faelle: um.map((m) => ({ maId: m.id, name: txt(m.name), vorher: { vertrag: m.vertrag || "", vertragVerlauf: m.vertragVerlauf || null } })), neu: neu.id, ab, profil: o.kontext.drole }, text: `${neu.label} für ${namen(um.map((m) => txt(m.name)))} ab ${anzeigeTag(ab)}` } };
}
async function stundenLesen(o) {
  const nicht = await lohnRecht(o); if (nicht) return nicht; const p = personenLesen(o.satz, o.welt); if (p.halt) return p; const m = /\bauf\s+(\d{1,3}(?:[.,]\d)?)(?![\d.])/iu.exec(o.satz) || /(\d{1,3}(?:[.,]\d)?)\s*(?:h\b|std|stunden)/iu.exec(o.satz), h = m ? Number(m[1].replace(",", ".")) : 0, sd = sdVon(o.welt), ab = abIm(ohneNamen(o.satz, p.personen), o.jetzt) || berlinTag(o.jetzt);
  if (!p.personen.length || !(h > 0 && h <= 168)) return { halt: `Wily braucht ${[!p.personen.length && "die Person", !(h > 0 && h <= 168) && "die Stunden je Woche"].filter(Boolean).join(" und ")}. Zum Beispiel: Setz die Wochenstunden von Max Muster auf 35 ab 01.02.` };
  const ma = p.personen.map((x) => maVon(o.welt).find((y) => txt(y.id) === x.maId)), zeilen = [["Neu je Woche", `${String(h).replace(".", ",")} Stunden`], ["Gilt ab", anzeigeTag(ab)], ...ma.map((y) => { const w = vertragsWochenstunden(sd, y, ab, +sd.zielStunden || undefined); return [txt(y.name), `bisher ${String(w.stunden).replace(".", ",")} Stunden${w.quelle === "eigen" ? "" : w.quelle === "vertragsart" ? ", aus der Vertragsart" : ", Standard"}`]; })];
  const { vertragMonatZu } = await import("../../lohn/vertragAbFrage.js"), zu = await (o.lesen.vertragMonatZu || vertragMonatZu)(ab.slice(0, 7));
  return { zeilen, offen: [...(zu ? ["In diesem Zeitraum ist schon ein Monat abgeschlossen. Seine Abrechnung ändert sich dadurch nicht."] : []), "Das Stundenkonto rechnet ab diesem Tag damit."],
    schritt: { porte: AKTE_TUER.STUNDEN, args: { faelle: ma.map((y) => ({ maId: y.id, name: txt(y.name), vorher: (wochenstundenEintraege(sd, y.id).find((e) => e.ab === ab) || {}).stunden ?? "" })), stunden: h, ab, profil: o.kontext.drole }, text: `${String(h).replace(".", ",")} Wochenstunden für ${namen(ma.map((y) => txt(y.name)))} ab ${anzeigeTag(ab)}` } };
}
async function kontoLesen(o) {
  if (!darfSchreiben("urlaubkonto", o.kontext.drole, rechte(o))) return { halt: `Das Urlaubskonto ändert dein Profil nicht. Das macht: ${["verwaltung", "lohn", "chefin"].filter((d) => darfSchreiben("urlaubkonto", d, rechte(o))).slice(0, 2).map((d) => DROLE_LABEL[d]).join(" oder ")}.` };
  const p = personenLesen(o.satz, o.welt); if (p.halt) return p; const feld = /übertrag/iu.test(o.satz) ? "uebertrag" : "anspruch", titel = feld === "uebertrag" ? "Übertrag" : "Urlaubsanspruch", m = /\bauf\s+(\d{1,2}(?:[.,]\d)?)(?![\d.])/iu.exec(o.satz) || /(\d{1,2}(?:[.,]\d)?)\s*(?:urlaubs)?tage?\b/iu.exec(o.satz), x = p.personen[0];
  if (p.personen.length !== 1 || !m) return { halt: `Wily braucht ${[p.personen.length !== 1 && "eine Person", !m && "die Tage"].filter(Boolean).join(" und ")}. Zum Beispiel: Setz den Urlaubsanspruch von Max Muster auf 28 Tage` };
  const { wert: vw } = await selbstLesen(() => (o.lesen.verwaltung ? o.lesen.verwaltung() : stand("state:verwaltung"))); if (!vw) return { halt: "Die Urlaubskonten sind nicht gelesen: Der Server hat zweimal nicht geantwortet. Es wird nichts geändert." }; const da = (vw.urlaubKonto || {})[x.maId], k = da || { jahr: Number(berlinTag(o.jetzt).slice(0, 4)) };   // S2 25.12 : noch kein Konto → derselbe Schreibweg wie im Schirm legt es an, mit der gesagten Zahl
  const j = (/\b(20\d{2})\b/.exec(o.satz) || [])[1], neu = Number(m[1].replace(",", ".")), zeilen = [["Person", x.name], ["Jahr", String(k.jahr)], [`${titel} bisher`, k[feld] == null || k[feld] === "" ? "aus dem Vertrag" : `${k[feld]} Tage`], [`${titel} neu`, `${neu} Tage`], ...(da ? [] : [["Urlaubskonto", "wird neu angelegt"]])];
  if (j && Number(j) !== Number(k.jahr)) return { halt: `Das Konto steht auf ${k.jahr}. Den Wechsel auf ${j} machst du bitte im Schirm „Urlaub“.`, zeilen }; if (k[feld] !== "" && k[feld] != null && Number(k[feld]) === neu) return { halt: "Das steht schon so da.", zeilen };
  return { zeilen, schritt: { porte: AKTE_TUER.KONTO, args: { maId: x.maId, name: x.name, feld, vorher: k[feld] ?? "", neu, jahr: Number(k.jahr), ...(da ? {} : { angelegt: true }), profil: o.kontext.drole }, text: `${titel} von ${x.name} auf ${neu} Tage setzen` } };
}
async function entfernenLesen(o) {
  if (!stammGruppeDarf("mitarbeiter", o.kontext.drole, rechte(o))) return { halt: "Personen entfernt dein Profil nicht. Das macht die Verwaltung." }; const p = personenLesen(o.satz, o.welt); if (p.halt) return p; if (p.personen.length !== 1) return { halt: "Bitte genau eine Person nennen." };
  const x = p.personen[0], l = schichten(o, x.name, berlinTag(o.jetzt), "2999-12-31"); const aus = (/(\d{2}\.\d{2}\.\d{4})/u.exec(o.satz) || [])[1]; return { zeilen: [["Person", x.name], ...(aus ? [["Austritt", aus]] : []), schichtZeile(l)], offen: ["Das lässt sich nicht zurücknehmen. Der Schirm fragt deshalb nach dem Wort LÖSCHEN."], schritt: { porte: "gehZu", args: { ziel: "stamm", view: "stamm" }, text: "Die Stammdaten öffnen; entfernen tust du dort" } };
}

// ---- les portes ---------------------------------------------------------------
const zahl = (v) => (v === "" || v == null ? "" : Number(v)), gleich = (a, b) => JSON.stringify(a ?? "") === JSON.stringify(b ?? "");
/** La fiche fraîche, un seul changement, la porte de l'écran (`stammdatenSchreiben`) ; `aendern` rend la nouvelle fiche ou un refus. */
export async function stammAendern(profil, darf, aendern) {
  const [{ sSet, sSeriell }, { normSd }, { nachSchreibenNeuLesen }] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/lohn.js"), import("../../../lib/leseFehler.js")]);
  const r = await sSeriell("app:stammdaten", async () => {
    const { wert: s } = await selbstLesen(() => stand("app:stammdaten")); if (!s || !Array.isArray(s.mitarbeiter)) return nein("nicht_gelesen", PANNE); const frisch = normSd(await stammdatenLesen()); if (!darf(frisch.schreibrechte || null)) return nein("recht", "Das gehört nicht zu deinem Bereich.");
    const neu = aendern(frisch); if (neu.refus) return neu; const ok = await stammdatenSchreiben(neu, { schreiben: sSet, drole: profil }); return ok === false ? nein("nicht_gespeichert", "Der Server hat die Änderung abgelehnt.") : { ok: true };
  }); nachSchreibenNeuLesen(["app:stammdaten"]); return r;
}
const GEAENDERT = nein("geaendert", "Das wurde inzwischen geändert. Es wird nichts überschrieben.");
const spur = async (zeile) => { const { logEreignis } = await import("../../../lib/verlauf.js"); await logEreignis(zeile).catch(() => {}); };
const lohnDarf = (profil) => (r) => darfSchreiben("lohn", profil, r || undefined) && darfLohnsaetzePflegen(profil);
async function feldSetzen({ maId, name, feld, vorher, neu, profil, grund }) {
  if (!FELD[feld]) return nein("feld", "Dieses Feld ändert Wily nicht."); const r = await stammAendern(profil, (w) => stammGruppeDarf(feld === "email" ? "email" : "mitarbeiter", profil, w), (sd) => { const m = sd.mitarbeiter.find((x) => x && x.id === maId); if (!m) return nein("weg", "Diese Person ist nicht mehr da."); if (!gleich(m[feld], vorher)) return GEAENDERT; return { ...sd, mitarbeiter: sd.mitarbeiter.map((x) => (x === m ? { ...m, [feld]: neu } : x)) }; });
  if (!r.ok) return r; let hinweis = null; await spur({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: maId, vorher: wort(vorher), nachher: wort(neu), ...(grund ? { grund } : {}), details: { feld, name } });
  if (feld === "start") { try { const { distanzRepository } = await import("../../einsatzsteuerung/repository.js"); const n = await distanzRepository.adresseGeaendert({ alt: vorher, neu }, null); if (n) hinweis = `${n} Strecken verworfen, weil die Adresse neu ist`; } catch (e) { console.warn("[distanz] invalidierung", e); } }
  return { ok: true, hinweis };
}
/** Die DATEV-Personalnummer einer Person : dieselbe Prüfung, dasselbe Recht und dieselbe Spur wie die Spalte « DATEV-PNr. » der Stundenlöhne (Z4, 25.12.2026). */
export async function datevPnrSetzen({ maId, name, vorher = "", neu, profil, grund = "" }) {
  const { datevPnrSpeichern, datevPnrSperre } = await import("../../../lib/datevPersonalnr.js"), sperre = datevPnrSperre(profil); if (sperre) return nein("recht", sperre);
  const r = await stammAendern(profil, lohnDarf(profil), (sd) => { const m = sd.mitarbeiter.find((x) => x && x.id === maId); if (!m) return nein("weg", "Diese Person ist nicht mehr da."); if (String(m.datevPersonalnr ?? "").trim() !== String(vorher ?? "").trim()) return GEAENDERT; const y = datevPnrSpeichern(sd, maId, neu); return y.ok ? { ...sd, mitarbeiter: sd.mitarbeiter.map((x) => (x === m ? { ...m, datevPersonalnr: y.wert || undefined } : x)) } : nein("ungueltig", y.hinweis); });
  if (r.ok) await spur({ domaene: "lohn", aktion: "datev_personalnr_geaendert", ref: { mitarbeiter: name }, vorher: vorher || null, nachher: neu || null, ...(grund ? { grund } : {}), details: { mitarbeiter: name } }); return r;
}
/** Wer ein Name aus dem Plan sein kann : die fast gleich geschriebenen zuerst, dann das ganze Personal, dann die Ausgetretenen (Z2, 25.12.2026). */
export async function planNameLeute(planName) {
  const [{ normSd }, { namenNah }, { namensTeile }] = await Promise.all([import("../../../lib/lohn.js"), import("../../statistik/namenGrund1225.js"), import("../../../lib/namenAusPlan1225.js")]), sd = normSd(await stammdatenLesen()), t = namensTeile(planName), da = new Set(sd.mitarbeiter.map((m) => m && m.id));
  const l = [...sd.mitarbeiter.filter((m) => m && m.id && m.name).map((m) => ({ id: String(m.id), name: String(m.name).trim(), weg: false })), ...Object.entries(sd.austritte || {}).filter(([id, e]) => e && e.name && !da.has(id)).map(([id, e]) => ({ id, name: String(e.name).trim(), weg: true }))];
  return l.map((p) => ({ ...p, nah: namenNah(t, namensTeile(p.name)) })).sort((a, b) => b.nah - a.nah || a.weg - b.weg || a.name.localeCompare(b.name, "de"));
}
/** « Dieser Name im Plan ist diese Person » : an der Person gemerkt, der Plan bleibt. Ein Name gehört höchstens einer Person. `an: false` nimmt es zurück. */
export async function planNameSetzen({ maId, name, planName, an, profil, grund = "" }) {
  const { namensSchluessel } = await import("../../../lib/format.js"), k = namensSchluessel(planName), ohne = (x) => (Array.isArray(x.planNamen) ? x.planNamen : []).filter((n) => namensSchluessel(n) !== k); if (!k) return nein("leer", "Es ist kein Name angegeben.");
  const neu = (x, ihre) => { const l = [...ohne(x), ...(ihre && an ? [k] : [])], { planNamen: _alt, ...rest } = x; return l.length ? { ...rest, planNamen: l } : rest; }, trifft = (x, ihre) => ihre || (Array.isArray(x.planNamen) && ohne(x).length !== x.planNamen.length);
  const r = await stammAendern(profil, lohnDarf(profil), (sd) => {
    const weg = sd.austritte || {}, da = sd.mitarbeiter.some((m) => m && m.id === maId); if (!da && !weg[maId]) return nein("weg", "Diese Person ist nicht mehr da.");
    if (an && sd.mitarbeiter.some((m) => m && namensSchluessel(m.name) === k)) return nein("name", "Diesen Namen trägt inzwischen jemand im Personal.");
    return { ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m && trifft(m, m.id === maId) ? neu(m, m.id === maId) : m)), ...(sd.austritte ? { austritte: Object.fromEntries(Object.entries(weg).map(([id, e]) => [id, e && trifft(e, !da && id === maId) ? neu(e, !da && id === maId) : e])) } : {}) };
  });
  const { logEreignis } = await import("../../../lib/verlauf.js"); if (r.ok) await logEreignis({ domaene: "lohn", aktion: "plan_name_zugeordnet", ref: { mitarbeiter: name }, vorher: an ? null : planName, nachher: an ? planName : null, ...(grund ? { grund } : {}), details: { mitarbeiter: name } }).catch(() => {}); return r;
}
async function vertragSetzen({ faelle, neu, ab, profil }) {
  const { vertragMonatZu } = await import("../../lohn/vertragAbFrage.js"), zu = await vertragMonatZu(ab.slice(0, 7)); if (zu) return nein("monat_zu", zu); let getan = [];
  const r = await stammAendern(profil, lohnDarf(profil), (sd) => { getan = []; const je = new Map(faelle.map((f) => [f.maId, f])); if (faelle.some((f) => { const m = sd.mitarbeiter.find((x) => x && x.id === f.maId); return !m || !gleich(m.vertrag, f.vorher.vertrag) || !gleich(m.vertragVerlauf, f.vorher.vertragVerlauf); })) return GEAENDERT; return { ...sd, mitarbeiter: sd.mitarbeiter.map((m) => { if (!m || !je.has(m.id)) return m; const p = { ...m, ...vertragWechsel(m, neu, ab) }; getan.push({ maId: m.id, nachher: { vertrag: p.vertrag || "", vertragVerlauf: p.vertragVerlauf || null } }); return p; }) }; });
  if (!r.ok) return r; for (const f of faelle) await spur({ domaene: "lohn", aktion: "vertragsart_geaendert", ref: { mitarbeiter: f.name }, vorher: f.vorher.vertrag || null, nachher: neu, details: { mitarbeiter: f.name, gueltigAb: ab } }); return { ok: true, getan };
}
async function vertragZurueck({ faelle, neu, ab, profil, ergebnis }) {
  const { vertragMonatZu } = await import("../../lohn/vertragAbFrage.js"), zu = await vertragMonatZu(ab.slice(0, 7)); if (zu) return nein("monat_zu", zu); const je = new Map(((ergebnis && ergebnis.getan) || []).map((g) => [g.maId, g.nachher])), alt = new Map(faelle.map((f) => [f.maId, f.vorher])); if (!je.size) return nein("nichts", "Hier ist nichts zurückzunehmen.");
  const r = await stammAendern(profil, lohnDarf(profil), (sd) => ([...je].some(([id, n]) => { const m = sd.mitarbeiter.find((x) => x && x.id === id); return !m || !gleich(m.vertrag, n.vertrag) || !gleich(m.vertragVerlauf, n.vertragVerlauf); }) ? GEAENDERT : { ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m && je.has(m.id) ? { ...m, vertrag: alt.get(m.id).vertrag || undefined, vertragVerlauf: alt.get(m.id).vertragVerlauf || undefined } : m)) }));
  if (r.ok) for (const f of faelle) await spur({ domaene: "lohn", aktion: "vertragsart_geaendert", ref: { mitarbeiter: f.name }, vorher: neu, nachher: f.vorher.vertrag || null, grund: RUECKNAHME, details: { mitarbeiter: f.name, gueltigAb: ab } }); return r;
}
async function stundenSetzen({ faelle, stunden, ab, profil }, grund = null) {
  const da = (sd, id) => (wochenstundenEintraege(sd, id).find((e) => e.ab === ab) || {}).stunden ?? ""; const r = await stammAendern(profil, lohnDarf(profil), (sd) => (faelle.some((f) => !gleich(zahl(da(sd, f.maId)), zahl(f.vorher))) ? GEAENDERT : faelle.reduce((s, f) => wochenstundenSetzen(s, f.maId, ab, f.neu ?? stunden), sd)));
  if (r.ok) for (const f of faelle) await spur({ domaene: "lohn", aktion: "vertragsvolumen_geaendert", ref: { mitarbeiter: f.name }, vorher: f.vorher, nachher: f.neu ?? stunden, ...(grund ? { grund } : {}), details: { mitarbeiter: f.name, einheit: "h/Woche", gueltigAb: anzeigeTag(ab) } }); return r;
}
async function kontoSetzen({ maId, feld, vorher, neu, jahr, name, angelegt = false }) {
  const [{ verwaltungRepository }, { verlaufAkteur }, { urlaubOpJeton }] = await Promise.all([import("../../verwaltung/repository.js"), import("../../../lib/verlauf.js"), import("../../verwaltung/urlaubOp.js")]), { wert: vw } = await selbstLesen(() => stand("state:verwaltung")), k = vw && ((vw.urlaubKonto || {})[maId] || (angelegt ? { jahr } : null)); if (!k) return nein("nicht_gelesen", "Das Urlaubskonto ist nicht gelesen. Es wird nichts geändert.");
  if (Number(k.jahr) !== jahr || !gleich(k[feld], vorher)) return GEAENDERT; const basis = { anspruch: k.anspruch ?? "", genommen: k.genommen ?? "", uebertrag: k.uebertrag ?? "", ...(k.urlaubOpsNr != null ? { opsNr: +k.urlaubOpsNr || 0 } : {}) };
  await verwaltungRepository.urlaubSpeichern(maId, { anspruch: basis.anspruch, genommen: basis.genommen === "" ? 0 : basis.genommen, uebertrag: basis.uebertrag === "" ? 0 : basis.uebertrag, jahr, basis, opId: urlaubOpJeton(), [feld]: neu }, (verlaufAkteur() || {}).name || null);
  try { const { queryClient } = await import("../../../data/queryClient.js"); queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* l'écran se relit seul */ } return { ok: true, name };
}
export const akteTueren = () => ({
  [AKTE_TUER.FELD]: (a) => feldSetzen(a), personFeldZurueck: (a) => feldSetzen({ ...a, vorher: a.neu, neu: a.vorher, grund: RUECKNAHME }),
  [AKTE_TUER.VERTRAG]: vertragSetzen, vertragsartZurueck: vertragZurueck,
  [AKTE_TUER.STUNDEN]: (a) => stundenSetzen(a), wochenstundenZurueck: (a) => stundenSetzen({ ...a, faelle: a.faelle.map((f) => ({ ...f, vorher: a.stunden, neu: f.vorher })) }, RUECKNAHME),
  [AKTE_TUER.KONTO]: kontoSetzen, urlaubskontoZurueck: (a) => kontoSetzen({ ...a, vorher: a.neu, neu: a.vorher }),
});

// ---- les phrases ---------------------------------------------------------------
const VERB = "^(?:bitte\\s+)?(?:änder|aender|setz|stell|trag|korrigier|aktualisier|berichtig|erhöh|leg|gib|mach|wechs)\\S*\\b", KEIN = /\b(?:aufgabe|baustelle|kunde|kunden|fahrzeug|unterkunft|projekt|schicht|erinnerung|frist)\b/iu, g = (id, titel, re, lesen, mehr = {}) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, schirme: ["stamm"], re, passt: (s) => !KEIN.test(s), lesen, ...mehr });
export const AKTE_GESTEN = Object.freeze([
  g("vertragsart", "Vertrag ändern", new RegExp(`${VERB}.*(?:vollzeit|teilzeit|werkstudent|minijob|geringfügig)`, "iu"), vertragLesen, { schirme: ["loehne"] }),
  g("wochenstunden", "Wochenstunden ändern", new RegExp(`${VERB}.*\\b(?:wochenstunden|vertragsstunden|stunden\\s+(?:pro|je|in\\s+der)\\s+woche)`, "iu"), stundenLesen, { schirme: ["loehne"] }),
  g("urlaubskonto", "Urlaubskonto ändern", new RegExp(`^(?!.*(?:zeitkonto|azk|arbeitszeitkonto))(?:${VERB}.*(?:\\burlaubsanspruch|(?:\\burlaubs|\\s)übertrag))`, "iu"), kontoLesen, { schirme: ["urlaubverw"] }),
  g("person_entfernen", "Person entfernen", /^(?:bitte\s+)?(?:entfern|lösch|nimm)\S*\s+(?:(?:den|die|herrn?|frau)\s+)?(?:mitarbeiter(?:in)?|person)\s/iu, entfernenLesen, { stufe: STUFE.ZEIGEN, auftrag: "oeffnen" }),
  g("person_feld", "Angabe ändern", new RegExp(`(?:${VERB}|^(?:die|der|das)\\s(?=.*\\s(?:ist|lautet)\\s+(?:jetzt|nun|ab\\s+jetzt)\\s)).*(?:telefon|handy|mobil|rufnummer|e-?mail|\\bmail|geburtstag|geburtsdatum|eintritt|startpunkt|wohnort|anschrift|adresse)`, "iu"), feldLesen, { passt: (s, welt) => !KEIN.test(s) && !!Object.keys(FELD).find((k) => FELD[k].re.test(wertIm(s).kopf)) && maVon(welt).length > 0 }),
]);
