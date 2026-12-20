// ============================================================
//  VERNETZUNG V6.verw.1e (17.12.2026, B5) — DOMAINE verw : LE DATENCENTER (veille, suivi, couche des documents).
//  Même clé que les Abweichungen (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  Ablauf → pas → geste (plafonds d'après D4.json « stufen ») :
//    D4.datencenter.auffaelligkeitBehandeln
//      1 datencenter.zeigerSchliessen            → dc.zeigerSchliessen   ≤ 3 : Zeiger ouvert vers une personne ou un véhicule absent
//                                                                         d'un index lu EN ENTIER ; « depuis plus de 7 jours » n'est
//                                                                         pas mesurable (la veille ne garde pas le jour où l'objet a
//                                                                         disparu) → jamais seul ; Rückgängig = zeigerWiederOeffnen
//      2 datencenter.auffaelligkeitZurueckholen  → dc.zurueckholen       ≤ 4 : report dont la date est atteinte ; Rückgängig =
//                                                                         zurueckstellen (même date, même empreinte)
//    D4.datencenter.dokumentBearbeitung
//      1 datencenter.standSetzen                 → dc.standSetzen        ≤ 1 : le Stand suit déjà la source (startStatus)
//      2 datencenter.suiviWiederherstellen       → dc.suiviWieder        ≤ 1 : qu'une source soit « rouverte » n'est pas tenu
//    D4.datencenter.dokumentSchicht
//      1 datencenter.dokumentBearbeiten          → dc.dublette           ≤ 1 : la liste des doublons n'est bâtie que par la vue
//                                                                         (un second calcul de la même règle est la faute n°97)
//      2 datencenter.dokumentWiederherstellen    → dc.wiederherstellen   ≤ 1 : aucune règle sûre (D4 : « aucune proposition »)
//  Index : seulement les personnes (app:stammdaten) et les véhicules (state:fuhrpark), lus en entier et non vides — un index
//  illisible ou vide ne fait JAMAIS fermer un Zeiger.
// ============================================================
import { datencenterRepository } from "../../../modules/datencenter/repository.js";
import { registerRepository } from "../../../modules/datencenter/registerRepository.js";
import { reportLesen, zurueckholen, zurueckstellen } from "../../../modules/datencenter/zurueckRepository.js";
import { berlinTag } from "../../dates.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
function pruefen(r) { if (!r || r.refus) throw new Error((r && r.refus && (r.refus.code || r.refus)) || "refus"); return r; }
function ok(r) { if (!r || r.ok !== true) throw new Error((r && r.grund) || "fehler"); return r; }
const INDEX_QUELLEN = ["app:stammdaten", "state:fuhrpark"];
const A = { auff: "D4.datencenter.auffaelligkeitBehandeln", bearb: "D4.datencenter.dokumentBearbeitung", schicht: "D4.datencenter.dokumentSchicht" };
const nur = (id, ablauf, schritt, text, grund) => ({ id, ablauf, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });

/** Les index lus en entier ; `undefined` pour une sorte non lue, illisible ou vide (jamais « tout manque »). */
export function zielIndex(q) {
  if (!q || !q._stand) return {};
  const fehlt = new Set([...liste(q._stand.fehlendeQuellen), ...liste(q._stand.nichtGelesen)]);
  const ma = !fehlt.has("app:stammdaten") && liste(q.mitarbeiter).length ? new Set(q.mitarbeiter.map((m) => txt(m && m.id)).filter(Boolean)) : undefined;
  const fz = q.fuhrpark && liste(q.fuhrpark.fahrzeuge);
  const fahrzeug = !fehlt.has("state:fuhrpark") && fz && fz.length ? new Set(fz.map((f) => txt(f && f.id)).filter(Boolean)) : undefined;
  return { person: ma && ma.size ? ma : undefined, fahrzeug: fahrzeug && fahrzeug.size ? fahrzeug : undefined };
}

export const VERW_DATENCENTER_GESTEN = Object.freeze([
  { id: "dc.zeigerSchliessen", ablauf: A.auff, schritt: "datencenter.zeigerSchliessen", text: "Zeiger auf ein Objekt schließen, das es nicht mehr gibt",
    entwurf: (c) => ({ zeiger: c.zeiger, art: c.art }), deckel: 3, deckelGrund: "Seit wann das Objekt fehlt, wird nicht festgehalten",
    ausfuehren: async (e) => { pruefen(await registerRepository.zeigerSchliessen(e.zeiger, { grund: `Ziel (${e.art}) gibt es nicht mehr (Vorschlag des Zwillings)` })); return { zeiger: e.zeiger }; },
    rueckgaengig: async (e) => { pruefen(await registerRepository.zeigerWiederOeffnen(e.zeiger, { grund: "Rückgängig: vom Zwilling geschlossener Zeiger wieder geöffnet" })); } },
  { id: "dc.zurueckholen", ablauf: A.auff, schritt: "datencenter.auffaelligkeitZurueckholen", text: "Zurückgestellte Auffälligkeit zurückholen (Datum erreicht)",
    entwurf: (c) => ({ id: c.id, bis: c.bis, fakt: c.fakt || "" }),
    ausfuehren: async (e) => { ok(await zurueckholen(e.id)); return { id: e.id }; },
    rueckgaengig: async (e) => { ok(await zurueckstellen({ id: e.id, bis: e.bis, fakt: e.fakt })); } },
  nur("dc.standSetzen", A.bearb, "datencenter.standSetzen", "Bearbeitungsstand setzen, wenn die Quelle entschieden hat", "Der Stand folgt schon der Quelle (startStatus)"),
  nur("dc.suiviWieder", A.bearb, "datencenter.suiviWiederherstellen", "Archivierte Datei wieder in Arbeit nehmen", "Ob eine Quelle wieder offen ist, wird nicht festgehalten"),
  nur("dc.dublette", A.schicht, "datencenter.dokumentBearbeiten", "Sichere Dublette aus der Ansicht nehmen", "Die Dublettenliste baut nur die Datencenter-Ansicht"),
  nur("dc.wiederherstellen", A.schicht, "datencenter.dokumentWiederherstellen", "Dokument aus dem Papierkorb zurückholen", "Keine sichere Regel: nur auf Wunsch"),
]);

export const VERW_DATENCENTER_AUSLOESER = Object.freeze([
  { id: "dc.zeigerSchliessen", geste: "dc.zeigerSchliessen", async finden(cache) {
    const q = await einmal(cache, "dc:index", () => datencenterRepository.quellen({ nur: INDEX_QUELLEN }));
    const idx = zielIndex(q);
    if (!idx.person && !idx.fahrzeug) return [];
    const zeiger = await einmal(cache, "dc:zeiger", () => registerRepository.zeiger());
    return liste(zeiger).filter((z) => z && txt(z.id) && !z.geschlossenAm && z.ziel && idx[txt(z.ziel.art)] && !idx[txt(z.ziel.art)].has(txt(z.ziel.id)))
      .map((z) => ({ schluessel: `dc.zeigerSchliessen:${z.id}`, ctx: { zeiger: z.id, art: txt(z.ziel.art) } }));
  } },
  { id: "dc.zurueckholen", geste: "dc.zurueckholen", async finden(cache, jetzt = new Date()) {
    const r = await einmal(cache, "dc:report", () => reportLesen());
    if (!r || !r.report || typeof r.report !== "object") return [];
    const heute = berlinTag(jetzt);
    return Object.entries(r.report).filter(([id, v]) => txt(id) && v && /^\d{4}-\d{2}-\d{2}$/.test(txt(v.bis)) && txt(v.bis) <= heute)
      .map(([id, v]) => ({ schluessel: `dc.zurueckholen:${id}:${txt(v.bis)}`, ctx: { id, bis: txt(v.bis), fakt: txt(v.fakt) } }));
  } },
]);
