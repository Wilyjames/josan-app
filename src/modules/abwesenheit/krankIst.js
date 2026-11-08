// ============================================================
//  04.11.2026 · BUSINESS-AUDIT G2 · AUD-D06-G2-009 / AUD-D06-G2-010 —
//  UNE AU CONFIRMÉE PAR-DESSUS UN JOUR DÉJÀ TRAVAILLÉ.
//
//  Mesuré (staging, KW 45) : une Krankmeldung « Bestätigen » en un clic, sans
//  boîte, pour un jour où le salarié avait déjà des Ist-Zeiten « bestätigt »
//  (st:"ok") et une Präsenz « vor Ort ». Rien ne bougeait : le jour comptait
//  à la fois comme maladie (Entgeltfortzahlung) et comme travail payé sur
//  l'Ist — deux bases de paie pour un seul jour.
//
//  RÈGLE (formulaire MA : « im Plan automatisch als abwesend geführt » ;
//  ENTSCHEIDUNGEN-OHNE-RUECKWEG : une décision qui touche plan et paie passe
//  par une boîte qui dit ses conséquences) :
//   · avant la décision, la boîte NOMME les jours où un Ist ou une Präsenz
//     existe déjà ;
//   · confirmée, l'AU remet ces Ist à « offen » (ils ne sont plus payés sur
//     l'Ist) avec la trace `krankKonflikt` — la Lohnabteilung tranche (AU
//     partielle, Ist annulé). Rien n'est effacé : von/bis restent écrits.
// ============================================================

const txt = (x) => String(x == null ? "" : x).trim();
const norm = (x) => txt(x).toLowerCase().replace(/\s+/g, " ");
const ZWEI = (n) => String(n).padStart(2, "0");
const isoVon = (monday, tag) => {
  const m = monday instanceof Date ? new Date(monday.getTime()) : new Date(monday);
  const t = Number(tag);
  if (!monday || Number.isNaN(m.getTime()) || !Number.isFinite(t)) return "";
  m.setDate(m.getDate() + t);
  return `${m.getFullYear()}-${ZWEI(m.getMonth() + 1)}-${ZWEI(m.getDate())}`;
};
const deDatum = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : iso);
const ANWESEND = new Set(["vorort", "feierabend", "anwesend", "unterwegs"]);

/** Les jours de la période où la personne a déjà un Ist saisi ou une
 *  présence constatée. `einsaetze` : la forme d'`allEinsaetze` (monday + tag). */
export function krankIstKonflikte({ abwesenheit, maId = null, einsaetze = [], ist = {}, anwesen = {} } = {}) {
  const a = abwesenheit || {};
  const von = txt(a.von).slice(0, 10), bis = txt(a.bis || a.von).slice(0, 10);
  if (!von) return [];
  const id = txt(maId), n = norm(a.name);
  const out = [];
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
    if (!e || !e.id) continue;
    const gleich = id && txt(e.maId) ? txt(e.maId) === id : norm(e.name) === n;
    if (!gleich) continue;
    const tag = e.datum ? txt(e.datum).slice(0, 10) : isoVon(e.monday, e.tag);
    if (!tag || tag < von || tag > bis) continue;
    const r = ist && ist[e.id];
    const hatIst = !!(r && typeof r === "object" && txt(r.von) && txt(r.bis));
    const w = anwesen && anwesen[e.id];
    const pst = txt(w && typeof w === "object" ? w.st : w);
    const praesent = ANWESEND.has(pst);
    if (!hatIst && !praesent) continue;
    out.push({ id: e.id, datum: tag, baustelle: txt(e.baustelle) || "—",
      von: hatIst ? txt(r.von) : "", bis: hatIst ? txt(r.bis) : "", st: hatIst ? txt(r.st) || "offen" : "",
      praesenz: praesent ? pst : "" });
  }
  return out.sort((x, y) => x.datum.localeCompare(y.datum));
}

/** La phrase de la boîte : ce que la décision touche, jour par jour. */
export function krankIstDetails(konflikte = [], { auswirkungen = [] } = {}) {
  const teile = [];
  if (auswirkungen.length) teile.push("⚠ Auswirkungen: " + auswirkungen.join(" · "));
  if (konflikte.length) {
    teile.push("Für diese Tage sind bereits Zeiten erfasst: " + konflikte.map((k) =>
      `${deDatum(k.datum)} ${k.baustelle}` + (k.von ? ` · Ist ${k.von}–${k.bis}${k.st === "ok" ? " (bestätigt)" : ""}` : "")
      + (k.praesenz ? ` · Präsenz „${k.praesenz === "vorort" ? "vor Ort" : k.praesenz}“` : "")).join(" · ")
      + ". Mit der Bestätigung gehen diese Ist-Zeiten zurück auf „offen“ und werden nicht über die Ist-Zeit bezahlt, bis die Lohnabteilung entscheidet (Ist annulliert oder AU nur teilweise).");
  }
  teile.push("Die Krankmeldung wird bestätigt: der Mitarbeiter wird im Plan als abwesend geführt.");
  return teile.join("\n\n");
}

/** L'état `state:ist` après la confirmation : les Ist des jours en conflit
 *  repassent à « offen », avec leur trace. Une case déjà « offen » garde son
 *  état, et reçoit la trace. Rien n'est effacé. */
export function krankIstZuruecksetzen(istMap, konflikte = [], { antragId = null, jetzt = null } = {}) {
  const neu = { ...(istMap || {}) };
  const am = jetzt || new Date().toISOString();
  for (const k of konflikte) {
    const r = neu[k.id];
    if (!r || typeof r !== "object" || !k.von) continue;
    neu[k.id] = { ...r, st: "offen", krankKonflikt: { antragId: antragId || null, am, vorher: r.st || null } };
  }
  return neu;
}
