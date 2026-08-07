// ============================================================
//  Repository CLÔTURE DU MOIS — P8
//
//  Un mois clôturé porte sa PHOTO. Rouvrir n'efface pas la photo : elle
//  devient la trace de ce qu'on avait arrêté, et l'écart avec aujourd'hui
//  reste montrable. Effacer la photo à la réouverture rendrait la clôture
//  inutile — il suffirait de rouvrir pour faire disparaître le passé.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { queryClient } from "../../data/queryClient.js";
import { abschlussFehler } from "./logic.js";
import { darfSchreiben } from "../../lib/roles.js";

// AUDIT G17 — L ECRAN CACHE LE BOUTON, LE DEPOT NE VERIFIAIT RIEN.
// Fermer un mois fige la photo de la paie : trois profils seulement en ont
// le droit (master, chefin, lohn), et l ecran masque correctement le bouton
// pour les autres. Mais schliessen() acceptait n importe quel akteur : la
// garde vivait dans le composant, pas dans le geste. Le module Kraftstoff
// avait deja tranche autrement pour un acte moins lourd (le Belegverlust
// prend une rolle et refuse). On aligne, sans casser personne : la rolle est
// FACULTATIVE, et seul un appelant qui la fournit se fait juger.
const rolleFehler = (rolle) => (rolle && !darfSchreiben("abschluss", rolle)
  ? "Nur Geschaeftsfuehrung, Lohnbuchhaltung und Administrator schliessen einen Monat" : null);

export const ABSCHLUSS_KEY = "state:monatsabschluss";

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "ab-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const kv = {
  async list() { return sGet(ABSCHLUSS_KEY, {}); },

  async fuerMonat(monat) {
    const S = await sGet(ABSCHLUSS_KEY, {});
    return (S || {})[monat] || null;
  },

  /** FERMER le mois. `erzwungen` : on ferme malgré des points ouverts — c'est
   *  permis (la vie ne s'arrête pas), mais c'est ÉCRIT. */
  async schliessen({ monat, schnappschuss, akteur, erzwungen = false, notiz, rolle = null }) {
    const rf = rolleFehler(rolle);
    if (rf) throw new Error(rf);
    const fehler = abschlussFehler({ monat });
    if (fehler) throw new Error(fehler);
    const S = await sGet(ABSCHLUSS_KEY, {});
    const alt = (S || {})[monat];
    if (alt && alt.status === "geschlossen") throw new Error("Monat ist bereits geschlossen");
    const jetzt = new Date().toISOString();
    const neu = {
      // CORRECTION 08.08 (500 scénarios, famille 08) : l'enregistrement était
      // reconstruit À NEUF, seul le `verlauf` était repris. Un mois rouvert
      // puis refermé perdait donc EN SILENCE qui l'avait rouvert et pourquoi —
      // et l'écran, qui lit `wiedergeoeffnetGrund`, n'avait plus rien à
      // montrer. Ce qui a eu lieu ne cesse pas d'avoir eu lieu parce qu'on
      // referme : on part de l'ancien, et on n'écrase que ce que CETTE
      // clôture redéfinit vraiment.
      ...(alt || {}),
      monat, status: "geschlossen",
      schnappschuss: schnappschuss || null,
      erzwungen: !!erzwungen,
      notiz: notiz || null,
      geschlossenVon: akteur || null, geschlossenAm: jetzt,
      // Historique des ouvertures/fermetures : qui a touché à quoi, et quand.
      verlauf: [...((alt && alt.verlauf) || []),
        { id: uid(), aktion: "geschlossen", akteur: akteur || null, ts: jetzt, erzwungen: !!erzwungen }],
      ...herkunftFelder(akteur, jetzt),
    };
    await sSet(ABSCHLUSS_KEY, { ...(S || {}), [monat]: neu });
    try { queryClient.invalidateQueries({ queryKey: ["abschluss"] }); } catch { /* hors React */ }
    return neu;
  },

  /** ROUVRIR — jamais en silence : un motif est exigé. Rouvrir un mois
   *  clôturé, c'est toucher à des chiffres sur lesquels quelqu'un s'est déjà
   *  appuyé (une paie versée, une facture partie). */
  async oeffnen({ monat, grund, akteur, rolle = null }) {
    const rf = rolleFehler(rolle);
    if (rf) throw new Error(rf);
    const S = await sGet(ABSCHLUSS_KEY, {});
    const alt = (S || {})[monat];
    if (!alt || alt.status !== "geschlossen") throw new Error("Monat ist nicht geschlossen");
    if (!grund || !String(grund).trim()) throw new Error("Grund ist Pflicht");
    const jetzt = new Date().toISOString();
    const neu = {
      ...alt, status: "offen",
      // La photo RESTE : c'est elle qui permet de montrer l'écart ensuite.
      wiedergeoeffnetVon: akteur || null, wiedergeoeffnetAm: jetzt,
      wiedergeoeffnetGrund: String(grund).trim(),
      verlauf: [...(alt.verlauf || []),
        { id: uid(), aktion: "geoeffnet", akteur: akteur || null, ts: jetzt, grund: String(grund).trim() }],
    };
    await sSet(ABSCHLUSS_KEY, { ...(S || {}), [monat]: neu });
    try { queryClient.invalidateQueries({ queryKey: ["abschluss"] }); } catch { /* hors React */ }
    return neu;
  },

  /** Le mois est-il verrouillé ? Une seule question, posée partout où l'on
   *  s'apprête à modifier quelque chose de daté. */
  async istGeschlossen(monat) {
    const a = await kv.fuerMonat(monat);
    return !!(a && a.status === "geschlossen");
  },
};

export const abschlussRepository = seriellesRepository(ABSCHLUSS_KEY, kv,
  { nurLesen: ["list", "fuerMonat", "istGeschlossen"] });
