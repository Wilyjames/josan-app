// ============================================================
//  VERNETZUNG V6.reprise · res (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Fahrgemeinschaft, Fuhrpark, Kraftstoff, Material, Unterkunft : chaque pas dont la porte prend des VALEURS SIMPLES (id,
//  statut, motif, montant) reçoit son exécuteur — ≤ 4 quand la porte inverse existe (einsteigen ↔ aussteigen, löschen ↔
//  wiederherstellen, geklärt ↔ wieder öffnen, Beleg prüfen ↔ Prüfung wieder öffnen, Miete archivieren ↔ wiederherstellen,
//  Aufrechnung an ↔ aus, Abzug vorschlagen ↔ zurückziehen, Zuordnung beenden ↔ wieder öffnen), sinon ≤ 3 avec Ja.
//  L'argent n'est plus une raison de plafond : le niveau réglé du Regler garde sa valeur d'aujourd'hui.
//  Restent plafonnés, raison technique ou légale :
//    - la porte prend un OBJET ENTIER de la vue (Fahrzeug, Vertrag, Formular, Vorschlag) : un brouillon (flach) ne porte que
//      des valeurs simples → 2, le Zwilling propose ;
//    - fait constaté sur place (Schaden, Panne, Ausgabe, Verbrauch, Rückgabe, Schlüssel, Führerschein, TÜV) ou fait du compte
//      (Zahlung, Kaution, Rückzahlung eingegangen) → 1 ;
//    - Datei (Beleg, Fahrzeugdokument), Schlüssel d'une API (Geheimnis), Dialog de la vue, Demodaten sans Vorführtermin → 1.
//  Chargé seulement par res.js (clé vernetzung:wirkung_res_1217) : clé AUS → rien de neuf.
// ============================================================
import { grundVon, rolleVon, wer } from "../wer.js";
import { fahrgemeinschaftRepository, fgVorschlagRepository, fahrgemeinschaftenRepository, fgRegelnRepository, fgProblemRepository } from "../../../modules/fahrgemeinschaft/repository.js";
import { vorschlagKorb, vorschlagKorbAn } from "../../../modules/fahrgemeinschaft/vorschlagKorb1224.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { papierkorbAn as ukKorbAn, unterkunftPapierkorb } from "../../../modules/unterkunft/papierkorb1224.js"; import { fuhrparkPapierkorb, papierkorbAn } from "../../../modules/fuhrpark/papierkorb1224.js"; import { materialPapierkorb, papierkorbAn as materialKorbAn } from "../../../modules/material/papierkorb1224.js";
import { fuhrparkAbzugTuer } from "../../../modules/fuhrpark/abzugTuer.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { lexofficeAbgleichen, lexofficeFreigeben, lexofficeErneutFreigeben } from "../../../modules/kraftstoff/lexofficeStatus.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { baustellenQrRepository } from "../../../modules/material/baustellenQr.js";
import { unterkunftRepository, unterkunftZuordnungRepository, unterkunftVertragRepository, unterkunftZahlungRepository, unterkunftRegelnRepository,
  unterkunftEntscheidungRepository, unterkunftEntscheidungRegelnRepository, unterkunftProblemUebernehmen, unterkunftProblemErledigen } from "../../../modules/unterkunft/repository.js";
import { materialRueckweg } from "../../../modules/material/rueckweg1225.js"; import { fuhrparkRueckweg, anfrageStand } from "../../../modules/fuhrpark/anfrageZurueck1225.js";
import { problemRueckweg, problemStand } from "../../../modules/unterkunft/problemZurueck1225.js"; import { ukProblemeListe } from "../../../modules/unterkunft/problemFall.js"; import { aufenthaltRepository, aufenthaltKuenftig } from "../../../modules/unterkunft/aufenthaltEntfernen.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (v) => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const GRUND = "Vorschlag des Zwillings";
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";
const r0 = (c) => txt(c.rolle) || null;

export const RES_GRUENDE = Object.freeze({
  OBJEKT: "Die Porte nimmt ein ganzes Objekt der Ansicht (Fahrzeug, Vertrag, Formular, Vorschlag): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor",
  VOR_ORT: "Ein Fakt vor Ort (Schaden, Panne, Ausgabe, Verbrauch, Rückgabe, Schlüssel, Führerschein, TÜV): nur wer dort war, stellt ihn fest",
  KONTO: "Ob Geld eingegangen oder gezahlt ist, ist ein Fakt des Kontos: nur wer es sieht, trägt es ein",
  DATEI: "Die Datei (Beleg, Dokument) wählt ein Mensch auf seinem Gerät",
  GEHEIMNIS: "Einen Schlüssel (Geheimnis) einer Schnittstelle darf der Zwilling weder kennen noch setzen",
  DIALOG: "Braucht den Dialog und die Repositories der offenen Ansicht: kein Schreibweg außerhalb",
  DEMO: "Kein Vorführtermin ist gespeichert: Demodaten legt der Zwilling nicht ungefragt an",
  INHALT: "Den Inhalt kennt nur ein Mensch: der Zwilling legt einen Entwurf vor",
  LEERT_ALLES: "Leert alle Bewegungen und Rückgaben: nur von Hand, mit Grund und dem Wort ZURÜCKSETZEN",
});
const G = RES_GRUENDE;
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const drei = (entwurf, ausfuehren) => ({ entwurf, deckel: 3, deckelGrund: UNWIDERRUF, ausfuehren });
/**
 * JUMEAU-3 (24.12.2026) — supprimer au Fuhrpark a son retour dès que la corbeille est allumée (fuhrpark:papierkorb_1224) : 4 ; sans elle
 * la suppression reste sans retour : 3, avec Ja. `ausfuehren` rend le rangement lu à l'instant : « Rückgängig » ne ressort que ce que CE pas a rangé.
 */
const mitKorb = (art, loeschen) => ({ entwurf: (c) => ({ id: txt(c.id), rolle: r0(c) }), deckelFuer: () => (papierkorbAn() ? 4 : 3), deckelFuerGrund: UNWIDERRUF,
  ausfuehren: async (e, ctx) => { await loeschen(e, ctx);
    const satz = papierkorbAn() ? (await fuhrparkPapierkorb.papierkorb()).find((x) => x.id === e.id && x.art === art) : null;
    return { id: e.id, ...(satz ? { geloeschtAm: satz.geloeschtAm } : {}) }; },
  rueckgaengig: async (e, ctx, erg) => {
    const satz = erg && erg.geloeschtAm ? (await fuhrparkPapierkorb.papierkorb()).find((x) => x.id === e.id && x.art === art) : null;
    if (!satz || satz.geloeschtAm !== erg.geloeschtAm) throw new Error("Nicht mehr im Papierkorb: nichts zurückgenommen.");
    await fuhrparkPapierkorb.wiederherstellen({ id: e.id, art, grund: RUECK, akteur: wer(ctx), rolle: e.rolle }); } });
/** JUMEAU-3 (24.12.2026) — le même au Material (material:papierkorb_1224) : l'article avec ses mouvements, ou le journal entier. */
/** 25.12. (ZWILLING-SMART-3) : das Ende einer Übergabe rief diese Geste als Folge, ohne Angabe, auf Stufe 4 : 24 Stunden später wären ALLE Bewegungen weg gewesen. Der Schirm verlangt dafür den Grund und das Wort « ZURÜCKSETZEN » : nur von Hand. */
const matKorb = (art, entwurf, loeschen) => ({ entwurf, deckelFuer: () => (materialKorbAn() ? 4 : 3), deckelFuerGrund: UNWIDERRUF,
  ausfuehren: async (e, ctx) => { const alt = materialKorbAn() ? (await materialPapierkorb.papierkorb()).map((x) => x.id + x.geloeschtAm) : [], r = await loeschen(e, ctx);
    const satz = materialKorbAn() ? (await materialPapierkorb.papierkorb()).find((x) => x.art === art && !alt.includes(x.id + x.geloeschtAm) && (!e.id || x.id === e.id)) : null;
    return { ...r, ...(satz ? { korbId: satz.id, geloeschtAm: satz.geloeschtAm } : {}) }; },
  rueckgaengig: async (e, ctx, erg) => { if (!erg || !erg.korbId) throw new Error("Nicht mehr im Papierkorb: nichts zurückgenommen.");
    await materialPapierkorb.wiederherstellen({ id: erg.korbId, geloeschtAm: erg.geloeschtAm, grund: RUECK, akteur: wer(ctx) }); } });
/** Un champ d'un patch (aendern(id, patch)) : { id, feld, wert } → { [feld]: wert } ; jamais un champ vide. */
const feld = (c) => ({ id: txt(c.id), feld: txt(c.feld), wert: c.wert == null ? "" : String(c.wert) });
const patch = (e) => { if (!e.feld) throw new Error("Feld fehlt"); return { [e.feld]: e.wert }; };
const paar = (entwurf, hin, zurueck) => ({ entwurf, ausfuehren: hin, rueckgaengig: zurueck });
/**
 * JUMEAU-3 (24.12.2026, famille B du relevé des plafonds ; répartition de COORD) — UN CHAMP CHANGÉ, AVEC SON RETOUR.
 * La valeur d'avant est lue juste avant d'écrire et gardée dans le résultat de l'ordre ; « Rückgängig » la remet telle quelle (même type),
 * par la même porte. Avec ce retour le geste n'a plus de plafond écrit : il monte à ce que le code permet (4). Le niveau RÉGLÉ ne change pas.
 * Quand la valeur d'avant n'est pas une valeur simple (champ absent, objet) : « Rückgängig » le dit et n'écrit rien.
 * `vorher(e)` → l'objet d'avant (ou null) ; `schreiben(e, patch, ctx)` → l'écriture par la porte existante.
 */
const EINFACH = (v) => v === null || ["string", "number", "boolean"].includes(typeof v);
export const OHNE_VORWERT = "Der Wert von vorher ist nicht bekannt: nichts zurückgenommen.";
const feldMitRueck = (vorher, schreiben) => ({ entwurf: feld,
  ausfuehren: async (e, ctx) => {
    const p = patch(e), alt = await vorher(e), da = !!alt && Object.prototype.hasOwnProperty.call(alt, e.feld) && EINFACH(alt[e.feld]);
    await schreiben(e, p, ctx);
    return { id: e.id, feld: e.feld, vorherDa: da, ...(da ? { vorher: alt[e.feld] } : {}) };
  },
  rueckgaengig: async (e, ctx, erg) => {
    if (!erg || erg.vorherDa !== true || erg.feld !== e.feld) throw new Error(OHNE_VORWERT);
    await schreiben(e, { [e.feld]: erg.vorher }, ctx);
  } });
const ausListe = (repo) => async (e) => (await repo.liste()).find((x) => x && txt(x.id) === e.id) || null;
/** Lot 2 (24.12.2026) — DES PORTES QUI SONT LEUR PROPRE RETOUR. L'état d'avant est lu par le lecteur du module juste avant d'écrire. */
export const OHNE_STAND = "Vorher war nichts eingestellt (Standard der Firma): die Porte kann keinen Wert wegnehmen — nichts zurückgenommen.";
const nurMit = (erg, ...felder) => { if (!erg || felder.some((f) => !(f in erg))) throw new Error(OHNE_VORWERT); return erg; };
/** Une règle du Kraftstoff (Schwelle, Weg-Toleranz) : `am` dit si elle a été réglée un jour ; jamais réglée → le retour le dit, rien n'est écrit. */
const kraftRegel = (name, am, speichern) => ({ entwurf: (c) => ({ [name]: txt(c[name]), rolle: r0(c) }),
  ausfuehren: async (e, ctx) => { const alt = await kraftstoffRepository.verbrauchRegeln(); await speichern({ [name]: zahl(e[name]), akteur: wer(ctx), rolle: e.rolle });
    return { [name]: e[name], gesetzt: !!(alt && alt[am]), ...(alt && alt[am] ? { vorher: alt[name] } : {}) }; },
  rueckgaengig: async (e, ctx, erg) => { nurMit(erg, "gesetzt"); if (!erg.gesetzt) throw new Error(OHNE_STAND); await speichern({ [name]: erg.vorher, akteur: wer(ctx), rolle: e.rolle }); } });
/**
 * JUMEAU-3 (25.12.2026), lot 3 — UN PAS QUI POSE UNE MARQUE DATÉE, AVEC SON RETOUR. `feldAm` : le champ de l'heure que la porte vient d'écrire ;
 * une heure plus vieille que ce pas = la porte n'a rien fait (déjà ainsi) : il n'y a rien à défaire, « Rückgängig » le dit.
 */
export const NICHT_VON_HIER = "Das war schon vorher so: nichts zurückgenommen.";
const nurId = (c) => ({ id: txt(c.id), rolle: r0(c) });
/** Ces portes jugent un rôle NOMMÉ ; sans lui elles refusaient toujours. À défaut : celui du compte qui exécute, la porte juge comme avant. */
const alsRolle = (e, ctx) => e.rolle || rolleVon(ctx) || null;
const mitMarke = (entwurf, vorher, feldAm, tun, zurueck) => ({ entwurf,
  ausfuehren: async (e, ctx) => { const stand = vorher ? await vorher(e) : null, ab = new Date().toISOString(), r = await tun(e, ctx), am = txt(r && r[feldAm]);
    return { id: e.id, ...(am >= ab && !(r && r.wiederholt) ? { am, ...(stand ? { stand } : {}) } : {}) }; },
  rueckgaengig: async (e, ctx, erg) => { if (!erg || !erg.am) throw new Error(NICHT_VON_HIER); await zurueck({ id: e.id, am: erg.am, stand: erg.stand || null, grund: RUECK, akteur: wer(ctx) }); } });
/** Un QR neuf là où il n'y en avait pas : son retour est « entziehen » ; sinon le code d'avant vaut de nouveau. */
const qrZurueck = (art) => async (e, ctx, erg) => { if (!erg || !erg.am) throw new Error(NICHT_VON_HIER);
  if (art === "ersetzt" && !erg.hatte) await baustellenQrRepository.baustellenQrEntziehen({ baustelle: e.baustelle, wer: wer(ctx), rolle: alsRolle(e, ctx) });
  else await materialRueckweg.baustellenQrZurueck({ baustelle: e.baustelle, am: erg.am, art, grund: RUECK, akteur: wer(ctx) }); };
const problemVorher = async (e) => { const p = (await ukProblemeListe()).find((x) => x && x.id === e.id); return p ? problemStand(p) : null; };
const entscheidungVon = async (id) => (await unterkunftEntscheidungRepository.liste()).find((x) => x && txt(x.id) === id) || null;
const schrittWie = async (e) => { const j = await entscheidungVon(e.id); if (!j || txt(j.schritt) !== e.schritt) throw new Error("Inzwischen geändert: nichts zurückgenommen."); };
const belegungVon = async (id, belegungId) => { const u = (await unterkunftRepository.liste()).find((x) => x && txt(x.id) === id); return (u && (u.belegungen || []).find((b) => b && txt(b.id) === belegungId)) || null; };
/** Le terme d'un séjour revient : vide avant → « Auszug zurücknehmen » (la porte qui rouvre, motif obligatoire) ; daté avant → la date d'avant. */
const bisZurueck = async (e, ctx, vorher) => (txt(vorher)
  ? unterkunftRepository.belegungAendern(e.id, e.belegungId, { bis: vorher }, wer(ctx))
  : unterkunftRepository.belegungWiederOeffnen(e.id, e.belegungId, RUECK, wer(ctx)));

export const RES_REPRISE = Object.freeze({
  // ================= Fahrgemeinschaft =================
  "rs.fahrgemeinschaft.ablauf.einstellungen.setzen": feldMitRueck(() => fgRegelnRepository.lesen(), (e, p, ctx) => fgRegelnRepository.setzen(p, wer(ctx))),
  "rs.fahrgemeinschaft.ablauf.fahrerAusfall.fahrgemeinschaft.fahrerAusgefallen": nur(G.VOR_ORT),
  "rs.fahrgemeinschaft.ablauf.fahrerAusfall.fahrgemeinschaft.fahrerZurueck": nur(G.VOR_ORT),
  "rs.fahrgemeinschaft.ablauf.fahrten.anlegen": nur(G.OBJEKT, 2),
  "rs.fahrgemeinschaft.ablauf.fahrten.einsteigen": paar((c) => ({ id: txt(c.id), maId: txt(c.maId), name: txt(c.name), rolle: r0(c) }),
    async (e, ctx) => { await fahrgemeinschaftRepository.einsteigen(e.id, { maId: e.maId, name: e.name, rolle: e.rolle }, wer(ctx)); return { id: e.id }; },
    async (e, ctx) => { await fahrgemeinschaftRepository.aussteigen(e.id, e.maId || e.name, wer(ctx), { rolle: e.rolle }); }),
  "rs.fahrgemeinschaft.ablauf.fahrten.aussteigen": paar((c) => ({ id: txt(c.id), maId: txt(c.maId), name: txt(c.name), rolle: r0(c) }),
    async (e, ctx) => { await fahrgemeinschaftRepository.aussteigen(e.id, e.maId || e.name, wer(ctx), { rolle: e.rolle }); return { id: e.id }; },
    async (e, ctx) => { await fahrgemeinschaftRepository.einsteigen(e.id, { maId: e.maId, name: e.name, rolle: e.rolle }, wer(ctx)); }),
  "rs.fahrgemeinschaft.ablauf.fahrten.fahrgemeinschaft.aendern": feldMitRueck(ausListe(fahrgemeinschaftRepository), (e, p, ctx) => fahrgemeinschaftRepository.aendern(e.id, p, wer(ctx))),
  "rs.fahrgemeinschaft.ablauf.fahrten.loeschen": paar((c) => ({ id: txt(c.id), rolle: r0(c) }),
    async (e, ctx) => { await fahrgemeinschaftRepository.loeschen(e.id, wer(ctx), grundVon(ctx), { rolle: e.rolle }); return { id: e.id }; },
    async (e, ctx) => { await fahrgemeinschaftRepository.wiederherstellen(e.id, wer(ctx), RUECK, { rolle: e.rolle }); }),
  "rs.fahrgemeinschaft.ablauf.fahrten.wiederherstellen": paar((c) => ({ id: txt(c.id), rolle: r0(c) }),
    async (e, ctx) => { await fahrgemeinschaftRepository.wiederherstellen(e.id, wer(ctx), grundVon(ctx), { rolle: e.rolle }); return { id: e.id }; },
    async (e, ctx) => { await fahrgemeinschaftRepository.loeschen(e.id, wer(ctx), RUECK, { rolle: e.rolle }); }),
  "rs.fahrgemeinschaft.ablauf.pflege.fahrgemeinschaften.aendern": feldMitRueck(ausListe(fahrgemeinschaftenRepository), (e, p, ctx) => fahrgemeinschaftenRepository.aendern(e.id, p, wer(ctx))),
  "rs.fahrgemeinschaft.ablauf.pflege.durchgefuehrtSetzen": nur(G.VOR_ORT),
  "rs.fahrgemeinschaft.ablauf.probleme.melden": nur(G.INHALT, 2),
  "rs.fahrgemeinschaft.ablauf.probleme.geklaert": paar((c) => ({ id: txt(c.id) }),
    async (e, ctx) => { await fgProblemRepository.geklaert(e.id, wer(ctx), grundVon(ctx)); return { id: e.id }; },
    async (e, ctx) => { await fgProblemRepository.wiederOeffnen(e.id, RUECK, wer(ctx)); }),
  "rs.fahrgemeinschaft.ablauf.probleme.wiederOeffnen": paar((c) => ({ id: txt(c.id) }),
    async (e, ctx) => { await fgProblemRepository.wiederOeffnen(e.id, grundVon(ctx), wer(ctx)); return { id: e.id }; },
    async (e, ctx) => { await fgProblemRepository.geklaert(e.id, wer(ctx), RUECK); }),
  "rs.fahrgemeinschaft.ablauf.start.demoSaeen": nur(G.DEMO),
  "rs.fahrgemeinschaft.ablauf.storno.stornoKaskade": nur(G.OBJEKT, 2),
  "rs.fahrgemeinschaft.ablauf.vorschlag.speichern": nur(G.OBJEKT, 2),
  "rs.fahrgemeinschaft.ablauf.vorschlag.bestaetigen": nur(G.OBJEKT, 2),
  "rs.fahrgemeinschaft.ablauf.vorschlag.entfernen": { entwurf: (c) => ({ id: txt(c.id) }), deckelFuer: () => (vorschlagKorbAn() ? 4 : 3), deckelFuerGrund: UNWIDERRUF,   // fahrgemeinschaft:vorschlag_korb_1224
    ausfuehren: async (e, ctx) => { if (!vorschlagKorbAn()) { await fgVorschlagRepository.entfernen(e.id, wer(ctx), grundVon(ctx)); return { id: e.id }; }
      return { id: e.id, geloeschtAm: await vorschlagKorb.entfernen(e.id, wer(ctx), grundVon(ctx)) || "" }; },
    rueckgaengig: async (e, ctx, erg) => { await vorschlagKorb.wiederherstellen({ id: e.id, geloeschtAm: (erg && erg.geloeschtAm) || "-", grund: RUECK, akteur: wer(ctx) }); } },
  // ================= Fuhrpark =================
  "rs.fuhrpark.ablauf.anfrage.anfrageZuordnen": nur(G.OBJEKT, 2),
  "rs.fuhrpark.ablauf.anfrage.fahrzeugAnfrageErledigen": mitMarke((c) => ({ id: txt(c.id), antwort: txt(c.antwort), entscheidung: txt(c.entscheidung) || null, rolle: r0(c) }), async (e) => { const a = (await fuhrparkRueckweg.stand()).anfragen.find((x) => x && x.id === e.id); return a ? anfrageStand(a) : null; }, "erledigtAm",
    (e) => fuhrparkRepository.fahrzeugAnfrageErledigen({ id: e.id, antwort: e.antwort, entscheidung: e.entscheidung, rolle: e.rolle }), (x) => fuhrparkRueckweg.anfrageZurueck(x)),
  "rs.fuhrpark.ablauf.einstellungen.einstellungenSpeichern": nur(G.OBJEKT, 2),
  "rs.fuhrpark.ablauf.einstellungen.versicherungSpeichern": nur(G.OBJEKT, 2),
  "rs.fuhrpark.ablauf.einstellungen.kfzKostenSpeichern": nur(G.OBJEKT, 2),
  "rs.fuhrpark.ablauf.einstellungen.versicherungLoeschen": mitKorb("versicherung", (e, ctx) => fuhrparkRepository.versicherungLoeschen({ id: e.id, grund: grundVon(ctx), rolle: e.rolle, akteur: wer(ctx) })),
  "rs.fuhrpark.ablauf.einstellungen.kfzKostenLoeschen": mitKorb("kosten", (e, ctx) => fuhrparkRepository.kfzKostenLoeschen({ id: e.id, grund: grundVon(ctx), rolle: e.rolle, akteur: wer(ctx) })),
  "rs.fuhrpark.ablauf.flotte.fuehrerscheinSetzen": nur(G.VOR_ORT),
  "rs.fuhrpark.ablauf.flotte.speichern": nur(G.OBJEKT, 2),
  "rs.fuhrpark.ablauf.flotte.fahrzeugDokumentAnlegen": nur(G.DATEI),
  "rs.fuhrpark.ablauf.flotte.fahrzeugDokumentLoeschen": mitKorb("dokument", (e, ctx) => fuhrparkRepository.fahrzeugDokumentLoeschen({ id: e.id, grund: grundVon(ctx), rolle: e.rolle, akteur: wer(ctx) })),
  "rs.fuhrpark.ablauf.flotte.tuevNeuEintragen": nur(G.VOR_ORT),
  "rs.fuhrpark.ablauf.flotte.protokollWiderrufen": mitMarke(nurId, async (e) => { const s = await fuhrparkRueckweg.stand(), p = s.protokolle.find((x) => x && x.id === e.id), f = p && s.fahrzeuge.find((x) => x && x.id === p.fahrzeugId); return { halt: (f && f.mitarbeiterId) || null }; }, "widerrufTs", (e, ctx) => fuhrparkRepository.protokollWiderrufen(e.id, grundVon(ctx), wer(ctx), { rolle: alsRolle(e, ctx) }), ({ stand, ...x }) => fuhrparkRueckweg.protokollWiederGueltig({ ...x, haltVorher: stand && stand.halt })),
  "rs.fuhrpark.ablauf.flotte.loeschen": mitKorb("fahrzeug", (e, ctx) => fuhrparkRepository.loeschen(e.id, wer(ctx), { rolle: e.rolle, grund: grundVon(ctx) })),
  "rs.fuhrpark.ablauf.reparaturAbschluss.panneStatusSetzen": nur(G.VOR_ORT),
  "rs.fuhrpark.ablauf.reparaturFreigabe.reparaturFreigeben": drei((c) => ({ id: txt(c.id) }), async (e, ctx) => { await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "freigegeben", akteur: wer(ctx) }); return { id: e.id }; }),
  "rs.fuhrpark.ablauf.schaden.ereignisSpeichern": nur(G.VOR_ORT),
  "rs.fuhrpark.ablauf.schaden.panneStatusSetzen": nur(G.VOR_ORT),
  "rs.fuhrpark.ablauf.schaden.abzugVorschlagen": paar((c) => ({ ereignisId: txt(c.ereignisId), betrag: txt(c.betrag), monat: txt(c.monat), rolle: r0(c) }),
    async (e, ctx) => { await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.ereignisId, betrag: zahl(e.betrag), grund: grundVon(ctx), monat: e.monat, bearbeiter: wer(ctx), rolle: e.rolle }); return { ereignisId: e.ereignisId }; },
    async (e, ctx) => { await fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.ereignisId, grund: RUECK, bearbeiter: wer(ctx), rolle: e.rolle }); }),
  "rs.fuhrpark.ablauf.schaden.abzugZurueckziehen": drei((c) => ({ ereignisId: txt(c.ereignisId), rolle: r0(c) }),
    async (e, ctx) => { await fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.ereignisId, grund: grundVon(ctx), bearbeiter: wer(ctx), rolle: e.rolle }); return { ereignisId: e.ereignisId }; }),
  "rs.fuhrpark.ablauf.start.demoSaeen": nur(G.DEMO),
  // ================= Kraftstoff =================
  "rs.kraftstoff.ablauf.einstellungen.verbrauchRegelnSpeichern": kraftRegel("schwelleProzent", "gesetztAm", (a) => kraftstoffRepository.verbrauchRegelnSpeichern(a)),
  "rs.kraftstoff.ablauf.einstellungen.wegToleranzSpeichern": kraftRegel("wegToleranzProzent", "wegToleranzAm", (a) => kraftstoffRepository.wegToleranzSpeichern(a)),
  "rs.kraftstoff.ablauf.einstellungen.wochenBegruendungSpeichern": nur(G.INHALT, 2),
  "rs.kraftstoff.ablauf.einstellungen.wocheArchivieren": nur(G.OBJEKT, 2),
  "rs.kraftstoff.ablauf.leitstandBelegverfolgung.erinnern": drei((c) => ({ belegId: txt(c.belegId) }), async (e) => { await kraftstoffRepository.erinnern({ belegId: e.belegId }); return { belegId: e.belegId }; }),
  "rs.kraftstoff.ablauf.leitstandBelegverfolgung.chatSenden": drei((c) => ({ transaktionId: txt(c.transaktionId), text: txt(c.text) }),
    async (e, ctx) => { await kraftstoffRepository.chatSenden({ transaktionId: e.transaktionId, von: wer(ctx), name: wer(ctx), text: e.text }); return { transaktionId: e.transaktionId }; }),
  "rs.kraftstoff.ablauf.leitstandBelegverfolgung.belegStellvertretend": nur(G.DATEI),
  "rs.kraftstoff.ablauf.leitstandBelegverfolgung.belegverlustErfassen": nur(G.VOR_ORT),
  "rs.kraftstoff.ablauf.leitstandEntscheidung.annehmen": drei((c) => ({ anfrageId: txt(c.anfrageId), betragFreigegeben: txt(c.betragFreigegeben) }),
    async (e, ctx) => { await kraftstoffRepository.annehmen({ anfrageId: e.anfrageId, betragFreigegeben: zahl(e.betragFreigegeben), notiz: grundVon(ctx), bearbeiter: wer(ctx) }); return { anfrageId: e.anfrageId }; }),
  "rs.kraftstoff.ablauf.leitstandEntscheidung.freigabeKorrigieren": drei((c) => ({ anfrageId: txt(c.anfrageId), betragNeu: txt(c.betragNeu), rolle: r0(c) }),
    async (e, ctx) => { await kraftstoffRepository.freigabeKorrigieren({ anfrageId: e.anfrageId, betragNeu: zahl(e.betragNeu), grund: grundVon(ctx), bearbeiter: wer(ctx), rolle: e.rolle }); return { anfrageId: e.anfrageId }; }),
  "rs.kraftstoff.ablauf.leitstandEntscheidung.aufrechnungFreischalten": paar((c) => ({ maId: txt(c.maId), an: c.an === true, rolle: r0(c) }),
    async (e) => { await kraftstoffRepository.aufrechnungFreischalten({ maId: e.maId, an: e.an, rolle: e.rolle }); return { maId: e.maId }; },
    async (e) => { await kraftstoffRepository.aufrechnungFreischalten({ maId: e.maId, an: !e.an, rolle: e.rolle }); }),
  "rs.kraftstoff.ablauf.leitstandPruefung.belegPruefen": paar((c) => ({ belegId: txt(c.belegId), betragFinal: txt(c.betragFinal), rolle: r0(c) }),
    async (e, ctx) => { await kraftstoffRepository.belegPruefen({ belegId: e.belegId, betragFinal: zahl(e.betragFinal), ocrUebernommen: false, bearbeiter: wer(ctx), rolle: e.rolle }); return { belegId: e.belegId }; },
    async (e, ctx) => { await kraftstoffRepository.pruefungWiederOeffnen({ belegId: e.belegId, grund: RUECK, bearbeiter: wer(ctx), rolle: e.rolle }); }),
  "rs.kraftstoff.ablauf.leitstandPruefung.doppelbelegFreigeben": drei((c) => ({ versuchId: txt(c.versuchId), rolle: r0(c) }),
    async (e, ctx) => { await kraftstoffRepository.doppelbelegFreigeben({ versuchId: e.versuchId, grund: grundVon(ctx), bearbeiter: wer(ctx), rolle: e.rolle }); return { versuchId: e.versuchId }; }),
  "rs.kraftstoff.ablauf.leitstandPruefung.pruefungWiederOeffnen": drei((c) => ({ belegId: txt(c.belegId), rolle: r0(c) }),
    async (e, ctx) => { await kraftstoffRepository.pruefungWiederOeffnen({ belegId: e.belegId, grund: grundVon(ctx), bearbeiter: wer(ctx), rolle: e.rolle }); return { belegId: e.belegId }; }),
  "rs.kraftstoff.ablauf.lexoffice.lexofficeAbgleichen": drei(() => ({}), async () => { await lexofficeAbgleichen(); return {}; }),
  "rs.kraftstoff.ablauf.lexoffice.lexofficeFreigeben": drei((c) => ({ belegId: txt(c.belegId), teilId: txt(c.teilId) || null }),
    async (e) => { await lexofficeFreigeben(e.belegId, e.teilId); return { belegId: e.belegId }; }),
  "rs.kraftstoff.ablauf.lexoffice.lexofficeErneutFreigeben": drei((c) => ({ belegId: txt(c.belegId), teilId: txt(c.teilId) || null }),
    async (e) => { await lexofficeErneutFreigeben(e.belegId, e.teilId); return { belegId: e.belegId }; }),
  "rs.kraftstoff.ablauf.lexofficeSchluessel.lexofficeSchluesselSetzen": nur(G.GEHEIMNIS),
  "rs.kraftstoff.ablauf.nachfassen.nachfassen": nur(G.DIALOG),
  "rs.kraftstoff.ablauf.papierkorb.tankbelegWiederherstellen": paar((c) => ({ belegId: txt(c.belegId), rolle: r0(c) }),
    async (e, ctx) => { await kraftstoffRepository.tankbelegWiederherstellen({ belegId: e.belegId, grund: grundVon(ctx), bearbeiter: wer(ctx), rolle: e.rolle }); return { belegId: e.belegId }; },
    async (e, ctx) => { await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: e.belegId, grund: RUECK, akteur: wer(ctx) }); }),
  "rs.kraftstoff.ablauf.postfachTankbeleg.tankbelegDirektAnlegen": nur(G.DATEI),
  "rs.kraftstoff.ablauf.postfachTankbeleg.tankbelegDirektLoeschen": paar((c) => ({ belegId: txt(c.belegId), rolle: r0(c) }),
    async (e, ctx) => { await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: e.belegId, grund: grundVon(ctx), akteur: wer(ctx) }); return { belegId: e.belegId }; },
    async (e, ctx) => { await kraftstoffRepository.tankbelegWiederherstellen({ belegId: e.belegId, grund: RUECK, bearbeiter: wer(ctx), rolle: e.rolle }); }),
  "rs.kraftstoff.ablauf.rueckforderung.rueckzahlungAnfordern": drei((c) => ({ anfrageId: txt(c.anfrageId), maId: txt(c.maId), maName: txt(c.maName), betrag: txt(c.betrag) }),
    async (e, ctx) => { await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: e.anfrageId, maId: e.maId, maName: e.maName, betrag: zahl(e.betrag), grund: grundVon(ctx), bearbeiter: wer(ctx) }); return { anfrageId: e.anfrageId }; }),
  "rs.kraftstoff.ablauf.rueckforderung.rueckzahlungErledigen": nur(G.KONTO),
  "rs.kraftstoff.ablauf.rueckforderung.rueckzahlungWiederOeffnen": drei((c) => ({ id: txt(c.id), rolle: r0(c) }),
    async (e, ctx) => { await kraftstoffRepository.rueckzahlungWiederOeffnen({ id: e.id, grund: grundVon(ctx), bearbeiter: wer(ctx), rolle: e.rolle }); return { id: e.id }; }),
  "rs.kraftstoff.ablauf.rueckforderung.lohnabzugVorschlagen": drei((c) => ({ maId: txt(c.maId), maName: txt(c.maName), monat: txt(c.monat), rolle: r0(c) }),
    async (e, ctx) => { await kraftstoffRepository.lohnabzugVorschlagen({ maId: e.maId, maName: e.maName, monat: e.monat, bearbeiter: wer(ctx), grund: grundVon(ctx), rolle: e.rolle }); return { maId: e.maId }; }),
  "rs.kraftstoff.ablauf.system.demoSeeden": nur(G.DEMO),
  // ================= Material =================
  "rs.material.ablauf.ausgabe.vorschlagEntscheiden": nur(G.OBJEKT, 2),
  "rs.material.ablauf.ausgabe.bewegungBuchen": nur(G.VOR_ORT),
  "rs.material.ablauf.baustellen_qr.baustellenQrErzeugen": { entwurf: (c) => ({ baustelle: txt(c.baustelle), erwartet: txt(c.erwartet) || null, rolle: r0(c) }), rueckgaengig: qrZurueck("ersetzt"),
    ausfuehren: async (e, ctx) => { const hatte = await materialRueckweg.baustellenQrStand(e.baustelle), ab = new Date().toISOString(), r = await baustellenQrRepository.baustellenQrErzeugen({ baustelle: e.baustelle, erwartet: e.erwartet, wer: wer(ctx), rolle: alsRolle(e, ctx) }), am = txt(r && r.erzeugtAm); return { baustelle: e.baustelle, hatte, ...(am >= ab ? { am } : {}) }; } },
  "rs.material.ablauf.baustellen_qr.baustellenQrEntziehen": { entwurf: (c) => ({ baustelle: txt(c.baustelle), erwartet: txt(c.erwartet) || null, rolle: r0(c) }), rueckgaengig: qrZurueck("entzogen"),
    ausfuehren: async (e, ctx) => { const hatte = await materialRueckweg.baustellenQrStand(e.baustelle), ab = new Date().toISOString(), r = await baustellenQrRepository.baustellenQrEntziehen({ baustelle: e.baustelle, erwartet: e.erwartet, wer: wer(ctx), rolle: alsRolle(e, ctx) }), am = txt(r && r.entzogenAm); return { baustelle: e.baustelle, hatte, ...(am >= ab ? { am } : {}) }; } },
  "rs.material.ablauf.katalog.inventarSpeichern": nur(G.OBJEKT, 2),
  "rs.material.ablauf.katalog.verbrauchsartSetzen": { entwurf: (c) => ({ id: txt(c.id), art: txt(c.art), rolle: r0(c) }),   // la porte est son propre retour (@rueckweg) : elle remet l'autre valeur, ou le vide
    ausfuehren: async (e, ctx) => { const a = ((await materialRepository.uebersicht()).inventar || []).find((x) => x && txt(x.id) === e.id); if (!a) throw new Error("Artikel nicht gefunden");
      const vorher = a.verbrauchsart == null ? null : a.verbrauchsart; await materialRepository.verbrauchsartSetzen(e.id, e.art, { wer: wer(ctx), rolle: alsRolle(e, ctx) }); return { id: e.id, art: e.art, vorher }; },
    rueckgaengig: async (e, ctx, erg) => { nurMit(erg, "vorher"); await materialRepository.verbrauchsartSetzen(e.id, erg.vorher, { wer: wer(ctx), rolle: alsRolle(e, ctx), grund: RUECK }); } },
  "rs.material.ablauf.katalog.inventarLoeschen": matKorb("artikel", (c) => ({ id: txt(c.id) }), async (e, ctx) => { await materialRepository.inventarLoeschen(e.id, grundVon(ctx), wer(ctx)); return { id: e.id }; }),
  "rs.material.ablauf.miete.mieteSpeichern": nur(G.OBJEKT, 2),
  "rs.material.ablauf.miete.mieteRueckgabeBestaetigen": nur(G.VOR_ORT),
  "rs.material.ablauf.miete.mieteArchivieren": paar((c) => ({ id: txt(c.id), rolle: r0(c) }),
    async (e, ctx) => { await materialRepository.mieteArchivieren({ id: e.id, grund: grundVon(ctx), wer: wer(ctx), rolle: alsRolle(e, ctx) }); return { id: e.id }; },
    async (e, ctx) => { await materialRepository.mieteWiederherstellen({ id: e.id, grund: RUECK, wer: wer(ctx), rolle: alsRolle(e, ctx) }); }),
  "rs.material.ablauf.miete.mieteWiederherstellen": paar((c) => ({ id: txt(c.id), rolle: r0(c) }),
    async (e, ctx) => { await materialRepository.mieteWiederherstellen({ id: e.id, grund: grundVon(ctx), wer: wer(ctx), rolle: alsRolle(e, ctx) }); return { id: e.id }; },
    async (e, ctx) => { await materialRepository.mieteArchivieren({ id: e.id, grund: RUECK, wer: wer(ctx), rolle: alsRolle(e, ctx) }); }),
  "rs.material.ablauf.rueckgabe_pruefung.rueckgabeEntscheiden": nur(G.VOR_ORT),
  "rs.material.ablauf.rueckgabe_pruefung.rueckgabeNeuEntscheiden": nur(G.VOR_ORT),
  "rs.material.ablauf.rueckgabe_pruefung.defektErledigen": nur(G.VOR_ORT),
  "rs.material.ablauf.system.demoSaeen": nur(G.DEMO),
  "rs.material.ablauf.uebergabe_nachsorge.annahmeKorrigieren": nur(G.VOR_ORT),
  "rs.material.ablauf.uebergabe_nachsorge.chefin.bewegungenLeeren": nur(G.LEERT_ALLES),
  "rs.material.ablauf.verbrauch.verbrauchBuchen": nur(G.VOR_ORT),
  "rs.material.ablauf.verbrauch.verbrauchZuruecknehmen": mitMarke(nurId, null, "stornoTs", (e, ctx) => materialRepository.verbrauchZuruecknehmen(e.id, grundVon(ctx), wer(ctx), { rolle: alsRolle(e, ctx) }), (x) => materialRueckweg.verbrauchWiederGueltig(x)),
  "rs.material.ablauf.verbrauch.nichtErhaltenZuruecknehmen": mitMarke(nurId, null, "zurueckAm", (e, ctx) => materialRepository.nichtErhaltenZuruecknehmen(e.id, grundVon(ctx), wer(ctx)), (x) => materialRueckweg.nichtErhaltenWiederOffen(x)),
  "rs.material.ablauf.verlust.verlustMaEntscheiden": mitMarke((c) => ({ id: txt(c.id), entscheid: txt(c.entscheid), rolle: r0(c) }), null, "ts",
    (e, ctx) => materialRepository.verlustMaEntscheiden(e.id, { entscheid: e.entscheid, grund: grundVon(ctx), wer: wer(ctx), rolle: alsRolle(e, ctx) }), (x) => materialRueckweg.verlustEntscheidZurueck(x)),
  "rs.material.ablauf.verlust.verlustFeststellen": nur(G.VOR_ORT),
  "rs.material.ablauf.verlust.verlustNachtraeglichStornieren": mitMarke(nurId, null, "storniertTs", (e, ctx) => materialRepository.verlustNachtraeglichStornieren(e.id, wer(ctx), grundVon(ctx), { rolle: alsRolle(e, ctx) }), (x) => materialRueckweg.verlustWiederGueltig(x)),
  // ================= Unterkunft =================
  "rs.unterkunft.ablauf.belegung.unterkunftZuordnen": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.belegung.befehle.unterkunftZuordnen": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.belegung.belegen": { entwurf: (c) => ({ id: txt(c.id), maId: txt(c.maId), name: txt(c.name), von: txt(c.von), bis: txt(c.bis), bett: txt(c.bett) }), deckelFuer: (c) => (c && aufenthaltKuenftig({ von: txt(c.von) }) ? 4 : 3), deckelFuerGrund: "Ein begonnener Aufenthalt wird nicht entfernt: nur nach Ja",
    ausfuehren: async (e, ctx) => { const b = await unterkunftRepository.belegen(e.id, { maId: e.maId, name: e.name, von: e.von, bis: e.bis, bett: e.bett, grund: grundVon(ctx) }, wer(ctx)); return { id: e.id, ...(b && b.id && !b.doppelt ? { belegungId: b.id } : {}) }; }, rueckgaengig: async (e, ctx, erg) => { nurMit(erg, "belegungId"); if (!await aufenthaltRepository.aufenthaltEntfernen(e.id, erg.belegungId, RUECK, wer(ctx))) throw new Error("Diesen Aufenthalt gibt es nicht mehr: nichts zurückgenommen."); } },
  "rs.unterkunft.ablauf.belegung.belegungAendern": { entwurf: (c) => ({ ...feld(c), belegungId: txt(c.belegungId) }),
    ausfuehren: async (e, ctx) => { const p = patch(e), alt = await belegungVon(e.id, e.belegungId), da = !!alt && (EINFACH(alt[e.feld]) || alt[e.feld] === undefined);
      await unterkunftRepository.belegungAendern(e.id, e.belegungId, p, wer(ctx)); return { id: e.id, feld: e.feld, vorherDa: da, ...(da ? { vorher: alt[e.feld] == null ? "" : alt[e.feld] } : {}) }; },
    rueckgaengig: async (e, ctx, erg) => { if (!erg || erg.vorherDa !== true || erg.feld !== e.feld) throw new Error(OHNE_VORWERT);
      if (e.feld === "bis") await bisZurueck(e, ctx, erg.vorher); else await unterkunftRepository.belegungAendern(e.id, e.belegungId, { [e.feld]: erg.vorher }, wer(ctx)); } },
  "rs.unterkunft.ablauf.belegung.nachfassBestaetigen": { entwurf: (c) => ({ id: txt(c.id), belegungId: txt(c.belegungId), rolle: txt(c.rolle) }),   // le regard d'avant (ou aucun) revient : l'échéance redevient celle d'hier
    ausfuehren: async (e, ctx) => { const alt = await belegungVon(e.id, e.belegungId); await unterkunftRepository.nachfassBestaetigen(e.id, e.belegungId, { akteur: wer(ctx), rolle: e.rolle }); return { id: e.id, ...(alt ? { vorherAm: alt.nachgefasstAm || null } : {}) }; }, rueckgaengig: async (e, ctx, erg) => { nurMit(erg, "vorherAm"); await unterkunftRepository.belegungAendern(e.id, e.belegungId, { nachgefasstAm: erg.vorherAm }, wer(ctx)); } },
  "rs.unterkunft.ablauf.belegung.freigeben": { entwurf: (c) => ({ id: txt(c.id), belegungId: txt(c.belegungId), bis: txt(c.bis) }),
    ausfuehren: async (e, ctx) => { const alt = await belegungVon(e.id, e.belegungId); await unterkunftRepository.freigeben(e.id, e.belegungId, e.bis, wer(ctx)); return { id: e.id, ...(alt ? { vorherBis: txt(alt.bis) } : {}) }; },
    rueckgaengig: async (e, ctx, erg) => { nurMit(erg, "vorherBis"); await bisZurueck(e, ctx, erg.vorherBis); } },
  "rs.unterkunft.ablauf.demo.demoSeeden": nur(G.DEMO),
  "rs.unterkunft.ablauf.einstellungen.unterkunftRegeln.setzen": feldMitRueck(() => unterkunftRegelnRepository.lesen(), (e, p, ctx) => unterkunftRegelnRepository.setzen(p, wer(ctx))),
  "rs.unterkunft.ablauf.einstellungen.parameterSetzen": feldMitRueck(() => unterkunftEntscheidungRegelnRepository.lesen(), (e, p, ctx) => unterkunftEntscheidungRegelnRepository.parameterSetzen(p, wer(ctx))),
  "rs.unterkunft.ablauf.entscheidung.kandidatHinzufuegen": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.entscheidung.entscheidungFesthalten": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.entscheidung.schrittSetzen": { entwurf: (c) => ({ id: txt(c.id), schritt: txt(c.schritt) }), rueckgaengig: async (e, ctx, erg) => { nurMit(erg, "vorher"); if (!erg.vorher) throw new Error("Vorher war kein Schritt gesetzt: nichts zurückgenommen."); await schrittWie(e); await unterkunftEntscheidungRepository.schrittSetzen({ id: e.id, schritt: erg.vorher, grund: RUECK, akteur: wer(ctx) }); },
    ausfuehren: async (e, ctx) => { const alt = await entscheidungVon(e.id); await unterkunftEntscheidungRepository.schrittSetzen({ id: e.id, schritt: e.schritt, grund: grundVon(ctx), akteur: wer(ctx) }); return { id: e.id, ...(alt ? { vorher: txt(alt.schritt) || null } : {}) }; } },
  "rs.unterkunft.ablauf.entscheidung.unterkunftZuordnung.anlegen": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.entscheidung.rueckblickSetzen": nur(G.INHALT, 2),
  "rs.unterkunft.ablauf.haus.unterkunftMitVertragAnlegen": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.haus.unterkunft.aendern": feldMitRueck(ausListe(unterkunftRepository), (e, p, ctx) => unterkunftRepository.aendern(e.id, p, wer(ctx))),
  "rs.unterkunft.ablauf.haus.unterkunft.loeschen": { entwurf: (c) => ({ id: txt(c.id) }), deckelFuer: () => (ukKorbAn() ? 4 : 3), deckelFuerGrund: UNWIDERRUF,   // unterkunft:papierkorb_1224
    ausfuehren: async (e, ctx) => { await unterkunftRepository.loeschen(e.id, wer(ctx), grundVon(ctx)); const satz = ukKorbAn() ? (await unterkunftPapierkorb.liste()).find((x) => x.id === e.id) : null; return { id: e.id, ...(satz ? { geloeschtAm: satz.geloeschtAm } : {}) }; },
    rueckgaengig: async (e, ctx, erg) => { if (!erg || !erg.geloeschtAm) throw new Error("Nicht mehr im Papierkorb: nichts zurückgenommen."); await unterkunftPapierkorb.wiederherstellen({ id: e.id, geloeschtAm: erg.geloeschtAm, grund: RUECK, akteur: wer(ctx) }); } },
  "rs.unterkunft.ablauf.kautionSchluessel.kautionBuchen": nur(G.KONTO),
  "rs.unterkunft.ablauf.kautionSchluessel.schluesselAusgeben": nur(G.VOR_ORT),
  "rs.unterkunft.ablauf.kautionSchluessel.protokollAnlegen": nur(G.VOR_ORT),
  "rs.unterkunft.ablauf.kautionSchluessel.schluesselZurueck": nur(G.VOR_ORT),
  "rs.unterkunft.ablauf.problemBuero.problemUebernehmen": mitMarke((c) => ({ id: txt(c.id), kommentar: txt(c.kommentar), drole: txt(c.drole) }), problemVorher, "inBearbeitungAm",
    (e, ctx) => unterkunftProblemUebernehmen(e.id, { kommentar: e.kommentar || grundVon(ctx), akteur: wer(ctx), drole: e.drole }), (x) => problemRueckweg.problemZurueck(x)),
  "rs.unterkunft.ablauf.problemBuero.problemErledigen": mitMarke((c) => ({ id: txt(c.id), antwort: txt(c.antwort), drole: txt(c.drole) }), problemVorher, "erledigtAm",
    (e, ctx) => unterkunftProblemErledigen(e.id, { antwort: e.antwort, akteur: wer(ctx), drole: e.drole }), (x) => problemRueckweg.problemZurueck(x)),
  "rs.unterkunft.ablauf.vertragZahlung.vertragZurFiche": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.anlegen": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.vertragZahlung.planErzeugen": drei((c) => ({ vertragId: txt(c.vertragId), bisMonat: txt(c.bisMonat) }),
    async (e, ctx) => { await unterkunftZahlungRepository.planErzeugen(e.vertragId, e.bisMonat, wer(ctx)); return { vertragId: e.vertragId }; }),
  "rs.unterkunft.ablauf.vertragZahlung.erfassen": nur(G.KONTO),
  "rs.unterkunft.ablauf.vertragZahlung.klaerung": drei((c) => ({ id: txt(c.id), an: c.an === true }),
    async (e, ctx) => { await unterkunftZahlungRepository.klaerung(e.id, e.an, wer(ctx), grundVon(ctx)); return { id: e.id }; }),
  "rs.unterkunft.ablauf.vertragZahlung.korrigieren": drei(feld, async (e, ctx) => { await unterkunftZahlungRepository.korrigieren(e.id, patch(e), grundVon(ctx), wer(ctx)); return { id: e.id }; }),
  "rs.unterkunft.ablauf.vertragZahlung.unterkunftZahlung.loeschen": drei((c) => ({ id: txt(c.id) }), async (e, ctx) => { await unterkunftZahlungRepository.loeschen(e.id, wer(ctx), grundVon(ctx)); return { id: e.id }; }),
  "rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.aendern": drei(feld, async (e, ctx) => { await unterkunftVertragRepository.aendern(e.id, patch(e), wer(ctx)); return { id: e.id }; }),
  "rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.beenden": drei((c) => ({ id: txt(c.id), bis: txt(c.bis) }),
    async (e, ctx) => { await unterkunftVertragRepository.beenden(e.id, e.bis, wer(ctx), grundVon(ctx)); return { id: e.id }; }),
  "rs.unterkunft.ablauf.wochenplanBedarf.elMarkeSchalten": nur(G.DIALOG),
  "rs.unterkunft.ablauf.wochenplanBedarf.sucheBeauftragen": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.anlegen": nur(G.OBJEKT, 2),
  "rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.aendern": feldMitRueck(ausListe(unterkunftZuordnungRepository), (e, p, ctx) => unterkunftZuordnungRepository.aendern(e.id, p, wer(ctx))),
  "rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.beenden": paar((c) => ({ id: txt(c.id), bis: txt(c.bis) }),
    async (e, ctx) => { await unterkunftZuordnungRepository.beenden(e.id, e.bis, wer(ctx), grundVon(ctx)); return { id: e.id }; },
    async (e, ctx) => { await unterkunftZuordnungRepository.wiederOeffnen(e.id, RUECK, wer(ctx)); }),
  "rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.wiederOeffnen": { entwurf: (c) => ({ id: txt(c.id) }),
    ausfuehren: async (e, ctx) => { const alt = await ausListe(unterkunftZuordnungRepository)(e); await unterkunftZuordnungRepository.wiederOeffnen(e.id, grundVon(ctx), wer(ctx));
      return { id: e.id, ...(alt ? { war: alt.beendet === true, bis: txt(alt.bis), davor: txt(alt.beendetVorherBis) } : {}) }; },
    rueckgaengig: async (e, ctx, erg) => { nurMit(erg, "war", "bis", "davor"); if (!erg.war) return;   // elle était déjà ouverte : le geste n'a rien écrit, le retour non plus
      if (erg.davor && erg.davor < erg.bis) throw new Error("Das Ende von vorher liegt nach dem alten Ende der Zuordnung: die Porte würde ein anderes Datum schreiben — nichts zurückgenommen.");
      await unterkunftZuordnungRepository.beenden(e.id, erg.bis, wer(ctx), RUECK); } },
});
