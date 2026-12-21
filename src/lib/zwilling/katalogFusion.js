// ============================================================
//  ZWILLING · Q-F EXÉCUTÉE — UNE LIGNE, DEUX FACES (M10, 04.12, lot T12 ; clé CLIENT zwilling:kette_fusion_1204, livrée AUS).
//  Concept Josan-Netz §5 « Fusion des doublons » et décision de la propriétaire du 30.11 (§13.1, Q-F) : « chaque modèle
//  “Ergänzung zur Kette” est fusionné avec sa chaîne du code — le modèle décrit, la chaîne exécute ».
//
//  Le catalogue (katalog.js) portait déjà les deux listes d'étapes côte à côte (`schritte` du modèle, `kettenSchritte` de la
//  chaîne) : qui les additionnait comptait deux fois le même travail, et rien ne disait quel départ ni quelle cloche vaut.
//  Ce fichier rend, pour CHAQUE modèle du tableau du §5 (29 lignes), LA ligne fusionnée :
//   · `beschreibt`  la face MODÈLE (fonctions, délais, garde-fous) — une entrée par étape du modèle ; une étape que la chaîne
//                   exécute porte `ausgefuehrtVon` { kette, schritt, bedingung } et `klingelt: "kette"` (la cloche de la chaîne
//                   vaut, l'étape du modèle ne sonne pas une seconde fois) ;
//   · `fuehrtAus`   la face EXÉCUTANTE — les codes des chaînes, leurs étapes PROPRES (celles qu'aucune étape du modèle ne
//                   décrit), les chaînes partagées (décrites une fois), ou, sans code de chaîne, le fichier du flux et les
//                   FAITS par lesquels ce flux se dit (liens « meldet » / « beendet » validés, fermetures observées) ;
//   · `start`       TOUS les départs de la ligne, rangés : le départ de SA chaîne (`kette`), les faits directs (`fakten`),
//                   les cadences (`kalender`), les suites d'un autre Ablauf (`folgen`) ; `doppelStart` dit quand la chaîne ET
//                   un fait direct démarrent la même ligne (un fait = un déclencheur : un seul des deux compte au serveur) ;
//   · `doppelGlocke` les étapes que le modèle ET la chaîne portent (une seule sonne : la chaîne).
//  LA PAIE RESTE UNE BOÎTE NOIRE : une ligne dont TOUTES les étapes sont « paie » (monatsabschluss_lohn, urlaub_antrag) a une
//  face exécutante opaque (`art: "blackbox"`) — ni étape, ni fait, ni appariement ; seul son nom et ses départs sont dits.
//
//  LE JUGE SUR L'ÉTAT RÉEL (`fusionLage`) : dossiers d'Ablauf en cours + chaînes du code en cours → les PAIRES (même ligne,
//  même objet), ce que la chaîne a déjà exécuté et que le modèle attend encore, les doubles sonneries en cours, les doubles
//  départs. Il ne rend que des ids d'Ablauf, des numéros d'étape, des codes et des nombres : jamais l'id d'une chaîne ni
//  l'Anlass d'un dossier (ils peuvent porter un nom). Ce qui n'a pas été lu se dit `gelesen: false`, jamais « en ordre ».
//
//  AUCUNE SOURCE RECOPIÉE : tout est dérivé du catalogue lu (katalogAktuell : 28.11, ou 04.12 sous zwilling:katalog_1204) et
//  des liens validés (drahtVorschlaege.js). PUR : ni React, ni I/O, ni horloge, ni écriture. Le jumeau n'écrit jamais.
//  Fiche : docs/schalter/zwilling-kette-fusion-1204.md.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { katalogAktuell, katalogGemeinsamAktuell, niveauMax } from "./katalog.js";
import { DRAHT_VORSCHLAEGE } from "./drahtVorschlaege.js";
import { T2_SCHALTER, T2_KETTEN } from "./drahtVorschlaege.js";   // M10-A16 (04.12) intégration 6, décision M10 39 : départs de chaîne vus du serveur sous T2 (hier : sans)
import { NETZ_EREIGNIS_GRUPPEN, anlassKennung } from "./netzLauf.js";

export const FUSION_SCHALTER = "zwilling:kette_fusion_1204";
/** La clé : seul « an » allume (absente, « aus », « AN », carte illisible : rien de ce fichier n'est lu par l'app). */
export function ketteFusionAn() {
  try { return schalterAn(FUSION_SCHALTER) === true; } catch { return false; }
}

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const frieren = (x) => Object.freeze(x);

/** Les sources qu'un passage du SERVEUR voit (netzLauf.js : glocke, kalender, ende, schritt, et les faits des groupes D2). */
export const QUELLE_SERVER = Object.freeze(["glocke", "kalender", "ende", "schritt", "ereignis"]);
const quelleArt = (von) => { const t = text(von); const i = t.indexOf(":"); return i < 0 ? t : t.slice(0, i); };
const quelleTyp = (von) => { const t = text(von); const i = t.indexOf(":"); return i < 0 ? "" : t.slice(i + 1); };

/** Un départ est-il vu du serveur ? `serverKetten` : les codes de chaîne dont le départ y est un fait (aucun sur la prod
 *  du 04.12 ; le lot T2, netz:kette_start_d2_1204, en ouvre deux). Un lien `serverPruefbar: false` n'y vaut jamais (G1). */
function serverSichtbar(d, serverKetten) {
  if (d.serverPruefbar === false) return false;
  const art = quelleArt(d.von); const typ = quelleTyp(d.von);
  if (art === "kette") return serverKetten.includes(typ);
  if (art === "ereignis") return NETZ_EREIGNIS_GRUPPEN.includes(typ.split(":")[0]);
  return QUELLE_SERVER.includes(art);
}

/**
 * Les lignes fusionnées. Sources par défaut : le catalogue LU et les liens du code ; on peut en passer d'autres
 * (`katalog`, `gemeinsam`, `draehte`, `serverKetten`) pour juger la même fusion contre une autre lecture.
 * Rend un tableau GELÉ, une ligne par modèle du tableau du §5, dans l'ordre des ids.
 */
export function fusionBauen({ katalog = katalogAktuell(), gemeinsam = katalogGemeinsamAktuell(), draehte = DRAHT_VORSCHLAEGE, serverKetten = [] } = {}) {
  const geteilt = new Map(liste(gemeinsam).map((g) => [g.kette, g]));
  const sk = liste(serverKetten).map(text);
  return frieren(liste(katalog).filter((z) => z && z.imParagraph5).map((z) => {
    const blackbox = z.schritte.length > 0 && z.schritte.every((s) => liste(s.schutz).includes("paie"));
    const eigene = liste(z.kette).filter((k) => !geteilt.has(k));
    const art = blackbox ? "blackbox" : eigene.length ? "kette" : "fluss";
    const fakten = blackbox ? [] : liste(draehte).filter((d) => d && (d.wirkung === "meldet" || d.wirkung === "beendet")
      && text(d.nach).split("#")[0] === z.id)
      .map((d) => frieren({ draht: d.id, von: d.von, wirkung: d.wirkung, nr: Number.isInteger(d.nr) ? d.nr : (Number(text(d.nach).split("#")[1]) || null) }));
    const beschreibt = z.schritte.map((s) => {
      const fakt = fakten.find((f) => f.wirkung === "meldet" && f.nr === s.nr) || null;
      return frieren({
        nr: s.nr, funktion: s.funktion, frist: s.frist, schutz: s.schutz, niveauMax: niveauMax(s),
        ende: blackbox ? null : s.ende,
        ausgefuehrtVon: !blackbox && s.kette ? frieren({ kette: s.kette, schritt: s.ketteSchritt, bedingung: s.bedingung }) : null,
        gemeldetVon: fakt ? fakt.von : null,
        klingelt: !blackbox && s.kette ? "kette" : "modell",
      });
    });
    const eigeneSchritte = blackbox ? [] : z.kettenSchritte.filter((k) => k.zu == null)
      .map((k) => frieren({ kette: k.kette, schritt: k.ketteSchritt, nr: k.nr, funktion: k.funktion, rolle: k.rolle, ende: k.ende, schutz: k.schutz, niveauMax: niveauMax(k) }));
    const starts = liste(draehte).filter((d) => d && d.wirkung === "startet" && d.nach === z.id).map((d) => {
      const qa = quelleArt(d.von);
      return frieren({ draht: d.id, von: d.von, art: qa, eigeneKette: qa === "kette" && eigene.includes(quelleTyp(d.von)),
        server: serverSichtbar(d, sk), schutz: frieren([...liste(d.schutz)]) });
    });
    const sKette = starts.filter((s) => s.eigeneKette);
    const sFakt = starts.filter((s) => !s.eigeneKette && ["glocke", "regel", "ereignis", "frist", "kette"].includes(s.art));
    return frieren({
      id: z.id, modell: z.id, ergaenzung: z.ergaenzung === true, art,
      beschreibt: frieren(beschreibt),
      fuehrtAus: frieren({
        blackbox,
        ketten: blackbox ? null : (z.kette ? frieren([...z.kette]) : null),
        geteilt: blackbox ? frieren([]) : frieren(liste(z.kette).filter((k) => geteilt.has(k))),
        fluss: z.fluss || null, motiv: z.motiv || null,
        schritte: frieren(eigeneSchritte), fakten: frieren(fakten),
      }),
      start: frieren({
        kette: frieren(sKette), fakten: frieren(sFakt),
        kalender: frieren(starts.filter((s) => s.art === "kalender")),
        folgen: frieren(starts.filter((s) => s.art === "ende" || s.art === "schritt")),
      }),
      // la chaîne ET un fait direct démarrent la même ligne : un seul compte (au serveur : `doppelStartServer` doit rester vide)
      doppelStart: frieren(sKette.length ? sFakt.map((f) => frieren([sKette[0].draht, f.draht])) : []),
      doppelStartServer: frieren(sKette.filter((k) => k.server).flatMap((k) => sFakt.filter((f) => f.server).map((f) => frieren([k.draht, f.draht])))),
      doppelGlocke: frieren(beschreibt.filter((s) => s.klingelt === "kette").map((s) => s.nr)),
      // la ligne comptée UNE fois : les étapes du modèle + les étapes propres de ses chaînes (les étapes partagées à part)
      einmal: beschreibt.length + eigeneSchritte.length,
      zweimal: z.schritte.length + z.kettenSchritte.length,
    });
  }));
}

let gebaut = null;   // la fusion du catalogue lu, construite à la première lecture sous AN ; refaite si le catalogue lu change
/** Les lignes fusionnées du catalogue lu, ou null sous AUS (rien n'est construit). */
export function fusionKatalog() {
  if (!ketteFusionAn()) return null;
  const k = katalogAktuell();
  const t2 = t2KetteStartAn();   // M10-A16 (04.12) décision M10 39 : sous netz:kette_start_d2_1204 AN, les départs des chaînes T2 sont des faits serveur (hier : aucun)
  if (!gebaut || gebaut.katalog !== k || gebaut.t2 !== t2) gebaut = { katalog: k, t2, zeilen: fusionBauen({ katalog: k, ...(t2 ? { serverKetten: [...T2_KETTEN] } : {}) }) };   // M10-A16 décision 39 : + t2, serverKetten (hier : fusionBauen({ katalog: k }))
  return gebaut.zeilen;
}
/** M10-A16 (04.12) décision M10 39 : la clé T2 du départ des chaînes (seul « an » ; toute erreur = AUS, la fusion d'hier). */
function t2KetteStartAn() {   // M10-A16 décision 39
  try { return schalterAn(T2_SCHALTER.ketteStart) === true; } catch { return false; }   // M10-A16 décision 39
}
/** La ligne fusionnée d'un Ablauf (null : clé AUS, Ablauf inconnu ou hors du tableau du §5). */
export function fusionZeile(id) {
  const z = fusionKatalog();
  return z ? (z.find((x) => x.id === text(id)) || null) : null;
}
/** Vrai dès que la fusion a été construite (banc : jamais sous AUS). */
export function fusionGebaut() { return gebaut !== null; }

/**
 * Le contrôle de la fusion. Rend { ok, fehler: [{ code, ref }], hinweise: [{ code, ref }] }.
 * fehler : une chaîne non partagée qui exécute deux lignes ; deux étapes de chaîne pour la même étape du modèle ; une étape
 * du modèle exécutée par une chaîne qui n'est pas celle de sa ligne ; une ligne de paie avec une face exécutante ; un double
 * départ VU DU SERVEUR. hinweise : double départ possible (app), double cloche évitée, ligne sans code de chaîne.
 */
export function fusionPruefen(zeilen) {
  const fehler = []; const hinweise = [];
  const von = new Map();
  for (const z of liste(zeilen)) {
    for (const k of liste(z.fuehrtAus.ketten)) {
      if (z.fuehrtAus.geteilt.includes(k)) continue;
      if (von.has(k)) fehler.push({ code: "kette_doppelt", ref: `${k}:${von.get(k)}+${z.id}` }); else von.set(k, z.id);
    }
    const gesehen = new Set();
    for (const s of z.beschreibt) {
      if (!s.ausgefuehrtVon) continue;
      const ref = `${z.id}#${s.nr}`;
      if (!liste(z.fuehrtAus.ketten).includes(s.ausgefuehrtVon.kette)) fehler.push({ code: "kette_fremd", ref });
      const key = `${s.ausgefuehrtVon.kette}.${s.ausgefuehrtVon.schritt}`;
      if (gesehen.has(key)) fehler.push({ code: "schritt_zweimal", ref: `${ref}:${key}` }); else gesehen.add(key);
      hinweise.push({ code: "doppelglocke_vermieden", ref });
    }
    if (z.art === "blackbox" && (z.fuehrtAus.ketten || z.fuehrtAus.schritte.length || z.fuehrtAus.fakten.length || z.doppelGlocke.length)) {
      fehler.push({ code: "blackbox_offen", ref: z.id });
    }
    for (const p of z.doppelStartServer) fehler.push({ code: "doppelstart_server", ref: `${z.id}:${p.join("+")}` });
    for (const p of z.doppelStart) hinweise.push({ code: "doppelstart_moeglich", ref: `${z.id}:${p.join("+")}` });
    if (z.art === "fluss") hinweise.push({ code: "ohne_kettencode", ref: z.id });
  }
  return { ok: fehler.length === 0, fehler, hinweise };
}

// ------------------------------------------------------------
//  LE JUGE SUR L'ÉTAT RÉEL
// ------------------------------------------------------------
const KENNUNG_MAX = 40;
const FERTIG = "erledigt";
/** La clé d'OBJET d'une chaîne du code : ce qui suit « <code>: » dans son id, sous la clé d'Anlass (convention D2, netzLauf). */
function ketteObjekt(k) {
  const id = text(k && k.id); const code = text(k && k.kette);
  return id.startsWith(`${code}:`) ? anlassKennung(id.slice(code.length + 1)) : "";
}
/** La clé d'Anlass d'un dossier `funktion_folge:<modell>:<clé>` (null si la forme n'est pas celle-là). */
function dossierTeile(d) {
  const m = /^funktion_folge:([a-z0-9_]{2,40}):([a-z0-9_]{2,40})$/.exec(text(d && d.id));
  return m ? { modell: m[1], anlass: m[2] } : null;
}
/** Même objet ? — la règle de netzLauf (`laeuft`) : clés égales, ou la clé du dossier finit par « _<clé d'objet> » ; une clé
 *  COUPÉE (40 signes) ne compte pas (deux objets voisins auraient la même). */
function gleichesObjekt(anlass, objekt) {
  return !!objekt && objekt.length >= 2 && objekt.length < KENNUNG_MAX && (anlass === objekt || anlass.endsWith(`_${objekt}`));
}

/** Les constats d'une étape fusionnée dans une paire (liste fermée). */
export const FUSION_BEFUND = Object.freeze({
  kette_fertig: "kette_fertig",     // la chaîne l'a exécutée, le modèle l'attend encore : à fermer, sans second travail
  beide_offen: "beide_offen",       // ouverte des deux côtés : deux cloches pour un travail (la chaîne sonne, le modèle aussi)
  modell_voraus: "modell_voraus",   // fermée au modèle, la chaîne ne l'a pas (encore) exécutée
  gleich: "gleich",                 // même état des deux côtés
  spaeter: "spaeter",               // pas encore à son tour au modèle, pas encore faite par la chaîne
});

/**
 * L'état réel, jugé. `laufend` : les dossiers d'Ablauf en cours, dans la forme du Cockpit ([{ kette: { id, abgebrochen },
 * lage: [{ nr, stand }] }]) ; `ketten` : TOUTES les chaînes du magasin ([{ id, kette, abgebrochen, schritte: [{ code, stand }] }]).
 * null (ou autre chose qu'un tableau) = non lu → { gelesen: false }. Rend des ids d'Ablauf, des numéros, des codes, des nombres.
 */
export function fusionLage({ zeilen, laufend, ketten } = {}) {
  if (!Array.isArray(zeilen) || !Array.isArray(laufend) || !Array.isArray(ketten)) return frieren({ gelesen: false });
  const paare = []; const ohneKette = []; const doppelStart = [];
  const proKette = new Map();
  for (const z of zeilen) {
    if (z.art !== "kette") continue;
    const eigene = liste(z.fuehrtAus.ketten).filter((k) => !z.fuehrtAus.geteilt.includes(k));
    const code = ketten.filter((k) => k && eigene.includes(text(k.kette)) && !k.abgebrochen);
    const dossiers = laufend.filter((l) => l && l.kette && !l.kette.abgebrochen && (dossierTeile(l.kette) || {}).modell === z.id);
    for (const l of dossiers) {
      const { anlass } = dossierTeile(l.kette);
      const k = code.find((c) => gleichesObjekt(anlass, ketteObjekt(c))) || null;
      if (!k) { ohneKette.push(z.id); continue; }
      proKette.set(k, (proKette.get(k) || 0) + 1);
      const schritte = z.beschreibt.filter((s) => s.ausgefuehrtVon && s.ausgefuehrtVon.kette === text(k.kette)).map((s) => {
        const ks = liste(k.schritte).find((x) => x && x.code === s.ausgefuehrtVon.schritt) || null;
        const ms = liste(l.lage).find((x) => x && x.nr === s.nr) || null;
        const standKette = ks ? text(ks.stand) || "offen" : null;
        const standModell = ms ? text(ms.stand) : null;
        const kFertig = standKette === FERTIG; const mFertig = standModell === FERTIG;
        const befund = kFertig && mFertig ? FUSION_BEFUND.gleich
          : kFertig ? FUSION_BEFUND.kette_fertig
            : mFertig ? FUSION_BEFUND.modell_voraus
              : standModell === "offen" || standModell === "wartet" ? FUSION_BEFUND.beide_offen : FUSION_BEFUND.spaeter;
        return frieren({ nr: s.nr, kette: s.ausgefuehrtVon.kette, schritt: s.ausgefuehrtVon.schritt, standKette, standModell, befund });
      });
      paare.push(frieren({ modell: z.id, kette: text(k.kette), schritte: frieren(schritte) }));
    }
    // deux dossiers du même modèle pour la MÊME chaîne : un double départ (une ligne, un objet, deux dossiers)
    for (const [k, n] of proKette) if (eigene.includes(text(k.kette)) && n > 1) doppelStart.push(frieren({ modell: z.id, kette: text(k.kette), dossiers: n }));
    proKette.clear();
  }
  const alle = paare.flatMap((p) => p.schritte);
  const zahl = (b) => alle.filter((s) => s.befund === b).length;
  return frieren({
    gelesen: true, paare: frieren(paare), doppelStart: frieren(doppelStart),
    ohneKette: frieren([...new Set(ohneKette)].sort()),
    zahlen: frieren({ paare: paare.length, ketteFertig: zahl(FUSION_BEFUND.kette_fertig), beideOffen: zahl(FUSION_BEFUND.beide_offen),
      modellVoraus: zahl(FUSION_BEFUND.modell_voraus), doppelStart: doppelStart.length, ohneKette: ohneKette.length }),
  });
}

/** Les textes de la carte (allemand simple, tutoiement — convention du Cockpit). Aucun nombre dans une phrase. */
export const FUSION_TEXT = Object.freeze({
  titel: "Ablauf und Kette: eine Zeile",
  was: "Der Ablauf beschreibt, die Kette der App führt aus. Hier siehst du jede Zeile einmal — mit einem Start und einer Glocke je Schritt. Nichts wird geändert.",
  zeigen: "Zeilen zeigen",
  zu: "Schließen",
  beschreibt: "Ablauf beschreibt",
  fuehrtAus: "Kette führt aus",
  fluss: "Ablauf der App ohne Ketten-Code",
  blackbox: "Lohn: nur der Name. Das Netz liest und führt hier nichts aus.",
  ein_start: "Ein Start",
  start_kette: "Die Zeile startet mit ihrer Kette.",
  doppelstart: "Zwei Auslöser für dieselbe Zeile: die Kette und ein Signal. Am Server zählt nur einer.",
  doppelglocke: "Diesen Schritt führt die Kette aus: es läutet nur die Kette.",
  laufend: "Was gerade läuft",
  kette_fertig: "Die Kette hat diesen Schritt erledigt. Im Ablauf ist er noch offen: bitte dort als erledigt melden — keine zweite Arbeit.",
  beide_offen: "Offen in der Kette und im Ablauf: dieselbe Arbeit, zwei Glocken.",
  modell_voraus: "Im Ablauf erledigt, in der Kette noch nicht.",
  doppelstart_laeuft: "Zwei laufende Abläufe für dieselbe Kette: ein Doppelstart.",
  ohne_kette: "Läuft ohne Kette der App: der Ablauf wird von Hand geführt.",
  alles_gleich: "Ablauf und Kette stehen gleich.",
  nichts_laeuft: "Keine dieser Zeilen läuft gerade mit ihrer Kette.",
  nicht_gelesen: "nicht gelesen",
  schritt: "Schritt",
  einmal: "Schritte, einmal gezählt",
});
