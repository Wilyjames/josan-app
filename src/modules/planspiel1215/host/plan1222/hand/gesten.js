// ============================================================
//  PLAN 1222 · HAND — LES GESTES D'UN OBJET (fiche de la carte, intérieurs) : faits SUR PLACE, par la même main.
//  handFuer(objekt) → [{ id, art, name, werte (déjà connus), felder (ce que la personne choisit encore) }].
//  objekt = { typ, id, name?, …champs connus } ; champs : weekTag, block, tag, pi, person, maId, status, baustelle, haus, belegungId, bis…
//  Seuls les gestes possibles dans l'ÉTAT connu de l'objet ; le plan (handPlan) rejuge tout sur l'état relu.
//  Champ = { k, name, art: "person"|"profil"|"liste"|"wahl"|"datum"|"text"|"zahl", pflicht, setzt(o) → werte, optionen?, laden?(porten, werte) }
// ============================================================
import { ART } from "./_vertrag.js";
import { txt, gleich, datum, tagIso, eingeplantUrteil, urteilGefragt } from "./form.js";

const T = (k, name, mehr = {}) => ({ k, name, art: "text", pflicht: true, setzt: (o) => ({ [k]: o.id }), ...mehr });
const grund = (pflicht = true) => T("grund", "Grund", { pflicht });
const notiz = (pflicht) => T("notiz", "Grund", { pflicht });
const tagFeld = (k, name, pflicht = true) => T(k, name, { art: "datum", pflicht });
const person = (k, idK, name, mehr = {}) => ({ k, name, art: "person", pflicht: true, setzt: (o) => ({ [k]: o.name, [idK]: o.id }), laden: leute, ...mehr });
const wahl = (k, name, optionen) => ({ k, name, art: "wahl", pflicht: true, optionen, setzt: (o) => ({ [k]: o.id }) });
const O = (id, name) => ({ id, name });

export async function leute(p) {
  const sd = (p.fenster() || {}).stammdaten;
  if (!sd || !Array.isArray(sd.mitarbeiter)) return null;
  return sd.mitarbeiter.filter((m) => m && m.name && !m.geloescht && !m.ausgetreten && m.aktiv !== false).map((m) => ({ id: m.id, name: m.name })).sort((a, b) => a.name.localeCompare(b.name, "de"));
}
/** Les remplaçants : le jugement de l'app (eingeplantUrteil) d'abord ; semaine non affichée → « nicht geprüft », jamais « passt ». */
async function ersatzLeute(p, w) {
  const l = await leute(p), f = p.fenster() || {};
  if (!l) return null;
  const da = f.week && f.week.tag === w.weekTag && typeof f.darf === "function", m = da ? await p.plan() : null;
  const lage = da ? m.lage(f.week, { block: w.block, tag: w.tag, pi: w.pi }) : null, tag = da ? tagIso(f.week.monday, w.tag) : "";
  const e = da && typeof p.einplanen === "function" ? await p.einplanen() : null;
  const ruht = (name) => { try { return !!(e && typeof e.ruheAchtung === "function" && e.ruheAchtung({ week: f.week, block: Number(w.block), tag: Number(w.tag), pi: Number(w.pi), name, wochen: f.weeks, feld: w.abwesender ? "abgerechnet" : "gemeldet" })); } catch { return false; } };
  const urteil = (x) => eingeplantUrteil(p.fenster() || f, { name: x.name, maId: x.id, datum: tag, funktion: lage.funktion }, w.weekTag);
  if (lage) await urteilGefragt(p, () => l.map(urteil));   // la liste attend la réponse sur les Nachweise, sinon tout le monde « darf hier nicht »
  return l.filter((x) => !gleich(x.name, w.abwesender || w.statt)).map((x) => {
    if (e && e.schonDa(f.week, { block: Number(w.block), tag: Number(w.tag), pi: Number(w.pi) }, x.name)) return { ...x, neben: "an diesem Tag schon eingeplant", rang: 3, zu: true };
    const r = lage ? urteil(x) : { ok: null };
    if (r.offen) return { ...x, neben: "noch nicht geprüft", rang: 1, zu: false };
    if (r.ok === true && ruht(x.name)) return { ...x, neben: "weniger als 11 Stunden Ruhe", rang: 1, zu: false };   // AU-7.6 : dit dès la liste, comme avant le Ja ; n'empêche rien
    return { ...x, neben: r.ok === true ? "passt" : r.ok === false ? `darf hier nicht${r.text ? `: ${r.text}` : ""}` : "nicht geprüft", rang: r.ok === true ? 0 : r.ok === false ? 2 : 1, zu: r.ok === false };
  }).sort((a, b) => a.rang - b.rang);
}
const fahrzeuge = async (p) => { const s = await (await p.fuhrpark()).uebersicht(); return s && Array.isArray(s.fahrzeuge) ? s.fahrzeuge.map((f) => ({ id: f.id, name: [f.kennzeichen, f.name].map(txt).filter(Boolean).join(" · "), neben: f.mitarbeiterId ? "vergeben" : "frei" })) : null; };
const haeuser = async (p) => { const l = await (await p.unterkunft()).repo.liste(); return Array.isArray(l) ? l.map((u) => ({ id: u.id, name: txt(u.name), neben: txt(u.adresse) })) : null; };
const artikel = async (p) => { const s = await (await p.material()).repo.uebersicht(); return s && Array.isArray(s.inventar) ? s.inventar.map((a) => ({ id: a.id, name: txt(a.name) })) : null; };
const baustellen = async (p) => { const f = p.fenster(); return f && Array.isArray(f.weeks) ? (await p.material()).baustellen(f.weeks).map((n) => ({ id: n, name: n })) : null; };
const fahrten = async (p) => { const l = await (await p.fahrten()).fahrten.liste(), h = p.heute(); return Array.isArray(l) ? l.filter((f) => !f.datum || f.datum >= h).map((f) => ({ id: f.id, name: `${datum(f.datum)} · ${txt(f.baustelle) || "Fahrt"}`, neben: `${(f.mitfahrer || []).length} von ${f.plaetze ?? "nicht gelesen"} Plätzen besetzt` })) : null; };
export const PROFILE = Object.freeze(["einsatzleiter", "teamleiter", "fuhrpark", "material", "lnb", "verwaltung", "statistiker", "kraftstoff"]);   // la paie n'est pas proposée ici
const profile = async (p) => PROFILE.map((x) => ({ id: x, name: p.profilName(x) }));
const liste = (k, name, laden, mehr = {}) => ({ k, name, art: "liste", pflicht: true, setzt: (o) => ({ [k]: o.id }), laden, ...mehr });
const QUELLEN = [O("telefon", "Telefon"), O("whatsapp", "WhatsApp"), O("manuell", "Vor Ort")];

const G = (art, name, werte, felder = []) => ({ id: art, art, name, werte: Object.fromEntries(Object.entries(werte).filter(([, v]) => v !== undefined && v !== null)), felder });
const aufgabeFuer = (o) => G(ART.aufgabe, "Aufgabe zuweisen", {}, [liste("besitzerRolle", "Wer", profile), T("titel", "Aufgabe", { vorgabe: o.name ? `${o.name}: ` : "" }), tagFeld("deadline", "Bis")]);
const zelle = (o) => ({ weekTag: o.weekTag, block: o.block, tag: o.tag, pi: o.pi });
const hatZelle = (o) => !!o.weekTag && [o.block, o.tag, o.pi].every((x) => x !== undefined && x !== null && x !== "");
const belegbar = (o) => [person("name", "maId", "Wer"), tagFeld("von", "Ab"), tagFeld("bis", "Bis", false)].filter((f) => !(f.k === "name" && o.maId));

const NACH_TYP = {
  ablauf: (o) => (o.nr && (o.status === "wartet" || o.status === "offen") ? [G(ART.weitergeben, o.status === "wartet" ? "Weitergeben" : "Erledigt, weitergeben", { ketteId: o.id, nr: o.nr })] : []),
  kette: (o) => (o.schritt ? [G(ART.ketteSchritt, o.status === "fehlgeschlagen" ? "Schritt wiederholen" : "Ja geben", { ketteId: o.id, schritt: o.schritt })] : [])
    .concat(o.begonnen ? [G(ART.ketteAbbrechen, "Kette abbrechen", { ketteId: o.id }, [grund()])] : []),
  schicht(o) {
    const wer = o.person || o.name, l = [];
    if (hatZelle(o) && !wer) l.push(G(ART.besetzen, "Person einplanen", zelle(o), [person("name", "maId", "Wer arbeitet", { laden: ersatzLeute })]));
    if (hatZelle(o) && wer) {
      l.push(G(ART.ersatz, "Ersatz einsetzen", { ...zelle(o), abwesender: wer }, [person("ersatz", "ersatzMaId", "Wer springt ein", { laden: ersatzLeute })]));
      l.push(G(ART.besetzen, "Andere Person einplanen", { ...zelle(o), statt: wer }, [person("name", "maId", "Wer arbeitet stattdessen", { laden: ersatzLeute })]));
      if (o.status !== "bestaetigt") l.push(G(ART.bestaetigen, "Schicht bestätigen", { ...zelle(o), name: wer }, [wahl("quelle", "Woher weißt du es", QUELLEN), grund()]));
    }
    if (o.weekTag) l.push(G(ART.planSenden, "Plan senden", { weekTag: o.weekTag }));
    return l;
  },
  person(o) {
    const wer = { maId: o.id, name: o.name };
    return [G(ART.fahrzeug, "Fahrzeug geben", { mitarbeiterId: o.id, mitarbeiterName: o.name }, [liste("fahrzeugId", "Fahrzeug", fahrzeuge)]),
      G(ART.belegen, "Unterkunft geben", wer, [liste("unterkunftId", "Unterkunft", haeuser), tagFeld("von", "Ab"), tagFeld("bis", "Bis", false)]),
      G(ART.mitfahren, "Mitfahren lassen", wer, [liste("fahrtId", "Fahrt", fahrten)]),
      G(ART.material, "Material ausgeben", { empfaenger: o.name, empfaengerId: o.id, baustelle: o.baustelle }, [liste("artikelId", "Material", artikel), T("menge", "Menge", { art: "zahl" }), ...(o.baustelle ? [] : [liste("baustelle", "Baustelle", baustellen)]), grund(false)])];
  },
  baustelle(o) {
    const l = [];
    if (o.weekTag && o.block !== undefined && o.block !== null) l.push(G(ART.lnAnfordern, "LN anfordern", { weekTag: o.weekTag, block: o.block }));
    if (o.weekTag) l.push(G(ART.planSenden, "Plan senden", { weekTag: o.weekTag }));
    l.push(G(ART.material, "Material ausgeben", { baustelle: o.name }, [liste("artikelId", "Material", artikel), T("menge", "Menge", { art: "zahl" }), person("empfaenger", "empfaengerId", "An wen"), grund(false)]));
    return l;
  },
  ln: (o) => (o.weekTag && o.block != null ? [G(ART.lnAnfordern, "LN anfordern", { weekTag: o.weekTag, block: o.block })] : []),
  fahrzeug: (o) => [G(ART.fahrzeug, "Fahrer zuordnen", { fahrzeugId: o.id }, [person("mitarbeiterName", "mitarbeiterId", "An wen"), grund(false)]), ...(o.maId || o.person ? [G(ART.fahrzeug, "Fahrzeug frei machen", { fahrzeugId: o.id })].map((g) => ({ ...g, id: `${g.id}.frei` })) : [])],
  fahrt(o) {
    if (o.gemeinschaft) return [G(ART.fahrer, "Fahrer wechseln", { fahrtId: o.id }, [person("fahrerName", "fahrerId", "Wer fährt"), grund()])];
    return [G(ART.mitfahren, "Mitfahren lassen", { fahrtId: o.id }, [person("name", "maId", "Wer")]), ...(o.maId && o.person ? [G(ART.aussteigen, "Aus der Fahrt nehmen", { fahrtId: o.id, maId: o.maId, name: o.person })] : [])];
  },
  unterkunft: (o) => [G(ART.belegen, "Person einziehen lassen", { unterkunftId: o.id }, belegbar({}))],
  bett(o) {
    const u = o.unterkunftId || o.haus;
    if (!u) return [];
    if (!o.belegungId) return [G(ART.belegen, "Person einziehen lassen", { unterkunftId: u, bett: o.name }, belegbar({}))];
    return [G(ART.belegungAendern, "Belegung ändern", { unterkunftId: u, belegungId: o.belegungId }, [tagFeld("von", "Ab", false), T("bett", "Bett", { pflicht: false })]),
      ...(o.bis ? [] : [G(ART.ausziehen, "Auszug eintragen", { unterkunftId: u, belegungId: o.belegungId }, [tagFeld("bis", "Auszug am")])])];
  },
  material: (o) => [G(ART.material, "Material ausgeben", { artikelId: o.id }, [T("menge", "Menge", { art: "zahl" }), person("empfaenger", "empfaengerId", "An wen"), liste("baustelle", "Baustelle", baustellen), grund(false)])],
  antrag: (o) => (["genehmigt", "abgelehnt", "abgezogen", "umgesetzt", "entfallen", "storniert"].includes(o.status) ? [] : [G(ART.antrag, "Genehmigen", { antragId: o.id, status: "genehmigt" }, [notiz(false)]), { ...G(ART.antrag, "Ablehnen", { antragId: o.id, status: "abgelehnt" }, [notiz(true)]), id: `${ART.antrag}.nein` }]),
  projekt: (o) => [G(ART.nachtragErfassen, "Nachtrag erfassen", { projektId: o.id }, [T("betreff", "Worum geht es"), T("begruendung", "Warum"), T("betrag", "Betrag in Euro", { art: "zahl", pflicht: false })])],
  nachtrag: (o) => (WEITER[o.status] || []).map(([status, name, g]) => ({ ...G(ART.nachtragStatus, name, { nachtragId: o.id, status }, g ? [g] : []), id: `${ART.nachtragStatus}.${status}` })),
  rechnung: (o) => [G(ART.lexoffice, "An Lexoffice", { rechnungId: o.id })],
  profil: (o) => (/lohn/i.test(txt(o.id)) ? [] : [G(ART.vertretung, "Vertretung setzen", { profil: o.id }, [liste("vertretung", "Wer vertritt", async (p) => (await profile(p)).filter((x) => x.id !== o.id))])]),
};
const WEITER = { erfasst: [["pruefung", "In Prüfung geben"], ["storniert", "Stornieren", notiz(true)]], pruefung: [["eingereicht", "Beim Kunden einreichen"], ["erfasst", "Zurückgeben"]],
  eingereicht: [["genehmigt", "Genehmigt"], ["abgelehnt", "Abgelehnt", notiz(true)]], genehmigt: [["abgerechnet", "Abgerechnet", T("rechnungNr", "Rechnungsnummer")]], abgelehnt: [["pruefung", "Neu prüfen"]] };
const GLEICH = { vorgang: "ablauf", mitarbeiter: "person", ma: "person", haus: "unterkunft", fzg: "fahrzeug", einsatz: "schicht", box: "baustelle", beleg: null, dokument: null };

export function handFuer(objekt) {
  const o = objekt || {}, roh = txt(o.typ || o.art).toLowerCase(), typ = roh in GLEICH ? GLEICH[roh] : roh;
  if (!typ || (!o.id && typ !== "schicht")) return [];
  const l = NACH_TYP[typ] ? NACH_TYP[typ](o) : [];
  return ["ablauf", "kette", "schicht", "person", "baustelle", "fahrzeug", "unterkunft", "projekt", "nachtrag", "signal", "pruefung"].includes(typ) ? [...l, aufgabeFuer(o)] : l;
}
