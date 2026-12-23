// ============================================================
//  L3 · 30.09.2026 — LA PASSERELLE DU FLUX CLASSIQUE (Wortlaut 266, §12).
//
//  « Les LN du flux classique (papier téléversé) y figurent comme les
//  digitaux : un seul endroit » (clause 266). Le flux classique n'est PAS
//  cassé : `state:ln` garde ses clés `<wtag>|<bi>|<jour>`, ses recs v1, ses
//  droits et ses exports. Ce fichier ne fait que LIRE, et il rend ce qu'il
//  lit sous la forme du Postfach.
//
//  ============================================================
//  LA TABLE D'ÉTATS EST CELLE DU §12 DU CONCEPT, PAS CELLE DU §5 DU PREMIER
//  JET. La révision du 30.09 corrige la traduction initiale « geprüft /
//  whatsapp / excel = akzeptiert » en toutes lettres : « les canaux et
//  exports ne suffisent pas à établir une décision ». Donc ici :
//
//   · `hochgeladen`, `digital` → REÇU, à contrôler. Une pièce est là ; rien
//     ne dit qu'elle a été acceptée.
//   · `geprueft` → contrôlé DANS LE FLUX CLASSIQUE, avec son auteur et sa
//     date QUAND ils existent ; sinon l'auteur et la date restent `null` et
//     le Postfach le dit. Une acceptation ancienne réellement enregistrée se
//     garde comme telle, avec sa provenance ; elle ne se reconstruit pas à
//     partir d'un libellé.
//   · `whatsapp` → un PARTAGE dans l'historique. Jamais une acceptation :
//     « l'envoi WhatsApp demandé ne prouve ni livraison ni lecture ».
//   · `excel` → un EXPORT dans l'historique. Jamais une acceptation :
//     « l'export Excel ne prouve pas une acceptation ».
//   · `abgelehnt` → un refus historique, avec son motif quand il existe.
//
//  ============================================================
//  UN LN, PAS UNE LIGNE PAR JOUR. Le flux classique écrit une entrée par
//  Schicht (« semaine, Kasten, jour »). Deux entrées qui portent le MÊME
//  fichier (`fileId`) et le même Kasten sont le MÊME Leistungsnachweis
//  déposé sur deux jours : elles se rapprochent sur une identité racine
//  unique, et les jours qu'elles couvrent s'additionnent. C'est la recette
//  du concept : « deux entrées classiques du même LN rapprochées sans
//  perte ». Sans fichier commun, chaque entrée reste son propre dossier —
//  le rapprochement ambigu ne se devine pas (§12 : « chaque entrée classique
//  ne devient pas arbitrairement un document distinct », et l'inverse non
//  plus).
//
//  CE FICHIER EST PUR. Aucune I/O, aucune horloge : la liste des Kästen
//  arrive de l'appelant, et `null` y veut dire « pas lu », jamais « vide ».
// ============================================================
import { dayDate, isoDay } from "../../lib/dates.js";
import { lnRecLeer } from "./logic.js"; import { lnRecZaehltNicht } from "./digitalOhneDokument.js";   // M3 08.12

const txt = (v) => String(v == null ? "" : v).trim();

/** Les états du flux classique, tels que `repository.js` les écrit. */
export const KLASSISCH_ZUSTAENDE = Object.freeze([
  "hochgeladen", "digital", "geprueft", "whatsapp", "excel", "abgelehnt",
]);

/** La lecture de chaque état, mot pour mot du §12 du concept.
 *  `kontrolle` : ce que l'état établit du CONTRÔLE MANAGER, et rien de plus.
 *  `empfangen` : une pièce est-elle arrivée ?
 *  `kanal`     : l'état ne dit-il qu'un canal ou un export ? */
export const KLASSISCH_LESUNG = Object.freeze({
  hochgeladen: { empfangen: true, kontrolle: "offen", kanal: null,
    text: "Empfangen — zu prüfen" },
  digital: { empfangen: true, kontrolle: "offen", kanal: null,
    text: "Empfangen — zu prüfen" },
  geprueft: { empfangen: true, kontrolle: "klassisch_geprueft", kanal: null,
    text: "Im klassischen Ablauf geprüft" },
  whatsapp: { empfangen: true, kontrolle: "offen", kanal: "whatsapp",
    text: "Im Verlauf als WhatsApp-Weitergabe vermerkt — keine Annahme" },
  excel: { empfangen: true, kontrolle: "offen", kanal: "excel",
    text: "Im Verlauf als Excel-Export vermerkt — keine Annahme" },
  abgelehnt: { empfangen: true, kontrolle: "abgelehnt", kanal: null,
    text: "Historische Ablehnung" },
});

/** La lecture d'un état inconnu. Elle ne retombe PAS sur « reçu » : un état
 *  que cette maison ne connaît pas n'établit rien, et le dire est la seule
 *  réponse honnête. */
export const KLASSISCH_UNBEKANNT = Object.freeze({
  empfangen: false, kontrolle: "unbekannt", kanal: null,
  text: "Unbekannter Zustand aus dem klassischen Ablauf",
});

/** R35 PF1 — la lecture d'un LN que la tafel a ACCEPTÉ (Vorschlag akzeptiert
 *  ou tous les jours cochés) : le contrôle est fait, par la tafel. */
export const TAFEL_AKZEPTIERT = Object.freeze({
  empfangen: true, kontrolle: "klassisch_geprueft", kanal: null,
  text: "Auf der LN-Tafel akzeptiert",
});

export const klassischLesung = (st) =>
  Object.prototype.hasOwnProperty.call(KLASSISCH_LESUNG, txt(st))
    ? KLASSISCH_LESUNG[txt(st)] : KLASSISCH_UNBEKANNT;

/**
 *  LES KÄSTEN DU PLAN, SOUS LA FORME QUE LA PASSERELLE ATTEND.
 *
 *  Pure : elle lit les semaines telles que `lnManagementListe` les lit déjà
 *  (`week.tag`, `week.monday`, `week.blocks[bi].titles[d]`,
 *  `.days[d].{kunde,anr}`) et n'invente rien. Une semaine sans `blocks` ne
 *  rend aucun Kasten ; `weeks` à `null` rend `null` — la différence entre
 *  « pas lu » et « lu, rien dedans » se garde jusqu'ici.
 */
export function kaestenAusWochen(weeks) {
  if (!Array.isArray(weeks)) return null;
  const out = [];
  for (const w of weeks) {
    if (!w || !Array.isArray(w.blocks)) continue;
    const wtag = txt(w.tag);
    w.blocks.forEach((b, bi) => {
      if (!b) return;
      const titel = (Array.isArray(b.titles) ? b.titles : []).map(txt).find(Boolean) || "";
      let kunde = "";
      let anr = "";
      const tage = {};
      const tageListe = Array.isArray(b.days) ? b.days : [];
      for (let d = 0; d < tageListe.length; d += 1) {
        const D = tageListe[d];
        if (!D) continue;
        if (!kunde) kunde = txt(D.kunde);
        if (!anr) anr = txt(D.anr);
        const iso = isoDay(dayDate(w.monday, d));
        if (iso) tage[d] = iso;
      }
      out.push({ key: `${wtag}|${bi}`, weekTag: wtag, bi, titel, kunde, anr, tage });
    });
  }
  return out;
}

/** L'index des Kästen par clé `<wtag>|<bi>`. `null` reste `null`. */
export function kastenIndex(kaesten) {
  if (!Array.isArray(kaesten)) return null;
  const m = new Map();
  for (const k of kaesten) if (k && txt(k.key)) m.set(txt(k.key), k);
  return m;
}

/** La clé v1 découpée : `<wtag>|<bi>|<jour>`. Une clé « …|box » n'est PAS un
 *  Nachweis déposé : c'est la confirmation d'un Leistungszeitraum par le
 *  LN-Management, et elle n'apporte aucune pièce. Elle est écartée, et dite. */
export function klassischSchluessel(key) {
  const teile = txt(key).split("|");
  if (teile.length < 3) return null;
  const tag = teile.slice(0, teile.length - 2).join("|");
  const bi = Number(teile[teile.length - 2]);
  const d = teile[teile.length - 1];
  if (!tag || !Number.isInteger(bi) || bi < 0) return null;
  if (d === "box") return { art: "box", tag, bi, d: null, kastenKey: `${tag}|${bi}` };
  const tagNr = Number(d);
  if (!Number.isInteger(tagNr) || tagNr < 0 || tagNr > 6) return null;
  return { art: "tag", tag, bi, d: tagNr, kastenKey: `${tag}|${bi}` };
}

/**
 *  LA PASSERELLE. Rend `{ eintraege, gelesen, boxen, unlesbar }`.
 *
 *  `lnState` est la carte brute de `state:ln`. `null` (jamais lue) rend
 *  `gelesen: false` et AUCUNE entrée : « une source non lue se dit
 *  nicht gemessen », elle ne rend pas zéro (n°450).
 *
 *  `kaesten` est la liste rendue par `kaestenAusWochen`. `null` quand le plan
 *  n'a pas été lu : les entrées sortent alors SANS chantier ni période du
 *  plan, et `planGelesen: false` le dit. Le rec, lui, porte parfois sa propre
 *  période (`rec.zeitraum`, clause 61) et son propre nom de chantier
 *  (`rec.baustelle`, A10) : ceux-là se lisent toujours.
 */
/** REV-LN 1111 · D6 — les composantes « partagent une pièce » par Kasten
 *  (union-find), indépendantes de l'ordre des clés. Rend `sig → signature du
 *  groupe` ; la signature est `kastenKey#<1re pièce de la 1re entrée vue>`. */
function lnPieceKomponenten(lnState) {
  const vater = new Map(), erst = new Map();
  const finde = (x) => { let r = x; while (vater.get(r) !== r) r = vater.get(r); let y = x; while (vater.get(y) !== r) { const n = vater.get(y); vater.set(y, r); y = n; } return r; };
  const neu = (x) => { if (!vater.has(x)) vater.set(x, x); };
  const reihe = [];
  for (const key of Object.keys(lnState || {})) {
    const rec = lnState[key];
    if (!rec || typeof rec !== "object" || lnRecLeer(rec)) continue;
    const s = klassischSchluessel(key);
    if (!s || s.art === "box") continue;
    const ids = (Array.isArray(rec.dateien) && rec.dateien.length
      ? rec.dateien.filter((x) => x && txt(x.fileId)).map((x) => txt(x.fileId))
      : (txt(rec.fileId) ? [txt(rec.fileId)] : [])).map((f) => `${s.kastenKey}#${f}`);
    if (!ids.length) continue;
    ids.forEach(neu);
    for (const x of ids.slice(1)) { const a = finde(ids[0]), b = finde(x); if (a !== b) vater.set(b, a); }
    reihe.push(ids[0]);
  }
  for (const x of reihe) { const r = finde(x); if (!erst.has(r)) erst.set(r, x); }
  return (sig) => (vater.has(sig) ? erst.get(finde(sig)) || sig : sig);
}

export function ausKlassisch(lnState, { kaesten = null, tafel = null } = {}) {
  const gelesen = !!lnState && typeof lnState === "object";
  const idx = kastenIndex(kaesten);
  const planGelesen = idx !== null;
  if (!gelesen) return { eintraege: [], gelesen: false, planGelesen, boxen: 0, unlesbar: 0 };

  // Le rapprochement des entrées d'un même LN : même Kasten ET même fichier.
  const gruppen = new Map();
  let boxen = 0;
  let unlesbar = 0;
  // S160-4 : `kastenKey#fileId` → la signature du groupe qui porte deja cette
  // piece. Une piece appartient a UN document, dans UN Kasten.
  const komponente = lnPieceKomponenten(lnState);   // REV-LN 1111 · D6

  for (const key of Object.keys(lnState)) {
    const rec = lnState[key];
    if (!rec || typeof rec !== "object") { unlesbar += 1; continue; }
    if (lnRecLeer(rec)) continue;   // 05.11.2026 : la coquille gardée n'est ni un dossier ni une pièce illisible
    if (lnRecZaehltNicht(rec)) continue;   // M3 08.12 : « digital » sans document (AN) et la coquille 1208 ne sont pas un dossier reçu
    const s = klassischSchluessel(key);
    if (!s) { unlesbar += 1; continue; }
    if (s.art === "box") { boxen += 1; continue; }

    const dateien = Array.isArray(rec.dateien) && rec.dateien.length
      ? rec.dateien.filter((x) => x && txt(x.fileId)).map((x) => ({ fileId: txt(x.fileId), fname: txt(x.fname) }))
      : (txt(rec.fileId) ? [{ fileId: txt(rec.fileId), fname: txt(rec.fname) }] : []);
    // La signature du rapprochement : le Kasten et la PREMIÈRE pièce. Sans
    // pièce, l'entrée reste seule — deux jours sans fichier ne sont pas la
    // preuve d'un même document.
    // 16.10.2026 (BUGS-947 S160-4) — DEUX ENTREES QUI PARTAGENT UNE PIECE
    // SONT LE MEME DOCUMENT. La signature ne retenait que la PREMIERE piece :
    // un jour depose avec [f1, f2] et un autre avec [f2] portaient deux
    // signatures differentes (`#f1` et `#f2`) et faisaient deux dossiers pour
    // un seul document — alors que f2 les relie. On cherche donc chaque
    // fileId dans les signatures deja vues, et on rejoint la premiere qui
    // reconnait l'une des pieces ; sinon on ouvre la sienne. Sans piece, rien
    // ne change : l'entree reste seule, deux jours sans fichier ne sont pas
    // la preuve d'un meme document.
    // REV-LN 1111 · D6 — la relation « partage une pièce » est TRANSITIVE : [f1],
    // [f2], puis [f1,f2] faisaient 2 dossiers, et 1 dans l'autre ordre. La
    // composante entière (précalculée par `komponente`) donne la signature :
    // celle de sa première entrée rencontrée, comme avant quand rien ne bougeait.
    const gid = dateien.length ? komponente(`${s.kastenKey}#${dateien[0].fileId}`) : `${s.kastenKey}#${s.d}`;

    const kasten = idx ? idx.get(s.kastenKey) || null : null;
    const iso = kasten && kasten.tage && Object.prototype.hasOwnProperty.call(kasten.tage, s.d)
      ? kasten.tage[s.d] : null;

    const vorher = gruppen.get(gid);
    const lesung = klassischLesung(rec.st);
    const eintrag = vorher || {
      id: `kl:${gid}`,
      kastenKey: s.kastenKey, weekTag: s.tag, bi: s.bi,
      schluessel: [], tage: [], tageNr: [],
      dateien: [], zustaende: [],
      // Le chantier vient du PLAN quand il est lu ; le nom que le dépôt porte
      // (`rec.baustelle`, A10) voyage à côté et sert à voir l'écart.
      kasten,
      baustelleGemeldet: txt(rec.baustelle) || null,
      kunde: kasten ? txt(kasten.kunde) || null : null,
      anr: kasten ? txt(kasten.anr) || null : null,
      titel: kasten ? txt(kasten.titel) || null : (txt(rec.baustelle) || null),
      zeitraum: rec.zeitraum && txt(rec.zeitraum.von) && txt(rec.zeitraum.bis)
        ? { von: txt(rec.zeitraum.von), bis: txt(rec.zeitraum.bis) } : null,
      empfangAm: txt(rec.ts) || null,
      wer: txt(rec.wer) || null, ...(txt(rec.werId) ? { werId: txt(rec.werId) } : {}),   // M3 GROS-3 n°2 : l'id de qui a remis (absent = comme hier)
      quelle: txt(rec.quelle) || null,
      motiv: null, grund: null,
      ablehnungen: Number(rec.anzahlAblehnungen) > 0 ? Number(rec.anzahlAblehnungen) : 0,
      lesung,
    };
    eintrag.schluessel.push(key);
    eintrag.tageNr.push(s.d);
    if (iso) eintrag.tage.push(iso);
    for (const f of dateien) if (!eintrag.dateien.some((x) => x.fileId === f.fileId)) eintrag.dateien.push(f);
    eintrag.zustaende.push(txt(rec.st));
    // L'entrée la PLUS RÉCENTE porte l'état du dossier : le flux classique
    // écrit un rec par jour, et le dernier geste fait foi (la même règle que
    // `lnManagementListe` applique déjà à l'horodatage).
    if (txt(rec.ts) && (!eintrag.empfangAm || txt(rec.ts) >= eintrag.empfangAm)) {
      eintrag.empfangAm = txt(rec.ts);
      eintrag.lesung = lesung;
      eintrag.wer = txt(rec.wer) || eintrag.wer;
    }
    if (txt(rec.st) === "abgelehnt") {
      eintrag.motiv = txt(rec.motiv) || eintrag.motiv;
      eintrag.grund = txt(rec.grundId) || eintrag.grund;
    }
    if (!eintrag.zeitraum && rec.zeitraum && txt(rec.zeitraum.von) && txt(rec.zeitraum.bis)) {
      eintrag.zeitraum = { von: txt(rec.zeitraum.von), bis: txt(rec.zeitraum.bis) };
    }
    gruppen.set(gid, eintrag);
  }

  // R35 · 28.10.2026 (PF1) — LE STATUT DE LA BOX EST CELUI DE LA TAFEL. Le
  // Postfach disait « Empfangen — zu prüfen » d'un LN que la tafel disait
  // « akzeptiert » (la confirmation de la box, clé « …|box », ne se lisait
  // pas ici). `tafel` est la lecture de la tafel elle-même (lnTafelStand.js,
  // par `lnBaustellenboxen`) : quand elle tranche, le Postfach dit la même
  // chose ; sinon la lecture du rec reste.
  const vonTafel = (e) => {
    const t = tafel instanceof Map ? tafel.get(e.kastenKey) : null;
    if (!t) return e.lesung;
    if (t.lnStatus === "akzeptiert") return TAFEL_AKZEPTIERT;
    // 23.12.2026 (S5-LAGE) : « abgelehnt » der Tafel heisst nur, dass EIN Tag der Woche abgelehnt ist. Ein anderer Tag, dessen
    // Nachweis angenommen ist, bleibt angenommen ; sonst fehlte er im Radar (« LN fehlt »), in Josan und in der Lage.
    if (t.lnStatus === "abgelehnt") return e.lesung && e.lesung.kontrolle === "klassisch_geprueft" && !e.zustaende.includes("abgelehnt") ? e.lesung : KLASSISCH_LESUNG.abgelehnt;
    return e.lesung;
  };
  const eintraege = [...gruppen.values()].map((e) => ({
    ...e,
    lesung: vonTafel(e),
    // qui a accepté sur la tafel, et quand — la remise garde, elle, son déposant
    ...(tafel instanceof Map && tafel.get(e.kastenKey) && tafel.get(e.kastenKey).lnStatus === "akzeptiert"
      ? { tafelVon: tafel.get(e.kastenKey).von || null, tafelAm: tafel.get(e.kastenKey).am || null } : {}),
    tage: [...new Set(e.tage)].sort(),
    tageNr: [...new Set(e.tageNr)].sort((a, b) => a - b),
    schluessel: e.schluessel.slice().sort(),
  }));
  return { eintraege, gelesen: true, planGelesen, boxen, unlesbar };
}
