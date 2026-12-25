// ============================================================
//  LeitstandRueckzahlungen — Wortlaut 23.07 (8) : le carburant envoyé
//  pour un Schicht STORNIERT / AUSFALL, ou à un MA qui n'y est PAS allé,
//  doit être REMBOURSÉ. Détection automatique depuis le plan + cycle
//  anfordern (notif kritisch au MA) → zurückgezahlt / aufgerechnet.
// ============================================================
import KopfWocheZeile from "./KopfWocheZeile.jsx"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer } from "../../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { useMemo, useState } from "react"; import { kfWort } from "../kfWort.js"; import { leerSatz, nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { queryClient } from "../../../data/queryClient.js"; import { DURCH_KEY, DURCH_QK } from "../../durchfuehrung/logic.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { dateLabel, monthLabel } from "../../../lib/dates.js";
// 05.09.2026 — DÉCISION n°7 DE PROPRIETAIRE : l'écart d'un Beleg reste au
// Kraftstoff-Konto ET se lit ici. Cas DÉRIVÉS, jamais écrits (voir l'en-tête
// de `belegdifferenzFaelle` : une seconde ligne de dette retiendrait deux
// fois le même argent sur le salaire).
import { belegdifferenzFaelle, darfFehlendesGeldBuchen, anfrageZeitpunkt } from "../logic.js"; import { faelleHeute } from "../teilRueckforderung1224.js";
import { darfSchreiben } from "../../../lib/roles.js";
// 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE : la dette qui part en « fehlendes Geld »
// finit en coupure de salaire, et partait au premier clic (audit A1-6).
import { frage } from "../../../lib/frage.js";
// 04.09.2026 (ronde 7) — la forme commune des portes de retour du module.
import RevisionKnopf from "./RevisionKnopf.jsx"; import AusnahmeRegister, { AusnahmeKnopf } from "./RueckzahlungAusnahmen.jsx";   // KS-04 : l'exception du Tankmanager (AUS kraftstoff:rueckzahlung_ausnahme)

export default function LeitstandRueckzahlungen({ wochenFilter = null, lt, weeks = [], toast, drole,
  durchfuehrungNicht, nichtGelesen = false, wer = "", schreibRechte = null }) {
  // BUGS-947 S147-8 : la porte du depot refuse bien une seconde Rueckzahlung
  // ouverte pour la meme Anfrage, mais sa lecture et son ecriture ne sont pas
  // atomiques : deux clics VRAIMENT simultanes passent tous les deux. L ecran
  // ferme le seul chemin qu il controle — le sien.
  const [busy, setBusy] = useState(null);   const durchUngelesen = keinFalschesGruenAn() && ((st) => !!st && !(st.status === "success" && !leseFehlerFuer(DURCH_KEY)) && (st.status === "error" || st.status === "success"))(queryClient.getQueryState(DURCH_QK)) || nichtGelesen;   // fix:kein_falsches_gruen_1219 : la lecture du Leitstand (même cache, aucun hook) ; AUS : rien n'est lu, rien ne change
  // ------------------------------------------------------------
  //  BUGS-947 S147-8, SECOND TOUR (16.10.2026) — LA LECON DU LOT L02 APPLIQUEE
  //  A MON PROPRE VERROU.
  //
  //  L02 a trouve chez lui un oubli d etat pose « par symetrie » qui
  //  detruisait ce que la porte venait d ecrire. En me relisant avec sa regle,
  //  j ai trouve le meme defaut dans le verrou que je venais de poser :
  //   · `alsFehlend` n avait AUCUNE garde d entree. Elle pouvait donc partir
  //     pendant qu `anfordern` ou `erledigen` courait, et son
  //     `finally { setBusy(null) }` liberait alors le verrou de L AUTRE : les
  //     trois boutons se rearmaient en pleine volee — exactement ce que ce
  //     verrou existe pour empecher.
  //   · et son `setBusy` etait pose APRES la boite de dialogue, qui exige un
  //     motif multiligne obligatoire. Pendant tout le temps de la saisie le
  //     verrou valait `null`, et les deux autres boutons restaient armes sur
  //     la MEME Rueckzahlung.
  //
  //  Donc : le verrou se prend AVANT la boite (et se rend si l homme annule),
  //  les trois portes ont la meme garde d entree, et la liberation ne rend que
  //  CE QU ELLE A PRIS — `b === id ? null : b`. Cette derniere precaution est
  //  redondante tant que les trois gardes tiennent ; elle supprime la classe
  //  entiere de defauts si une quatrieme porte s ajoute un jour sans garde.
  // ------------------------------------------------------------
  const nimm = (id) => setBusy(id);
  const gib = (id) => setBusy((b) => (b === id ? null : b));
  const faelle = useMemo(
    () => faelleHeute({ anfragen: lt.anfragen, weeks, rueckzahlungen: lt.rueckzahlungen, durchfuehrungNicht }),
    [lt.anfragen, weeks, lt.rueckzahlungen, durchfuehrungNicht]);
  // DÉCISION n°7 (05.09.2026) — S51 : « verse 100,00 € · justifié 87,43 € ·
  // écart 12,57 € ». L'écart vivait au Kraftstoff-Konto et NULLE PART ici ;
  // il s'y lit désormais, sans y devenir une seconde créance.
  const differenzen = useMemo(
    () => belegdifferenzFaelle({ anfragen: lt.anfragen, bewegungen: lt.bewegungen,
      lohnabzuege: lt.lohnabzuege }),
    [lt.anfragen, lt.bewegungen, lt.lohnabzuege]);
  const offeneDifferenzen = differenzen.filter((d) => d.status === "offen");

  // Bloc 17 : « si elle n'est pas remboursée, elle doit être enregistrée
  // comme argent manquant » — la dette part au KONTO carburant du MA
  // (canal des bewegungen — jamais mélangée au salaire), la Rückzahlung
  // se clôt avec ce motif. Wortlaut 34 : seul le Tank-Manager tranche.
  const alsFehlend = async (r) => {
    if (busy) return;
    const a = (lt.anfragen || []).find((x) => x.id === r.anfrageId);
    const txId = a && a.transaktion && a.transaktion.id;
    if (!txId) { toast && toast(tt("Keine Transaktion zu diesem Fall gefunden"), "err"); return; }
    // ============================================================
    //  04.09.2026 — RÈGLE (1) : ON DEMANDE, ET LE MOTIF EST ÉCRIT (A1-6).
    //
    //  Ce bouton transformait une créance en DETTE au compte du Mitarbeiter —
    //  celle-là même que le Lohn coupera ensuite au salaire — sans un mot.
    //  La boîte nomme l'homme et le montant, et le motif saisi remplace la
    //  phrase générique qui partait jusqu'ici en dur dans la trace : quand on
    //  écrit une dette, on dit POURQUOI, pas « nicht erfolgt ».
    //  AVEC `eingabe`, `frage()` rend `{ ok, text }` — d'où `q.ok`.
    // ============================================================
    // Le verrou est pris AVANT la boite : la saisie du motif dure, et pendant
    // ce temps aucune autre porte ne doit s ouvrir sur la meme Rueckzahlung.
    nimm(r.id);
    try {
      const q = await frage({ folgen: folgeFuer("kf_fehlt", { a: { id: r.anfrageId || r.id, maId: r.maId, name: r.maName }, betrag: r.betrag }),
        titel: tt("Als fehlendes Geld festhalten?"),
        text: `${r.maName || r.maId} · ${euro(r.betrag)}`,
        details: tt("Der Betrag wird als offene Schuld auf dem Kraftstoff-Konto des Mitarbeiters geführt und beim nächsten Lohn abgezogen. Der Mitarbeiter wird benachrichtigt."),
        gefahr: true,
        eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
        okLabel: tt("Als fehlendes Geld buchen"),
      });
      if (!q || !q.ok) return;            // le `finally` rend le verrou
      await lt.vorschussFehlend({ transaktionId: txId,
        grund: (q.text || "").trim()
          || tt("Rückzahlung nicht erfolgt — als fehlendes Geld gebucht"),
        // BUGS-947 S147-7 — LA TRACE NOMMAIT « Kraftstoff », JAMAIS PERSONNE.
        // `r.bearbeiter` n existe pas : une Rueckzahlung range la personne
        // sous `wer`. L expression retombait donc TOUJOURS sur la chaine
        // « Kraftstoff », et le Verlauf d une dette qui finira coupee au
        // salaire ne disait pas QUI l avait posee. L ecran passe l homme
        // courant, comme le fait `LeitstandBelege`.
        akteur: wer || r.wer || "Kraftstoff", rolle: drole, schreibRechte });
      await lt.rueckzahlungErledigen({ id: r.id, art: tt("fehlendes Geld gebucht") });
      toast && toast(kfWort("✗ " + tt("Als fehlendes Geld gebucht — Konto des Mitarbeiters belastet")));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { gib(r.id); }
  };
  // 04.09.2026 (ronde 7) — le droit se lit dans la matrice, jamais dans une
  // liste recopiée à l'écran. Le magasin refuse de toute façon.
  // 05.09.2026 · S71 — …mais SANS la surcharge de la maison, la matrice
  // retombe toujours sur la liste STANDARD : le tableau SCHREIBRECHTE des
  // Stammdaten n'était lu nulle part ici. Elle voyage avec le modèle de
  // lecture (`useLeitstand`), comme le rôle depuis la ronde 7.
  const darfRevidieren = darfSchreiben("kraftstoff", drole, (lt && lt.schreibRechte) || null);
  const offene = (lt.rueckzahlungen || []).filter((r) => r.status === "offen");
  const erledigt = (lt.rueckzahlungen || []).filter((r) => r.status === "erledigt")
    .sort((a, b) => String(b.erledigtAm || "").localeCompare(String(a.erledigtAm || ""))).slice(0, 12);

  const anfordern = async (f) => {
    if (busy) return;
    nimm(f.anfrage.id);
    try {
      await lt.rueckzahlungAnfordern({ anfrageId: f.anfrage.id, maId: f.anfrage.maId,
        maName: f.anfrage.name || f.anfrage.maId, betrag: f.betrag, grund: tt(f.grundLabel), ...(f.teil ? { fahrten: f.teil.fahrten } : {}) });
      toast && toast(kfWort("✓ " + tt("Rückzahlung angefordert — der Mitarbeiter wurde benachrichtigt")));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { gib(f.anfrage.id); }
  };
  const erledigen = async (r, art, mitLohn = false) => {
    if (busy) return; let stattdessen = false;
    nimm(r.id);
    try { const q = await lt.rueckzahlungErledigen({ id: r.id, art, mitLohn });
      toast && toast(kfWort("✓ " + (mitLohn ? `${tt("Wird vom Lohn abgezogen")} · ${monthLabel(q && q.lohnMonat)}` : tt("Rückzahlung verbucht"))));
    } catch (e) { toast && toast(tt(e.message), "err"); if (e.code === "LOHN_FREIGEGEBEN" && darfFehlendesGeldBuchen(drole, schreibRechte)) stattdessen = true; }
    finally { gib(r.id); } if (stattdessen) await alsFehlend(r);   // der andere Weg, mit seiner eigenen Frage (Grund Pflicht)
  };

  // 25.12.2026 (Chef) : die Woche im Kopf ordnet die vier Listen ; die Zahlen in den Titeln zählen weiter alles.
  const nurWoche = (liste, datum) => (wochenFilter ? wochenFilter.nur(liste, datum) : liste);
  const zeigen = { faelle: nurWoche(faelle, (f) => anfrageZeitpunkt(f.anfrage)), differenzen: nurWoche(differenzen, (d) => anfrageZeitpunkt(d.anfrage)),
    offene: nurWoche(offene, (r) => r.createdAt), erledigt: nurWoche(erledigt, (r) => r.erledigtAm || r.createdAt) };
  const summe = (o) => o.faelle.length + o.differenzen.length + o.offene.length + o.erledigt.length;

  return (
    <div className="kf-lt">
      <KopfWocheZeile filter={wochenFilter} n={summe(zeigen)} von={summe({ faelle, differenzen, offene, erledigt })} />
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🔎")}</span>
          <span className="sec-t">{tt("ERKANNTE FÄLLE — GELD MUSS ZURÜCK")} ({faelle.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Automatisch aus dem Einsatzplan erkannt: Kraftstoff wurde ausgezahlt, aber die Schicht ist storniert / Ausfall, oder der Mitarbeiter ist nicht (mehr) eingeplant.")}</div>
          {durchUngelesen && !faelle.length && <div className="hint" data-anker="kraftstoff.rueck-nicht-gelesen" style={{ marginTop: 8 }}>{tt("Durchführung nicht gelesen — offene Fälle nicht geprüft.")}</div>}{!durchUngelesen && !faelle.length && <div className={nichtAllesGeladen(QUELLE.kraftstoff) ? "hint" : "okrow"} style={{ marginTop: 8 }}>{nichtAllesGeladen(QUELLE.kraftstoff) ? null : "✓ "}<span>{tt(leerSatz("Kein offener Fall — alles sauber.", QUELLE.kraftstoff))}</span></div>}
          <div className="kf-liste" style={{ marginTop: 8 }}>
            {zeigen.faelle.map((f) => (
              <div key={f.anfrage.id} className="kf-item rot">
                <div className="kf-item-h">
                  <b className="kf-item-t">⛽ {f.anfrage.name || f.anfrage.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{euro(f.betrag)}</span>
                  <span className="kf-chip orange">{tt(f.grundLabel)}</span>{f.teil && <span className="kf-chip grau">{f.teil.text}</span>}
                </div>
                <div className="kf-item-z"><span>🚧 {f.anfrage.zielAdresse || f.anfrage.baustelle || "—"}</span>
                  <span>📅 {anfrageZeitpunkt(f.anfrage) ? dateLabel(new Date(anfrageZeitpunkt(f.anfrage))) : "—"}</span></div>
                {darfRevidieren && <FolgenTor geste="haus" folge={folgeFuer("kf_zurueck", { a: { id: f.anfrage.id, maId: f.anfrage.maId, name: f.anfrage.name }, betrag: f.betrag })} />}<div className="kf-lt-akt no-print">
                  {darfRevidieren && <button className="btn-prim fp-einst-btn" data-anker="kraftstoff-rueckzahlung-anfordern" data-id={f.anfrage.id} disabled={!!busy}
                    onClick={() => anfordern(f)}>↩ {tt("Rückzahlung anfordern")}</button>}{!(f.teil && f.teil.weitere) && <AusnahmeKnopf lt={lt} drole={drole} busy={busy} nimm={nimm} gib={gib} toast={toast} schluessel={f.anfrage.id} anfrageId={f.anfrage.id} maName={f.anfrage.name || f.anfrage.maId} betrag={f.betrag} forderungGrund={tt(f.grundLabel)} fahrten={f.teil ? f.teil.fahrten : null} />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          DÉCISION n°7 DE PROPRIETAIRE (05.09.2026) — L'ÉCART DU BELEG SE LIT ICI
          AUSSI. Il reste porté au Kraftstoff-Konto (c'est là que l'argent
          vit, et la retenue de salaire s'y sert) ; cette section le MONTRE,
          elle ne le réclame pas une seconde fois. D'où l'absence volontaire
          de bouton : la seule sortie est celle qui existe déjà — la retenue
          proposée depuis les Salden, plafonnée à la dette du compte.

          06.09.2026 — LA SECTION NE DISPARAÎT PLUS QUAND ELLE EST VIDE.
          Elle ne se rendait que si un cas qualifiait (`differenzen.length > 0`),
          et l'écran promis par la décision n°7 n'existait donc PAS les jours
          sans écart : deux confirmations à l'écran (K031, K032) sont rentrées
          « section absente ». Or la promesse la plus lourde de la décision est
          NÉGATIVE — « aucune porte neuve vers la paie, aucun bouton ici » —
          et une absence ne se lit que dans une section PRÉSENTE. Elle se rend
          désormais comme ses deux voisines de cet écran (les cas reconnus
          au-dessus, les remboursements ouverts en dessous), avec sa ligne de
          vide : le compteur « (0) » et le texte de la doctrine restent
          lisibles sans qu'un seul euro ait à exister.
          ============================================================ */}
      <section className="sec" data-testid="kf-belegdifferenzen">
        <div className="sec-h"><span className="sec-n">{secIkone("🧾")}</span>
          <span className="sec-t">{tt("BELEGDIFFERENZEN — AUF DEM KRAFTSTOFF-KONTO")} ({offeneDifferenzen.length}{differenzen.length !== offeneDifferenzen.length ? ` ${tt("offen")} · ${differenzen.filter((d) => d.status === "ausgeglichen").length} ${tt("ausgeglichen")}${differenzen.some((d) => d.status === "verborgen") ? ` · ${differenzen.filter((d) => d.status === "verborgen").length} ${tt("verborgen")}` : ""}` : ""})</span>{/* AUD-D11-405 (04.11.2026) : « (0) » au-dessus de six différences listées — le titre compte les ouvertes ET dit les soldées */}</div>
        <div className="sec-b">
          <div className="hint">{tt("Beleg niedriger als der ausgezahlte Betrag: die Differenz steht bereits als Schuld auf dem Kraftstoff-Konto des Mitarbeiters. Sie wird hier nur ANGEZEIGT — abgerechnet wird sie über den Lohnabzug, damit derselbe Betrag nie zweimal einbehalten wird.")}</div>
          {!differenzen.length && <div className={nichtAllesGeladen(QUELLE.kraftstoff) ? "hint" : "okrow"} style={{ marginTop: 8 }}>{nichtAllesGeladen(QUELLE.kraftstoff) ? null : "✓ "}<span>{tt(leerSatz("Keine Belegdifferenz — kein Beleg liegt unter dem ausgezahlten Betrag.", QUELLE.kraftstoff))}</span></div>}
          <div className="kf-liste" style={{ marginTop: 8 }}>
            {zeigen.differenzen.map((d) => (
              <div key={d.beleg.id} className={"kf-item " + (d.status === "offen" ? "orange" : "")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">🧾 {d.maName || d.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{euro(d.betrag)}</span>
                  <span className="kf-chip grau">{tt(d.grund)}</span>
                  <span className={"kf-chip " + (d.status === "offen" ? "orange" : d.status === "verborgen" ? "" : "gruen")}>
                    {tt(d.status === "offen" ? "offen" : d.status === "verborgen" ? "verborgen" : "ausgeglichen")}</span>
                  {d.lohnabzugStatus &&
                    <span className="kf-chip grau">⚖ {tt("Lohnabzug")} · {tt(d.lohnabzugStatus)}</span>}
                </div>
                <div className="kf-item-z">
                  {/* Deux mots NEUFS plutôt que « belegt », qui existe déjà en
                      six langues — mais pour un LIT occupé (Unterkunft). Le
                      réemployer ici ferait lire « occupé 87,43 € ». */}
                  <span>{tt("ausgezahlt")} {d.gesendet == null ? "—" : euro(d.gesendet)}</span>
                  <span>{tt("laut Beleg")} {d.belegBetrag == null ? "—" : euro(d.belegBetrag)}</span>
                  <span>{d.geprueft ? "✓ " + tt("geprüft") : "⏳ " + tt("noch nicht geprüft")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⏳")}</span>
          <span className="sec-t">{tt("OFFENE RÜCKZAHLUNGEN")} ({offene.length})</span></div>
        <div className="sec-b">
          {!offene.length && <div className="hint">{tt(leerSatz("Keine offene Rückzahlung.", QUELLE.kraftstoff))}</div>}
          <div className="kf-liste">
            {zeigen.offene.map((r) => (
              <div key={r.id} className="kf-item orange">
                <div className="kf-item-h">
                  <b className="kf-item-t">👤 {r.maName || r.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{euro(r.betrag)}</span>
                  <span className="kf-chip grau">{r.grund || "—"}</span>
                  <span className="kf-chip grau">📅 {dateLabel(new Date(r.createdAt))}</span>
                </div>
                <FolgenTor geste="haus" folge={folgeFuer("kf_rueck", { a: { id: r.anfrageId || r.id, maId: r.maId, name: r.maName }, betrag: r.betrag })} />
                <div className="kf-lt-akt no-print">
                  <button className="btn-ghost sm" data-anker="kraftstoff-rueckzahlung-erledigen" data-wert="zurueckgezahlt" data-id={r.id} disabled={!!busy}
                    onClick={() => erledigen(r, tt("zurückgezahlt"))}>✓ {tt("Zurückgezahlt")}</button>
                  <button className="btn-ghost sm" data-anker="kraftstoff-rueckzahlung-erledigen" data-wert="aufgerechnet" data-id={r.id} disabled={!!busy}
                    onClick={() => erledigen(r, tt("mit Lohn aufgerechnet"), true)}>⚖ {tt("Mit Lohn aufgerechnet")}</button>
                  {/* BUGS-947 S147-5 : le MEME predicat que la porte du depot —
                      l ecran ne montre pas un bouton qui refusera, et ne cache
                      pas une porte que la maison a ouverte par surcharge. */}
                  {darfFehlendesGeldBuchen(drole, schreibRechte) &&
                    <button className="btn-ghost sm" data-anker="kraftstoff-nicht-zurueckgezahlt" data-id={r.id} disabled={!!busy}
                      title={tt("Bloc 17: nicht zurückgezahlt → fehlendes Geld (Konto, getrennt vom Lohn)")}
                      onClick={() => alsFehlend(r)}>✗ {tt("Nicht zurückgezahlt → fehlendes Geld")}</button>}<AusnahmeKnopf lt={lt} drole={drole} busy={busy} nimm={nimm} gib={gib} toast={toast} schluessel={r.id} anfrageId={r.anfrageId} maName={r.maName || r.maId} betrag={r.betrag} forderungGrund={r.grund} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {erledigt.length > 0 && <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("✓")}</span>
          <span className="sec-t">{tt("ERLEDIGTE RÜCKZAHLUNGEN")} ({erledigt.length})</span></div>
        <div className="sec-b"><div className="kf-liste">
          {zeigen.erledigt.map((r) => (
            <div key={r.id} className="kf-item">
              <div className="kf-item-h"><b className="kf-item-t">👤 {r.maName || r.maId}</b>
                <span className="grow" />
                <span className="kf-chip gruen">{euro(r.betrag)} · {r.erledigtArt}</span>
                <span className="kf-chip grau">📅 {r.erledigtAm ? dateLabel(new Date(r.erledigtAm)) : "—"}</span></div>
              {/* 04.09.2026 — LA QUITTANCE SE ROUVRE. « Erledigt » dit qu'on ne
                  redemandera plus rien : coché sur la mauvaise ligne, ou pour
                  un virement jamais arrivé, la créance était perdue sans
                  aucune porte. L'ancienne quittance descend dans l'historique
                  de la ligne — rouvrir n'efface pas, cela continue. */}
              {(r.revisionen || []).map((v) => (
                <div key={v.id} className="hint">
                  ↩ {tt("Rückzahlung wieder geöffnet")}
                  {v.artAlt ? ` · ${v.artAlt}` : ""}{" — "}{v.grund}
                  {v.akteur ? " · " + v.akteur : ""}
                </div>))}
              <div className="kf-lt-akt no-print">
                <RevisionKnopf darf={darfRevidieren} toast={toast} anker="kraftstoff-rueckzahlung-wieder-oeffnen" datenId={r.id}
                  label="Rückzahlung wieder öffnen"
                  titel={tt("Die Forderung wird wieder offen — der Mitarbeiter wird erneut benachrichtigt.")}
                  platzhalter="z. B. Überweisung ist nie eingegangen …"
                  erfolg={tt("Rückzahlung wieder geöffnet")}
                  tun={(grund) => lt.rueckzahlungWiederOeffnen({ id: r.id, grund })} />
              </div>
            </div>
          ))}
        </div></div>
      </section>}<AusnahmeRegister lt={lt} drole={drole} busy={busy} nimm={nimm} gib={gib} toast={toast} />
    </div>
  );
}
