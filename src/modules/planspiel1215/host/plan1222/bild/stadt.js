// ============================================================
//  PLANSPIEL 1222 · bild/ — L'ÉTAT COMMUN DIT SUR LA VILLE ACTUELLE (pur : ni DOM, ni horloge). La ville reste la même : ses 7 gares,
//  ses 8 ponts, ses bâtiments et son anneau reçoivent leurs valeurs. Lu par la ville : PL.planStadt() (docs/planspiel-1215/plan/p1b-app.js).
//    { kette: { engpass, glieder[7]{ nr, gemessen, ist, verlust } },        couleur des gares, largeur de la voie, anneau rouge
//      bed:   { "bed.<key>": { offen } | null },                            barrière et couleur des ponts (null : pas lu)
//      chips: { <id de la ville>: { name, zeilen [[texte, classe]], kurz, knapp?, art, marke?, farbe? } } }   art : "eng" | "rot" | "wert"
//      weiter: [{ von, nach, texte }]                                       un nombre et un mot sur les liaisons de la chaîne
//      fiche: { <id>: { kreis { ziel, gemessen, abstand }, zeilen [[mot, valeur]], ersetzt [mots de la fiche d'hier] } }
//  Pas lu = « nicht gelesen », jamais 0. Rien n'est recalculé ici : modell.js lit, ce fichier écrit les mots.
// ============================================================
import { szeneModell, std, wert, uhr, NICHT, PROFIL_NAME } from "./modell.js";

const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const F = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const GELB = "#FFB547", MINT = "#3FE0B0";   // les couleurs de la ville (p3-karte.js)
const minus = (x) => `−${std(x)}`;
/** Ce qui manque à une gare quand la Frist est passée : dit avec le mot de la gare (une confirmation en retard n'est pas une heure perdue). */
export const FEHLT = Object.freeze({ 1: "nicht beauftragt", 2: "nicht besetzt", 3: "nicht bestätigt", 4: "nicht durchgeführt", 5: "ohne Nachweis", 6: "nicht freigegeben", 7: "nicht in der Bilanz" });
/** Le nom court d'une condition : il tient partout, même au téléphone. */
export const BED_KURZ = Object.freeze({ person_regel: "Person", einweisung: "Einweisung", fahrzeug: "Fahrzeug", fahrt: "Fahrt", unterkunft: "Unterkunft", material: "Material", kraftstoff: "Kraftstoff", system: "System" });

function bahnhof(g, tage = null) {
  const m = g.messung || {}, ist = zahl(m.ist), soll = zahl(m.soll), verlust = zahl(g.verlustStunden), offen = zahl(g.offenStunden), Z = [];
  const eigen = m.einheit && m.einheit !== "h", zeit = uhr(m.istZeit), wer = PROFIL_NAME[g.profil];
  const wartet = ist == null ? zahl(g.nichtErfasstStunden) : null;   // lu, mais aucune heure encore jugée : pas « nicht gelesen »
  if (wartet) Z.push(["noch nicht erfasst", "z-leer"], [`${std(wartet)} warten`, "z-leise"]);
  else if (ist == null) Z.push([`Ist ${NICHT}`, "z-leer"]);
  else if (eigen) Z.push([soll != null ? `${F.format(ist)} von ${wert(soll, m.einheit)}` : wert(ist, m.einheit), "z-wert"]);
  else Z.push([soll != null && !g.nochNichtFaellig ? `${m.geschaetzt ? "geschätzt " : ""}${F.format(ist)} von ${std(soll)}` : `${m.geschaetzt ? "geschätzt " : ""}${std(ist)}`, "z-wert"]);
  if (g.nochNichtFaellig) Z.push(["noch nicht fällig", "z-leise"]);
  if (verlust) Z.push([`${minus(verlust)} ${g.engpass ? "· hier hakt es" : FEHLT[g.nr]}`, g.engpass ? "z-rot" : "z-gelb"]);
  if (offen) Z.push([`${std(offen)} noch offen`, "z-leise"]);
  if (g.nr === 6) Z.push(["Lohn · nur sichtbar", "z-leer"]);
  else if (wer) Z.push([[wer, ist != null && [tage, zeit].filter(Boolean).join(" ")].filter(Boolean).join(" · "), "z-leise z-fuss"]);   // qui en répond ; les jours comptés et l'heure de la mesure
  return { name: g.label, zeilen: Z, kurz: verlust ? minus(verlust) : ist != null ? wert(ist, m.einheit) : "", art: g.engpass ? "eng" : verlust ? "rot" : ist != null ? "wert" : "" };
}

function bruecke(b) {
  const knapp = BED_KURZ[b.key] || b.label, ist = b.gelesen ? zahl(b.messung.ist) : null, inStunden = b.messung.einheit === "h";
  if (ist == null) return { name: b.label, zeilen: [[NICHT, "z-leer"]], kurz: "", knapp, art: "" };
  if (ist > 0) { const wert = inStunden ? std(ist) : `${F.format(ist)} ${ist === 1 ? "Fall" : "Fälle"}`;
    return { name: b.label, zeilen: [[inStunden ? `${wert} blockiert` : `${wert} offen`, "z-gelb"]], kurz: `${knapp} · ${wert}`, knapp, art: "rot" }; }
  if (b.faelle) return { name: b.label, zeilen: [[`${b.faelle} ${b.faelle === 1 ? "Fall" : "Fälle"} offen`, "z-gelb"]], kurz: "", knapp, art: "rot" };
  return { name: b.label, zeilen: [["frei", "z-ok"]], kurz: "", knapp, art: "" };
}

const ERSETZT = ["Ist", "Ziel", "Fehlt hier", "Offen", "Stunden"];
/** Les lignes de la fiche : Ziel avec son origine, Gemessen avec sa source et son heure, Abstand ; puis ce qui se perd et pourquoi. */
function ficheVon(x, zeilen) {
  const m = x.messung || {}, ist = zahl(m.ist), soll = zahl(m.soll), ab = zahl(m.abstandStunden) ?? zahl(m.abstand), zeit = uhr(m.istZeit);
  return { ersetzt: ERSETZT, zeilen, kreis: {
    ziel: x.nochNichtFaellig ? "noch nicht fällig" : soll == null ? "noch keins eingestellt" : `${wert(soll, m.einheit)}${m.sollHerkunft && m.sollHerkunft.text ? ` · ${m.sollHerkunft.text}` : ""}`,
    gemessen: ist == null && zahl(x.nichtErfasstStunden) ? `noch nicht erfasst · ${std(x.nichtErfasstStunden)} warten` : ist == null ? `${NICHT}${m.nichtGelesen ? ` (${m.nichtGelesen})` : ""}` : `${m.geschaetzt ? "geschätzt " : ""}${wert(ist, m.einheit)}${m.istQuelle ? ` · ${m.istQuelle}` : ""}${zeit ? ` · ${zeit} Uhr` : ""}`,
    abstand: ab == null ? null : ab > 0 ? `${wert(ab, m.einheit)} ${soll === 0 ? "zu viel" : "fehlen"}` : "keiner" } };
}

/** Le bout prouvé de la chaîne : le dernier maillon mesuré (jamais une estimation). */
export function ergebnisVon(glieder) {
  const g = [...glieder].reverse().find((x) => x.messung && zahl(x.messung.ist) != null && !x.messung.geschaetzt);
  return g ? { stunden: g.messung.ist, label: g.label, nr: g.nr } : null;
}

/** La ville vue par l'état commun ; `stand` null (pas encore lu) → null : la ville garde ses étiquettes d'hier. */
const WIRD = "wird gelesen";
const inWorten = (x) => (typeof x === "string" ? x.replaceAll(NICHT, WIRD) : Array.isArray(x) ? x.map(inWorten) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, inWorten(v)])) : x);
/** Une entrée est encore en route : ses « nicht gelesen » deviennent « wird gelesen » (plan ou confirmations : la chaîne et les ponts ; la file : les ponts). */
export function stadtModell(stand) {
  const M = stadtBauen(stand), l = (stand && stand.wirdGelesen) || []; if (!M || !l.length) return M;
  const alle = l.some((x) => x !== "Offene Fälle"), nimm = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, /^bed\./.test(k) || (alle && /^g\d$|^zw\.tuerme$|^org\.sinne$/.test(k)) ? inWorten(v) : v]));
  return { ...M, chips: nimm(M.chips), fiche: nimm(M.fiche) };
}
function stadtBauen(stand) {
  if (!stand) return null;
  const M = szeneModell(stand), S = stand.summe || {}, Z = stand.zwilling || {}, E = ergebnisVon(M.glieder), chips = {}, bed = {}, fiche = {};
  for (const g of M.glieder) {
    const verlust = zahl(g.verlustStunden), offen = zahl(g.offenStunden), ursachen = g.engpass && stand.engpass ? stand.engpass.ursachen : null;
    chips[g.id] = bahnhof(g, stand.fenster ? stand.fenster.text : null);
    fiche[g.id] = ficheVon(g, [["Zuständig", PROFIL_NAME[g.profil] || NICHT], ["Gezählt", (stand.fenster && stand.fenster.text) || NICHT], ["Frist vorbei", verlust == null ? NICHT : verlust ? `${std(verlust)} ${FEHLT[g.nr]}` : "nichts offen"], ...(offen ? [["Noch in der Frist", std(offen)]] : []), ...(g.engpass ? [["Hier hakt es", (stand.engpass && stand.engpass.satz) || "die größte Lücke der Woche"]] : []),
      ...(ursachen || []).map((u) => ["Grund", `${u.text}${zahl(u.stunden) ? ` · ${std(u.stunden)}` : ""}`])]);
    // les « Fünf Fragen » (lesen/karteFragen1222.js) répondent avec ces mêmes mots : un seul état par gare
    fiche[g.id].lage = { wer: PROFIL_NAME[g.profil] || null, ziel: fiche[g.id].kreis.ziel, gemessen: fiche[g.id].kreis.gemessen, gelesen: zahl(g.messung && g.messung.ist) != null, quelle: (g.messung && g.messung.istQuelle) || null, verlust: verlust || 0, wort: FEHLT[g.nr], offen: offen || 0, wartet: (zahl(g.messung && g.messung.ist) == null && zahl(g.nichtErfasstStunden)) || 0 };
  }
  for (const b of M.bedingungen) { chips[b.id] = bruecke(b); chips[b.id] = { ...chips[b.id], marke: { b: "schranke" }, ...(b.gelesen ? { farbe: chips[b.id].art ? GELB : MINT } : {}) }; bed[b.id] = b.gelesen ? { offen: zahl(b.faelle) || (b.messung.ist > 0 ? 1 : 0) } : null; }
  for (const b of M.bedingungen) fiche[b.id] = ficheVon(b, [["Offene Fälle", b.faelle == null ? NICHT : String(b.faelle)], ...(b.schichten.length ? [["Blockierte Schichten", String(b.schichten.length)]] : [])]);
  // l'anneau du Regelkreis, à ses bâtiments : Ziel et Abweichung aux tours, Vorschläge, Hände (Maßnahmen), Sinne (Ergebnis)
  const ziel = zahl(S.stunden), ab = zahl(S.verlust), v = zahl(Z.vorschlaege), n = zahl(Z.selbst);
  chips["zw.tuerme"] = { name: "Der Zwilling", zeilen: [[`Ziel: ${std(ziel)}`, ziel == null ? "z-leer" : "z-wert"], [ab == null ? `Abweichung: ${NICHT}` : ab > 0 ? `Abweichung: ${minus(ab)}` : "Abweichung: keine", ab == null ? "z-leer" : ab > 0 ? "z-rot" : "z-ok"]], kurz: ab ? `Zwilling ${minus(ab)}` : "", art: ab ? "rot" : "wert" };
  chips["org.vorschlag"] = { name: "Vorschläge", zeilen: [[v == null ? NICHT : `${v} in 7 Tagen`, v == null ? "z-leer" : "z-wert"]], kurz: v == null ? "" : `${v} ${v === 1 ? "Vorschlag" : "Vorschläge"}`, art: v == null ? "" : "wert" };
  chips["org.haende"] = { name: "Hände", zeilen: [[n == null ? `Maßnahmen: ${NICHT}` : `${n} ${n === 1 ? "Maßnahme" : "Maßnahmen"} in 7 Tagen`, n == null ? "z-leer" : "z-wert"]], kurz: n == null ? "" : `${n} ${n === 1 ? "Maßnahme" : "Maßnahmen"}`, art: n == null ? "" : "wert" };
  chips["org.sinne"] = { name: "Sinne", zeilen: [[E ? `Ergebnis: ${std(E.stunden)}` : `Ergebnis: ${NICHT}`, E ? "z-wert" : "z-leer"], ...(E ? [[E.label, "z-leise"]] : [])], kurz: E ? `Ergebnis ${std(E.stunden)}` : "", art: E ? "wert" : "" };
  const eng = M.glieder.find((g) => g.engpass);
  fiche["zw.tuerme"] = { ersetzt: [], kreis: { ziel: std(ziel), gemessen: E ? `${std(E.stunden)} · ${E.label}` : NICHT, abstand: ab == null ? NICHT : ab > 0 ? `${std(ab)} verloren` : "keiner" },
    zeilen: [...(eng ? [["Hier hakt es", `Bahnhof ${eng.nr} · ${eng.label}`]] : []), ["Vorschläge", v == null ? NICHT : `${v} in 7 Tagen`], ["Maßnahmen", n == null ? NICHT : `${n} in 7 Tagen`]] };
  // les liaisons de la chaîne : les heures qui passent à la gare suivante (prouvées ou encore dans leur Frist)
  const weiter = M.glieder.slice(1).filter((g) => g.fluss.gelesen && M.glieder[g.nr - 2].fluss.gelesen && zahl(g.fluss.lebt) != null && (!g.messung.einheit || g.messung.einheit === "h")).map((g) => ({ von: g.nr - 1, nach: g.nr, texte: [`${std(g.fluss.lebt)} weiter`] }));
  return { weiter, kette: { engpass: eng ? eng.nr : null, glieder: M.glieder.map((g) => ({ nr: g.nr, gemessen: g.fluss.gelesen, ist: g.fluss.gelesen ? g.fluss.lebt : null, verlust: zahl(g.verlustStunden) || 0 })) }, bed, chips, fiche };
}
