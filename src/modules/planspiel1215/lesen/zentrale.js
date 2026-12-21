// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — E6 : LE QUARTIER « AUTOPILOT / VERNETZUNG » (clé planspiel:quartier_autopilot_1218, AUS).
//  LECTEUR PUR, en lecture seule. Deux quartiers SÉPARÉS, jamais mêlés :
//   · « Eingestellt » : ce qui est RÉGLÉ — par Bereich la Selbstständigkeit (autopilot_stufen_lesen), l'état du Stopp
//     (règle de host/pupitre/stopp.js#stoppZustand, recopiée : lesen n'importe rien de host), les Abläufe au plafond ou
//     dessous (niveau du lecteur unique stufeFuer, par lesen/pupitre.js), les Schutz-Regler (V3) ; Lohn : « manuell » ;
//   · « Getan » : ce qui a été FAIT — les ordres du Zwilling (zwilling_auftraege_lesen) : offen, ausgeführt (seulement avec
//     sa date d'exécution : jamais « ausgeführt » sans preuve), abgelehnt, Fehler, zurückgenommen.
//  Jamais : entwurf, ergebnis ni grund d'un ordre (noms, montants possibles) ; aucune paie (un ordre de la paie = « Lohn: manuell ») ;
//  aucun montant. Source non lue → « nicht gelesen » et compte null, jamais 0. Leitung seule (comme pultLesen).
//  Sources (l'hôte les lit — les MÊMES que host/pupitre/pupitreDaten.js#pultLesen — ce fichier ne lit rien) :
//   { pupitreGen, karte, ablaufStufen, autopilotStufen, auftraege, netzVerlauf, schutzRegler }.
//  Sortie au contrat des quartiers E5 : { domaene, titel, stand, quartiere: [{ id, schluessel, seite, titel, darf, zaehler, fehlt, innen }] }.
// ============================================================
import { pupitreLesen, DOMAENEN, DOMAENE_NAME, STUFE_NAME, reglerDeckel } from "./pupitre.js";
import { netzDeckel } from "../../../lib/vernetzung/stufe.js";
import { eingestelltAn, autopilotStufe } from "./einstellung1221.js";   // C2-PS-EING (planspiel:eingestellt_1221)
import { NICHT_GELESEN, LEITUNG, txt, liste, istObj, isoTag } from "./innen/_innen.js";
import { kwVon } from "./innen/kw.js"; import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";   /* fix:rollen_recht_1219 (AUS : LEITUNG.includes) */

export const DOMAENE = "zentrale";
export const QUARTIER_AUTOPILOT_SCHALTER = "planspiel:quartier_autopilot_1218";

/** Les dix états d'un ordre (migration 20261217120400) → groupe de la vue « Getan » et mot allemand. */
export const AUFTRAG_GRUPPE = Object.freeze({
  vorschlag: "offen", wartet_ja: "offen", einspruch_frist: "offen", faellig: "offen",
  ausgefuehrt: "ausgefuehrt", abgelehnt: "abgelehnt", einspruch: "abgelehnt", verworfen: "abgelehnt",
  fehler: "fehler", rueckgaengig: "rueckgaengig",
});
export const AUFTRAG_TEXT = Object.freeze({
  vorschlag: "Vorschlag offen", wartet_ja: "wartet auf Ja", einspruch_frist: "Einspruchsfrist läuft", faellig: "fällig",
  ausgefuehrt: "ausgeführt", abgelehnt: "abgelehnt", einspruch: "Einspruch erhoben", verworfen: "verworfen",
  fehler: "Fehler", rueckgaengig: "zurückgenommen",
});
export const GRUPPEN = Object.freeze(["offen", "ausgefuehrt", "abgelehnt", "fehler", "rueckgaengig"]);
export const STOPP_TEXT = Object.freeze({ laeuft: "läuft", gestoppt: "gestoppt", teilweise: "teilweise gestoppt", leer: "nichts einstellbar" });

const ABWESENHEIT = /abwesen|krank|urlaub|arbeitsunf/i;
const ganz = (n, lo, hi) => (Number.isInteger(n) && n >= lo && n <= hi ? n : null);
const stufeText = (n) => (ganz(n, 0, 5) != null ? `Stufe ${n} · ${STUFE_NAME[n]}` : NICHT_GELESEN);
/** Jour de Berlin d'un horodatage ISO (« 2026-12-18 ») ; pas d'horloge, seulement la conversion. */
export function berlinTag(iso) {
  const d = typeof iso === "string" && iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null;
}
const wort = (id) => { const w = txt(id).replace(/[._]+/g, " ").trim(); return w ? w[0].toUpperCase() + w.slice(1) : "Auftrag"; };

/** État du Stopp d'un Bereich (= host/pupitre/stopp.js#stoppZustand) : chaque Ablauf réglable à sa ligne propre 0 → gestoppt. */
export function stoppZustand(ablaeufe) {
  const r = liste(ablaeufe).filter((a) => a && !a.paie && reglerDeckel(a) != null);
  const aus = r.filter((a) => !!a.eigen && a.eigen.quelle === "eigen" && a.eigen.stufe === 0).length;
  return { zustand: !r.length ? "leer" : aus === r.length ? "gestoppt" : aus ? "teilweise" : "laeuft", aus, gesamt: r.length };
}

function leerInnen(id, titel, tag, kw, grund) {
  return { domaene: id, titel, stand: { heute: tag || NICHT_GELESEN, kw, quellen: {} }, objekte: [], links: [], ablaeufe: [], signale: [], gesten: [],
    nichtGelesen: [{ id, text: grund }] };
}

function eingestellt(p, schutzRegler, gelesen, eing = false) {
  const objekte = [];
  for (const d of p.domaenen) {
    const st = stoppZustand(d.ablaeufe);
    // C2-PS-EING (planspiel:eingestellt_1221 AN) : jamais « nicht eingestellt » — réglé = Manuell, sinon Standard (Stufe 4). AUS : à l'octet.
    const apE = eing && gelesen.autopilot ? autopilotStufe(d.autopilot) : null;
    const ap = apE ? `${stufeText(apE.stufe)} · ${apE.herkunft}` : gelesen.autopilot ? (d.autopilot == null ? "nicht eingestellt" : stufeText(d.autopilot)) : NICHT_GELESEN;
    objekte.push({
      id: `bereich:${d.id}`, art: "bereich", titel: d.name,
      zustand: gelesen.stufen ? st.zustand : NICHT_GELESEN, zustandText: gelesen.stufen ? `Stopp: ${STOPP_TEXT[st.zustand]}` : NICHT_GELESEN,
      stand: null,
      werte: {
        selbststaendigkeit: ap,
        ablaeufe: d.zahl.ablaeufe,
        amMaximum: gelesen.stufen ? d.zahl.amMaximum : NICHT_GELESEN,
        darunter: gelesen.stufen ? d.zahl.darunter : NICHT_GELESEN,
        gestoppt: gelesen.stufen ? `${st.aus} von ${st.gesamt}` : NICHT_GELESEN,
        wirkung: d.wirkungAn == null ? NICHT_GELESEN : d.wirkungAn ? "an" : "aus",
        ...(d.id === "geld" ? { lexoffice: "nie ohne Ja (Buchhaltung)" } : {}),
      },
      innen: null,
    });
  }
  objekte.push({ id: "bereich:lohn", art: "bereich", titel: DOMAENE_NAME.lohn, zustand: "manuell", zustandText: "Lohn: manuell",
    stand: null, werte: { selbststaendigkeit: "manuell", stopp: "kein Stopp nötig (Lohn bleibt manuell)" }, innen: null });
  const r = istObj(schutzRegler) ? schutzRegler : null;
  objekte.push({
    id: "regler:schutz", art: "regler", titel: "Schutz-Regler",
    zustand: r ? "eingestellt" : "Standard", zustandText: r ? "eingestellt" : "Standard (Regler aus oder nicht gelesen)", stand: null,
    werte: { lohnGrenze: `höchstens Stufe ${netzDeckel("paie", r)}`, schutzGrenze: `höchstens Stufe ${netzDeckel("schutz", r)}`, ohneSchutz: `höchstens Stufe ${netzDeckel(null, r)}` },
    innen: null,
  });
  const zz = { gestoppt: 0, teilweise: 0, laeuft: 0 };
  if (gelesen.stufen) for (const d of p.domaenen) { const z = stoppZustand(d.ablaeufe).zustand; if (z in zz) zz[z] += 1; }
  return { objekte, zaehler: gelesen.stufen ? zz : null };
}

function getan(p, auftraege, tag) {
  const ablauf = new Map();
  for (const d of [...p.domaenen, p.lohn]) for (const a of d.ablaeufe) ablauf.set(a.id, a);
  const z = Object.fromEntries(GRUPPEN.map((g) => [g, 0]));
  let heute = 0;
  const objekte = [];
  for (const o of auftraege) {
    if (!istObj(o) || !txt(o.id) || !AUFTRAG_GRUPPE[o.status]) continue;
    const a = ablauf.get(txt(o.ablauf)) || null;
    const paie = !!(a && a.paie);
    const gruppe = AUFTRAG_GRUPPE[o.status];
    const belegt = gruppe !== "ausgefuehrt" || !!berlinTag(o.ausgefuehrt_am);
    const erstellt = berlinTag(o.erstellt_am);
    if (tag && erstellt === tag) heute += 1;
    z[gruppe] += 1;
    if (paie) {
      objekte.push({ id: `auftrag:${txt(o.id)}`, art: "auftrag", titel: "Lohn: manuell", zustand: "manuell", zustandText: "manuell", stand: null,
        werte: { bereich: DOMAENE_NAME.lohn }, innen: null });
      continue;
    }
    const schritt = a ? a.schritte.find((s) => s.id === txt(o.schritt)) : null;
    // une absence : jamais le texte du pas (« Fehlende AU anmahnen » dirait le motif) — seulement « Abwesenheit »
    const abwesenheit = ABWESENHEIT.test(`${txt(o.ablauf)} ${txt(o.schritt)} ${txt(o.geste)}`);
    const titel = abwesenheit ? "Schritt einer Abwesenheit" : (schritt && schritt.text) || wort(o.geste);
    objekte.push({
      id: `auftrag:${txt(o.id)}`, art: "auftrag",
      titel: a && !abwesenheit ? `${titel} · ${a.titel}` : titel,
      zustand: belegt ? AUFTRAG_TEXT[o.status] : "nicht belegt", zustandText: belegt ? AUFTRAG_TEXT[o.status] : "ausgeführt gemeldet, ohne Ausführungsdatum (nicht belegt)",
      stand: erstellt,
      werte: {
        bereich: a ? DOMAENE_NAME[a.domaene] || a.domaene : NICHT_GELESEN,
        stufe: stufeText(o.stufe),
        erstellt: erstellt || NICHT_GELESEN,
        ...(o.status === "einspruch_frist" ? { einspruchBis: berlinTag(o.einspruch_bis) || NICHT_GELESEN } : {}),
        ...(gruppe === "ausgefuehrt" ? { ausgefuehrt: berlinTag(o.ausgefuehrt_am) || "nicht belegt" } : {}),
        ...(gruppe === "abgelehnt" ? { entschieden: berlinTag(o.entschieden_am) || NICHT_GELESEN } : {}),
        ...(gruppe === "rueckgaengig" ? { zurueckgenommen: berlinTag(o.rueckgaengig_am) || NICHT_GELESEN } : {}),
      },
      innen: null,
    });
  }
  objekte.sort((x, y) => (txt(y.stand) || "").localeCompare(txt(x.stand) || "") || x.id.localeCompare(y.id));
  return { objekte, zaehler: { ...z, heute } };
}

/**
 * Le quartier « Autopilot / Vernetzung ».
 * @returns { domaene, titel, stand, quartiere: [eingestellt, getan] }
 */
export function lesenZentrale(quellen = {}, { profil = null, heute = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const tag = isoTag(heute) || null;
  const kw = (tag && kwVon(tag)) || NICHT_GELESEN;
  const darf = rechtOderListe1219("sonder.vollzugriff", txt(profil), LEITUNG);
  const kopf = { domaene: DOMAENE, titel: "Autopilot / Vernetzung", stand: { heute: tag || NICHT_GELESEN, kw } };
  const Q = [
    { id: "quartier:eingestellt", schluessel: "eingestellt", seite: "eingestellt", titel: "Eingestellt" },
    { id: "quartier:getan", schluessel: "getan", seite: "getan", titel: "Getan" },
  ];
  if (!darf) return { ...kopf, quartiere: Q.map((x) => ({ ...x, darf: false, zaehler: null, fehlt: null, innen: { domaene: x.id, verweigert: true } })) };
  const p = pupitreLesen({ gen: q.pupitreGen || null, karte: q.karte || null, ablaufStufen: q.ablaufStufen || null, autopilot: q.autopilotStufen || null,
    auftraege: q.auftraege || null, netzVerlauf: q.netzVerlauf || null });
  const karteDa = !!p.schluessel;
  const gelesen = { stufen: karteDa && p.domaenen.some((d) => d.ablaeufe.some((a) => a.stufe != null)), autopilot: !!p.gelesen.autopilot, auftraege: Array.isArray(q.auftraege) };
  const stand = (quellen2) => ({ heute: tag || NICHT_GELESEN, kw, quellen: quellen2 });
  const quellenE = { ablaufStufen: gelesen.stufen ? "gelesen" : NICHT_GELESEN, selbststaendigkeit: gelesen.autopilot ? "gelesen" : NICHT_GELESEN,
    schutzRegler: istObj(q.schutzRegler) ? "gelesen" : "Standard" };
  const E = eingestellt(p, q.schutzRegler, gelesen, eingestelltAn(q.karte));
  const ng = [];
  if (!karteDa) ng.push({ id: "karte", text: "Schlüsselkarte nicht gelesen" });
  if (!gelesen.stufen) ng.push({ id: "ablaufStufen", text: "Stufen der Abläufe nicht gelesen" });
  if (!gelesen.autopilot) ng.push({ id: "selbststaendigkeit", text: "Selbstständigkeit der Bereiche nicht gelesen" });
  const eingestelltQ = {
    ...Q[0], darf: true, zaehler: E.zaehler, fehlt: gelesen.stufen ? null : "Daten fehlen: Stufen der Abläufe",
    innen: { domaene: Q[0].id, titel: "Eingestellt", stand: stand(quellenE), objekte: E.objekte, links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen: ng },
  };
  let getanQ;
  if (!gelesen.auftraege) {
    getanQ = { ...Q[1], darf: true, zaehler: null, fehlt: "Daten fehlen: Aufträge des Zwillings",
      innen: leerInnen(Q[1].id, "Getan", tag, kw, "Aufträge des Zwillings nicht gelesen (Ausführer aus oder Lesung fehlgeschlagen)") };
  } else {
    const G = getan(p, q.auftraege, tag);
    getanQ = { ...Q[1], darf: true, zaehler: G.zaehler, fehlt: null,
      innen: { domaene: Q[1].id, titel: "Getan", stand: stand({ auftraege: `${liste(q.auftraege).length} gelesen (höchstens 200)` }), objekte: G.objekte,
        links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [] } };
  }
  return { ...kopf, quartiere: [eingestelltQ, getanQ] };
}
