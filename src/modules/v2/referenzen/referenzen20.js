// V2 · RÉFÉRENCES VÉRIFIABLES (concept 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7) — lot C2-REFERENZEN, 19.12.2026.
//
// Le chapitre 20 du concept cite ~110 repères de code figés (révision + chemin + lignes). Ce module, PUR,
// les relit et dit pour chacun si le fichier existe encore AUJOURD'HUI, et où se trouve à peu près l'extrait :
//   · parseReferenzen(text)       → les définitions « [S01]: https://github.com/…/blob/<sha>/<chemin>#La-Lb »
//                                     + les révisions de 20.1, chacune rangée dans sa section 20.N ;
//   · pruefeReferenzen(refs, io)  → un statut par référence (io = lecteurs injectés : rien n'est lu ici) ;
//   · renderReferenzen(result)    → le texte de docs/v2-1216/architektur/REFERENZEN-20.md (généré par
//                                     scripts/referenzen-20/referenzen.mjs, jamais à la main).
// Concept 20.7 : la présence d'un fichier ne prouve ni l'activation ni le résultat — le document le redit.
// Paie : un chemin de paie n'est jamais lu (statut « nicht gelesen (Lohn) »). Aucun import par l'app : pas de clé.

export const SEKTIONEN = {
  "20.1": "Photographie de travail",
  "20.2": "État, chaîne et pilotage",
  "20.3": "Simulation, ressources, prévision et autonomie",
  "20.4": "Raccordements entre les métiers",
  "20.5": "Travaux du 14 décembre présents dans la fusion du 15",
  "20.6": "Références ajoutées pour les six essais et le suivi de l'autonomie",
};

// chemins de paie : jamais ouverts (PROMPT-COMPTE-2 §2)
// C2 I154c (19.12.2026) : la garde nomme aussi maLohnSicht.js (avant : le banc « app identique » l'ouvrait, faute de ce nom).
const LOHN_RE = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$|(^|\/)src\/modules\/lohn\//i;
export const istLohnPfad = (p) => LOHN_RE.test(p);

export function sektionVon(id) {
  const n = Number(id.slice(1));
  if (id[0] === "T") return "20.5";
  if (id[0] === "N") return "20.6";
  if (id[0] === "S") return n <= 16 ? "20.2" : n <= 37 ? "20.3" : "20.4";
  return null;
}

const DEF_RE = /^\[([STN]\d{2})\]: https:\/\/github\.com\/Wilyjames\/josan-app\/blob\/([0-9a-f]{40})\/([^#\s]+)(?:#L(\d+)-L(\d+))?\s*$/;

export function parseReferenzen(text) {
  const zeilen = text.split("\n");
  const refs = [];
  for (const z of zeilen) {
    const m = z.match(DEF_RE);
    if (m) refs.push({ id: m[1], sektion: sektionVon(m[1]), sha: m[2], pfad: decodeURIComponent(m[3]), von: m[4] ? Number(m[4]) : null, bis: m[5] ? Number(m[5]) : null });
  }
  // 20.1 : les révisions figées (liens /commit/<sha>) et le relevé associé, entre « ### 20.1 » et « ### 20.2 »
  const a = zeilen.findIndex((z) => /^### 20\.1 /.test(z)), b = zeilen.findIndex((z) => /^### 20\.2 /.test(z));
  const block = a >= 0 && b > a ? zeilen.slice(a, b) : [];
  let k = 0;
  for (const z of block) {
    for (const m of z.matchAll(/\[([^\]]+)\]\(https:\/\/github\.com\/Wilyjames\/josan-app\/commit\/([0-9a-f]{40})\)/g)) {
      refs.push({ id: `R${String(++k).padStart(2, "0")}`, sektion: "20.1", sha: m[2], pfad: null, von: null, bis: null, titel: m[1] });
    }
    for (const m of z.matchAll(/\[([^\]]+)\]\(\.\/([^)]+\.md)\)/g)) {
      refs.push({ id: `R${String(++k).padStart(2, "0")}`, sektion: "20.1", sha: null, pfad: `docs/v2-1216/concept/${m[2]}`, von: null, bis: null, titel: m[1] });
    }
  }
  return refs;
}

// Les ancres d'un extrait : chaque ligne (≥ 12 signes, sans blancs autour) de l'extrait figé qui est UNIQUE dans le
// fichier figé. Chacune est cherchée (unique aussi) dans le fichier d'aujourd'hui ; le décalage le plus fréquent
// donne la ligne approximative. Une ligne modifiée ne suffit donc pas à déclarer l'extrait perdu.
export function anker(altText, von, bis) {
  const alt = altText.split("\n");
  const zaehl = new Map();
  for (const z of alt) { const t = z.trim(); zaehl.set(t, (zaehl.get(t) || 0) + 1); }
  const out = [];
  for (let i = von - 1; i < Math.min(bis, alt.length); i++) {
    const t = alt[i].trim();
    if (t.length >= 12 && zaehl.get(t) === 1) out.push({ text: t, zeile: i + 1 });
  }
  return out;
}

export function verorte(anker, heuteText) {
  const heute = heuteText.split("\n");
  const pos = new Map();
  heute.forEach((z, i) => { const t = z.trim(); pos.set(t, pos.has(t) ? -1 : i + 1); });
  const deltas = anker.map((a) => (pos.get(a.text) > 0 ? pos.get(a.text) - a.zeile : null)).filter((d) => d !== null);
  if (!deltas.length) return { gefunden: 0, delta: null };
  const h = new Map();
  for (const d of deltas) h.set(d, (h.get(d) || 0) + 1);
  const delta = [...h.entries()].sort((a, b) => b[1] - a[1] || Math.abs(a[0]) - Math.abs(b[0]) || a[0] - b[0])[0][0];
  return { gefunden: deltas.length, delta };
}

/**
 * io.datei(pfad)      → texte du fichier aujourd'hui, ou null s'il n'existe pas
 * io.alt(sha, pfad)   → texte du fichier à la révision figée, ou null si non lisible (clone sans histoire)
 * io.commit(sha)      → true / false / null (non vérifiable)
 * io.vorfahr(sha)     → true si la révision est dans l'histoire de la branche, false sinon, null si inconnu
 * io.gleichnamig(nom) → chemins d'aujourd'hui portant le même nom de fichier (pour signaler un déménagement)
 */
export function pruefeReferenzen(refs, io) {
  return refs.map((r) => {
    if (r.sektion === "20.1" && r.sha) {
      const c = io.commit(r.sha);
      return { ...r, status: c === true ? "vorhanden" : c === false ? "verschwunden" : "nicht gelesen", hinweis: c === null ? "Klon ohne Geschichte" : "" };
    }
    if (istLohnPfad(r.pfad)) return { ...r, status: "nicht gelesen (Lohn)", hinweis: "" };
    const heute = io.datei(r.pfad);
    if (heute === null) {
      const kand = io.gleichnamig(r.pfad.split("/").pop()).filter((p) => p !== r.pfad && !istLohnPfad(p));
      const h = [kand.length === 1 ? `gleichnamig heute: ${kand[0]}` : kand.length > 1 ? `${kand.length} gleichnamige Dateien` : ""];
      if (r.sha && io.vorfahr && io.vorfahr(r.sha) === false) h.push(`Revision ${r.sha.slice(0, 10)} nie in diese Linie fusioniert`);
      return { ...r, status: "verschwunden", hinweis: h.filter(Boolean).join(" · ") };
    }
    const n = heute.split("\n").length - (heute.endsWith("\n") ? 1 : 0);
    if (r.von === null) return { ...r, status: "vorhanden", zeilenHeute: n, hinweis: "" };
    const alt = r.sha ? io.alt(r.sha, r.pfad) : null;
    if (alt === null) return { ...r, status: n >= r.bis ? "vorhanden" : "Zeilen fehlen", zeilenHeute: n, hinweis: "Auszug nicht gelesen" };
    const a = anker(alt, r.von, r.bis);
    if (!a.length) return { ...r, status: n >= r.bis ? "vorhanden" : "Zeilen fehlen", zeilenHeute: n, hinweis: "kein eindeutiger Anker im Auszug" };
    const { gefunden, delta } = verorte(a, heute);
    if (!gefunden) return { ...r, status: "Auszug verändert", zeilenHeute: n, hinweis: `0/${a.length} Ankerzeilen wiedergefunden` };
    const anteil = `${gefunden}/${a.length} Ankerzeilen`;
    const ort = delta === 0 ? "an derselben Stelle" : `heute ~L${r.von + delta}-L${r.bis + delta} (${delta > 0 ? "+" : ""}${delta})`;
    return { ...r, status: gefunden * 2 >= a.length ? "vorhanden" : "Auszug teilweise", zeilenHeute: n, hinweis: `${ort} · ${anteil}` };
  });
}

export function zaehle(result) {
  const z = {};
  for (const r of result) z[r.status] = (z[r.status] || 0) + 1;
  return z;
}

const zelle = (s) => String(s ?? "").replace(/\|/g, "\\|");

export function renderReferenzen(result) {
  const L = [];
  L.push("# Concept 20 · Références vérifiables — état d'aujourd'hui (GÉNÉRÉ)");
  L.push("");
  L.push("Généré par `node scripts/referenzen-20/referenzen.mjs` (lot C2-REFERENZEN). Ne pas écrire à la main.");
  L.push("Banc : `src/modules/v2/referenzen/__tests__/referenzen20.test.js` (concept 20.1–20.7).");
  L.push("");
  L.push("Méthode : chaque définition de lien du chapitre 20 (révision figée + chemin + lignes) est relue. Le fichier existe-t-il");
  L.push("encore sur la branche ? Pour un extrait « La-Lb », la plus longue ligne unique de l'extrait figé sert d'ancre et donne la");
  L.push("ligne approximative d'aujourd'hui. Les chemins de paie ne sont jamais ouverts.");
  L.push("");
  L.push("**Concept 20.7 (limites).** Cette liste prouve seulement la PRÉSENCE d'un fichier et d'un extrait. Elle ne prouve ni");
  L.push("qu'une clé est allumée, ni qu'une migration est appliquée à une base, ni qu'un geste produit son résultat : ces niveaux");
  L.push("restent suivis séparément par le registre (`docs/v2-1216/REGISTRE-LIVRAISON.md`).");
  L.push("");
  const z = zaehle(result);
  L.push(`Total : ${result.length} références · ` + Object.keys(z).sort().map((k) => `${k} : ${z[k]}`).join(" · "));
  L.push("");
  const weg = result.filter((r) => r.status !== "vorhanden");
  L.push("## Références disparues ou changées");
  L.push("");
  if (!weg.length) L.push("Aucune.");
  else {
    L.push("| Réf. | Section | Chemin | Statut | Indice |");
    L.push("|---|---|---|---|---|");
    for (const r of weg) L.push(`| ${r.id} | ${r.sektion} | \`${zelle(r.pfad ?? r.sha)}\`${r.von ? ` · L${r.von}-L${r.bis}` : ""} | ${r.status} | ${zelle(r.hinweis)} |`);
  }
  L.push("");
  for (const s of Object.keys(SEKTIONEN)) {
    L.push(`## ${s} · ${SEKTIONEN[s]}`);
    L.push("");
    L.push("| Réf. | Cible citée | Statut | Ligne approximative / indice |");
    L.push("|---|---|---|---|");
    for (const r of result.filter((x) => x.sektion === s)) {
      const ziel = r.sektion === "20.1" && r.sha ? `${zelle(r.titel)} · \`${r.sha.slice(0, 10)}\`` : `\`${zelle(r.pfad)}\`${r.von ? ` · L${r.von}-L${r.bis}` : ""}`;
      L.push(`| ${r.id} | ${ziel} | ${r.status} | ${zelle(r.hinweis)} |`);
    }
    L.push("");
  }
  return L.join("\n");
}
