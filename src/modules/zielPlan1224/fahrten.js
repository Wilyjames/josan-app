// ============================================================
//  ZIEL → PLAN · LES TRAJETS DU MÊME « JA » (ZWILLING-SMART-4, T4, 24.12.2026 ; décision de COORD) : seulement des VORSCHLÄGE.
//  Les Schichten d'un plan neuf ne sont pas confirmées : une voiture ne l'est donc pas non plus. Le calcul et l'écriture sont ceux de la
//  maison Fahrgemeinschaft (assistent/voll1224/haus-fahrten.js : `vorschlaegeFuer`, `fahrtenPlanen` avec `fest: false`). Aucune personne
//  n'est prévenue : seul le bureau voit les Vorschläge. Calculés après les lits, parce qu'un lit change le point de départ.
// ============================================================
import { dossierAn } from "./nachJa.js"; import { DIENSTE, hausAbgelehnt } from "./wartet1225.js";
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : []);
const haus = () => import("../assistent/voll1224/haus-fahrten.js");
const hausDarf = async (drole, schreibRechte) => (await import("../../lib/roles.js")).darfSchreiben("fahrgemeinschaft", drole, schreibRechte) === true;
const isoTag = (montag, d) => new Date(Date.parse(`${montag}T12:00:00Z`) + d * 864e5).toISOString().slice(0, 10);

/**
 *  UNE PLACE DANS UNE VOITURE DÉJÀ INSCRITE (25.12, clé zwilling:dossier_1225) : la règle et la porte sont celles de SMART-2 (zwillingFolgen/begleitung.js `fahrtVon`, la main `mitfahren`), rien de neuf.
 *  La personne qui complète une équipe monte dans la même voiture que l'équipe ; une place prise entre-temps ne défait pas le plan, elle se dit.
 */
const hausEingetragen = async () => (await import("../zwillingFolgen/begleitung.js")).fahrtenLesen();
/** Le droit jugé par la main elle-même, la même règle qu'au moment d'écrire : la carte ne promet pas ce que la porte refuserait. */
const hausHandDarf = async () => (await (await import("../zwillingFolgen/begleitung.js")).rechte())("fahrgemeinschaft") === true;
async function platzFrei(a, montag, eingetragen) {
  const F = await Promise.resolve().then(eingetragen).catch(() => null); if (!Array.isArray(F)) return null;
  const { fahrtVon } = await import("../zwillingFolgen/begleitung.js"), schichten = a.args.tage.map((d) => ({ id: String(d), bau: a.args.baustelle, personen: a.args.zeilen.map((z) => z.perDay[d]).filter((x) => x && x.maId).map((x) => ({ id: x.maId, name: x.name })) }));
  return fahrtVon(F, { teil: { schichten }, tagVon: (id) => isoTag(montag, Number(id)) }).map((x) => ({ selbst: x.nurAufgabe, auftrag: x.auftrag, tag: Number(x.ids[0]), maId: x.aktion.werte.maId, name: x.aktion.werte.name, wort: x.wort, aktion: x.aktion }));
}
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
/** « Testperson 1 fährt bei Testperson 9 mit (Mo, Di) » ; à partir de quatre phrases : le nombre. */
export function zusteigText(mit) {
  const je = new Map(); for (const x of L(mit)) je.set(x.wort, [...(je.get(x.wort) || []), x.tag]);
  if (je.size > 3) return `${new Set(mit.map((x) => x.maId)).size} Personen fahren in eingetragenen Fahrten mit`;
  //  même voiture, mêmes jours : une seule phrase, « A, B und C fahren bei D mit (Mo bis Fr) »
  const tageWort = (t) => { const l = t.sort((p, q) => p - q); return l.length > 2 && l[l.length - 1] - l[0] === l.length - 1 ? `${TAGE[l[0]]} bis ${TAGE[l[l.length - 1]]}` : l.map((d) => TAGE[d]).join(", "); }, zusammen = new Map();
  for (const [w, t] of je) { const m = /^(.+?) fährt (.+ mit)$/u.exec(w), k = `${m ? m[2] : w} (${tageWort(t)})`; zusammen.set(k, [...(zusammen.get(k) || []), ...(m ? [m[1]] : [])]); }
  return [...zusammen].map(([k, n]) => (!n.length ? k : n.length === 1 ? `${n[0]} fährt ${k}` : `${n.slice(0, -1).join(", ")} und ${n[n.length - 1]} fahren ${k}`)).join(", ");
}
const hausHand = async () => { const [H, P] = await Promise.all([import("../planspiel1215/host/plan1222/hand/index.js"), import("../planspiel1215/host/plan1222/hand/porten.js")]); return { H, porten: P.echtePorten() }; };
/** Après le oui : chacun monte dans sa voiture. Ne lève jamais. → { da: [mit], ohne: [{ name, grund }], ergebnis } */
export async function zusteigen(mit, { hand = hausHand } = {}) {
  try {
    const { H, porten } = await hand(), plan = await H.handPlan(mit.map((x) => x.aktion), { titel: "Mitfahren lassen", porten, accord: false }), erg = await H.handAusfuehren(plan, { ja: true, porten, accord: false }), da = [], ohne = [];
    mit.forEach((x) => { const s = erg.schritte.find((y) => y.aktion && y.aktion.objekt.id === x.aktion.objekt.id && y.aktion.werte.maId === x.maId), grund = txt(s && s.grund); if (s && ([H.STAND.erledigt, H.STAND.wartet].includes(s.stand) || /fährt schon/.test(grund))) da.push(x); else ohne.push({ name: x.name, tag: x.tag, grund: grund || "Der Schritt ging nicht." }); });
    return { da, ohne, ergebnis: erg.schritte.some((s) => H.kannZurueck(s) || s.stand === H.STAND.wartet) ? erg : null };
  } catch (e) { console.warn("[ziel] Mitfahren", e); return { da: [], ohne: mit.map((x) => ({ name: x.name, tag: x.tag, grund: "Die Antwort des Servers fehlt. Sieh bitte in der Fahrgemeinschaft nach." })), ergebnis: null }; }
}
/** « Rückgängig » : chacun redescend. */
export async function zusteigenZurueck(ergebnis, { hand = hausHand, abgelehnt = hausAbgelehnt } = {}) {
  if (!ergebnis) return { ok: true };
  try { const { H, porten } = await hand();
    //  refusé par le serveur : la place n'est que sur l'appareil, on l'y reprend ; attendre le réseau n'aboutirait jamais
    if (ergebnis.schritte.some((x) => x.stand === H.STAND.wartet) && (await abgelehnt(DIENSTE.fahrten.keys))) ergebnis = { ...ergebnis, schritte: ergebnis.schritte.map((x) => (x.stand === H.STAND.wartet ? { ...x, stand: H.STAND.erledigt } : x)) };
    //  encore dans la file de l'appareil : on ne reprend pas ce que le serveur n'a pas reçu ; la file vide, l'état se relit d'abord
    if (ergebnis.schritte.some((x) => x.stand === H.STAND.wartet)) { const e = await H.handNachziehen(ergebnis, { porten }); if (!e) return { ok: false, text: "Die Fahrt ist noch nicht gesendet. Versuch es noch einmal, sobald wieder Netz da ist." }; ergebnis = e; }
    //  « nicht angekommen » se relit avant de reprendre : une place arrivée plus tard serait restée après « Rückgängig »
    if (ergebnis.schritte.some((x) => x.stand === H.STAND.unklar)) { const e = await H.handNachziehen({ ...ergebnis, schritte: ergebnis.schritte.map((x) => (x.stand === H.STAND.unklar ? { ...x, stand: H.STAND.wartet } : x)) }, { porten }); if (!e) return { ok: false, text: "Die Fahrt ist gerade nicht gelesen. Versuch es gleich noch einmal." }; ergebnis = e; }
    const r = await H.handZurueck(ergebnis, { porten }), s = r.schritte.find((x) => x.stand === H.STAND.erledigt && H.kannZurueck(x)); return s ? { ok: false, text: txt(s.grund) || "Das ließ sich nicht zurücknehmen." } : { ok: true }; } catch (e) { return { ok: false, text: txt(e && e.message) || "Die Antwort des Servers fehlt." }; }
}

/** L'ordre (lits compris) → le même avec les trajets à proposer, ou la phrase qui dit pourquoi il n'y en a pas. N'écrit rien. */
export async function mitFahrten(a, stand, { drole = "", schreibRechte = null, rechnen = null, darf = hausDarf, eingetragen = hausEingetragen, handDarf = hausHandDarf, an = dossierAn } = {}) {
  if (!a || !a.ok) return a;
  const [{ einsetzen }, { montagVon }, { wocheEntpacken }] = await Promise.all([import("./uebernehmenTuer.js"), import("./uebernehmen.js"), import("../v2/ziel/lesen/wocheEntpacken.js")]);
  const w = wocheEntpacken(L(stand && stand.weeks).find((x) => x && x.tag === a.args.weekTag)), montag = montagVon(w); if (!w || !montag) return a;
  //  une voiture à plusieurs demande deux personnes le même jour (règle de la maison)
  const mitDossier = an(), frei = mitDossier && (await Promise.resolve().then(handDarf).catch(() => false)) === true ? await platzFrei(a, montag, eingetragen) : [];   // [] : keine passende Fahrt ; null : nicht gelesen
  const mit = frei && frei.filter((x) => !x.selbst), selbst = (frei || []).filter((x) => x.selbst);   // `selbst` : une Fahrgemeinschaft, que la main ne sait pas compléter : le service la complète
  const mitTage = new Set((mit || []).map((x) => x.tag)), steigtEin = mit && mit.length ? zusteigText(mit) : "";
  const tage = a.args.tage.filter((d) => !mitTage.has(d)).filter((d) => a.args.zeilen.filter((z) => z.perDay[d] && z.perDay[d].maId).length > 1).map((d) => isoTag(montag, d)); const bericht = (stand, text) => ({ ...a.nachJa, fahrten: { stand, text } });
  if (steigtEin) {
    //  un jour où quelqu'un monte dans une voiture déjà inscrite : aucune deuxième voiture n'est proposée ce jour-là ; qui reste sans place se nomme
    const ohne = [...mitTage].reduce((n, d) => n + a.args.zeilen.filter((z) => z.perDay[d] && z.perDay[d].maId && !mit.some((x) => x.tag === d && x.maId === txt(z.perDay[d].maId))).length, 0), dazu = ohne || tage.length ? "Für die anderen trägst du die Fahrt danach ein" : "";
    return { ...a, nachJa: bericht(dazu ? "teil" : "macht", [steigtEin, dazu].filter(Boolean).join(". ")), args: { ...a.args, fahrten: { tage: [], mit } }, zeilen: [...a.zeilen, ["Fahrten", steigtEin]],
      offen: [...(dazu ? [`${dazu}.`] : []), ...a.offen.map((s) => s.replace("Unterkunft, Fahrzeug und Fahrt trägst du danach ein.", "Unterkunft trägst du danach ein.").replace("Fahrzeug und Fahrt trägst du danach ein.", "").trim()).filter(Boolean)] };
  }
  if (mitDossier && mit === null && !tage.length) return { ...a, nachJa: bericht("offen", "Die eingetragenen Fahrten sind nicht gelesen"), offen: ["Die eingetragenen Fahrten sind nicht gelesen.", ...a.offen] };
  if (selbst.length && !tage.length) { const s = `${selbst[0].auftrag}${selbst.length > 1 ? ` und ${selbst.length - 1} weitere` : ""}`; return { ...a, nachJa: bericht("offen", `In der Fahrgemeinschaft eintragen: ${s}`), offen: [`In der Fahrgemeinschaft eintragen: ${s}.`, ...a.offen] }; }
  if (!tage.length) return { ...a, nachJa: bericht("nichts", "Je Tag höchstens eine Person: kein gemeinsames Auto nötig") };
  const sagen = (s) => ({ ...a, nachJa: bericht("offen", s), offen: [s, ...a.offen] });
  if (!(await darf(drole, schreibRechte).catch(() => false))) return sagen("Dein Profil darf keine Fahrten vorschlagen. Das macht die Fahrgemeinschaft.");
  const danach = JSON.parse(JSON.stringify(w)); einsetzen(danach, a.args);   // la semaine telle que le « Ja » la laissera
  let r; try { r = await (rechnen || (await haus()).vorschlaegeFuer)({ weekTag: a.args.weekTag, baustelle: a.args.baustelle, tage, weeks: [{ ...w, monday: w.monday || montag, blocks: danach.blocks }], stamm: (stand && stand.sd) || {}, betten: L(a.args.betten) }); } catch (e) { console.warn("[ziel] Fahrten", e); r = null; }
  if (!r) return sagen("Die Fahrten sind nicht gelesen: es wird keine vorgeschlagen.");
  if (!r.autos) return sagen(`Es lässt sich kein gemeinsames Auto vorschlagen${r.ohne.length ? `: ${r.ohne[0]}${r.ohne.length > 1 ? ` und ${r.ohne.length - 1} weitere` : ""}` : ""}.`);
  return { ...a, nachJa: bericht("macht", `${r.autos} ${r.autos === 1 ? "Vorschlag" : "Vorschläge"}, noch nicht bestätigt`), args: { ...a.args, fahrten: { tage, profil: drole, schreibRechte } },
    zeilen: [...a.zeilen, ["Fahrten", `${r.autos} ${r.autos === 1 ? "Vorschlag" : "Vorschläge"}, noch nicht bestätigt`]],
    offen: a.offen.map((s) => s.replace("Unterkunft, Fahrzeug und Fahrt trägst du danach ein.", "Unterkunft trägst du danach ein, die Fahrten bestätigst du in der Fahrgemeinschaft.").replace("Fahrzeug und Fahrt trägst du danach ein.", "Die Fahrten bestätigst du in der Fahrgemeinschaft.")) };
}

/** Les portes de la maison, chargées au premier oui. */
export const hausFahrten = async () => { const m = await haus(); return { tueren: m.fgTueren(), rechnen: m.vorschlaegeFuer }; };

/** Après le Kasten et les lits : le calcul refait sur ce qui est vraiment écrit, puis proposé. → { ok, ergebnis } | { ok: false, text, ergebnis } */
export async function fahrtenVorschlagen({ weekTag, baustelle, fahrten }, { tueren, rechnen, von }) {
  let r; try { r = await rechnen({ weekTag, baustelle, tage: fahrten.tage }); } catch (e) { return { ok: false, text: txt(e && e.message) }; }
  if (!r) return { ok: false, text: "Die Fahrten sind nicht gelesen." };
  if (!r.ziele.length) return { ok: true, ergebnis: null };
  let x; try { x = await tueren.fahrtenPlanen({ fest: false, ziele: r.ziele, profil: fahrten.profil, schreibRechte: fahrten.schreibRechte, von }); } catch (e) { return { ok: false, unklar: true, text: txt(e && e.message) }; }
  if (x && x.ok) return { ok: true, ergebnis: x };
  return { ok: false, unklar: !x || (x.refus && x.refus.code === "antwort_fehlt"), text: (x && x.refus && x.refus.text) || "", ergebnis: x && L(x.ziele).length ? x : null };
}
/** Reprendre les Vorschläge. Rien n'avait été écrit : c'est fait. */
export async function fahrtenZurueck(ergebnis, { tueren, von }) {
  if (!ergebnis || !(L(ergebnis.neu).length || L(ergebnis.ziele).length)) return { ok: true };
  let r; try { r = await tueren.fahrtenPlanenZurueck({ ergebnis, von }); } catch (e) { r = { ok: false, refus: { text: txt(e && e.message) } }; }
  return r && r.ok ? { ok: true } : { ok: false, code: r && r.refus && r.refus.code, text: (r && r.refus && r.refus.text) || "Die Antwort des Servers fehlt." };
}
