// ============================================================
//  PLANSPIEL 1215 · O6 VUES — les lecteurs lesen/*.js (lots O1–O4), et leurs FACTICES tant qu'ils ne sont pas fusionnés.
//  Interface du contrat : lesen<Nom>(quellen, { profil, heute }) → { stand, eintraege: [...], nichtGemessen: [...] }.
//  Les vrais lecteurs sont pris d'eux-mêmes dès qu'ils existent (import.meta.glob, eager : aucun chunk nouveau) ; sinon le
//  factice tient la place. Un factice ne rend que ce que les lectures existantes de l'écran donnent déjà ; le reste est
//  « nicht gemessen », jamais 0.
//  quellen attendues par les factices (celles que l'écran a déjà chargées, rien de neuf côté serveur) :
//   · regler    : la réponse de reglerPorten().lesen() (zwilling_regler_lesen) — fristen, ziele, darf_regeln
//   · leitstand : la réponse de useLeitstandDaten (leitstand/laden.js) — non lue par les factices (« nicht gemessen »)
// ============================================================

const FAKTISCH = "faktisch";
const zahl = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x));

export const lesenAblaeufeFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["ablaeufe", "dran"] });
export const lesenSignaleFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["signale", "ereignisse"] });
export const lesenWasWaereFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["wasWaere"] });

/** Factice O3 : les Fristen du Betrieb telles que le Regler les a lues (portée « firma ») ; le reste « nicht gemessen ». */
export function lesenRegelkreisFaktisch(quellen = {}) {
  const r = quellen && quellen.regler;
  if (!r || r.fehler || !Array.isArray(r.fristen)) return { stand: FAKTISCH, eintraege: [], nichtGemessen: ["regelkreis", "fristen"] };
  const eintraege = r.fristen
    .filter((f) => f && f.aktiv !== false && (!f.portee || f.portee === "firma") && f.art && f.element)
    .map((f) => ({ art: "frist", id: `frist.${f.art}.${f.element}`, titel: f.titel || f.element, wert: zahl(f.wert), einheit: "Werktage", geste: "fristen" }));
  return { stand: FAKTISCH, eintraege, nichtGemessen: ["regelkreis"] };
}

export const LESER_FAKTISCH = Object.freeze({
  ablaeufe: lesenAblaeufeFaktisch,
  signale: lesenSignaleFaktisch,
  regelkreis: lesenRegelkreisFaktisch,
  wasWaere: lesenWasWaereFaktisch,
});
const NAMEN = Object.freeze({ ablaeufe: "lesenAblaeufe", signale: "lesenSignale", regelkreis: "lesenRegelkreis", wasWaere: "lesenWasWaere" });

/** Les vrais lecteurs (fusion des lots O1–O4) remplacent leur factice, nom par nom. `module` : les modules lesen/*.js. */
export function leserWaehlen(module = {}) {
  const echt = {};
  for (const m of Object.values(module || {})) for (const [n, f] of Object.entries(NAMEN)) if (m && typeof m[f] === "function") echt[n] = m[f];
  return Object.freeze({ ...LESER_FAKTISCH, ...echt });
}
export const LESER_VUES = leserWaehlen(import.meta.glob("../../lesen/*.js", { eager: true }));

/** Chaque lecteur sur les mêmes quellen ; un lecteur qui jette = tout « nicht gemessen » pour lui. */
export function vuesLesen(quellen, { profil = null, heute = null } = {}, leser = LESER_VUES) {
  const aus = {};
  for (const [n, f] of Object.entries(leser)) {
    try {
      const r = f(quellen || {}, { profil, heute });
      aus[n] = r && Array.isArray(r.eintraege) ? { ...r, nichtGemessen: Array.isArray(r.nichtGemessen) ? r.nichtGemessen : [] } : { stand: "fehler", eintraege: [], nichtGemessen: [n] };
    } catch { aus[n] = { stand: "fehler", eintraege: [], nichtGemessen: [n] }; }
  }
  return aus;
}
