// ============================================================
//  PLAN 1222 · REGLER — LE CATALOGUE (PUR : ni réseau, ni horloge, ni écriture). Contrat : ./_vertrag.js.
//  Un réglage = une ligne lue dans l'app, dite en mots simples, avec sa valeur, son origine, le conseil et sa raison.
//  Les règles ne sont pas recopiées : le Soll vient de sollJeGliederVoll (le Leitstand), les objectifs de PROFIL_REGELKREISE,
//  la Vertretung proposée de vorschlagFuer, les Fristen de fristenKatalog. Les droits : ceux que le serveur a rendus.
//  Les 1535 lignes (Verteilung, Selbstständigkeit) sont construites à la demande : reglerNach, reglerFuer("kat.<id>"), reglerSuchen.
// ============================================================
import { ARTEN, HERKUNFT_TEXT, STUFEN_TEXT, TEXT } from "./_vertrag.js";
import { BED_NAME, FRIST, fristName, GLIED, dauerText, einheitText, prozentText } from "./namen.js";
import { reglerRechte } from "./lesen.js";
import { gemessenAus } from "../../../gesten/soll.js";
import { sollQuellen, AUTOPILOT_BEREICH } from "../../gestenBruecke.js";
import { sollJeGliederVoll, anteileAusHistorie } from "../../../../zwillingRegler/leitstand/kette.js";
import { STARTWERTE, BEDINGUNGEN } from "../../../../zwillingRegler/stundenKette.js";
import { bedingungSollKarte, istStandard, profilzielWirktAn, BEDINGUNG_OHNE_STUNDEN } from "../../../../zwillingRegler/eineSeite/sollZieleRein.js";
import { PROFIL_REGELKREISE } from "../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { GETRENNT, OHNE_QUELLE } from "../../../../zwillingRegler/leitstand/ziele.js";
import { VERTRETUNG_VORSCHLAG } from "../../../../zwillingRegler/vertretungVorschlag.js";
import { SELBST_BEREICHE } from "../../../../zwillingRegler/selbst/selbst.js";
import { ZAHL_TEXT, grenzenVon, zahlText } from "../../../../zwillingRegler/selbst/schwellenZahlen.js";
import { FRIST_WORT } from "../../../../zwillingRegler/einstellungen1225/fristen1225.js"; import { BETRIEBSWERTE } from "../../../../../lib/betriebswerte1225.js";
import { reglerDeckel } from "../../../lesen/pupitre.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js"; import { TIEFE_SATZ } from "../../../../planspielFassung/regeln/tiefe.js";

const LOHN_RE = /lohn|paie|vorschuss/i;
/** Chef, 25.12. (« la possibilité de pouvoir les paramétrer dans tous les modes, même automatique ») : objectifs, Fristen et niveaux de la paie se règlent ici comme les autres ; le serveur dit
 *  qui le peut, comme avant. Fermé : qui VOIT la paie (Vertretung, Träger, Verteilung), c'est un droit. `lohn` : l'écran les range sous « Lohn ». */
const LOHN_SACHE = Object.freeze({ lohn: true });
const LEITUNG = ["chefin", "master"];
const R1 = (x) => Math.round(x * 10) / 10;
const txt = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
const liste = (x) => (Array.isArray(x) ? x : []);
const her = (key, text = HERKUNFT_TEXT[key]) => ({ key, text });
const herSoll = (s) => (istStandard(s) ? { ...her("start", "Standardwert"), gespeichert: true } : her("leitung"));   // C2-EINSTELLEN W9 : posé par la migration, pas encore choisi par une personne
const gelesen = (wert, text, herkunft, seit = null) => ({ wert, text, herkunft, seit });
const nicht = (quelle) => ({ wert: null, text: TEXT.nichtGelesen, herkunft: null, seit: null, nichtGelesen: quelle });
/** Trois destinataires du catalogue ne sont pas des profils du bureau (zwilling_zeile_profile, 20261213030000) : la personne concernée, le Sakra de la Schicht, tout le bureau. */
const EMPFAENGER = Object.freeze({ mitarbeiter: "Mitarbeiter", sakra: "Sakra", cockpit: "Alle Büroprofile" });
export const profilName = (p) => DROLE_LABEL[p] || EMPFAENGER[p] || "Unbekanntes Profil";

// ---------- les droits : le profil d'abord (la phrase la plus utile), puis ce que le serveur a dit ----------
function darfVon(k, recht, nurGf = false) {
  const gelesenJa = k.rechte[recht] === true;
  if (k.rechte.serverUrteil1223 === true) {   // RECHTE-1223 : le serveur a jugé ; la phrase nomme celui qui peut
    const einfach = ["reglerRegeln", "traegerRegeln", "verteilungRegeln"].includes(recht);
    if (nurGf && einfach && k.profil !== "chefin") return { ja: false, warum: "Das hat die Geschäftsführung entschieden. Ändern kann es nur sie." };
    return gelesenJa ? { ja: true, warum: "" } : { ja: false, warum: TIEFE_SATZ[einfach ? "einfach" : "tief"] };
  }
  if (nurGf && k.profil !== "chefin") return { ja: false, warum: "Das stellt nur die Geschäftsführung ein." };
  if (!LEITUNG.includes(k.profil)) return { ja: false, warum: "Das stellen nur die Geschäftsführung und der Administrator ein." };
  return gelesenJa ? { ja: true, warum: "" } : { ja: false, warum: "Dafür fehlt dir das Recht in der App." };
}
const JA_ZURUECK = { moeglich: true, text: "Der Wert von vorher kommt zurück." };
const GRUND = "Im Digitalen Zwilling eingestellt";
function bauen(o) {
  const r = { gruppe: ARTEN[o.art], grundNoetig: false, grundVorschlag: GRUND, empfohlen: null, zurueck: JA_ZURUECK, wirktAuf: [], orte: [], rang: 50, ...o };
  if (r.fest) { r.darf = { ja: false, warum: r.fest.satz }; r.empfohlen = null; }
  else if (r.heute.nichtGelesen && r.darf.ja) r.darf = { ja: false, warum: "Der heutige Wert ist gerade nicht lesbar." };
  return r;
}
const stufenOptionen = (max, { von = 1, fuenf = false } = {}) => [0, 1, 2, 3, 4, 5].filter((n) => n >= von)
  .map((n) => ({ wert: n, text: STUFEN_TEXT[n], ...(n > max || (n === 5 && !fuenf) ? { gesperrt: true } : {}) }));

// ---------- ① ZIELE : le Soll général et celui des maillons ----------
function sollRegler(k) {
  const q = k.q, aus = [], darf = darfVon(k, "sollRegeln");
  const zeilen = q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : null, s = sollQuellen(q);
  const gem = s.historie.length ? gemessenAus(s.historie, s.montagHeute) : null;
  const grenzen = { min: 1, max: 100, schritt: 1, einheit: "prozent", einheitText: "%", optionen: null };
  const g = zeilen && zeilen.find((z) => z.ziel === "gesamt" && z.einheit === "anteil"), start = STARTWERTE[7];
  aus.push(bauen({ id: "soll.gesamt", art: "soll", name: "Gesamtziel des Betriebs", form: "zahl", grenzen, darf, rang: 1,
    satz: "Dieser Teil der beauftragten Stunden soll bis zur Bilanz kommen. Alle anderen Ziele leiten sich davon ab.",
    heute: !zeilen ? nicht("Ziele der Stunden") : g ? gelesen(R1(g.wert * 100), prozentText(Number(g.wert)), herSoll(g), g.stand || null) : gelesen(null, "noch nicht festgelegt", her("start")),
    empfohlen: zeilen && !g ? { wert: R1(start * 100), text: prozentText(start), warum: "Das ist der Startwert. Danach leitet der Zwilling die Ziele jeder Stufe selbst ab." } : null,
    zurueck: g || !zeilen ? JA_ZURUECK : { moeglich: false, text: "Das erste Gesamtziel lässt sich ändern, aber nicht löschen." },
    wirktAuf: ["g2", "g3", "g4", "g5", "g7"], orte: ["soll", "prof.chefin"] }));
  const voll = zeilen ? sollJeGliederVoll(zeilen, anteileAusHistorie(s.historie), { ...(s.optionen || {}), ...(gem ? { gemessen: gem } : {}) }) : {};
  for (const nr of [2, 3, 4, 5, 6, 7]) {
    const v = voll[nr], n = GLIED[nr], gemessen = gem ? gem.has(nr) : null, prof = { 2: "einsatzleiter", 3: "einsatzleiter", 4: "einsatzleiter", 5: "lnb", 6: "lohn", 7: "projektmanager" }[nr];
    let e = null;
    if (v && gemessen) {
      if (v.vorschlag != null) e = { wert: R1(v.vorschlag * 100), warum: "Das Ziel wurde vier Wochen in Folge gehalten. Es darf etwas höher sein." };
      else if (v.nieErreicht && v.erreichbar != null) e = { wert: R1(v.erreichbar * 100), warum: "Das heutige Ziel wurde noch nie erreicht. Dieser Wert wurde schon gehalten." };
      else if (v.quelle !== "leitung") e = { wert: R1(v.wert * 100), warum: `${HERKUNFT_TEXT[v.quelle] || "Abgeleitet"}. Mit „Übernehmen“ gilt er als dein Ziel.` };
      if (e) e.text = `${String(e.wert).replace(".", ",")} %`;
    }
    aus.push(bauen({ id: `soll.glied.${nr}`, art: "soll", name: n.name, satz: n.satz, form: "zahl", grenzen, rang: 10 + nr,
      darf: darf.ja && gemessen === false ? { ja: false, warum: "Diese Stufe wurde in den letzten 5 Wochen nicht gemessen. Ohne Messung gibt es kein Ziel." } : darf,
      heute: !zeilen ? nicht("Ziele der Stunden") : v ? gelesen(R1(v.wert * 100), prozentText(v.wert), her(v.quelle), v.stand || null) : nicht("Ziel dieser Stufe"),
      empfohlen: e, zurueck: { moeglich: true, text: v && v.quelle === "leitung" ? "Der Wert von vorher kommt zurück." : "Danach gilt wieder der abgeleitete Wert." },
      wirktAuf: [`g${nr}`], orte: [`g${nr}`, `prof.${prof}`], abgeleitet: v ? { wert: v.wert, quelle: v.quelle } : null, ...(nr === 6 ? LOHN_SACHE : {}) }));
  }
  return aus;
}

// ---------- ① ZIELE : le Soll de chaque Bedingung (heures bloquées admises par semaine ; Kraftstoff : ses cas) ----------
function bedingungRegler(k) {
  const da = !!(k.q.soll && Array.isArray(k.q.soll.soll)), karte = bedingungSollKarte(k.q.soll), d = darfVon(k, "sollRegeln");
  const darf = d.ja && k.q.bedingungSollAn !== true ? { ja: false, warum: "Dieses Ziel ist in der App noch nicht freigeschaltet." } : d;
  return BEDINGUNGEN.map((b) => {
    const s = karte[b.key], inFaellen = b.stunden === false, text = (n) => (n === 0 ? (inFaellen ? "kein offener Fall" : "keine blockierte Stunde") : inFaellen ? `höchstens ${n} ${n === 1 ? "offener Fall" : "offene Fälle"}` : `höchstens ${String(n).replace(".", ",")} blockierte Std.`);
    return bauen({ id: `soll.bedingung.${b.key}`, art: "soll", name: `Ziel: ${BED_NAME[b.key]}`, form: "zahl", rang: 18, darf,
      satz: inFaellen ? "So viele offene Fälle sind in einer Woche noch in Ordnung." : "So viele Stunden dürfen deshalb in einer Woche blockiert sein.",
      grenzen: { min: 0, max: 999, schritt: 1, einheit: inFaellen ? "faelle" : "stunden", einheitText: inFaellen ? "offene Fälle" : "Std.", optionen: null },
      heute: !da ? nicht("Ziele der Stunden") : s ? gelesen(s.wert, text(s.wert), her("leitung"), s.stand) : gelesen(0, text(0), her("start")),
      empfohlen: s && s.wert > 0 ? { wert: 0, text: text(0), warum: "So steht es im Konzept: Alle Bedingungen sind in Ordnung." } : null,
      zurueck: { moeglich: true, text: s ? "Der Wert von vorher kommt zurück." : "Danach gilt wieder der Startwert." }, wirktAuf: [`bed.${b.key}`], orte: [`bed.${b.key}`, `prof.${b.profil}`],
      ...(inFaellen && profilzielWirktAn() ? { fest: { satz: BEDINGUNG_OHNE_STUNDEN } } : {}) });
  });
}

// ---------- ① ZIELE : les objectifs de chaque profil (cas encore ouverts admis) ----------
const ZIEL_NAME = Object.freeze({ "master:schalter_fiche": "Jede Einstellung ist beschrieben und lässt sich zurücknehmen", "master:diagnose": "Keine wiederholten Fehler in der App" });
const PROFIL_ORT = Object.freeze({ einsatzleiter: ["g2", "g3", "g4"], lnb: ["g5"], lohn: ["g6"], projektmanager: ["g7"], statistiker: ["g7"], verwaltung: ["bed.person_regel"], qm: ["bed.einweisung"],
  fuhrpark: ["bed.fahrzeug"], fahrgemeinschaft: ["bed.fahrt"], unterkunft: ["bed.unterkunft"], material: ["bed.material"], kraftstoff: ["bed.kraftstoff"], master: ["bed.system"] });
function profilzielRegler(k) {
  const l = k.q.profilziel, aus = [], da = new Map(liste(l && l.soll).map((s) => [`${s.profil}:${s.ziel}`, s]));
  for (const [p, def] of Object.entries(PROFIL_REGELKREISE)) {
    let i = 0;
    for (const z of def.ziele.flatMap((x) => GETRENNT[`${p}:${x.id}`] || [x])) {
      const s = da.get(`${p}:${z.id}`), ohne = OHNE_QUELLE[`${p}:${z.id}`];
      const text = (n) => (n === 0 ? "kein offener Fall" : n === 1 ? "höchstens 1 offener Fall" : `höchstens ${n} offene Fälle`);
      aus.push(bauen({ id: `soll.profil.${p}.${z.id}`, art: "profilziel", name: ZIEL_NAME[`${p}:${z.id}`] || z.text, satz: `Wie viele offene Fälle sind für ${profilName(p)} noch in Ordnung?`, form: "zahl",
        grenzen: { min: 0, max: 999, schritt: 1, einheit: "faelle", einheitText: "offene Fälle", optionen: null }, darf: darfVon(k, "profilzielRegeln"), rang: 30 + (i += 1),
        heute: !l ? nicht("Ziele der Profile") : s ? gelesen(Number(s.wert), text(Number(s.wert)), herSoll(s), s.stand || null) : gelesen(0, text(0), her("start")),
        empfohlen: l && s && Number(s.wert) > 0 ? { wert: 0, text: text(0), warum: "So steht es im Konzept: kein Fall bleibt liegen." } : null,
        ...(ohne ? { fest: { satz: ohne } } : {}), ...(p === "lohn" ? LOHN_SACHE : {}),
        zurueck: { moeglich: true, text: s ? "Der Wert von vorher kommt zurück." : "Danach gilt wieder der Startwert." }, wirktAuf: PROFIL_ORT[p] || [], orte: [`prof.${p}`] }));
    }
  }
  return aus;
}

// ---------- ③ REGELN : une Frist, à une portée (firma, projekt, profil) ----------
const PORTEE_TEXT = { firma: "für den ganzen Betrieb", projekt: "nur für diese Baustelle", profil: "nur für dieses Profil" };
const ortVon = (p, ref) => (p === "projekt" ? `proj.${ref}` : `prof.${ref}`);
/** La ligne exacte d'une portée ; null : rien n'est réglé là. */
const fristZeile = (k, art, element, portee, ref) => liste(k.q.regler && k.q.regler.fristen)
  .find((f) => f && f.art === art && f.element === element && (f.portee || "firma") === portee && txt(f.portee_ref) === txt(ref)) || null;

function fristRegler(k, { art, element, einheit, hier, portee = "firma", ref = "", titel = null, modell = null, fest = false }) {
  const n = fristName(art, element), da = !!(k.q.regler && Array.isArray(k.q.regler.fristen)), firma = portee === "firma";
  const zeile = fristZeile(k, art, element, portee, ref), oben = firma ? null : fristZeile(k, art, element, "firma", "");
  const e = (zeile && zeile.einheit) || einheit, std = Number.isFinite(Number(hier)) && hier != null ? Number(hier) : null;
  const heute = !da ? nicht("Fristen") : zeile ? gelesen(Number(zeile.wert), dauerText(zeile.wert, zeile.einheit), her(zeile.herkunft === "abgeleitet" ? "zwilling" : "leitung"), zeile.geaendert_am || null)
    : oben ? gelesen(Number(oben.wert), dauerText(oben.wert, oben.einheit), her("firma", "Wie im ganzen Betrieb"), oben.geaendert_am || null)
      : std != null ? gelesen(std, dauerText(std, einheit), her("standard", art === "schritt" ? "Aus dem Ablauf" : HERKUNFT_TEXT.standard)) : gelesen(null, "ohne Frist", her("standard"));
  const orte = [], wirktAuf = [...(n ? n.wirkt.map((g) => `g${g}`) : []), ...(n ? n.bed.map((b) => `bed.${b}`) : [])];
  if (!firma) orte.push(ortVon(portee, ref));
  else { if (n) orte.push(...n.glieder.map((g) => `g${g}`), ...n.bed.map((b) => `bed.${b}`), ...(n.profil ? [`prof.${n.profil}`] : [])); if (modell) orte.push(`abl.${modell}`); }
  const lohn = LOHN_RE.test(element) || (n && n.profil === "lohn");
  return bauen({ id: `frist.${art}.${element}${firma ? "" : `@${portee}:${ref}`}`, art: "frist", form: "zahl",
    name: n ? n.name : titel ? `Frist: ${titel}` : "Eigene Frist", satz: `${n ? n.satz : "So viele Werktage hat dieser Schritt."}${firma ? "" : ` Gilt ${PORTEE_TEXT[portee]}.`}`,
    grenzen: { min: 1, max: (n && n.max) || 30, schritt: e === "stunden" && Number(heute.wert) >= 24 ? 12 : 1, einheit: e, einheitText: einheitText(e), optionen: null },
    darf: darfVon(k, "reglerRegeln"), heute, rang: firma ? (n && n.glieder.length ? 20 : 25) : 22, frist: { art, element, portee, ref, einheit: e, zeile: zeile ? { wert: Number(zeile.wert), einheit: zeile.einheit } : null, hier: std },
    empfohlen: null,   // der Rat kommt aus der Messung (einstellungen1225/gemessen1225.js) ; « zurück zum Standard » ist kein Rat gegen einen eingestellten Wert
    zurueck: { moeglich: true, text: zeile ? "Der Wert von vorher kommt zurück." : firma ? "Danach gilt wieder der Standard." : "Danach gilt wieder der Wert des ganzen Betriebs." },
    wirktAuf: wirktAuf.length || !modell ? wirktAuf : ["bed.system"], orte, ...(lohn || fest ? LOHN_SACHE : {}) });
}
const modelle = (k) => liste(Array.isArray(k.q.modelle) ? k.q.modelle : k.q.modelle && k.q.modelle.ablaeufe).filter((m) => m && m.id && !m.archiviert && !m.archiviert_am);
const schritteVon = (k, m) => liste(m.schritte).map((s) => fristRegler(k, { art: "schritt", element: `${m.id}#${s.nr}`, einheit: "werktage", hier: s.frist_werktage || null, titel: txt(s.titel), modell: m.id,
  fest: LOHN_RE.test(`${m.id} ${m.name || ""} ${s.funktion_id || ""}`) }));
function fristenRegler(k) {
  const aus = liste(k.q.bekannt).map((f) => fristRegler(k, f));
  for (const m of modelle(k)) aus.push(...schritteVon(k, m));
  // ce que la Leitung a déjà réglé pour une Baustelle ou un profil
  for (const f of liste(k.q.regler && k.q.regler.fristen)) if (f && f.portee && f.portee !== "firma" && txt(f.portee_ref)) aus.push(fristOrtRegler(k, f.art, f.element, f.portee, txt(f.portee_ref)));
  return aus.filter(Boolean);
}
/** Une Frist connue, posée pour une Baustelle ou un profil ; null si elle n'a pas de sens là. */
function fristOrtRegler(k, art, element, portee, ref) {
  const f = liste(k.q.bekannt).find((x) => x.art === art && x.element === element);
  if (f) return fristRegler(k, { ...f, portee, ref });
  const m = /^([a-z0-9_]{2,40})#([1-8])$/.exec(element), mo = art === "schritt" && m ? modelle(k).find((x) => x.id === m[1]) : null;
  const s = mo && liste(mo.schritte).find((x) => String(x.nr) === m[2]);
  return s ? fristRegler(k, { art, element, einheit: "werktage", hier: s.frist_werktage || null, titel: txt(s.titel), modell: mo.id, portee, ref, fest: LOHN_RE.test(`${mo.id} ${mo.name || ""} ${s.funktion_id || ""}`) }) : null;
}

// ---------- ② LEUTE : Vertretung et Träger ----------
function leuteRegler(k) {
  const aus = [], matrix = k.q.regler && Array.isArray(k.q.regler.matrix) ? k.q.regler.matrix : null, tr = k.q.traeger;
  for (const p of Object.keys(PROFIL_REGELKREISE)) {
    const z = matrix && matrix.find((m) => m && m.profil === p), v = VERTRETUNG_VORSCHLAG[p], lohn = p === "lohn" ? { fest: { satz: TEXT.lohnRecht }, ...LOHN_SACHE } : {};
    const wahl = [{ wert: "keine", text: "niemand" }, ...Object.keys(PROFIL_REGELKREISE).filter((x) => x !== p).map((x) => ({ wert: x, text: profilName(x), ...(x === "lohn" ? { gesperrt: true } : {}) }))];
    aus.push(bauen({ id: `vertretung.${p}`, art: "vertretung", name: `Vertretung für ${profilName(p)}`, satz: "Wer übernimmt die Aufgaben, wenn hier niemand da ist?", form: "wahl",
      grenzen: { min: null, max: null, schritt: null, einheit: null, einheitText: "", optionen: wahl }, darf: darfVon(k, "reglerRegeln"), rang: z && !z.vertretung ? 5 : 40,
      heute: !z ? nicht("Vertretungen") : z.vertretung ? gelesen(z.vertretung, profilName(z.vertretung), her("leitung")) : gelesen("keine", "niemand", her("standard")),
      empfohlen: z && !z.vertretung && v && v !== "lohn" ? { wert: v, text: profilName(v), warum: "Dieses Profil kennt dieselben Aufgaben und Bildschirme." } : null, orte: [`prof.${p}`], wirktAuf: PROFIL_ORT[p] || [], ...lohn }));
    const t = tr && liste(tr.profile).find((x) => x && x.profil === p), konten = liste(tr && tr.konten);
    const name = (id) => { const c = konten.find((x) => x.id === id); return (c && txt(c.name)) || "Unbekanntes Konto"; };
    const traegt = (c) => (Array.isArray(c.profile) ? c.profile.includes(p) : c.drole === p);
    const gewaehlt = liste(t && t.gewaehlt).map((g) => g.konto), jetzt = liste(t && t.konten);
    aus.push(bauen({ id: `traeger.${p}`, art: "traeger", name: `Wer ist ${profilName(p)}?`, satz: "Diese Personen bekommen die Aufgaben dieses Profils.", form: "personen", rang: t && t.ohne_haupttraeger ? 4 : 41,
      grenzen: { min: 0, max: 20, schritt: 1, einheit: null, einheitText: "", optionen: konten.filter(traegt).map((c) => ({ wert: c.id, text: txt(c.name) || "Unbekanntes Konto" })) }, darf: darfVon(k, "traegerRegeln"),
      heute: !t ? nicht("Zuständige Personen") : gelesen(gewaehlt, jetzt.length ? jetzt.map(name).join(", ") : "niemand", gewaehlt.length ? her("leitung") : her("regel")),
      empfohlen: t && t.ohne_haupttraeger && konten.filter(traegt).length === 1 ? { wert: konten.filter(traegt).map((c) => c.id), text: name(konten.find(traegt).id), warum: "Zurzeit ist niemand zuständig. Nur diese Person trägt das Profil." }
        : null, zurueck: { moeglich: true, text: gewaehlt.length ? "Die Auswahl von vorher kommt zurück." : "Danach gilt wieder das Hauptprofil." }, orte: [`prof.${p}`], wirktAuf: PROFIL_ORT[p] || [], ...lohn }));
  }
  return aus;
}

// ---------- ④ KONTROLLE : la Selbstständigkeit (partout, par Bereich, par Ablauf) ----------
const VIER = { wert: 4, text: STUFEN_TEXT[4], warum: "So hat es die Geschäftsführung entschieden: so viel wie möglich von allein. Du kannst immer widersprechen." };
const BEREICH_ORT = Object.freeze({ planung: ["g2", "g3"], terrain: ["g4"], leistung: ["g5"], projekte: ["g7"], ressourcen: ["bed.fahrzeug", "bed.fahrt", "bed.unterkunft", "bed.material"], konformitaet: ["bed.person_regel", "bed.einweisung"], geld: ["bed.kraftstoff"], kommunikation: [], ablaeufe: ["bed.system"], zentral: [] });
function selbstRegler(k) {
  const l = k.q.selbst, darf = darfVon(k, "selbstDarf", true), g = l ? (typeof l.global === "number" ? l.global : l.global && l.global.stufe) : null;
  const opt = (dazu = []) => ({ min: 1, max: 5, schritt: 1, einheit: null, einheitText: "", optionen: [...dazu, ...stufenOptionen(5, { fuenf: k.q.stufe5An === true })] });
  const aus = [bauen({ id: "selbst.global", art: "selbst", name: "Wie viel macht der Zwilling allein?", satz: "Gilt überall, wo nichts anderes eingestellt ist. Planung und Lohn fragen dich immer, bis du sie selbst höher stellst.", form: "stufe", grenzen: opt(), darf, rang: 2,
    heute: Number.isInteger(g) ? gelesen(g, STUFEN_TEXT[g], her("leitung")) : nicht("Selbstständigkeit"), empfohlen: Number.isInteger(g) && g < 4 ? VIER : null, wirktAuf: ["regler"], orte: ["regler", "prof.chefin"] })];
  for (const [b, name] of Object.entries(SELBST_BEREICHE)) {
    const z = l && liste(l.bereiche).find((x) => x && x.bereich === b), eigen = z && Number.isInteger(z.stufe), w = z ? (eigen ? z.stufe : z.wirksam ?? g) : null;
    aus.push(bauen({ id: `selbst.bereich.${b}`, art: "selbst", name: `${name}: wie viel allein?`, satz: `Wie viel macht der Zwilling im Bereich ${name} von allein?${b === "geld" ? ` ${TEXT.lexoffice}` : ""}`, form: "stufe",
      grenzen: opt([{ wert: "wie_ueberall", text: "Wie überall" }]), darf, rang: 45, heute: !z ? nicht("Selbstständigkeit") : gelesen(eigen ? w : "wie_ueberall", eigen ? STUFEN_TEXT[w] : `Wie überall: ${STUFEN_TEXT[w] || TEXT.nichtGelesen}`, her(eigen ? "leitung" : "ueberall")),
      empfohlen: z && Number.isInteger(w) && w < 4 && !["geld", "projekte", "planung", "ressourcen"].includes(b) ? VIER : null, wirktAuf: BEREICH_ORT[b] || [], orte: ["regler", ...(BEREICH_ORT[b] || [])] }));
  }
  return aus;
}
function ablaufRegler(k) {
  const pult = k.q.pult, aus = [];
  for (const g of pult ? [...liste(pult.domaenen), pult.lohn].filter(Boolean) : []) for (const a of liste(g.ablaeufe)) {
    const zu = !!a.paie || (g.id === "lohn" && k.q.lohnWirktAn !== true), max = reglerDeckel(a) ?? 0, fragt = ["plan", "res", "lohn"].includes(g.id), b = AUTOPILOT_BEREICH[g.id];
    aus.push(bauen({ id: `ablauf.${a.id}`, art: "ablauf", name: `${a.titel}: wie viel allein?`, satz: "Wie weit geht der Zwilling in diesem Ablauf ohne dich?", form: "stufe", rang: 46, grundNoetig: true, darf: darfVon(k, "ablaufDarf", true),
      grenzen: { min: 0, max, schritt: 1, einheit: null, einheitText: "", optionen: stufenOptionen(max || 0, { von: 0 }) },
      heute: !Number.isInteger(a.stufe) ? nicht("Selbstständigkeit der Abläufe") : gelesen(a.stufe, STUFEN_TEXT[a.stufe], a.eigen && a.eigen.quelle === "eigen" ? her("leitung") : her("bereich")),
      empfohlen: Number.isInteger(a.stufe) && max > a.stufe && g.id !== "projekte" && !fragt ? { wert: max, text: STUFEN_TEXT[max], warum: max === 4 ? VIER.warum : "Mehr geht hier nicht: ein Schritt braucht dich." } : null,
      wirktAuf: BEREICH_ORT[b] || [], orte: [`abl.${a.id}`], bereich: g.id, ...(a.eigen && a.eigen.quelle === "kette" ? { ausKette: a.eigen.stufe } : {}), ...(zu ? { fest: { satz: TEXT.lohnWirkt } } : {}), ...(g.id === "lohn" ? LOHN_SACHE : {}) }));
  }
  return aus;
}

// ---------- ③ REGELN : les limites communes du Netz (délai d'opposition, volume) ----------
const NETZ = Object.freeze({
  einspruch_stunden: ["Zeit zum Widersprechen", "So viele Stunden wartet der Zwilling, bevor er etwas allein macht.", 1, 168, "Stunden", 24, "Ein ganzer Tag: so sieht es jeder, bevor etwas passiert."],
  max_aktionen_pro_lauf: ["Höchstens so viele Handgriffe auf einmal", "Mehr macht der Zwilling in einem Durchgang nicht.", 0, 500, "Handgriffe", null, ""],
  max_glocken_pro_lauf: ["Höchstens so viele Meldungen auf einmal", "Mehr Personen benachrichtigt der Zwilling in einem Durchgang nicht.", 0, 200, "Meldungen", null, ""],
});
export const NETZ_FELDER = Object.freeze(Object.keys(NETZ));
function netzRegler(k) {
  const v = k.q.netzVerlauf, w = v && v.einstellungen && v.einstellungen.werte;
  return Object.entries(NETZ).map(([key, [name, satz, min, max, einheit, rat, warum]]) => {
    const h = w && Number.isFinite(Number(w[key])) && w[key] != null ? Number(w[key]) : null;
    return bauen({ id: `netz.${key}`, art: "netz", name, satz, form: "zahl", grundNoetig: true, darf: darfVon(k, "netzLeitung"), rang: key === "einspruch_stunden" ? 3 : 48,
      grenzen: { min, max, schritt: key === "einspruch_stunden" ? 6 : 5, einheit: key === "einspruch_stunden" ? "stunden" : "anzahl", einheitText: einheit, optionen: null },
      heute: h == null ? nicht("Einstellungen des Netzes") : gelesen(h, `${h} ${einheit}`, her("leitung")), empfohlen: rat != null && h != null && h !== rat ? { wert: rat, text: `${rat} ${einheit}`, warum } : null, wirktAuf: ["regler"], orte: ["regler"] });
  });
}

// ---------- les lignes du catalogue (1535) : à la demande ----------
const lohnZeile = (z) => !!z && (z.m === "lohn" || z.d === "lohn" || (Array.isArray(z.v) && z.v[0] === "lohn"));
function verteilungRegler(k, id) {
  const l = k.q.katalog, z = l && liste(l.zeilen).find((x) => x && x.id === id);
  if (!z) return null;
  const v = liste(z.v), rat = liste(z.vorschlag), gleich = v.length === rat.length && v.every((p) => rat.includes(p)), nurGf = z.herkunft === "inhaberin";
  const namen = (x) => x.map(profilName).join(", ") || "niemand";
  return bauen({ id: `verteilung.${id}`, art: "verteilung", name: `Wer bekommt „${txt(z.e)}“?`, satz: "Diese Profile sehen die Aufgabe und können sie erledigen.", form: "profile", rang: 6,
    grenzen: { min: 1, max: null, schritt: null, einheit: null, einheitText: "", optionen: Object.keys(PROFIL_REGELKREISE).map((p) => ({ wert: p, text: profilName(p) })) },
    darf: darfVon(k, "verteilungRegeln", nurGf), heute: gelesen(v, namen(v), her(z.herkunft === "inhaberin" || z.herkunft === "administrator" ? "leitung" : "start"), z.geaendert_am || null),
    empfohlen: !gleich && rat.length && !nurGf ? { wert: rat, text: namen(rat), warum: "So schlägt es das Konzept vor." } : null, wirktAuf: v.map((p) => `prof.${p}`), orte: [`kat.${id}`], ...(lohnZeile(z) ? { fest: { satz: TEXT.lohnRecht }, ...LOHN_SACHE } : {}) });
}
function autonomieRegler(k, id) {
  const l = k.q.autonomie, z = l && liste(l.zeilen).find((x) => x && x.id === id);
  if (!z) return null;
  const max = Math.min(4, Number.isInteger(z.grenze) ? z.grenze : 4), erlaubt = z.verlauf && Number.isInteger(z.verlauf.erlaubt) ? z.verlauf.erlaubt : 2, rat = Math.min(max, erlaubt);
  return bauen({ id: `autonomie.${id}`, art: "autonomie", name: `„${txt(z.e)}“: wie viel allein?`, satz: "Wie weit geht der Zwilling bei dieser einen Sache ohne dich?", form: "stufe", rang: 7,
    grenzen: { min: 1, max, schritt: 1, einheit: null, einheitText: "", optionen: stufenOptionen(max) }, darf: darfVon(k, "autonomieDarf", true),
    heute: Number.isInteger(z.stufe) ? gelesen(z.stufe, STUFEN_TEXT[z.stufe], her(z.gesetzt ? "leitung" : "bereich")) : nicht("Selbstständigkeit"),
    empfohlen: Number.isInteger(z.stufe) && z.stufe < rat ? { wert: rat, text: STUFEN_TEXT[rat], warum: rat > 2 ? `In vier Wochen ${z.verlauf.ausgefuehrt} Mal gelaufen, ${z.verlauf.korrigiert} Mal korrigiert.` : "Vorschlagen kostet nichts: du entscheidest weiter selbst." } : null,
    wirktAuf: BEREICH_ORT[z.d] || [], orte: [`kat.${id}`], ...(lohnZeile(z) ? LOHN_SACHE : {}) });
}
/** Les bornes que le niveau 5 peut utiliser pour son seuil (les seules lignes qui ont un seuil réglable). */
function schwelleRegler(k) {
  return liste(k.q.stufe5 && k.q.stufe5.zeilen).filter((z) => z && z.schwelle).map((z) => {
    const g = z.grenzen && z.grenzen.aktiv ? { min: Number(z.grenzen.min), max: Number(z.grenzen.max) } : null, e = z.schwelle.einheit, n = fristName(z.schwelle.art, z.schwelle.element);
    return bauen({ id: `schwelle.${z.id}`, art: "schwelle", name: `${n ? n.name : txt(z.e)}: darf der Zwilling das selbst anpassen?`, satz: "Zwischen diesen zwei Werten passt der Zwilling die Frist selbst an und zeigt dir jede Änderung.", form: "spanne", rang: 47,
      grenzen: { min: 1, max: (n && n.max) || 90, schritt: 1, einheit: e, einheitText: einheitText(e), optionen: null }, darf: darfVon(k, "stufe5Darf", true),
      heute: g ? gelesen(g, `von ${g.min} bis ${dauerText(g.max, e)}`, her("leitung")) : gelesen(null, "nein, nur du", her("standard")),
      zurueck: { moeglich: true, text: g ? "Die Grenzen von vorher kommen zurück." : "Danach passt der Zwilling nichts mehr selbst an." }, stufeVorher: z.stufe, wirktAuf: n ? n.glieder.map((x) => `g${x}`) : [], orte: ["regler", `kat.${z.id}`] });
  });
}

/** Ab wie vielen Fällen der Zwilling mehr allein darf : die drei Zahlen des Administrators, dieselben Wörter und Grenzen wie in „Selbstständigkeit“. Schalter AUS : keine Zeile. */
function schwellenZahlRegler(k) {
  if (k.q.schwellenAn !== true) return [];
  const zahlen = k.q.schwellen && Array.isArray(k.q.schwellen.zahlen) ? k.q.schwellen.zahlen : null;
  return Object.entries(ZAHL_TEXT).map(([key, t]) => {
    const z = zahlen && zahlen.find((x) => x && x.schluessel === key), [min, max] = grenzenVon(key, zahlen), text = (n) => zahlText(key, n);
    return bauen({ id: `schwelle.zahl.${key}`, art: "schwelle", name: t.name, satz: `Ab wie vielen Fällen darf der Zwilling mehr allein? Gezählt werden ${t.was}.`, form: "zahl", rang: 46,
      grenzen: { min, max, schritt: 1, einheit: "faelle", einheitText: t.viele, optionen: null }, darf: darfVon(k, "schwellenDarf"),
      heute: !z ? nicht("Ab wie vielen Fällen") : gelesen(z.wert, text(z.wert), z.wert === z.standard ? her("standard") : her("leitung"), z.geaendert_am || null),
      empfohlen: z && z.wert !== z.standard ? { wert: z.standard, text: text(z.standard), warum: "Das ist der Standard der App." } : null, wirktAuf: ["regler"], orte: ["regler"] });
  });
}

/** Die Fristen des Betriebs (app_config, 20261224019400) : dieselben Wörter und Grenzen wie in « Einstellungen » der App. Nur wenn die Stadt sie verlangt hat. */
const REIHE_ABFAHRT = ["vorabfahrt_erinnerung_h", "vorabfahrt_dringend_h", "vorabfahrt_alarm_h", "vorabfahrt_ersatz_h"];   // jede mit weniger Stunden als die davor
function betriebswertRegler(k) {
  if (k.q.betriebswerteAn !== true) return [];
  const l = k.q.betriebswerte && Array.isArray(k.q.betriebswerte.werte) ? k.q.betriebswerte.werte : null, wert = (key) => { const z = l && l.find((x) => x && x.schluessel === key), n = z && z.wert != null ? Number(z.wert) : NaN; return Number.isFinite(n) ? n : null; };
  return Object.entries(FRIST_WORT).map(([key, [name, satz, haus, einheit]], i) => {
    const d = BETRIEBSWERTE.find((x) => x.key === key), w = wert(key), p = REIHE_ABFAHRT.indexOf(key), davor = p > 0 ? wert(REIHE_ABFAHRT[p - 1]) : null, danach = p >= 0 && p < 3 ? wert(REIHE_ABFAHRT[p + 1]) : null, text = (n) => `${n} ${einheit}`;
    return bauen({ id: `betriebswert.${key}`, art: "betriebswert", name, satz, haus, form: "zahl", rang: 24 + i / 10, darf: k.rechte.betriebswertRegeln === true ? { ja: true, warum: "" } : { ja: false, warum: "Dafür fehlt dir das Recht in der App." },   // das Recht hat der Server mit den Werten gesagt
     
      grenzen: { min: danach == null ? d.min : Math.max(d.min, danach + 1), max: davor == null ? d.max : Math.min(d.max, davor - 1), schritt: 1, einheit: einheit === "Stunden" ? "stunden" : "faelle", einheitText: einheit, optionen: null },
      heute: w == null ? nicht("Fristen des Betriebs") : gelesen(w, text(w), w === d.standard ? her("standard") : her("leitung")),
      empfohlen: w != null && w !== d.standard ? { wert: d.standard, text: text(d.standard), warum: "Das ist der Standard der App." } : null, wirktAuf: [], orte: [] });
  });
}

const QUELLEN = { soll: "Ziele der Stunden", regler: "Fristen und Vertretungen", selbst: "Selbstständigkeit", autonomie: "Selbstständigkeit der Aufgaben", katalog: "Verteilung", modelle: "Abläufe", netzVerlauf: "Einstellungen des Netzes",
  traeger: "Zuständige Personen", profilziel: "Ziele der Profile", stufe5: "Schwellen des Zwillings", schwellen: "Ab wie vielen Fällen", betriebswerte: "Fristen des Betriebs", pult: "Selbstständigkeit der Abläufe", dossier: "Frühere Änderungen", leitstand: "Verlauf der Wochen" };

/** Le catalogue. `ohne` les 1535 lignes : elles viennent par reglerNach / reglerFuer("kat.…") / reglerSuchen. */
export function reglerKatalog({ quellen = {}, profil = null, rechte = null } = {}) {
  const k = { q: quellen || {}, profil, rechte: rechte || reglerRechte(quellen || {}, profil) };
  const regler = [sollRegler, bedingungRegler, leuteRegler, fristenRegler, selbstRegler, netzRegler, schwelleRegler, schwellenZahlRegler, betriebswertRegler, profilzielRegler, ablaufRegler].flatMap((f) => f(k));
  const nach = new Map(); for (const r of regler) if (!nach.has(r.id)) nach.set(r.id, r);
  const katalog = { regler: [...nach.values()], nichtGelesen: Object.entries(QUELLEN).filter(([n]) => k.q[n] == null && (n !== "schwellen" || k.q.schwellenAn === true) && (n !== "betriebswerte" || k.q.betriebswerteAn === true)).map(([quelle, text]) => ({ quelle, text: `${text}: ${TEXT.nichtGelesen}` })) };
  Object.defineProperty(katalog, "_", { value: { k, nach } });
  return katalog;
}

const FRIST_ID = /^frist\.([a-z]+)\.(.+?)(?:@(projekt|profil):(.+))?$/;
export function reglerNach(katalog, id) {
  if (!katalog || !katalog._) return null;
  const { k, nach } = katalog._, da = nach.get(id);
  if (da) return da;
  let m, r = null;
  if ((m = /^verteilung\.(.+)$/.exec(id))) r = verteilungRegler(k, m[1]);
  else if ((m = /^autonomie\.(.+)$/.exec(id))) r = autonomieRegler(k, m[1]);
  else if ((m = FRIST_ID.exec(id)) && m[3] && txt(m[4])) r = fristOrtRegler(k, m[1], m[2], m[3], txt(m[4]));
  if (r) nach.set(id, r);
  return r;
}
/** La même Frist pour une Baustelle ou un profil (« nur hier anders ») ; null si elle n'agit pas à cette portée. */
export function reglerNurFuer(katalog, regler, { projekt = null, profil = null } = {}) {
  if (!regler || regler.art !== "frist" || !(projekt || profil)) return null;
  const n = FRIST[`${regler.frist.art}:${regler.frist.element}`], schritt = regler.frist.art === "schritt";
  if (projekt && !schritt && !(n && n.projekt)) return null;
  if (profil && !schritt && !["objektiv", "vorwarnung"].includes(regler.frist.art)) return null;
  return reglerNach(katalog, `frist.${regler.frist.art}.${regler.frist.element}@${projekt ? `projekt:${txt(projekt)}` : `profil:${profil}`}`);
}

/** Ce qui se règle à un lieu : trois d'abord, le reste derrière « Mehr ». D'abord ce qui a un conseil et que ce compte peut faire. */
export function reglerFuer(katalog, ort, { hoechstens = 3 } = {}) {
  if (!katalog || !katalog._) return { zuerst: [], mehr: [] };
  let alle, m;
  if ((m = /^kat\.(.+)$/.exec(ort))) alle = [reglerNach(katalog, `verteilung.${m[1]}`), reglerNach(katalog, `autonomie.${m[1]}`), ...katalog.regler.filter((r) => r.orte.includes(ort))].filter(Boolean);
  else if ((m = /^proj\.(.+)$/.exec(ort))) alle = katalog.regler.filter((r) => r.art === "frist" && r.frist.portee === "firma" && !r.fest).map((r) => (r.frist.art === "schritt" ? null : reglerNurFuer(katalog, r, { projekt: m[1] }))).filter(Boolean);
  else alle = katalog.regler.filter((r) => r.orte.includes(ort));
  const punkt = (r) => (r.fest ? 200 : 0) + (r.heute.nichtGelesen ? 100 : 0) + (r.empfohlen ? 0 : 15) + r.rang;
  const s = alle.map((r, i) => ({ r, i })).sort((a, b) => punkt(a.r) - punkt(b.r) || a.i - b.i).map((x) => x.r);
  return { zuerst: s.slice(0, hoechstens), mehr: s.slice(hoechstens) };
}
/** Chercher par mots, dans tous les réglages et dans les lignes du catalogue (celles-ci : les 40 premières trouvées). */
export function reglerSuchen(katalog, wort, { hoechstens = 40 } = {}) {
  const w = txt(wort).toLowerCase().split(" ").filter(Boolean);
  if (!katalog || !katalog._ || !w.length) return [];
  const passt = (t) => { const x = t.toLowerCase(); return w.every((y) => x.includes(y)); };
  const aus = katalog.regler.filter((r) => passt(`${r.name} ${r.satz}`)).slice(0, hoechstens);
  for (const z of liste(katalog._.k.q.katalog && katalog._.k.q.katalog.zeilen)) { if (aus.length >= hoechstens) break; if (z && passt(txt(z.e))) aus.push(...["verteilung", "autonomie"].map((a) => reglerNach(katalog, `${a}.${z.id}`)).filter(Boolean)); }
  return aus.slice(0, hoechstens);
}

