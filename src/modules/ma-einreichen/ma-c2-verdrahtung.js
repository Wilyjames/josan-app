// Branchement des écrans C2 convertis (MaC2Einreichen.jsx) : la maquette
// nomme ses gestes par data-a / data-v ; chaque bouton les rend à l'hôte (tippe).
// Aucune écriture, aucune lecture d'identité : le geste remonte à l'hôte.
export const EINREICHEN_ZURUECK_EVENT = "ma-einreichen:zurueck"; export function zurueckMelden() { try { if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") window.dispatchEvent(new CustomEvent(EINREICHEN_ZURUECK_EVENT)); } catch { /* sans fenêtre : rien */ } } export function tippe(e, onAktion) { /* AUDIT2-1113 A2-ma-20 : « Zurück » d'un formulaire (Krank, Gespräch, Sonstige, Vorschuss) rouvre la feuille « Anträge & Belege » */ /* qui l'a ouvert : le formulaire se ferme et annonce ce retour ; l'hôte de la feuille (Team) l'écoute et la rouvre. */
  const b = e.currentTarget;
  if (onAktion) onAktion({ a: b.getAttribute("data-a"), v: b.getAttribute("data-v") });
}

// clé de la maquette (team.html FORMS) → id de l'entrée de prod
export const C2_ZU_PROD = Object.freeze({
  ln: "ln", tank: "tankbeleg", krank: "krank", urlaub: "urlaub", tausch: "schicht_tausch",
  problem: "problem", material: "material", vorschuss: "vorschuss", gespraech: "gespraech", sonst: "sonstiges",
});

// Les types que MaC2Antrag sait monter ; les autres (urlaub, tausch) restent sur AntragModal.
export const C2_ANTRAG_TYPEN = Object.freeze(["krank", "gespraech", "sonstige", "vorschuss"]);
// ANTRAG_META[typ].label d'App.jsx (repli du detail), mêmes mots.
export const ANTRAG_LABEL = Object.freeze({ krank: "Krankmeldung (AU)", gespraech: "Mitarbeitergespräch", vorschuss: "Vorschuss", sonstige: "Sonstiger Antrag" });

/** Les valeurs du formulaire converti, lues par leurs id (wf-*), au format d'AntragModal. */
export function antragWerte(typ, form) {
  const v = (id) => { const e = form.querySelector("#" + id); return e ? String(e.value || "") : ""; };
  const f = form.querySelector("#wf-file");
  const detail = typ === "krank" ? v("wf-bem") : typ === "gespraech" ? v("wf-thema") : typ === "sonstige" ? v("wf-anl") : typ === "vorschuss" ? v("wf-grund") : "";
  const roh = betragText(v("wf-betrag"));   // revue 11.11 : « 12,345 », « 1e5 », « Infinity » ne passent plus ; « 300,- » oui
  return { von: v("wf-von"), bis: v("wf-bis"), detail, betrag: roh, datei: (f && f.files && f.files[0]) || null };
}

// 09.11 APRÈS-A (parité, point 4) : chaque formulaire qui OFFRE une pièce jointe (#wf-file) l'envoie. Vorschuss l'offrait
// (C2Vorschuss) et MaC2Antrag la jetait (krank/sonstige seulement). Le fichier suit le même chemin que Krank/Sonstige
// (submit d'App.jsx : saveFile → payload.fileId, visible dans l'Antrag côté Dispo).
export const C2_ANTRAG_MIT_DATEI = Object.freeze(["krank", "sonstige", "vorschuss"]);
export const antragMitDatei = (typ) => C2_ANTRAG_MIT_DATEI.includes(typ);

// TK-03 : l'entrée Tankbeleg ouvre l'onglet Tank (einreichen({tab}) d'App.jsx, déjà câblé).
export const C2_TANKBELEG_FORMULAR = Object.freeze({ tab: "tank" });

/** L'entrée de prod que rend un geste « w-form » de la feuille (TK-03 inclus). */
export function c2Eintrag(v, eintraege) {
  const e = (eintraege || []).find((x) => x.id === C2_ZU_PROD[v]);
  if (!e) return null;
  return e.id === "tankbeleg" ? { ...e, formular: C2_TANKBELEG_FORMULAR } : e;
}

// EI-07 / FZ-05 : chaque catégorie de « Problem melden » mène au geste existant.
//   baustelle  → l'entrée de prod « problem » (fil Disposition, topic problem)
//   material   → l'entrée de prod « material » (fil Materialwirtschaft)
//   unterkunft, fahrzeug → onglet Profil (MaUnterkunftPanel, MaFahrzeugPanel « Panne melden »)
//   abweichung → onglet Heute (MaAbweichungMelden)
export function c2ProblemZiel(k, eintraege, { anker = false } = {}) {   // ma-audit-fix-1208 G6 : `anker` (sous la clé ma:audit_fix_1208) — l'onglet ET l'endroit du geste
  const e = (id) => (eintraege || []).find((x) => x.id === id) || null;
  const p = e("problem");
  if (k === "baustelle") return p;
  if (k === "material") return e("material");
  const tab = k === "abweichung" ? "heute" : (k === "unterkunft" || k === "fahrzeug") ? "profil" : null;
  if (!tab || !p) return null;
  return anker && PROBLEM_ANKER[k] ? { ...p, formular: { tab, anker: PROBLEM_ANKER[k] } } : { ...p, formular: { tab } };
}

// ma-audit-fix-1208 · G6 — « Problem melden › Fahrzeug / Unterkunft » ouvrait l'onglet Profil EN HAUT : le geste (Panne melden,
// Schaden melden, Unterkunft melden) était plus bas, ou absent (pas de véhicule, pas de logement), et rien ne le disait. Sous la
// clé, l'onglet s'ouvre puis la page défile jusqu'au GESTE s'il existe, sinon jusqu'à la SECTION (qui dit pourquoi il n'y en a pas :
// « kein Fahrzeug », « keine Unterkunft zugeordnet »). Les ancres sont celles que le Profil pose déjà ; ProfilMaquette n'est pas touché.
export const PROBLEM_ANKER = Object.freeze({
  fahrzeug: Object.freeze(["fuhrpark-panne-melden-ma", "fuhrpark-schaden-melden-ma"]),
  unterkunft: Object.freeze(["ma-unterkunft-problem", "mitarbeiter-unterkunft"]),
});
/** Attend que l'onglet ait peint, puis fait défiler jusqu'à la première ancre présente (dans l'ordre). Rend une promesse : l'ancre trouvée, ou null. */
export function ankerAnsteuern(anker, { doc = typeof document === "undefined" ? null : document, versuche = 20, takt = 150, warte = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const liste = Array.isArray(anker) ? anker : [anker];
  if (!doc || !liste.length) return Promise.resolve(null);
  return (async () => {
    for (let i = 0; i < versuche; i++) {
      for (const a of liste) {
        const el = doc.querySelector('[data-anker="' + String(a).replace(/"/g, "") + '"]');
        if (el) { try { el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* vieux navigateur */ } return a; }
      }
      await warte(takt);
    }
    return null;
  })();
}

// Les catégories de « Problem melden » (libellés de FORMS.problem, team.html).
export const PROBLEM_KATEGORIEN = Object.freeze([
  { k: "baustelle", t: "Baustelle", s: "an die Einsatzleitung" },
  { k: "unterkunft", t: "Unterkunft", s: "an Unterkunft · Verwaltung und Einsatzleitung informiert" },
  { k: "fahrzeug", t: "Fahrzeug", s: "an den Fuhrpark · Panne melden" },
  { k: "material", t: "Material", s: "an die Materialwirtschaft" },
  { k: "abweichung", t: "Abweichung", s: "an die Qualitätsstelle" },
]);

// NO-06 : après un dépôt accepté, l'Antrag est annoncé à team_eingang_melden
// (Empfangsbestätigung). Le typ d'App.jsx → la clé de team_einreichen_ziel ;
// les autres (krank, urlaub, gespraech, vorschuss) portent déjà le même nom.
export const EINGANG_ART = Object.freeze({ sonstige: "sonstiges", tausch: "schicht_tausch" });

// Règle viewAs de A (08.11, C aztw / k4 ti4p) : sous nurLesen la feuille Einreichen (si un lien direct l'ouvre) n'affiche QUE cette ligne :
// ni intro, ni titre de section, ni liste vide.
export const NUR_ANSICHT_EINREICHEN = "In der Nur-Ansicht kann nichts eingereicht werden";

// Revue 11.11 (ma-einreichen R1) : le montant du Vorschuss tel qu'on l'écrit en allemand → texte « 1200.50 » ; "" si ce n'est pas un montant
// en euros et centimes. Acceptés : « 300 », « 300,5 », « 300,50 », « 300.50 », « 1.200 », « 1.200,50 », « 300,- », « € 300 ».
// Refusés (avant : 12,345 € ; 100,999 € sans arrondi ; 1e5 → 100 000 € ; Infinity) : plus de deux décimales, exposant, signe, texte.
export function betragText(eingabe) {
  const t = String(eingabe == null ? "" : eingabe).replace(/[\s\u00a0\u202f€]/g, "").replace(/[.,][-\u2013\u2014]$/, "");
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) return t.replace(/\./g, "").replace(",", ".");
  if (/^\d+([.,]\d{1,2})?$/.test(t)) return t.replace(",", ".");
  return "";
}
