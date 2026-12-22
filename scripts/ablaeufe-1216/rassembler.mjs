// =============================================================================
// scripts/ablaeufe-1216/rassembler.mjs — ABL 16.12 : LE RASSEMBLEUR des dissections D1..D5 en UN catalogue des Abläufe.
//   node scripts/ablaeufe-1216/rassembler.mjs           → écrit les fichiers générés
//   node scripts/ablaeufe-1216/rassembler.mjs --check   → échoue si un fichier généré n'est pas à jour
//
// ENTRÉES (jamais modifiées ici) :
//   · docs/ablaeufe-1216/dissection/D<n>.json — chaque dissection livrée « PRÊTE » (copie à l'octet de sa branche) ;
//     une dissection absente n'est pas une erreur : sa part du code reste couverte par le scan (ci-dessous).
//   · scripts/ablaeufe-1216/code-scannen.mjs — le scan mécanique de src/ (455 gestes au 16.12) : sert (1) à comparer,
//     geste par geste, et (2) à couvrir ce qu'aucune dissection livrée ne couvre encore (quelle « scanner »).
// SORTIES (générées, ne jamais modifier à la main) :
//   · src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json — le catalogue (format : docs/ablaeufe-1216/FORMAT.md),
//     lu par le Planspiel sous concept:ablaeufe_v2_1216 « an » seulement ;
//   · docs/ablaeufe-1216/CATALOGUE-RASSEMBLE.md — totaux, décompte par profil, écarts scanner ↔ dissections tranchés.
//
// RÈGLES (ordre de la Chefin, consignes docs/ablaeufe-1216/dissection/PROMPT-D1..D5.md) :
//   · chaque geste UNE seule fois : identité = l'id stable de la dissection (gesteId) ; son fichier:ligne (geste) ;
//     un geste repris par un second Ablauf n'y est pas recopié : l'Ablauf le cite dans « geteilt » (ablaufId#nr) ;
//   · un Ablauf = UN profil : un Ablauf de dissection dont le profil change est coupé en segments enchaînés par « weiter » ;
//   · profil = le droit du code, tel que la dissection l'a cité (rechtZeile = la première ligne citée, vérifiée) ;
//     peutAussi → « auch » ; jamais une personne, jamais un compte ;
//   · la paie n'est ni lue ni touchée : un geste de profil « lohn » devient un titre gris (nicht_anwendbar, grund « lohn »),
//     sans geste ni écran ; aucun chemin contenant « lohn » n'est cité ni ouvert ;
//   · un geste sans écran de l'app (aucun .jsx atteint) n'est pas un Schritt : listé « ohneSchirm » ; un geste du système
//     (profil « system » de la dissection) n'est pas un Schritt d'une personne : listé « automatisch ».
// =============================================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scannen, BUERO } from "./code-scannen.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const ZIEL_JSON = "src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json";
export const ZIEL_MD = "docs/ablaeufe-1216/CATALOGUE-RASSEMBLE.md";
export const PROFILE = [...BUERO, "mitarbeiter", "jedes"];

/** Les cinq dissections et leur périmètre (consignes PROMPT-D1..D5). `datei` absent du dépôt = pas encore livrée. */
export const DISSECTIONEN = [
  // C2-ROUGES-SUITE p14 (22.12.2026) : le catalogue 1216 (l'ancien, 533 ; son catalogue Zwilling est posé en base) se rassemble
  // depuis D1 TEL QU'HIER (copie gelée de la prod h87, D1.gestern-1222.json). D1.json réassemblé (488 gestes) ne nourrit que le
  // catalogue 1217 (docs/ablaeufe-1217/katalog-bauen.mjs), sous la clé fix:planspiel_katalog_d1_1222.
  { id: "D1", datei: "docs/ablaeufe-1216/dissection/D1.json", lesen: "docs/ablaeufe-1216/dissection/D1.gestern-1222.json",
    perimetre: ["src/legacy/App.jsx", "src/lib/befehle.js", "src/lib/befehle.metier.js",
      ...["einsatzsteuerung", "wochenplan", "dispoteam", "koordination", "bestaetigung", "durchfuehrung", "abwesenheit", "ma", "ma-design",
        "ma-profil", "ma-einreichen", "ma-suche", "maHeute", "maB3", "maDesign2", "maTeamB1", "maTeamB2", "maTabbar", "maTabbarB2"].map((m) => `src/modules/${m}/`)] },
  { id: "D2", datei: "docs/ablaeufe-1216/dissection/D2.json",
    perimetre: ["tagesbericht", "projektierung", "projekte", "ln", "anschlaege", "bautagebuch", "dokumentation", "notation"].map((m) => `src/modules/${m}/`) },
  { id: "D3", datei: "docs/ablaeufe-1216/dissection/D3.json",
    perimetre: ["kraftstoff", "material", "unterkunft", "fuhrpark", "fahrgemeinschaft", "autopilotRessourcen", "geraet"].map((m) => `src/modules/${m}/`) },
  { id: "D4", datei: "docs/ablaeufe-1216/dissection/D4.json",
    perimetre: ["verwaltung", "statistik", "notifications", "chat", "datencenter", "dateien", "antraege", "smart", "audit", "todo", "verlauf", "stammdaten",
      "arbeitsunfall", "anforderungen", "pflichten", "papierkorb", "postfachDomaenen", "zeitbefund", "zeitMeldung", "rechte", "konto", "mitteilungen", "assistent",
      "rueckgaengig", "suche", "navigation", "pwa", "tutorial", "tutorial-integriert", "demo", "schale", "phasec", "abschluss", "gemeinsam", "kennzahlenSchirm",
      "cockpitMetier"].map((m) => `src/modules/${m}/`) },
  { id: "D5", datei: "docs/ablaeufe-1216/dissection/D5.json",
    perimetre: [...["zwillingRegler", "zwillingZustand", "zwillingMa", "zwillingRechner", "ketten", "autopilotPlanung", "planspiel1215", "erfahrung", "diagnose"].map((m) => `src/modules/${m}/`),
      "src/lib/autopilot/", "src/lib/zwilling/", "src/lib/ketten/", "src/lib/erfahrung/"] },
  // K-ROUGES-CODE (20.12) : le geste « Übernehmen / Ablehnen » de LernenKarte.jsx (K-LERNEN-ECRAN 4972f1e03c) ; son droit est la liste
  // ENTSCHEIDER de lernen1219.js (chefin, master), que le scan ne lit pas : la dissection cite la ligne. Périmètre = ce fichier seul.
  { id: "D6", datei: "docs/ablaeufe-1216/dissection/D6.json", perimetre: ["src/modules/v2/anschluss/LernenKarte.jsx"] },
];

// ---- petits outils ----------------------------------------------------------------------------------------------------------
const LOHN = /lohn/i;
const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);
const flach = (v) => liste(v).flatMap((x) => (Array.isArray(x) ? flach(x) : [x]));
const ORT_RE = /((?:src|supabase)\/[\w/.\-[\]]+?\.(?:jsx|js|mjs|cjs|ts|tsx|sql)):(\d+)/g;
const zeilenCache = new Map();
// C8 (17.12) : la paie intouchable et NON LUE, toute la liste (lohn*, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js) —
// hier seul « lohn » était écarté : AbwesenheitenView.jsx était ouvert (compte des lignes) et cité comme geste et écran
const PAIE = (f) => LOHN.test(f) || /(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js)$/.test(f);
function zeilenVon(f) {
  if (PAIE(f)) return null;   // la paie ne s'ouvre jamais
  if (!zeilenCache.has(f)) { const p = path.join(ROOT, f); zeilenCache.set(f, existsSync(p) ? readFileSync(p, "utf8").split("\n") : null); }
  return zeilenCache.get(f);
}
/** Les « fichier:ligne » d'un texte, dans l'ordre, valides (fichier présent, ligne dans le fichier), jamais un chemin de paie. */
function orte(...texte) {
  const out = [];
  for (const t of texte.flatMap(flach)) for (const m of txt(t).matchAll(ORT_RE)) {
    const z = zeilenVon(m[1]), n = Number(m[2]);
    if (z && n >= 1 && n <= z.length && !out.includes(`${m[1]}:${n}`)) out.push(`${m[1]}:${n}`);
  }
  return out;
}
const camel = (s) => txt(s).replace(/([a-z0-9])([A-Z])/g, "$1_$2");
const idVon = (s) => camel(s).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const wort = (n) => camel(n).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
/** Texte montré (allemand) : « Std. », jamais « h » ; ni personne, ni compte, ni Träger dans le catalogue. */
const sauber = (s) => txt(s).replace(/(\d)\s?h\b/g, "$1 Std.").replace(/Träger/g, "Zuständige").replace(/traeger/gi, "zustaendig").replace(/@/g, " bei ").replace(/konten/gi, "Konto");
const kurz = (s, n = 160) => { const t = sauber(s).replace(/\s+/g, " "); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

// ---- 1. une dissection → gestes et Abläufe normalisés (adaptateur tolérant : D1 et D3 n'ont pas les mêmes noms de champs) ----
function ecranText(e) { return e && typeof e === "object" ? [e.datei, e.komponente].map(txt).join(" ") : txt(e); }
function ausloeserVon(roh) {
  const r = txt(roh), k = r.toLowerCase();
  if (/^(clic|klick|saisie|eingabe)/.test(k)) return { art: "klick" };
  if (/^(chargement|start|laden)/.test(k)) return { art: "laden" };
  if (/^geste:/.test(k)) return { art: "folge", von: r.slice(6).trim().split(/\s/)[0] };
  if (/^(planifie|zeitplan)/.test(k)) return { art: "zeitplan" };
  if (/^(evenement|ereignis)/.test(k)) return { art: "ereignis" };
  return { art: r ? "ereignis" : "klick" };
}
function fristVon(...roh) {
  const t = roh.map(txt).filter(Boolean).join(" ; ");
  if (!t) return {};
  const w = t.match(/(\d+)\s*Werktage?\b/), h = t.match(/(\d+)\s*(?:Std\.?|Stunden)\b/);
  return { ...(w ? { frist_werktage: Number(w[1]) } : {}), ...(!w && h ? { frist_std: Number(h[1]) } : {}), frist_beleg: kurz(t, 200) };
}
function signalVon(x) {
  if (!x || typeof x !== "object") return null;
  const beleg = orte(x.ou, x.fundstelle)[0] || null;
  return { art: txt(x.art || x.type) || "signal", typ: kurz(x.typ || x.quoi, 140), an: liste(x.an).filter((p) => PROFILE.includes(p)), ...(beleg ? { beleg } : {}), ...(x.devrait === true || x.soll === true ? { soll: true } : {}) };
}
export function dissectionLesen(d) {
  const roh = JSON.parse(readFileSync(path.join(ROOT, d.lesen || d.datei), "utf8"));
  const gestes = liste(roh.gestes).filter((g) => g && txt(g.id)).map((g) => {
    const definition = orte(g.definition)[0] || null;
    const appels = orte(g.appels), fund = orte(g.fundstellen, liste(g.schreibt).map((x) => x && x.fundstelle));
    const alle = [...new Set([...(definition ? [definition] : []), ...appels, ...fund])];
    const eText = ecranText(g.ecran);
    const jsx = (l) => l.find((o) => /\.jsx:\d+$/.test(o)) || null;
    return {
      id: txt(g.id), quelle: d.id, titel: sauber(g.titre_de || g.titel_de || g.titel) || wort(txt(g.id).split(".").pop()),
      // C8 (17.12) : D2 cite sa ligne dans « fichier_ligne », D5 dans « wo » — l'adaptateur ne les lisait pas (64 Schritte sans
      // geste dans la pose 1217). REPLI seulement, pour le champ geste : ni l'ordre des lignes d'hier ni l'appariement avec le scan
      // (orte) ne changent, donc aucun Schritt, aucun Ablauf, aucun numéro ne bouge.
      geste: definition || appels[0] || fund[0] || orte(g.fichier_ligne, g.wo)[0] || null, orte: alle,
      schirm: jsx(orte(eText)) || jsx(orte(g.ecrans_weitere)) || jsx(alle) || null,
      knopf: sauber(g.bouton || (g.ecran && g.ecran.knopf_de)) || null, ecran: eText,
      schirmName: (txt(g.ecran && typeof g.ecran === "object" ? g.ecran.komponente : g.ecran).match(/^([A-ZÄÖÜ][\wÄÖÜäöüß]*)/) || [])[1] || null,
      // n'écrit que dans le navigateur (préférence d'appareil) : technique, hors catalogue (règle 4 des consignes)
      nurLokal: liste(g.ecrit || g.schreibt).length > 0 && liste(g.ecrit || g.schreibt).every((x) => /^(localStorage|sessionStorage)$/i.test(txt(x && x.art))),
      ausloeser: ausloeserVon(g.declencheur || g.ausloeser),
      profil: txt(g.profil), rechtZeile: orte(g.droit || g.recht)[0] || null,
      auch: [...new Set(liste(g.peutAussi).map(txt).filter((p) => PROFILE.includes(p) && p !== txt(g.profil)))],
      meldet: liste(g.signaux || g.signale).map(signalVon).filter(Boolean),
      frist: g.frist || null,
    };
  });
  const technisch = [...liste(roh.techniques), ...liste(roh.nonEcritures), ...liste(roh.verworfen)]
    .map((t) => ({ orte: orte(t.appels, t.fundstellen, t.id), raison: kurz(t.raison, 200) }));
  const ablaeufe = liste(roh.ablaeufe).filter((a) => a && txt(a.id)).map((a) => ({
    id: txt(a.id), name: sauber(a.titre_de || a.titel_de || a.titel) || wort(txt(a.id).split(".").pop()),
    schritte: liste(a.schritte).map((s) => ({ geste: txt(s.geste), profil: txt(s.profil), teile: flach(s.teile).map(txt).filter(Boolean), frist: s.frist || null })),
    weiter: [...liste(a.weiter), ...liste(a.weiter_extern)].map(txt).filter(Boolean),
    extern: liste(a.schritte_extern).map((s) => txt(s && s.geste)).filter(Boolean),
  }));
  return { ...d, gestes, technisch, ablaeufe };
}

// ---- 2. le rassemblement ------------------------------------------------------------------------------------------------------
export function rassembler() {
  const S = scannen();
  const D = DISSECTIONEN.filter((d) => existsSync(path.join(ROOT, d.datei))).map(dissectionLesen);
  const imPerimeter = (datei) => D.find((d) => d.perimetre.some((p) => (p.endsWith("/") ? datei.startsWith(p) : datei === p))) || null;
  const ecarts = { lokal: [], unbekannt: [], ohneSchirm: [], automatisch: [], geteilt: [], doppelt: [], weiterOffen: [], profilKorrigiert: [] };

  // 2a. chaque geste une seule fois (id stable) ; les dissections dans l'ordre D1..D5
  const G = new Map();
  for (const d of D) for (const g of d.gestes) { if (G.has(g.id)) ecarts.doppelt.push({ id: g.id, quelle: d.id, schon: G.get(g.id).quelle }); else G.set(g.id, g); }

  // 2b. scanner ↔ dissections : un geste du scan est « repris » si une dissection cite une ligne de sa fonction
  const inFn = (s, o) => { const [f, n] = o.split(":"); return f === s.datei && Number(n) >= Number(s.geste.split(":")[1]) && Number(n) <= s.bis; };
  const treffer = new Map();   // scanner geste → [gesteId]
  for (const s of S.schritte) treffer.set(s.geste, [...G.values()].filter((g) => g.orte.some((o) => inFn(s, o))).map((g) => g.id));
  for (const g of G.values()) if (!g.schirm) { const s = S.schritte.find((x) => treffer.get(x.geste).includes(g.id)); if (s) { g.schirm = s.schirm; g.schirmQuelle = "scanner"; } }

  // 2c. les Abläufe des dissections → segments d'un seul profil
  const ablaeufe = [], nicht = [], alias = new Map(), platz = new Map(), teileRoh = [];
  const segment = (basis, name, profil, n) => ({ id: n === 1 ? basis : `${basis}__${n}`, name: n === 1 ? name : `${name} (Teil ${n})`, profil, schritte: [], lohn: [], geteilt: [], teile: [], weiter: [] });
  function ablaufBauen(quelle, a) {
    const basis = idVon(a.id), segs = [];
    let cur = null, nr = 0;
    const neu = (profil) => { cur = segment(basis, a.name, profil, segs.length + 1); segs.push(cur); nr = 0; };
    for (const st of a.schritte) {
      const gruppe = [];
      for (const gid of [...new Set([st.geste, ...st.teile])]) {
        const g = G.get(gid);
        if (!g) { ecarts.unbekannt.push({ ablauf: a.id, geste: gid, quelle }); continue; }
        if (platz.has(gid) && !platz.get(gid).includes("#")) continue;   // déjà listé (système / sans écran)
        if (platz.has(gid)) { (cur || (neu(g.profil), cur)).geteilt.push({ nach_nr: nr, schritt: platz.get(gid) }); ecarts.geteilt.push({ ablauf: a.id, geste: gid, schritt: platz.get(gid) }); continue; }
        if (g.nurLokal) { ecarts.lokal.push({ gesteId: gid, titel: g.titel, geste: g.geste, quelle }); platz.set(gid, `lokal:${gid}`); continue; }
        if (g.profil === "system" || !PROFILE.includes(g.profil) && g.profil !== "lohn") { ecarts.automatisch.push({ gesteId: gid, titel: g.titel, geste: g.geste, ablauf: a.id, profil: g.profil, quelle }); platz.set(gid, `automatisch:${gid}`); continue; }
        if (g.profil !== "lohn" && !g.schirm) { ecarts.ohneSchirm.push({ gesteId: gid, titel: g.titel, geste: g.geste, ecran: kurz(g.ecran, 160), quelle }); platz.set(gid, `ohneSchirm:${gid}`); continue; }
        if (st.profil && st.profil !== g.profil && gid === st.geste) ecarts.profilKorrigiert.push({ ablauf: a.id, geste: gid, dissection: st.profil, droit: g.profil });
        if (!cur || cur.profil !== g.profil) neu(g.profil);
        nr += 1;
        const ref = `${cur.id}#${nr}`;
        platz.set(gid, ref); gruppe.push(ref);
        const frist = fristVon(gid === st.geste ? st.frist : null, g.frist);
        if (g.profil === "lohn") { cur.lohn.push({ nr, titel: g.titel }); continue; }
        cur.schritte.push({ nr, titel: g.titel, kennung: [{ funktion_id: null, titel: g.titel }], profil: g.profil, ...(g.auch.length ? { auch: g.auch } : {}),
          gesteId: gid, geste: g.geste, schirm: g.schirm, ...(g.rechtZeile ? { rechtZeile: g.rechtZeile } : {}), ausloeser: g.ausloeser,
          ...frist, ...(g.meldet.length ? { meldet: g.meldet } : {}), quelle, ...(g.schirmQuelle ? { schirmQuelle: g.schirmQuelle } : {}) });
      }
      if (gruppe.length > 1) teileRoh.push(gruppe);
    }
    // l'Ablauf de la dissection : le premier segment le représente ; vide (tout geteilt/automatique) → le pas partagé qu'il cite
    const erstes = segs.find((s) => s.schritte.length || s.lohn.length);
    alias.set(a.id, erstes ? erstes.id : (segs.flatMap((s) => s.geteilt)[0] || {}).schritt?.split("#")[0] || null);
    const echte = segs.filter((s) => s.schritte.length || s.lohn.length);
    echte.forEach((s, i) => { if (echte[i + 1]) s.weiter.push(echte[i + 1].id); else s.weiterRoh = a.weiter; });
    for (const s of segs) if (!s.schritte.length && !s.lohn.length && s.geteilt.length && echte.length) echte[0].geteilt.push(...s.geteilt);
    echte.forEach((s, i) => { s.ausloeserText = i === 0 ? null : `Weiter nach „${echte[i - 1].name}“`; });
    ablaeufe.push(...echte);
  }
  for (const d of D) for (const a of d.ablaeufe) ablaufBauen(d.id, a);
  // un geste de dissection qu'aucun Ablauf ne cite : un Ablauf à lui seul
  for (const g of G.values()) if (!platz.has(g.id)) ablaufBauen(g.quelle, { id: `${g.quelle}.${g.id}`, name: g.titel, schritte: [{ geste: g.id, profil: g.profil, teile: [] }], weiter: [], extern: [] });

  // 2d. ce que le scan voit et qu'aucune dissection ne reprend : tranché geste par geste
  const technikVon = (s) => { for (const d of D) for (const t of d.technisch) if (t.orte.some((o) => inFn(s, o))) return { quelle: d.id, raison: t.raison }; return null; };
  const abgleich = { repris: 0, technique: [], manque: [], attente: [], inverse: [] };
  const scanBleibt = [];
  for (const s of S.schritte) {
    if (treffer.get(s.geste).length) { abgleich.repris += 1; continue; }
    const d = imPerimeter(s.datei), t = technikVon(s);
    const zeile = { geste: s.geste, funktion: s.funktion, schirm: s.schirm, profil: s.profil };
    if (t) { abgleich.technique.push({ ...zeile, quelle: t.quelle, raison: t.raison }); continue; }   // la dissection l'a lu et classé technique/lecture : hors catalogue
    if (d) { abgleich.manque.push({ ...zeile, quelle: d.id }); scanBleibt.push(s); continue; }       // dans le périmètre, absent de la dissection : gardé du scan
    abgleich.attente.push({ ...zeile, quelle: (DISSECTIONEN.find((x) => x.perimetre.some((p) => (p.endsWith("/") ? s.datei.startsWith(p) : s.datei === p))) || { id: "hors périmètre" }).id });
    scanBleibt.push(s);
  }
  for (const g of G.values()) {
    const s = S.schritte.filter((x) => treffer.get(x.geste).includes(g.id));
    if (s.length) continue;
    const datei = (g.geste || "").split(":")[0];
    const grund = !g.geste ? "aucune ligne citée valide" : !S.schritte.some((x) => x.datei === datei) ? "le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné)" : "le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports)";
    abgleich.inverse.push({ gesteId: g.id, geste: g.geste, quelle: g.quelle, grund, gardé: platz.has(g.id) && /#/.test(platz.get(g.id)) });
  }
  // les gestes du scan gardés : leurs Abläufe d'objet, coupés par profil
  const nachObjekt = new Map();
  for (const a of S.ablaeufe) for (const s of a.schritte) if (scanBleibt.includes(s)) { if (!nachObjekt.has(a.id)) nachObjekt.set(a.id, { a, l: [] }); nachObjekt.get(a.id).l.push(s); }
  for (const { a, l } of nachObjekt.values()) {
    const segs = [];
    let cur = null, nr = 0;
    for (const s of l) {
      const profil = s.lohn ? "lohn" : s.profil;
      if (!cur || cur.profil !== profil) { cur = segment(a.id, a.name.trim(), profil, segs.length + 1); segs.push(cur); nr = 0; }
      nr += 1;
      const titel = sauber(`${a.name.trim()}: ${wort(s.funktion)}`);
      if (s.lohn) { cur.lohn.push({ nr, titel }); continue; }
      cur.schritte.push({ nr, titel, kennung: [{ funktion_id: null, titel }], profil, ...(s.auch.length ? { auch: s.auch } : {}), gesteId: `scan.${s.geste}`, geste: s.geste, schirm: s.schirm,
        bereich: s.bereich, recht: s.rechtQuelle, ...(s.rechtZeile ? { rechtZeile: s.rechtZeile } : {}), ...(s.rechtListe ? { rechtListe: true } : {}), ausloeser: { art: "klick" }, quelle: "scanner" });
    }
    segs.forEach((s, i) => { if (segs[i + 1]) s.weiter.push(segs[i + 1].id); s.ausloeserText = i === 0 ? `Ein Geste im Schirm ${s.schritte.length ? s.schritte[0].schirm.split(":")[0].split("/").pop() : a.name.trim()}` : `Weiter nach „${segs[i - 1].name}“`; });
    ablaeufe.push(...segs);
  }

  // 2e. weiter (ids des dissections → segments), teile (groupes parallèles → refs), Auslöser du premier segment
  const ids = new Set(ablaeufe.map((a) => a.id));
  for (const a of ablaeufe) {
    for (const w of a.weiterRoh || []) { const z = alias.get(w) || (ids.has(idVon(w)) ? idVon(w) : null); if (z && z !== a.id && !a.weiter.includes(z)) a.weiter.push(z); else if (!z) { a.weiterOffen = [...(a.weiterOffen || []), w]; ecarts.weiterOffen.push({ ablauf: a.id, weiter: w }); } }
    if (!a.ausloeserText) {
      const s = a.schritte[0], g = s && G.get(s.gesteId);
      const au = s ? s.ausloeser : { art: "klick" };
      const schirm = (g && g.schirmName) || (s ? s.schirm.split(":")[0].split("/").pop().replace(/\.jsx$/, "") : "");
      a.ausloeserText = !s ? "Lohn: nur sichtbar, nie gespielt" : au.art === "folge" && G.get(au.von) ? `Folgt auf „${G.get(au.von).titel}“`
        : au.art === "laden" ? `Beim Öffnen des Schirms ${schirm}` : au.art === "zeitplan" ? "Zeitgesteuert in der App" : au.art === "ereignis" ? `Ein Ereignis in der App (${schirm})`
          : g && g.knopf ? `Klick auf „${kurz(g.knopf, 60)}“ im Schirm ${schirm}` : `Ein Geste im Schirm ${schirm}`;
    }
  }
  for (const gr of teileRoh) { const a = ablaeufe.find((x) => x.id === gr[0].split("#")[0]); if (a) a.teile.push(gr); }

  // 2f. le catalogue, au format lu par les lecteurs du Planspiel (docs/ablaeufe-1216/FORMAT.md)
  const kat = {
    _quelle: "GÉNÉRÉ par scripts/ablaeufe-1216/rassembler.mjs à partir des dissections du CODE (docs/ablaeufe-1216/dissection/D*.json) et du scan scripts/ablaeufe-1216/code-scannen.mjs pour la part pas encore disséquée — ne pas modifier à la main. Clé concept:ablaeufe_v2_1216. Format : docs/ablaeufe-1216/FORMAT.md.",
    version: "dissection-1216", format: 1, dissectionen: D.map((d) => d.id), codes: {},
    ablaeufe: ablaeufe.map((a) => {
      for (const l of a.lohn) nicht.push({ id: `schritt:${a.id}#${l.nr}`, ablauf_id: a.id, nr: l.nr, titel: l.titel, grund: "lohn", text: "Lohn: nur der Titel, nie gespielt." });
      return { id: a.id, name: a.name, profil: a.profil, ausloeser: a.ausloeserText, schritte: a.schritte,
        ...(a.weiter.length ? { weiter: a.weiter } : {}), ...(a.weiterOffen ? { weiterOffen: a.weiterOffen } : {}),
        ...(a.teile.length ? { teile: a.teile } : {}), ...(a.geteilt.length ? { geteilt: a.geteilt } : {}) };
    }),
    nicht_anwendbar: nicht,
    automatisch: ecarts.automatisch.map(({ gesteId, titel, geste, ablauf, quelle }) => ({ gesteId, titel, ...(geste ? { geste } : {}), ablauf: idVon(ablauf), quelle })),
    hinweise: [],
  };
  return { kat, S, D, ecarts, abgleich };
}

// ---- 3. le relevé en Markdown ------------------------------------------------------------------------------------------------
export function rassembleMd({ kat, S, D, ecarts, abgleich }) {
  const L = [], p = (...x) => L.push(...x);
  const schritte = kat.ablaeufe.flatMap((a) => a.schritte);
  const proProfil = {}, proQuelle = {};
  for (const s of schritte) { proProfil[s.profil] = (proProfil[s.profil] || 0) + 1; proQuelle[s.quelle] = (proQuelle[s.quelle] || 0) + 1; }
  if (kat.nicht_anwendbar.length) proProfil.lohn = kat.nicht_anwendbar.length;
  const proAblauf = {};
  for (const a of kat.ablaeufe) proAblauf[a.profil] = (proAblauf[a.profil] || 0) + 1;
  const tab = (rows, kopf) => { p(`| ${kopf.join(" | ")} |`, `|${kopf.map(() => "---").join("|")}|`); for (const r of rows) p(`| ${r.map((x) => String(x == null ? "—" : x).replace(/\|/g, "/")).join(" | ")} |`); p(""); };
  p("# Catalogue des Abläufe rassemblé (ABL, 16.12.2026)", "",
    "> GÉNÉRÉ par `scripts/ablaeufe-1216/rassembler.mjs` — ne pas modifier à la main. Format du catalogue : `docs/ablaeufe-1216/FORMAT.md`.", "",
    `Dissections rassemblées : **${D.map((d) => d.id).join(", ") || "aucune"}**. Pas encore livrées : ${DISSECTIONEN.filter((d) => !D.some((x) => x.id === d.id)).map((d) => d.id).join(", ") || "aucune"} — leur part du code reste couverte par le scan (quelle « scanner »).`, "",
    "## Totaux", "");
  tab([["gestes des dissections (ids uniques)", D.reduce((n, d) => n + d.gestes.length, 0) - ecarts.doppelt.length],
    ["Schritte du catalogue (un geste = un Schritt)", schritte.length], ["… dont tirés d'une dissection", schritte.length - (proQuelle.scanner || 0)], ["… dont tirés du scan", proQuelle.scanner || 0],
    ["Schritte de paie (titre seul, gris)", kat.nicht_anwendbar.length], ["Abläufe (un profil chacun)", kat.ablaeufe.length],
    ["gestes du système (pas un Schritt)", ecarts.automatisch.length], ["gestes sans écran de l'app (pas un Schritt)", ecarts.ohneSchirm.length], ["préférences d'appareil (techniques, pas un Schritt)", ecarts.lokal.length],
    ["reprises d'un geste par un second Ablauf (citées, pas recopiées)", ecarts.geteilt.length]], ["", "nombre"]);
  p("## Décompte par profil", "");
  tab([...PROFILE, "lohn"].filter((x, i, l) => l.indexOf(x) === i && (proProfil[x] || proAblauf[x])).map((x) => [x, proProfil[x] || 0, proAblauf[x] || 0]), ["profil", "Schritte", "Abläufe"]);
  p("## Par source", "");
  tab(Object.entries(proQuelle).sort().map(([k, v]) => [k, v]), ["source", "Schritte"]);
  p("## Écarts scanner ↔ dissections (tranchés)", "",
    `Le scan voit ${S.schritte.length} gestes. **${abgleich.repris}** sont repris par une dissection (une ligne de leur fonction est citée).`, "",
    `### Du scan, classés techniques ou lectures par une dissection : ${abgleich.technique.length} — TRANCHÉ : hors catalogue (la dissection a lu le code et dit pourquoi)`, "");
  tab(abgleich.technique.map((x) => [`\`${x.geste}\``, x.funktion, x.quelle, x.raison]), ["geste du scan", "fonction", "dissection", "raison de la dissection"]);
  p(`### Du scan, dans le périmètre d'une dissection livrée mais absents d'elle : ${abgleich.manque.length} — TRANCHÉ : gardés tels que le scan les donne (quelle « scanner »), rien ne se perd`, "");
  tab(abgleich.manque.map((x) => [`\`${x.geste}\``, x.funktion, `\`${x.schirm}\``, x.profil, x.quelle]), ["geste du scan", "fonction", "écran", "profil (scan)", "dissection"]);
  p(`### Du scan, hors des dissections livrées : ${abgleich.attente.length} — TRANCHÉ : gardés du scan jusqu'à la dissection qui les couvre`, "");
  const att = {};
  for (const x of abgleich.attente) att[x.quelle] = (att[x.quelle] || 0) + 1;
  tab(Object.entries(att).sort().map(([k, v]) => [k, v]), ["en attente de", "gestes"]);
  p(`### Des dissections, absents du scan : ${abgleich.inverse.length} — TRANCHÉ : gardés (la dissection a lu le code ; le scan est mécanique)`, "");
  tab(abgleich.inverse.map((x) => [x.gesteId, x.geste ? `\`${x.geste}\`` : null, x.quelle, x.grund, x.gardé ? "Schritt" : "liste à part"]), ["geste", "fichier:ligne", "dissection", "pourquoi le scan ne le voit pas", "dans le catalogue"]);
  p("## Choix du rassemblement", "",
    `- **Gestes du système** (${ecarts.automatisch.length}, profil « system » d'une dissection) : aucune personne ne les fait ; ils sont listés dans \`automatisch\` du catalogue, hors Schritte.`,
    `- **Gestes sans écran** (${ecarts.ohneSchirm.length}) : ni la dissection ni le scan ne trouvent un écran \`.jsx\` qui les déclenche (porte sans appelant, commande jamais appelée, suite d'un autre geste sans écran propre) ; hors Schritte, listés ci-dessous.`,
    `- **Préférences d'appareil** (${ecarts.lokal.length}) : un geste qui n'écrit que dans le navigateur (localStorage) est technique (règle 4 des consignes) : hors catalogue${ecarts.lokal.length ? ` (${ecarts.lokal.map((x) => x.gesteId).join(", ")})` : ""}.`,
    `- **Reprises** (${ecarts.geteilt.length}) : un geste qu'un second Ablauf de dissection reprend n'y est pas recopié ; l'Ablauf le cite dans \`geteilt\` (\`ablaufId#nr\`).`,
    `- **Profil corrigé** (${ecarts.profilKorrigiert.length}) : quand le pas d'un Ablauf de dissection donne un autre profil que le geste, le profil du geste (son droit) l'emporte.`,
    `- **Renvois inconnus** (${ecarts.unbekannt.length}) : un pas qui cite un geste absent des dissections est écarté.`,
    `- **weiter non résolus** (${ecarts.weiterOffen.length}) : un renvoi vers un Ablauf d'une dissection pas encore livrée reste dans \`weiterOffen\` ; il se résout au lot de cette dissection.`,
    "- **Frist** : un nombre n'est repris (`frist_werktage`, `frist_std`) que si la dissection écrit « n Werktage » ou « n Std. » ; sinon le texte reste dans `frist_beleg` et les lecteurs disent « nicht gemessen ».", "");
  p("### Gestes sans écran", "");
  tab(ecarts.ohneSchirm.map((x) => [x.gesteId, x.geste ? `\`${x.geste}\`` : null, x.quelle, x.ecran]), ["geste", "fichier:ligne", "dissection", "écran selon la dissection"]);
  p("### Gestes du système", "");
  tab(ecarts.automatisch.map((x) => [x.gesteId, x.geste ? `\`${x.geste}\`` : null, x.quelle, x.profil]), ["geste", "fichier:ligne", "dissection", "profil"]);
  p("### Profils corrigés, renvois inconnus, weiter non résolus", "");
  tab([...ecarts.profilKorrigiert.map((x) => ["profil", x.ablauf, x.geste, `${x.dissection} → ${x.droit}`]), ...ecarts.unbekannt.map((x) => ["geste inconnu", x.ablauf, x.geste, "écarté"]),
    ...ecarts.weiterOffen.map((x) => ["weiter", x.ablauf, x.weiter, "weiterOffen"]), ...ecarts.doppelt.map((x) => ["id en double", x.quelle, x.id, `gardé de ${x.schon}`])], ["écart", "Ablauf / source", "geste / cible", "tranché"]);
  return L.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = rassembler();
  const ziele = [[ZIEL_JSON, `${JSON.stringify(r.kat, null, 1)}\n`], [ZIEL_MD, `${rassembleMd(r)}\n`]];
  let alt = 0;
  for (const [p, inhalt] of ziele) {
    const f = path.join(ROOT, p), ist = existsSync(f) ? readFileSync(f, "utf8") : null;
    if (process.argv.includes("--check")) { if (ist !== inhalt) { console.error(`pas à jour : ${p}`); alt++; } }
    else if (ist !== inhalt) { writeFileSync(f, inhalt); console.log(`écrit : ${p}`); }
  }
  if (alt) process.exit(1);
  const n = r.kat.ablaeufe.reduce((s, a) => s + a.schritte.length, 0);
  const pro = {};
  for (const a of r.kat.ablaeufe) for (const s of a.schritte) pro[s.profil] = (pro[s.profil] || 0) + 1;
  console.log(`rassemblé (${r.D.map((d) => d.id).join("+")}) : ${n} Schritte, ${r.kat.nicht_anwendbar.length} paie, ${r.kat.ablaeufe.length} Abläufe ; scan repris ${r.abgleich.repris}, technique ${r.abgleich.technique.length}, manque ${r.abgleich.manque.length}, attente ${r.abgleich.attente.length}, inverse ${r.abgleich.inverse.length}`);
  console.log(JSON.stringify(pro));
}
