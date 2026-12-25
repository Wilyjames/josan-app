// ============================================================
//  24.12.2026 · T5, lot 6 — L'EXÉCUTEUR du geste « Ersatz über die Ersatzkette einplanen » (lib/vernetzung/wirkung/planErsatz1224.js).
//  Aucune écriture neuve : la main de l'app (plan1222/hand) fait ce que fait le « Ja » de la feuille « Übernehmen » — elle relit le plan,
//  vérifie le droit, la semaine, la personne, écrit par la chaîne « Ersatz », et sait défaire.
//  Semaine changée entre-temps, mois ou semaine fermés, droit absent, plan pas lu : RIEN n'est écrit, et l'ordre porte une phrase SANS NOM
//  (NICHT_GESCHRIEBEN) que le compte rendu de la Lage répète. Une réponse perdue du serveur n'est jamais dite « pas écrit ».
// ============================================================
import { schichtBeginn } from "./frist.js";
const txt = (v) => (v == null ? "" : String(v).trim());

/** Les phrases qu'un ordre peut porter quand rien n'a été écrit. Fixes, sans nom : le compte rendu ne répète que celles-ci. */
export const NICHT_GESCHRIEBEN = Object.freeze({
  veraltet: "Nichts geschrieben: Der Wochenplan hat sich seit der Ankündigung geändert.",
  ohne_recht: "Nichts geschrieben: Das Recht, den Wochenplan zu ändern, fehlt.",
  monat_zu: "Nichts geschrieben: Die Woche oder der Monat ist geschlossen.",
  nicht_planbar: "Nichts geschrieben: Der Ersatz darf für diese Schicht nicht eingeplant werden. Bitte Abwesenheit und Nachweise prüfen.",
  ohne_abwesenheit: "Nichts geschrieben: Für die ausgefallene Person ist an diesem Tag keine Abwesenheit eingetragen.",
  nicht_gelesen: "Nichts geschrieben: Der Wochenplan war nicht lesbar.",
  person: "Nichts geschrieben: Eine der beiden Personen steht nicht mehr in den Stammdaten.",
  angabe_fehlt: "Nichts geschrieben: Die Schicht ist im Wochenplan nicht mehr zu finden.",
  begonnen: "Nichts geschrieben: Die Schicht hatte schon begonnen.",
  sonst: "Nichts geschrieben: Der Ersatz ließ sich in dieser Schicht nicht einsetzen.",
});
export const NICHT_GESCHRIEBEN_TEXTE = Object.freeze(Object.values(NICHT_GESCHRIEBEN));
/** « gesperrt » de la main veut dire plusieurs choses (handgriffe/plan.js, ersatz.pruefen) : la phrase de l'ordre dit laquelle, sans répéter le nom. Trouvé le 25.12 au banc à treize
 *  ordres : un Ersatz en congé s'entendait répondre « Die Woche oder der Monat ist geschlossen ». Un texte que l'on ne connaît pas : « sonst », jamais une raison devinée. */
const GENAU = [[/^In dieser Schicht steht jetzt /, "veraltet"], [/ist an diesem Tag keine Abwesenheit gemeldet/, "ohne_abwesenheit"], [/darf für diese Schicht nicht eingeplant werden/, "nicht_planbar"],
  [/^Diese Schicht steht nicht mehr im Wochenplan/, "angabe_fehlt"], [/konnte nicht prüfen/, "nicht_gelesen"], [/(ist|sind) (abgeschlossen|geschlossen)/, "monat_zu"]];
export const genauWarum = (stand, grund) => (stand === "gesperrt" || stand === "fehler" ? (GENAU.find(([r]) => r.test(txt(grund))) || [null, "sonst"])[1] : stand);
/** Une erreur que l'ordre a le droit de répéter (ausfuehren.js : `sagbar`). */
export function sagbar(code) { const e = new Error(NICHT_GESCHRIEBEN[code] || NICHT_GESCHRIEBEN.sonst); e.sagbar = true; e.name = "HandNein"; return e; }   // « HandNein » : un refus de l'app AVANT toute écriture (lib/assistent/antwortFehlt.js)

const leuteDa = (sd) => !!(sd && Array.isArray(sd.mitarbeiter) && sd.mitarbeiter.length);
/** Les noms de cette minute : ce que l'app prête à la main, sinon l'état commun ; rien de lu (Zwilling-Steuerung ouverte seule) : l'app le lit d'abord. */
async function teile(weekTag) {
  const [H, AS, F, LE, P] = await Promise.all([import("../planspiel1215/host/plan1222/hand/index.js"), import("../v2/anschluss/appStand.js"), import("../planspiel1215/host/plan1222/hand/fenster.js"), import("../planspiel1215/host/plan1222/hand/leihe.js"), import("../planspiel1215/host/plan1222/hand/porten.js")]);
  // lot 6c : la main reçoit la fenêtre de la semaine de l'ordre, prêtée par la coque ; l'écran de la personne ne bouge pas
  const l = LE.leiheFuer(weekTag); if (l) return { H, stand: { sd: l.stammdaten }, woche: l.week, porten: { ...P.echtePorten(), fenster: () => LE.leiheFuer(weekTag) } };
  const f = F.handFenster(); if (f && leuteDa(f.stammdaten)) return { H, stand: { sd: f.stammdaten } };
  if (!leuteDa((AS.appStand() || {}).sd)) { try { await (await import("../v2/anschluss/wocheSelbst1221.js")).wocheSelbstAnstossen({ sofort: true }); } catch (e) { console.warn("[ersatz] Stammdaten nicht gelesen", e); } }
  return { H, stand: AS.appStand() };
}
/** Lot 6b (24.12., trouvé en jouant le niveau 4 de bout en bout) : l'ordre échu partait à l'ouverture de l'app, sans Stammdaten, et finissait « Nichts
 *  geschrieben » pour toujours. Lot 6c : la coque du bureau prête le plan dans toute vue (hand/leihe.js), et personne ne tape dans cette semaine. → true : il peut partir. */
export async function ersatzBereit(e, porten = {}) {
  const da = await planDa(e, porten); if (!da) wecken(e, porten); return da;
}
/** Un ordre attend le plan : on regarde sur place (aucune demande au serveur), et dès que le plan est là les ordres échus repartent, sans attendre le passage suivant (5 min). Un seul réveil à la fois. */
let wecker = null;
export const WECKER_MS = 2000;
const losEcht = async () => (await import("../../lib/vernetzung/ausfuehren.js")).faelligeAusfuehren({});
function wecken(e, { los = losEcht, ...porten } = {}) {
  if (wecker || typeof window === "undefined" && los === losEcht) return;
  wecker = setInterval(async () => {
    if (!wecker || !(await planDa(e, porten).catch(() => false)) || !wecker) return;
    clearInterval(wecker); wecker = null; try { await los(); } catch (e) { console.warn("[ersatz] Auftrag nicht ausgeführt", e); }
  }, WECKER_MS);
}
/** Banc seulement. */
export function _bancWeckerLeeren() { if (wecker) clearInterval(wecker); wecker = null; }
async function planDa(e, { leihe = null, tippt = null } = {}) {
  const tag = txt(e && e.weekTag), f = leihe || (await import("../planspiel1215/host/plan1222/hand/leihe.js")).leiheFuer;
  if (!tag || !f(tag)) return false;
  return !(await (tippt || (await import("../planspiel1215/host/plan1222/hand/porten.js")).echtePorten().tippt)(tag));
}
/** Le brouillon (sans nom) → l'action de la main, avec les noms de CETTE minute ; null : une personne ou la case manque. */
export function aktionAus(e, stand, ART) {
  const leute = Array.isArray(stand && stand.sd && stand.sd.mitarbeiter) ? stand.sd.mitarbeiter : [], name = (id) => txt((leute.find((p) => p && String(p.id) === txt(id)) || {}).name);
  const ab = name(e && e.abwesenderMaId), er = name(e && e.ersatzMaId);
  if (!e || !txt(e.weekTag) || ![e.block, e.tag, e.pi].every((n) => Number.isInteger(n) && n >= 0)) return { fehlt: "angabe_fehlt" };
  if (!ab || !er) return { fehlt: "person" };
  return { aktion: { id: "ersatz", art: ART.ersatz, objekt: { typ: "schicht", id: `${e.weekTag}|${e.block}|${e.tag}|${e.pi}` }, werte: { weekTag: txt(e.weekTag), block: e.block, tag: e.tag, pi: e.pi, abwesender: ab, ersatz: er, ersatzMaId: txt(e.ersatzMaId) } } };
}

/** Exécute. → { ketteId } (ce qu'il faut pour défaire). Lève `sagbar(...)` quand rien n'est écrit ; toute autre erreur reste « unklar » pour l'appelant. */
export async function ersatzTun(e, { hand = null, stand: st = undefined, woche = null, jetzt = Date.now() } = {}) {
  const t = hand ? { H: hand, stand: st, woche } : await teile(e && e.weekTag), { H } = t, a = aktionAus(e, t.stand, H.ART), mit = t.porten ? { porten: t.porten } : {};
  if (a.fehlt) throw sagbar(a.fehlt);
  const b = t.woche ? schichtBeginn(t.woche, e) : null; if (b && b.mitUhr && b.ms <= jetzt) throw sagbar("begonnen");   // aucun poste ouvert à temps : jamais après coup
  const plan = await H.handPlan([a.aktion], { titel: "Ersatz einsetzen", ...mit }), s = plan.schritte[0];
  if (!s || s.stand !== H.STAND.bereit) throw sagbar(s ? genauWarum(s.stand, s.grund) : "sonst");
  const erg = await H.handAusfuehren(plan, { ja: true, ...mit }), f = (erg.schritte || [])[0];
  if (f && f.stand === H.STAND.erledigt && f.ergebnis && f.ergebnis.merk && f.ergebnis.merk.ketteId) return { ketteId: txt(f.ergebnis.merk.ketteId) };
  if (f && [H.STAND.unklar, H.STAND.wartet, H.STAND.teil].includes(f.stand)) throw Object.assign(new Error("Nicht bestätigt: Der Server hat nicht geantwortet."), { code: "nicht_bestaetigt" });   // peut-être écrit : jamais « nichts geschrieben »
  throw sagbar(f && f.stand === H.STAND.ausgelassen ? "veraltet" : f ? genauWarum(f.stand, f.grund) : "sonst");
}

/** Défait, par la porte de retour de la main. Lève si ce n'est pas revenu. */
export async function ersatzZurueck(e, ergebnis, { hand = null, stand: st = undefined } = {}) {
  const t = hand ? { H: hand, stand: st } : await teile(e && e.weekTag), { H } = t, a = aktionAus(e, t.stand, H.ART), ketteId = txt(ergebnis && ergebnis.ketteId);
  if (a.fehlt || !ketteId) throw new Error("Rückgängig nicht möglich: Die Angaben zur Schicht fehlen.");
  const erg = await H.handZurueck({ id: "erg", stand: "ganz", schritte: [{ id: "ersatz", art: H.ART.ersatz, stand: H.STAND.erledigt, zurueck: { moeglich: true }, aktion: a.aktion, ergebnis: { merk: { ketteId } } }] }, t.porten ? { porten: t.porten } : {});
  const f = (erg.schritte || [])[0];
  if (!f || f.stand !== H.STAND.zurueck) throw new Error(txt(f && f.grund) || "Rückgängig ging nicht.");
  return true;
}
