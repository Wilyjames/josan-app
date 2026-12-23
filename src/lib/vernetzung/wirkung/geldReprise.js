// ============================================================
//  VERNETZUNG V6.reprise · geld (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Statistik et Smart : l'argent n'est plus une raison de plafond ; le niveau réglé du Regler garde sa valeur d'aujourd'hui.
//  ≤ 4 (porte inverse) : Kostenmodell setzen ↔ zurücksetzen, Kosten zuordnen ↔ Zuordnung zurücksetzen, eigene Kosten
//  löschen ↔ wiederherstellen, Leistungszeitraum setzen ↔ zurücksetzen, Wirtschafts-Regel (relue avant), Befund Aufgabe
//  verknüpfen ↔ trennen et abschließen ↔ wieder öffnen, Dossier aufschieben / entscheiden / Lösung bestätigen ↔ wieder öffnen.
//  ≤ 3 : Zurücksetzen, Status, Wirkung, Befund zurücknehmen, Wörterbuch annehmen, Dossier wieder öffnen.
//  2 : la porte prend un objet entier de la vue (Kosten, Datev, Entscheidung, Befund, Fakt).
//  1, raison nommée : KI-Schalter et Relais (commandes du Zwilling, cf. netz), réponse à une question posée à un humain,
//  Audit-Probe (fait vor Ort), Momentaufnahme et alarmes (calculées par l'écran ouvert).
//  Chargé seulement par geld.js (clé vernetzung:wirkung_geld_1217) : clé AUS → rien de neuf.
// ============================================================
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { befundRepository } from "../../../modules/statistik/befunde.js";
import { entscheidungRepository, wirtschaftRegelnRepository } from "../../../modules/statistik/entscheidungen.js";
import { dossierRepository } from "../../../modules/smart/dossierRepository.js";
import { woerterbuchRepository } from "../../../modules/smart/woerterbuchRepository.js";
import { grundVon, wer } from "../wer.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";
const rolle = (c) => txt(c.drole || c.rolle) || null;

export const GELD_GRUENDE = Object.freeze({
  OBJEKT: "Die Porte nimmt ein ganzes Objekt der Ansicht (Kosten, Datev, Entscheidung, Befund, Fakt): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor",
  REGLER: "Steuert den Zwilling selbst (KI-Schalter, Relais des Assistenten): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr",
  FRAGE: "Die Frage ist an einen Menschen gestellt: seine Antwort gibt nur er",
  VOR_ORT: "Eine Audit-Probe ist ein Fakt vor Ort: nur wer sie genommen hat, legt sie ab",
  ANSICHT: "Rechnet das offene Cockpit selbst (Momentaufnahme, Alarme): kein Schreibweg außerhalb",
});
const G = GELD_GRUENDE;
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const drei = (entwurf, ausfuehren) => ({ entwurf, deckel: 3, deckelGrund: UNWIDERRUF, ausfuehren });
const paar = (entwurf, ausfuehren, rueckgaengig) => ({ entwurf, ausfuehren, rueckgaengig });

const KOSTENMODELL = paar((c) => ({ kategorie: txt(c.kategorie), wirkung: txt(c.wirkung), monat: txt(c.monat), drole: rolle(c) }),
  async (e, ctx) => { await statistikRepository.kostenmodellSetzen({ kategorie: e.kategorie, wirkung: e.wirkung, akteur: wer(ctx), drole: e.drole, monat: e.monat }); return { kategorie: e.kategorie }; },
  async (e, ctx) => { await statistikRepository.kostenmodellZuruecksetzen({ kategorie: e.kategorie, akteur: wer(ctx), drole: e.drole, monat: e.monat, grund: RUECK }); });
const ZUORDNEN = paar((c) => ({ kostenId: txt(c.kostenId), status: txt(c.status) || "zugeordnet", baustelle: txt(c.baustelle), datum: txt(c.datum), kategorie: txt(c.kategorie) || null, drole: rolle(c) }),
  async (e, ctx) => { await statistikRepository.zuordnungSetzen({ kostenId: e.kostenId, status: e.status, baustelle: e.baustelle, akteur: wer(ctx), drole: e.drole, datum: e.datum, kategorie: e.kategorie }); return { kostenId: e.kostenId }; },
  async (e, ctx) => { await statistikRepository.zuordnungenZuruecksetzen({ kostenIds: [e.kostenId], akteur: wer(ctx), drole: e.drole, grund: RUECK }); });
const ZURUECKSETZEN = drei((c) => ({ kostenIds: txt(c.kostenIds), drole: rolle(c) }),
  async (e, ctx) => { const ids = e.kostenIds.split(",").map((x) => x.trim()).filter(Boolean); if (!ids.length) throw new Error("Keine Kosten"); await statistikRepository.zuordnungenZuruecksetzen({ kostenIds: ids, akteur: wer(ctx), drole: e.drole, grund: grundVon(ctx) }); return { n: ids.length }; });
const ZEITRAUM = paar((c) => ({ nr: txt(c.nr), von: txt(c.von), bis: txt(c.bis), drole: rolle(c) }),
  async (e, ctx) => { await statistikRepository.rechnungZeitraumSetzen({ nr: e.nr, von: e.von, bis: e.bis, akteur: wer(ctx), drole: e.drole, grund: grundVon(ctx) }); return { nr: e.nr }; },
  async (e, ctx) => { await statistikRepository.rechnungZeitraumZuruecksetzen({ nr: e.nr, akteur: wer(ctx), drole: e.drole, grund: RUECK }); });
/** Dossiers und Wörterbuch werfen nicht, sie antworten `{ refus }` : ein Nein ist nie „erledigt" (A2, 23.12 ; wie lnReprise). */
function pruefen(r) { if (r && r.refus) throw new Error(r.refus.text || r.refus.code || "refus"); return r; }
const DOSSIER_ZURUECK = async (e, ctx) => { pruefen(await dossierRepository.wiederOeffnen({ id: e.id, grund: RUECK, wer: wer(ctx), rolle: e.rolle })); };
const WB_ANNEHMEN = drei((c) => ({ id: txt(c.id), rolle: rolle(c) }), async (e, ctx) => { pruefen(await woerterbuchRepository.annehmen({ id: e.id, wer: wer(ctx), rolle: e.rolle })); return { id: e.id }; });

export const GELD_REPRISE = Object.freeze({
  // ---------- Statistik ----------
  "gd.statistik.kostenZuordnung.kostenmodellSetzen": KOSTENMODELL,
  "gd.statistik.kostenmodell.kostenmodellSetzen": KOSTENMODELL,
  "gd.statistik.kostenZuordnung.kostenZuordnen": ZUORDNEN,
  "gd.statistik.kostenZuordnung.befehle.kostenZuordnen": ZUORDNEN,
  "gd.statistik.kostenZuordnung.zuordnungenZuruecksetzen": ZURUECKSETZEN,
  "gd.statistik.zuordnungenZuruecksetzen.zuordnungenZuruecksetzen": ZURUECKSETZEN,
  "gd.statistik.eigeneKosten.eigeneKostenSpeichern": nur(G.OBJEKT, 2),
  "gd.statistik.eigeneKosten.eigeneKostenLoeschen": paar((c) => ({ id: txt(c.id), drole: rolle(c) }),
    async (e, ctx) => { await statistikRepository.eigeneKostenLoeschen(e.id, wer(ctx), { drole: e.drole, grund: grundVon(ctx) }); return { id: e.id }; },
    async (e, ctx) => { await statistikRepository.eigeneKostenWiederherstellen({ id: e.id, akteur: wer(ctx), drole: e.drole, grund: RUECK }); }),
  "gd.statistik.leistungszeitraum.rechnungZeitraumUebernehmen": ZEITRAUM,
  "gd.statistik.leistungszeitraum.rechnungZeitraumSetzen": ZEITRAUM,
  "gd.statistik.leistungszeitraum.rechnungZeitraumZuruecksetzen": drei((c) => ({ nr: txt(c.nr), drole: rolle(c) }),
    async (e, ctx) => { await statistikRepository.rechnungZeitraumZuruecksetzen({ nr: e.nr, akteur: wer(ctx), drole: e.drole, grund: grundVon(ctx) }); return { nr: e.nr }; }),
  "gd.statistik.datevEinstellungen.datevEinstellungenSetzen": nur(G.OBJEKT, 2),
  "gd.statistik.wirtschaftsAlarme.wirtschaftRegelnSetzen": paar((c) => ({ feld: txt(c.feld), wert: c.wert == null ? "" : String(c.wert) }),
    async (e, ctx) => {
      if (!e.feld) throw new Error("Feld fehlt");
      const vorher = (await wirtschaftRegelnRepository.lesen()) || {};
      const alt = Object.prototype.hasOwnProperty.call(vorher, e.feld) ? vorher[e.feld] : null;
      const n = Number(e.wert); await wirtschaftRegelnRepository.setzen({ [e.feld]: Number.isFinite(n) && e.wert !== "" ? n : e.wert }, wer(ctx));
      return { feld: e.feld, vorher: alt }; },
    async (e, ctx, ergebnis = {}) => { if (ergebnis.feld && ergebnis.vorher != null) await wirtschaftRegelnRepository.setzen({ [ergebnis.feld]: ergebnis.vorher }, wer(ctx)); }),
  "gd.statistik.wirtschaftsAlarme.wirtschaftsAlarmeMelden": nur(G.ANSICHT),
  "gd.statistik.entscheidungVorschlag.entscheidungVorschlagen": nur(G.OBJEKT, 2),
  "gd.statistik.entscheidungVorschlag.entscheidungKorrigieren": nur(G.OBJEKT, 2),
  "gd.statistik.entscheidungUmsetzen.entscheidungStatusSetzen": drei((c) => ({ id: txt(c.id), status: txt(c.status) }),
    async (e, ctx) => { await entscheidungRepository.statusSetzen(e.id, e.status, wer(ctx), grundVon(ctx)); return { id: e.id, status: e.status }; }),
  "gd.statistik.entscheidungUmsetzen.entscheidungUmsetzen": drei((c) => ({ id: txt(c.id), status: txt(c.status) }),
    async (e, ctx) => { await entscheidungRepository.statusSetzen(e.id, e.status, wer(ctx), grundVon(ctx)); return { id: e.id, status: e.status }; }),
  "gd.statistik.entscheidungUmsetzen.entscheidungWirkungErfassen": drei((c) => ({ id: txt(c.id), erreicht: c.erreicht === true }),
    async (e, ctx) => { await entscheidungRepository.wirkungErfassen(e.id, e.erreicht, wer(ctx), grundVon(ctx)); return { id: e.id }; }),
  "gd.statistik.befund.befundAnlegen": nur(G.OBJEKT, 2),
  "gd.statistik.befund.befundAufgabeVerknuepfen": paar((c) => ({ id: txt(c.id) }),
    async (e, ctx) => { await befundRepository.aufgabeVerknuepfen({ id: e.id, akteur: wer(ctx) }); return { id: e.id }; },
    async (e, ctx) => { await befundRepository.aufgabeTrennen({ id: e.id, grund: RUECK, akteur: wer(ctx) }); }),
  "gd.statistik.befund.befundAbschliessen": paar((c) => ({ id: txt(c.id), nachherWert: txt(c.nachherWert) }),
    async (e, ctx) => { await befundRepository.befundAbschliessen({ id: e.id, nachherWert: e.nachherWert === "" ? null : Number(e.nachherWert), grund: grundVon(ctx), akteur: wer(ctx) }); return { id: e.id }; },
    async (e, ctx) => { await befundRepository.befundWiedereroeffnen({ id: e.id, grund: RUECK, akteur: wer(ctx) }); }),
  "gd.statistik.befund.befundZuruecknehmen": drei((c) => ({ id: txt(c.id) }), async (e, ctx) => { await befundRepository.befundZuruecknehmen({ id: e.id, grund: grundVon(ctx), akteur: wer(ctx) }); return { id: e.id }; }),
  // ---------- Smart ----------
  "gd.smart.dossierFall.dossierAnlegen": nur(G.OBJEKT, 2),
  "gd.smart.dossierFall.app.dossierAnlegen": nur(G.OBJEKT, 2),
  "gd.smart.dossierFall.dossierAufschieben": paar((c) => ({ id: txt(c.id), bis: txt(c.bis), rolle: rolle(c) }),
    async (e, ctx) => { pruefen(await dossierRepository.aufschieben({ id: e.id, bis: e.bis, grund: grundVon(ctx), wer: wer(ctx), rolle: e.rolle })); return { id: e.id }; }, DOSSIER_ZURUECK),
  ...Object.fromEntries(["dossierEntscheiden", "app.dossierEntscheiden"].map((k) => [`gd.smart.dossierFall.${k}`, paar((c) => ({ id: txt(c.id), text: txt(c.text), rolle: rolle(c) }),
    async (e, ctx) => { if (!e.text) throw new Error("Text der Entscheidung fehlt"); pruefen(await dossierRepository.entscheiden({ id: e.id, text: e.text, erledigen: true, wer: wer(ctx), rolle: e.rolle })); return { id: e.id }; }, DOSSIER_ZURUECK)])),
  "gd.smart.dossierFall.dossierLoesungBestaetigen": paar((c) => ({ id: txt(c.id), rolle: rolle(c) }),
    async (e, ctx) => { pruefen(await dossierRepository.loesungBestaetigen({ id: e.id, wer: wer(ctx), rolle: e.rolle })); return { id: e.id }; }, DOSSIER_ZURUECK),
  "gd.smart.dossierFall.dossierWiederOeffnen": drei((c) => ({ id: txt(c.id), rolle: rolle(c) }),
    async (e, ctx) => { pruefen(await dossierRepository.wiederOeffnen({ id: e.id, grund: grundVon(ctx), wer: wer(ctx), rolle: e.rolle })); return { id: e.id }; }),
  "gd.smart.bilanzWochenbild.bilanzWochenbild": nur(G.ANSICHT),
  "gd.smart.kiSchalter.kiSetzen": nur(G.REGLER),
  "gd.smart.relaisFrage.relaisStellen": nur(G.REGLER),
  "gd.smart.relaisAntwort.relaisBeantworten": nur(G.FRAGE),
  "gd.smart.radarAblage.radarAblegen": nur(G.VOR_ORT),
  "gd.smart.woerterbuch.woerterbuchAnnehmen": WB_ANNEHMEN,
  "gd.smart.woerterbuch.app.woerterbuchAnnehmen": WB_ANNEHMEN,
});
