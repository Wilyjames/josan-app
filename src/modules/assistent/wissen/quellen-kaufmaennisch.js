// ============================================================
//  JOSAN VOLL (Z1, 13.12.2026) — groupe « kaufmaennisch » : ce que l'hôte lit pour Josan, en lecture seule.
//  Chaque entrée : nom → async (ctx) => données. ctx = { drole, kontoId, person, kontext }.
//  Le résultat entre dans welt.wissen[nom] ; une erreur → null (« nicht gelesen »), jamais une exception.
//
//  Règles tenues ici :
//   · seules les lectures DÉJÀ offertes par les repositories des modules (aucune RPC neuve, aucune écriture) ;
//   · un profil sans la vue du domaine ne lit rien (`undefined`) ;
//   · rien de ce que welt.file ou welt.data portent déjà n'est relu (LN, Postfach, Pflichten, QM, Kennzahlen,
//     Rechnungen se lisent dans la file et le plan) ;
//   · on AMINCIT avant de rendre : aucun montant (Schnappschuss du Monatsabschluss, Beträge des Nachträge
//     restent dans le module), aucun nom de personne pour la Notation, rien du Lohn dans le Verlauf.
//   · les modules sont importés à la demande : rien n'est chargé tant que l'assistant ne lit pas.
// ============================================================
import { ansichtenVon } from "../../../lib/roles.js";

const istListe = Array.isArray;
function darf(ctx, views) {
  let menu = [];
  try { menu = ansichtenVon(ctx && ctx.drole) || []; } catch { menu = []; }
  return views.some((v) => menu.includes(v));
}
/** Un chargeur qui ne lève jamais : `undefined` sans la vue, `null` sur échec. */
const lesen = (views, fn) => async (ctx) => {
  if (!darf(ctx, views)) return undefined;
  try { const r = await fn(ctx); return r === undefined ? null : r; } catch { return null; }
};
const tag = (d = new Date()) => d.toISOString().slice(0, 10);

/** Les personnes qu'une ligne du Verlauf touche : seulement les champs qui nomment quelqu'un. */
const PERSON_FELD = /^(?:person|personen|mitarbeiter|mitarbeitername|mitarbeiterid|maid|maname|gemeldet|empfaenger|name|an)$/iu;
function personenIn(e) {
  const raus = new Set(); const lauf = (x, k, tief) => { if (raus.size >= 12 || tief > 4 || x == null) return; if (typeof x === "string") { if (PERSON_FELD.test(k) && x.length <= 80) raus.add(x.replace(/^ma:/u, "")); return; } if (Array.isArray(x)) { x.slice(0, 30).forEach((y) => lauf(y, k, tief + 1)); return; } if (typeof x === "object") for (const [n, y] of Object.entries(x)) lauf(y, n, tief + 1); };
  lauf({ ref: e.ref, details: e.details }, "", 0); return [...raus];
}

export const QUELLEN = {
  /** Projekte et Nachträge, tels que le module les range. Les champs d'argent ne sont pas lus par Josan. */
  kfProjekte: lesen(["projekte"], async () => {
    const { projekteRepository } = await import("../../projekte/repository.js");
    const [projekte, nachtraege] = await Promise.all([projekteRepository.liste(), projekteRepository.nachtraege()]);
    return {
      projekte: istListe(projekte) ? projekte.filter(Boolean).map((p) => ({ id: p.id, titel: p.titel, pnr: p.pnr, kunde: p.kunde,
        anrs: p.anrs, shareId: p.shareId, sap: p.sap, zeitraum: p.zeitraum })) : null,
      nachtraege: istListe(nachtraege) ? nachtraege : null,
    };
  }),

  /** L'index des dossiers de Projektierung (sans le contenu). */
  kfProjektierung: lesen(["projekte"], async () => {
    const { projektierungRepository } = await import("../../projektierung/repository.js");
    const r = await projektierungRepository.auflisten();
    return r && istListe(r.eintraege) ? r.eintraege : null;
  }),

  /** Les Anforderungen à des Mitarbeiter (la lecture du panneau Dispo). */
  kfAnforderungen: lesen(["showroom"], async () => {
    const { anforderungenRepository } = await import("../../anforderungen/anforderungen.js");
    const r = await anforderungenRepository.lesen();
    return r && typeof r === "object" ? r : null;
  }),

  /** Les constats du LN-Prüfscore déjà publiés dans l'état du Zwilling (mémoire de l'appareil, aucun appel). */
  kfLnPruefscore: lesen(["ln"], async () => {
    const { zustandStand } = await import("../../zwillingZustand/zustand.js");
    const s = zustandStand();
    if (!s || !istListe(s.fakten)) return null;
    return s.fakten.filter((f) => f && f.regel === "ln_pruefscore").map((f) => ({
      titel: String(f.titel || "LN prüfen"), anzahl: Number((f.daten && f.daten.anzahl) || 0), stufe: String((f.daten && f.daten.stand) || ""),
    }));
  }),

  /** Le statut de chaque mois — la photo chiffrée (Schnappschuss) n'est JAMAIS recopiée. */
  kfAbschluss: lesen(["lohnmonat"], async () => {
    const { abschlussRepository } = await import("../../abschluss/repository.js");
    const alle = await abschlussRepository.list();
    if (!alle || typeof alle !== "object") return null;
    const aus = {};
    for (const [m, a] of Object.entries(alle)) {
      if (!a || typeof a !== "object") continue;
      aus[m] = { status: a.status || "offen", geschlossenAm: a.geschlossenAm || null, erzwungen: !!a.erzwungen };
    }
    return aus;
  }),

  /** Notation : seulement ce qui reste à trancher, sans nom ni valeur de note. */
  kfNotation: lesen(["notation"], async () => {
    const { notationRepository } = await import("../../notation/repository.js");
    const { offeneVorschlaege, offeneStellungnahmen, offeneSchuldfragen } = await import("../../notation/logic.js");
    const u = await notationRepository.uebersicht();
    if (!u || typeof u !== "object") return null;
    return {
      vorschlaege: offeneVorschlaege(u.notenVorschlaege || []).map((v) => ({ quelle: v.quelle || "", createdAt: v.createdAt || "" })),
      stellungnahmen: offeneStellungnahmen(u.stellungnahmen || []).map((s) => ({ baustelle: s.baustelle || "", createdAt: s.createdAt || "" })),
      schuldfragen: offeneSchuldfragen(u.stellungnahmen || [], u.bewertungEreignisse || []).length,
    };
  }),

  /** Les Audit-Proben rangées (Radar de la Lage) — seulement sous son interrupteur et son droit. */
  kfAuditProbe: lesen(["auditmappe", "projekte"], async (ctx) => {
    const { radarAn, radarRecht, radarLageLesen } = await import("../../smart/radarRepository.js");
    if (!radarAn() || !radarRecht(ctx && ctx.drole)) return { aus: true };
    const l = await radarLageLesen();
    return istListe(l) ? l : null;
  }),

  /** Les sept derniers jours du Verlauf (`zu` : noms et ids des personnes touchées, rien d'autre), amincis (ni valeurs, ni détails), sans le Lohn. */
  kfVerlauf: lesen(["verlauf"], async () => {
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    const bis = new Date(); const von = new Date(bis.getTime() - 7 * 86400000);
    const l = await verlaufListe(null, { von: tag(von), bis: tag(bis) });
    if (!istListe(l)) return null;
    return l.filter((e) => e && e.domaene !== "lohn").slice(0, 200)
      .map((e) => ({ ts: e.ts || "", domaene: e.domaene || "", aktion: e.aktion || "", akteur: typeof e.akteur === "string" ? e.akteur : "", zu: personenIn(e) }));
  }),
};
