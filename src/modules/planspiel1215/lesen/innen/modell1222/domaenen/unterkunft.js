// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — INTÉRIEUR « UNTERKUNFT » (clé planspiel:innen_modell_1222). Module PUR.
//  LA QUESTION : chacun a-t-il un lit chaque nuit de la semaine ? LE CHEMIN : besoin → lit → habité → à confirmer → problème → départ ;
//  chaque lit est dans la pièce de son étape et porte `naechte`
//  (sept cases : frei, belegt, doppelt, offen) ; `tag` = la première nuit qui demande un geste.
//  Une nuit est occupée par la règle du module Unterkunft (logic.js#deckt : von et bis inclus) ; les lits, par bettenListe + bettenNamen.
//  SOURCES (`gelesen`) : unterkuenfte (belegungen), zuordnungen, vertraege, probleme, schichten, mitarbeiter, baustellen.
//  JAMAIS LUS : adresse, kontakt, eigentuemer, montants (kostenMonat, betrag, zahlungen, kaution), notiz, texte libre d'un problème.
//  LES GESTES suivent l'état, comme UnterkunftHaeuser.jsx : « Auszieht heute » seulement pour un séjour commencé sans fin ;
//  « Aufenthalt entfernen » seulement pour un séjour à venir ; « Auszug zurücknehmen » seulement si un Auszug est inscrit.
// ============================================================
import {
  txt, liste, istObj, tagAus, datumDe, plusTage, tageBis, zahl, mehr, reihe, gleich, woche, leser, personen,
  schichtenVon, stundenSumme, gestenMacher, bed, objekt, ordnen, darfDomaene, ohneRecht, baustellenIndex,
} from "./_hilfeW2.js";
import { NACHFASS_TAGE, VERTRAG_WARNUNG_TAGE } from "../../../../../../lib/warnFristen1225.js"; import { mitBestand } from "./_bestandW2.js";
import { gebaeude, raum } from "./_gebaeudeW2.js";
import { lesenInnenUnterkunft } from "../../unterkunft.js";
import { koepfeEinmal, nichtStorniert } from "../../../../../v2/ressourcen/bettAbzug1222.js";   // concept 7.8 : une tête une fois, un séjour annulé ne tient aucun lit

export const DOMAENE = "unterkunft";
export const ANSICHTEN = Object.freeze(["unterkunft"]);
export const FRAGE = "Hat jede und jeder diese Woche für jede Nacht ein Bett?";
const HAUS = "Unterkünfte";
export const PLAN = Object.freeze({
  raeume: [
    raum("bedarf", "Bedarf klären", "tafel", "Bedarfstafel", "Hier steht, wo Betten gebraucht werden.", "Kein offener Bedarf an Betten.", HAUS, "Zuordnung der Häuser zu Baustellen", "Schichten im Wochenplan"),
    raum("zuweisen", "Bett zuweisen", "schalter", "Empfang", "Hier bekommt jede Person ein Bett für ihre Nächte.", "Kein Bett ist frei oder zu klären.", HAUS),
    raum("bewohnt", "Bewohnt", "bett", "Schlafraum", "Hier sind die belegten Betten und die Häuser.", "Diese Woche schläft niemand hier.", HAUS),
    raum("bestaetigen", "Aufenthalt bestätigen", "pult", "Telefontisch", "Hier wird nachgefragt, ob jemand noch hier wohnt.", "Kein Aufenthalt ist zu bestätigen.", HAUS),
    raum("klaeren", "Problem klären", "schreibtisch", "Hausmeistertisch", "Hier werden gemeldete Probleme beantwortet.", "Kein Problem ist offen.", "Gemeldete Probleme"),
    raum("auszug", "Auszug und Vertragsende", "postfach", "Schlüsselkasten", "Hier geht es um Auszug, Schließung und Vertragsende.", "Kein Haus schließt und kein Vertrag endet.", HAUS, "Verträge der Unterkünfte"),
  ],
  tuer: { bedarf: "zuweisen" }, zurueck: [["bestaetigen", "bewohnt", "Bestätigt: wohnt weiter"], ["klaeren", "bewohnt", "Nach der Klärung: wohnt weiter"]],
  eingang: { domaene: "wochenplan", name: "Wochenplan" }, ausgang: { domaene: "profil/einsatzleiter", name: "Einsatzleitung" },
  ablauf: [[/problem/, "klaeren"], [/vertrag|kaution/, "auszug"], [/belegung|entscheidung/, "zuweisen"], [/einstellungen|ablauf_haus/, "bewohnt"], [/./, "bedarf"]],
  signal: [[/problem/, "klaeren"], [/./, "bedarf"]],
});
const RAEUME = { sonst: ["bewohnt", "bett", "weiterer Eintrag", "weitere Einträge"], haus: ["bewohnt", "bett", "Haus", "Häuser"], belegung: ["bewohnt", "bett", "weiterer Aufenthalt", "weitere Aufenthalte"] };
/** La relance « Noch aktuell » du module : 7 jours après l'entrée ou la dernière confirmation (logic.js#NACHFASS_TAGE). */
export { NACHFASS_TAGE };
/** Un Vertrag se signale 60 jours avant sa fin (logic.js#VERTRAG_WARNUNG_TAGE). */
export const VERTRAG_TAGE = VERTRAG_WARNUNG_TAGE;

const G = {
  belegen: ["unterkunft.belegen", "Einquartieren", "unterkunft"],
  periode: ["unterkunft.belegungAendern", "Zeitraum oder Bett anpassen", "unterkunft"],
  auszug: ["unterkunft.freigeben", "Auszug heute eintragen", "unterkunft"],
  zurueck: ["unterkunft.belegungWiederOeffnen", "Eingetragenen Auszug zurücknehmen", "unterkunft"],
  entfernen: ["unterkunft.aufenthaltEntfernen", "Künftigen Aufenthalt entfernen", "unterkunft"],
  aktuell: ["unterkunft.nachfassBestaetigen", "Noch aktuell bestätigen", "unterkunft"],
  zuordnen: ["unterkunft.unterkunftZuordnung.anlegen", "Haus zuordnen", "unterkunft"],
  zuordnungAendern: ["unterkunft.unterkunftZuordnung.aendern", "Zuordnung anpassen", "unterkunft"],
  zuordnungBeenden: ["unterkunft.unterkunftZuordnung.beenden", "Zuordnung beenden", "unterkunft"],
  uebernehmen: ["unterkunft.problemUebernehmen", "Problem übernehmen", "unterkunft"],
  erledigen: ["unterkunft.problemErledigen", "Problem mit Antwort erledigen", "unterkunft"],
  vertragAendern: ["unterkunft.unterkunftVertrag.aendern", "Vertrag ändern", "unterkunft"],
  vertragBeenden: ["unterkunft.unterkunftVertrag.beenden", "Vertrag beenden", "unterkunft"],
};

/** Les lits du catalogue de la maison (logic.js#bettenListe), puis les noms que portent ses séjours (bettenNamen). */
function bettNamen(u) {
  const katalog = Array.isArray(u.betten) && u.betten.length
    ? u.betten.map((b, i) => txt(istObj(b) ? b.name : b) || `B${i + 1}`)
    : Array.from({ length: Math.max(0, zahl(u.plaetze) || 0) }, (_, i) => `B${i + 1}`);
  const da = new Set(katalog.map((n) => n.toLowerCase()));
  const dazu = [];
  for (const b of liste(u.belegungen)) {
    const n = txt(istObj(b) && b.bett);
    if (n && !da.has(n.toLowerCase())) { da.add(n.toLowerCase()); dazu.push(n); }
  }
  return [...katalog, ...dazu.sort((a, b) => a.localeCompare(b))];
}
const deckt = (b, t) => { const v = tagAus(b.von), e = tagAus(b.bis); return !!v && t >= v && (!e || t <= e); };
/** Les lits réellement pris (concept 7.8) : une personne inscrite deux fois la même nuit n'en prend qu'un. */
const belegt1 = (bs) => koepfeEinmal(bs).belegt;
const wach = (u) => liste(u && u.belegungen).filter((b) => istObj(b) && nichtStorniert(b));
const zeitraum = (b) => `${datumDe(b.von) || "Beginn nicht eingetragen"} bis ${datumDe(b.bis) || "offen"}`;

export function modell({ gelesen = {}, heute = null, kw = null, rechte = null, profil = null, selbst = null, alt = null } = {}) {
  if (!darfDomaene(rechte, ANSICHTEN)) return ohneRecht(DOMAENE, FRAGE);
  const L = leser(gelesen), tag = tagAus(heute), g = woche(kw, heute);
  const U = L.reihe("unterkuenfte", "Unterkünfte");
  const Z = L.reihe("zuordnungen", "Zuordnung der Häuser zu Baustellen");
  const V = L.reihe("vertraege", "Verträge der Unterkünfte");
  const PR = L.reihe("probleme", "Gemeldete Probleme");
  const S = L.reihe("schichten", "Schichten im Wochenplan");
  if (!Array.isArray(L.q.mitarbeiter)) L.fehlt("Mitarbeiter");
  if (!g) L.fehlt("Kalenderwoche");
  if (!tag) L.fehlt("Heutiger Tag");
  const P = personen(profil, selbst, L.q.mitarbeiter), geste = gestenMacher(rechte), bauId = baustellenIndex(L.q.baustellen);
  const wer = (b) => P.name(b.maId, b.name) || "eine Person";
  const tage = g ? g.tage : [];
  const inWoche = (b) => tage.some((t) => deckt(b, t));
  // une nuit passée ne se règle plus : à régler, ce sont les nuits qui restent ; une semaine entièrement passée se lit telle qu'elle était (A4, 25.12.)
  const kommend = tag ? tage.filter((t) => t >= tag) : tage, zuKlaeren = new Set(kommend.length ? kommend : tage);
  const objekte = [];
  let ohneStunden = false;
  const stundenAn = (maId, naechte) => {
    const s = schichtenVon(S, maId, (t) => naechte.includes(t));
    const h = stundenSumme(s);
    if (s && s.length && h == null) ohneStunden = true;
    return h;
  };
  const haus = new Map(liste(U).filter((u) => txt(u.id)).map((u) => [txt(u.id), u]));
  const hausZu = (u, t) => txt(u.status) === "Beendet" || txt(u.status) === "Nicht verfügbar" || !!(tagAus(u.verfuegbarBis) && tagAus(u.verfuegbarBis) < t);

  /** Le séjour : ses conditions et ses gestes, d'après son état à `heute`. */
  const aufenthalt = (b) => {
    const von = tagAus(b.von), bis = tagAus(b.bis);
    const kuenftig = !!(tag && von && von > tag), laeuft = !!(tag && deckt(b, tag));
    const basis = tagAus(b.nachgefasstAm) || von, faellig = basis ? plusTage(basis, NACHFASS_TAGE) : null;
    const nachfass = laeuft && !bis && !!faellig && tag >= faellig;
    const gesten = !tag ? [] : [nachfass && G.aktuell, kuenftig ? G.entfernen : !bis ? G.auszug : G.zurueck, G.periode];
    return { von, bis, kuenftig, laeuft, faellig, nachfass, gesten: gesten.filter(Boolean) };
  };
  /**
   * Les gestes d'un LIT, d'après la période de chaque séjour et ce qui l'entoure (audit AU-2.4 : jamais deux gestes contradictoires).
   *  · un départ inscrit ne se retire pas quand quelqu'un prend le lit après, quand la maison ferme, ni quand le lit est déjà en double ;
   *  · « heute ausziehen » ne vaut que pour un séjour en cours sans fin ; « entfernen » que pour un séjour pas commencé ;
   *  · deux séjours dans le lit : chaque geste dit de qui il parle.
   */
  const bettGesten = (auf, { konflikt = false, u, danach }) => auf.flatMap(({ b, a }) => {
    const fest = konflikt || (a.bis && (danach(b) || hausZu(u, plusTage(a.bis, 1))));
    return a.gesten.filter((x) => !(x === G.zurueck && fest) && !(x === G.aktuell && konflikt)).map((x) => (auf.length > 1 ? [x[0], `${wer(b)}: ${x[1]}`, x[2]] : x));
  });

  // les réservations du jour (Zuordnungen), une copie identique ne compte qu'une fois (logic.js#zuordnungenOhneDoppel)
  const bucht = [...new Map(liste(Z).filter((z) => istObj(z) && !z.beendet && tagAus(z.von)).reverse().map((z) => [[txt(z.unterkunftId), txt(z.baustelle).toLowerCase(), tagAus(z.von), tagAus(z.bis)].join("|"), z])).values()];
  const gebucht = (uid, t) => { const l = bucht.filter((z) => txt(z.unterkunftId) === uid && deckt(z, t)), summe = (f) => l.reduce((n, z) => n + Math.max(0, zahl(z[f]) || 0), 0); return Math.max(summe("geplant"), summe("tatsaechlich")); };
  const gebuchtFuer = (uid, tt) => bucht.filter((z) => txt(z.unterkunftId) === uid && tt.some((t) => deckt(z, t))).map((z) => txt(z.baustelle) || "eine Baustelle");

  for (const [uid, u] of haus) {
    const name = txt(u.name) || "Unterkunft ohne Namen";
    const alle = wach(u).filter((b) => txt(b.id));
    const dieWoche = alle.filter(inWoche);
    const plaetze = zahl(u.plaetze);
    const bau = txt(u.baustelle) && bauId ? bauId(u.baustelle) : null;
    const hausLinks = [`haus:${uid}`, bau && `baustelle:${bau}`];
    const ohneBett = dieWoche.filter((b) => !txt(b.bett));

    // 1 · chaque lit et ses sept nuits
    // Z1 25.12 : une place réservée à une Baustelle n'est pas libre (la règle de l'écran, logic.js#kapazitaetsBilanz). Le lit reste vide, il a déjà un usage : les derniers lits libres le portent
    const betten = bettNamen(u), reserve = tage.map((t) => Math.max(0, gebucht(uid, t) - belegt1(dieWoche.filter((b) => deckt(b, t)))));
    const leerAb = (bett, t) => betten.slice(betten.indexOf(bett) + 1).filter((x) => !dieWoche.some((b) => gleich(b.bett, x) && deckt(b, t))).length;   // lits vides après celui-ci
    if (P.team && g) for (const bett of betten) {
      const hier = dieWoche.filter((b) => gleich(b.bett, bett));
      const naechte = tage.map((t) => {
        const w = hier.filter((b) => deckt(b, t)), n = belegt1(w);
        return { tag: t, zustand: n > 1 ? "doppelt" : n ? "belegt" : hausZu(u, t) ? "zu" : leerAb(bett, t) < reserve[tage.indexOf(t)] ? "reserviert" : "frei", namen: n === w.length ? w.map(wer) : [...new Set(w.map(wer))] };
      });
      const doppelt = naechte.filter((n) => n.zustand === "doppelt" && zuKlaeren.has(n.tag)), belegt = naechte.filter((n) => n.zustand === "belegt" || n.zustand === "doppelt");
      const frei = naechte.filter((n) => n.zustand === "frei"), vergeben = naechte.filter((n) => n.zustand === "reserviert"), zu = naechte.filter((n) => n.zustand === "zu");
      const auf = hier.map((b) => ({ b, a: aufenthalt(b) })), imBett = alle.filter((b) => gleich(b.bett, bett));
      const danach = (b) => imBett.some((x) => x !== b && tagAus(x.von) && tagAus(b.bis) && tagAus(x.von) > tagAus(b.bis));
      // toutes les nuits du lit, pas seulement celles de la semaine affichée : déplacer une date peut le doubler plus tard
      const spaeter = !tag ? null : imBett.flatMap((x, i) => imBett.slice(i + 1).map((y) => ({ x, y, ab: [tagAus(x.von), tagAus(y.von)].sort()[1] })))
        .filter(({ x, y, ab }) => ab && ab > g.bis && !(txt(x.maId) && txt(x.maId) === txt(y.maId)) && deckt(x, ab) && deckt(y, ab)).sort((p, q) => p.ab.localeCompare(q.ab))[0] || null;
      const nachfass = auf.find((x) => x.a.nachfass), dannZu = belegt.find((n) => hausZu(u, n.tag));
      const ungewiss = !belegt.length && ohneBett.length > 0 && frei.length + vergeben.length > 0;
      const namen = [...new Set(hier.map(wer))];
      let zustand, grund, stufe, raum, frist = null, gesten;
      if (doppelt.length) {
        zustand = "blockiert"; raum = "zuweisen"; stufe = doppelt[0].tag; frist = doppelt[0].tag;
        grund = `${mehr(doppelt.length, "Nacht", "Nächte")} doppelt belegt ab ${datumDe(doppelt[0].tag)}: ${reihe(doppelt[0].namen)}.`;
        gesten = geste(...bettGesten([...auf].sort((x, y) => (y.a.von || "").localeCompare(x.a.von || "")), { konflikt: true, u, danach }));
      } else if (dannZu) {
        zustand = "blockiert"; raum = "auszug"; stufe = dannZu.tag; frist = dannZu.tag;
        grund = `Das Haus ist ab ${datumDe(dannZu.tag)} nicht mehr nutzbar, aber ${reihe(namen)} schläft noch hier.`;
        gesten = geste(...bettGesten(auf, { konflikt: true, u, danach }));
      } else if (spaeter) {
        zustand = "offen"; raum = "zuweisen"; stufe = belegt.length ? belegt[0].tag : tage[0]; frist = spaeter.ab;
        grund = `Ab ${datumDe(spaeter.ab)} doppelt belegt: ${reihe([wer(spaeter.x), wer(spaeter.y)])}.`;
        gesten = geste(...bettGesten([spaeter.y, spaeter.x].map((b) => ({ b, a: aufenthalt(b) })), { konflikt: true, u, danach }));
      } else if (nachfass) {
        zustand = "offen"; raum = "bestaetigen"; stufe = tage.includes(tag) ? tag : belegt[0].tag; frist = nachfass.a.faellig;
        grund = `Ob ${wer(nachfass.b)} noch hier wohnt, ist seit ${datumDe(nachfass.a.faellig)} zu bestätigen.`;
        gesten = geste(...bettGesten(auf, { u, danach }).sort((x, y) => (y[0] === G.aktuell[0]) - (x[0] === G.aktuell[0])));
      } else if (belegt.length) {
        const ende = auf.map((x) => x.a.bis).filter((t) => t && t < g.bis).sort().pop() || null;
        zustand = "ok"; raum = "bewohnt"; stufe = belegt[0].tag; frist = auf.map((x) => x.a.bis).filter(Boolean).sort()[0] || null;
        const kommt = [...frei, ...vergeben].filter((n) => !tag || n.tag >= tag);
        grund = `${auf.map(({ b }) => `${wer(b)}: ${zeitraum(b)}`).join("; ")}.${ende && frei.length ? ` ${mehr(frei.length, "Nacht ist", "Nächte sind")} diese Woche frei.` : ""}`;
        gesten = geste(...bettGesten(auf, { u, danach }), kommt.length ? [G.belegen[0], "Freie Nächte vergeben", G.belegen[2]] : null);
      } else if (ungewiss) {
        zustand = "ohne"; raum = "zuweisen"; stufe = (frei[0] || vergeben[0]).tag;
        grund = `Ob dieses Bett frei ist, steht nicht fest: Im Haus ${ohneBett.length === 1 ? "schläft eine Person" : `schlafen ${ohneBett.length} Personen`} ohne eingetragenes Bett.`;
        gesten = geste(G.periode, G.belegen);
      } else if (frei.length || vergeben.length) {
        zustand = "ok"; raum = "zuweisen"; stufe = (frei[0] || vergeben[0]).tag;
        const fuer = vergeben.length ? `reserviert für ${reihe([...new Set(gebuchtFuer(uid, vergeben.map((n) => n.tag)))])}, noch niemand eingetragen` : null;
        grund = !fuer ? (frei.length === 7 ? "Die ganze Woche frei." : `${mehr(frei.length, "Nacht", "Nächte")} frei.`) : vergeben.length === 7 ? `Die ganze Woche ${fuer}.` : `${mehr(vergeben.length, "Nacht", "Nächte")} ${fuer}${frei.length ? `, ${mehr(frei.length, "Nacht", "Nächte")} frei` : ""}.`;
        gesten = geste(G.belegen);
      } else {
        zustand = "ohne"; raum = "auszug"; stufe = zu.length ? zu[0].tag : null; grund = "Das Haus ist diese Woche nicht nutzbar."; gesten = [];
      }
      const einmalig = [...new Map(gesten.map((x) => [`${x.id}|${x.name}`, x])).values()];
      const letzte = auf.length && auf.every((x) => x.a.bis) ? auf.map((x) => x.a.bis).sort().pop() : null;
      const personenH = [...new Set(hier.map((b) => txt(b.maId)).filter(Boolean))].map((m) => stundenAn(m, belegt.map((n) => n.tag)));
      objekte.push({ ...objekt({
        id: `bett:${uid}:${bett}`, art: "bett", name: `${name} · ${bett}`, stufe: raum, zustand, grund, verantwortlich: "Unterkunft", frist,
        stunden: personenH.length && personenH.every((h) => h != null) ? Math.round(personenH.reduce((a, b) => a + b, 0) * 100) / 100 : null,
        links: [...hausLinks, ...hier.map((b) => P.link(b.maId))],
        bedingungen: [
          bed("haus", hausZu(u, stufe || g.von) ? "Haus nicht nutzbar" : "Haus nutzbar", !hausZu(u, stufe || g.von) || (belegt.length ? "blockiert" : "ohne")),
          bed("einfach", doppelt.length ? "Bett doppelt belegt" : "Bett nur einmal belegt", doppelt.length ? "blockiert" : belegt.length ? "ok" : "ohne"),
          spaeter && bed("spaeter", `Ab ${datumDe(spaeter.ab)} doppelt belegt`, "blockiert"),
          belegt.length && bed("frei_ab", letzte ? `Frei ab ${datumDe(plusTage(letzte, 1))}` : "Kein Auszug eingetragen", letzte ? "ok" : null),
          belegt.length && bed("aktuell", nachfass ? "Aufenthalt zu bestätigen" : "Aufenthalt aktuell", tag ? !nachfass : null),
        ],
        geplant: belegt.length ? `${belegt.length} von 7 Nächten belegt.` : "Diese Woche ist niemand eingetragen.",
        getan: hier.length ? `${hier.map((b) => `${wer(b)}: ${zeitraum(b)}`).join("; ")}.` : "Kein Aufenthalt eingetragen.",
        beweise: hier.length ? reihe([...new Set(hier.map((b) => (tagAus(b.nachgefasstAm) ? `bestätigt am ${datumDe(b.nachgefasstAm)}` : "Eintrag der Belegung, noch nie bestätigt")))]) + "." : "Keine.",
        fehlt: zustand === "ok" ? "Nichts." : ungewiss ? "Das Bett der Personen, die ohne Bett eingetragen sind." : zustand === "ohne" ? "Niemand ist eingeplant." : grund,
        gesten: einmalig,
      }), tag: stufe, naechte, bild: { plaetze: 1, belegt: (naechte.find((n) => n.tag === tag) || naechte[0]).namen.length }, enthaelt: hier.map((b) => `belegung:${txt(b.id)}`),
        ...(P.team && hier.length < 2 ? { hand: { typ: "bett", id: `${uid}:${bett}`, name: bett, unterkunftId: uid, ...(hier[0] ? { belegungId: txt(hier[0].id), ...(txt(hier[0].bis) ? { bis: txt(hier[0].bis) } : null) } : null) } } : null) });
    }

    // la maison elle-même : ses places cette semaine (les liens `haus:…` y mènent)
    if (P.team && g) {
      const belegt = tage.map((t) => belegt1(dieWoche.filter((b) => deckt(b, t)))), max = Math.max(...belegt.filter((_n, i) => zuKlaeren.has(tage[i]))), schliesst = tage.find((t) => hausZu(u, t));
      objekte.push({ ...objekt({
        id: `haus:${uid}`, art: "bett", name: `${name} · ganzes Haus`, stufe: "bewohnt", zustand: schliesst || plaetze == null ? "ohne" : max > plaetze ? "blockiert" : "ok",
        grund: schliesst ? `Ab ${datumDe(schliesst)} nicht nutzbar.` : plaetze == null ? "Die Zahl der Plätze ist nicht eingetragen." : `Höchstens ${max} von ${mehr(plaetze, "Platz", "Plätzen")} belegt.`,
        verantwortlich: "Unterkunft", links: [bau && `baustelle:${bau}`], bedingungen: tage.map((t, i) => bed(`nacht-${i}`, `${datumDe(t)}: ${belegt[i]}${plaetze == null ? "" : ` von ${plaetze}`} belegt`, plaetze == null ? null : belegt[i] <= plaetze || "blockiert")),
        geplant: plaetze == null ? null : `${mehr(plaetze, "Platz", "Plätze")}.`, getan: `${mehr(dieWoche.length, "Aufenthalt", "Aufenthalte")} in dieser Woche.`, beweise: "Die eingetragenen Aufenthalte.", fehlt: plaetze != null && max > plaetze ? `${mehr(max - plaetze, "Platz", "Plätze")}.` : "Nichts.", gesten: geste(!schliesst && (plaetze == null || max < plaetze) ? G.belegen : null),
      }), bild: { plaetze, belegt: belegt[Math.max(0, tage.indexOf(tag))] } });
    }

    // 2 · un séjour sans lit inscrit (et, pour un Mitarbeiter, son propre séjour)
    for (const b of P.team ? ohneBett : dieWoche.filter((x) => P.sicht(x.maId))) {
      const a = aufenthalt(b), n = tage.filter((t) => deckt(b, t)), hatBett = !!txt(b.bett);
      objekte.push({ ...objekt({
        id: `belegung:${txt(b.id)}`, art: "bett", name: `${name} · ${hatBett ? txt(b.bett) : "Bett nicht eingetragen"} · ${wer(b)}`,
        stufe: !hatBett ? "zuweisen" : a.nachfass ? "bestaetigen" : "bewohnt", zustand: hatBett && !a.nachfass ? "ok" : "offen",
        grund: hatBett ? `${mehr(n.length, "Nacht", "Nächte")} diese Woche.` : `${wer(b)} schläft hier, aber in welchem Bett, steht nirgends.`,
        verantwortlich: "Unterkunft", frist: a.nachfass ? a.faellig : a.bis, stunden: stundenAn(b.maId, n),
        links: [...hausLinks, P.link(b.maId)],
        bedingungen: [bed("bett", hatBett ? "Bett eingetragen" : "Bett nicht eingetragen", hatBett), bed("aktuell", a.nachfass ? "Aufenthalt zu bestätigen" : "Aufenthalt aktuell", tag ? !a.nachfass : null)],
        geplant: `${zeitraum(b)}.`, getan: `Aufenthalt eingetragen, ${mehr(n.length, "Nacht", "Nächte")} in dieser Woche.`,
        beweise: tagAus(b.nachgefasstAm) ? `Bestätigt am ${datumDe(b.nachgefasstAm)}.` : "Eintrag der Belegung, noch nie bestätigt.",
        fehlt: hatBett ? "Nichts." : "Das Bett.", gesten: P.team ? geste(!hatBett ? G.periode : null, ...a.gesten.filter((x) => hatBett || x !== G.periode)) : [],
      }), tag: n[0], naechte: tage.map((t) => ({ tag: t, zustand: n.includes(t) ? "belegt" : "frei", namen: [] })) });
    }

    // 3 · plus de têtes que de places
    if (P.team && g && plaetze != null) {
      const je = tage.map((t) => ({ t, n: belegt1(dieWoche.filter((b) => deckt(b, t))) })), voll = je.filter((x) => x.n > plaetze && zuKlaeren.has(x.t));
      if (voll.length) objekte.push(objekt({
        id: `ueberbelegt:${uid}`, art: "signal", name: `${name}: mehr Personen als Plätze`, stufe: "zuweisen", zustand: "blockiert",
        grund: `${mehr(Math.max(...voll.map((x) => x.n)), "Person", "Personen")} auf ${mehr(plaetze, "Platz", "Plätze")} ab ${datumDe(voll[0].t)}.`,
        verantwortlich: "Unterkunft", frist: voll[0].t, links: [...hausLinks, ...dieWoche.map((b) => P.link(b.maId))],
        bedingungen: tage.map((t, i) => bed(`nacht-${i}`, `${datumDe(t)}: ${je[i].n} von ${plaetze}`, je[i].n > plaetze ? "blockiert" : "ok")),
        geplant: `${mehr(plaetze, "Platz", "Plätze")} im Haus.`, getan: `${mehr(dieWoche.length, "Aufenthalt", "Aufenthalte")} in dieser Woche.`,
        beweise: "Die eingetragenen Aufenthalte.", fehlt: `${mehr(Math.max(...voll.map((x) => x.n)) - plaetze, "Platz", "Plätze")}.`, gesten: geste(G.periode, G.belegen),
      }));
    }
  }

  // 3b · la même personne, la même nuit, dans deux lits (concept 7.8) : un seul lit lui sert, il faut dire lequel
  if (g && P.team) {
    const je = new Map();
    for (const [uid, u] of haus) for (const b of wach(u).filter((x) => txt(x.id) && txt(x.maId) && inWoche(x))) je.set(txt(b.maId), [...(je.get(txt(b.maId)) || []), { uid, u, b }]);
    for (const [ma, alle] of je) {
      const ort = (x) => `${txt(x.u.name) || "Unterkunft ohne Namen"}${txt(x.b.bett) ? ` · ${txt(x.b.bett)}` : ", Bett nicht eingetragen"}`;
      const naechte = tage.filter((t) => zuKlaeren.has(t)).map((t) => ({ t, orte: [...new Map(alle.filter((x) => deckt(x.b, t)).map((x) => [ort(x), x])).values()] })).filter((n) => n.orte.length > 1);
      if (!naechte.length) continue;
      const beide = [...new Map(naechte.flatMap((n) => n.orte).map((x) => [ort(x), x])).values()], nm = wer(beide[0].b);
      objekte.push(objekt({
        id: `zweibetten:${ma}`, art: "person", name: `${nm} · ${beide.length} Betten für eine Person`, stufe: "zuweisen", zustand: "blockiert",
        grund: `${nm} steht für ${mehr(naechte.length, "Nacht", "Nächte")} ab ${datumDe(naechte[0].t)} gleichzeitig in ${reihe(beide.map(ort))}. Welches Bett gilt, ist zu klären.`,
        verantwortlich: "Unterkunft", frist: naechte[0].t, stunden: stundenAn(ma, naechte.map((n) => n.t)) || null,
        links: [...beide.map((x) => (txt(x.b.bett) ? `bett:${x.uid}:${txt(x.b.bett)}` : `belegung:${txt(x.b.id)}`)), P.link(ma)],
        bedingungen: [bed("ein_bett", "In mehreren Betten eingetragen", "blockiert")],
        geplant: "Jede Person hat für jede Nacht genau ein Bett.", getan: `${beide.map((x) => `${ort(x)}: ${zeitraum(x.b)}`).join("; ")}.`, beweise: "Die eingetragenen Aufenthalte.",
        fehlt: "Die Entscheidung, welcher Aufenthalt gilt. Bis dahin ist keines der Betten für andere frei.", gesten: [...new Map(geste(G.periode, ...beide.flatMap((x) => aufenthalt(x.b).gesten)).map((x) => [x.id, x])).values()],
      }));
    }
  }

  // 4 · le besoin d'une Baustelle : les lits réservés, et ceux qui y travaillent sans lit
  const gemeldetOhne = new Set();
  const ohneBett = (id, bs, hausId, naechte) => {
    const arbeiter = [...new Set(S.filter((s) => txt(s.baustelle) === id && s.abwesend !== true && naechte.includes(tagAus(s.datum))).map((s) => txt(s.ma)).filter(Boolean))];
    for (const ma of arbeiter) {
      if (gemeldetOhne.has(ma) || !P.sicht(ma)) continue;
      const eigene = S.filter((s) => txt(s.ma) === ma && txt(s.baustelle) === id && s.abwesend !== true && naechte.includes(tagAus(s.datum))).map((s) => tagAus(s.datum));
      const ohne = [...new Set(eigene)].filter((t) => !U.some((x) => wach(x).some((b) => txt(b.maId) === ma && deckt(b, t))) && !(tag && t < tag)).sort();
      if (!ohne.length) continue;
      gemeldetOhne.add(ma);
      const nm = P.name(ma) || "Eine Person";
      objekte.push(objekt({
        id: `ohnebett:${ma}`, art: "person", name: `${nm} · kein Bett eingetragen`, stufe: "bedarf", zustand: "offen",
        grund: `Arbeitet auf ${bs}, für die ein Haus gebucht ist, hat aber für ${mehr(ohne.length, "Nacht", "Nächte")} kein Bett. Ob ein Bett nötig ist, hängt vom Wohnort ab.`,
        verantwortlich: "Unterkunft", frist: ohne[0], stunden: stundenAn(ma, ohne), links: [`mitarbeiter:${ma}`, `baustelle:${id}`, `haus:${hausId}`],
        bedingungen: [bed("schicht", "Schicht eingeplant", "ok"), bed("bett", "Kein Bett eingetragen", false)],
        geplant: `${mehr(new Set(eigene).size, "Schicht", "Schichten")} auf ${bs}.`, getan: "Kein Aufenthalt für diese Nächte.", beweise: "Der Wochenplan.",
        fehlt: "Ein Bett oder die Klärung, dass keines gebraucht wird.", gesten: geste(G.belegen),
      }));
    }
  };
  if (g && P.team) for (const z of liste(Z)) {
    if (!txt(z.id) || z.beendet || !tagAus(z.von)) continue;
    const naechte = tage.filter((t) => deckt(z, t));
    if (!naechte.length) continue;
    const u = haus.get(txt(z.unterkunftId)), bs = txt(z.baustelle) || "Baustelle ohne Namen", geplant = zahl(z.geplant), id = bauId ? bauId(z.baustelle) : null;
    const da = u ? naechte.map((t) => ({ t, n: belegt1(wach(u).filter((b) => deckt(b, t))) })) : null;
    const luecke = da && geplant ? da.find((x) => x.n < geplant) : null;
    objekte.push(objekt({
      id: `zuordnung:${txt(z.id)}`, art: "baustelle", name: bs, stufe: da && geplant && !luecke ? "bewohnt" : "bedarf",
      zustand: !da || !geplant ? "ohne" : luecke ? "offen" : "ok",
      grund: !da ? (U ? "Das zugeordnete Haus gibt es nicht mehr." : "Das Haus wurde nicht gelesen.") : !geplant ? "Wie viele Betten gebraucht werden, ist nicht eingetragen."
        : luecke ? `Am ${datumDe(luecke.t)} ${luecke.n === 1 ? "ist" : "sind"} ${luecke.n} von ${mehr(geplant, "gebuchten Bett", "gebuchten Betten")} belegt.` : "Alle gebuchten Betten sind belegt.",
      verantwortlich: "Unterkunft", frist: z.bis, links: [`haus:${txt(z.unterkunftId)}`, id && `baustelle:${id}`],
      bedingungen: [bed("haus", U && !u ? "Haus gibt es nicht mehr" : "Haus vorhanden", U ? !!u || "blockiert" : null), bed("bedarf", geplant ? "Bedarf eingetragen" : "Bedarf nicht eingetragen", !!geplant), ...(da && geplant ? da.map((x) => bed(`nacht-${x.t}`, `${datumDe(x.t)}: ${x.n} von ${geplant} belegt`, x.n >= geplant)) : [])],
      geplant: geplant ? `${mehr(geplant, "Bett", "Betten")}${u ? ` in ${txt(u.name) || "diesem Haus"}` : ""}, ${zeitraum(z)}.` : `${zeitraum(z)}.`,
      getan: da ? `Höchstens ${Math.max(...da.map((x) => x.n))} belegt in dieser Woche.` : null, beweise: "Die Zuordnung und die eingetragenen Aufenthalte.",
      fehlt: luecke ? `${mehr(geplant - luecke.n, "Belegung", "Belegungen")}.` : !geplant ? "Die Zahl der Betten." : "Nichts.",
      gesten: geste(luecke ? G.belegen : null, G.zuordnungAendern, G.zuordnungBeenden),
    }));
    if (id && S && U) ohneBett(id, bs, txt(z.unterkunftId), naechte);
  }
  // une maison porte aussi sa Baustelle elle-même (le champ de la fiche), sans Zuordnung écrite
  if (S && U && bauId) for (const u of U.filter((x) => istObj(x) && !x.geloescht && !/beendet|gekündigt|inaktiv/i.test(txt(x.status)) && txt(x.baustelle))) { const id = bauId(u.baustelle); if (id) ohneBett(id, txt(u.baustelle), txt(u.id), tage); }
  // et les Baustellen sans aucune maison : qui y travaille sans lit. L'app ne sait pas s'il en faut un : on le dit, sans l'affirmer
  if (P.team && S && U) {
    const je = new Map();
    for (const s of S) { const t = tagAus(s.datum), ma = txt(s.ma), id = txt(s.baustelle);
      if (!ma || !id || s.abwesend === true || !tage.includes(t) || (tag && t < tag) || gemeldetOhne.has(ma) || U.some((x) => wach(x).some((b) => txt(b.maId) === ma && deckt(b, t)))) continue;
      const e = je.get(id) || { name: txt(s.baustelleName) || "Baustelle", leute: new Map() }; e.leute.set(ma, [...(e.leute.get(ma) || []), t]); je.set(id, e); }
    for (const [id, e] of je) {
      const leute = [...e.leute], naechte = leute.reduce((n, [, l]) => n + new Set(l).size, 0), alleT = [...new Set(leute.flatMap(([, l]) => l))].sort();
      objekte.push(objekt({
        id: `ohnehaus:${id}`, art: "baustelle", name: `${e.name}: ${mehr(leute.length, "Person", "Personen")} ohne Unterkunft`, stufe: "bedarf", zustand: "ohne",
        grund: "Ob sie eine Unterkunft brauchen, ist nicht eingetragen. Es hängt vom Wohnort ab.", verantwortlich: "Unterkunft", frist: alleT[0], stunden: leute.reduce((n, [ma, l]) => { const h = stundenAn(ma, l); return n == null || h == null ? null : n + h; }, 0),
        links: [`baustelle:${id}`, ...leute.map(([ma]) => P.link(ma))], bedingungen: leute.map(([ma, l]) => bed(`ma-${ma}`, `${P.name(ma) || "Eine Person"}: kein Bett für ${mehr(new Set(l).size, "Nacht", "Nächte")}`, null)),
        geplant: `${mehr(naechte, "Nacht", "Nächte")} nach einer Schicht auf ${e.name}.`, getan: "Kein Haus und kein Aufenthalt für diese Nächte.", beweise: "Der Wochenplan und die eingetragenen Aufenthalte.",
        fehlt: "Die Klärung, wer ein Bett braucht.", gesten: geste(G.zuordnen),
      }));
    }
  }

  // 5 · les problèmes signalés (le texte libre n'est pas repris)
  for (const p of liste(PR)) {
    if (!txt(p.id) || !(P.team || P.sicht(p.maId)) || txt(p.status) === "erledigt") continue;
    const arbeit = txt(p.status) === "in_bearbeitung", t = tagAus(p.ts), alt = tag && t ? tageBis(t, tag) : null, h = haus.get(txt(p.unterkunftId));
    objekte.push(objekt({
      id: `problem:${txt(p.id)}`, art: "nachricht", name: `Problem gemeldet · ${txt(p.haus) || txt(h && h.name) || "Haus nicht angegeben"}`,
      stufe: "klaeren", zustand: "offen",
      grund: `${arbeit ? "In Bearbeitung" : "Noch von niemandem übernommen"}${alt != null ? (alt > 0 ? `, seit ${mehr(alt, "Tag", "Tagen")}` : ", seit heute") : ""}.`,
      verantwortlich: (arbeit && P.team && txt(p.inBearbeitungVon)) || "Unterkunft", links: [txt(p.unterkunftId) && `haus:${txt(p.unterkunftId)}`, P.link(p.maId)],
      bedingungen: [bed("uebernommen", arbeit ? "Übernommen" : "Noch nicht übernommen", arbeit), bed("beantwortet", "Noch nicht beantwortet", false)],
      geplant: "Jede Meldung bekommt eine Antwort.", getan: arbeit ? `Übernommen am ${datumDe(p.inBearbeitungAm) || "nicht eingetragen"}.` : "Noch nichts.",
      beweise: `Meldung${t ? ` vom ${datumDe(t)}` : ""}${txt(p.fotoId) ? " mit Foto" : ", ohne Foto"}.`, fehlt: "Die Antwort an die Person.",
      gesten: P.team ? geste(!arbeit ? G.uebernehmen : null, G.erledigen) : [],
    }));
  }

  // 6 · les Verträge : celui qui court est avec sa maison, celui qui finit à la sortie (jamais un montant, jamais une adresse)
  if (tag && P.team) for (const v of liste(V)) {
    const u = haus.get(txt(v.unterkunftId)), bis = tagAus(v.bis), st = txt(v.status);
    if (!txt(v.id) || !u || st === "Storniert" || st === "Beendet") continue;
    const rest = bis ? tageBis(tag, bis) : null, fr = zahl(v.kuendigungsfristTage), kuend = fr ? plusTage(bis, -fr) : null;
    const danach = !bis ? [] : liste(u.belegungen).filter((b) => istObj(b) && tagAus(b.von) && (!tagAus(b.bis) || tagAus(b.bis) > bis) && (!tagAus(b.bis) || tagAus(b.bis) > tag));
    if (rest != null && rest < 0 && !danach.length) continue;
    if (rest == null || rest > VERTRAG_TAGE) {
      const kommt = tagAus(v.von) && tagAus(v.von) > tag, haeuser = txt(u.name) || "Unterkunft";
      objekte.push(objekt({
        id: `vertrag:${txt(v.id)}`, art: "dokument", name: `Vertrag ${haeuser}`, stufe: "bewohnt", zustand: "ok", grund: `${kommt ? `Der Vertrag beginnt am ${datumDe(v.von)}` : "Der Vertrag läuft"}${bis ? `${kommt ? " und gilt" : ""} bis ${datumDe(bis)}` : kommt ? "" : ", ein Ende ist nicht eingetragen"}.`,
        verantwortlich: "Unterkunft", frist: bis, links: [`haus:${txt(v.unterkunftId)}`], bedingungen: [bed("eingetragen", "Vertrag eingetragen", "ok"), bed("zugeordnet", `Zugeordnet: ${haeuser}`, "ok"), bed("laeuft", kommt ? "Beginnt noch" : "Vertrag läuft", kommt ? null : "ok"), bed("ende", bis ? `Ende am ${datumDe(bis)}` : "Kein Ende eingetragen", bis ? "ok" : null)],
        geplant: tagAus(v.von) || bis ? `Laufzeit ${zeitraum(v)}.` : "Keine Laufzeit eingetragen.", getan: "Der Vertrag ist eingetragen.", beweise: "Der eingetragene Vertrag.", fehlt: "Nichts.", gesten: geste(G.vertragAendern),
      }));
      continue;
    }
    const name = txt(u.name) || "Unterkunft", vorbei = rest < 0;
    objekte.push(objekt({
      id: `vertrag:${txt(v.id)}`, art: "dokument", name: `Vertrag ${name}`, stufe: "auszug",
      zustand: vorbei ? "blockiert" : "offen",
      grund: vorbei ? `Der Vertrag endete am ${datumDe(bis)}, aber ${mehr(danach.length, "Person ist", "Personen sind")} noch eingetragen.`
        : `Der Vertrag endet am ${datumDe(bis)}${kuend ? (kuend >= tag ? `, Kündigung bis ${datumDe(kuend)} möglich` : ", die Kündigungsfrist ist vorbei") : ""}.`,
      verantwortlich: "Unterkunft", frist: kuend && kuend >= tag ? kuend : bis, links: [`haus:${txt(v.unterkunftId)}`, ...danach.map((b) => P.link(b.maId))],
      bedingungen: [bed("laeuft", vorbei ? "Vertrag abgelaufen" : "Vertrag läuft", vorbei ? "blockiert" : "ok"), bed("bewohner", danach.length ? "Bewohner über das Ende hinaus" : "Niemand über das Ende hinaus", !danach.length)],
      geplant: `Laufzeit ${zeitraum(v)}.`, getan: "Noch keine Entscheidung eingetragen.", beweise: "Der eingetragene Vertrag.",
      fehlt: "Verlängern oder beenden.", gesten: geste(G.vertragAendern, G.vertragBeenden),
    }));
  }
  if (ohneStunden) L.fehlt("Ende der Schichten (Stunden)");
  const heutig = alt || lesenInnenUnterkunft(L.q, { profil, heute, kw, rechte, selbst });
  return gebaeude({ domaene: DOMAENE, frage: FRAGE, kw: g ? g.kw : null, objekte: mitBestand(ordnen(objekte), heutig, { raeume: RAEUME }), nichtGelesen: L.nichtGelesen }, { plan: PLAN, alt: heutig });
}
