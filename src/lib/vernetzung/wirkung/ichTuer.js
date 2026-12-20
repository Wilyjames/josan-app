// ============================================================
//  V9c (17.12.2026, B5) — LES PAS « IDENTITAET » RELEVÉS PAR LA PORTE ich (vernetzung/ich.js).
//  Sous la clé ICH_SCHALTER (AUS) seulement, ln.js et projekte.js enregistrent ces gestes PAR-DESSUS les leurs (même id) :
//   · ln : Kanal senden ↔ zurücknehmen (4 si la clé du Zurücknehmen est AN, sinon 3) ; Kanal zurücknehmen (3, motif) ;
//   · projekte : Dossier löschen (3, motif ; akteur `{ id: nom, name }` comme ProjektierungBereich), Hausregel (un champ
//     ↔ les valeurs d'avant, 4), Dokumentation erstellen (3 : numérotée et archivée) ;
//   · l'Aushang reste à 2, raison nouvelle : la cloche vise des destinataires que seul le Hook de la vue connaît.
//  Clé AUS : rien n'est enregistré ici, les gestes restent ceux de V6.reprise (2, raison IDENTITAET).
// ============================================================
import { ichPflicht } from "../ich.js";
import { kanalRepository, zuruecknehmenAn } from "../../../modules/ln/kanalRepository.js";
import { projektierungRepository } from "../../../modules/projektierung/repository.js";
import { dokumentationRepository } from "../../../modules/dokumentation/repository.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";
const GRUND = "Vorschlag des Zwillings";
const RUECK = "Rückgängig (Zwilling)";
export const ICH_GRUENDE = Object.freeze({
  EMPFAENGER: "Die Glocke des Aushangs geht an Empfänger, die nur der Hook der offenen Ansicht kennt: der Zwilling legt einen Entwurf vor",
});
const person = (i) => ({ id: i.name, name: i.name });
const ohneFehler = (r) => { if (r && r.fehler) throw new Error(String(r.fehler) + (r.grund ? ": " + r.grund : "")); return r; };
const kanalVon = (i) => ({ vonName: i.name, vonRolle: i.drole, vonId: "drole:" + i.drole });   // le repli du code (useSakraKanal) quand le compte n'a pas d'id
const zahlOderText = (v) => { const t = txt(v); return t !== "" && Number.isFinite(Number(t.replace(",", "."))) ? Number(t.replace(",", ".")) : t; };

export const ICH_TUER = Object.freeze({
  "ln.ln.kanal.kanalSenden": {
    entwurf: (c) => ({ text: txt(c.text) }),   // à tout le canal : le destinataire individuel et la Schicht sont des objets de la vue (V9b)
    ausfuehren: async (e) => { if (!e.text) throw new Error("Text fehlt"); const r = await kanalRepository.senden({ text: e.text, ...kanalVon(ichPflicht()) });
      return { id: txt(r && r.msg && r.msg.id), doppelt: !!(r && r.doppelt) }; },
    rueckgaengig: async (e, ctx, erg) => { if (!erg || !erg.id || erg.doppelt) return; const i = ichPflicht(); await kanalRepository.zuruecknehmen({ id: erg.id, vonId: kanalVon(i).vonId, vonName: i.name, grund: RUECK }); },
    deckelFuer: () => (zuruecknehmenAn() ? 4 : 3),
  },
  "ln.ln.kanal.kanalZuruecknehmen": {
    entwurf: (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND }),
    ausfuehren: async (e) => { const i = ichPflicht(); await kanalRepository.zuruecknehmen({ id: e.id, vonId: kanalVon(i).vonId, vonName: i.name, grund: e.grund }); return { id: e.id }; },
    deckel: 3, deckelGrund: UNWIDERRUF,
  },
  "pj.projektierung.pflege.dossierLoeschen": {
    entwurf: (c) => ({ id: txt(c.id), grund: txt(c.grund) }),
    ausfuehren: async (e) => { if (!e.grund) throw new Error("Grund fehlt"); const i = ichPflicht();
      ohneFehler(await projektierungRepository.loeschen({ id: e.id, grund: e.grund, akteur: person(i), rolle: i.drole })); return { id: e.id }; },
    deckel: 3, deckelGrund: UNWIDERRUF,
  },
  "pj.projektierung.pflege.hausregelnAendern": {
    entwurf: (c) => ({ schluessel: txt(c.schluessel), wert: txt(c.wert), grund: txt(c.grund) || GRUND }),
    ausfuehren: async (e) => {
      if (!e.schluessel) throw new Error("Regel fehlt");
      const i = ichPflicht(); const alt = ohneFehler(await projektierungRepository.regelwerkLesen());
      const vorher = { ...(alt.werte || {}) };
      const r = ohneFehler(await projektierungRepository.regelwerkSpeichern({ werte: { ...vorher, [e.schluessel]: zahlOderText(e.wert) }, version: alt.version, grund: e.grund, akteur: person(i), rolle: i.drole }));
      return { vorher: JSON.stringify(vorher), version: r.version };
    },
    rueckgaengig: async (e, ctx, erg) => { if (!erg || erg.vorher == null) return; const i = ichPflicht();
      ohneFehler(await projektierungRepository.regelwerkSpeichern({ werte: JSON.parse(erg.vorher), version: erg.version, grund: RUECK, akteur: person(i), rolle: i.drole })); },
  },
  "pj.dokumentation.erstellenSenden.erstellen": {
    entwurf: (c) => ({ abteilungId: txt(c.abteilungId), art: txt(c.art) || "tag", datum: txt(c.datum), fokus: txt(c.fokus) }),
    ausfuehren: async (e) => { if (!e.abteilungId) throw new Error("Abteilung fehlt"); const i = ichPflicht();
      const r = await dokumentationRepository.erstellen({ abteilungId: e.abteilungId, art: e.art, datum: e.datum || null, fokus: e.fokus, drole: i.drole, akteur: i.name });
      return { nr: txt(r && r.archiv && (r.archiv.nummer || r.archiv.id)) }; },
    deckel: 3, deckelGrund: UNWIDERRUF,
  },
  "pj.anschlaege.aushangVeroeffentlichen.aushangVeroeffentlichen": { entwurf: () => ({}), deckel: 2, deckelGrund: ICH_GRUENDE.EMPFAENGER },
});

/** Les gestes V9c d'un domaine, bâtis sur les siens (id, Ablauf, pas, texte). */
export function ichTuerGesten(basis) {
  const da = new Set(basis.map((g) => g.id));
  return Object.entries(ICH_TUER).filter(([id]) => da.has(id)).map(([id, s]) => { const b = basis.find((g) => g.id === id);
    return Object.freeze({ id, ablauf: b.ablauf, schritt: b.schritt, text: b.text, ...s }); });
}
