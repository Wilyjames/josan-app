// ============================================================
//  09.10.2026 · DEUX ORDRES DE WILFRID APRÈS L'IMPORT FIT_ELBA (clause 529).
//
//  ① « on doit rester à 98, comme à 14 h » puis « enlève tout ce qui concerne
//     les 20 fiches dans toute l'app », et « enlève Max Mustermann ». Les 21
//     fiches ont été retirées par le geste de l'écran (Stammdaten, ×) ; il
//     reste ce que ce geste garde exprès : leurs pièces archivées et actives
//     de la Verwaltung, leurs fonctions (`maFunktionen`), la trace de départ
//     (`austritte`) et les avis « Dokument läuft ab » de la cloche. Le Verlauf
//     (journal) n'est pas touché : il raconte ce qui a été fait.
//  ② « pour tout ce qui est FIT tu dois arrondir la date au 31.12.2026…
//     bien évidemment pour toutes les dates qui sont en 2026 ». Les pièces que
//     l'import a posées le 09.10 avec une date de 2026 deviennent valables
//     jusqu'au 31.12.2026. Les examens médicaux (Bahnarzt, Psychologische
//     Untersuchung) ne sont pas des FIT et gardent leur date.
//
//  Fonctions PURES : elles reçoivent les objets lus, rendent les objets à
//  écrire et la liste de ce qui change. Aucun magasin, aucun réseau.
// ============================================================

export const FIT_JAHRESENDE = "2026-12-31";

/** Une pièce posée par l'import FIT_ELBA (529) ou son Nachtrag (530) : signée
 *  « Wilfrid » par l'outil le 09.10 entre 13 h et 14 h UTC. */
export function vomFitImport(d) {
  const p = d && d.pruefung;
  return !!p && p.wer === "Wilfrid" && /^2026-10-09T13:/.test(String(p.am || ""));
}

/** Un type médical n'est pas une FIT : il garde sa date. */
export function istMedizinisch(typName) {
  return /bahnarzt|psycholog/i.test(String(typName || ""));
}

/** ① Retire de la Verwaltung, des Stammdaten et de la cloche tout ce qui
 *  nomme l'une des fiches retirées. Rend les objets neufs et les comptes. */
export function fichesEntfernen({ verwaltung, stammdaten, notifv2 }, fiches) {
  const ids = new Set(fiches.map((f) => f.id));
  const namen = fiches.map((f) => String(f.name).trim()).filter(Boolean);
  const vw = { ...verwaltung };
  const docsVor = (vw.maDokumente || []).length;
  vw.maDokumente = (vw.maDokumente || []).filter((d) => !ids.has(d.mitarbeiterId));
  const fn = { ...(vw.maFunktionen || {}) };
  let fnWeg = 0;
  for (const id of ids) if (id in fn) { delete fn[id]; fnWeg++; }
  vw.maFunktionen = fn;
  const sd = { ...stammdaten };
  const aus = { ...(sd.austritte || {}) };
  let ausWeg = 0;
  for (const id of ids) if (id in aus) { delete aus[id]; ausWeg++; }
  sd.austritte = aus;
  const nennt = (n) => {
    const s = JSON.stringify(n);
    return namen.some((x) => s.includes(x)) || [...ids].some((i) => s.includes(`"${i}"`) || s.includes(`ma:${i}"`) || s.includes(`ma:${i}|`));
  };
  const liste = Array.isArray(notifv2) ? notifv2 : [];
  const nv = liste.filter((n) => !nennt(n));
  return {
    verwaltung: vw, stammdaten: sd, notifv2: nv,
    zaehler: { dokumente: docsVor - vw.maDokumente.length, funktionen: fnWeg, austritte: ausWeg, notifikationen: liste.length - nv.length },
  };
}

/** ② Les pièces FIT posées par l'import avec une date de 2026 → 31.12.2026. */
export function fitAufJahresende(verwaltung, ziel = FIT_JAHRESENDE) {
  const typName = new Map((verwaltung.dokumentTypen || []).map((t) => [t.id, t.name || t.label || ""]));
  const geaendert = [];
  const maDokumente = (verwaltung.maDokumente || []).map((d) => {
    if (d.deletedAt || !vomFitImport(d)) return d;
    const a = String(d.ablaufAm || "");
    if (!a.startsWith("2026-") || a === ziel) return d;
    const name = typName.get(d.typId) || d.typId;
    if (istMedizinisch(name)) return d;
    geaendert.push({ id: d.id, mitarbeiterId: d.mitarbeiterId, typ: name, vorher: a, nachher: ziel });
    return { ...d, ablaufAm: ziel };
  });
  return { verwaltung: { ...verwaltung, maDokumente }, geaendert };
}

/** ③ Le doublon : deux fiches pour une personne (09.10, « Callicles Merlo
 *  Nietcho » de l'import et « Nietcho Callicles Merlo » plus ancienne). On
 *  garde `behalten`, on y reporte les champs qu'elle n'a pas, on retire
 *  `weg`. Rien n'est écrasé : un champ déjà rempli garde sa valeur. */
export function dubletteZusammenfuehren(stammdaten, behaltenId, wegId, felder = ["pin", "sprache", "vertrag", "notfallName", "notfallTel"]) {
  const ma = stammdaten.mitarbeiter || [];
  const b = ma.find((m) => m.id === behaltenId), w = ma.find((m) => m.id === wegId);
  if (!b || !w) return { stammdaten, uebernommen: [], entfernt: false };
  const uebernommen = [];
  const neu = { ...b };
  for (const f of felder) {
    const leer = (v) => v == null || String(v).trim() === "";
    if (leer(neu[f]) && !leer(w[f])) { neu[f] = w[f]; uebernommen.push(f); }
  }
  return {
    stammdaten: { ...stammdaten, mitarbeiter: ma.filter((m) => m.id !== wegId).map((m) => (m.id === behaltenId ? neu : m)) },
    uebernommen, entfernt: true,
  };
}
