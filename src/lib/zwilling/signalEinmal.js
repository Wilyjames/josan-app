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
export function einmalFalten(liste, sicht = null) {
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
    const sichtbar = sicht ? g.glieder.filter(sicht) : [];   // 24.12 K7 : la tête est une cloche que la personne voit (notifications/repository.js glockeSicht)
    const kopf = [...(sichtbar.length ? sichtbar : g.glieder)].sort(vorrang)[0];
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
 *   halten()                        24.12.2026 (K7) : appelé AVANT la lecture de la liste, il garde l'heure du geste.
 *                                   Un geste fait sans réseau et rejoué porte l'heure du clic, pas celle du renvoi ;
 *                                   une sœur envoyée après le clic (`sah` = false) n'est pas touchée.
 *   sichtVon(who)                   24.12.2026 (K7) : null, ou « cette personne voit-elle cette cloche ? » ; la ligne
 *                                   repliée garde alors une cloche visible.
 */
export function signalEinmalAnbringen(repo, an, halten = null, sichtVon = null) {
  if (!repo || typeof repo !== "object" || repo.__signalEinmal) return repo;
  const ein = () => { try { return typeof an === "function" && an(SIGNAL_EINMAL_SCHALTER) === true; } catch { return false; } };
  const liste = repo.list;
  if (typeof liste !== "function") return repo;
  repo.list = async function list(who) {
    if (!ein()) return liste.call(this, who);
    return einmalFalten(await liste.call(this, who), sichtVon ? sichtVon(who) : null);
  };
  for (const name of ["markGelesen", "bestaetigen", "ablehnen"]) {
    const alt = repo[name];
    if (typeof alt !== "function") continue;
    repo[name] = async function geste(who, id, ...mehr) {
      if (!ein()) return alt.call(this, who, id, ...mehr);
      const h = halten ? halten() : null, tun = (g) => (h ? h.lauf(() => alt.call(this, who, g, ...mehr)) : alt.call(this, who, g, ...mehr));
      let ids = [String(id)];
      try { const l = await liste.call(this, who); ids = einmalGeschwister(h && Array.isArray(l) ? l.filter((n) => String(n && n.id) === String(id) || h.sah(n)) : l, id); } catch (e) { console.warn("[signal-einmal] Geschwister nicht gelesen", e); }
      const eigene = await tun(id);
      // Une sœur qui refuse le geste (déjà retirée, autre règle) ne défait pas celui de la cloche demandée : elle
      // reste ouverte, et le repli la montrera — rien n'est déclaré traité sans l'être.
      for (const g of ids) if (g !== String(id)) { try { await tun(g); } catch (e) { console.warn("[signal-einmal] Geschwister", e); } }
      return eigene;
    };
  }
  Object.defineProperty(repo, "__signalEinmal", { value: true, enumerable: false });
  return repo;
}

// ============================================================
//  LOT T3-bis (M40-T3B, 04.12.2026) — LA MÊME SOURCE, BRANCHÉE SUR LES AUTRES CANAUX.
//  Clé CLIENT `netz:signal_einmal_kanaele_1204` (AUS = l'app d'hier, à l'octet). Décisions M10 n° 74, 75, 76.
//   · `kanalKennung` : l'id commun d'une entrée de canal, en ne gardant que les objets qui sont des IDENTIFIANTS
//     (n° 76 : TodoEcke — jamais un texte libre ni un nom ; le repli `x.id || x.mitarbeiter` de todo/logic.js et
//     `x.key || x.baustelle` y mettent un nom quand l'id manque : refusé) ;
//   · `kanalStand` : ce que chaque canal accroché sait de l'état, pour `gemeinsamerStand` (un canal non lu → null :
//     jamais « erledigt » conclu sans lui) ;
//   · `einmalVorratZu` : l'accroche du Tagesbericht (une ligne dans tagesbericht/components/WochenVorrat.jsx) — la réserve de la KW
//     reconnaît l'Aufgabe de la TodoEcke qui dit LE MÊME fait, au lieu de proposer une seconde tâche ;
//   · `einmalKanalMarkieren` : l'accroche générique proposée aux modules des autres postes (arbitrage M3) — une
//     liste d'un canal, chaque entrée portant `signalEinmal` (id commun), les doublons du même fait repliés.
//  Toujours pur, sans import. La décision 75 (aucune carte « Neue Benachrichtigung » pour une sœur qui reprend la
//  place) est dans notifications/ankunft.js, sous la clé T3 (les lignes repliées n'existent que sous elle).
// ============================================================
/** La clé du lot T3-bis (client seulement). Seul « an » allume. */
export const SIGNAL_EINMAL_KANAELE_SCHALTER = "netz:signal_einmal_kanaele_1204";
/** Le lecteur de la carte, appelé à chaque usage : absent, en erreur, autre valeur que « an » → AUS. */
const kanaeleAn = (an) => { try { return typeof an === "function" && an(SIGNAL_EINMAL_KANAELE_SCHALTER) === true; } catch { return false; } };

// TodoEcke « Rechnung fehlt » : la clé de rechnungOffenListe (todo/logic.js) = `<semaine>|<n° de bloc>` — un identifiant ;
// le repli `x.baustelle` (un nom de chantier) n'a pas de « | » suivi d'un numéro : refusé.
const RE_KENNUNG = /^[0-9A-Za-z_-]{1,40}\|\d{1,4}$/;
/**
 * Décision M10 n° 76 : l'objet d'une entrée de la TodoEcke n'est accepté que s'il est un IDENTIFIANT.
 *  · auto:anfrage / auto:beleg : l'objet doit être EXACTEMENT le `refId` que la TodoEcke a posé sur la tâche (l'id
 *    de la demande) — sans refId (repli sur le nom du salarié) ou avec un autre : refusé ;
 *  · auto:re : la clé de bloc `<semaine>|<n>` seulement (jamais le nom du chantier).
 * → l'objet, ou null.
 */
export function todoKennung(e) {
  const s = kanalSignal("todo", e);
  if (!s || !s.objekt) return null;
  const art = /^auto:([a-z_]+):/.exec(text(e.vorschlagKey) || text(e.quelle));
  if (art && art[1] === "re") return RE_KENNUNG.test(s.objekt) ? s.objekt : null;
  return text(e.refId) && text(e.refId) === s.objekt ? s.objekt : null;
}

/** L'id commun d'une entrée de canal, objet IDENTIFIANT seulement (n° 76 pour la TodoEcke) ; null sinon. Les autres
 *  canaux : l'id de `kanalSignal`, sauf l'objet d'ensemble « gesamt » de la file (un compte, pas un objet). */
// Le Postfach Kraftstoff RÉEL (kraftstoff/kraftstoffPostfach.js l.47, l.51) : `{ art: "anfrage", id: "anf:<demande>" }` et
// `{ art: "beleg_fehlt", id: "feh:<demande>" }` — pas la forme `{ art: tankgeld|beleg }` de la table du registre (que
// `kanalSignal` garde, ligne pour ligne, pour le banc ①). L'objet est l'id de la demande, comme la Glocke et la TodoEcke.
const POSTFACH_ECHT = Object.freeze({ anfrage: ["kraftstoff_offen", "anf:"], beleg_fehlt: ["beleg_fehlt", "feh:"] });
export function kanalKennung(kanal, eintrag) {
  const k = text(kanal);
  const echt = k === "postfach" && eintrag && typeof eintrag === "object" ? POSTFACH_ECHT[text(eintrag.art)] : null;
  if (echt) { const id = text(eintrag.id); const s = id.startsWith(echt[1]) ? sig(echt[0], id.slice(echt[1].length), k) : null; return s && s.id ? s.id : null; }
  const s = kanalSignal(k, eintrag);
  if (!s || !s.id) return null;
  if (k === "todo") return todoKennung(eintrag) ? s.id : null;
  if ((k === "file" || k === "kompass" || k === "tagesbericht") && s.objekt === "gesamt") return null;
  return s.id;
}

/** L'état d'une Aufgabe (statuts de todo/ et koordination/) ; statut inconnu → null (non lu, jamais deviné). */
const TODO_STAND = Object.freeze({ offen: "neu", zugewiesen: "neu", in_arbeit: "in_arbeit", blockiert: "in_arbeit", unzureichend: "in_arbeit", geprueft: "erledigt", erledigt: "erledigt" });
/**
 * Ce qu'UN canal accroché sait de l'état d'un signal → un état de EINMAL_STAENDE, ou null = ce canal n'a pas été lu.
 *   glocke : `glockeStand` ; todo : le statut de la tâche ; file | kompass | tagesbericht : présent et mesuré = « neu »,
 *   « nicht gemessen » = null ; postfach | radar | material : `stand` s'il en porte un connu, sinon null.
 * À passer à `gemeinsamerStand` : [{ kanal, stand: kanalStand(kanal, e) }].
 */
export function kanalStand(kanal, e) {
  const k = text(kanal);
  if (!e || typeof e !== "object") return null;
  if (k === "glocke") return glockeStand(e);
  if (k === "todo") return TODO_STAND[text(e.status)] || null;
  if (k === "file" || k === "kompass" || k === "tagesbericht") return e.nichtGemessen ? null : "neu";
  return EINMAL_STAENDE.includes(text(e.stand)) ? text(e.stand) : null;
}

/** L'Aufgabe de `todos` qui dit le même fait que l'id commun `id` (n° 76 : objet identifiant seulement), ou null. */
export function einmalAufgabe(todos, id) {
  const ziel = text(id);
  if (!ziel || !Array.isArray(todos)) return null;
  for (const t of todos) if (t && typeof t === "object" && kanalKennung("todo", t) === ziel) return t;
  return null;
}

/**
 * La règle (3) du Tagesbericht, étendue (utilisée par `einmalVorratZu`, l'accroche posée ; vorrat.js n'est pas touché).
 * `alt` = aufgabeZurEntscheidung (lib/entscheidungen.js : refTabelle « entscheidungen », refId = id du fait), `an` = le
 * lecteur de la carte. Rend une fonction de MÊME contrat `(todos, id) → tâche | null` :
 *   · d'abord la réponse d'hier ; si elle trouve une tâche, c'est elle, telle quelle ;
 *   · clé AUS (ou lecteur absent / en erreur) : la réponse d'hier, telle quelle (même objet, même null) ;
 *   · clé AN, rien par la voie d'hier : la tâche de la TodoEcke qui dit le MÊME fait (`einmalAufgabe` sur l'id commun
 *     du fait de la file) — la ligne dit alors « Aufgabe läuft » et n'offre plus une seconde tâche.
 *     Ce que le texte d'hier (vorrat.js, règle (4)) refusait de deviner « par famille ou par texte » se lit désormais
 *     par l'id commun, objet identifiant seulement : rien n'est deviné.
 */
export function einmalAufgabeZu(alt, an) {
  if (typeof alt !== "function") return alt;
  return function aufgabeZurEntscheidung(todos, id) {
    const gestern = alt(todos, id);
    if (gestern) return gestern;
    if (!kanaeleAn(an)) return gestern;
    const sid = text(id);
    const regel = sid.split(":")[0];
    const kennung = kanalKennung("tagesbericht", { regel, id: sid });
    return (kennung && einmalAufgabe(todos, kennung)) || gestern;
  };
}

/**
 * L'ACCROCHE DU TAGESBERICHT, posée (une ligne, sur la ligne d'import de tagesbericht/components/WochenVorrat.jsx, qui y
 * rebaptise `wochenvorrat` ; vorrat.js reste PUR et garde ses deux imports, banc vorrat ⑧). `alt` = wochenvorrat (vorrat.js),
 * `an` = le lecteur de la carte. Rend une fonction de MÊME contrat :
 *   · clé AUS (ou lecteur absent / en erreur), Aufgaben non lues (`todos` pas un tableau) : la réserve d'hier, MÊME objet ;
 *   · clé AN : chaque fait SANS Aufgabe par la voie d'hier (règle (3) : refTabelle « entscheidungen », refId = id du fait)
 *     reçoit l'Aufgabe de la TodoEcke qui dit le MÊME fait (`einmalAufgabeZu`, objet identifiant seulement), sous la forme
 *     courte de vorrat.js ({ id, status, besitzerRolle }) → la ligne dit « Aufgabe läuft » et n'offre plus « Als Aufgabe ».
 *     Copie : rien n'est modifié en place ; aucun fait ajouté ni retiré, aucun compte changé.
 */
export function einmalVorratZu(alt, an) {
  if (typeof alt !== "function") return alt;
  const finden = einmalAufgabeZu(() => null, an);
  return function wochenvorrat(p) {
    const r = alt(p);
    const todos = p && typeof p === "object" ? p.todos : null;
    if (!kanaeleAn(an) || !Array.isArray(todos) || !r || !Array.isArray(r.funktionen)) return r;
    let neu = false;
    const funktionen = r.funktionen.map((f) => {
      const themen = (f.themen || []).map((th) => {
        const faelle = (th.faelle || []).map((fall) => {
          if (!fall || fall.aufgabe || fall.nichtGemessen) return fall;
          const t = finden(todos, fall.id);
          if (!t) return fall;
          neu = true;
          return { ...fall, aufgabe: { id: t.id || null, status: text(t.status) || null, besitzerRolle: text(t.besitzerRolle) || null } };
        });
        return { ...th, faelle };
      });
      return { ...f, themen };
    });
    return neu ? { ...r, funktionen } : r;
  };
}

/**
 * L'ACCROCHE GÉNÉRIQUE d'un canal (proposée aux modules des autres postes, une ligne chacun) : `liste` d'un canal →
 * clé AUS : la MÊME liste (même objet). Clé AN : une entrée par fait — chaque entrée qui est le canal d'un des neuf
 * signaux, objet identifiant, devient une COPIE portant `signalEinmal` ({ id, signal, kanal, ids }) ; les entrées
 * suivantes du même fait sont repliées dans la première (`ids` les nomme : rien n'est perdu). Les autres entrées
 * passent telles quelles. `idVon(e)` : l'identifiant de l'entrée dans son module (défaut : e.id, sinon e.key).
 */
export function einmalKanalMarkieren(kanal, liste, an, idVon = (e) => (e && (e.id ?? e.key ?? e.vorschlagKey)) ?? null) {
  if (!kanaeleAn(an) || !Array.isArray(liste)) return liste;
  const platz = new Map();
  const aus = [];
  for (const e of liste) {
    const id = e && typeof e === "object" ? kanalKennung(kanal, e) : null;
    if (!id) { aus.push(e); continue; }
    const eigen = String(idVon(e) ?? "");
    if (platz.has(id)) { aus[platz.get(id)].signalEinmal.ids.push(eigen); continue; }
    platz.set(id, aus.length);
    aus.push({ ...e, signalEinmal: { id, signal: id.split(":")[0], kanal: text(kanal), ids: [eigen] } });
  }
  for (const i of platz.values()) { Object.freeze(aus[i].signalEinmal.ids); Object.freeze(aus[i].signalEinmal); }
  return aus;
}

/**
 * L'accroche proposée à la TodoEcke (le miroir de celle du Tagesbericht) : `vorschlaege` (Vorschläge auto) → clé AUS :
 * la MÊME liste. Clé AN : sans les Vorschläge dont le fait a DÉJÀ une Aufgabe dans `todos` — prise par la voie de la
 * file (« Als Aufgabe » du Tagesbericht / de l'Entscheidungsfeld : refTabelle « entscheidungen », refId = id du fait)
 * ou par un autre Vorschlag repris (id commun, objet identifiant). Un Vorschlag sans identifiant (n° 76) reste.
 */
export function einmalOhneAufgabe(vorschlaege, todos, an) {
  if (!kanaeleAn(an) || !Array.isArray(vorschlaege) || !Array.isArray(todos)) return vorschlaege;
  const belegt = new Set();
  for (const t of todos) {
    if (!t || typeof t !== "object") continue;
    const ueberFile = text(t.refTabelle) === "entscheidungen" ? kanalKennung("file", { regel: text(t.refId).split(":")[0], id: text(t.refId) }) : null;
    const id = ueberFile || kanalKennung("todo", t);
    if (id) belegt.add(id);
  }
  if (!belegt.size) return vorschlaege;
  const aus = vorschlaege.filter((v) => { const id = v && typeof v === "object" ? kanalKennung("todo", v) : null; return !id || !belegt.has(id); });
  return aus.length === vorschlaege.length ? vorschlaege : aus;
}
