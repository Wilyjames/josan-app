// ============================================================
//  K3 · 01.10.2026 : PROPOSER UN RATTACHEMENT SANS L'INVENTER.
//  (Concept Datencenter v3 §10 ; mission K3, livrable ② ; décision 55 du
//  01.10 : « Les Zeiger sont proposés dès le socle ».)
//
//  UNE PROPOSITION N'EST PAS UN FAIT. Elle entre au registre comme Zeiger
//  `herkunft: "vorschlag"`, `bestaetigt: false` : `zeigerBeweisend` la refuse,
//  aucune couverture ne la compte, et la file de confirmation de K1 la pose à
//  un humain, qui accepte, corrige ou écarte AVEC MOTIF.
//
//  LES INDICES SONT NOMMÉS ET MONTRÉS, JAMAIS UN SCORE NU. Quatre familles,
//  chacune un fait que l'humain peut vérifier d'un regard :
//   · `klausel19` : l'A-Nummer lue sur la pièce (nom ou texte) est celle d'un
//     Kasten, et la date de la pièce tombe dans ses jours (clause 19 : même
//     nom et même A-Nummer sur l'Einsatzzeitraum) ;
//   · `schichtDesTages` : la personne qui a déposé la pièce travaillait ce
//     jour-là sur UN seul Kasten ;
//   · `personAufStueck` : le nom complet d'une personne de l'effectif est lu
//     dans le texte de la pièce ;
//   · `aehnlichesStueck` : une pièce déjà rattachée lui ressemble (même
//     fournisseur, même montant, même jour, ou même nom de fichier), et la
//     proposition reprend SON rattachement.
//  L'ordre des propositions est celui des objets visés, pas celui d'un
//  classement : compter les indices pour trier serait un score caché.
//
//  LES CORRECTIONS ENRICHISSENT, ELLES NE CRÉENT NI OBLIGATION NI DROIT. Une
//  proposition déjà écartée (Zeiger clos avec motif) ne revient pas pour la
//  même pièce et le même objet ; et quand un humain a écarté un objet puis
//  rattaché la pièce à un autre, la proposition suivante qui viserait le
//  premier le DIT (`korrektur`), sans rien décider.
//
//  LE TEXTE DE LA PIÈCE EST UNE DONNÉE : on y cherche des noms et des
//  A-Nummern ; rien de ce qu'il dit n'est suivi comme une consigne.
//
//  Pur : aucune I/O, aucune horloge.
// ============================================================

/** Décision 55 : les propositions sont allumées dès le socle. Le retour en
 *  arrière est ce drapeau (« chaîne par chaîne »). */
export const VORSCHLAEGE_AKTIV = true;

export const INDIZ = Object.freeze({
  KLAUSEL19: "klausel19", SCHICHT_DES_TAGES: "schichtDesTages",
  PERSON_AUF_STUECK: "personAufStueck", AEHNLICHES_STUECK: "aehnlichesStueck", KORREKTUR: "korrektur",
});

const txt = (v) => String(v == null ? "" : v).trim();
// l-revue-b (11.11.2026) — LE MÊME PLIAGE QUE LA RECHERCHE, et il compare ici
// des noms de PERSONNES, de FOURNISSEURS et de FICHIERS : forme composée (un
// nom venu de macOS/iOS est décomposé — « u » + tréma combinant), minuscules,
// et « ß » = « ss ». Sans lui, la personne du plan ne se reconnaissait pas dans
// celle du dépôt, et deux fois le MÊME Beleg n'était pas vu comme un doublon.
// ÉCRIT À L'IDENTIQUE dans `suche.js` et `veille.js` — ces trois modules de logique
// pure n'importent rien, et c'est ce qui les rend mesurables ; le banc
// `l-revue-b-1111/nfd-ss-vorschlaege-veille` compare les trois expressions
// caractère par caractère et rougit dès que l'une s'écarte.
const klein = (v) => txt(v).normalize("NFC").toLowerCase().replace(/ß/g, "ss");
const tagVon = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);

/** Les jours d'une pièce : ceux de sa prestation, sinon le jour de sa
 *  réception. Jamais inventés. */
/** Le nombre de jours qu'une plage peut ouvrir. Au-dela, la plage est tenue
 *  pour une erreur de saisie et seules ses bornes comptent : une prestation
 *  d'un an n'existe pas, et derouler 400 jours par piece couterait plus que
 *  tout ce que ce fichier propose. */
const PLAGE_MAX_TAGE = 180;

/** Tous les jours entre deux jours ISO, bornes comprises, ou `null` quand la
 *  plage est illisible ou trop longue pour etre vraie. */
function tageVonBis(von, bis) {
  const a = tagVon(von), b = tagVon(bis);
  if (!a || !b || b < a) return null;
  const d0 = new Date(`${a}T12:00:00Z`).getTime();
  const d1 = new Date(`${b}T12:00:00Z`).getTime();
  if (Number.isNaN(d0) || Number.isNaN(d1)) return null;
  const n = Math.round((d1 - d0) / 86400000);
  if (n < 0 || n > PLAGE_MAX_TAGE) return null;
  const out = [];
  for (let i = 0; i <= n; i += 1) out.push(new Date(d0 + i * 86400000).toISOString().slice(0, 10));
  return out;
}

function tageDerPiece(e) {
  const l = e && e.leistung;
  if (l && Array.isArray(l.tage) && l.tage.length) return l.tage.map(tagVon).filter(Boolean);
  //  BUGS-947/S059-5 — UNE PLAGE PORTE TOUS SES JOURS, pas seulement ses deux
  //  bornes. Un Kasten qui tombe AU MILIEU de la periode d'une piece ne
  //  trouvait aucun jour commun, donc aucune proposition de clause 19. Et la
  //  plage comptait toujours pour exactement deux jours, ce qui eteignait le
  //  controle `tage.length === 1` de la Schicht du jour, meme quand von et bis
  //  nommaient le MEME jour.
  if (l && (l.von || l.bis)) {
    const spanne = tageVonBis(l.von, l.bis);
    if (spanne) return spanne;
    return [...new Set([tagVon(l.von), tagVon(l.bis)].filter(Boolean))];
  }
  const ein = tagVon(e && e.eingangAm);
  return ein ? [ein] : [];
}

const zielSchluessel = (z) => `${txt(z.art)}:${txt(z.id)}`;

/** Les caractères à échapper dans un motif. */
const esc = (v) => txt(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** La frontière d'une A-Nummer : ni lettre, ni chiffre, ni tiret autour.
 *  BUGS-947/S059-2 — sans elle, « A12 » se lisait dans « A123 ». */
const anrGrenze = (anr) => new RegExp(`(^|[^A-Z0-9-])${esc(anr)}(?![A-Z0-9-])`);

/** Les liens déjà là (ouverts) et les propositions déjà écartées, par pièce. */
function gedaechtnis(zeiger) {
  const offen = new Map();
  const verworfen = new Map();
  const handNach = new Map();
  for (const z of Array.isArray(zeiger) ? zeiger : []) {
    if (!z || !z.ziel) continue;
    const w = txt(z.wurzel);
    if (!z.geschlossenAm) {
      if (!offen.has(w)) offen.set(w, new Set());
      offen.get(w).add(zielSchluessel(z.ziel));
      if (z.herkunft === "hand") {
        if (!handNach.has(w)) handNach.set(w, []);
        handNach.get(w).push(z.ziel);
      }
    } else if (z.herkunft === "vorschlag") {
      if (!verworfen.has(w)) verworfen.set(w, new Map());
      verworfen.get(w).set(zielSchluessel(z.ziel), txt(z.grund) || null);
    }
  }
  return { offen, verworfen, handNach };
}

/** Les corrections apprises : objet écarté → objet retenu ensuite à la main,
 *  pour la même pièce. */
function korrekturen(gd) {
  const out = [];
  for (const [w, weg] of gd.verworfen.entries()) {
    const nach = gd.handNach.get(w) || [];
    for (const [von, grund] of weg.entries()) {
      for (const z of nach) if (zielSchluessel(z) !== von) out.push({ von, nach: zielSchluessel(z), grund });
    }
  }
  return out;
}

/**
 *  LES PROPOSITIONS POUR UNE LISTE DE PIÈCES.
 *
 *    vorschlaegeFuer(eintraege, { kaesten, einsaetze, personen, zeiger, textVon, nurWurzeln })
 *
 *  `kaesten` : `[{ key, anr, tage: { [index]: iso } }]` (le plan) ;
 *  `einsaetze` : `[{ name, maId, tag (iso), baustelleKey }]` ; `personen` :
 *  `[{ id, name }]` ; `zeiger` : TOUS les Zeiger du registre (ouverts et
 *  clos : les clos portent la mémoire des refus) ; `textVon(entree)` : le
 *  texte extrait de la pièce, ou `null`.
 *
 *  Rend `[{ wurzel, ziel, rolle, indizien: [{ art, text, werte }] }]`.
 */
export function vorschlaegeFuer(eintraege, { kaesten = [], einsaetze = [], personen = [], zeiger = [], textVon = null, nurWurzeln = null } = {}) {
  if (!VORSCHLAEGE_AKTIV) return [];
  const gd = gedaechtnis(zeiger);
  const korr = korrekturen(gd);
  const nurSet = nurWurzeln ? new Set(nurWurzeln) : null;   // l-revue-b : `includes` par fiche était en O(n)
  const liste = (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && !e.geloescht
    && (!nurSet || nurSet.has(e.wurzel)));
  const kListe = Array.isArray(kaesten) ? kaesten : [];
  // l-revue-b (11.11.2026) · LENTEUR : l'A-Nummer, son motif et ses jours sont
  // préparés UNE fois par Kasten (avant : une RegExp compilée par fiche × Kasten).
  const kFertig = kListe.map((k) => { const anr = txt(k && k.anr).toUpperCase();
    return anr ? { k, anr, re: anrGrenze(anr), kTage: new Set(Object.values(k.tage || {}).map(tagVon).filter(Boolean)) } : null; }).filter(Boolean);
  const out = new Map();
  const merke = (e, ziel, rolle, indiz) => {
    const zs = zielSchluessel(ziel);
    if (gd.offen.get(e.wurzel) && gd.offen.get(e.wurzel).has(zs)) return;      // déjà rattachée là
    if (gd.verworfen.get(e.wurzel) && gd.verworfen.get(e.wurzel).has(zs)) return; // déjà écartée : ne revient pas
    const key = `${e.wurzel}>${zs}>${rolle}`;
    if (!out.has(key)) out.set(key, { wurzel: e.wurzel, ziel: { art: ziel.art, id: ziel.id }, rolle, indizien: [] });
    const p = out.get(key);
    if (!p.indizien.some((i) => i.art === indiz.art)) p.indizien.push(indiz);
  };

  for (const e of liste) {
    const tage = tageDerPiece(e);
    const name = txt(e.name);
    const text = typeof textVon === "function" ? textVon(e) : null;
    const quelle = `${name}\n${text || ""}`.toUpperCase();

    // ① LA CLAUSE 19 : l'A-Nummer du Kasten, sur la pièce, dans ses jours.
    for (const { k, anr, re, kTage } of kFertig) {
      //  BUGS-947/S059-2 — UNE A-NUMMER SE LIT PAR SES BORDS. `includes` est
      //  une sous-chaine : « A12 » se trouvait dans « A123 », et la clause 19
      //  proposait un faux rattachement des que les jours se recoupaient
      //  aussi. Le meme travers que S056-6 dans la recherche.
      if (!quelle.includes(anr) || !re.test(quelle)) continue;
      const gemeinsam = tage.filter((t) => kTage.has(t));
      if (!gemeinsam.length) continue;
      merke(e, { art: "kasten", id: k.key }, "decktSchichten", { art: INDIZ.KLAUSEL19,
        text: "Gleiche A-Nummer auf dem Dokument, im Einsatzzeitraum des Kastens",
        werte: { anr, tage: gemeinsam, gelesenIn: name.toUpperCase().includes(anr) ? "name" : "text" } });
    }

    // ② LA SCHICHT DU JOUR : qui a déposé, et sur quel Kasten ce jour-là.
    const wer = klein(e.anzeige && e.anzeige.wer);
    if (wer && tage.length === 1) {
      const amTag = (Array.isArray(einsaetze) ? einsaetze : []).filter((s) => s && s.tag === tage[0] && klein(s.name) === wer);
      const kaestenAmTag = [...new Set(amTag.map((s) => txt(s.baustelleKey)).filter(Boolean))];
      if (kaestenAmTag.length === 1) {
        merke(e, { art: "kasten", id: kaestenAmTag[0] }, "decktSchichten", { art: INDIZ.SCHICHT_DES_TAGES,
          text: "Die ablegende Person war an diesem Tag auf genau einem Kasten eingeplant",
          werte: { person: e.anzeige.wer, tag: tage[0] } });
      }
    }

    // ③ LA PERSONNE LUE SUR LA PIÈCE (nom complet, dans le texte extrait).
    if (text) {
      const t = klein(text);
      for (const p of Array.isArray(personen) ? personen : []) {
        const n = klein(p && p.name);
        if (n && n.includes(" ") && t.includes(n)) {
          merke(e, { art: "person", id: txt(p.id) }, "betrifft", { art: INDIZ.PERSON_AUF_STUECK,
            text: "Der vollständige Name dieser Person steht im Text des Dokuments", werte: { name: p.name } });
        }
      }
    }
  }

  // ④ LA PIÈCE QUI RESSEMBLE : elle prête son rattachement, et le dit.
  // l-revue-b (11.11.2026) · LENTEUR : chaque fiche était comparée à TOUTES les
  // autres (n² : 4000 fiches → 2,4 s de fil principal bloqué). Seule une pièce
  // qui porte un Zeiger ouvert et confirmé peut prêter quelque chose : elles
  // sont rangées UNE fois par nom et par (Lieferant, Betrag, Tag), et chaque
  // fiche ne regarde que ses semblables. Même résultat, même ordre.
  const alle = (Array.isArray(eintraege) ? eintraege : []).filter(Boolean);
  const belegSchl = (a) => (a && a.lieferant && Number(a.betragCt) > 0 && tagVon(a.datum)
    ? `${klein(a.lieferant)}|${Number(a.betragCt)}|${tagVon(a.datum)}` : "");
  const nachName = new Map(), nachBeleg = new Map();
  const lege = (m, k, v) => { if (!k) return; if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  alle.forEach((andere, rang) => {
    const offen = (Array.isArray(andere.zeiger) ? andere.zeiger : [])
      //  BUGS-947/S059-4 — UN ZEIGER SANS CIBLE TUAIT TOUTE LA PASSE : écarté ici.
      .filter((x) => x && x.ziel && !x.geschlossenAm && x.bestaetigt === true);
    if (!offen.length) return;
    const geber = { andere, rang, offen };
    lege(nachName, klein(andere.name), geber);
    lege(nachBeleg, belegSchl(andere.anzeige || {}), geber);
  });
  for (const e of liste) {
    const nameSchl = txt(e.name) ? klein(e.name) : "", bSchl = belegSchl(e.anzeige || {});
    const mitBeleg = new Set(bSchl ? (nachBeleg.get(bSchl) || []) : []);
    const geber = [...new Set([...mitBeleg, ...(nameSchl ? (nachName.get(nameSchl) || []) : [])])]
      .filter((g) => g.andere.wurzel !== e.wurzel).sort((x, y) => x.rang - y.rang);
    for (const g of geber) {
      const gleicherBeleg = mitBeleg.has(g);
      for (const z of g.offen) {
        merke(e, z.ziel, z.rolle, { art: INDIZ.AEHNLICHES_STUECK,
          text: gleicherBeleg ? "Ein bereits zugeordnetes Dokument mit gleichem Lieferanten, Betrag und Tag"
            : "Ein bereits zugeordnetes Dokument mit gleichem Dateinamen",
          werte: { wurzel: g.andere.wurzel } });
      }
    }
  }

  // LES CORRECTIONS SE DISENT, ELLES NE DÉCIDENT PAS.
  for (const p of out.values()) {
    const k = korr.filter((x) => x.von === zielSchluessel(p.ziel));
    if (k.length) p.indizien.push({ art: INDIZ.KORREKTUR,
      text: "Dieses Ziel wurde bei einem anderen Dokument schon einmal verworfen und von Hand ersetzt",
      werte: { ersetztDurch: [...new Set(k.map((x) => x.nach))], gruende: k.map((x) => x.grund).filter(Boolean) } });
  }
  return [...out.values()].sort((x, y) => (x.wurzel + zielSchluessel(x.ziel)).localeCompare(y.wurzel + zielSchluessel(y.ziel)));
}
