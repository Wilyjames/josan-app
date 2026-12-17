// ============================================================
//  VERNETZUNG V6.verw.3b (17.12.2026, B5) — DOMAINE verw : LA VERWALTUNG, URLAUB, SCHULUNG, KOSTEN, MEDIZINISCH, PSA
//  (9 Abläufe, 35 pas). Même clé que V6.verw.1 (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  Ce lot touche de l'argent (Kosten, Schulung), des congés (Urlaubskonto) et la santé (Art. 9) : tout cela reste au geste
//  humain. Les automatismes déjà en place (passage d'année, Verfall du 01.04, abbuchen/stornieren d'un congé accordé,
//  Einsatz-Freigabe) ne reçoivent rien de plus : le Zwilling ne les rejoue pas.
//  Déclencheurs :
//    psaBestand.psaBestellungSpeichern  article sous son Mindestbestand, aucune commande « offen »/« bestellt » de l'article
//                                       → commande « offen » de la quantité qui manque (sans montant ni fournisseur : une
//                                       commande ouverte n'est pas encore passée). Rückgängig : psaBestellungLoeschen. ≤ 4
//    psaAusgabe.psaBestandZurueckbuchen remise stornée avec article dont la sortie de stock n'est pas revenue (zurueckOffen)
//                                       → retour au stock (tamponné, une fois). Aucun retour : ≤ 3. Seulement avec la clé
//                                       psa:ausgabe_storno_bestand_1201 (la porte refuse sinon ; le déclencheur ne lit rien)
//  Un brouillon porte des ids et des quantités, jamais un nom.
// ============================================================
import { verwaltungRepository as vw } from "../../../modules/verwaltung/repository.js";
import { psaUnterMindest } from "../../../modules/verwaltung/logic.js";
import { ausgabenLesen } from "../../../modules/verwaltung/psaAusgabe.js";
import { psaStornoAn, zurueckOffen } from "../../../modules/verwaltung/psaAusgabeBestand.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
const lesen = (cache) => einmal(cache, "verwaltung", () => vw.uebersicht());
const OFFEN = new Set(["offen", "bestellt"]);

const A = (x) => `D4.verwaltung.${x}`;
const MOTIF = "Braucht einen Grund von einem Menschen";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const GELD = "Ein Betrag wird nur von einem Menschen erfasst";
const ART9 = "Gesundheitsdaten (Art. 9 DSGVO): nur von Hand";
const URLAUB = "Das Urlaubskonto ändert nur ein Mensch (Grundlage ist das Protokoll)";
const VEREINBARUNG = "Eine schriftliche Vereinbarung kennt nur ein Mensch";
const PHYSISCH = "Eine Übergabe oder Lieferung stellt nur ein Mensch vor Ort fest";
const nur = (ablauf, schritt, text, grund) => ({ id: `vw.${ablauf}.${schritt}`, ablauf: A(ablauf), schritt: `verwaltung.${schritt}`, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });

const BESTELLEN = { id: "vw.psaBestand.psaBestellungSpeichern", ablauf: A("psaBestand"), schritt: "verwaltung.psaBestellungSpeichern", text: "PSA unter Mindestbestand nachbestellen (Bestellung „offen“)",
  entwurf: (c) => ({ artikel: c.artikel, menge: c.menge, bestand: c.bestand, mindest: c.mindest, ruf: c.ruf }),
  ausfuehren: async (e) => { const b = await vw.psaBestellungSpeichern({ artikelId: e.artikel, menge: Number(e.menge), status: "offen", clientRequestId: e.ruf,
    notiz: `Unter Mindestbestand (${e.bestand} von ${e.mindest}) — Vorschlag des Zwillings` }); if (!b || !b.id) throw new Error("bestellung_fehlt"); return { bestellung: b.id }; },
  rueckgaengig: async (e, ctx, erg) => { const id = erg && erg.bestellung; if (!id) throw new Error("bestellung_unbekannt");
    const S = await vw.uebersicht(); const b = liste(S && S.psaBestellungen).find((x) => x && x.id === id);
    if (!b || b.status !== "offen") throw new Error("bestellung_nicht_mehr_offen");   // bestellt/geliefert : un humain l'a reprise
    await vw.psaBestellungLoeschen(id, { grund: "Rückgängig: vom Zwilling angelegte Bestellung zurückgenommen" }); } };
const ZURUECK = { id: "vw.psaAusgabe.psaBestandZurueckbuchen", ablauf: A("psaAusgabe"), schritt: "verwaltung.psaBestandZurueckbuchen", text: "Bestand einer stornierten PSA-Ausgabe zurückbuchen",
  entwurf: (c) => ({ ausgabe: c.ausgabe, artikel: c.artikel }),
  ausfuehren: async (e) => { const r = await vw.psaArtikelAusgabeBuchen({ ausgabeId: e.ausgabe, artikelId: e.artikel, richtung: "zurueck" }); return { stand: txt(r && r.stand) || null }; } };

export const VERW_VERWALTUNG_KONTEN_GESTEN = Object.freeze([
  // schulung (4)
  nur("schulung", "schulungSpeichern", "Schulung anlegen", "Kosten und eine Sperrzeit in der Planung: nur von Hand"),
  nur("schulung", "schulungBezahlt", "Schulung als bezahlt markieren", "Eine Zahlung bestätigt nur ein Mensch"),
  nur("schulung", "schulungLoeschen", "Schulung entfernen", MOTIF),
  nur("schulung", "schulungWiederherstellen", "Schulung wiederherstellen", MOTIF),
  // urlaubKonto (7)
  nur("urlaubKonto", "urlaubJahrUebernehmen", "Urlaubsjahr übernehmen", SELBST),
  nur("urlaubKonto", "urlaubSpeichern", "Urlaubskonto korrigieren", URLAUB),
  nur("urlaubKonto", "urlaubVorlageSetzen", "Urlaubsvorlage hinterlegen", "Die Vorlage ist eine Datei von einem Menschen"),
  nur("urlaubKonto", "urlaubVorlageEntfernen", "Urlaubsvorlage entfernen", MOTIF),
  nur("urlaubKonto", "uebertragVerfallBuchen", "Verfall des Resturlaubs dokumentieren", SELBST),
  nur("urlaubKonto", "uebertragVerfallAufheben", "Verfall des Übertrags aufheben", VEREINBARUNG),
  nur("urlaubKonto", "urlaubEinheitUmstellen", "Urlaubskonten auf Personentage umstellen", "Ändert alle Urlaubskonten: nur von Hand"),
  // uebertragVerfall (2)
  nur("uebertragVerfall", "uebertragVerfallBuchen", "Verfall des Resturlaubs dokumentieren", SELBST),
  nur("uebertragVerfall", "uebertragVerfallAufheben", "Verfall des Übertrags aufheben", VEREINBARUNG),
  // urlaubAntragWirkung (3)
  nur("urlaubAntragWirkung", "urlaubVerbuchen", "Genehmigten Urlaub abbuchen", SELBST),
  nur("urlaubAntragWirkung", "einsatzFreigabeAnfordern", "Einsatz-Freigabe anfordern", SELBST),
  nur("urlaubAntragWirkung", "urlaubStornieren", "Urlaub stornieren und Tage zurückbuchen", SELBST),
  // kosten (4)
  nur("kosten", "kostenSpeichern", "Kostenposition erfassen", GELD),
  nur("kosten", "verpflegungSpeichern", "Verpflegung erfassen", GELD),
  nur("kosten", "kostenLoeschen", "Kostenposition entfernen", MOTIF),
  nur("kosten", "kostenWiederherstellen", "Kostenposition wiederherstellen", MOTIF),
  // medizinisch (3)
  nur("medizinisch", "medDokumentSpeichern", "Medizinisches Dokument erfassen", ART9),
  nur("medizinisch", "medizinischOeffnen", "Medizinisches Dokument öffnen", ART9),
  nur("medizinisch", "medDokumentLoeschen", "Medizinisches Dokument entfernen", ART9),
  // psaBestand (8)
  nur("psaBestand", "psaArtikelSpeichern", "PSA-Artikel und Bestand pflegen", "Den Bestand zählt nur ein Mensch"),
  BESTELLEN,
  nur("psaBestand", "psaBestellungLiefern", "PSA-Lieferung buchen", PHYSISCH),
  nur("psaBestand", "psaLieferungStornieren", "PSA-Lieferung stornieren", MOTIF),
  nur("psaBestand", "psaBestellungLoeschen", "PSA-Bestellung entfernen", MOTIF),
  nur("psaBestand", "psaBestellungWiederherstellen", "PSA-Bestellung wiederherstellen", MOTIF),
  nur("psaBestand", "psaArtikelLoeschen", "PSA-Artikel entfernen", MOTIF),
  nur("psaBestand", "psaArtikelWiederherstellen", "PSA-Artikel wiederherstellen", MOTIF),
  // psaAusgabe (3)
  nur("psaAusgabe", "psaAusgabeAnlegen", "PSA-Ausgabe erfassen", PHYSISCH),
  nur("psaAusgabe", "psaAusgabeStornieren", "PSA-Ausgabe stornieren", MOTIF),
  ZURUECK,
  // psaAusgabeUnterschrift (1)
  nur("psaAusgabeUnterschrift", "psaAusgabeUnterschreiben", "PSA-Ausgabe unterschreiben", "Eine Unterschrift wird nie vertreten"),
]);

export const VERW_VERWALTUNG_KONTEN_AUSLOESER = Object.freeze([
  { id: "vw.psaBestand.psaBestellungSpeichern", geste: "vw.psaBestand.psaBestellungSpeichern", async finden(cache) {
    const S = await lesen(cache); if (!S) return [];
    const bestellungen = liste(S.psaBestellungen);
    const out = [];
    for (const a of psaUnterMindest(liste(S.psaArtikel))) {
      const id = txt(a && a.id); if (!id) continue;
      const eigene = bestellungen.filter((b) => b && b.artikelId === id);
      if (eigene.some((b) => OFFEN.has(b.status))) continue;
      const bestand = +a.bestand || 0; const mindest = +a.mindest;
      const schluessel = `vw.psaBestellung:${id}:${eigene.length}`;
      out.push({ schluessel, ctx: { artikel: id, menge: String(mindest - bestand), bestand: String(bestand), mindest: String(mindest), ruf: `zwilling:${schluessel}` } });
    }
    return out;
  } },
  { id: "vw.psaAusgabe.psaBestandZurueckbuchen", geste: "vw.psaAusgabe.psaBestandZurueckbuchen", async finden(cache) {
    if (!psaStornoAn()) return [];
    const S = await lesen(cache); if (!S) return [];
    const zeilen = await einmal(cache, "psa:ausgaben", () => ausgabenLesen());
    if (!Array.isArray(zeilen)) return [];
    return zeilen.filter((z) => z && txt(z.id) && z.storniert_am && txt(z.artikel_ref) && zurueckOffen(liste(S.psaArtikel), txt(z.id), txt(z.artikel_ref)))
      .map((z) => ({ schluessel: `vw.psaZurueck:${txt(z.id)}`, ctx: { ausgabe: txt(z.id), artikel: txt(z.artikel_ref) } }));
  } },
]);
