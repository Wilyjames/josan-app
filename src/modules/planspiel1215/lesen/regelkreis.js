// ============================================================
//  PLANSPIEL 1215 · LOT O3 — LE LECTEUR « REGELKREIS » (clé concept:planspiel_1215, AUS par défaut).
//  Regelkreis (Soll, Σ, Ist, Engpass, Soll refusé sur une Bedingung), Selbstständigkeit, Fristen, Eskalation (catalogue,
//  paliers 2 et 4 fermés sur une étape protégée), Drähte (décidés / ouverts) et les règles de la file (les 52 de la V23).
//
//  MODULE PUR : ni React, ni supabase, ni fetch, ni horloge. Il ne lit QUE ce que l'hôte lui passe (`quellen`) et n'importe
//  que des fichiers PURS de l'app (vérifié par le banc : eskalationKette.js, verdrahtungKern.js, les catalogues de Drähte).
//  Il ne calcule aucun chiffre métier nouveau : chaque chiffre est celui de la source de la prod, compté ou mis en mots.
//  Valeur inconnue → « nicht gemessen », jamais 0. Aucune paie : la Selbstständigkeit du Lohn est toujours 1, rien d'autre.
//
//  LES LECTURES EXISTANTES QUE L'HÔTE FOURNIT (nom exact dans le code de la prod 6346443653) — toutes facultatives :
//   quellen.schalter       readFromKarte()                          src/data/backendFlag.js (la carte read_from : { "<clé>": "an" })
//   quellen.soll           RPC zwilling_soll_lesen()                migr. 20261213060000 → { soll: [{ ziel, wert, einheit, art,
//                          (repo: leitstand/laden.js, stundenKetteLaden.js)      abgeleitet, stand }], darf_regeln, gelesen_am }
//   quellen.ketteWoche     RPC zwilling_kette_woche_lesen().zeilen  migr. 20261213730200 → [{ montag, glied, stunden }]
//   quellen.kette          ketteSumme(...)                          src/modules/zwillingRegler/stundenKette.js
//                                                                   → { glieder: [{ nr, label, gemessen, stunden }], luecke, engpass }
//   quellen.bedingungen    BEDINGUNGEN                              src/modules/zwillingRegler/stundenKette.js ([{ key, label, profil }])
//   quellen.selbst         RPC zwilling_selbststaendigkeit_lesen()  migr. 20261214120200 (selbstPorten().lesen(), selbst/selbst.js)
//                                                                   → { global, version, bereiche: [{ bereich, stufe, wirksam, aktionen }],
//                                                                       lohn, vorschau, jetzt: { allein, bleiben, nach_ja, warum }, darf }
//   quellen.selbstBereiche SELBST_BEREICHE                          src/modules/zwillingRegler/selbst/selbst.js (les noms des Bereiche)
//   quellen.fristenKatalog fristenKatalog()                         src/modules/zwillingRegler/leitstand/fristenWirken.js
//   quellen.fristen        RPC zwilling_fristen_wirksam().fristen   migr. 20261213140000 (= fristenStand(), fristenWirken.js)
//                                                                   → [{ art, element, portee, portee_ref, wert, einheit, herkunft }]
//   quellen.eskalation     RPC netz_eskalation_lesen()              migr. 20261204100050 (ketteRepository.lesen(), zwillingEskalation.js)
//                                                                   → { standard, ketten, schutz, paliers, max_werktage }
//   quellen.draehte        RPC tagesbericht_draehte_lesen()         migr. 20261128900200 → [{ draht_id, entscheidung, stufe, version }]
//   quellen.regeln         { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN }  src/lib/entscheidungen.js
//                          + ZB_LN_REGELN                                     src/modules/ln/zeitbefundLnRegel1214.js
//                          (la même réunion que regelnMitSchalter() de entscheidungen.js, recomptée sur quellen.schalter)
//
//  Droits (règle de la Chefin) : tout le monde VOIT ; seuls Administrator (master) et Geschäftsführung (chefin) RÈGLENT, et
//  seulement si le droit du geste existant le permet aussi (le serveur gagne : Selbstständigkeit, Eskalation et Drähte =
//  Geschäftsführung seule).
// ============================================================
import { ketteWorte, ketteFehler, KETTE_SCHUTZ_ERLAUBT, KETTE_PALIER_TEXT } from "../../tagesbericht/eskalationKette.js";
import { draehteMitEntscheidung } from "../../../lib/zwilling/verdrahtungKern.js";
import { drahtKatalog, DRAHT_T45_SCHALTER, DRAHT_QE_SCHALTER } from "../../../lib/zwilling/drahtVorschlaege.js";
import { drahtKatalogT15, t15Schalter } from "../../../lib/zwilling/drahtT15.js";
import { drahtKatalogT15bis, t15bisSchalter } from "../../../lib/zwilling/drahtT15bis.js";
import { drahtKatalogLnOffenbach, lnOffenbachSchalter } from "../../../lib/zwilling/drahtLnOffenbach1208.js";
import { drahtKatalogNkVerw, nkVerwSchalter } from "../../../lib/zwilling/drahtNkVerw1214.js";
import { drahtKatalogResPsa, resPsaSchalter } from "../../../lib/zwilling/drahtResPsa1214.js";
import { EINSTELLEN_PROFILE, rechteInKarte, satzAus, tiefProfil } from "../../../lib/planspielRechtRein1223.js";
import D1 from "../../../lib/zwilling/draht-entscheidungen-20261128.json";
import { eingestelltAn, zielOhneEinstellung, HERKUNFT, prozentText } from "./einstellung1221.js";   // C2-PS-EING (planspiel:eingestellt_1221)

export const NICHT_GEMESSEN = "nicht gemessen";
/** Les profils qui RÈGLENT (en plus du droit du geste). */
export const REGELN_PROFILE = Object.freeze(["master", "chefin"]);
/** Les clés lues ici (jamais une clé interdite du contrat). */
export const Q1_SCHALTER = "zwilling:q1_konzept_1213";
export const ESKALATION_SCHALTER = "zwilling:eskalation_1204";
// FIX 1219 (COORD2 11:52Z, 167 décisions en prod) : clé AN, le catalogue des Drähte est construit sur la carte read_from (q.karte, valeurs « an »),
// comme verbindungenSicht (netzVerbindungen.js) et geschichten.js ; AUS : q.schalter, l'écran d'hier à l'octet.
export const FIX_DRAEHTE_KATALOG_SCHALTER = "fix:planspiel_draehte_katalog_1219";

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const TAG = /^\d{4}-\d{2}-\d{2}$/;

/** Un nombre en allemand : virgule, une décimale au plus, points de milliers. */
export function zahlText(n, stellen = 1) {
  const v = zahl(n);
  if (v == null) return NICHT_GEMESSEN;
  const f = 10 ** stellen;
  const r = Math.round(v * f) / f;
  const [ganz, rest] = Math.abs(r).toFixed(stellen).split(".");
  const g = ganz.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const d = rest && /[1-9]/.test(rest) ? `,${rest.replace(/0+$/, "")}` : "";
  return `${r < 0 ? "−" : ""}${g}${d}`;
}
const stdText = (n) => (zahl(n) == null ? NICHT_GEMESSEN : `${zahlText(n)} Std.`);
const prozent = (anteil) => (zahl(anteil) == null ? NICHT_GEMESSEN : `${zahlText(anteil * 100)} %`);
const EINHEIT_WORT = { werktage: ["Werktag", "Werktage"], tage: ["Tag", "Tage"], stunden: ["Std.", "Std."] };
export function dauerText(wert, einheit) {
  const v = zahl(wert);
  if (v == null) return NICHT_GEMESSEN;
  const w = EINHEIT_WORT[einheit] || [einheit, einheit];
  return `${zahlText(v)} ${v === 1 ? w[0] : w[1]}`;
}

/** Le lundi (Europe/Berlin) de `heute` (« AAAA-MM-JJ » ou Date) — comme zwilling_montag_heute() du serveur. */
export function montagVon(heute) {
  let tag = null;
  if (typeof heute === "string" && TAG.test(heute)) tag = heute;
  else if (heute instanceof Date && Number.isFinite(heute.getTime())) {
    tag = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(heute);
  }
  if (!tag) return null;
  const t = Date.parse(`${tag}T00:00:00Z`);
  const isodow = ((new Date(t).getUTCDay() + 6) % 7) + 1;
  return new Date(t - (isodow - 1) * 864e5).toISOString().slice(0, 10);
}
const tagMinus = (tag, n) => new Date(Date.parse(`${tag}T00:00:00Z`) - n * 864e5).toISOString().slice(0, 10);

const an = (schalter, k) => istObj(schalter) && schalter[k] === "an";
const darfProfil = (profil) => REGELN_PROFILE.includes(txt(profil));

// ------------------------------------------------------------
//  1 · REGELKREIS : Soll, Σ, Ist, Engpass ; la garde du serveur sur le Soll (zwilling_soll_setzen, 20261213740200)
// ------------------------------------------------------------
/** La garde du serveur pour un Soll (clé zwilling:q1_konzept_1213) : null = permis ; sinon le texte du serveur. Une
 *  Bedingung est TOUJOURS refusée sous la clé ; « zurücksetzen » reste toujours permis (ce n'est pas un Soll). */
export function sollGarde(ziel, { q1An, zeilen, heute, bedingungAn = false }) {
  if (!q1An) return { frei: true, grund: null };
  const z = txt(ziel);
  if (/^bedingung:/.test(z) && bedingungAn) return { frei: true, grund: null };   // fix:soll_bedingung_1222 : le serveur juge la fraîcheur de la file
  if (/^bedingung:/.test(z)) return { frei: false, grund: "Diese Bedingung wird nicht gemessen" };
  if (!Array.isArray(zeilen)) return { frei: null, grund: NICHT_GEMESSEN };
  const montag = montagVon(heute);
  if (!montag) return { frei: null, grund: NICHT_GEMESSEN };
  const ab = tagMinus(montag, 35);
  const w = liste(zeilen).filter((x) => TAG.test(txt(x.montag)) && txt(x.montag) >= ab);
  if (/^glied:[1-7]$/.test(z)) {
    const n = Number(z.split(":")[1]);
    return w.some((x) => Number(x.glied) === n && x.stunden != null) ? { frei: true, grund: null } : { frei: false, grund: "Dieses Glied wird nicht gemessen" };
  }
  if (z === "gesamt") {
    const g1 = w.some((x) => Number(x.glied) === 1 && zahl(x.stunden) > 0);
    const g5 = w.some((x) => Number(x.glied) >= 5 && x.stunden != null);
    return g1 && g5 ? { frei: true, grund: null } : { frei: false, grund: "Das Gesamt-Soll braucht eine gemessene Kette" };
  }
  return { frei: false, grund: "Ungültige Angabe" };
}

const SOLL_ART = { bestaetigt: "von der Leitung bestätigt", ersetzt: "von der Leitung eingestellt" };
function sollWert(row) {
  if (!row) return null;
  const w = zahl(row.wert);
  if (w == null) return null;
  return row.einheit === "anteil" ? prozent(w) : row.einheit === "stunden" ? stdText(w) : `${zahlText(w)} Fälle`;
}

function regelkreisTeil(q, ctx, out) {
  const sollGelesen = istObj(q.soll) && Array.isArray(q.soll.soll);
  const rows = new Map((sollGelesen ? liste(q.soll.soll) : []).map((r) => [txt(r.ziel), r]));
  const q1An = an(q.schalter, Q1_SCHALTER);
  const bedingungAn = an(q.schalter, "fix:soll_bedingung_1222") || an(q.karte, "fix:soll_bedingung_1222");
  const darfServer = sollGelesen ? q.soll.darf_regeln === true : null;
  const darf = (rechteInKarte(q.schalter) || ctx.darfProfil) && darfServer === true;
  const zeilen = Array.isArray(q.ketteWoche) ? q.ketteWoche : null;
  const kette = istObj(q.kette) && Array.isArray(q.kette.glieder) ? q.kette : null;
  const glied = (n) => (kette ? kette.glieder.find((g) => Number(g.nr) === n) || null : null);
  const gliedName = (n) => txt(glied(n) && glied(n).label) || `Bahnhof ${n}`;   // O11 : le mot de la ville
  const quelleSoll = "RPC zwilling_soll_lesen";
  const sollEintrag = (id, ziel, titel) => {
    const row = rows.get(ziel);
    const garde = sollGarde(ziel, { q1An, zeilen, heute: ctx.heute });
    const wert = sollGelesen ? sollWert(row) : null;
    const e = { id, bereich: "regelkreis", titel, wert: wert || NICHT_GEMESSEN, gemessen: !!wert, quelle: quelleSoll,
      herkunft: row ? SOLL_ART[txt(row.art)] || txt(row.art) : sollGelesen ? "kein eigenes Ziel: die App leitet es ab" : null,
      darfEinstellen: darf && garde.frei === true, text: "" };
    e.text = !sollGelesen ? `Ziel „${titel}“: ${NICHT_GEMESSEN}.`
      : row ? `Ziel „${titel}“: ${wert} (${e.herkunft}).` : `Ziel „${titel}“: kein eigenes Ziel eingestellt — die App leitet es ab.`;
    if (garde.frei === false) e.text += ` Ein neues Ziel lehnt der Server ab: „${garde.grund}“. Erlaubt ist nur „Zurück zum Startwert“.`;
    if (garde.frei === null) e.text += ` Ob ein neues Ziel geht, ist ${NICHT_GEMESSEN} (Messung der Kette fehlt).`;
    // C2-PS-EING (planspiel:eingestellt_1221 AN) : sans réglage de la Leitung, le Ziel n'est jamais vide — Automatisch (Gesamt-Ziel,
    // meilleures semaines) sinon Standard ; réglé = « Manuell ». Lecture ratée : « nicht gemessen », comme hier. AUS : à l'octet.
    if (eingestelltAn(q.schalter) && sollGelesen) {
      if (row && wert) e.einstellung = HERKUNFT.manuell;
      else {
        const z = zielOhneEinstellung(ziel, { gesamtRow: rows.get("gesamt") || null, anteile: istObj(q.anteile) ? q.anteile : null });
        if (z) {
          Object.assign(e, { wert: prozentText(z.wert), gemessen: true, einstellung: z.herkunft, herkunft: `${z.herkunft} (${z.grund})` });
          e.text = `Ziel „${titel}“: ${e.wert} — ${z.herkunft} (${z.grund}). Die Leitung kann es von Hand einstellen.`;
          if (garde.frei === false) e.text += ` Ein neues Ziel lehnt der Server ab: „${garde.grund}“.`;
          out.eintraege.push(e);
          return;
        }
      }
    }
    if (!wert) out.nichtGemessen.push({ id, text: `${titel}: Ziel ${NICHT_GEMESSEN}`, grund: !sollGelesen ? "zwilling_soll_lesen nicht geliefert" : "kein eingestelltes Ziel" });
    out.eintraege.push(e);
  };
  // Soll général, puis les maillons 2 à 7 (le maillon 1 est le Soll LV : jamais réglé ici, comme dans l'app)
  sollEintrag("rk.soll.gesamt", "gesamt", "Gesamt-Ziel");   // O11 : jamais « Soll » à l'écran du Planspiel
  for (let n = 2; n <= 7; n += 1) sollEintrag(`rk.soll.glied.${n}`, `glied:${n}`, gliedName(n));
  // les 8 conditions : un Soll y est refusé par le serveur (sous la clé Q1)
  const bed = liste(q.bedingungen);
  const bedListe = bed.length ? bed.map((b) => ({ key: txt(b.key), label: txt(b.label) || txt(b.key) })) : [...rows.keys()].filter((z) => z.startsWith("bedingung:")).map((z) => ({ key: z.slice(10), label: z.slice(10) }));
  for (const b of bedListe) {
    const garde = sollGarde(`bedingung:${b.key}`, { q1An, zeilen, heute: ctx.heute, bedingungAn });
    const row = rows.get(`bedingung:${b.key}`);
    out.eintraege.push({ id: `rk.soll.bedingung.${b.key}`, bereich: "regelkreis", titel: `Bedingung „${b.label}“`, wert: (sollGelesen && sollWert(row)) || NICHT_GEMESSEN,
      gemessen: false, quelle: quelleSoll, darfEinstellen: darf && garde.frei === true, gesperrt: garde.frei === false,
      text: garde.frei === false ? `Für die Bedingung „${b.label}“ setzt die App kein Ziel: der Server lehnt es ab („${garde.grund}“). Erlaubt ist nur „Zurück zum Startwert“.`
        : `Bedingung „${b.label}“: ihr Ziel wird in ihrer eigenen Einheit gezählt, nicht in Std.` });
  }
  if (q1An && !bedingungAn && bedListe.length) out.nichtGemessen.push({ id: "rk.soll.bedingungen", text: `Ziele der Bedingungen: ${NICHT_GEMESSEN}`, grund: "der Server misst keine Bedingung (zwilling_soll_setzen)" });
  // Σ, Ist, Engpass : tels que la Kette les donne (ketteSumme), jamais recalculés
  if (!kette) {
    out.nichtGemessen.push({ id: "rk.sigma", text: `Lücke der Kette: ${NICHT_GEMESSEN}`, grund: "ketteSumme nicht geliefert" });
    out.eintraege.push({ id: "rk.sigma", bereich: "regelkreis", titel: "Σ · Lücke der Kette", wert: NICHT_GEMESSEN, gemessen: false, quelle: "leitstandRechnen (Leitstand)", text: `Lücke der Kette: ${NICHT_GEMESSEN}.` });
  } else {
    const lu = zahl(kette.luecke);
    out.eintraege.push({ id: "rk.sigma", bereich: "regelkreis", titel: "Σ · Lücke der Kette", wert: stdText(lu), gemessen: lu != null, quelle: "leitstandRechnen (Leitstand)",
      text: lu == null ? `Lücke der Kette: ${NICHT_GEMESSEN}.` : `Bis zum letzten gemessenen Bahnhof fehlen ${stdText(lu)}.` });
    if (lu == null) out.nichtGemessen.push({ id: "rk.sigma", text: `Lücke der Kette: ${NICHT_GEMESSEN}`, grund: "Kette ohne gemessenes Ende" });
    const eng = zahl(kette.engpass);
    const kw = txt(q.ketteKw), inKw = kw ? ` (${kw})` : "";
    // KORREKTUR 16.12 (audit 1 B2) : le goulot du Leitstand — sous la clé Q1, celui qui est le plus loin sous son Soll (engpassLuecke)
    // la source unique (hotfix:eine_quelle_1216) nomme sa règle : « unter_soll » ou « verlust »
    const nachSoll = kette.engpassRegel ? kette.engpassRegel === "unter_soll" : "engpassLuecke" in kette;
    out.eintraege.push({ id: "rk.engpass", nr: eng, bereich: "regelkreis", titel: "Engpass", wert: eng == null ? NICHT_GEMESSEN : gliedName(eng), gemessen: eng != null, quelle: "leitstandRechnen (Leitstand)",
      text: eng == null ? `Engpass: ${NICHT_GEMESSEN}.` : nachSoll ? `„${gliedName(eng)}“ liegt${inKw} am weitesten unter seinem Ziel.` : `„${gliedName(eng)}“ bremst die Kette${inKw} am stärksten.` });
    if (eng == null) out.nichtGemessen.push({ id: "rk.engpass", text: `Engpass: ${NICHT_GEMESSEN}`, grund: "kein Engpass gemessen" });
    for (const g of liste(kette.glieder)) {
      // KORREKTUR 16.12 (audit 1 B2) : l'Ist du Leitstand (gliedAnzeige, kette.js) — la part PROUVÉE (g.ist) quand des heures sont
      // encore offen, sinon g.wirksam ; jamais g.stunden (qui contient l'offen). L'offen et « geschätzt » sont dits à part.
      const n = Number(g.nr), offen = zahl(g.offen) > 0 ? zahl(g.offen) : 0;
      const ist = g.gemessen === true && "istQuelle" in g ? zahl(g.istQuelle) : g.gemessen === true ? (offen ? zahl(g.ist) : zahl(g.wirksam) != null ? zahl(g.wirksam) : zahl(g.stunden)) : null;
      const geschaetzt = ist != null && g.geschaetzt === true;
      const nach = [offen ? `${stdText(offen)} noch offen` : "", geschaetzt ? "geschätzt" : ""].filter(Boolean).join(" · ");
      out.eintraege.push({ id: `rk.ist.glied.${n}`, bereich: "regelkreis", titel: `Ist · ${gliedName(n)}`, wert: stdText(ist), gemessen: ist != null, nr: n, istStd: ist, verlust: zahl(g.verlust), quelle: "leitstandRechnen (Leitstand)",
        offen: ist != null && offen ? stdText(offen) : null, geschaetzt, kw: kw || null,
        text: ist == null ? `„${gliedName(n)}“: ${NICHT_GEMESSEN}.` : `„${gliedName(n)}“${inKw}: ${stdText(ist)}${offen ? " erfasst" : ""}${nach ? ` · ${nach}` : ""}.` });
      if (ist == null) out.nichtGemessen.push({ id: `rk.ist.glied.${n}`, text: `Ist „${gliedName(n)}“: ${NICHT_GEMESSEN}`, grund: "Glied ohne Messung" });
    }
  }
}

// ------------------------------------------------------------
//  2 · SELBSTSTÄNDIGKEIT (zwilling_selbststaendigkeit_lesen ; Lohn immer 1 ; Geschäftsführung seule)
// ------------------------------------------------------------
export const SELBST_STUFE_SATZ = Object.freeze({ 1: "Ich informiere", 2: "Ich schlage vor", 3: "Ich mache es nach deinem Ja",
  4: "Ich mache es selbst, du kannst widersprechen", 5: "Ich passe auch meine Schwellen an" });
const GRUND_WORT = { lohn: "Lohn", projekte: "Projekte", eigene: "deine Zeilen", zeilen: "einzeln eingestellte Zeilen", bereich: "Bereiche", stufe: "deine Stufe" };
/** La phrase de l'aperçu, mot pour mot comme vorschauSatz (selbst.js, hotfix:lesbar_1215 an) — sans la trace du jour. */
export function selbstSatz(v) {
  if (!istObj(v) || !Number.isFinite(v.allein)) return null;
  const gruende = Object.entries(v.warum || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([k]) => GRUND_WORT[k] || k);
  const allein = `${v.allein} ${v.allein === 1 ? "Aktion darf" : "Aktionen dürfen"} von allein laufen (eingestellt)`;
  const bleiben = v.bleiben ? ` · ${v.bleiben} ${v.bleiben === 1 ? "bleibt" : "bleiben"} bei dir${gruende.length ? `: ${gruende.join(", ")}` : ""}` : "";
  const ja = v.nach_ja ? ` · ${v.nach_ja} nach deinem Ja` : "";
  return `${allein}${ja}${bleiben}`;
}

function selbstTeil(q, ctx, out) {
  const s = istObj(q.selbst) && !q.selbst.fehler && zahl(q.selbst.global) != null ? q.selbst : null;
  const quelle = "RPC zwilling_selbststaendigkeit_lesen";
  const namen = istObj(q.selbstBereiche) ? q.selbstBereiche : {};
  const darf = tiefProfil(q.schalter, ctx.profil) && !!s && s.darf === true;   // le serveur : Geschäftsführung seule
  if (!s) {
    out.nichtGemessen.push({ id: "selbst.global", text: `Selbstständigkeit: ${NICHT_GEMESSEN}`, grund: istObj(q.selbst) && q.selbst.fehler ? `Server: ${txt(q.selbst.code) || "Fehler"}` : "zwilling_selbststaendigkeit_lesen nicht geliefert" });
    out.eintraege.push({ id: "selbst.global", bereich: "selbst", titel: "Selbstständigkeit", wert: NICHT_GEMESSEN, gemessen: false, quelle, darfEinstellen: false, text: `Selbstständigkeit: ${NICHT_GEMESSEN}.` });
  } else {
    const g = zahl(s.global);
    out.eintraege.push({ id: "selbst.global", bereich: "selbst", titel: "Selbstständigkeit · überall", wert: `Stufe ${g}`, gemessen: true, quelle, darfEinstellen: darf,
      text: `Stufe ${g}: ${SELBST_STUFE_SATZ[g] || ""}.${tiefProfil(q.schalter, ctx.profil) ? "" : ` ${satzAus(q.schalter, "Nur die Geschäftsführung stellt das ein.")}`}` });
    for (const b of liste(s.bereiche)) {
      const w = zahl(b.wirksam); const eigen = zahl(b.stufe) != null; const name = txt(namen[b.bereich]) || txt(b.bereich);
      const n = zahl(b.aktionen);
      out.eintraege.push({ id: `selbst.bereich.${txt(b.bereich)}`, bereich: "selbst", titel: `Selbstständigkeit · ${name}`, wert: w == null ? NICHT_GEMESSEN : `Stufe ${w}`, gemessen: w != null, quelle, darfEinstellen: darf,
        text: w == null ? `${name}: ${NICHT_GEMESSEN}.` : `${name}: Stufe ${w}${eigen ? " (eigene Stufe)" : " (wie überall)"} · ${n == null ? NICHT_GEMESSEN : `${n} ${n === 1 ? "Aktion" : "Aktionen"}`}.` });
    }
    out.eintraege.push({ id: "selbst.lohn", bereich: "selbst", titel: "Selbstständigkeit · Lohn", wert: "Stufe 1", gemessen: true, quelle, darfEinstellen: false, gesperrt: true,
      text: "Lohn: immer Stufe 1. Der Zwilling zeigt den Lohn grau und handelt dort nie." });
    // KORREKTUR 16.12 (audit 1 B3) : la phrase et les nombres de l'écran Regler (vorschauSatz, sans double compte de « nach deinem Ja »),
    // donnés par l'hôte ; sans eux, la copie locale sur l'aperçu déjà dédoublé
    const jetzt = typeof q.selbstJetzt === "function" ? q.selbstJetzt(s.jetzt) : s.jetzt;
    const satz = (() => { try { return typeof q.selbstSatz === "function" ? q.selbstSatz(s.jetzt) || null : selbstSatz(jetzt); } catch { return null; } })();
    out.eintraege.push({ id: "selbst.vorschau", bereich: "selbst", titel: "Was von allein läuft", wert: satz || NICHT_GEMESSEN, gemessen: !!satz, quelle, darfEinstellen: false,
      zahlen: istObj(jetzt) ? { allein: zahl(jetzt.allein), nachJa: zahl(jetzt.nach_ja), bleiben: zahl(jetzt.bleiben), aktionen: zahl(jetzt.aktionen) } : null,
      text: satz ? `${satz}.` : `Vorschau: ${NICHT_GEMESSEN}.` });
    if (!satz) out.nichtGemessen.push({ id: "selbst.vorschau", text: `Vorschau der Selbstständigkeit: ${NICHT_GEMESSEN}`, grund: "jetzt fehlt in der Antwort" });
  }
}

// ------------------------------------------------------------
//  3 · FRISTEN (fristenKatalog + zwilling_fristen_wirksam ; la portée la plus précise gagne : profil, projet, firma)
// ------------------------------------------------------------
/** La Frist réglée qui vaut (même règle que fristGefunden, fristenWirken.js) ; null : la valeur d'hier vaut. */
export function fristGilt(fristen, art, element, { profil = null } = {}) {
  const l = liste(fristen).filter((f) => f.art === art && f.element === element && f.aktiv !== false);
  return (profil && l.find((f) => f.portee === "profil" && f.portee_ref === profil)) || l.find((f) => f.portee === "firma") || null;
}
const PORTEE_WORT = { firma: "für die Firma", projekt: "für ein Projekt", profil: "für dein Profil" };

function fristenTeil(q, ctx, out) {
  const kat = liste(q.fristenKatalog);
  const gelesen = Array.isArray(q.fristen);
  if (!kat.length) {
    out.nichtGemessen.push({ id: "frist.katalog", text: `Fristen: ${NICHT_GEMESSEN}`, grund: "fristenKatalog nicht geliefert" });
    return;
  }
  if (!gelesen) out.nichtGemessen.push({ id: "frist.wirksam", text: `Eingestellte Fristen: ${NICHT_GEMESSEN}`, grund: "zwilling_fristen_wirksam nicht geliefert — es gilt der Standard der App" });
  for (const k of kat) {
    if (k.element === "<modell>#<nr>") continue;   // la Frist d'une étape : lue par le lecteur des Abläufe (O1), pas ici
    const f = gelesen ? fristGilt(q.fristen, k.art, k.element, { profil: ctx.profil }) : null;
    const passt = f && f.einheit === k.einheit && zahl(f.wert) > 0;
    const wert = passt ? zahl(f.wert) : zahl(k.hier);
    const projekte = gelesen ? liste(q.fristen).filter((x) => x.art === k.art && x.element === k.element && x.portee === "projekt" && x.aktiv !== false).length : 0;
    const wo = txt(k.wo);
    out.eintraege.push({ id: `frist.${k.art}.${k.element}`, bereich: "fristen", titel: wo || `${k.art} · ${k.element}`, wert: dauerText(wert, k.einheit), gemessen: wert != null,
      quelle: passt ? "RPC zwilling_fristen_wirksam" : "fristenWirken.js#fristenKatalog (Standard)", darfEinstellen: ctx.darfProfil,
      portee: passt ? txt(f.portee) : null, standard: dauerText(k.hier, k.einheit),
      text: `${wo || k.element}: ${dauerText(wert, k.einheit)}${passt ? ` (eingestellt ${PORTEE_WORT[f.portee] || txt(f.portee)}${zahl(k.hier) != null && zahl(k.hier) !== wert ? `, Standard ${dauerText(k.hier, k.einheit)}` : ""})` : gelesen ? " (Standard)" : ` (Standard — ${NICHT_GEMESSEN}, ob eingestellt)`}${projekte ? ` · ${projekte} ${projekte === 1 ? "Projekt hat" : "Projekte haben"} eine eigene Frist` : ""}.` });
    if (wert == null) out.nichtGemessen.push({ id: `frist.${k.art}.${k.element}`, text: `${wo || k.element}: ${NICHT_GEMESSEN}`, grund: "keine Frist und kein Standard" });
  }
}

// ------------------------------------------------------------
//  4 · ESKALATION (netz_eskalation_lesen) : Erinnerung → Vertretung → Leitung → Geschäftsführung ; sur une étape protégée
//      (paie, geld, kunde, … : le juge du serveur ne dit pas « frei »), les paliers 2 (Vertretung) et 4 (GF) sont fermés.
// ------------------------------------------------------------
const PALIER_REIHE = ["erinnerung", "vertretung", "leitung", "gf"];
/** L'échelle standard (werte.paliers du moteur) en chaîne [{ palier, nach_werktagen }] ; null si illisible. */
export function standardKette(standard) {
  if (!istObj(standard)) return null;
  const k = PALIER_REIHE.filter((p) => Number.isInteger(standard[p])).map((p) => ({ palier: p, nach_werktagen: standard[p] }));
  return k.length && !ketteFehler(k) ? k : null;
}
/** Les chaînes PAR ÉTAPE (comme netz_eskalation_ketten : l'étape, sinon l'Ablauf, sinon l'échelle ; garde-fou du juge). */
export function eskalationJeSchritt(antwort) {
  if (!istObj(antwort) || !istObj(antwort.schutz) || !Array.isArray(antwort.ketten)) return null;
  const std = standardKette(antwort.standard);
  const eigen = new Map(liste(antwort.ketten).map((z) => [`${txt(z.ablauf_id)}#${z.nr}`, Array.isArray(z.kette) ? z.kette : null]));
  return Object.keys(antwort.schutz).sort().map((key) => {
    const [ablauf, nrTxt] = key.split("#"); const nr = Number(nrTxt);
    const schutz = antwort.schutz[key] === null ? null : txt(antwort.schutz[key]) || "unbekannt";
    let kette = eigen.get(key) || eigen.get(`${ablauf}#0`) || null; let herkunft = kette ? (eigen.get(key) ? "schritt" : "ablauf") : "standard";
    if (kette && ketteFehler(kette)) { kette = null; herkunft = "standard"; }
    if (!kette) kette = std;
    const zu = schutz !== null;
    const gilt = kette ? (zu ? kette.filter((x) => KETTE_SCHUTZ_ERLAUBT.includes(x.palier)) : kette) : null;
    return { ablauf, nr, schutz, herkunft, kette: gilt, gesperrt: zu ? ["vertretung", "gf"] : [] };
  });
}

function eskalationTeil(q, ctx, out) {
  const a = istObj(q.eskalation) && !q.eskalation.fehler ? q.eskalation : null;
  const schalterAn = an(q.schalter, ESKALATION_SCHALTER);
  const quelle = "RPC netz_eskalation_lesen";
  const darf = tiefProfil(q.schalter, ctx.profil);   // « Nur die Geschäftsführung ändert Eskalationsketten. » (le serveur, 42501)
  const std = a ? standardKette(a.standard) : null;
  out.eintraege.push({ id: "esk.standard", bereich: "eskalation", titel: "Eskalation · Standard", wert: std ? ketteWorte(std) : NICHT_GEMESSEN, gemessen: !!std, quelle, darfEinstellen: false,
    stufen: std ? std.map((x, i) => ({ stufe: PALIER_REIHE.indexOf(x.palier) + 1 || i + 1, palier: x.palier, name: KETTE_PALIER_TEXT[x.palier], nachWerktagen: x.nach_werktagen })) : null,
    text: std ? `Ist ein Schritt über der Frist, erinnert das Netz: ${ketteWorte(std)}. Es verschiebt nichts und erledigt nichts.` : `Eskalation: ${NICHT_GEMESSEN}.` });
  if (!std) out.nichtGemessen.push({ id: "esk.standard", text: `Eskalationsstufen: ${NICHT_GEMESSEN}`, grund: a ? "standard fehlt in der Antwort" : "netz_eskalation_lesen nicht geliefert" });
  const je = a ? eskalationJeSchritt(a) : null;
  if (!je) {
    out.nichtGemessen.push({ id: "esk.schritte", text: `Eskalation je Schritt: ${NICHT_GEMESSEN}`, grund: a ? "schutz oder ketten fehlen" : "netz_eskalation_lesen nicht geliefert" });
    return;
  }
  const geschuetzt = je.filter((s) => s.schutz !== null);
  const eigen = je.filter((s) => s.herkunft !== "standard");   const leer = je.length === 0 && an(q.schalter, "fix:planspiel_keine_fakezahlen_1219");   // HOTFIX 19.12 (QUELLEN) : lu mais vide ≠ « 0 von 0 » ; non lu = nichtGemessen plus haut
  out.eintraege.push({ id: "esk.schutz", bereich: "eskalation", titel: "Eskalation · geschützte Schritte", wert: leer ? "keine geschützten Schritte gelesen" : `${geschuetzt.length} von ${je.length} Schritten`, gemessen: true, quelle, darfEinstellen: false,
    zahlen: { schritte: je.length, geschuetzt: geschuetzt.length, eigeneKette: eigen.length },
    text: leer ? "Keine geschützten Schritte gelesen: die Antwort nennt keinen Schritt." : `${geschuetzt.length} von ${je.length} Schritten sind geschützt (Lohn, Geld, Kunde oder nicht freigegeben): dort nur Erinnerung und Leitung — Stufe 2 (Vertretung) und Stufe 4 (Geschäftsführung) sind zu. Ein Mensch entscheidet.` });
  out.eintraege.push({ id: "esk.eigen", bereich: "eskalation", titel: "Eskalation · eigene Ketten", wert: leer ? "keine eigenen Ketten gelesen" : `${eigen.length} ${eigen.length === 1 ? "Schritt" : "Schritte"}`, gemessen: true, quelle, darfEinstellen: darf && schalterAn,
    text: `${leer ? "Keine eigenen Ketten gelesen: die Antwort nennt keinen Schritt." : `${eigen.length} ${eigen.length === 1 ? "Schritt hat" : "Schritte haben"} eine eigene Kette; die anderen folgen dem Standard.`}${darf ? "" : ` ${satzAus(q.schalter, "Nur die Geschäftsführung ändert Eskalationsketten.")}`}` });
  for (const s of je) {
    out.eintraege.push({ id: `esk.schritt.${s.ablauf}.${s.nr}`, bereich: "eskalation", titel: `Eskalation · ${s.ablauf.replace(/_/g, " ")} · Schritt ${s.nr}`, wert: s.kette ? ketteWorte(s.kette) : NICHT_GEMESSEN,
      gemessen: !!s.kette, quelle, darfEinstellen: darf && schalterAn, ablauf: s.ablauf, nr: s.nr, geschuetzt: s.schutz !== null, herkunft: s.herkunft,
      text: `${s.kette ? ketteWorte(s.kette) : NICHT_GEMESSEN}${s.schutz !== null ? " · geschützt: nur Erinnerung und Leitung" : ""}${s.herkunft === "standard" ? " (Standard)" : s.herkunft === "ablauf" ? " (Kette des Ablaufs)" : " (eigene Kette)"}.` });
  }
}

// ------------------------------------------------------------
//  5 · DRÄHTE (tagesbericht_draehte_lesen + le catalogue de l'écran « Verbindungen », clés de la carte)
// ------------------------------------------------------------
/** Le catalogue des liens comme verbindungenSicht (netzVerbindungen.js) le construit, sur la carte read_from `schalter`. */
export function drahtKatalogFuer(schalter) {
  const k = istObj(schalter) ? schalter : {};
  const lesen = (x) => k[x] === "an";
  const t45 = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((x) => [x, lesen(x)]));
  return drahtKatalogResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(drahtKatalogT15bis(drahtKatalogT15(
    drahtKatalog(lesen(DRAHT_QE_SCHALTER), t45), t15Schalter(lesen)), t15bisSchalter(lesen)), lnOffenbachSchalter(lesen)), nkVerwSchalter(lesen)), resPsaSchalter(lesen));
}
/** Le fichier D1 du 28.11 en lignes { draht_id, entscheidung, stufe } (la trace des 160 décisions ; jamais l'état d'aujourd'hui). */
export const D1_ZEILEN = Object.freeze(Object.entries(D1.entscheidungen || {}).map(([draht_id, v]) => Object.freeze({ draht_id, entscheidung: v.entscheidung, stufe: v.stufe })));

export function drahtZahlen(katalog, zeilen) {
  const r = draehteMitEntscheidung(katalog, Array.isArray(zeilen) ? zeilen.filter(istObj) : null);
  if (!r.gelesen) return null;
  const nachId = new Map(zeilen.filter(istObj).map((z) => [txt(z.draht_id), z]));
  const ja1 = r.geltend.filter((d) => Number(nachId.get(d.id).stufe) >= 1).length;
  return { katalog: katalog.length, entschieden: r.geltend.length + r.abgelehnt.length, ja: r.geltend.length, jaVorschlagen: ja1, jaAus: r.geltend.length - ja1,
    nein: r.abgelehnt.length, offen: r.offen.length, offenIds: [...r.offen], verwaist: r.verwaist.length };
}

function draehteTeil(q, ctx, out) {
  const katalog = drahtKatalogFuer(istObj(q.karte) && q.karte[FIX_DRAEHTE_KATALOG_SCHALTER] === "an" ? q.karte : q.schalter);   // FIX 1219 (clé AUS) : q.schalter = { clé des Abläufe: booléen } ne nomme aucune clé des Drähte → le catalogue sans ses extensions
  const quelle = "RPC tagesbericht_draehte_lesen";
  const darf = ctx.profil === "chefin";   // « Nur die Geschäftsführung entscheidet über Verbindungen. »
  const z = Array.isArray(q.draehte) ? drahtZahlen(katalog, q.draehte) : null;
  if (!z) {
    out.nichtGemessen.push({ id: "draht.stand", text: `Entscheidungen über Drähte: ${NICHT_GEMESSEN}`, grund: "tagesbericht_draehte_lesen nicht geliefert" });
    out.eintraege.push({ id: "draht.stand", bereich: "draehte", titel: "Drähte", wert: NICHT_GEMESSEN, gemessen: false, quelle, darfEinstellen: false,
      zahlen: { katalog: katalog.length }, text: `${katalog.length} Drähte im Katalog; entschieden: ${NICHT_GEMESSEN}.` });
  } else {
    out.eintraege.push({ id: "draht.stand", bereich: "draehte", titel: "Drähte", wert: `${z.entschieden} entschieden · ${z.offen} offen`, gemessen: true, quelle, darfEinstellen: darf, zahlen: z,
      text: `${z.entschieden} Drähte entschieden (${z.jaVorschlagen} Vorschlagen, ${z.jaAus + z.nein} Aus); ${z.offen} noch ohne Entscheidung. Ein Draht erzeugt heute immer nur einen Vorschlag.${darf ? "" : " Nur die Geschäftsführung entscheidet über Verbindungen."}` });
  }
  const d1 = drahtZahlen(katalog, D1_ZEILEN);
  out.eintraege.push({ id: "draht.d1", bereich: "draehte", titel: "Drähte · Stand D1 (28.11.)", wert: `${d1.ja} entschieden`, gemessen: true, quelle: "src/lib/zwilling/draht-entscheidungen-20261128.json", darfEinstellen: false, zahlen: d1,
    text: `Entscheidung der Inhaberin vom 28.11.: ${d1.ja} Drähte — ${d1.jaVorschlagen} „Vorschlagen“, ${d1.jaAus} „Aus“ (Lohn).` });
}

// ------------------------------------------------------------
//  6 · LES RÈGLES DE LA FILE (regelnMitSchalter, entscheidungen.js) : la liste + celles dont la clé est « an »
// ------------------------------------------------------------
const FAMILIE = [["ENTSCHEIDUNG_REGELN", "der Liste"], ["SCHALTER_REGELN", "Schalter"], ["C2_REGELN", "aus C2"], ["N3_REGELN", "aus N3"], ["Q2_REGELN", "aus Q2"], ["ZB_LN_REGELN", "Zeitbefund LN"]];
/** Le compte de regelnMitSchalter() : la liste entière, plus chaque règle à clé dont la clé (ou `auchSchalter`) dit « an ». */
export function regelnZahlen(regeln, schalter) {
  if (!istObj(regeln) || !Array.isArray(regeln.ENTSCHEIDUNG_REGELN)) return null;
  const k = istObj(schalter) ? schalter : null;
  const je = {};
  for (const [name] of FAMILIE) {
    const l = Array.isArray(regeln[name]) ? regeln[name] : [];
    je[name] = name === "ENTSCHEIDUNG_REGELN" ? l.length : k ? l.filter((r) => r && (k[r.schalter] === "an" || (r.auchSchalter && k[r.auchSchalter] === "an"))).length : null;
  }
  const summe = Object.values(je).every((n) => n != null) ? Object.values(je).reduce((s, n) => s + n, 0) : null;
  return { je, summe };
}

function regelnTeil(q, ctx, out) {
  const z = regelnZahlen(q.regeln, q.schalter);
  const quelle = "src/lib/entscheidungen.js#regelnMitSchalter";
  if (!z || z.summe == null) {
    out.nichtGemessen.push({ id: "regeln.an", text: `Regeln der Entscheidungs-Liste: ${NICHT_GEMESSEN}`, grund: !z ? "Regel-Listen nicht geliefert" : "Schalter-Karte nicht geliefert" });
    out.eintraege.push({ id: "regeln.an", bereich: "regeln", titel: "Regeln an", wert: NICHT_GEMESSEN, gemessen: false, quelle, darfEinstellen: false, text: `Regeln an: ${NICHT_GEMESSEN}.` });
    return;
  }
  const teile = FAMILIE.map(([name, wort]) => `${z.je[name]} ${wort}`).join(", ");
  out.eintraege.push({ id: "regeln.an", bereich: "regeln", titel: "Regeln an", wert: `${z.summe} Regeln`, gemessen: true, quelle, darfEinstellen: false, zahlen: z,
    text: `${z.summe} Regeln sind an (${teile}). Sie lesen die Daten und legen die Entscheidungs-Liste an.` });
}

// ------------------------------------------------------------
//  LE LECTEUR
// ------------------------------------------------------------
const QUELLEN = ["schalter", "soll", "ketteWoche", "kette", "bedingungen", "selbst", "selbstBereiche", "fristenKatalog", "fristen", "eskalation", "draehte", "regeln"];

/**
 * @param quellen  les lectures existantes (voir l'en-tête) ; toutes facultatives
 * @param opt      { profil: id du profil (DROLE), heute: « AAAA-MM-JJ » ou Date }
 * @returns { stand, eintraege: [{ id, bereich, titel, wert, gemessen, quelle, darfEinstellen, text, … }], nichtGemessen: [{ id, text, grund }] }
 */
export function lesenRegelkreis(quellen, { profil = null, heute = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const ctx = { profil: txt(profil) || null, heute, darfProfil: rechteInKarte(q.schalter) ? EINSTELLEN_PROFILE.includes(txt(profil)) : darfProfil(profil) };
  const out = { eintraege: [], nichtGemessen: [] };
  regelkreisTeil(q, ctx, out);
  selbstTeil(q, ctx, out);
  fristenTeil(q, ctx, out);
  eskalationTeil(q, ctx, out);
  draehteTeil(q, ctx, out);
  regelnTeil(q, ctx, out);
  const stand = {
    profil: ctx.profil,
    heute: montagVon(heute) ? (typeof heute === "string" ? heute : montagVon(heute) && new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(heute)) : null,
    darfEinstellen: ctx.darfProfil,
    quellen: Object.fromEntries(QUELLEN.map((k) => [k, q[k] != null && !(istObj(q[k]) && q[k].fehler) ? "gelesen" : "nicht gelesen"])),
  };
  return { stand, eintraege: out.eintraege, nichtGemessen: out.nichtGemessen };
}
