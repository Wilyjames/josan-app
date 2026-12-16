// =============================================================================
// scripts/ablaeufe-1216/katalog-bauen.mjs — ABL-AUDIT 16.12 : construit le catalogue v2-1216 depuis spec.mjs + signale-spec.mjs.
//   node scripts/ablaeufe-1216/katalog-bauen.mjs            → écrit les fichiers générés
//   node scripts/ablaeufe-1216/katalog-bauen.mjs --check    → échoue si un fichier généré n'est pas à jour
// Fichiers générés (jamais à la main) :
//   docs/ablaeufe-1216/katalog-v2-1216.json                 le catalogue (même forme que profilVerteilungV2.json, plus Fristen et signaux)
//   docs/ablaeufe-1216/PROPOSITION-TABELLEN.md              avant / après / raison, pas par pas et signal par signal
//   src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json  le même catalogue, lu par le Planspiel sous concept:ablaeufe_v2_1216
// Entrées : profilVerteilungV2.json (la v2 en prod), katalogModelle-1204.gen.json (les Fristen d'aujourd'hui),
//           docs/ablaeufe-1216/messung-prod-1216.json (comptes agrégés de la prod, 30 jours ; aucun nom).
// =============================================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KATALOG, RAUS, ABLAUF_RAUS, GRUENDE, TRAEGER_TEXT, BEREICH, KORREKTUREN } from "./spec.mjs";
import { SCHREIB_BEREICHE } from "../../src/lib/roles.js";
import { VERTRETUNG_VORSCHLAG } from "../../src/modules/zwillingRegler/vertretungVorschlag.js";
import { SIGNALE, PALIERS, SIGNAL_NAMEN } from "./signale-spec.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (p) => JSON.parse(readFileSync(path.join(ROOT, p), "utf8"));
const V2 = lies("src/modules/tagesbericht/profilVerteilungV2.json");
const MOD = lies("src/lib/zwilling/katalogModelle-1204.gen.json");
const PROD = existsSync(path.join(ROOT, "docs/ablaeufe-1216/messung-prod-1216.json")) ? lies("docs/ablaeufe-1216/messung-prod-1216.json") : {};

export const VERSION = "v2-1216";
export const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const EMPFAENGER_SONDER = ["mitarbeiter", "traeger", "auftraggeber"];

// ---- la v2 d'aujourd'hui, pas par pas ------------------------------------------------------------------------------
function altSchritte() {
  const m = new Map();
  const frist = new Map(MOD.modelle.flatMap((a) => a.schritte.map((s) => [`${a.id}#${s.nr}`, s.frist_werktage])));
  for (const a of V2.ablaeufe) for (const s of a.schritte)
    m.set(`${a.id}#${s.nr}`, { key: `${a.id}#${s.nr}`, ablauf: a.id, ablaufName: a.name, nr: s.nr, titel: s.titel, kennung: s.kennung || [], profil: s.profil || null,
      teile: s.teile || null, grund: null, text: null, frist: frist.get(`${a.id}#${s.nr}`) ?? null });
  for (const a of V2.ablaeufe) for (const n of a.neu || [])
    m.set(`${a.id}#neu`, { key: `${a.id}#neu`, ablauf: a.id, ablaufName: a.name, nr: "neu", titel: n.titel, kennung: [{ funktion_id: n.funktion_id, titel: n.titel }],
      profil: n.profil || null, teile: n.teile || null, grund: null, text: null, frist: n.frist_werktage ?? null });
  for (const x of V2.nicht_anwendbar)
    m.set(`${x.ablauf_id}#${x.nr}`, { key: `${x.ablauf_id}#${x.nr}`, ablauf: x.ablauf_id, ablaufName: (V2.ablaeufe.find((a) => a.id === x.ablauf_id) || {}).name, nr: x.nr,
      titel: x.titel, kennung: [], profil: null, teile: null, grund: x.grund, text: x.text, frist: frist.get(`${x.ablauf_id}#${x.nr}`) ?? null });
  return m;
}
const ALT = altSchritte();
const profileVon = (s) => (s.teile ? [...new Set(s.teile.map((t) => t.profil))] : s.profil ? [s.profil] : []);
const werText = (s) => (s.grund ? `Funktion (${s.grund})` : s.traeger ? `Träger: ${s.traeger}` : profileVon(s).join(" + ") || "—");
const fristText = (s) => (s.frist_std != null ? `${s.frist_std} Std.` : s.frist_werktage != null ? `${s.frist_werktage} WT` : s.frist != null ? `${s.frist} WT` : "nicht gemessen");

// ---- le catalogue cible ----------------------------------------------------------------------------------------------
export function bauen() {
  const fehler = [];
  const benutzt = new Map();   // ancien pas → nouveau id#nr
  const ablaeufe = [], nichtAnwendbar = [];
  for (const a of KATALOG) {
    const schritte = [];
    a.schritte.forEach((roh, i) => {
      const nr = i + 1, ziel = `${a.id}#${nr}`;
      let s;
      if (typeof roh === "string" || Array.isArray(roh)) {
        const [ref, o = {}] = Array.isArray(roh) ? roh : [roh, {}];
        const alt = ALT.get(ref);
        if (!alt) { fehler.push(`${ziel} : pas inconnu ${ref}`); return; }
        const umbenannt = o.titel && o.titel !== alt.titel;
        s = { nr, titel: o.titel || alt.titel, profil: alt.profil, teile: alt.teile ? alt.teile.map((t) => ({ ...t })) : null, grund: alt.grund, text: alt.text,
          kennung: umbenannt ? alt.kennung.map((k) => ({ funktion_id: k.funktion_id, titel: o.titel })) : alt.kennung,
          frist_werktage: o.wt ?? alt.frist, ...(o.std != null ? { frist_std: o.std } : {}), herkunft: [ref], art: umbenannt || o.wt != null || o.std != null ? "geändert" : "gleich" };
        if (umbenannt && !s.kennung.length && !s.grund) s.kennung = [{ funktion_id: null, titel: o.titel }];
      } else if (roh.aus) {
        const alte = roh.aus.map((r) => ALT.get(r));
        if (alte.some((x) => !x)) { fehler.push(`${ziel} : pas inconnu dans ${roh.aus}`); return; }
        const f = alte.flatMap((x) => x.kennung.map((k) => k.funktion_id)).find(Boolean) || null;
        s = { nr, titel: roh.titel, profil: roh.profil || null, teile: roh.teile || null, grund: null, text: null, kennung: [{ funktion_id: f, titel: roh.titel }],
          frist_werktage: roh.wt, ...(roh.std != null ? { frist_std: roh.std } : {}), herkunft: roh.aus, art: roh.aus.length > 1 ? "fondu" : "geändert" };
      } else if (roh.neu) {
        s = { nr, titel: roh.neu, profil: roh.profil || null, teile: roh.teile || null, grund: roh.traeger ? roh.traeger : null, text: roh.traeger ? TRAEGER_TEXT[roh.traeger] : null,
          kennung: [{ funktion_id: roh.f || null, titel: roh.neu }], frist_werktage: roh.wt, ...(roh.std != null ? { frist_std: roh.std } : {}), wo: roh.wo, herkunft: [], art: "neu" };
        if (!roh.wo) fehler.push(`${ziel} : pas neuf sans geste (wo)`);
      }
      for (const r of s.herkunft) { if (benutzt.has(r)) fehler.push(`${r} repris deux fois (${benutzt.get(r)} et ${ziel})`); benutzt.set(r, ziel); }
      for (const p of profileVon(s)) if (!BUERO.includes(p)) fehler.push(`${ziel} : profil inconnu ${p}`);
      if (!s.profil && !s.teile && !s.grund) fehler.push(`${ziel} : aucun porteur`);
      if (!Number.isFinite(s.frist_werktage)) fehler.push(`${ziel} : Frist manquante`);
      if (s.grund) nichtAnwendbar.push({ id: `schritt:${ziel}`, ablauf_id: a.id, nr, titel: s.titel, grund: s.grund, text: s.text || "", frist_werktage: s.frist_werktage });
      schritte.push(s);
    });
    ablaeufe.push({ ...a, schritte });
  }
  // ---- responsables : un domaine d'écriture par porteur, le droit vérifié, un suppléant qui a le même droit -----------
  const LEITUNG = ["master", "chefin"];
  const darf = (bereich, p) => !!SCHREIB_BEREICHE[bereich] && SCHREIB_BEREICHE[bereich].standard.includes(p);
  /** Le suppléant : la Vertretung proposée par le code (aucune n'est réglée en prod), s'il a le droit ; sinon le premier profil
   *  du domaine (hors direction) qui l'a ; sinon la Geschäftsführung (qui a tous les droits du bureau). */
  const vertreterFuer = (bereich, p) => {
    const v = VERTRETUNG_VORSCHLAG[p];
    if (v && v !== p && darf(bereich, v)) return { profil: v, quelle: "vorschlag" };
    const andere = (SCHREIB_BEREICHE[bereich] ? SCHREIB_BEREICHE[bereich].standard : []).find((x) => x !== p && !LEITUNG.includes(x));
    if (andere) return { profil: andere, quelle: "bereich" };
    return { profil: p === "chefin" ? "master" : "chefin", quelle: "leitung" };
  };
  for (const a of ablaeufe) for (const s of a.schritte) {
    if (s.grund) continue;
    const ziel = `${a.id}#${s.nr}`;
    const pruefe = (p, key) => {
      const bereich = BEREICH[key];
      if (!bereich) { fehler.push(`${key} : aucun domaine d'écriture`); return null; }
      if (!SCHREIB_BEREICHE[bereich]) { fehler.push(`${key} : domaine inconnu ${bereich}`); return null; }
      if (!darf(bereich, p)) fehler.push(`${key} : ${p} n'a pas le droit « ${bereich} »`);
      return { bereich, berechtigt: SCHREIB_BEREICHE[bereich].standard.filter((x) => BUERO.includes(x)), vertreter: vertreterFuer(bereich, p) };
    };
    if (s.teile) s.teile = s.teile.map((t) => ({ ...t, ...(pruefe(t.profil, `${ziel}:${t.profil}`) || {}) }));
    else Object.assign(s, pruefe(s.profil, ziel) || {});
  }
  // un signal rattaché à un Schritt va à SON responsable (ou à ses parties), jamais à un autre profil du bureau
  for (const z of SIGNALE) {
    if (!z.ablauf || z.ablauf === "*") continue;
    const [id, nr] = z.ablauf.split("#"); const a = ablaeufe.find((x) => x.id === id), st = a && a.schritte[Number(nr) - 1];
    if (!st) continue;
    const verantw = st.teile ? st.teile.map((t) => t.profil) : st.profil ? [st.profil] : [];
    const eskal = z.typ.includes("eskal") || z.typ.endsWith("_frist") ? ["chefin", "teamleiter"] : [];
    for (const p of z.profile) if (BUERO.includes(p) && !verantw.includes(p) && !eskal.includes(p)) fehler.push(`signal ${z.typ} → ${p} : pas responsable de ${z.ablauf} (${verantw.join("+") || "fonction"})`);
  }
  for (const k of KORREKTUREN) if (!k.schritt || !k.grund) fehler.push("correction sans pas ou sans raison");
  for (const k of Object.keys(BEREICH)) {
    const [ref, teil] = k.split(":"); const [id, nr] = ref.split("#");
    const a = ablaeufe.find((x) => x.id === id), s = a && a.schritte[Number(nr) - 1];
    if (!s || (teil ? !(s.teile || []).some((t) => t.profil === teil) : !!s.teile || !!s.grund)) fehler.push(`BEREICH : clé sans pas ${k}`);
  }
  for (const k of ALT.keys()) {
    if (benutzt.has(k) && RAUS[k]) fehler.push(`${k} à la fois repris et retiré`);
    if (!benutzt.has(k) && !RAUS[k]) fehler.push(`${k} ni repris ni retiré`);
  }
  for (const [k, [g]] of Object.entries(RAUS)) { if (!ALT.has(k)) fehler.push(`RAUS : pas inconnu ${k}`); if (!GRUENDE[g]) fehler.push(`RAUS : raison inconnue ${g}`); }
  const ids = new Set(ablaeufe.map((a) => a.id));
  if (ids.size !== ablaeufe.length) fehler.push("id d'Ablauf en double");
  for (const z of SIGNALE) {
    if (!SIGNAL_NAMEN[z.typ]) fehler.push(`signal ${z.typ} : sans nom allemand`);
    for (const p of z.profile) if (!BUERO.includes(p) && !EMPFAENGER_SONDER.includes(p)) fehler.push(`signal ${z.typ} : profil inconnu ${p}`);
    if (z.ablauf && z.ablauf !== "*") { const [id, nr] = z.ablauf.split("#"); const a = ablaeufe.find((x) => x.id === id); if (!a || !a.schritte[Number(nr) - 1]) fehler.push(`signal ${z.typ} : pas inconnu ${z.ablauf}`); }
  }
  if (fehler.length) throw new Error(`catalogue v2-1216 invalide :\n  ${fehler.join("\n  ")}`);
  return { ablaeufe, nichtAnwendbar, benutzt };
}

// ---- la sortie au format de la v2 (+ Fristen, déclencheur, signaux) ----------------------------------------------------
export function katalogJson({ ablaeufe, nichtAnwendbar }) {
  return {
    _quelle: "GÉNÉRÉ par scripts/ablaeufe-1216/katalog-bauen.mjs depuis spec.mjs et signale-spec.mjs — ne pas modifier à la main. Catalogue v2-1216 (ABL-AUDIT), clé concept:ablaeufe_v2_1216.",
    version: VERSION,
    codes: V2.codes,
    ablaeufe: ablaeufe.map((a) => ({
      id: a.id, name: a.name, ausloeser: a.ausloeser,
      schritte: a.schritte.filter((s) => !s.grund).map((s) => ({ nr: s.nr, titel: s.titel, kennung: s.kennung, ...(s.teile ? { teile: s.teile } : { profil: s.profil, bereich: s.bereich, berechtigt: s.berechtigt, vertreter: s.vertreter }),
        frist_werktage: s.frist_werktage, ...(s.frist_std != null ? { frist_std: s.frist_std } : {}), ...(s.wo ? { wo: s.wo } : {}) })),
    })),
    nicht_anwendbar: nichtAnwendbar,
    hinweise: [],
    signale: SIGNALE.map((z) => ({ typ: z.typ, name: SIGNAL_NAMEN[z.typ], profile: z.profile, kanal: z.kanal, wann: z.wann, ablauf: z.ablauf })),
    paliers: { normal: PALIERS.normal, dringend: PALIERS.dringend },
    korrekturen: KORREKTUREN,
  };
}

// ---- les tableaux de PROPOSITION ------------------------------------------------------------------------------------------
const zelle = (x) => String(x ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const zeile = (xs) => `| ${xs.map(zelle).join(" | ")} |`;

function prodEmpfaenger() {
  const m = new Map();
  for (const r of PROD.typ_drole || []) { if (!m.has(r.typ)) m.set(r.typ, []); m.get(r.typ).push(r); }
  return m;
}

export function tabellen(b) {
  const { ablaeufe, benutzt } = b;
  const L = [];
  const nAlt = ALT.size, nNeu = ablaeufe.reduce((n, a) => n + a.schritte.length, 0);
  const raus = Object.keys(RAUS).length;
  L.push("# Catalogue v2-1216 — tableaux générés", "",
    "> GÉNÉRÉ par `scripts/ablaeufe-1216/katalog-bauen.mjs` (spec.mjs, signale-spec.mjs). Ne pas modifier à la main.", "",
    `Abläufe : ${V2.ablaeufe.length} → ${ablaeufe.length}. Pas : ${nAlt} → ${nNeu} (${raus} retirés, ${ablaeufe.flatMap((a) => a.schritte).filter((s) => s.art === "neu").length} neufs, ${ablaeufe.flatMap((a) => a.schritte).filter((s) => s.art === "fondu").length} fondus).`, "");
  // 1. Abläufe
  L.push("## 1. Les Abläufe : avant → après", "", zeile(["avant", "pas", "après", "pas", "changement", "raison"]), zeile(["---", "---", "---", "---", "---", "---"]));
  for (const a of V2.ablaeufe) {
    const n = [...ALT.values()].filter((s) => s.ablauf === a.id).length;
    const ziele = ablaeufe.filter((x) => x.aus.includes(a.id));
    const art = ABLAUF_RAUS[a.id] && !ziele.length ? "retiré" : ziele.length > 1 ? "coupé / partagé" : ziele[0] && ziele[0].id !== a.id ? "renommé / fondu" : "gardé";
    L.push(zeile([`${a.id} — ${a.name}`, n, ziele.map((z) => `${z.id} — ${z.name}`).join(" ; ") || "—", ziele.map((z) => z.schritte.length).join(" + ") || 0, art, ABLAUF_RAUS[a.id] || ""]));
  }
  for (const a of ablaeufe.filter((x) => !x.aus.length || x.schritte.every((s) => s.art === "neu")))
    L.push(zeile(["—", 0, `${a.id} — ${a.name}`, a.schritte.length, "neuf", `Gestes de l'app sans Ablauf (inventaire, tableau B) ; déclencheur : ${a.ausloeser}`]));
  L.push("");
  // 2. pas par pas
  L.push("## 2. Pas par pas : avant → après", "", zeile(["avant", "titre", "porteur", "Frist", "après", "Frist", "raison"]), zeile(["---", "---", "---", "---", "---", "---", "---"]));
  const nach = new Map(ablaeufe.flatMap((a) => a.schritte.map((s) => [`${a.id}#${s.nr}`, s])));
  for (const s of ALT.values()) {
    const z = benutzt.get(s.key);
    const r = RAUS[s.key];
    const n = z ? nach.get(z) : null;
    const grund = r ? `${GRUENDE[r[0]]}${r[1] ? ` (${r[1]})` : ""}` : n.art === "fondu" ? `Fondu avec ${n.herkunft.filter((h) => h !== s.key).join(", ")} : même moment, porteurs en parallèle ou même personne au même écran.`
      : n.art === "geändert" ? [n.titel !== s.titel ? "Titre ramené au geste de l'app." : "", n.frist_werktage !== s.frist || n.frist_std != null ? "Frist corrigée." : ""].filter(Boolean).join(" ") : "";
    L.push(zeile([s.key, s.titel, werText(s), s.frist != null ? `${s.frist} WT` : "nicht gemessen", z ? `${z} — ${n.titel}` : "retiré", n ? fristText(n) : "—", grund]));
  }
  L.push("");
  // 3. pas neufs
  L.push("## 3. Pas neufs (gestes de l'app qui n'avaient aucun Ablauf)", "", zeile(["après", "titre", "porteur", "Frist", "geste (fichier:ligne)"]), zeile(["---", "---", "---", "---", "---"]));
  for (const a of ablaeufe) for (const s of a.schritte) if (s.art === "neu") L.push(zeile([`${a.id}#${s.nr}`, s.titel, werText(s), fristText(s), s.wo]));
  L.push("");
  // 4. signaux
  const pe = prodEmpfaenger();
  L.push("## 4. Signaux : qui, quand, combien", "", "« Avant » = destinataires mesurés en prod sur 30 jours (profil : nombre), comptes agrégés.", "",
    zeile(["signal", "avant (prod, 30 j.)", "après : profils", "canal", "quand", "Ablauf", "raison"]), zeile(["---", "---", "---", "---", "---", "---", "---"]));
  for (const z of SIGNALE) {
    const av = (pe.get(z.typ) || []).map((r) => `${r.profil}:${r.n}`).join(" ") || "nicht gemessen (pas de Glocke en 30 j.)";
    L.push(zeile([z.typ, av, z.profile.join(", "), z.kanal, z.wann, z.ablauf || "hors Planspiel", z.grund || "inchangé"]));
  }
  L.push("", `Paliers d'escalade — avant : ${PALIERS.vorher.avant}. Après : normal ${PALIERS.normal.stufen.map((s) => `+${s.nach} WT → ${s.an}`).join(", ")} ; urgent (Frist 0) ${PALIERS.dringend.stufen.map((s) => `+${s.nach} Std. → ${s.an}`).join(", ")}.`, "");
  // 5. profils
  L.push("## 5. Par profil : pas portés et signaux", "", zeile(["profil", "pas avant", "pas après", "signaux reçus en prod (30 j.)", "types de signaux après"]), zeile(["---", "---", "---", "---", "---"]));
  const proProfil = (liste, p) => liste.filter((s) => profileVon(s).includes(p)).length;
  const alt = [...ALT.values()], neu = ablaeufe.flatMap((a) => a.schritte);
  const n30 = new Map((PROD.notifications_drole || []).map((r) => [r.profil, r.letzte_30_tage]));
  // un profil qui existe en prod sans aucune ligne de notification : 0 mesuré (et non « nicht gemessen »)
  for (const r of PROD.profile || []) { const p = String(r.profil).split("/")[1]; if (p && !n30.has(p)) n30.set(p, 0); }
  for (const p of [...BUERO, "mitarbeiter"])
    L.push(zeile([p, p === "mitarbeiter" ? "—" : proProfil(alt, p), p === "mitarbeiter" ? "— (déclencheur)" : proProfil(neu, p), n30.has(p) ? n30.get(p) : "nicht gemessen",
      SIGNALE.filter((z) => z.profile.includes(p)).map((z) => z.typ).join(", ") || "—"]));
  L.push("");
  return L.join("\n");
}

// ---- le tableau des responsables (AUDIT.md, entre les balises ; comptes de la prod, sans nom ni id) ----------------------
const NAMEN = { master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", statistiker: "Statistiker",
  kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung", material: "Materialwirtschaft", lnb: "LN-Management",
  projektmanager: "Projektmanager", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement" };
export function verantwortungTabelle(b) {
  // la règle du serveur (zwilling_traeger_lesen) : les comptes choisis, sinon les comptes actifs du profil principal
  const gew = new Map((PROD.traeger_gewaehlt || []).map((r) => [r.profil, r.konten]));
  const haupt = new Map((PROD.konten_profil || []).map((r) => [r.profil, r.konten_aktiv]));
  const vt = new Map((PROD.vertretung || []).filter((r) => r.vertretung !== "∅").map((r) => [r.profil, r.vertretung]));
  const konten = (p) => (gew.get(p) || haupt.get(p) || 0);
  const L = [], zeilen = [];
  for (const a of b.ablaeufe) for (const s of a.schritte) {
    if (s.grund) { zeilen.push([`${a.id}#${s.nr}`, `Funktion (${s.grund})`, "— (porté par la fonction ce jour-là)", "—", "—"]); continue; }
    for (const t of s.teile ? s.teile.map((x) => ({ ...x, teil: true })) : [s]) {
      const k = konten(t.profil), v = vt.get(t.profil) && SCHREIB_BEREICHE[t.bereich].standard.includes(vt.get(t.profil)) ? { profil: vt.get(t.profil), quelle: "eingestellt" } : t.vertreter;
      zeilen.push([`${a.id}#${s.nr}${t.teil ? ` (Teil)` : ""}`, NAMEN[t.profil], `ja — ${t.bereich}`, k ? `${k}` : "**0 — kein Verantwortlicher**",
        `${NAMEN[v.profil]} (${{ vorschlag: "Vorschlag", bereich: "Bereich", leitung: "Leitung", eingestellt: "eingestellt" }[v.quelle]}, ${konten(v.profil)} Konto${konten(v.profil) === 1 ? "" : "en"})`]);
    }
  }
  const ohne = zeilen.filter((z) => z[3].includes("kein")).length;
  L.push(`Profils sans compte en prod : ${[...new Set(b.ablaeufe.flatMap((a) => a.schritte.flatMap((s) => (s.teile || [s]).map((t) => t.profil))))].filter((p) => p && !konten(p)).map((p) => NAMEN[p]).join(", ") || "aucun"}. `
    + `Vertretung réglée en prod : ${vt.size} profil(s) sur 15. Porteurs (pas + parties) : ${zeilen.length}, dont ${ohne} « kein Verantwortlicher ». Corrections de responsable : ${KORREKTUREN.length}.`, "");
  L.push("| Schritt | profil responsable | droit vérifié (domaine) | comptes (prod) | suppléant (source, comptes) |", "|---|---|---|---|---|");
  for (const z of zeilen) L.push(`| ${z.join(" | ")} |`);
  L.push("", "**Corrections**", "", "| Schritt | avant | après | raison |", "|---|---|---|---|");
  for (const k of KORREKTUREN) L.push(`| ${k.schritt} | ${k.vorher} | ${k.nachher} | ${k.grund} |`);
  return L.join("\n");
}
const MARKE = ["<!-- VERANTWORTUNG:BEGIN (généré par scripts/ablaeufe-1216/katalog-bauen.mjs) -->", "<!-- VERANTWORTUNG:END -->"];

if (import.meta.url === `file://${process.argv[1]}`) {
  const b = bauen();
  const json = `${JSON.stringify(katalogJson(b), null, 1)}\n`;
  const ziele = [
    ["docs/ablaeufe-1216/katalog-v2-1216.json", json],
    ["docs/ablaeufe-1216/PROPOSITION-TABELLEN.md", `${tabellen(b)}\n`],
  ];
  if (process.argv.includes("--src") || existsSync(path.join(ROOT, "src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json")))
    ziele.push(["src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json", json]);
  {
    const f = path.join(ROOT, "docs/ablaeufe-1216/AUDIT.md");
    const t = readFileSync(f, "utf8"), i = t.indexOf(MARKE[0]), j = t.indexOf(MARKE[1]);
    if (i >= 0 && j > i) ziele.push(["docs/ablaeufe-1216/AUDIT.md", `${t.slice(0, i + MARKE[0].length)}\n${verantwortungTabelle(b)}\n${t.slice(j)}`]);
  }
  let alt = 0;
  for (const [p, inhalt] of ziele) {
    const f = path.join(ROOT, p);
    const ist = existsSync(f) ? readFileSync(f, "utf8") : null;
    if (process.argv.includes("--check")) { if (ist !== inhalt) { console.error(`pas à jour : ${p}`); alt++; } }
    else if (ist !== inhalt) { writeFileSync(f, inhalt); console.log(`écrit : ${p}`); }
  }
  if (alt) process.exit(1);
  const n = b.ablaeufe.reduce((x, a) => x + a.schritte.length, 0);
  console.log(`catalogue ${VERSION} : ${b.ablaeufe.length} Abläufe, ${n} pas, ${Object.keys(RAUS).length} pas retirés, ${SIGNALE.length} signaux`);
}
