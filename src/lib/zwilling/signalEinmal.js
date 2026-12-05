// ============================================================
//  NETZ · LOT T3 (M10-A6, 04.12.2026) — UN FAIT = UN SEUL SIGNAL, QUI NE SONNE QU'UNE FOIS PAR PERSONNE.
//  Concept Josan-Netz §4, règles 2 et 3 (docs/KONZEPT-JOSAN-NETZ-2026-11-28.md) : « Glocke, file / Kompass,
//  Tagesbericht, TodoEcke, Postfach et Radar affichent le même signal, avec le même état. Un fait ne sonne qu'une
//  fois par personne. » — et le tableau des neuf doublons rattachés à une seule règle.
//  Anforderung (39) : « pas de doublons ni de bruit » ; Anforderung (160) : on ne fait JAMAIS taire une alerte.
//
//  CE QUE CE FICHIER FAIT, sous la clé `netz:signal_einmal_1204` (AUS = l'app d'hier, à l'octet) :
//   · il dit, pour une entrée de N'IMPORTE QUEL canal, de quel signal unique elle est le canal et pour quel objet
//     (`kanalSignal`) — l'id commun est `<typ>:<objet>`, la forme du registre (signalRegister.js) ;
//   · il replie la liste de la Glocke d'UNE personne : les cloches du même signal et du même objet deviennent UNE
//     ligne (`einmalFalten`). Rien n'est retiré ni caché pour de bon : si la cloche montrée disparaît, la suivante
//     reprend sa place ; ce que disaient les autres est repris sous « Auch gemeldet » ;
//   · il tient le MÊME ÉTAT : lire, accuser ou refuser la ligne montrée, c'est le faire pour toutes les cloches du
//     même fait (`einmalGeschwister`, comme le Fächer 477 de l'Administrator) ; `gemeinsamerStand` rend l'état unique
//     d'un signal à partir de ce que chaque canal en sait (« nicht gelesen » ne devient jamais « en ordre »).
//
//  UNE SEULE SOURCE : la table ci-dessous reprend, type par type, `KANAL_VORSCHLAEGE` du registre
//  (signalRegister.js) — le banc signal-einmal-1204.test.js échoue si une ligne manque ici ou là, ou si une cible
//  n'est pas un signal du registre. Elle y ajoute seulement COMMENT lire l'objet dans l'id de chaque canal (formes
//  relevées dans le code des émetteurs, citées en regard). Un objet illisible = pas d'id commun = JAMAIS de fusion
//  (dans le doute, ça sonne).
//
//  CE FICHIER EST PUR ET SANS IMPORT : ni React, ni I/O, ni horloge, ni écriture ; aucun nom de personne, aucune
//  table de paie. (Sans import à dessein : la Glocke est dans le paquet de base, le registre non.)
//  Jumelle serveur : supabase/migrations/20261204200600_netz_signal_einmal.sql (`netz_signal_einmal_von`,
//  `netz_signal_einmal_ausgabe`) — le banc PGlite compare les deux, cas par cas.
// ============================================================

/** La clé (serveur ET client). Absente, « aus », « AN », « true » : AUS. Seul « an » allume. */
export const SIGNAL_EINMAL_SCHALTER = "netz:signal_einmal_1204";

const text = (v) => (v == null ? "" : String(v).trim());

/** Les neuf signaux uniques du tableau des doublons (concept §4, règle 3), dans l'ordre du tableau. Liste FERMÉE. */
export const EINMAL_SIGNALE = Object.freeze([
  "fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab", "fahrzeug_bedarf", "material_rueckgabe_ueberfaellig",
  "bestand_niedrig", "material_nicht_bereit", "kraftstoff_offen", "beleg_fehlt", "rechnung_fehlt",
]);

/** Les canaux du concept (§4, règle 2) + l'écran Material (ses Vorschläge sont une des « familles » du tableau). */
export const EINMAL_KANAELE = Object.freeze(["glocke", "file", "kompass", "tagesbericht", "todo", "postfach", "radar", "material"]);

// ------------------------------------------------------------
//  LA GLOCKE. `id` d'une cloche = `quelle_id` de sa ligne (repository.js `zeileAlsMeldung`) = l'id de l'émetteur.
//   praefix : le début de l'id ; objekt : « teil » = le 1er segment après le préfixe, « rest » = tout le reste,
//   une fois l'ADRESSE de fin retirée (`:dispo:<rôle>`, `:ma:<id>`, `:konto:<id>`, `:dispo`, `:kf`).
//   Formes relevées (04.12, base ecb654f141) :
//    fz_tuev                    fz-tuev:<véhicule>:<tuevBis>:<palier|abgelaufen>:<adresse>      fuhrpark/components/FuhrparkWaechter.jsx l.65, serveur 20261130020000
//    fahrzeug_tuev              (RETIRÉ, décision M10 n° 73 : « Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen » est un refus
//                               adressé au demandeur, un fait distinct — il sonne séparément) → EINMAL_AUSGENOMMEN
//    fz_fuehrerschein           fz-fs:<maId>:<gueltigBis>:<palier|abgelaufen>:<adresse>         fuhrpark/fuehrerscheinWaechter.js l.36, serveur 20261130160100
//    fz_bedarf                  fz-bedarf:<lundi>:<maId>:<von>_<bis>:<adresse>                  fuhrpark/planBedarf.js l.60 / l.221
//    material_rueckgabe_faellig material-rg-faellig:<article>:<chantier>:<depuis>:(dispo|ma:<id>) notifications/ereignisse.js l.937
//    material_bestand_niedrig   material-bestand:<article>                                      notifications/ereignisse.js l.851
//    material_nicht_erhalten    mat-nicht-erhalten:<clé>                                        material/repository.js l.597
//    kraftstoff_anfrage         ks-anfrage:<demande>                                            kraftstoff/repository.js l.3911
//    tankbeleg_mahnung          ks-beleg-mahnung:<pièce|demande>:<jours>[:kf]                   kraftstoff/logic.js l.927
//    tankbeleg_fehlt            (aucun émetteur vivant : la démo seule) → jamais replié
// ------------------------------------------------------------
const GLOCKE = Object.freeze({
  fz_tuev: Object.freeze({ signal: "fahrzeug_tuev_laeuft_ab", praefix: "fz-tuev:", objekt: "teil" }),
  fz_fuehrerschein: Object.freeze({ signal: "fuehrerschein_laeuft_ab", praefix: "fz-fs:", objekt: "teil" }),
  fz_bedarf: Object.freeze({ signal: "fahrzeug_bedarf", praefix: "fz-bedarf:", objekt: "rest" }),
  material_rueckgabe_faellig: Object.freeze({ signal: "material_rueckgabe_ueberfaellig", praefix: "material-rg-faellig:", objekt: "rest" }),
  material_bestand_niedrig: Object.freeze({ signal: "bestand_niedrig", praefix: "material-bestand:", objekt: "rest" }),
  material_nicht_erhalten: Object.freeze({ signal: "material_nicht_bereit", praefix: "mat-nicht-erhalten:", objekt: "rest" }),
  kraftstoff_anfrage: Object.freeze({ signal: "kraftstoff_offen", praefix: "ks-anfrage:", objekt: "teil" }),
  tankbeleg_mahnung: Object.freeze({ signal: "beleg_fehlt", praefix: "ks-beleg-mahnung:", objekt: "teil" }),
  tankbeleg_fehlt: Object.freeze({ signal: "beleg_fehlt", praefix: null, objekt: null }),
});
/** Les lignes de `KANAL_VORSCHLAEGE` que le lot NE suit PAS, avec la décision qui les écarte (banc ① : le reste = le registre). */
export const EINMAL_AUSGENOMMEN = Object.freeze({
  "glocke:fahrzeug_tuev": "décision M10 n° 73 (04.12) : refus adressé au demandeur, fait distinct du TÜV qui expire",
});
/** Les types de Glocke qui sont le canal d'un des neuf signaux (liste FERMÉE, la même que le serveur). */
export const EINMAL_GLOCKE_TYPEN = Object.freeze(Object.keys(GLOCKE));

/** TodoEcke : `vorschlagKey` = `auto:<art>:<ref>` (todo/logic.js l.372, l.402, l.415). */
const TODO = Object.freeze({ anfrage: "kraftstoff_offen", beleg: "beleg_fehlt", re: "rechnung_fehlt" });
/** Écran Material : `typ` du Vorschlag (material/logic.js l.2735, l.2757). */
const MATERIAL = Object.freeze({ rueckgabe_faellig: "material_rueckgabe_ueberfaellig", nachbestellen: "bestand_niedrig" });
/** Domänen-Postfach Kraftstoff : sorte de l'entrée. */
const POSTFACH = Object.freeze({ tankgeld: "kraftstoff_offen", beleg: "beleg_fehlt" });

/**
 * La même table, à plat, sous la forme de `KANAL_VORSCHLAEGE` (`<canal>:<type>` → signal) : c'est elle que le banc
 * compare au registre. Aucune ligne ici qui ne soit là-bas, et l'inverse.
 */
export const EINMAL_KANAL_TYPEN = Object.freeze({
  ...Object.fromEntries(Object.entries(GLOCKE).map(([t, x]) => ["glocke:" + t, x.signal])),
  ...Object.fromEntries(Object.entries(TODO).map(([t, s]) => ["todo:auto:" + t, s])),
  ...Object.fromEntries(Object.entries(MATERIAL).map(([t, s]) => ["material:" + t, s])),
  ...Object.fromEntries(Object.entries(POSTFACH).map(([t, s]) => ["postfach:" + t, s])),
});

// L'adresse en fin d'id (la même règle au serveur : netz_signal_einmal_ausgabe). Pas de lookbehind (iOS).
const ADRESSE_ENDE = /:(dispo:[a-z0-9_]+|ma:[^:]+|konto:[0-9a-fA-F-]+|dispo|kf)$/;
/** L'ÉMISSION d'une cloche : son id sans l'adresse de fin. Deux lignes de la même émission = le même message,
 *  arrivé à la même personne par deux adresses (deux rôles, ou rôle + compte). */
export function glockeAusgabe(id) {
  const s = text(id);
  return s ? s.replace(ADRESSE_ENDE, "") : "";
}
// Un objet d'id commun : lisible, sans blanc, borné. Tout le reste = illisible = pas de fusion.
const OBJEKT_RE = /^[^\s]{1,140}$/;
const objektOderNull = (v) => { const s = text(v); return s && OBJEKT_RE.test(s) ? s : null; };
const sig = (signal, objekt, kanal) => {
  const o = objektOderNull(objekt);
  return Object.freeze({ signal, objekt: o, id: o ? `${signal}:${o}` : null, kanal });
};

/** Le signal d'une cloche (`{ id, typ }`, id = quelle_id), ou null si ce type n'est le canal d'aucun des neuf. */
export function glockeSignal(n) {
  const x = n && typeof n === "object" ? GLOCKE[text(n.typ)] : null;
  if (!x) return null;
  const roh = text(n.id);
  if (!x.praefix || !roh.startsWith(x.praefix)) return sig(x.signal, null, "glocke");
  const rest = glockeAusgabe(roh).slice(x.praefix.length);
  return sig(x.signal, x.objekt === "teil" ? rest.split(":")[0] : rest, "glocke");
}

/** L'objet « Rückgabe fällig » d'une position (article × chantier × depuis) : la formule de l'émetteur de la Glocke
 *  (`rueckgabeFaelligBasis`, notifications/ereignisse.js l.937), sans son préfixe. Sans article : null. */
export function rueckgabeObjekt({ artikelId, baustelle, seit, seitTag } = {}) {
  const a = text(artikelId);
  if (!a) return null;
  const tag = text(seitTag) || text(seit).slice(0, 10) || "ohne-datum";
  return `${a}:${String(baustelle || "").toLowerCase().replace(/\s+/g, "-")}:${tag}`;
}

/**
 * LE SIGNAL UNIQUE D'UNE ENTRÉE DE CANAL → `{ signal, objekt, id, kanal }`, ou null si l'entrée n'est le canal
 * d'aucun des neuf signaux. `id` (= `<signal>:<objekt>`) est null quand l'objet ne se lit pas : même signal, mais
 * jamais fusionné avec une autre entrée.
 *   glocke        { id (quelle_id), typ }
 *   file | kompass | tagesbericht   l'entrée de la file ({ regel, id: "<regel>:<clé>" }, entscheidungen.js `eintrag`) —
 *                 le Kompass et la tuile du Tagesbericht montrent ces mêmes entrées : même id par construction ;
 *   todo          { vorschlagKey: "auto:<art>:<ref>" } (ou une tâche reprise : { quelle|vorschlagKey }) ;
 *   material      le Vorschlag de l'écran ({ typ, artikelId, baustelle, key }) ;
 *   radar         une position du Rückgabe-Radar (`offeneRueckgaben` : { artikelId, baustelle, seit }) ;
 *   postfach      { art: "tankgeld" | "beleg", anfrageId | belegId }.
 */
export function kanalSignal(kanal, eintrag) {
  const k = text(kanal);
  const e = eintrag && typeof eintrag === "object" ? eintrag : null;
  if (!e) return null;
  if (k === "glocke") return glockeSignal(e);
  if (k === "file" || k === "kompass" || k === "tagesbericht") {
    const typ = text(e.regel) || text(e.typ);
    if (!EINMAL_SIGNALE.includes(typ)) return null;
    const id = text(e.id);
    return sig(typ, id.startsWith(typ + ":") ? id.slice(typ.length + 1) : null, k);
  }
  if (k === "todo") {
    const m = /^auto:([a-z_]+):(.*)$/.exec(text(e.vorschlagKey) || text(e.quelle));
    const signal = m ? TODO[m[1]] : null;
    // `#…` = le repli de todo/logic.js quand aucune référence n'existe : pas un objet.
    return signal ? sig(signal, m[2] && !m[2].startsWith("#") ? m[2] : null, k) : null;
  }
  if (k === "material") {
    const signal = MATERIAL[text(e.typ)];
    if (!signal) return null;
    if (signal === "bestand_niedrig") return sig(signal, e.artikelId, k);
    const letzter = text(e.key).split("|").pop();   // « rueckgabe_faellig|<article>|<chantier>|<depuis> »
    return sig(signal, rueckgabeObjekt({ artikelId: e.artikelId, baustelle: e.baustelle, seit: e.seit, seitTag: e.seitTag || (/^(\d{4}-\d{2}-\d{2}|ohne-datum)$/.test(letzter) ? letzter : "") }), k);
  }
  if (k === "radar") return sig("material_rueckgabe_ueberfaellig", rueckgabeObjekt(e), k);
  if (k === "postfach") {
    const signal = POSTFACH[text(e.art) || text(e.typ)];
    return signal ? sig(signal, signal === "beleg_fehlt" ? (e.belegId || e.anfrageId) : e.anfrageId, k) : null;
  }
  return null;
}

// ------------------------------------------------------------
//  LE MÊME ÉTAT. Le registre (§4) : neu → in_arbeit → erledigt, ou verworfen. Chaque canal dit ce qu'il sait ;
//  l'état du signal est le plus AVANCÉ — sauf qu'un canal qui n'a pas pu être lu empêche de dire « erledigt » ou
//  « verworfen » sans preuve : l'état reste celui des canaux lus, et `nichtGelesen` le dit (règle fixe 3).
// ------------------------------------------------------------
export const EINMAL_STAENDE = Object.freeze(["neu", "gesehen", "in_arbeit", "erledigt", "verworfen"]);
/** L'état d'une cloche : refusée → verworfen ; accusée → erledigt ; lue → gesehen ; sinon neu. */
export function glockeStand(n) {
  if (!n || typeof n !== "object") return null;
  if (n.abgelehnt_am) return "verworfen";
  if (n.bestaetigt_am) return "erledigt";
  return n.gelesen_am ? "gesehen" : "neu";
}
/**
 * `staende` : [{ kanal, stand }] — `stand` null / inconnu = ce canal n'a pas été lu.
 * → { stand, nichtGelesen: [canaux], kanaele: [canaux lus] }. Aucun canal lu : stand null (jamais « neu » deviné).
 */
export function gemeinsamerStand(staende) {
  const L = Array.isArray(staende) ? staende.filter((x) => x && typeof x === "object") : [];
  const gelesen = L.filter((x) => EINMAL_STAENDE.includes(text(x.stand)));
  const nichtGelesen = [...new Set(L.filter((x) => !EINMAL_STAENDE.includes(text(x.stand))).map((x) => text(x.kanal)).filter(Boolean))];
  const kanaele = [...new Set(gelesen.map((x) => text(x.kanal)).filter(Boolean))];
  if (!gelesen.length) return Object.freeze({ stand: null, nichtGelesen: Object.freeze(nichtGelesen), kanaele: Object.freeze(kanaele) });
  let rang = Math.max(...gelesen.map((x) => EINMAL_STAENDE.indexOf(text(x.stand))));
  // une clôture ne se déduit pas d'une lecture partielle
  if (nichtGelesen.length && rang >= EINMAL_STAENDE.indexOf("erledigt")) {
    const offen = gelesen.map((x) => EINMAL_STAENDE.indexOf(text(x.stand))).filter((r) => r < EINMAL_STAENDE.indexOf("erledigt"));
    rang = offen.length ? Math.max(...offen) : EINMAL_STAENDE.indexOf("in_arbeit");
  }
  return Object.freeze({ stand: EINMAL_STAENDE[rang], nichtGelesen: Object.freeze(nichtGelesen), kanaele: Object.freeze(kanaele) });
}

// ------------------------------------------------------------
//  LA GLOCKE D'UNE PERSONNE, REPLIÉE.
// ------------------------------------------------------------
const PRIO_RANG = Object.freeze({ kritisch: 3, hoch: 2, wichtig: 2, normal: 1, info: 0 });
const rang = (n) => PRIO_RANG[text(n && n.prioritaet)] ?? 0;
/** Encore à traiter (la règle du Fächer 477, repository.js `faecherZusammenfassen`). */
const zaehlt = (n) => !n.gelesen_am || (n.prioritaet === "kritisch" && !n.bestaetigt_am);
/** Laquelle montrer : d'abord celle qui reste à traiter, puis la plus urgente, puis la plus récente
 *  (Anforderung 39 : la nouvelle remplace l'ancienne — jamais au prix de la plus urgente). */
function vorrang(a, b) {
  const za = zaehlt(a) ? 1 : 0, zb = zaehlt(b) ? 1 : 0;
  if (za !== zb) return zb - za;
  if (rang(a) !== rang(b)) return rang(b) - rang(a);
  const ca = text(a.created_at), cb = text(b.created_at);
  if (ca !== cb) return ca < cb ? 1 : -1;
  return 0;
}
const AUCH_MAX = 3;
/** Ce que les cloches repliées disaient d'autre (titres distincts de celui de la ligne montrée), au plus trois. */
function auchGemeldet(kopf, rest) {
  const eigen = text(kopf.titel);
  const titel = [...new Set(rest.map((n) => text(n.titel)).filter((t) => t && t !== eigen))];
  if (!titel.length) return "";
  const mehr = titel.length > AUCH_MAX ? ` (+${titel.length - AUCH_MAX})` : "";
  return ` · Auch gemeldet: ${titel.slice(0, AUCH_MAX).join(" · ")}${mehr}`;
}

/**
 * La liste d'UNE personne (déjà filtrée pour elle par `list(who)`) → une ligne par signal et par objet.
 * Une cloche hors des neuf signaux, ou dont l'objet ne se lit pas, passe TELLE QUELLE (même objet JS). Un groupe
 * d'une seule cloche aussi. Un groupe de plusieurs : une COPIE de la cloche à montrer, à la place de la première
 * du groupe dans la liste, avec `signalEinmal` ({ id, signal, ids, weitere }) et, si les autres disaient autre
 * chose, « · Auch gemeldet: … » à la suite de son texte. Aucune entrée n'est modifiée en place.
 */
export function einmalFalten(liste) {
  const L = Array.isArray(liste) ? liste : [];
  const gruppen = new Map();
  for (const n of L) {
    const s = n && typeof n === "object" ? glockeSignal(n) : null;
    if (!s || !s.id) continue;
    const g = gruppen.get(s.id);
    if (g) g.glieder.push(n); else gruppen.set(s.id, { s, glieder: [n] });
  }
  if (![...gruppen.values()].some((g) => g.glieder.length > 1)) return L;   // rien à replier : la liste d'hier, la même
  const platz = new Map();
  const aus = [];
  for (const n of L) {
    const s = n && typeof n === "object" ? glockeSignal(n) : null;
    const g = s && s.id ? gruppen.get(s.id) : null;
    if (!g || g.glieder.length < 2) { aus.push(n); continue; }
    if (platz.has(s.id)) continue;
    platz.set(s.id, aus.length);
    const kopf = [...g.glieder].sort(vorrang)[0];
    const rest = g.glieder.filter((x) => x !== kopf);
    aus.push({
      ...kopf,
      text: text(kopf.text) + auchGemeldet(kopf, rest),
      signalEinmal: Object.freeze({ id: s.id, signal: s.signal, ids: Object.freeze(g.glieder.map((x) => String(x.id))), weitere: rest.length,
        // les clés d'arrivée (notifications/ankunft.js `ankunftSchluessel` : id|created_at) de TOUTES les cloches de la ligne :
        // une sœur qui reprend la place de la ligne retirée a déjà été vue (décision M10 n° 75 ; branchement : lot T3-bis)
        schluessel: Object.freeze(g.glieder.map((x) => String(x.id) + "|" + String(x.created_at || ""))) }),
    });
  }
  return aus;
}

/** Tous les ids qui disent LE MÊME fait que `id` dans la liste NON repliée — `id` compris. Hors des neuf signaux,
 *  ou objet illisible : le seul `id`. */
export function einmalGeschwister(liste, id) {
  const ziel = String(id == null ? "" : id);
  const L = Array.isArray(liste) ? liste : [];
  const mich = L.find((n) => n && String(n.id) === ziel) || null;
  const s = mich ? glockeSignal(mich) : null;
  if (!s || !s.id) return ziel ? [ziel] : [];
  const ids = L.filter((n) => { const x = n && typeof n === "object" ? glockeSignal(n) : null; return !!x && x.id === s.id; }).map((n) => String(n.id));
  return ids.length ? [...new Set([ziel, ...ids])] : [ziel];
}

/**
 * L'ACCROCHE (une ligne dans notifications/repository.js) : habille le dépôt BRUT de la Glocke.
 * `an()` = le lecteur de la clé (`schalterAn` de lib/schalterKarte.js), appelé À CHAQUE geste : clé AUS → la
 * fonction d'hier est appelée telle quelle et sa réponse rendue telle quelle (aucune lecture en plus, aucun
 * objet neuf). Clé AN :
 *   list(who)                       la liste d'hier, repliée par `einmalFalten` ;
 *   markGelesen / bestaetigen / ablehnen (who, id, …)   le geste d'hier, pour chaque cloche du même fait
 *                                   (la liste NON repliée d'hier dit lesquelles) ; la réponse rendue est celle de
 *                                   la cloche demandée. Si la liste ne se lit pas : le geste d'hier, seul.
 * Les autres gestes (rappel, corrections R7, « alle gelesen ») ne sont pas touchés.
 */
export function signalEinmalAnbringen(repo, an) {
  if (!repo || typeof repo !== "object" || repo.__signalEinmal) return repo;
  const ein = () => { try { return typeof an === "function" && an(SIGNAL_EINMAL_SCHALTER) === true; } catch { return false; } };
  const liste = repo.list;
  if (typeof liste !== "function") return repo;
  repo.list = async function list(who) {
    if (!ein()) return liste.call(this, who);
    return einmalFalten(await liste.call(this, who));
  };
  for (const name of ["markGelesen", "bestaetigen", "ablehnen"]) {
    const alt = repo[name];
    if (typeof alt !== "function") continue;
    repo[name] = async function geste(who, id, ...mehr) {
      if (!ein()) return alt.call(this, who, id, ...mehr);
      let ids = [String(id)];
      try { ids = einmalGeschwister(await liste.call(this, who), id); } catch (e) { console.warn("[signal-einmal] Geschwister nicht gelesen", e); }
      const eigene = await alt.call(this, who, id, ...mehr);
      // Une sœur qui refuse le geste (déjà retirée, autre règle) ne défait pas celui de la cloche demandée : elle
      // reste ouverte, et le repli la montrera — rien n'est déclaré traité sans l'être.
      for (const g of ids) if (g !== String(id)) { try { await alt.call(this, who, g, ...mehr); } catch (e) { console.warn("[signal-einmal] Geschwister", e); } }
      return eigene;
    };
  }
  Object.defineProperty(repo, "__signalEinmal", { value: true, enumerable: false });
  return repo;
}
