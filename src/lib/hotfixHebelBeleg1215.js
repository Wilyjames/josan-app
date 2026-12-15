// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, correction 10, repère R21 du concept V2 ch. 18) — clé client `hotfix:hebel_beleg_1215`.
//  Fiche : docs/schalter/hotfix-hebel-beleg-1215.md.
//  « Lancer Hebel starten sans appliquer de changement puis recevoir des confirmations spontanées : l'écart diminue,
//  l'action proposée reste sans preuve d'exécution et sans gain causal attribué. »
//  La boucle du Leitstand (q1Konzept/RegelSchleife.jsx) disait « Läuft » au clic et « Wirkt » dès que l'écart baissait :
//  un clic était compté comme une action faite, et sa baisse lui était attribuée. Sous la clé, TROIS états du levier :
//   · « vorgeschlagen » — proposé ; ouvert ou non, aucune trace d'exécution : rien n'est attribué au levier ;
//   · « ausgeführt »   — une trace au Verlauf de l'app dans le module du levier, APRÈS l'ouverture (heure, action, module) ;
//   · « geprüft »      — ausgeführt, puis une mesure de l'écart prise APRÈS la trace : avant / après, en Std.
//  Un levier n'est jamais compté « fait » sans trace. Paie et absences : jamais lues (le levier reste « vorgeschlagen »).
//  Le calcul de la boucle (regelschleife.js : écart, mesures, levier suivant) ne change pas : seuls l'état montré et ses
//  mots changent. Rien n'est écrit (ni Verlauf, ni serveur, ni stockage du poste).
//  AUS (absente, « aus », autre valeur, carte illisible) : rien n'est lu — l'écran d'aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM, jamais d'exception.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const HEBEL_BELEG_SCHALTER = "hotfix:hebel_beleg_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function hebelBelegAn() {
  try { return schalterAn(HEBEL_BELEG_SCHALTER) === true; } catch { return false; }
}

/**
 * Les domaines du Verlauf où l'exécution d'un levier laisse sa trace, par vue du levier (ausnahmen.OPTIONEN, GLIED_VIEW).
 * Absents, donc jamais lus : la paie (lohnmonat) et les absences (abwesenheiten) — le levier y reste « vorgeschlagen ».
 */
export const HEBEL_DOMAENEN = Object.freeze({
  plan: ["plan", "planung", "einsatzsteuerung"],
  unbest: ["bestaetigung", "plan", "planung"],
  projekte: ["projekte", "nachtraege", "nachtrag"],
  dokumente: ["dokumente", "dateien"],
  durchfuehrung: ["durchfuehrung"],
  unterkunft: ["unterkunft"],
  fahrgemeinschaft: ["fahrgemeinschaft"],
  material: ["material"],
  ln: ["ln"],
  fuel: ["kraftstoff"],
  todosall: ["koordination"],
  konto: ["zugaenge"],
  bilanz: ["statistik"],
});
const MODUL = Object.freeze({
  plan: "Einsatzsteuerung", planung: "Einsatzsteuerung", einsatzsteuerung: "Einsatzsteuerung", bestaetigung: "Bestätigungen",
  projekte: "Projekte", nachtraege: "Projekte", nachtrag: "Projekte", dokumente: "Dokumente", dateien: "Dokumente",
  durchfuehrung: "Durchführung", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", material: "Material",
  ln: "Leistungsnachweise", kraftstoff: "Kraftstoff", koordination: "Aufgaben", zugaenge: "Konten", statistik: "Statistik",
});
/** Jamais une trace : santé, paie, personne (même filtre que le lien du Verlauf aux objets, q5t7/gesteObjekt.js). */
const HEIKEL = /krank|\bau\b|arbeitsunfall|unfall|diagnos|gesundheit|lohn|gehalt|personalakte|abwesen|urlaub/i;

const txt = (x) => (typeof x === "string" || typeof x === "number" ? String(x).trim() : "");
const zeitVon = (x) => { const v = Date.parse(txt(x)); return Number.isFinite(v) ? v : null; };
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

/** Les domaines lus pour ce levier ([] : rien n'est lisible pour lui). */
export function hebelDomaenen(hebel) {
  const v = hebel && typeof hebel === "object" ? txt(hebel.view) : "";
  return Object.prototype.hasOwnProperty.call(HEBEL_DOMAENEN, v) ? HEBEL_DOMAENEN[v] : [];
}

/**
 * La première trace d'exécution : une entrée du Verlauf, dans un domaine du levier, faite à l'ouverture ou après.
 * Ce qui sort : { ts, domaene, aktion } — jamais l'auteur, le détail, le motif, l'avant/après. Aucune : null.
 */
export function belegFinden(eintraege, { gestartet = null, domaenen = [] } = {}) {
  const t0 = zeitVon(gestartet);
  if (t0 == null || !Array.isArray(domaenen) || !domaenen.length) return null;
  let best = null;
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!e || typeof e !== "object") continue;
    const d = txt(e.domaene).toLowerCase();
    const a = txt(e.aktion);
    const t = zeitVon(e.ts);
    if (!domaenen.includes(d) || !a || HEIKEL.test(a) || t == null || t < t0) continue;
    if (!best || t < best.t) best = { t, ts: new Date(t).toISOString(), domaene: d, aktion: a };
  }
  return best ? { ts: best.ts, domaene: best.domaene, aktion: best.aktion } : null;
}

/** La trace lue (forme du lecteur) : { art: "beleg", beleg } ; sinon null. */
const belegAus = (lesung) => (lesung && lesung.art === "beleg" && lesung.beleg && zeitVon(lesung.beleg.ts) != null ? lesung.beleg : null);

/**
 * L'état du levier : "vorgeschlagen" | "ausgefuehrt" | "geprueft".
 * `s` : l'état de la boucle (regelschleife.js) ; `lesung` : la lecture du Verlauf (undefined : pas encore lue).
 */
export function hebelStand(s, lesung) {
  if (!s || typeof s !== "object" || !s.hebel || !s.gestartet) return "vorgeschlagen";
  const b = belegAus(lesung);
  if (!b) return "vorgeschlagen";
  const tb = zeitVon(b.ts);
  return (Array.isArray(s.messungen) ? s.messungen : []).some((m) => m && zeitVon(m.zeit) != null && zeitVon(m.zeit) > tb) ? "geprueft" : "ausgefuehrt";
}

/** Avant / après la trace : la dernière mesure jusqu'à la trace (sinon l'écart au départ) et la dernière après. */
export function vorNach(s, beleg) {
  const tb = beleg ? zeitVon(beleg.ts) : null;
  const ms = (s && Array.isArray(s.messungen) ? s.messungen : []).filter((m) => m && zeitVon(m.zeit) != null && zahl(m.luecke) != null)
    .sort((a, b) => zeitVon(a.zeit) - zeitVon(b.zeit));
  if (tb == null) return { vor: null, nach: null, am: null };
  const bis = ms.filter((m) => zeitVon(m.zeit) <= tb);
  const ab = ms.filter((m) => zeitVon(m.zeit) > tb);
  const vor = bis.length ? bis[bis.length - 1].luecke : zahl(s && s.start_luecke);
  const letzte = ab.length ? ab[ab.length - 1] : null;
  return { vor, nach: letzte ? letzte.luecke : null, am: letzte ? letzte.zeit : null };
}

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const std = (x) => (zahl(x) == null ? "nicht gemessen" : `${NF.format(Math.round(x * 10) / 10)} Std.`);
const tag = (iso) => { try { return new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" }); } catch { return ""; } };
const uhr = (iso) => { try { return new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }); } catch { return ""; } };

export const HEBEL_WORT = Object.freeze({ vorgeschlagen: "Vorgeschlagen", ausgefuehrt: "Ausgeführt", geprueft: "Geprüft", kein: "Kein Hebel" });
export const HEBEL_HINWEIS = "„Hebel starten“ öffnet nur das Fenster. Ausgeführt zählt erst mit einer Spur im Verlauf, geprüft erst mit der Messung danach.";

/**
 * Les mots de la boucle sous la clé (pur, pour l'écran et les bancs) — même forme que schleifeTexte, plus `stand`
 * (data-stand : « wirkt » seulement pour un levier geprüft après lequel l'écart a baissé), `hebel` (l'état du levier)
 * et `hinweis`. `glied` : le nom du maillon. null : rien à régler.
 */
export function hebelTexte(s, lesung, { glied = "" } = {}) {
  if (!s || typeof s !== "object" || s.stand === "ruhig") return null;
  const zu = s.stand === "geschlossen";
  const hs = hebelStand(s, lesung);
  const b = belegAus(lesung);
  const titel = zu ? `„${glied}“ hat sein Soll wieder erreicht.` : `„${glied}“ liegt ${std(s.luecke)} unter seinem Soll.`;
  const zeilen = [];
  if (s.stand === "wirkt_nicht" && s.vorheriger) zeilen.push(`Nach „${txt(s.vorheriger.text)}“ fehlen in zwei Messungen nicht weniger Stunden — nächster Hebel.`);
  if (s.hebel) zeilen.push(`Hebel: ${txt(s.hebel.text)}`);
  let stand = s.stand;
  if (s.gestartet) {
    zeilen.push(`Geöffnet am ${tag(s.gestartet)} bei ${std(s.start_luecke)} · jetzt ${zu ? "0 Std." : std(s.luecke)}`);
    const weniger = zu || (zahl(s.luecke) != null && zahl(s.start_luecke) != null && s.luecke < s.start_luecke);
    if (hs === "vorgeschlagen") {
      const art = lesung === undefined ? "laeuft" : lesung && lesung.art;
      const grund = art === "laeuft" ? "Noch nicht als ausgeführt gezählt: der Verlauf wird gelesen."
        : art === "nicht_gelesen" ? "Nicht als ausgeführt gezählt: der Verlauf ist nicht gelesen."
          : art === "nicht_pruefbar" ? "Nicht als ausgeführt gezählt: für diesen Bereich liest der Zwilling keinen Verlauf."
            : "Noch nicht ausgeführt: im Verlauf steht seit dem Öffnen keine Aktion dazu.";
      zeilen.push(grund);
      if (weniger) zeilen.push("Dass jetzt weniger Stunden fehlen, wird dem Hebel nicht zugerechnet.");
    } else {
      zeilen.push(`Ausgeführt am ${tag(b.ts)} um ${uhr(b.ts)} · im Verlauf: ${txt(b.text) ? `„${txt(b.text)}“` : "ein Eintrag"} (${MODUL[b.domaene] || "App"})`);
      if (hs === "ausgefuehrt") zeilen.push("Geprüft wird mit der nächsten Messung.");
      else {
        const vn = vorNach(s, b);
        const kleiner = zahl(vn.vor) != null && zahl(vn.nach) != null && vn.nach < vn.vor;
        zeilen.push(`Geprüft am ${tag(vn.am)}: vor der Ausführung ${std(vn.vor)}, danach ${std(vn.nach)} — ${kleiner ? "weniger als vorher" : "nicht weniger als vorher"}.`);
      }
    }
    if (s.stand === "laeuft" || s.stand === "wirkt") {
      const vn = hs === "geprueft" ? vorNach(s, b) : null;
      stand = vn && zahl(vn.vor) != null && zahl(vn.nach) != null && vn.nach < vn.vor ? "wirkt" : "laeuft";
    }
  }
  if (s.stand === "ohne_hebel") zeilen.push("Keine offene Ausnahme hat einen Hebel auf dieses Glied.");
  const hebel = s.stand === "ohne_hebel" ? "kein" : hs;
  return { titel, marke: HEBEL_WORT[hebel] || "", zeilen, stand, hebel, hinweis: HEBEL_HINWEIS };
}
