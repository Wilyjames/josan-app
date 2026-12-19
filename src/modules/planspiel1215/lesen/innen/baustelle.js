// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — L'INTÉRIEUR D'UNE BAUSTELLE, pour la KW de « heute » (clé planspiel:innen_baustelle_1218,
//  AUS par défaut : lue par l'hôte de PLANSPIEL, jamais ici). Ordre COORD LOT 4, même contrat que les autres intérieurs :
//    lesenInnenBaustelle(quellen, { profil, heute, rechte, namen, ziel: baustelleId }) → { domaene, titel, ziel, stand,
//    objekte, links, ablaeufe, signale, gesten, nichtGelesen } | { verweigert: true }.
//
//  Module PUR (garde H4 ④) : ni React, ni Supabase, ni fetch, ni horloge, ni paie. Tout arrive dans `quellen`, déjà lu par
//  l'app ; l'hôte le passe sous cette forme (une ligne par fait ; `ma` = id du Mitarbeiter, jamais son nom) :
//   · baustellen     [{ id, name, adresse }]                        Stammdaten (l'adresse de la Baustelle est permise)
//   · mitarbeiter    [{ id, name }]                                 Stammdaten
//   · schichten      [{ baustelle, datum, von, bis, kasten, ma, abwesend }]  Wochenplan (kasten = bi du Kasten)
//   · material       [{ baustelle, datum, kasten, artikel, text, menge, einheit }]  Material par Schicht
//   · lager          [{ id, name }]                                 les articles du Lager (artikel → name)
//   · fahrzeuge      [{ baustelle, datum, kasten, fahrzeug }]       Fuhrpark (Kennzeichen ou nom du véhicule)
//   · unterkunft     [{ ma, baustelle, von, bis }]                  Unterkunft (période seule : aucune ville pour un MA)
//   · tagesberichte  [{ baustelle, datum, status }]                 Tagesberichte
//   · ln             [{ baustelle, datum, status }]                 Leistungsnachweise
//   · signale        [{ baustelle, id, name, datum }]               signaux de la file qui nomment la Baustelle
//   · dossiers       { ketten: [{ kette, lage }] }                  ablaufGesten.liste() ; la Baustelle : kette.kontext.baustelle
//  Une source absente → « nicht gelesen » (jamais 0). Une Baustelle sans Schicht dans la KW → un intérieur vide mais réel :
//  « Keine Schicht in KW n », jamais une erreur.
//  Règles : noms des MA pour tout profil du bureau (règle de la Chefin 18.12 19:23, _innen.js#namenRegel) ; un
//  Mitarbeiter voit « Du » pour lui-même et « Mitarbeiter n » pour les autres ; une absence
//  s'écrit « abwesend » ; aucun montant, aucun prix ; seuls les champs nommés ici sortent (liste blanche).
//  Droits : les profils du bureau lisent ; le Mitarbeiter (option `selbst` = son id) seulement s'il a une Schicht sur la
//  Baustelle dans la KW ; sinon { verweigert: true } ; `rechte` de l'hôte ne fait que restreindre.
// ============================================================
import { kwGrenzen, kwVon, inKw, ueberlapptKw } from "./kw.js";
import { adresseBauen, linkAdresse } from "../../../../lib/navigation/adresse.js";
// BUERO = leserRpc.js#BUERO_LISTE (comparées au banc ; leserRpc.js tire Supabase, il n'est pas importé).
import { BUERO } from "../signale.js";
import { namenRegel, katalogAblaeufe, ablaeufeBauen, gestenBauen, quellenStand, istAbwesenheitsAblauf, ABWESENHEIT_TITEL, bueroSicht } from "./_innen.js";   // LA règle des noms, la garde d'absence F43 B3 et bueroSicht (PLANSPIEL-2)
import { nichtGelesenText } from "./quelleWort.js";   // le mot allemand d'une source (19.12)   // LA règle des noms, une fois (PLANSPIEL-2, 18.12)

// Abläufe du catalogue qui vivent sur une Baustelle (LOT 11b, COORD : « une Baustelle avec des Schichten a des Abläufe »).
// Les objets d'un Ablauf sont des ids « schicht:<datum>-<kasten> » de cette KW ; une source non lue → « nicht gelesen ».
export const ABLAUF_IDS = Object.freeze([
  "d1_app_wochenplan_aufbauen", "d1_app_kasten_ausstatten", "d1_einsatzsteuerung_schicht_detail_pflegen", "d5_ketten_ersatz_schichten",
  "d1_app_material_planen", "d1_app_unterkunft_bedarf", "d2_tagesbericht_tagesbericht_schreiben", "d2_ln_einreichung", "d2_ln_pruefung",
]);
export const SCHIRME = [
  [/^src\/modules\/(einsatzsteuerung|wochenplan|bestaetigung)\//, { view: "plan" }],
  [/^src\/modules\/(ma|maB3|maHeute|ma-design|maDesign2)\//, { ma: "plan" }],
  [/./, null],
];

export const INNEN_BAUSTELLE_SCHALTER = "planspiel:innen_baustelle_1218";
export const NICHT_GELESEN = "nicht gelesen";
export const ABWESEND = "abwesend";
export const LEITUNG = Object.freeze(["chefin", "master"]);
export const QUELLEN = Object.freeze(["baustellen", "mitarbeiter", "schichten", "material", "lager", "fahrzeuge", "unterkunft", "tagesberichte", "ln", "signale", "dossiers"]);

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const TAG = /^\d{4}-\d{2}-\d{2}/;
const ZEIT = /^\d{1,2}:\d{2}$/;
const tag = (v) => (TAG.test(txt(v)) ? txt(v).slice(0, 10) : null);
const zeit = (v) => (ZEIT.test(txt(v)) ? txt(v).padStart(5, "0") : null);
const ganz = (v) => (Number.isInteger(Number(v)) && txt(v) !== "" ? Number(v) : null);
const zahl = (v) => (txt(v) !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const quelle = (q, k) => (k === "dossiers" ? (istObj(q.dossiers) && Array.isArray(q.dossiers.ketten) ? q.dossiers.ketten : null) : Array.isArray(q[k]) ? q[k].filter(istObj) : null);
const istAbwesend = (z) => z.abwesend === true || /abwesen|urlaub|krank/i.test(txt(z.art));

/**
 * Sans ziel (demande de PLANSPIEL, 18.12) : l'APERÇU des Baustellen de la KW, pour que le bureau choisisse.
 * Une ligne par Baustelle qui a une Schicht dans la KW (objekte, forme du contrat) + links « baustelle:<id> ».
 * Mêmes sources, même liste blanche, aucun nom de personne (des nombres seulement). Mitarbeiter (selbst) : ses Baustellen.
 */
function baustellenUebersicht(Q, { b, h, g, selbst, nein, roh = null }) {
  const s = txt(selbst);
  const buero = BUERO.includes(b);
  if (!buero && !(b === "mitarbeiter" && s)) return nein;
  const nichtGelesen = [];
  if (!g) nichtGelesen.push({ id: "kw", text: "Keine Kalenderwoche: das heutige Datum fehlt." });
  if (!Q.schichten) nichtGelesen.push({ id: "schichten", text: nichtGelesenText("schichten") });
  if (!Q.baustellen) nichtGelesen.push({ id: "baustellen", text: nichtGelesenText("baustellen") });
  const name = new Map((Q.baustellen || []).map((x) => [txt(x.id), txt(x.name)]));
  const schW = Q.schichten && g ? Q.schichten.filter((z) => txt(z.baustelle) && inKw(tag(z.datum), g)) : null;
  const ids = schW ? [...new Set(schW.map((z) => txt(z.baustelle)))].filter((bid) => buero || schW.some((z) => txt(z.baustelle) === bid && txt(z.ma) === s)).sort() : [];
  const objekte = [], links = [];
  for (const bid of ids) {
    const z = schW.filter((x) => txt(x.baustelle) === bid);
    const schicht = new Map();
    for (const x of z) { const k = `${tag(x.datum)}|${ganz(x.kasten) ?? ""}`; if (!schicht.has(k)) schicht.set(k, []); if (txt(x.ma)) schicht.get(k).push(txt(x.ma)); }
    const luecken = [...schicht.values()].filter((l) => l.length === 0).length;
    const oid = `baustelle:${bid}`;
    objekte.push({ id: oid, art: "baustelle", titel: name.get(bid) || "Baustelle", zustand: luecken ? "luecken" : "ok",
      zustandText: luecken ? `${luecken} ${luecken === 1 ? "Lücke" : "Lücken"}` : "besetzt", stand: NICHT_GELESEN,
      // pas de « innen » : il ouvrirait l'aperçu lui-même (boucle) ; le lien vers la Baustelle est dans links (PLANSPIEL)
      // F43 B2 : un Mitarbeiter ne compte pas ses collègues (lui seul)
      werte: { schichten: schicht.size, mitarbeiter: new Set(z.map((x) => txt(x.ma)).filter((m) => m && (buero || m === s))).size, luecken }, innen: null });
    links.push({ von: oid, nach: oid, art: "baustelle" });
  }
  const imAblauf = new Map([
    ["d1_app_wochenplan_aufbauen", schW ? objekte.filter((o) => o.werte.luecken > 0).map((o) => o.id) : null],
    ["d1_app_kasten_ausstatten", schW ? objekte.map((o) => o.id) : null],
  ]);
  const kat = katalogAblaeufe([...imAblauf.keys()], roh);
  const objVon = (aid) => imAblauf.get(aid) ?? null;
  const kwNr = g ? Number(g.kw.slice(-2)) : null;
  return {
    domaene: "baustelle", titel: "Baustellen", ziel: null, uebersicht: true,
    kw: g ? g.kw : NICHT_GELESEN, von: g ? g.von : null, bis: g ? g.bis : null,
    stand: { kw: g ? g.kw : NICHT_GELESEN, heute: h, betrachter: b, leer: !!schW && !objekte.length,
      satz: schW && !objekte.length ? `Keine Baustelle mit Schicht in KW ${kwNr}.` : null,
      zahlen: { baustellen: schW ? objekte.length : NICHT_GELESEN },
      // le tampon des sources (« gelesen » | « nicht gelesen » | « fehler »), comme les autres intérieurs (_innen.js#standBauen)
      quellen: quellenStand(roh, ["baustellen", "schichten"]) },
    objekte, links,
    ablaeufe: ablaeufeBauen(kat, objVon), signale: NICHT_GELESEN, gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
}

export function lesenInnenBaustelle(quellen = {}, { profil = null, heute = null, rechte = null, namen = null, ziel = null, selbst = null, kw = null } = {}) {
  void namen;   // la règle des noms est namenRegel
  const b = txt(profil), id = txt(ziel);
  const q = istObj(quellen) ? quellen : {};
  const verboten = istObj(rechte) && (rechte.innen === false || rechte.lesen === false || rechte.verweigert === true);
  const nein = { verweigert: true, text: "Das Innere dieser Baustelle darf dein Profil nicht sehen." };
  if (verboten) return nein;
  const h = tag(heute);
  const g = kwGrenzen(kw || (h ? kwVon(h) : null));
  const Q = Object.fromEntries(QUELLEN.map((k) => [k, quelle(q, k)]));
  if (!id) return baustellenUebersicht(Q, { b, h, g, selbst, nein, roh: q });
  const meine = (k) => (Q[k] ? Q[k].filter((z) => txt(z.baustelle) === id) : null);
  const inW = (z) => !!g && inKw(tag(z.datum), g);

  // droits
  if (!BUERO.includes(b)) {
    const s = txt(selbst);
    const hat = b === "mitarbeiter" && s && Array.isArray(meine("schichten")) && meine("schichten").some((z) => txt(z.ma) === s && inW(z));
    if (!hat) return nein;
  }

  // F43 B2 : un Mitarbeiter (selbst) ne voit sur SA Baustelle que lui-même — ni ses collègues, ni leur absence, ni leur nombre,
  //  ni leurs Abläufe ; ses Schichten seulement (une Schicht des autres n'est pas une « Lücke » à lui montrer)
  const nurIch = bueroSicht(b) ? null : txt(selbst);   // la même décision bureau / selbst que nurSelbst (_innen.js)
  const meinMa = (z) => !nurIch || txt(z.ma) === nurIch;
  const nichtGelesen = [];
  if (!g) nichtGelesen.push({ id: "kw", text: "Keine Kalenderwoche: das heutige Datum fehlt." });
  for (const k of QUELLEN) if (!Q[k]) nichtGelesen.push({ id: k, text: nichtGelesenText(k) });

  const stamm = (Q.baustellen || []).find((x) => txt(x.id) === id) || null;
  const titel = (stamm && txt(stamm.name)) || "Baustelle";

  // les Mitarbeiter : numérotés dans l'ordre des ids (jamais un rang)
  const nameVon = new Map((Q.mitarbeiter || []).map((m) => [txt(m.id), txt(m.name)]));
  const sch = meine("schichten");
  const schW = Array.isArray(sch) && g ? sch.filter((z) => inW(z) && meinMa(z)) : null;
  const maIds = schW ? [...new Set(schW.map((z) => txt(z.ma)).filter(Boolean))].sort() : [];
  const untIds = (meine("unterkunft") || []).filter(meinMa).map((z) => txt(z.ma)).filter((m) => m && !maIds.includes(m));
  const alleMa = [...maIds, ...[...new Set(untIds)].sort()];
  const nr = new Map(alleMa.map((m, i) => [m, i + 1]));
  const NR = namenRegel(b, { selbst, mitarbeiter: Q.mitarbeiter });
  for (const m of alleMa) NR.add(m, nameVon.get(m));
  const namenKarte = NR.karte();
  const anzeige = (m) => (namenKarte && namenKarte[`mitarbeiter:${m}`]) || `Mitarbeiter ${nr.get(m) || "?"}`;

  const montag = g ? g.von : null;
  const kastenLink = (k) => (g && k != null ? linkAdresse(adresseBauen({ view: "plan", montag, objekt: { art: "kasten", bi: k } })) : null);
  const lagerName = new Map((Q.lager || []).map((a) => [txt(a.id), txt(a.name)]));

  // les Schichten : un jour × un Kasten, avec heures, MA affectés, matériel et véhicules
  let schichten = NICHT_GELESEN;
  if (schW) {
    const m = new Map();
    for (const z of schW) {
      const k = ganz(z.kasten);
      const key = `${tag(z.datum)}|${k == null ? "" : k}`;
      if (!m.has(key)) m.set(key, { datum: tag(z.datum), kasten: k, von: zeit(z.von), bis: zeit(z.bis), mitarbeiter: [], link: kastenLink(k) });
      const e = m.get(key);
      if (!e.von) e.von = zeit(z.von);
      if (!e.bis) e.bis = zeit(z.bis);
      if (txt(z.ma)) e.mitarbeiter.push(istAbwesend(z) ? { anzeige: anzeige(txt(z.ma)), abwesend: true, text: ABWESEND } : { anzeige: anzeige(txt(z.ma)) });
    }
    const mat = meine("material"), fz = meine("fahrzeuge");
    // tri : une Schicht sans Kasten passe après les autres (aucun numéro inventé)
    const kastenFolge = (x, y) => (x == null ? (y == null ? 0 : 1) : y == null ? -1 : x - y);
    const passt = (e, z) => tag(z.datum) === e.datum && (ganz(z.kasten) == null || e.kasten == null || ganz(z.kasten) === e.kasten);
    schichten = [...m.values()].sort((a, c) => `${a.datum}${a.von || ""}`.localeCompare(`${c.datum}${c.von || ""}`) || kastenFolge(a.kasten, c.kasten)).map((e) => ({
      ...e,
      mitarbeiter: e.mitarbeiter.sort((x, y) => x.anzeige.localeCompare(y.anzeige)),
      material: Array.isArray(mat) ? mat.filter((z) => passt(e, z)).map((z) => {
        const art = txt(z.artikel), n = art && lagerName.get(art);
        return { name: n || txt(z.text) || "Material", ausLager: !!n, menge: zahl(z.menge), einheit: txt(z.einheit) || null };
      }) : NICHT_GELESEN,
      fahrzeuge: Array.isArray(fz) ? [...new Set(fz.filter((z) => passt(e, z)).map((z) => txt(z.fahrzeug)).filter(Boolean))].sort() : NICHT_GELESEN,
    }));
  }

  const unt = meine("unterkunft");
  const unterkunft = Array.isArray(unt) && g ? unt.filter((z) => meinMa(z) && ueberlapptKw(tag(z.von), tag(z.bis), g))
    .map((z) => ({ anzeige: txt(z.ma) ? anzeige(txt(z.ma)) : null, von: tag(z.von), bis: tag(z.bis), belegt: true }))
    .sort((x, y) => txt(x.von).localeCompare(txt(y.von))) : NICHT_GELESEN;
  const doku = (k) => { const l = meine(k); return Array.isArray(l) && g ? l.filter(inW).map((z) => ({ datum: tag(z.datum), status: txt(z.status) || null })).sort((x, y) => x.datum.localeCompare(y.datum)) : NICHT_GELESEN; };
  const tagesberichte = doku("tagesberichte"), ln = doku("ln");

  const sig = meine("signale");
  const signale = Array.isArray(sig) && g ? sig.filter((z) => !tag(z.datum) || inW(z)).map((z) => ({ id: txt(z.id), name: txt(z.name), datum: tag(z.datum) })) : NICHT_GELESEN;

  let ketten = NICHT_GELESEN;
  if (Q.dossiers && g) {
    const hk = h ? kwVon(h) : null;
    ketten = [];
    for (const e of Q.dossiers) {
      const k = e && e.kette;
      if (!istObj(k) || k.abgebrochen || txt(k.kontext && k.kontext.baustelle) !== id) continue;
      const kma = txt(k.kontext && (k.kontext.ma || k.kontext.ma_id));
      if (nurIch && kma && kma !== nurIch) continue;   // F43 B2 : jamais l'Ablauf d'un collègue pour un Mitarbeiter
      const folge = k.kontext.folge || {};
      const mid = txt(folge.modell && folge.modell.id);
      const lage = Array.isArray(e.lage) ? e.lage.filter(istObj) : [];
      const jetzt = lage.find((z) => z.stand === "offen" || z.stand === "wartet") || null;
      const frist = jetzt && jetzt.aufgabe ? tag(jetzt.aufgabe.deadline) : null;
      if (!(frist ? inKw(frist, g) : hk === g.kw)) continue;
      // F43 B3 : un Ablauf d'absence ne dit pas son motif (ni modèle, ni nom, ni pas) — « Abwesenheit »
      const abw = istAbwesenheitsAblauf(mid, folge.modell && folge.modell.name, jetzt && jetzt.titel);
      ketten.push({ ketteId: txt(k.id), modellId: /lohn/i.test(mid) || abw ? null : mid || null, name: abw ? ABWESENHEIT_TITEL : txt(folge.modell && folge.modell.name) || "Ablauf", schritt: jetzt && !/lohn/i.test(mid) && !abw ? txt(jetzt.titel) : null,
        frist, fertig: lage.filter((z) => z.stand === "erledigt").length, gesamt: lage.length });
    }
  }

  // Abläufe (forme du contrat, ablaeufeBauen) : catalogue de la Baustelle + modèles des ketten en cours ; `ketten` garde le détail.
  const sid = (x) => `schicht:${x.datum}-${x.kasten == null ? "x" : x.kasten}`;
  const S = Array.isArray(schichten) ? schichten : null;
  const nurS = (f) => (S ? S.filter(f).map(sid) : null);
  const dokIds = (l, art) => (Array.isArray(l) ? l.map((z, i) => `${art}:${z.datum || i}`) : null);
  const imAblauf = new Map([
    ["d1_app_wochenplan_aufbauen", nurS((x) => x.mitarbeiter.length === 0)],
    ["d1_app_kasten_ausstatten", nurS(() => true)],
    ["d1_einsatzsteuerung_schicht_detail_pflegen", nurS(() => true)],
    ["d5_ketten_ersatz_schichten", nurS((x) => x.mitarbeiter.some((p) => p.abwesend))],
    ["d1_app_material_planen", S && S.every((x) => Array.isArray(x.material)) ? nurS((x) => x.material.length > 0) : null],
    ["d1_app_unterkunft_bedarf", Array.isArray(unterkunft) ? unterkunft.map((u, i) => `unterkunft:${u.von || i}`) : null],
    ["d2_tagesbericht_tagesbericht_schreiben", dokIds(tagesberichte, "tagesbericht")],
    ["d2_ln_einreichung", dokIds(ln, "ln")],
    ["d2_ln_pruefung", Array.isArray(ln) ? dokIds(ln.filter((z) => !/gepr|akzept|erledigt/i.test(txt(z.status))), "ln") : null],
  ]);
  if (Array.isArray(ketten)) for (const k of ketten) if (k.modellId) imAblauf.set(k.modellId, [...(imAblauf.get(k.modellId) || []), `kette:${k.ketteId}`]);
  const kat = katalogAblaeufe([...imAblauf.keys()], q);
  const objVon = (aid) => imAblauf.get(aid) ?? null;
  const ablaeufe = ablaeufeBauen(kat, objVon);
  const gesten = gestenBauen(kat, SCHIRME, objVon);

  const leer = Array.isArray(schichten) && !schichten.length;
  const kwNr = g ? Number(g.kw.slice(-2)) : null;
  return {
    domaene: "baustelle",
    titel,
    ziel: id,
    kw: g ? g.kw : NICHT_GELESEN, von: g ? g.von : null, bis: g ? g.bis : null,
    stand: {
      kw: g ? g.kw : NICHT_GELESEN,
      heute: h,
      betrachter: b,
      leer,
      satz: leer ? `Keine Schicht in KW ${kwNr}.` : null,
      zahlen: {
        schichten: Array.isArray(schichten) ? schichten.length : NICHT_GELESEN,
        mitarbeiter: schW ? maIds.length : NICHT_GELESEN,
        tagesberichte: Array.isArray(tagesberichte) ? tagesberichte.length : NICHT_GELESEN,
        ln: Array.isArray(ln) ? ln.length : NICHT_GELESEN,
      },
      gelesen: QUELLEN.filter((k) => Q[k]),
      nichtGelesen: nichtGelesen.map((x) => x.id),
      quellen: quellenStand(q, QUELLEN),
    },
    objekte: { adresse: stamm && txt(stamm.adresse) ? txt(stamm.adresse) : NICHT_GELESEN, schichten, unterkunft, tagesberichte, ln },
    links: g ? [{ art: "wochenplan", titel: `Wochenplan KW ${kwNr}`, link: linkAdresse(adresseBauen({ view: "plan", montag })) },
      ...(Array.isArray(schichten) ? schichten.filter((s) => s.link).map((s) => ({ art: "schicht", titel: `Schicht ${s.datum.slice(8, 10)}.${s.datum.slice(5, 7)}.`, link: s.link })) : [])] : [],
    ablaeufe,
    ketten,
    signale,
    gesten,
    nichtGelesen,
    ...(namenKarte ? { namen: namenKarte } : {}),
  };
}
