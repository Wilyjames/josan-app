// ============================================================
//  LA COMPARAISON DE SCENARIOS DE FAHRGEMEINSCHAFT, ALLER ET RETOUR SEPARES.
//  Lot G du 455 (concept OPTIMIERUNG §4.2) :
//
//   « Comparaison de SCENARIOS (A 4 vehicules · B 3 · C 2 avec Treffpunkt ·
//     D 1 avec grand detour) — meilleur equilibre economie / detour / duree /
//     confort / capacite / stabilite. Aller/retour separes quand fins
//     differentes, autre Baustelle, retour Lager, passager different. »
//
//  CE FICHIER EST PUR et ne recalcule pas l analyse : il REJOUE `fgAnalyse`,
//  la fonction du module, sous quatre reglages de plus en plus tolerants
//  (detour, ecart d heure, distance entre departs). Chaque reglage donne un
//  decoupage des gens en voitures ; deux reglages qui donnent le MEME decoupage
//  ne font qu un scenario. Les scenarios se rangent du plus de voitures (A) au
//  moins (D) : plus on regroupe, plus on economise de voitures, plus le detour
//  grandit.
//
//  CE QUI N EST PAS INVENTE
//   . les kilometres, litres et euros viennent de `ersparnisRechnen` (par
//     groupe) ; une distance inconnue rend `null` pour le scenario, jamais une
//     somme partielle ;
//   . la duree est l estimation de la maison (50 km/h, § 6.6), et elle est
//     dite estimee ;
//   . le confort et la stabilite ne sont PAS notes : on donne les faits qui les
//     fondent (detour maximal, voitures remplies, changements de conducteur) ;
//   . le Treffpunkt n est montre que s il existe (meme Unterkunft) ; aucun
//     point de rencontre n est calcule ni devine ;
//   . « autre Baustelle » et « retour Lager » ne se savent pas depuis cette
//     Baustelle seule : le retour ne se separe que sur un fait que l on SAIT,
//     des fins de Schicht qui different, et le reste est dit non evalue.
// ============================================================
import { fgAnalyse, fgRegelnMitStandard } from "./logic.js"; import { fahrMinuten } from "./fahrzeit.js";

const R1 = (x) => Math.round(x * 10) / 10;
const norm = (s) => String(s || "").trim().toLowerCase();

/** Les quatre reglages, du plus strict au plus tolerant. Les facteurs
 *  s appliquent aux seuils REGLES par la maison (jamais a des chiffres fixes). */
export const SZENARIO_STUFEN = Object.freeze([
  Object.freeze({ id: "streng", umweg: 1 / 3, zeit: 0.5, start: 0.5 }),
  Object.freeze({ id: "standard", umweg: 1, zeit: 1, start: 1 }),
  Object.freeze({ id: "locker", umweg: 2, zeit: 1.5, start: 1.5 }),
  Object.freeze({ id: "gross", umweg: 4, zeit: 2, start: 3 }),
]);

export const SZENARIO_BUCHSTABEN = Object.freeze(["A", "B", "C", "D"]);

/** Les regles d une marche : les seuils reglables, multiplies. */
export function stufenRegeln(regeln, stufe) {
  const R = fgRegelnMitStandard(regeln);
  return { ...R,
    umwegMaxKm: R1(R.umwegMaxKm * stufe.umweg),
    umwegMaxMin: Math.round(R.umwegMaxMin * stufe.umweg),
    zeitToleranzMin: Math.round(R.zeitToleranzMin * stufe.zeit),
    startDistanzMaxKm: Math.round(R.startDistanzMaxKm * stufe.start) };
}

/** La signature d un decoupage : les groupes, sans l ordre. */
function signatur(r) {
  const gruppen = r.vorschlaege.map((v) =>
    [v.fahrer.name, ...(v.mitfahrer || []).map((m) => m.name)].map(norm).sort().join("+"));
  const einzeln = r.alleine.map((p) => norm(p.name));
  const ohne = (r.ohneFahrer || []).flatMap((g) => (g.mitglieder || []).map((m) => norm(m.name)));
  return [gruppen.sort().join("|"), einzeln.sort().join(","), ohne.sort().join(",")].join("#");
}

/** Les faits d un decoupage. */
export function szenarioFakten(r) {
  const vs = r.vorschlaege || [];
  const personenImWagen = vs.reduce((s, v) => s + 1 + (v.mitfahrer || []).length, 0);
  const einzeln = (r.alleine || []).length;
  const ohneFahrer = (r.ohneFahrer || []).reduce((s, g) => s + (g.mitglieder || []).length, 0);
  const alleBekannt = vs.length > 0 && vs.every((v) => v.kmErsparnis != null);
  const summe = (feld) => (alleBekannt ? R1(vs.reduce((s, v) => s + v[feld], 0)) : null);
  const umwege = vs.map((v) => v.umwegGesamt);
  const umwegBekannt = vs.length > 0 && umwege.every((u) => u != null);
  const umwegMax = umwegBekannt ? R1(Math.max(...umwege)) : null;
  const auslastungen = vs.filter((v) => v.plaetze > 0)
    .map((v) => (v.mitfahrer || []).length / v.plaetze);   // rev 11.11 · R2 : `plaetze` = places PASSAGERS (logic.js l.10), le conducteur n y est pas
  return {
    // Une personne laissee hors groupe (seule, ou sans conducteur possible) fait
    // sa propre fahrt : le compte des voitures reste comparable d un scenario a l autre.
    fahrzeuge: vs.length + einzeln + ohneFahrer,
    gruppen: vs.length, einzeln, ohneFahrer,
    personen: personenImWagen + einzeln + ohneFahrer,
    kmErsparnis: summe("kmErsparnis"), liter: summe("liter"), betrag: summe("betrag"),
    umwegMaxKm: umwegMax,
    // L estimation de la maison (§6.6) : 50 km/h. Dite estimee a l ecran.
    umwegMaxMin: umwegMax == null ? null : fahrMinuten(umwegMax),
    auslastung: auslastungen.length
      ? Math.round(auslastungen.reduce((s, x) => s + x, 0) / auslastungen.length * 100) : null,
    fahrerWechsel: vs.filter((v) => ((v.score && v.score.punkte) || [])
      .some((pk) => pk.grund === "häufiger Fahrerwechsel")).length,
    treffpunkte: [...new Set(vs.map((v) => v.treffpunkt).filter(Boolean))],
    simulation: vs.some((v) => v.simulation),
    gruppenListe: vs.map((v) => ({ fahrer: v.fahrer.name,
      mitfahrer: (v.mitfahrer || []).map((m) => m.name), kennzeichen: v.kennzeichen || null,
      treffpunkt: v.treffpunkt || "" })),
  };
}

/**
 * Les scenarios d UNE direction.
 * @param eingabe  les arguments de `fgAnalyse` (sauf `regeln`)
 * @param regeln   les regles de la maison
 * @returns {{ szenarien: Array, empfohlen: string|null, empfehlungGrund: string }}
 */
export function szenarienFuer(eingabe = {}, regeln = null) {
  const gesehen = new Map();
  for (const stufe of SZENARIO_STUFEN) {
    const r = fgAnalyse({ ...eingabe, regeln: stufenRegeln(regeln, stufe) });
    const sig = signatur(r);
    if (gesehen.has(sig)) { gesehen.get(sig).stufen.push(stufe.id); continue; }
    gesehen.set(sig, { stufen: [stufe.id], fakten: szenarioFakten(r), analyse: r });
  }
  const roh = [...gesehen.values()].sort((a, b) =>
    (b.fakten.fahrzeuge - a.fakten.fahrzeuge) || (a.fakten.ohneFahrer - b.fakten.ohneFahrer));
  const szenarien = roh.slice(0, SZENARIO_BUCHSTABEN.length).map((x, i) => ({
    id: SZENARIO_BUCHSTABEN[i], stufen: x.stufen,
    // Un scenario produit par un reglage dans les limites de la maison
    // (strict ou standard) respecte le detour que la maison a choisi.
    innerhalbRegel: x.stufen.some((s) => s === "streng" || s === "standard"),
    ...x.fakten }));
  // Le meilleur equilibre : parmi ceux qui respectent le detour regle, le plus
  // d economie ; a economie egale, le moins de detour. Rien d inconnu n est
  // compare : sans distance, on ne recommande pas.
  const kandidaten = szenarien.filter((s) => s.innerhalbRegel && s.kmErsparnis != null);
  kandidaten.sort((a, b) => (b.kmErsparnis - a.kmErsparnis)
    || ((a.umwegMaxKm ?? 9e9) - (b.umwegMaxKm ?? 9e9)));
  const empfehlungGrund = (!szenarien.length || szenarien.every((s) => s.gruppen === 0)) ? "keine_gruppe"
    : !kandidaten.length ? "distanz" : "ok";
  return { szenarien, empfohlen: kandidaten.length ? kandidaten[0].id : null, empfehlungGrund };
}

/** Une Schicht vue pour le RETOUR : l heure qui compte est la fin. */
export function rueckEintraege(eintraege = [], fenster = 60) {
  const mit = [], ohneEnde = [];
  for (const e of eintraege || []) {
    if (e && String(e.bis || "").match(/^\d{1,2}[:.]\d{2}/)) mit.push({ ...e, von: e.bis });
    else if (e && e.name) ohneEnde.push(e.name);
  }
  // rev 11.11.2026 · R1 — des fins qui enjambent minuit (23:50 et 00:10) se
  // suivent quand la nuit les separe de moins que la tolerance : la plus grande
  // pause du cadran est le vrai « avant », et ce qui vient apres minuit se lit
  // 24:10 (`minutenVon` le sait) pour rester groupe. Sinon, rien ne bouge.
  const ms = mit.map((e) => minuten(e.von)).sort((a, b) => a - b);
  const ueberNacht = ms.length ? 1440 - ms[ms.length - 1] + ms[0] : 0;
  let schnitt = 0, luecke = ueberNacht;
  for (let i = 1; i < ms.length; i++) if (ms[i] - ms[i - 1] > luecke) { luecke = ms[i] - ms[i - 1]; schnitt = ms[i]; }
  const verschoben = schnitt > 0 && ueberNacht <= (+fenster || 60) ? mit.map((e) => { const m = minuten(e.von);
    return m < schnitt ? { ...e, von: String(Math.floor((m + 1440) / 60)) + ":" + String(m % 60).padStart(2, "0") } : e; }) : mit;
  return { eintraege: verschoben, ohneEnde };
}

const minuten = (hhmm) => {
  const m = String(hhmm || "").match(/^(\d{1,2})[:.](\d{2})/);
  return m ? +m[1] * 60 + +m[2] : null;
};

/**
 * ALLER ET RETOUR. Le retour se separe de l aller quand les fins de Schicht
 * s ecartent de plus que la tolerance de la maison : un seul fait, SU.
 * « Autre Baustelle », « retour Lager » et « passager different » ne se
 * lisent pas dans les donnees d une Baustelle : ils sont dits non evalues.
 */
export function szenarienHinRueck(eingabe = {}, regeln = null) {
  const R = fgRegelnMitStandard(regeln);
  const hin = szenarienFuer(eingabe, regeln);
  const enden = (eingabe.eintraege || []).map((e) => minuten(e && e.bis)).filter((m) => m != null);
  const spanne = enden.length ? (() => { const s = [...enden].sort((a, b) => a - b); let luecke = 1440 - s[s.length - 1] + s[0]; for (let i = 1; i < s.length; i++) luecke = Math.max(luecke, s[i] - s[i - 1]); return 1440 - luecke; })() : null;   // rev 11.11.2026 : l écart se mesure sur le cadran (23:45 et 00:30 = 45 min, pas 23 h 15)
  const getrennt = spanne != null && spanne > (+R.zeitToleranzMin || 60);
  let rueck = null;
  let ohneEnde = [];
  if (getrennt) {
    const re = rueckEintraege(eingabe.eintraege, R.zeitToleranzMin);
    ohneEnde = re.ohneEnde;
    rueck = szenarienFuer({ ...eingabe, eintraege: re.eintraege }, regeln);
  }
  return {
    hin, rueck, getrennt, ohneEnde,
    grund: spanne == null ? "ende_unbekannt" : (getrennt ? "enden_verschieden" : "enden_gleich"),
    spanneMin: spanne,
    nichtGeprueft: ["andere Baustelle", "Rückfahrt zum Lager", "anderer Passagier"],
  };
}
