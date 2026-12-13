// ============================================================
//  JOSAN VOLL · HANDELN (Z1, 13.12.2026) — clé `josan:voll_handeln_1213` : ce que l'hôte de l'assistant ajoute.
//
//  ① `gesteVoll(g, …)` : le geste « auftrag » d'une réponse de domaine, cliqué. Il NE FAIT RIEN : il rend le befehl
//    (lib/assistent/wissen/vollHandeln.gesteBefehl) que l'écran pose dans le fil ; l'aperçu se lit, et seul « Ja »
//    appelle le livre des ordres (auftragLauf.auftragAusfuehren) et les portes EXISTANTES.
//  ② `mitVollTueren(tueren)` : les deux portes du simulateur commun que l'étape 7 a DÉJÀ écrites
//    (etape7/stand.js reglerPorten : `zwilling_szenario_speichern`, `zwilling_szenario_verwerfen`), offertes au
//    livre des ordres pour « Als Szenario speichern » et son retour. Le serveur juge le droit (bureau ; « entwurf » :
//    Geschäftsführung ou Administrator). Aucune porte d'écriture neuve.
//  ③ `szenarioNachrechnen(e)` : la LECTURE `zwilling_szenario_vorschau("vertretung", …)` pour « Was wäre wenn
//    <Profil> ausfällt », puis la réponse complétée.
//  AUS : `mitVollTueren` rend `tueren` lui-même, `szenarioNachrechnen` rend `null` sans aucun appel, et aucun geste
//  « auftrag » n'existe (formulierung ne les crée que sous la clé).
// ============================================================
import { vollHandelnAn, gesteBefehl, REFUS_RECHT } from "../../lib/assistent/wissen/vollHandeln.js";
import { darfSzenario, szenarioMitVorschau } from "../../lib/assistent/wissen/szenario.js";
import { STUFE } from "../../lib/assistent/auftraege.js";

export const SZENARIO_TUER = "szenarioSpeichern";
export const SZENARIO_ZURUECK_TUER = "szenarioVerwerfen";
const LEITUNG = new Set(["chefin", "master"]);

async function porten(rpc) {
  const { reglerPorten, refusText } = await import("../zwillingRegler/etape7/stand.js");
  return { p: reglerPorten(rpc || undefined), refusText };
}

/** ② Les portes du livre des ordres, sous la clé. `rpc` : bancs et scène. */
export function mitVollTueren(tueren, { rpc = null } = {}) {
  if (!tueren || typeof tueren !== "object" || !vollHandelnAn()) return tueren;
  return {
    ...tueren,
    [SZENARIO_TUER]: async ({ titel, art, modus, eingaben } = {}) => {
      const { p, refusText } = await porten(rpc);
      const r = await p.speichern({ titel, art, modus, eingaben });
      if (!r || r.fehler) return { ok: false, refus: { code: String((r && r.code) || "fehler"), text: refusText(r) } };
      return { ok: true, id: r.id || null, modus };
    },
    [SZENARIO_ZURUECK_TUER]: async ({ ergebnis } = {}) => {
      const id = ergebnis && ergebnis.id;
      if (!id) return { ok: false, refus: { code: "ohne_id", text: "Das Szenario ist nicht bekannt; es wird nichts verworfen." } };
      const { p, refusText } = await porten(rpc);
      const r = await p.verwerfen(id);
      if (!r || r.fehler) return { ok: false, refus: { code: String((r && r.code) || "fehler"), text: refusText(r) } };
      return { ok: true, id };
    },
  };
}

/** Le befehl « Als Szenario speichern » : un pas, la porte du simulateur ; « Übung » pour le bureau, « Entwurf » pour la Leitung. */
export function szenarioBefehl(g, { kontext = null } = {}) {
  if (!darfSzenario(kontext)) return { refus: REFUS_RECHT };
  const s = g && g.szenario;
  if (!s || !s.eingaben || !s.art) return { refus: { code: "unbekannt", text: "Dieses Szenario kennt Josan nicht." } };
  const modus = LEITUNG.has(kontext.drole) ? "entwurf" : "training";
  const text = modus === "entwurf"
    ? "Das Szenario als Entwurf im Regler speichern — angewendet wird erst dort, mit eigenem Ja"
    : "Das Szenario als Übung speichern — eine Übung ändert nichts";
  const titel = `Szenario: ${String(s.titel || "").slice(0, 100)}`;
  return {
    satz: titel,
    befehl: {
      titel: "Als Szenario speichern", fehlt: [], ausWissen: true, lesart: { roh: titel },
      auftrag: { id: "szenario-speichern", titel: "Als Szenario speichern", stufe: STUFE.AUSFUEHREN,
        schritte: [{ porte: SZENARIO_TUER, args: { titel, art: s.art, modus, eingaben: s.eingaben }, text }],
        vorschau: [text, "Den Vorgang im Verlauf eintragen"] },
    },
  };
}

/** ① Le geste cliqué → `{ befehl, satz }` ou `{ refus }`. Rien n'est écrit. */
export function gesteVoll(g, { tueren = null, kontext = null, welt = null } = {}) {
  return gesteBefehl(g, { tueren: mitVollTueren(tueren), kontext, welt, szenarioBefehl });
}

/** ③ La lecture du simulateur commun pour un scénario de profil. `null` sans scénario à rechercher, ou AUS. */
export async function szenarioNachrechnen(e, { rpc = null } = {}) {
  const a = e && e.antwort;
  if (!vollHandelnAn() || !a || !a.szenario || !a.szenario.rechnen) return null;
  try {
    const { p, refusText } = await porten(rpc);
    const v = await p.vorschau(a.szenario.art, a.szenario.eingaben);
    return szenarioMitVorschau(e, v, { refusText });
  } catch {
    return szenarioMitVorschau(e, { fehler: true }, {});
  }
}
