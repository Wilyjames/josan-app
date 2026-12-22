// ============================================================
//  V2 · ÉCRANS · szenarienEcht/modell.js (compte 3, lot K-SZENARIEN-ECHT, 19.12.2026) — LE MODÈLE PUR de l'entrée unique
//  « Was willst du wissen? » sur la SEMAINE RÉELLE (concept 10.3 l. 783 : « une seule entrée… le premier choix est la
//  question métier » ; 8.1 l. 570-587 : partir du résultat recherché, une valeur manquante devient une question visible).
//  Clé concept:v2_szenarien_echt_1219 (schalter.js), livrée AUS. Les clés d'exercice (concept:v2_ecran_szenarien_1218,
//  modi) restent éteintes : rien ici ne lit kriseWelt ni aucune copie fictive.
//
//  Sources : l'état DÉJÀ chargé par l'app (anschluss/appStand.js, clé concept:v2_echte_daten_1217), passé en argument.
//  Calculs : les moteurs existants, appelés, jamais modifiés —
//   · « Jemand fällt aus »      : resilienz/fragilitaet.js `entfernen` sur la lecture réelle (anschluss/echt.js `lauf`) :
//                                 Schichten touchées, repli trouvé ou non, ce qui manque ;
//   · « Ein Fahrzeug fällt weg » : anschluss/echt.js `echteVerdikte` sur l'état réel, puis sur une COPIE de l'état sans
//                                 ce véhicule ; seules les Schichten dont le verdict se dégrade sont dites ;
//   · « Neue Baustelle », « Ziel suchen » : aucune saisie inventée — l'entrée dit où la question se pose (ou qu'elle
//                                 n'est pas encore branchée).
//  Une source absente → « nicht gelesen », jamais 0 ni une valeur supposée. Aucun identifiant technique en texte : une
//  Schicht est dite par sa Baustelle et son jour, une fonction par son sigle (« 100 SI »), une personne par la règle des noms
//  (anschluss/namenSicht.js) : bureau = le vrai nom, Mitarbeiter = « Du » pour lui seul, sinon « eine Person ». Aucun montant.
//  PUR : rien n'est lu (hors arguments), écrit, envoyé ni réservé ; la copie de l'état n'est jamais rendue à l'app.
// ============================================================
import { lauf, echteVerdikte, segmentText } from "../../anschluss/echt.js";
import { entfernen } from "../../resilienz/fragilitaet.js"; import { werMitVorbehalt, ersatzEchtAn } from "../../resilienz/ersatzEcht.js";   // ERSATZ-ECHT : sans `vorbehalt` (clé AUS), le nom seul, comme hier
import { berlinTeile, berlinMinuten, istIsoTag } from "../../kern/zeit.js";
import { FUNKTIONS_KATALOG } from "../../../../lib/funktionen.js";
import { personenEindeutig, vielleichtDa, nurImPlan, NICHT_EINDEUTIG } from "../../anschluss/personEindeutig1222.js";   // ERSATZ-ECHT : une case sans maId = la même personne que son id
import { ausfallFensterAn, ausfallFahrtAn } from "./schalter.js"; import { fahrtQuellen, fahrtFolge } from "./fahrt1222.js"; import { namenTafel, namenFuer, EINE_PERSON } from "../../anschluss/namenSicht.js";   // la règle des noms : bureau = le vrai nom, MA = « Du » pour lui seul, sinon « eine Person » ; jamais l'id

export const BAND = "Simulation · keine Änderungen am Einsatzplan";
export const NICHT_GELESEN = "nicht gelesen";

/** Les questions métier, dans l'ordre du concept (10.3) : le premier choix est la question. */
export const FRAGEN = Object.freeze([
  Object.freeze({ id: "ausfall", frage: "Jemand fällt aus" }),
  Object.freeze({ id: "fahrzeug", frage: "Ein Fahrzeug fällt weg" }),
  Object.freeze({ id: "neu", frage: "Neue Baustelle" }),
  Object.freeze({ id: "ziel", frage: "Ziel suchen" }),
]);

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
export const ZUSTAND_WORT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const zustandWort = (z) => ZUSTAND_WORT[z] || NICHT_GELESEN;

const KATALOG = new Map(FUNKTIONS_KATALOG.map((f) => [f.code, f]));
/** Une fonction lisible : « 100 SI » ; un code inconnu reste le code de la maison (c'est un sigle métier, pas un id). */
export function funktionText(code) {
  const c = txt(code);
  const f = KATALOG.get(c);
  return f ? `${f.code} ${f.kuerzel}` : c || "Funktion ohne Namen";
}

/** La semaine réelle : → { gelesen:false } si l'app n'a pas déposé son plan, sinon { gelesen:true, von, bis, l }. */
export function wocheLesen(stand, { heute = "", profil = null, selbst = null } = {}) {
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return { gelesen: false };
  const p = ersatzEchtAn() ? personenEindeutig(stand) : null;
  const l = lauf(p ? p.stand : stand, { heute });
  if (!l || !l.gelesen || !l.a || !l.a.eingabe) return { gelesen: false };
  return { gelesen: true, von: l.von, bis: l.bis, l, tafel: namenTafel(stand), profil, selbst, heute, ...(p ? { mehrdeutig: p.mehrdeutig } : {}), ...(ausfallFahrtAn() ? { fahrt: fahrtQuellen(stand) } : {}) };   // fix:szenarien_ausfall_fahrt_1222 (AUS : aucun champ)
}

/** Les sources que la lecture n'a pas pu lire (« Schulungen », …) : dites, jamais remplies. */
export function nichtGelesen(w) {
  const q = (w && w.l && w.l.a && w.l.a.eingabe && w.l.a.eingabe.quellen) || {};
  return Object.keys(q).filter((k) => q[k] !== "gelesen").sort();
}

//  Règle d'interface TT.MM.JJJJ (COORD3 12:55Z, réserve A3) : CET écran écrit le jour AVEC l'année (« Mo 14.12.2026, 22–6 Uhr »).
//  Formateur local au lot : segmentText (anschluss/echt.js), partagé par les autres écrans V2, reste tel quel.
export const mitJahr = (seg) => { const t = segmentText(seg); const y = seg && Number.isFinite(seg.von) ? berlinTeile(seg.von).tag.slice(0, 4) : "";
  return y ? t.replace(/^(\S+ \d{2}\.\d{2}\.)/, `$1${y}`) : t; };
const tagVon = (seg) => mitJahr(seg).split(",")[0];
const inWoche = (w) => (b) => !!(b && b.segment) && segInWoche(b.segment, w);
function segInWoche(seg, w) {
  const tag = seg && Number.isFinite(seg.von) ? berlinTeile(seg.von).tag : "";
  return !!tag && tag >= w.von && tag <= w.bis;
}

//  Le nom d'une personne SELON LE PROFIL qui lit (anschluss/namenSicht.js) : `anzeige` du moteur est le Kürzel, ou l'id quand la
//  personne n'en a pas — il n'est JAMAIS montré ; il sert seulement de clé dans la table des noms.
const anzeigeVon = (w) => { const r = new Map(liste(w.l.a.eingabe.ressourcen).map((x) => [x.id, txt(x.eigenschaften && x.eigenschaften.anzeige)])); r.w = w; return r; };
function nameVon(m, id) {
  const w = m.w, t = w && w.tafel;
  const wer = t && t.personen ? (t.personen.get(String(id)) || t.personen.get(m.get(id) || "")) : null;
  return wer ? namenFuer(wer, w.profil, w.selbst) : EINE_PERSON;
}

/** Les personnes inscrites cette semaine (le plan réel) : { schluessel, name } ; `schluessel` ne sort jamais en texte. */
export function personenDerWoche(w) {
  if (!w || !w.gelesen) return [];
  const e = w.l.a.eingabe;
  const woche = new Set(liste(e.bedarfe).filter(inWoche(w)).map((b) => b.engagementId));
  const m = anzeigeVon(w);
  const ids = [...new Set(liste(e.zuteilungen).filter((z) => woche.has(z.engagementId)).map((z) => z.ressourceId))];
  return ids.map((id) => ({ schluessel: id, name: nameVon(m, id) })).sort((a, b) => a.name.localeCompare(b.name, "de"));
}

/** Les doubles affectations du plan réel de la semaine (même personne, deux Schichten qui se chevauchent) : « Name (Mo 14.12.2026) ». */
export function doppelt(w) {
  if (!w || !w.gelesen) return [];
  const e = w.l.a.eingabe;
  const woche = new Set(liste(e.bedarfe).filter(inWoche(w)).map((b) => b.engagementId));
  const z = liste(e.zuteilungen).filter((x) => woche.has(x.engagementId) && x.segment);
  const m = anzeigeVon(w);
  const out = new Set();
  for (let i = 0; i < z.length; i += 1) for (let j = i + 1; j < z.length; j += 1) {
    const a = z[i], b = z[j];
    if (a.ressourceId === b.ressourceId && a.engagementId !== b.engagementId && a.segment.von < b.segment.bis && b.segment.von < a.segment.bis) out.add(`${nameVon(m, a.ressourceId)} (${tagVon(a.segment)})`);
  }
  return [...out].sort();
}

const fehltText = (fehlend) => liste(fehlend).map((f) => `${Number.isInteger(f.anzahl) ? f.anzahl : 1} × ${funktionText(f.funktion)}`).join(", ");

/** Maintenant, pour ce que l'on peut encore remplacer : l'heure réelle si `heute` est vraiment aujourd'hui, sinon le début de `heute`. */
const jetztVon = (heute) => { const n = Math.floor(Date.now() / 60000); return !istIsoTag(heute) ? null : berlinTeile(n).tag === heute ? n : berlinMinuten(heute, "00:00"); };

/** « Jemand fällt aus » : la personne retirée de la COPIE du plan réel ; → { zeilen, unberuehrt, nichtGelesen } ou null. */
export function ausfall(w, schluessel, { rechnen = entfernen, fenster = ausfallFensterAn, jetzt = undefined } = {}) {   // `rechnen` : le moteur (banc : un moteur témoin) ; `fenster` : la clé fix:szenarien_ausfall_fenster_1222
  if (!w || !w.gelesen || !schluessel) return null;
  const e = w.l.a.eingabe;
  //  ERSATZ-ECHT : une Schicht finie n'est plus à remplacer ; elle occupe encore sa personne (repos), elle n'est plus un besoin
  const echt = ersatzEchtAn() && fenster(), ab = !echt ? null : jetzt === undefined ? jetztVon(w.heute) : jetzt;
  const bedarfe = ab == null ? e.bedarfe : liste(e.bedarfe).filter((b) => !(b && b.segment && b.segment.bis <= ab));
  const bedarf = new Map(liste(bedarfe).map((b) => [b.engagementId, b]));
  const m = anzeigeVon(w);
  if (w.mehrdeutig && w.mehrdeutig.has(schluessel)) return { zeilen: [], name: nameVon(m, schluessel), nichtGelesen: nichtGelesen(w), keinePlanung: false, fehler: NICHT_EINDEUTIG };
  let r;
  try {
    //  fix:szenarien_ausfall_fenster_1222 AN (22.12.2026, capture Chromium de la ville) : la lecture garde les affectations de la
    //  semaine d'AVANT (« 14.12-20.12.26|0|0 ») sans leur besoin ; le moteur n'y trouvait aucun segment et levait (« segment
    //  ungültig ») → « kann nicht rechnen » pour TOUTES les personnes. AN : seules les affectations d'un engagement lu partent au
    //  moteur — le résultat ne montrait déjà que celles-là (filtre `bedarf.has` plus bas). AUS : à l'octet d'hier.
    const zut = fenster() ? liste(e.zuteilungen).filter((x) => x && bedarf.has(x.engagementId)) : e.zuteilungen;
    r = rechnen({ bedarfe, ressourcen: echt ? [...liste(e.ressourcen), ...nurImPlan(e.zuteilungen, e.ressourcen)] : e.ressourcen, quellen: e.quellen }, { zuteilungen: zut, ...(echt ? { belegt: [...liste(e.zuteilungen).filter((x) => x && !bedarf.has(x.engagementId)), ...vielleichtDa(e.zuteilungen, w.mehrdeutig)] } : {}) }, { ohne: [schluessel] });
  } catch {
    //  Le moteur refuse de rendre un repli quand le plan réel contient déjà une double affectation (constat du banc :
    //  « Doppelbelegung im Ergebnis ») : on le DIT, avec les personnes concernées ; rien n'est calculé à sa place.
    const d = doppelt(w);
    return { zeilen: [], name: nameVon(m, schluessel), nichtGelesen: nichtGelesen(w), keinePlanung: false,
      fehler: d.length ? `Im Plan ist jemand doppelt eingeteilt (${d.join("; ")}). Erst wenn das geklärt ist, kann die Simulation hier rechnen.`
        : "Für diese Auswahl kann die Simulation nicht rechnen. Nichts wird angenommen." };
  }
  const zeilen = liste(r.betroffen).filter((b) => bedarf.has(b.engagementId) && segInWoche(bedarf.get(b.engagementId).segment, w)).map((b) => {
    const s = bedarf.get(b.engagementId);
    const wer = (l) => [...new Set(werMitVorbehalt(l, (id) => nameVon(m, id)))].join(", ");
    //  ERSATZ-ECHT : qui remplace QUI. Les places que la personne tenait d'abord ; un autre trou de la même Schicht est dit à part.
    const rollen = [...new Set(liste(b.direkt).map((x) => String(x.rolle || "")))], rest = [...rollen], fuerSie = [], sonst = [];
    if (b.ersatz) for (const z of b.ersatz.neu) { const i = echt ? rest.indexOf(String(z.rolle || "")) : 0; if (i < 0) sonst.push(z); else { if (echt) rest.splice(i, 1); fuerSie.push(z); } }
    const neu = fuerSie, statt = echt && rollen.length ? ` statt ${nameVon(m, schluessel) === EINE_PERSON ? "der ausgefallenen Person" : nameVon(m, schluessel)} (${rollen.map(funktionText).join(", ")})` : "";
    return {
      wo: txt(s.baustelle) || "Baustelle ohne Namen", wann: mitJahr(s.segment), tag: tagVon(s.segment),
      zustand: b.verdikt ? b.verdikt.zustand : "nicht_moeglich", zustandText: zustandWort(b.verdikt && b.verdikt.zustand),
      stunden: b.stundenBetroffen,
      ersatz: b.ersatz ? (neu.length ? `Ersatz möglich: ${wer(neu)}${statt}` : "Ersatz möglich, ohne neue Person") : null,
      umbau: sonst.length ? `Außerdem ist in dieser Schicht offen: ${[...new Set(sonst.map((z) => funktionText(z.rolle)))].join(", ")}. Möglich: ${wer(sonst)}.` : b.ersatz && liste(b.ersatz.umbau).length ? "Dafür müssten andere Schichten umgeplant werden." : null,
      fehlt: b.ersatz ? "" : fehltText(liste(b.offen).flatMap((o) => liste(o.fehlend))),
      ...(w.fahrt ? { fahrt: fahrtFolge(w.fahrt, { person: schluessel, engagementId: b.engagementId, zuteilungen: e.zuteilungen, tag: berlinTeile(s.segment.von).tag, name: (id) => nameVon(m, id) }) } : {}),
    };
  });
  //  c3/fragilitaet-doppel-1219 (clé fix:fragilitaet_doppel_1219) : le moteur calcule malgré une double affectation déjà
  //  présente et la rend en constat ({ text }, sans id) ; sans ce champ (clé AUS ou moteur d'hier) : aucun constat.
  //  le texte vient de NOTRE règle des noms (doppelt), pas du moteur : le moteur ne connaît pas le profil qui lit.
  const bestehend = liste(r.bestehendeDoppelbelegung).length ? doppelt(w).map((x) => `Bereits doppelt eingeteilt: ${x}`) : [];
  return { zeilen, name: nameVon(m, schluessel), nichtGelesen: nichtGelesen(w), keinePlanung: zeilen.length === 0, bestehend };
}

/** Les véhicules lus du Fuhrpark : { gelesen:false } si le Fuhrpark n'est pas dans l'état ; sinon { gelesen, fahrzeuge }. */
export function fahrzeugeLesen(stand) {
  const fp = stand && stand.fuhrpark;
  if (!fp || !Array.isArray(fp.fahrzeuge)) return { gelesen: false, fahrzeuge: [] };
  return { gelesen: true, fahrzeuge: fp.fahrzeuge.filter((f) => f && f.id != null).map((f) => ({ schluessel: f.id,
    name: txt(f.kennzeichen) || txt(f.bezeichnung) || txt(f.name) || "Fahrzeug ohne Kennzeichen" })) };
}

/** « Ein Fahrzeug fällt weg » : verdicts réels, puis ceux d'une COPIE de l'état sans ce véhicule ; seules les dégradations. */
export function fahrzeugWeg(stand, schluessel, { heute = "" } = {}) {
  const fz = fahrzeugeLesen(stand);
  if (!fz.gelesen || schluessel == null || !fz.fahrzeuge.some((f) => f.schluessel === schluessel)) return null;
  const vorher = echteVerdikte(stand, { heute });
  const kopie = { ...stand, fuhrpark: { ...stand.fuhrpark, fahrzeuge: stand.fuhrpark.fahrzeuge.filter((f) => !f || f.id !== schluessel) } };
  const nachher = new Map(echteVerdikte(kopie, { heute }).map((v) => [v.engagementId, v]));
  const zeilen = [];
  for (const v of vorher) {
    const n = nachher.get(v.engagementId);
    if (!n || !(RANG[n.zustand] > RANG[v.zustand])) continue;
    zeilen.push({ wo: txt(v.baustelle) || "Baustelle ohne Namen", wann: v.segment ? mitJahr(v.segment) : NICHT_GELESEN,
      vorher: zustandWort(v.zustand), nachher: zustandWort(n.zustand), zustand: n.zustand });
  }
  return { zeilen, name: fz.fahrzeuge.find((f) => f.schluessel === schluessel).name, keineWirkung: zeilen.length === 0 };
}
