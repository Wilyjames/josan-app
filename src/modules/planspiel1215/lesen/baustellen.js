// ============================================================
//  PLANSPIEL 1215 · BAUSTELLEN 1218 (clé planspiel:baustellen_1218) — LECTEUR PUR : toutes les Baustellen réelles, KW par KW.
//  Demande de la Chefin (18.12.) : « montre-moi toutes les Baustellen dans le Planspiel » ; « les Baustellen varient en fonction
//  du Kalenderwoche … je ne veux pas quelque chose de figé ». Remplace les 3 « Projekte der Woche » (quellenLeser.js
//  projekteDerWoche : tronqué à 3 projets, aucune Baustelle — INVENTAIRE-PROD.md, ligne corrigée le 18.12.).
//  Concept : CV:268 (un détail reste limité aux droits du lecteur), CV:298 / CV:352 (identité d'un objet et sa continuité),
//  CV:931 et CV:953 (chaque chiffre avec sa date et sa source, sinon « nicht gelesen »), CV:1403 / R34 (icône + mot + couleur).
//
//  Entrée (ce que l'hôte a déjà lu, rien d'autre) : quellen.baustellen = {
//    wochen : [{ montag, kw, einsaetze: [{ iso, baustelle, projekt, geplant, bestaetigt, stunden, person? }] | null }] | null
//             — les Schichten de chaque semaine lue par le Leitstand, mesurées par SA fonction (leitstand/kette.js
//               wocheMessenVoll) ; l'hôte (host/baustellenQuelle.js baustellenWochen) n'y met le nom de la personne
//               (`person`) que pour un compte du BUREAU (règle de la Chefin, 18.12. 19:23 : « le bureau doit voir le nom de
//               tous les Mitarbeiter ») ;
//    namen : bool — les noms ont été transmis (compte du bureau) ; sinon aucune liste de personnes ;
//    projekteGelesen : bool — la liste des projets a été lue pour ce profil (sinon « Projekt: nicht gelesen ») ;
//    projektBaustellen : [{ projekt, baustellen: [noms] }] | null — les Baustellen rattachées à la main à un projet ;
//    namenBuch : [noms] | null — les NOMS (clés) du carnet des Baustellen des Stammdaten, rien d'autre (baustellenNamenAus) ;
//    standard : "AAAA-MM-JJ" | null — le lundi de la semaine que montre la ville (fenêtre du Leitstand) ;
//    gelesenAm : horodatage ISO de la lecture }.
//  Sortie : { stand, standard, wochen: [{ montag, kw, von, bis, gelesen, mit, ohne, ohneName, leute }], quellen, eintraege, nichtGemessen }
//  — chaque Baustelle « mit » porte `leute` (qui y travaille cette KW : nom, jours, Schichten, Std., bestätigt / offen) quand
//  les noms ont été transmis, sinon null. Aucune Baustelle n'est inventée : une Baustelle existe parce qu'un plan, un projet
//  ou le carnet la nomme. Aucune adresse, aucun montant, aucun motif d'absence (une absence n'est pas une Schicht « Geplant »).
//  « Std. », jamais « h » ; « nicht gelesen » au lieu de 0.
// ============================================================
import { adressSchluessel } from "../../../lib/baustellen-adresse.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const rund1 = (v) => Math.round(v * 10) / 10;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Les NOMS des Baustellen du carnet des Stammdaten (clés de baustellenAdr et baustellenAdrFelder) — jamais une adresse,
 *  jamais un autre champ. null si l'objet n'a pas été lu. Appelé par l'hôte, qui ne garde que ce tableau. */
export function baustellenNamenAus(sd) {
  if (!sd || typeof sd !== "object" || Array.isArray(sd)) return null;
  const namen = [];
  for (const feld of ["baustellenAdr", "baustellenAdrFelder"]) {
    const buch = sd[feld];
    if (!buch || typeof buch !== "object" || Array.isArray(buch)) continue;
    for (const k of Object.keys(buch)) { const n = txt(k); if (n && !namen.includes(n)) namen.push(n); }
  }
  return namen;
}

/** Jour ISO + n jours (calcul sur la date seule, en UTC : le fuseau de l'appareil n'y change rien). */
function plusTage(iso, n) {
  if (!ISO.test(String(iso || ""))) return null;
  const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const kurzDatum = (iso) => (ISO.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
const wochentag = (montag, iso) => { if (!ISO.test(String(montag || "")) || !ISO.test(String(iso || ""))) return null; const t = Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${montag}T12:00:00Z`)) / 864e5); return t >= 0 && t <= 6 ? t : null; };

/** Une identité stable pour un nom de Baustelle : même norme que la maison (lib/baustellen-adresse.js, une seule autorité
 *  pour « ce nom désigne-t-il le même chantier »), puis une empreinte courte (FNV-1a) pour l'attribut data-* du dessin. */
function idVon(schluessel) {
  let h = 0x811c9dc5; const s = schluessel.toLowerCase();
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return `bau.${h.toString(16).padStart(8, "0")}`;
}
function namenRegister() {
  const buch = {}, ids = new Map();
  /** → { schluessel, id } : le premier nom écrit fait foi ; un nom « identique à la norme près » retrouve la même Baustelle. */
  return (name) => {
    const n = txt(name); if (!n) return null;
    const k = adressSchluessel({ baustellenAdr: buch }, n);
    if (!Object.prototype.hasOwnProperty.call(buch, k)) buch[k] = 1;
    if (!ids.has(k)) { let id = idVon(k); const vergeben = new Set(ids.values()); for (let z = 2; vergeben.has(id); z += 1) id = `${idVon(k)}-${z}`; ids.set(k, id); }
    return { schluessel: k, id: ids.get(k) };
  };
}

const zustandVon = (b) => (b.offen.schichten > 0
  ? { art: "offen", zeichen: "!", wort: `${b.offen.schichten} ${b.offen.schichten === 1 ? "Schicht" : "Schichten"} nicht bestätigt` }
  : { art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" });

export function lesenBaustellen(quellen = {}, { profil = null, heute = "" } = {}) {   // eslint-disable-line no-unused-vars
  const q = (quellen && quellen.baustellen) || null;
  const leer = { stand: "nicht_gelesen", standard: null, wochen: [], quellen: { plan: { gelesen: false }, projekte: { gelesen: false }, adressbuch: { gelesen: false } }, eintraege: [], nichtGemessen: ["plan", "projekte", "adressbuch"] };
  if (!q || typeof q !== "object") return leer;
  const planGelesen = Array.isArray(q.wochen);
  const projekteGelesen = q.projekteGelesen === true;
  const buchGelesen = Array.isArray(q.namenBuch);
  const personen = q.namen === true;   // les noms des Mitarbeiter : compte du bureau seulement (l'hôte décide)
  const name = namenRegister();
  const NAME = new Map();   // id → le nom tel qu'il est écrit (premier vu)
  const merke = (roh) => { const r = name(roh); if (r && !NAME.has(r.id)) NAME.set(r.id, txt(roh)); return r; };

  // 1. chaque semaine du plan : les Baustellen avec au moins une Schicht geplant (maillon 2 du Leitstand : ni stornierte ni Ausfall)
  const wochen = (planGelesen ? q.wochen : []).filter((w) => w && ISO.test(String(w.montag || "")))
    .slice().sort((a, b) => (a.montag < b.montag ? -1 : a.montag > b.montag ? 1 : 0));
  const proWoche = new Map();   // montag → Map(id → agrégat)
  const leuteWoche = new Map();   // montag → Set(clé de personne), noms transmis seulement
  for (const w of wochen) {
    if (!Array.isArray(w.einsaetze)) { proWoche.set(w.montag, null); continue; }
    const M = new Map(), L = new Set();
    for (const e of w.einsaetze) {
      if (!e || e.geplant !== true) continue;
      const stunden = zahl(e.stunden); if (stunden <= 0) continue;
      const roh = txt(e.baustelle), ohneName = !roh || roh === "—";
      const r = ohneName ? { id: "bau.ohne-name", schluessel: "" } : merke(roh);
      if (!r) continue;
      const b = M.get(r.id) || { id: r.id, ohneName, schichten: 0, stunden: 0, bestaetigt: { schichten: 0, stunden: 0 }, offen: { schichten: 0, stunden: 0 }, tage: new Set(), projekte: new Set(), ohneProjekt: 0, leute: new Map() };
      b.schichten += 1; b.stunden += stunden;
      if (e.bestaetigt === true) { b.bestaetigt.schichten += 1; b.bestaetigt.stunden += stunden; } else { b.offen.schichten += 1; b.offen.stunden += stunden; }
      const t = wochentag(w.montag, e.iso); if (t != null) b.tage.add(t);
      const pn = personen ? txt(e.person).replace(/\s+/g, " ") : "";
      if (pn) {   // une même personne écrite avec une autre casse ou d'autres blancs reste UNE personne ; le premier nom écrit fait foi
        const pk = pn.toLowerCase(); L.add(pk);
        const l = b.leute.get(pk) || { name: pn, schichten: 0, stunden: 0, tage: new Set(), bestaetigt: { schichten: 0, stunden: 0 }, offen: { schichten: 0, stunden: 0 } };
        l.schichten += 1; l.stunden += stunden; if (t != null) l.tage.add(t);
        if (e.bestaetigt === true) { l.bestaetigt.schichten += 1; l.bestaetigt.stunden += stunden; } else { l.offen.schichten += 1; l.offen.stunden += stunden; }
        b.leute.set(pk, l);
      }
      if (txt(e.projekt)) b.projekte.add(txt(e.projekt)); else b.ohneProjekt += 1;
      M.set(r.id, b);
    }
    proWoche.set(w.montag, M); leuteWoche.set(w.montag, L);
  }
  // 2. les Baustellen nommées ailleurs : rattachées à un projet (lu), écrites dans le carnet des Stammdaten (lu)
  const ausProjekt = new Map();   // id → Set(projets)
  if (projekteGelesen && Array.isArray(q.projektBaustellen)) {
    for (const p of q.projektBaustellen) for (const n of (p && Array.isArray(p.baustellen) ? p.baustellen : [])) { const r = merke(n); if (r) { if (!ausProjekt.has(r.id)) ausProjekt.set(r.id, new Set()); if (txt(p.projekt)) ausProjekt.get(r.id).add(txt(p.projekt)); } }
  }
  const imBuch = new Set();
  if (buchGelesen) for (const n of q.namenBuch) { const r = merke(n); if (r) imBuch.add(r.id); }

  const projektVon = (b) => {
    if (!projekteGelesen) return { art: "nicht_gelesen", namen: [], ohneSchichten: 0, text: "Projekt: nicht gelesen" };
    const namen = [...b.projekte].sort((x, y) => x.localeCompare(y, "de"));
    if (!namen.length) return { art: "ohne", namen: [], ohneSchichten: b.ohneProjekt, text: "ohne Projekt" };
    return { art: "projekt", namen, ohneSchichten: b.ohneProjekt, text: `${namen.length === 1 ? "Projekt" : "Projekte"}: ${namen.join(", ")}${b.ohneProjekt ? ` · ${b.ohneProjekt} ${b.ohneProjekt === 1 ? "Schicht" : "Schichten"} ohne Projekt` : ""}` };
  };
  const projektOhneSchicht = (id) => {
    if (!projekteGelesen) return { art: "nicht_gelesen", namen: [], text: "Projekt: nicht gelesen" };
    const s = ausProjekt.get(id); const namen = s ? [...s].sort((x, y) => x.localeCompare(y, "de")) : [];
    return namen.length ? { art: "projekt", namen, text: `${namen.length === 1 ? "Projekt" : "Projekte"}: ${namen.join(", ")}` } : { art: "ohne", namen: [], text: "ohne Projekt" };
  };

  const alleIds = [...NAME.keys()];
  const kwVon = (montag) => { const w = wochen.find((x) => x.montag === montag); return w && txt(w.kw) ? txt(w.kw) : null; };
  const aus = wochen.map((w) => {
    const M = proWoche.get(w.montag);
    const kopf = { montag: w.montag, kw: txt(w.kw) || null, von: kurzDatum(w.montag), bis: kurzDatum(plusTage(w.montag, 6)) };
    if (!M) return { ...kopf, gelesen: false, mit: [], ohne: [], ohneName: null, leute: null };
    const mit = [...M.values()].filter((b) => !b.ohneName).map((b) => {
      const x = { id: b.id, name: NAME.get(b.id) || "", schichten: b.schichten, stunden: rund1(b.stunden),
        bestaetigt: { schichten: b.bestaetigt.schichten, stunden: rund1(b.bestaetigt.stunden) }, offen: { schichten: b.offen.schichten, stunden: rund1(b.offen.stunden) },
        tage: [...b.tage].sort((p, r) => p - r), projekt: projektVon(b), imAdressbuch: buchGelesen ? imBuch.has(b.id) : null,
        leute: personen ? [...b.leute.values()].map((l) => { const y = { name: l.name, schichten: l.schichten, stunden: rund1(l.stunden), tage: [...l.tage].sort((p, r) => p - r),
          bestaetigt: { schichten: l.bestaetigt.schichten, stunden: rund1(l.bestaetigt.stunden) }, offen: { schichten: l.offen.schichten, stunden: rund1(l.offen.stunden) } }; return { ...y, zustand: zustandVon(y) }; })
          .sort((p, r) => r.stunden - p.stunden || p.name.localeCompare(r.name, "de")) : null };
      return { ...x, zustand: zustandVon(x) };
    }).sort((p, r) => r.stunden - p.stunden || p.name.localeCompare(r.name, "de"));
    const on = M.get("bau.ohne-name");
    const ohneName = on ? { schichten: on.schichten, stunden: rund1(on.stunden), bestaetigt: { schichten: on.bestaetigt.schichten, stunden: rund1(on.bestaetigt.stunden) }, offen: { schichten: on.offen.schichten, stunden: rund1(on.offen.stunden) } } : null;
    // sans Schicht cette semaine : nommée par une AUTRE semaine du plan, un projet ou le carnet — avec la KW d'avant et d'après
    const ohne = alleIds.filter((id) => !M.has(id)).map((id) => {
      const vor = [...wochen].reverse().find((v) => v.montag < w.montag && proWoche.get(v.montag) && proWoche.get(v.montag).has(id));
      const nach = wochen.find((v) => v.montag > w.montag && proWoche.get(v.montag) && proWoche.get(v.montag).has(id));
      const quellen = [...(vor || nach ? ["plan"] : []), ...(ausProjekt.has(id) ? ["projekt"] : []), ...(imBuch.has(id) ? ["adressbuch"] : [])];
      return { id, name: NAME.get(id) || "", zuletzt: vor ? kwVon(vor.montag) : null, naechste: nach ? kwVon(nach.montag) : null, quellen, projekt: projektOhneSchicht(id), imAdressbuch: buchGelesen ? imBuch.has(id) : null };
    }).filter((o) => o.quellen.length > 0)
      .sort((p, r) => (r.zuletzt ? 1 : 0) - (p.zuletzt ? 1 : 0) || p.name.localeCompare(r.name, "de"));
    return { ...kopf, gelesen: true, mit, ohne, ohneName, leute: personen ? (leuteWoche.get(w.montag) || new Set()).size : null };
  });

  // la semaine montrée d'abord : celle de la ville (fenêtre du Leitstand) ; sinon celle qui contient « heute » ; sinon aucune
  const mitHeute = ISO.test(String(heute || "")) ? aus.find((w) => w.montag <= heute && heute <= plusTage(w.montag, 6)) : null;
  const standard = q.standard && aus.some((w) => w.montag === q.standard) ? q.standard : mitHeute ? mitHeute.montag : null;
  const nichtGemessen = [...(planGelesen ? [] : ["plan"]), ...(projekteGelesen ? [] : ["projekte"]), ...(buchGelesen ? [] : ["adressbuch"])];
  return {
    stand: planGelesen ? "ok" : "nicht_gelesen",
    standard,
    gelesenAm: txt(q.gelesenAm) || null,
    wochen: aus,
    quellen: { plan: { gelesen: planGelesen, wochen: aus.filter((w) => w.gelesen).length }, projekte: { gelesen: projekteGelesen }, adressbuch: { gelesen: buchGelesen, anzahl: buchGelesen ? imBuch.size : null } },
    eintraege: [],
    nichtGemessen,
  };
}
