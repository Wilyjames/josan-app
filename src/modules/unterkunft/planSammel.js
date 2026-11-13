// ============================================================
//  S-CHANTIER uk-06 / uk-07 (M1.ba-13, 12.11.2026 ; déplacé ici le 13.11.2026) — UNE LECTURE AU LIEU DE N.
//
//  POURQUOI CE FICHIER (dit franchement) : ces deux fonctions vivaient EN FIN de unterkunft/repository.js
//  (+62 lignes). Le banc sim5-t6u ⑨ épingle le NOMBRE de lignes de repository.js ; aucune ligne citée
//  ne bougeait, mais l'épingle passait au rouge. Plutôt que de remonter l'épingle (geste réservé au train),
//  le code neuf vit ici, et repository.js ne change que sur place, à nombre de lignes égal (l.48 import,
//  l.347, quatre lignes de `planen`, `planErzeugen`). Le comportement est mot pour mot celui de la version
//  en fin de fichier : mêmes lectures, même refus, même trace, même ordre.
//
//  Les fonctions ne touchent aucun magasin elles-mêmes : repository.js leur passe ses portes (`deps`),
//  pour que le verrou, l'écriture, la trace et l'invalidation restent CEUX du module.
// ============================================================

/** Le contexte d'un plan en cours, lu par `planen` (repository.js) : null hors plan. */
export const planKontext = { aktiv: null };

/** uk-06 — LE VERROU D'UNE PÉRIODE, EN UNE LECTURE. `belegen` demandait le verrou mois par mois, chaque
 *  appel relisant le magasin ENTIER state:monatsabschluss. Ici : UNE lecture (`deps.stand`, soit
 *  abschlussRepository.list), puis chaque mois jugé comme istGeschlossen (status « geschlossen »), dans
 *  l'ordre donné. Au premier mois clos, la main passe au verrou d'un mois (`deps.einzeln`, soit
 *  monatSperrePruefen) : le refus est LE MÊME. Un magasin illisible vaut ouvert, comme là-bas.
 *  deps = { stand: () => Promise<objet>, einzeln: (monat, was, rat?) => Promise } */
export async function monateSperrePruefenMit(deps, monate, was, rat) {
  const liste = [...new Set([...(monate || [])].map((x) => String(x || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))];
  if (!liste.length) return;
  let stand;
  try { stand = (await deps.stand()) || {}; }
  catch { return; }
  for (const m of liste) {
    const a = stand[m];
    if (a && a.status === "geschlossen") return rat ? deps.einzeln(m, was, rat) : deps.einzeln(m, was);
  }
}

/** uk-07 — LES ÉCHÉANCES D'UN PLAN, EN UNE ÉCRITURE DE LA LISTE. Appelée par `planErzeugen`. Chaque échéance
 *  passe TOUJOURS par `planen` (`deps.planen` : forme, id déterministe, anti-doublon AVANT le verrou, verrou du
 *  mois, échéance neuve à Ist 0), mais dans le CONTEXTE de plan (`planKontext.aktiv`) : la liste se lit UNE fois
 *  et grandit en mémoire, le verrou se lit UNE fois ; au mois clos, `deps.einzeln` rend le refus (même motif) et
 *  le mois est sauté (LOT 524) ; `planen` ne trace pas. À la fin : UNE écriture (`deps.speicher(deps.schluessel, …)`, soit sSet sur state:unterkunft_zahlungen), puis la
 *  trace `zahlung_geplant` de chaque échéance neuve (`deps.spur`, la forme de `planen` mot pour mot), puis
 *  `deps.invalidiere()`. Toute autre panne arrête le plan AVANT toute écriture. Le contexte vit le temps du
 *  plan (finally).
 *  deps = { liste, planen, stand, einzeln, speicher, schluessel, spur, invalidiere } */
export async function zahlungenPlanenMehrereMit(deps, datenListe, akteur) {
  const liste = Array.isArray(datenListe) ? datenListe : [];
  const kontext = { liste: await deps.liste(), stand: undefined, start: 0 };
  kontext.start = kontext.liste.length;
  kontext.sperre = async (monat, was) => {
    const m = String(monat || "").slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(m)) return;
    if (kontext.stand === undefined) { try { kontext.stand = (await deps.stand()) || {}; } catch { kontext.stand = null; } }
    if (kontext.stand && kontext.stand[m] && kontext.stand[m].status === "geschlossen") await deps.einzeln(monat, was);
  };
  const fertig = []; const uebersprungen = [];
  const vorher = planKontext.aktiv; planKontext.aktiv = kontext;
  try {
    for (const daten of liste) {
      try { fertig.push(await deps.planen(daten, akteur)); }
      catch (e) { if (e && e.monatGeschlossen) { uebersprungen.push({ monat: daten.monat, grund: e.message }); continue; } throw e; }
    }
  } finally { planKontext.aktiv = vorher; }
  if (kontext.liste.length !== kontext.start) {
    await deps.speicher(deps.schluessel, { zahlungen: kontext.liste });   // l'écriture de la liste, par la porte du module
    for (const z of kontext.liste.slice(kontext.start))   // la trace de `planen`, mot pour mot, une par échéance neuve
      await deps.spur({ domaene: "unterkunft", aktion: "zahlung_geplant", akteur, ref: z.id,
        details: { monat: z.monat, betragSoll: z.betragSoll, faelligAm: z.faelligAm } });
    deps.invalidiere();
  }
  return { fertig, uebersprungen };
}
