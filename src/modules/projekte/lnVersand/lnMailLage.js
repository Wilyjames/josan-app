// ============================================================
//  P5-MAIL-LN (23.12.2026) — POURQUOI RIEN N'EST PARTI, projet par projet, et où le régler.
//  Fait de production : 12 passages « gelaufen » en trois lundis, 0 e-mail. « gelaufen » dit seulement que le Termin a été
//  REGARDÉ ; ce fichier dit ce qu'il a donné. Lu par l'edge ln-mail (action « lage », même code que l'envoi) et par
//  l'écran (secours, quand l'edge ne répond pas : les LN sont alors « nicht gelesen », jamais « keine »).
//  LE OUI D'UNE PERSONNE : tant que personne n'a vu la liste et dit oui (bestaetigt_am), le tic n'envoie rien tout seul.
//  PUR : ni réseau, ni React, ni horloge. Aucune adresse n'entre dans un texte.
// ============================================================
import { emailGueltig, adressenLesen, planNormal, naechsterTermin } from "./lnMailRegeln.js";
import { lnsOhneNummer, lnsOhneSignatur } from "./lnMailRegeln1204.js";

const txt = (v) => (v == null ? "" : String(v).trim());

/** absender : [{ adresse, testmail_ok, abwesend, aktiv }] ; einst : { zustaendig, vertretung } ;
 *  ich : adresse de la personne connectée (envoi manuel) ou null (cron).
 *  → { ok: true, adresse, grund } ou { ok: false, grund: "kein_absender" }. (sorti de kern.js, inchangé) */
export function absenderWaehlen(absender, einst, ich = null) {
  const liste = (Array.isArray(absender) ? absender : []).filter((a) => a && a.aktiv !== false && emailGueltig(a.adresse));
  const finde = (x) => liste.find((a) => a.adresse.toLowerCase() === txt(x).toLowerCase());
  const bereit = (a) => a && a.testmail_ok === true && a.abwesend !== true;
  if (ich) { const a = finde(ich); if (bereit(a)) return { ok: true, adresse: a.adresse.toLowerCase(), grund: "ich" }; }
  const z = finde(einst && einst.zustaendig);
  if (bereit(z)) return { ok: true, adresse: z.adresse.toLowerCase(), grund: "zustaendig" };
  const v = finde(einst && einst.vertretung);
  if (bereit(v)) return { ok: true, adresse: v.adresse.toLowerCase(), grund: "vertretung" };
  return { ok: false, grund: "kein_absender" };
}
/** Les destinataires : réglage du projet s'il a au moins un To, sinon le défaut global. (sorti de kern.js, inchangé) */
export function empfaengerWaehlen(projekt, global) {
  const lies = (o) => ({ an: adressenLesen(o && o.an).liste, cc: adressenLesen(o && o.cc).liste, bcc: adressenLesen(o && o.bcc).liste });
  const p = lies(projekt);
  return p.an.length ? { ...p, quelle: "projekt" } : { ...lies(global), quelle: "global" };
}

/** « id:version » d'un LN : ce qu'une personne a vu quand elle dit oui. */
export const lnMarke = (l) => `${txt(l && l.id)}:${Number(l && l.version) || 1}`;
/** La liste vue est-elle encore la liste qui attend ? (même contenu, ordre indifférent) */
export function gleicheListe(gesehen, wartend) {
  const a = [...new Set((Array.isArray(gesehen) ? gesehen : []).map(String))].sort();
  const b = [...new Set((Array.isArray(wartend) ? wartend : []).map(lnMarke))].sort();
  return a.length === b.length && a.every((x, i) => x === b[i]);
}
/** Ce LN est-il couvert par un oui ? `bestaetigt` = oui, aussi pour les suivants ; `jaLns` = oui pour ces « id:version » seulement. */
export const jaGilt = (projekt, l) => !!(projekt && (projekt.bestaetigt || (Array.isArray(projekt.jaLns) && projekt.jaLns.includes(lnMarke(l)))));
/** Le tic peut-il envoyer CES LN sans geste ? Un envoi qu'une personne a déclenché (manuell, erneut) garde sa reprise. */
export function darfAlleine(projekt, art = "termin", lns = []) {
  return art === "manuell" || art === "erneut" || !!(projekt && projekt.bestaetigt) || (lns.length > 0 && lns.every((l) => jaGilt(projekt, l)));
}
const WEG_TEXT = { an: "Empfänger (An)", cc: "Empfänger (CC)", bcc: "Empfänger (BCC)", absender: "Absender", termin: "Termin", aktiv: "Versand ein/aus" };
/** « Neu bestätigen, weil … geändert wurde », ou "" : aucun oui n'est tombé. */
export function wegSatz(weg) {
  const l = (Array.isArray(weg) ? weg : []).map((x) => WEG_TEXT[x]).filter(Boolean);
  return l.length ? `Neu bestätigen, weil ${l.join(", ")} geändert wurde${l.length > 1 ? "n" : ""}.` : "";
}

// où : { ort: "versand", reiter } = un onglet de cet écran ; "projekt" = le détail du projet ; "ln" = le LN-Management ; "it" = la Verwaltung
const V = (reiter) => ({ ort: "versand", reiter });
const EINZAHL = (n, eins, viele) => (n === 1 ? eins : viele.replace("{n}", String(n)));
const mangel = (code, text, wo, sperrt = true) => ({ code, text, wo, sperrt });

/** Les LN qu'un manque concerne, pour les nommer et les ouvrir (du plus récent au plus ancien). */
const kurzLn = (lns) => lns.map((l) => ({ id: l.id, nummer: l.nummer || null, tag: l.tag })).sort((a, b) => (a.tag < b.tag ? 1 : a.tag > b.tag ? -1 : 0));
/** Pourquoi aucune adresse ne peut envoyer : cinq causes, cinq gestes. */
function absenderMangel(absender, wahl) {
  const alle = (Array.isArray(absender) ? absender : []).filter((a) => a && a.aktiv !== false);
  if (!alle.length) return mangel("absender_liste_leer", "Keine Absender-Adresse eingetragen.", V("absender"));
  const namen = [wahl.zustaendig, wahl.vertretung].map((x) => txt(x).toLowerCase()).filter(Boolean);
  if (!namen.length) return mangel("absender_nicht_gewaehlt", "Kein Absender gewählt (Zuständig oder Vertretung).", V("absender"));
  const meine = alle.filter((a) => namen.includes(txt(a.adresse).toLowerCase()));
  if (!meine.length) return mangel("absender_inaktiv", "Die gewählte Absender-Adresse ist deaktiviert.", V("absender"));
  if (meine.some((a) => a.testmail_ok)) return mangel("absender_abwesend", "Die gewählte Absender-Adresse ist abwesend, keine Vertretung ist bereit.", V("absender"));
  return mangel("absender_testmail", "Für die gewählte Absender-Adresse fehlt ein erfolgreiches Testmail.", V("absender"));
}

/** L'état d'UN projet.
 *  projekt / global : les vues de l'edge (projektSicht / globalSicht) ; perioden : [{ periode, marke, gesendet, lns, abgewiesen }],
 *  de la plus récente à la plus ancienne, ou null = LN non lus ; signiert : ids signés par le bureau, ou null = non lu.
 *  → { key, name, aktiv, bestaetigt, ja (immer | einmal | null), einmal (LN qui partiraient seuls), bereit, naechster, sofort, wartend, zahlen, maengel, perioden, empfaenger, absender } */
export function projektLage({ projekt, global = {}, absender = [], perioden = null, signiert = null, regeln = {}, eingerichtet = true, jetzt }) {
  const e = projekt.einstellungen || {};
  const g = regeln.mailRegeln ? global : {};
  const wahl = { zustaendig: e.zustaendig || g.zustaendig, vertretung: e.vertretung || g.vertretung };
  const plan = planNormal({ ...(global.plan || {}), ...(projekt.plan || {}) });
  const emp = empfaengerWaehlen(e.empfaenger, global.empfaenger);
  const maengel = [];
  if (!eingerichtet) maengel.push(mangel("nicht_eingerichtet", "Microsoft ist für den Versand noch nicht eingerichtet.", { ort: "it" }));
  if (e.aktiv !== true) maengel.push(mangel("inaktiv", "Der Versand ist für dieses Projekt nicht aktiv.", V("zeitplan")));
  else if (plan.pausiert) maengel.push(mangel("pausiert", "Der Versand ist pausiert.", V("zeitplan")));
  else if (plan.rhythmus === "manuell") maengel.push(mangel("manuell", "Nur manueller Versand: nichts geht von selbst raus.", V("zeitplan"), false));
  if (!absenderWaehlen(absender, wahl).ok) maengel.push(absenderMangel(absender, wahl));
  if (!emp.an.length) maengel.push(mangel("keine_empfaenger", "Keine Empfänger eingetragen.", V("empfaenger")));
  const einrichtungOk = !maengel.some((m) => m.sperrt);

  const zeilen = Array.isArray(perioden) ? perioden : [];   // p.alt : LN prêts, trop anciens pour le tic
  const blick = zeilen.filter((p) => !p.alt).length;
  // un Termin manqué (« verpasst », ou ancien et jamais traité) ne part jamais tout seul, même après le oui
  const lns = zeilen.flatMap((p, i) => (p.lns || []).map((l) => ({ ...l, periode: p.periode.schluessel, nur_hand: p.alt === true || p.marke === "verpasst" || (i > 0 && !p.marke) })));
  const zu = (l) => ["abgelehnt", "archiviert"].includes(txt(l.zustand));
  const wartet = (l) => l.freigegeben === true && (!l.versand || l.versand === "fehler");   // un échec est repris par le tic : il se montre aussi
  const wartend = lns.filter(wartet);
  const offen = lns.filter((l) => l.freigegeben !== true && !l.versand && !zu(l));
  const abgewiesen = zeilen.reduce((n, p) => n + (p.abgewiesen || []).length, 0);
  const zahlen = Array.isArray(perioden) ? { ln: lns.length, wartend: wartend.length, nicht_freigegeben: offen.length, abgewiesen,
    gesendet: lns.filter((l) => l.versand === "gesendet").length, fehler: lns.filter((l) => l.versand === "fehler").length } : null;
  if (zahlen) {
    if (!lns.length) maengel.push(mangel("keine_ln", `Für dieses Projekt gibt es in den letzten ${blick} Zeiträumen keinen digitalen LN. Ein LN als Foto, Upload oder WhatsApp geht nicht per E-Mail raus.`, { ort: "ln" }));
    else if (offen.length) maengel.push({ ...mangel("nicht_freigegeben", EINZAHL(offen.length, "1 LN ist noch nicht freigegeben.", "{n} LN sind noch nicht freigegeben."), { ort: "ln" }, !wartend.length), lns: kurzLn(offen) });
    const hand = wartend.filter((l) => l.nur_hand).length;
    if (hand) maengel.push(mangel("nur_hand", EINZAHL(hand, "1 freigegebener LN hat seinen Termin verpasst und geht nur von Hand raus.", "{n} freigegebene LN haben ihren Termin verpasst und gehen nur von Hand raus."), { ort: "ja_hand" }, false));
    if (abgewiesen) maengel.push(mangel("ohne_projekt", EINZAHL(abgewiesen, "1 LN ist keinem Projekt eindeutig zugeordnet.", "{n} LN sind keinem Projekt eindeutig zugeordnet."), { ort: "ln" }, false));
    const ohneNr = regeln.nummerPflicht ? lnsOhneNummer(wartend) : [];
    // clé ln:mail_einzeln_1223 : les autres LN partent ; ceux-ci attendent seuls (AUS : toute la semaine attend)
    const allein = (n) => regeln.einzeln === true && wartend.length > n;
    const bis = (n) => (allein(n) ? (n === 1 ? "Er wartet, die anderen gehen raus." : "Sie warten, die anderen gehen raus.") : n === 1 ? "Bis dahin wartet sein ganzer Zeitraum." : "Bis dahin wartet ihr ganzer Zeitraum.");
    if (ohneNr.length) maengel.push(txt(projekt.lnBuchstabe)
      ? { ...mangel("ohne_nummer", `${EINZAHL(ohneNr.length, "1 freigegebener LN hat keine Nummer.", "{n} freigegebene LN haben keine Nummer.")} ${bis(ohneNr.length)}`, { ort: "ln" }, !allein(ohneNr.length)), lns: kurzLn(ohneNr) }
      : { ...mangel("ohne_buchstabe", allein(ohneNr.length) ? "Dem Projekt fehlt der LN-Buchstabe, darum haben neue LN keine Nummer und warten." : "Dem Projekt fehlt der LN-Buchstabe, darum haben seine LN keine Nummer. Bis dahin geht nichts raus.", { ort: "projekt" }, !allein(ohneNr.length)), lns: kurzLn(ohneNr) });
    const ohneSig = regeln.signaturPflicht && Array.isArray(signiert) ? lnsOhneSignatur(wartend, signiert, { pflicht: projekt.unterschriftVorFreigabe !== false }) : [];
    if (ohneSig.length) maengel.push({ ...mangel("ohne_signatur", `${EINZAHL(ohneSig.length, "1 freigegebener LN ist vom LN-Management nicht unterschrieben.", "{n} freigegebene LN sind vom LN-Management nicht unterschrieben.")} ${bis(ohneSig.length)}`, { ort: "ln" }, !allein(ohneSig.length)), lns: kurzLn(ohneSig) });
    if (zahlen.fehler) maengel.push(mangel("fehler", EINZAHL(zahlen.fehler, "1 LN: der Versand ist fehlgeschlagen.", "{n} LN: der Versand ist fehlgeschlagen."), V("verlauf"), false));
  }
  // le oui : « immer », « einmal » (les LN vus), ou aucun ; un LN qui ne part que de la main n'en a pas besoin
  const selbst = wartend.filter((l) => !l.nur_hand); const frei = selbst.filter((l) => jaGilt(projekt, l)).length;
  const ja = projekt.bestaetigt ? "immer" : frei ? "einmal" : null;
  const bestaetigt = ja === "immer" || (ja === "einmal" && frei === selbst.length);
  if (!bestaetigt) maengel.push(mangel("bestaetigung", wegSatz(projekt.jaWeg)
    || (ja ? EINZAHL(selbst.length - frei, "1 LN ist neu dazugekommen und noch nicht bestätigt.", "{n} LN sind neu dazugekommen und noch nicht bestätigt.")
      : Array.isArray(projekt.jaLns) ? "Die Bestätigung galt nur für die damalige Liste. Für neue LN neu bestätigen."
        : "Noch niemand hat den automatischen Versand bestätigt."), { ort: "ja" }));
  return { key: projekt.key, name: projekt.name, aktiv: e.aktiv === true, bestaetigt, ja, einmal: selbst.length, bereit: einrichtungOk,
    naechster: e.aktiv === true ? naechsterTermin(plan, jetzt) : null, sofort: plan.nachtrag === "sofort",
    wartend: wartend.map((l) => ({ id: l.id, version: l.version, nummer: l.nummer || null, tag: l.tag, periode: l.periode, nur_hand: l.nur_hand })),
    zahlen, maengel, empfaenger: { an: emp.an, cc: emp.cc, bcc: emp.bcc }, absender: { zustaendig: wahl.zustaendig || null, vertretung: wahl.vertretung || null },
    perioden: zeilen.map((p) => ({ schluessel: p.periode.schluessel, von: p.periode.von, zeitraum: p.periode.zeitraum, kw: p.periode.kw, marke: p.marke || null,
      gesendet: Number(p.gesendet) || 0, ln: (p.lns || []).length, wartend: (p.lns || []).filter(wartet).length })) };
}

/** Ce qu'un passage a donné, en nombres et codes (jamais un nom, une adresse, un id de LN). */
export function laufErgebnis(versand, eingang) {
  const nicht = {}; let gesendet = 0;
  for (const r of Array.isArray(versand) ? versand : []) {
    if (r && r.ok === true && !r.schon) gesendet += Number(r.lns) || 0;
    else if (r && r.ok === false) { const k = txt(r.grund).replace(/[^a-z_]/g, "").slice(0, 40) || "fehler"; nicht[k] = (nicht[k] || 0) + 1; }
  }
  return { ok: true, gesendet, nicht, eingang: { ok: !!(eingang && eingang.ok), neu: Number(eingang && eingang.neu) || 0,
    ohne_pdf: Number(eingang && eingang.ohne_pdf) || 0, boxen: Number(eingang && eingang.boxen) || 0,
    fehler: txt(eingang && (eingang.fehler || eingang.grund)).replace(/[^A-Za-z0-9_.:-]/g, "").slice(0, 80) || null } };
}

/** Deux pièces du même nom dans un même message : « scan.pdf », « scan (2).pdf » — sinon la seconde serait perdue en silence. */
export function eindeutigeNamen(anhaenge) {
  const da = new Set();
  return (Array.isArray(anhaenge) ? anhaenge : []).map((a) => {
    const roh = (txt(a && a.name) || "Anhang.pdf").slice(0, 240);
    const m = /^(.*?)(\.[A-Za-z0-9]{1,5})?$/.exec(roh);
    let name = roh;
    for (let i = 2; da.has(name); i += 1) name = `${m[1]} (${i})${m[2] || ""}`;
    da.add(name);
    return { ...a, name };
  });
}
