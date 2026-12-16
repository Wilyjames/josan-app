// ============================================================
//  PLANSPIEL 1215 · LOT O1 — LECTEUR « ABLÄUFE » : les Abläufe et leurs pas par profil, et « Du bist dran ».
//  Module PUR : aucun import React, supabase ou fetch. Entrée = objets déjà chargés par l'hôte (H1), sortie = JSON simple.
//
//  QUELLEN attendues (nom exact dans le code de la prod 6346443653) :
//   · quellen.verteilung   = src/modules/tagesbericht/profilVerteilungV2.json (import statique, le fichier tel quel ;
//                            LA source de la répartition, migration 20261207120700). Absent : le fichier est importé ici.
//                            Jamais src/lib/zwilling/katalogModelle-1204.gen.json#funktionen (fonction → 1 profil).
//   · quellen.schalter     = { "netz:profil_verteilung_1207", "netz:profil_empfang_1206", "netz:profil_teile_1206" }
//                            → la valeur de schalterAn(<clé>) de src/lib/schalterKarte.js (true seulement si « an »).
//                            Prod 15.12 : les trois « an » (docs/schalter/ETAT-CIBLE.md). Absente : « nicht gelesen ».
//   · quellen.modelle      = ablaufRepository.lesen() de src/modules/tagesbericht/ablaufRepository.js
//                            (RPC tagesbericht_ablaeufe_lesen, Leitung seulement) → [Ablauf] ou { fehler }.
//                            Facultatif : donne seulement la fonction et la Frist de chaque pas. Sans lui : « nicht gelesen ».
//   · quellen.dossiers     = ablaufGesten.liste() de src/modules/tagesbericht/ablaufRepository.js
//                            (state:ketten + state:koordination, folgeLage de ablauf.js) → { ketten: [{ kette, lage }] } ou { fehler }.
//                            Pour « Du bist dran » / « Kommt bald zu dir ». Absent ou { fehler } : « nicht gelesen ».
//   · quellen.meinZwilling = { profil: <rôle de la personne connectée>, antwort: meinZwillingProfilLesen(tagesberichtRepository) }
//                            de src/modules/zwillingRegler/q2/meinZwillingProfil.js (RPC zwilling_mein_zwilling_profil_lesen, repli
//                            tagesbericht_mein_zwilling_lesen). LA source de « Du bist dran » pour SON profil : la file servie au serveur
//                            (paie / geld jamais dans `schritte` ; en titre seul dans `schritte_nur_titel` → « Bleibt bei dir »).
//   · quellen.verteilungLesung = profilVerteilungRepository.lesen() de src/modules/tagesbericht/profilVerteilung.js
//                            (RPC netz_profil_verteilung_lesen, Leitung) : `versionen` dit si une version après la v2 (v3) s'applique.
//                            v3 appliquée + modelle lus → profils lus dans les Vorlagen ; v3 appliquée sans modelle → nicht gemessen.
//   · quellen.profilNamen  = DROLE_LABEL de src/lib/roles.js (le nom allemand de chaque profil). Absent : le code du profil.
//
//  Règles (contrat docs/planspiel-1215/INTEGRATION.md, fond V23) :
//   · 53 Abläufe, 252 pas : les 242 pas de la v2 (profil OU teile), le pas neuf (« neu ») et les 9 pas que la v2 n'a pas
//     pu répartir (« nicht_anwendbar » : garde Lohn ou quatre yeux). Ces 9 vont au DÉTENTEUR DE LA FONCTION ce jour-là
//     (ablauf.js : tagesbericht_ablauf_empfaenger) : ils ne sont comptés chez aucun profil, et jamais nommés.
//   · Lohnbuchhaltung : ses pas sont visibles, gris (geschuetzt), jamais joués ; pas de « Du bist dran » pour elle.
//   · Valeur inconnue → nichtGemessen, jamais 0. Textes en allemand simple, « du ». Aucun nom de personne.
// ============================================================
import V2_DATEI from "../../tagesbericht/profilVerteilungV2.json";

export const ABLAEUFE_SCHLUESSEL = Object.freeze(["netz:profil_verteilung_1207", "netz:profil_empfang_1206", "netz:profil_teile_1206"]);
export const ABLAEUFE_QUELLE = "src/modules/tagesbericht/profilVerteilungV2.json";

const LOHN = "lohn";
const FERTIG = ["erledigt", "storniert"];
const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const istFehler = (v) => istObj(v) && typeof v.fehler === "string";
const istDatum = (d) => /^\d{4}-\d{2}-\d{2}$/.test(txt(d));

function nameVon(quellen, p) {
  const n = istObj(quellen && quellen.profilNamen) ? quellen.profilNamen[p] : null;
  return typeof n === "string" && n ? n : txt(p);
}

/** Les trois clés : true / false / null (non lu). */
function schalterLesen(quellen) {
  const s = istObj(quellen && quellen.schalter) ? quellen.schalter : null;
  const r = {};
  for (const k of ABLAEUFE_SCHLUESSEL) r[k] = s && typeof s[k] === "boolean" ? s[k] : null;
  return r;
}

/** Les modèles lus au serveur, par id (seulement pour la fonction et la Frist). null si non lus. */
function modelleKarte(quellen) {
  const m = quellen && quellen.modelle;
  if (!Array.isArray(m)) return null;
  const k = new Map();
  for (const a of m) if (istObj(a) && txt(a.id)) k.set(txt(a.id), liste(a.schritte));
  return k;
}

/**
 * Les 53 Abläufe et leurs 252 pas, tels que la v2 les répartit. Chaque pas : { nr, titel, profile: [..], teile, traeger }.
 * traeger : "profil" (un profil), "teile" (parties parallèles), "funktion" (détenteur de la fonction ce jour-là).
 * Pure : ne lit que la v2 (et les modèles pour la fonction / la Frist, s'ils sont là).
 */
export function ablaufModelle(v2, { teileAn = true, modelle = null, ausVorlagen = false } = {}) {
  const nein = new Map(liste(v2 && v2.nicht_anwendbar).map((x) => [`${txt(x.ablauf_id)}#${Number(x.nr)}`, x]));
  return liste(v2 && v2.ablaeufe).map((a) => {
    const roh = [];
    // identité d'un pas (comme le serveur de la v2) : un des couples (funktion_id, titel) de `kennung` — le titre en prod est l'un d'eux
    for (const s of liste(a.schritte)) {
      const ken = liste(s.kennung).filter(istObj).map((k) => ({ f: txt(k.funktion_id) || null, t: txt(k.titel) }));
      roh.push({ nr: Number(s.nr), titel: txt(s.titel), namen: [...new Set([txt(s.titel), ...ken.map((k) => k.t)])], kennung: ken, profil: s.profil || null, teile: liste(s.teile).length ? s.teile : null, funktion_id: ken.length === 1 ? ken[0].f : null,
        // catalogue v2-1216 (concept:ablaeufe_v2_1216) : la Frist est dans le pas ; la v2 n'en porte pas → null, comme hier
        frist: Number.isFinite(s.frist_werktage) ? s.frist_werktage : null, ...(Number.isFinite(s.frist_std) ? { fristStd: s.frist_std } : {}), quelle: "v2" });
    }
    for (const [key, x] of nein) if (key.startsWith(`${txt(a.id)}#`)) roh.push({ nr: Number(x.nr), titel: txt(x.titel), namen: [txt(x.titel)], profil: null, teile: null, funktion_id: null, frist: Number.isFinite(x.frist_werktage) ? x.frist_werktage : null, quelle: "funktion", grund: txt(x.grund), grundText: txt(x.text) });
    roh.sort((x, y) => x.nr - y.nr);
    // les pas neufs (« neu » : après nach_nr) : insérés à leur place, puis la numérotation suit l'ordre (comme ablaufNutzlast)
    for (const n of liste(a.neu)) {
      const i = roh.findIndex((x) => x.nr === Number(n.nach_nr));
      roh.splice(i < 0 ? roh.length : i + 1, 0, { nr: null, titel: txt(n.titel), namen: [txt(n.titel)], profil: n.profil || null, teile: liste(n.teile).length ? n.teile : null, funktion_id: txt(n.funktion_id) || null, frist: Number.isFinite(n.frist_werktage) ? n.frist_werktage : null, quelle: "v2_neu" });
    }
    const srv = modelle ? modelle.get(txt(a.id)) || null : null;
    const schritte = roh.map((s0, i) => {
      let s = s0;
      const nr = i + 1;
      const namen = s.namen || [s.titel];
      const m = srv ? srv.find((x) => istObj(x) && namen.includes(txt(x.titel))) || null : null;   // identité = un titre de la kennung (comme la v2)
      const k = m && s.kennung ? s.kennung.find((y) => y.t === txt(m.titel)) : null;
      // une version plus récente que la v2 au serveur (v3) : profil / teile tels que les Vorlagen de la prod les donnent
      if (ausVorlagen && m) s = { ...s, profil: txt(m.profil) || null, teile: liste(m.teile).length ? m.teile : null, grund: txt(m.profil) || liste(m.teile).length ? null : s.grund };
      const teile = s.teile && teileAn ? s.teile.map((t) => ({ profil: txt(t.profil), titel: txt(t.titel), frist: Number.isFinite(t.frist_werktage) ? t.frist_werktage : null })) : null;
      const traeger = teile ? "teile" : s.profil ? "profil" : "funktion";
      return {
        nr, titel: m ? txt(m.titel) : s.titel, titelVarianten: namen, traeger,
        profile: teile ? [...new Set(teile.map((t) => t.profil))] : s.profil ? [txt(s.profil)] : [],
        teile,
        funktion_id: (m && txt(m.funktion_id)) || (k && k.f) || s.funktion_id || null,
        frist: s.frist != null ? s.frist : m && Number.isFinite(m.frist_werktage) ? m.frist_werktage : null,
        ...(s.fristStd != null ? { fristStd: s.fristStd } : {}),
        geschuetzt: (teile ? teile.some((t) => t.profil === LOHN) : s.profil === LOHN) || s.grund === "lohn",
        ...(s.quelle === "funktion" ? { grund: s.grund, grundText: s.grundText } : {}),
      };
    });
    return { id: txt(a.id), name: txt(a.name), ...(txt(a.ausloeser) ? { ausloeser: txt(a.ausloeser) } : {}), schritte };
  });
}

/** Les pas d'un profil dans les modèles : { ablaeufe: [{ id, name, von, schritte: [...] }], schritte: n }. */
export function profilSchritte(modelle, profil) {
  const p = txt(profil), out = [];
  let n = 0;
  for (const a of modelle) {
    const meine = a.schritte.filter((s) => s.profile.includes(p)).map((s) => {
      const t = s.teile ? s.teile.find((x) => x.profil === p) : null;
      return { nr: s.nr, titel: t ? t.titel : s.titel, schrittTitel: s.titel, teil: !!t, mit: s.profile.filter((x) => x !== p), frist: t && t.frist != null ? t.frist : s.frist, geschuetzt: s.geschuetzt };
    });
    if (meine.length) { out.push({ id: a.id, name: a.name, von: a.schritte.length, schritte: meine }); n += meine.length; }
  }
  return { ablaeufe: out, schritte: n };
}

// ---- « Du bist dran » : les dossiers en cours (ablaufGesten.liste) ------------------------------------------------------
/** Le pas actuel d'un dossier : la première ligne de folgeLage ni faite ni annulée (« offen » ou « wartet »). */
function aktuellerSchritt(lage) {
  return liste(lage).find((z) => istObj(z) && !FERTIG.includes(z.stand) && (z.stand === "offen" || z.stand === "wartet")) || null;
}
/** Les profils d'une étape figée du dossier (sa copie du modèle) ; teile coupées si la clé teile est éteinte. */
function schrittProfile(s, teileAn) {
  if (!istObj(s)) return [];
  if (teileAn && liste(s.teile).length) return [...new Set(s.teile.map((t) => txt(t && t.profil)).filter(Boolean))];
  return txt(s.profil) ? [txt(s.profil)] : [];
}
function fristLage(deadline, heute) {
  if (!istDatum(deadline) || !istDatum(heute)) return null;
  return deadline < heute ? "ueberfaellig" : deadline === heute ? "heute" : "offen";
}
const datumKurz = (d) => (istDatum(d) ? `${d.slice(8, 10)}.${d.slice(5, 7)}.` : "");

/** → { dran: [...], bald: [...], jeProfil: { profil: n } } pour tous les dossiers ; le profil choisi est filtré par l'appelant. */
export function dranLesen(ketten, { heute, teileAn = true } = {}) {
  const dran = [], bald = [], jeProfil = {};
  for (const e of liste(ketten)) {
    const k = e && e.kette, lage = e && e.lage;
    if (!istObj(k) || k.abgebrochen) continue;
    const folge = k.kontext && k.kontext.folge, ss = liste(folge && folge.schritte);
    const z = aktuellerSchritt(lage);
    if (!z || !ss.length) continue;
    const idx = ss.findIndex((s) => istObj(s) && Number(s.nr) === Number(z.nr));
    const s = idx >= 0 ? ss[idx] : null;
    const name = txt(folge && folge.modell && folge.modell.name) || txt(folge && folge.modell && folge.modell.id);
    const ablaufId = txt(folge && folge.modell && folge.modell.id) || null;
    // les profils qui ont ENCORE quelque chose à faire à ce pas (pour des teile : seulement les parties ouvertes)
    let wer;
    if (teileAn && Array.isArray(z.teile) && z.teile.length) wer = [...new Set(z.teile.filter((t) => t && t.stand !== "erledigt" && t.stand !== "storniert").map((t) => txt(t.profil)).filter(Boolean))];
    else wer = schrittProfile(s, teileAn);
    const deadline = z.aufgabe && istDatum(z.aufgabe.deadline) ? z.aufgabe.deadline : null;
    const fl = fristLage(deadline, heute);
    const basis = { ketteId: txt(k.id), ablaufId, name, nr: Number(z.nr), von: ss.length, schritt: txt(z.titel), stand: z.stand, frist: deadline, fristLage: fl };
    if (!wer.length) dran.push({ ...basis, profile: [], beiFunktion: txt(z.funktion_id) || txt(s && s.funktion_id) || null });
    else for (const p of wer) { dran.push({ ...basis, profile: wer, profil: p }); jeProfil[p] = (jeProfil[p] || 0) + 1; } // garde:null-ok compteur (x || 0) + 1, pas une donnée absente
    const n = idx >= 0 ? ss[idx + 1] : null;
    if (n) for (const p of schrittProfile(n, teileAn)) if (!wer.includes(p)) bald.push({ ...basis, profil: p, jetztBei: wer, weiter: { nr: Number(n.nr), schritt: txt(n.titel), frist: Number.isFinite(n.frist_werktage) ? n.frist_werktage : null } });
  }
  return { dran, bald, jeProfil };
}

// ---- le lecteur ----------------------------------------------------------------------------------------------------------
export function lesenAblaeufe(quellen = {}, { profil = null, heute = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const v2 = istObj(q.verteilung) ? q.verteilung : V2_DATEI;
  const sch = schalterLesen(q);
  const nichtGemessen = [];
  const p = txt(profil) || null;
  const pName = p ? nameVon(q, p) : null;

  const schalterAn = sch["netz:profil_verteilung_1207"] === true && sch["netz:profil_empfang_1206"] === true;
  const teileAn = sch["netz:profil_teile_1206"] === true;
  const mk = modelleKarte(q);
  // une version appliquée APRÈS la v2 (v3, migration 20261208000700) : lue au serveur (profilVerteilungRepository.lesen, champ versionen)
  const vl = q.verteilungLesung;
  const v3 = istObj(vl) && !istFehler(vl) && Array.isArray(vl.versionen)
    ? vl.versionen.some((x) => istObj(x) && x.gilt === true && x.art === "anwenden" && Number(x.version) >= 2) : null;
  const ausVorlagen = v3 === true && !!mk;
  const verteilungAn = schalterAn && !(v3 === true && !mk);
  const modelle = ablaufModelle(v2, { teileAn: verteilungAn ? teileAn : true, modelle: mk, ausVorlagen });
  if (v3 === null) nichtGemessen.push({ id: "v3", text: "Ob nach der Verteilung v2 eine spätere Verteilung übernommen wurde: nicht gelesen. Gezeigt wird die Verteilung v2." });
  else if (v3 && !mk) nichtGemessen.push({ id: "v3", text: "Eine spätere Verteilung als v2 gilt, die Vorlagen sind aber nicht gelesen: wer welchen Schritt trägt, ist nicht gemessen." });
  const alleSchritte = modelle.reduce((s, a) => s + a.schritte.length, 0);
  const beiFunktion = modelle.flatMap((a) => a.schritte.filter((s) => s.traeger === "funktion").map((s) => ({ ablauf: a.id, nr: s.nr })));

  if (!schalterAn) {
    const nl = ABLAEUFE_SCHLUESSEL.slice(0, 2).some((k) => sch[k] === null);
    nichtGemessen.push({ id: "verteilung", text: nl ? "Ob die Profil-Verteilung an ist, wurde nicht gelesen. Wer welchen Schritt trägt: nicht gemessen." : "Die Profil-Verteilung ist aus: die Schritte gehen an die Person, die die Funktion trägt. Wer welchen Schritt trägt: nicht gemessen." });
  } else if (sch["netz:profil_teile_1206"] !== true) {
    nichtGemessen.push({ id: "teile", text: sch["netz:profil_teile_1206"] === null ? "Ob parallele Teile an sind, wurde nicht gelesen. Schritte mit Teilen zählen hier mit ihren Teilen." : "Parallele Teile sind aus: Schritte mit Teilen gehen an die Person, die die Funktion trägt." });
  }
  if (!mk) nichtGemessen.push({ id: "fristen", text: "Fristen und Funktionen der Schritte: nicht gelesen (die Ablauf-Vorlagen liest nur die Leitung)." });

  // « Du bist dran »
  const d = q.dossiers;
  const dossiersGelesen = istObj(d) && !istFehler(d) && Array.isArray(d.ketten);
  const D = dossiersGelesen ? dranLesen(d.ketten, { heute, teileAn: verteilungAn ? teileAn : false }) : null;
  const dossiersNicht = istFehler(d) ? `Laufende Abläufe: nicht gelesen (${txt(d.fehler)}).` : "Laufende Abläufe: nicht gelesen.";
  if (!istDatum(heute)) nichtGemessen.push({ id: "heute", text: "Das heutige Datum fehlt: ob eine Frist vorbei ist, ist nicht gemessen." });

  const eintraege = [];
  let meine = null;
  if (!p) {
    // Überblick : tous les Abläufe, avec qui porte chaque pas
    // v2-1216 (q.verantwortung, seulement clé concept:ablaeufe_v2_1216) : le responsable de chaque pas et de chaque partie, en comptes
    const vMap = istObj(q.verantwortung) && Array.isArray(q.verantwortung.schritte) ? q.verantwortung.schritte : null;
    const vWort = (aid, nr, prof) => {
      if (!vMap) return "";
      const l = vMap.filter((v) => v.ablauf === aid && v.nr === nr && v.stand !== "funktion" && (!prof || v.profil === prof));
      return l.map((v) => `${nameVon(q, v.profil)}: ${v.stand === "nicht_gemessen" ? "Konten nicht gemessen" : v.stand === "ok" ? `${v.konten} ${v.konten === 1 ? "Konto" : "Konten"}, Vertretung ${v.vertreter ? nameVon(q, v.vertreter.profil) : "keine"}`
        : v.stand === "nur_vertreter" ? `kein Konto, übernimmt ${nameVon(q, v.vertreter.profil)}` : "kein Verantwortlicher"}`).join(" · ");
    };
    for (const a of modelle) eintraege.push({ art: "ablauf", id: a.id, name: a.name, von: a.schritte.length,
      schritte: a.schritte.map((s) => ({ nr: s.nr, titel: s.titel, traeger: verteilungAn ? s.traeger : "funktion", profile: verteilungAn ? s.profile : [],
        wer: !verteilungAn || s.traeger === "funktion" ? "Wer die Funktion heute trägt" : vMap ? vWort(a.id, s.nr) || s.profile.map((x) => nameVon(q, x)).join(" · ") : s.profile.map((x) => nameVon(q, x)).join(" · "),
        frist: s.frist, geschuetzt: s.geschuetzt, ...(s.grundText ? { grund: s.grundText } : {}) })) });
  } else if (verteilungAn) {
    meine = profilSchritte(modelle, p);
    const lohn = p === LOHN;
    for (const a of meine.ablaeufe) eintraege.push({ art: "ablauf", id: a.id, name: a.name, von: a.von, geschuetzt: lohn || a.schritte.some((s) => s.geschuetzt),
      text: `${lohn ? "Schritt" : "Dein Schritt"}${a.schritte.length > 1 ? "e" : ""} ${a.schritte.map((s) => s.nr).join(", ")} von ${a.von}`,
      schritte: a.schritte.map((s) => ({ ...s, text: `${s.teil ? "Dein Teil" : lohn ? "Schritt" : "Dein Schritt"} ${s.nr} von ${a.von}: ${s.titel}${s.mit.length ? ` (zusammen mit ${s.mit.map((x) => nameVon(q, x)).join(", ")})` : ""}${s.frist == null ? "" : s.frist === 0 ? " · Frist: heute" : ` · Frist: ${s.frist} ${s.frist === 1 ? "Werktag" : "Werktage"}`}` })) });
  }

  const fristText = (fl, frist) => (fl === "ueberfaellig" ? ` · Frist vorbei (${datumKurz(frist)})` : fl === "heute" ? " · Frist: heute" : frist ? ` · Frist ${datumKurz(frist)}` : "");
  const bleibt = (x) => ({ art: "bleibt", ketteId: x.ketteId, ablaufId: x.ablaufId, name: x.name, nr: x.nr, von: x.von, schritt: x.schritt, marke: x.marke, geschuetzt: true,
    text: `Bleibt bei ${x.du ? "dir" : nameVon(q, p)}: ${x.name} · Schritt ${x.nr} von ${x.von}: ${x.schritt} · ${x.marke}` });
  let dranZahl = null, baldZahl = null, dranQuelle = null;

  // (1) la personne connectée regarde SON profil : la file servie par le serveur, comme « Mein digitaler Zwilling »
  //     (meinZwillingProfilLesen → zwilling_mein_zwilling_profil_lesen ; paie / geld jamais dans `schritte`, en titre seul dans `schritte_nur_titel`)
  const mz = istObj(q.meinZwilling) ? q.meinZwilling : null;
  if (p && mz && txt(mz.profil) === p) {
    const r = mz.antwort;
    if (!istObj(r) || istFehler(r) || r.schritte_gelesen === false || !Array.isArray(r.schritte)) {
      nichtGemessen.push({ id: "dran", text: istFehler(r) ? `Deine offenen Schritte: nicht gelesen (${txt(r.fehler)}).` : "Deine offenen Schritte: nicht gelesen." });
    } else {
      dranQuelle = "mein_zwilling";
      const mS = r.schritte.filter(istObj);
      dranZahl = mS.length;
      for (const z of mS) {
        const frist = istDatum(txt(z.frist).slice(0, 10)) ? txt(z.frist).slice(0, 10) : null, fl = fristLage(frist, heute);
        eintraege.push({ art: "dran", quelle: "mein_zwilling", ketteId: txt(z.kette_id) || null, ablaufId: txt(z.ablauf_id) || null, name: txt(z.name), nr: Number(z.nr) || null, von: Number(z.anzahl) || null,
          schritt: txt(z.titel), frist, fristLage: fl, vertretung: z.vertretung === true, ueberFunktion: z.ueber_funktion === true,
          text: `Du bist dran: ${txt(z.name)} · Schritt ${z.nr} von ${z.anzahl}: ${txt(z.titel)}${z.vertretung === true ? " · in Vertretung" : ""}${fristText(fl, frist)}` });
      }
      for (const z of liste(r.schritte_nur_titel).filter(istObj)) eintraege.push(bleibt({ ketteId: txt(z.kette_id) || null, ablaufId: txt(z.ablauf_id) || null, name: txt(z.name), nr: z.nr, von: z.anzahl, schritt: txt(z.titel || z.name), marke: z.klasse === "paie" ? "Lohn" : "Geld", du: true }));
    }
  }

  const du = !!mz && txt(mz.profil) === p;   // la personne connectée regarde son propre profil
  if (p && !D && dranQuelle !== "mein_zwilling") nichtGemessen.push({ id: "dran", text: dossiersNicht });
  else if (p && !D) nichtGemessen.push({ id: "bald", text: `Was bald zu dir kommt: ${dossiersNicht.charAt(0).toLowerCase()}${dossiersNicht.slice(1)}` });

  // (2) sinon (la Leitung regarde un profil, ou la file n'est pas fournie) : tous les dossiers en cours (ablaufGesten.liste)
  if (p && D && verteilungAn) {
    const mB = D.bald.filter((x) => x.profil === p);
    if (!dranQuelle && p === LOHN) {
      nichtGemessen.push({ id: "dran_lohn", text: "Die Lohnbuchhaltung bleibt außen: der Zwilling zeigt ihre Schritte grau und spielt dort nie." });
    } else if (!dranQuelle) {
      dranQuelle = "dossiers";
      const schutz = (x) => { const a = modelle.find((y) => y.id === x.ablaufId), s = a && (a.schritte.find((y) => y.titelVarianten.includes(x.schritt)) || a.schritte.find((y) => y.nr === x.nr)); return !!(s && s.geschuetzt); };
      const mD = D.dran.filter((x) => x.profil === p);
      const offen = mD.filter((x) => !schutz(x));
      dranZahl = offen.length;
      for (const x of mD) {
        if (schutz(x)) { eintraege.push(bleibt({ ...x, marke: "Lohn", du })); continue; }
        eintraege.push({ art: "dran", quelle: "dossiers", ketteId: x.ketteId, ablaufId: x.ablaufId, name: x.name, nr: x.nr, von: x.von, schritt: x.schritt, stand: x.stand, frist: x.frist, fristLage: x.fristLage,
          mit: x.profile.filter((y) => y !== p),
          text: `${du ? "Du bist dran" : `${nameVon(q, p)} ist dran`}: ${x.name} · Schritt ${x.nr} von ${x.von}: ${x.schritt}${x.profile.length > 1 ? ` (zusammen mit ${x.profile.filter((y) => y !== p).map((y) => nameVon(q, y)).join(", ")})` : ""}${x.stand === "wartet" ? " · wartet auf die Weitergabe" : ""}${fristText(x.fristLage, x.frist)}` });
      }
      nichtGemessen.push({ id: "geld", text: "Geld-Schritte erkennt nur die eigene Liste (Mein Zwilling): hier sind sie nicht getrennt gezeigt." });
    }
    if (p !== LOHN) {
      baldZahl = mB.length;
      for (const x of mB) eintraege.push({ art: "bald", ketteId: x.ketteId, ablaufId: x.ablaufId, name: x.name, nr: x.weiter.nr, von: x.von, schritt: x.weiter.schritt,
        text: `${du ? "Kommt bald zu dir" : `Kommt bald zu ${nameVon(q, p)}`}: ${x.name} · jetzt Schritt ${x.nr} bei ${x.jetztBei.length ? x.jetztBei.map((y) => nameVon(q, y)).join(", ") : "der Funktion"}, danach ${du ? "du" : nameVon(q, p)}: ${x.weiter.schritt}` });
    }
  }

  const ks = modelle.flatMap((a) => a.schritte.filter((s) => s.profile.includes("kraftstoff")).map(() => a.id));
  const stand = {
    quelle: ABLAEUFE_QUELLE, version: txt(v2 && v2.version) || null, heute: istDatum(heute) ? heute : null,
    schalter: sch, verteilungAn,
    ablaeufe: modelle.length, schritte: alleSchritte,
    beiFunktion: beiFunktion.length,   // les pas gardés au détenteur de la fonction (Lohn, quatre yeux)
    kraftstoff: verteilungAn ? { schritte: ks.length, ablaeufe: new Set(ks).size } : null,
    profil: p, profilName: pName,
    meineSchritte: meine ? meine.schritte : null, meineAblaeufe: meine ? meine.ablaeufe.length : null,
    dossiers: D ? liste(d.ketten).length : null,
    dran: dranZahl, bald: baldZahl, dranQuelle, bleibt: eintraege.filter((e) => e.art === "bleibt").length,
    v3Uebernommen: v3, ausVorlagen,
    dranJeProfil: D && verteilungAn ? D.jeProfil : null,
    modelleGelesen: !!mk,
    // v2-1216 : les comptes des responsables (comptes, jamais de nom ni d'id) — seulement quand l'hôte les donne (clé an)
    ...(istObj(q.verantwortung) && istObj(q.verantwortung.zahlen) ? { verantwortung: q.verantwortung.zahlen } : {}),
  };
  if (istObj(q.verantwortung) && Array.isArray(q.verantwortung.nichtGemessen)) for (const x of q.verantwortung.nichtGemessen) nichtGemessen.push(x);
  return { stand, eintraege, nichtGemessen };
}
