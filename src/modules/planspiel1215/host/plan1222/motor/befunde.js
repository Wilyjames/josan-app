// ============================================================
//  PLANSPIEL 1222 · MOTOR ③b — ce que les ÉCRANS disent eux-mêmes. La file unique ne porte que ce qu'un compte ouvert a déjà
//  signalé : son silence ne prouve pas « ruhig ». Ici : les intérieurs déjà lus par la ville (lesen/innen, un modèle par
//  domaine) deviennent des constats, sur la même place que ceux de la file. PUR ; aucun nom, aucun motif, aucun montant.
//   · `regel` = la règle équivalente de la file : stoerungenModell n'en garde qu'un des deux, jamais les deux ;
//   · une source absente, refusée ou lue en partie est nommée : la place n'est alors jamais « ruhig ».
// ============================================================
import { berlinTag, berlinTeile } from "../../../../../lib/dates.js";
import { txt, obj, arr, mehrzahl, NICHT_GELESEN } from "./_form.js";

/** Quel intérieur répond pour quelle place. Les autres places (g1, g3–g7, System) n'ont que les Meldungen de la file. */
export const PLATZ_QUELLE = Object.freeze({
  g2: ["wochenplan", "Wochenplan"], "bed.person_regel": ["verwaltung", "Dokumente"], "bed.einweisung": ["qm", "Einweisungen"], "bed.fahrzeug": ["fuhrpark", "Fuhrpark"],
  "bed.fahrt": ["fahrgemeinschaft", "Fahrgemeinschaft"], "bed.unterkunft": ["unterkunft", "Unterkunft"], "bed.material": ["material", "Material"], "bed.kraftstoff": ["kraftstoff", "Kraftstoff"],
});
export const BEFUND_DOMAENEN = Object.freeze(Object.values(PLATZ_QUELLE).map((x) => x[0]));
export const POSTEN_TAGE = 14;
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);
const VORAUS_TAGE = 30;

/** Heute, und schon zu Ende (Berliner Uhr) : dafür kommt niemand mehr. Eine Nacht endet erst morgen ; ohne Uhrzeit oder ohne `jetzt` gilt der ganze Tag (JUMEAU-2, 25.12.2026). */
const zwei = (n) => String(n).padStart(2, "0"), uhrAus = (v) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(txt(v)); return m ? `${zwei(m[1])}:${m[2]}` : ""; };
function zuEnde(s, um) { const jetzt = um ? new Date(um) : null, von = uhrAus(s.von), bis = uhrAus(s.bis), u = jetzt && von && bis && bis > von && s.datum === berlinTag(jetzt) ? berlinTeile(jetzt) : null; return !!u && bis <= `${zwei(u.stunde)}:${zwei(u.minute)}`; }

/** Un objet d'un intérieur → constat ou null. `h` = aujourd'hui (AAAA-MM-JJ). */
const REGELN = Object.freeze({
  wochenplan: (o, h, jetzt) => (o.art === "schicht" && o.zustand === "luecke" && tag(o.werte.tag) >= h && !zuEnde({ datum: tag(o.werte.tag), von: o.werte.uhrzeit, bis: txt(o.werte.uhrzeit).split(/\s*[-–]\s*/)[1] }, jetzt) ? { titel: "Schicht, für die niemand eingeteilt ist", schwere: "rot", frist: tag(o.werte.tag), ursache: "Im Wochenplan steht für diesen Tag keine Person.", ziel: "plan" } : null),
  verwaltung: (o, h) => { const d = o.art === "dokument" ? tag(o.werte.ablaufAm) : null; return !d || !["abgelaufen", "laeuft_ab"].includes(o.zustand) ? null
    : { titel: `Nachweis ${d < h ? "abgelaufen" : "läuft ab"}: ${o.titel}`, schwere: d < h && o.werte.sperrt === true ? "rot" : "orange", frist: d, seit: d < h ? d : null, ursache: d < h && o.werte.sperrt === true ? "Gesperrt, weil die Sperre für diesen Nachweis eingeschaltet ist." : "Der Nachweis wurde nicht erneuert. Erinnerung, kein Sperrgrund.", regel: "nachweis_laeuft_ab", ziel: "dokumente" }; },
  qm: (o) => (o.art === "einweisung" && o.zustand === "fehlt" ? { titel: "Einweisung fehlt", schwere: "rot", ursache: "Die Einweisung vor dem Einsatz ist nicht erledigt.", regel: "einweisung_fehlt", ziel: "qmcockpit" }
    : o.art === "nichtkonformitaet" && !["geschlossen", NICHT_GELESEN].includes(o.zustand) ? { platz: null, titel: "Nichtkonformität offen", schwere: "orange", ursache: `${o.zustandText.replace(/^./, (c) => c.toUpperCase())}, noch nicht geschlossen.`, wer: "qm", ziel: "qmcockpit" } : null),
  fuhrpark: (o, h) => {
    if (o.art === "panne" && o.zustand !== "erledigt") return { titel: "Panne am Fahrzeug", schwere: "rot", seit: tag(o.werte.datum) || tag(o.stand), ursache: `${o.zustand === "gemeldet" ? "Gemeldet" : `Gemeldet, ${o.zustandText}`}, noch nicht erledigt.`, regel: "panne", ziel: "fzereignis" };
    if (o.art === "fahrzeuganfrage" && o.zustand === "offen") return { titel: "Fahrzeug angefragt", schwere: "orange", ursache: "Die Anfrage ist noch nicht entschieden.", regel: "fahrzeug_bedarf", ziel: "fzliste" };
    if (o.art !== "fahrzeug") return null;
    const t = tag(o.werte.tuevBis), aus = [];
    if (o.zustand === "werkstatt") aus.push({ nr: "werkstatt", titel: `Fahrzeug in der Werkstatt: ${o.titel}`, schwere: "orange", ursache: "Das Fahrzeug steht für Fahrten nicht bereit.", ziel: "fzliste" });
    if (t && t < h) aus.push({ nr: "tuev", titel: `TÜV abgelaufen: ${o.titel}`, schwere: "rot", frist: t, seit: t, ursache: "Die Hauptuntersuchung wurde nicht rechtzeitig gemacht.", regel: "fahrzeug_tuev_laeuft_ab", ziel: "fzwartung" });
    else if (t && o.werte.tuev === "läuft bald ab") aus.push({ nr: "tuev", titel: `TÜV läuft ab: ${o.titel}`, schwere: "orange", frist: t, ursache: "Die nächste Hauptuntersuchung ist fällig.", regel: "fahrzeug_tuev_laeuft_ab", ziel: "fzwartung" });
    return aus;
  },
  fahrgemeinschaft: (o) => (o.art === "problem" && o.zustand === "offen" ? { titel: `Fahrgemeinschaft: ${o.titel}`, schwere: "orange", ursache: "Ein Mitarbeiter hat das Problem gemeldet.", regel: "fahrgemeinschaft_probleme", ziel: "fahrgemeinschaft" } : null),
  unterkunft: () => null,
  material: (o) => (o.art === "artikel" && o.zustand === "niedrig" ? { titel: `Nachbestellen: ${o.titel}`, schwere: "orange", ursache: `Frei im Lager ${o.frei ?? o.werte.bestand}, mindestens ${o.werte.mindest} ${txt(o.werte.einheit)}.`.replace(" .", "."), regel: "bestand_niedrig", ziel: "material" }
    : o.art === "nichterhalten" && o.zustand === "gemeldet" ? { titel: "Material nicht angekommen", schwere: "orange", ursache: "Der Empfänger hat es gemeldet.", regel: "material_nicht_erhalten", ziel: "material" } : null),
  kraftstoff: (o) => (o.art === "anfrage" && o.zustand === "offen" ? { titel: "Kraftstoff-Anfrage offen", schwere: "orange", seit: tag(o.stand), ursache: "Die Anfrage ist noch nicht geprüft.", regel: "kraftstoff_offen", ziel: "fuel" }
    : o.art === "beleg" && o.zustand === "fehlt" ? { titel: "Tankbeleg fehlt", schwere: "orange", seit: tag(o.stand), ursache: "Zur Betankung wurde kein Beleg nachgereicht.", regel: "beleg_fehlt", ziel: "fuel" } : null),
});

/** Les Posten sans personne des jours à venir (règle du lecteur V2 : une fonction demandée, aucun nom). `schichten` = schichtenAusWochen(). */
function postenOffen(schichten, h, jetzt) {
  const bis = new Date(Date.parse(`${h}T00:00:00Z`) + POSTEN_TAGE * 86400000).toISOString().slice(0, 10);
  return schichten.filter((s) => obj(s) && !s.storniert && s.datum >= h && s.datum <= bis && !zuEnde(s, jetzt) && (arr(s.offenePosten) || []).length).map((s) => ({ id: `posten:${s.engagementId}`, titel: `${mehrzahl(s.offenePosten.length, "Posten", "Posten")} ohne Person: ${txt(s.baustelle) || "Baustelle nicht angegeben"}`,
    schwere: "rot", frist: s.datum, ursache: "Im Wochenplan ist die Funktion verlangt, aber niemand eingeteilt.", ziel: "plan" }));
}

/**
 * @param innen { [domaene]: modèle de l'intérieur ou null } ; null = rien de lu
 * @param o     { heute, schichten } — schichten : null = pas lu ; laedt : la lecture est en cours
 *              jetzt : l'heure ; une Schicht d'aujourd'hui déjà finie n'a plus besoin de personne
 * → { laedt, liste: [{ id, platz, titel, schwere, frist, seit, ursache, regel, ziel, wer }], quellen: { [platz]: { zustand: "voll"|"teil"|"nicht"|"laedt", fehlt: [texte] } } }
 */
export function befundeAus(innen, { heute, schichten = null, laedt = false, jetzt = null } = {}) {
  const liste = [], quellen = {};
  for (const [platz, [d, name]] of Object.entries(PLATZ_QUELLE)) {
    const m = obj(innen) ? innen[d] : null;
    if (laedt || !obj(m) || m.verweigert || !arr(m.objekte)) { quellen[platz] = { zustand: laedt ? "laedt" : "nicht", fehlt: laedt ? [] : [name] }; continue; }
    // les constats de la file (« signale ») ont leur propre lecture : leur absence ici ne rend pas l'écran incomplet
    const fehlt = (arr(m.nichtGelesen) || []).filter((x) => obj(x) && !["signale", "mitarbeiter", "kw"].includes(x.id)).map((x) => txt(x.text).replace(/: nicht gelesen\.?$/, "").replace(/\.$/, "")).filter(Boolean);
    if (d === "unterkunft") fehlt.push(m.objekte.some((o) => o.art === "haus" && o.zustand === NICHT_GELESEN) ? "Zustand der Häuser" : "", "fehlende Betten");   // aucun écran ne dit seul qu'un lit manque
    if (d === "fuhrpark" && m.objekte.some((o) => o.art === "fahrzeug" && !tag(obj(o.werte) ? o.werte.tuevBis : null))) fehlt.push("TÜV-Datum einzelner Fahrzeuge");
    if (d === "wochenplan" && !arr(schichten)) fehlt.push("einzelne Posten");
    for (const o of m.objekte) {
      if (!obj(o)) continue;
      const r = REGELN[d]({ ...o, werte: obj(o.werte) ? o.werte : {} }, heute, jetzt);
      for (const b of Array.isArray(r) ? r : r ? [r] : []) liste.push({ platz, frist: null, seit: null, regel: null, wer: null, ...b, id: `schirm:${o.id}${b.nr ? `:${b.nr}` : ""}` });
    }
    if (d === "wochenplan") {
      if (arr(schichten)) for (const b of postenOffen(schichten, heute, jetzt)) liste.push({ platz, seit: null, regel: null, wer: null, ...b, id: `schirm:${b.id}` });
      const weg = new Set(m.objekte.filter((o) => o.art === "sperre" && tag(o.werte && o.werte.tag) === heute).map((o) => o.id)).size;   // combien, jamais qui ni pourquoi
      if (weg) liste.push({ id: "schirm:heute_weg", platz, titel: `Heute nicht da: ${mehrzahl(weg, "Person", "Personen")}`, schwere: "info", frist: heute, seit: null, ursache: "Im Wochenplan als abwesend eingetragen.", regel: null, wer: null, ziel: "plan" });
    }
    const f = [...new Set(fehlt.filter(Boolean))];
    quellen[platz] = { zustand: f.length ? "teil" : "voll", fehlt: f };
  }
  return { laedt, liste: liste.filter((b) => !b.frist || b.frist <= new Date(Date.parse(`${heute}T00:00:00Z`) + VORAUS_TAGE * 86400000).toISOString().slice(0, 10)), quellen };
}

/** Les écrans où une chose se règle : le bouton les nomme. */
export const SCHIRM = Object.freeze({ plan: "Wochenplan", durchfuehrung: "Durchführung", ln: "Leistungsnachweise", projekte: "Projekte", finanzen: "Kosten und Erlöse", dokumente: "Dokumente", qmcockpit: "QM-Übersicht", fzliste: "Fahrzeugliste",
  fzereignis: "Fahrzeug-Ereignisse", fzwartung: "TÜV und Wartung", fahrgemeinschaft: "Fahrgemeinschaft", unterkunft: "Unterkunft", material: "Material", fuel: "Kraftstoff", abwesenheiten: "Abwesenheiten", unbest: "Bestätigungen", schulungen: "Schulungen" });
const PLATZ_SCHIRM = Object.freeze({ g1: "projekte", g2: "plan", g3: "unbest", g4: "durchfuehrung", g5: "ln", g7: "projekte", "bed.person_regel": "dokumente", "bed.einweisung": "schulungen", "bed.fahrzeug": "fzliste",
  "bed.fahrt": "fahrgemeinschaft", "bed.unterkunft": "unterkunft", "bed.material": "material", "bed.kraftstoff": "fuel" });
/** L'écran d'un constat, seulement si le profil l'ouvre (`ansichten` null = pas lu : aucun bouton). */
export function schirmVon(ziel, platzId, ansichten) {
  const darf = (k) => k && SCHIRM[k] && (arr(ansichten) || []).includes(k);
  const k = [ziel, PLATZ_SCHIRM[platzId]].find(darf); return k ? { pfad: `/${k}`, name: SCHIRM[k] } : null;
}
