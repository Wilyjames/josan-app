// ============================================================
//  JOSAN · PAPIERS, SCHUTZAUSRÜSTUNG, NOUVELLES DE LA VERWALTUNG (A6, 24.12.2026) : clé `josan:zwilling_eins_1223` (handelnBuero.js, par personal.js).
//  « Trag bei … den Nachweis Erste Hilfe ein, gültig bis 12.11.2029 », « Trag die Ausgabe ein: Stiefel 44 für … », « Bestell für …: Hose, Handschuhe »,
//  « Erinnere … an die Krankmeldung vom Arzt », « Schreib allen mit abgelaufenem Führerschein: … », « Schreib allen draußen: … », « Schreib eine Bescheinigung ».
//  Chaque écriture passe par la porte de l'écran (verwaltung/repository.js, psaAusgabeBestand.js), après le « Ja » ; le retour est dans PERSONAL_WIDERRUF.
//  Une date sans fichier n'est pas une pièce vérifiée : la carte le dit. Un résultat d'examen ne s'écrit et ne se dit jamais.
// ============================================================
import { darfSchreiben, schreibRechteAktuell, DROLE_LABEL } from "../../../lib/roles.js"; import { anzeigeTag, berlinTag, berlinTagPlus, isoDay, dayDate } from "../../../lib/dates.js"; import { allEinsaetze } from "../../../lib/woche.js";
import { txt, klein, nein, rufNeu, RUECKNAHME, sdVon, maVon, stand, nachrichten, alsMuster } from "../handelnBueroHilfe.js"; import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js"; import { antwortBauen, blattBauen } from "./rechnen.js";
import { kurz, namen, personenLesen, zeitraumLesen, ohneNamen } from "./personalHilfe.js"; import { antraegeLesen, UNGELESEN, weitergeben, kern } from "./personalAbwesenheit.js"; import { istBuero } from "../../../lib/einsatzbereich.js";

export const PAPIER_TUER = Object.freeze({ NACHWEIS: "nachweisEintragen", AUSGABE: "psaAusgabeEintragen", BESTELLUNG: "psaBestellungAnlegen", EXCEL: "excelLaden" });
export const rechte = (o) => (sdVon(o.welt) || {}).schreibrechte || o.kontext.schreibRechte || schreibRechteAktuell(), darf = (o) => darfSchreiben("verwaltung", o.kontext.drole, rechte(o)), teilen = (s) => { const m = /^(.*?):\s+(\S.*)$/u.exec(txt(s)); return m ? { kopf: m[1], text: txt(m[2]).replace(/[\s.!]+$/u, "") } : { kopf: txt(s).replace(/[\s.!]+$/u, ""), text: "" }; };
export const verwaltungLesen = async (o) => (await selbstLesen(() => (o.lesen.verwaltung ? o.lesen.verwaltung() : stand("state:verwaltung")))).wert, PANNE = "Die Verwaltung ist nicht gelesen: Der Server hat zweimal nicht geantwortet. Es wird nichts geändert.", nichtMein = (was) => ({ halt: `${was} macht dein Profil nicht. Das macht die Verwaltung.` });
const lebt = (x) => x && !x.deletedAt, flach = (s) => ` ${klein(s).replace(/ß/gu, "ss").replace(/[^\p{L}\d]+/gu, " ").trim()} `;
/** Le type nommé dans la phrase : le nom entier, sinon tous ses mots longs, sinon un sigle (« G25 », « SiPo ») qu'un seul type porte. */
const kurzName = (t) => txt(t.name).replace(/\([^)]*\)/gu, " ");   // « BÜP-Schein (Übung) » heißt im Mund « BÜP-Schein »
export function typGenannt(satz, typen) {
  const s = flach(satz), da = (typen || []).filter((t) => lebt(t) && txt(t.name)), ganz = da.filter((t) => s.includes(flach(t.name)) || (/\(/u.test(t.name) && flach(kurzName(t)).trim() && s.includes(flach(kurzName(t))))).sort((a, b) => b.name.length - a.name.length); if (ganz.length) return [ganz[0]];
  const w = (t) => flach(txt(t.name).replace(/\([^)]*\)/gu, " ")).trim().split(" ").filter((x) => (x.length >= 4 && !/^(?:nachweis|schein|ausweis|dokument|bescheinigung)$/u.test(x)) || /^\p{L}\d+$/u.test(x)), passt = (x) => s.includes(` ${x} `) || (x.length >= 6 && s.includes(` ${x.replace(/(?:schein|nachweis|ausweis)$/u, "")}`)) || s.trim().split(" ").some((y) => y.length >= 4 && x.startsWith(y));
  return da.filter((t) => w(t).length && w(t).every(passt));
}

// ---- 1. un Nachweis avec sa date ------------------------------------------------
async function nachweisLesen(o) {
  if (!darf(o)) return nichtMein("Nachweise eintragen"); const bsp = "Zum Beispiel: Trag bei Max Muster den Nachweis Erste Hilfe ein, gültig bis 12.11.2029", p = personenLesen(o.satz, o.welt); if (p.halt) return p; const v = await verwaltungLesen(o); if (!v || !Array.isArray(v.dokumentTypen)) return { halt: PANNE };
  const x = p.personen[0], l = typGenannt(ohneNamen(o.satz, p.personen), v.dokumentTypen), typ = l.length === 1 ? l[0] : null, m = /(\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2}))(?!\d)/u.exec(o.satz), z = m ? zeitraumLesen(m[1], o.jetzt) : null, bis = z ? z.von : null, heute = berlinTag(o.jetzt);
  const { istMedizinisch } = await import("../../verwaltung/logic.js"), { liestGesundheit } = await import("../../verwaltung/medizinSicht.js"); if (typ && istMedizinisch(typ.kategorie) && !liestGesundheit(o.kontext.drole)) return nichtMein("Gesundheits-Nachweise eintragen");
  const zeilen = [["Person", x && p.personen.length === 1 ? x.name : "fehlt"], ["Nachweis", typ ? txt(typ.name) : "fehlt"], ["Gültig bis", bis ? anzeigeTag(bis) : "fehlt"]];
  if (l.length > 1) return { halt: `Welcher Nachweis? ${kurz(l.map((t) => txt(t.name)))}.`, zeilen }; if (!typ) return { halt: `Diesen Nachweis gibt es bei den Dokumenten nicht. Angelegt sind: ${kurz(v.dokumentTypen.filter((t) => lebt(t) && !istMedizinisch(t.kategorie)).map((t) => txt(t.name)), 6)}.`, zeilen };
  if (!x || p.personen.length !== 1 || !bis) return { halt: `Wily braucht ${[(!x || p.personen.length !== 1) && "eine Person", !bis && "das Datum mit Jahr"].filter(Boolean).join(" und ")}. ${bsp}`, zeilen }; if (bis < heute) return { halt: "Dieses Datum ist schon vorbei.", zeilen };
  const da = (v.maDokumente || []).filter((d) => lebt(d) && txt(d.mitarbeiterId) === x.maId && d.typId === typ.id); if (da.some((d) => txt(d.ablaufAm).slice(0, 10) === bis)) return { halt: "Das steht schon so da.", zeilen }; const alt = da.map((d) => txt(d.ablaufAm).slice(0, 10)).filter(Boolean).sort().at(-1); if (alt) zeilen.splice(2, 0, ["Bisher gültig bis", anzeigeTag(alt)]);
  return { zeilen, offen: ["Der Eintrag ist ohne Datei und noch nicht geprüft. Lade das Papier unter „Dokumente“ dazu hoch und prüf es dort."], schritt: { porte: PAPIER_TUER.NACHWEIS, args: { id: rufNeu(), maId: x.maId, name: x.name, typId: typ.id, typName: txt(typ.name), bis, profil: o.kontext.drole }, text: `${txt(typ.name)} für ${x.name} eintragen, gültig bis ${anzeigeTag(bis)}` } };
}
async function nachweisSetzen({ id, maId, name, typId, bis, profil }) {
  const [{ verwaltungRepository }, { verlaufAkteur }] = await Promise.all([import("../../verwaltung/repository.js"), import("../../../lib/verlauf.js")]);
  try { const d = await verwaltungRepository.dokumentSpeichern({ id, mitarbeiterId: maId, typId, ausgestelltAm: null, ablaufAm: bis, akteur: (verlaufAkteur() || {}).name || DROLE_LABEL[profil] || null }); await nachlesen(); return { ok: true, id: (d && d.id) || id, hinweis: name || null }; } catch (e) { return fehler(e); }
}
export const nachlesen = async () => { try { const { queryClient } = await import("../../../data/queryClient.js"); queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* l'écran se relit seul */ } };
export const wer = async (profil) => { const { verlaufAkteur } = await import("../../../lib/verlauf.js"); return (verlaufAkteur() || {}).name || DROLE_LABEL[profil] || null; };
/** Un refus de la porte se dit ; une panne du réseau se lève (l'appelant la juge). */
export const fehler = async (e) => { const [{ urteil, ANTWORT_FEHLT }, { spurJetzt }] = await Promise.all([import("../../../lib/assistent/antwortFehlt.js"), import("../../../lib/antwortSpur.js")]); return urteil(e, spurJetzt()).art === "nein" ? nein("abgelehnt", txt(e && e.message) || "Der Server hat die Änderung abgelehnt.") : nein(ANTWORT_FEHLT.code, ANTWORT_FEHLT.text); };

// ---- 2. ce qui est remis à une personne, ce qui est commandé ----------------------
const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, zehn: 10 };
/** « Hose Größe 48 und Handschuhe, 2 Helme » → [{ menge, was }]. */
export function sachenIm(text) {
  return txt(text).replace(/\s*,\s*(?:in\s+)?(?=(?:gr\.?|größe|grösse|groesse)\s*(?:\d|x{0,3}[sml](?!\p{L})))/giu, " ").replace(/\b(?:gr|größe|grösse|groesse)\.?\s*(?=\p{L}{0,4}\d|x{0,3}[sml]\b)/giu, "Größe ").split(/\s*(?:,|;|\bund\b|\bsowie\b)\s*/iu).map((s) => txt(s.replace(/^(?:die|den|das|der|neue[nrs]?|auch|noch|bitte)\s+/iu, ""))).filter(Boolean).map((s) => {
    const m = /^(\d{1,3}|\p{L}+)\s*(?:x|×|stück|stk\.?|paar)?\s+(.+)$/iu.exec(s), n = m ? (/^\d/u.test(m[1]) ? Number(m[1]) : ZAHL[klein(m[1])]) : null, was = txt((n ? m[2] : s).replace(/^(?:neue[nrs]?|paar)\s+/iu, "").replace(/(\p{L})\s+(\d{2})$/u, "$1 Größe $2")).replace(/Größe Größe/gu, "Größe"); return { menge: n || 1, was: was ? was[0].toUpperCase() + was.slice(1) : "" };
  }).filter((x) => x.was);
}
const sachText = (l) => l.map((x) => `${x.menge} × ${x.was}`).join(", ");
/** L'article du stock que ces mots désignent, si un seul convient (nom, puis taille). */
export function artikelZu(was, artikel) {
  const gr = (/Größe\s+(\S+)/u.exec(was) || [])[1], stamm = (w) => klein(w).replace(/(?:e?n|e|s)$/u, ""), w = stamm(was.replace(/\s*Größe\s+\S+/u, "").split(/\s+/u).at(-1) || ""), l = (artikel || []).filter((a) => lebt(a) && w.length >= 3 && klein(a.name).includes(w)), g = gr ? l.filter((a) => klein(a.groesse) === klein(gr) || new RegExp(`(^|\\s)${alsMuster(gr)}(\\s|$)`, "iu").test(txt(a.name))) : l; return g.length === 1 ? g[0] : null;
}
async function ausgabeLesen(o) {
  const { psaAusgabeAn, psaAusgabeSchreibrecht } = await import("../../verwaltung/psaAusgabe.js"); if (!psaAusgabeSchreibrecht(o.kontext.drole)) return nichtMein("Eine Ausgabe von Schutzausrüstung eintragen"); if (!psaAusgabeAn()) return { halt: "Die Ausgabe mit Unterschrift ist in der App ausgeschaltet." };
  const { kopf, text } = teilen(o.satz), p = personenLesen(o.satz.replace(/:\s/u, " ").replace(/\bvon\s+(?=Schutzausrüstung)/giu, ""), o.welt); if (p.halt) return p; const x = p.personen[0], heute = berlinTag(o.jetzt), z = zeitraumLesen(ohneNamen(`${kopf} ${text}`, p.personen).replace(/\bGröße\s+\d+/giu, ""), o.jetzt), tag = z && z.von === z.bis ? z.von : heute;
  const l = sachenIm(ohneNamen(text, p.personen).replace(/\b(?:für|an|am|heute|gestern|vom|bekommen|erhalten|ausgegeben)\b/giu, " ").replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " ")), zeilen = [["Person", x && p.personen.length === 1 ? x.name : "fehlt"], ["Bekommen", l.length ? sachText(l) : "fehlt"], ["Tag", anzeigeTag(tag)]];
  if (!x || p.personen.length !== 1 || !l.length) return { halt: "Wily braucht eine Person und was sie bekommen hat. Zum Beispiel: Trag die Ausgabe von Schutzausrüstung ein: 1 Stiefel Größe 44 für Max Muster", zeilen }; if (tag > heute) return { halt: "Dieser Tag kommt erst noch. Trag die Ausgabe ein, wenn die Person die Sachen hat.", zeilen };
  const v = await verwaltungLesen(o), A = v && Array.isArray(v.psaArtikel) ? v.psaArtikel : [], { psaStornoAn } = await import("../../verwaltung/psaAusgabeBestand.js"), bucht = psaStornoAn(); const mit = l.map((s) => { const a = artikelZu(s.was, A); return { ...s, artikelId: a ? a.id : null, name: a ? [txt(a.name), txt(a.groesse)].filter(Boolean).join(" ") : s.was, da: a ? +a.bestand || 0 : null }; });
  const knapp = mit.filter((s) => s.da != null && s.da < s.menge); return { zeilen: [...zeilen, ...(bucht && mit.some((s) => s.artikelId) ? [["Aus dem Bestand", mit.filter((s) => s.artikelId).map((s) => `${s.name}: ${s.da}`).join(", ")]] : [])], offen: [...(knapp.length ? [`Laut Bestand ist nicht genug da: ${knapp.map((s) => s.name).join(", ")}.`] : []), `${x.name} bekommt eine Nachricht und unterschreibt in der App.`],
    schritt: { porte: PAPIER_TUER.AUSGABE, args: { ruf: rufNeu(), maId: x.maId, name: x.name, tag, sachen: mit.map(({ menge, name, artikelId }) => ({ menge, name, artikelId })), profil: o.kontext.drole }, text: `Die Ausgabe an ${x.name} eintragen` } };
}
async function ausgabeSetzen({ ruf, maId, tag, sachen, profil }) {
  const [{ ausgabeAnlegen, psaAusgabeSchreibrecht, ausgabeFehlerText }, { ausgabeMitBestandAnlegen, psaStornoAn }, { verwaltungRepository }] = await Promise.all([import("../../verwaltung/psaAusgabe.js"), import("../../verwaltung/psaAusgabeBestand.js"), import("../../verwaltung/repository.js")]); if (!psaAusgabeSchreibrecht(profil)) return nein("recht", "Das gehört nicht zu deinem Bereich.");
  const getan = [], worte = [], an = psaStornoAn(); for (const [i, s] of sachen.entries()) { try { const { r, bestand } = await ausgabeMitBestandAnlegen({ anlegen: ausgabeAnlegen, buchen: (a) => verwaltungRepository.psaArtikelAusgabeBuchen(a), an, eingabe: { mitarbeiterId: maId, artikelName: s.name, artikelRef: s.artikelId, menge: s.menge, datum: tag, clientRequestId: `${ruf}:${i}` } }); getan.push({ id: r && r.id, artikelId: s.artikelId }); if (bestand && !bestand.ok) worte.push(`${s.name}: Der Bestand ist nicht abgebucht (${txt(bestand.text)})`); } catch (e) { return { ...nein("nicht_alles", `${s.name}: ${ausgabeFehlerText(e)}`), getan, teil: getan.length > 0 }; } }
  await nachlesen(); return { ok: true, getan, hinweis: worte.join(" · ") || null };
}
async function ausgabeZurueck({ ergebnis }) {
  const getan = ((ergebnis && ergebnis.getan) || []).filter((g) => g && g.id); if (!getan.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); const [{ stornoMitBestand, psaStornoAn, stornoFehlerText }, { verwaltungRepository }] = await Promise.all([import("../../verwaltung/psaAusgabeBestand.js"), import("../../verwaltung/repository.js")]); if (!psaStornoAn()) return nein("aus", "Eine Ausgabe lässt sich in der App gerade nicht stornieren.");
  for (const g of getan) { try { await stornoMitBestand({ buchen: (a) => verwaltungRepository.psaArtikelAusgabeBuchen(a), id: g.id, artikelRef: g.artikelId, grund: RUECKNAHME }); } catch (e) { return nein("abgelehnt", stornoFehlerText(e)); } } await nachlesen(); return { ok: true };
}
/** « Bestell 5 Warnwesten nach » : Menge und Sache stehen im Satz, ohne Doppelpunkt. */
const ohneRahmen = (s, personen) => { let k = ` ${txt(s)} `; for (const x of personen) for (const w of txt(x.name).split(/\s+/u)) k = k.replace(new RegExp(`(^|\\s)${w.replace(/[^\p{L}\d-]/gu, "")}(?=[\\s,])`, "iu"), "$1"); return k.replace(/(^|\s)(?:bitte|(?:nach)?bestell\p{L}*|(?:die\s+|neue\s+)?(?:schutzausrüstung|psa|arbeitskleidung)|nach|mal|uns|für|noch|von)(?=[\s,.!]|$)/giu, "$1").replace(/[\s.!,]+$/u, "").replace(/\s+/gu, " ").trim(); };
async function bestellungLesen(o) {
  if (!darf(o)) return nichtMein("Schutzausrüstung bestellen"); const { kopf, text } = teilen(o.satz), p = personenLesen(kopf, o.welt); if (p.halt) return p; const l = sachenIm(text || ohneRahmen(kopf, p.personen)), fuer = p.personen.map((x) => x.name), zeilen = [...(fuer.length ? [["Für", namen(fuer)]] : []), ["Bestellen", l.length ? sachText(l) : "fehlt"]];
  if (!l.length) return { halt: "Was soll bestellt werden? Zum Beispiel: Bestell Schutzausrüstung für Max Muster: 1 Hose Größe 48, 1 Paar Handschuhe", zeilen }; const v = await verwaltungLesen(o); if (!v) return { halt: PANNE, zeilen }; const mit = l.map((s) => { const a = artikelZu(s.was, v.psaArtikel); return { ...s, artikelId: a ? a.id : null, name: a ? [txt(a.name), txt(a.groesse)].filter(Boolean).join(" ") : s.was, da: a ? +a.bestand || 0 : null }; }), da = mit.filter((s) => s.da >= s.menge && s.da != null);
  return { zeilen, offen: [...(da.length ? [`Das ist noch im Bestand: ${da.map((s) => `${s.name} (${s.da})`).join(", ")}.`] : []), "Wily trägt die Bestellung in der App ein, mit Stand „offen“. Beim Lieferanten bestellst du selbst; Preis und Lieferant trägst du dort nach."],
    schritt: { porte: PAPIER_TUER.BESTELLUNG, args: { ruf: rufNeu(), notiz: fuer.length ? `für ${namen(fuer)}` : "", sachen: mit.map(({ menge, name, artikelId }) => ({ menge, name, artikelId })), profil: o.kontext.drole }, text: mit.length === 1 ? "Die Bestellung eintragen" : `Die ${mit.length} Bestellungen eintragen` } };
}
async function bestellungSetzen({ ruf, notiz, sachen, profil }) {
  if (!darfSchreiben("verwaltung", profil, schreibRechteAktuell())) return nein("recht", "Das gehört nicht zu deinem Bereich."); const { verwaltungRepository } = await import("../../verwaltung/repository.js"), getan = [];
  for (const [i, s] of sachen.entries()) { try { const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: s.artikelId, artikelName: s.name, menge: s.menge, status: "offen", notiz, clientRequestId: `${ruf}:${i}` }); getan.push(b.id); } catch (e) { return { ...(await fehler(e)), getan, teil: getan.length > 0 }; } } await nachlesen(); return { ok: true, getan };
}
async function bestellungZurueck({ profil, ergebnis }) {
  const l = (ergebnis && ergebnis.getan) || []; if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); const { verwaltungRepository } = await import("../../verwaltung/repository.js"), akteur = await wer(profil), v = await stand("state:verwaltung"), B = (v && v.psaBestellungen) || []; if (B.some((b) => l.includes(b.id) && b.status !== "offen")) return nein("geaendert", "Eine dieser Bestellungen ist schon weiter. Es wird nichts gelöscht.");
  for (const id of l) { try { await verwaltungRepository.psaBestellungLoeschen(id, { grund: RUECKNAHME, akteur }); } catch (e) { return fehler(e); } } await nachlesen(); return { ok: true };
}
/** Une remise rendue : le registre des Ausgaben n'a pas de retour ; le dépôt du Material, si. La demande part là-bas, avec le « Ja ». */
async function rueckgabeLesen(o) {
  const p = personenLesen(o.satz, o.welt); if (p.halt) return p; const r = await weitergeben(o, "urlaub", await kern(), "macht", "material"); return { ...r, offen: ["Die Rückgabe bucht das Material. Bei der Schutzausrüstung selbst gibt es in der App nur Ausgabe und Storno."] };
}

// ---- 3. des nouvelles ----------------------------------------------------------------
const AU_TEXT = "Bitte schick uns deine Krankmeldung vom Arzt. Du kannst sie in der App hochladen.";
/** Le papier du médecin qui manque : seulement chez qui il manque, avec la règle de l'écran (krankOhneAU). */
async function auErinnern(o) {
  const k = await kern(); if (!k.darfAbwesenheitErfassen(o.kontext.drole)) return weitergeben(o, "krank", k, "macht"); const p = personenLesen(o.satz, o.welt); if (p.halt) return p; const roh = await antraegeLesen(o); if (!Array.isArray(roh)) return UNGELESEN; const { krankOhneAU } = await import("../../abwesenheit/logic.js"), heute = berlinTag(o.jetzt);
  const l = krankOhneAU(roh.filter(lebt), o.jetzt).filter((a) => !a.abgeschlossen && txt(a.von).slice(0, 10) <= heute && (!p.personen.length || p.personen.some((x) => (txt(a.maId) && x.maId ? txt(a.maId) === x.maId : klein(x.name) === klein(a.name))))); if (!l.length) return { halt: p.personen.length ? `Von ${namen(p.personen.map((x) => x.name))} fehlt keine Krankmeldung vom Arzt.` : "Es fehlt keine Krankmeldung vom Arzt." };
  return nachrichten(l.map((a) => ({ maId: txt(a.maId), name: txt(a.name), text: AU_TEXT })), { kontext: o.kontext, welt: o.welt, erinnern: true, zeilen: [["Fehlende Krankmeldungen", String(new Set(l.map((a) => klein(a.name))).size)]] });
}
/** « … allen mit abgelaufenem Führerschein: … », « … allen draußen: … » : la liste vient de l'app, le texte de la personne. */
async function gruppeLesen(o) {
  const { kopf, text } = teilen(o.satz), draussen = /\b(?:draußen|draussen|im\s+einsatz|auf\s+(?:den\s+)?baustellen)\b/iu.test(kopf), alle = maVon(o.welt).filter((m) => lebt(m) && m.aktiv !== false && !istBuero(m)), heute = berlinTag(o.jetzt); let leute, zeilen;
  if (draussen) { const bis = berlinTagPlus(heute, 13), da = new Set(((o.welt.data && o.welt.data.weeks) ? allEinsaetze(o.welt.data) : []).filter((e) => { const t = tagVon(e); return t >= heute && t <= bis; }).map((e) => klein(e.name))); leute = alle.filter((m) => da.has(klein(m.name))); zeilen = [["Wer", "alle mit einer Schicht in den nächsten 14 Tagen"]]; if (!leute.length) return { halt: "In den nächsten 14 Tagen ist niemand eingeplant.", zeilen }; }
  else {
    if (!darf(o)) return nichtMein("Diese Liste lesen"); const v = await verwaltungLesen(o); if (!v || !Array.isArray(v.dokumentTypen)) return { halt: PANNE }; const { istMedizinisch, laeuftAbListe } = await import("../../verwaltung/logic.js"), T = typGenannt(kopf, v.dokumentTypen.filter((t) => !istMedizinisch(t.kategorie))); if (T.length !== 1) return { halt: `Welcher Nachweis? ${kurz((T.length ? T : v.dokumentTypen.filter((t) => lebt(t) && !istMedizinisch(t.kategorie))).map((t) => txt(t.name)), 6)}.` };
    const l = laeuftAbListe(v.maDokumente || [], v.dokumentTypen, alle, o.jetzt).filter((d) => d.typId === T[0].id && !d.maFehlt); leute = alle.filter((m) => l.some((d) => txt(d.mitarbeiterId) === txt(m.id))); zeilen = [["Wer", `${txt(T[0].name)} abgelaufen oder bald fällig`]]; if (!leute.length) return { halt: `${txt(T[0].name)}: Bei niemandem ist etwas abgelaufen oder bald fällig.`, zeilen };
  }
  if (!text) return { halt: "Was soll Wily schreiben? Sag es nach einem Doppelpunkt.", zeilen: [...zeilen, [`An (${leute.length})`, kurz(leute.map((m) => txt(m.name)), 8)]] };
  const r = nachrichten(leute.map((m) => ({ maId: txt(m.id), name: txt(m.name), text: text[0].toUpperCase() + text.slice(1) })), { kontext: o.kontext, welt: o.welt, zeilen }); return { ...r, offen: r.offen || [] };
}
const tagVon = (e) => { const d = dayDate(e.monday, e.tag); return d ? isoDay(d) : ""; };

// ---- 4. un texte prêt à copier ------------------------------------------------------------
/** Arbeitsbescheinigung et autres Schreiben : le texte, avec ce que la fiche dit ; ce qu'elle ne dit pas reste un blanc nommé. Rien n'est envoyé. */
const NICHTS_RAUS = "Wily hat nichts verschickt und nichts abgelegt. Unterschreiben muss ein Mensch";
const KUNDE_AN = /\b(?:für|an)\s+(?:(?:den|unseren)\s+)?kunden?\s/iu, nurThema = (t) => txt(t).split(/\s+/u).length <= 6 && !/(?:^|\s)(?:ist|sind|war|wird|werden|hat|haben|kann|muss|soll|endet|beginnt|gilt|bekommt)(?!\p{L})/iu.test(t), ohnePunkt = (t) => txt(t).replace(/[.!]+$/u, "");
/** SMART-1 26.12 : derselbe Text zum Kopieren, an einen Kunden der Stammdaten. Nichts geht hinaus ; Rechnungen und Mahnungen bleiben in Lexoffice. */
async function kundenSchreiben(o) {
  const { stammGruppeDarf } = await import("../../../lib/roles.js"); if (!stammGruppeDarf("stamm", o.kontext.drole, rechte(o))) return nichtMein("Schreiben an Kunden vorbereiten"); const alle = ((sdVon(o.welt) || {}).kunden || []).map((k) => txt(k && typeof k === "object" ? k.name : k)).filter(Boolean), kopf = klein(teilen(o.satz).kopf), da = alle.filter((k) => kopf.includes(klein(k))).sort((a, b) => b.length - a.length)[0];
  if (!da) { if (!alle.length) return { halt: "In den Stammdaten steht kein Kunde." }; const T0 = teilen(o.satz), dass = (/,?\s+(dass\s+.+)$/iu.exec(T0.kopf) || [])[1], ende = dass ? `, ${ohnePunkt(dass)}` : T0.text ? `: ${ohnePunkt(T0.text)}` : ""; return { zeilen: [], antwort: antwortBauen("An welchen Kunden?", { mehr: ["Tippe einen Namen an"], chips: alle.slice(0, 30).map((k) => ({ text: k, frage: `Bereite ein Schreiben an den Kunden ${k} vor${ende}` })) }) }; } const inhalt = (/,?\s+dass\s+(.+)$/iu.exec(teilen(o.satz).kopf) || [])[1], thema = ohnePunkt(teilen(o.satz).text); if (/mahn|zahlungserinnerung|rechnung/iu.test(o.satz)) return { halt: "Rechnungen und Mahnungen schreibt ihr in Lexoffice. Dorthin schickt Wily nichts." };
  return { zeilen: [], antwort: blattBauen(`Schreiben an ${da}, zum Kopieren`, [anzeigeTag(berlinTag(o.jetzt)), thema ? `Betreff: ${thema}` : "", "Sehr geehrte Damen und Herren,", inhalt ? `hiermit teilen wir mit, dass ${ohnePunkt(inhalt)}.` : "(Hier steht dein Text)", "Mit freundlichen Grüßen"], [NICHTS_RAUS]) };
}
async function schreibenLesen(o) {
  if (KUNDE_AN.test(teilen(o.satz).kopf)) return kundenSchreiben(o);
  const { stammGruppeDarf } = await import("../../../lib/roles.js"); if (!stammGruppeDarf("mitarbeiter", o.kontext.drole, rechte(o))) return nichtMein("Schreiben für Personen vorbereiten"); const p = personenLesen(o.satz, o.welt); if (p.halt) return p; const x = p.personen[0], m = x && maVon(o.welt).find((y) => txt(y.id) === x.maId); if (!m || p.personen.length !== 1) return { halt: "Für wen? Zum Beispiel: Schreib eine Arbeitsbescheinigung für Max Muster" };
  const { vertragVon } = await import("../../../lib/vertrag.js"), v = vertragVon(m), heute = anzeigeTag(berlinTag(o.jetzt)), seit = txt(m.eintritt) ? anzeigeTag(txt(m.eintritt).slice(0, 10)) : "", luecken = [!seit && "der Eintritt"].filter(Boolean), inhalt = (/,?\s+dass\s+(.+)$/iu.exec(teilen(o.satz).kopf) || [])[1] || teilen(o.satz).text;
  const du = (t) => ohnePunkt(t).replace(/^(?:seine|ihre)\b/iu, "deine").replace(/^(?:sein|ihr)\b/iu, "dein"), nurWort = !!inhalt && nurThema(inhalt) && !/\sdass\s/iu.test(o.satz);
  const T = /bescheinigung/iu.test(o.satz) ? ["Arbeitsbescheinigung", "Arbeitsbescheinigung", `Hiermit bestätigen wir, dass ${txt(m.name)}${txt(m.geburtstag) ? `, geboren am ${anzeigeTag(txt(m.geburtstag).slice(0, 10))},` : ""} seit dem ${seit || "(Eintritt fehlt)"} bei uns beschäftigt ist${v && v.label ? ` (${v.label})` : ""}. Das Arbeitsverhältnis besteht am Tag dieser Bescheinigung.`]
    : ["Schreiben", nurWort ? `Betreff: ${ohnePunkt(inhalt)}` : "", `Guten Tag ${txt(m.name)},`, inhalt && !nurWort ? `hiermit teilen wir mit, dass ${du(inhalt)}.` : "(Hier steht dein Text)", "Mit freundlichen Grüßen"];
  return { zeilen: [], antwort: blattBauen(`${T[0]} für ${txt(m.name)}, zum Kopieren`, [heute, ...T.slice(1)], [luecken.length ? `In den Stammdaten fehlt: ${luecken.join(", ")}` : "", NICHTS_RAUS]) };
}

// ---- 5. le Resturlaub en fichier Excel --------------------------------------------------------
/** La liste de l'écran « Abwesenheiten » (resturlaubJeName, mêmes entrées), une ligne par personne. Rien ne change dans l'app : un fichier se télécharge. */
async function excelLesen(o) {
  const [{ darfResturlaubLesen, resturlaubJeName }, { sGetStand }] = await Promise.all([import("../../abwesenheit/resturlaub.js"), import("../../../lib/storage.js")]); if (!darfResturlaubLesen(o.kontext.drole)) return nichtMein("Den Resturlaub lesen"); const v = await verwaltungLesen(o), roh = await antraegeLesen(o), b = await sGetStand("state:buero", []); if (!v) return { halt: PANNE }; if (!Array.isArray(roh) || b.gefallen) return UNGELESEN;
  const leute = maVon(o.welt).filter((m) => lebt(m) && m.aktiv !== false), M = resturlaubJeName({ mitarbeiter: leute, urlaubKonto: v.urlaubKonto || {}, antraege: roh, buero: Array.isArray(b.wert) ? b.wert : [], schulungen: v.schulungen || [], sd: sdVon(o.welt), now: o.jetzt, einsaetze: o.welt.data && Array.isArray(o.welt.data.weeks) ? allEinsaetze(o.welt.data) : null }), z = (n) => (Number.isFinite(+n) && n !== null && n !== "" ? +n : "");
  const zeilen = leute.map((m) => ({ n: txt(m.name), e: M.get(m.name) || {} })).sort((x, y) => x.n.localeCompare(y.n)).map(({ n, e }) => [n, z(e.jahr), z(e.anspruch), z(e.uebertrag), z(e.genommen), z(e.wert)]); if (!zeilen.length) return { halt: "In den Stammdaten steht keine Person." };
  return { zeilen: [["Personen", String(zeilen.length)], ["Spalten", "Name, Jahr, Anspruch, Übertrag, Genommen, Rest"]], offen: ["Die Datei wird auf diesem Gerät gespeichert. In der App ändert sich nichts."], schritt: { porte: PAPIER_TUER.EXCEL, args: { name: `Resturlaub_${berlinTag(o.jetzt)}`, blatt: "Resturlaub", kopf: ["Name", "Jahr", "Anspruch", "Übertrag", "Genommen", "Rest"], zeilen }, text: "Die Excel-Datei herunterladen" } };
}
async function excelLaden({ name, blatt, kopf, zeilen }) { const XLSX = await import("xlsx"), wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([kopf, ...zeilen]), blatt); XLSX.writeFile(wb, `${name}.xlsx`); return { ok: true, hinweis: `${name}.xlsx` }; }

export const papierTueren = () => ({
  [PAPIER_TUER.EXCEL]: excelLaden,
  [PAPIER_TUER.NACHWEIS]: nachweisSetzen,
  nachweisZurueck: async ({ id, profil, ergebnis }) => { const { verwaltungRepository } = await import("../../verwaltung/repository.js"); try { await verwaltungRepository.dokumentLoeschen((ergebnis && ergebnis.id) || id, { grund: RUECKNAHME, akteur: await wer(profil) }); await nachlesen(); return { ok: true }; } catch (e) { return fehler(e); } },
  [PAPIER_TUER.AUSGABE]: ausgabeSetzen, psaAusgabeZurueck: ausgabeZurueck, [PAPIER_TUER.BESTELLUNG]: bestellungSetzen, psaBestellungZurueck: bestellungZurueck,
});

const B = "^(?:bitte\\s+)?", PSA = "(?:schutzausrüstung|psa|arbeitskleidung|(?:warn|sicherheits|arbeits|schutz|winter|regen)?(?:westen?|jacken?|hosen?|schuhe?|stiefel|helme?|brillen?|handschuhe?|kleidung)|gehörschutz|kniepolster|stirnlampen?)(?![\\p{L}])";
const g = (id, titel, re, lesen, mehr = {}) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, schirme: ["dokumente", "psakleidung"], re: new RegExp(re, "iu"), lesen, ...mehr }), KEIN = /\b(?:aufgabe|baustelle|kunde|fahrzeug|unterkunft|projekt|schicht|frist|abweichung)\b/iu, ok = (s) => !KEIN.test(teilen(s).kopf);
export const PAPIER_GESTEN = Object.freeze([
  g("nachweis_eintragen", "Nachweis eintragen", `${B}(?:trag|erfass|änder|aktualisier|verlänger|setz)\\S*\\b.*(?:nachweis|schein|ausweis|erlaubnis|\\bg\\s?\\d{2}\\b|bescheinigung|zeugnis|erste\\s+hilfe)\\b.*\\b(?:gültig|bis)\\b.*\\d|${B}trag\\S*\\s+bei\\s.*\\bden\\s+nachweis\\s.*\\sein$`, nachweisLesen, { passt: (s, welt, k) => ok(s) && !(k && k.drole === "fuhrpark" && /führerschein/iu.test(s)) }),
  g("psa_ausgabe", "Schutzausrüstung ausgeben", `${B}(?:trag|erfass|buch)\\S*\\b.*\\bausgabe\\b.*${PSA}`, ausgabeLesen, { passt: ok }),
  g("psa_rueckgabe", "Schutzausrüstung zurück", `${B}(?:trag|erfass|buch)\\S*\\b.*${PSA}.*\\b(?:zurückgegeben|rückgabe|zurück)\\b`, rueckgabeLesen, { passt: (s, welt, k) => ok(s) && !!k && ["verwaltung", "chefin", "master"].includes(k.drole) }),
  g("psa_bestellen", "Schutzausrüstung bestellen", `${B}bestell\\S*\\b.*${PSA}`, bestellungLesen, { passt: (s, welt, k) => ok(s) && !!k && !/bestell(?:status|stand)/iu.test(s) && !(k.drole !== "verwaltung" && /\bnach[.!]?$/iu.test(s)) && (["verwaltung", "chefin", "master"].includes(k.drole) || /schutzausrüstung|sicherheitsschuh|warnweste|warnjacke/iu.test(s)), wer: (d) => ["verwaltung", "chefin", "master"].includes(d) }),
  g("au_erinnern", "An die Krankmeldung erinnern", `${B}(?:erinner|mahn|forder)\\S*\\b.*\\b(?:krankmeldung|krankschreibung|krankenschein|attest|au|bescheinigung\\s+vom\\s+arzt)(?![\\p{L}])`, auErinnern, { auftrag: "erinnern", schirme: ["abwesenheiten", "antr"], passt: (s) => !/^(?:bitte\s+)?erinner\S*\s+(?:mich|uns)\b/iu.test(s) }),
  g("gruppe_schreiben", "Nachricht an eine Gruppe", `${B}(?:schreib|schick|sag|send|erinner)\\S*\\s+(?:an\\s+)?(?:alle[nr]?|den\\s+leuten|die\\s+leute)\\b[^:]*\\b(?:draußen|draussen|im\\s+einsatz|auf\\s+(?:den\\s+)?baustellen|(?:abgelaufen|fällig|ablaufend)\\p{L}*)(?![\\p{L}])`, gruppeLesen, { auftrag: "nachricht-senden", schirme: ["stamm", "plan"] }),
  g("resturlaub_excel", "Resturlaub als Excel", `${B}(?:erstell|mach|exportier|zieh|gib|speicher)\\S*\\b.*(?=.*(?:excel|xlsx|tabelle|csv))(?=.*(?:resturlaub|urlaubskont|urlaubsliste))`, excelLesen, { schirme: ["urlaubverw", "abwesenheiten"] }),
  g("schreiben", "Schreiben vorbereiten", `${B}(?:schreib|setz|erstell|mach|bereite)\\S*\\b.*(?:arbeitsbescheinigung|\\bschreiben\\b|\\bbrief\\b|beschäftigungsnachweis)`, schreibenLesen, { schirme: ["stamm"], passt: (s) => (ok(s) || (/\b(?:schreiben|brief)\b/iu.test(teilen(s).kopf) && KUNDE_AN.test(teilen(s).kopf) && ok(s.replace(KUNDE_AN, " ")))) && !/\bnachricht\b/iu.test(s) }),
]);
