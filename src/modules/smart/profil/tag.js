// ============================================================
//  S3-PROFILE · 23.12.2026 — LE JOUR D'UN PROFIL : le matin « par quoi
//  commencer », le soir « ce qui est fait, ce qui compte pour demain ». PUR.
//
//  LES CHOSES QUI ATTENDENT viennent de la liste commune (Z0, `wasLiegtBei`)
//  dès que l'hôte la passe (`liste`) : même ordre, même identifiant, une chose
//  réglée disparaît partout. Sans elle, la première chose est la première
//  ligne de la fiche qui presse.
//
//  Trois états par ligne : `nicht` (pas lu, dit tel quel), `offen`, `gut`.
//  Une règle dont la clé est éteinte ne se dit pas « nicht gelesen » : elle
//  n'existe pas dans cette maison, la ligne ne se montre pas.
// ============================================================
import { PROFIL_FICHE } from "./fiche.js";
import { ABEND_AB, berlinStunde } from "./tagWorte.js"; export { ABEND_AB, berlinStunde };
import { RECHNER, plusTage, schichtenNach } from "./rechner.js";
import { SMART_KATALOG } from "../../../lib/smart/katalog.js";
import { regelnAktiv, regelkreisLesen, regelVon, reiterFuer } from "../../../lib/entscheidungen.js";
import { signalGewicht } from "../../../lib/hotfixChiffresC1217.js";
import { berlinTag, anzeigeTag } from "../../../lib/dates.js";
import { abendBericht } from "../../../lib/assistent/abend.js";

const txt = (v) => String(v == null ? "" : v).trim();
const L = (v) => (Array.isArray(v) ? v : []);
const TON = { rot: 0, gelb: 1, info: 2, ok: 3 };
const SCHWERE = { rot: "rot", hoch: "rot", kritisch: "rot", orange: "gelb", gelb: "gelb", mittel: "gelb", warn: "gelb" };

/** L'heure de Berlin : le téléphone à l'étranger ne change pas le soir de la maison. */

/** Les échéances en trois marches (V5 §5, Verwaltung) : déjà passé, sept jours, plus tard. */
function stufen(z, meine, k) {
  if (!z.stufen) return [];
  const heute = k.heute, sieben = plusTage(heute, 7), n = [0, 0, 0, 0];
  for (const a of meine) { const d = berlinTag(a.frist || a.tag); n[!d ? 3 : d <= heute ? 0 : d <= sieben ? 1 : 2] += 1; }
  return [["heute oder schon abgelaufen", n[0]], ["in 7 Tagen", n[1]], ["danach", n[2]], ["ohne Datum", n[3]]].filter((x) => x[1]).map(([w, x]) => `${x} ${w}`).join(" · ").split("\n").filter(Boolean);
}

/** « 2 Schichten danach » : l'échéance touche un travail déjà planifié (V5 §5, Verwaltung). */
function danach(weeks, a) { const n = schichtenNach(weeks, a.person, a.frist); return n ? `${n} ${n === 1 ? "Schicht" : "Schichten"} danach geplant` : ""; }

/** Une ligne servie par la file : les tâches de CE profil, sinon le compte de la file entière (mêmes droits). */
function ausRegeln(z, k, aktiv) {
  const regeln = z.regeln.filter((r) => aktiv.has(r));
  if (!regeln.length) return undefined;                       // règle éteinte : la ligne n'existe pas
  const ko = k.kompass;
  if (!ko || !ko.gelesen) return null;
  const meine = L(ko.aufgaben).filter((a) => a && regeln.includes(txt(a.regel)));
  if (meine.length) {
    const punkte = z.nurZahl ? [] : [...stufen(z, meine, k), ...new Set(meine.map((a) => [a.person, a.baustelle, a.tag ? anzeigeTag(a.tag) : a.frist ? `bis ${anzeigeTag(a.frist)}` : "", z.stufen ? danach(k.weeks, a) : ""].map(txt).filter(Boolean).join(" · ")).filter(Boolean))];
    const tons = meine.map((a) => SCHWERE[a.schwere] || "info");
    return { zahl: meine.reduce((s, a) => s + signalGewicht(a.anzahl), 0), punkte, ton: tons.sort((a, b) => TON[a] - TON[b])[0],
      mindestens: L(ko.stumm).some((x) => x && regeln.includes(txt(x.regel))),
      aktion: meine[0].aktion && meine[0].aktion.view ? meine[0].aktion : null };
  }
  const kreis = regelkreisLesen(k.profil, regeln, k.welt);
  const da = regeln.map((r) => kreis[r]).filter((x) => x && x.gemessen);
  if (!da.length) return null;
  // Ouvert chez un autre : la chose n'est pas à ce profil, mais dire « rien » serait faux.
  const fremd = da.reduce((s, x) => s + (x.faelle || 0), 0);
  if (!fremd && da.length < regeln.length) return null;       // une des sources s'est tue : zéro ne se dit pas
  return { zahl: 0, fremd, punkte: [], ton: "ok" };
}

/** Une ligne de la fiche → ce que l'écran montre, ou `null` (sans droit, ou règle éteinte). */
export function zeileRechnen(z, k, f, erlaubt, aktiv = regelnAktiv()) {
  if (z.sicht && Array.isArray(erlaubt) && !erlaubt.includes(z.sicht)) return null;
  let r;
  try { r = z.regeln ? ausRegeln(z, k, aktiv) : RECHNER[z.rechner](k, f); } catch { r = null; }   // une source abîmée se dit « nicht gelesen »
  if (r === undefined) return null;
  const reiter = z.sicht === "ln" && z.regeln && reiterFuer(z.regeln[0]) ? { unteransicht: reiterFuer(z.regeln[0]) } : {};   // « LN fehlt » öffnet « Fehlend » (A2, 23.12)
  const basis = { id: z.id, wort: z.wort, ziel: z.sicht ? { view: z.sicht, ...reiter } : null, stand: !!z.stand, ...(z.regeln ? { regeln: z.regeln } : {}) };
  if (r === null) return { ...basis, art: "nicht", zahl: null, punkte: [], ton: "info" };
  const offen = r.zahl > 0;
  return { ...basis, art: offen ? "offen" : "gut", zahl: r.zahl, punkte: r.punkte, ton: offen ? r.ton : "ok", ...(r.mindestens ? { mindestens: true } : {}), ...(r.fremd ? { fremd: r.fremd } : {}),
    ...(r.aktion ? { ziel: { view: r.aktion.view, anker: r.aktion.anker || null, ...(r.aktion.view === "ln" ? reiter : {}) } } : {}),
    ...(!offen && z.gut && !r.fremd ? { satz: z.gut } : {}) };
}

/**
 *  LE JOUR D'UN PROFIL DE BUREAU.
 *  @param k       ce qui a été lu (voir rechner.js), avec `welt` et `kompass`
 *  @param opt     { jetzt, erlaubt, liste } — `liste` = ce que rend `wasLiegtBei`
 *  @returns null (profil inconnu) ou { phase, tag, zuerst, zeilen, erledigt, bleibt, nichtGelesen, auftraege }
 */
export function profilTag(profil, k, { jetzt = new Date(), erlaubt = null, liste = null } = {}) {
  const fiche = PROFIL_FICHE[txt(profil)];
  if (!fiche || profil === "mitarbeiter") return null;
  const zeit = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const heute = berlinTag(zeit), abend = berlinStunde(zeit) >= ABEND_AB;
  const f = { heute, tag: abend ? plusTage(heute, 1) : heute, jetzt: zeit };
  const welt = { ...k, profil, heute }, aktiv = regelnAktiv();
  const rechne = (l) => l.map((z) => zeileRechnen(z, welt, f, erlaubt, aktiv)).filter(Boolean);
  const alle = rechne(abend ? fiche.abend : fiche.morgen);
  // L'ordre du §5 décide entre égaux ; ce qui est rouge passe devant, ce qui n'est qu'un état vient après.
  const rang = (z) => (z.art === "offen" && !z.stand ? TON[z.ton] : z.art === "offen" ? 4 : z.art === "gut" ? 5 : 6);
  const zeilen = alle.map((z, i) => [z, i]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1]).map(([z]) => z);
  // Seulement SON travail : la file montre aussi à chacun ce qu'un autre métier tient (« Zuständig ist … ») ; cela reste dans la liste.
  const seine = new Set([...fiche.morgen, ...fiche.abend].flatMap((z) => z.regeln || []));
  const eigen = (e) => { const r = regelVon(e.regel); return seine.has(e.regel) || (typeof e.meins === "boolean" ? e.meins : (r && r.besitzer ? r.besitzer === profil : !!txt(e.wo))); };   // `meins` : le mot de Z0 (socle 7), même pour un préavis ;   // sans métier et sans lieu : rien à dire en premier
  const gemeinsam = L(liste && liste.eintraege).filter((e) => e && eigen(e));
  // La première chose de la liste commune : si une ligne de la fiche raconte déjà ce sujet, cette ligne passe devant et
  // porte sa conséquence et son endroit exact ; sinon la chose a sa propre ligne. Jamais deux fois.
  const g0 = gemeinsam[0] || null;
  const treffer = g0 && g0.regel ? zeilen.findIndex((z) => z.art === "offen" && z.regeln && z.regeln.includes(g0.regel)) : -1;
  if (treffer >= 0) { const [z] = zeilen.splice(treffer, 1); zeilen.unshift({ ...z, folge: txt(g0.folge) || null, ...(g0.ziel && g0.ziel.view ? { ziel: g0.ziel } : {}) }); }
  const erste = zeilen.find((z) => z.art === "offen" && !z.stand) || null;
  const zuerst = g0 && treffer < 0
    ? { id: gemeinsam[0].id, was: gemeinsam[0].was, wo: gemeinsam[0].wo, wann: gemeinsam[0].wann, folge: gemeinsam[0].folge, ziel: gemeinsam[0].ziel, ton: gemeinsam[0].dringend ? "rot" : "gelb" }
    : null;
  const bericht = abendBericht(k.auftraege === undefined ? null : k.auftraege, null, { jetzt: zeit.toISOString() });
  const getan = abend ? RECHNER.heuteErledigt(welt, f) : null, werk = abend ? RECHNER.tagesWerk(welt, f) : null;
  const katalog = new Map(SMART_KATALOG.map((e) => [e.id, e]));
  return {
    phase: abend ? "abend" : "morgen", tag: f.tag, zuerst, zeilen, ersteZeile: erste ? erste.id : null,
    offen: zeilen.filter((z) => z.art === "offen" && !z.stand).length,
    nichtGelesen: [...new Set([...zeilen.filter((z) => z.art === "nicht").map((z) => z.wort), ...L(liste && liste.nichtGelesen).map(txt)])],
    erledigt: !abend ? null : {
      aufgaben: getan || werk ? [...L(werk && werk.punkte), ...L(getan && getan.punkte)] : null,
      auftraege: bericht.auftraegeGelesen ? bericht.getan.map((a) => txt(a.titel || a.text || a.satz)).filter(Boolean) : null,
      wartenAufJa: bericht.auftraegeGelesen ? bericht.bleibt.length : null,
    },
    auftraege: fiche.auftraege.map((id) => katalog.get(id)).filter((e) => e && (!Array.isArray(erlaubt) || !e.ansicht || erlaubt.includes(e.ansicht))).map((e) => ({ id: e.id, satz: e.satz, ansicht: e.ansicht })),
  };
}
