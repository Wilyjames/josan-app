// ============================================================
//  DER BEWEIS · DIE LESER (ZWILLING-SMART-3, 25.12.2026). Vertrag : beweis.js. Kommt erst nach einem Druck, schreibt nie.
//  Jeder Leser fragt die QUELLE noch einmal und urteilt mit derselben Regel, die das Problem gezeigt hat. Eine gefallene Lesung wirft : daraus wird « nicht gelesen », nie « gelöst ».
//  Für eine Ursache ohne Leser gibt es keinen Beweis, und die Seite behauptet keinen (leserFuer → null).
// ============================================================
import { GELD_LESER } from "./beweis-geld.js"; import { kennt, ressourcen } from "./beweis-ressourcen.js";

const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), txt = (x) => String(x ?? "").trim();
const FEHLT = (was) => new Error(`${was} nicht gelesen`);

/** Was die Leser holen (Bänke : eigene). */
export const QUELLE = {
  /** Ein Speicher, frisch ; eine Kopie des Geräts zählt nicht. */
  async lies(key, leer) { const { sGetStand } = await import("../../storage.js"), x = await sGetStand(key, leer); if (!x || x.gefallen) throw FEHLT(key); return x.wert ?? leer; },
  /** Diese Wochen des Plans, frisch vom Server. `montage` : ISO ; null : alle ab heute, die die App schon hält. */
  async wochen(montage) {
    const [P, D, A] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../dates.js"), import("../../../modules/v2/anschluss/appStand.js")]), iso = (w) => D.isoDay(D.dayDate(w.monday, 0)), heute = D.berlinTag(new Date());
    const tags = montage ? L(await P.planungRepository.listWeeks()).filter((t) => { const m = D.montagVonWeekTag(t); return m && montage.includes(D.isoDay(m)); }) : L((A.appStand() || {}).weeks).filter((w) => w.monday && D.berlinTagPlus(iso(w), 6) >= heute).map((w) => w.tag);
    if (!tags.length || (montage && tags.length < montage.length)) throw FEHLT("Plan");
    const l = await Promise.all(tags.map((t) => P.planungRepository.readWeek(t, { basis: false }))), geraet = new Set(P.planAusGeraet()); if (l.some((w) => !w)) throw FEHLT("Plan"); if (tags.some((t) => geraet.has(t))) throw FEHLT("Plan vom Gerät, vom Server"); return l;
  },
  /** Der Stand, den die App hält ; hat ihn auf dieser Seite noch niemand geladen, holt ihn der Motor selbst. */
  async stand() { const x = (await import("../../../modules/v2/anschluss/appStand.js")).appStand(); return x && Array.isArray(x.weeks) ? x : (await import("../../../modules/zwillingFolgen/rechnen.js")).standLesen(); },
  motor: () => import("../../../modules/zwillingFolgen/ersatzLoesen.js"),
  jetzt: () => new Date(),
};

const SCHICHT = /(?:^|:)(?:schicht|ohne-sakra|sakra):(?:(\d{4}-\d\d-\d\d):)?(\d+)-([0-6])(?:-\d+)?$/;
const ort = (id, montagHeute) => { const m = SCHICHT.exec(txt(id)); return m ? { montag: m[1] || montagHeute, block: Number(m[2]), tag: Number(m[3]) } : null; };
async function montagJetzt(Q) { const D = await import("../../dates.js"), h = D.berlinTag(Q.jetzt()); return D.berlinTagPlus(h, -((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7)); }

/** Gesendet und zugesagt, für alle, die in dieser Schicht stehen. → Map(id → { leute, gesendet, zugesagt, fehlt }) */
async function schichtStufen(dinge, weeks, Q) {
  const [conf, conf2, wa, antraege, B, S, W, D] = await Promise.all([Q.lies("state:conf", {}), Q.lies("state:conf2", {}), Q.lies("state:wa", {}), Q.lies("state:antraege", []), import("../../../modules/bestaetigung/logic.js"), import("../../../modules/einsatzsteuerung/planSenden.js"), import("../../woche.js"), import("../../dates.js")]);
  const heute = await montagJetzt(Q), aus = new Map();
  for (const w of weeks) {
    const montag = D.isoDay(D.dayDate(w.monday, 0)), st = B.wochenStatus(w, conf, conf2), weg = await S.abwesenheitsLeser({ antraege: L(antraege), monday: w.monday }), E = W.weekEinsaetze(w);
    for (const d of dinge) { const o = ort(d.id, heute); if (!o || o.montag !== montag) continue;
      const l = E.filter((e) => e.block === o.block && e.tag === o.tag && txt(e.name) && !weg(e)), art = (e) => txt((st.get(e.id) || {}).st), fehlt = l.filter((e) => art(e) !== "bestaetigt");
      aus.set(d.id, { leute: l, gesendet: l.length ? l.every((e) => S.schichtFreigegeben({ tag: w.tag, monday: w.monday, name: e.name, waState: wa, maId: e.maId || null })) : false, zugesagt: l.length > 0 && !fehlt.length, fehlt }); }
  }
  return aus;
}
const montageVon = (dinge, heute) => { const l = dinge.map((d) => ort(d.id, heute)); return l.every(Boolean) ? [...new Set(l.map((x) => x.montag))] : null; };

/** Eine Person fehlt (person, absage, niemand, doppelt) : derselbe Motor, der die Lücke gezeigt hat, auf dem frisch gelesenen Plan. */
async function posten(ursache, dinge, Q) {
  const heute = await montagJetzt(Q), [weeks, antraege, M, roh] = await Promise.all([Q.wochen(montageVon(dinge, heute)), Q.lies("state:antraege", []), Q.motor(), Q.stand()]); if (!roh || !Array.isArray(roh.weeks)) throw FEHLT("Plan der App");
  const stufen = await schichtStufen(dinge, weeks, Q), neu = new Map(weeks.map((w) => [txt(w.tag), w])), stand = { ...roh, antraege: L(antraege), weeks: [...roh.weeks.filter((w) => !neu.has(txt(w && w.tag))), ...weeks].sort((a, b) => String(a.monday).localeCompare(String(b.monday))) };
  const r = await (ursache === "doppelt" ? M.doppeltWege(dinge, { standVon: () => stand, jetzt: +Q.jetzt() }) : M.ersatzWege(dinge, { standVon: () => stand, jetzt: +Q.jetzt(), anzahl: 1 })); if (!r) throw FEHLT("Plan im Motor");
  const aus = new Map(), R = ursache === "doppelt" ? null : await import("./beweis-rest.js"), D = await import("../../dates.js");
  for (const d of dinge) {
    const x = r.je[d.id], s = stufen.get(d.id), o = ort(d.id, heute), wege = L(x && x.wege).length > 0, zu = !!x && !wege && [M.SCHON, M.NICHT_DOPPELT, M.NUR_MITTEL].includes(x.grund), da = wege || (!!x && (x.grund === M.KEIN_ERSATZ || x.rest === true));   // `rest` : die Schicht läuft schon, und dort fehlt noch jemand
    const mittel = zu && !!M.NUR_MITTEL && x.grund === M.NUR_MITTEL, rest0 = zu && R && s && o && d.leute ? await R.restLage({ leute: s.leute, namen: d.leute, tag: D.berlinTagPlus(o.montag, o.tag), weeks, stamm: L(roh.sd && roh.sd.mitarbeiter) }, Q) : null;   // nur nach dem Druck (d.leute) : wer gerade eingesetzt wurde
    const rest = !mittel || (rest0 && rest0.fehlt.length) ? rest0 : { fehlt: ["Fahrzeug oder Unterkunft"], unklar: (rest0 || {}).unklar || [] };   // die Person ist da, das Fahrzeug oder das Bett noch nicht : beides wird gesagt
    aus.set(d.id, zu ? { offen: false, eingetragen: true, ...(s ? { gesendet: s.gesendet, zugesagt: s.zugesagt } : {}), ...(rest ? { rest } : {}) } : da ? { offen: true, grund: ursache === "doppelt" ? "Die Person steht noch auf zwei Baustellen." : "Hier fehlt noch jemand.", eingetragen: false } : null);   // nicht gerechnet oder keine kommende Schicht : kein Urteil
  }
  return aus;
}
async function zusage(_u, dinge, Q) {
  const m = montageVon(dinge, await montagJetzt(Q)); if (!m) return new Map(); const s = await schichtStufen(dinge, await Q.wochen(m), Q), aus = new Map();
  for (const d of dinge) { const x = s.get(d.id); if (!x) { aus.set(d.id, null); continue; } const n = [...new Set(x.fehlt.map((e) => txt(e.name)))]; aus.set(d.id, x.fehlt.length ? { offen: true, grund: n.length === 1 ? `Die Zusage von ${n[0]} fehlt noch.` : `${n.length} Zusagen fehlen noch.`, gesendet: x.gesendet, zugesagt: false } : { offen: false, gesendet: x.gesendet, ...(x.leute.length ? { zugesagt: true } : {}) }); }
  return aus;
}
/** « Entschieden » nur bei einem Wort, das wir als Entscheidung kennen ; ein fremdes Wort ist kein Urteil, nie « gelöst ». */
const ENTSCHIEDEN = new Set(["genehmigt", "freigegeben", "abgelehnt", "storniert", "abgeschlossen", "zurueckgezogen", "geprueft"]);
const entschieden = (status, wartet, grund) => (wartet ? { offen: true, grund } : ENTSCHIEDEN.has(txt(status)) ? { offen: false, eingetragen: true } : null);
/** Tankanfrage und Tankbeleg : `anfrage:<id>`, mit den Regeln des Schirms Kraftstoff. */
async function anfrage(ursache, dinge, Q) {
  const [S, K, R] = await Promise.all([Q.lies("state:fuelreq", null), import("../../../modules/kraftstoff/logic.js"), import("../../../modules/kraftstoff/fuelreqRein.js")]); if (!S || !Array.isArray(S.anfragen)) throw FEHLT("Kraftstoff"); const l = L(R.leitstandAus(R.norm(S)).anfragen), aus = new Map();   // Zahlung und Beleg liegen neben der Anfrage : ohne sie hieße jeder Beleg « da »
  for (const d of dinge) { const a = l.find((x) => `anfrage:${x.id}` === d.id); aus.set(d.id, !a ? null : ursache === "beleg" ? (K.belegFehlt(a, Q.jetzt()) ? { offen: true, grund: "Der Tankbeleg fehlt noch." } : { offen: false }) : K.istGenehmigt(txt(a.status)) ? { offen: false, eingetragen: true } : entschieden(a.status, ["eingereicht", "rueckfrage"].includes(txt(a.status)), "Die Anfrage wartet noch auf eine Entscheidung.")); }
  return aus;
}
/** Urlaub, Krankmeldung, Tausch : `antrag:<id>` und `abwesenheit:<id>`. */
async function antrag(_u, dinge, Q) {
  const [l, A] = await Promise.all([Q.lies("state:antraege", null), import("../../../modules/abwesenheit/logic.js")]); if (!Array.isArray(l)) throw FEHLT("Anträge"); const aus = new Map();
  for (const d of dinge) { const a = l.find((x) => x && txt(x.id) === d.id.replace(/^(?:antrag|abwesenheit):/, "")); aus.set(d.id, !a ? null : a.deletedAt ? { offen: false, eingetragen: true } : entschieden(a.status, A.abwesenheitUnentschieden(a.status), "Der Antrag ist noch nicht entschieden.")); }
  return aus;
}

/** Leistungsnachweis : `ln:<Montag>:<Kasten>-<Tag>`, `ln-woche:<Montag>:<Kasten>` ; der Kasten des Schirms LN-Management. `pruefen` : ob noch ein eingereichter auf die Prüfung wartet. */
async function nachweisLn(ursache, dinge, Q) {
  const heute = await montagJetzt(Q), ort = (id) => { const m = /^ln(?:-woche)?:(?:(\d{4}-\d\d-\d\d):)?(\d+)(?:-([0-6]))?(?::|$)/.exec(id); return { montag: m[1] || heute, bi: Number(m[2]), d: m[3] == null ? null : Number(m[3]) }; };
  const [weeks, ln, sd, M, D] = await Promise.all([Q.wochen([...new Set(dinge.map((d) => ort(d.id).montag))]), Q.lies("state:ln", {}), Q.lies("app:stammdaten", null), import("../../../modules/ln/management.js"), import("../../dates.js")]); if (!sd) throw FEHLT("Stammdaten"); const aus = new Map();
  for (const d of dinge) {
    const o = ort(d.id), w = weeks.find((x) => D.isoDay(D.dayDate(x.monday, 0)) === o.montag); if (!w) { aus.set(d.id, null); continue; }
    if (ursache === "ln") { const b = M.lnBaustellenboxen(w, ln, sd, null).find((x) => x.bi === o.bi); aus.set(d.id, !b || !b.zaehlt ? null : b.needsLn ? { offen: true, grund: "Der Leistungsnachweis fehlt noch." } : { offen: false, eingetragen: true }); continue; }
    const l = M.lnManagementListe(w, ln, sd).filter((e) => e.bi === o.bi && (o.d == null || e.d === o.d) && e.rec); aus.set(d.id, !l.length ? null : l.some((e) => e.lnStatus === "eingereicht") ? { offen: true, grund: "Der Leistungsnachweis wartet noch auf die Prüfung." } : { offen: false, eingetragen: true });
  }
  return aus;
}
/** Ein Bett fehlt (bett) : dieselbe Rechnung wie die Knöpfe (u-wohnen-fahrt-tueren.js), Plan und Unterkünfte noch einmal gelesen. */
async function bett(_u, dinge) { const m = await (await import("./u-wohnen-fahrt-tueren.js")).bettLage(dinge); if (!m) throw FEHLT("Unterkunft"); return m; }

/** Abweichung : das Register noch einmal gelesen (JUMEAU-2 25.12). Eine Maßnahme löst sie nicht : offen bis geschlossen, und der Satz sagt, was als Nächstes fehlt. */
async function abweichung(_u, dinge, Q) {
  const l = await Q.lies("state:nichtkonformitaeten", null), { nummer } = await import("./u-qualitaet-tueren.js"), R = Array.isArray(l) ? l : l && (l.nichtkonformitaeten || l.liste); if (!Array.isArray(R)) throw FEHLT("Register"); const aus = new Map();
  for (const d of dinge) { const n = R.find((x) => x && txt(x.id) === nummer(d, "abweichung")), m = L(n && n.massnahmen).filter((x) => !x.zurueckgezogenAm); aus.set(d.id, !n ? null : n.abschluss ? { offen: false, eingetragen: true } : { offen: true, eingetragen: m.length > 0, wartet: m.length > 0, grund: !m.length ? "Die Maßnahme fehlt noch." : m.every((x) => x.gemeldetAm) ? "Die Wirkung muss noch geprüft werden." : "Die Abweichung bleibt offen, bis die Maßnahme erledigt ist." }); }
  return aus;
}

const nur = (re) => (dinge) => dinge.length > 0 && dinge.every((d) => re.test(d.id)), PLATZ = /(?:^|:)(?:schicht|ohne-sakra|sakra):(?:\d{4}-\d\d-\d\d:)?\d+-[0-6](?:-\d+)?$|^(?:mitarbeiter|mensch|person):/;
/** Planungsfall (jemand mit Zusage ist abwesend) : entschieden, und kam ein Ersatz (`porte` des Drucks), dann ist auch die Schicht dahinter wirklich besetzt. « Ist geklärt » ändert am Plan nichts, dort zählt nur der Fall. */
async function planungsfall(_u, dinge, Q) {
  const [l, D, V] = await Promise.all([Q.lies("state:planungsfaelle", null), import("../../dates.js"), import("./u-vorgang.js")]); if (!Array.isArray(l)) throw FEHLT("Planungsfälle"); const aus = new Map(), plan = new Map();
  for (const d of dinge) {
    const f = l.find((x) => x && `planungsfall:${x.id}` === d.id); if (!f) { aus.set(d.id, null); continue; } if (txt(f.status) !== "entschieden") { aus.set(d.id, { offen: true, grund: "Der Planungsfall ist noch offen." }); continue; } aus.set(d.id, { offen: false, eingetragen: true }); if (d.porte !== V.VORGANG_TUER.ERSATZ) continue;
    const m = /^b(\d+):t([0-6])(?::|$)/.exec(txt(f.schichtKey)), mo = D.montagVonWeekTag(f.tag); if (m && mo) plan.set(d.id, `schicht:${D.isoDay(mo)}:${m[1]}-${m[2]}`); else aus.set(d.id, null);
  }
  if (plan.size) { const s = await posten("person", [...new Set(plan.values())].map((id) => ({ id })), Q); for (const [id, x] of plan) aus.set(id, s.get(x) || null); }
  return aus;
}

const LESER = [
  [["person", "absage", "niemand", "doppelt"], nur(PLATZ), posten], [["zusage"], nur(SCHICHT), zusage],
  [["pruefen", "beleg"], nur(/^anfrage:/), anfrage], [["ja", "abwesend"], nur(/^(?:antrag|abwesenheit):/), antrag],
  [["ln", "pruefen"], nur(/^ln(?:-woche)?:(?:\d{4}-\d\d-\d\d:)?\d+/), nachweisLn], ...GELD_LESER,
  [["abweichung"], nur(/^abweichung:|NK-\d{8}-\d+/u), abweichung],
  [["ja", "anders"], nur(/^planungsfall:/), planungsfall],
  [["bett"], nur(/^(?:bedarf|bedarf-ort|ohnebett|ohnehaus|unterkunft|zeile):/), bett],
];
/** Fuhrpark, Material, Unterkunft, Fahrgemeinschaft : die Art des Dings entscheidet, nicht die Ursache (beweis-ressourcen.js, A4). */
/** Der Leser für diese Sachen ; null : hierfür gibt es noch keinen. */
export function leserFuer(ursache, dinge) { if (kennt(ursache, dinge)) return ressourcen; const x = LESER.find(([u, passt]) => u.includes(ursache) && passt(dinge)); return x ? x[2] : null; }
/** → Map(id → LAGE | null) ; wirft, wenn eine Quelle nicht gelesen ist. */
export const lageLesen = (ursache, dinge, Q = QUELLE) => leserFuer(ursache, dinge)(ursache, dinge, Q);
