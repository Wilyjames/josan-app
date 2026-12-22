// ============================================================
//  PLANSPIEL 1222 · VILLE-MODULE LN & GELD (K2) — LES RÈGLES DU CHAPITRE 6 QUI N'ÉTAIENT PAS CODÉES. PUR : ni lecture, ni écriture, ni horloge.
//  Tout le reste vient de src/modules/zwillingRegler/verhalten/* (appelé, jamais recopié). Ici seulement :
//   · ablaufBefund    — « chaque Ablauf réel comparé à son modèle : étape en retard, sautée, durée prévue, goulot par titulaire,
//                        Vertretung proposée quand le titulaire est absent » (l'état des étapes est celui de l'app : folgeLage) ;
//   · kettenBefund    — les chaînes ouvertes : l'étape où elles s'arrêtent, et pourquoi ;
//   · anschlagBefund  — « qui n'a pas lu, et quelles Schichten cela met en risque » (règles : anschlaege/logic.js, aushangVorSchicht.js) ;
//   · abschlussBefund — « ce qui empêche de clore, par titulaire, avec la date de clôture prévue » ; lohnBefund : le même avancement,
//                        réduit à ce qui retient la Freigabe. Des NOMBRES et des dates : aucun montant, aucune personne, aucune heure de paie.
//  Forme rendue : le Befund de zwillingRegler/verhalten ({ titel, sub, zahlen, zeilen, ruhig, ruhigText }).
// ============================================================
import { werktagePlus } from "../../../../tagesbericht/ablauf.js";
import { VERTRETUNG_VORSCHLAG } from "../../../../zwillingRegler/vertretungVorschlag.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const TAG = /^\d{4}-\d{2}-\d{2}/;
const tag10 = (v) => (TAG.test(txt(v)) ? txt(v).slice(0, 10) : null);
const datum = (t) => (tag10(t) ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "");
const kurz = (t) => (tag10(t) ? `${t.slice(8, 10)}.${t.slice(5, 7)}.` : "");
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const tage = (von, bis) => Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 864e5);
const RANG = { rot: 0, orange: 1, info: 2, ok: 3 };
const ordnen = (z) => z.sort((a, b) => RANG[a.ton] - RANG[b.ton] || (b._w || 0) - (a._w || 0)).map(({ _w, ...x }) => x);   // eslint-disable-line no-unused-vars
const profilName = (p) => DROLE_LABEL[p] || p;

/** Fonction du Netz → le profil qui la tient (la table de tagesbericht/zwillingLernenKomplett.js, passée par l'appelant). */
const profilDer = (s, funktionProfil) => txt(s.profil) || (txt(s.funktion_id).startsWith("profil:") ? txt(s.funktion_id).slice(7) : (funktionProfil || {})[txt(s.funktion_id)] || null);

/**
 * @param dossiers  ablaufGesten.liste() : { ketten: [{ kette, lage }] } ; null = non lu
 * @param verlauf   steuerungRepository.verlauf(28) : funktionen[].{ id, ohne_traeger, ohne_vertretung } du `stichtag` ; null = non lu
 */
export function ablaufBefund({ dossiers = null, verlauf = null, funktionProfil = null, heute = "" } = {}) {
  if (!dossiers || !Array.isArray(dossiers.ketten)) return { titel: "Abläufe nicht gelesen", ruhig: true, ruhigText: "Abläufe nicht gelesen" };
  const besetzung = verlauf && Array.isArray(verlauf.funktionen) && txt(verlauf.stichtag) === heute ? new Map(verlauf.funktionen.filter(Boolean).map((f) => [f.id, f])) : null;
  const zeilen = [], last = new Map();
  let offen = 0, spaet = 0, gesprungen = 0, ohneTraeger = 0, spaetestes = null;
  for (const e of dossiers.ketten) {
    const k = e && e.kette, lage = liste(e && e.lage).filter(Boolean).slice().sort((a, b) => a.nr - b.nr);
    if (!k || k.abgebrochen || !lage.length || lage.every((s) => s.stand === "erledigt")) continue;
    const folge = (k.kontext && k.kontext.folge) || {}, vorlage = new Map(liste(folge.schritte).filter(Boolean).map((s) => [Number(s.nr), s]));
    let i = lage.findIndex((s) => s.stand === "offen");
    if (i < 0) i = lage.findIndex((s) => s.stand === "wartet");
    if (i < 0) i = lage.findIndex((s) => s.stand !== "erledigt");
    offen++;
    const s = lage[i], m = { ...(vorlage.get(Number(s.nr)) || {}), ...s }, profil = profilDer({ ...m, profil: m.profil || (vorlage.get(Number(s.nr)) || {}).profil }, funktionProfil);
    const traeger = profil ? profilName(profil) : txt(m.funktion_name) || "Zuständiger nicht hinterlegt";
    const aufgaben = (liste(s.teile).length ? s.teile.filter((t) => t && t.stand !== "erledigt").map((t) => t.aufgabe) : [s.aufgabe]).filter(Boolean);
    const frist = aufgaben.map((a) => tag10(a.deadline)).filter(Boolean).sort()[0] || null;
    const verzug = frist && frist < heute ? tage(frist, heute) : 0;
    // sautée : un pas annulé ou jamais posé, alors qu'un pas plus loin est fait ou en cours
    let letzte = -1; lage.forEach((x, j) => { if (x.stand === "erledigt" || x.stand === "offen") letzte = j; });
    const sprung = lage.filter((x, j) => j < letzte && j !== i && x.stand !== "erledigt" && x.stand !== "offen");
    // durée prévue : les Fristen du modèle pour ce qui reste, à partir d'aujourd'hui ; un pas sans Frist → pas de date
    const rest = lage.slice(i).filter((x) => x.stand !== "erledigt" && x.stand !== "storniert");
    const fristen = rest.map((x) => (vorlage.get(Number(x.nr)) || x).frist_werktage);
    const planbar = rest.length > 0 && fristen.every((n) => Number.isFinite(n));
    const erstes = frist && frist >= heute ? frist : null;
    const ende = planbar ? (erstes ? werktagePlus(erstes, fristen.slice(1).reduce((a, n) => a + n, 0)) : werktagePlus(heute, fristen.reduce((a, n) => a + n, 0))) : null;
    if (ende && (!spaetestes || ende > spaetestes)) spaetestes = ende;
    const b = besetzung && txt(m.funktion_id) ? besetzung.get(txt(m.funktion_id)) || null : null;
    const niemand = !!b && liste(b.ohne_traeger).includes(heute), vertreter = profil ? VERTRETUNG_VORSCHLAG[profil] || null : null;
    const haengt = !!verzug || niemand || s.stand === "wartet" || s.stand === "storniert";
    if (verzug) spaet++; if (sprung.length) gesprungen++; if (niemand) ohneTraeger++;
    const l = last.get(traeger) || { name: traeger, haengt: 0, offen: 0 }; l.offen++; if (haengt) l.haengt++; last.set(traeger, l);
    const grund = [
      niemand && `${traeger}: heute niemand da${vertreter ? ` — Vertretung vorschlagen: ${profilName(vertreter)}` : ""}`,
      verzug && `Schritt ${s.nr} seit ${pl(verzug, "Tag", "Tagen")} in Verzug (Frist ${kurz(frist)})`,
      s.stand === "wartet" && (i ? `Schritt ${lage[i - 1].nr} ist fertig, aber noch nicht weitergegeben` : "Der erste Schritt ist noch niemandem zugeteilt"),
      s.stand === "storniert" && "Der Schritt wurde storniert, niemand hat entschieden, wie es weitergeht",
      sprung.length && `${pl(sprung.length, "Schritt", "Schritte")} übersprungen: ${sprung.map((x) => x.nr).join(", ")}`,
    ].filter(Boolean);
    zeilen.push({
      key: txt(k.id), tag: `${i + 1}/${lage.length}`, klein: verzug ? "in Verzug" : s.stand === "wartet" ? "wartet" : "läuft", wer: txt(folge.modell && folge.modell.name) || "Ablauf ohne Namen",
      was: txt(k.kontext && k.kontext.anlass), grund: grund[0] || `Schritt ${s.nr} bei ${traeger}`,
      warum: [...grund.slice(1), `Jetzt dran: ${traeger}, „${txt(s.titel)}“.`, ende ? `Voraussichtlich fertig am ${datum(ende)}, nach den Fristen des Modells.` : "Fertigstellung nicht berechenbar: ein Schritt hat keine Frist im Modell.",
        ...(besetzung ? [] : ["Ob heute jemand da ist: nicht gelesen."])],
      ton: verzug || niemand ? "rot" : haengt || sprung.length ? "orange" : "ok", _w: verzug,
    });
  }
  const eng = [...last.values()].filter((x) => x.haengt).sort((a, b) => b.haengt - a.haengt || b.offen - a.offen || a.name.localeCompare(b.name, "de"))[0] || null;
  return {
    titel: spaet ? `${pl(spaet, "Ablauf", "Abläufe")} in Verzug${eng ? ` — am meisten hängt bei ${eng.name}` : ""}` : eng ? `Am meisten hängt bei ${eng.name} (${eng.haengt} von ${eng.offen})` : offen ? `${pl(offen, "Ablauf läuft", "Abläufe laufen")} wie im Modell` : "Kein Ablauf läuft",
    sub: `Jeder laufende Ablauf gegen sein Modell: Verzug, übersprungene Schritte, voraussichtliches Ende${spaetestes ? ` (das letzte am ${datum(spaetestes)})` : ""}, Zuständiger.`,
    zahlen: [
      { n: offen, text: offen === 1 ? "läuft" : "laufen", ton: "info" }, { n: spaet, text: "in Verzug", ton: spaet ? "rot" : "ok" }, { n: gesprungen, text: "mit Sprung", ton: gesprungen ? "orange" : "ok" },
      besetzung ? { n: ohneTraeger, text: "ohne Zuständigen", ton: ohneTraeger ? "rot" : "ok" } : { n: "–", text: "Besetzung nicht gelesen", ton: "info" },
    ],
    zeilen: ordnen(zeilen), ruhig: !zeilen.some((z) => z.ton !== "ok"), ruhigText: offen ? `${pl(offen, "Ablauf läuft", "Abläufe laufen")} wie im Modell` : "Kein Ablauf läuft", listeLabel: "Laufende Abläufe gegen ihr Modell",
  };
}

const KETTE_TON = { fehlgeschlagen: "rot", blockiert: "rot", zu_genehmigen: "orange", offen: "info" };
const KETTE_WORT = { fehlgeschlagen: "ist fehlgeschlagen und muss wiederholt werden", blockiert: "ist blockiert: eine Vorbedingung fehlt", zu_genehmigen: "wartet auf ein Ja", offen: "ist noch nicht begonnen" };
/** `ketten` : kettenRepository.liste() ; `definitionen` : code → { label, schritte } ; `wort` : titre d'une étape. funktion_folge = un Ablauf, pas ici. */
export function kettenBefund({ ketten = null, definitionen = {}, wort = (x) => x } = {}) {
  if (!Array.isArray(ketten)) return { titel: "Ketten nicht gelesen", ruhig: true, ruhigText: "Ketten nicht gelesen" };
  const eigene = ketten.filter((k) => k && k.kette !== "funktion_folge" && !k.abgebrochen && definitionen[k.kette]);
  const zeilen = [];
  let halt = 0, ja = 0, fertig = 0;
  for (const k of eigene) {
    const def = definitionen[k.kette], st = new Map(liste(k.schritte).filter(Boolean).map((s) => [s.code, s.stand || "offen"]));
    const i = def.schritte.findIndex((s) => st.get(s.code) !== "erledigt");
    if (i < 0) { fertig++; continue; }
    const stand = st.get(def.schritte[i].code) || "offen", ton = KETTE_TON[stand] || "info";
    if (ton === "rot") halt++; if (stand === "zu_genehmigen") ja++;
    const c = k.kontext || {}, danach = def.schritte.slice(i + 1);
    zeilen.push({ key: txt(k.id), tag: `${i + 1}/${def.schritte.length}`, klein: ton === "rot" ? "hält" : stand === "zu_genehmigen" ? "Ja fehlt" : "wartet", wer: def.label, was: txt(c.baustelle),
      grund: `„${wort(def.schritte[i])}“ ${KETTE_WORT[stand] || "ist offen"}`, warum: [danach.length ? `Danach: ${danach.map((s) => wort(s)).join(", ")}.` : "Das ist der letzte Schritt."], ton, _w: danach.length });
  }
  return {
    titel: halt ? `${pl(halt, "Kette hält", "Ketten halten")} an` : ja ? `${pl(ja, "Kette wartet", "Ketten warten")} auf ein Ja` : zeilen.length ? `${pl(zeilen.length, "Kette läuft", "Ketten laufen")}` : "Keine Kette offen",
    sub: "Eine Kette startet den nächsten Schritt erst, wenn der vorige zu Ende ist. Hier steht, wo jede steht.",
    zahlen: [{ n: zeilen.length, text: "offen", ton: "info" }, { n: halt, text: "halten an", ton: halt ? "rot" : "ok" }, { n: ja, text: "warten auf ein Ja", ton: ja ? "orange" : "ok" }, { n: fertig, text: "fertig", ton: "ok" }],
    zeilen: ordnen(zeilen), ruhig: !zeilen.length, ruhigText: "Keine Kette offen", listeLabel: "Offene Ketten",
  };
}

/** `offen` : offeneLesebestaetigungen(...) ; `schichten` : aushangVorSchicht(...) ([{ name, tag, baustelle, rot }]) ; null = non lu. */
export function anschlagBefund({ offen = null, schichten = null, aktiv = 0 } = {}) {
  if (!Array.isArray(offen)) return { titel: "Anschläge nicht gelesen", ruhig: true, ruhigText: "Anschläge nicht gelesen" };
  const je = new Map(liste(schichten).map((s) => [txt(s.name), s]));
  const zeilen = offen.map((o) => {
    const s = je.get(txt(o.name));
    return { key: txt(o.id), tag: s ? s.tag : "ohne Schicht", klein: s && s.rot ? "unter 24 Stunden" : "", wer: o.name, was: s ? s.baustelle : "",
      grund: `${pl(o.anzahl, "Anschlag", "Anschläge")} nicht gelesen${s ? " vor dieser Schicht" : ""}`, warum: [s ? "Vor der Schicht lesen lassen: sonst arbeitet er ohne die Anweisung." : "In den nächsten 14 Tagen keine Schicht im Plan."], ton: s ? (s.rot ? "rot" : "orange") : "info" };
  });
  const risiko = zeilen.filter((z) => z.ton !== "info").length, rot = zeilen.filter((z) => z.ton === "rot").length;
  return {
    titel: !aktiv ? "Kein Anschlag in Kraft" : risiko ? `${pl(risiko, "Schicht", "Schichten")} in Gefahr: Anschlag nicht gelesen` : offen.length ? `${pl(offen.length, "Person hat", "Personen haben")} einen Anschlag nicht gelesen` : "Alle Anschläge sind gelesen",
    sub: "Wer einen gültigen Anschlag noch nicht gelesen hat, an seiner nächsten Schicht der kommenden 14 Tage.",
    zahlen: [{ n: aktiv, text: "in Kraft", ton: "info" }, { n: offen.length, text: "nicht gelesen", ton: offen.length ? "orange" : "ok" }, Array.isArray(schichten) ? { n: rot, text: "Schicht unter 24 Stunden", ton: rot ? "rot" : "ok" } : { n: "–", text: "Plan nicht gelesen", ton: "info" }],
    zeilen: ordnen(zeilen), ruhig: !offen.length, ruhigText: aktiv ? "Alle Anschläge sind gelesen" : "Kein Anschlag in Kraft", listeLabel: "Nicht gelesene Anschläge",
  };
}

/** Wer den Punkt löst. Les ids sont ceux de abschluss/logic.js#abschlussPruefung. */
export const ABSCHLUSS_TRAEGER = Object.freeze({ bestaetigt: "einsatzleiter", ist: "einsatzleiter", belege: "kraftstoff", ln: "lnb", kosten: "statistiker", konstat: "einsatzleiter" });
const PUNKT_WORT = { bestaetigt: "Bestätigungen", ist: "Ist-Zeiten", belege: "Tankbelege", ln: "Leistungsnachweise", kosten: "Kosten", konstat: "Durchführung" };
const stand1 = (name, n) => ({ name, ergebnis: n == null ? "nicht gelesen" : n ? `${n} offen` : "in Ordnung", ton: n == null ? "offen" : n ? "orange" : "ok" });
const WORAN = { bestaetigt: ["Schicht ohne Bestätigung", "Schichten ohne Bestätigung"], ist: ["Ist-Zeit nicht entschieden", "Ist-Zeiten nicht entschieden"], belege: ["Tankbeleg fehlt", "Tankbelege fehlen"], ln: ["Leistungsnachweis fehlt", "Leistungsnachweise fehlen"], kosten: ["Kosten-Vorschlag offen", "Kosten-Vorschläge offen"], konstat: ["Schicht ohne Feststellung", "Schichten ohne Feststellung"] };
/**
 * @param punkte     [{ id, offen }] ; `offen` null = non lu (jamais 0)
 * @param stand      « offen » | « geprueft » | « geschlossen » | null (non lu)
 * @param frei       le premier jour où le mois peut se fermer (abschliessbarAb)
 * @param lnBis      le dernier retour de LN attendu (lnBefund), ISO ou null ; `lnOhneTermin` : des LN sans délai connu
 */
export function abschlussBefund({ monat = "", punkte = null, stand = null, frei = null, heute = "", lnBis = null, lnOhneTermin = 0 } = {}) {
  if (!Array.isArray(punkte)) return { titel: "Abschluss nicht gelesen", ruhig: true, ruhigText: "Abschluss nicht gelesen" };
  const name = `${monat.slice(5, 7)}.${monat.slice(0, 4)}`;
  if (stand === "geschlossen") return { titel: `Monat ${name} ist abgeschlossen`, ruhig: true, ruhigText: `Monat ${name} ist abgeschlossen`, zahlen: [], zeilen: [] };
  const offen = punkte.filter((p) => p.offen > 0), stumm = punkte.filter((p) => p.offen == null);
  const ln = offen.find((p) => p.id === "ln"), andere = offen.filter((p) => p.id !== "ln");
  const morgen = werktagePlus(heute, 1), start = frei && frei > heute ? frei : heute;
  // la date prévue ne dépend que de ce qui a une date : retour des LN attendu ; le reste se tranche en un jour ouvré
  const kandidaten = [start, ...(andere.length ? [morgen] : []), ...(ln && lnBis ? [lnBis] : [])].sort();
  const ohneTermin = !!ln && (!lnBis || lnOhneTermin > 0);
  const vorhersage = ohneTermin || stumm.length ? null : werktagePlus(kandidaten[kandidaten.length - 1], 0);
  const zeilen = [
    ...offen.map((p) => ({ key: p.id, tag: String(p.offen), klein: "offen", wer: profilName(ABSCHLUSS_TRAEGER[p.id] || "lohn"), was: (WORAN[p.id] || ["Punkt offen", "Punkte offen"])[p.offen === 1 ? 0 : 1],
      grund: p.id === "ln" && lnBis && !lnOhneTermin ? `Rücklauf erwartet bis ${datum(lnBis)}` : p.id === "ln" ? "Für einen Teil ist kein Rücklauf-Zeitpunkt bekannt" : "noch nicht entschieden, sofort möglich", warum: [`Hält den Abschluss ${name} auf.`], ton: frei && heute >= frei ? "rot" : "orange", _w: p.offen })),
    ...stumm.map((p) => ({ key: p.id, tag: "–", klein: "nicht gelesen", wer: profilName(ABSCHLUSS_TRAEGER[p.id] || "lohn"), was: (WORAN[p.id] || ["", "Punkt"])[1], grund: "Nicht gelesen: der Zwilling nimmt nicht an, dass es in Ordnung ist", ton: "info" })),
  ];
  const summe = offen.reduce((a, p) => a + p.offen, 0);
  return {
    titel: summe ? `Abschluss ${name}: ${pl(summe, "Punkt hält", "Punkte halten")} ihn auf` : stumm.length ? `Abschluss ${name}: ${pl(stumm.length, "Punkt", "Punkte")} nicht gelesen` : `Abschluss ${name}: nichts hält ihn auf`,
    sub: vorhersage ? `Voraussichtlich abschließbar am ${datum(vorhersage)}. ${frei && frei > heute ? `Frühestens am ${datum(frei)}: der Monat läuft noch.` : ""}`.trim() : ohneTermin ? "Kein Datum vorhersagbar: für fehlende Leistungsnachweise ist kein Rücklauf bekannt." : "Kein Datum vorhersagbar, solange ein Punkt nicht gelesen ist.",
    zahlen: [{ n: summe, text: "halten auf", ton: summe ? "orange" : "ok" }, { n: new Set(offen.map((p) => ABSCHLUSS_TRAEGER[p.id] || "lohn")).size, text: "Zuständige", ton: "info" }, { n: vorhersage ? kurz(vorhersage) : "–", text: "voraussichtlich", ton: "info" }],
    zeilen: ordnen(zeilen), ruhig: !zeilen.length, ruhigText: `Abschluss ${name}: nichts hält ihn auf`, listeLabel: "Was den Abschluss aufhält", vorhersage, pruefungen: punkte.map((p) => stand1(PUNKT_WORT[p.id] || "Punkt", p.offen)), ungemessen: !summe && stumm.length > 0,
  };
}

const LOHN_WORT = { ist: "Ist-Zeiten", unbestaetigt: "Bestätigungen", au: "AU-Nachweise" };
/** Lohn : seulement l'avancement (ch. 6). Deux nombres et leur porteur : heures non validées, AU manquante. Aucune personne, aucun montant. */
export function lohnBefund({ monat = "", istOffen = null, auFehlt = null, unbestaetigt = null, stand = null } = {}) {
  const name = `${monat.slice(5, 7)}.${monat.slice(0, 4)}`;
  if (stand === "geschlossen") return { titel: `Lohn ${name}: Monat abgeschlossen`, ruhig: true, ruhigText: `Lohn ${name}: Monat abgeschlossen`, zahlen: [], zeilen: [] };
  const punkte = [["ist", istOffen, "Stunden nicht freigegeben", "einsatzleiter", "Ist-Zeiten im Zeitbefund entscheiden"], ["unbestaetigt", unbestaetigt, "Schichten ohne Bestätigung", "einsatzleiter", "Bestätigung einholen"], ["au", auFehlt, "Krankmeldungen ohne AU", "verwaltung", "AU nachfordern"]];
  if (punkte.every((p) => p[1] == null)) return { titel: "Lohn: Fortschritt nicht gelesen", ruhig: true, ruhigText: "Lohn: Fortschritt nicht gelesen" };
  const offen = punkte.filter((p) => p[1] > 0), stumm = punkte.filter((p) => p[1] == null), summe = offen.reduce((a, p) => a + p[1], 0);
  return {
    titel: summe ? `Lohn ${name}: ${pl(summe, "Punkt hält", "Punkte halten")} die Freigabe auf` : stumm.length ? `Lohn ${name}: ${pl(stumm.length, "Punkt", "Punkte")} nicht gelesen` : `Lohn ${name}: nichts hält die Freigabe auf`,
    sub: "Nur der Fortschritt. Keine Rechnung, kein Betrag, keine Person.",
    zahlen: punkte.map(([key, n, text]) => (n == null ? { n: "–", text: `${LOHN_WORT[key]}: nicht gelesen`, ton: "info" } : { n, text, ton: n ? "orange" : "ok" })),
    zeilen: [...offen.map(([key, n, was, p, tun]) => ({ key, tag: String(n), klein: "offen", wer: profilName(p), was, grund: tun, warum: ["Hält die Freigabe auf."], ton: "orange" })), ...stumm.map(([key, , was, p]) => ({ key, tag: "–", klein: "nicht gelesen", wer: profilName(p), was, grund: "Nicht gelesen", ton: "info" }))],
    ruhig: !offen.length && !stumm.length, ruhigText: `Lohn ${name}: nichts hält die Freigabe auf`, listeLabel: "Was die Freigabe aufhält", pruefungen: punkte.map(([key, n]) => stand1(LOHN_WORT[key], n)), ungemessen: !summe && stumm.length > 0,
  };
}
