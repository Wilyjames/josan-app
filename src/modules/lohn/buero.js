// ============================================================
//  BÜRO-STUNDEN — cahier §6 (Bloc 2.3)
//
//  « Baustelle et bureau, séparés. Deux calculs qui ne se mélangent jamais,
//    même pour la même personne. Le bureau suit ce que le Lohnmanager saisit
//    et valide, pas l'Einsatztabelle. L'application doit afficher : heures et
//    montant Baustelle ; heures et montant Büro ; total final clairement
//    ventilé. »
//
//  La source du Büro est donc une SAISIE — jamais une déduction du plan.
//  Chaque écriture passe par la trace universelle (cahier §1).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { netMinutes } from "../../lib/lohn.js";

export const BUERO_KEY = "state:buero"; // [{id, maId, datum, von, bis, stunden, notiz, akteur, ts, geprueft?}]
export const BUERO_QK = ["lohn", "buero"];
// Bloc 15 : les KONDITIONEN du Bürolohns — par Mitarbeiter, réglées et
// validées par le Lohnmanager. { maId: { modus: "stunden"|"fix", fixgehalt,
// stundenTag, stundenWoche, stundenMonat, notiz, von, ts } }
export const BUERO_KONFIG_KEY = "state:buerokonfig";
// Bloc 15 : la CLÔTURE du mois Büro — { "YYYY-MM": { von, ts } }.
export const BUERO_ABSCHLUSS_KEY = "state:bueroabschluss";

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// Bloc 15 : un mois clôturé n'accepte plus AUCUNE écriture Büro.
const wennOffen = async (monat) => {
  const ab = await sGet(BUERO_ABSCHLUSS_KEY, {});
  if (ab && ab[monat]) throw new Error(`Büro-Monat ${monat} ist geschlossen.`);
};

const _roh = {
  async liste() {
    const l = await sGet(BUERO_KEY, []);
    return Array.isArray(l) ? l : [];
  },

  /** Saisie du Lohn-Managers. Heures : soit von/bis (net, avec Pausenregel),
   *  soit un nombre d'heures direct. */
  async eintragen({ maId, datum, von = "", bis = "", stunden = null, notiz = "", akteur }) {
    if (!maId || !datum) throw new Error("Mitarbeiter und Datum sind Pflicht.");
    await wennOffen(String(datum).slice(0, 7));
    const net = stunden != null && stunden !== ""
      ? Math.max(0, +stunden || 0)
      : Math.round((netMinutes(von, bis) / 60) * 100) / 100;
    if (!(net > 0)) throw new Error("Keine Stunden — von/bis oder Stundenzahl angeben.");
    const ein = { id: rid(), maId, datum, von, bis, stunden: net, notiz, akteur: akteur || "Lohnbüro", ts: new Date().toISOString() };
    const alt = await _roh.liste();
    await sSet(BUERO_KEY, [...alt, ein]);
    await logEreignis({ domaene: "lohn", aktion: "buero_erfasst", akteur: ein.akteur,
      ref: `${maId}|${datum}`, details: { stunden: net, notiz } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return ein;
  },

  async loeschen(id, akteur) {
    const alt = await _roh.liste();
    const weg = alt.find((x) => x.id === id);
    if (!weg) return false;
    await wennOffen(String(weg.datum).slice(0, 7));
    await sSet(BUERO_KEY, alt.filter((x) => x.id !== id));
    await logEreignis({ domaene: "lohn", aktion: "buero_geloescht", akteur: akteur || "Lohnbüro",
      ref: `${weg.maId}|${weg.datum}`, details: { stunden: weg.stunden } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return true;
  },

  // ---------- Bloc 15 : « saisir, corriger, VALIDER les heures » ----------
  /** La validation du Lohn-Managers — seules les heures VALIDÉES font foi. */
  async pruefen(id, akteur) {
    const alt = await _roh.liste();
    const e = alt.find((x) => x.id === id);
    if (!e) throw new Error("Eintrag nicht gefunden");
    await wennOffen(String(e.datum).slice(0, 7));
    const neu = { ...e, geprueft: { von: akteur || "Lohnbüro", ts: new Date().toISOString() } };
    await sSet(BUERO_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await logEreignis({ domaene: "lohn", aktion: "buero_geprueft", akteur: neu.geprueft.von,
      ref: `${e.maId}|${e.datum}`, details: { stunden: e.stunden } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return neu;
  },

  /** Tout le mois d'un coup — chaque écriture non validée reçoit son haken. */
  async monatPruefen(monat, akteur) {
    await wennOffen(monat);
    const alt = await _roh.liste();
    const wer = akteur || "Lohnbüro";
    let n = 0;
    const neu = alt.map((e) => {
      if (String(e.datum || "").slice(0, 7) !== monat || e.geprueft) return e;
      n++;
      return { ...e, geprueft: { von: wer, ts: new Date().toISOString() } };
    });
    if (n) {
      await sSet(BUERO_KEY, neu);
      await logEreignis({ domaene: "lohn", aktion: "buero_monat_geprueft", akteur: wer,
        ref: monat, details: { eintraege: n } });
      try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    }
    return n;
  },

  // ---------- Bloc 15 : les Konditionen du Bürolohns ----------
  async konfigListe() {
    const k = await sGet(BUERO_KONFIG_KEY, {});
    return k && typeof k === "object" ? k : {};
  },

  /** Fixgehalt, Soll-Stunden (Tag/Woche/Monat), Modus — par Mitarbeiter,
   *  saisi par le Lohnmanager, tracé. */
  async konditionSetzen(maId, patch, akteur) {
    if (!maId) throw new Error("Mitarbeiter ist Pflicht");
    const alt = await _roh.konfigListe();
    const vorher = alt[maId] || null;
    const neu = { ...(vorher || {}), ...patch, von: akteur || "Lohnbüro", ts: new Date().toISOString() };
    await sSet(BUERO_KONFIG_KEY, { ...alt, [maId]: neu });
    await logEreignis({ domaene: "lohn", aktion: "buero_kondition", akteur: neu.von,
      ref: maId, vorher: vorher ? JSON.stringify({ modus: vorher.modus, fixgehalt: vorher.fixgehalt }) : null,
      nachher: JSON.stringify({ modus: neu.modus, fixgehalt: neu.fixgehalt }),
      details: { stundenTag: neu.stundenTag, stundenWoche: neu.stundenWoche, stundenMonat: neu.stundenMonat } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return neu;
  },

  // ---------- Bloc 15 : « clôturer le mois » ----------
  async abschluesse() {
    const a = await sGet(BUERO_ABSCHLUSS_KEY, {});
    return a && typeof a === "object" ? a : {};
  },

  async monatSchliessen(monat, akteur) {
    if (!monat) throw new Error("Monat ist Pflicht");
    const alt = await _roh.abschluesse();
    if (alt[monat]) throw new Error(`Büro-Monat ${monat} ist bereits geschlossen.`);
    const rec = { von: akteur || "Lohnbüro", ts: new Date().toISOString() };
    await sSet(BUERO_ABSCHLUSS_KEY, { ...alt, [monat]: rec });
    await logEreignis({ domaene: "lohn", aktion: "buero_monat_geschlossen", akteur: rec.von, ref: monat });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return rec;
  },
};

// ============================================================
//  Seed DÉMO (n°92) — trois jours Büro : deux VALIDÉS (ils remontent au
//  Nachweis, n°71) + un à valider. Sans ça, l'onglet Büro était VIDE.
// ============================================================
export async function seedeDemoBuero(jetztD = new Date()) {
  const iso = (t) => new Date(jetztD.getTime() + t * 86400000).toISOString().slice(0, 10);
  const ts = new Date(jetztD).toISOString();
  await sSet(BUERO_KEY, [
    { id: "bo-1", maId: "daniel-hebinger", datum: iso(-2), von: "08:00", bis: "16:30",
      stunden: 8, notiz: "Angebote & Dispo-Telefon", akteur: "Lohnbüro (Demo)", ts,
      geprueft: { von: "Lohnbüro (Demo)", ts } },
    { id: "bo-2", maId: "daniel-hebinger", datum: iso(-1), von: "08:00", bis: "14:00",
      stunden: 5.5, notiz: "Wochenplanung", akteur: "Lohnbüro (Demo)", ts,
      geprueft: { von: "Lohnbüro (Demo)", ts } },
    { id: "bo-3", maId: "daniel-hebinger", datum: iso(0), von: "08:00", bis: "12:00",
      stunden: 4, notiz: "Rechnungen erfassen", akteur: "Lohnbüro (Demo)", ts },
  ]);
  try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
}

export const bueroRepository = seriellesRepository(BUERO_KEY, _roh,
  { nurLesen: ["liste", "konfigListe", "abschluesse"] });

// ============================================================
//  Logique pure — la ventilation qui ne mélange JAMAIS
// ============================================================
/** Les heures/montants Büro d'un mois, par Mitarbeiter.
 *  Le taux Büro est le GRUNDLOHN individuel (std) — le Büro ne porte ni
 *  Funktionszusatz ni Zuschläge : personne n'y exerce une fonction de voie. */
export function bueroMonat(eintraege, sd, monat) {
  const je = {};
  for (const e of eintraege || []) {
    if (String(e.datum || "").slice(0, 7) !== monat) continue;
    const satz = Number(((sd && sd.loehne || {})[e.maId] || {}).std || 0);
    if (!je[e.maId]) je[e.maId] = { stunden: 0, betrag: 0, eintraege: 0 };
    je[e.maId].stunden = Math.round((je[e.maId].stunden + (+e.stunden || 0)) * 100) / 100;
    je[e.maId].betrag = Math.round((je[e.maId].betrag + (+e.stunden || 0) * satz) * 100) / 100;
    je[e.maId].eintraege++;
  }
  return je;
}

/** Bloc 15 : « Seules les informations saisies et validées par le
 *  Lohnmanager font foi pour le Bürolohn. » — le calcul FOI ne compte que
 *  les écritures VALIDÉES (geprueft). Modus « fix » : le salaire mensuel
 *  FIXE tombe tel quel (les heures restent affichées à titre de suivi) ;
 *  sinon : heures validées × Grundlohn individuel. */
export function bueroLohnMonat(eintraege, sd, monat, konfig = {}) {
  const je = {};
  for (const e of eintraege || []) {
    if (String(e.datum || "").slice(0, 7) !== monat) continue;
    if (!je[e.maId]) je[e.maId] = { stunden: 0, erfasst: 0, betrag: 0, eintraege: 0, fix: false };
    je[e.maId].erfasst = Math.round((je[e.maId].erfasst + (+e.stunden || 0)) * 100) / 100;
    je[e.maId].eintraege++;
    if (!e.geprueft) continue;                       // non validé : ne fait pas foi
    const satz = Number(((sd && sd.loehne || {})[e.maId] || {}).std || 0);
    je[e.maId].stunden = Math.round((je[e.maId].stunden + (+e.stunden || 0)) * 100) / 100;
    je[e.maId].betrag = Math.round((je[e.maId].betrag + (+e.stunden || 0) * satz) * 100) / 100;
  }
  // Le salaire mensuel FIXE écrase le calcul horaire — jamais les deux.
  for (const [maId, k] of Object.entries(konfig || {})) {
    if (!k || k.modus !== "fix" || !(+k.fixgehalt > 0)) continue;
    if (!je[maId]) je[maId] = { stunden: 0, erfasst: 0, betrag: 0, eintraege: 0, fix: false };
    je[maId].betrag = Math.round((+k.fixgehalt) * 100) / 100;
    je[maId].fix = true;
  }
  return je;
}

/** Bloc 15 : les heures PRÉVUES (Soll) du Büro — Tag / Woche / Monat,
 *  telles que réglées par le Lohnmanager (null = pas de règle). */
export function bueroSoll(konfigMa) {
  const n = (x) => (Number.isFinite(+x) && +x > 0 ? +x : null);
  return { tag: n(konfigMa && konfigMa.stundenTag),
    woche: n(konfigMa && konfigMa.stundenWoche),
    monat: n(konfigMa && konfigMa.stundenMonat) };
}

/** LA VENTILATION du cahier : Baustelle | Büro | total — trois colonnes,
 *  jamais fusionnées en amont. `baustelle`/`buero` : { stunden, betrag }. */
export function ventilation(baustelle, buero) {
  const b = { stunden: +(baustelle && baustelle.stunden) || 0, betrag: +(baustelle && baustelle.betrag) || 0 };
  const o = { stunden: +(buero && buero.stunden) || 0, betrag: +(buero && buero.betrag) || 0 };
  return {
    baustelle: b, buero: o,
    gesamt: {
      stunden: Math.round((b.stunden + o.stunden) * 100) / 100,
      betrag: Math.round((b.betrag + o.betrag) * 100) / 100,
    },
  };
}

// ============================================================
//  Wortlaut n°143 (09.08) — L'EXPORT DU BÜRO, SÉPARÉ.
//
//  « bureau c est le abrechnung des gens qui travaille au bureau … il ne vont
//  pas au chantier ». Mesuré le 09.08 au test final : `berechneLohnMonat` ne
//  part que des Einsätze, donc `csvMonat` et `csvDatev` renvoyaient une liste
//  VIDE pour quelqu'un qui n'a que des heures de bureau. Il était payé par cet
//  écran, mais il ne sortait JAMAIS par la porte qui va au Steuerberater.
//
//  Décision de Wilfrid : **deux exports séparés**, pas un fichier commun —
//  cohérent avec les deux Nachweise indépendants. Le format de colonnes reste
//  celui du DATEV chantier, pour que le comptable lise les deux pareil.
// ============================================================

/** Les lignes DATEV du Büro d'un mois. `lohn` = sortie de bueroLohnMonat(). */
export function bueroDatevZeilen(lohn, sd, monat) {
  const zeilen = [];
  const mas = (sd && sd.mitarbeiter) || [];
  for (const [maId, k] of Object.entries(lohn || {})) {
    if (!k || !(+k.betrag > 0)) continue; // rien de validé = rien à déclarer
    const ma = mas.find((m) => m.id === maId) || {};
    zeilen.push({
      personalnr: ma.personalnr || maId,
      name: ma.name || maId,
      steuerklasse: ma.steuerklasse || "",
      monat,
      // Une Lohnart distincte : le comptable doit voir que ces heures ne
      // viennent pas d'un chantier. 1000 = Grundlohn Baustelle, 1010 = Büro.
      lohnart: k.fix ? 1011 : 1010,
      bezeichnung: k.fix ? "Bürolohn (Fixgehalt)" : "Bürolohn",
      stunden: k.fix ? 0 : Math.round((+k.stunden || 0) * 100) / 100,
      betrag: Math.round((+k.betrag || 0) * 100) / 100,
    });
  }
  return zeilen.sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
}

/** CSV DATEV du Büro — mêmes colonnes que le DATEV chantier. */
export function bueroCsvDatev(lohn, sd, monat) {
  const esc = (x) => String(x == null ? "" : x).replace(/[;\n"]/g, " ").trim();
  let out = "Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag\n";
  for (const z of bueroDatevZeilen(lohn, sd, monat)) {
    out += [esc(z.personalnr), esc(z.name), z.steuerklasse || "", z.monat, z.lohnart,
      esc(z.bezeichnung), z.stunden.toFixed(2), z.betrag.toFixed(2)].join(";") + "\n";
  }
  return out;
}
