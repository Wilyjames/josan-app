// ============================================================
//  R4 (lot « réparation des données », 06.11.2026) — L'AUDIT DE SUPPRESSION
//  RESTÉ OUVERT.
//
//  Constat : dans state:baustelle_delete_audit, un audit porte encore
//  `tabellenOffen: true` (une reprise l'a réécrit le 27.10). Cet outil NE
//  RÉÉCRIT RIEN : il rapproche l'audit de la table kaskaden et du journal
//  state:kaskade_journal, regarde si les chantiers nommés existent encore
//  dans les tables, et DIT ce qu'il en est. La clôture passe par la reprise
//  de l'app (kaskadenWiederaufnahme), après le hotfix — jamais par une
//  valeur réécrite à la main.
//  Fonction PURE : le banc la joue sans base. Les noms de personnes (`wer`)
//  ne sont ni lus ni imprimés.
// ============================================================
//  Une date lue en direct (Date) et la même lue dans le fichier (ISO) s'impriment pareil.
const iso = (x) => (x == null ? null : x instanceof Date ? x.toISOString() : String(x));
const low = (s) => String(s == null ? "" : s).trim().toLowerCase();

/**
 * @param {object} p
 * @param {Array} p.audit      la valeur de state:baustelle_delete_audit
 * @param {Array} p.journal    la valeur de state:kaskade_journal
 * @param {Array} p.kaskaden   les lignes de la table kaskaden
 * @param {Array} p.baustellen { name, bloecke } : les chantiers encore en table
 */
export function r4Bericht({ audit, journal, kaskaden, baustellen }) {
  const A = Array.isArray(audit) ? audit.filter((a) => a && typeof a === "object") : [];
  const J = Array.isArray(journal) ? journal.filter((e) => e && typeof e === "object") : [];
  const K = Array.isArray(kaskaden) ? kaskaden : [];
  const B = new Map((Array.isArray(baustellen) ? baustellen : []).map((b) => [low(b.name), Number(b.bloecke) || 0]));
  const journalIds = new Set(J.map((e) => e.id));

  //  06.11 (décision du coordinateur) : un audit ABANDONNÉ (outil d'abandon)
  //  n'est plus « ouvert » : il est listé à part, avec sa marque.
  const aufgegeben = A.filter((a) => a.tabellenOffen === true && a.aufgegeben === true)
    .map((a) => ({ id: a.id || null, kaskade: a.kaskade || null, am: a.aufgegebenAm || null, grund: a.aufgegebenGrund || null }));
  const offen = A.filter((a) => a.tabellenOffen === true && a.aufgegeben !== true).map((a) => {
    const namen = [...new Set([...(Array.isArray(a.baustellen) ? a.baustellen : []), ...(a.baustelle ? [a.baustelle] : [])].filter(Boolean))];
    const nochDa = namen.filter((n) => B.has(low(n))).map((n) => ({ name: n, bloecke: B.get(low(n)) }));
    const zeilen = K.filter((k) => a.kaskade && k.kaskade_id === a.kaskade);
    const imJournal = J.filter((e) => a.kaskade && e.id === a.kaskade);
    const tabellenFertig = namen.length > 0 && nochDa.length === 0;
    return {
      id: a.id || null, kaskade: a.kaskade || null, ts: a.ts || null, wiederaufnahme: !!a.wiederaufnahme,
      versuche: a.wiederaufnahmeVersuche || 0, namen, nochDa, tabellenFertig,
      kaskadenZeilen: zeilen.map((k) => ({ id: k.id, offen: !!k.offen, versuche: k.versuche, beendet_am: iso(k.beendet_am) })),
      journal: imJournal.map((e) => ({ offen: !!e.offen, versuche: e.versuche || null, beendetAm: e.beendetAm || null })),
      urteil: !namen.length ? "indécidable : l'audit ne nomme aucun chantier — DÉCISION HUMAINE"
        : tabellenFertig ? "la suppression est FINIE côté tables (aucun chantier nommé n'existe encore) ; la clôture de l'audit passe par la reprise de l'app après le hotfix"
        //  06.11 (coordinateur) : après le hotfix, une reprise est REFUSÉE tant que
        //  des Kästen sont encore planifiés — elle ne fermera pas ce cas.
        : nochDa.some((x) => x.bloecke > 0)
          ? `la suppression n'est PAS finie côté tables : ${nochDa.map((x) => `${x.name} (${x.bloecke} bloc(s) de plan)`).join(", ")} ; la reprise de l'app est refusée tant que des Kästen sont planifiés : DÉCISION HUMAINE — re-supprimer à la main dans l'app, ou abandonner (lot abandon)`
          : `la suppression n'est PAS finie côté tables : ${nochDa.map((x) => `${x.name} (0 bloc de plan)`).join(", ")} ; aucun Kasten planifié : la reprise de l'app après le hotfix peut la finir`,
    };
  });

  const ohneBlob = K.filter((k) => !journalIds.has(k.kaskade_id)).map((k) => ({
    id: k.id, kaskade_id: k.kaskade_id, art: k.art || null, offen: !!k.offen, beendet_am: iso(k.beendet_am),
    gehoertZumAudit: offen.some((o) => o.kaskade && o.kaskade === k.kaskade_id),
    urteil: k.offen ? "OUVERTE en table et absente du journal : la reprise ne la voit pas"
      : "fermée en table, hors de la fenêtre du journal (le journal ne garde que les ouvertes et les dernières fermées)",
  }));
  return { offen, aufgegeben, ohneBlob, auditZahl: A.length, journalZahl: J.length, kaskadenZahl: K.length };
}

// ============================================================
//  06.11.2026 (DÉCISION DU COORDINATEUR, R4) — L'ABANDON. On NE finit PAS la
//  suppression de fsg-bruchsal (l'Excel d'octobre, écrit en prod, porte
//  « ( FSG ) Bruchsal » le 12.10). Les audits ouverts nommés se CLOSENT par
//  une MARQUE : `aufgegeben: true` + date + profil + motif sur l'entrée de
//  l'audit (tabellenOffen reste ce qu'il est : les tables n'ont pas été
//  vidées, et c'est vrai), et une marque `details.aufgegeben` sur les lignes
//  kaskaden de la même cascade. AUCUNE suppression, aucun chantier touché.
//  Une cascade encore OUVERTE (table ou journal) est un refus : la marque de
//  l'audit n'arrêterait pas la reprise de l'app.
// ============================================================
export function r4AufgebenPlan({ audit, journal, kaskaden, ids, ohneKaskade = [] }) {
  const A = Array.isArray(audit) ? audit : [];
  const J = Array.isArray(journal) ? journal.filter((e) => e && typeof e === "object") : [];
  const K = Array.isArray(kaskaden) ? kaskaden : [];
  const genannt = new Set(ids);
  const faelle = [], fehler = [], schon = [];
  for (const id of ids) {
    const treffer = A.filter((a) => a && typeof a === "object" && a.id === id);
    if (treffer.length !== 1) { fehler.push(`${id} : ${treffer.length} entrée(s) d'audit portent cette id`); continue; }
    const a = treffer[0];
    if (a.aufgegeben === true) { schon.push(id); continue; }
    if (a.tabellenOffen !== true) { fehler.push(`${id} : l'audit n'est pas ouvert (tabellenOffen ≠ true)`); continue; }
    const namen = [...new Set([...(Array.isArray(a.baustellen) ? a.baustellen : []), ...(a.baustelle ? [a.baustelle] : [])].filter(Boolean))];
    //  06.11 (relecture adverse) : un audit SANS cascade n'a rien qu'on puisse
    //  contrôler (ni table, ni journal) : refusé, sauf nommé dans --ohne-kaskade.
    if (!a.kaskade) {
      if (!ohneKaskade.includes(id)) { fehler.push(`${id} : l'audit ne nomme aucune cascade — rien à contrôler ; le nommer aussi dans --ohne-kaskade=${id} pour l'abandonner quand même`); continue; }
      faelle.push({ id, kaskade: null, namen, kaskadenZeilen: [], ohneKaskade: true });
      continue;
    }
    const zeilen = K.filter((k) => k.kaskade_id === a.kaskade);
    const offenT = zeilen.filter((k) => k.offen === true), offenJ = J.filter((e) => e.id === a.kaskade && e.offen);
    if (offenT.length || offenJ.length) { fehler.push(`${id} : la cascade ${a.kaskade} est encore OUVERTE (${offenT.length} ligne(s) kaskaden, ${offenJ.length} entrée(s) du journal) — la marque de l'audit n'arrêterait pas la reprise de l'app`); continue; }
    //  06.11 (relecture adverse) : les lignes kaskaden ne sont marquées que si
    //  la cascade n'appartient qu'à des audits NOMMÉS (ou déjà abandonnés). Un
    //  audit ouvert NON nommé de la même cascade : ses lignes ne sont pas les
    //  nôtres, elles restent sans marque, et c'est dit.
    const geteilt = A.filter((x) => x && typeof x === "object" && x.kaskade === a.kaskade && x.tabellenOffen === true && x.aufgegeben !== true && !genannt.has(x.id)).map((x) => x.id);
    const offeneZeilen = zeilen.filter((k) => !(k.aufgegeben === true || (k.details && typeof k.details === "object" && k.details.aufgegeben))).map((k) => k.id);
    faelle.push({ id, kaskade: a.kaskade, namen, kaskadenZeilen: geteilt.length ? [] : offeneZeilen, ...(geteilt.length ? { geteiltMit: geteilt } : {}) });
  }
  return { faelle, fehler, schon };
}
/** L'entrée d'audit marquée (le reste identique, à l'octet près des clés ajoutées). */
export const auditMarkiert = (a, { am, von, grund }) => ({ ...a, aufgegeben: true, aufgegebenAm: am, aufgegebenVon: von, aufgegebenGrund: grund });
