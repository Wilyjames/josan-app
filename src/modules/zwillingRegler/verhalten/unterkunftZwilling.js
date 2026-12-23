// ============================================================
//  Z1 · F5b (13.12.2026) — RESSOURCEN · UNTERKUNFT (concept ch. 6 : « Unterkunft ou Tankgeld comparés. Réservations qui
//  suivent le plan. Lit payé et vide signalé. »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  Matière : les maisons (plaetze, kostenMonat, statut, belegungen {maId, name, von, bis}) et le plan (Schichten par
//  personne et par jour). Une nuit compte pour une personne si elle a une Schicht le lendemain OU le jour même (on dort
//  là où l'on travaille). Horizon : aujourd'hui et les 13 jours suivants.
//   · LIT PAYÉ VIDE : une maison louée (kostenMonat > 0, statut actif), un lit réservé dont l'occupant n'a aucune
//     Schicht ce jour ni le lendemain → nuit payée et vide ; regroupé par réservation (n nuits) ;
//   · CAPACITÉ : plus de personnes réservées une même nuit que de places → « überbelegt », la nuit la plus chargée ;
//   · RÉSERVATIONS QUI SUIVENT LE PLAN : une réservation ouverte dont l'occupant n'a plus AUCUNE Schicht dans l'horizon
//     → « Buchung ohne Schicht — beenden? » (proposition, rien n'est écrit) ;
//   · Unterkunft ou Tankgeld : pas de comparaison chiffrée ici (aucun montant dans le panneau) — la comparaison existe
//     déjà sur l'écran (« Unterkunft-Entscheidung ») ; le panneau dit seulement la nuit vide qui coûte.
// ============================================================
import { unterkunftInfo } from "./ressourcenInfo1223.js";   // ressourcen:info_1223 (AUS : le Befund tel quel)
import { namensSchluessel } from "../../../lib/format.js";
import { kurzHash } from "../../zwillingZustand/assistenten.js"; import { unterkunftBefund1215 } from "../../../lib/hotfixChiffresRessourcen1215.js";   // hotfix:chiffres_ressourcen_1215 R4

const HORIZONT = 14;
const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
export const deckt = (b, t) => !!(b && b.von && t >= String(b.von).slice(0, 10) && (!b.bis || t <= String(b.bis).slice(0, 10)));
export const aktiv = (u) => u && !u.geloescht && !/beendet|gekündigt|inaktiv/i.test(String(u.status || "Aktiv"));

/** Les jours (ISO) où chaque personne travaille : clés maId:<id> et name:<clé de nom>. `schichten` : [{ maId, name, datum }]. */
export function arbeitsTage(schichten = []) {
  const m = new Map();
  const add = (k, t) => { if (!k) return; if (!m.has(k)) m.set(k, new Set()); m.get(k).add(t); };
  for (const s of Array.isArray(schichten) ? schichten : []) {
    if (!s || !s.datum) continue;
    if (s.maId) add(`id:${s.maId}`, s.datum);
    if (s.name) add(`n:${namensSchluessel(s.name)}`, s.datum);
  }
  return m;
}
export const tageVon = (tage, b) => tage.get(`id:${b.maId}`) || tage.get(`n:${namensSchluessel(b.name || "")}`) || new Set();

/** Les constats bruts (une seule boucle pour le panneau ET pour le journal) : [{ art: "kap"|"ohne"|"leer", u, b?, leer[], bezahlt, spitze? }]. */
function unterkunftFunde({ unterkuenfte = [], schichten = [], heute = "" } = {}) {
  const tage = arbeitsTage(schichten);
  const nacht = Array.from({ length: HORIZONT }, (_, i) => plus(heute, i));
  const funde = [];
  for (const u of (Array.isArray(unterkuenfte) ? unterkuenfte : []).filter(aktiv)) {
    const bezahlt = (+u.kostenMonat || 0) > 0 || (Array.isArray(u.zahlungen) && u.zahlungen.length > 0);
    const bel = (u.belegungen || []).filter((b) => b && nacht.some((t) => deckt(b, t)));
    const plaetze = +u.plaetze || 0;
    let spitze = { n: 0, t: "" };
    for (const t of nacht) { const n = bel.filter((b) => deckt(b, t)).length; if (n > spitze.n) spitze = { n, t }; }
    if (plaetze > 0 && spitze.n > plaetze) funde.push({ art: "kap", u, plaetze, spitze, leer: [], bezahlt });
    for (const b of bel) {
      const arbeit = tageVon(tage, b);
      const leer = nacht.filter((t) => deckt(b, t) && !arbeit.has(t) && !arbeit.has(plus(t, 1)));
      const genutzt = nacht.some((t) => deckt(b, t) && (arbeit.has(t) || arbeit.has(plus(t, 1))));
      if (!genutzt && !b.bis) { funde.push({ art: "ohne", u, b, leer, bezahlt, erste: nacht.find((t) => deckt(b, t)) }); continue; }
      if (bezahlt && leer.length) funde.push({ art: "leer", u, b, leer, bezahlt });
    }
  }
  return funde;
}

/** Le Befund de l'Unterkunft. */
export function unterkunftBefund({ unterkuenfte = [], schichten = [], heute = "", oeffnen = null, kosten = null } = {}) {
  const nacht = Array.from({ length: HORIZONT }, (_, i) => plus(heute, i));
  const zeilen = [];
  let leereNaechte = 0, ohneSchicht = 0, ueber = 0;
  for (const f of unterkunftFunde({ unterkuenfte, schichten, heute })) {
    const { u, b, leer, bezahlt } = f;
    if (f.art === "kap") {
      const { plaetze, spitze } = f;
      ueber++;
      zeilen.push({ key: `${u.id}|kap`, tag: kurz(spitze.t), klein: "Kapazität", wer: u.name || "Unterkunft", was: u.baustelle || "", grund: `${spitze.n} Personen gebucht, ${plaetze} ${plaetze === 1 ? "Platz" : "Plätze"} — überbelegt`, ton: "rot", rang: 0, haus: u, info: { art: "kap", zahl: spitze.n, plaetze, tag: spitze.t } });
    } else if (f.art === "ohne") {
      ohneSchicht++;
      zeilen.push({ key: `${u.id}|${b.id || b.name}|ohne`, tag: kurz(nacht.find((t) => deckt(b, t))), klein: bezahlt && leer.length ? `${leer.length} ${leer.length === 1 ? "Nacht" : "Nächte"} offen` : "Buchung offen", wer: b.name || "Person", was: u.name || "", grund: "Keine Schicht mehr in den nächsten 14 Tagen — Buchung beenden?", warum: ["Die Buchung hat kein Ende und folgt dem Plan nicht mehr.", bezahlt ? "Das Bett wird weiter bezahlt." : ""].filter(Boolean), ton: "orange", rang: 1, haus: u, info: { art: "ohne", name: b.name, leer, bezahlt, tag: nacht.find((t) => deckt(b, t)) } });
      if (bezahlt) leereNaechte += leer.length;
    } else {
      leereNaechte += leer.length;
      zeilen.push({ key: `${u.id}|${b.id || b.name}|leer`, tag: kurz(leer[0]), klein: `${leer.length} ${leer.length === 1 ? "Nacht" : "Nächte"}`, wer: b.name || "Person", was: u.name || "", grund: `Bett bezahlt und leer: ${leer.length === 1 ? `Nacht ${kurz(leer[0])}` : `${leer.length} Nächte ab ${kurz(leer[0])}`}`, warum: ["An diesen Tagen und am Folgetag keine Schicht im Plan.", ...leer.slice(1, 6).map((t) => `auch ${kurz(t)}`)], ton: "orange", rang: 2, haus: u, info: { art: "leer", name: b.name, leer, bezahlt } });
    }
  }
  zeilen.sort((a, b) => a.rang - b.rang);
  return unterkunftInfo(unterkunftBefund1215({
    titel: zeilen.length ? (leereNaechte ? `${leereNaechte} bezahlte ${leereNaechte === 1 ? "Nacht" : "Nächte"} ohne Schicht in den nächsten 14 Tagen` : ohneSchicht ? `${ohneSchicht} ${ohneSchicht === 1 ? "Buchung folgt" : "Buchungen folgen"} dem Plan nicht` : `${ueber} ${ueber === 1 ? "Unterkunft ist" : "Unterkünfte sind"} überbelegt`) : "Jedes gebuchte Bett hat seine Schicht",
    ruhig: !zeilen.length,
    ruhigText: "Jedes gebuchte Bett der nächsten 14 Tage hat seine Schicht, keine Unterkunft ist überbelegt",
    sub: "Buchungen gegen den Plan: eine Nacht zählt, wenn am selben oder am nächsten Tag eine Schicht ist. Nur Vorschläge — gebucht und beendet wird wie gewohnt.",
    zahlen: [
      { n: leereNaechte, text: "bezahlte leere Nächte", ton: leereNaechte ? "orange" : "ok" },
      { n: ohneSchicht, text: "Buchungen ohne Schicht", ton: ohneSchicht ? "orange" : "ok" },
      { n: ueber, text: "überbelegte Unterkünfte", ton: ueber ? "rot" : "ok" },
    ],
    zeilen,
    listeLabel: "Buchungen gegen den Plan",
    aktion: zeilen[0] && typeof oeffnen === "function" ? { text: `${zeilen[0].haus.name || "Unterkunft"} öffnen`, anker: "zwilling.uk-oeffnen", los: () => oeffnen(zeilen[0].haus.id) } : null,
  }, { haeuser: (Array.isArray(unterkuenfte) ? unterkuenfte : []).filter(aktiv).length, buchungen: (Array.isArray(unterkuenfte) ? unterkuenfte : []).filter(aktiv).reduce((n, u) => n + (u.belegungen || []).filter((b) => b && nacht.some((t) => deckt(b, t))).length, 0) }), { heute, kosten, oeffnen });
}

// ------------------------------------------------------------------------------------------------
//  TABLEAU C l. 120 (pour N4, l. 189) : les Leerstände pour le journal d'événements, PUR, sans effet de bord.
//  Un identifiant DÉTERMINISTE par objet : la maison par la même référence hachée que HF4 (kurzHash(`unterkunft:<id>`),
//  480a85dfb8, objekt_art « unterkunft ») ; la réservation hachée aussi (jamais un nom, jamais un montant). L'id ne
//  porte aucune date : la même situation demain garde le même id — le journal ne sonne qu'une fois.
// ------------------------------------------------------------------------------------------------
/**
 * @returns [{ id, art: "bett_leer"|"buchung_ohne_schicht", objekt_art: "unterkunft", objekt_ref, buchung_ref|null, naechte, erste, bis }]
 *          triés par id ; [] si rien ; jamais de nom, de montant ni de clé de personne en clair.
 */
export function leerstaende({ unterkuenfte = [], schichten = [], heute = "" } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(String(heute || ""))) return [];
  const ART = { ohne: "buchung_ohne_schicht", leer: "bett_leer" };
  const aus = [];
  for (const f of unterkunftFunde({ unterkuenfte, schichten, heute: String(heute).slice(0, 10) })) {
    if (!f.u || f.u.id == null || f.art === "kap") continue;   // la surréservation n'est pas un Leerstand (elle reste au panneau)
    if (f.art === "ohne" && !(f.bezahlt && f.leer.length)) continue;   // une réservation gratuite et sans Schicht n'est pas un Leerstand payé
    const objekt_ref = kurzHash(`unterkunft:${f.u.id}`);
    const buchung_ref = f.b ? kurzHash(`buchung:${f.u.id}|${f.b.id || f.b.maId || namensSchluessel(f.b.name || "")}`) : null;
    const art = ART[f.art];
    const naechte = f.leer;
    aus.push({ id: `unterkunft:${objekt_ref}:${art}${buchung_ref ? `:${buchung_ref}` : ""}`, art, objekt_art: "unterkunft", objekt_ref, buchung_ref,
      naechte: naechte.length, erste: naechte[0] || null, bis: naechte[naechte.length - 1] || null });
  }
  return aus.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
