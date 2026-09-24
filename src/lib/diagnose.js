// ============================================================
//  DIAGNOSE — Konzept Optimierung 08.08 §13.2, logique PURE.
//
//  « Contrôles automatiques : références orphelines, doublons, coûts sans
//    Zuordnung, notifications sans destinataire, Schichten
//    contradictoires, actions sans Verlauf, données Demo dans Prod,
//    erreurs de synchro, clés invalides, legacy non migré, incohérences
//    de rôles. »
//
//  24.09.2026 — UN DOUZIÈME S'AJOUTE, décidé par Wilfrid : la MARQUE DE
//  DIVERGENCE. Le concept du 08.08 n'en parlait pas, parce qu'elle n'existait
//  pas encore ; depuis le 12.09 la maison la pose, et jusqu'à ce jour rien ne
//  la montrait. Elle ne se répare pas, elle se SIGNE.
//
//  Et la ligne de partage qui compte : la réparation TECHNIQUE peut se
//  faire toute seule (recalculer, réindexer, reconstruire) ; toute
//  correction MÉTIER attend un responsable. Un outil qui « répare » une
//  heure de travail ou un euro tout seul ne répare rien : il efface la
//  trace d'un problème que quelqu'un devait voir.
// ============================================================
import { clean, euro } from "../lib/format.js";

const norm = (s) => clean(s).toLowerCase();

export const BEFUND_SCHWERE = ["hinweis", "warnung", "fehler"];
export const REPARATUR_ART = ["technisch", "fachlich", "keine"];

const befund = (pruefung, schwere, text, { art = "keine", betroffen = [], aktion = "" } = {}) =>
  ({ pruefung, schwere, text, reparatur: art, aktion, betroffen,
    anzahl: betroffen.length || undefined });

/**
 * §13.2 — les DOUZE contrôles : les onze du concept du 08.08, plus la marque
 * de divergence (⑫), décidée par Wilfrid le 24.09.2026 parce que la maison la
 * posait sans que rien ne la montre. Chacun reçoit ce qu'il lui faut ; ce qui
 * n'est pas fourni n'est pas contrôlé, et se DIT (« nicht geprüft »)
 * plutôt que de passer pour vert.
 *
 *  daten : {
 *    referenzen: [{ von, feld, zielTyp, zielId }], vorhandeneIds: { typ: [id] },
 *    schluesselListe: [string], erlaubtePrefixe: [string],
 *    kosten: [{ id, betragCt, baustelle }],
 *    meldungen: [{ id, an }], gueltigeZiele: [string],
 *    schichten: [{ maName, datum, von, bis, baustelle }],
 *    aktionen: [{ id, typ, hatVerlauf }],
 *    demoSpuren: [{ schluessel }], istProd: bool,
 *    legacySchluessel: [string],
 *    rollen: [{ konto, rollen: [], erlaubteRollen: [] }],
 *    syncFehler: [{ schluessel, grund }],
 *    divergenz: { offen, anzahl, seit, geste, wer, grund },
 *  }
 */
export function diagnose(daten = {}) {
  const d = daten || {};
  const out = [];
  const nichtGeprueft = [];
  const wenn = (name, wert, fn) => {
    if (wert == null) { nichtGeprueft.push(name); return; }
    fn();
  };

  // ① références orphelines — technique : on peut réindexer
  wenn("Referenzen", d.referenzen, () => {
    const vorhanden = d.vorhandeneIds || {};
    const kaputt = d.referenzen.filter((r) => r && r.zielId
      && !(vorhanden[r.zielTyp] || []).includes(r.zielId));
    out.push(kaputt.length
      ? befund("referenzen", "fehler", `${kaputt.length} Verweis(e) zeigen ins Leere`,
        { art: "technisch", betroffen: kaputt.map((r) => `${r.von}.${r.feld} → ${r.zielTyp}:${r.zielId}`),
          aktion: "Index neu aufbauen" })
      : befund("referenzen", "hinweis", "alle Verweise gültig"));
  });

  // ② doublons — MÉTIER : deux Schichten identiques peuvent être voulues
  wenn("Schichten", d.schichten, () => {
    const gesehen = new Map();
    const doppelt = [];
    for (const s of d.schichten) {
      if (!s) continue;
      const k = `${norm(s.maName)}|${String(s.datum || "").slice(0, 10)}|${norm(s.baustelle)}|${clean(s.von)}`;
      if (gesehen.has(k)) doppelt.push(k); else gesehen.set(k, s);
    }
    // ③ contradictions : le même homme, deux endroits, la même heure
    const jeTag = new Map();
    const kollision = [];
    for (const s of d.schichten) {
      if (!s || !clean(s.maName) || !s.datum) continue;
      const k = `${norm(s.maName)}|${String(s.datum).slice(0, 10)}`;
      const liste = jeTag.get(k) || [];
      for (const a of liste)
        if (norm(a.baustelle) !== norm(s.baustelle) && ueberschneidet(a, s))
          kollision.push(`${clean(s.maName)} ${String(s.datum).slice(0, 10)}: ${clean(a.baustelle)} / ${clean(s.baustelle)}`);
      liste.push(s); jeTag.set(k, liste);
    }
    out.push(doppelt.length
      ? befund("doppelte_schichten", "warnung", `${doppelt.length} identische Schicht-Einträge`,
        { art: "fachlich", betroffen: doppelt, aktion: "prüfen und einen davon entfernen" })
      : befund("doppelte_schichten", "hinweis", "keine Doppelerfassung"));
    out.push(kollision.length
      ? befund("widerspruechliche_schichten", "fehler",
        `${kollision.length} Person(en) gleichzeitig an zwei Orten`,
        { art: "fachlich", betroffen: kollision, aktion: "Einsatzleiter entscheiden lassen" })
      : befund("widerspruechliche_schichten", "hinweis", "keine Zeitkonflikte"));
  });

  // ④ coûts sans Zuordnung — MÉTIER : personne ne devine à qui c'est
  wenn("Kosten", d.kosten, () => {
    const ohne = d.kosten.filter((k) => k && !clean(k.baustelle));
    const summeCt = ohne.reduce((s, k) => s + (+k.betragCt || 0), 0);
    out.push(ohne.length
      ? befund("kosten_ohne_zuordnung", "fehler",
        `${ohne.length} Kostenposition(en) ohne Baustelle (${euro(Math.round(summeCt / 100))})`,
        { art: "fachlich", betroffen: ohne.map((k) => k.id),
          aktion: "Zuordnung nachtragen — die Statistik ist sonst falsch" })
      : befund("kosten_ohne_zuordnung", "hinweis", "alle Kosten zugeordnet"));
  });

  // ⑤ notifications sans destinataire — technique : elles ne servent à rien
  //
  //  24.09.2026 — CE CONTRÔLE POUVAIT RENDRE UN VERT QUI NE MESURAIT RIEN, et
  //  il l'a fait à l'écran le jour même de son câblage. Il écarte une cloche
  //  si son adresse est vide, OU si la liste des adresses valides est non vide
  //  et ne la contient pas. Quand cette liste MANQUE, l'ensemble est vide, la
  //  seconde condition ne se déclenche jamais, et il ne reste qu'un contrôle
  //  de chaîne vide — mais l'écran, lui, affiche « alle Benachrichtigungen
  //  haben einen Empfänger », c'est-à-dire beaucoup plus que ce qui a été
  //  regardé. Le cas arrive pour de vrai : le collecteur rend `null` pour les
  //  adresses valides dès que les comptes ne sont pas lisibles, et la
  //  plomberie transmettait les cloches quand même.
  //
  //  LA RÈGLE APPARTIENT AU CONTRÔLE, pas à la plomberie : c'est lui qui sait
  //  qu'il a besoin de DEUX entrées, et lui qui doit refuser de juger sans
  //  elles. Un « nicht geprüft » honnête vaut mieux qu'un vert qui n'a rien
  //  mesuré — c'est la règle du §13.2, appliquée à l'endroit où elle coûte.
  wenn("Meldungen", d.meldungen && Array.isArray(d.gueltigeZiele) ? d.meldungen : null, () => {
    const ziele = new Set(d.gueltigeZiele);
    const tot = d.meldungen.filter((m) => m
      && (!clean(m.an) || (ziele.size > 0 && !ziele.has(clean(m.an)))));
    out.push(tot.length
      ? befund("meldungen_ohne_empfaenger", "warnung",
        `${tot.length} Benachrichtigung(en) erreichen niemanden`,
        { art: "technisch", betroffen: tot.map((m) => m.id), aktion: "entfernen" })
      : befund("meldungen_ohne_empfaenger", "hinweis", "alle Benachrichtigungen haben einen Empfänger"));
  });

  // ⑥ actions sans Verlauf — technique : on reconstruit l'entrée manquante
  //
  //  24.09.2026 — CE CONTRÔLE DIT DÉSORMAIS D'OÙ IL TIENT SON VERDICT.
  //  Il ne regarde pas l'entreprise en direct : il lit une MESURE, celle du
  //  Gate Sweep, porte par porte. Une mesure a une date et une origine, et un
  //  écran qui afficherait « jede Aktion steht im Verlauf » sans les dire
  //  ferait passer une photo pour un direct. `aktionenQuelle` est facultatif :
  //  sans lui, la phrase reste celle d'avant, mot pour mot.
  //
  //  24.09.2026 — ORDRE DE WILFRID : « toutes les portes doivent être
  //  mesurées ». Une porte n'est donc plus jamais ÉCARTÉE en silence. Trois
  //  états, et trois seulement : elle trace, elle ne trace pas, ou elle est
  //  DISPENSÉE et la dispense est déclarée avec son motif. Une porte sans
  //  verdict et sans dispense déclarée devient elle-même un constat — c'est
  //  le trou que cet ordre ferme, et il n'était visible nulle part.
  wenn("Aktionen", d.aktionen, () => {
    const woher = clean(d.aktionenQuelle) ? ` (${clean(d.aktionenQuelle)})` : "";
    const ohne = d.aktionen.filter((a) => a && a.hatVerlauf === false);
    const befreit = d.aktionen.filter((a) => a && a.hatVerlauf !== true
      && a.hatVerlauf !== false && clean(a.befreit));
    const ungemessen = d.aktionen.filter((a) => a && a.hatVerlauf !== true
      && a.hatVerlauf !== false && !clean(a.befreit));
    const nachsatz = `${befreit.length ? `, ${befreit.length} erklärt befreit` : ""}${woher}`;
    out.push(ohne.length
      ? befund("aktionen_ohne_verlauf", "warnung",
        `${ohne.length} Vorgang/Vorgänge ohne Verlaufseintrag${nachsatz}`,
        { art: "technisch", betroffen: ohne.map((a) => `${a.typ}:${a.id}`),
          aktion: "Verlauf nachtragen" })
      : befund("aktionen_ohne_verlauf", "hinweis",
        `jede Aktion steht im Verlauf${nachsatz}`));
    // La porte que personne n'a jugée : ni verdict, ni dispense écrite.
    if (ungemessen.length)
      out.push(befund("tore_ohne_messung", "warnung",
        `${ungemessen.length} Tor(e) ohne Messung und ohne erklärte Befreiung${woher}`,
        { art: "technisch", betroffen: ungemessen.map((a) => `${a.typ}:${a.id}`),
          aktion: "messen oder die Befreiung schriftlich begründen" }));
  });

  // ⑦ données Demo en Prod — jamais réparé tout seul : on ne SUPPRIME pas
  wenn("Demo-Spuren", d.demoSpuren, () => {
    const spuren = d.istProd ? d.demoSpuren : [];
    out.push(spuren.length
      ? befund("demo_in_prod", "fehler",
        `${spuren.length} Demo-Datensatz/-sätze in den Echtdaten`,
        { art: "fachlich", betroffen: spuren.map((s) => s.schluessel),
          aktion: "prüfen und bewusst entfernen — nie automatisch löschen" })
      : befund("demo_in_prod", "hinweis", "keine Demo-Spuren in den Echtdaten"));
  });

  // ⑧ erreurs de synchro — technique : on rejoue
  wenn("Sync", d.syncFehler, () => {
    out.push(d.syncFehler.length
      ? befund("sync", "warnung", `${d.syncFehler.length} Synchronisationsfehler`,
        { art: "technisch", betroffen: d.syncFehler.map((s) => `${s.schluessel}: ${s.grund}`),
          aktion: "erneut synchronisieren" })
      : befund("sync", "hinweis", "Synchronisation sauber"));
  });

  // ⑨ clés invalides — technique
  wenn("Schlüssel", d.schluesselListe, () => {
    const prefixe = d.erlaubtePrefixe || [];
    const falsch = prefixe.length
      ? d.schluesselListe.filter((k) => !prefixe.some((p) => String(k).startsWith(p)))
      : [];
    out.push(falsch.length
      ? befund("schluessel", "warnung", `${falsch.length} Schlüssel außerhalb des Schemas`,
        { art: "technisch", betroffen: falsch, aktion: "prüfen und umbenennen" })
      : befund("schluessel", "hinweis", "alle Schlüssel folgen dem Schema"));
  });

  // ⑩ legacy non migré — technique, mais lourd : on signale
  wenn("Legacy", d.legacySchluessel, () => {
    out.push(d.legacySchluessel.length
      ? befund("legacy", "warnung", `${d.legacySchluessel.length} Datensatz/-sätze im Altformat`,
        { art: "technisch", betroffen: d.legacySchluessel, aktion: "migrieren" })
      : befund("legacy", "hinweis", "kein Altformat mehr im Bestand"));
  });

  // ⑪ incohérences de rôles — MÉTIER : un droit ne se donne pas tout seul
  wenn("Rollen", d.rollen, () => {
    const falsch = [];
    for (const r of d.rollen) {
      if (!r) continue;
      const erlaubt = new Set(r.erlaubteRollen || []);
      const zuviel = (r.rollen || []).filter((x) => erlaubt.size > 0 && !erlaubt.has(x));
      if (zuviel.length) falsch.push(`${r.konto}: ${zuviel.join(", ")}`);
      if (!(r.rollen || []).length) falsch.push(`${r.konto}: keine Rolle`);
    }
    out.push(falsch.length
      ? befund("rollen", "fehler", `${falsch.length} Konto/Konten mit unstimmigen Rollen`,
        { art: "fachlich", betroffen: falsch, aktion: "von der Leitung prüfen lassen" })
      : befund("rollen", "hinweis", "Rollen stimmig"));
  });

  // ============================================================
  //  ⑫ LA MARQUE DE DIVERGENCE — la maison la posait, personne ne la voyait.
  //
  //  DÉCIDÉ PAR WILFRID le 24.09.2026. Mesuré le 17.09 par la porte SQL, sur
  //  les DEUX mondes : une marque OUVERTE depuis le 12.09, posée par la
  //  migration elle-même, motif « la sortie d'usine et la restauration
  //  n'atteignent aucune table », jamais levée. La fonction qui la révèle,
  //  `divergenz_offen()`, est ouverte à tout compte connecté — et AUCUN
  //  fichier de `src/` ne l'appelait. La maison écrivait donc un
  //  avertissement que personne ne lisait : la famille du déclencheur
  //  manquant, sur l'avertissement le plus grave qu'elle sache poser.
  //
  //  CE CONTRÔLE NE LÈVE RIEN, et c'est voulu par la conception du serveur :
  //  lever une marque exige un MOTIF signé par un humain, parce que c'est un
  //  humain qui affirme que les deux étages se sont rejoints. Le contrôle
  //  MONTRE, il ne décide pas. D'où `art: "keine"` : ni réparation technique,
  //  ni arbitrage métier, mais une signature.
  //
  //  IL NE COMPTE PAS LES JOURS, et ce n'est pas un oubli. Cette fonction est
  //  PURE ; lui donner l'horloge ferait un banc dont le verdict change avec le
  //  calendrier, ce qui a déjà coûté une suite entière à la maison le 16.09.
  //  La DATE est dite, le lecteur juge de l'ancienneté.
  wenn("Divergenz", d.divergenz, () => {
    const m = d.divergenz;
    if (!m.offen) { out.push(befund("divergenz_offen", "hinweis", "keine offene Divergenz")); return; }
    const seit = clean(m.seit);
    const grund = clean(m.grund);
    const wer = clean(m.wer);
    const wieviele = +m.anzahl > 1 ? `${m.anzahl} offene Divergenzmarken, älteste ` : "Divergenz ";
    out.push(befund("divergenz_offen", "warnung",
      `${wieviele}${seit ? `seit ${seit} ` : ""}offen${grund ? ` — ${grund}` : ""}`,
      { art: "keine",
        betroffen: [`${clean(m.geste) || "manuell"}${wer ? ` · ${wer}` : ""}${seit ? ` · ${seit}` : ""}`],
        aktion: "Ein Mensch hebt sie mit einem Grund auf — sie hebt sich nie von selbst" }));
  });

  const probleme = out.filter((b) => b.schwere !== "hinweis");
  return {
    befunde: out,
    probleme,
    nichtGeprueft,
    // ce qu'on peut lancer sans demander la permission à personne
    technischReparierbar: probleme.filter((b) => b.reparatur === "technisch"),
    brauchtEntscheidung: probleme.filter((b) => b.reparatur === "fachlich"),
    sauber: probleme.length === 0,
    text: probleme.length
      ? `${probleme.length} Befund(e)` + (nichtGeprueft.length
        ? ` — ${nichtGeprueft.length} Prüfung(en) mangels Daten nicht durchgeführt` : "")
      : nichtGeprueft.length
        ? `nichts gefunden — aber ${nichtGeprueft.length} Prüfung(en) konnten nicht laufen`
        : "alles sauber",
  };
}

/** Deux Schichten du même jour se chevauchent-elles ? Sans horaire des
 *  deux côtés, on ne conclut pas : deux Schichten sans heure ne prouvent
 *  aucune contradiction. */
function ueberschneidet(a, b) {
  const min = (t) => {
    const m = String(t || "").match(/(\d{1,2})[:.](\d{2})/);
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const a1 = min(a.von), a2 = min(a.bis), b1 = min(b.von), b2 = min(b.bis);
  if (a1 == null || a2 == null || b1 == null || b2 == null) return false;
  return a1 < b2 && b1 < a2;
}

/**
 * §13.2 — « Réparation sûre pour le technique ; les corrections MÉTIER
 * exigent toujours une validation responsable. » La fonction ne répare
 * rien : elle dit ce qui est lançable maintenant, et ce qui ne l'est pas.
 */
export function reparaturPlan(ergebnis) {
  const e = ergebnis || {};
  return {
    sofort: (e.technischReparierbar || []).map((b) => ({
      pruefung: b.pruefung, aktion: b.aktion, anzahl: b.anzahl || 0 })),
    nurMitFreigabe: (e.brauchtEntscheidung || []).map((b) => ({
      pruefung: b.pruefung, aktion: b.aktion, anzahl: b.anzahl || 0,
      grund: "fachliche Korrektur — braucht eine verantwortliche Freigabe" })),
    text: `${(e.technischReparierbar || []).length} technisch reparierbar, `
      + `${(e.brauchtEntscheidung || []).length} brauchen eine Entscheidung`,
  };
}
