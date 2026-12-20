// ============================================================
//  V2 · ANSCHLUSS · sicht.js (plan 1217, V2-RACCORD LOT 4e) — LE FILTRE DE DROITS DE TOUT CE QUE LES ÉCRANS V2 MONTRENT.
//  Écart relevé par ÉTUDE-V2-1 (E1-278, E1-054, E1-377) et ÉTUDE-V2-2 : `propagation/sichtbarkeit.js verdiktFuer`
//  n'était appelé par aucun écran réel ; conflits et verdicts sortaient sans filtre de profil.
//  Désormais, TOUT ce que `lauf` / `v2Lage` rendent passe par ici avant un écran (Lage, Wochenplan, Dossier, Vergleich,
//  Krise), Meine Signale et Josan. Selbst et Stadt ne lisent pas `lauf` : s'ils le lisent un jour, c'est par cette porte
//  (banc `sicht-1218` : aucun lecteur de `lauf` hors de la liste ci-dessous).
//
//  Règle : LES MÊMES DROITS QUE LE VERLAUF, PAR DOMAINE. Le serveur ouvre un domaine du Verlauf à un profil qui porte
//  l'un des droits de `verlauf_domaene_recht` (migration 20261029180400, seule à écrire cette table ; jointure
//  `role_permissions`, 20261103177600). `VERLAUF_RECHT` en recopie les lignes des domaines que la V2 touche (banc :
//  chaque ligne recopiée existe dans la migration, à l'identique). Le droit est jugé sur la MÊME table
//  `role_permissions`, lue par l'app (lib/rechteSpeicher.js `liveRollen`, feuille sans paie), pour le profil COURANT
//  (lib/akteurKarte.js `verlaufAkteur().drole`, feuille sans import). Aucun droit n'est créé ici : on réduit.
//    · plan        (ansicht.plan)                       → les verdicts personal, le Wochenplan, les Doppelbelegungen,
//                                                         le Vergleich, la Krise, Josan, le lieu d'un signal ;
//    · antraege    (ansicht.antr, ansicht.abwesenheiten)  → qu'une personne soit indisponible (« in diesem Zeitraum
//                                                         nicht einsetzbar ») ; sans lui : « nicht einsetzbar » ;
//    · verwaltung / personalakte                        → ce que dit la Personalakte ; sans eux : « nicht einsetzbar » ;
//    · fuhrpark, unterkunft, material                   → les verdicts de ces domaines (quand la V2 les jugera).
//  Pour TOUS les profils, GF comprise : jamais un montant de paie, jamais le motif d'une absence (la ligne entière part).
//  Sans profil, ou table des droits pas encore lue : RIEN (« Rechte nicht gelesen ») — jamais le standard du code.
//  PUR : aucune horloge, aucun stockage ; les deux lecteurs sont injectables (bancs).
// ============================================================
import { verlaufAkteur } from "../../../lib/akteurKarte.js"; let VERTR = null; /** A56 n°29 (fix:vertretung_ende_1219) : la PORTE de la suppléance — vertretungSicht1219.js s'y pose (chargé au démarrage par src/supabase.js) ; porte vide ou clé AUS : même lecteur. QUELLEN 19.12 (anschluss-lesen 16.7) : sicht.js reste une feuille, sans client. */ export function vertretungPorteSetzen(p) { VERTR = p && typeof p.mit === "function" && typeof p.stand === "function" ? p : null; }   // A56 n°29 (fix:vertretung_ende_1219, AUS = même lecteur)
import { liveRollen, rechteStand, rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { schalterAn } from "../../../lib/schalterKarte.js"; const rechtOderListe1219 = (r, p, l) => (schalterAn("fix:rollen_recht_1219") ? rechtOderStandard(r, p, l) : l.includes(p));   // = lib/rollenRecht1219.js, recopié : sicht.js reste une feuille (sicht-1218 ①) ; AUS : GELD_PROFILE.includes

/** QUELLEN · fix 16.5 (18.12) : clé fix:v2_geld_sicht_1218 AN → hors GELD_PROFILE, AUCUN montant à aucune profondeur
 *  (variantes du Vergleich, plans de la Krise, « bedeutung ») ; AUS : le filtre d'avant (premier niveau), à l'octet. */
/** Recopie de propagation/sichtbarkeit.js GELD_PROFILE (sicht.js reste une feuille ; banc geld-sicht-1218 : égalité). */
export const GELD_PROFILE = Object.freeze(["chefin", "statistiker", "projektmanager"]);
export const V2_GELD_SICHT = "fix:v2_geld_sicht_1218";
export const v2GeldSichtAn = () => { try { return schalterAn(V2_GELD_SICHT) === true; } catch { return false; } };

/** Recopie des lignes de public.verlauf_domaene_recht (20261029180400) pour les domaines que la V2 touche. */
export const VERLAUF_RECHT = Object.freeze({
  plan: Object.freeze(["ansicht.plan"]),
  antraege: Object.freeze(["ansicht.antr", "ansicht.abwesenheiten"]),
  verwaltung: Object.freeze(["ansicht.dokumente", "ansicht.schulungen", "ansicht.urlaubverw", "ansicht.psakleidung", "ansicht.kosten"]),
  personalakte: Object.freeze(["personal.select"]),
  fuhrpark: Object.freeze(["ansicht.fzliste", "ansicht.fzzuord", "ansicht.fzprotokoll", "ansicht.fzpostfach", "ansicht.fzfuehrerschein", "ansicht.fzadac", "ansicht.fzwartung", "ansicht.fzereignis", "ansicht.fzfahrten", "ansicht.fzversicherung", "ansicht.fzkosten"]),
  unterkunft: Object.freeze(["ansicht.unterkunft"]),
  material: Object.freeze(["ansicht.material", "ansicht.matverfolgung"]),
});
/** Domaine d'un verdict V2 → domaine du Verlauf. */
export const V2_ZU_VERLAUF = Object.freeze({ personal: "plan", fahrzeug: "fuhrpark", bett: "unterkunft", betten: "unterkunft", material: "material", buero: "verwaltung" });

export const KEIN_RECHT = "Keine Berechtigung für den Wochenplan: hier wird nichts angezeigt.";
export const RECHTE_NICHT_GELESEN = "Rechte nicht gelesen: hier wird nichts angezeigt.";

const txt = (v) => (v == null ? "" : String(v)).trim(); let NAMEN = null; /** HOTFIX N1 (AUDIT-NOMS) : la porte des noms (namenSicht.js s'y pose, fix:v2_namen_verdikt_1219 ; sans elle ou AUS : rien) — sicht.js reste une feuille. */ export function namenPorteSetzen(p) { NAMEN = p && typeof p.mit === "function" && typeof p.version === "function" ? p : null; }
let BAUST = null; /** concept:v2_sicht_baustelle_1220 (§16.5) : la porte des droits par chantier (baustelleSicht1220.js s'y pose ; sans elle ou AUS : rien, aucun calcul). */ export function baustellenPorteSetzen(p) { BAUST = p && typeof p.mit === "function" && typeof p.stand === "function" ? p : null; }

/**
 * Le lecteur : → { profil, gelesen, darf: { plan, antraege, verwaltung, personalakte, fuhrpark, unterkunft, material } }.
 * @param o.profil   drole du profil (défaut : l'acteur courant)
 * @param o.rollen   (recht) → drole[] | null (défaut : la table role_permissions lue par l'app)
 */
export function leserAus({ profil, rollen = liveRollen } = {}) {
  const p = txt(profil === undefined ? (verlaufAkteur() || {}).drole : profil);
  let gelesen = false;
  const hat = (r) => { let l; try { l = rollen(r); } catch { l = null; } if (Array.isArray(l)) gelesen = true; return !!p && Array.isArray(l) && l.includes(p); };
  const darf = {};
  for (const [d, rechte] of Object.entries(VERLAUF_RECHT)) darf[d] = rechte.map(hat).some(Boolean);
  // la table est « lue » si au moins un droit y répond ; sans profil ou sans table : rien n'est ouvert
  if (!p || !gelesen) for (const d of Object.keys(darf)) darf[d] = false;
  return Object.freeze({ profil: p || null, gelesen: !!p && gelesen, darf: Object.freeze(darf) });
}

/** Le lecteur du profil courant (l'acteur de la session, la table des droits de l'app). Même objet tant que ni le profil
 *  ni la table ne changent (les écrans s'en servent comme dépendance). */
let zuletzt = null;
export function aktuellerLeser() {
  const p = txt((verlaufAkteur() || {}).drole);
  const n = rechteStand() + (VERTR ? VERTR.stand() : 0) + (BAUST ? BAUST.stand() : 0);   // AUS : + 0 (concept:v2_sicht_baustelle_1220 AUS : + 0)
  const nv = NAMEN ? NAMEN.version() : -1; if (zuletzt && zuletzt.p === p && zuletzt.n === n && zuletzt.nv === nv) return zuletzt.L;
  const L = ((L1) => (BAUST ? BAUST.mit(L1) : L1))(((L0) => (nv >= 0 ? NAMEN.mit(L0, verlaufAkteur()) : L0))(VERTR ? VERTR.mit(leserAus({ profil: p }), leserAus) : leserAus({ profil: p })));   // concept:v2_sicht_baustelle_1220 : AUS → L1 lui-même   // AUS : le lecteur lui-même ; HOTFIX N1 (fix:v2_namen_verdikt_1219 AN) : + namenText
  zuletzt = { p, n, L, nv };
  return L;
}

/** Le motif d'un refus, en allemand (aucun nom, aucun motif). */
export const verweigertText = (L) => (L && L.profil && L.gelesen ? KEIN_RECHT : RECHTE_NICHT_GELESEN);

// --- le texte ------------------------------------------------------------
// jamais, pour personne : le motif d'une absence (santé, congé) et la paie (un montant, un taux, un décompte)
const NIE = /(?:^|[^\p{L}])(krank(?!\p{L})|krankmeld|krankschreib|erkrank|arbeitsunfähig|arzt|ärzt|attest|diagnos|gesundheitl|urlaub|elternzeit|mutterschutz|lohn|gehalt|abrechnung|stundensatz|zuschlag)|\d[\d.,]*\s?(€|euro(?!\p{L})|eur(?!\p{L}))|€/iu;
// ce que dit la Personalakte (motor GRUND_TEXT.DOSSIER_GESPERRT, maPlanbar) : domaine verwaltung / personalakte
const AKTE = /laut Personalakte für [^,;()]+? nicht einsetzbar/gu;
// qu'une personne soit absente ou en formation (motor GRUND_TEXT.GESPERRT, « nur ob, nie warum ») : domaine antraege
const ABWESEND = /in diesem Zeitraum nicht einsetzbar/gu;

// LOT 4f : le détail d'un autre domaine dans le verdict d'une Schicht (« Fahrzeug: … », « 1 × Material: … ») suit le droit
// du Verlauf de CE domaine (fuhrpark, unterkunft, material) ; sans lui : le domaine et « nicht freigegeben », sans détail.
const DOMAENE_PRAEFIX = /^(\d+ × )?(Fahrzeug|Unterkunft|Material): /u;
const PRAEFIX_RECHT = Object.freeze({ Fahrzeug: "fuhrpark", Unterkunft: "unterkunft", Material: "material" });

// --- concept:v2_sicht_baustelle_1220 (§16.5, §10.2 ; décision du Chef 20.12, 21:22Z) ---------------------------------------
// Un chantier que ce profil n'a pas le droit de voir : SEULEMENT « nicht verfügbar », sans nom de chantier, sans personne, sans
// motif, sans horaire. Le lecteur porte `baustellen` (Map nom en minuscules → true, les chantiers VISIBLES) seulement clé AN et
// profil restreint (porte baustelleSicht1220.js) ; sinon le champ n'existe pas et rien ici ne calcule (une lecture de propriété).
// `verborgen` (Set) : les noms des chantiers cachés RENCONTRÉS dans la forme filtrée, pour retirer tout texte qui les nomme.
export const NICHT_VERFUEGBAR = "nicht verfügbar";
const istBaustellenLeser = (L) => !!(L && L.baustellen instanceof Map);
const baustelleSchluessel = (b) => { const k = txt(b).toLowerCase(); return k === "—" ? "" : k; };
export const baustelleVerborgen = (b, L) => { if (!istBaustellenLeser(L)) return false; const k = baustelleSchluessel(b); return !!k && !L.baustellen.has(k); };
const BAUSTELLE_IM_TEXT = /Baustelle ([^·(),]+?) ·/gu;
function textVerbirgt(t, L) {
  for (const m of t.matchAll(BAUSTELLE_IM_TEXT)) if (baustelleVerborgen(m[1], L)) return true;
  if (L.verborgen instanceof Set) { const k = t.toLowerCase(); for (const n of L.verborgen) if (nenntWort(k, n)) return true; }
  return false;
}
const WORTZEICHEN = /[\p{L}\p{N}]/u;
/** `n` figure dans `k` comme mot entier (pas « Ost » dans « Kostas ») ; sans lookbehind. */
function nenntWort(k, n) {
  for (let i = k.indexOf(n); i >= 0; i = k.indexOf(n, i + 1)) {
    const vor = i > 0 ? k[i - 1] : ""; const nach = k[i + n.length] || "";
    if (!(vor && WORTZEICHEN.test(vor)) && !(nach && WORTZEICHEN.test(nach))) return true;
  }
  return false;
}
const ZUSTAND_RANG_SICHT = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };   // = lage.js ZUSTAND_RANG (recopie : sicht.js reste une feuille)
/** La somme de la Lage recomptée sur les seuls verdicts visibles (aucun compte ne trahit un chantier caché). */
function summeSichtbar(verdikte, alt) {
  if (!alt || typeof alt !== "object") return alt;
  const z = (x) => verdikte.filter((v) => v.zustand === x).length;
  return { ...alt, schichten: verdikte.length, bereit: z("bereit"), zuBestaetigen: z("zu_bestaetigen"), nichtMoeglich: z("nicht_moeglich"),
    schlimmster: verdikte.reduce((s0, v) => (ZUSTAND_RANG_SICHT[v.zustand] > ZUSTAND_RANG_SICHT[s0] ? v.zustand : s0), verdikte.length ? "bereit" : "zu_bestaetigen") };
}
/** AN et premier passage (pas encore de `verborgen`) : la forme filtrée par `f`, puis tout texte qui nomme un chantier caché retiré. */
const ersterBaustellenPass = (L, x) => istBaustellenLeser(L) && !(L.verborgen instanceof Set) && !!x && !!(L.darf && L.darf.plan);
/** Le lecteur complété des chantiers cachés nommés dans `liste` (objets à champ `baustelle`, ou noms). AUS : L lui-même. */
function mitVerborgenen(L, liste) {
  if (!istBaustellenLeser(L)) return L;
  const v = new Set(L.verborgen instanceof Set ? L.verborgen : []);
  for (const x of Array.isArray(liste) ? liste : []) {
    const o = x && typeof x === "object"; const b = o ? x.baustelle : x;
    if (!baustelleVerborgen(b, L)) continue;
    v.add(baustelleSchluessel(b));
    if (o) for (const id of [x.engagementId, x.id]) if (txt(id)) v.add(txt(id).toLowerCase());   // l'id d'engagement d'un chantier caché, écrit en clair dans un motif, ne sort pas non plus
  }
  return Object.freeze({ ...L, verborgen: v });
}
const kurzHash = (s) => { let h = 5381; for (const c of String(s == null ? "" : s)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
/** La seule forme d'un verdict d'un chantier caché : aucun champ du chantier (ni nom, ni Schicht, ni équipe, ni motif, ni source). */
export const nichtVerfuegbar = (v) => Object.freeze({ id: `nv-${kurzHash(v && v.id)}`, kurz: "", zustand: "zu_bestaetigen", baustelle: "", engagementId: "", segment: null,
  gruende: [], fehlend: [], quellen: {}, tag: "", team: "", zeile: NICHT_VERFUEGBAR, gefiltert: true, verborgen: true });
/** Toute chaîne qui nomme un chantier caché devient « nicht verfügbar », à toute profondeur (les clés restent). AUS : x. */
export function ohneVerborgeneTief(x, L) {
  if (!istBaustellenLeser(L)) return x;
  const geh = (w) => {
    if (typeof w === "string") return textVerbirgt(w, L) ? NICHT_VERFUEGBAR : w;
    if (Array.isArray(w)) return w.map(geh);
    if (w && typeof w === "object" && [Object.prototype, null].includes(Object.getPrototypeOf(w))) return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, geh(v)]));
    return w;   // Map, Date… : tels quels (aucun texte de chantier n'y est rangé par les formes d'écran)
  };
  return geh(x);
}

/** Un texte tel que ce profil peut le lire : la chaîne réduite, ou null (rien ne sort). */
export function textFuer(s, L) {
  if (s == null) return s;
  const t = String(s);
  if (NIE.test(t)) return null;
  if (istBaustellenLeser(L) && textVerbirgt(t, L)) return NICHT_VERFUEGBAR;   // concept:v2_sicht_baustelle_1220 (AUS : champ absent, rien)
  const pr = DOMAENE_PRAEFIX.exec(t);
  if (pr && !(L && L.darf[PRAEFIX_RECHT[pr[2]]])) return `${pr[1] || ""}${pr[2]}: nicht freigegeben`;
  let out = t;
  if (!(L && (L.darf.verwaltung || L.darf.personalakte))) out = out.replace(AKTE, "nicht einsetzbar");
  if (!(L && L.darf.antraege)) out = out.replace(ABWESEND, "nicht einsetzbar");
  return L && typeof L.namenText === "function" ? L.namenText(out) : out;   // HOTFIX N1 : la règle des noms (AUS : `out` d'hier)
}
const texte = (l, L) => (Array.isArray(l) ? l.map((x) => textFuer(x, L)).filter((x) => x != null) : []);
const quellenFuer = (q) => Object.fromEntries(Object.entries(q || {}).filter(([k]) => !NIE.test(k)));
// aucun champ d'argent dans une forme d'écran (les écrans disent « nicht gemessen ») ; s'il en apparaissait un : dehors
const GELD_FELD = /betrag|euro|preis|lohn|gehalt|stundensatz/i;
const ohneGeld = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !GELD_FELD.test(k)));
// fix:v2_geld_sicht_1218 : les clés d'argent (dont `kosten` et `total`) partent, à toute profondeur ; un montant écrit dans
// un texte (« 480 € », « 12 EUR ») devient « Betrag nicht freigegeben ». Le profil Geld (concept 16.5) garde tout.
// F39 (relecture C2, B3) : aussi la devise AVANT le nombre (« EUR 480 », « € 480 », « €480 ») et « Euro » écrit en entier.
const GELD_TIEF = /betrag|euro|preis|lohn|gehalt|stundensatz|kosten|^total$|^eur$|gegenreferenz|mandat/i;
const BETRAG_TEXT = /(?:€|\beuro?(?!\p{L}))\s?[+−-]?\d[\d.,]*|[+−-]?\d[\d.,]*\s?(?:€|euro?(?!\p{L}))/giu;
export const darfGeld = (L) => !!(L && L.profil && rechtOderListe1219("sonder.v2_betraege_sehen", L.profil, GELD_PROFILE));
export function ohneGeldTief(x, L, an = v2GeldSichtAn) {
  if (!an() || darfGeld(L)) return x;
  const geh = (w) => {
    if (typeof w === "string") return w.replace(BETRAG_TEXT, "Betrag nicht freigegeben");
    if (Array.isArray(w)) return w.map(geh);
    if (w && typeof w === "object") return Object.fromEntries(Object.entries(w).filter(([k]) => !GELD_TIEF.test(k)).map(([k, v]) => [k, geh(v)]));
    return w;
  };
  return geh(x);
}

/** Le domaine du Verlauf qu'il faut pour voir ce verdict. */
const domaeneVon = (v) => V2_ZU_VERLAUF[txt(v && v.domaene) || "personal"] || "plan";
export const darfVerdikt = (v, L) => !!(L && L.darf[domaeneVon(v)]);

/** Un verdict d'écran (forme anzeigeEcht) pour ce profil, ou null s'il ne doit même pas savoir qu'il existe. */
export function verdiktFuerLeser(v, L) {
  if (!v || !darfVerdikt(v, L)) return null;
  if (baustelleVerborgen(v.baustelle, L)) return nichtVerfuegbar(v);   // concept:v2_sicht_baustelle_1220 (AUS : false sans calcul)
  const zeile = textFuer(v.zeile, L);
  return Object.freeze(ohneGeld({ ...v, gruende: texte(v.gruende, L), fehlend: texte(v.fehlend, L), quellen: quellenFuer(v.quellen), zeile: zeile == null ? "" : zeile, gefiltert: true }));
}
const verdikteFuer = (l, L) => (Array.isArray(l) ? (istBaustellenLeser(L) ? ((L2) => l.filter((v) => !baustelleVerborgen(v && v.baustelle, L2)).map((v) => verdiktFuerLeser(v, L2)).filter(Boolean))(mitVerborgenen(L, l)) : l.map((v) => verdiktFuerLeser(v, L)).filter(Boolean)) : []);   // concept:v2_sicht_baustelle_1220 AN : un chantier caché ne figure pas dans une liste

/** Le refus : la forme d'un écran vide, sans un chiffre ni un lieu. */
const verweigert = (L, extra = {}) => Object.freeze({ verweigert: true, text: verweigertText(L), ...extra });

// --- les formes des écrans --------------------------------------------------
export function verdikteSicht(verdikte, L) {
  return L && L.darf.plan ? verdikteFuer(verdikte, L) : [];
}
export function planSicht(d, L) {
  if (ersterBaustellenPass(L, d)) { const L2 = mitVerborgenen(L, d.zeilen); return ohneVerborgeneTief(planSicht({ ...d, zeilen: (d.zeilen || []).filter((z) => !baustelleVerborgen(z && z.baustelle, L2)) }, L2), L2); }   // concept:v2_sicht_baustelle_1220 AN : la ligne d'un chantier caché ne sort pas
  if (!(L && L.darf.plan)) return verweigert(L, { von: d ? d.von : "", bis: d ? d.bis : "", zeilen: [], quellen: {}, fehlend: [] });
  const rest = { ...d };
  delete rest.stand;   // `stand` : le registre interne des sources (non affiché) ne sort pas
  return { ...rest, quellen: quellenFuer(d.quellen), zeilen: d.zeilen.map((z) => ({ ...z, verdikt: z.verdikt ? verdiktFuerLeser(z.verdikt, L) : null, ...(typeof L.namenText === "function" && Array.isArray(z.posten) ? { posten: z.posten.map((x) => (x && x.wer ? { ...x, wer: L.namenText(x.wer) } : x)) } : {}) })),   /* HOTFIX N1 : la personne d'un Posten (AUS : rien) */
    ...(d.buero ? { buero: bueroSicht(d.buero, L) } : {}) };
}
export function doppeltSicht(d, L) {
  if (ersterBaustellenPass(L, d)) {   // concept:v2_sicht_baustelle_1220 AN : la personne reste sur le chantier visible ; l'autre côté = « nicht verfügbar » (ni lieu, ni heure, ni phrase)
    const L2 = mitVerborgenen(L, (d.faelle || []).flatMap((f) => [...(f && Array.isArray(f.baustellen) ? f.baustellen : []), ...(f && Array.isArray(f.verdikte) ? f.verdikte : [])]));
    const fall = (f) => (f && Array.isArray(f.baustellen) && f.baustellen.some((b) => baustelleVerborgen(b, L2))
      ? { ...f, baustellen: f.baustellen.map((b) => (baustelleVerborgen(b, L2) ? NICHT_VERFUEGBAR : b)), zeit: "", satz: NICHT_VERFUEGBAR } : f);
    return ohneVerborgeneTief(doppeltSicht({ ...d, faelle: (d.faelle || []).map(fall) }, L2), L2);
  }
  if (!(L && L.darf.plan)) return verweigert(L, { faelle: [], quellen: {}, fehlend: [] });
  return { ...d, quellen: quellenFuer(d.quellen), faelle: d.faelle.map((f) => ({ ...f, satz: textFuer(f.satz, L) ?? "", verdikte: verdikteFuer(f.verdikte, L), ...(typeof L.namenText === "function" ? { person: L.namenText(f.person) } : {}) })) };   /* HOTFIX N1 : la personne doublement planifiée (AUS : rien) */
}
const varianteSicht = (v, L) => ohneGeld({ ...v, verdikte: verdikteFuer(v.verdikte, L), grund: textFuer(v.grund, L) ?? "", zusatz: textFuer(v.zusatz, L) ?? "" });
export function vergleichSicht(r, L) {
  if (ersterBaustellenPass(L, r)) { const L2 = mitVerborgenen(L, (r.varianten || []).flatMap((v) => (v && Array.isArray(v.verdikte) ? v.verdikte : []))); return ohneVerborgeneTief(vergleichSicht(r, L2), L2); }   // concept:v2_sicht_baustelle_1220
  if (!(L && L.darf.plan)) return verweigert(L, { varianten: [], quellen: {}, fehlend: [], kopie: true, schreibt: false });
  return ohneGeldTief({ ...r, quellen: quellenFuer(r.quellen), varianten: r.varianten.map((v) => varianteSicht(v, L)) }, L);
}
/** LOT 4f : le Büro (fonction × jour) — domaine verwaltung du Verlauf ; sans lui, rien (pas même son existence). */
export function bueroSicht(b, L) {
  if (!b) return b;
  if (!(L && L.darf.verwaltung)) return { gelesen: b.gelesen, text: b.gelesen ? null : b.text, verdikte: [] };
  return { ...b, verdikte: verdikteFuer(b.verdikte, L) };
}
export function kriseSicht(k, L) {
  if (ersterBaustellenPass(L, k)) { const L2 = mitVerborgenen(L, Object.values(k.plaene || {}).flatMap((p) => (p && Array.isArray(p.verdikte) ? p.verdikte : []))); return ohneVerborgeneTief(kriseSicht(k, L2), L2); }   // concept:v2_sicht_baustelle_1220
  if (!(L && L.darf.plan)) return verweigert(L, { titel: verweigertText(L), ereignisse: [], bedeutung: [], plaene: {}, rueckfall: "", quellen: {}, fehlend: [], kopie: true, schreibt: false });
  const plaene = Object.fromEntries(Object.entries(k.plaene).map(([id, p]) => [id, varianteSicht(p, L)]));
  const ereignisse = k.ereignisse.filter((e) => e.domaene !== "buero" || (L && L.darf.verwaltung))
    .map((e) => ({ ...e, text: textFuer(e.text, L) })).filter((e) => e.text != null);
  return ohneGeldTief({ ...k, quellen: quellenFuer(k.quellen), ereignisse, bedeutung: k.bedeutung.map(ohneGeld), plaene }, L);
}
export function lageSicht(lage, L) {
  if (ersterBaustellenPass(L, lage)) {   // concept:v2_sicht_baustelle_1220 AN : verdicts cachés hors liste, somme recomptée, textes nettoyés
    const L2 = mitVerborgenen(L, [...(Array.isArray(lage.verdikte) ? lage.verdikte : []), ...(lage.buero && Array.isArray(lage.buero.verdikte) ? lage.buero.verdikte : [])]);
    const out = lageSicht(lage, L2);
    return ohneVerborgeneTief({ ...out, summe: summeSichtbar(out.verdikte, out.summe) }, L2);
  }
  if (!(L && L.darf.plan)) return verweigert(L, { kopf: lage ? lage.kopf : null, verdikte: [], summe: null, quellen: {}, kopie: true, schreibt: false });
  return { ...lage, verdikte: verdikteFuer(lage.verdikte, L), quellen: quellenFuer(lage.quellen), ...(lage.buero ? { buero: bueroSicht(lage.buero, L) } : {}) };
}
/** Les états de lecture des sources (bande des sources) : des métadonnées du plan. */
export function quellenSicht(q, L) {
  return L && L.darf.plan ? quellenFuer(q) : {};
}
/** Une ligne de « Meine Signale » : sans droit plan, le signal reste (il est adressé à ce profil) mais sans lieu. */
export function signalZeileSicht(z, L) {
  if (!z) return null;
  const name = textFuer(z.signalName, L);
  if (name == null) return null;
  const ohneOrt = (s) => String(s).split(" · ")[0];
  const { ziel, ...rest } = z;   // R4 : le lien vers le dossier seulement au profil qui a la vue « plan » (12.3 : « le dossier autorisé »)
  return { ...rest, signalName: L && L.darf.plan ? name : ohneOrt(name), funktion: textFuer(z.funktion, L) ?? "", ...(ziel && L && L.darf.plan ? { ziel } : {}) };
}

/** Les seuls fichiers qui lisent le calcul (echt.js / lage.js) : tout autre lecteur doit passer par ici (banc sicht-1218). */
export const LAUF_LESER = Object.freeze(["echt.js", "lage.js", "signale.js", "rechnen.js", "assistent.js", "index.js", "EchtAnsicht.jsx", "QuellenBand.jsx", "Fortschritt.jsx", "lageTor.js", "seitSimulation.js", "zielEcht.js", "laufHintergrund.js", "heuteDatiert.js", "BestandGemeinsam.jsx", "LernenKarte.jsx", "selbstHook.js", "../ansicht/zwilling/echt.js", "../vergleich/echt.js", "../ansicht/pilot/pilotDaten.js", "../ansicht/zwilling/reel.js", "../ansicht/exposition/expositionEcht.js", "../ansicht/szenarienEcht/modell.js", "../ansicht/antwort1220/antwortEcht.js", "../ansicht/tafelZusatz/gewinnTafel.js", "../ansicht/tafelZusatz/rahmenTafel.js", "../ansicht/zeitluecken1220/GesamtFrisch.jsx", "../ansicht/zeitluecken1220/folgewoche.js", "assistentDeckung1220.js", "SignalMarken.jsx", "../ansicht/zeitluecken1220/naechste24.js", "../ansicht/zeitluecken1220/Naechste24.jsx", "../ansicht/zeitluecken1220/horizont90.js", "../ansicht/zeitluecken1220/variante.js"]);   // + n°100 (c3/rouges-reste-1220, registre exact, sicht-1218 ④) : lecteurs HORS anschluss posés sans inscription — naechste24.js (anzeigeEcht) et Naechste24.jsx (lauf) par e30f476ea9 (concept:v2_naechste_24_std_1220), lecture SOUS darf.plan, sortie par naechste24Modell ; horizont90.js par 7250eeb3a3 (concept:v2_horizont_90_1220) n'importe que montagVon (date pure), SOUS darf.plan ; variante.js par 13e9a11055 (concept:v2_variante_neu_1220) n'importe que wocheWaehlen (le choix de la semaine), SOUS darf.plan ; registre lu par aucun code de l'app ; DOSSIER (19.12, F28 C2-ZWILLING-REEL ffbf90b2dc) : reel.js lit lauf (echt.js) SOUS darf.plan et passe chaque verdict par verdiktFuerLeser ; + V2-MZ Lot C·D : seitSimulation.js lit lauf (echt.js) ; sa sortie passe par SeitSimulation.jsx ; + zielEcht.js : QUELLEN P-F ; + PERF-LAUF : laufHintergrund.js lit echt.js (préparation/assemblage du Worker), appelé par rechnen.js seul, aucune sortie vers un humain ; Lot C·E : heuteDatiert.js lit la semaine (echt.js), sa sortie passe par EchtAnsicht.jsx ; + DOSSIER (19.12, lecteurs HORS anschluss, chemin relatif à anschluss/) : ../ansicht/zwilling/echt.js n'importe que montagVon (date pure : le lundi de Berlin, aucune donnée calculée) ; ../vergleich/echt.js lit lauf et echteVerdikte (comparaison V1↔V2, C2-VERGLEICH, clé concept:v2_vergleich_1219 AUS : appelé par personne), sa seule sortie est pilotDaten.js ; ../ansicht/pilot/pilotDaten.js (A31) lit echteVerdikte et vergleichEcht pour l'écran Pilot, ouvert au seul droit sonder.vollzugriff (role_permissions, hatRecht ; standard master et chefin), même clé AUS ; + B (pose n, 19.12, ordre COORD2 10:27Z) : ../ansicht/exposition/expositionEcht.js (compte 2 I158g, R44) lit lauf (echt.js) SOUS concept:v2_exposition_echt_1219 ET concept:v2_echte_daten_1217 (AUS : rend { aus: true } sans appeler lauf) ; aucun fichier de l'app ne l'importe (clé AUS, app identique à l'octet), sa sortie n'est lue que par son banc ; + K-ROUGES-CODE (20.12, inscription du lecteur K-SZENARIEN-ECHT 9535aa5572 / 1e65ffdb75 / 15ff2c23df) : ../ansicht/szenarienEcht/modell.js lit lauf, echteVerdikte et segmentText (echt.js) SOUS concept:v2_szenarien_echt_1219 (AUS, « szenarien » reste OFF : décision du Chef) ; noms par namenSicht.js ; LAUF_LESER n'est lu par aucun code de l'app (registre des bancs) : app identique ; même inscription des lecteurs internes posés exprès sans elle : BestandGemeinsam.jsx (K-R48 ad6b40e240, concept:v2_bestand_gemeinsam_1219 AUS) lit lauf SOUS darf.plan ; LernenKarte.jsx (K-LERNEN-ECRAN 4972f1e03c, concept:v2_lernen_ecran_1219 AUS) lit lauf pour le bedarf d'une Schicht du dossier, sous le droit « plan » ; selbstHook.js (K-SELBST-LESEN 4a7d93629a, fix:v2_selbst_lesen_1219) lit echtLesen SOUS darf.plan et passe les sources par quellenSicht ; + CORRIGÉ-BANC inter-lots (train 7) : assistentDeckung1220.js (C-ASSISTENT 14496508d3, concept:v2_assistent_deckung_1220, AUS) lit lage.js puis passe par lageSicht : sa sortie est filtrée ; + c3/v2-akte-sicht-1220 (base 35613923d9, clé concept:v2_dossier_akte_1220) : SignalMarken.jsx lit lauf (echt.js) pour la fiche du dossier SOUS la clé ET darf.plan du profil qui lit (leserAus/aktuellerLeser) ; seul champ du calcul : le début de chaque Schicht (bedarfe[].segment.von → « TT.MM.JJJJ, hh:mm Uhr ») ; chaque ligne passe par textFuer ; DOSSIER (19.12, F28 C2-ZWILLING-REEL ffbf90b2dc) : reel.js lit lauf (echt.js) SOUS darf.plan et passe chaque verdict par verdiktFuerLeser ; + V2-MZ Lot C·D : seitSimulation.js lit lauf (echt.js) ; sa sortie passe par SeitSimulation.jsx ; + zielEcht.js : QUELLEN P-F ; + PERF-LAUF : laufHintergrund.js lit echt.js (préparation/assemblage du Worker), appelé par rechnen.js seul, aucune sortie vers un humain ; Lot C·E : heuteDatiert.js lit la semaine (echt.js), sa sortie passe par EchtAnsicht.jsx ; + DOSSIER (19.12, lecteurs HORS anschluss, chemin relatif à anschluss/) : ../ansicht/zwilling/echt.js n'importe que montagVon (date pure : le lundi de Berlin, aucune donnée calculée) ; ../vergleich/echt.js lit lauf et echteVerdikte (comparaison V1↔V2, C2-VERGLEICH, clé concept:v2_vergleich_1219 AUS : appelé par personne), sa seule sortie est pilotDaten.js ; ../ansicht/pilot/pilotDaten.js (A31) lit echteVerdikte et vergleichEcht pour l'écran Pilot, ouvert au seul droit sonder.vollzugriff (role_permissions, hatRecht ; standard master et chefin), même clé AUS ; + B (pose n, 19.12, ordre COORD2 10:27Z) : ../ansicht/exposition/expositionEcht.js (compte 2 I158g, R44) lit lauf (echt.js) SOUS concept:v2_exposition_echt_1219 ET concept:v2_echte_daten_1217 (AUS : rend { aus: true } sans appeler lauf) ; aucun fichier de l'app ne l'importe (clé AUS, app identique à l'octet), sa sortie n'est lue que par son banc
/** Les sorties vers un être humain (écran, Josan, Meine Signale) : chacune importe ce filtre (banc sicht-1218). */
export const AUSGAENGE = Object.freeze(["EchtAnsicht.jsx", "QuellenBand.jsx", "assistent.js", "signaleTor.js", "lageTor.js", "SeitSimulation.jsx", "zielEcht.js"]);   // + V2-MZ Lot C·D
