// ============================================================
//  §14.1 — LES COMMANDES MÉTIER.
//
//  « Les écrans n'écrivent pas directement. » Chaque acte du métier passe
//  par une commande, et chaque commande fait TOUJOURS les sept mêmes
//  choses, dans le même ordre :
//    ① droits ② validations ③ écriture ④ impacts ⑤ Verlauf
//    ⑥ notifications ⑦ invalidations
//
//  CE QUE ÇA CHANGE VRAIMENT. L'application faisait déjà ces sept choses —
//  répétées à la main dans chaque repository. C'est précisément là que les
//  oublis se logent : un garde-fou écrit mais jamais appelé, une trace non
//  écrite, une cloche qui reste après que le fait est réglé. Chacun de ces
//  défauts a été trouvé UN PAR UN, en ouvrant l'application et en cliquant.
//  Ici l'oubli n'est plus possible : une définition à laquelle il manque
//  une étape REFUSE de s'enregistrer — au chargement du module, pas au
//  premier clic en production.
//
//  Une étape peut être VIDE, mais elle se déclare vide, avec sa raison :
//  `OHNE("rien à invalider — la lecture ne passe pas par le cache")`.
//  « Rien à faire » est une décision ; « j'ai oublié » n'en est pas une,
//  et de l'extérieur les deux se ressemblent. C'est tout l'objet du §14.1.
//
//  L'ORDRE N'EST PAS DÉCORATIF :
//   · ① et ② passent AVANT l'écriture — un refus ne laisse aucune trace
//     d'un fait qui n'a pas eu lieu ;
//   · ⑤ ⑥ ⑦ passent APRÈS et sont BEST-EFFORT — une cloche muette
//     n'annule pas une Schicht déjà enregistrée. Ce qui rate est signalé
//     dans le retour (`fehlerNachher`), jamais avalé.
// ============================================================
import { rechteDienst, verlaufDienst, meldungsDienst, invalidierungsDienst } from "./dienste.js";

/** Les sept étapes, dans l'ordre. Le tableau EST le contrat. */
export const SCHRITTE = ["rechte", "pruefen", "schreiben", "auswirkungen",
  "verlauf", "meldungen", "invalidieren"];

/** Déclarer qu'une étape n'a rien à faire ICI — avec la raison, sinon on ne
 *  distingue pas une décision d'un oubli. */
export function OHNE(grund) {
  const g = String(grund || "").trim();
  if (!g) throw new Error("OHNE() ohne Grund: „nichts zu tun“ ist eine Entscheidung, sie wird begründet");
  return { __ohne: true, grund: g };
}
const istOhne = (x) => !!(x && x.__ohne);

/** Le refus d'une commande, avec l'étape qui l'a prononcé — un message nu
 *  oblige à deviner d'où il vient. */
export class BefehlFehler extends Error {
  constructor(befehl, schritt, grund) {
    super(grund);
    this.name = "BefehlFehler";
    this.befehl = befehl;
    this.schritt = schritt;
  }
}

// ------------------------------------------------------------
//  Le registre — l'inventaire des actes du métier
// ------------------------------------------------------------
const REGISTER = new Map();
export const befehlsListe = () => [...REGISTER.values()]
  .map((b) => ({ name: b.name, bereich: b.bereich, titel: b.titel }))
  .sort((a, b) => a.name.localeCompare(b.name));
export const befehlDefinition = (name) => REGISTER.get(name) || null;

const wert = async (schritt, ...args) =>
  (istOhne(schritt) ? null : await schritt(...args));

/**
 * Définit une commande et rend la fonction à appeler.
 *  def = { bereich, titel, rechte, pruefen, schreiben, auswirkungen,
 *          verlauf, meldungen, invalidieren }
 * Chaque étape : une fonction, ou `OHNE("raison")`. Rien d'autre.
 */
export function befehlDefinieren(name, def) {
  const d = def || {};
  if (!name) throw new Error("Befehl ohne Namen");
  // DEUX COMMANDES DIFFÉRENTES SOUS LE MÊME NOM : c'est le défaut à
  // attraper — deux actes qui se croient un seul, et l'appelant obtient
  // l'autre. Mais un même module RÉÉVALUÉ (rechargement à chaud, module
  // importé à la fois statiquement et dynamiquement — le bundler nous
  // prévient déjà que ça arrive ici) ré-enregistre le MÊME acte : le
  // refuser faisait planter tout le fichier, et avec lui les écrans qui
  // l'importent. Trouvé au navigateur, jamais par un test : les bancs
  // n'évaluent chaque module qu'une fois.
  const alt = REGISTER.get(name);
  if (alt && (alt.bereich !== d.bereich || alt.titel !== d.titel))
    throw new Error(`Befehl „${name}“ ist doppelt — zwei verschiedene Vorgänge unter einem Namen`);
  if (!d.bereich)
    throw new Error(`Befehl „${name}“: bereich fehlt — ohne ihn kann niemand die Rechte prüfen`);
  for (const s of SCHRITTE) {
    const v = d[s];
    if (typeof v === "function" || istOhne(v)) continue;
    throw new Error(
      `Befehl „${name}“: Schritt „${s}“ fehlt. Entweder eine Funktion, oder OHNE("Grund") — `
      + "ein vergessener Schritt sieht von außen aus wie ein leerer Schritt.");
  }
  const eintrag = { name, ...d };
  REGISTER.set(name, eintrag);

  return async function ausfuehren(eingabe = {}) {
    const ctx = { ...eingabe, befehl: name, bereich: d.bereich };

    // ① DROITS — avant tout. Un refus ne doit rien laisser derrière lui
    //    (dans les magasins : la seule trace permise est celle du refus, ci-dessous).
    const rechteFehler = await wert(d.rechte, ctx, rechteDienst);
    if (rechteFehler) { await ablehnungProtokollieren(d, ctx, "rechte", rechteFehler); throw new BefehlFehler(name, "rechte", rechteFehler); }

    // ② VALIDATIONS métier
    const pruefFehler = await wert(d.pruefen, ctx);
    if (pruefFehler) { await ablehnungProtokollieren(d, ctx, "pruefen", pruefFehler); throw new BefehlFehler(name, "pruefen", pruefFehler); }

    // ③ ÉCRITURE — la seule étape autorisée à toucher un magasin
    //    LAUF 4 · D6 (tour 2) : un refus du magasin ou du serveur y est un refus du geste.
    let ergebnis;
    try { ergebnis = await wert(d.schreiben, ctx); }
    catch (e) { await ablehnungProtokollieren(d, ctx, "schreiben", String((e && e.message) || e)); throw e; }

    // ④ IMPACTS — ce que l'acte touche, CALCULÉ ici et rendu à l'appelant.
    //    Un impact deviné plus tard par un écran est un second calcul.
    const auswirkungen = (await wert(d.auswirkungen, ctx, ergebnis)) || [];

    // ⑤⑥⑦ APRÈS le fait. Ce qui rate ici est signalé, jamais avalé —
    //     et ne défait jamais l'écriture qui vient d'aboutir.
    const fehlerNachher = [];
    try {
      const eintraege = (await wert(d.verlauf, ctx, ergebnis, auswirkungen)) || [];
      for (const e of [].concat(eintraege).filter(Boolean)) await verlaufDienst.schreibe(e);
    } catch (e) { fehlerNachher.push({ schritt: "verlauf", text: String(e && e.message || e) }); }

    try {
      const meldungen = (await wert(d.meldungen, ctx, ergebnis, auswirkungen)) || [];
      for (const m of [].concat(meldungen).filter(Boolean)) {
        // une entrée peut être un envoi ou un RETRAIT : « le fait est réglé »
        if (m.zurueckziehen) await meldungsDienst.zurueckziehen(m.zurueckziehen);
        else await meldungsDienst.sende(m);
      }
    } catch (e) { fehlerNachher.push({ schritt: "meldungen", text: String(e && e.message || e) }); }

    let invalidiert = [];
    try {
      invalidiert = invalidierungsDienst.invalidiere(
        (await wert(d.invalidieren, ctx, ergebnis)) || []);
    } catch (e) { fehlerNachher.push({ schritt: "invalidieren", text: String(e && e.message || e) }); }

    return { ergebnis, auswirkungen, invalidiert, fehlerNachher };
  };
}

// ------------------------------------------------------------
//  LAUF 4 · ma-erreichbarkeit · D6 (06.11.2026) — LE REFUS SE JOURNALISE.
//  Un refus ne se disait qu'en toast : personne ne savait que des Mitarbeiter
//  butaient sur un geste. Une commande peut déclarer `ablehnung(ctx, schritt,
//  text)` (facultatif, hors SCHRITTE) qui rend l'entrée de Verlauf du refus,
//  aux étapes rechte, pruefen ET schreiben ; c'est elle qui choisit sa charge
//  utile (l'acteur, lui, est posé par le journal comme pour toute entrée).
//  Best-effort : une trace qui échoue ne change jamais le refus.
// ------------------------------------------------------------
async function ablehnungProtokollieren(d, ctx, schritt, text) {
  if (typeof d.ablehnung !== "function") return;
  try {
    const eintrag = await d.ablehnung(ctx, schritt, text);
    if (eintrag) await verlaufDienst.schreibe(eintrag);
  } catch (e) { console.warn("[befehl] refus non journalisé", ctx && ctx.befehl, e); }
}

/** Remise à zéro du registre — pour les bancs, qui rechargent les modules. */
export function _registerLeeren() { REGISTER.clear(); }
