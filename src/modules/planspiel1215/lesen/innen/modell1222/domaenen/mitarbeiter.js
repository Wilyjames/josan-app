// C2-PS-INNEN-W1 · 22.12.2026 — DOMAINE « Mitarbeiter » (contrat CONTRAT-INNEN-1222). Pur, voir _w1.js.
// Sans `ma` : toute l'équipe, rangée par ce qui empêche de travailler. Avec `ma` (ou `ziel`) : la semaine d'UNE personne, jour par jour.
// Jamais le motif d'une absence, jamais un Antrag de paie, jamais une note ni un classement de personnes ; le lieu d'un lit ne sort pas.
import { kontext, schichtenLesen, schichtObjekt, personenAus, personUrteil, nichtGelesenVon, istGelesen, modellBauen, verweigertModell, geste, gesteSatz, nurEchte, zahlWort, datum, isoTag, istObj, txt, inKw, NG, RANG, personRaum, schichtRaum, heutiges, vorgangObjekt } from "./_w1.js";
import { RAEUME, haltepunkt } from "./_raeume.js";
import { lesenInnenMitarbeiter } from "../../mitarbeiter.js";
import { ueberlapptKw } from "../../kw.js";
import { antragArt } from "../../mitarbeiter.js";

export const DOMAENE = "mitarbeiter";
export const FRAGE = "Wer kann diese Woche arbeiten, und wer nicht?";
export const FRAGE_EINER = "Kann diese Person ihre Woche wie geplant arbeiten?";
export const QUELLEN = Object.freeze(["mitarbeiter", "weeks", "sperren", "bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "unterkunft"]);
export const QUELLEN_EINER = Object.freeze([...QUELLEN, "fahrgemeinschaft", "antraege", "tankanfragen", "tagesberichte", "nachrichten"]);
const FOLGE = RAEUME.mitarbeiter.map((r) => r.id);

/** Ce que l'app sait encore de la personne (host/innenPersonal1223.js) : les heures du contrat, le congé, la PSA confirmée avant la Schicht. Ces lignes
 *  disent, elles ne jugent pas : ni elles ni un vide n'arrêtent personne. `personal` n'est pas demandé (undefined) : rien n'est ajouté. */
const ZU = "für dein Profil nicht freigegeben", LEER = "nicht eingetragen", h1 = (x) => (Math.round(x * 10) / 10).toLocaleString("de-DE");
export function personalDazu(K, x, u) {
  if (!x.maId || (K.q.personal === undefined && !istObj(K.q.quellenAm))) return u;
  const z = istGelesen(K.q, "personal") ? K.q.personal.find((y) => istObj(y) && txt(y.ma) === x.maId) || null : null, B = [], G = [], mo = K.g && K.g.von;
  const v = z && istObj(z.vertrag) ? z.vertrag : null, soll = v && v.st === "da" ? v.je[mo] : null, n = x.einsaetze.length, plan = n ? u.stunden : 0, luecke = n > 0 && x.einsaetze.some(([s]) => s.je == null);
  const satz = !v ? `Vertragsstunden: ${NG}` : v.st === "zu" ? `Vertragsstunden: ${ZU}` : soll == null ? `Vertragsstunden: ${LEER}`
    : plan == null ? `${h1(soll)} Vertragsstunden diese Woche, die geplanten Stunden fehlen im Plan` : `${h1(plan)} von ${h1(soll)} Vertragsstunden diese Woche geplant${plan > soll ? `, ${h1(plan - soll)} darüber` : ""}${luecke ? ", eine Uhrzeit fehlt" : ""}`;
  B.push({ id: "vertrag", name: satz, zustand: soll != null && plan != null ? "ok" : "ohne" });
  if (v && v.st !== "zu" && soll == null) G.push(geste(K, "vertrag", "Vertragsstunden eintragen", { view: "loehne" }));
  const r = z && istObj(z.urlaub) ? z.urlaub : null;
  B.push({ id: "urlaub", name: !r || r.st === "ng" ? `Urlaub: ${NG}` : r.st === "zu" ? `Urlaub: ${ZU}` : r.st === "leer" ? `Urlaubsanspruch: ${LEER}` : `Urlaub ${r.jahr}: noch ${h1(r.rest)} von ${h1(r.anspruch)} ${r.anspruch === 1 ? "Tag" : "Tagen"}`, zustand: r && r.st === "da" ? "ok" : "ohne" });
  if (r && r.st === "leer") G.push(geste(K, "urlaub", "Urlaubsanspruch eintragen", { view: "urlaubverw" }));
  const psa = z && Array.isArray(z.psa) ? z.psa : null, da = psa && x.einsaetze.filter(([s, p]) => psaTag(psa, s, p));
  if (n) B.push({ id: "psa", name: !psa ? `PSA vor der Schicht: ${NG}` : `PSA vor der Schicht: bei ${da.length} von ${zahlWort(n, "Schicht", "Schichten")} bestätigt`, zustand: psa && da.length === n ? "ok" : "ohne" });
  const sag = (id) => B.find((b) => b.id === id).name;
  return { ...u, bedingungen: [...u.bedingungen, ...B], gesten: [...u.gesten, ...nurEchte(G)],
    fuenf: { ...u.fuenf, geplant: `${u.fuenf.geplant} ${sag("vertrag")}.`, beweise: n ? `${u.fuenf.beweise} ${sag("psa")}.` : u.fuenf.beweise === "Keine nötig." ? "Keine nötig: diese Woche ist keine Schicht geplant." : u.fuenf.beweise } };
}
const RUECK_STAND = { validiert: "übernommen", offen: "noch nicht übernommen", verworfen: "verworfen", zurueckgenommen: "zurückgenommen" }, RUECK_MAX = 12;
/** Les réponses reçues par WhatsApp ou par téléphone et transcrites par le bureau ; jamais le motif d'un refus. Pas demandées (undefined) : rien n'est ajouté. */
function rueckDazu(K, x, u) {
  if (!x.maId || (K.q.rueckmeldungen === undefined && !istObj(K.q.quellenAm))) return u;
  const z = istGelesen(K.q, "rueckmeldungen") ? K.q.rueckmeldungen.find((y) => istObj(y) && txt(y.ma) === x.maId) || null : null, l = z && Array.isArray(z.rueck) ? z.rueck : null;
  const satz = (r) => `Antwort per ${/tel/i.test(txt(r.quelle)) ? "Telefon" : txt(r.quelle).toLowerCase() === "whatsapp" ? "WhatsApp" : "Nachricht"}${r.am ? ` am ${datum(r.am)}` : ""}: ${r.antwort === "abgelehnt" ? "abgelehnt" : "bestätigt"} für ${r.umfang === "schicht" ? "eine Schicht" : "die ganze Woche"}${r.montag ? ` ab ${datum(r.montag)}` : ""}, ${RUECK_STAND[r.stand] || "Stand unbekannt"}`;
  const B = !z ? [`Antworten per WhatsApp und Telefon: ${NG}`] : z.zu ? [`Antworten per WhatsApp und Telefon: ${ZU}`] : !l || !l.length ? [] : [...l.slice(0, RUECK_MAX).map(satz), ...(l.length > RUECK_MAX ? [`${l.length - RUECK_MAX} ältere Antworten stehen hier nicht einzeln`] : [])];
  return B.length ? { ...u, bedingungen: [...u.bedingungen, ...B.map((name, i) => ({ id: `rueck${i}`, name, zustand: "ohne" }))] } : u;
}
const WEG_ART = { anfrage: "aus der Tankanfrage", matrix: "in der App gemessen", karte: "auf der Karte gemessen", geschaetzt: "nur geschätzt, noch nicht gemessen" };
const WEG_FEHLT = { start: "Adresse der Person nicht eingetragen", ziel: "Adresse der Baustelle nicht eingetragen", messung: "Entfernung noch nicht berechnet" };
/** Les kilomètres vers chaque Baustelle de la semaine, avec leur origine ; inconnus : ce qui manque. Pas demandés (undefined) : rien n'est ajouté. */
function wegeDazu(K, x, u) {
  if (!x.maId || !x.einsaetze.length || (K.q.wege === undefined && !istObj(K.q.quellenAm))) return u;
  const z = istGelesen(K.q, "wege") ? K.q.wege.find((y) => istObj(y) && txt(y.ma) === x.maId) || null : null, orte = [...new Map(x.einsaetze.map(([s]) => [txt(s.baustelle).toLowerCase(), txt(s.baustelle)])).entries()].filter(([k]) => k);
  const satz = ([k, ort]) => { const w = z.wege.find((y) => txt(y.ort).toLowerCase() === k); return `Fahrt nach ${ort}: ${w && w.km != null ? `${h1(w.km)} km einfach, ${WEG_ART[w.art]}` : (w && WEG_FEHLT[w.fehlt]) || WEG_FEHLT.messung}`; };
  const B = !z ? [`Entfernung zur Baustelle: ${NG}`] : z.zu ? [`Entfernung zur Baustelle: ${ZU}`] : Array.isArray(z.wege) ? orte.map(satz) : [];
  return B.length ? { ...u, bedingungen: [...u.bedingungen, ...B.map((name, i) => ({ id: `weg${i}`, name, zustand: "ohne" }))] } : u;
}
/** Le jour où CETTE place a été confirmée ; null : pas de confirmation. */
const psaTag = (psa, s, p) => { const y = psa.find((q) => q.montag === s.montag && q.bi === s.bi && q.d === s.d && q.pi === p.pi); return y ? { am: y.am } : null; };

const bettVon = (K, maId) => {
  if (!istGelesen(K.q, "unterkunft")) return null;
  const u = K.q.unterkunft.find((z) => istObj(z) && txt(z.ma) === maId && ueberlapptKw(isoTag(z.von) || null, isoTag(z.bis) || null, K.g));
  return u ? `ab ${datum(u.von)}${u.bis ? ` bis ${datum(u.bis)}` : ""}` : "";
};

export function modell(opt = {}) {
  const wer = txt(opt.ma) || txt(opt.ziel);
  const K = kontext(opt), frage = wer ? FRAGE_EINER : FRAGE;
  if (!K.sichten.includes("plan") || (wer && !K.sieht(wer))) return verweigertModell(frage);
  const nichtGelesen = nichtGelesenVon(K.q, wer ? QUELLEN_EINER : QUELLEN);
  if (!K.g) nichtGelesen.push({ id: "kw", name: "Kalenderwoche" });
  const S = K.g ? schichtenLesen(K) : null;
  const stamm = istGelesen(K.q, "mitarbeiter") ? K.q.mitarbeiter.filter((m) => istObj(m) && txt(m.id) && K.sieht(txt(m.id))) : null;
  const alt = heutiges(lesenInnenMitarbeiter, opt);
  if (wer) return eine(K, wer, S, stamm, nichtGelesen, alt);
  const bau = { plan: "mitarbeiter", alt };
  if (!S) return modellBauen({ frage, ...bau, kw: K.g ? K.g.kw : null, nichtGelesen, leer: `Wochenplan: ${NG}.` });
  const personen = personenAus(S).filter((x) => !x.maId || K.sieht(x.maId)), da = new Set(personen.map((x) => x.maId).filter(Boolean));
  for (const m of stamm || []) if (!da.has(txt(m.id))) personen.push({ key: txt(m.id), maId: txt(m.id), name: txt(m.name), anzeige: K.anzeige(txt(m.id), txt(m.name)), einsaetze: [] });
  const objekte = personen.map((x) => {
    const u = personUrteil(K, x, { bett: x.maId && x.einsaetze.length ? bettVon(K, x.maId) : undefined }), n = x.einsaetze.length;
    const weg = !n && x.maId && K.sperren ? K.g.tage.filter((t) => K.sperren.has(`${x.maId}|${t}`)) : [];
    if (!n) {
      u.zustand = !K.sperren ? "ohne" : "ok";
      u.grund = weg.length ? `Abwesend an ${zahlWort(weg.length, "Tag", "Tagen")} dieser Woche.` : !K.sperren ? `Abwesenheiten: ${NG}.` : null;
      u.bedingungen = [{ id: "eingeteilt", name: "Nicht eingeteilt", zustand: "ohne" }, { id: "anwesend", name: !K.sperren ? `Verfügbar: ${NG}` : weg.length ? `Abwesend am ${weg.map(datum).join(", ")}` : "Verfügbar: an allen Tagen", zustand: K.sperren && !weg.length ? "ok" : "ohne" }];
      u.fuenf.fehlt = weg.length ? "Nichts: die Abwesenheit ist genehmigt." : !K.sperren ? `Abwesenheiten: ${NG}.` : "Eine Schicht, wenn Personal gebraucht wird.";
      if (!weg.length) { u.gesten = nurEchte([geste(K, "einteilen", "In eine Schicht einteilen", { view: "plan", montag: K.g.von, bereich: "plan" }), ...u.gesten]); u.fuenf.geste = gesteSatz(u.gesten); }
    }
    const raum = n ? personRaum(K, x, u.bedingungen) : weg.length ? "abwesend" : "frei", mehr = rueckDazu(K, x, wegeDazu(K, x, personalDazu(K, x, u)));
    return { id: x.maId ? `mitarbeiter:${x.maId}` : `person:${x.key}`, art: "person", name: x.anzeige, ...(n ? {} : { kurz: weg.length ? "abwesend" : K.sperren ? "frei" : NG }), stufe: raum, ...mehr,
      links: nurEchte([...new Set(x.einsaetze.flatMap(([s]) => [s.id, s.bauId && `baustelle:${s.bauId}`]))]) };
  }).sort((a, b) => FOLGE.indexOf(a.stufe) - FOLGE.indexOf(b.stufe) || RANG[a.zustand] - RANG[b.zustand] || a.name.localeCompare(b.name, "de"));   // l'état puis l'alphabet : aucun rang de personne
  const z = (id) => objekte.filter((o) => (id === "frei" || id === "abwesend" ? o.stufe === id : !["frei", "abwesend"].includes(o.stufe) && o.zustand === id)).length;
  const bei = new Map(objekte.map((o) => [o.id, o.stufe])), vorgaenge = vorgaengeAus(alt).map(([v, id, name]) => { const o = vorgangObjekt(v, bei.get(`mitarbeiter:${id}`) || "besetzung", id ? [`mitarbeiter:${id}`] : []); return name ? { ...o, name: `${o.name}, ${name}` } : o; });
  return modellBauen({ frage, ...bau, kw: K.g ? K.g.kw : null, objekte: [...objekte, ...vorgaenge], nichtGelesen,
    antwort: !objekte.length ? null : `${z("ok")} einsatzbereit, ${z("blockiert")} können nicht wie geplant arbeiten, ${z("offen")} mit offener Aufgabe${z("ohne") ? `, ${z("ohne")} nicht vollständig gelesen` : ""}, ${z("frei")} ohne Schicht, ${z("abwesend")} abwesend.`,
    leer: objekte.length ? null : "Keine Person im Wochenplan und in den Stammdaten." });
}

/** Les Abläufe en cours des personnes, tels que l'intérieur d'aujourd'hui les donne (sans motif d'absence) : [[ablauf, maId, nom]]. */
const vorgaengeAus = (alt) => (alt && Array.isArray(alt.objekte) ? alt.objekte : []).flatMap((m) => (istObj(m) && Array.isArray(m.ablaeufe) ? m.ablaeufe.filter((v) => istObj(v) && txt(v.ketteId)).map((v) => [v, txt(m.id), txt(m.anzeige)]) : []));

const ENDE_JA = /^(genehmigt|umgesetzt|angenommen|ausgezahlt|beleg_erhalten|abgeschlossen|erledigt)$/, ENDE_NEIN = /^(abgelehnt|entfallen|abgezogen|storniert|zurueckgezogen)$/;
const STATUS_WORT = { beantragt: "beantragt", kollege: "wartet auf den Kollegen", pruefung: "in Prüfung", rueckfrage: "Rückfrage offen", genehmigt: "genehmigt", umgesetzt: "umgesetzt", abgelehnt: "abgelehnt", entfallen: "entfallen",
  eingereicht: "eingereicht", angenommen: "angenommen", ausgezahlt: "ausgezahlt", beleg_erhalten: "Beleg erhalten", abgeschlossen: "abgeschlossen", offen: "offen" };
/** Une demande (Antrag, Tankanfrage) : son état, qui décide, et la geste seulement tant qu'elle est ouverte. */
function antragObjekt(K, { id, name, titel = name, status, tag, stufe, view, bereich, wer, personId, gesteName, art }) {
  const st = txt(status).toLowerCase(), wort = STATUS_WORT[st] || (st ? "in Bearbeitung" : `Stand: ${NG}`), fertig = ENDE_JA.test(st), nein = ENDE_NEIN.test(st), fehltBeleg = art === "beleg" && /^(angenommen|ausgezahlt)$/.test(st) && K.heute && tag < K.heute;
  const zustand = !st ? "ohne" : fehltBeleg ? "offen" : fertig || nein ? "ok" : "offen";
  const gesten = nurEchte([zustand === "offen" ? geste(K, "entscheiden", fehltBeleg ? "Tankbeleg nachfordern" : gesteName, { view, bereich, montag: K.g.von }) : null]);
  return { id, art, name, titel, stufe, zustand, grund: zustand === "offen" ? (fehltBeleg ? "Der Tankbeleg fehlt noch." : `Noch nicht entschieden: ${wort}.`) : !st ? `Stand: ${NG}.` : null, verantwortlich: zustand === "offen" ? wer : null, frist: null, stunden: null, links: [`mitarbeiter:${personId}`],
    bedingungen: [{ id: "gestellt", name: `Gestellt am ${datum(tag)}`, zustand: "ok" }, { id: "entschieden", name: `Entscheidung: ${wort}`, zustand: !st ? "ohne" : fertig || nein ? "ok" : "offen" }, ...(fehltBeleg ? [{ id: "beleg", name: "Tankbeleg: fehlt", zustand: "offen" }] : [])], gesten,
    fuenf: { geplant: `${titel.replace(/ vom .*/, "")} vom ${datum(tag)}.`, getan: `Stand: ${wort}.`, beweise: "Der Eintrag in der App.", fehlt: zustand === "offen" ? (fehltBeleg ? "Der Tankbeleg." : "Die Entscheidung.") : !st ? "Der Stand." : "Nichts.", geste: gesteSatz(gesten) } };
}

function eine(K, id, S, stamm, nichtGelesen, alt) {
  const bau = { plan: "mitarbeiterEine", alt };
  const m = (stamm || []).find((x) => txt(x.id) === id), titel = K.anzeige(id, m ? txt(m.name) : "");
  if (!S) return modellBauen({ frage: FRAGE_EINER, titel, ...bau, kw: K.g ? K.g.kw : null, nichtGelesen, leer: `Wochenplan: ${NG}.` });
  const mein = `mitarbeiter:${id}`, objekte = [];
  const x = personenAus(S).find((p) => p.maId === id) || { key: id, maId: id, name: "", anzeige: titel, einsaetze: [] };
  const bett = bettVon(K, id), u = personUrteil(K, x, { bett: x.einsaetze.length ? bett : undefined });
  objekte.push({ id: mein, art: "person", name: titel, stufe: x.einsaetze.length ? personRaum(K, x, u.bedingungen) : "besetzung", ...rueckDazu(K, x, wegeDazu(K, x, personalDazu(K, x, u))), links: x.einsaetze.map(([s]) => s.id) });
  for (const [s, p] of x.einsaetze) {
    // seulement SA place dans la Schicht : le manque des autres n'est pas le sien
    const o = schichtObjekt(K, { ...s, personen: [{ ...p }], soll: null, sollFehlt: [], material: [] });
    o.bedingungen = o.bedingungen.map((b) => (b.id === "besetzt" ? { ...b, name: `Eingeteilt${p.funktion ? ` als ${p.funktion}` : ""}` } : b));
    if (s.personen.length > 1 && !p.nachweis && s.personen.some((y) => y.nachweis)) {   // le Nachweis revient au Sakra de l'équipe, pas à cette personne
      o.bedingungen = o.bedingungen.filter((b) => b.id !== "nachweis"); o.gesten = o.gesten.filter((g) => !/^ln_/.test(g.id));
      const w = haltepunkt(o.bedingungen, s.vorbei);
      Object.assign(o, { stufe: schichtRaum(K, s, o.bedingungen), zustand: w ? w.zustand : "ok", grund: w ? `${w.name}.` : null, verantwortlich: w ? "Einsatzleitung" : null });
      o.fuenf = { ...o.fuenf, fehlt: o.bedingungen.filter((b) => b.zustand !== "ok").map((b) => b.name).join(" · ") || "Nichts.", geste: gesteSatz(o.gesten) };
    }
    if (istGelesen(K.q, "personal")) {   // la PSA de CETTE place ; pas confirmée : dit, jamais un arrêt
      const z = K.q.personal.find((y) => istObj(y) && txt(y.ma) === id), psa = z && Array.isArray(z.psa) ? z.psa : null, t = psa && psaTag(psa, s, p);
      o.bedingungen = [...o.bedingungen, { id: "psa", name: !psa ? `PSA vor der Schicht: ${NG}` : t ? `PSA vollständig: bestätigt${t.am ? ` am ${datum(t.am)}` : ""}` : s.vorbei ? "PSA vor der Schicht: nicht bestätigt" : "PSA vor der Schicht: noch nicht bestätigt", zustand: t ? "ok" : "ohne" }];
    }
    objekte.push(o);
  }
  if (K.sperren) for (const t of K.g.tage) if (K.sperren.has(`${id}|${t}`)) objekte.push({ id: `abwesend:${t}`, art: "signal", name: `Abwesend am ${datum(t)}`, stufe: "anmeldung", zustand: "ok", grund: "Genehmigte Abwesenheit.", verantwortlich: null, frist: null, stunden: null, links: [mein],
    bedingungen: [{ id: "genehmigt", name: "Genehmigt", zustand: "ok" }], gesten: [], fuenf: { geplant: `Abwesend am ${datum(t)}.`, getan: "Genehmigt.", beweise: "Eintrag in den Abwesenheiten.", fehlt: "Nichts.", geste: gesteSatz([]) } });
  const mine = (k) => (istGelesen(K.q, k) ? K.q[k].filter((z) => istObj(z) && txt(z.ma) === id) : []);
  for (const b of mine("unterkunft").filter((z) => ueberlapptKw(isoTag(z.von) || null, isoTag(z.bis) || null, K.g))) {
    const ohne = x.einsaetze.map(([s]) => s).filter((s) => s.datum < isoTag(b.von) || (isoTag(b.bis) && s.datum > isoTag(b.bis)));
    const gesten = nurEchte([ohne.length ? geste(K, "bett", "Unterkunft verlängern", { view: "unterkunft", bereich: "unterkunft" }) : geste(K, "bett_ansehen", "Unterkunft ansehen", { view: "unterkunft" })]);
    objekte.push({ id: `bett:${id}:${isoTag(b.von)}`, art: "bett", bild: { plaetze: 1, belegt: 1 }, name: "Bett", stufe: "vorbereitung", zustand: ohne.length ? "offen" : "ok", grund: ohne.length ? `Kein Bett am ${ohne.map((s) => datum(s.datum)).join(", ")}.` : null, verantwortlich: ohne.length ? "Unterkunft" : null, frist: ohne.length ? datum(ohne[0].datum) : null, stunden: null, links: [mein],
      bedingungen: [{ id: "zeitraum", name: `Belegt: ${datum(b.von)} bis ${datum(b.bis) || "offen"}`, zustand: "ok" }, { id: "deckt", name: ohne.length ? "Deckt nicht alle Schichten" : "Deckt alle Schichten", zustand: ohne.length ? "offen" : "ok" }], gesten,
      fuenf: { geplant: `Bett ${datum(b.von)} bis ${datum(b.bis) || "offen"}.`, getan: "Die Belegung ist eingetragen.", beweise: "Eintrag in der Unterkunft.", fehlt: ohne.length ? `Bett am ${ohne.map((s) => datum(s.datum)).join(", ")}.` : "Nichts.", geste: gesteSatz(gesten) } });
  }
  for (const f of mine("fahrgemeinschaft").filter((z) => inKw(isoTag(z.datum), K.g))) {
    const ja = x.einsaetze.some(([s]) => s.datum === isoTag(f.datum)), rolle = txt(f.rolle) === "fahrer" ? "Fahrer" : "Mitfahrer";
    const gesten = nurEchte([geste(K, "fahrt", ja ? "Fahrgemeinschaft ansehen" : "Fahrgemeinschaft anpassen", { view: "fahrgemeinschaft", bereich: ja ? null : "fahrgemeinschaft" })]);
    objekte.push({ id: `fahrt:${isoTag(f.datum)}:${txt(f.rolle)}`, art: "fahrzeug", name: `Fahrt ${datum(f.datum)}`, titel: `Fahrgemeinschaft, ${rolle}, ${datum(f.datum)}`, kurz: ja ? rolle : "ohne Schicht", stufe: "vorbereitung", zustand: ja ? "ok" : "offen", grund: ja ? null : "Fahrt ohne Schicht an diesem Tag.", verantwortlich: ja ? null : "Fahrgemeinschaft", frist: ja ? null : datum(f.datum), stunden: null, links: [mein],
      bedingungen: [{ id: "eingetragen", name: `${rolle} am ${datum(f.datum)}`, zustand: "ok" }, { id: "schicht", name: ja ? "Passt zur Schicht" : "Keine Schicht an diesem Tag", zustand: ja ? "ok" : "offen" }], gesten,
      fuenf: { geplant: `${rolle} am ${datum(f.datum)}.`, getan: "Eingetragen.", beweise: "Eintrag in der Fahrgemeinschaft.", fehlt: ja ? "Nichts." : "Eine Schicht, oder die Fahrt wird abgesagt.", geste: gesteSatz(gesten) } });
  }
  mine("antraege").forEach((a, i) => {
    const art = antragArt(a.art), t = isoTag(a.datum) || isoTag(a.von), st = txt(a.status).toLowerCase(), fertig = ENDE_JA.test(st) || ENDE_NEIN.test(st);
    if (!art || !t || (!inKw(t, K.g) && (fertig || t > K.g.bis))) return;   // une demande encore ouverte reste visible
    objekte.push(antragObjekt(K, { id: `antrag:${t}:${i}`, art: "antrag", name: art === "Antrag" ? "Antrag" : `Antrag ${art}`, status: a.status, tag: t, stufe: "anmeldung", view: "antr", bereich: "antraege", wer: "Einsatzleitung", personId: id, gesteName: "Antrag entscheiden" }));
  });
  mine("tankanfragen").filter((z) => inKw(isoTag(z.datum), K.g)).forEach((a, i) => objekte.push(antragObjekt(K, { id: `tank:${isoTag(a.datum)}:${i}`, art: "beleg", name: `Tanken ${datum(a.datum)}`, titel: `Tankanfrage vom ${datum(a.datum)}`, status: a.status, tag: isoTag(a.datum), stufe: "nachweis", view: "fuel", bereich: "kraftstoff", wer: "Kraftstoff", personId: id, gesteName: "Tankanfrage entscheiden" })));
  mine("tagesberichte").filter((z) => inKw(isoTag(z.datum), K.g)).forEach((a) => {
    const t = isoTag(a.datum), da = !!txt(a.status), gesten = nurEchte([da ? null : geste(K, "tagesbericht", "An den Tagesbericht erinnern", { view: "berichte" })]);   // le statut du jour peut nommer une absence : jamais montré
    objekte.push({ id: `tagesbericht:${t}`, art: "dokument", name: `Bericht ${datum(t)}`, titel: `Tagesbericht ${datum(t)}`, stufe: da ? "ablage" : "nachweis", zustand: da ? "ok" : "offen", grund: da ? null : "Der Tagesbericht ist noch leer.", verantwortlich: da ? null : titel, frist: null, stunden: null, links: [mein],
      bedingungen: [{ id: "eingetragen", name: da ? "Eingetragen" : "Noch nicht eingetragen", zustand: da ? "ok" : "offen" }], gesten, fuenf: { geplant: `Bericht für den ${datum(t)}.`, getan: da ? "Eingetragen." : "Noch nichts.", beweise: da ? "Der Bericht in der App." : "Keine.", fehlt: da ? "Nichts." : "Der Bericht.", geste: gesteSatz(gesten) } });
  });
  const post = mine("nachrichten").filter((z) => inKw(isoTag(z.datum), K.g));
  for (const p of [...new Set(post.map((z) => txt(z.profil)).filter(Boolean))].sort()) {
    const l = post.filter((z) => txt(z.profil) === p).sort((a, b) => isoTag(a.datum).localeCompare(isoTag(b.datum))), von = l.filter((z) => txt(z.richtung) === "von").length, letzte = l[l.length - 1];
    const wort = { lnb: "Leistungsnachweise", allgemein: "Allgemeines", problem: "Problem", fahrzeug: "Fahrzeug", urlaub: "Abwesenheit", krank: "Abwesenheit", kraftstoff: "Kraftstoff", material: "Material", unterkunft: "Unterkunft" }[p] || "Nachrichten";
    const gesten = nurEchte([geste(K, "antworten", "Nachrichten öffnen", { view: "msgs", montag: K.g.von })]);
    objekte.push({ id: `nachricht:${p}`, art: "nachricht", name: "Nachrichten", titel: `Nachrichten: ${wort}`, kurz: `${l.length} · ${wort}`, stufe: "anmeldung", zustand: "ok", grund: null, verantwortlich: null, frist: null, stunden: null, links: [mein],
      bedingungen: [{ id: "letzte", name: `Letzte Nachricht am ${datum(letzte.datum)}, ${txt(letzte.richtung) === "von" ? "vom Büro" : "vom Mitarbeiter"}`, zustand: "ok" }], gesten,
      fuenf: { geplant: "Austausch mit dem Büro.", getan: `${l.length - von} vom Mitarbeiter, ${von} vom Büro.`, beweise: "Die Nachrichten in der App.", fehlt: "Ob eine Antwort fehlt, wird hier nicht beurteilt.", geste: gesteSatz(gesten) } });
  }
  for (const [v] of vorgaengeAus(alt)) objekte.push(vorgangObjekt(v, "anmeldung", [mein]));
  return modellBauen({ frage: FRAGE_EINER, titel, ...bau, kw: K.g ? K.g.kw : null, objekte, nichtGelesen,
    antwort: !x.einsaetze.length ? "Diese Woche ist keine Schicht geplant." : u.zustand === "blockiert" ? `Nein: ${u.grund}` : u.zustand === "offen" ? `Noch nicht sicher: ${u.grund}` : u.zustand === "ohne" ? "Nicht sicher: es fehlt eine Lesung." : "Ja.",
    leer: null });
}
export default modell;
