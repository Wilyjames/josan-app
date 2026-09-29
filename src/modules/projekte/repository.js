// ============================================================
//  PROJEKTE & NACHTRÄGE — le repository (n°108).
//  Trois magasins : state:projekte (les Maßnahmen et leur Soll),
//  state:kundenkataloge (prix de vente par Kunde — le défaut de chaque
//  nouveau projet), state:nachtraege (le circuit erfasst → eingereicht →
//  genehmigt/abgelehnt → abgerechnet). Chaque acte entre au Verlauf ;
//  eingereicht/entschieden sonnent la cloche.
// ============================================================
import { sGet, sSet, sSeriell } from "../../lib/storage.js";
import { torWache, mitWache } from "../../lib/torwache.js";
import { uid, clean, euro } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY, KATALOG_KEY, NACHTRAG_STATUS, NACHTRAG_TYP, naechsteNachtragNr } from "./logic.js";
import { AKTEN_KEY } from "../../lib/akte.js";
import { darfSchreiben } from "../../lib/roles.js";
import { nachtragUebergangFehler } from "./nachtrag.js";

export const PROJEKTE_QK = ["projekte"];

// ---------------------------------------------------------------------------
//  29.09.2026 · F1 — LA PORTE DU REGISTRE DES AKTE. `state:akten` ne porte que
//  des entrées (le compteur vit au carnet des documentations, lib/akte.js) ;
//  l'Akte et le panneau de la phase C le LISENT par useQuery (["akten", …]).
//  Ce qui l'écrira passe par ici et par ici seulement : une écriture qui
//  n'invaliderait pas sa racine laisserait l'écran attendre le balayage des
//  15 s (garde interaktion.invalidation-clefs, n°39 : « immédiatement »).
// ---------------------------------------------------------------------------
export const AKTEN_QK = ["akten"];
export const aktenRepository = {
  async list() { return sGet(AKTEN_KEY, null); },
  /** Écrit le registre entier et laisse sa trace au Verlauf (n°158 : aucune
   *  écriture muette) : qui, combien d'entrées avant et après, pourquoi.
   *  Le droit se juge ICI, avant d'écrire (Gate Sweep, WRONG ACTOR) : le
   *  registre des AKTE appartient au domaine `projekte`, et la surcharge de
   *  la Geschäftsführung (Schreibrechte) s'applique comme partout. */
  async setzen(register, { drole = null, schreibRechte = null, akteur = null, grund = "" } = {}) {
    if (!darfSchreiben("projekte", drole, schreibRechte)) {
      throw new Error("Keine Berechtigung: das AKTE-Register schreibt nur, wer projekte schreiben darf (" + String(drole || "ohne Rolle") + ")");
    }
    const alt = await sGet(AKTEN_KEY, null);
    const zaehl = (r) => (r && typeof r === "object" ? Object.keys(r.eintraege || r).length : 0);
    await sSet(AKTEN_KEY, register);
    await logEreignis({ domaene: "projekte", aktion: "akten_register_gesetzt", akteur,
      grund: clean(grund), vorher: String(zaehl(alt)), nachher: String(zaehl(register)) });
    try { queryClient.invalidateQueries({ queryKey: ["akten"] }); } catch { /* hors app */ }
    return register;
  },
};

// n°56 — les destinataires sont EXPORTES pour qu'un test puisse les lire.
// Un Nachtrag eingereicht est une recette EN ATTENTE : elle change la
// prevision du Statistiker (§9.4), qui ne l'apprenait pas. Et un Nachtrag
// devenu abrechenbar concerne d'abord le Projektmanager, qui suit le cycle de
// SON Nachtrag — il n'allait qu'au LN-Management.
export const NACHTRAG_EINGEREICHT_EMPFAENGER = ["chefin", "statistiker"];
export const NACHTRAG_ABRECHENBAR_EMPFAENGER = ["lnb", "projektmanager"];

// La racine s'écrit EN CLAIR : la garde `interaktion.invalidation-clefs` lit la
// première entrée littérale du queryKey, et l'Akte (phase C) lit ["projekte"]
// par useQuery — une constante ici la rendait invisible à la garde (29.09).
const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: ["projekte"] }); } catch { /* hors app */ } };
const melde = (n) => notificationsRepository.sende(n).catch(() => {});

const _projekteRepositoryRoh = {
  // ---------- Projekte ----------
  async liste() { return await sGet(PROJEKTE_KEY, []); },

  async anlegen(felder, akteur) {
    if (!clean(felder && felder.titel) && !clean(felder && felder.pnr))
      throw new Error("Titel oder Projekt-Nr angeben");
    let neu = null;
    let schon = null;
    await sSeriell(PROJEKTE_KEY, async () => {
      const alle = await sGet(PROJEKTE_KEY, []);
      // 23.09.2026 (Gate Sweep ⑦) — LE MÊME PROJET CRÉÉ DEUX FOIS. Le
      // formulaire (ou la proposition tirée du plan) reste ouvert le temps de
      // l'écriture : un second clic posait un second projet identique, avec
      // son propre id — les Nachträge et les Einsätze se rattachaient à l'un
      // ou à l'autre, et le budget se lisait en double. La file (`sSeriell`) fait passer le
      // second clic APRÈS le premier : il relit le magasin et y trouve le
      // projet qu'il allait créer — même titre, même Projekt-Nr, même Kunde.
      // C'est celui-là ; on le rend, sans seconde ligne au Verlauf.
      schon = alle.find((p) => p && (p.titel || "") === clean(felder.titel)
        && (p.pnr || "") === clean(felder.pnr) && (p.kunde || "") === clean(felder.kunde)) || null;
      if (schon) return;
      neu = { id: uid(), titel: clean(felder.titel), kunde: clean(felder.kunde),
        pnr: clean(felder.pnr), shareId: clean(felder.shareId), sap: clean(felder.sap),
        anrs: (felder.anrs || []).map(clean).filter(Boolean),
        zeitraum: { von: felder.von || "", bis: felder.bis || "" },
        budget: { gesamt: +felder.budget || 0 },
        // Le SOLL en détail — tout einstellbar (n°108) : heures par code,
        // prix par code (défaut = catalogue du Kunde), matériel, personnel.
        preise: felder.preise || {}, sollStunden: felder.sollStunden || {},
        sollMaterial: felder.sollMaterial || [], sollPersonal: felder.sollPersonal || "",
        anforderungen: clean(felder.anforderungen), angelegt: new Date().toISOString(), von_wem: akteur };
      await sSet(PROJEKTE_KEY, [...alle, neu]);
    });
    if (schon) return schon;
    await logEreignis({ domaene: "projekte", aktion: "projekt_angelegt", akteur,
      ref: { projektId: neu.id, kunde: neu.kunde, pnr: neu.pnr }, nachher: neu.titel || neu.pnr });
    invalidiere();
    return neu;
  },

  async aendern(id, patch, akteur) {
    await sSeriell(PROJEKTE_KEY, async () => {
      const alle = await sGet(PROJEKTE_KEY, []);
      const i = alle.findIndex((p) => p.id === id);
      if (i < 0) throw new Error("Projekt nicht gefunden");
      alle[i] = { ...alle[i], ...patch, geaendert: new Date().toISOString() };
      await sSet(PROJEKTE_KEY, alle);
    });
    await logEreignis({ domaene: "projekte", aktion: "projekt_geaendert", akteur,
      ref: { projektId: id, felder: Object.keys(patch || {}) } });
    invalidiere();
  },

  /** ============================================================
   *  13.08 · DÉFAUT n°126 — LE PROJET PARTAIT SANS SES AVENANTS.
   *
   *  Mesuré une heure après avoir créé ce bouton (n°123) : les projets
   *  supprimés, `state:nachtraege` gardait N-001, N-002 et N-003, tous
   *  rattachés à un `projektId` qui n'existe plus. **Trois orphelins.**
   *
   *  Et le dialogue les annonçait — « 3 Nachtrag/Nachträge ». Deuxième fois
   *  dans la même journée qu'un dialogue de MA main promet une destruction
   *  qui n'a pas lieu (n°125 pour les Unterkünfte).
   *
   *  POURQUOI ILS PARTENT, alors que les contrats de logement restent : un
   *  Nachtrag n'existe QUE par son projet — c'est un avenant à CE contrat-là,
   *  il ne veut plus rien dire sans lui. Un contrat de location, lui, lie
   *  l'entreprise à un bailleur extérieur et documente des loyers versés : il
   *  survit à l'objet loué. La frontière n'est pas « est-ce un montant ? »
   *  mais « cet objet a-t-il encore un sens seul ? ».
   *
   *  Le montant, lui, ne se perd pas : le Verlauf garde la trace de chaque
   *  avenant accordé, avec sa somme et sa date.
   *
   *  FORME DU MAGASIN : `state:nachtraege` est un TABLEAU NU — vérifié en
   *  production avant d'écrire, précisément parce que le n°125 (b) m'a appris
   *  à ne plus le supposer.
   *  ============================================================ */
  async loeschen(id, akteur, grund) {
    if (!clean(grund)) throw new Error("Grund angeben — die Löschung wird protokolliert");
    let titel = "";
    let schonWeg = false;
    await sSeriell(PROJEKTE_KEY, async () => {
      const alle = await sGet(PROJEKTE_KEY, []);
      const p = alle.find((x) => x.id === id);
      // 23.09.2026 (Gate Sweep ⑦) — LE SECOND CLIC TROUVE LE PROJET DÉJÀ PARTI.
      // Il réécrivait le magasin à l'identique et posait une seconde ligne
      // « projekt_geloescht » dont l'avant n'était plus un titre mais un id
      // brut (`vorher: id`) : le Verlauf racontait deux suppressions, dont une
      // d'un projet que personne ne pouvait plus nommer. Le premier clic a
      // tout fait — projet ET avenants ; le second n'a rien à ajouter.
      if (!p) { schonWeg = true; return; }
      titel = p.titel || p.pnr || id;
      await sSet(PROJEKTE_KEY, alle.filter((x) => x.id !== id));
    });
    if (schonWeg) return;
    let weg = 0;
    await sSeriell(NACHTRAG_KEY, async () => {
      const alle = await sGet(NACHTRAG_KEY, []);
      const bleiben = alle.filter((n) => !n || n.projektId !== id);
      weg = alle.length - bleiben.length;
      if (weg) await sSet(NACHTRAG_KEY, bleiben);
    });
    await logEreignis({ domaene: "projekte", aktion: "projekt_geloescht", akteur,
      grund: clean(grund), ref: { projektId: id }, vorher: titel,
      details: { nachtraege: weg } });
    invalidiere();
  },

  // ---------- Le catalogue de prix PAR KUNDE ----------
  async kataloge() { return await sGet(KATALOG_KEY, {}); },
  async katalogSetzen(kunde, code, preis, akteur) {
    const k = clean(kunde); if (!k) throw new Error("Kunde angeben");
    await sSeriell(KATALOG_KEY, async () => {
      const alle = await sGet(KATALOG_KEY, {});
      const eintrag = { ...(alle[k] || {}) };
      if (preis === "" || preis == null) delete eintrag[code]; else eintrag[code] = +preis;
      await sSet(KATALOG_KEY, { ...alle, [k]: eintrag });
    });
    await logEreignis({ domaene: "projekte", aktion: "katalog_preis", akteur,
      ref: { kunde: k, funktion: code }, nachher: String(preis) });
    invalidiere();
  },

  // ---------- Nachträge : le circuit ----------
  async nachtraege() { return await sGet(NACHTRAG_KEY, []); },

  /** Erfassen — depuis un candidat de la machine OU librement. */
  /** @rueckweg nachtragStatus — un Nachtrag saisi se retire par son statut (storniert). */
  async nachtragErfassen({ projektId, ref = null, typ = "frei", betreff, menge = 0, einheit = "",
    betrag = 0, begruendung = "", dateien = [] }, akteur) {
    if (!projektId) throw new Error("Projekt fehlt");
    if (!clean(betreff)) throw new Error("Betreff angeben");
    let neu = null;
    let schon = null;
    await sSeriell(NACHTRAG_KEY, async () => {
      const alle = await sGet(NACHTRAG_KEY, []);
      // 23.09.2026 (Gate Sweep ⑦) — LE MÊME AVENANT SAISI DEUX FOIS. Un second
      // clic sur « Erfassen » (le candidat de la machine ou le formulaire
      // libre, tous deux ouverts pendant l'écriture) posait N-002 à côté de
      // N-001 : même objet, même montant, et une créance qui partait deux
      // fois vers le circuit — puis vers la facture. La file fait passer le
      // second clic après le premier : il relit et trouve, encore « erfasst »,
      // l'avenant qu'il allait poser. C'est celui-là. Dès qu'il a avancé dans
      // le circuit (Prüfung et au-delà), une nouvelle saisie est un acte neuf.
      schon = alle.find((x) => x && x.projektId === projektId && x.status === "erfasst"
        && (x.ref || null) === (ref || null) && x.typ === typ && x.betreff === clean(betreff)
        && x.betrag === Math.round((+betrag || 0) * 100) / 100 && x.menge === (+menge || 0)) || null;
      if (schon) return;
      neu = { id: uid(), projektId, nr: naechsteNachtragNr(alle, projektId),
        ref, typ, typLabel: NACHTRAG_TYP[typ] || typ, betreff: clean(betreff),
        menge: +menge || 0, einheit, betrag: Math.round((+betrag || 0) * 100) / 100,
        begruendung: clean(begruendung), dateien: dateien || [],
        status: "erfasst", erfasstVon: akteur, ts: new Date().toISOString(), verlauf: [] };
      await sSet(NACHTRAG_KEY, [...alle, neu]);
    });
    if (schon) return schon;
    await logEreignis({ domaene: "projekte", aktion: "nachtrag_erfasst", akteur,
      ref: { projektId, nachtragId: neu.id, nr: neu.nr, typ }, nachher: neu.betreff });
    invalidiere();
    return neu;
  },

  /** §9.3 — le circuit : erfasst → pruefung → eingereicht → genehmigt/
   *  abgelehnt → abgerechnet, et SEULE la Geschäftsführung tranche.
   *
   *  Le repository tenait sa PROPRE table de transitions, écrite en dur ici,
   *  pendant que l'écran lisait celle de nachtrag.js. Les deux avaient déjà
   *  divergé : celle-ci ignorait l'étape « Prüfung » — elle laissait donc
   *  soumettre au client un Nachtrag que personne n'avait relu, et tout
   *  Nachtrag arrivé en Prüfung y restait bloqué pour toujours (aucune
   *  sortie n'était prévue). Une seule table, celle du concept. */
  //  `istGf` par DEFAUT a false : un garde-fou qui s'ouvre quand l'appelant
  //  oublie de se nommer ne garde rien.
  async nachtragStatus(id, status, akteur, notiz = "", { istGf = false } = {}) {
    if (!NACHTRAG_STATUS.includes(status)) throw new Error("Unbekannter Status");
    let n = null;
    await sSeriell(NACHTRAG_KEY, async () => {
      const alle = await sGet(NACHTRAG_KEY, []);
      const i = alle.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Nachtrag nicht gefunden");
      const alt = alle[i].status;
      const fehler = nachtragUebergangFehler(alt, status, { istGf });
      if (fehler) throw new Error(fehler);
      n = { ...alle[i], status, [status + "Ts"]: new Date().toISOString(),
        verlauf: [...(alle[i].verlauf || []), { von: alt, nach: status, akteur, notiz: clean(notiz), ts: new Date().toISOString() }] };
      alle[i] = n;
      await sSet(NACHTRAG_KEY, alle);
    });
    await logEreignis({ domaene: "projekte", aktion: "nachtrag_" + status, akteur,
      vorher: undefined, nachher: status, grund: clean(notiz) || undefined,
      ref: { nachtragId: id, nr: n.nr, projektId: n.projektId, betrag: n.betrag } });
    // La cloche : eingereicht → la GF sait ; la décision → le Projektmanager sait.
    // n°56 — LA RECETTE EN ATTENTE N'ATTEIGNAIT PAS CELUI QUI LA PROJETTE.
    // Un Nachtrag eingereicht est un « erloesOffen » : il change la prevision
    // du Statistiker (§9.4). Il n'allait qu'a la GF. Et `nachtrag_abrechenbar`
    // n'allait qu'au LN-Management, alors que c'est le Projektmanager qui suit
    // le cycle de SON Nachtrag jusqu'au bout.
    if (status === "eingereicht")
      for (const drole of NACHTRAG_EINGEREICHT_EMPFAENGER)
        melde({ an: "dispo:" + drole, typ: "nachtrag_eingereicht", prioritaet: "wichtig",
          id: "nt-ein:" + drole + ":" + id, titel: "Nachtrag eingereicht: " + n.nr,
          text: `${n.betreff} · ${euro(n.betrag)}`, ziel: { view: "projekte" } });
    if (status === "genehmigt" || status === "abgelehnt")
      melde({ an: "dispo:projektmanager", typ: "nachtrag_entschieden",
        prioritaet: status === "genehmigt" ? "wichtig" : "info",
        id: "nt-ent:" + id, titel: `Nachtrag ${n.nr} ${status}`,
        text: `${n.betreff} · ${euro(n.betrag)}`, ziel: { view: "projekte" } });
    // Test final 10.08 · S-099 — ET LE CÔTÉ FACTURATION DOIT L'APPRENDRE.
    // Le `genehmigt` ne prévenait que le Projektmanager, celui qui l'a demandé.
    // Or c'est le LN-Management qui rapproche les Rechnungen des Baustellen :
    // sans ce mot, une somme que le client a ACCEPTÉE n'avait aucun chemin
    // vers la facture. Une créance acquise et jamais réclamée.
    if (status === "genehmigt")
      for (const drole of NACHTRAG_ABRECHENBAR_EMPFAENGER)
        melde({ an: "dispo:" + drole, typ: "nachtrag_abrechenbar", prioritaet: "wichtig",
          id: "nt-abr:" + drole + ":" + id, titel: `Nachtrag ${n.nr} genehmigt — abrechenbar`,
          text: `${n.betreff} · ${euro(n.betrag)} · vom Kunden angenommen`,
          ziel: { view: drole === "projektmanager" ? "projekte" : "ln" } });
    invalidiere();
    return n;
  },
};
// 17.09.2026 — domaine `projekte` (vue du meme nom : master, chefin,
// teamleiter, statistiker, projektmanager). Les trois lectures restent
// libres : la Dokumentation et la statistique les consultent.
export const projekteRepository = mitWache(_projekteRepositoryRoh, torWache("projekte"), { nurLesen: ["liste", "kataloge", "nachtraege"] });

