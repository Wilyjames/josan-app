// ============================================================
//  S2-HANDELN · 23.12.2026 — WOCHENKONTINGENT OHNE VERTRAG : UNE SEULE QUESTION. Clé zwilling:kontingent_einmal_1223 (AUS : comme hier,
//  une question par fiche, sans valeur, à saisir dans les Stammdaten).
//  La valeur proposée n'est pas inventée : c'est celle que l'app suppose déjà pour une fiche sans contrat (STUNDENKONTO_STANDARD, ou
//  `sd.zielStunden`). Rien ne s'écrit sans un Ja. Le Ja vaut pour les fiches nommées dans la question, et pour aucune autre.
//  Juste avant d'écrire, chaque fiche est RELUE : partie, passive, sous contrat ou déjà remplie, elle reste comme elle est.
//  Plan seulement, jamais la paie (`planKontingentH`, comme WochenkontingentListe.jsx). Le droit est celui de cet écran ; aucun droit ne change.
//  Même file d'écriture que l'écran et que « + Mitarbeiter » (verwaltung/mitarbeiterAnlegen.js).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { maOhneVertrag, planKontingentH } from "../../lib/planung/vertragsKontingent.js";
import { STUNDENKONTO_STANDARD } from "../../lib/vertragsWochen.js";
import { ficheAktiv } from "./ficheLuecken.js";
import { stammdatenLesen, stammdatenSchreiben } from "../../lib/lohnsaetze.js";
import { normSd } from "../../lib/lohn.js";
import { sSet, sSeriell } from "../../lib/storage.js";
import { darfSchreiben, stammGruppeDarf } from "../../lib/roles.js";
import { berlinTag } from "../../lib/dates.js";
import { logEreignis as journal, verlaufAkteur } from "../../lib/verlauf.js";

export const KONTINGENT_EINMAL_SCHALTER = "zwilling:kontingent_einmal_1223";
export const kontingentEinmalAn = (lies = schalterAn) => { try { return lies(KONTINGENT_EINMAL_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v).trim());
/** Une empreinte courte de la liste : la même liste donne la même question, une autre liste une question neuve. */
const marke = (l) => { let h = 2166136261; for (const c of l.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36); };
/** Un ordre du Zwilling ne garde que du texte et des nombres (ausfuehren.js, `flach`), jamais une liste : les fiches y voyagent en un texte.
 *  Le champ s'appelle `maId` : aucun écran n’affiche un champ `…Id`. */
export const maText = (ids) => ids.join("|");
const maListe = (t) => txt(t).split("|").map(txt).filter(Boolean);
/** Les fiches actives sans contrat et sans Wochenkontingent. */
const offene = (sd, heute) => maOhneVertrag(sd).filter((m) => ficheAktiv(m, heute) && planKontingentH(m) == null);

/** La question, ou null : personne n'est concerné, ou les Stammdaten ne sont pas lues. */
export function kontingentFall(sd, heute) {
  if (!sd || !Array.isArray(sd.mitarbeiter)) return null;
  const ma = offene(sd, heute).map((m) => txt(m.id)).sort();
  if (!ma.length) return null;
  const z = Number(sd.zielStunden), stunden = z > 0 && z <= 168 ? z : STUNDENKONTO_STANDARD;
  return { schluessel: `st.wochenkontingentAlle:${stunden}:${ma.length}:${marke(ma)}`, ctx: { ma, stunden } };
}

/** L'écriture, dans la file des Stammdaten. `aendern(fiche, frisch)` rend la fiche neuve, ou null pour la laisser. → les fiches écrites */
async function schreiben(ids, aendern, P) {
  const akteur = P.akteur === undefined ? verlaufAkteur() : P.akteur, drole = akteur && akteur.drole, lesen = P.lesen || stammdatenLesen, log = P.logEreignis || journal;
  const zeilen = await sSeriell("app:stammdaten", async () => {
    const roh = await lesen();
    if (!roh || !Array.isArray(roh.mitarbeiter)) throw new Error("Stammdaten nicht gelesen, nichts wurde geschrieben");
    const frisch = normSd(roh), rechte = frisch.schreibrechte || null, l = [];
    if (!stammGruppeDarf("mitarbeiter", drole, rechte) || !darfSchreiben("plan", drole, rechte)) throw new Error("Dein Profil darf das Wochenkontingent nicht setzen");
    const mitarbeiter = frisch.mitarbeiter.map((m) => { const neu = m && ids.includes(txt(m.id)) ? aendern(m, frisch) : null; if (!neu) return m; l.push({ id: txt(m.id), name: m.name || "", vorher: m.planKontingentH ?? null, nachher: neu.planKontingentH ?? null }); return neu; });
    if (!l.length) return l;
    if ((await stammdatenSchreiben({ ...frisch, mitarbeiter }, { schreiben: P.schreiben || sSet, drole })) === false) throw new Error("Stammdaten nicht gespeichert, der Server hat die Änderung abgelehnt");
    return l;
  });
  for (const z of zeilen) { try { Promise.resolve(log({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: z.id, vorher: z.vorher, nachher: z.nachher, details: { feld: "planKontingentH", name: z.name } })).catch(() => {}); } catch { /* le Verlauf ne bloque jamais une saisie */ } }
  return zeilen.map((z) => z.id);
}

/** Après le Ja. Rend { maId, stunden } : exactement ce qui a été écrit (le retour ne touche que cela). */
export async function kontingentAlleSetzen(entwurf, P = {}) {
  const e = entwurf || {}, ids = maListe(e.maId), stunden = Number(e["Stunden je Woche"]);
  if (!ids.length || !(stunden > 0 && stunden <= 168)) throw new Error("Die Frage ist unvollständig, nichts wurde geschrieben");
  const heute = berlinTag(P.jetzt || new Date()); let da = null;
  const ma = await schreiben(ids, (m, sd) => { da = da || new Set(offene(sd, heute).map((x) => txt(x.id))); return da.has(txt(m.id)) ? { ...m, planKontingentH: stunden } : null; }, P);
  if (!ma.length) throw new Error("Der Anlass besteht nicht mehr, nichts wurde geschrieben");
  return { maId: maText(ma), stunden };
}
/** Rückgängig : seulement les fiches écrites par ce Ja, et seulement si personne n'a changé la valeur depuis. */
export async function kontingentAlleZurueck(ergebnis, P = {}) {
  const e = ergebnis || {}, ids = maListe(e.maId);
  if (!ids.length) throw new Error("Was geschrieben wurde, ist nicht bekannt");
  await schreiben(ids, (m) => (planKontingentH(m) === Number(e.stunden) ? { ...m, planKontingentH: null } : null), P);
}
