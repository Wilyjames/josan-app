// ============================================================
//  LeitstandRueckzahlungen — Wortlaut 23.07 (8) : le carburant envoyé
//  pour un Schicht STORNIERT / AUSFALL, ou à un MA qui n'y est PAS allé,
//  doit être REMBOURSÉ. Détection automatique depuis le plan + cycle
//  anfordern (notif kritisch au MA) → zurückgezahlt / aufgerechnet.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { dateLabel } from "../../../lib/dates.js";
// 05.09.2026 — DÉCISION n°7 DE WILFRID : l'écart d'un Beleg reste au
// Kraftstoff-Konto ET se lit ici. Cas DÉRIVÉS, jamais écrits (voir l'en-tête
// de `belegdifferenzFaelle` : une seconde ligne de dette retiendrait deux
// fois le même argent sur le salaire).
import { rueckzahlungsFaelle, belegdifferenzFaelle, darfFehlendesGeldBuchen } from "../logic.js";
import { darfSchreiben } from "../../../lib/roles.js";
// 24.10.2026 · ORDRE DE WILFRID — l'exception du Tankmanager : sa règle, son
// registre et les deux droits (décider / voir) vivent dans leur propre fichier.
import { ausnahmen, darfAusnahmeGewaehren, darfAusnahmeSehen } from "../rueckzahlungAusnahme.js";
// 04.09.2026 — RÈGLE (1) DE WILFRID : la dette qui part en « fehlendes Geld »
// finit en coupure de salaire, et partait au premier clic (audit A1-6).
import { frage } from "../../../lib/frage.js";
// 04.09.2026 (ronde 7) — la forme commune des portes de retour du module.
import RevisionKnopf from "./RevisionKnopf.jsx";

export default function LeitstandRueckzahlungen({ lt, weeks = [], toast, drole,
  durchfuehrungNicht, wer = "", schreibRechte = null }) {
  // BUGS-947 S147-8 : la porte du depot refuse bien une seconde Rueckzahlung
  // ouverte pour la meme Anfrage, mais sa lecture et son ecriture ne sont pas
  // atomiques : deux clics VRAIMENT simultanes passent tous les deux. L ecran
  // ferme le seul chemin qu il controle — le sien.
  const [busy, setBusy] = useState(null);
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
    () => rueckzahlungsFaelle({ anfragen: lt.anfragen, weeks, rueckzahlungen: lt.rueckzahlungen, durchfuehrungNicht }),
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
      const q = await frage({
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
      toast && toast("✗ " + tt("Als fehlendes Geld gebucht — Konto des Mitarbeiters belastet"));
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
  // ------------------------------------------------------------
  //  24.10.2026 · ORDRE DE WILFRID — DEUX DROITS, PAS UN.
  //  DÉCIDER est le droit de l'argent (`kraftstoff`), le même que réclamer et
  //  que solder : « le TANKMANAGER peut accorder une exception ».
  //  VOIR est un domaine à part (`kraftstoff_rueckzahlung_ausnahme`), ouvert
  //  aux quatre profils que l'ordre nomme. Ils lisent le registre entier et
  //  n'y ont aucun bouton — c'est la forme même de « vue par ».
  // ------------------------------------------------------------
  const darfAusnahme = darfAusnahmeGewaehren(drole, (lt && lt.schreibRechte) || null);
  const darfRegister = darfAusnahmeSehen(drole, (lt && lt.schreibRechte) || null);
  const ausnahmeListe = useMemo(() => ausnahmen(lt.rueckzahlungen), [lt.rueckzahlungen]);
  const offene = (lt.rueckzahlungen || []).filter((r) => r.status === "offen");
  const erledigt = (lt.rueckzahlungen || []).filter((r) => r.status === "erledigt")
    .sort((a, b) => String(b.erledigtAm || "").localeCompare(String(a.erledigtAm || ""))).slice(0, 12);

  // ------------------------------------------------------------
  //  24.10.2026 · ORDRE DE WILFRID — « mais l'exception est streng
  //  dokumentiert ». Le motif se saisit AVANT l'appel, et il est Pflicht des
  //  deux côtés : la boîte le réclame (`pflicht: true`), le dépôt le refuse
  //  absent (« Grund ist Pflicht »). Un seul des deux ne suffirait pas — un
  //  écran se contourne, une porte sans boîte livre un champ vide.
  //  Le verrou se prend AVANT la boîte, comme `alsFehlend` l'a appris
  //  (BUGS-947 S147-8, second tour) : la saisie dure, et pendant ce temps
  //  aucune autre porte ne doit s'ouvrir sur le même cas.
  // ------------------------------------------------------------
  const ausnahmeGeben = async ({ schluessel, anfrageId, maName, betrag, forderungGrund }) => {
    if (busy) return;
    nimm(schluessel);
    try {
      const q = await frage({
        titel: tt("Rückzahlung erlassen?"),
        text: `${maName} · ${euro(betrag)}`,
        details: tt("Der Betrag wird nicht zurückgefordert. Der Grund ist Pflicht und wird mit Name, Betrag und Datum festgehalten — Geschäftsführung, Teamleiter, Einsatzleitung und Qualitätsmanagement sehen jede Ausnahme."),
        eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
        okLabel: tt("Ausnahme dokumentieren"),
      });
      if (!q || !q.ok) return;            // le `finally` rend le verrou
      await lt.rueckzahlungAusnahmeGewaehren({ anfrageId,
        grund: (q.text || "").trim(), forderungGrund: forderungGrund || null });
      toast && toast("✓ " + tt("Ausnahme genehmigt — die Rückzahlung entfällt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { gib(schluessel); }
  };
  const anfordern = async (f) => {
    if (busy) return;
    nimm(f.anfrage.id);
    try {
      await lt.rueckzahlungAnfordern({ anfrageId: f.anfrage.id, maId: f.anfrage.maId,
        maName: f.anfrage.name || f.anfrage.maId, betrag: f.betrag, grund: tt(f.grundLabel) });
      toast && toast("✓ " + tt("Rückzahlung angefordert — der Mitarbeiter wurde benachrichtigt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { gib(f.anfrage.id); }
  };
  const erledigen = async (r, art) => {
    if (busy) return;
    nimm(r.id);
    try { await lt.rueckzahlungErledigen({ id: r.id, art });
      toast && toast("✓ " + tt("Rückzahlung verbucht"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { gib(r.id); }
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🔎</span>
          <span className="sec-t">{tt("ERKANNTE FÄLLE — GELD MUSS ZURÜCK")} ({faelle.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Automatisch aus dem Einsatzplan erkannt: Kraftstoff wurde ausgezahlt, aber die Schicht ist storniert / Ausfall, oder der Mitarbeiter ist nicht (mehr) eingeplant.")}</div>
          {!faelle.length && <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Kein offener Fall — alles sauber.")}</span></div>}
          <div className="kf-liste" style={{ marginTop: 8 }}>
            {faelle.map((f) => (
              <div key={f.anfrage.id} className="kf-item rot">
                <div className="kf-item-h">
                  <b className="kf-item-t">⛽ {f.anfrage.name || f.anfrage.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{euro(f.betrag)}</span>
                  <span className="kf-chip orange">{tt(f.grundLabel)}</span>
                </div>
                <div className="kf-item-z"><span>🚧 {f.anfrage.zielAdresse || f.anfrage.baustelle || "—"}</span>
                  <span>📅 {f.anfrage.createdAt ? dateLabel(new Date(f.anfrage.createdAt)) : "—"}</span></div>
                <div className="kf-lt-akt no-print">
                  <button className="btn-prim fp-einst-btn" disabled={!!busy}
                    onClick={() => anfordern(f)}>↩ {tt("Rückzahlung anfordern")}</button>
                  {/* « … mais le Tankmanager peut accorder une exception si le
                      Mitarbeiter est trotzdem allé au Schicht parce qu'il ne
                      savait pas ». Posé ICI, à côté de la réclamation : le cas
                      reconnu se tranche dans les deux sens d'un même écran, et
                      l'homme ne reçoit alors jamais la cloche kritisch qui lui
                      demande de rendre un argent qu'il garde. */}
                  {darfAusnahme &&
                    <button className="btn-ghost sm" disabled={!!busy}
                      onClick={() => ausnahmeGeben({ schluessel: f.anfrage.id,
                        anfrageId: f.anfrage.id, maName: f.anfrage.name || f.anfrage.maId,
                        betrag: f.betrag, forderungGrund: tt(f.grundLabel) })}
                    >🛡 {tt("Ausnahme gewähren")}</button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          DÉCISION n°7 DE WILFRID (05.09.2026) — L'ÉCART DU BELEG SE LIT ICI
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
        <div className="sec-h"><span className="sec-n">🧾</span>
          <span className="sec-t">{tt("BELEGDIFFERENZEN — AUF DEM KRAFTSTOFF-KONTO")} ({offeneDifferenzen.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Beleg niedriger als der ausgezahlte Betrag: die Differenz steht bereits als Schuld auf dem Kraftstoff-Konto des Mitarbeiters. Sie wird hier nur ANGEZEIGT — abgerechnet wird sie über den Lohnabzug, damit derselbe Betrag nie zweimal einbehalten wird.")}</div>
          {!differenzen.length && <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Keine Belegdifferenz — kein Beleg liegt unter dem ausgezahlten Betrag.")}</span></div>}
          <div className="kf-liste" style={{ marginTop: 8 }}>
            {differenzen.map((d) => (
              <div key={d.beleg.id} className={"kf-item " + (d.status === "offen" ? "orange" : "")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">🧾 {d.maName || d.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{euro(d.betrag)}</span>
                  <span className="kf-chip grau">{tt(d.grund)}</span>
                  <span className={"kf-chip " + (d.status === "offen" ? "orange" : "gruen")}>
                    {tt(d.status === "offen" ? "offen" : "ausgeglichen")}</span>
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
        <div className="sec-h"><span className="sec-n">⏳</span>
          <span className="sec-t">{tt("OFFENE RÜCKZAHLUNGEN")} ({offene.length})</span></div>
        <div className="sec-b">
          {!offene.length && <div className="hint">{tt("Keine offene Rückzahlung.")}</div>}
          <div className="kf-liste">
            {offene.map((r) => (
              <div key={r.id} className="kf-item orange">
                <div className="kf-item-h">
                  <b className="kf-item-t">👤 {r.maName || r.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{euro(r.betrag)}</span>
                  <span className="kf-chip grau">{r.grund || "—"}</span>
                  <span className="kf-chip grau">📅 {dateLabel(new Date(r.createdAt))}</span>
                </div>
                <div className="kf-lt-akt no-print">
                  <button className="btn-ghost sm" disabled={!!busy}
                    onClick={() => erledigen(r, tt("zurückgezahlt"))}>✓ {tt("Zurückgezahlt")}</button>
                  <button className="btn-ghost sm" disabled={!!busy}
                    onClick={() => erledigen(r, tt("mit Lohn aufgerechnet"))}>⚖ {tt("Mit Lohn aufgerechnet")}</button>
                  {/* BUGS-947 S147-5 : le MEME predicat que la porte du depot —
                      l ecran ne montre pas un bouton qui refusera, et ne cache
                      pas une porte que la maison a ouverte par surcharge. */}
                  {darfFehlendesGeldBuchen(drole, schreibRechte) &&
                    <button className="btn-ghost sm" disabled={!!busy}
                      title={tt("Bloc 17: nicht zurückgezahlt → fehlendes Geld (Konto, getrennt vom Lohn)")}
                      onClick={() => alsFehlend(r)}>✗ {tt("Nicht zurückgezahlt → fehlendes Geld")}</button>}
                  {/* La créance déjà réclamée s'éteint par la même porte : la
                      ligne est REPRISE (même montant, même motif de créance),
                      elle ne reste pas ouverte derrière une exonération. */}
                  {darfAusnahme &&
                    <button className="btn-ghost sm" disabled={!!busy}
                      onClick={() => ausnahmeGeben({ schluessel: r.id, anfrageId: r.anfrageId,
                        maName: r.maName || r.maId, betrag: r.betrag, forderungGrund: r.grund })}
                    >🛡 {tt("Ausnahme gewähren")}</button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          24.10.2026 · ORDRE DE WILFRID — LE REGISTRE DES EXCEPTIONS.
          « l'exception est streng dokumentiert et vue par le
            Geschäftsführung, Teamleiter, Einsatzleiter et QM-Manager »

          LA SECTION NE DISPARAÎT PAS QUAND ELLE EST VIDE — la leçon du 06.09
          (décision n°7) : la promesse la plus lourde de cette section est
          NÉGATIVE (aucun bouton pour les quatre témoins), et une absence ne
          se lit que dans une section PRÉSENTE. Son compteur « (0) » et sa
          ligne de doctrine restent lisibles sans qu'une seule exception ait
          eu à exister.

          AUCUN BOUTON ICI, POUR PERSONNE — pas même pour le Tankmanager :
          l'exception se décide sur le cas (au-dessus), elle se RELIT ici.
          ============================================================ */}
      {darfRegister && <section className="sec" data-testid="kf-rueckzahlung-ausnahmen">
        <div className="sec-h"><span className="sec-n">🛡</span>
          <span className="sec-t">{tt("AUSNAHMEN — RÜCKZAHLUNG ERLASSEN")} ({ausnahmeListe.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Vom Kraftstoff-Manager genehmigt: der Mitarbeiter war trotz Storno oder Ausfall im Einsatz und wusste nichts davon. Jede Ausnahme ist mit Grund, Person und Datum festgehalten und für Geschäftsführung, Teamleiter, Einsatzleitung und Qualitätsmanagement sichtbar.")}</div>
          {!ausnahmeListe.length && <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Keine Ausnahme — jede entfallene Schicht wurde zurückgefordert.")}</span></div>}
          <div className="kf-liste" style={{ marginTop: 8 }}>
            {ausnahmeListe.map((r) => (
              <div key={r.id} className="kf-item">
                <div className="kf-item-h">
                  <b className="kf-item-t">🛡 {r.maName || r.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip gruen">{euro(r.betrag)}</span>
                  <span className="kf-chip grau">{r.grund || "—"}</span>
                  <span className="kf-chip grau">📅 {r.ausnahmeAm ? dateLabel(new Date(r.ausnahmeAm)) : "—"}</span>
                </div>
                <div className="kf-item-z">
                  <span>{tt("Grund")}: {r.ausnahmeGrund || "—"}</span>
                  <span>{tt("genehmigt von")} {r.ausnahmeWer || "—"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>}

      {erledigt.length > 0 && <section className="sec">
        <div className="sec-h"><span className="sec-n">✓</span>
          <span className="sec-t">{tt("ERLEDIGTE RÜCKZAHLUNGEN")} ({erledigt.length})</span></div>
        <div className="sec-b"><div className="kf-liste">
          {erledigt.map((r) => (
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
      </section>}
    </div>
  );
}
