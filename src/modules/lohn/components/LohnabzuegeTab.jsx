// ============================================================
//  LOHNABZÜGE — les coupures proposées par le Kraftstoff, tranchées ici.
//
//  Wortlaut 25.07 (24) : « le montant abweichung doit pouvoir remonter dans le
//  lohn de la personne .. si c est confirmer comme Coupure par le lohn manager
//  le montant e zurucksztezen ».
//
//  Une dette carburant a deux sorties : l'Aufrechnung sur la demande suivante,
//  ou cette coupure-ci. Le Kraftstoff-Manager PROPOSE — la paie n'est pas son
//  domaine. C'est la Lohnbuchhaltung qui tranche, et sa confirmation est le
//  SEUL geste qui remet le compte du Mitarbeiter à zéro.
//
//  Refuser est un choix légitime, pas un oubli : la dette reste alors entière
//  et le Kraftstoff en est averti, avec le motif.
// ============================================================
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 50,50 » ne devient plus « 5050 »
import { euroTausend as euro, tsLabel, clean } from "../../../lib/format.js"; import { monthLabel, berlinDatum } from "../../../lib/dates.js"; const anzeigeDatum = (x) => { const s = String(x == null ? "" : x); if (/^\d{4}-\d{2}$/.test(s)) return monthLabel(s); if (/^\d{4}-\d{2}-\d{2}/.test(s)) return berlinDatum(s.slice(0, 10)); return s; };   // 04.11.2026 · AUD-D16-G5-004 : l'euro des écrans Lohn porte son point de milliers · AUD-D16-G5-007 : « 2026-11-15 », « ✂ abgezogen · 2026-10 » étaient des clés du magasin — un mois s'écrit par son nom, un jour en TT.MM.JJJJ, le reste tel quel
import { useLohnabzuege } from "../../kraftstoff/hooks.js";
// n°114 : les VORSCHÜSSE retombent chez le Lohn — l'Übersicht à considérer.
// n°115 : et la COUPE au salaire du 15.
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { abzugStand, abzugFaelligkeit } from "../../antraege/logic.js";
import { berechneLohnMonat } from "../logic.js"; import { useAzkAuszahlung } from "../useAzkAuszahlung.js"; import { useLohnAusgleich } from "../useLohnAusgleich.js"; import { abzugVerfuegbar, vorschussGrenze, abzugAllesAn } from "../abzugVerfuegbar.js"; import { fuhrparkAbzugRepository } from "../fuhrparkAbzug.js";   // B-13 Folge-2 (r363.6) : das AZK-Geld aus DERSELBEN Quelle wie Lohn-Monat und DATEV
// 04.09 (R01 · A9) — « 39 OFFEN » a ete lu a 3,62:1 par la sonde ; l'encre
// lisible et son calcul sont dans `../farben.js`.
import { AMBER_LESBAR } from "../farben.js";
import { queryClient } from "../../../data/queryClient.js";
// 04.09.2026 — qui REPREND une retenue se lit dans la matrice (domaine
// « abschluss »), comme au Monatsabschluss et à la Klärung : même service.
import { rechteDienst } from "../../../lib/dienste.js";
// 04.09.2026 (décision C5) — le domaine « lohn_abzuege » : qui tranche une coupe.
// 05.09.2026 (S19) — et le refus qui NOMME ce domaine, ici comme à la porte.
import { darfLohn, rechtEntzogenText } from "../rechte.js"; import { abzugSperreVon, lohnSperreVon, LOHN_QUELLEN, offenerRest } from "../abzugSperre.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";
// 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE : couper un salaire est l'acte le plus
// direct de tout l'écran, et il partait au premier clic — `frage` n'était même
// pas importé dans ce fichier (audit A1-4 et A1-5).
import { auditFix1208An } from "../auditFix1208.js"; import { frage } from "../../../lib/frage.js"; import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { abzugBestaetigenMitAusweg } from "../abzugFolgeMonat.js"; import FuhrparkAbzuegeTeil from "./FuhrparkAbzuegeTeil.jsx"; import PfaendungTeil from "./PfaendungTeil.jsx"; import { pfaendungAn, pfaendungRepository, PFAENDUNG_QK } from "../pfaendung.js"; import ZuVielAbgezogenTeil from "./ZuVielAbgezogenTeil.jsx"; import { erstattetSumme, erstattungen } from "../../kraftstoff/erstattung1224.js";   // T07

const STATUS_CHIP = {
  vorgeschlagen: { klasse: "amber", ic: "⏳", label: "Wartet auf Entscheidung" },
  bestaetigt: { klasse: "gruen", ic: "✓", label: "Abgezogen" },
  abgelehnt: { klasse: "rot", ic: "✕", label: "Abgelehnt" },
  // 04.09.2026 — SANS CETTE LIGNE, LA CHIP MENTAIT. Le statut `storniert` que
  // la porte de retour écrit n'existait pas dans cette table : le repli
  // affichait « Wartet auf Entscheidung » sur une coupe déjà annulée, et les
  // deux boutons de décision revenaient avec lui.
  storniert: { klasse: "blau", ic: "↩", label: "Zurückgenommen" },
};

function AbzugZeile({ l, drole = null, bestaetigen, ablehnen, stornieren, darfZurueck, darfAbzug = true,
  rechtText = "", toast }) {
  const [busy, setBusy] = useState(false);
  const [ablOffen, setAblOffen] = useState(false);
  const [grund, setGrund] = useState("");
  // 04.09.2026 — la reprise d'une coupe carburant CONFIRMÉE : son propre motif,
  // jamais celui du refus (deux décisions distinctes, deux champs).
  const [stoOffen, setStoOffen] = useState(false);
  const [stoGrund, setStoGrund] = useState("");
  const chip = STATUS_CHIP[l.status] || STATUS_CHIP.vorgeschlagen;

  // ============================================================
  //  04.09.2026 — RÈGLE (1) : ON DEMANDE AVANT DE COUPER UN SALAIRE (A1-4).
  //
  //  « Erst deine Bestätigung zieht den Betrag ab » : ce bouton prend de
  //  l'argent sur la fiche de paie d'un homme et remet son compte carburant à
  //  zéro. Il n'y avait RIEN. On nomme l'homme et le montant, et on demande
  //  le motif dans la boîte — la reprise (`stornieren`) en exige déjà un,
  //  la pose n'en exigeait aucun.
  //
  //  Pas de mot d'irréversibilité : `stornieren` rejoue la contre-écriture
  //  (commentaire ci-dessous). La question, elle, est obligatoire.
  //
  //  PAS d'`eingabe` non plus, et c'est un choix motivé : la porte
  //  `kraftstoff#lohnabzugBestaetigen` ne prend que `{id, bearbeiter, monat}`
  //  et écrit le motif de la DETTE (`alt.grund`) dans sa trace. Un champ dont
  //  le texte serait jeté par la porte serait pire qu'aucun champ. Sans
  //  `eingabe`, `frage()` rend un BOOLÉEN — d'où `if (!ja)`.
  // ============================================================
  const ok = async () => {
    const ja = await frage({
      titel: tt("Abzug vom Lohn bestätigen?"),
      text: `${l.maName || l.maId} · ${euro(l.betrag)} · ${l.grund || "—"}`,
      details: <>{auditFix1208An() && l.monat ? `${tt("Der Betrag wird mit dem Lohn")} ${anzeigeDatum(l.monat)} ${tt("abgezogen (ist dieser Lohn schon freigegeben oder der Monat abgeschlossen: im nächsten offenen Monat) und das Kraftstoff-Konto des Mitarbeiters auf null gesetzt. Der Mitarbeiter wird benachrichtigt.")}` : tt("Der Betrag wird vom nächsten Lohn abgezogen und das Kraftstoff-Konto des Mitarbeiters auf null gesetzt. Der Mitarbeiter wird benachrichtigt.")}<FolgenLohnTor geste="auszahlung" drole={drole} daten={{ maId: l.maId, name: l.maName || "", betrag: l.betrag, monat: l.monat || "" }} /></>,   // M3 08.12 (audit n°30, lohn:audit_fix_1208) : la retenue va dans le Lohn de SON mois (l.monat), pas « le prochain »
      gefahr: true,
      okLabel: tt("Abzug bestätigen"),
    });
    if (!ja) return;
    setBusy(true);
    try {
      const r = await abzugBestaetigenMitAusweg({ l, bestaetigen, fragen: ({ zu, folge }) => frage({ titel: `${tt("Abzug auf")} ${anzeigeDatum(folge)} ${tt("buchen?")}`, text: `${l.maName || l.maId} · ${euro(l.betrag)} · ${l.grund || "—"}`, details: `${anzeigeDatum(zu)} ${tt("ist abgeschlossen und bleibt unverändert. Der Betrag wird mit dem Lohn")} ${anzeigeDatum(folge)} ${tt("abgezogen; das Kraftstoff-Konto des Mitarbeiters steht danach auf null.")}`, gefahr: true, okLabel: `${tt("Auf")} ${anzeigeDatum(folge)} ${tt("buchen")}` }) }); if (!r) { setBusy(false); return; }   // P053-1 : un mois clos n'oblige plus à rouvrir une clôture
      toast && toast((r.geschlossenVon ? `${anzeigeDatum(r.geschlossenVon)} ${tt("ist abgeschlossen — Abzug mit Lohn")} ${anzeigeDatum(r.lohnabzug.monat)} · ` : "") + `✓ ${tt("Abgezogen")} ${euro(r.lohnabzug.betrag)} — ${tt("Kraftstoff-Konto steht wieder auf")} ${euro(r.saldo)}` + (r.verschobenVon ? ` · ${tt("Lohn")} ${auditFix1208An() ? anzeigeDatum(r.verschobenVon) : r.verschobenVon} ${tt("ist schon freigegeben — Abzug mit Lohn")} ${auditFix1208An() ? anzeigeDatum(r.lohnabzug.monat) : r.lohnabzug.monat}` : ""), (r.verschobenVon || r.geschlossenVon) ? "warn" : undefined);   // décision Proprietaire 10.11 (tank M4) : le report se dit
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };
  const nein = async () => {
    setBusy(true);
    try {
      await ablehnen({ id: l.id, grund });
      toast && toast(tt("Abgelehnt — die Differenz bleibt offen."));
      setAblOffen(false); setGrund("");
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };
  // ============================================================
  //  04.09.2026 — L'ARGENT RETENU A UN CHEMIN DE RETOUR (audit rang 1).
  //  « Erst deine Bestätigung zieht den Betrag ab » (le hint de cet écran) :
  //  une fois confirmée, la coupe ne laissait plus qu'une chip verte, et le
  //  compte carburant du Mitarbeiter était remis à zéro. Une confirmation sur
  //  la mauvaise ligne prenait donc de l'argent SANS aucune porte de retour.
  //  La porte (`kraftstoff#lohnabzugStornieren`) rejoue la contre-écriture ;
  //  ici, son bouton — motif obligatoire, rôle habilité, refus si le mois est
  //  clos (la porte le dit, l'écran le montre par `toast`).
  // ============================================================
  const storno = async () => {
    setBusy(true);
    try {
      await stornieren({ id: l.id, grund: stoGrund });
      toast && toast(tt("Entscheidung zurückgenommen"));
      setStoOffen(false); setStoGrund("");
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };

  return (
    <div className="kf-saldozeile" data-anker="chefin-lohn-abzuege" data-id={l.id}>
      <b className="kf-saldozeile-n">{l.maName || l.maId}</b>
      <b className="kf-bew-b neg">{euro(l.betrag)}</b>
      <span className="fns">{anzeigeDatum(l.monat)}</span>
      <span className="fns">{l.grund}</span>
      <span className={"kf-chip " + chip.klasse}>{chip.ic} {tt(chip.label)}</span>

      {/* 04.09.2026 (décision C5) — COUPER UN SALAIRE EST UN DROIT NOMMÉ.
          Les deux boutons étaient armés pour quiconque atteignait l'onglet ;
          ils lisent désormais le domaine « lohn_abzuege ». Le refus se LIT :
          un bouton absent sans un mot oblige à deviner ce qu'il fallait être. */}
      {l.status === "vorgeschlagen" && darfAbzug && <>
        <button className="btn-prim sm no-print" data-anker="lohn-abzuege-kraftstoff-decide" data-wert="bestaetigen" data-id={l.id} disabled={busy} onClick={ok}>
          💶 {tt("Abzug bestätigen")}</button>
        <button className="btn-ghost sm no-print" data-anker="lohn-abzuege-kraftstoff-decide" data-wert="ablehnen" data-id={l.id} disabled={busy}
          onClick={() => setAblOffen((v) => !v)}>{tt("Ablehnen")}</button>
      </>}
      {/* 05.09.2026 · S19 — le refus NOMME le droit. « Nur die Lohnbuchhaltung
          entscheidet über einen Abzug » était vrai et illisible pour celui à
          qui on venait de retirer `lohn_abzuege` : il EST la Lohnbuchhaltung.
          `data-recht` donne à la sonde d'écran le domaine exact, sans lecture
          de code (signature d'échec S19 : « un message générique »). */}
      {l.status === "vorgeschlagen" && !darfAbzug &&
        <span className="kf-bew-n" data-recht="lohn_abzuege">{rechtText
          || tt("Nur die Lohnbuchhaltung entscheidet über einen Abzug")}</span>}

      {/* Ce que le Kraftstoff a écrit en proposant — qui, quand. */}
      <span className="kf-bew-d">
        {l.vorgeschlagenVon ? `${tt("vorgeschlagen von")} ${l.vorgeschlagenVon}` : ""}
        {l.vorgeschlagenAm ? ` · ${tsLabel(l.vorgeschlagenAm)}` : ""}
      </span>

      {l.status === "bestaetigt" && <span className="kf-bew-d">
        ✓ {l.bestaetigtVon || tt("Lohnbuchhaltung")} · {tsLabel(l.bestaetigtAm)}
        {l.gekuerzt ? ` · ${tt("gekürzt von")} ${euro(l.gekuerzt)}` : ""}{erstattungen(l).map((e) => ` · ↩ ${euro(e.betrag)} ${tt("zurück mit Lohn")} ${anzeigeDatum(e.monat)}`).join("")}
      </span>}
      {l.status === "bestaetigt" && darfZurueck && !stoOffen &&
        <button className="btn-ghost sm no-print" disabled={busy || !!l.rueckzahlungId} title={l.rueckzahlungId ? tt("Mit dem Lohn aufgerechnete Rückzahlung — sie wird unter Kraftstoff › Rückzahlungen wieder geöffnet") : undefined}
          data-anker="lohn-abzuege-kraftstoff-storno" data-id={l.id}
          onClick={() => { setStoOffen(true); setStoGrund(""); }}>
          ↩ {tt("Entscheidung zurücknehmen")}</button>}
      {l.status === "bestaetigt" && stoOffen && (
        <div className="kf-beleg-row" style={{ width: "100%" }}>
          {/* 04.09 — RÈGLE (3) : étiquette visible + trois lignes pour un motif. */}
          <label className="lbl grow" style={{ minWidth: 0 }}>{tt("Grund (Pflicht)")}
            <textarea className="inp ta" rows={3} value={stoGrund}
              data-anker="lohn-abzuege-kraftstoff-storno-grund" data-id={l.id}
              onChange={(e) => setStoGrund(e.target.value)} /></label>
          <button className="btn-ghost sm" disabled={busy || !clean(stoGrund)}
            title={clean(stoGrund) ? "" : tt("Grund ist Pflicht")}
            data-anker="lohn-abzuege-kraftstoff-storno-bestaetigen" data-id={l.id}
            onClick={storno}>{tt("Zurücknehmen")}</button>
          <button className="linkbtn" onClick={() => setStoOffen(false)}>{tt("Abbrechen")}</button>
        </div>
      )}
      {l.status === "storniert" && l.stornoGrund &&
        <span className="kf-bew-n">↩ {l.storniertVon || "—"} · „{l.stornoGrund}“</span>}
      {l.status === "abgelehnt" && l.abgelehntGrund &&
        <span className="kf-bew-n">„{l.abgelehntGrund}“</span>}

      {ablOffen && l.status === "vorgeschlagen" && (
        <div className="kf-beleg-row" style={{ width: "100%" }}>
          {/* 04.09 — RÈGLE (3) : idem, le refus se motive dans un vrai champ. */}
          <label className="lbl grow" style={{ minWidth: 0 }}>{tt("Warum wird nicht abgezogen?")}
            <textarea className="inp ta" rows={3} value={grund}
              onChange={(e) => setGrund(e.target.value)} /></label>
          <button className="btn-ghost sm" disabled={busy || !clean(grund)} onClick={nein}>
            {tt("Ablehnung senden")}</button>
        </div>
      )}
    </div>
  );
}

export default function LohnabzuegeTab({ monat = null, bearbeiter, toast, suche,
  einsaetze = [], sd = null, konfig = null, ist = {}, statusMap = null, drole = null,
  // I1 · update 16 : le plafond d'une retenue se calcule sur le Brutto du
  // mois — donc sur le DECOMPTE, pas sur la proposition.
  befund = null,
  // R3.3 : les absences PAYÉES du mois (Urlaub, Krank, UP, Feiertag) — la même
  // carte que Lohn-Monat ; sans elle, le plafond d'une retenue ne voyait que
  // les Schichten (500 € coupés à 144 € pour un Brutto réel de 1 584 €).
  kategorienJeMaFuer = null, sonderfaelle = undefined, grundlagenLaden = false }) {
  // 04.09.2026 — QUI REVIENT SUR UNE RETENUE. Les DEUX portes de retour de cet
  // écran (carburant et Vorschuss) jugent contre le domaine « abschluss » —
  // c'est la même matière que la clôture du mois : la paie d'un mois. L'écran
  // lit la MÊME matrice, jamais une liste recopiée.
  const schreibRechte = (sd && sd.schreibrechte) || null;
  const darfZurueck = rechteDienst.darf("abschluss", drole || "", schreibRechte);
  // 04.09.2026 (décision C5) — DÉCIDER d'une coupe est son propre domaine :
  // `lohn_abzuege`. `darfLohn` lit la matrice quand elle connaît le domaine,
  // et la liste de la maison [master, chefin, lohn] tant qu'elle ne le connaît
  // pas — un domaine ABSENT rendrait `false` pour tout le monde, master compris.
  const darfAbzug = darfLohn("lohn_abzuege", drole || "", schreibRechte);
  // 05.09.2026 · S19 — la MÊME phrase que la porte du dépôt, nommant le domaine.
  const rechtText = rechtEntzogenText("lohn_abzuege", schreibRechte);
  const az = useLohnabzuege({ monat, bearbeiter, rolle: drole || null }); const { fuer: azkAuszahlungFuer, sperre: azkSperre } = useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer: kategorienJeMaFuer || undefined, ist, befund }); const ausgleichFuer = useLohnAusgleich({ sd, einsaetze, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer });   // B-13 Folge-2 : der Plafond (Brutto des Monats) trägt das AZK-Geld wie DATEV (1007) ; solange die Kette lädt oder nicht geladen werden konnte, wird nicht gekürzt (Plafond wäre zu niedrig)
  const summeOffen = az.offen.reduce((s, l) => s + (+l.betrag || 0), 0);
  // Voir le commentaire du total des Vorschüsse, plus bas : « abgezogen » est
  // ici le statut `bestaetigt` (STATUS_CHIP l.43), le seul qui coupe vraiment
  // la paie — un `storniert` est revenu en arriere, un `abgelehnt` n'a jamais
  // coupe. Les additionner aurait donne un total que personne ne doit au mois.
  const azAbgezogen = (az.liste || []).filter((l) => l.status === "bestaetigt");
  const summeAbgezogen = azAbgezogen.reduce((s, l) => s + (+l.betrag || 0) - erstattetSumme(l), 0);
  // n°114/115 : les Vorschüsse — l'Übersicht ET la coupe au 15.
  // La racine de clé est celle du DOMAINE (« sonstige_antraege »), pas un mot
  // choisi ici : TanStack invalide par PRÉFIXE. Avec « sonstige », l'écriture
  // du Mitarbeiter (repository.js:249 invalide « sonstige_antraege ») ne
  // correspondait à rien — le Lohn-Manager ne voyait le Vorschuss qu'au
  // balayage global des 15 s, alors que le n°114 le veut sur son écran.
  // `uebersicht()` — et non `liste()`, qui n'a jamais existé sur ce repository.
  // L'appel levait, useQuery avalait l'erreur, et le `|| {}` plus bas la
  // transformait en liste vide : l'écran annonçait « Keine Vorschuss-Anträge »
  // au lieu de « je n'ai pas pu lire ». Aucun Vorschuss n'était donc jamais
  // visible, et la coupe du 15 (n°115) ne pouvait pas s'appliquer.
  const vq = useQuery({ queryKey: ["sonstige_antraege", "lohn"], queryFn: () => sonstigeAntraegeRepository.uebersicht() }); const fpAbzQ = useQuery({ queryKey: ["lohn", "fuhrpark_abzug", "bestaetigt"], queryFn: () => fuhrparkAbzugRepository.bestaetigte(), enabled: abzugAllesAn() }), pfQ = useQuery({ queryKey: PFAENDUNG_QK, queryFn: () => pfaendungRepository.stand(), enabled: pfaendungAn() });   // D2 : derselbe Schlüssel wie LohnBereich ; AUS = keine Lesung
  const vorschuesse = useMemo(() => (((vq.data || {}).antraege) || [])
    .filter((a) => a.typ === "vorschuss")
    .filter((a) => !suche || String(a.name || "").toLowerCase().includes(String(suche).toLowerCase()))
    .map((a) => ({ ...a, stand: abzugStand(a) }))
    // à couper d'abord (les retards en tête), le passé ensuite
    .sort((a, b) => {
      const rang = (x) => x.stand?.stufe === "ueberfaellig" ? 0 : x.stand?.stufe === "offen" ? 1 : 2;
      return rang(a) - rang(b) || String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    }), [vq.data, suche]);
  const vGenehmigt = vorschuesse.filter((a) => a.status === "genehmigt");
  const vSummeGenehmigt = vGenehmigt.reduce((s, a) => s + offenerRest(a), 0);   // 23.12 : ce qui reste dû, pas le montant d'origine
  // ============================================================
  //  13.09.2026 — LE TOTAL DISPARAISSAIT DES QU'IL N'Y AVAIT PLUS RIEN A FAIRE.
  //
  //  Les deux sections ne portaient qu'un total de CE QUI RESTE : « abzuziehen »
  //  pour les Vorschüsse encore genehmigt, « offen » pour les Kraftstoff-Abzüge
  //  encore vorgeschlagen. Une fois le mois traite — tout passe en `abgezogen` /
  //  `bestaetigt` — les deux puces s'effacent, et l'ecran n'indique plus NULLE
  //  PART combien a ete retenu. Or c'est exactement la question de la
  //  Lohnbuchhaltung quand elle relit un mois clos : « combien ai-je coupe ce
  //  mois-ci ? ». La reponse existait ligne par ligne, dans dix-huit cellules
  //  qu'il fallait additionner de tete.
  //
  //  Mesure du 13.09 sur le staging, Lohn d'octobre : cinq Vorschüsse
  //  (150 + 200 + 250 + 300 + 400) et six Kraftstoff-Abzüge
  //  (50 + 100 + 35 + 50 + 30 + 25), tous traites — donc aucune des deux puces
  //  a l'ecran, et aucun total de 1 300,00 € ni de 290,00 € nulle part.
  //
  //  Le total de ce qui est RETENU se dit donc maintenant a cote de celui de ce
  //  qui RESTE. Les deux coexistent : un mois a moitie traite les montre tous
  //  les deux, et c'est bien ainsi — ce sont deux questions differentes.
  // ============================================================
  const vAbgezogen = vorschuesse.filter((a) => a.status === "abgezogen");
  const vSummeAbgezogen = vAbgezogen.reduce((s, a) => s + (+a.betrag || 0), 0);
  const vUeberfaellig = vorschuesse.filter((a) => a.stand?.stufe === "ueberfaellig");
  const quelleGefallen = useLeseFehler(LOHN_QUELLEN); const [busyId, setBusyId] = useState(null);
  // §7 — la coupe partielle : montant + motif, jamais l'un sans l'autre.
  const [teilFuer, setTeilFuer] = useState(null);
  const [teilBetrag, setTeilBetrag] = useState("");
  const [teilGrund, setTeilGrund] = useState("");
  // 04.09.2026 — reprendre UNE coupe de Vorschuss : la demande ciblée, l'index
  // de la coupe dans `abzuege`, et son motif. L'index compte : une demande peut
  // porter plusieurs coupes partielles, et on n'annule que celle qu'on montre.
  const [stoFuer, setStoFuer] = useState(null);
  const [stoIndex, setStoIndex] = useState(0); const [stoAbzug, setStoAbzug] = useState(null);   // A6 24.12 : la coupe vue à l'ouverture
  const [stoGrund, setStoGrund] = useState("");
  // 11.08 — CE QUE LE MOIS PEUT ENCORE PORTER.
  //
  // Mesuré à l'écran : 450,12 € retenus sur un mois qui produit 333,28 €, et
  // un versement de −116,84 €. Décision de Proprietaire : « refuse la coupe qui
  // dépasse, reporte le reste au mois suivant ».
  //
  // Le plafond = le Brutto du mois de paie visé, MOINS ce qui y est déjà
  // retenu (autres Vorschüsse, coupures carburant). `null` si la paie n'est
  // pas calculable ici : la règle ne plafonne alors rien — une ignorance
  // n'est pas une limite.
  // 12.08 — CETTE MÉMOÏSATION N'EN ÉTAIT PAS UNE, et elle coûtait une erreur
  // de lint (« Existing memoization could not be preserved ») : un `useMemo`
  // qui rend une FERMETURE portant un `Map` mutable est précisément ce que le
  // compilateur React ne sait pas préserver.
  //
  // En regardant pourquoi ce cache existait, il ne servait rien : il y a UN
  // seul appelant, `abziehen`, dans un gestionnaire d'événement — donc un
  // appel, un mois, jamais deux. Le cache mémorisait une valeur qu'on ne
  // redemandait pas.
  //
  // Une fonction simple fait la même chose, se lit d'un coup, et ne promet
  // plus une optimisation qui n'existait pas.
  const verfuegbarFuer = (name, lohnMonat, maId = null) => {
    if (!sd || !einsaetze.length) return null;
    const m = String(lohnMonat || "").slice(0, 7);
    if (!m) return null;
    // LOT K 1 (11.11.2026) · D-c — LA RECETTE COMMUNE, Ausgleich compris. Ce
    // calcul passait ses arguments à la main, sans l'Ausgleich d'un mois
    // rouvert : « verfügbar » n'était pas le Brutto que le Lohn-Monat paie
    // (monde du banc : novembre 750,00 € au Lohn-Monat, 630,00 € ici).
    // `ausgleichFuer` vient du bâtisseur du MonatTab (useLohnAusgleich.js) et
    // entre comme dans `lohnMonatArgumente` : la carte `jeMa`, ou rien.
    const ag = ausgleichFuer(m); const monat = berechneLohnMonat({ einsaetze, sd, konfig, ist, monat: m, statusMap, befund, sonderfaelle, ...(ag && ag.jeMa ? { ausgleichJeMa: ag.jeMa } : {}),
      kategorienJeMa: kategorienJeMaFuer ? kategorienJeMaFuer(m) : undefined, azkAuszahlungJeMa: azkAuszahlungFuer(m) });
    // n°321 : le « disponible » d'une retenue se calcule sur le Brutto du mois.
    // La ligne de paie porte le nom de la CELLULE, `name` vient des Stammdaten.
    // Ne pas retrouver la ligne rendait `null` — donc AUCUN plafond de retenue.
    // La soustraction (Brutto − Vorschüsse déjà coupés − carburant confirmé du
    // même mois) vit dans `abzugVerfuegbar.js`, où un banc la joue.
    return abzugVerfuegbar({ name, maId, monat: m, zeilen: (monat || {}).rows || [],
      vorschuesse: ((vq.data || {}).antraege) || [], kraftstoff: az.liste || [], fuhrpark: fpAbzQ.data || [], pfaendungen: pfQ.data || null });   // D2 (17.11) : unter lohn:abzug_verfuegbar_alles_1117 auch der bestätigte Fuhrpark-Abzug
    // (LOT K 1 : ligne laissée pour garder le fichier à sa longueur)
    // (LOT K 1 : ligne laissée pour garder le fichier à sa longueur)
    // (LOT K 1 : ligne laissée pour garder le fichier à sa longueur)
  };

  // ============================================================
  //  04.09.2026 — RÈGLE (1) : LA COUPE DU 15 SE DEMANDE AUSSI (A1-5).
  //
  //  Deux boutons partaient au premier clic : « am 15. abgezogen » (le
  //  Vorschuss entier) et « abziehen » (un Teilbetrag). Le second a déjà son
  //  montant et son motif dans la ligne — la boîte les NOMME, elle ne les
  //  redemande pas : redemander deux fois la même chose est ce qui apprend à
  //  cliquer sans lire. Le montant affiché est celui qui va réellement partir.
  //
  //  Pas de mot d'irréversibilité : chaque coupe écrite porte son bouton de
  //  retour (↩ juste en dessous). Sans `eingabe`, `frage()` rend un BOOLÉEN.
  // ============================================================
  const abziehen = async (a, extra = {}) => { const sperre = lohnSperreVon({ abzug: abzugSperreVon([vq, { isError: !!az.fehler, error: az.fehler, isLoading: !!az.laedt }, fpAbzQ]), leseFehler: quelleGefallen, laedt: grundlagenLaden });   // 23.12 : sans les autres retenues ou les absences payées, le plafond est faux
    if (sperre) { toast && toast(tt(sperre.text), sperre.art === "fehler" ? "err" : undefined); return; } if (azkSperre) { toast && toast(tt(azkSperre.art === "fehler" ? "AZK-Kette nicht geladen — Abzug gesperrt, sonst wäre die Obergrenze (Brutto mit AZK-Geld) falsch. Seite neu laden." : "AZK-Kette wird geladen — Abzug gleich noch einmal starten."), "err"); return; } const teil = extra.betrag === "" || extra.betrag == null ? null : +extra.betrag;
    const ja = await frage({
      titel: tt("Vom Lohn abziehen?"),
      text: `${a.name || a.maId || "—"} · ${euro(teil == null ? offenerRest(a) : teil)}`,
      details: (zu) => <>{[
        tt("Der Betrag wird beim Gehalt am 15. einbehalten. Der Mitarbeiter wird benachrichtigt."),
        teil == null ? "" : `${tt("Teilbetrag von")} ${euro(a.betrag)} — ${tt("der Rest bleibt offen.")}`,
        extra.aenderungsGrund ? `${tt("Grund der Abweichung")}: „${extra.aenderungsGrund}“` : "",
      ].filter(Boolean).join("\n")}<FolgenLohnTor geste="auszahlung" drole={drole} onBesser={(s) => { setTeilFuer(a.id); setTeilBetrag(String(s.neu.betrag)); setTeilGrund(""); zu(); }} daten={{ maId: a.mitarbeiterId || "", name: a.name || "", betrag: teil == null ? offenerRest(a) : teil, teilbar: teil == null, monat: a.abzugFaellig || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt) || "" }} /></>,
      gefahr: true,
      okLabel: tt("Abziehen"),
    });
    if (!ja) return;
    setBusyId(a.id);
    try {
      // 05.09.2026 · S30 — L'ÉCRAN NOMME SON RÔLE À LA PORTE D'ALLER.
      // Il le nommait déjà à la porte de RETOUR (`abzugStornieren`, juste en
      // dessous) : la coupe elle-même partait anonyme, et le repository ne
      // pouvait donc refuser personne. Même domaine que le retour (« abschluss »).
      const gekuerzt = await abzugBestaetigenMitAusweg({ l: a, fragen: ({ zu, folge }) => frage({ titel: `${tt("Abzug auf")} ${anzeigeDatum(folge)} ${tt("buchen?")}`, text: `${a.name || a.maId || "—"} · ${euro(teil == null ? offenerRest(a) : teil)}`, details: `${anzeigeDatum(zu)} ${tt("ist abgeschlossen und bleibt unverändert. Der Betrag wird mit dem Lohn")} ${anzeigeDatum(folge)} ${tt("abgezogen")}.`, gefahr: true, okLabel: `${tt("Auf")} ${anzeigeDatum(folge)} ${tt("buchen")}` }), bestaetigen: async ({ monat: zielMonat = null } = {}) => { const antwort = await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: bearbeiter, monat: zielMonat, ausweg: !!zielMonat,   // M3 08.12 (audit Lohn n°2 ; `ausweg` : la porte saute aussi les mois « freigegeben », comme Kraftstoff et Fuhrpark) : échéance dans un mois CLOS → « auf <Folgemonat> buchen? » (comme la coupe carburant, abzugFolgeMonat.js), plafond repris sur le mois réservé
        betrag: extra.betrag === "" || extra.betrag == null ? null : +extra.betrag,
        aenderungsGrund: extra.aenderungsGrund || "",
        // 05.09.2026 · S19 — le rôle NE SUFFIT PAS : la porte doit juger avec la
        // matrice réglée dans Stammdaten, sinon un droit retiré à l'écran reste
        // entier au dépôt (bord (2) : « le refus doit exister aussi côté porte »).
        rolle: drole || null, schreibRechte,
        // ============================================================
        //  06.09.2026 · S52 — LE PLAFOND SE CALCULE SUR LE MOIS QUI VA
        //  RECEVOIR LA COUPE, PAS SUR CELUI DE L'ACCORD.
        //
        //  L'écran passait `a.entschiedenAm` BRUT en repli (« 2026-09-20… »
        //  → mois 2026-09), pendant que la porte, elle, calcule son mois par
        //  `abzugFaelligkeit` (n°115 : accordé après le 15 → salaire du 15 du
        //  mois SUIVANT, donc 2026-10). Sur un Vorschuss accordé après le 15
        //  et dépourvu d'`abzugFaellig` — les demandes antérieures au champ —
        //  le plafond était donc pris sur le Brutto d'un AUTRE mois que celui
        //  qui allait porter la retenue : trop bas, il écrêtait une coupe qui
        //  passait ; trop haut, il en laissait passer une que le mois ne
        //  portait pas. Même fonction que la porte : un seul mois pour un
        //  seul euro.
        // ============================================================
        verfuegbar: vorschussGrenze((m) => verfuegbarFuer(a.name, m, a.mitarbeiterId || null), zielMonat || a.abzugFaellig
          || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt)) }); return antwort; } }); if (!gekuerzt) { setBusyId(null); return; }   // n°2 : « nein » au report — rien n'est écrit
      setTeilFuer(null);
      // Même racine que le domaine : la coupe se voit aussi chez le Mitarbeiter
      // et la Verwaltung, pas seulement dans cet onglet.
      queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] });
      // ============================================================
      //  16.10.2026 · BUGS-947 (JOSAN-V2-L15) — LE TOAST DIT LE MONTANT
      //  RÉELLEMENT RETENU, PAS LE TOTAL DE L'AVANCE.
      //
      //  Il lisait `a.betrag` : le Vorschuss ENTIER. Sur une coupe partielle
      //  — celle que `extra.betrag` nomme, et que la boîte de confirmation
      //  affiche juste au-dessus — la personne confirmait 200 € et lisait
      //  « 800 € abgezogen ». Deux chiffres pour une seule écriture, et c'est
      //  le faux qui restait à l'écran.
      //
      //  Et le montant juste n'est pas non plus celui qu'on a DEMANDÉ : la
      //  porte le plafonne (`abzugKappung` sur `verfuegbar`, le Brutto du mois
      //  qui va porter la retenue) avant d'écrire. Le seul chiffre qui soit
      //  celui pris est donc celui que la porte REND — `abzugBetrag`, la ligne
      //  qu'elle vient d'ajouter à `abzuege`. On le lit là, et `teil` ne sert
      //  plus que de repli si une vieille réponse ne le porte pas.
      // ============================================================
      const wirklich = gekuerzt && gekuerzt.abzugBetrag != null
        ? +gekuerzt.abzugBetrag
        : (teil == null ? a.betrag : teil);
      toast && toast((gekuerzt.geschlossenVon ? `${anzeigeDatum(gekuerzt.geschlossenVon)} ${tt("ist abgeschlossen — Abzug mit Lohn")} ${anzeigeDatum(gekuerzt.abzugMonat)} · ` : "") + `✂ ${tt("Vom Lohn abgezogen")} — ${euro(wirklich)}${gekuerzt.abzugMonat && !gekuerzt.geschlossenVon ? ` · ${tt("Lohn")} ${anzeigeDatum(gekuerzt.abzugMonat)}` : ""}`, gekuerzt.geschlossenVon ? "warn" : undefined);
    } catch (e) { toast && toast(e.message, "err"); }
    setBusyId(null);
  };

  // ============================================================
  //  04.09.2026 — LA COUPE DE VORSCHUSS SE DÉFAIT (audit ligne 77, rang 1).
  //
  //  `vorschussAbziehen` écrit une ligne dans `abzuege` — c'est elle que la
  //  paie additionne — et l'écran ne montrait plus qu'une puce « ✂ abgezogen ».
  //  Une coupe posée sur la mauvaise demande, le mauvais mois ou le mauvais
  //  montant restait sur le salaire du Mitarbeiter POUR TOUJOURS.
  //
  //  La porte vit dans `antraege/repository.js#abzugStornieren` : elle retire
  //  la ligne de `abzuege`, la conserve dans `abzugStornos`, rouvre l'accord et
  //  reporte l'échéance au 15 suivant. Elle exige le rôle, un motif, refuse un
  //  mois de paie clos, trace et sonne.
  //  L'appel passe par le repository — le même chemin que `abziehen` juste
  //  au-dessus : deux écritures voisines de cet écran ne prennent pas deux
  //  routes différentes vers le même dépôt.
  //
  //  05.09.2026 · S30 (confirmation KONF2) — …ET ELLES NE NOMMENT PAS DEUX
  //  DROITS DIFFÉRENTS. Le domaine de cette porte était « abschluss » ; c'est
  //  désormais `lohn_abzuege` (⑨ du dépôt), celui-là même que `abziehen` nomme
  //  douze lignes plus haut. Et l'appel porte enfin `schreibRechte` (⑩) : sans
  //  lui, la porte jugeait contre la liste GRAVÉE, un droit retiré dans
  //  Stammdaten faisait disparaître le bouton et laissait la porte ouverte.
  // ============================================================
  const stornieren = async (a, i) => {
    setBusyId(a.id);
    try {
      await sonstigeAntraegeRepository.abzugStornieren({ id: a.id, abzugIndex: i, abzug: stoAbzug,
        grund: stoGrund, akteur: bearbeiter, rolle: drole || null, schreibRechte });
      setStoFuer(null); setStoGrund("");
      queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast && toast(tt("Entscheidung zurückgenommen"));
    } catch (e) { toast && toast(e.message, "err"); }
    setBusyId(null);
  };

  return (
    <>
    {/* n°114/115 : L'ÜBERSICHT DES VORSCHÜSSE + LA COUPE AU 15. */}
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("💸")}</span>
        <span className="sec-t">{tt("VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15.")} ({vq.isError ? "?" : vorschuesse.length})</span>
        <span className="grow" />
        {vUeberfaellig.length > 0 &&
          <span className="kf-chip rot">{vUeberfaellig.length} {tt("überfällig")}</span>}
        {vGenehmigt.length > 0 &&
          <span className="kf-chip gruen" style={{ marginLeft: 6 }}>{tt("abzuziehen")}: {euro(vSummeGenehmigt)}</span>}
        {vAbgezogen.length > 0 &&
          <span className="kf-chip blau" style={{ marginLeft: 6 }} data-testid="vorschuss-summe-abgezogen">
            ✂ {tt("abgezogen")}: {euro(vSummeAbgezogen)}</span>}
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Jeder gewährte Vorschuss steht hier mit Name, Datum und Betrag. Er wird beim GEHALT AM 15. abgezogen: bis zum 15. gewährt → 15. dieses Monats; danach → 15. des Folgemonats. Der Klick „am 15. abgezogen“ schließt den Vorgang, hält ihn im Verlauf fest und informiert den Mitarbeiter.")}</div>
        {vq.isError && <div className="hint rot" role="alert" data-testid="vorschuss-nicht-lesbar">{tt("Vorschuss-Anträge konnten nicht gelesen werden — die Liste ist NICHT leer, sie ist unbekannt. Vor dem Abzug am 15. bitte neu laden.")}{" "}<button type="button" className="linkbtn" onClick={() => vq.refetch()}>{tt("Neu laden")}</button></div>}{!vq.isError && vq.isLoading && <div className="hint lohn-leer">{tt("Vorschuss-Anträge werden geladen …")}</div>}{!vq.isError && !vq.isLoading && !vorschuesse.length && <div className="hint lohn-leer">{tt("Keine Vorschuss-Anträge.")}</div>}{/* 12.11.2026 · AF-15 (M1.ba-03) — une panne n'est pas une liste vide : la lecture tombée affichait « (0) Keine Vorschuss-Anträge » et la retenue du 15. s'oubliait. */}{/* M9 (30.11) : hint rot, l'erreur de la maison (hier : hint warn, sans règle) */}
        {!!vorschuesse.length &&
          /* 05.09.2026 — PREMIUM §9.2 : neuf colonnes d'argent ne se lisent pas
             sur 360 px. Sous 620 px chaque avance devient une carte dont chaque
             cellule porte son nom ; `.tbl` reste, les sondes lisent le même DOM. */
          <div className="table-scroll ts-karten" style={{ marginTop: 8 }}>
            <table className={"tbl" + karten(vorschuesse.length) + " lohn-tbl"}><thead><tr>
              <th>{tt("Mitarbeiter")}</th><th className="r">{tt("Betrag")}</th>
              <th>{tt("Beantragt am")}</th><th>{tt("Genehmigt am")}</th>
              <th>{tt("Abzug fällig (15.)")}</th><th>{tt("Grund")}</th>
              <th>{tt("Entschieden von")}</th><th>{tt("Status")}</th><th className="no-print" />
            </tr></thead><tbody>
              {vorschuesse.map((a) => {
                const st = a.stand || {};
                return (
                  <tr key={a.id} data-anker={"lohn-abzuege.vorschuss." + a.id} data-antrag-id={a.id}>
                    <td className="b" data-lbl={tt("Mitarbeiter")}>{a.name || "—"}</td>
                    <td className={"r tnum b" + (a.status === "genehmigt" ? " red" : "")} data-lbl={tt("Betrag")}>{a.betrag != null ? euro(a.betrag) : "—"}</td>
                    <td className="tnum fns" data-lbl={tt("Beantragt am")}>{tsLabel(a.createdAt)}</td>
                    <td className="tnum fns" data-lbl={tt("Genehmigt am")}>{a.entschiedenAm ? tsLabel(a.entschiedenAm) : a.status === "genehmigt" ? tsLabel(a.updatedAt) : "—"}</td>
                    <td className="tnum" data-lbl={tt("Abzug fällig (15.)")}>{st.faellig
                      ? <b style={st.stufe === "ueberfaellig" ? { color: "#A2332F" } : undefined}>{anzeigeDatum(st.faellig)}</b>
                      : "—"}</td>
                    <td className="fns" data-lbl={tt("Grund")}>{a.grund || "—"}</td>
                    <td className="fns" data-lbl={tt("Entschieden von")}>{a.bearbeitetVon || "—"}</td>
                    <td data-lbl={tt("Status")}>
                      {a.status === "abgezogen"
                        ? <span className="kf-chip blau">✂ {tt("abgezogen")}{a.abzugMonat ? " · " + anzeigeDatum(a.abzugMonat) : ""}</span>
                        : a.status === "abgelehnt" ? <span className="kf-chip grau" data-l30="abgelehnt-grau">✕ {tt("abgelehnt")}</span>
                        : a.status === "genehmigt"
                          ? <>
                            <span className={"kf-chip " + (st.stufe === "ueberfaellig" ? "rot" : "gruen")}>
                              {st.stufe === "ueberfaellig" ? "⚠ " + tt("überfällig") : "✓ " + tt("abzuziehen")}</span>
                            {/* §7 : une coupe partielle laisse un RESTE. Le
                                cacher, c'est laisser l'argent chez le
                                Mitarbeiter sans que personne ne le sache. */}
                            {st.teilweise &&
                              <span className="fns" style={{ display: "block" }}>
                                {euro(st.bereits)} {tt("von")} {euro(st.soll)} {tt("abgezogen")} · <b>{euro(st.rest)} {tt("offen")}</b>
                              </span>}
                          </>
                          : <span className="kf-chip amber" style={{ color: AMBER_LESBAR }}>⏳ {tt("wartet auf Entscheidung")}</span>}
                    </td>
                    <td className="no-print lohn-zeile-akt">
                      {/* ============================================================
                          05.09.2026 · S19 — LES TROIS BOUTONS QUI COUPENT UN
                          SALAIRE N'AVAIENT AUCUN DROIT DEVANT EUX.

                          Mesuré à la source ce jour : `darfAbzug`
                          (`lohn_abzuege`, décision C5) gardait UNIQUEMENT les
                          lignes de KRAFTSTOFF-ABZÜGE (`AbzugZeile`). La section
                          VORSCHÜSSE — celle où l'argent part réellement du
                          salaire du 15 — armait « am 15. abgezogen »,
                          « Teilbetrag » et « abziehen » pour quiconque
                          atteignait l'onglet. Retirer `lohn.abzuege` en pleine
                          semaine de paie (S19, 08:00) ne retirait donc AUCUN
                          bouton : c'est mot pour mot la signature d'échec du
                          scénario, « le bouton encore actif après 08:00:20 ».

                          Le refus se LIT, et il nomme le domaine — un bouton qui
                          disparaît sans un mot oblige à deviner.
                          ============================================================ */}
                      {a.status === "genehmigt" && !darfAbzug &&
                        <span className="kf-bew-n" data-recht="lohn_abzuege">{rechtText}</span>}
                      {a.status === "genehmigt" && darfAbzug && teilFuer !== a.id &&
                        <span style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          <button className="btn-prim sm" disabled={busyId === a.id}
                            title={tt("Beim Gehalt am 15. abgezogen — schließt den Vorgang")}
                            onClick={() => abziehen(a)}>✂ {tt("am 15. abgezogen")}</button>
                          {/* §7 : une coupe partielle est légitime — mais jamais
                              silencieuse. Elle réclame un montant ET un motif. */}
                          <button className="linkbtn" onClick={() => {
                            setTeilFuer(a.id); setTeilBetrag(""); setTeilGrund("");
                          }}>{tt("Teilbetrag")}</button>
                        </span>}
                      {a.status === "genehmigt" && darfAbzug && teilFuer === a.id &&
                        <span style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                          {/* 04.09 — RÈGLE (3) : la classe des montants de la
                              maison (`kf-betrag`) au lieu d'un maxWidth de 90,
                              et une étiquette qui ne s'efface pas. */}
                          <label className="lbl">{tt("Betrag")}
                            <ZahlFeld className="inp sm kf-betrag" geld
                              value={teilBetrag}
                              onChange={(e) => setTeilBetrag(e.target.value)} /></label>
                          <label className="lbl grow" style={{ minWidth: 0 }}>
                            {tt("Grund der Abweichung (Pflicht)")}
                            <textarea className="inp ta" rows={3}
                              value={teilGrund} onChange={(e) => setTeilGrund(e.target.value)} /></label>
                          {+teilBetrag > 0 && <FolgenLohnTor geste="auszahlung" drole={drole} onBesser={(s) => setTeilBetrag(String(s.neu.betrag))} daten={{ maId: a.mitarbeiterId || "", name: a.name || "", betrag: +teilBetrag, teilbar: true, monat: a.abzugFaellig || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt) || "" }} />}
                          <button className="btn-prim sm" disabled={busyId === a.id || !(+teilBetrag > 0) || !clean(teilGrund)} title={!(+teilBetrag > 0) ? tt("Betrag angeben") : !clean(teilGrund) ? tt("Grund ist Pflicht") : ""}
                            onClick={() => abziehen(a, { betrag: teilBetrag, aenderungsGrund: teilGrund })}>
                            ✂ {tt("abziehen")}</button>
                          <button className="linkbtn" onClick={() => setTeilFuer(null)}>{tt("Abbrechen")}</button>
                        </span>}
                      {a.status === "abgezogen" && a.abgezogenVon &&
                        <span className="fns">{a.abgezogenVon}</span>}
                      {/* 04.09.2026 — CHAQUE COUPE ÉCRITE PORTE SON RETOUR.
                          Une coupe partielle laisse le statut à `genehmigt` :
                          n'offrir le bouton que sur `abgezogen` aurait enfermé
                          les coupes partielles — celles-là mêmes qu'on se
                          trompe le plus souvent à poser. On lit donc `abzuege`,
                          la ligne que la paie additionne, pas le statut.

                          05.09.2026 · S30 (confirmation KONF2) — LE ↩ PASSE SUR
                          LE DROIT DE LA COUPE. Il se gardait avec `darfZurueck`
                          (`abschluss`, la serrure du MOIS) pendant que les trois
                          boutons qui coupent, DOUZE LIGNES PLUS HAUT et sur la
                          MÊME carte, se gardent avec `darfAbzug`
                          (`lohn_abzuege`). Retirer `lohn_abzuege` à la
                          Lohnbuchhaltung fermait donc la coupe et laissait le ↩
                          armé : on ne pouvait plus POSER la retenue, on pouvait
                          encore la DÉFAIRE. Les deux listes standard étant
                          identiques ([master, chefin, lohn]), personne ne gagne
                          ni ne perd un droit par défaut — seul l'interrupteur
                          change, et c'est désormais le même pour l'aller et le
                          retour du même argent (dépôt : ⑨). Et le refus se LIT,
                          il nomme le domaine : un bouton qui disparaît sans un
                          mot oblige à deviner. */}
                      {!darfAbzug && (Array.isArray(a.abzuege) ? a.abzuege : []).length > 0 &&
                        <span className="kf-bew-n" data-recht="lohn_abzuege">{rechtText}</span>}
                      {darfAbzug && (Array.isArray(a.abzuege) ? a.abzuege : []).map((z, i) => (
                        <span key={i} style={{ display: "block", marginTop: 4 }}>
                          {stoFuer !== a.id || stoIndex !== i
                            ? <button className="btn-ghost sm" disabled={busyId === a.id}
                                title={tt("Der Abzug wird zurückgenommen — die Schuld steht wieder offen.")}
                                onClick={() => { setStoFuer(a.id); setStoIndex(i); setStoAbzug(z); setStoGrund(""); }} data-anker={"lohn-abzuege.storno-oeffnen." + a.id + "." + i}>
                                ↩ {euro(z.betrag)}{z.monat ? " · " + anzeigeDatum(z.monat) : ""}</button>
                            : <span style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                                {/* 04.09 — RÈGLE (3) : label + trois lignes. */}
                                <label className="lbl grow" style={{ minWidth: 0 }}>
                                  {tt("Grund (Pflicht)")}
                                  <textarea className="inp ta" rows={3} data-anker="lohn-abzuege.storno-grund" value={stoGrund}
                                    onChange={(e) => setStoGrund(e.target.value)} /></label>
                                <button className="btn-ghost sm" disabled={busyId === a.id || !clean(stoGrund)}
                                  title={clean(stoGrund) ? "" : tt("Grund ist Pflicht")}
                                  onClick={() => stornieren(a, i)} data-anker="lohn-abzuege.storno-bestaetigen">{tt("Zurücknehmen")}</button>
                                <button className="linkbtn" onClick={() => setStoFuer(null)}>{tt("Abbrechen")}</button>
                              </span>}
                        </span>))}
                      {(a.abzugStornos || []).map((s, i) => (
                        <span key={"s" + i} className="fns" style={{ display: "block" }}>
                          ↩ {euro(s.betrag)} · {s.storniertVon || "—"} · „{s.stornoGrund}“</span>))}
                    </td>
                  </tr>);
              })}
            </tbody></table>
          </div>}
      </div>
    </section>
    <section className="sec" data-anker="lohn-abzuege-kraftstoff-decide">
      <div className="sec-h"><span className="sec-n">{secIkone("💶")}</span>
        <span className="sec-t">{tt("KRAFTSTOFF-ABZÜGE")} ({az.liste.length})</span>
        <span className="grow" />
        {az.offen.length > 0 &&
          <span className="kf-chip amber" style={{ color: AMBER_LESBAR }}>{az.offen.length} {tt("offen")} · {euro(summeOffen)}</span>}
        {azAbgezogen.length > 0 &&
          <span className="kf-chip blau" style={{ marginLeft: 6 }} data-testid="kraftstoff-summe-abgezogen">
            ✓ {tt("abgezogen")}: {euro(summeAbgezogen)}</span>}
      </div>
      <div className="sec-b">
        <div className="hint">
          {tt("Offene Tankbeleg-Differenzen, die der Kraftstoff-Manager zum Abzug vorschlägt. Erst deine Bestätigung zieht den Betrag ab UND setzt das Kraftstoff-Konto des Mitarbeiters auf 0. Lehnst du ab, bleibt die Differenz offen.")}
        </div>
        {/* 05.09.2026 — PREMIUM §7 : la liste des coupes a une FORME connue.
            Elle charge donc en squelette (`.skel-karte`, trois barres), pas
            sur un mot ; `aria-busy` porte l'attente au lecteur d'écran. */}
        {az.laedt && <div className="skel-karte" aria-busy="true">
          <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
        </div>}
        {!az.laedt && az.fehler && <div className="hint rot" role="alert" data-testid="lohn-abzuege-kraftstoff-lesefehler">{tt("Kraftstoff-Abzüge nicht geladen — Seite neu laden.")}</div>}{!az.laedt && !az.fehler && !az.liste.length &&   /* M3 08.12 (audit Lohn n°13) : lecture tombée → le dire, jamais « Kein Abzug vorgeschlagen » */
          <div className="hint lohn-leer">{tt("Kein Abzug vorgeschlagen.")}</div>}
        {/* Bloc 11 : recherche globale par Mitarbeiter. */}
        {az.liste.filter((l) => !suche || String(l.maName || l.name || "").toLowerCase().includes(String(suche).toLowerCase())).map((l) => (
          <AbzugZeile key={l.id} l={l} drole={drole} bestaetigen={az.bestaetigen} ablehnen={az.ablehnen}
            stornieren={(args) => az.stornieren({ ...args, schreibRechte })}
            darfZurueck={darfZurueck} darfAbzug={darfAbzug} rechtText={rechtText} toast={toast} />
        ))}
      </div>
    </section><PfaendungTeil sd={sd} drole={drole} bearbeiter={bearbeiter} toast={toast} /><ZuVielAbgezogenTeil bearbeiter={bearbeiter} toast={toast} drole={drole} schreibRechte={schreibRechte} darf={darfZurueck && darfAbzug} /><FuhrparkAbzuegeTeil monat={monat} bearbeiter={bearbeiter} toast={toast} drole={drole} schreibRechte={schreibRechte} darfAbzug={darfAbzug} rechtText={rechtText} />{/* T07 : rien tant que fuhrpark:bussgeld_abzug est AUS */}
    </>
  );
}
