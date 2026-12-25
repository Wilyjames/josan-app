// ============================================================
//  LeitstandAnfragen — file du gestionnaire (P3 étape 3, §15) :
//  eingereicht d'abord (FIFO), chaque carte montre MA, Schicht ou
//  Besonderheit + grund, l'itinéraire COMPLET (Umwege + raisons),
//  véhicule, km, betrag_vorschlag vs champ betrag_freigegeben
//  ÉDITABLE, pièce jointe — actions Annehmen (notiz Pflicht) /
//  Ablehnen (grund Pflicht).
// ============================================================
import KopfWocheZeile from "./KopfWocheZeile.jsx"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer } from "../../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { bezug } from "../../gemeinsam/barrierefrei.js"; import { kfWort } from "../kfWort.js"; import { fuelreqWartet } from "../offlineVorbehalt.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useState, useRef } from "react"; import FreigabeFahrten from "./FreigabeFahrten.jsx"; import { tageVorAnnehmenAn } from "../tageVorAnnehmenSchalter.js";   /* T44 HF3.b : le choix des jours AVANT « Annehmen », ÉTEINT */ import ZeitOrdnungWahl from "./ZeitOrdnungWahl.jsx"; import { useZeitOrdnung } from "../ordnungMerken.js"; import { anfragenNachZeit, chronoAn } from "../zeitOrdnung.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import TagAbsageGruende from "./TagAbsageGruende.jsx"; import { tagAbsageAn, abgesagteTage } from "../tagAbsage.js";   /* T45.2 : le motif de chaque jour non accordé (AUS kraftstoff:tag_absage_grund_1119) — ligne neuve après la l.9 (zones M3.lots e8dj) */
import { useQuery } from "@tanstack/react-query";
import { fuhrparkRepository } from "../../fuhrpark/repository.js";
import { queryClient } from "../../../data/queryClient.js";
import { fahrerHinweise, hinweisNotiz } from "../fahrerHinweise.js";
import { tt } from "../../../i18n.js";
import { euro, clean, tsLabel } from "../../../lib/format.js"; import { geraeteZeitHinweis } from "../geraeteZeit.js"; import { freigabeQuittung, istOffline } from "../freigabeQuittung.js"; // S-FLOTTE-10b · P063-F5
import { monthKey, berlinTag } from "../../../lib/dates.js";
import { statusInfo, leitstandSortiert, routenPunkte, gegenstandslosIndex,
  genehmigteDesMonats, korrekturBrauchtHand, schichtBereitsFreigegeben, anfrageZeitpunkt, freigabeStand, fahrtenDerAnfrage, fahrtenText, fahrtenFreigabeAbweichung } from "../logic.js";
import { tuevInfo } from "../../fuhrpark/logic.js";
import { darfSchreiben } from "../../../lib/roles.js";
// 04.09.2026 (§F de l'audit) — les deux décisions d'ARGENT de cet écran
// partaient au PREMIER clic : « ✓ Annehmen & senden » libérait le montant,
// « ✕ Ablehnen » fermait la demande, sans que personne ne demande rien.
import { frage } from "../../../lib/frage.js";
// §4.3 — le score de plausibilité, le traitement groupé et la prévision.
import { plausibilitaet, plausiUmfeldAus, PLAUSI_WORT, gruppierbar, kraftstoffPrognose } from "../plausibilitaet.js"; import { useSinnMelden, plausibilitaetKonstate } from "../../zwillingZustand/assistenten.js";   // Z1 fix 4 (zeilenneutral)
import DateiLink from "./DateiLink.jsx"; import { Erklaerung, Kurz } from "../../gemeinsam/Platz1223.jsx";   /* ressourcen:platz_1223 */
import { fahrzeugGeplant, motivInfo } from "../verbrauchSchaetzung.js"; import { datumKurz } from "../maNachtraeglich.js";   // Q13b (04.11.2026) : « kein Fahrzeug eingeplant » à l'Annahme, sans bloquer
// WORTLAUT 269 — « Ce contrôle doit être fait avant de se mettre à
// überweisen de l'argent aux gens à tort et à travers. » La carte où le
// montant se libère est l'endroit où la Chefin veut que l'on regarde.
import { tankUnterkunftPruefung, tankTagIso, tankBaustelle, PRUEFUNG_ERGEBNISSE,
  pruefungNotiz, pruefungFehlt, pruefungLabel } from "../../unterkunft/tankgeld.js";
import { bettFuerBaustelle } from "../../unterkunft/logic.js";
import { gleicherName } from "../../../lib/format.js";
// TRAIN 5 (23.10.2026) — ordre de Proprietaire : le QM « lit les Tankanfragen et
// ne decide RIEN, il POINTE ce qui traine ». Le pointage est un fait A LUI
// (`state:nachfassen`, domaine `nachfassen`) : ce fichier ne l ecrit jamais
// dans la demande, il le LIT pour le decideur et l OFFRE a qui pointe.
import { nachfassenRepository, nachfassGlockeLaeuten } from "../../audit/nachfassenRepository.js";
import NachfassMarke from "../../audit/components/NachfassMarke.jsx"; import { useNachfassRegarde } from "../../audit/nachfassRegarde.js";
import { antwortLage } from "../../../lib/antwortzeit.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { FUELREQ_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »
import ZahlFeld from "../../../components/ZahlFeld.jsx"; import { kfDesignAn } from "../kfDesign1211.js"; // AUD-D10-301 (04.11.2026)

function fahrzeugLabel(a, fahrzeuge) {
  const f = (fahrzeuge || []).find((x) => x.id === a.fahrzeugId);
  const typ = a.fahrzeugTyp === "bus" ? "🚐 " + tt("Bus") : "🚗 " + tt("Auto");
  return f ? `${typ} · ${f.kennzeichen}${f.name ? " · " + f.name : ""}` : typ;
}

/** 09.08 : le TÜV dépassé, porté jusqu'à celui qui paie.
 *
 *  Le conducteur est averti à la sélection ; le gestionnaire, lui, ne voyait
 *  rien — il libérait un remboursement sans savoir que le véhicule est
 *  aujourd'hui interdit de circulation.
 *
 *  On donne la DATE, pas un verdict. Le trajet a pu être parfaitement légal
 *  et le contrôle expirer depuis : dire « ce trajet était interdit » serait
 *  juger le passé avec la montre d'aujourd'hui, l'erreur exacte corrigée le
 *  même jour dans le covoiturage. Le gestionnaire voit le fait et tranche. */
function tuevHinweis(a, fahrzeuge) {
  const f = (fahrzeuge || []).find((x) => x.id === a.fahrzeugId);
  const t = f && tuevInfo(f.tuevBis);
  if (!t || t.stufe !== "abgelaufen") return null;
  const d = new Date(f.tuevBis);
  const datum = isNaN(d) ? String(f.tuevBis)
    : `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  return `⛔ ${tt("TÜV abgelaufen")} (${datum})`;
}

/** « 2026-11-06 » → « 06.11.2026 ». */
function datumDeKurz(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(iso || "");
}

function AnfrageKarte({ a, fahrzeuge, annehmen, ablehnen, toast, alleAnfragen = [], entfaellt = null,
  wiederOeffnen = null, korrigieren = null, darfRevidieren = false, darfEntscheiden = true,
  pruefung = null, schwelleProzent = null, schwelleBereit = true,
  nachgefasst = null, onNachfassen = null, nachfassVerweigert = false, fahrerDaten = null, fahrzeugPlan = null }) {
  const st = statusInfo(a.status);
  const offen = a.status === "eingereicht";
  // R3.4 · F1 — darf er überhaupt fahren ? Avertir, ne pas bloquer : libérer
  // malgré l'avertissement demande une courte note (`hinweisGrund`).
  const hinweise = offen && fahrerDaten ? fahrerHinweise(a, { ...fahrerDaten, fahrzeuge }) : []; const schonFrei = offen ? schichtBereitsFreigegeben(alleAnfragen, a) : null;   // AUD-D11-401 (04.11.2026) : cette Schicht a-t-elle déjà son Tankgeld ?
  const [hinweisGrund, setHinweisGrund] = useState("");
  // Q13b (04.11.2026, décision du propriétaire · AUD-D11-411) : aucune Schicht « mit Auto » au plan ce jour-là —
  // on le DIT à la carte et dans le formulaire d'Annahme ; rien n'est bloqué (le plan peut être en retard sur la route).
  const ohneFahrzeug = offen && fahrzeugPlan && fahrzeugPlan.geplant === false ? fahrzeugPlan : null;
  const ohneFahrzeugText = ohneFahrzeug ? `${tt("Für diesen Tag ist im Wochenplan kein Fahrzeug eingeplant")} (${datumDeKurz(ohneFahrzeug.datumIso)}) — ${tt("Freigabe trotzdem möglich.")}` : "";
  // 04.09.2026 — LA CARTE TRANCHÉE N'AVAIT PLUS UN SEUL BOUTON (Proprietaire,
  // 02 h 40). `offen` commandait TOUT le bloc d'actions : un refus, une fois
  // posé, ne pouvait plus être ni relu ni repris, et le champ « Freigegeben »
  // redevenait un <b> figé. La révision est offerte ici, à côté du motif du
  // refus — là où la question se pose — et seulement au rôle habilité.
  const revidierbar = !!darfRevidieren && (a.status === "abgelehnt" || a.status === "angenommen");
  const [modus, setModus] = useState(null); // null | 'annehmen' | 'ablehnen' | 'revision'
  const [betrag, setBetrag] = useState(a.betragVorschlag != null ? String(a.betragVorschlag) : "");
  const [notiz, setNotiz] = useState("");
  const [grund, setGrund] = useState("");
  const [busy, setBusy] = useState(false); const laeuftRef = useRef(false);   // 26.10 : verrou d'ENTRÉE, pris avant la boîte de confirmation (motif de LeitstandRueckzahlungen)
  // Le motif de la révision — Pflicht, comme celui du Monatsabschluss rouvert.
  const [revGrund, setRevGrund] = useState("");
  const [revBetrag, setRevBetrag] = useState(a.betragFreigegeben != null ? String(a.betragFreigegeben) : ""); const revStandRef = useRef(null);   // LOT 10 (05.11.2026) : la version LUE à l'ouverture de la correction, rendue à la porte (garde CAS)
  // n°139 : une Anfrage peut porter PLUSIEURS documents. Le patron est celui
  // des Belege (`LeitstandBelege:81`) : la liste si elle existe, sinon le
  // fichier unique des anciennes demandes.
  const alleDateien = (a.dateiIds && a.dateiIds.length ? a.dateiIds : [a.dateiId].filter(Boolean));
  // …et la garde « ouvrir avant de décider » compte TOUS les documents. Ne
  // surveiller que le premier l'aurait rendue décorative dès le deuxième
  // ticket : on libère un montant sans avoir vu ce qui le justifie.
  const [geoeffnet, setGeoeffnet] = useState(() => new Set());
  const dateiGeprueft = alleDateien.every((id) => geoeffnet.has(id));
  // Wortlaut 19.07 : le Kraftstoff-Manager peut LIMITER le carburant à certaines
  // Baustellen de la demande (multi-Baustelle). Défaut = toutes.
  const [nurFuer, setNurFuer] = useState(() => new Set((a.baustellen || []).map((b) => b.schichtId))); const [fahrtWahl, setFahrtWahl] = useState(() => Object.fromEntries(fahrtenDerAnfrage(a).map((f) => [f.schichtId, f.wege]))); const [absageGrund, setAbsageGrund] = useState({}); // T45.2 · cs4n : défaut = tout ce qui est demandé
  // WORTLAUT 269 — la réponse au contrôle Tankgeld ou Unterkunft. Vide tant
  // que personne n'a regardé ; la Freigabe attend qu'on ait regardé.
  const [ukErgebnis, setUkErgebnis] = useState("");
  const ukFehlt = pruefungFehlt(pruefung, ukErgebnis);
  const ukMussPruefen = !!(pruefung && pruefung.aktiv && pruefungFehlt(pruefung, "") != null);

  // ============================================================
  //  04.09.2026 · §F — CE QUE LA QUESTION DOIT NOMMER.
  //  Une boîte qui dit « Bist du sicher ? » et rien d'autre ne protège
  //  personne : elle apprend à répondre oui. Les deux décisions de cet écran
  //  nomment donc l'HOMME, la MISSION et l'ARGENT — calculés une seule fois,
  //  lus par l'acceptation comme par le refus, pour que les deux boîtes ne
  //  puissent jamais diverger.
  // ============================================================
  const wer = a.name || a.maId || "—";
  const schichtLabel = a.besonderheit
    ? `⭐ ${tt("Besonderheit")}: ${a.besonderheitGrund || ""}`
    : (a.schichtInfo
      ? [a.schichtInfo.baustelle, tt(a.schichtInfo.tagLabel || ""), a.schichtInfo.datum]
        .filter(Boolean).join(" · ") + (fahrtenText(fahrtenDerAnfrage(a)) ? " · " + fahrtenText(fahrtenDerAnfrage(a)) : "")
      : tt("Schicht")); const doppelGrundFragen = async () => { const d = await frage({ titel: tt("Für diese Schicht ist schon Tankgeld freigegeben"), text: `${wer} · ${schichtLabel} · ${tt("bereits")} ${euro((schonFrei && schonFrei.betragFreigegeben) ?? 0)}`, details: tt("Eine zweite Freigabe für dieselbe Schicht nur mit Grund — er steht mit deinem Namen im Verlauf."), gefahr: true, eingabe: { label: tt("Grund für die zweite Freigabe (Pflicht)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Trotzdem ein zweites Mal freigeben") }); return d && d.ok && clean(d.text) ? clean(d.text) : null; };   // AUD-D11-401 (04.11.2026)

  const tuAnnehmen = async () => { if (laeuftRef.current) return; laeuftRef.current = true; try {
    if (!dateiGeprueft) return toast && toast(tt("Bitte zuerst den hochgeladenen Beleg öffnen"), "warn");
    const b = parseFloat(String(betrag).replace(",", "."));
    if (!(b >= 0)) { toast && toast(tt("Freigegebenen Betrag angeben"), "warn"); return; }
    if (!clean(notiz)) { toast && toast(tt("Bearbeitungs-Notiz ist Pflicht"), "warn"); return; }
    if (ukFehlt) { toast && toast(tt(ukFehlt), "warn"); return; }
    if (hinweise.length && !clean(hinweisGrund)) { toast && toast(tt("Trotz Hinweis freigeben: kurze Begründung ist Pflicht"), "warn"); return; } let doppelGrund = null; if (schonFrei) { doppelGrund = await doppelGrundFragen(); if (!doppelGrund) return; }   // AUD-D11-401 (04.11.2026) : le motif d'une SECONDE Freigabe (ce n'est pas la Notiz redemandée)
    // La trace du contrôle voyage DANS la Notiz : elle entre au Verlauf avec
    // le nom de celui qui libère, par la porte qui existe déjà.
    const notizMitPruefung = hinweisNotiz(ukMussPruefen ? pruefungNotiz(ukErgebnis, notiz) : notiz, hinweise, hinweisGrund);   // R3.4 F1 : la note « trotz Hinweis » entre au Verlauf avec la Notiz
    // §F — la question vient APRÈS les gardes (on ne demande pas de confirmer
    // un acte qui n'aurait pas lieu) et AVANT le magasin. La Notiz est déjà
    // Pflicht à l'écran : on la RAPPELLE, on ne la redemande pas.
    // PAS de mot d'irréversibilité : la décision se reprend — les deux portes
    // de retour (`wiederOeffnen`, `korrigieren`) sont dans ce même fichier.
    if (!await frage({ folgen: folgeFuer("kf_frei", { a, betrag: b }),
      titel: tt("Anfrage freigeben?"),
      text: `${wer} · ${schichtLabel} · ${euro(b)}`,
      details: [
        a.betragVorschlag != null && Math.abs(b - a.betragVorschlag) >= 0.005
          ? `${tt("Vorschlag")}: ${euro(a.betragVorschlag)} → ${tt("Freigegeben")}: ${euro(b)}` : "",
        `${tt("Notiz")}: „${clean(notiz)}“`,
        ukMussPruefen ? `${tt("Unterkunft-Prüfung")}: ${tt(pruefungLabel(ukErgebnis))}` : "",
        ...hinweise.map((h) => `⚠ ${tt(h.text)}`),
        tt("Die Entscheidung kann später mit einem Grund zurückgenommen werden."),
      ].filter(Boolean).join("\n"),
      gefahr: true,
      okLabel: tt("Ja, freigeben"),
    })) return;
    // BUGS-947 S146-5 — ZERO BAUSTELLE COCHEE N EST PAS UNE LIBERATION. Quand
    // la demande sert PLUSIEURS chantiers, l ecran offre de restreindre ; tout
    // decocher envoyait `freigegebenFuer: []`, et rien dans `tuAnnehmen` ne le
    // lisait. L argent partait donc libere POUR AUCUN chantier — une depense
    // qui ne se rattache a rien et que la rentabilite ne retrouve nulle part.
    // Ne pas restreindre se dit en cochant tout, jamais en ne cochant rien.
    if ((a.baustellen?.length || 0) > 1 && nurFuer.size === 0) {
      toast && toast(tt("Aufteilung: mindestens eine Baustelle wählen"), "warn");
      return;
    }
    setBusy(true);
    // R3.4 (Kraftstoff zu langsam) : ✓ dès que L'ÉCRITURE de la Freigabe a
    // passé (`geschrieben`) ; les avis (Mitarbeiter, surveillance) et le
    // Verlauf suivent sans retenir la carte. Le verrou d'entrée reste tenu
    // jusqu'au bout : un second clic n'écrit jamais une seconde fois.
    let quittiert = false;
    const fertig = (r) => {
      if (quittiert) return;
      quittiert = true;
      const q = freigabeQuittung(r, { offline: istOffline(), wartet: fuelreqWartet(), tt }); // P063-F5 : hors ligne, rien n'est encore parti
      toast && toast(q.text);
      if (q.schliessen) { setModus(null); setBusy(false); }
    };
    try {
      fertig(await annehmen({ anfrageId: a.id, betragFreigegeben: b, notiz: notizMitPruefung, doppelGrund,
        freigegebenFuer: (a.baustellen && a.baustellen.length) ? [...nurFuer] : null, fahrtenFreigegeben: a.fahrten && a.fahrten.length ? Object.entries(fahrtWahl).filter(([, w]) => +w > 0).map(([schichtId, wege]) => ({ schichtId, wege: +wege })) : null, fahrtenAbgesagt: tagAbsageAn() && a.fahrten && a.fahrten.length ? abgesagteTage(a, Object.entries(fahrtWahl).filter(([, w]) => +w > 0).map(([schichtId]) => ({ schichtId }))).map((f) => ({ schichtId: f.schichtId, grund: absageGrund[f.schichtId] || "" })) : null, geschrieben: fertig }));
    } catch (e) { if (quittiert) console.warn("[kraftstoff] nach der Freigabe", e); else toast && toast(e.message, "err"); }
    if (quittiert) setModus(null); setBusy(false); } finally { laeuftRef.current = false; }
  };

  const tuAblehnen = async () => { if (laeuftRef.current) return; laeuftRef.current = true; try {
    if (!dateiGeprueft) return toast && toast(tt("Bitte zuerst den hochgeladenen Beleg öffnen"), "warn");
    if (!clean(grund)) { toast && toast(tt("Ablehnungsgrund ist Pflicht"), "warn"); return; }
    // §F — le motif est DÉJÀ saisi à l'écran (Pflicht, ligne au-dessus) : la
    // boîte le relit au décideur au lieu d'ouvrir un second champ pour le même
    // texte. Redemander ce qui vient d'être écrit est la meilleure façon
    // d'apprendre à valider sans lire.
    if (!await frage({ folgen: folgeFuer("kf_nein", { a }),
      titel: tt("Anfrage ablehnen?"),
      text: `${wer} · ${schichtLabel} · ${a.betragVorschlag != null ? euro(a.betragVorschlag) : "—"}`,
      details: [
        `${tt("Ablehnungsgrund")}: „${clean(grund)}“`,
        tt("Der Mitarbeiter wird mit deinem Grund benachrichtigt. Die Entscheidung steht mit deinem Namen im Verlauf."),
        tt("Die Entscheidung kann später mit einem Grund zurückgenommen werden."),
      ].join("\n"),
      gefahr: true,
      okLabel: tt("Ja, ablehnen"),
    })) return;
    setBusy(true);
    let quittiert = false;   // R3.4 : même contrat que `tuAnnehmen` — l'écran confirme à l'écriture
    const fertig = () => {
      if (quittiert) return;
      quittiert = true;
      toast && toast(kfWort("✕ " + tt("Anfrage abgelehnt — der Mitarbeiter wurde benachrichtigt")));
      setModus(null); setBusy(false);
    };
    try {
      await ablehnen({ anfrageId: a.id, grund, geschrieben: fertig });
      fertig();
    } catch (e) { if (quittiert) console.warn("[kraftstoff] nach der Ablehnung", e); else toast && toast(e.message, "err"); }
    if (!quittiert) setBusy(false); } finally { laeuftRef.current = false; }
  };

  // 04.09.2026 — rouvrir un refus : la demande retourne dans la file, avec
  // son motif. Le magasin refuse sans droit, sans motif et sur mois clos ;
  // l'écran dit le refus au lieu de l'avaler.
  const tuWiederOeffnen = async () => {
    if (!clean(revGrund)) { toast && toast(tt("Grund ist Pflicht"), "warn"); return; }
    setBusy(true);
    try {
      await wiederOeffnen({ anfrageId: a.id, grund: revGrund });
      toast && toast(kfWort("↩ " + tt("Entscheidung zurücknehmen") + " — " + tt("Erledigt")));
      setModus(null); setRevGrund("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  const tuKorrigieren = async () => {
    const b = parseFloat(String(revBetrag).replace(",", "."));
    if (!(b >= 0)) { toast && toast(tt("Freigegebenen Betrag angeben"), "warn"); return; }
    if (!clean(revGrund)) { toast && toast(tt("Grund ist Pflicht"), "warn"); return; } if (!(await korrekturKonfirmierung({ a, b, revGrund, wer, schichtLabel, schwelleProzent, schwelleBereit }))) return; // RELECTURE LOT C : collee a la ligne existante, rien ne bouge
    setBusy(true);
    try {
      const r = await korrigieren({ anfrageId: a.id, betragNeu: b, grund: revGrund, stand: revStandRef.current ?? freigabeStand(a) });
      toast && toast(kfWort("✎ " + tt("Freigegeben") + " " + euro(r && r.betragNeu != null ? r.betragNeu : b)));
      setModus(null); setRevGrund("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  // §4.3 — LE PLAUSIBILITÄTS-SCORE, sur la carte où la décision se prend.
  // Il ne refuse rien : il dit où regarder d'abord, et chaque point porte
  // son motif. Ce qui n'est pas fourni ne produit aucun soupçon.
  // AUDIT G06 : les cinq derniers points lisaient des champs que rien
  // n'ecrit — les regles ne se declenchaient jamais. Ce que le module
  // SAIT se calcule desormais depuis la liste complete des Anfragen.
  const plausi = plausibilitaet(a, {
    belegBetrag: a.belegBetrag ?? (a.beleg && a.beleg.belegBetrag),
    belegDatum: a.belegDatum ?? (a.beleg && a.beleg.createdAt),
    schichtDatum: (a.schichtInfo && a.schichtInfo.datum) || "",
    fahrzeugKraftstoff: ((fahrzeuge || []).find((f) => f.id === a.fahrzeugId) || {}).kraftstoff,
    ...plausiUmfeldAus(a, alleAnfragen, {
      schichtBestaetigt: a.schichtBestaetigt, fgFahrzeuge: a.fgFahrzeuge,
      // S-078 : ce que le PLAN dit AUJOURD'HUI de cette Schicht.
      schichtEntfaellt: entfaellt ? tt(entfaellt.grundLabel) : "" }) });

  return (
    /* 13.10.2026 · K16 (levier des ancres, paquet 3) — QUELLE DEMANDE EST CETTE CARTE.
       Mesuré : les gestes du Drehbuch qui décident d'une demande de Kraftstoff étaient
       écartés de l'écran parce que l'ancre du bouton (annehmen, ablehnen, beleg) est la
       MÊME chaîne sur chaque carte de la liste, et que plusieurs demandes sont ouvertes
       en même temps : cliquer la première visible viserait une autre personne et un
       autre montant. Même règle qu'au statut de trajet et à la grille : l'ancre reste
       stable, l'identité vit à côté, et le joueur vise la carte puis son bouton dans un
       seul sélecteur. L'identité est celle que les portes emploient déjà (anfrageId). */
    <div className={"kf-item " + (entfaellt ? "rot" : st.farbe)} data-anker="kraftstoff.anfrage"
      data-anfrage={a.id} data-such-key={"anfrage:" + a.id} data-ma={a.maId || ""} data-baustelle={(a.schichtInfo && a.schichtInfo.baustelle) || ""} data-datum={String(anfrageZeitpunkt(a) || "").slice(0, 10)}>
      {/* S-078 — la mission n'a plus lieu. On le dit AVANT les deux boutons,
          on ne retire pas la demande : c'est une décision, pas une purge. */}
      {entfaellt &&
        <div className="warn-gross" style={{ marginBottom: 8 }} role="alert">
          🚫 <b>{tt("Schicht findet nicht statt")}</b> — {tt(entfaellt.grundLabel)}.
          {" "}{tt("Die Anfrage ist gegenstandslos geworden und braucht eine Entscheidung — sie wird nicht automatisch entfernt.")}
        </div>}
      <div className="kf-item-h">
        <b className="kf-item-t" data-anker={a.status === "eingereicht" ? "kraftstoff.anfrage.wartet" : undefined}>{a.name || a.maId}</b>
        <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
        {/* n°478 (12.10.2026, constat VT2609 n°33) — LE STATUT DISAIT ENCORE
            « EINGEREICHT » PENDANT QUE LA DÉCISION PARTAIT. Mesuré au LAUF :
            plus de quarante-six secondes entre le toast « Angenommen » et le
            statut à jour, parce que la porte écrit l'argent PUIS la
            surveillance, le journal et les cloches avant de rendre la main.
            Rien ne le disait : les boutons grisaient, et c'est tout. Un écran
            qui n'a pas changé se relit comme un écran qui n'a rien fait, et le
            décideur rouvre la carte pour recommencer. Le jeton dit donc
            l'instant, à côté du statut qu'il explique. */}
        {busy && <span className="kf-chip blau" data-anker="kraftstoff.anfrage-in-arbeit">
          ⏳ {tt("Wird gesendet …")}</span>}
        {offen && plausi.stufe !== "plausibel" &&
          <span className={"kf-chip " + (plausi.stufe === "kritisch" ? "rot"
            : plausi.stufe === "ungewoehnlich" ? "orange" : "grau")}
          title={plausi.punkte.map((p) => "• " + tt(p.grund)).join(String.fromCharCode(10))}>
            {tt(PLAUSI_WORT[plausi.stufe])}</span>}
        <span className="kf-item-d">{tsLabel(a.createdAt)}{geraeteZeitHinweis(a, tt) && <em className="kf-klein" data-anker="kraftstoff.anfrage-geraetezeit">{` · ${geraeteZeitHinweis(a, tt)}`}</em>}</span>
      </div>
      {offen && plausi.punkte.length > 0 &&
        <div className="kf-item-z" style={{ flexWrap: "wrap", gap: 4 }}>
          {plausi.punkte.map((p, i) => (
            <span key={i} className={"kf-chip " + (p.schwere === "hoch" ? "rot" : "orange")}>
              {tt(p.grund)}</span>))}
        </div>}
      <div className="kf-item-g">
        {a.nachtraeglich && <span className="kf-chip orange" data-anker="kraftstoff.anfrage-nachtraeglich">⚠ {tt("Nachträglich, zu prüfen")}: {euro(a.nachtraeglich.betrag)} · {String(a.nachtraeglich.liter).replace(".", ",")} l{a.nachtraeglich.getanktAm ? " · " + datumKurz(a.nachtraeglich.getanktAm) : ""}{motivInfo(a.motiv) ? " · " + tt(motivInfo(a.motiv).wort) : ""} </span>}{a.belegVerlustGemeldet && !a.belegVerlust && <span className="kf-chip orange" data-anker="kraftstoff.anfrage-verlust-gemeldet">⚠ {tt("Beleg verloren gemeldet")}: „{a.belegVerlustGemeldet.grund}“ </span>}{a.zurueckgezogen && <span className="kf-chip grau" data-anker="kraftstoff.anfrage-zurueckgezogen">{tt("Vom Mitarbeiter zurückgezogen")} </span>}
        {a.besonderheit
          ? <>⭐ {tt("Besonderheit")}: „{a.besonderheitGrund}“</>
          : <>🛠 {tt("Schicht")}: {(a.schichtInfo && `${a.schichtInfo.baustelle} · ${tt(a.schichtInfo.tagLabel || "")} ${a.schichtInfo.datum || ""} · ${a.schichtInfo.uhrzeit || ""}`) || "—"}</>}
      </div>
      <div className="kf-route sm">
        {routenPunkte(a).map((p, i) => (
          <div key={i} className={"kf-pt " + p.art}>
            <i>{p.art === "start" ? "●" : p.art === "ziel" ? "◉" : "○"}</i>
            <span>{p.adresse}{p.grund ? (kfDesignAn() ? <em>{p.grund}</em> : <em> — {p.grund}</em>) : null}</span>
          </div>
        ))}
        {a.hinRueck && <div className="kf-pt rueck"><i>↩</i><span>{tt("… und zurück")}</span></div>}
      </div>
      <div className="kf-item-z">
        <span>{fahrzeugLabel(a, fahrzeuge)}</span>
        {a.korrektur && a.status === "eingereicht" && <span className="kf-chip orange" data-anker="kraftstoff.anfrage-korrigiert" title={tt("Vom Mitarbeiter korrigiert — du siehst die neue Fassung; die Änderung steht im Verlauf")}>{tt("korrigiert")}{+a.korrektur.anzahl > 1 ? " ×" + a.korrektur.anzahl : ""}</span>}{/* HOTFIX TANK (C) 13.11 */}{tuevHinweis(a, fahrzeuge) && <span className="kf-chip rot">{tuevHinweis(a, fahrzeuge)}</span>}{schonFrei && <span className="kf-chip rot" data-anker="kraftstoff.schicht-schon-freigegeben">⚠ {tt("Schicht schon bezahlt")}: {euro(schonFrei.betragFreigegeben ?? 0)}</span>}{ohneFahrzeug && <span className="kf-chip orange" data-anker="kraftstoff.anfrage.kein-fahrzeug" title={ohneFahrzeugText}>⚠ {tt("Kein Fahrzeug im Plan")}</span>}
        {fahrtenText(fahrtenDerAnfrage(a)) && <span data-testid="kf-lt-fahrten">{fahrtenText(fahrtenDerAnfrage(a))}</span>}{fahrtenFreigabeAbweichung(a) && <span className="kf-chip gruen" data-testid="kf-lt-fahrten-frei" data-anker="kraftstoff.fahrten-freigegeben">✓ {tt("freigegeben")}: {fahrtenFreigabeAbweichung(a)}</span>}{a.kmBerechnet != null
          ? <span>≈ {String(a.kmBerechnet).replace(".", ",")} km</span>
          : a.nachtraeglich ? null : <span>{tt("Kilometer noch nicht berechnet")}</span>}
        {alleDateien.map((id, i) => (
          <DateiLink key={id} dateiId={id}
            name={(a.dateiNamen && a.dateiNamen[i]) || (i === 0 ? a.dateiName : null) || `${tt("Dokument")} ${i + 1}`}
            onOpened={() => setGeoeffnet((s) => new Set([...s, id]))} />
        ))}
        {alleDateien.length > 0 && !dateiGeprueft &&
          <span className="kf-chip orange">{alleDateien.length > 1
            ? `${tt("Vor der Entscheidung öffnen")} (${alleDateien.filter((id) => geoeffnet.has(id)).length}/${alleDateien.length})`
            : tt("Vor der Entscheidung öffnen")}</span>}
      </div>

      {/* WORTLAUT 269 — TANKGELD ODER UNTERKUNFT. Le bloc ne s'ouvre que
          si les exemples de la Chefin sont atteints (plusieurs jours, un
          montant qui doit attirer l'attention), le repos en jeu, ou un lit
          déjà là. Il ne refuse rien : il dit ce que coûte la route tous les
          jours, ce qu'il resterait avec une Unterkunft, et jusqu'où elle
          vaut la peine. */}
      {/* Concept du 30.09, §7 : « Chaque demande affiche les montants déjà
          autorisés et versés pour la mission. » La période est celle de la
          décision Unterkunft, sinon la semaine ; le budget n'existe que si
          une Unterkunft l'a dit. */}
      {offen && pruefung && pruefung.mission
        && (pruefung.mission.freigegebenEuro > 0 || pruefung.mission.budgetEuro != null) && (
        <div className="kf-item-z" data-anker="kraftstoff.anfrage.mission">
          <span>{pruefung.mission.zeitraum.quelle === "unterkunft"
            ? `${tt("Einsatz mit Unterkunft")} ${pruefung.mission.zeitraum.von} → ${pruefung.mission.zeitraum.bis}`
            : tt("Diese Woche, gleiche Baustelle")}</span>
          <span>{`${tt("bereits freigegeben")}: ${euro(pruefung.mission.freigegebenEuro)}`}</span>
          <span>{`${tt("ausgezahlt")}: ${euro(pruefung.mission.ausgezahltEuro)}`}</span>
          {pruefung.mission.budgetEuro != null &&
            <span className={"kf-chip " + (pruefung.mission.ueberBudget ? "rot" : "gruen")}>
              {`${tt("Tank-Budget")}: ${euro(pruefung.mission.budgetEuro)}`}</span>}
        </div>
      )}
      {offen && pruefung && pruefung.aktiv && (
        <div className={"kf-uk-pruef " + (pruefung.stufe === "hoch" ? "hoch" : "hinweis")}
          data-anker="kraftstoff.anfrage.unterkunft-pruefung" role="note">
          <div className="kf-uk-pruef-t">
            🏠 <b>{tt("Tankgeld oder Unterkunft prüfen")}</b>
            <span className={"kf-chip " + (pruefung.stufe === "hoch" ? "rot" : "orange")}>
              {tt(pruefung.stufe === "hoch" ? "dringend" : "Hinweis")}</span>
          </div>
          <ul className="kf-uk-pruef-l">
            {pruefung.gruende.map((g) => <li key={g}>{g}</li>)}
          </ul>
          {pruefung.vergleich && pruefung.vergleich.bekannt &&
            <div className="hint">{pruefung.vergleich.formel}</div>}
          {/* 01.10.2026 — LE LIT D'UN AUTRE CHANTIER, NOMMÉ SANS REPROCHE.
              Avant, cette carte écrivait « Unterkunft vorhanden (X), trotzdem
              Tank für n Tage » à un homme qui n'a PAS de lit ici : un
              reproche faux, devant celui qui libère l'argent. Le fait reste
              utile — la route part de ce logement, et on ne va pas en
              chercher un second sans le savoir — mais il n'accuse plus. */}
          {pruefung.andereBaustelle &&
            <div className="hint" data-anker="kraftstoff.anfrage.unterkunft-pruefung.andere-baustelle">
              {`${tt("Unterkunft vorhanden, aber für eine andere Baustelle")}: ${pruefung.andereBaustelle.name}`
                + `${pruefung.andereBaustelle.baustelle ? ` (${pruefung.andereBaustelle.baustelle})` : ""}`
                + ` — ${tt("die Fahrt beginnt dort, nicht zu Hause; das ist kein Vorwurf")}`}
            </div>}
          {pruefung.geprueft &&
            <div className="hint" data-anker="kraftstoff.anfrage.unterkunft-pruefung.geprueft">
              {`${tt("Unterkunft-Entscheidung")}: ${tt(pruefung.geprueft.wahl === "fahrt" ? "Fahrt" : "Unterkunft")}`}
              {pruefung.geprueft.von ? ` · ${tt("entschieden von")} ${pruefung.geprueft.von}` : ""}
              {pruefung.geprueft.am ? ` ${tt("am")} ${pruefung.geprueft.am}` : ""}
            </div>}
          <div className="hint">{tt("Nicht nur die Chefin: diese Prüfung macht, wer freigibt. Vergleich im Modul Unterkunft → Entscheidung.")}</div>
        </div>
      )}

      {/* ---- Les DEUX montants, toujours côte à côte (§2.3) ---- */}
      <div className="kf-lt-betraege">
        <div className="kf-lt-b">
          <span className="kf-k">{tt("Vorschlag")}</span>
          <b>{a.betragVorschlag != null ? euro(a.betragVorschlag) : "—"}</b>
        </div>
        <div className="kf-lt-b frei">
          <span className="kf-k">{tt("Freigegeben")}</span>
          {offen && darfEntscheiden
            ? <ZahlFeld className="inp kf-betrag" min="0" geld
                value={betrag} placeholder={tt("Betrag €")}
                onChange={(e) => setBetrag(e.target.value)} />
            : <b>{a.betragFreigegeben != null ? euro(a.betragFreigegeben) : "—"}</b>}
        </div>
      </div>

      {!offen && a.bearbeitungNotiz && <div className="hint">📝 {a.bearbeitungNotiz}</div>}
      {a.status === "abgelehnt" && a.ablehnungsgrund &&
        <div className="kf-abl">✕ {tt("Ablehnungsgrund")}: {a.ablehnungsgrund}</div>}

      {/* 04.09.2026 — L'HISTOIRE DE LA CARTE. Une révision n'efface pas la
          décision d'avant : elle s'écrit dessous, avec son auteur et son
          motif. C'est la même règle que la photo du mois, qui survit à la
          réouverture — sans elle, rouvrir suffirait à faire disparaître le
          passé. */}
      {(a.revisionen || []).map((r) => (
        <div key={r.id} className="hint">
          ↩ {r.betragNeu != null
            ? <>{tt("Korrigieren")}: {r.betragAlt != null ? euro(r.betragAlt) : "—"} → {euro(r.betragNeu)}</>
            : <>{tt("Wieder öffnen")}</>}
          {" — "}{r.grund}{r.akteur ? " · " + r.akteur : ""} <span className="fns">{tsLabel(r.ts)}</span>
        </div>
      ))}

      {/* 04.09.2026 — LA PORTE DE RETOUR, sur la carte TRANCHÉE. */}
      {revidierbar && (
        <div className="kf-lt-akt no-print">
          {modus === null && <>
            {a.status === "abgelehnt" && wiederOeffnen &&
              <button className="btn-ghost sm" data-anker="kraftstoff-wieder-oeffnen" data-id={a.id} onClick={() => setModus("revision")}>
                ↩ {tt("Entscheidung zurücknehmen")}</button>}
            {a.status === "angenommen" && korrigieren &&
              <button className="btn-ghost sm" data-anker="kraftstoff-freigabe-korrigieren" data-id={a.id} onClick={() => { revStandRef.current = freigabeStand(a); setModus("revision"); }}>
                ✎ {tt("Freigegeben")} — {tt("Korrigieren")}</button>}
          </>}
          {modus === "revision" && <div className="kf-lt-form">
            {a.status === "angenommen" && <>
              <label className="lbl">{tt("Freigegeben")}</label>
              <ZahlFeld className="inp kf-betrag" min="0" geld
                value={revBetrag} placeholder={tt("Betrag €")}
                onChange={(e) => setRevBetrag(e.target.value)} />
            </>}
            <label className="lbl" {...bezug("kfl-1").lbl}>{tt("Grund (Pflicht)")}</label>
            <textarea {...bezug("kfl-1").feld} className="inp ta" rows={2} value={revGrund}
              placeholder={tt("Begründung")}
              onChange={(e) => setRevGrund(e.target.value)} />
            <FolgenTor geste="haus" folge={a.status === "abgelehnt" ? folgeFuer("kf_wieder", { a }) : folgeFuer("kf_korrigieren", { a, betrag: revBetrag })} />
            <div className="kf-lt-akt">
              <button className="bst-ok" disabled={busy || !clean(revGrund)}
                title={clean(revGrund) ? "" : tt("Grund ist Pflicht")}
                onClick={a.status === "abgelehnt" ? tuWiederOeffnen : tuKorrigieren}>
                {/* n°478 : le bouton dit l'instant, comme le jeton du statut. */}
                {busy ? <>⏳ {tt("Wird gesendet …")}</>
                  : a.status === "abgelehnt" ? <>↩ {tt("Wieder öffnen")}</> : <>✎ {tt("Speichern")}</>}
              </button>
              <button className="btn-ghost sm" disabled={busy} onClick={() => { setModus(null); setRevGrund(""); }}>{tt("Abbrechen")}</button>
            </div>
          </div>}
        </div>
      )}

      {/* 05.09.2026 · S71 — LE DROIT RETIRÉ, DIT LÀ OÙ LE GESTE A LIEU.
          La demande RESTE LISIBLE (le récit l'exige : « le fil reste lisible
          mais devient nurLesen pour lui ») ; ce sont les deux décisions
          d'argent qui partent, avec le mot qui dit pourquoi. Le magasin
          refuse de toute façon (`entscheidungsRechtFehler`) — l'écran ne fait
          que ne pas promettre. */}
      {offen && !darfEntscheiden && (
        <div className="kf-lt-akt no-print">
          <span className="kf-chip rot">🔒 {tt("Kein Schreibrecht „Kraftstoff“ — Freigabe und Ablehnung sind entzogen.")}</span>
        </div>
      )}
      {/* TRAIN 5 — LE NACHFASSEN, LA OU LA DEMANDE ATTEND.
          · le DECIDEUR voit le dernier regard : quand, et qui, a pointe ;
          · qui PEUT pointer sans pouvoir decider (le QM) recoit le bouton —
            et rien d autre : la decision reste au domaine `kraftstoff` ;
          · qui ne peut NI decider NI pointer lit le motif, une phrase
            constante qui nomme le droit (meme cle que la QM-Uebersicht).
          Le decideur ne se voit pas offrir de se relancer lui-meme. */}
      {offen && (nachgefasst || onNachfassen || nachfassVerweigert) && (
        <div className="kf-lt-akt" data-anker="kraftstoff.anfrage.nachfassen-zone">
          <NachfassMarke eintrag={nachgefasst} anker="kraftstoff.anfrage.nachgefasst" />
          {onNachfassen && <>
            <button type="button" className="btn-ghost sm no-print" disabled={busy}
              data-anker="kraftstoff.anfrage.nachfassen" data-anfrage={a.id}
              onClick={async () => {
                setBusy(true);
                try {
                  const r = await onNachfassen(a);
                  toast && toast(tt(r && r.wiederholung ? "Schon nachgefasst — nichts Neues geschickt."
                    : r && r.gelaeutet ? "Nachgefasst ✓" : "Nachgefasst — die Erinnerung ist nicht zugestellt."));
                } catch (e) { toast && toast(tt((e && e.message) || "Nachfassen fehlgeschlagen"), "err"); }
                setBusy(false);
              }}>🔔 {tt("Nachfassen")}</button>
            <span className="fns">{tt("Nachfassen erinnert — es entscheidet nicht.")}</span>
          </>}
          {nachfassVerweigert &&
            <span className="kf-chip" data-anker="kraftstoff.anfrage.nachfassen-verweigert">
              {tt("Keine Berechtigung: eine Erinnerung schickt nur, wer das Nachfassen schreiben darf.")}</span>}
        </div>
      )}
      {offen && darfEntscheiden && hinweise.length > 0 && (
        <div className="kf-abl" role="alert" data-anker="kraftstoff.anfrage.fahrer-hinweis"
          style={{ background: "var(--kf-hinweis-fl, #FFF6E9)", color: "var(--kf-hinweis-tx, #8A4B00)" }}>
          {hinweise.map((h) => <div key={h.code}>⚠ {tt(h.text)}</div>)}
        </div>
      )}
      {offen && darfEntscheiden && (
        <div className="kf-lt-akt no-print">
          {modus === null && <>
            {/* T44 · HF3.b (demande du propriétaire 16:20Z) : le choix des jours est VISIBLE
                AVANT « Annehmen », derrière `kraftstoff:tage_vor_annehmen`. AUS = la carte
                d'aujourd'hui, octet pour octet. MÊME composant, MÊME état que le formulaire :
                ce qui est coché ici est ce que « Annehmen » reprend — jamais deux choix qui
                divergent — et la porte juge comme avant. */}
            {tageVorAnnehmenAn() && <div data-anker="kraftstoff.anfrage.tage-vor-annehmen">
              <FreigabeFahrten anfrage={a} wahl={fahrtWahl} onChange={(w, nb) => { setFahrtWahl(w); if (nb != null) setBetrag(String(nb)); }} />
            </div>}
            {/* S38 (11.09.2026) — ces deux boutons décident de l'ARGENT. Leur
                refus reprend mot pour mot la phrase que la garde du clic
                envoie déjà en toast (l.99 et l.132) : une seule source, et
                l'homme lit avant de cliquer ce qu'il aurait lu après. */}
            <button className="bst-ok" disabled={!dateiGeprueft}
              title={dateiGeprueft ? "" : tt("Bitte zuerst den hochgeladenen Beleg öffnen")}
              data-anker="kraftstoff.anfrage.annehmen" onClick={() => setModus("annehmen")}>✓ {tt("Annehmen")}</button>
            <button className="bst-nein" disabled={!dateiGeprueft}
              title={dateiGeprueft ? "" : tt("Bitte zuerst den hochgeladenen Beleg öffnen")}
              data-anker="kraftstoff.anfrage.ablehnen" onClick={() => setModus("ablehnen")}>✕ {tt("Ablehnen")}</button>
          </>}
          {modus === "annehmen" && <div className="kf-lt-form">
            {ohneFahrzeug && <div className="kf-abl" role="note" data-anker="kraftstoff.anfrage.kein-fahrzeug.hinweis" style={{ background: "var(--kf-hinweis-fl, #FFF6E9)", color: "var(--kf-hinweis-tx, #8A4B00)" }}>⚠ {ohneFahrzeugText}</div>}
            <FreigabeFahrten anfrage={a} wahl={fahrtWahl} onChange={(w, nb) => { setFahrtWahl(w); if (nb != null) setBetrag(String(nb)); }} />{tagAbsageAn() && <TagAbsageGruende anfrage={a} wahl={fahrtWahl} gruende={absageGrund} onChange={setAbsageGrund} />}{(a.baustellen && a.baustellen.length > 1) && <>
              <label className="lbl">{tt("Kraftstoff freigeben für (Baustellen einschränken):")}</label>
              {a.baustellen.map((bb) => (
                <label key={bb.schichtId} className="chk" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <input type="checkbox" checked={nurFuer.has(bb.schichtId)}
                    onChange={() => setNurFuer((s) => { const n = new Set(s); if (n.has(bb.schichtId)) n.delete(bb.schichtId); else n.add(bb.schichtId); return n; })} />
                  {bb.baustelle}{bb.primaer ? " ★" : ""}
                </label>
              ))}
            </>}
            {(() => {
              const b = parseFloat(String(betrag).replace(",", "."));
              const vs = a.betragVorschlag;
              const diff = (b >= 0 && vs != null) ? Math.round((b - vs) * 100) / 100 : null;
              if (diff == null || Math.abs(diff) < 0.005) return null;
              return <div className="kf-abl" style={{ background: "var(--kf-hinweis-fl, #FFF6E9)", color: "var(--kf-hinweis-tx, #8A4B00)" }}>
                ⚠ {tt("Abweichung zum Vorschlag")}: {diff > 0 ? "+" : ""}{euro(diff)} — {tt("bitte unten begründen (für Teamleitung/GF/Administrator sichtbar).")}
              </div>;
            })()}
            {(() => {
              const b = parseFloat(String(betrag).replace(",", "."));
              const abweicht = b >= 0 && a.betragVorschlag != null && Math.abs(b - a.betragVorschlag) >= 0.005;
              return <label className="lbl" {...bezug("kfl-2").lbl}>{abweicht
                ? tt("Begründung der Abweichung (Pflicht — warum weicht der gesendete Betrag vom Vorschlag ab?)")
                : tt("Bearbeitungs-Notiz (Pflicht — dokumentiert die Annahme)")}</label>;
            })()}
            <textarea {...bezug("kfl-2").feld} className="inp ta" rows={2} value={notiz}
              placeholder={tt("z. B. Materialfahrt bestätigt, Betrag auf Standardroute angepasst …")}
              onChange={(e) => setNotiz(e.target.value)} />
            {/* WORTLAUT 269 — le contrôle AVANT l'Überweisung. Quatre réponses,
                aucune n'impose le logement : il faut avoir regardé. */}
            {ukMussPruefen && (
              <fieldset className="kf-uk-wahl" data-anker="kraftstoff.anfrage.unterkunft-pruefung.wahl">
                <legend className="lbl">{tt("Unterkunft-Prüfung (Pflicht vor dem Senden)")}</legend>
                {PRUEFUNG_ERGEBNISSE.map((o) => (
                  <label key={o.key} className="chk" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <input type="radio" name={"uk-pruef-" + a.id} value={o.key}
                      checked={ukErgebnis === o.key} onChange={() => setUkErgebnis(o.key)} />
                    {tt(o.label)}
                  </label>
                ))}
              </fieldset>
            )}
            {hinweise.length > 0 && <>
              <label className="lbl" {...bezug("kfl-3").lbl}>{tt("Trotz Hinweis freigeben — kurze Begründung (Pflicht)")}</label>
              <input {...bezug("kfl-3").feld} className="inp" value={hinweisGrund} data-anker="kraftstoff.anfrage.fahrer-hinweis.grund"
                placeholder={tt("z. B. Beifahrer, Führerschein liegt vor")} onChange={(e) => setHinweisGrund(e.target.value)} />
            </>}
            <div className="kf-lt-akt">
              <button className="bst-ok" disabled={busy || !!ukFehlt || (hinweise.length > 0 && !clean(hinweisGrund))} title={ukFehlt ? tt(ukFehlt) : ""}
                onClick={tuAnnehmen}>
                {busy ? <>⏳ {tt("Wird gesendet …")}</>
                  : <>✓ {tt("Annehmen & senden")} {(() => { const b = parseFloat(String(betrag).replace(",", ".")); return b >= 0 ? "· " + euro(b) : ""; })()}</>}
              </button>
              <button className="btn-ghost sm" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}
          {modus === "ablehnen" && <div className="kf-lt-form">
            <label className="lbl" {...bezug("kfl-4").lbl}>{tt("Ablehnungsgrund (Pflicht — der Mitarbeiter sieht ihn)")}</label>
            <textarea {...bezug("kfl-4").feld} className="inp ta" rows={2} value={grund}
              placeholder={tt("z. B. Privatfahrten werden nicht erstattet …")}
              onChange={(e) => setGrund(e.target.value)} />
            <div className="kf-lt-akt">
              <button className="bst-nein solid" disabled={busy} onClick={tuAblehnen}>
                {busy ? <>⏳ {tt("Wird gesendet …")}</> : <>✕ {tt("Ablehnen")}</>}</button>
              <button className="btn-ghost sm" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}
        </div>
      )}
    </div>
  );
}

export default function LeitstandAnfragen({ wochenFilter = null, lt, fahrzeuge, toast, weeks = [], drole = null,
  schreibRechte = null, unterkunftKontext = null, schwelleProzent = null, schwelleBereit = true }) {
  // 04.09.2026 — le droit se lit dans la matrice, jamais dans une liste
  // recopiée à l'écran : c'est le domaine `kraftstoff` qui décide des
  // Anfragen, donc c'est lui qui décide de les rouvrir. Le magasin refuse de
  // toute façon — l'écran ne fait que ne pas promettre.
  //
  // 05.09.2026 · S71 — LA MATRICE SE LISAIT SANS LA SURCHARGE DE LA MAISON.
  // `darfSchreiben(bereich, drole)` sans troisième argument retombe TOUJOURS
  // sur la liste STANDARD : le tableau SCHREIBRECHTE des Stammdaten — celui
  // par lequel la Geschäftsführung retire le domaine à quelqu'un — n'était
  // donc lu nulle part sur cet écran. Le retrait mordait dans les Stammdaten
  // et laissait ici tous les boutons armés. La surcharge descend maintenant
  // depuis l'hôte (App → KraftstoffLeitstand → ici) et vaut pour la révision
  // ET pour les deux décisions d'argent.
  const rechte = schreibRechte || (lt && lt.schreibRechte) || null; useSinnMelden("kraftstoff_plausibilitaet", plausibilitaetKonstate, lt && Array.isArray(lt.anfragen) ? { anfragen: lt.anfragen, bewerte: (a) => plausibilitaet(a, { belegBetrag: a.belegBetrag ?? (a.beleg && a.beleg.belegBetrag), belegDatum: a.belegDatum ?? (a.beleg && a.beleg.createdAt), schichtDatum: (a.schichtInfo && a.schichtInfo.datum) || "", fahrzeugKraftstoff: ((fahrzeuge || []).find((f) => f.id === a.fahrzeugId) || {}).kraftstoff, ...plausiUmfeldAus(a, lt.anfragen, { schichtBestaetigt: a.schichtBestaetigt, fgFahrzeuge: a.fgFahrzeuge }) }) } : null);   // Z1 fix 4 (zwilling:alle_sinne_1213, AUS : rien n'est bâti ni envoyé) : le score du module → file du Zwilling
  // R3.4 · F1 — le permis et les périodes du parc, par la MÊME requête (et le
  // même cache) que l'écran Fuhrpark. Non lu ou refusé → `null` : la carte ne
  // dit rien plutôt que « kein Führerschein » pour tout le monde.
  const fpQ = useQuery({ queryKey: ["fuhrpark", "uebersicht"], queryFn: () => fuhrparkRepository.uebersicht() }, queryClient);   // le client de l'app nommé : la carte se rend aussi hors Provider (bancs SCHIRM)
  const fahrerDaten = fpQ.isSuccess && fpQ.data
    ? { fuehrerscheine: fpQ.data.fuehrerscheine || null, zuordnungen: fpQ.data.zuordnungen || null } : null;
  const darfEntscheiden = darfSchreiben("kraftstoff", drole, rechte);
  const darfRevidieren = darfEntscheiden;
  // TRAIN 5 — LE DROIT DE POINTER se demande a la MEME matrice, avec la MEME
  // surcharge : c est ce que `torWache("nachfassen")` jugera a la porte.
  // On l offre a qui pointe SANS decider ; le decideur, lui, decide.
  const darfNachfassen = darfSchreiben("nachfassen", drole, rechte);
  const [nachfassStand, setNachfassStand] = useState(0);
  const regarde = useNachfassRegarde("tankanfrage", nachfassStand) || {};
  const nachfassenFuer = async (a) => {
    // L age part du DERNIER regard ecrit par la porte, jusqu a maintenant.
    const lage = antwortLage({ art: "tankanfrage", status: a.status, ts: a.createdAt,
      nachgefasstAm: (regarde[String(a.id)] || {}).ts || null }, { jetzt: new Date() });
    const r = await nachfassenRepository.nachfassen({
      art: "tankanfrage", refId: a.id, werkstunden: lage.werkstunden });
    const gelaeutet = await nachfassGlockeLaeuten(r);
    setNachfassStand((n) => n + 1);
    return { ...r, gelaeutet };
  };
  const sortiert = leitstandSortiert(lt.anfragen), gezeigt = wochenFilter ? wochenFilter.nur(sortiert) : sortiert; const [ordnung, setOrdnung] = useZeitOrdnung("anfragen", "tag");   // HOTFIX bureau (Proprietaire 11.11) : Tag / KW / Monat, le jour de la Schicht
  const offen = sortiert.filter((a) => a.status === "eingereicht").length;
  const offeneListe = sortiert.filter((a) => a.status === "eingereicht");
  // S-078 : le plan d'AUJOURD'HUI, contre l'instantané figé au dépôt.
  const entfallen = gegenstandslosIndex({ anfragen: sortiert, weeks });
  // WORTLAUT 269 — la Prüfung de chaque demande ENCORE À DÉCIDER. Ce qui est
  // tranché ne se rejuge pas ici : l'argent est déjà parti ou refusé.
  const uk = unterkunftKontext || {};
  const pruefungVon = (a) => {
    if (!a || a.status !== "eingereicht") return null;
    // BUGS-947 S146-6 — « PAS ENCORE LU » N EST PAS « RIEN ». KraftstoffLeitstand
    // passe `null` a dessein tant que les listes ne sont pas lues (ou apres un
    // echec de lecture) ; ici `uk.unterkuenfte` null donne un lit ABSENT, et la
    // carte pouvait en CONCLURE quelque chose — un reproche affirme sur un trou.
    const tag = tankTagIso(a, weeks);
    const bsRoh = tankBaustelle(a);
    const bs = bsRoh.toLowerCase();
    // 01.10.2026 — LE LIT SE LIT AVEC SA BAUSTELLE, et cet écran la tenait
    // déjà dans la main sans la passer. `maUnterkunftAm` nu rendait le lit
    // d'un AUTRE chantier, et la carte écrivait alors « Unterkunft vorhanden
    // (X), trotzdem Tank für n Tage » à un homme qui n'a PAS de lit ici : un
    // reproche faux, sur une décision d'argent, devant celui qui libère. Elle
    // éteignait aussi son signal de repos alors qu'il roule bien chaque jour.
    const bett = tag && Array.isArray(uk.unterkuenfte)
      ? bettFuerBaustelle(uk.unterkuenfte, a.maId || a.name, tag, bsRoh)
      : { hier: null, andere: null };
    const ent = (uk.entscheidungen || []).find((e) => e && !e.zurueckgenommen
      && clean(e.baustelle).toLowerCase() === bs
      && (clean(e.mitarbeiterId) && clean(a.maId) ? clean(e.mitarbeiterId) === clean(a.maId)
        : gleicherName(e.mitarbeiterName, a.name))
      && clean(e.von).slice(0, 10) <= tag
      && (!clean(e.bis) || tag <= clean(e.bis).slice(0, 10))) || null;
    const p = tankUnterkunftPruefung({ anfrage: a, anfragen: sortiert, weeks,
      unterkunftVorhanden: bett.hier, unterkunftAndereBaustelle: bett.andere,
      entscheidung: ent, regeln: uk.regeln || null });
    // ------------------------------------------------------------
    //  16.10.2026, SECOND TOUR — MON PREMIER CORRECTIF DU S146-6 ETEIGNAIT
    //  TOUTE LA CARTE, et le lot L13 l a mesure sur l arbre d integration : le
    //  banc `w269-tankgeld-oder-unterkunft` ⑰ — dix-neuf clauses, VERT sur la
    //  base — perdait l ancre `kraftstoff.anfrage.unterkunft-pruefung`.
    //
    //  J avais ecrit `if (!Array.isArray(uk.unterkuenfte) ||
    //  !Array.isArray(uk.entscheidungen)) return null;`. Le releve avait raison
    //  sur le fond ; j en ai tire une consequence trop large. Le signal
    //  principal de cette Prüfung — le SEUIL sur le Tank de la semaine — ne
    //  doit RIEN a ces deux listes : il se lit dans les demandes et dans le
    //  plan, que cet ecran tient deja dans la main. Mon garde-fou faisait donc
    //  disparaitre « il faut verifier ou part l argent » exactement pendant que
    //  l ecran charge ses listes. UN SILENCE EST UN PLUS GROS MENSONGE QUE LE
    //  REPROCHE QUE JE VOULAIS ETEINDRE.
    //
    //  Et le reproche, verifie dans `tankgeld.js`, ne pouvait pas naitre d une
    //  liste non lue : `widerspruch` exige un lit CONNU (`!!vorhanden`), et
    //  `geprueft` ne s affiche que s il existe — une liste de decisions non lue
    //  n ecrit donc rien, elle se tait. La SEULE conclusion qu un lit non lu
    //  pouvait porter est la raison de REPOS (`ruhe.hinweis`, batie sur
    //  `!unterkunftVorhanden`) : « il n a pas de lit, donc verifier son repos ».
    //  C est elle, et elle seule, qui se tait quand le lit n est pas lu.
    //
    //  Le niveau (`stufe`) n est pas touche : c est une PRIORITE, pas une
    //  affirmation sur l homme — le garder haut penche vers l attention, jamais
    //  vers l accusation. Et si cette raison etait la SEULE, la carte ne se
    //  montre pas : une carte sans raison n apprend rien.
    //
    //  Le troisieme etat qui manque — « lit INCONNU », distinct de « pas de
    //  lit » — appartient a `src/modules/unterkunft/tankgeld.js`, hors de mon
    //  perimetre. Il est route dans mon rapport.
    // ------------------------------------------------------------
    if (!p || !p.aktiv || Array.isArray(uk.unterkuenfte)) return p;
    if (!(p.ruhe && p.ruhe.hinweis)) return p;
    const gruende = p.gruende.filter((g) => g !== p.ruhe.text);
    if (!gruende.length) return null;
    return { ...p, gruende, ruhe: { ...p.ruhe, hinweis: false } };
  };
  const ukHinweise = offeneListe.filter((a) => { const p = pruefungVon(a); return p && p.aktiv; }).length;
  // §4.3 — LE TRAITEMENT GROUPÉ : ce qui va ensemble se traite d'un bloc.
  const gruppen = gruppierbar(offeneListe);
  // §4.3 — LA PRÉVISION du mois : coût probable, dépassement, véhicules et
  // Baustellen les plus chers, et ce qu'une Fahrgemeinschaft aurait évité.
  // ============================================================
  //  BUGS-947 S146-7 — LE MOIS ET LE JOUR SONT CEUX DE BERLIN.
  //
  //  Le mois de la prevision, le jour ecoule et la longueur du mois venaient
  //  tous du `new Date()` LOCAL du navigateur. Un gestionnaire hors d Allemagne
  //  — ou simplement un poste mal regle — lisait, la nuit du changement de
  //  mois, la prevision du MAUVAIS MOIS : population d un mois, jour de
  //  l autre, et un « depassement » annonce sur une division par un jour qui
  //  n est pas le bon. L entreprise decide, pas le navigateur (etalon n°252) :
  //  on prend le jour calendaire de Berlin, par `berlinTag` (Intl, jamais un
  //  decalage ecrit a la main — l heure d ete se deplace).
  // ============================================================
  const berlinHeute = berlinTag(new Date()) || "";
  const monatBerlin = berlinHeute.slice(0, 7) || monthKey(new Date());
  const tagImMonat = +berlinHeute.slice(8, 10) || new Date().getDate();
  const tageImMonat = /^\d{4}-\d{2}/.test(monatBerlin)
    ? new Date(Date.UTC(+monatBerlin.slice(0, 4), +monatBerlin.slice(5, 7), 0)).getUTCDate()
    : 30;
  // DEFAUT n267 : la population est ce que le mois a ENGAGÉ — le Tankbeleg
  // qui rentre ne fait pas rentrer l'argent parti (voir logic.js).
  const monatAnfragen = genehmigteDesMonats(sortiert, monatBerlin);
  // AUD-D11-301 / AUD-D11-302 (04.11.2026) : « bisher » s'arrête à aujourd'hui (Berlin),
  // et le véhicule le plus cher se nomme par son Kennzeichen, pas par son id.
  const fzName = (id) => { const f = (fahrzeuge || []).find((x) => x.id === id); return f ? f.kennzeichen + (f.name ? " · " + f.name : "") : tt("Fahrzeug (nicht mehr im Fuhrpark)"); };
  const prognose = kraftstoffPrognose(monatAnfragen, { tagImMonat, tageImMonat, heute: berlinHeute, fahrzeugName: fzName });
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("⛽")}</span>
        <span className="sec-t">{tt("ANFRAGEN — FREIGABE")} ({offen} {tt("offen")})</span>
        {entfallen.size > 0 &&
          <span className="kf-chip rot">🚫 {entfallen.size} {tt("ohne Schicht")}</span>}
        {ukHinweise > 0 &&
          <span className="kf-chip orange" data-anker="kraftstoff.anfragen.unterkunft-hinweise">
            🏠 {ukHinweise} {tt("Unterkunft prüfen")}</span>}</div>
      {entfallen.size > 0 &&
        <div className="sec-b">
          <div className="warn-gross" role="alert">
            🚫 <b>{tt("ANFRAGEN OHNE SCHICHT")} ({entfallen.size})</b> — {tt("die Fahrt findet nicht statt. Entscheiden: ablehnen oder trotzdem freigeben — automatisch entfernt wird nichts.")}
          </div>
        </div>}
      {/* §4.3 — la prévision du mois. Une extrapolation, jamais une facture. */}
      {prognose.hochrechnung != null && (prognose.bisher > 0 || prognose.vorab > 0) &&
        <Kurz was={tt("Kosten diesen Monat")} wert={`${euro(prognose.bisher)} · ${tt("geschätzt")} ${euro(prognose.hochrechnung)}`} art="bereich" unten><div className="sec-b">
          <div className="kf-zahlen">
            <div className="kf-zahl"><b className="tnum">{euro(prognose.bisher)}</b>
              <span>{tt("bisher diesen Monat")}</span></div>
            <div className="kf-zahl"><b className="tnum">{euro(prognose.hochrechnung)}</b>
              <span>{tt("hochgerechnet auf den Monat")}</span></div>
            {prognose.vorab > 0 &&
              <div className="kf-zahl" data-anker="kraftstoff.prognose-vorab"><b className="tnum">{euro(prognose.vorab)}</b>
                <span>{tt("bereits freigegeben für kommende Schichten")} ({prognose.vorabAnzahl})</span></div>}
            {prognose.fgPotenzial > 0 &&
              <div className="kf-zahl"><b className="tnum green">{euro(prognose.fgPotenzial)}</b>
                <span>{tt("mit Fahrgemeinschaft vermeidbar")}</span></div>}
            {prognose.teuersteFahrzeuge[0] &&
              <div className="kf-zahl"><b className="tnum">{prognose.teuersteFahrzeuge[0].name}</b>
                <span>{tt("teuerstes Fahrzeug")} · {euro(prognose.teuersteFahrzeuge[0].betrag)}</span></div>}
          </div>
          <div className="hint">{tt("Hochrechnung aus dem bisherigen Verlauf des Monats — eine Schätzung, keine Rechnung.")}</div>
        </div></Kurz>}
      {/* §4.3 — le traitement groupé : plusieurs demandes qui vont ensemble. */}
      {gruppen.length > 0 &&
        <Kurz was={tt("Zusammen bearbeiten")} wert={String(gruppen.length)} art="bereich" unten><div className="sec-b">
          <div className="lbl">{tt("Zusammen bearbeiten")}</div>
          <div className="kf-liste">
            {gruppen.map((g, i) => (
              <div key={i} className="kf-item blau">
                <div className="kf-item-h">
                  <b className="kf-item-t">{tt(g.text)}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{euro(g.summe)}</span>
                </div>
                <div className="kf-item-z"><span className="fns">
                  {g.anfragen.map((a) => a.name || a.maId).join(" · ")}</span></div>
              </div>))}
          </div>
        </div></Kurz>}
      {/* 05.09.2026, vague PREMIUM — TROIS GESTES DE FORME, aucun de fond :
          ① la file, l etat vide et le mot de bas de page vivaient DIRECTEMENT
             dans la carte, sans `sec-b` : ils touchaient le bord pendant que
             les quatre blocs au-dessus s en ecartaient de 20 px ;
          ② le chargement arrive en SQUELETTE — la file a une forme connue ;
          ③ « aucune anfrage » est un ETAT VIDE dessine (.empty), pas une
             phrase perdue au milieu du blanc. Memes mots, memes clefs. */}
      <div className="sec-b">
        {lt.laedt && <div className="kf-laden" role="status">
          <span className="kf-laden-t">{tt("Wird geladen …")}</span>
          <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
        </div>}
        {!lt.laedt && !sortiert.length && <LeerOderFehlerSchalter quelle={FUELREQ_KEY}><div className="empty">
          <span className="empty-ic">⛽</span>{tt(leerSatz("Keine Kraftstoff-Anfragen.", QUELLE.kraftstoff))}</div></LeerOderFehlerSchalter>}
        {!lt.laedt && sortiert.length > 0 && <ZeitOrdnungWahl wert={ordnung} onWahl={setOrdnung} anker="kraftstoff.anfragen-ordnung" />}
        {!lt.laedt && sortiert.length > 0 && <KopfWocheZeile filter={wochenFilter} n={gezeigt.length} von={sortiert.length} />}
        {anfragenNachZeit(gezeigt, ordnung, anfrageZeitpunkt, { heute: berlinHeute || null }).map((ab) => ab.gruppen.map((g) => (
        <div key={ab.abschnitt + ":" + g.schluessel} data-anker="kraftstoff.anfragen-gruppe" data-abschnitt={ab.abschnitt} data-gruppe={g.schluessel}>
        <div className="lnp-g-kopf" style={{ justifyContent: "space-between", margin: "var(--sp-3) 0 var(--sp-2)" }}>
          <b>{g.label}{ab.abschnitt === "offen" ? "" : ` · ${tt("entschieden")}`}</b>
          <span className="lnp-zahl"><b>{g.anzahl}</b> {tt(g.anzahl === 1 ? "Anfrage" : "Anfragen")}</span>
        </div>
        <div className="kf-liste">
          {/* BUGS-947 S146-8 — LA CARTE NE SE REMONTAIT JAMAIS. Sa clef etait
              `a.id` seul : `betrag`, `revBetrag`, `notiz` et `ukErgebnis` sont
              des etats initialises DEPUIS la demande, et ils gardaient la
              valeur du premier montage ou de la derniere frappe. Apres une
              decision, le formulaire de revision s ouvrait sur l ancien
              montant PROPOSE au lieu du montant LIBERE. La clef porte donc ce
              qui change ces valeurs : le statut et le montant libere. */}
          {g.eintraege.map((a) => (
            <Kurz key={a.id} {...anfrageZeile(a, entfallen.get(a.id))}><AnfrageKarte key={`${a.id}:${a.status}:${a.betragFreigegeben == null ? "-" : a.betragFreigegeben}`}
              a={a} fahrzeuge={fahrzeuge} alleAnfragen={sortiert} fahrzeugPlan={a.status === "eingereicht" ? fahrzeugGeplant(a, weeks) : null}
              entfaellt={entfallen.get(a.id) || null}
              annehmen={lt.annehmen} ablehnen={lt.ablehnen} toast={toast} fahrerDaten={fahrerDaten}
              wiederOeffnen={lt.anfrageWiederOeffnen} korrigieren={lt.freigabeKorrigieren}
              darfRevidieren={darfRevidieren} darfEntscheiden={darfEntscheiden}
              nachgefasst={regarde[String(a.id)] || null}
              onNachfassen={darfNachfassen && !darfEntscheiden ? nachfassenFuer : null}
              nachfassVerweigert={!darfNachfassen && !darfEntscheiden}
              pruefung={pruefungVon(a)} schwelleProzent={schwelleProzent} schwelleBereit={schwelleBereit} /></Kurz>
          ))}
        </div>
        </div>)))}
        <Erklaerung><div className="hint">{chronoAn() ? tt("Reihenfolge: heute zuerst, dann die kommenden Tage, danach die vergangenen; je Tag die offenen Anfragen zuerst.") + " " : null}{tt(chronoAn() ? "Beide Beträge bleiben dauerhaft gespeichert — der Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst." : "Reihenfolge: älteste offene Anfrage zuerst. Beide Beträge bleiben dauerhaft gespeichert — der Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst.")}</div></Erklaerung>
      </div>
    </section>
  );
}

// RELECTURE LOT C (23.10) : une fonction neuve se pose APRES la derniere
// ligne — rien, avant cette ligne, ne change de numero.

/** ORDRE DE PROPRIETAIRE (23.10 05h05, §0 bis) : « dans la tolerance, liberee
 *  SEULE ; hors tolerance, elle attend une main. » Dans la tolerance :
 *  AUCUN geste de plus (comme avant ce correctif). Hors tolerance : la
 *  MEME question que tuAnnehmen/tuAblehnen demandent deja (frage()).
 *  RELECTURE LOT C ① : sans estimation (betragVorschlag absent/≤0),
 *  korrekturBrauchtHand rend deja TRUE (logic.js) — ici, seul le LIBELLE
 *  change pour dire pourquoi une main est demandee, sans inventer de
 *  nouvelle autorite.
 *  RELECTURE LOT C ⑥ (routee a part, 23.10) : KraftstoffLeitstand.jsx lit
 *  qRegeln.data ? … : null -- PENDANT le chargement (ou un echec), ce
 *  null retombe sur VERBRAUCH_SCHWELLE_STANDARD (20 %) dans logic.js, pas
 *  sur la tolerance reellement reglee : si le manager a mis plus strict
 *  (1-19 %), la Freigabe est PERMISSIVE le temps du chargement.
 *  `schwelleBereit` (qRegeln.isSuccess, cable depuis KraftstoffLeitstand)
 *  distingue desormais « pas encore charge/echec » de « charge, defaut
 *  de la maison » -- le defaut reste prudent, jamais permissif. */
async function korrekturKonfirmierung({ a, b, revGrund, wer, schichtLabel, schwelleProzent, schwelleBereit }) {
  if (!korrekturBrauchtHand({ betragVorschlag: a.betragVorschlag, betragNeu: b, schwelleProzent, schwelleBereit })) return true;
  const sansEstimation = !(a.betragVorschlag > 0);
  const nichtGeladen = schwelleBereit === false;
  return await frage({
    titel: nichtGeladen ? tt("Toleranz wird geladen — Freigabe von Hand")
      : sansEstimation ? tt("Keine Schätzung — Freigabe von Hand") : tt("Betrag weit von der Schätzung entfernt — trotzdem freigeben?"),
    text: `${wer} · ${schichtLabel} · ${euro(b)}`,
    details: [
      a.betragVorschlag != null ? `${tt("Schätzung")}: ${euro(a.betragVorschlag)} → ${euro(b)}` : "",
      `${tt("Grund")}: „${clean(revGrund)}“`,
    ].filter(Boolean).join("\n"),
    gefahr: true,
    okLabel: tt("Ja, freigeben"),
  });
}

/** ressourcen:platz_1223 — la ligne fermée d'une demande : qui, où, l'état ; une Schicht annulée se dit en rouge. */
function anfrageZeile(a, entfaellt) {
  const ort = (a.schichtInfo && a.schichtInfo.baustelle) || "", st = statusInfo(a.status);
  return { was: [a.name || a.maId, ort].filter(Boolean).join(" · "), wert: tt(entfaellt ? "Schicht findet nicht statt" : st.label), ton: entfaellt ? "rot" : a.status === "eingereicht" ? "orange" : "" };
}
