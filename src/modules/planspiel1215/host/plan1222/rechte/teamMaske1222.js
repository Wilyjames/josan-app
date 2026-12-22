// ============================================================
//  PLANSPIEL · LA VUE D'ÉQUIPE : LE MASQUE (C2-KONZEPT-RECHTE, 22.12.2026, AU-8.9). PUR : des textes, aucune page, aucune lecture.
//  Une personne devient « Person 3 », une Baustelle « Baustelle 2 » (le même numéro partout, dans l'ordre d'apparition : il ne dit rien
//  du rang ni de l'alphabet), un motif d'absence « abwesend ». La conséquence (heures, places vides, Lücke) reste entière.
//  Un nom coupé par « … » est masqué aussi. Dans le doute, masquer : un mot de trop vaut mieux qu'un nom.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const flucht = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&").replace(/\s+/g, "\\s+");
/** Des mots de tous les jours qu'un nom de Baustelle peut contenir : seuls, ils ne désignent aucun lieu. */
const ALLTAG = new Set(["baustelle", "lager", "montage", "material", "planung", "neubau", "umbau", "anbau", "halle", "projekt", "auftrag", "wartung", "schicht", "nacht", "frueh", "früh", "spaet", "spät", "woche", "haus", "strasse", "straße", "plan", "team", "gleis", "bahnhof", "strecke", "abschnitt", "bauteil"]);
/** Les motifs, tels que l'app et ses gens les écrivent → le mot neutre. */
const MOTIVE = [[/(?<!\p{L})(?:Krankmeldung|Krankheit|Krankschreibung|Attest|AU-Bescheinigung|Arbeitsunfähigkeit|Arbeitsunfall|Elternzeit|Mutterschutz|Sonderurlaub|Resturlaub|Urlaubsantrag|Urlaub|Kur|Reha|Fehlzeit)(?:e?n|e?s|tage?n?)?(?!\p{L})/giu, "Abwesenheit"],
  [/(?<!\p{L})(?:Urlaubs|Kranken|Krankheits|Krankmelde|Attest)(?=\p{Ll}{3})/gu, "Abwesenheits"],   // « Urlaubsänderung » : le mot composé garde sa fin
  [/(?<!\p{L})(?:urlaub|kranken)(?=\p{Ll}{3})/gu, "abwesenheit"],
  [/(?<!\p{L})(?:krankgeschrieben|krankgemeldet|erkrankt|krank|beurlaubt|verunfallt|verletzt)(?:e[rnms]?)?(?!\p{L})/giu, "abwesend"]];

/** Les noms à masquer. Un prénom ou un nom seul désigne aussi quelqu'un. → { personen: Map(écrit → qui), orte: Map(écrit → où) } */
export function namenSammeln({ personen = [], baustellen = [], kunden = [] } = {}) {
  const P = new Map(), O = new Map(), dazu = (M, form, wer, min) => { const f = txt(form); if (f.length >= min && !ALLTAG.has(f.toLowerCase()) && !M.has(f)) M.set(f, wer); };
  for (const roh of personen) {
    const n = txt(roh); if (n.length < 3) continue;
    const teile = n.replace(/,/g, " ").split(/\s+/).filter(Boolean), vor = teile[0], nach = teile[teile.length - 1];
    dazu(P, n, n, 3);
    if (teile.length > 1) { dazu(P, `${nach} ${vor}`, n, 3); dazu(P, `${nach}, ${vor}`, n, 3); dazu(P, `${vor[0]}. ${nach}`, n, 3); dazu(P, `${vor} ${nach[0]}.`, n, 3); }
  }
  for (const roh of personen) for (const t of txt(roh).split(/[\s,]+/)) dazu(P, t.replace(/\.$/, ""), txt(roh), 3);   // après toutes les formes longues
  for (const roh of [...baustellen, ...kunden]) { const n = txt(roh); if (n.length < 3) continue; dazu(O, n, n, 3); dazu(O, n.replace(/^(BS|BV|BVH)\s+/i, ""), n, 4); }
  for (const roh of [...baustellen, ...kunden]) for (const t of txt(roh).replace(/^(BS|BV|BVH)\s+/i, "").split(/\s*[,/·|]\s*|\s+[-–]\s+/)) dazu(O, t, txt(roh), 5);
  return { personen: P, orte: O };
}

/** Le masque d'une séance : `text(s, { namen, orte })` ; les numéros restent les mêmes jusqu'à la fin. */
export function maskeBauen(quelle) {
  const { personen, orte } = namenSammeln(quelle), nr = { p: new Map(), o: new Map() };
  const muster = (M) => (M.size ? new RegExp(`(?<![\\p{L}\\d])(?:${[...M.keys()].sort((a, b) => b.length - a.length).map(flucht).join("|")})(?:s(?!\\p{L}))?(?![\\p{L}\\d])`, "gu") : null);
  const RP = muster(personen), RO = muster(orte), eng = (s) => s.replace(/\s+/g, " ");
  const nummer = (M, k) => { if (!M.has(k)) M.set(k, M.size + 1); return M.get(k); };
  const finden = (M, f) => M.get(eng(f)) || M.get(eng(f).replace(/s$/, "")) || eng(f);
  const kurz = [[personen, "p", "Person"], [orte, "o", "Baustelle"]];
  const text = (s, { namen = true, orte: ort = true } = {}) => {
    let t = String(s == null ? "" : s); if (!/\p{L}{2}/u.test(t)) return t;
    if (ort && RO) t = t.replace(RO, (f) => `Baustelle ${nummer(nr.o, finden(orte, f))}`);
    if (namen && RP) t = t.replace(RP, (f) => `Person ${nummer(nr.p, finden(personen, f))}`);
    if (t.includes("…")) t = t.replace(/([\p{L}\d][\p{L}\d .,\-/]{2,})…/gu, (f, a) => { for (const [M, art, wort] of kurz) { if (art === "p" ? !namen : !ort) continue; for (const [form, wer] of M) if (form.length > a.trim().length && form.startsWith(a.trim())) return `${wort} ${nummer(nr[art], wer)}`; } return f; });
    for (const [re, wort] of MOTIVE) t = t.replace(re, wort);
    return t.replace(/Baustelle Baustelle (\d)/g, "Baustelle $1");
  };
  return { text, anzahl: { personen: personen.size, orte: orte.size } };
}
