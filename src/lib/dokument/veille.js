// ============================================================
//  K3 · 01.10.2026 : LA VEILLE DU DATENCENTER, ET LE PARCOURS D'UNE ANOMALIE.
//  (Concept Datencenter v3 §10 « Détecter les conflits » ; mission K3,
//  livrable ④.)
//
//  CE QU'ELLE DÉTECTE, ET SUR QUEL FAIT :
//   · `dublette_exakt`        deux pièces distinctes portent la même EMPREINTE
//                             des octets (SHA-256, défaut C6 : le niveau ① ne
//                             compare plus des identifiants) ;
//   · `dublette_wahrscheinlich` même fournisseur, même montant, même jour, ou
//                             même nom de fichier le même jour (niveaux ② à ④
//                             de `dateien/qualitaet.js`, sur l'identité
//                             économique que le lecteur porte) ;
//   · `ohne_zeiger`           une pièce LUE dont aucun Zeiger ouvert ne vise
//                             rien (des Zeiger non lus, `null`, ne se jugent pas) ;
//   · `zeiger_ohne_ziel`      un Zeiger ouvert vers une personne, un véhicule,
//                             une Schicht, une AKTE ou un Kasten que les
//                             sources ne connaissent pas (un index de cible
//                             non fourni ne se juge pas, et `stand` le dit) ;
//   · `ersetzte_fassung_in_gebrauch` une version remplacée encore visée par un
//                             Zeiger ouvert qui dit « aktuell » ;
//   · `rueckgabe_falsche_fassung` un retour signé rattaché à une autre version
//                             que celle du document ;
//   · `rueckgabe_offen`       un document envoyé dont le retour n'est pas là.
//
//  LE PARCOURS (constat, responsable, résolution proposée, décision, contrôle).
//  Chaque anomalie porte son identifiant DÉTERMINISTE, son responsable, une
//  résolution PROPOSÉE (jamais exécutée ici) et sa condition de contrôle. Elle
//  entre dans la file unique de décision (règle `dokument_auffaelligkeit`) :
//  une décision nommée la ferme, et sinon elle ne se ferme que quand la veille
//  RECALCULÉE ne la trouve plus ET que la source a répondu. Une tâche acceptée
//  ne vaut pas résolution.
//
//  Pur : aucune I/O, aucune horloge (l'instant vient de l'appelant).
// ============================================================

export const AUFFAELLIGKEIT = Object.freeze({
  DUBLETTE_EXAKT: "dublette_exakt",
  DUBLETTE_WAHRSCHEINLICH: "dublette_wahrscheinlich",
  OHNE_ZEIGER: "ohne_zeiger",
  ZEIGER_OHNE_ZIEL: "zeiger_ohne_ziel",
  ERSETZTE_FASSUNG: "ersetzte_fassung_in_gebrauch",
  RUECKGABE_FALSCHE_FASSUNG: "rueckgabe_falsche_fassung",
  RUECKGABE_OFFEN: "rueckgabe_offen",
});

/** La phrase allemande de chaque anomalie (clé de traduction), sa
 *  résolution proposée, et qui en répond. Aucune n'est exécutée ici. */
export const AUFFAELLIGKEIT_TEXT = Object.freeze({
  dublette_exakt: { text: "Zwei Dokumente haben dieselben Bytes", loesung: "Eines der beiden in den Papierkorb legen und die Zeiger auf das verbleibende setzen", verantwortlich: "teamleiter" },
  dublette_wahrscheinlich: { text: "Zwei Dokumente sehen wie dasselbe aus", loesung: "Beide ansehen und entscheiden, ob es dasselbe Dokument ist", verantwortlich: "teamleiter" },
  ohne_zeiger: { text: "Dokument ohne Zuordnung", loesung: "Einen Zeiger setzen oder einen Vorschlag bestätigen", verantwortlich: "teamleiter" },
  zeiger_ohne_ziel: { text: "Zeiger auf ein Objekt, das es nicht mehr gibt", loesung: "Den Zeiger mit Grund schließen oder auf das richtige Objekt setzen", verantwortlich: "teamleiter" },
  ersetzte_fassung_in_gebrauch: { text: "Eine ersetzte Fassung ist noch als aktuell zugeordnet", loesung: "Den Zeiger auf die geltende Fassung setzen oder die alte Fassung ausdrücklich festhalten", verantwortlich: "teamleiter" },
  rueckgabe_falsche_fassung: { text: "Rücklauf zu einer anderen Fassung als der des Dokuments", loesung: "Den Rücklauf der richtigen Fassung zuordnen oder neu anfordern", verantwortlich: "lnb" },
  rueckgabe_offen: { text: "Versandtes Dokument ohne Rücklauf", loesung: "Den Rücklauf beim Träger anfordern", verantwortlich: "lnb" },
});

export const KONTROLLE_SATZ = "Geschlossen, wenn die Neuberechnung die Auffälligkeit nicht mehr findet und die Quelle geantwortet hat.";

const txt = (v) => String(v == null ? "" : v).trim();
// l-revue-b (11.11.2026) — LE MÊME PLIAGE QUE LA RECHERCHE, et il compare ici
// des noms de PERSONNES, de FOURNISSEURS et de FICHIERS : forme composée (un
// nom venu de macOS/iOS est décomposé — « u » + tréma combinant), minuscules,
// et « ß » = « ss ». Sans lui, la personne du plan ne se reconnaissait pas dans
// celle du dépôt, et deux fois le MÊME Beleg n'était pas vu comme un doublon.
// ÉCRIT À L'IDENTIQUE dans `suche.js` et `vorschlaege.js` — ces trois modules de logique
// pure n'importent rien, et c'est ce qui les rend mesurables ; le banc
// `l-revue-b-1111/nfd-ss-vorschlaege-veille` compare les trois expressions
// caractère par caractère et rougit dès que l'une s'écarte.
const klein = (v) => txt(v).normalize("NFC").toLowerCase().replace(/ß/g, "ss");
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);

/** 24.12 — le nom que donne l'appareil (« IMG_0001.jpg », « Scan.pdf », « image (2).png ») ne dit rien du contenu : deux photos du même jour ne sont pas un doublon. */
const geraetename = (n) => /^(img|image|bild|foto|photo|scan|scanned|dokument|document|unbenannt|whatsapp image|pxl|dsc|dscn|p|file|download|screenshot)?[\s_\-.()0-9]*(\.[a-z0-9]{2,5})?$/.test(klein(n));
/** 24.12 — envoyé depuis moins de deux jours : le retour n'est pas en retard (le premier rappel de signature part aussi après 2 jours). Sans date ou sans jour connu : jugé comme avant. */
export const RUECKLAUF_TAGE = 2;
const nochFrisch = (am, heute) => { const a = tag(am), h = tag(heute); return !!a && !!h && (Date.parse(h) - Date.parse(a)) / 864e5 < RUECKLAUF_TAGE; };

function anomalie(art, schluessel, extra = {}) {
  const t = AUFFAELLIGKEIT_TEXT[art];
  return Object.freeze({
    id: `${art}:${schluessel}`, art, text: t.text,
    verantwortlich: t.verantwortlich,
    vorschlag: { text: t.loesung },
    kontrolle: KONTROLLE_SATZ,
    ...extra,
  });
}

/** L'index des objets que les sources connaissent, par nature. Une nature
 *  absente (`undefined` ou `null`) n'a pas été lue : ses Zeiger ne se jugent
 *  pas. */
const ARTEN_MIT_INDEX = ["person", "fahrzeug", "schicht", "akte", "kasten"];

/**
 *  LA VEILLE.
 *    veille(eintraege, { objekte, ausgangsdokumente })
 *  `objekte` : `{ person: Set, fahrzeug: Set, schicht: Set, akte: Set, kasten: Set }`
 *  (chacun facultatif) ; `ausgangsdokumente` : `state:dokumente` (ou `null`).
 *  Rend `{ anomalien, stand }`.
 */
export function veille(eintraege, { objekte = null, ausgangsdokumente = null, heute = null } = {}) {
  if (!Array.isArray(eintraege)) return { anomalien: null, stand: { gelesen: false, grund: "eintraege_nicht_gelesen" } };
  const liste = eintraege.filter((e) => e && !e.geloescht);
  const out = [];

  // ① L'EMPREINTE DES OCTETS.
  const jeHash = new Map();
  for (const e of liste) for (const d of Array.isArray(e.dateien) ? e.dateien : []) {
    if (!txt(d.hash)) continue;
    if (!jeHash.has(d.hash)) jeHash.set(d.hash, new Set());
    jeHash.get(d.hash).add(e.wurzel);
  }
  for (const [hash, w] of jeHash.entries()) {
    if (w.size > 1) out.push(anomalie(AUFFAELLIGKEIT.DUBLETTE_EXAKT, hash.slice(0, 16), { wurzeln: [...w].sort(), werte: { sha256: hash } }));
  }

  // ② L'IDENTITÉ ÉCONOMIQUE, ET LE NOM DU MÊME JOUR.
  const jeIdentitaet = new Map();
  for (const e of liste) {
    const a = e.anzeige || {};
    const t = tag(a.datum);
    const schl = [];
    if (txt(a.lieferant) && Number(a.betragCt) > 0 && t) schl.push(`b|${klein(a.lieferant)}|${Number(a.betragCt)}|${t}`);
    if (txt(e.name) && t && !geraetename(e.name)) schl.push(`n|${klein(e.name)}|${t}`);
    for (const s of schl) {
      if (!jeIdentitaet.has(s)) jeIdentitaet.set(s, new Set());
      jeIdentitaet.get(s).add(e.wurzel);
    }
  }
  const exakt = out.filter((x) => x.art === AUFFAELLIGKEIT.DUBLETTE_EXAKT).map((x) => new Set(x.wurzeln));   // 24.12 : aussi deux des TROIS copies exactes, déjà dites
  // l-revue-b (11.11.2026) : UNE PAIRE, UNE ANOMALIE. Deux pièces semblables
  // sur les DEUX critères (Lieferant+Betrag+Tag et nom+Tag) sortaient deux fois
  // sous le même `id` (clé React en double, deux faits identiques dans la file).
  // `merkmal` reste le premier critère (lecteurs existants) ; `merkmale` les dit tous.
  const jePaar = new Map();
  for (const [s, w] of jeIdentitaet.entries()) {
    const ws = [...w].sort();
    if (ws.length > 1 && !exakt.some((x) => ws.every((y) => x.has(y)))) {
      const k = ws.join("+"), m = s.startsWith("b|") ? "lieferant_betrag_tag" : "name_tag";
      if (!jePaar.has(k)) jePaar.set(k, { ws, merkmale: [] });
      if (!jePaar.get(k).merkmale.includes(m)) jePaar.get(k).merkmale.push(m);
    }
  }
  for (const [k, { ws, merkmale }] of jePaar.entries()) {
    const sortiert = [...merkmale].sort();
    out.push(anomalie(AUFFAELLIGKEIT.DUBLETTE_WAHRSCHEINLICH, k, { wurzeln: ws, werte: { merkmal: sortiert[0], merkmale: sortiert } }));
  }

  // ③ ④ LES ZEIGER : absents, ou vers rien.
  let nichtGeprueft = 0;
  for (const e of liste) {
    //  BUGS-947/S057-7 — UNE DONNÉE MALFORMÉE FAISAIT TOMBER TOUTE LA VEILLE.
    //  La garde ne regardait que `null`, alors que la ligne d'en dessous
    //  appelle `.filter` : un `zeiger` qui n'est PAS un tableau (une valeur
    //  abîmée, un objet écrit par une version ancienne) levait un TypeError et
    //  la veille entière s'arrêtait — toutes les anomalies des autres
    //  documents avec elle. Plus loin, la même lecture se garde déjà par
    //  `Array.isArray` (clause ⑤) : c'est le même contrat. Ce qu'on ne sait
    //  pas lire est COMPTÉ comme non vérifié, jamais comme vérifié sans
    //  anomalie.
    if (!Array.isArray(e.zeiger)) { nichtGeprueft += 1; continue; }
    const offen = e.zeiger.filter((z) => z && !z.geschlossenAm);
    if (!offen.length) out.push(anomalie(AUFFAELLIGKEIT.OHNE_ZEIGER, e.wurzel, { wurzeln: [e.wurzel] }));
    for (const z of offen) {
      const art = txt(z.ziel && z.ziel.art);
      if (!ARTEN_MIT_INDEX.includes(art)) continue;
      const idx = objekte && objekte[art] instanceof Set ? objekte[art] : null;
      if (!idx) continue;
      if (!idx.has(txt(z.ziel.id))) out.push(anomalie(AUFFAELLIGKEIT.ZEIGER_OHNE_ZIEL, `${e.wurzel}>${art}:${z.ziel.id}`,
        { wurzeln: [e.wurzel], werte: { ziel: { art, id: z.ziel.id } } }));
    }
  }

  // ⑤ LA VERSION REMPLACÉE ENCORE VISÉE COMME « aktuell ».
  for (const e of liste) {
    if (!txt(e.versionId) || !txt(e.aktuelleVersionId) || e.versionId === e.aktuelleVersionId) continue;
    const z = (Array.isArray(e.zeiger) ? e.zeiger : []).filter((x) => x && !x.geschlossenAm && x.bestaetigt === true
      && txt(x.version || "aktuell") === "aktuell" && ["decktSchichten", "weistNach", "betrifft"].includes(x.rolle));
    if (z.length) out.push(anomalie(AUFFAELLIGKEIT.ERSETZTE_FASSUNG, `${e.wurzel}#${e.versionId}`,
      { wurzeln: [e.wurzel], werte: { version: e.versionId, aktuell: e.aktuelleVersionId } }));
  }

  // ⑥ ⑦ LES RETOURS, lus chez les documents qui sortent.
  const ausgang = Array.isArray(ausgangsdokumente) ? ausgangsdokumente : null;
  // 24.12 : seule la DERNIÈRE version d'un document attend un retour ; celle qu'elle remplace n'attend plus rien
  const letzte = new Map();
  for (const d of ausgang || []) if (d && typeof d === "object") { const w = txt(d.wurzel) || txt(d.id); letzte.set(w, Math.max(letzte.get(w) || 0, Number(d.version) || 1)); }
  for (const d of ausgang || []) {
    if (!d || typeof d !== "object") continue;
    const w = txt(d.wurzel) || txt(d.id);
    const r = d.rueckgabe && typeof d.rueckgabe === "object" ? d.rueckgabe : null;
    if (r && r.version != null && d.version != null && Number(r.version) !== Number(d.version)) {
      out.push(anomalie(AUFFAELLIGKEIT.RUECKGABE_FALSCHE_FASSUNG, `${w}#${d.version}`,
        { wurzeln: [w], werte: { dokumentVersion: Number(d.version), rueckgabeVersion: Number(r.version) } }));
    }
    if (txt(d.zustand) === "gesendet" && !(r && txt(r.dateiId)) && (Number(d.version) || 1) >= letzte.get(w) && !nochFrisch(d.ausgabe && d.ausgabe.am, heute)) {
      out.push(anomalie(AUFFAELLIGKEIT.RUECKGABE_OFFEN, `${w}#${d.version}`,
        { wurzeln: [w], werte: { gesendetAm: d.ausgabe && txt(d.ausgabe.am) ? txt(d.ausgabe.am) : null } }));
    }
  }

  return {
    anomalien: out.sort((a, b) => a.id.localeCompare(b.id)),
    stand: {
      gelesen: true,
      eintraege: liste.length,
      zeigerNichtGelesen: nichtGeprueft,
      zielIndex: ARTEN_MIT_INDEX.filter((a) => objekte && objekte[a] instanceof Set),
      ausgangsdokumente: ausgang ? "gelesen" : "nicht_gelesen",
    },
  };
}

/** LA SOURCE `dokumentAuffaelligkeiten` DE LA FILE UNIQUE. `undefined` quand
 *  la veille n'a pas été mesurée (la file dit alors « nicht gemessen »). */
export function auffaelligkeitenQuelle(ergebnis) {
  if (!ergebnis || !Array.isArray(ergebnis.anomalien)) return undefined;
  return ergebnis.anomalien.map((a) => ({
    id: a.id, name: a.text, titel: a.text, grund: a.vorschlag.text, stand: a.art,
    betroffen: (a.wurzeln || []).map((w) => ({ wurzel: w })),
    person: "", tag: "", frist: "", autor: "", zeit: "",
  }));
}
