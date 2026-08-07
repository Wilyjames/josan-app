// ============================================================
//  Repository Antraege (sonstige) — Tausch/Vorschuss + check-ins. Backend
//  'kv' sur state:sonstige_antraege (mode démo = même code que la prod).
//  Le check-in alimente la note : à chaque pointage on écrit l'écart au
//  début de Schicht comme composante PÜNKTLICHKEIT (module notation) —
//  dépendance à sens unique antraege → notation (pas de cycle).
// ============================================================
import { sGet, sSet, DEMO, seriellesRepository } from "../../lib/storage.js";
import { notificationsRepository } from "../notifications/repository.js";
import { queryClient } from "../../data/queryClient.js";
import { clean } from "../../lib/format.js";
import { antragFehler, puenktlichkeit, abzugFaelligkeit } from "./logic.js";
// §7 — les quatre interdits du Vorschuss, et le chemin autorisé des statuts.
import { vorschussAbzugFehler, antragUebergangFehler, vorschussRest } from "./timeline.js";
import { notationRepository } from "../notation/repository.js";
import { logEreignis } from "../../lib/verlauf.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
/** §7 — les coupes d'UN Vorschuss, y compris celles enregistrées avant que
 *  la liste n'existe (un seul champ `abzugMonat`/`abzugBetrag`). Sans cette
 *  lecture rétrocompatible, un ancien Vorschuss soldé repasserait pour
 *  entièrement dû. */
const abzuegeVon = (x) => {
  if (x && Array.isArray(x.abzuege) && x.abzuege.length) return x.abzuege;
  if (!x || x.status !== "abgezogen") return [];
  return [{ monat: x.abzugMonat || "", betrag: x.abzugBetrag != null ? +x.abzugBetrag : (+x.betrag || 0),
    am: x.abgezogenAm || null, von: x.abgezogenVon || null, grund: x.abzugGrund || null }];
};

/** Trace best-effort (Bloc 2, mission 48) : création/validation/refus d'un
 *  Antrag dans le Verlauf central — sans jamais faire échouer l'action. */
async function spure(e) {
  try { await logEreignis({ domaene: "antraege", ...e }); }
  catch (err) { console.warn("[antraege] Verlauf", err); }
}

/** Notification best-effort : une cloche muette ne fait jamais échouer
 *  l'action métier (miroir des benachrichtige_* serveur). */
async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[antraege] notification", e); }
}

export const SONSTIGE_KEY = "state:sonstige_antraege";

export function sonstigeBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "sa-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const LEER = { antraege: [], checkins: [] };
const norm = (s) => ({ ...LEER, ...(s || {}) });
const jetzt = () => new Date().toISOString();

const kv = {
  async uebersicht() {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    return { antraege: S.antraege, checkins: S.checkins };
  },

  // ---------- Anträge ----------
  /** Côté MA : déposer un Antrag (status beantragt). */
  async antragStellen(a) {
    const fehler = antragFehler(a);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const neu = {
      id: a.id || uid(), mitarbeiterId: a.mitarbeiterId || null,
      name: clean(a.name) || null, typ: a.typ,
      betrag: a.typ === "vorschuss" ? +a.betrag : null,
      schichtRef: a.schichtRef || null, zielMitarbeiterId: a.zielMitarbeiterId || null,
      grund: clean(a.grund) || null, status: "beantragt",
      dateiId: a.dateiId || null, fname: a.fname || null,
      bearbeitetVon: null, bearbeitungNotiz: null,
      createdAt: jetzt(), updatedAt: jetzt(),
    };
    await sSet(SONSTIGE_KEY, { ...S, antraege: [...S.antraege, neu] });
    await spure({ aktion: "antrag_gestellt", akteur: neu.name, rolle: "mitarbeiter",
      nachher: "beantragt", ref: { antragId: neu.id, typ: neu.typ },
      grund: neu.grund, dateien: neu.dateiId ? [neu.dateiId] : null });
    // AUDIT 24.07 : un Antrag déposé n'alertait PERSONNE — il attendait qu'un
    // profil ouvre l'écran par hasard. Un Vorschuss ou un Tausch non traité
    // bloque le Mitarbeiter sans que personne ne le sache.
    const meldung = {
      typ: "antrag_neu", prioritaet: "wichtig",
      titel: neu.typ === "vorschuss" ? "Neuer Vorschuss-Antrag" : "Neuer Schichttausch-Antrag",
      text: `${neu.name || "Mitarbeiter"}`
        + (neu.typ === "vorschuss" && neu.betrag != null ? ` — ${neu.betrag} €` : "")
        + (neu.grund ? ` · ${neu.grund}` : ""),
      ziel: { view: "antr" },
    };
    await melde({ ...meldung, an: "dispo:verwaltung", id: "antrag:" + neu.id });
    // n°114 : le Vorschuss retombe AUSSI chez le Lohn — il doit le considérer.
    if (neu.typ === "vorschuss")
      await melde({ ...meldung, an: "dispo:lohn", id: "antrag:" + neu.id + ":lohn" });
    return neu;
  },

  /** Côté Dispo : traiter (genehmigt/abgelehnt + documentation). */
  async antragBearbeiten({ id, status, notiz, bearbeitetVon, darfEntscheiden = true }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    // §7 — le chemin autorisé est tenu ICI aussi : l'écran peut se tromper
    // de bouton, le magasin ne doit pas suivre. « Rückfrage » exige une
    // question écrite — sinon le demandeur reçoit une attente sans objet.
    const wegFehler = antragUebergangFehler(a.status, status, { darfEntscheiden });
    if (wegFehler) throw new Error(wegFehler);
    if (status === "rueckfrage" && !clean(notiz))
      throw new Error("Eine Rückfrage braucht eine Frage — bitte die Notiz ausfüllen");
    const jetztIso = jetzt();
    const neu = { ...a, status, bearbeitungNotiz: clean(notiz) || null,
      bearbeitetVon: bearbeitetVon || null, updatedAt: jetztIso };
    // n°115 : un Vorschuss accordé porte AUSSITÔT sa date de coupe — le 15
    // de ce mois s'il est accordé jusqu'au 15, sinon le 15 du mois suivant.
    if (a.typ === "vorschuss" && status === "genehmigt") {
      neu.entschiedenAm = jetztIso;
      neu.abzugFaellig = abzugFaelligkeit(jetztIso);
    }
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "antrag_" + status, akteur: bearbeitetVon || null,
      vorher: a.status, nachher: status, grund: neu.bearbeitungNotiz,
      ref: { antragId: id, typ: a.typ, name: a.name } });
    // AUDIT 24.07 : la décision restait dans la liste. Le demandeur devait la
    // chercher lui-même — et un refus sans motif reçu ne lui apprend rien.
    if (neu.mitarbeiterId && (status === "genehmigt" || status === "abgelehnt")) {
      const was = neu.typ === "vorschuss" ? "Vorschuss-Antrag" : "Schichttausch-Antrag";
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "antrag_entschieden",
        prioritaet: status === "abgelehnt" ? "wichtig" : "info",
        id: "antrag-entscheid:" + neu.id,
        titel: `${was} ${status === "genehmigt" ? "genehmigt" : "abgelehnt"}`,
        text: (neu.bearbeitungNotiz ? `Begründung: ${neu.bearbeitungNotiz}.` : "")
          + (neu.bearbeitetVon ? ` (${neu.bearbeitetVon})` : ""),
        ziel: { tab: "antr" } });
    }
    // §7 — une RÜCKFRAGE attend le Mitarbeiter : sans notification, il ne
    // sait pas qu'on lui a posé une question et l'Antrag dort pour rien.
    if (neu.mitarbeiterId && status === "rueckfrage")
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "antrag_rueckfrage", prioritaet: "wichtig",
        id: "antrag-rueckfrage:" + neu.id,
        titel: "Rückfrage zu deinem Antrag",
        text: neu.bearbeitungNotiz || "Bitte melde dich — es fehlt eine Angabe.",
        ziel: { tab: "antr" } });
    // n°114 : un Vorschuss GENEHMIGT re-sonne chez le Lohn — à déduire.
    if (neu.typ === "vorschuss" && status === "genehmigt")
      await melde({ an: "dispo:lohn", typ: "vorschuss_genehmigt", prioritaet: "wichtig",
        id: "antrag-lohn:" + neu.id,
        titel: "Vorschuss genehmigt — vom Lohn abziehen",
        text: `${neu.name || "Mitarbeiter"}${neu.betrag != null ? ` — ${neu.betrag} €` : ""}`
          + (neu.abzugFaellig ? ` · fällig ${neu.abzugFaellig}` : ""),
        ziel: { view: "lohnauto" } });
    return neu;
  },

  /** n°115 : LA COUPE AU SALAIRE DU 15 — le geste du Lohn-Managers.
   *  Seul un Vorschuss GENEHMIGT peut être coupé ; l'acte est tracé et
   *  le Mitarbeiter en est informé (il verra le montant en moins). */
  /**
   * §7 (Konzept Optimierung 08.08) — LES QUATRE INTERDITS DU VORSCHUSS.
   * « JAMAIS : déduction sans approbation, double, mauvaise période,
   * modification silencieuse du montant. » Ils vivent ICI et non dans
   * l'écran : un garde-fou sur l'argent ne doit pas pouvoir être
   * contourné en appelant le repository autrement.
   */
  async vorschussAbziehen({ id, abgezogenVon, monat = null, betrag = null,
    aenderungsGrund = "" }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    const jetztIso = jetzt();
    const faellig = a.abzugFaellig || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt);
    // Le mois de paie visé : celui demandé, sinon l'échéance de ce Vorschuss.
    const lohnMonat = String(monat || faellig || jetztIso).slice(0, 7);
    // L'historique des coupes déjà faites — c'est lui qui interdit la seconde
    // DANS LE MÊME MOIS, et qui dit ce qu'il reste à prendre.
    const schonAbgezogen = S.antraege
      .filter((x) => x && x.typ === "vorschuss")
      .flatMap((x) => abzuegeVon(x)
        .map((z) => ({ antragId: x.id, monat: z.monat || "", betrag: +z.betrag || 0 })));
    const verboten = vorschussAbzugFehler({ antrag: { ...a, abzugFaellig: faellig },
      monat: lohnMonat, schonAbgezogen, betragJetzt: betrag, aenderungsGrund });
    if (verboten) throw new Error(verboten);
    // Le montant réellement coupé : celui demandé s'il a été justifié, sinon
    // TOUT CE QUI RESTE. Jamais une valeur silencieuse.
    const vorher = vorschussRest(a, schonAbgezogen);
    const abzugBetrag = betrag == null ? vorher.rest : R2(+betrag || 0);
    // §7 — UNE COUPE PARTIELLE NE SOLDE PAS L'ENGAGEMENT. Le statut passait
    // à « abgezogen » dès la première tranche : les 200 € encore dus
    // disparaissaient de l'écran, et la règle « jamais deux fois » interdisait
    // ensuite de les reprendre. L'argent restait chez le Mitarbeiter et
    // personne ne le voyait plus.
    const abzuege = [...abzuegeVon(a), { monat: lohnMonat, betrag: abzugBetrag,
      am: jetztIso, von: abgezogenVon || null, grund: clean(aenderungsGrund) || null }];
    const nachher = vorschussRest(a, abzuege.map((z) => ({ antragId: a.id, betrag: z.betrag })));
    const neu = { ...a, abzuege, status: nachher.vollstaendig ? "abgezogen" : "genehmigt",
      abgezogenAm: jetztIso,
      abgezogenVon: abgezogenVon || null, abzugMonat: lohnMonat,
      abzugBetrag, abzugGrund: clean(aenderungsGrund) || null,
      abzugFaellig: faellig, updatedAt: jetztIso };
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "vorschuss_abgezogen", akteur: abgezogenVon || null,
      vorher: "genehmigt", nachher: "abgezogen",
      grund: `Vom Lohn abgezogen (Gehalt ${neu.abzugMonat}-15)`
        + (clean(aenderungsGrund) ? ` — ${clean(aenderungsGrund)}` : ""),
      ref: { antragId: id, typ: "vorschuss", name: a.name,
        betrag: a.betrag, abgezogen: abzugBetrag } });
    if (neu.mitarbeiterId)
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "vorschuss_abgezogen", prioritaet: "info",
        id: "vorschuss-abzug:" + neu.id,
        titel: "Vorschuss vom Lohn abgezogen",
        text: `${abzugBetrag} € wurde mit dem Gehalt am 15. verrechnet.`
          // ce qu'il RESTE se dit au Mitarbeiter : c'est son argent.
          + (nachher.vollstaendig ? "" : ` Offen bleiben ${nachher.rest} € von ${nachher.soll} €.`),
        ziel: { tab: "antr" } });
    // §11.1 — LE FAIT EST RÉGLÉ : la cloche « Vorschuss genehmigt — vom
    // Lohn abziehen » n'a plus d'objet. Elle se retire, elle n'attend pas
    // qu'on la lise. Tant qu'il reste quelque chose à couper, elle RESTE :
    // le fait n'est pas réglé.
    if (nachher.vollstaendig) {
      try { await notificationsRepository.zurueckziehen("antrag-lohn:" + neu.id); }
      catch (e) { console.warn("[antraege] Meldung zurückziehen", e); }
    }
    return neu;
  },

  async antragLoeschen(id) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const alt = S.antraege.find((x) => x.id === id);
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.filter((x) => x.id !== id) });
    // Suppression tracée — l'entrée du Verlauf survit à l'Antrag (Bloc 2 :
    // « Conserve les historiques, même lorsque l'élément n'est plus actif »).
    if (alt) await spure({ aktion: "antrag_geloescht", vorher: alt.status, nachher: "geloescht",
      ref: { antragId: id, typ: alt.typ, name: alt.name } });
    return { id };
  },

  // ---------- Check-ins ----------
  /** MA « ich bin vor Ort » : am = maintenant (jamais antidaté, comme le
   *  serveur) ; l'écart au début planifié alimente la note (Pünktlichkeit). */
  async checkinBuchen({ zuweisungRef, mitarbeiterId, startIso, baustelle }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const am = jetzt();                                    // horodaté serveur-like
    const p = startIso ? puenktlichkeit(am, startIso) : { minuten: 0, stufe: "puenktlich" };
    const neu = {
      id: uid(), zuweisungRef: zuweisungRef || null, mitarbeiterId: mitarbeiterId || null,
      am, startIso: startIso || null, baustelle: clean(baustelle) || null,
      minuten: p.minuten, stufe: p.stufe,
    };
    await sSet(SONSTIGE_KEY, { ...S, checkins: [...S.checkins, neu] });
    // Alimente la composante Pünktlichkeit de la note objective (best-effort).
    if (mitarbeiterId) {
      try {
        await notationRepository.puenktlichkeitBuchen({
          mitarbeiterId, minutenVerspaetung: p.minuten, refId: neu.id,
        });
      } catch (e) { console.warn("[antraege] puenktlichkeit", e); }
    }
    return neu;
  },
};

const _sonstigeAntraegeRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },
  async antragStellen(a) { return kv.antragStellen(a); },
  async antragBearbeiten(a) { return kv.antragBearbeiten(a); },
  async antragLoeschen(id) { return kv.antragLoeschen(id); },
  async checkinBuchen(a) { return kv.checkinBuchen(a); },
  // AUDIT 06.08 (JOSAN-P0-003) — cette ligne MANQUAIT. `kv.vorschussAbziehen`
  // existait, mais la délégation ne la reprenait pas : `seriellesRepository`
  // ne réexpose que les clés de CET objet, donc le bouton « am 15. abgezogen »
  // levait `is not a function` à chaque clic. La coupe du n°115 était
  // inapplicable — le Vorschuss restait « à déduire » tous les mois.
  async vorschussAbziehen(a) { return kv.vorschussAbziehen(a); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const sonstigeAntraegeRepository = seriellesRepository(SONSTIGE_KEY, _sonstigeAntraegeRepositoryRoh, { nurLesen: ["uebersicht"] });

// ============================================================
//  Seed DÉMO — 1 Tausch (→ Einsatzleiter) + 1 Vorschuss (→ Lohn/GF), tous
//  deux « beantragt », plus des check-ins (un pünktlich, un verspätet) qui
//  ont déjà alimenté la note (voir seedeDemoNotation pour la Pünktlichkeit).
// ============================================================
export function seedeDemoSonstigeAntraege(mitarbeiter = [], week = null) {
  const j = jetzt();
  const vor = (t) => new Date(Date.now() - t * 86400000).toISOString();
  const id = (n) => (mitarbeiter[n] && mitarbeiter[n].id) || null;
  const nm = (n) => (mitarbeiter[n] && mitarbeiter[n].name) || null;
  const franck = id(2) || "franck-nami";
  const bertan = id(4) || "bertan-bogazkaya";
  const teddy = id(1) || "teddy-noumsi";

  const antraege = [
    { id: "sa-tausch-demo", mitarbeiterId: franck, name: nm(2) || "Franck Nami",
      typ: "tausch", betrag: null, schichtRef: null, zielMitarbeiterId: bertan,
      grund: "Familientermin — Tausch mit Bertan gewünscht", status: "beantragt",
      bearbeitetVon: null, bearbeitungNotiz: null, createdAt: vor(1), updatedAt: vor(1) },
    { id: "sa-vorschuss-demo", mitarbeiterId: bertan, name: nm(4) || "Bertan Bogazkaya",
      typ: "vorschuss", betrag: 300, schichtRef: null, zielMitarbeiterId: null,
      grund: "Vorschuss auf den nächsten Lohn", status: "beantragt",
      bearbeitetVon: null, bearbeitungNotiz: null, createdAt: vor(2), updatedAt: vor(2) },
  ];

  // Check-ins de démo (documentation) — la Pünktlichkeit est déjà reflétée
  // dans les événements de note seedés par seedeDemoNotation.
  const checkins = [
    { id: "ci-1", zuweisungRef: "demo-z1", mitarbeiterId: id(0) || "daniel-hebinger",
      am: j, startIso: j, baustelle: "100 SI", minuten: -4, stufe: "puenktlich" },
    { id: "ci-2", zuweisungRef: "demo-z2", mitarbeiterId: teddy,
      am: j, startIso: j, baustelle: "300 SAS", minuten: 18, stufe: "spaet" },
  ];

  sSet(SONSTIGE_KEY, { antraege, checkins });
  void week;
  try { queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] }); } catch { /* hors React */ }
}
