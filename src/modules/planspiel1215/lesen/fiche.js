// ============================================================
//  PLANSPIEL 1215 · O7 FICHES — la fiche de chaque bâtiment, maison, élément et ligne du catalogue.
//  Onglets « Was ist das? » et « Was passiert hier? » ; pour « Einstellen » (lot O5) et « Was wäre, wenn? » (lot O4),
//  seulement la CLÉ à leur transmettre. Module PUR : aucun React, aucun supabase, aucun fetch. Il ne fait que lire.
//
//  Signature (contrat commun, INTEGRATION.md) :
//    lesenFiche(quellen, { profil, heute, element }) → { stand, eintraege, nichtGemessen }
//    · element = id d'un élément du dessin (« g3 », « prof.qm », « abl.nachtrag », « sig.ln_fehlt »…)
//                ou une ligne du catalogue (« kat:<id> », ou { zeile: "<id>" }) ;
//    · sans element : toutes les fiches (tous les éléments, puis les 1535 lignes).
//
//  LES LECTURES EXISTANTES ATTENDUES (quellen, fournies par l'hôte H1 ; chacune peut manquer → « nicht gelesen ») :
//    · katalog       : les 1535 lignes de docs/ZWILLING-1213/KATALOG-1213.json (= seed de la migration
//                      20261213030000_zwilling_katalog_verteilung.sql), tableau [{ id, d, m, b, e, a, h, art, v, eig }].
//    · signalTexte   : { regel → text } des règles de src/lib/entscheidungen.js
//                      (ENTSCHEIDUNG_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN, SCHALTER_REGELN ; champ « text »).
//    · signalRegeln  : (même source) les objets de règle eux-mêmes { regel, text, ziel, zielJeProfil, nurFuer } — pour les
//                      4 signaux protégés, qui ne passent pas par le catalogue.
//    · geschuetzt    : ZWILLING_GESCHUETZT de src/lib/entscheidungen.js (les 4 signaux protégés : paie, absence).
//    · dispoAllow    : DISPO_ALLOW de src/lib/roles.js (les écrans que chaque profil ouvre) ; un signal protégé va aux
//                      profils qui ouvrent son écran cible (zielFuer), limité à nurFuer s'il existe.
//    · profilNamen   : DROLE_LABEL de src/lib/roles.js.
//  Pour la fiche d'un profil (audit H1 docs/planspiel-1215/audit/befund-profile.json, contrôlé contre le code) :
//    · profilRegelkreise : PROFIL_REGELKREISE de src/modules/zwillingRegler/etape4/profilRegelkreis.js (rôle, objectifs Kap. 11).
//    · hebel             : HEBEL de src/modules/zwillingRegler/leitstand/ziele.js (« Deine Hebel », avec la ligne du catalogue).
//    · startAnsicht      : DROLE_START de src/lib/roles.js (vue de départ) ; ansichtNamen (facultatif) : { vue → libellé }.
//    · kompassSchwerpunkt: KOMPASS_SCHWERPUNKT de src/lib/kompass.js (ce qui est en tête de la liste du profil).
//    · woProfil          : WO_PROFIL de src/modules/tagesbericht/ablaufSicht.js (« Wo? » des pas du profil).
//    · vertretungVorschlag: VERTRETUNG_VORSCHLAG de src/modules/zwillingRegler/vertretungVorschlag.js (la proposition).
//    · vertretungGesetzt : (lecture vivante, facultative) { profil → profil remplaçant | null } : la Vertretung RÉGLÉE.
//    · traeger           : (lecture vivante, facultative) { profil → [noms] } : « Getragen von », montré à la Leitung seule.
//    · schalterStand     : (facultatif) { clé → true | false } lu en production ; absent → « Stand nicht gelesen ».
//    · ablaufModelle : les 53 modèles des Abläufe tels que le serveur les tient (forme de
//                      src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json :
//                      { ablaeufe: [{ id, name, schritte: [{ nr, titel, profil?, teile?, funktion_id, frist_werktage }] }] }),
//                      c'est-à-dire la répartition de src/modules/tagesbericht/profilVerteilungV2.json appliquée en prod
//                      (clés netz:profil_verteilung_1207 et netz:profil_empfang_1206). JAMAIS katalogModelle-1204.gen.json.
//    · soll          : la réponse de sollLesen() (src/modules/zwillingRegler/stundenKetteLaden.js · RPC zwilling_soll_lesen),
//                      { soll: [{ ziel: "gesamt" | "glied:<n>", wert, einheit }] }. Le Soll de la paie (glied:6) n'est JAMAIS lu.
//    · kette         : (facultatif) le résultat de ketteBerechnen (src/modules/zwillingRegler/kettePremium/wahrheit.js),
//                      { glieder: [{ nr, ist, gemessen }] } ; absent → « nicht gemessen », jamais 0.
//  Lus directement (fichiers purs, sans import) :
//    · REGEL_ANKER de src/modules/zwillingRegler/anker.js (règle → ligne du catalogue) ;
//    · ./fiche.gen.json : le relevé figé de la maquette validée V23 (texte de chaque élément, ses liens, son registre
//      « point dessiné → moteur réel »), engendré par scripts/planspiel-1215/fiche-auszug.cjs.
//
//  Règles : la paie est grise, jamais jouée, jamais réglable, jamais chiffrée ; « Std. », jamais « h » ;
//  valeur inconnue → « nicht gemessen » / « nicht gelesen », jamais 0 ; aucun nom de personne ;
//  les noms techniques restent dans le tiroir « Für die Technik ».
// ============================================================
import RELEVE_ROH from "./fiche.gen.json";
import ZUORDNUNG from "./innen/zuordnung.gen.json";

// E8 (LISTE-RESTE-V2-1218 §A) : « retirer la maquette ». La clé est lue par l'HÔTE (lesen/** ne lit aucune clé), qui passe
// l'option `ohneMaquette: true`. Alors la fiche ne sert plus le texte figé du relevé V23 (satz, fakten, wer, kurz, bezug,
// stand « programmiert ») : elle renvoie l'intérieur réel de l'élément (`innen` = l'entrée de lesen/innen/zuordnung.gen.json),
// et tout le reste est « nicht gelesen ». Sans l'option (clé AUS) : la fiche est identique à l'octet.
export const OHNE_MAQUETTE_SCHALTER = "planspiel:ohne_maquette_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
import { elementSaeubern, istUebung, verbotenSetzen, nameSaeubern, LOHN_SATZ_EINSTELLEN } from "./hilfe/ficheSaeubern.js";
import { REGEL_ANKER } from "../../zwillingRegler/anker.js"; import { perfSchalterAn } from "../../../lib/imLeerlauf.js"; export const SAEUBERN_SPAET_SCHALTER = "perf:planspiel_saeubern_spaet_1219";   // le nettoyage du relevé au premier accès (fiche docs/schalter/perf-planspiel-saeubern-spaet-1219.md)

// garde à la lecture : le relevé passe une seconde fois par le nettoyage (aucun chiffre de la maquette, jamais)
verbotenSetzen(RELEVE_ROH.verboten || []);   // les 75 motifs « maquette ≠ prod » de H1 (audit/verboten-1215.json)
const releveSauber = () => Object.fromEntries(Object.entries(RELEVE_ROH.elemente).map(([k, v]) => [k, v && !v.nurRegister ? elementSaeubern(v) : v])); const RELEVE = perfSchalterAn(SAEUBERN_SPAET_SCHALTER) ? (() => { let e = null; return Object.defineProperty({ ...RELEVE_ROH }, "elemente", { get: () => e || (e = releveSauber()), enumerable: true, configurable: true }); })() : { ...RELEVE_ROH, elemente: releveSauber() };   // perf:planspiel_saeubern_spaet_1219 — AUS : nettoyé au chargement du module, comme hier ; AN : au premier accès à elemente (même fonction, même liste verboten, même résultat), jamais au démarrage de l'app (geteilt-spaet)
export const NICHT_GEMESSEN = "nicht gemessen";
export const NICHT_GELESEN = "nicht gelesen";
export const REITER = Object.freeze([
  ["was", "Was ist das?"], ["passiert", "Was passiert hier?"], ["einstellen", "Einstellen"], ["wasWaere", "Was wäre, wenn?"],
]);
const LOHN_SATZ = "Lohn bleibt außen: nur sichtbar. Der Zwilling spielt ihn nie durch und stellt ihn nie ein.";

// les 9 domaines du catalogue (concept, ch. 9 / 1-KONZEPT §9)
export const BEREICH_WORT = Object.freeze({
  planung: "Planung", terrain: "Terrain", ablaeufe: "Abläufe & Koordination", leistung: "LN & Projekte", geld: "Geld",
  ressourcen: "Ressourcen", konformitaet: "Verwaltung & Konformität", kommunikation: "Kommunikation & Smart", zentral: "Wochenplan & Zentrale",
});
// la chaîne de l'heure : qui tient quel Bahnhof (1-KONZEPT §2, plan A)
export const BAHNHOF = Object.freeze({
  1: { label: "Beauftragt", halter: ["projektmanager"] },
  2: { label: "Geplant", halter: ["einsatzleiter"] },
  3: { label: "Bestätigt", halter: ["einsatzleiter"] },
  4: { label: "Durchgeführt", halter: ["einsatzleiter"] },
  5: { label: "Nachgewiesen", halter: ["lnb"] },
  6: { label: "Freigegeben", halter: ["lohn"], lohn: true },
  7: { label: "Bilanz", halter: ["projektmanager", "statistiker"] },
});
const ART_SATZ = {
  aktion: ["Aktion", "Eine Aktion der App: jemand führt sie aus, oder der Zwilling, wenn du es erlaubst."],
  entscheidung: ["Entscheidung", "Eine Entscheidung: sie wartet im Entscheidungsfeld des Profils, das sie treffen darf."],
  meldung: ["Meldung", "Eine Meldung: sie sagt dem Profil, was passiert ist."],
};
// le canal d'une ligne (même règle que la maquette : l'écran nommé dans la colonne b)
const KANAELE = [
  ["Glocke", /Glocke|Benachrichtigung/i], ["Chat", /Chat|Faden|Kanal „|Posteingang/i], ["Wily", /Wily|Josan|Assistent/i],
  ["Entscheidungen", /Entscheidung|Kompass/i], ["Lage und Verlauf", /./],
];
export const kanalVon = (z) => KANAELE.find(([, re]) => re.test(String((z && z.b) || "")))[0];

// ---------- les mots ----------
// ce qui ressemble à du code (même motif que le banc de la maquette, plan-pruefen.cjs)
export const CODE = /[a-zäöü][a-zäöü0-9]*(?:_[a-zäöü0-9]+)+|\b[A-Z]{2,}(?:_[A-Z0-9]+)+\b|\b[a-z]{3,}:[a-z][a-z_0-9#.*]+|\.(?:jsx?|mjs|cjs|sql)\b/;
const CODE_G = new RegExp(CODE.source, "g");
const zahl = (x) => (x == null || Number.isNaN(+x) ? null : Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 }));
export const std = (x) => (x == null ? NICHT_GEMESSEN : `${zahl(x)} Std.`);
const nameProfil = (Q, p) => {
  const k = p === "cockpit" ? "chefin" : p;
  return (Q.profilNamen && Q.profilNamen[k]) || null;
};
/** Un texte de l'app en mots simples : clés de profil → libellé, règles → leur texte, le reste du code → mots. */
export function klar(text, Q = {}) {
  let t = String(text == null ? "" : text);
  t = t.replace(/\bdispo:([a-z_]+)/g, (w, p) => (nameProfil(Q, p) ? `Recht Disposition (${nameProfil(Q, p)})` : w));
  t = t.replace(CODE_G, (w) => {
    if (Q.signalTexte && Q.signalTexte[w]) return `„${Q.signalTexte[w]}“`;
    if (nameProfil(Q, w)) return nameProfil(Q, w);
    if (/\.(jsx?|mjs|cjs|sql)$/.test(w) || /:/.test(w)) return "Code";
    return w.toLowerCase().split("_").filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1)).join("-");
  });
  t = t.replace(/\b(master|chefin|cockpit|teamleiter|einsatzleiter|statistiker|lnb|projektmanager|verwaltung|fuhrpark|kraftstoff|material|unterkunft|fahrgemeinschaft|qm|lohn)\b/g, (w) => nameProfil(Q, w) || w);
  return t.replace(/(\d)\s?h\b/g, "$1 Std.");
}
const sicht = (paare) => paare.filter((p) => p && p[1] != null && p[1] !== "");

// ---------- les lectures ----------
function quellenVon(q) {
  const Q = q || {};
  const katalog = Array.isArray(Q.katalog) ? Q.katalog : null;
  const modelle = Q.ablaufModelle && Array.isArray(Q.ablaufModelle.ablaeufe) ? Q.ablaufModelle.ablaeufe : null;
  const soll = Q.soll && Array.isArray(Q.soll.soll) ? Q.soll.soll : null;
  const kette = Q.kette && Array.isArray(Q.kette.glieder) ? Q.kette.glieder : null;
  const regeln = Array.isArray(Q.signalRegeln) ? Q.signalRegeln : null;
  const signalTexte = Q.signalTexte || (regeln ? Object.fromEntries(regeln.filter((r) => r && r.regel && r.text).map((r) => [r.regel, r.text])) : null);
  return { ...Q, signalTexte, regelNach: regeln ? new Map(regeln.map((r) => [r.regel, r])) : null, katalog, katalogNach: katalog ? new Map(katalog.map((z) => [z.id, z])) : null, modelle, modelleNach: modelle ? new Map(modelle.map((a) => [a.id, a])) : null, sollListe: soll, ketteListe: kette };
}
/** Les profils d'une étape : le profil, ou les parties ; une étape sans profil va au porteur de la fonction. */
export function schrittProfile(s) {
  if (s && s.profil) return [s.profil];
  if (s && Array.isArray(s.teile) && s.teile.length) return [...new Set(s.teile.map((t) => t.profil).filter(Boolean))];
  return [];
}
/** Les étapes et les Abläufe d'un profil (une étape à parties compte une fois par profil distinct). */
export function profilSchritte(modelle, p) {
  if (!modelle) return null;
  const schritte = [], ablaeufe = [];
  for (const a of modelle) for (const s of a.schritte || []) if (schrittProfile(s).includes(p)) { schritte.push({ ablauf: a.id, nr: s.nr, titel: s.titel, teile: !s.profil }); if (!ablaeufe.includes(a.id)) ablaeufe.push(a.id); }
  return { schritte, ablaeufe };
}
/** Les lignes du catalogue reçues par un profil (colonne v ; cockpit = Geschäftsführung). */
export function zeilenAn(katalog, p) {
  if (!katalog) return null;
  return katalog.filter((z) => (z.v || []).some((x) => (x === "cockpit" ? "chefin" : x) === p));
}
const istLohnZeile = (z) => (z.v || [])[0] === "lohn" || z.d === "lohn" || /lohn/i.test(z.m || "");

// ---------- la fiche d'une ligne du catalogue ----------
function zeileFiche(Q, z) {
  const lohn = istLohnZeile(z), [artWort, satz] = ART_SATZ[z.art] || ["Zeile", "Eine Zeile des Katalogs."];
  const wer = (z.v || []).map((p) => (p === "cockpit" ? "chefin" : p)).filter((p, n, l) => l.indexOf(p) === n);
  const name = klar(String(z.e || "").replace(/^[^\p{L}\p{N}„(]+/u, ""), Q);
  return {
    id: `kat:${z.id}`, art: "zeile", familie: `Zeile im Katalog · ${BEREICH_WORT[z.d] || klar(z.d, Q)}`, name, pille: lohn ? "Lohn · nur sichtbar" : artWort, lohn,
    reiter: {
      was: { satz, schutz: lohn ? LOHN_SATZ : null, fakten: sicht([["Art", artWort], ["Bereich", BEREICH_WORT[z.d] || null], ["Von der Inhaberin gewählt", z.eig ? "ja" : null]]) },
      passiert: {
        fakten: sicht([["Fenster der App", klar(z.b, Q)], ["Kommt über", kanalVon(z)], ["Ausgelöst durch", klar(z.a, Q)], ["Heute zuständig", klar(z.h, Q)]]),
        abschnitte: [{ titel: "Wer es bekommt", eintraege: wer.map((p, n) => ({ text: nameProfil(Q, p) || NICHT_GELESEN, ziel: `prof.${p}`, extra: n === 0 ? "zuerst" : "auch" })) }],
        hinweis: `Eine von ${Q.katalog.length} Zeilen des Katalogs: die eine Verteiltabelle der App.`,
      },
      einstellen: lohn ? { schluessel: null, grund: LOHN_SATZ_EINSTELLEN } : { schluessel: { ort: "org.haende", zeile: z.id, bereich: z.d, art: z.art }, grund: null },
      wasWaere: lohn ? { schluessel: null, grund: "Lohn wird nie durchgespielt." } : { schluessel: { ort: "kat", zeile: z.id }, grund: null },
    },
    technik: sicht([["Zeile", z.id], ["Modul", z.m], ["Bereich", z.d], ["Ausgelöst durch", z.a], ["Zuständig", z.h], ["Empfänger", (z.v || []).join(", ")]]),
    quellen: ["katalog", "profilNamen", "signalTexte"],
  };
}

// ---------- la fiche d'un élément ----------
const GEBAUT = (p) => (p === false ? "Noch nicht gebaut (im Konzept vorgesehen)" : p === "teil" ? "Teilweise gebaut" : "Gebaut und in der App");
const gruppiert = (ids) => {
  const G = new Map();
  for (const x of ids) { const e = RELEVE.elemente[x]; const g = (e && e.gruppe) || "Weitere"; if (!G.has(g)) G.set(g, []); G.get(g).push({ text: elementName(x), ziel: x }); }
  return [...G.entries()].sort((a, b) => b[1].length - a[1].length).map(([titel, eintraege]) => ({ titel, eintraege }));
};
function elementName(id, Q = {}) {
  let m;
  if ((m = /^sig\.(.+)$/.exec(id)) && Q.signalTexte && Q.signalTexte[m[1]]) return Q.signalTexte[m[1]];
  if ((m = /^prof\.(.+)$/.exec(id)) && nameProfil(Q, m[1])) return nameProfil(Q, m[1]);
  if ((m = /^abl\.(.+)$/.exec(id)) && Q.modelleNach && Q.modelleNach.get(m[1])) return Q.modelleNach.get(m[1]).name;
  // un objectif ou un Hebel : le texte exact de l'app (PROFIL_REGELKREISE, HEBEL), retrouvé par son texte nettoyé
  if ((m = /^(ziel|hebel)\.([a-z_]+)\.\d+$/.exec(id))) {
    const e0 = RELEVE.elemente[id], kern = e0 && e0.name ? e0.name.replace(/^(?:Ziel|Hebel)\s*·\s*/, "") : "";
    const liste = m[1] === "ziel" ? (Q.profilRegelkreise && Q.profilRegelkreise[m[2]] && Q.profilRegelkreise[m[2]].ziele) || [] : (Q.hebel && Q.hebel[m[2]]) || [];
    const treffer = kern && liste.find((x) => nameSaeubern(x.text) === kern);
    if (treffer) return `${m[1] === "ziel" ? "Ziel" : "Hebel"} · ${treffer.text}`;
  }
  const e = RELEVE.elemente[id];
  if (e && e.name) return e.name;
  if (e && e.motor && e.motor.schirm) return `Eintrag im Fenster „${fensterWort(e.motor.schirm)}“`;
  return id;
}

function bahnhofKreis(Q, n, nicht) {
  const b = BAHNHOF[n];
  if (b.lohn) return { ziel: null, gemessen: null, abstand: null, werHandelt: b.halter.map((p) => nameProfil(Q, p) || NICHT_GELESEN).join(", "), schutz: LOHN_SATZ };
  const s = Q.sollListe ? Q.sollListe.find((x) => x.ziel === `glied:${n}`) || null : null;
  const ziel = !Q.sollListe ? NICHT_GELESEN : s && s.einheit === "anteil" && typeof s.wert === "number" ? `${zahl(Math.round(s.wert * 1000) / 10)} %` : s && typeof s.wert === "number" ? `${zahl(s.wert)}` : "noch keins eingestellt";
  if (!Q.sollListe) nicht.push(`g${n}:ziel`);
  const g = Q.ketteListe ? Q.ketteListe.find((x) => x.nr === n) : null;
  // KORREKTUR 16.12 (INHALT) : l'Ist du Leitstand (gliedAnzeige, leitstand/kette.js) — g.ist quand des heures sont offen, sinon g.wirksam
  const istWert = g && g.gemessen === true && "istQuelle" in g ? g.istQuelle : g && g.gemessen === true ? (g.offen > 0 || typeof g.wirksam !== "number" ? g.ist : g.wirksam) : null;   // une chaîne sans wirksam (ketteBerechnen) : g.ist
  const gemessen = typeof istWert === "number" && Number.isFinite(istWert) ? std(istWert) : NICHT_GEMESSEN;
  if (gemessen === NICHT_GEMESSEN) nicht.push(`g${n}:gemessen`);
  return { ziel, gemessen, abstand: gemessen === NICHT_GEMESSEN ? NICHT_GEMESSEN : null, werHandelt: b.halter.map((p) => nameProfil(Q, p) || NICHT_GELESEN).join(", "), schutz: null };
}

// les écrans propres d'un profil de bureau (code de la prod ; leur clé reste dans « Für die Technik »)
export const EIGENE_ANSICHTEN = Object.freeze([
  { name: "Mein Regelkreis", wo: "Lage", schalter: "zwilling:profil_regelkreis_1213", datei: "src/modules/zwillingRegler/etape4/profilRegelkreis.js" },
  { name: "Mein Zwilling", wo: "Lage", schalter: null, datei: "src/modules/zwillingRegler/premium/GewichtPremium.jsx" },
  { name: "Mein digitaler Zwilling", wo: "Menü", schalter: "zwilling:mein_zwilling_1205", datei: "src/modules/tagesbericht/components/MeinZwilling.jsx" },
  { name: "Cockpit · Mein Teil des Netzes", wo: "Mein Tagesbericht", schalter: "netz:cockpit_alle_1204", datei: "src/modules/tagesbericht/cockpitAlle.js", nurLesen: true },
]);
export const LEITUNG = Object.freeze(["chefin", "master"]);
const schalterWort = (Q, k) => (!k ? "in der App" : !Q.schalterStand || typeof Q.schalterStand[k] !== "boolean" ? "Stand nicht gelesen" : Q.schalterStand[k] ? "in der Produktion an" : "in der Produktion aus");
// un pas de paie ou d'argent : titre seul, « Bleibt bei dir » (AutopilotNurTitel.jsx), jamais caché, jamais de geste
const schrittKlasse = (s) => (s.klasse === "paie" || s.profil === "lohn" || s.funktion_id === "personal_lohn" ? "Lohn" : s.klasse === "geld" || s.schutz === "geld" ? "Geld" : null);
function profilEigenes(Q, p, nicht, viewer) {
  const A = [], rk = Q.profilRegelkreise && Q.profilRegelkreise[p], hb = Q.hebel && Q.hebel[p];
  if (!Q.profilRegelkreise) nicht.push(`prof.${p}:ziele`);
  else if (rk) A.push({ titel: "Meine Ziele", wert: `${(rk.ziele || []).length}`, anzahl: (rk.ziele || []).length, eintraege: (rk.ziele || []).map((z) => ({ text: z.text })) });
  if (!Q.hebel) nicht.push(`prof.${p}:hebel`);
  else if (hb) A.push({ titel: "Deine Hebel", wert: `${hb.length}`, anzahl: hb.length, eintraege: hb.map((h) => ({ text: h.text, ziel: h.katalog ? `kat:${h.katalog}` : null })) });
  A.push({ titel: "Deine eigenen Fenster", anzahl: EIGENE_ANSICHTEN.length, eintraege: EIGENE_ANSICHTEN.map((a) => ({ text: a.name, extra: `${a.wo} · ${schalterWort(Q, a.schalter)}${a.nurLesen ? " · nur zum Lesen" : ""}` })) });
  const ks = Q.kompassSchwerpunkt && Q.kompassSchwerpunkt[p];
  if (!Q.kompassSchwerpunkt) nicht.push(`prof.${p}:kompass`);
  else if (ks && ks.length) A.push({ titel: "Oben in deiner Liste (Kompass)", anzahl: ks.length, eintraege: ks.map((r) => ({ text: (Q.signalTexte && Q.signalTexte[r]) || NICHT_GELESEN, ziel: `sig.${r}` })) });
  // la Vertretung réglée d'abord ; la proposition seulement à côté
  const vg = Q.vertretungGesetzt, vv = Q.vertretungVorschlag && Q.vertretungVorschlag[p];
  const gesetzt = !vg ? NICHT_GELESEN : vg[p] ? nameProfil(Q, vg[p]) || NICHT_GELESEN : "keine eingestellt";
  if (!vg) nicht.push(`prof.${p}:vertretung`);
  A.push({ titel: "Vertretung", wert: gesetzt, eintraege: [
    ...(vg && vg[p] ? [{ text: nameProfil(Q, vg[p]) || NICHT_GELESEN, ziel: `prof.${vg[p]}`, extra: "eingestellt" }] : []),
    ...(vv ? [{ text: nameProfil(Q, vv) || NICHT_GELESEN, ziel: `prof.${vv}`, extra: "Vorschlag der App" }] : []),
  ], hinweis: Q.rechte1223 === true ? "Einstellen können Administrator, Geschäftsführung und Einsatzleitung." : "Einstellen kann nur die Geschäftsführung oder der Administrator." });
  if (LEITUNG.includes(viewer)) {
    const t = Q.traeger && Q.traeger[p];
    A.push({ titel: "Getragen von", wert: !Q.traeger ? NICHT_GELESEN : Array.isArray(t) && t.length ? `${t.length}` : "niemand", eintraege: Array.isArray(t) ? t.map((n) => ({ text: String(n) })) : [] });
  }
  if (Q.modelle) {
    const bleibt = [];
    for (const a of Q.modelle) for (const s of a.schritte || []) if (schrittProfile(s).includes(p) && schrittKlasse(s)) bleibt.push({ text: s.titel, extra: `${a.name} · Schritt ${s.nr} von ${a.schritte.length} · ${schrittKlasse(s)}` });
    if (bleibt.length) A.push({ titel: "Bleibt bei dir", wert: `${bleibt.length}`, anzahl: bleibt.length, hinweis: "Lohn und Geld laufen nicht automatisch. Bearbeite sie in ihrem Bereich.", eintraege: bleibt });
  }
  return A;
}
function passiertMitarbeiter() {
  return [
    { titel: "In der Mitarbeiter-App", eintraege: ["Heute", "Plan", "Stunden", "Team", "Tank", "Material"].map((t) => ({ text: t })) },
    { titel: "Mein digitaler Zwilling (Karte auf „Heute“)", hinweis: "„Dein Stand“ für den Tag; „Als Nächstes“ öffnet das passende Fenster. Kein Betrag auf dieser Karte.",
      eintraege: ["Schicht", "Fahrt", "Unterkunft", "Material", "Dokumente"].map((t) => ({ text: t, extra: "bereit · zu tun · bitte prüfen · dringend · noch nicht bekannt" })) },
  ];
}
function passiertSakra() {
  return [{ titel: "Eine Rolle, kein Profil", hinweis: "Sakra ist, wer in einer seiner Schichten die Funktion hat, die den Leistungsnachweis trägt. Er benutzt die Mitarbeiter-App.", eintraege: [{ text: "Mitarbeiter-App", ziel: "prof.mitarbeiter" }] }];
}
function passiertProfil(Q, p, nicht) {
  const A = [];
  const ps = profilSchritte(Q.modelle, p);
  if (!ps) { nicht.push(`prof.${p}:schritte`); A.push({ titel: "Meine Schritte in den Abläufen", wert: NICHT_GELESEN, eintraege: [] }); }
  else A.push({ titel: "Meine Schritte in den Abläufen", wert: `${ps.schritte.length} Schritte in ${ps.ablaeufe.length} Abläufen`, anzahl: ps.schritte.length, ablaeufe: ps.ablaeufe.length,
    eintraege: ps.ablaeufe.map((a) => ({ text: Q.modelleNach.get(a).name, ziel: `abl.${a}`, extra: `${ps.schritte.filter((s) => s.ablauf === a).length} Schritt(e)` })) });
  const bh = Object.entries(BAHNHOF).filter(([, b]) => b.halter.includes(p)).map(([n, b]) => ({ text: `${n} · ${b.label}`, ziel: `g${n}` }));
  if (bh.length) A.push({ titel: "Meine Bahnhöfe", eintraege: bh });
  const an = zeilenAn(Q.katalog, p);
  if (!an) nicht.push(`prof.${p}:zeilen`);
  else { const nachArt = { aktion: 0, entscheidung: 0, meldung: 0 }; an.forEach((z) => { nachArt[z.art] = (nachArt[z.art] || 0) + 1; }); // garde:null-ok compteur (x || 0) + 1, pas une donnée absente
    A.push({ titel: "Was bei mir ankommt (Katalog)", wert: `${an.length} Zeilen`, anzahl: an.length, eintraege: Object.entries(nachArt).map(([k, v]) => ({ text: (ART_SATZ[k] || [k])[0], extra: String(v) })) }); }
  const sig = Object.entries(REGEL_ANKER).filter(([, a]) => { const z = Q.katalogNach && Q.katalogNach.get(a.id); return z && (z.v || []).some((x) => (x === "cockpit" ? "chefin" : x) === p); }).map(([r]) => r);
  if (Q.katalogNach) A.push({ titel: "Meine Signale", wert: `${sig.length}`, anzahl: sig.length, eintraege: sig.map((r) => ({ text: (Q.signalTexte && Q.signalTexte[r]) || NICHT_GELESEN, ziel: `sig.${r}` })) });
  return A;
}

function passiertAblauf(Q, aid, nicht) {
  const a = Q.modelleNach && Q.modelleNach.get(aid);
  if (!a) { nicht.push(`abl.${aid}:schritte`); return [{ titel: "Die Schritte", wert: NICHT_GELESEN, eintraege: [] }]; }
  return [{ titel: "Die Schritte", wert: `${a.schritte.length} Schritte`, anzahl: a.schritte.length,
    eintraege: a.schritte.map((s) => { const ps = schrittProfile(s), lohn = ps.includes("lohn");
      return { text: `${s.nr} · ${s.titel}`, wer: ps.length ? ps.map((p) => nameProfil(Q, p) || NICHT_GELESEN).join(" + ") : "Träger der Funktion an diesem Tag", ziel: ps.length === 1 ? `prof.${ps[0]}` : null,
        extra: s.frist_werktage != null ? `Frist: ${s.frist_werktage} ${s.frist_werktage === 1 ? "Werktag" : "Werktage"}` : null, lohn }; }) }];
}

/** Un signal protégé (paie, absence) : le catalogue ne l'ouvre jamais ; il va aux profils qui ouvrent son écran cible. */
export function geschuetztEmpfaenger(Q, regel) {
  const r = Q.regelNach && Q.regelNach.get(regel);
  if (!r || !Q.dispoAllow) return null;
  return Object.keys(Q.dispoAllow).filter((p) => {
    const ziel = (r.zielJeProfil && r.zielJeProfil[p]) || r.ziel, l = Q.dispoAllow[p];
    return Array.isArray(l) && l.includes(ziel) && (!Array.isArray(r.nurFuer) || r.nurFuer.includes(p));
  });
}
function passiertSignal(Q, regel, nicht) {
  if ((Array.isArray(Q.geschuetzt) ? Q.geschuetzt : GESCHUETZT_STANDARD).includes(regel)) {
    const wer = geschuetztEmpfaenger(Q, regel);
    if (!wer) { nicht.push(`sig.${regel}:empfaenger`); return [{ titel: "Wer es bekommt", wert: NICHT_GELESEN, eintraege: [], geschuetzt: true }]; }
    return [{ titel: "Wer es bekommt", wert: `${wer.length} Profile`, anzahl: wer.length, geschuetzt: true, hinweis: "Geschützt: geht nur an die Profile, die das Fenster dazu öffnen dürfen.",
      eintraege: wer.map((p) => ({ text: nameProfil(Q, p) || NICHT_GELESEN, ziel: `prof.${p}` })) }];
  }
  const a = REGEL_ANKER[regel], z = a && Q.katalogNach ? Q.katalogNach.get(a.id) : null, A = [];
  if (!a) { A.push({ titel: "Zeile im Katalog", wert: "keine Zeile zugeordnet", eintraege: [] }); return A; }
  if (!Q.katalogNach) { nicht.push(`sig.${regel}:empfaenger`); A.push({ titel: "Wer es bekommt", wert: NICHT_GELESEN, eintraege: [] }); return A; }
  const wer = z ? (z.v || []).map((p) => (p === "cockpit" ? "chefin" : p)).filter((p, n, l) => l.indexOf(p) === n) : [];
  A.push({ titel: "Wer es bekommt", wert: `${wer.length} Profile`, anzahl: wer.length, eintraege: wer.map((p) => ({ text: nameProfil(Q, p) || NICHT_GELESEN, ziel: `prof.${p}` })) });
  if (z) A.push({ titel: "Zeile im Katalog", eintraege: [{ text: klar(z.e, Q), ziel: `kat:${z.id}`, extra: a.sicher ? null : "Zuordnung nicht sicher" }] });
  return A;
}

// la source interdite de la répartition (SOURCES.md §3) : jamais nommée comme moteur d'un Ablauf
const VERBOTEN_DATEI = /katalogModelle-1204\.gen\.json/;
const VERBOTEN_TEXT = /(?:src\/lib\/zwilling\/)?katalogModelle-1204\.?[Gg]en[. ]json(?:#[a-z_]+)?/g;
const ohneVerboten = (v) => String(v == null ? "" : v).replace(VERBOTEN_TEXT, "src/modules/tagesbericht/profilVerteilungV2.json");
// un fait dont la valeur est un chemin de fichier va au tiroir « Für die Technik »
const PFAD = /\b(?:src|docs|supabase|scripts)\/\S+/;
// les 4 signaux protégés (src/lib/entscheidungen.js#ZWILLING_GESCHUETZT) — repli si la lecture manque : jamais par le catalogue
export const GESCHUETZT_STANDARD = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen"]);
const ABLAUF_MOTOR = { datei: "src/modules/tagesbericht/profilVerteilungV2.json", funktion: "netz_profil_verteilung_lesen (profilVerteilungRepository.lesen)" };
// le nom d'un écran, lisible : sans parenthèses ni chemin ; un écran d'exercice ne garde que son premier mot
const fensterWort = (sch) => {
  if (!sch) return "";
  const t = String(sch).replace(/\s*\([^)]*\)/g, "").trim();
  return istUebung(t) || PFAD.test(t) || CODE.test(t) ? t.split("›")[0].trim() : t;
};
// la phrase d'un Ablauf, recalculée sur les modèles de la prod (jamais le nombre de la maquette)
function ablaufSatz(Q, m) {
  if (!m || m[1] !== "abl" || !Q.modelleNach) return "";
  const a = Q.modelleNach.get(m[2]);
  if (!a) return "";
  const n = a.schritte.length, ohne = a.schritte.filter((s) => !schrittProfile(s).length).length;
  return `Ablauf „${a.name}“: ${n} ${n === 1 ? "Schritt" : "Schritte"}.${ohne ? ` ${ohne === 1 ? "Ein Schritt geht" : `${ohne} Schritte gehen`} an den Träger der Funktion an diesem Tag.` : ""}`;
}
/** Un élément du relevé sans la maquette : la structure (nom, maison, famille, renvoi au code) reste, le texte figé part. */
function ohneMaquette(e) {
  if (!e) return e;
  const { satz, fakten, wer, kurz, bezug, programmiert, ...rest } = e;
  void satz; void fakten; void wer; void kurz; void bezug; void programmiert;
  return { ...rest, fakten: [], bezug: [], nurRegister: false, programmiert: null };
}

function elementFiche(Q, id, nicht, viewer = null, ohne = false) {
  const roh = ohne ? ohneMaquette(RELEVE.elemente[id]) : RELEVE.elemente[id];
  const e = roh && roh.motor && VERBOTEN_DATEI.test(roh.motor.datei || "") ? { ...roh, motor: { ...roh.motor, ...ABLAUF_MOTOR } } : roh;
  if (!e) return null;
  const m = /^(prof|abl|sig)\.(.+)$/.exec(id), gn = /^g(\d)$/.exec(id);
  const lohn = !!e.lohn || id === "prof.lohn" || (gn && BAHNHOF[+gn[1]].lohn) || false;
  // sans la maquette : une entité INVENTÉE (nom de l'Übungswelt dans le relevé brut, ou « Baustelle A/B/C ») n'a pas de nom
  const roh0 = RELEVE_ROH.elemente[id];
  const erfunden = ohne && (/^bs\./.test(id) || istUebung(roh0 && roh0.name) || istUebung(roh0 && roh0.kurz));
  const name = erfunden ? NICHT_GELESEN : elementName(id, Q);
  if (!e.name) nicht.push(`${id}:text`);
  const fakten = (e.fakten || []).filter(([, v]) => !PFAD.test(String(v)));
  const technik = sicht([...(e.technik || []).map(([k, v]) => [k, ohneVerboten(v)]), ...(e.fakten || []).filter(([, v]) => PFAD.test(String(v))).map(([k, v]) => [k, ohneVerboten(v)]), e.schluessel ? ["Schalter", e.schluessel] : null,
    ...(e.motor ? [["Datei", e.motor.datei && e.motor.datei !== "—" ? e.motor.datei : null], ["Funktion im Code", e.motor.funktion ? ohneVerboten(e.motor.funktion) : null], ["Fenster", e.motor.schirm], ["Weg", e.motor.route], ["Komponente", e.motor.komponente]] : []), ["Element", id]]);
  const was = {
    satz: ablaufSatz(Q, m) || e.satz || (m && m[1] === "prof" && Q.profilRegelkreise && Q.profilRegelkreise[m[2]] ? Q.profilRegelkreise[m[2]].rolle : "") || (e.motor && fensterWort(e.motor.schirm) ? `Ein Teil des Fensters „${fensterWort(e.motor.schirm)}“ der App.` : NICHT_GELESEN),
    schutz: lohn ? LOHN_SATZ : null, stand: ohne ? NICHT_GELESEN : e.nurRegister ? "Gebaut und in der App" : GEBAUT(e.programmiert),
    wer: e.wer || null, heim: e.heim && e.heim !== id ? { text: elementName(e.heim, Q), ziel: e.heim } : null,
    fakten: fakten.map(([k, v]) => [klar(k, Q), klar(v, Q)]),
    kreis: gn ? bahnhofKreis(Q, +gn[1], nicht) : null,
  };
  if (m && m[1] === "prof" && nameProfil(Q, m[2])) {
    const p = m[2], rk = Q.profilRegelkreise && Q.profilRegelkreise[p], st = Q.startAnsicht && Q.startAnsicht[p];
    was.fakten = sicht([["Rolle", rk ? rk.rolle : null], ["Startet in", st ? (Q.ansichtNamen && Q.ansichtNamen[st]) || "seiner Fachansicht" : null],
      ["Wo?", Q.woProfil ? Q.woProfil[p] || "kein eigener Ort: „Wo?“ steht beim Schritt" : null], ...was.fakten]);
    if (st) technik.push(["Startansicht", st]);
    for (const a of EIGENE_ANSICHTEN) technik.push([`Fenster „${a.name}“`, [a.schalter, a.datei].filter(Boolean).join(" · ")]);
  }
  let abschnitte = [];
  if (m && m[1] === "abl") abschnitte = passiertAblauf(Q, m[2], nicht);   // un Ablauf de paie reste visible (ses pas en gris), jamais joué
  else if (m && m[1] === "sig") abschnitte = passiertSignal(Q, m[2], nicht);   // un signal de paie : qui le reçoit, jamais un montant
  else if (id === "prof.mitarbeiter") abschnitte = passiertMitarbeiter();
  else if (id === "prof.sakra") abschnitte = passiertSakra();
  else if (m && m[1] === "prof" && nameProfil(Q, m[2])) abschnitte = [...(lohn ? [{ titel: "Sichtbar, nie gespielt", eintraege: [{ text: "Bahnhof 6 · Freigegeben" }, { text: "Selbstständigkeit: immer Stufe 1" }, { text: "Soll, Frist, Vertretung und Träger: stellt die Leitung im Lohnbereich der App ein, nie hier" }] }] : []), ...passiertProfil(Q, m[2], nicht), ...profilEigenes(Q, m[2], nicht, viewer)];
  else if (lohn) abschnitte = [{ titel: "Sichtbar, nie gespielt", eintraege: [{ text: "Bahnhof 6 · Freigegeben" }, { text: "Selbstständigkeit: immer Stufe 1" }, { text: "Autopilot: keine Domäne für den Lohn" }] }];
  else if (m && m[1] === "prof") abschnitte = passiertProfil(Q, m[2], nicht);
  else if (gn) abschnitte = [{ titel: "Wer diesen Bahnhof hält", eintraege: BAHNHOF[+gn[1]].halter.map((p) => ({ text: nameProfil(Q, p) || NICHT_GELESEN, ziel: `prof.${p}`, extra: "hält ihn" })) }];
  const bezug = (e.bezug || []).filter((x) => RELEVE.elemente[x]);
  const verbunden = gruppiert(bezug).map((g) => ({ ...g, eintraege: g.eintraege.map((x) => ({ ...x, text: elementName(x.ziel, Q) })) }));
  const ort = e.ort ? id : e.heim || null;
  return {
    id, art: e.ort ? "ort" : "element", familie: e.gruppe || "Weitere", name,
    // le kurz d'un profil : la phrase de rôle de l'app (PROFIL_REGELKREISE), jamais celle de la maquette
    kurz: lohn ? LOHN_SATZ_EINSTELLEN : m && m[1] === "prof" && Q.profilRegelkreise && Q.profilRegelkreise[m[2]] ? Q.profilRegelkreise[m[2]].rolle : e.kurz || "", pille: lohn ? "Lohn · nur sichtbar" : null, lohn,
    reiter: {
      was,
      passiert: { abschnitte, verbunden, hinweis: abschnitte.length || verbunden.length ? null : "Für dieses Element ist nichts weiter hinterlegt." },
      einstellen: lohn ? { schluessel: null, grund: LOHN_SATZ_EINSTELLEN } : { schluessel: { ort, element: id }, grund: e.ort ? null : "Eingestellt wird am Ort im Bild." },
      wasWaere: lohn ? { schluessel: null, grund: "Lohn wird nie durchgespielt." } : { schluessel: { ort, element: id }, grund: null },
    },
    technik,
    ...(ohne ? { innen: ZUORDNUNG.elemente[id] || { keinInneres: "kein Inneres (nicht in der Tabelle)" }, maquette: false } : {}),
    quellen: [ohne ? "innen/zuordnung.gen.json" : "fiche.gen.json", ...(m || gn ? ["profilNamen"] : []), ...(m && m[1] === "prof" ? ["ablaufModelle", "katalog", "signalTexte", "profilRegelkreise", "hebel", "startAnsicht", "kompassSchwerpunkt", "woProfil", "vertretungVorschlag", "vertretungGesetzt", "traeger", "schalterStand"] : []), ...(m && m[1] === "abl" ? ["ablaufModelle"] : []), ...(m && m[1] === "sig" ? ["signalTexte", "katalog", "geschuetzt", "dispoAllow"] : []), ...(gn ? ["soll", "kette"] : [])],
  };
}

/** Toutes les ids d'éléments que la fiche connaît (relevé de la maquette V23 ∪ registre element-motor). */
export const ELEMENT_IDS = Object.freeze(Object.keys(perfSchalterAn(SAEUBERN_SPAET_SCHALTER) ? RELEVE_ROH.elemente : RELEVE.elemente)); export const ficheVorwaermen = () => { void RELEVE.elemente; return true; };   // perf:planspiel_saeubern_spaet_1219 AN : les mêmes clés, dans le même ordre, sans nettoyer (releveSauber garde les clés)

export function lesenFiche(quellen, { profil = null, heute = null, element = null, ohneMaquette: ohne = false } = {}) {
  const Q = quellenVon(quellen), nicht = [];
  if (!Q.katalog) nicht.push("katalog");
  if (!Q.modelle) nicht.push("ablaufModelle");
  if (!Q.signalTexte) nicht.push("signalTexte");
  if (!Q.profilNamen) nicht.push("profilNamen");
  if (!Q.dispoAllow || !Q.geschuetzt || !Q.regelNach) nicht.push("geschuetzteSignale");
  const stand = heute || null;
  const zeileId = element && typeof element === "object" ? element.zeile : typeof element === "string" && element.startsWith("kat:") ? element.slice(4) : null;
  let eintraege = [];
  if (zeileId != null) {
    const z = Q.katalogNach && Q.katalogNach.get(zeileId);
    if (z) eintraege = [zeileFiche(Q, z)];
    else nicht.push(`kat:${zeileId}`);
  } else if (element) {
    const f = elementFiche(Q, element, nicht, profil, ohne === true);
    if (f) eintraege = [f]; else nicht.push(String(element));
  } else {
    eintraege = ELEMENT_IDS.map((id) => elementFiche(Q, id, nicht, profil, ohne === true)).filter(Boolean);
    if (Q.katalog) eintraege = eintraege.concat(Q.katalog.map((z) => zeileFiche(Q, z)));
  }
  if (profil) eintraege = eintraege.map((f) => ({ ...f, du: f.id === `prof.${profil}` }));
  return { stand, eintraege, nichtGemessen: [...new Set(nicht)] };
}
