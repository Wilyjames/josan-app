// ============================================================
//  C2-EINSTELLEN (23.12.2026) · LE « JA » D'UNE FEUILLE : chaque changement part par la porte qui existe déjà.
//    Stammdaten  → mutiereStammdaten (file CAS de la clé), une écriture par feuille, puis relecture champ par champ ;
//    Nachweis    → verwaltungRepository.dokumentSpeichern · Funktion → funktionenSetzen ;
//    Fahrzeug    → fuhrparkRepository.speichern / versicherungSpeichern · prix et règles : la porte de leur écran.
//  Aucun droit ici : chaque porte garde les siens, et ce qu'elle refuse se lit à la ligne.
//  LA VALEUR D'AVANT FAIT FOI : si la fiche a bougé depuis l'aperçu, la ligne n'est pas écrite (« inzwischen geändert »).
//  « Rückgängig » = les mêmes portes, ancienne et nouvelle valeur échangées, avec la même garde.
// ============================================================
import { baustellenAdresseFelder, mitBaustellenAdresse } from "../../../lib/baustellen-adresse.js";
import { baustellenBundesland, mitBaustellenBundesland } from "../../../lib/feiertageLand.js";
import { auswahlGruendeVon } from "../../unterkunft/entscheidung.js";
import { kostenmodell } from "../../statistik/logic.js";
import { wochenstundenEintraege, wochenstundenSetzen } from "../../../lib/vertragsWochen.js";

const J = JSON.stringify, liste = (x) => (Array.isArray(x) ? x : []);
export const INZWISCHEN = "Inzwischen hat jemand diesen Wert geändert. Es wurde nichts geschrieben.";
export const NICHT_ANGENOMMEN = "Der Server hat diesen Wert nicht angenommen. Dafür fehlt dir wohl das Recht.";
export const GRUND = "Liste „Fehlende Daten“ eingelesen", GRUND_ZURUECK = "Liste „Fehlende Daten“: Übernahme zurückgenommen";

const adr = (f) => ({ strasse: f.strasse || "", plz: f.plz || "", ort: f.ort || "", land: f.land || "" });
/** Les écritures qui vivent dans les Stammdaten : lire la valeur en place, poser la neuve. Purs. */
const STAMM = {
  adresse: { jetzt: (sd, t) => adr(baustellenAdresseFelder(sd, t.name)), setzen: (sd, t) => mitBaustellenAdresse(sd, t.name, t.neu) },
  bundesland: { jetzt: (sd, t) => baustellenBundesland(sd, t.name), setzen: (sd, t) => mitBaustellenBundesland(sd, t.name, t.neu, t.ab) },
  fiche: { jetzt: (sd, t) => (liste(sd.mitarbeiter).find((m) => m && m.id === t.id) || {})[t.feld] || "", setzen: (sd, t) => ({ ...sd, mitarbeiter: liste(sd.mitarbeiter).map((m) => (m && m.id === t.id ? { ...m, [t.feld]: t.neu || undefined } : m)) }) },
  preis: { jetzt: (sd) => (sd.preis == null || sd.preis === "" ? null : Number(sd.preis)), setzen: (sd, t) => ({ ...sd, preis: t.neu ?? "" }) },
  stunden: { jetzt: (sd, t) => (wochenstundenEintraege(sd, t.id).find((e) => e.ab === t.ab) || {}).stunden ?? null, setzen: (sd, t) => wochenstundenSetzen(sd, t.id, t.ab, t.neu ?? "") },
};
const spurWert = (w) => (w == null || w === "" ? "—" : typeof w === "object" ? Object.values(w).filter(Boolean).join(", ") || "—" : String(w));
const satzVon = (e) => (e && e.message) || String(e);

const EINZELN = {
  async nachweis(t, p) {
    const S = await p.verwaltung.uebersicht();
    if (!t.id) { const d = await p.verwaltung.dokumentSpeichern({ mitarbeiterId: t.mitarbeiterId, typId: t.typId, ablaufAm: t.neu, clientRequestId: `liste-${t.mitarbeiterId}-${t.typId}-${t.neu}` }); return { ...t, id: d.id, angelegt: true }; }
    const d = liste(S.maDokumente).find((x) => x && x.id === t.id && !x.deletedAt); if (!d || (String(d.ablaufAm || "").slice(0, 10) || null) !== t.alt) throw new Error(INZWISCHEN);
    if (t.zurueck && t.angelegt) { await p.verwaltung.dokumentLoeschen(t.id, { akteur: p.akteur, grund: GRUND_ZURUECK }); return t; }
    const { pruefung, ...rest } = d; void pruefung;   // le contrôle parlait de l'ancien papier : la porte le laisse tomber, la pièce repart « noch nicht kontrolliert »
    await p.verwaltung.dokumentSpeichern({ ...rest, ablaufAm: t.neu }); return t;
  },
  async funktion(t, p) {
    const S = await p.verwaltung.uebersicht(); if (J(liste((S.maFunktionen || {})[t.id])) !== J(t.alt)) throw new Error(INZWISCHEN);
    const neu = await p.verwaltung.funktionenSetzen(t.id, t.neu, p.akteur); return { ...t, neu: liste(neu) };
  },
  async tuev(t, p) {
    const f = liste((await p.fuhrpark.uebersicht()).fahrzeuge).find((x) => x && x.id === t.id); if (!f || (String(f.tuevBis || "").slice(0, 10) || null) !== t.alt) throw new Error(INZWISCHEN);
    await p.fuhrpark.speichern({ ...f, tuevBis: t.neu, vorher: f, rolle: p.drole, schreibRechte: p.schreibRechte }); return t;
  },
  async versicherung(t, p) {
    const S = await p.fuhrpark.uebersicht(), v = t.id ? liste(S.versicherungen).find((x) => x && x.id === t.id) : null, r = { rolle: p.drole, schreibRechte: p.schreibRechte };
    if (t.id && (!v || J([v.versicherungsnummer || "", String(v.bis || "").slice(0, 10) || null]) !== J([t.alt.nr, t.alt.bis]))) throw new Error(INZWISCHEN);
    if (t.zurueck && (t.angelegt || !t.neu.nr)) { await p.fuhrpark.versicherungLoeschen({ id: t.id, ...r, grund: GRUND_ZURUECK }); return t; }
    const f = liste(S.fahrzeuge).find((x) => x && x.id === t.fahrzeugId) || {};
    const n = await p.fuhrpark.versicherungSpeichern({ ...(v || { fahrzeugId: t.fahrzeugId, kennzeichen: f.kennzeichen, quelle: "Liste", clientRequestId: `liste-${t.fahrzeugId}-${t.neu.nr}` }), versicherungsnummer: t.neu.nr, bis: t.neu.bis, ...r });
    return { ...t, id: n.id, angelegt: t.angelegt || !v };
  },
  async standardwert(t, p) { const e = ((await p.standardLaden({ neu: true })) || {})[t.key]; if (e && (e.eigen ? Number(e.wert) : null) !== t.alt) throw new Error(INZWISCHEN); await p.standardSpeichern(t.key, t.neu); return t; },
  async unterkunft(t, p) {
    const R = await p.unterkunft.lesen(), G = auswahlGruendeVon(R); if (((t.grund ? G[t.grund] : R[t.feld]) ?? null) !== t.alt) throw new Error(INZWISCHEN);
    await p.unterkunft.parameterSetzen(t.grund ? { auswahlGruende: { ...G, [t.grund]: t.neu } } : { [t.feld]: t.neu ?? "" }, p.akteur); return t;
  },
  async material(t, p) {
    const a = liste((await p.material.uebersicht()).inventar).find((x) => x && x.id === t.id); if (!a || (Number(a.preis) > 0 ? Number(a.preis) : null) !== t.alt) throw new Error(INZWISCHEN);
    await p.material.inventarFeld(t.id, "preis", t.neu, { rolle: p.drole, schreibRechte: p.schreibRechte, ...(t.zurueck ? { ohneEinfrieren: true } : {}) }); return t;
  },
  async kostenmodell(t, p) {
    if (kostenmodell((await p.statistik.uebersicht()).einstellungen)[t.kategorie] !== t.alt) throw new Error(INZWISCHEN);
    if (t.zurueck && !t.eigen) await p.statistik.kostenmodellZuruecksetzen({ kategorie: t.kategorie, akteur: p.akteur, drole: p.drole, grund: GRUND_ZURUECK }); else await p.statistik.kostenmodellSetzen({ kategorie: t.kategorie, wirkung: t.neu, akteur: p.akteur, drole: p.drole }); return t;
  },
  async regler(t, p) { const r = t.zurueck ? await p.regler.zurueck(t.beleg) : await p.regler.setzen(t); if (!r || !r.ok) throw new Error((r && r.text) || INZWISCHEN); return { ...t, beleg: r.beleg || t.beleg }; },
};

/** taten : [{ id, wer, feld, tat }] d'UNE feuille → [{ id, ok, grund, tat }] ; `tat` porte ce qu'il faut pour revenir. Une ligne refusée n'arrête pas les autres. */
export async function blattSchreiben(taten, p, { zurueck = false } = {}) {
  const aus = new Map(), stamm = taten.filter((x) => STAMM[x.tat.art]);
  if (stamm.length) {
    const gesetzt = new Set();
    try {
      const nach = await p.mutiereStammdaten((sd) => { gesetzt.clear(); let neu = sd;   // rejouée sur la lecture fraîche : tout se recompte à chaque passage
        for (const x of stamm) { const w = STAMM[x.tat.art]; if (J(w.jetzt(neu, x.tat) || null) === J(x.tat.alt || null)) { neu = w.setzen(neu, x.tat); gesetzt.add(x.id); } } return neu; });
      const gelesen = (p.stammdatenLesen && await p.stammdatenLesen().catch(() => null)) || nach;   // le serveur peut retirer un champ sans refuser : on relit
      for (const x of stamm) { const ok = gesetzt.has(x.id), da = ok && J(STAMM[x.tat.art].jetzt(gelesen, x.tat) || null) === J(x.tat.neu || null); aus.set(x.id, { id: x.id, ok: da, grund: !ok ? INZWISCHEN : da ? null : NICHT_ANGENOMMEN, tat: x.tat }); }
    } catch (e) { for (const x of stamm) aus.set(x.id, { id: x.id, ok: false, grund: satzVon(e), tat: x.tat }); }
  }
  for (const x of taten) { if (aus.has(x.id)) continue;
    try { aus.set(x.id, { id: x.id, ok: true, grund: null, tat: await EINZELN[x.tat.art]({ ...x.tat, zurueck }, p) }); } catch (e) { aus.set(x.id, { id: x.id, ok: false, grund: satzVon(e), tat: x.tat }); } }
  for (const x of stamm) if (aus.get(x.id).ok) {
    const t = x.tat, z = { domaene: "stammdaten", ref: t.id || t.name || "", vorher: spurWert(t.alt), nachher: spurWert(t.neu), details: { feld: x.feld, name: x.wer, grund: zurueck ? GRUND_ZURUECK : GRUND } };
    if (t.art === "preis") p.logEreignis({ ...z, aktion: "liste_wert_geaendert" });
    else if (t.name) p.logEreignis({ ...z, aktion: "baustelle_liste_eingetragen" });
    else if (t.feld === "vertrag") p.logEreignis({ ...z, aktion: "vertragsart_geaendert" });
    else if (t.feld === "datevPersonalnr") p.logEreignis({ ...z, aktion: "datev_personalnr_geaendert" });
    else p.logEreignis({ ...z, aktion: "mitarbeiter_geaendert" });
  }
  return taten.map((x) => aus.get(x.id));
}

/** Ce qui a été écrit → les écritures inverses, dernière d'abord. */
export const umkehren = (taten, ergebnis) => taten.map((x, i) => (ergebnis[i] && ergebnis[i].ok ? { ...x, tat: { ...ergebnis[i].tat, alt: ergebnis[i].tat.neu, neu: ergebnis[i].tat.alt } } : null)).filter(Boolean).reverse();
