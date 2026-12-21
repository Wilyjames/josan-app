// ============================================================
//  V2 · ANSCHLUSS · signaleZusatz1220.js (compte 3, 20.12.2026) — ce que les lots du 20.12 ajoutent à « Meine Signale », HORS de
//  signale.js (banc propagation/__tests__/audit-1219.test.js ⑤ : signale.js garde le compte de lignes de la prod, lignes complétées
//  seulement). Code déplacé tel quel depuis signale.js (lot c3/v2-signale-buendeln-1220 @ffdb7fe972) ; `fristText` est passé par
//  signale.js (aucun import ici). Appelé seulement clé concept:v2_signale_buendeln_1220 AN : AUS = les lignes d'hier, à l'octet.
//  PUR : aucun import, aucune horloge, aucune lecture, aucune écriture.
// ============================================================

/**
 * 12.3 r. 2 (clé concept:v2_signale_buendeln_1220) — les lignes INFORMATIVES d'un même profil (ni important, ni voie prioritaire,
 * ni escalade ; `buendeln` de benachrichtigung.js en donne la règle) deviennent UNE ligne, à la place de la première.
 * Une seule ligne informative : rien à regrouper. Les importantes, prioritaires et escalades restent chacune à part.
 * Aucune donnée neuve : le nombre, le titre de chaque ligne et la plus proche échéance viennent des signaux déjà là ; pas de lieu
 * ni de nom dans la ligne groupée (le dossier se rouvre depuis « Wochenplan V2 », droit plan, via ziel).
 */
export function zeilenBuendeln(out, info, profil, zustaende, fristText) {
  const zeilen = out.filter((z) => info.has(z));
  if (zeilen.length < 2) return out;
  const jeTitel = new Map();
  let frist = null;
  const engagements = [];
  for (const z of zeilen) {
    const { s, d } = info.get(z);
    const titel = z.signalName.split(" · ")[0];
    jeTitel.set(titel, (jeTitel.get(titel) || 0) + 1);
    if (Number.isInteger(s.bis) && (frist === null || s.bis < frist)) frist = s.bis;
    for (const e of d ? d.engagements : []) if (!engagements.includes(e)) engagements.push(e);
  }
  const n = zeilen.length;
  const g = { typ: `v2:gebuendelt:${profil}`, signalName: `${n} Hinweise gebündelt`, kanal: "still", ablauf: null, v2: true, gebuendelt: true, anzahl: n,
    funktion: `ohne Ton · ${n} Hinweise zusammengefasst: ${[...jeTitel].map(([t, c]) => `${c}× ${t}`).join(", ")} · frühestens bis ${fristText(frist)}` };
  if (zustaende) g.ziel = { view: "plan", anker: "v2.wochenplan.band", engagements };
  const erste = zeilen[0];
  return out.flatMap((z) => (z === erste ? [g] : info.has(z) ? [] : [z]));
}
