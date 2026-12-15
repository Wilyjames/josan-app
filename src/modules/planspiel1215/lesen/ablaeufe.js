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
export function ablaufModelle(v2, { teileAn = true, modelle = null } = {}) {
  const nein = new Map(liste(v2 && v2.nicht_anwendbar).map((x) => [`${txt(x.ablauf_id)}#${Number(x.nr)}`, x]));
  return liste(v2 && v2.ablaeufe).map((a) => {
    const roh = [];
    // identité d'un pas (comme le serveur de la v2) : un des couples (funktion_id, titel) de `kennung` — le titre en prod est l'un d'eux
    for (const s of liste(a.schritte)) {
      const ken = liste(s.kennung).filter(istObj).map((k) => ({ f: txt(k.funktion_id) || null, t: txt(k.titel) }));
      roh.push({ nr: Number(s.nr), titel: txt(s.titel), namen: [...new Set([txt(s.titel), ...ken.map((k) => k.t)])], kennung: ken, profil: s.profil || null, teile: liste(s.teile).length ? s.teile : null, funktion_id: ken.length === 1 ? ken[0].f : null, frist: null, quelle: "v2" });
    }
    for (const [key, x] of nein) if (key.startsWith(`${txt(a.id)}#`)) roh.push({ nr: Number(x.nr), titel: txt(x.titel), namen: [txt(x.titel)], profil: null, teile: null, funktion_id: null, frist: null, quelle: "funktion", grund: txt(x.grund), grundText: txt(x.text) });
    roh.sort((x, y) => x.nr - y.nr);
    // les pas neufs (« neu » : après nach_nr) : insérés à leur place, puis la numérotation suit l'ordre (comme ablaufNutzlast)
    for (const n of liste(a.neu)) {
      const i = roh.findIndex((x) => x.nr === Number(n.nach_nr));
      roh.splice(i < 0 ? roh.length : i + 1, 0, { nr: null, titel: txt(n.titel), namen: [txt(n.titel)], profil: n.profil || null, teile: liste(n.teile).length ? n.teile : null, funktion_id: txt(n.funktion_id) || null, frist: Number.isFinite(n.frist_werktage) ? n.frist_werktage : null, quelle: "v2_neu" });
    }
    const srv = modelle ? modelle.get(txt(a.id)) || null : null;
    const schritte = roh.map((s, i) => {
      const nr = i + 1;
      const namen = s.namen || [s.titel];
      const m = srv ? srv.find((x) => istObj(x) && namen.includes(txt(x.titel))) || null : null;   // identité = un titre de la kennung (comme la v2)
      const k = m && s.kennung ? s.kennung.find((y) => y.t === txt(m.titel)) : null;
      const teile = s.teile && teileAn ? s.teile.map((t) => ({ profil: txt(t.profil), titel: txt(t.titel), frist: Number.isFinite(t.frist_werktage) ? t.frist_werktage : null })) : null;
      const traeger = teile ? "teile" : s.profil ? "profil" : "funktion";
      return {
        nr, titel: m ? txt(m.titel) : s.titel, titelVarianten: namen, traeger,
        profile: teile ? [...new Set(teile.map((t) => t.profil))] : s.profil ? [txt(s.profil)] : [],
        teile,
        funktion_id: (m && txt(m.funktion_id)) || (k && k.f) || s.funktion_id || null,
        frist: s.frist != null ? s.frist : m && Number.isFinite(m.frist_werktage) ? m.frist_werktage : null,
        geschuetzt: (teile ? teile.some((t) => t.profil === LOHN) : s.profil === LOHN) || s.grund === "lohn",
        ...(s.quelle === "funktion" ? { grund: s.grund, grundText: s.grundText } : {}),
      };
    });
    return { id: txt(a.id), name: txt(a.name), schritte };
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
    else for (const p of wer) { dran.push({ ...basis, profile: wer, profil: p }); jeProfil[p] = (jeProfil[p] || 0) + 1; }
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

  const verteilungAn = sch["netz:profil_verteilung_1207"] === true && sch["netz:profil_empfang_1206"] === true;
  const teileAn = sch["netz:profil_teile_1206"] === true;
  const mk = modelleKarte(q);
  const modelle = ablaufModelle(v2, { teileAn: verteilungAn ? teileAn : true, modelle: mk });
  const alleSchritte = modelle.reduce((s, a) => s + a.schritte.length, 0);
  const beiFunktion = modelle.flatMap((a) => a.schritte.filter((s) => s.traeger === "funktion").map((s) => ({ ablauf: a.id, nr: s.nr })));

  if (!verteilungAn) {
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
  if (!dossiersGelesen) nichtGemessen.push({ id: "dran", text: istFehler(d) ? `Laufende Abläufe: nicht gelesen (${txt(d.fehler)}).` : "Laufende Abläufe: nicht gelesen." });
  else if (!istDatum(heute)) nichtGemessen.push({ id: "heute", text: "Das heutige Datum fehlt: ob eine Frist vorbei ist, ist nicht gemessen." });

  const eintraege = [];
  let meine = null;
  if (!p) {
    // Überblick : tous les Abläufe, avec qui porte chaque pas
    for (const a of modelle) eintraege.push({ art: "ablauf", id: a.id, name: a.name, von: a.schritte.length,
      schritte: a.schritte.map((s) => ({ nr: s.nr, titel: s.titel, traeger: verteilungAn ? s.traeger : "funktion", profile: verteilungAn ? s.profile : [],
        wer: !verteilungAn || s.traeger === "funktion" ? "Wer die Funktion heute trägt" : s.profile.map((x) => nameVon(q, x)).join(" · "),
        frist: s.frist, geschuetzt: s.geschuetzt, ...(s.grundText ? { grund: s.grundText } : {}) })) });
  } else if (verteilungAn) {
    meine = profilSchritte(modelle, p);
    const lohn = p === LOHN;
    for (const a of meine.ablaeufe) eintraege.push({ art: "ablauf", id: a.id, name: a.name, von: a.von, geschuetzt: lohn || a.schritte.some((s) => s.geschuetzt),
      text: `${lohn ? "Schritt" : "Dein Schritt"}${a.schritte.length > 1 ? "e" : ""} ${a.schritte.map((s) => s.nr).join(", ")} von ${a.von}`,
      schritte: a.schritte.map((s) => ({ ...s, text: `${s.teil ? "Dein Teil" : lohn ? "Schritt" : "Dein Schritt"} ${s.nr} von ${a.von}: ${s.titel}${s.mit.length ? ` (zusammen mit ${s.mit.map((x) => nameVon(q, x)).join(", ")})` : ""}${s.frist == null ? "" : s.frist === 0 ? " · Frist: heute" : ` · Frist: ${s.frist} ${s.frist === 1 ? "Werktag" : "Werktage"}`}` })) });
  }

  let dranZahl = null, baldZahl = null;
  if (p && D && verteilungAn) {
    if (p === LOHN) {
      nichtGemessen.push({ id: "dran_lohn", text: "Die Lohnbuchhaltung bleibt außen: der Zwilling zeigt ihre Schritte grau und spielt dort nie." });
    } else {
      const mD = D.dran.filter((x) => x.profil === p), mB = D.bald.filter((x) => x.profil === p);
      dranZahl = mD.length; baldZahl = mB.length;
      for (const x of mD) eintraege.push({ art: "dran", ketteId: x.ketteId, ablaufId: x.ablaufId, name: x.name, nr: x.nr, von: x.von, schritt: x.schritt, stand: x.stand, frist: x.frist, fristLage: x.fristLage,
        mit: x.profile.filter((y) => y !== p),
        text: `Du bist dran: ${x.name} · Schritt ${x.nr} von ${x.von}: ${x.schritt}${x.profile.length > 1 ? ` (zusammen mit ${x.profile.filter((y) => y !== p).map((y) => nameVon(q, y)).join(", ")})` : ""}${x.stand === "wartet" ? " · wartet auf die Weitergabe" : ""}${x.fristLage === "ueberfaellig" ? ` · Frist vorbei (${datumKurz(x.frist)})` : x.fristLage === "heute" ? " · Frist: heute" : x.frist ? ` · Frist ${datumKurz(x.frist)}` : ""}` });
      for (const x of mB) eintraege.push({ art: "bald", ketteId: x.ketteId, ablaufId: x.ablaufId, name: x.name, nr: x.weiter.nr, von: x.von, schritt: x.weiter.schritt,
        text: `Kommt bald zu dir: ${x.name} · jetzt Schritt ${x.nr} bei ${x.jetztBei.length ? x.jetztBei.map((y) => nameVon(q, y)).join(", ") : "der Funktion"}, danach du: ${x.weiter.schritt}` });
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
    dran: dranZahl, bald: baldZahl,
    dranJeProfil: D && verteilungAn ? D.jeProfil : null,
    modelleGelesen: !!mk,
  };
  return { stand, eintraege, nichtGemessen };
}
