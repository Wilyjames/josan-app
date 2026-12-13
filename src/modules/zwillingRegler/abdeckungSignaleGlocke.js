// ============================================================
//  MESURE · ligne 183 (Z1, 13.12.2026) — LA COUVERTURE DES SIGNAUX ET DES CLOCHES, COMPTÉE (M4.1, rapport de couverture).
//  Le rapport docs/zwilling/KATALOG-ABDECKUNG-1213.md comptait les règles de la file (46/46) et les modèles (53/53) ; les
//  signaux du Netz et les 132 types de cloche rattachés au correctif (fix3) n'y étaient pas comptés. Ici, mesuré :
//   · signaux : chaque typ de la table validée (VORRAT_STANDARD, jumelle du serveur) a-t-il sa ligne (signalAnker), et
//     cette ligne existe-t-elle au catalogue ;
//   · cloches : chaque type rattaché (GLOCKE_ANKER, sûrs, et GLOCKE_ANKER_UNSICHER) a-t-il une ligne existante ; combien
//     déplacent leurs destinataires sous la clé, combien gardent le chemin d'hier (paie/absence/santé, destinataire nommé
//     par l'acte) ; et, dans l'autre sens, les types que le catalogue NOMME (« Meldung typ „…“ ») sans rattachement.
//  Pur : ni React, ni réseau, ni écriture. Le rapport est régénéré par scripts/zwilling/katalog-abdeckung-signale.mjs.
// ============================================================
const MELDUNG_RE = /Meldung typ\s*[„"]([a-z0-9_]+)[“"]/g;

export function abdeckungSignaleGlocke({ katalog = [], anker, vorrat = [], entscheid = [] }) {
  const ent = (art) => new Map((Array.isArray(entscheid) ? entscheid : []).filter((e) => e && e.art === art && e.sicher).map((e) => [e.element, e]));
  const entRegel = ent("regel"), entGlocke = ent("glocke");
  const zeilen = new Map((Array.isArray(katalog) ? katalog : []).map((z) => [z.id, z]));
  const da = (id) => !!(id && zeilen.has(id));
  const signale = vorrat.map((x) => {
    const a = anker.signalAnker(x.typ);
    const id = a && typeof a === "object" ? a.id : a;
    return { typ: x.typ, id, da: da(id), sicher: !(a && a.sicher === false) || entRegel.has(x.typ), entschieden: entRegel.has(x.typ) };
  });
  const sicher = Object.entries(anker.GLOCKE_ANKER).map(([typ, id]) => ({
    typ, id, da: da(id), sicher: true,
    weg: anker.GLOCKE_GESCHUETZT.includes(typ) ? "geschuetzt" : anker.GLOCKE_ZIEL_VOM_AKT.includes(typ) ? "vom_akt" : "katalog",
  }));
  const alleUnsicher = Object.entries(anker.GLOCKE_ANKER_UNSICHER).map(([typ, a]) => ({ typ, id: a.id, da: da(a.id), sicher: false, weg: "gestern" }));
  // tranchés (ankerEntscheid.js / zwilling_anker_entscheid) : sûrs, avec leur chemin — jamais un destinataire déplacé sans preuve
  for (const g of alleUnsicher) if (entGlocke.has(g.typ)) sicher.push({ ...g, id: entGlocke.get(g.typ).id, da: da(entGlocke.get(g.typ).id), sicher: true, weg: entGlocke.get(g.typ).weg || "vom_akt", entschieden: true });
  const unsicher = alleUnsicher.filter((g) => !entGlocke.has(g.typ));
  const genannt = new Map();
  for (const z of zeilen.values()) {
    const s = JSON.stringify([z.a, z.e, z.fr]);
    for (const m of s.matchAll(MELDUNG_RE)) if (!genannt.has(m[1])) genannt.set(m[1], z.id);
  }
  const gebunden = new Set([...sicher, ...unsicher].map((g) => g.typ));
  const genanntOhneAnker = [...genannt.entries()].filter(([t]) => !gebunden.has(t)).map(([typ, id]) => ({ typ, id })).sort((a, b) => a.typ.localeCompare(b.typ));
  const ankerOhneNennung = [...gebunden].filter((t) => !genannt.has(t)).sort();
  const zaehl = (l, f) => l.filter(f).length;
  return {
    signale: { gesamt: signale.length, gebunden: zaehl(signale, (s) => s.id), zeileDa: zaehl(signale, (s) => s.da), ohne: signale.filter((s) => !s.da).map((s) => s.typ),
      unsicher: signale.filter((s) => s.id && !s.sicher).map((s) => s.typ), entschieden: signale.filter((s) => s.entschieden).map((s) => s.typ) },
    glocke: {
      sicher: sicher.length, unsicher: unsicher.length, zeileDa: zaehl([...sicher, ...unsicher], (g) => g.da),
      katalogWeg: zaehl(sicher, (g) => g.weg === "katalog"), geschuetzt: zaehl(sicher, (g) => g.weg === "geschuetzt"), vomAkt: zaehl(sicher, (g) => g.weg === "vom_akt"),
      ohneZeile: [...sicher, ...unsicher].filter((g) => !g.da).map((g) => g.typ),
      genannt: genannt.size, genanntGebunden: genannt.size - genanntOhneAnker.length, genanntOhneAnker, ankerOhneNennung,
      unsicherListe: unsicher.map((g) => g.typ), entschieden: sicher.filter((g) => g.entschieden).map((g) => g.typ),
    },
  };
}

/** Le paragraphe du rapport (allemand/français comme le rapport : en français). */
export function abdeckungAbschnitt(r) {
  const z = [];
  z.push("<!-- signale-glocke:start (engendré par scripts/zwilling/katalog-abdeckung-signale.mjs — ne pas éditer) -->");
  z.push("## Signaux du Netz et cloches (Glocke) — comptés (MESURE ligne 183)", "");
  z.push("| | nombre |", "|---|---|");
  z.push(`| signaux de la table validée (VORRAT_STANDARD) | ${r.signale.gesamt} |`);
  z.push(`| signaux rattachés à une ligne | ${r.signale.gebunden} / ${r.signale.gesamt} |`);
  z.push(`| … dont la ligne existe au catalogue | ${r.signale.zeileDa} / ${r.signale.gesamt} |`);
  z.push(`| types de cloche rattachés (sûrs) | ${r.glocke.sicher}${r.glocke.entschieden.length ? ` (dont ${r.glocke.entschieden.length} tranché${r.glocke.entschieden.length > 1 ? "s" : ""} avec preuve)` : ""} |`);
  z.push(`| types de cloche rattachés (incertains) | ${r.glocke.unsicher} |`);
  z.push(`| … dont la ligne existe au catalogue | ${r.glocke.zeileDa} / ${r.glocke.sicher + r.glocke.unsicher} |`);
  z.push(`| cloches qui suivent la ligne sous la clé | ${r.glocke.katalogWeg} |`);
  z.push(`| cloches au chemin d'hier : paie, absence, santé | ${r.glocke.geschuetzt} |`);
  z.push(`| cloches au chemin d'hier : destinataire nommé par l'acte | ${r.glocke.vomAkt} |`);
  z.push(`| types nommés par le catalogue (« Meldung typ „…“ ») | ${r.glocke.genannt} |`);
  z.push(`| … rattachés | ${r.glocke.genanntGebunden} / ${r.glocke.genannt} |`, "");
  z.push("### Incertains (à confirmer par la propriétaire)", "");
  for (const t of r.signale.unsicher) z.push(`- signal \`${t}\``);
  for (const t of r.glocke.unsicherListe) z.push(`- cloche \`${t}\``);
  if (!r.glocke.unsicherListe.length && !r.signale.unsicher.length) z.push("- aucun");
  z.push("", "### Tranchés avec preuve (src/modules/zwillingRegler/ankerEntscheid.js, table zwilling_anker_entscheid)", "");
  for (const t of r.signale.entschieden) z.push(`- règle et signal \`${t}\` : sûr`);
  for (const t of r.glocke.entschieden) z.push(`- cloche \`${t}\` : sûre, destinataire nommé par l'acte (aucun destinataire déplacé)`);
  if (!r.signale.entschieden.length && !r.glocke.entschieden.length) z.push("- aucun");
  z.push("", "### Nommés par le catalogue sans rattachement", "");
  for (const g of r.glocke.genanntOhneAnker) z.push(`- \`${g.typ}\` (ligne \`${g.id}\`)`);
  if (!r.glocke.genanntOhneAnker.length) z.push("- aucun");
  z.push("", "### Rattachés sans que le catalogue nomme le type (ligne la plus proche)", "");
  for (const t of r.glocke.ankerOhneNennung) z.push(`- \`${t}\``);
  if (!r.glocke.ankerOhneNennung.length) z.push("- aucun");
  if (r.signale.ohne.length || r.glocke.ohneZeile.length) {
    z.push("", "### Rattachements vers une ligne absente du catalogue", "");
    for (const t of r.signale.ohne) z.push(`- signal \`${t}\``);
    for (const t of r.glocke.ohneZeile) z.push(`- cloche \`${t}\``);
  }
  z.push("<!-- signale-glocke:ende -->");
  return z.join("\n");
}
