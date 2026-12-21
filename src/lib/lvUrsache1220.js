// ============================================================
//  V2 · lib/lvUrsache1220.js (compte 3, lot 20, 20.12.2026) — concept §4.2, ligne [T12] « Surveillance des positions
//  LV et des obligations » : « Rapprocher les alertes d'une même cause et en mesurer la portée sur les engagements. »
//  Clé : read_from["concept:v2_lv_ursache_1220"] = "an" (livrée AUS). Lue par l'appelant (hooks/useC2Quellen.js), passée ici.
//
//  LA CAUSE. Les cloches LV que la file reçoit déjà (lvAlarme / lvAlarmeTracker de projekte/, + lvVerbrauchAlarme quand la
//  consommation est AN) disent parfois la MÊME chose plusieurs fois :
//    · un même Los sonne par la facturation (« lv-alarm:<projet>:<Los>:<étage> ») ET par la consommation
//      (« lv-verbrauch:<projet>:<Los> ») : une seule cause, le LV de ce Los ;
//    · le total du projet (« lv-alarm:<projet>:gesamt:<étage> ») tombe PARCE QUE ses Lose tombent : c'est la PORTÉE de la
//      cause sur l'engagement (le projet), pas une cause de plus — sauf si aucun Los du projet ne sonne (alors il reste seul).
//  Une cause = un Los (ou le total seul) ; ses alarmes deviennent UN fait de la file, qui dit combien d'alarmes il réunit,
//  lesquelles (Abrechnung, Verbrauch, Gesamtsumme), et la portée : « k von N Losen des Projekts im Alarm ».
//
//  Hors de src/modules/v2 : le hook (hors v2) l'importe, et les bancs lot6-konvergenz / v2/zeit interdisent qu'un fichier hors v2 importe v2.
//  Règles : aucune alarme n'est perdue (une forme d'id inconnue reste un fait à part, comme hier) ; une liste de projets
//  absente = « nicht gelesen », jamais un 0 ; aucun montant (les titres des cloches n'en portent pas, leurs textes ne sont
//  JAMAIS lus) ; aucun nom de personne. PUR : aucun import, aucune horloge, aucune lecture, aucune écriture.
// ============================================================

export const LV_URSACHE_SCHALTER = "concept:v2_lv_ursache_1220";
export const LV_URSACHE_PRAEFIX = "lv-ursache:";
/** Les préfixes des cloches LV (recopiés de projekte/lvLose.js LV_ALARM_PRAEFIX et projekte/lvVerbrauch1213.js
 *  LV_VERBRAUCH_PRAEFIX ; le banc vérifie l'égalité) → la nature de l'alarme. */
export const LV_QUELLEN = Object.freeze({ "lv-alarm:": "abrechnung", "lv-verbrauch:": "verbrauch" });
const ART_WORT = Object.freeze({ abrechnung: "Abrechnung", verbrauch: "Verbrauch", gesamt: "Gesamtsumme" });

/** La clé est-elle « an » dans la carte read_from passée ? Carte absente, illisible ou autre valeur → AUS. */
export function lvUrsacheAn(karte) {
  return !!karte && typeof karte === "object" && karte[LV_URSACHE_SCHALTER] === "an";
}

const text = (v) => String(v == null ? "" : v).trim();

/** Une cloche → { schluessel (id sans destinataire), projekt, los (null = total du projet), art, kopf, projektTitel } ;
 *  null si la forme de l'id n'est pas reconnue (l'appelant la garde alors telle quelle). */
export function lvAlarmZerlegen(m) {
  if (!m || !m.id || !m.an) return null;
  const id = String(m.id);
  const suffix = ":" + String(m.an).split(":")[1];
  const schluessel = id.endsWith(suffix) ? id.slice(0, -suffix.length) : id;
  const praefix = Object.keys(LV_QUELLEN).find((p) => schluessel.startsWith(p));
  const kopf = text(String(m.titel || "").split(":")[0]);
  if (!praefix) return { schluessel, projekt: null, los: null, art: null, kopf, projektTitel: kopf };
  const teile = schluessel.slice(praefix.length).split(":");
  const art = LV_QUELLEN[praefix];
  // lv-alarm : <projet>:<Los>:<étage> ou <projet>:gesamt:<étage> ; lv-verbrauch : <projet>:<Los>
  const n = art === "abrechnung" ? 3 : 2;
  if (teile.length !== n || !teile[0] || !teile[1]) return { schluessel, projekt: null, los: null, art: null, kopf, projektTitel: kopf };
  const gesamt = art === "abrechnung" && teile[1] === "gesamt";
  const projektTitel = gesamt ? kopf : text(kopf.split(" · Los ")[0]);
  return { schluessel, projekt: teile[0], los: gesamt ? null : teile[1], art: gesamt ? "gesamt" : art, kopf, projektTitel };
}

/** Les Lose actifs d'un projet lu (même filtre que les cloches) ; null = projet ou liste non lus. */
function loseZahl(projekte, projektId) {
  if (!Array.isArray(projekte)) return null;
  const p = projekte.find((x) => x && String(x.id) === projektId && !x.geloescht && !x.archiviert);
  return p && Array.isArray(p.lose) ? p.lose.filter(Boolean).length : null;
}

const arten = (set) => ["abrechnung", "verbrauch", "gesamt"].filter((a) => set.has(a)).map((a) => ART_WORT[a]).join(", ");
const alarme = (n) => `${n} ${n === 1 ? "Alarm" : "Alarme"}`;

/**
 * Les cloches LV → les faits de la file, UN par cause. `meldungen` : la liste des cloches (undefined → undefined, la règle se
 * tait ; non-liste → null, « nicht gemessen » ; comme lvAlarmQuelle). `projekte` : les projets déjà lus (pour la portée N) ;
 * absent → la portée dit « nicht gelesen ».
 * Chaque fait : { id, name, grund, betroffen } — `betroffen` nomme les engagements touchés (le Los, et le total du projet
 * quand il sonne aussi), `grund` dit la cause, les alarmes réunies et la portée.
 */
export function lvUrsachen(meldungen, projekte) {
  if (meldungen === undefined) return undefined;
  if (!Array.isArray(meldungen)) return null;
  const ursachen = new Map();          // `${projet}:${Los}` → { projekt, los, kopf, projektTitel, schluessel:Set, arten:Set }
  const gesamt = new Map();            // projet → { kopf, schluessel:Set }
  const fremd = new Map();             // forme inconnue → fait à part, comme hier
  const reihe = [];                    // l'ordre de première apparition (cause, total seul, inconnu)
  for (const m of meldungen) {
    const z = lvAlarmZerlegen(m);
    if (!z) continue;
    if (!z.projekt) {
      if (!fremd.has(z.schluessel)) { fremd.set(z.schluessel, { id: z.schluessel, name: z.kopf }); reihe.push(["fremd", z.schluessel]); }
      continue;
    }
    if (z.art === "gesamt") {
      if (!gesamt.has(z.projekt)) { gesamt.set(z.projekt, { kopf: z.kopf, schluessel: new Set() }); reihe.push(["gesamt", z.projekt]); }
      gesamt.get(z.projekt).schluessel.add(z.schluessel);
      continue;
    }
    const k = `${z.projekt}:${z.los}`;
    if (!ursachen.has(k)) { ursachen.set(k, { projekt: z.projekt, los: z.los, kopf: z.kopf, projektTitel: z.projektTitel, schluessel: new Set(), arten: new Set() }); reihe.push(["los", k]); }
    const u = ursachen.get(k);
    u.schluessel.add(z.schluessel); u.arten.add(z.art);
  }
  const imAlarm = new Map();           // projet → nombre de Lose qui sonnent
  for (const u of ursachen.values()) imAlarm.set(u.projekt, (imAlarm.get(u.projekt) || 0) + 1);
  const reichweite = (projekt) => {
    const N = loseZahl(projekte, projekt);
    const k = imAlarm.get(projekt) || 0;
    return N === null ? `Lose des Projekts: nicht gelesen` : `${k} von ${N} ${N === 1 ? "Los" : "Losen"} des Projekts im Alarm`;
  };
  const out = [];
  for (const [art, k] of reihe) {
    if (art === "fremd") { out.push(fremd.get(k)); continue; }
    if (art === "gesamt") {
      if (imAlarm.has(k)) continue;    // le total suit ses Lose : il est porté par leurs faits
      const g = gesamt.get(k);
      out.push({ id: `${LV_URSACHE_PRAEFIX}${k}:gesamt`, name: g.kopf,
        grund: `Eine Ursache: die Gesamtsumme des Projekts · ${alarme(g.schluessel.size)} (Gesamtsumme) · kein einzelnes Los im Alarm`,
        betroffen: [`${g.kopf}: Gesamtsumme`] });
      continue;
    }
    const u = ursachen.get(k);
    const g = gesamt.get(u.projekt);
    const a = new Set(u.arten); if (g) a.add("gesamt");
    const n = u.schluessel.size + (g ? g.schluessel.size : 0);
    out.push({ id: `${LV_URSACHE_PRAEFIX}${k}`, name: u.kopf,
      grund: `Eine Ursache: das LV dieses Loses · ${alarme(n)} zusammengeführt (${arten(a)}) · ${reichweite(u.projekt)}`,
      betroffen: [u.kopf, ...(g ? [`${u.projektTitel}: Gesamtsumme`] : [])] });
  }
  return out;
}
