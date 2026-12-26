// ============================================================
//  SMART · KETTE (JUMEAU-2, 26.12.2026) — LA CHAÎNE SONNE CHEZ LA BONNE PERSONNE. Clé `smart:kette_klar_1226` (AUS : aucune cloche d'ici).
//
//  LES DEUX SILENCES, lus dans le code :
//   ① une étape donnait une tâche (`aufgabeFuer`, quelle « auto_vorschlag ») : la porte des tâches ne sonne que pour « zugewiesen ». L'Unterkunft, le
//      Material, la Verwaltung recevaient donc leur étape sans un mot.
//   ② la tâche finie, la cloche partait à `gesetztVon`, qui est ici le NOM de la personne : « dispo:<Nom> » n'existe pas, personne ne la recevait.
//  Les mêmes cloches que toutes les tâches (mêmes numéros) : elles s'éteignent avec la tâche, et jamais deux pour un fait.
// ============================================================
import { DROLE_LABEL, istProfil } from "../roles.js";
import { ketteAttenten, ketteKlarAn, WARTET } from "./ketteKlar1226.js";
import { SCHRITT_WORT } from "../../modules/ketten/wortlaut.js";

const txt = (v) => String(v == null ? "" : v).trim();
const wort = (d) => (d && (SCHRITT_WORT[d.label] || SCHRITT_WORT[`kette.schritt.${d.code}`])) || "";
/** De quoi il s'agit : le chantier, la personne, le contrat. */
const wofuer = (k) => { const x = (k && k.kontext) || {}; return txt(x.baustelle) || txt(x.name) || txt(x.objekt) || txt(x.anr); };

/** ① L'étape est donnée : son service l'apprend. Un échec d'envoi ne défait jamais l'étape. */
export async function ketteAufgabeMelden(kette, t) {
  if (!ketteKlarAn() || !t || !istProfil(t.besitzerRolle)) return false;
  try {
    const [{ notificationsRepository }, { aufgabeZugewiesenId }] = await Promise.all([import("../../modules/notifications/repository.js"), import("../../modules/notifications/aufgabeZugewiesenId.js")]);
    const wo = wofuer(kette);
    await notificationsRepository.sende({ id: aufgabeZugewiesenId(t.id, t.besitzerRolle), an: `dispo:${t.besitzerRolle}`, typ: "aufgabe_zugewiesen", prioritaet: "wichtig",
      titel: "Neue Aufgabe zugewiesen", text: `${txt(t.titel)}${wo ? ` (${wo})` : ""}. Die Kette geht weiter, sobald du sie erledigt hast.`, ziel: { view: "todos" }, ref: { kette: kette.id } });
    return true;
  } catch (e) { console.warn("[kette] Aufgabe nicht gemeldet", e); return false; }
}

const istKettenAufgabe = (t) => !!t && t.refTabelle === "ketten" && !!txt(t.refId);

/**
 *  ② La tâche change d'état : à qui le dire, et ce qui suit. → { an, notiz } ou null (pas une tâche de chaîne, clé AUS, chaîne non lue : la porte d'avant).
 *  Appelé par la porte des tâches APRÈS son écriture ; `todos` est la liste telle qu'elle vient d'être écrite.
 */
export async function ketteRueckmeldung(t, todos) {
  if (!ketteKlarAn() || !istKettenAufgabe(t)) return null;
  try {
    const { kettenRepository, definitionVon } = await import("./repository.js");
    const k = await kettenRepository.holen(t.refId); if (!k || k.abgebrochen) return null;
    const def = definitionVon(k.kette, k.kontext); if (!def || def.folge === true) return null;
    const an = txt(k.eroeffnetRolle); if (!istProfil(an)) return null;
    const st = await kettenRepository.dossierStand({ ketteId: k.id, kette: k, todos });
    const aufgaben = Object.fromEntries((todos || []).filter((x) => istKettenAufgabe(x) && x.refId === t.refId).map((x) => [x.id, { status: x.status, rolle: x.besitzerRolle, grund: x.blockGrund }]));
    const w = ketteAttenten(def, k, { beobachtet: st && st.beobachtet, aufgaben }), ja = w.find((x) => x.art === WARTET.JA || x.art === WARTET.FEHLER);
    const d = ja && def.schritte.find((s) => s.code === ja.schritt), name = wort(d);
    const noch = w.find((x) => x.art === WARTET.AUFGABE), bei = noch ? (noch.bei || []).map((r) => DROLE_LABEL[r] || r).join(" und ") : "";
    return { an, notiz: d && name ? `Nächster Schritt: ${name}. ${ja.fuer.includes(an) ? "Er wartet auf dein Ja." : `Das Ja gibt ${ja.fuer.map((r) => DROLE_LABEL[r] || r).join(" oder ")}.`}` : bei ? `Noch offen bei: ${bei}.` : !w.length ? "Die Kette ist fertig." : "" };
  } catch (e) { console.warn("[kette] Rückmeldung nicht bestimmt", e); return null; }
}

const heute = () => new Date().toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" });
export const jaGlockeId = (ketteId, bereich, rolle) => `kette:${ketteId}:ja-noetig:${bereich}:${rolle}`;

/** « Erinnern » : rend le nombre de profils prévenus. Même numéro que la cloche de la chose : elle remonte, elle ne se double pas ; le même jour, rien ne part deux fois. */
export async function ketteErinnern(z) {
  const [{ notificationsRepository }, { aufgabeZugewiesenId }, { kettenRepository, definitionVon }] = await Promise.all([import("../../modules/notifications/repository.js"), import("../../modules/notifications/aufgabeZugewiesenId.js"), import("./repository.js")]);
  const k = await kettenRepository.holen(z.ketteId), def = k && definitionVon(k.kette, k.kontext), d = def && def.schritte.find((s) => s.code === z.schritt); if (!d) return 0;
  const wo = wofuer(k), was = `${wort(d)}${wo ? ` (${wo})` : ""}`, ref = { kette: k.id };
  const l = z.art === WARTET.JA || z.art === WARTET.FEHLER || z.art === WARTET.FEHLT || z.art === WARTET.VORBEI
    ? z.fuer.filter(istProfil).map((r) => ({ id: jaGlockeId(k.id, d.bereich, r), an: `dispo:${r}`, typ: "kette_freigabe_noetig", prioritaet: "wichtig", titel: "Freigabe für einen Ketten-Schritt nötig", text: `Erinnerung vom ${heute()}: ${was}. ${z.art === WARTET.FEHLT ? "Die Aufgabe dazu fehlt. Gib sie neu, dann geht die Kette weiter." : z.art === WARTET.VORBEI ? "Die Schicht ist vorbei. Bitte schließ die Kette." : "Die Kette wartet auf dein Ja."}`, ziel: { view: "lage" }, ref }))
    : (z.aufgaben || []).filter((a) => a && a.id && istProfil(a.rolle)).map((a) => ({ id: aufgabeZugewiesenId(a.id, a.rolle), an: `dispo:${a.rolle}`, typ: "aufgabe_zugewiesen", prioritaet: "wichtig", titel: "Eine Kette wartet auf dich", text: `Erinnerung vom ${heute()}: ${was}. Die Kette geht weiter, sobald deine Aufgabe erledigt ist.`, ziel: { view: "todos" }, ref }));
  if (l.length) await notificationsRepository.sendeAlle(l);
  return l.length;
}

/** L'étape est faite : « Freigabe nötig » n'a plus d'objet, chez personne. */
export async function ketteJaRaeumen(kette, d) {
  if (!ketteKlarAn() || !d) return;
  try {
    const [{ notificationsRepository }, { schreibRollen, schreibRechteAktuell }] = await Promise.all([import("../../modules/notifications/repository.js"), import("../roles.js")]);
    await notificationsRepository.zurueckziehenAlle(schreibRollen(d.bereich, schreibRechteAktuell()).filter(istProfil).map((r) => jaGlockeId(kette.id, d.bereich, r)));
  } catch (e) { console.warn("[kette] Freigabe-Glocke nicht geräumt", e); }
}

/** La cloche du remplaçant garde sa chaîne et qui l'a ouverte : `ref` ne passe pas le serveur, `ziel` oui. Un Mitarbeiter ne lit pas les chaînes ; sans cela, sa réponse ne saurait pas où aller. */
export const ketteImZiel = (kette) => (ketteKlarAn() && kette && txt(kette.id) ? { kette: txt(kette.id), ...(istProfil(txt(kette.eroeffnetRolle)) ? { vonRolle: txt(kette.eroeffnetRolle) } : {}) } : {});

/**
 *  ③ L'ERSATZ A RÉPONDU. L'Einsatzleitung l'apprend déjà par « … hat zugesagt » (même numéro que toute réponse) : rien de plus chez elle.
 *  Quand un AUTRE profil a ouvert la chaîne (Teamleiter, Chefin), il n'apprenait rien. Et la cloche « bitte bestätigen » restait chez le remplaçant après sa réponse : elle part.
 *  @param paare [{ maId, ziel: { weekTag, block, tag } }]  @returns nombre de profils prévenus. Une cloche ratée ne défait jamais la réponse.
 */
export async function ersatzAntwortMelden(paare, { name = "", status = "" } = {}) {
  if (!ketteKlarAn() || !status) return 0;
  try {
    const { notificationsRepository } = await import("../../modules/notifications/repository.js");
    const l = (await notificationsRepository.meldungenVomTyp(["schicht_bestaetigung"])) || [], gleich = (n, p) => { const z = n.ziel || {}, y = p.ziel || {}; return n.an === `ma:${txt(p.maId)}` && !!txt(z.kette) && txt(z.weekTag) === txt(y.weekTag) && Number(z.block) === Number(y.block) && Number(z.tag) === Number(y.tag); };
    const mein = l.filter((n) => n && (paare || []).some((p) => p && txt(p.maId) && p.ziel && gleich(n, p))); if (!mein.length) return 0;
    const wer = txt(name) || "Der Ersatz", was = { bestaetigt: "hat zugesagt", abgelehnt: "hat abgesagt" }[status] || "ist noch unsicher";
    const aus = mein.filter((n) => istProfil(n.ziel.vonRolle) && n.ziel.vonRolle !== "einsatzleiter").map((n) => ({ id: `kette:${n.ziel.kette}:ersatz-antwort:${n.ziel.vonRolle}`, an: `dispo:${n.ziel.vonRolle}`, typ: "zuweisung_status", prioritaet: status === "bestaetigt" ? "info" : "wichtig",
      titel: `Ersatz: ${wer} ${was}`, text: status === "bestaetigt" ? "Die Kette geht weiter." : status === "abgelehnt" ? "Die Kette braucht einen anderen Ersatz." : "Die Kette wartet noch auf die Zusage.", ziel: { view: "lage" } }));
    if (aus.length) await notificationsRepository.sendeAlle(aus);
    await notificationsRepository.zurueckziehenAlle(mein.map((n) => n.id));
    return aus.length;
  } catch (e) { console.warn("[kette] Antwort des Ersatzes nicht gemeldet", e); return 0; }
}
