// ============================================================
//  24.12.2026 · T5, lot 6 — L'EXÉCUTEUR du geste « Ersatz über die Ersatzkette einplanen » (lib/vernetzung/wirkung/planErsatz1224.js).
//  Aucune écriture neuve : la main de l'app (plan1222/hand) fait ce que fait le « Ja » de la feuille « Übernehmen » — elle relit le plan,
//  vérifie le droit, la semaine, la personne, écrit par la chaîne « Ersatz », et sait défaire.
//  Semaine changée entre-temps, mois ou semaine fermés, droit absent, plan pas lu : RIEN n'est écrit, et l'ordre porte une phrase SANS NOM
//  (NICHT_GESCHRIEBEN) que le compte rendu de la Lage répète. Une réponse perdue du serveur n'est jamais dite « pas écrit ».
// ============================================================
const txt = (v) => (v == null ? "" : String(v).trim());

/** Les phrases qu'un ordre peut porter quand rien n'a été écrit. Fixes, sans nom : le compte rendu ne répète que celles-ci. */
export const NICHT_GESCHRIEBEN = Object.freeze({
  veraltet: "Nichts geschrieben: Der Wochenplan hat sich seit der Ankündigung geändert.",
  ohne_recht: "Nichts geschrieben: Das Recht, den Wochenplan zu ändern, fehlt.",
  gesperrt: "Nichts geschrieben: Die Woche oder der Monat ist geschlossen.",
  nicht_gelesen: "Nichts geschrieben: Der Wochenplan war nicht lesbar.",
  person: "Nichts geschrieben: Eine der beiden Personen steht nicht mehr in den Stammdaten.",
  angabe_fehlt: "Nichts geschrieben: Die Schicht ist im Wochenplan nicht mehr zu finden.",
  sonst: "Nichts geschrieben: Der Ersatz ließ sich in dieser Schicht nicht einsetzen.",
});
export const NICHT_GESCHRIEBEN_TEXTE = Object.freeze(Object.values(NICHT_GESCHRIEBEN));
/** Une erreur que l'ordre a le droit de répéter (ausfuehren.js : `sagbar`). */
export function sagbar(code) { const e = new Error(NICHT_GESCHRIEBEN[code] || NICHT_GESCHRIEBEN.sonst); e.sagbar = true; e.name = "HandNein"; return e; }   // « HandNein » : un refus de l'app AVANT toute écriture (lib/assistent/antwortFehlt.js)

async function teile() {
  const [H, AS] = await Promise.all([import("../planspiel1215/host/plan1222/hand/index.js"), import("../v2/anschluss/appStand.js")]);
  return { H, stand: AS.appStand() };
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
export async function ersatzTun(e, { hand = null, stand: st = undefined } = {}) {
  const t = hand ? { H: hand, stand: st } : await teile(), { H } = t, a = aktionAus(e, t.stand, H.ART);
  if (a.fehlt) throw sagbar(a.fehlt);
  const plan = await H.handPlan([a.aktion], { titel: "Ersatz einsetzen" }), s = plan.schritte[0];
  if (!s || s.stand !== H.STAND.bereit) throw sagbar(s ? s.stand : "sonst");
  const erg = await H.handAusfuehren(plan, { ja: true }), f = (erg.schritte || [])[0];
  if (f && f.stand === H.STAND.erledigt && f.ergebnis && f.ergebnis.merk && f.ergebnis.merk.ketteId) return { ketteId: txt(f.ergebnis.merk.ketteId) };
  if (f && [H.STAND.unklar, H.STAND.wartet, H.STAND.teil].includes(f.stand)) throw Object.assign(new Error("Nicht bestätigt: Der Server hat nicht geantwortet."), { code: "nicht_bestaetigt" });   // peut-être écrit : jamais « nichts geschrieben »
  throw sagbar(f && f.stand === H.STAND.ausgelassen ? "veraltet" : f ? f.stand : "sonst");
}

/** Défait, par la porte de retour de la main. Lève si ce n'est pas revenu. */
export async function ersatzZurueck(e, ergebnis, { hand = null, stand: st = undefined } = {}) {
  const t = hand ? { H: hand, stand: st } : await teile(), { H } = t, a = aktionAus(e, t.stand, H.ART), ketteId = txt(ergebnis && ergebnis.ketteId);
  if (a.fehlt || !ketteId) throw new Error("Rückgängig nicht möglich: Die Angaben zur Schicht fehlen.");
  const erg = await H.handZurueck({ id: "erg", stand: "ganz", schritte: [{ id: "ersatz", art: H.ART.ersatz, stand: H.STAND.erledigt, zurueck: { moeglich: true }, aktion: a.aktion, ergebnis: { merk: { ketteId } } }] });
  const f = (erg.schritte || [])[0];
  if (!f || f.stand !== H.STAND.zurueck) throw new Error(txt(f && f.grund) || "Rückgängig ging nicht.");
  return true;
}
