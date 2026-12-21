// ============================================================
//  ZWILLING · LE CÂBLAGE (concept Josan-Netz, docs/KONZEPT-JOSAN-NETZ-2026-11-28.md §5–§8).
//
//  Tous les Abläufe, signaux et événements sont reliés à UN point fixe : l'AUFGABE de la fonction.
//   · un signal porte une Aufgabe (registre unique, signalRegister.js) ; sa fonction n'est PAS copiée :
//     c'est la fonction qui détient cette Aufgabe AUJOURD'HUI ;
//   · une étape d'Ablauf est ancrée à une Aufgabe (`aufgabe_id` ; sinon titre exact ; sinon proposition) ;
//   · un signal RENSEIGNE donc l'étape qui porte la même Aufgabe — aucun lien signal → étape n'est écrit à
//     la main : il est recalculé à chaque appel.
//  Si une Aufgabe change (passe à une autre fonction, est renommée, archivée, arrive à sa fin programmée),
//  `verdrahten` rend un câblage neuf et `verdrahtungDiff` dit ce qui a bougé : rien d'autre n'est à refaire.
//
//  Les liens qui DÉMARRENT un Ablauf (signal → Ablauf, fin d'Ablauf → Ablauf suivant, calendrier → Ablauf)
//  sont des PROPOSITIONS à faire valider par la propriétaire (condition 3 du coordinateur) : ils arrivent ici
//  en paramètre (`draehte`), jamais comme des faits.
//
//  LES RÉGLAGES. Chaque lien a un niveau : 0 Aus, 1 Vorschlagen, 2 mit Einspruch, 3 Automatisch. Le niveau
//  effectif est plafonné (a) par les garde-fous (paie, personne, argent sortant, client, irréversible) et
//  (b) par `STUFE_FREIGEGEBEN`, le niveau ouvert aujourd'hui : 1 (P5 — un lien lit, simule, propose ; il ne
//  démarre jamais un Ablauf seul). Ouvrir 2 ou 3 demande une décision écrite de la propriétaire et le GO du
//  coordinateur ; c'est une constante, pas un réglage d'écran.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge, ni écriture. Aucun nom de personne. Aucune table de paie.
//  LE NOYAU (verdrahtungKern.js) n'importe QUE netzBasis.js : il se charge tel quel dans la fonction edge
//  `netz-vorschlaege` (Deno). Le registre des signaux lui est PASSÉ (`register`) : dans l'app, verdrahtung.js
//  le branche sur signalRegister() ; à l'edge, il vient de l'instantané généré netzKern.gen.json (banc de
//  concordance : l'instantané = ce que le code donne, sinon rouge).
// ============================================================
import { netzBauen } from "./netzBasis.js";

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);

/** Les niveaux d'automatisation d'un lien. */
export const STUFE = Object.freeze({ AUS: 0, VORSCHLAGEN: 1, EINSPRUCH: 2, AUTOMATISCH: 3 });
/** Le niveau le plus haut OUVERT aujourd'hui (P5). Tout réglage au-dessus est ramené ici, et le dit. */
export const STUFE_FREIGEGEBEN = STUFE.VORSCHLAGEN;
/** Le niveau d'un lien sans réglage. */
export const STUFE_STANDARD = STUFE.VORSCHLAGEN;

/** Les garde-fous : un lien qui touche ce domaine ne dépasse jamais ce niveau, quel que soit le réglage. */
export const SCHUTZ = Object.freeze({
  paie: STUFE.AUS,                // un signal de paie reste un nom (condition 4)
  person: STUFE.EINSPRUCH,        // décision sur une personne : toujours un humain peut s'y opposer (DSGVO art. 22)
  geld: STUFE.VORSCHLAGEN,        // argent sortant
  kunde: STUFE.VORSCHLAGEN,       // ce qui part chez le client
  unumkehrbar: STUFE.VORSCHLAGEN, // ce qu'on ne peut pas défaire
});

/** D'où vient un fait. Clé d'un fait : `<quelle>:<typ>`. */
/**
 *  regel    une règle de la file des décisions (registre unique) ;
 *  glocke   un type de Glocke (client ou serveur) : presque chaque fait de l'app en émet une ;
 *  ereignis un geste qui n'émet AUCUNE Glocke aujourd'hui (clé de l'inventaire du 28.11, ex. fuhrpark:bussgeld) ;
 *  frist    une échéance du serveur (pg_cron) ;
 *  kalender une cadence (woechentlich, monatlich, quartal, halbjaehrlich, jaehrlich) ;
 *  kette    le démarrage d'une Kette du code (src/lib/ketten) ;
 *  ende     la fin d'un Ablauf (`ende:<ablauf>`) ;
 *  schritt  l'ouverture d'une étape (`schritt:<ablauf>#<nr>`) : l'étape EST un sous-Ablauf ; la fin du
 *           sous-Ablauf renseigne l'étape « erledigt » (dérivé, jamais écrit).
 */
export const QUELLE = Object.freeze({ REGEL: "regel", GLOCKE: "glocke", EREIGNIS: "ereignis", FRIST: "frist",
  KALENDER: "kalender", KETTE: "kette", ENDE: "ende", SCHRITT: "schritt" });
export const KALENDER = Object.freeze(["woechentlich", "monatlich", "quartal", "halbjaehrlich", "jaehrlich"]);
/**
 * Ce qu'un lien fait : `startet` démarre un Ablauf ; `meldet` renseigne l'étape `nach` = `<ablauf>#<nr>` de
 * l'Ablauf ouvert pour le même objet (avancée, retard, blocage) ; `beendet` clôt l'Ablauf ouvert (le fait a
 * disparu : demande retirée, problème réglé).
 */
export const WIRKUNG = Object.freeze({ STARTET: "startet", MELDET: "meldet", BEENDET: "beendet" });

/** Les constats du câblage (liste fermée). */
export const DRAHT_BEFUND = Object.freeze({
  signal_aufgabe_weg: { schwere: "fehler", text: "Signal: seine Aufgabe existiert nicht (mehr) oder ist archiviert" },
  signal_umgezogen: { schwere: "hinweis", text: "Signal: seine Aufgabe gehört jetzt einer anderen Funktion" },
  // D3 (M3, 28.11, nach Vorschlag) : aucune donnée ne change ; le porteur est celui de la table des signaux
  // (mapping-signale.json = VORRAT_STANDARD), sinon la première fonction dans l'ordre du Stamm ; les autres voient.
  aufgabe_geteilt: { schwere: "hinweis", text: "Dieselbe Aufgabe bei mehreren Funktionen (geteilt): Träger laut Signal-Tabelle, sonst Stamm-Reihenfolge; alle sehen den Vorschlag" },
  schritt_ohne_aufgabe: { schwere: "luecke", text: "Schritt ohne verankerte Aufgabe" },
  schritt_anker_vorschlag: { schwere: "hinweis", text: "Schritt: Aufgabe nur vorgeschlagen (Titel ähnlich)" },
  schritt_aufgabe_weg: { schwere: "fehler", text: "Schritt: seine Aufgabe ist archiviert oder abgelaufen" },
  schritt_umgezogen: { schwere: "hinweis", text: "Schritt: seine Aufgabe gehört jetzt einer anderen Funktion" },
  schritt_ohne_signal: { schwere: "hinweis", text: "Schritt: kein Signal meldet Verzug oder Blockade" },
  ablauf_ohne_start: { schwere: "luecke", text: "Ablauf: nichts startet ihn" },
  draht_quelle_unbekannt: { schwere: "fehler", text: "Verbindung: unbekannte Quelle" },
  draht_ziel_unbekannt: { schwere: "fehler", text: "Verbindung: unbekanntes Ablauf-Ziel" },
  draht_kreis: { schwere: "fehler", text: "Verbindung: ein Ablauf startet sich über seine Folgen selbst" },
});
const befund = (code, extra) => ({ code, ...DRAHT_BEFUND[code], ...extra });

// ------------------------------------------------------------
//  L'ancrage d'une étape à une Aufgabe
// ------------------------------------------------------------
const STOP = new Set("und der die das den dem des mit für von zur zum im in an auf aus bei je ein eine einer nach bis oder ab".split(" "));
const norm = (s) => text(s).toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ");
const woerter = (s) => [...new Set(norm(s).replace(/[^a-zäöüß0-9 ]/g, " ").split(" ")
  .filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.slice(0, 5)))];
/** Ressemblance de deux titres, 0..1 (cosinus sur les racines de mots). */
export function titelNaehe(a, b) {
  const A = woerter(a); const B = new Set(woerter(b));
  if (!A.length || !B.size) return 0;
  let gemeinsam = 0;
  for (const w of A) if (B.has(w)) gemeinsam += 1;
  return gemeinsam / Math.sqrt(A.length * B.size);
}
/** Seuil sous lequel une ressemblance n'est pas proposée. */
export const ANKER_SCHWELLE = 0.5;
/** Seuil hors de la fonction du modèle (une Aufgabe qui a changé de fonction) : plus haut, pour ne rien inventer. */
export const ANKER_SCHWELLE_FREMD = 0.75;
/** Sûreté d'un ancrage : fest (aufgabe_id), titel (titre exact, même fonction), vorschlag (ressemblance). */
export const ANKER = Object.freeze({ FEST: "fest", TITEL: "titel", VORSCHLAG: "vorschlag" });

/**
 * L'Aufgabe d'une étape. `aufgaben` : toutes, archivées comprises (normalisées par netzBauen).
 * Une ancre `fest` vers une Aufgabe archivée est GARDÉE (et dite archivée) : c'est un constat, pas un oubli.
 */
export function schrittAnker(schritt, aufgaben) {
  const s = schritt || {};
  const alle = liste(aufgaben);
  if (text(s.aufgabe_id)) {
    const a = alle.find((x) => x.id === text(s.aufgabe_id));
    return a ? { aufgabe: a, sicherheit: ANKER.FEST, naehe: 1 } : { aufgabe: null, sicherheit: ANKER.FEST, naehe: 0, fehlt: text(s.aufgabe_id) };
  }
  // D'abord dans la fonction du modèle ; sinon partout (l'Aufgabe a pu changer de fonction) — plus exigeant.
  const aktivAlle = alle.filter((x) => !x.archiviert);
  const eigene = aktivAlle.filter((x) => x.funktion_id === text(s.funktion_id));
  const suche = (kandidaten, schwelle) => {
    const gleich = kandidaten.find((x) => norm(x.titel) === norm(s.titel));
    if (gleich) return { aufgabe: gleich, sicherheit: ANKER.TITEL, naehe: 1 };
    let best = null; let b = 0;
    for (const x of kandidaten) { const v = titelNaehe(s.titel, x.titel); if (v > b) { b = v; best = x; } }
    return b >= schwelle ? { aufgabe: best, sicherheit: ANKER.VORSCHLAG, naehe: Math.round(b * 100) / 100 } : null;
  };
  return suche(eigene, ANKER_SCHWELLE) || suche(aktivAlle, ANKER_SCHWELLE_FREMD);
}

// ------------------------------------------------------------
//  Le câblage complet
// ------------------------------------------------------------
const quelleArt = (k) => text(k).split(":")[0];
const quelleTyp = (k) => text(k).slice(quelleArt(k).length + 1);

function normDraht(d, i) {
  if (!d || typeof d !== "object") return null;
  const wirkung = Object.values(WIRKUNG).includes(text(d.wirkung)) ? text(d.wirkung) : WIRKUNG.STARTET;
  const schutz = liste(d.schutz).map(text).filter((s) => s in SCHUTZ);
  const [nach, nrRoh] = text(d.nach).split("#");
  const nr = nrRoh ? Number(nrRoh) : null;
  return { id: text(d.id) || `d${i + 1}`, von: text(d.von), nach, nr: Number.isInteger(nr) ? nr : null, wirkung,
    wenn: text(d.wenn) || null, schutz, frage: text(d.frage) || null, ...(text(d.art) ? { art: text(d.art) } : {}) };   // M9 L5b (30.11) : le filtre pur par l'ART de la demande (`art`, ex. « krank », « vorschuss ») — gardé seulement s'il est posé (hier : aucun filtre, une Glocke antrag_neu valait pour toutes les arts)
}

/**
 * Le câblage, recalculé de bout en bout à partir de l'état DU JOUR :
 *  funktionen, aufgaben, ablaeufe (modèles), draehte (liens proposés/validés), stichtag (AAAA-MM-JJ, passé
 *  par l'appelant). Rend : signale (avec la fonction ACTUELLE), schritte (avec leur ancre), meldet (signal →
 *  étape, dérivé), startet (lien → Ablauf), befunde, fingerabdruck.
 */
export function verdrahten({ funktionen = null, aufgaben = null, ablaeufe = null, draehte = [], stichtag = null, register = [] } = {}) {
  const netz = netzBauen({ funktionen, aufgaben, ablaeufe, signalRegeln: [], ketten: [], verknuepfungen: [] }, { stichtag });
  const alleAufgaben = netz.aufgaben || [];
  const aktivFn = new Set(liste(netz.funktionen).filter((f) => !f.archiviert).map((f) => f.id));
  const out = [];

  // 0. Une même Aufgabe active chez plusieurs fonctions : le porteur n'est pas clair.
  const proTitel = new Map();
  for (const a of alleAufgaben) if (!a.archiviert) {
    const k = norm(a.titel);
    if (!proTitel.has(k)) proTitel.set(k, new Set());
    proTitel.get(k).add(a.funktion_id);
  }
  // Une Aufgabe « fourre-tout » que (presque) chaque fonction porte (ex. « Sonstiges ») n'est pas un doublon.
  const nFn = new Set(alleAufgaben.filter((a) => !a.archiviert).map((a) => a.funktion_id)).size;
  const pos = new Map(liste(netz.funktionen).map((f, i) => [f.id, f.position == null ? 1000 + i : f.position]));
  const stammOrdnung = (ids) => [...ids].sort((x, y) => (pos.has(x) ? pos.get(x) : 9999) - (pos.has(y) ? pos.get(y) : 9999) || x.localeCompare(y));
  const geteilt = new Map();
  for (const [k, fn] of proTitel) if (fn.size > 1 && fn.size < Math.max(3, nFn / 2)) {
    geteilt.set(k, stammOrdnung(fn));
    out.push(befund("aufgabe_geteilt", { aufgabe: k, funktionen: geteilt.get(k) }));
  }

  // 1. Les signaux suivent leur Aufgabe.
  const signale = [];
  for (const s of liste(register)) {
    if (s.stand === "paie") { signale.push(Object.freeze({ typ: s.typ, stand: "paie", funktion_id: null, aufgabe_id: null, aufgabe: null })); continue; }
    if (!s.funktion_id) { signale.push(Object.freeze({ typ: s.typ, stand: s.stand, funktion_id: null, aufgabe_id: null, aufgabe: null })); continue; }
    let a = null;
    if (s.aufgabe && netz.aufgaben) {
      const gleiche = alleAufgaben.filter((x) => !x.archiviert && norm(x.titel) === norm(s.aufgabe));
      const reihe = stammOrdnung(gleiche.map((x) => x.funktion_id));
      a = gleiche.find((x) => x.funktion_id === s.funktion_id) || gleiche.find((x) => x.funktion_id === reihe[0]) || null;
      if (!a) out.push(befund("signal_aufgabe_weg", { signal: s.typ, aufgabe: s.aufgabe }));
    }
    const funktion_id = a ? a.funktion_id : s.funktion_id;
    if (a && a.funktion_id !== s.funktion_id) out.push(befund("signal_umgezogen", { signal: s.typ, von: s.funktion_id, nach: a.funktion_id }));
    const mit = a ? geteilt.get(norm(a.titel)) || null : null;
    signale.push(Object.freeze({ typ: s.typ, stand: s.stand, funktion_id, tabelleFunktion: s.funktion_id,
      aufgabe_id: a ? a.id : null, aufgabe: s.aufgabe, umgezogen: !!a && a.funktion_id !== s.funktion_id,
      geteilt: mit ? Object.freeze(mit) : null }));
  }

  // 2. Les étapes s'ancrent à leur Aufgabe.
  const schritte = [];
  for (const ab of liste(netz.ablaeufe)) {
    if (ab.archiviert) continue;
    for (const st of ab.schritte) {
      const anker = schrittAnker(st, alleAufgaben);
      const a = anker && anker.aufgabe;
      const zeile = { ablauf: ab.id, nr: st.nr, titel: st.titel, frist_werktage: st.frist_werktage,
        modellFunktion: st.funktion_id, aufgabe_id: a ? a.id : null, sicherheit: anker ? anker.sicherheit : null,
        naehe: anker ? anker.naehe : 0, funktion_id: a && !a.archiviert ? a.funktion_id : st.funktion_id,
        aufgabeArchiviert: !!(a && a.archiviert) || !!(anker && anker.fehlt) };
      zeile.umgezogen = !!a && !a.archiviert && a.funktion_id !== st.funktion_id;
      zeile.funktionAktiv = aktivFn.has(zeile.funktion_id);
      if (!anker) out.push(befund("schritt_ohne_aufgabe", { ablauf: ab.id, nr: st.nr }));
      else if (zeile.aufgabeArchiviert) out.push(befund("schritt_aufgabe_weg", { ablauf: ab.id, nr: st.nr, aufgabe: a ? a.id : anker.fehlt }));
      else if (anker.sicherheit === ANKER.VORSCHLAG) out.push(befund("schritt_anker_vorschlag", { ablauf: ab.id, nr: st.nr, aufgabe: a.id, naehe: anker.naehe }));
      if (zeile.umgezogen) out.push(befund("schritt_umgezogen", { ablauf: ab.id, nr: st.nr, von: st.funktion_id, nach: a.funktion_id }));
      schritte.push(Object.freeze(zeile));
    }
  }

  // 3. Signal → étape : même Aufgabe. Dérivé, jamais écrit.
  // Une Aufgabe « geteilt » (D3) est UNE tâche portée par plusieurs lignes : elle se reconnaît par son titre.
  const aufgabeVon = new Map(alleAufgaben.map((a) => [a.id, a]));
  const schluessel = (id) => {
    const a = aufgabeVon.get(id);
    return a && geteilt.has(norm(a.titel)) ? `geteilt:${norm(a.titel)}` : id;
  };
  const meldet = [];
  const nachAufgabe = new Map();
  for (const z of schritte) if (z.aufgabe_id && !z.aufgabeArchiviert) {
    const k = schluessel(z.aufgabe_id);
    if (!nachAufgabe.has(k)) nachAufgabe.set(k, []);
    nachAufgabe.get(k).push(z);
  }
  for (const s of signale) for (const z of (s.aufgabe_id && nachAufgabe.get(schluessel(s.aufgabe_id))) || []) {
    meldet.push(Object.freeze({ signal: s.typ, ablauf: z.ablauf, nr: z.nr, funktion_id: z.funktion_id, aufgabe_id: z.aufgabe_id, sicherheit: z.sicherheit,
      sichtbarFuer: Object.freeze(s.geteilt || [z.funktion_id]) }));
  }

  // 4. Les liens proposés (démarrage, fin, suite).
  const ablaufIds = new Set(liste(netz.ablaeufe).filter((a) => !a.archiviert).map((a) => a.id));
  const regelTypen = new Set(signale.map((s) => s.typ));
  const schrittIds = new Set(schritte.map((z) => `${z.ablauf}#${z.nr}`));
  const schrittDa = (k) => schrittIds.has(k);
  const draht = liste(draehte).map(normDraht).filter(Boolean);
  const startet = [];
  for (const d of draht) {
    const art = quelleArt(d.von);
    const typ = quelleTyp(d.von);
    const quelleOk = art === QUELLE.REGEL ? regelTypen.has(typ)
      : art === QUELLE.ENDE ? ablaufIds.has(typ)
      : art === QUELLE.SCHRITT ? schrittDa(typ)
      : art === QUELLE.KALENDER ? KALENDER.includes(typ)
      : [QUELLE.GLOCKE, QUELLE.EREIGNIS, QUELLE.FRIST, QUELLE.KETTE].includes(art) && /^[a-z0-9_:]+$/.test(typ);
    if (!quelleOk) { out.push(befund("draht_quelle_unbekannt", { draht: d.id, von: d.von })); continue; }
    const zielOk = ablaufIds.has(d.nach) && (d.wirkung !== WIRKUNG.MELDET ? d.nr == null : schrittDa(`${d.nach}#${d.nr}`));
    if (!zielOk) { out.push(befund("draht_ziel_unbekannt", { draht: d.id, nach: d.nr ? `${d.nach}#${d.nr}` : d.nach })); continue; }
    const regelPaie = art === QUELLE.REGEL && signale.find((s) => s.typ === quelleTyp(d.von))?.stand === "paie";
    startet.push(Object.freeze({ ...d, schutz: Object.freeze(regelPaie ? [...new Set([...d.schutz, "paie"])] : d.schutz) }));
  }
  // Une étape est renseignée par : un signal de même Aufgabe, un lien `meldet`, ou son propre sous-Ablauf.
  const gemeldet = new Set(meldet.map((m) => `${m.ablauf}#${m.nr}`));
  for (const d of startet) {
    if (d.wirkung === WIRKUNG.MELDET) gemeldet.add(`${d.nach}#${d.nr}`);
    if (quelleArt(d.von) === QUELLE.SCHRITT) gemeldet.add(quelleTyp(d.von));
  }
  for (const z of schritte) if (!gemeldet.has(`${z.ablauf}#${z.nr}`)) out.push(befund("schritt_ohne_signal", { ablauf: z.ablauf, nr: z.nr }));
  if (netz.ablaeufe) for (const id of ablaufIds) {
    if (!startet.some((d) => d.wirkung === WIRKUNG.STARTET && d.nach === id)) out.push(befund("ablauf_ohne_start", { ablauf: id }));
  }
  // Cycles : fin (ou étape) de A → B → … → A.
  const folgen = new Map();
  for (const d of startet) if (d.wirkung === WIRKUNG.STARTET && [QUELLE.ENDE, QUELLE.SCHRITT].includes(quelleArt(d.von))) {
    const von = quelleTyp(d.von).split("#")[0];
    if (!folgen.has(von)) folgen.set(von, []);
    folgen.get(von).push(d.nach);
  }
  const gesehenKreis = new Set();
  const suche = (id, pfad) => {
    for (const n of folgen.get(id) || []) {
      if (pfad.includes(n)) {
        const ring = pfad.slice(pfad.indexOf(n));   // le même cycle, vu de chaque nœud, n'est dit qu'une fois
        const i0 = ring.indexOf([...ring].sort()[0]);
        const k = [...ring.slice(i0), ...ring.slice(0, i0), ring[i0]].join(" → ");
        if (!gesehenKreis.has(k)) { gesehenKreis.add(k); out.push(befund("draht_kreis", { kreis: k })); }
        continue;
      }
      suche(n, [...pfad, n]);
    }
  };
  for (const id of folgen.keys()) suche(id, [id]);

  const fingerabdruck = abdruck({ aufgaben: alleAufgaben, schritte, startet });
  return Object.freeze({ signale: Object.freeze(signale), schritte: Object.freeze(schritte), meldet: Object.freeze(meldet),
    startet: Object.freeze(startet), befunde: Object.freeze(out), fingerabdruck, stichtag: netz.stichtag,
    nichtGelesen: netz.nichtGelesen.filter((q) => ["funktionen", "aufgaben", "ablaeufe"].includes(q)) });
}

/** Empreinte stable (FNV-1a) de ce qui fait le câblage : deux câblages de même empreinte sont identiques. */
function abdruck({ aufgaben, schritte, startet }) {
  const roh = JSON.stringify([
    aufgaben.map((a) => [a.id, a.funktion_id, a.titel, a.archiviert]).sort(),
    schritte.map((z) => [z.ablauf, z.nr, z.aufgabe_id, z.funktion_id]),
    startet.map((d) => [d.id, d.von, d.nach, d.nr, d.wirkung, d.wenn]),
  ]);
  let h = 0x811c9dc5;
  for (let i = 0; i < roh.length; i++) { h ^= roh.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/**
 * Ce qui a bougé entre deux câblages (ex. avant / après le changement d'une Aufgabe) :
 * signaux déplacés, étapes déplacées ou désancrées, liens signal → étape gagnés ou perdus, constats neufs ou levés.
 */
export function verdrahtungDiff(alt, neu) {
  const a = alt || { signale: [], schritte: [], meldet: [], befunde: [], fingerabdruck: null };
  const n = neu || { signale: [], schritte: [], meldet: [], befunde: [], fingerabdruck: null };
  const out = [];
  const sigA = new Map(a.signale.map((s) => [s.typ, s]));
  for (const s of n.signale) {
    const v = sigA.get(s.typ);
    if (v && v.funktion_id !== s.funktion_id) out.push({ art: "signal_funktion", signal: s.typ, vorher: v.funktion_id, nachher: s.funktion_id });
  }
  const stA = new Map(a.schritte.map((z) => [`${z.ablauf}#${z.nr}`, z]));
  for (const z of n.schritte) {
    const v = stA.get(`${z.ablauf}#${z.nr}`);
    if (!v) continue;
    if (v.funktion_id !== z.funktion_id) out.push({ art: "schritt_funktion", schritt: `${z.ablauf}#${z.nr}`, vorher: v.funktion_id, nachher: z.funktion_id });
    if (v.aufgabe_id !== z.aufgabe_id || v.aufgabeArchiviert !== z.aufgabeArchiviert) {
      out.push({ art: "schritt_aufgabe", schritt: `${z.ablauf}#${z.nr}`, vorher: v.aufgabeArchiviert ? null : v.aufgabe_id, nachher: z.aufgabeArchiviert ? null : z.aufgabe_id });
    }
  }
  const k = (m) => `${m.signal}>${m.ablauf}#${m.nr}`;
  const mA = new Set(a.meldet.map(k)); const mN = new Set(n.meldet.map(k));
  for (const x of mN) if (!mA.has(x)) out.push({ art: "meldet_neu", draht: x });
  for (const x of mA) if (!mN.has(x)) out.push({ art: "meldet_weg", draht: x });
  const b = (x) => JSON.stringify([x.code, x.signal, x.ablauf, x.nr, x.draht, x.aufgabe]);
  const bA = new Set(a.befunde.map(b)); const bN = new Set(n.befunde.map(b));
  for (const x of n.befunde) if (!bA.has(b(x))) out.push({ art: "befund_neu", code: x.code, ...("ablauf" in x ? { ablauf: x.ablauf, nr: x.nr } : {}), ...("signal" in x ? { signal: x.signal } : {}) });
  for (const x of a.befunde) if (!bN.has(b(x))) out.push({ art: "befund_weg", code: x.code, ...("ablauf" in x ? { ablauf: x.ablauf, nr: x.nr } : {}), ...("signal" in x ? { signal: x.signal } : {}) });
  return { gleich: a.fingerabdruck === n.fingerabdruck && out.length === 0, aenderungen: out };
}

// ------------------------------------------------------------
//  Les réglages et la réaction à un fait
// ------------------------------------------------------------
/**
 * Le niveau EFFECTIF d'un lien : le réglage (ou STUFE_STANDARD), plafonné par ses garde-fous puis par
 * STUFE_FREIGEGEBEN. Rend aussi POURQUOI il est plus bas que voulu.
 */
export function stufeVon(draht, einstellungen = {}) {
  const d = draht || {};
  const roh = einstellungen && Object.prototype.hasOwnProperty.call(einstellungen, d.id) ? Number(einstellungen[d.id]) : STUFE_STANDARD;
  const gewollt = Number.isInteger(roh) && roh >= STUFE.AUS && roh <= STUFE.AUTOMATISCH ? roh : STUFE_STANDARD;
  let stufe = gewollt; const gruende = [];
  for (const s of liste(d.schutz)) if (s in SCHUTZ && SCHUTZ[s] < stufe) { stufe = SCHUTZ[s]; gruende.push(`schutz:${s}`); }
  if (stufe > STUFE_FREIGEGEBEN) { stufe = STUFE_FREIGEGEBEN; gruende.push("nicht_freigegeben"); }
  return { gewollt, stufe, gruende };
}

/**
 * Ce que le réseau ferait pour UN fait. `fakt` : { quelle, typ, objekt } (ex. { quelle: "regel", typ: "ln_fehlt",
 * objekt: "<id>" }). `laufend` : les dossiers en cours [{ ablauf, anlass }] (pour ne jamais ouvrir deux fois le
 * même Ablauf pour le même objet). N'ÉCRIT RIEN : rend des propositions, chacune avec son niveau effectif.
 *  · « melden »  : l'étape qui porte l'Aufgabe du signal (toujours, sans réglage : renseigner n'est pas agir),
 *                 l'étape d'un lien `meldet`, et — à la fin d'un sous-Ablauf — l'étape qui l'avait ouvert ;
 *  · « starten » / « beenden » : par lien, au niveau effectif ; niveau 0 → rien.
 */
export function reaktion(verdrahtung, fakt, { einstellungen = {}, laufend = null } = {}) {
  const v = verdrahtung || { meldet: [], startet: [], signale: [] };
  const f = fakt || {};
  const quelle = text(f.quelle); const typ = text(f.typ); const objekt = text(f.objekt) || null;
  const schluessel = `${quelle}:${typ}`;
  const anlass = objekt ? `${typ}:${objekt}` : typ;
  const out = [];
  if (quelle === QUELLE.REGEL) {
    for (const m of v.meldet) if (m.signal === typ) out.push({ tun: "melden", ablauf: m.ablauf, nr: m.nr, funktion_id: m.funktion_id, aufgabe_id: m.aufgabe_id, anlass,
      sichtbarFuer: m.sichtbarFuer || [m.funktion_id] });
  }
  const offen = Array.isArray(laufend) ? laufend : null;
  if (quelle === QUELLE.ENDE) {
    for (const d of v.startet) if (d.wirkung === WIRKUNG.STARTET && d.nach === typ && quelleArt(d.von) === QUELLE.SCHRITT) {
      const [ablauf, nr] = quelleTyp(d.von).split("#");
      out.push({ tun: "melden", ablauf, nr: Number(nr), stand: "erledigt", draht: d.id, anlass });
    }
  }
  for (const d of v.startet) {
    if (d.von !== schluessel || (d.art && text(f.art) !== d.art)) continue;   // M9 L5b (30.11) : un lien à `art` ne vaut que pour un fait de la MÊME art ; un fait sans art (le serveur ne la voit pas) n'y répond jamais (hier : la source seule)
    const st = stufeVon(d, einstellungen);
    if (st.stufe === STUFE.AUS) continue;
    if (d.wirkung === WIRKUNG.MELDET) { out.push({ tun: "melden", ablauf: d.nach, nr: d.nr, draht: d.id, wenn: d.wenn, anlass }); continue; }
    // Un Ablauf par OBJET (S23, M3 28.11) : deux faits sur la même Schicht n'ouvrent pas deux dossiers.
    const objektVon = (k) => { const t = text(k); const i = t.indexOf(":"); return i < 0 ? null : t.slice(i + 1) || null; };
    const laeuft = offen ? offen.some((l) => text(l.ablauf) === d.nach
      && (text(l.anlass) === anlass || (!!objekt && objektVon(l.anlass) === objekt))) : null;
    if (d.wirkung === WIRKUNG.STARTET && laeuft === true) continue;   // déjà ouvert pour cet objet
    out.push({ tun: d.wirkung === WIRKUNG.STARTET ? "starten" : "beenden", ablauf: d.nach, draht: d.id, wenn: d.wenn,
      anlass, stufe: st.stufe, gewollt: st.gewollt, gruende: st.gruende, laufendGelesen: !!offen });
  }
  return Object.freeze({ fakt: schluessel, anlass, vorschlaege: Object.freeze(out), schreibt: false });
}

// ------------------------------------------------------------
//  Les décisions de la propriétaire (table tagesbericht_draht_entscheidungen, migration 20261128900200)
// ------------------------------------------------------------
/**
 * Fusionne les liens PROPOSÉS (le code, seule source) et les DÉCISIONS (la base : { draht_id, entscheidung, stufe }).
 * Un lien vaut (`geltend`) s'il est proposé ET décidé « ja » ; son réglage est le niveau décidé. Une décision
 * sur un id que le code ne propose plus est dite (`verwaist`), jamais appliquée. `entscheidungen` null = non lu :
 * rien ne vaut, et `gelesen` le dit — jamais « aucun lien » deviné.
 */
export function draehteMitEntscheidung(vorschlaege, entscheidungen) {
  const gelesen = Array.isArray(entscheidungen);
  const nachId = new Map((gelesen ? entscheidungen : []).filter((e) => e && text(e.draht_id)).map((e) => [text(e.draht_id), e]));
  const ids = new Set();
  const geltend = []; const abgelehnt = []; const offen = []; const einstellungen = {};
  for (const d of liste(vorschlaege)) {
    if (!d || !text(d.id)) continue;
    ids.add(text(d.id));
    const e = nachId.get(text(d.id));
    const wahl = e ? text(e.entscheidung) : "offen";
    if (wahl === "ja") {
      geltend.push(d);
      const st = Number(e.stufe);
      einstellungen[d.id] = Number.isInteger(st) ? st : STUFE_STANDARD;
    } else if (wahl === "nein") abgelehnt.push(d.id);
    else offen.push(d.id);
  }
  const verwaist = [...nachId.keys()].filter((id) => !ids.has(id)).sort();
  return Object.freeze({ gelesen, geltend: Object.freeze(gelesen ? geltend : []), einstellungen: Object.freeze(gelesen ? einstellungen : {}),
    abgelehnt: Object.freeze(abgelehnt), offen: Object.freeze(gelesen ? offen : liste(vorschlaege).map((d) => d && d.id).filter(Boolean)),
    verwaist: Object.freeze(verwaist) });
}
