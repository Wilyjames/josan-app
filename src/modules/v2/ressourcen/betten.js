// ============================================================
//  V2 · R-C — BETTEN : NUIT PAR NUIT, PERSONNE PAR PERSONNE (concept 3.3 essai 3, 7.4, 7.8 « Hébergement », 9.1, R06,
//  R42, R43). Clé concept:v2_ressourcen_1216 (AUS).
//
//  ADAPTÉ À L'APP (CONTRAT §0, Logement) :
//   · on ne regarde QUE les maisons déjà enregistrées dans le module Unterkunft (`unterkuenfte`, leurs `belegungen`) ;
//   · aucune API Booking ni Airbnb ; la prise `externeSuche` (unterkunft/ukBedarf.js) reste éteinte et n'est jamais
//     appelée ici ;
//   · s'il manque un lit : verdict « zu_bestaetigen » + une tâche de recherche avec les liens EXISTANTS (`suchLinks`,
//     `suchFiche` d'unterkunft/entscheidung.js, passés par le lecteur : ce fichier reste pur) ;
//   · Josan ne réserve jamais.
//
//  RÈGLE DE LA MAISON pour une Belegung { von, bis } : elle couvre chaque NUIT de `von` à `bis` INCLUS (la règle du
//  compte des nuits, unterkunft/buchhaltung.js `unterkunftNaechte`, et `deckt` d'unterkunft/logic.js) — `bis` est la
//  dernière nuit. Un séjour qui finit la veille de l'arrivée ne couvre donc rien de la demande.
//  Une nuit n'en valide jamais une autre ; une personne n'est prouvée qu'une fois par nuit ; un lit nommé porté par
//  deux personnes la même nuit ne prouve aucune des deux (R43, « aucun lit attribué deux fois »).
//  Une place libre sans Belegung nominative est une CAPACITÉ, pas une preuve : « zu_bestaetigen ».
//  PUR (unterkunft/logic.js est pur : vérifié, aucun import de supabase).
// ============================================================
import { bettenListe, selbeKopf, deckt as belegungDeckt } from "../../unterkunft/logic.js";
import { ZUSTAND, GELESEN, NICHT_GELESEN, verdikt, nachtSegment, aufenthaltNaechte, plusTage, datumDe } from "./kernBruecke.js"; import { bettAbzugAn, BETT_ABZUG_TEXT, koepfeEinmal, ueberbelegt, personNacht, nichtStorniert } from "./bettAbzug1222.js";   /* 7.8 : fix:v2_bett_doppelabzug_1222 (AUS : le compte d'avant) */

export const DOMAENE_BETT = "bett";
/** Besoin sans aucune nuit : le kern exige un segment pour l'id ; celui-ci est fixe (l'id reste stable). */
const OHNE_NACHT = Object.freeze({ von: 0, bis: 1 });

export const BETT_TEXT = Object.freeze({
  ALLE: "Für jede Nacht und jede Person ein Bett nachgewiesen",
  NACHGEWIESEN: "Bett nachgewiesen",
  KAPAZITAET: "Freies Bett im Haus, aber keine Belegung auf den Namen",
  FEHLT: "Kein Bett in den erfassten Unterkünften",
  DOPPELT: "Dasselbe Bett ist in derselben Nacht zweimal belegt",
  ZWEI_HAEUSER: "Dieselbe Person ist in derselben Nacht in zwei Häusern eingetragen",
  SUCHE: "Suche nötig — Wily bucht nie selbst",
  NICHT_GELESEN: "Unterkünfte nicht gelesen",
  KEINE_NAECHTE: "Keine Nacht angefragt",
});

const text = (s) => String(s == null ? "" : s).trim();
const gleich = (a, b) => text(a).toLowerCase() === text(b).toLowerCase();
/** Même lecture que `aktiv` de zwillingRegler/verhalten/unterkunftZwilling.js (non importé : ce fichier tire d'autres
 *  modules du jumeau). */
export const hausAktiv = (u) => !!u && !u.geloescht && !/beendet|gekündigt|inaktiv/i.test(String(u.status || "Aktiv"));
const belegungGueltig = (b) => !!b && b.geloescht !== true && b.storniert !== true && b.zurueckgenommen !== true;
const benannt = (b) => !!(text(b && b.maId) || text(b && b.name));

/** Les nuits d'un besoin : `naechte` explicites, sinon [anreise, abreise). Aucune nuit n'est déduite des horaires. */
export function bedarfNaechte(bedarf) {
  if (Array.isArray(bedarf && bedarf.naechte) && bedarf.naechte.length) return [...new Set(bedarf.naechte.map((x) => text(x).slice(0, 10)))].sort();
  return aufenthaltNaechte(bedarf && bedarf.anreise, bedarf && bedarf.abreise);
}

function personenVon(bedarf) {
  if (Array.isArray(bedarf.personen)) return bedarf.personen.map((p, i) => ({ maId: text(p && (p.personId || p.maId)), name: text(p && p.name), _k: text(p && (p.personId || p.maId)) || text(p && p.name) || `#${i + 1}` }));
  const n = Math.max(0, Math.trunc(Number(bedarf.anzahl)) || 0);
  return Array.from({ length: n }, (_, i) => ({ maId: "", name: "", _k: `#${i + 1}`, anonym: true }));
}

/** Regroupe des nuits consécutives : [[iso…]]. */
function laeufe(naechte) {
  const out = [];
  for (const n of [...naechte].sort()) {
    const z = out[out.length - 1];
    if (z && plusTage(z[z.length - 1], 1) === n) z.push(n); else out.push([n]);
  }
  return out;
}

/**
 * @param {object} a
 * @param {Array} a.bedarfe       [{ engagementId, baustelle, ort, naechte? | anreise+abreise, personen[] | anzahl, geschuetzt }]
 * @param {Array|null} a.unterkuenfte  les maisons du module Unterkunft ; `null` = non lues
 * @param {object} a.werkzeuge    { suchLinks, suchFiche } (unterkunft/entscheidung.js) — absents : la tâche sans liens
 * @param {object} a.quellen
 * → { verdikte: Verdikt[], zuteilungen: Zuteilung[] }
 */
export function bettenPruefen({ bedarfe = [], unterkuenfte = null, werkzeuge = {}, quellen = {} } = {}) {
  const gelesen = Array.isArray(unterkuenfte);
  const q = { ...quellen, unterkuenfte: gelesen ? GELESEN : NICHT_GELESEN };
  const haeuser = gelesen ? unterkuenfte.filter(hausAktiv) : [];
  const liste = (Array.isArray(bedarfe) ? bedarfe : []).filter((b) => b && b.engagementId);
  const ordnung = liste.map((b, i) => ({ b, i })).sort((x, y) => (y.b.geschuetzt === true) - (x.b.geschuetzt === true) || x.i - y.i).map((x) => x.b);
  const verbraucht = new Map();   // `${hausId}|${nacht}` → lits pris par une capacité (un stock compté une fois)
  const reserviertGenutzt = new Set();   // `${belegungId}|${nacht}`
  const ergebnis = new Map(); const einmal = bettAbzugAn(), jePersonNacht = new Map();   // 7.8 AN : `${personne}|${nuit}` → le lit déjà pris pour elle

  const jeNacht = new Map();   // Haus → Nacht → Belegungen : dieselbe Frage kommt je Person und je Bedarf wieder
  const belegungenAm = (u, n) => { let m = jeNacht.get(u); if (!m) jeNacht.set(u, m = new Map()); let l = m.get(n); if (!l) m.set(n, l = (u.belegungen || []).filter((b) => belegungGueltig(b) && belegungDeckt(b, n) && (!einmal || nichtStorniert(b)))); return l; };

  for (const b of ordnung) {
    const naechte = bedarfNaechte(b);
    const personen = personenVon(b);
    const proNacht = [];
    const zuteilungen = [];
    const gruende = [];
    for (const n of naechte) {
      const zeile = { iso: n, benoetigt: personen.length, nachgewiesen: 0, kapazitaet: 0, fehlt: 0, personen: [] };
      for (const p of personen) {
        let stand = null;
        if (!p.anonym) {
          const treffer = [];
          for (const u of haeuser) for (const bel of belegungenAm(u, n)) if (benannt(bel) && selbeKopf(bel, p)) treffer.push({ u, bel });
          if (treffer.length > 1 && new Set(treffer.map((t) => t.u.id)).size > 1 && !gruende.some((g) => g.code === "BETT_ZWEI_HAEUSER"))
            gruende.push({ code: "BETT_ZWEI_HAEUSER", text: `${BETT_TEXT.ZWEI_HAEUSER} (${datumDe(n)})`, quelle: "unterkuenfte" });
          const t = treffer[0];
          if (t) {
            const bett = text(t.bel.bett);
            const doppelt = bett && belegungenAm(t.u, n).some((x) => x !== t.bel && benannt(x) && !selbeKopf(x, p) && gleich(x.bett, bett));
            const eng = einmal && !doppelt ? ueberbelegt(t.u, belegungenAm(t.u, n)) : null, zweiHaeuser = einmal && !doppelt && new Set(treffer.map((x) => x.u.id)).size > 1;
            if (eng && eng.zuViele.has(t.bel)) {
              stand = { art: "doppelt", haus: t.u.id };
              if (!gruende.some((g) => g.code === "BETT_UEBERBELEGT")) gruende.push({ code: "BETT_UEBERBELEGT", text: `${BETT_ABZUG_TEXT.UEBERBELEGT}: ${t.u.name || t.u.id} · ${eng.personen} Personen, ${eng.betten} ${eng.betten === 1 ? "Bett" : "Betten"} · ${datumDe(n)}`, quelle: "unterkuenfte" });
            } else if (zweiHaeuser) {
              stand = { art: "kapazitaet", haus: t.u.id, abgleich: true };   // un lit existe : ni preuve, ni troisième lit retiré
              if (!gruende.some((g) => g.code === "BETT_ABGLEICH")) gruende.push({ code: "BETT_ABGLEICH", text: `${BETT_ABZUG_TEXT.ZWEI_HAEUSER} (${datumDe(n)})`, quelle: "unterkuenfte" });
            } else if (doppelt) {
              stand = { art: "doppelt", haus: t.u.id };
              if (!gruende.some((g) => g.code === "BETT_DOPPELT")) gruende.push({ code: "BETT_DOPPELT", text: `${BETT_TEXT.DOPPELT}: ${t.u.name || t.u.id} · ${bett} · ${datumDe(n)}`, quelle: "unterkuenfte" });
            } else {
              stand = { art: "nachgewiesen", haus: t.u.id, bett };
              zuteilungen.push({ ressourceId: `bett:${t.u.id}:${bett || t.bel.id || p._k}`, engagementId: b.engagementId, segment: nachtSegment(n), rolle: p._k });
            }
          }
        }
        if (!stand || stand.art === "doppelt") {
          // capacité : maisons du chantier (ou toutes si le besoin n'en nomme pas), réservations sans nom du chantier d'abord
          const passend = haeuser.filter((u) => !text(b.baustelle) || !text(u.baustelle) || gleich(u.baustelle, b.baustelle));
          const pn = einmal ? personNacht(p, n) : null; let kap = pn && jePersonNacht.get(pn) || null;   // la même personne dort une fois : le lit déjà pris pour elle vaut ici aussi
          if (!kap) for (const u of passend) {
            const res = belegungenAm(u, n).find((x) => !benannt(x) && text(x.baustelle) && gleich(x.baustelle, b.baustelle) && !reserviertGenutzt.has(`${x.id}|${n}`));
            if (res) { reserviertGenutzt.add(`${res.id}|${n}`); kap = { haus: u.id, reserviert: true }; break; }
          }
          if (!kap) for (const u of passend) {
            const belegt = (einmal ? koepfeEinmal(belegungenAm(u, n)).belegt : belegungenAm(u, n).length) + (verbraucht.get(`${u.id}|${n}`) || 0);
            if (bettenListe(u).length - belegt > 0) { verbraucht.set(`${u.id}|${n}`, (verbraucht.get(`${u.id}|${n}`) || 0) + 1); kap = { haus: u.id }; break; }
          }
          if (kap && pn) jePersonNacht.set(pn, kap); if (einmal && !kap && !gruende.some((g) => g.code === "BETT_OHNE_NAMEN") && passend.some((u) => belegungenAm(u, n).some((x) => !benannt(x) && !text(x.baustelle)))) gruende.push({ code: "BETT_OHNE_NAMEN", text: `${BETT_ABZUG_TEXT.OHNE_NAMEN} (${datumDe(n)})`, quelle: "unterkuenfte" });
          if (kap && (!stand || stand.art === "doppelt")) stand = { art: "kapazitaet", haus: kap.haus, reserviert: !!kap.reserviert };
          else if (!stand) stand = { art: "fehlt" };
        }
        if (stand.art === "nachgewiesen") zeile.nachgewiesen += 1;
        else if (stand.art === "kapazitaet") zeile.kapazitaet += 1;
        else zeile.fehlt += 1;
        zeile.personen.push({ person: p._k, ...stand });
      }
      proNacht.push(zeile);
    }
    ergebnis.set(b, { naechte, personen, proNacht, zuteilungen, gruende });
  }

  const verdikte = [], alleZuteilungen = [];
  for (const b of liste) {
    const r = ergebnis.get(b);
    const gruende = [...r.gruende], fehlend = [];
    const soll = r.naechte.length * r.personen.length;
    const nachgewiesen = r.proNacht.reduce((s, z) => s + z.nachgewiesen, 0);
    const kapazitaet = r.proNacht.reduce((s, z) => s + z.kapazitaet, 0);
    const fehlt = r.proNacht.reduce((s, z) => s + z.fehlt, 0);
    let zustand = ZUSTAND.BEREIT;
    let suche = [];
    if (!gelesen) {
      zustand = ZUSTAND.ZU_BESTAETIGEN;
      gruende.push({ code: "BETT_NICHT_GELESEN", text: BETT_TEXT.NICHT_GELESEN, quelle: "unterkuenfte" });
    } else if (!soll) {
      zustand = ZUSTAND.ZU_BESTAETIGEN;
      gruende.push({ code: "BETT_KEINE_NAECHTE", text: BETT_TEXT.KEINE_NAECHTE, quelle: "bedarf" });
    } else {
      if (nachgewiesen === soll) gruende.push({ code: "BETT_ALLE", text: `${BETT_TEXT.ALLE} (${soll} Personennächte)`, quelle: "unterkuenfte" });
      else {
        zustand = ZUSTAND.ZU_BESTAETIGEN;
        gruende.push({ code: "BETT_NACHGEWIESEN", text: `${nachgewiesen} von ${soll} Personennächten nachgewiesen, ${soll - nachgewiesen} offen`, quelle: "unterkuenfte" });
        if (kapazitaet) gruende.push({ code: "BETT_KAPAZITAET", text: `${BETT_TEXT.KAPAZITAET} (${kapazitaet} Personennächte)`, quelle: "unterkuenfte" });
        if (fehlt) gruende.push({ code: "BETT_FEHLT", text: `${BETT_TEXT.FEHLT} (${fehlt} Personennächte)`, quelle: "unterkuenfte" });
      }
      for (const z of r.proNacht) if (z.nachgewiesen < z.benoetigt) fehlend.push({ typ: "bett", segment: nachtSegment(z.iso), anzahl: z.benoetigt - z.nachgewiesen });
      const offen = r.proNacht.filter((z) => z.fehlt > 0);
      suche = laeufe(offen.map((z) => z.iso)).map((lauf) => {
        const anreise = lauf[0], abreise = plusTage(lauf[lauf.length - 1], 1);
        const personen = Math.max(...offen.filter((z) => lauf.includes(z.iso)).map((z) => z.fehlt));
        const ort = text(b.ort) || text(b.baustelle);
        return {
          aufgabe: BETT_TEXT.SUCHE, ort, anreise, abreise, naechte: lauf.length, personen,
          links: typeof werkzeuge.suchLinks === "function" ? werkzeuge.suchLinks({ ort, anreise, abreise, personen }) : [],
          fiche: typeof werkzeuge.suchFiche === "function" ? werkzeuge.suchFiche({ ort, anreise, abreise, naechte: lauf.length, personen }) : "",
          bucht: false, externeSuche: "aus",
        };
      });
    }
    alleZuteilungen.push(...r.zuteilungen);
    verdikte.push(verdikt({
      engagementId: b.engagementId, segment: r.naechte.length ? { von: nachtSegment(r.naechte[0]).von, bis: nachtSegment(r.naechte[r.naechte.length - 1]).bis } : OHNE_NACHT,
      domaene: DOMAENE_BETT, zustand, gruende, fehlend, quellen: q,
      extra: { personenNaechte: { soll, nachgewiesen, kapazitaet, fehlt, offen: soll - nachgewiesen }, naechte: r.proNacht, suche },
    }));
  }
  return { verdikte, zuteilungen: alleZuteilungen };
}
