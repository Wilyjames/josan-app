// ============================================================
//  WORTLAUT 515 (08.10.2026) : LA PARTIE PURE DE « SUPPRIMER TOUTE LA
//  PLANIFICATION DE LA KW 41 ».
//
//  Proprietaire, CEO, 08.10.2026 à 17 h 00 : « supprime completement toute la
//  planification du kw41..suoprime complement tout les baustelle tout tout
//  ce qui s y refere pour le kw41 ».
//
//  CE FICHIER NE LIT AUCUNE BASE. Il reçoit les valeurs déjà lues (clé par
//  clé, déjà parsées) et rend le PLAN : pour chaque clé, le geste (vider,
//  retirer les entrées de la semaine, garder), les comptes, la nouvelle
//  valeur quand il y en a une, et ce qui est LISTÉ À PART et gardé. L'outil
//  `scripts/dispo/kw41-loeschen.mjs` l'importe pour parler à la base ; le banc
//  `wortlaut-515-kw41-loeschen.test.js` l'importe pour le lire sans base.
//
//  LA RÈGLE D'APPARTENANCE EST ÉCRITE UNE FOIS. Une semaine se nomme de
//  plusieurs façons dans la maison, et chacune est reprise ici de son
//  producteur :
//    · l'étiquette `05.10-11.10.26` telle quelle (`tag`, `weekTag`, `woche`,
//      `ort.weekTag`, `ziel.weekTag`, `ref.weekTag`) ;
//    · une clé de Kasten `tag|bi` ou de cellule `tag|bi|d` (state:ln,
//      state:rechnungzuordnung, state:baustellenfotos, state:dateien_status,
//      state:elkontrolle, `baustelleKey`, `refId`, `vorschlagKey`) ;
//    · une clé d'Einsatz `tag_bi_d_pi` ou de personne `tag_<nom>` (state:ist,
//      state:anwesen, state:psaq, state:conf, state:conf2, state:durchfuehrung,
//      state:wa, state:erinner, `schichtId` de Kraftstoff) ;
//    · une référence `tag:bi:d:<ma>` (`zuweisungRef` des Check-ins) ;
//    · le `sid` de la Schicht (F1), que le plan porte sur chaque cellule : les
//      Zeitbefunde, les attentes du LN-Postfach et les documents le nomment ;
//    · le `slug` de l'étiquette dans l'index des conversations
//      (`b_05-10-11-10-26_b27`) ;
//    · la PÉRIODE `{ von, bis }` d'un document ou d'un Unterkunft-Fall, qui
//      appartient à la semaine quand elle tombe ENTIÈREMENT dedans ; une
//      période qui déborde est listée à part et gardée, parce qu'elle parle
//      aussi d'une autre semaine.
//
//  LA RÈGLE DE PRUDENCE DE LA CLAUSE : un document déjà SIGNÉ (`unterschriften`
//  non vide) ou déjà ENVOYÉ au client (`zustand` « gesendet ») est listé à
//  part et NON supprimé ; il tient lieu de preuve envers le client. Seule
//  l'option `auchSignierte` (un oui séparé de Proprietaire) le retire.
//
//  CE QUE LE PLAN GARDE, ET POURQUOI : `plan:index` (les étiquettes restent,
//  comme après « Gesamte Einsatzplanung entfernen ») ; `plan:praesenz:<tag>`
//  (la présence VIVE des dispos sur l'écran, pas une planification) ; les
//  chroniques (`state:eventlog`, `state:kaskade_journal`,
//  `state:baustelle_delete_audit`), où l'acte s'AJOUTE ; `state:material`
//  (doctrine S77 : ce qui est dehors ne rentre pas parce qu'on a supprimé le
//  Kasten) ; `state:lohnklaerung` (la paie est une décision humaine séparée) ;
//  les magasins tenus par NOM de Baustelle (`state:unterkunft`,
//  `state:fuhrpark`, `app:stammdaten`), parce qu'une Baustelle vit aussi dans
//  d'autres semaines (Wortlaut 435 : une suppression par index est muette sur
//  le nom).
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();
const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Les repères d'une étiquette `JJ.MM-JJ.MM.AA` : lundi et dimanche ISO,
 *  slug des conversations, préfixes de clé. */
export function wochenMerkmale(tag) {
  const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$/.exec(txt(tag));
  if (!m) throw new Error(`l'étiquette « ${tag} » n'a pas la forme JJ.MM-JJ.MM.AA`);
  const jahr = `20${m[5]}`;
  //  Une semaine qui chevauche la Saint-Sylvestre : son dimanche est dans
  //  l'année de l'étiquette, son lundi dans la précédente.
  const montagJahr = Number(m[2]) > Number(m[4]) ? String(Number(jahr) - 1) : jahr;
  return {
    tag: m[0],
    montag: `${montagJahr}-${m[2]}-${m[1]}`,
    sonntag: `${jahr}-${m[4]}-${m[3]}`,
    slug: m[0].replace(/[^a-z0-9]+/gi, "-"),
    pipe: `${m[0]}|`,
    unterstrich: `${m[0]}_`, raute: `${m[0]}#`,   // L1 · 30.11 (constat M9 B6bis a) : « <tag>#<maId> » (state:wa, HF B6bis) appartient aussi à la semaine
    doppelpunkt: `${m[0]}:`,
  };
}

/** Une date, quelle que soit sa graphie (ISO, `JJ.MM.AA`, `JJ.MM.AAAA`),
 *  ramenée à `AAAA-MM-JJ` ; vide quand elle ne se lit pas. */
export function datumIso(v) {
  const s = txt(v);
  if (!s) return "";
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const de = /^(\d{2})\.(\d{2})\.(\d{2}|\d{4})\b/.exec(s);
  if (de) return `${de[3].length === 2 ? "20" + de[3] : de[3]}-${de[2]}-${de[1]}`;
  return "";
}

const imFenster = (datum, M) => { const d = datumIso(datum); return !!d && d >= M.montag && d <= M.sonntag; };
/** « innerhalb » : la période tombe entièrement dans la semaine ;
 *  « ueberlappt » : elle la touche sans y tenir ; « ausserhalb » sinon. */
export function periodeLage(von, bis, M) {
  const a = datumIso(von), b = datumIso(bis) || a;
  if (!a) return "unbekannt";
  if (a >= M.montag && b <= M.sonntag) return "innerhalb";
  if (b < M.montag || a > M.sonntag) return "ausserhalb";
  return "ueberlappt";
}

/** La semaine VIDE, dans la forme exacte des semaines vides de l'index
 *  (`{tag, monday, blocks: []}`, App.jsx `clearWeeks`). Le `monday` est celui
 *  que la semaine portait : on ne le recalcule pas. */
export function leereWoche(kompakt, tag) {
  const monday = kompakt && kompakt.monday ? kompakt.monday : null;
  return monday ? { tag, monday, blocks: [] } : { tag, blocks: [] };
}

/** Ce qu'une semaine DÉPLIÉE porte : ses `sid` (F1) et les titres de ses
 *  Kästen. `unpack` est la fonction de la maison, passée en argument pour que
 *  ce fichier ne tire pas `woche.js` (et son i18n) dans le banc. */
export function wochenInhalt(kompakt, unpack) {
  const w = kompakt && typeof unpack === "function" ? unpack(kompakt) : (kompakt || {});
  const blocks = Array.isArray(w && w.blocks) ? w.blocks : [];
  const sids = new Set(); const titel = new Set();
  const zeilen = new Set(); let ohneZeile = 0, personen = 0, material = 0;
  blocks.forEach((b) => {
    if (!b) return;
    const t = txt((b.titles || []).find(Boolean));
    if (t) titel.add(t.toLowerCase());
    const z = txt(b.zeile || b.zl);
    if (z) zeilen.add(z); else ohneZeile += 1;
    for (const d of b.days || []) if (d && txt(d.sid)) sids.add(txt(d.sid));
    for (const p of b.pers || []) for (const x of (p && p.perDay) || [])
      if (txt(x && x.gemeldet) || txt(x && x.abgerechnet)) personen += 1;
    material += (b.mat || []).filter((m) => txt(m && m.name)).length;
  });
  return { kaesten: blocks.length, zeilen: zeilen.size + ohneZeile, personen, material, sids, titel };
}

// ------------------------------------------------------------
//  LA RÈGLE D'APPARTENANCE, pour une VALEUR (objet d'une liste ou d'un
//  magasin), sans regarder sa clé.
// ------------------------------------------------------------
const SCHLUESSEL_FELDER = ["baustelleKey", "kastenKey", "key", "refId", "vorschlagKey", "zuweisungRef", "schichtId", "einsatzKey"];
const TAG_FELDER = ["weekTag", "tag", "woche", "wochenTag"];

const schluesselNenntWoche = (s, M) => {
  const k = txt(s);
  return !!k && (k.startsWith(M.pipe) || k.startsWith(M.unterstrich) || k.startsWith(M.doppelpunkt)
    || k.includes(`:${M.pipe}`) || k.includes(`:${M.unterstrich}`));
};

/** Vrai quand la valeur NOMME la semaine : par étiquette, par clé de Kasten
 *  ou d'Einsatz, ou par `sid`. Ne regarde pas les dates : une date seule ne
 *  dit pas qu'il s'agit de planification. */
export function nenntWoche(v, M, sids = new Set()) {
  if (!istObjekt(v)) return false;
  for (const f of TAG_FELDER) if (txt(v[f]) === M.tag) return true;
  for (const n of ["ort", "ziel", "ref", "schichtInfo"]) {
    const o = v[n];
    if (istObjekt(o)) {
      if (txt(o.weekTag) === M.tag || txt(o.tag) === M.tag) return true;
      for (const f of SCHLUESSEL_FELDER) if (schluesselNenntWoche(o[f], M)) return true;
      if (sids.size && (sids.has(txt(o.sid)) || sids.has(txt(o.schichtId)))) return true;
    }
  }
  for (const f of SCHLUESSEL_FELDER) if (schluesselNenntWoche(v[f], M)) return true;
  if (sids.size && (sids.has(txt(v.sid)) || sids.has(txt(v.schichtId)))) return true;
  if (Array.isArray(v.ziele) && v.ziele.some((z) => istObjekt(z) && schluesselNenntWoche(z.baustelleKey, M))) return true;
  return false;
}

// ------------------------------------------------------------
//  LES DOCUMENTS DE LA DOKUMENTENABLAGE (`state:dokumente`, une liste).
//  Un document est de la semaine quand son `baustelle` est une clé de Kasten
//  de la semaine (planFolger écrit `baustelleKey`), quand TOUS ses `sids` sont
//  des Schichten de la semaine, ou quand sa période tombe entièrement dedans
//  (les Vorbereitungen LNW se rangent par `zeitraum`). Un document dont les
//  `sids` ne sont qu'en partie de la semaine, ou dont la période déborde,
//  parle aussi d'une autre semaine : listé à part, gardé.
// ------------------------------------------------------------
export function dokumentLage(d, M, sids) {
  if (!istObjekt(d)) return { lage: "fremd" };
  const schluessel = txt(d.baustelle);
  const eigene = Array.isArray(d.sids) ? d.sids.map(txt).filter(Boolean) : [];
  const treffer = eigene.filter((s) => sids.has(s)).length;
  const z = istObjekt(d.zeitraum) ? periodeLage(d.zeitraum.von, d.zeitraum.bis, M) : "unbekannt";
  let lage = "fremd";
  //  Un `baustelle` qui est la clé d'un Kasten d'UNE AUTRE semaine : le
  //  document est étranger, quelle que soit sa période.
  const andereWoche = /^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}\|/.test(schluessel) && !schluessel.startsWith(M.pipe);
  if (andereWoche) return { lage: "fremd", zeitraum: z, sidsTreffer: treffer, sidsGesamt: eigene.length };
  if (schluessel.startsWith(M.pipe)) lage = "woche";
  else if (eigene.length && treffer === eigene.length) lage = "woche";
  else if (eigene.length && treffer > 0) lage = "gemischt";
  else if (!eigene.length && z === "innerhalb") lage = "woche";
  else if (z === "ueberlappt") lage = "ueberlappt";
  return { lage, zeitraum: z, sidsTreffer: treffer, sidsGesamt: eigene.length };
}

export function dokumentGeschuetzt(d) {
  const unterschrieben = Array.isArray(d && d.unterschriften) && d.unterschriften.length > 0;
  const gesendet = txt(d && d.zustand) === "gesendet"
    || (Array.isArray(d && d.umlauf) && d.umlauf.some((u) => /gesendet/i.test(txt(u && u.art))));
  return { unterschrieben, gesendet, geschuetzt: unterschrieben || gesendet };
}

// ------------------------------------------------------------
//  LE PLAN, FAMILLE PAR FAMILLE.
// ------------------------------------------------------------
const anzahl = (v) => (Array.isArray(v) ? v.length : istObjekt(v) ? Object.keys(v).length : 0);

/** Un magasin « objet de listes » (`{ todos: [...], antraege: [...] }`) ou une
 *  liste nue : on filtre chaque liste par `weg`, et on compte. */
function listenFiltern(wert, weg) {
  const apart = []; let vorher = 0, entfernt = 0;
  const filtern = (liste) => liste.filter((x) => {
    vorher += 1;
    const r = weg(x);
    if (r === true) { entfernt += 1; return false; }
    if (r && typeof r === "object") apart.push(r);
    return true;
  });
  if (Array.isArray(wert)) return { neu: filtern(wert), vorher, entfernt, apart };
  if (!istObjekt(wert)) return { neu: wert, vorher: 0, entfernt: 0, apart };
  const neu = { ...wert };
  for (const [feld, v] of Object.entries(wert)) if (Array.isArray(v)) neu[feld] = filtern(v);
  return { neu, vorher, entfernt, apart };
}

function familie(key, geste, extra = {}) {
  return { key, geste, vorhanden: true, vorher: 0, entfernt: 0, bleibt: 0, apart: [], neu: undefined, motiv: "", ...extra };
}

/**
 *  Le plan complet. `werte` : `{ [key]: valeur parsée }` (absente = non lue
 *  ou inexistante) ; `unpack` : `unpackWeek` de la maison ; `auchSignierte` :
 *  le oui séparé de Proprietaire pour les documents protégés.
 *  Rend `{ merkmale, woche, familien }` ; chaque famille porte `key`, `geste`
 *  (`vider` | `entfernen` | `behalten` | `unveraendert`), `vorher`, `entfernt`,
 *  `bleibt`, `apart` (listé à part, gardé), `neu` (la valeur à écrire quand
 *  `geste` écrit) et `motiv`.
 */
export function kw41Loeschplan({ tag = "05.10-11.10.26", werte = {}, unpack = null, auchSignierte = false, nurGezaehlt = {}, glockenTabelle = null } = {}) {   // K4-NOTIF-KV-AUS : `glockenTabelle` = die offenen Glocken der Tabelle (unter read_from["notifications:kv"]="aus") — dann wird die Kopie state:notifv2 weder gelesen noch geschrieben
  const M = wochenMerkmale(tag);
  const weekKey = `plan:week:${M.tag}`;
  const kompakt = werte[weekKey];
  const woche = kompakt ? wochenInhalt(kompakt, unpack) : { kaesten: 0, zeilen: 0, personen: 0, material: 0, sids: new Set(), titel: new Set() };
  const sids = woche.sids;
  const nennt = (v) => nenntWoche(v, M, sids);
  const familien = [];
  const hat = (key) => Object.prototype.hasOwnProperty.call(werte, key) && werte[key] != null;
  const fehlt = (key, geste, motiv) => familien.push(familie(key, geste, { vorhanden: false, motiv }));

  //  ① LA SEMAINE ELLE-MÊME.
  if (hat(weekKey)) {
    familien.push(familie(weekKey, woche.kaesten ? "vider" : "unveraendert", {
      vorher: woche.kaesten, entfernt: woche.kaesten, bleibt: 0,
      neu: woche.kaesten ? leereWoche(kompakt, M.tag) : undefined,
      motiv: `${woche.kaesten} Kästen, ${woche.zeilen} lignes, ${woche.personen} personnes, ${woche.material} matériels ; la semaine redevient {tag, monday, blocks: []}`,
    }));
  } else fehlt(weekKey, "behalten", "la clé n'est pas dans ce monde");

  //  ② LES MAGASINS PAR CLÉ `tag_…` ET `tag|…`.
  const nachPraefix = (key, praefix, was) => {
    if (!hat(key)) return fehlt(key, "behalten", "absente de ce monde");
    const alt = werte[key];
    if (!istObjekt(alt)) return familien.push(familie(key, "unveraendert", { motiv: "forme inattendue (pas un objet) : non touchée" }));
    const neu = {}; let entfernt = 0;
    for (const [k, v] of Object.entries(alt)) { if (k.startsWith(praefix) || (praefix === M.unterstrich && k.startsWith(M.raute))) entfernt += 1; else neu[k] = v; }   // L1 · 30.11 (M9 B6bis a) : la clé par maId part avec la semaine, jamais orpheline
    familien.push(familie(key, entfernt ? "entfernen" : "unveraendert", {
      vorher: anzahl(alt), entfernt, bleibt: anzahl(alt) - entfernt, neu: entfernt ? neu : undefined,
      motiv: `entrées ${was} de la semaine (clé commençant par « ${praefix} »)`,
    }));
  };
  for (const k of ["state:conf", "state:conf2", "state:durchfuehrung", "state:wa", "state:erinner", "state:ist", "state:anwesen", "state:psaq"])
    nachPraefix(k, M.unterstrich, "d'Einsatz ou de personne");
  for (const k of ["state:ln", "state:rechnungzuordnung", "state:baustellenfotos", "state:dateien_status", "state:elkontrolle"])
    nachPraefix(k, M.pipe, "de Kasten ou de cellule");

  //  ③ LES MAGASINS DONT LES VALEURS NOMMENT LA SEMAINE.
  const nachWert = (key, weg, motiv) => {
    if (!hat(key)) return fehlt(key, "behalten", "absente de ce monde");
    const r = listenFiltern(werte[key], weg);
    familien.push(familie(key, r.entfernt ? "entfernen" : "unveraendert", {
      vorher: r.vorher, entfernt: r.entfernt, bleibt: r.vorher - r.entfernt, apart: r.apart,
      neu: r.entfernt ? r.neu : undefined, motiv,
    }));
    return r;
  };
  //  state:tankbelegzuordnung est un objet `{ belegId: { ziele: [...] } }`.
  if (hat("state:tankbelegzuordnung") && istObjekt(werte["state:tankbelegzuordnung"])) {
    const alt = werte["state:tankbelegzuordnung"]; const neu = {}; let entfernt = 0;
    for (const [id, v] of Object.entries(alt)) { if (nennt(v)) entfernt += 1; else neu[id] = v; }
    familien.push(familie("state:tankbelegzuordnung", entfernt ? "entfernen" : "unveraendert", {
      vorher: anzahl(alt), entfernt, bleibt: anzahl(alt) - entfernt, neu: entfernt ? neu : undefined,
      motiv: "attributions de tickets dont une cible est un Kasten de la semaine",
    }));
  } else fehlt("state:tankbelegzuordnung", "behalten", "absente de ce monde");

  //  state:hinweise : clés `wi_bi`, où `wi` est l'index de la semaine dans
  //  plan:index. Sans index, on ne devine pas : on garde.
  {
    const key = "state:hinweise";
    const idx = werte["plan:index"];
    const tags = Array.isArray(idx) ? idx : (istObjekt(idx) && Array.isArray(idx.tags) ? idx.tags : null);
    const wi = tags ? tags.map(txt).indexOf(M.tag) : -1;
    if (!hat(key)) fehlt(key, "behalten", "absente de ce monde");
    else if (wi < 0) familien.push(familie(key, "behalten", { vorher: anzahl(werte[key]), bleibt: anzahl(werte[key]), motiv: "l'étiquette n'est pas dans plan:index : l'index de semaine des clés `wi_bi` ne se résout pas" }));
    else {
      const alt = werte[key]; const neu = {}; let entfernt = 0;
      for (const [k, v] of Object.entries(istObjekt(alt) ? alt : {})) { if (new RegExp(`^${wi}_\\d+$`).test(k) || /^\d+$/.test(k.startsWith(M.pipe) ? k.slice(M.pipe.length) : "")) entfernt += 1; else neu[k] = v; }   // L-REFUS-7 · A#5/X5 : la clé stable de la semaine part avec elle
      familien.push(familie(key, entfernt ? "entfernen" : "unveraendert", { vorher: anzahl(alt), entfernt, bleibt: anzahl(alt) - entfernt, neu: entfernt ? neu : undefined, motiv: `notes de Kasten à l'index de semaine ${wi}` }));
    }
  }

  nachWert("state:warueck", (r) => txt(r && r.tag) === M.tag, "retours WhatsApp portant l'étiquette");
  nachWert("state:planungsfaelle", (r) => txt(r && r.tag) === M.tag, "cas de planification portant l'étiquette");
  nachWert("state:lnklaerung", (k) => nennt(k), "clarifications LN dont la référence vise la semaine");
  nachWert("state:koordination", (t) => nennt(t), "tâches et propositions qui visent un Kasten ou une Schicht de la semaine");
  nachWert("state:sonstige_antraege", (a) => nennt(a), "demandes et Check-ins dont la référence vise la semaine");
  nachWert("state:dispomsgs", (m) => nennt(m), "messages de dispo qui nomment la semaine");
  nachWert("state:msgs", (m) => nennt(m), "messages qui nomment la semaine");

  //  state:chatindex : liste d'identifiants `b_<slug>_b<bi>` et `d_b_<slug>_b<bi>_…` (Kasten), `s_<slug>_b<bi>_t<d>` et
  //  `d_s_…` (Schicht, chat/logic.js) — 11.11.2026 (l-revue-d, candidate 2) : les fils de Schicht restaient dans l'index ;
  //  `[bs]_` comme le retour (wocheUmschluesseln.js wocheZurueckspielen).
  nachWert("state:chatindex", (id) => new RegExp(`(^|_)[bs]_${M.slug}_b\\d+`).test(txt(id)), "conversations de Kasten de la semaine (chat:konv:<id> n'est pas touché ici : son identifiant sort de l'index)");

  //  state:fuelreq : anfragen par schichtId, puis tout ce qui s'y enchaîne.
  if (hat("state:fuelreq") && istObjekt(werte["state:fuelreq"])) {
    const F = werte["state:fuelreq"];
    const anfragen = Array.isArray(F.anfragen) ? F.anfragen : [];
    const wegAnfragen = new Set(anfragen.filter((a) => nennt(a)).map((a) => txt(a && a.id)));
    const transaktionen = Array.isArray(F.transaktionen) ? F.transaktionen : [];
    const wegTx = new Set(transaktionen.filter((t) => nennt(t) || wegAnfragen.has(txt(t && t.anfrageId))).map((t) => txt(t && t.id)));
    const r = listenFiltern(F, (x) => {
      if (!istObjekt(x)) return false;
      return wegAnfragen.has(txt(x.id)) || wegTx.has(txt(x.id)) || wegAnfragen.has(txt(x.anfrageId)) || wegTx.has(txt(x.transaktionId)) || nennt(x);
    });
    familien.push(familie("state:fuelreq", r.entfernt ? "entfernen" : "unveraendert", {
      vorher: r.vorher, entfernt: r.entfernt, bleibt: r.vorher - r.entfernt, neu: r.entfernt ? r.neu : undefined,
      motiv: `Kraftstoff : ${wegAnfragen.size} demande(s) de Schichten de la semaine, avec leurs transactions, tickets et mouvements`,
    }));
  } else fehlt("state:fuelreq", "behalten", "absente de ce monde");

  //  state:ln_postfach : attentes et exceptions par sid, baustelleKey ou date ;
  //  les clôtures de semaine (`kwAbschluesse`) sont un acte du manager, gardé.
  if (hat("state:ln_postfach") && istObjekt(werte["state:ln_postfach"])) {
    const P = werte["state:ln_postfach"]; const neu = { ...P }; let vorher = 0, entfernt = 0;
    for (const feld of ["erwartungen", "ausnahmen"]) {
      if (!Array.isArray(P[feld])) continue;
      neu[feld] = P[feld].filter((e) => {
        vorher += 1;
        const weg = nennt(e) || imFenster(e && e.datum, M);
        if (weg) entfernt += 1;
        return !weg;
      });
    }
    familien.push(familie("state:ln_postfach", entfernt ? "entfernen" : "unveraendert", {
      vorher, entfernt, bleibt: vorher - entfernt, neu: entfernt ? neu : undefined,
      motiv: `attentes et exceptions du LN-Postfach de la semaine ; ${anzahl(P.kwAbschluesse)} clôture(s) de semaine gardée(s) (acte du manager)`,
    }));
  } else fehlt("state:ln_postfach", "behalten", "absente de ce monde");

  //  state:zeitbefunde : objet `{ id: befund }` ou liste ; par sid ou `ort.weekTag`.
  if (hat("state:zeitbefunde")) {
    const Z = werte["state:zeitbefunde"];
    if (Array.isArray(Z)) nachWert("state:zeitbefunde", (z) => nennt(z), "Zeitbefunde des Schichten de la semaine");
    else if (istObjekt(Z)) {
      const neu = {}; let entfernt = 0;
      for (const [id, z] of Object.entries(Z)) { if (nennt(z)) entfernt += 1; else neu[id] = z; }
      familien.push(familie("state:zeitbefunde", entfernt ? "entfernen" : "unveraendert", { vorher: anzahl(Z), entfernt, bleibt: anzahl(Z) - entfernt, neu: entfernt ? neu : undefined, motiv: "Zeitbefunde des Schichten de la semaine (sid ou ort.weekTag)" }));
    } else {
      // S049-2 (BUGS-947) : la clef PRESENTE mais d une forme inattendue (ni
      //  liste, ni objet) ne poussait AUCUNE ligne de famille. Rien n etait
      //  efface a tort, mais le plan de suppression se taisait sur une clef
      //  qu il avait bel et bien lue : celui qui le relit ne pouvait pas
      //  distinguer « rien a faire » de « je n ai pas su quoi faire ». Un plan
      //  muet sur une clef est pire qu un plan qui dit son ignorance.
      familien.push(familie("state:zeitbefunde", "unveraendert",
        { vorhanden: true, motiv: "forme inattendue : ni liste ni objet — rien n est touche" }));
    }
  } else fehlt("state:zeitbefunde", "behalten", "absente de ce monde");

  //  state:dokumente : la Dokumentenablage.
  if (hat("state:dokumente") && Array.isArray(werte["state:dokumente"])) {
    const D = werte["state:dokumente"]; const apart = []; let entfernt = 0;
    const neu = D.filter((d) => {
      const l = dokumentLage(d, M, sids);
      if (l.lage === "fremd") return true;
      const s = dokumentGeschuetzt(d);
      const kopf = { id: txt(d.id), vorlage: txt(d.vorlage), zustand: txt(d.zustand), zeitraum: istObjekt(d.zeitraum) ? `${txt(d.zeitraum.von)}..${txt(d.zeitraum.bis)}` : "", unterschriften: Array.isArray(d.unterschriften) ? d.unterschriften.length : 0 };
      if (l.lage === "gemischt") { apart.push({ ...kopf, grund: `sids en partie d'une autre semaine (${l.sidsTreffer}/${l.sidsGesamt})` }); return true; }
      if (l.lage === "ueberlappt") { apart.push({ ...kopf, grund: "période qui déborde de la semaine" }); return true; }
      if (s.geschuetzt && !auchSignierte) {
        apart.push({ ...kopf, grund: s.unterschrieben ? `document SIGNÉ (${kopf.unterschriften} signature(s)) : gardé sans oui séparé` : "Leistungsnachweis déjà ENVOYÉ au client : gardé sans oui séparé" });
        return true;
      }
      entfernt += 1; return false;
    });
    familien.push(familie("state:dokumente", entfernt ? "entfernen" : "unveraendert", {
      vorher: D.length, entfernt, bleibt: D.length - entfernt, apart, neu: entfernt ? neu : undefined,
      motiv: "documents nés de la semaine (baustelleKey, sids) ou dont la période tombe dedans ; signés ou envoyés : listés à part" + (auchSignierte ? " (option --auch-signierte : ils partent aussi)" : ""),
    }));
  } else fehlt("state:dokumente", "behalten", "absente de ce monde");

  //  Unterkunft : un Fall (`kandidaten`) ou une réservation (`zuordnungen`)
  //  dont la période tombe entièrement dans la semaine ; qui déborde : à part.
  const nachPeriode = (key, motiv, zusatz = () => true) => nachWert(key, (x) => {
    if (!istObjekt(x)) return false;
    if (nennt(x)) return true;
    const lage = periodeLage(x.von, x.bis, M);
    if (lage === "innerhalb" && zusatz(x)) return true;
    if (lage === "innerhalb" || lage === "ueberlappt") return { id: txt(x.id), grund: lage === "ueberlappt" ? "période qui déborde de la semaine" : "période dans la semaine, mais la Baustelle n'est pas un Kasten de la semaine" };
    return false;
  }, motiv);
  nachPeriode("state:unterkunft_entscheidungen", "Unterkunft-Fälle dont la période tombe dans la semaine");
  nachPeriode("state:unterkunft_zuordnungen", "réservations de lits de la semaine pour une Baustelle de la semaine", (x) => woche.titel.has(txt(x.baustelle).toLowerCase()));

  //  Fahrten : la date dans la semaine ET la Baustelle parmi les Kästen.
  const nachFahrt = (key) => nachWert(key, (f) => {
    if (!istObjekt(f)) return false;
    if (nennt(f)) return true;
    if (!imFenster(f.datum, M)) return false;
    if (woche.titel.has(txt(f.baustelle).toLowerCase())) return true;
    return { id: txt(f.id), grund: "Fahrt datée dans la semaine vers une Baustelle que le plan de la semaine ne porte pas" };
  }, "Fahrten datées dans la semaine vers un Kasten de la semaine");
  for (const k of ["state:fahrgemeinschaften", "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_probleme", "state:fahrgemeinschaft"]) nachFahrt(k);

  //  Les cloches : par cible (`ziel.weekTag`, clé de Kasten, sid) ou par le
  //  texte qui porte l'étiquette ; puis leur statut de lecture.
  const notifWeg = new Set();
  const glockeWahl = (n) => {
    if (!istObjekt(n)) return false;
    const weg = nennt(n) || `${txt(n.titel)} ${txt(n.text)}`.includes(M.tag);
    if (weg) notifWeg.add(txt(n.id));
    return weg;
  }; const cloches = Array.isArray(glockenTabelle) ? (glockenTabelle.forEach(glockeWahl), fehlt("state:notifv2", "behalten", "kvAus : la copie n'est plus tenue — les cloches se retirent dans la table"), { tabelle: glockenTabelle.length }) : nachWert("state:notifv2", glockeWahl, "cloches qui visent la semaine ou la nomment");
  if (cloches && hat("state:notifstatus") && istObjekt(werte["state:notifstatus"])) {
    const S = werte["state:notifstatus"]; const neu = {}; let vorher = 0, entfernt = 0;
    for (const [empf, m] of Object.entries(S)) {
      if (!istObjekt(m)) { neu[empf] = m; continue; }
      const rest = {};
      for (const [id, v] of Object.entries(m)) { vorher += 1; if (notifWeg.has(id)) entfernt += 1; else rest[id] = v; }
      neu[empf] = rest;
    }
    familien.push(familie("state:notifstatus", entfernt ? "entfernen" : "unveraendert", { vorher, entfernt, bleibt: vorher - entfernt, neu: entfernt ? neu : undefined, motiv: "statuts de lecture des cloches retirées" }));
  } else if (cloches) {
    // S049-2 ⒝ : des cloches partent, et le registre de leur statut de lecture
    //  est absent ou d une autre forme. Rien a faire, mais le plan le DIT —
    //  sinon la clef manque au plan sans qu on sache pourquoi.
    fehlt("state:notifstatus", "behalten",
      hat("state:notifstatus") ? "forme inattendue : rien n est touche" : "absente de ce monde");
  }

  //  ④ CE QUI EST GARDÉ, ET LE MOTIF ÉCRIT.
  const behalten = [
    ["plan:index", "les étiquettes restent, comme après « Gesamte Einsatzplanung entfernen »"],
    [`plan:praesenz:${M.tag}`, "présence vive des dispos sur l'écran de la semaine, pas une planification"],
    ["state:eventlog", "chronique : l'acte s'y AJOUTE"],
    ["state:kaskade_journal", "journal des cascades : chronique"],
    ["state:baustelle_delete_audit", "audit des suppressions : chronique"],
    ["state:material", "doctrine S77 : ce qui est dehors ne rentre pas parce qu'on a supprimé le Kasten ; décision humaine"],
    ["state:lohnklaerung", "la paie est une décision humaine séparée (Büro)"],
    ["state:unterkunft", "les maisons survivent au chantier ; tenu par nom"],
    ["state:fuhrpark", "tenu par nom de Baustelle, qui vit aussi dans d'autres semaines (Wortlaut 435)"],
    ["app:stammdaten", "les adresses de Baustellen servent aux autres semaines"],
    ["state:akten", "les Akten sont des dossiers par Baustelle et A-Nummer, pas une planification"],
  ];
  //  Les chroniques sont lourdes (plusieurs centaines de ko) : l'outil peut ne
  //  lire que leur taille, passée dans `nurGezaehlt[key] = { laenge }`.
  for (const [key, motiv] of behalten) {
    const gezaehlt = nurGezaehlt && nurGezaehlt[key];
    const n = gezaehlt ? null : anzahl(werte[key]);
    familien.push(familie(key, "behalten", { vorhanden: hat(key) || !!gezaehlt, vorher: n, bleibt: n, laenge: gezaehlt ? gezaehlt.laenge : undefined, motiv }));
  }

  // 27.10.2026 · W2 (Glocke) — les ids des cloches retirées du KV : l'outil les
  // retire AUSSI de la table `notifications` (glockenZurueckziehenSql), sinon
  // elles y restent ouvertes chez tous leurs destinataires.
  return { merkmale: M, woche: { kaesten: woche.kaesten, zeilen: woche.zeilen, personen: woche.personen, material: woche.material, sids: woche.sids.size, titel: woche.titel.size }, familien,
    glockenWeg: [...notifWeg].filter(Boolean).sort() };
}

/** 27.10.2026 · W2 (Glocke) — la purge réécrit `state:notifv2` ; la table
 *  `notifications` (lue en Production : read_from.notifications = tables)
 *  gardait les mêmes cloches ouvertes. Même geste que `glocke_zurueckziehen` :
 *  marquer retirées, jamais effacer. Rend null s'il n'y a rien à retirer. */
export function glockenZurueckziehenSql(ids) {
  const liste = [...new Set((ids || []).filter(Boolean).map(String))];
  if (!liste.length) return null;
  const lit = (x) => `'${x.replace(/'/g, "''")}'`;
  return `select set_config('josan.intern', 'on', true);
update public.notifications set zurueckgezogen_am = now()
 where quelle_id = any (array[${liste.map(lit).join(", ")}]::text[]) and zurueckgezogen_am is null;`;
}

/** Les clés que le plan ÉCRIT (geste `vider` ou `entfernen` avec une valeur). */
export function zuSchreibende(plan) {
  return (plan && plan.familien ? plan.familien : []).filter((f) => f.neu !== undefined && (f.geste === "vider" || f.geste === "entfernen"));
}

/** Toutes les clés que l'outil doit LIRE pour calculer le plan. */
export function zuLesende(tag = "05.10-11.10.26", { ohneKopie = false } = {}) {   // K4-NOTIF-KV-AUS : `ohneKopie` — state:notifv2 n'est pas lue
  const M = wochenMerkmale(tag);
  return [`plan:week:${M.tag}`, "plan:index", `plan:praesenz:${M.tag}`,
    "state:conf", "state:conf2", "state:durchfuehrung", "state:wa", "state:erinner", "state:ist", "state:anwesen", "state:psaq",
    "state:ln", "state:rechnungzuordnung", "state:baustellenfotos", "state:dateien_status", "state:elkontrolle",
    "state:tankbelegzuordnung", "state:hinweise", "state:warueck", "state:planungsfaelle", "state:lnklaerung",
    "state:koordination", "state:sonstige_antraege", "state:dispomsgs", "state:msgs", "state:chatindex", "state:fuelreq",
    "state:ln_postfach", "state:zeitbefunde", "state:dokumente",
    "state:unterkunft_entscheidungen", "state:unterkunft_zuordnungen",
    "state:fahrgemeinschaften", "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_probleme", "state:fahrgemeinschaft",
    "state:notifv2", "state:notifstatus",
    "state:eventlog", "state:kaskade_journal", "state:baustelle_delete_audit", "state:material", "state:lohnklaerung",
    "state:unterkunft", "state:fuhrpark", "app:stammdaten", "state:akten"].filter((k) => !(ohneKopie && k === "state:notifv2"));
}
