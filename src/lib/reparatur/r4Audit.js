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

  const offen = A.filter((a) => a.tabellenOffen === true).map((a) => {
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
  return { offen, ohneBlob, auditZahl: A.length, journalZahl: J.length, kaskadenZahl: K.length };
}
