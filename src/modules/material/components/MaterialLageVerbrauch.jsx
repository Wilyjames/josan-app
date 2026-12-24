// ============================================================
//  MaterialLageVerbrauch — « MATERIAL-LAGE MIT VERBRAUCH ».
//  30.09.2026 · F1, update 12 du concept de professionnalisation
//  (Wortlaut 219) ; clause 228 pour le rendu, clause 249 pour la saisie,
//  clause 220 pour les Box de l'ATWS.
//
//  CE QU'IL MONTRE, ET POURQUOI IL FALLAIT UN ÉCRAN. Material répondait
//  « de quoi cette Schicht a-t-elle besoin » et Material-QR « qu'est-il
//  arrivé à cet article » — deux vues, et rien entre les deux. Personne ne
//  voyait LE PLAN CONTRE LE GESTE. Cet écran met les deux côte à côte, une
//  ligne par article : à gauche ce qui a été demandé et réservé, à droite ce
//  qui est sorti, arrivé, utilisé, rendu ou perdu, et au milieu la seule
//  colonne qui décide de ce que le client lira — le VERBRAUCH CONFIRMÉ.
//
//  LA CASE VIDE N'EXISTE PAS ICI. Quand aucune consommation n'est confirmée,
//  la cellule écrit « unbekannt / zu bestätigen » et son motif : « une sortie
//  de stock n'est pas une consommation ». Un blanc se lirait « oublié », et
//  c'est exactement ce que l'update 12 corrige.
//
//  CE QU'IL N'EST PAS. Il n'écrit rien. Aucun repository n'est importé : le
//  composant appelle `onVerbrauchBuchen` / `onVerbrauchZuruecknehmen`, et
//  c'est l'intégrateur qui passe la porte (même règle que `NachweisPanel` et
//  `SchichtDetail` : un écran ne détient pas le droit d'écrire).
//
//  DEUX ARBRES SERAIENT DEUX VÉRITÉS. Le tableau du bureau et la pile du
//  téléphone lisent LA MÊME liste `bilanz.zeilen` — la bascule est une media
//  query en fin de bloc de style (== ANKER-F1-MATERIALLAGE ==), pas un
//  second rendu. Sept nombres ne tiennent pas sur 430 px, et un défilement en
//  travers cacherait justement la colonne du verbrauch.
//
//  LES ANCRES. Chaque zone et chaque geste porte un `data-anker` stable ;
//  la liste et la recette sont dans le rapport (registre F7).
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
// BUGS-947 · S171-4 — `berlinZeit` est l'autorite d'affichage du depot pour
// « quelle heure etait-il a Berlin » (lib/dates.js, etalon n°252). Deux autres
// ecrans du module la lisent deja (MaterialMaBereich, MaterialVerfolgung).
import { berlinZeit } from "../../../lib/dates.js";
import {
  ZUSTAND_WORT, REGEL_QUELLE, REGEL_WORT, QUELLE_WORT, schichtBilanz, istWert, stornoWirkung,
  verbrauchFehler, stornoGrundFehler, IST_UNBEKANNT,
} from "../bewegung.js";
// 01.10.2026 · décision 38 — le mot de la règle qui a joué sur « Noch draußen ».
import { VERBRAUCHSART_WORT } from "../verbrauchsart.js"; import { verbrauchEreignisId } from "../verbrauchEreignis.js";   // eslint react-refresh : un fichier de composant n'exporte que des composants

const txt = (v) => String(v == null ? "" : v).trim();
/** Un nombre tel que la maison l'écrit : la virgule décimale, jamais le
 *  point. `null` ne s'écrit pas « 0 » — il ne s'écrit pas du tout. */
const zahl = (n) => (n == null ? null
  : (Number.isInteger(n) ? String(n) : String(n).replace(".", ",")));
/** Une quantité avec son unité, ou `null`. Une unité absente ne fabrique pas
 *  d'espace en trop. */
const menge = (n, einheit) => (n == null ? null : [zahl(n), txt(einheit)].filter(Boolean).join(" "));

/** La pastille d'un état. Le mot ET la teinte : le statut vit dans sa propre
 *  pastille, jamais dans la couleur d'un bouton voisin. */
function Zustand({ zustand }) {
  if (!zustand) return null;
  return (
    <span className={"mlv-zst mlv-zst-" + zustand} data-anker={"mlv-zst-" + zustand}>
      {tt(ZUSTAND_WORT[zustand] || zustand)}
    </span>
  );
}

/** La provenance d'une ligne — qui, quand, par quel canal, avec quelle
 *  preuve. Repliée par défaut : elle explique, elle n'encombre pas. */
function Herkunft({ zeile }) {
  const liste = zeile.herkunft || [];
  if (!liste.length) return null;
  return (
    <details className="mlv-herkunft" data-anker={"mlv-herkunft-" + zeile.schluessel}>
      <summary className="mlv-herkunft-kopf">
        {tt("Herkunft")} · {liste.length}
        {zeile.scans > zeile.ereignisse
          ? " · " + zeile.scans + " " + tt("Scans") + " / " + zeile.ereignisse + " " + tt("Ereignisse")
          : ""}
      </summary>
      <ul className="mlv-herkunft-liste">
        {liste.map((h, i) => (
          <li key={i}>
            {[tt(ZUSTAND_WORT[h.feld] || h.feld),
              h.text,
              h.wer,
              // BUGS-947 · S171-4 — l'horodatage vient de `toISOString()`, donc
              // d'UTC : coupe a la main, il s'affichait 1 a 2 h en retard, et
              // le JOUR etait faux pres de minuit. `berlinZeit` nomme le
              // fuseau. Affichage seul — rien de calcule ici.
              h.wann ? berlinZeit(h.wann) : null,
              h.quelle ? tt(QUELLE_WORT[h.quelle] || h.quelle) : tt("Quelle unbekannt"),
              h.beleg ? (h.beleg.name || tt("Beleg")) : null,
            ].filter(Boolean).join(" · ")}
          </li>
        ))}
      </ul>
    </details>
  );
}

/** La cellule du fait confirmé. Elle ne lit QUE `bestaetigterVerbrauch` :
 *  ni la sortie, ni l'arrivée, ni la demande. C'est la phrase du concept,
 *  appliquée à la lettre — et son absence se dit, avec son motif. */
function IstZelle({ zeile }) {
  const w = istWert(zeile);
  if (w.bestaetigt) {
    return <span className="mlv-ist" data-anker={"mlv-ist-" + zeile.schluessel}>{w.wert}</span>;
  }
  return (
    <span className="mlv-ist-offen" data-anker={"mlv-ist-offen-" + zeile.schluessel}
      title={tt(w.grund)}>
      {tt(IST_UNBEKANNT)}
    </span>
  );
}

/** Ce que le plan demande — avec le nombre de répétitions du classeur et la
 *  règle retenue. « 3 Zeilen, als Vorhaltung gelesen » : le lecteur sait
 *  pourquoi trois lignes de 130 m ne font pas 390. */
function PlanZelle({ zeile }) {
  const p = zeile.plan;
  if (!p) return <span className="mlv-mini">{tt("Nicht geplant")}</span>;
  const w = zeile.geplant == null ? null : menge(zeile.geplant, zeile.einheit || p.einheit);
  return (
    <>
      <span className="mlv-zahl">{w || tt("—")}</span>
      {p.boxen != null && <span className="mlv-mini">{zahl(p.boxen) + " " + tt("Box")}</span>}
      {p.wiederholungen > 1 && (
        <span className="mlv-mini" title={p.herkunft ? p.herkunft.text : ""}>
          {p.wiederholungen + " " + tt("Zeilen")}
          {p.regelQuelle === REGEL_QUELLE.KONZEPT
            ? " · " + tt("als Vorhaltung gelesen")
            : " · " + tt(REGEL_WORT[p.regel] || p.regel)}
        </span>
      )}
      {p.einheitKonflikt && (
        <span className="mlv-mini" data-anker={"mlv-einheit-konflikt-" + zeile.schluessel}>
          {tt("Mehrere Einheiten — keine Summe möglich")}
        </span>
      )}
      {zeile.widerrufen && (
        <span className="mlv-mini" data-anker={"mlv-widerrufen-" + zeile.schluessel}>
          {tt("Widerrufen") + " · " + (menge(zeile.widerrufen.menge, zeile.widerrufen.einheit) || "")}
        </span>
      )}
    </>
  );
}

/** DÉCISION 38 — sous « Noch draußen », la règle qui a joué : consommable
 *  (le Verbrauch est soldé), durable, ou « nicht angegeben » (le défaut,
 *  durable). Un défaut appliqué ne se montre pas comme un choix fait. */
function ArtRegel({ zeile }) {
  const k = zeile.verbrauchsart == null ? "null" : zeile.verbrauchsart;
  return (
    <span className="mlv-mini" data-anker={"mlv-verbrauchsart-" + zeile.schluessel}
      data-verbrauchsart={zeile.verbrauchsart == null ? "" : zeile.verbrauchsart}
      title={tt(zeile.verbrauchsartSatz)}>
      {tt(VERBRAUCHSART_WORT[k])}
    </span>
  );
}

/**
 *  L'ÉCRAN.
 *
 *  @param bedarf      les demandes de la Schicht (`planBedarf`), déjà
 *                     rapprochées : une par article.
 *  @param bewegungen  les mouvements lus (`bewegungenLesen().bewegungen`).
 *  @param schicht     `{ sid, baustelle, tag }` — l'identité de la Schicht.
 *  @param storniert   la Schicht est annulée : la demande tombe, les
 *                     mouvements constatés restent.
 *  @param lesen       lecture seule (droit absent, mois clos) : la zone de
 *                     saisie disparaît, le bilan reste entier.
 *  @param sperrGrund  POURQUOI c'est en lecture seule. Un écran figé sans
 *                     motif est un mur (règle de la maison).
 *  @param onVerbrauchBuchen        ({ artikelId, name, menge, einheit, schicht, geplant })
 *  @param onVerbrauchZuruecknehmen (id, grund)
 *  @param verbrauchZeilen  les `verbrauch` bruts de cette Schicht, pour le
 *                     chemin de retour ligne par ligne.
 *  @param inventar    les fiches du catalogue (`mat.inventar`) : elles portent
 *                     la Verbrauchsart (décision 38). `null` = non fournies —
 *                     chaque article prend le défaut, durable, et la fiche dit
 *                     « nicht angegeben ».
 */
export default function MaterialLageVerbrauch({
  bedarf = [], bewegungen = [], schicht = null, storniert = false,
  lesen = false, sperrGrund = "", verbrauchZeilen = [], inventar = null,
  onVerbrauchBuchen = null, onVerbrauchZuruecknehmen = null,
}) {
  const [neu, setNeu] = useState({ schluessel: "", menge: "" });
  const [fehler, setFehler] = useState("");
  // BUGS-947 · S170-8 — le drapeau d'occupation de la buchung.
  const [busy, setBusy] = useState(false); const sendung = useRef(null); // 27.10.2026 · audit n°9 — l'envoi en vol et SA clef d'événement
  const [stornoId, setStornoId] = useState("");
  const [stornoGrund, setStornoGrund] = useState("");

  const bilanz = useMemo(
    () => schichtBilanz({ bedarf, bewegungen, schicht, storniert, inventar }),
    [bedarf, bewegungen, schicht, storniert, inventar],
  );
  const wirkung = useMemo(() => stornoWirkung(bilanz), [bilanz]);
  const gewaehlt = bilanz.zeilen.find((z) => z.schluessel === neu.schluessel) || null;

  const buchen = async () => {
    // BUGS-947 · S170-8 — UN CLIC, UNE BUCHUNG. Le bouton n'etait ferme que
    // sur « aucun article » ou « menge vide » : les deux restent VRAIES
    // pendant toute l'attente de `onVerbrauchBuchen`, donc un double clic
    // bookait la consommation DEUX fois. Le formulaire ne se vide qu'apres le
    // retour, ce qui laissait la fenetre grande ouverte.
    if (busy) return; if (sendung.current) return; sendung.current = verbrauchEreignisId(); // 27.10.2026 · audit n°9 — le ref AVANT le premier await, et une clef par envoi
    setBusy(true);
    try { try { await buchenJetzt(); } finally { sendung.current = null; } } finally { setBusy(false); }
  };
  const buchenJetzt = async () => {
    setFehler("");
    if (!gewaehlt) { setFehler(tt("Zuerst einen Artikel wählen")); return; }
    const eingabe = {
      artikelId: gewaehlt.artikelId, name: gewaehlt.name, menge: neu.menge,
      einheit: gewaehlt.einheit, schicht, akteur: "—",
    };
    // LE MÊME JUGE QUE LA PORTE, avant le clic. `akteur` est posé par
    // l'intégrateur : ici on ne juge que ce que l'écran connaît, et on ne
    // fabrique pas de nom.
    const f = verbrauchFehler({ ...eingabe, akteur: "geprüft" },
      { ausgegeben: gewaehlt.ausgegeben > 0 ? gewaehlt.ausgegeben : null });
    if (f) { setFehler(f); return; }
    if (!onVerbrauchBuchen) return;
    try {
      await onVerbrauchBuchen({ artikelId: gewaehlt.artikelId, name: gewaehlt.name,
        menge: neu.menge, einheit: gewaehlt.einheit, schicht,
        geplant: gewaehlt.geplant, ereignisId: sendung.current });
      setNeu({ schluessel: "", menge: "" });
    } catch (e) { setFehler(klartextBreit(e && e.message ? e.message : String(e))); }
  };

  const zurueck = async (id) => {
    setFehler("");
    const g = stornoGrundFehler({ grund: stornoGrund });
    if (g) { setFehler(g); return; }
    if (!onVerbrauchZuruecknehmen) return;
    try {
      await onVerbrauchZuruecknehmen(id, stornoGrund);
      setStornoId(""); setStornoGrund("");
    } catch (e) { setFehler(klartextBreit(e && e.message ? e.message : String(e))); }
  };

  return (
    <section className="mlv" data-anker="mlv" aria-label={tt("Material-Lage mit Verbrauch")}>
      <header className="mlv-kopf" data-anker="mlv-kopf">
        <span className="mlv-kopf-t">{tt("Material-Lage mit Verbrauch")}</span>
        <span className="mlv-kopf-d" data-anker="mlv-kopf-schicht">
          {[txt(schicht && schicht.baustelle), txt(schicht && schicht.tag)]
            .filter(Boolean).join(" · ") || tt("Keine Schicht gewählt")}
        </span>
        {storniert && (
          <span className="mlv-kopf-marke" data-anker="mlv-kopf-storniert">
            {tt("Schicht storniert")}
          </span>
        )}
        {bilanz.zusammengefasst.length > 0 && (
          <span className="mlv-kopf-d" data-anker="mlv-kopf-scans"
            title={tt("Zwei Scans desselben Ereignisses zählen einmal")}>
            {bilanz.zusammengefasst.length + " " + tt("doppelte Scans zusammengefasst")}
          </span>
        )}
      </header>

      {fehler && (
        <div className="field-fehler mlv-fehler" role="alert" data-anker="mlv-fehler">{fehler}</div>
      )}

      {!bilanz.zeilen.length && (
        <div className="empty mlv-leer" data-anker="mlv-leer">
          {tt(leerSatz("Für diese Schicht ist kein Material geplant und keine Bewegung erfasst.", QUELLE.material))}
        </div>
      )}

      {/* LE BUREAU — un tableau dans son enveloppe défilante. */}
      {bilanz.zeilen.length > 0 && (
        <div className="tbl-wrap mlv-tbl-wrap" data-anker="mlv-tbl-wrap">
          <div className="table-scroll"><table className="tbl mlv-tbl" data-anker="mlv-tbl">
            <thead>
              <tr>
                <th>{tt("Artikel")}</th>
                <th className="num">{tt("Geplant")}</th>
                <th className="num">{tt("Ausgegeben")}</th>
                <th className="num">{tt("Angekommen")}</th>
                <th className="num">{tt("Bestätigter Verbrauch")}</th>
                <th className="num">{tt("Zurückgegeben")}</th>
                <th className="num">{tt("Verloren")}</th>
                <th className="num">{tt("Noch draußen")}</th>
                <th>{tt("Zustand")}</th>
              </tr>
            </thead>
            <tbody>
              {bilanz.zeilen.map((z) => (
                <tr key={z.schluessel} data-anker={"mlv-zeile-" + z.schluessel}>
                  <td>
                    <span className="mlv-art">{z.name}</span>
                    {z.einheitKonflikt && (
                      <span className="mlv-mini">{tt("Mehrere Einheiten — keine Summe möglich")}</span>
                    )}
                    <Herkunft zeile={z} />
                  </td>
                  <td className="num"><PlanZelle zeile={z} /></td>
                  <td className="num mlv-zahl">{menge(z.ausgegeben, z.einheit) || tt("—")}</td>
                  <td className="num mlv-zahl">{menge(z.angekommen, z.einheit) || tt("—")}</td>
                  <td className="num"><IstZelle zeile={z} /></td>
                  <td className="num mlv-zahl">{menge(z.zurueck, z.einheit) || tt("—")}</td>
                  <td className="num mlv-zahl">{menge(z.verloren, z.einheit) || tt("—")}</td>
                  <td className="num mlv-zahl">
                    {z.offen == null
                      ? <OffenLeer zeile={z} />
                      : menge(z.offen, z.einheit)}
                    {z.offen != null && <ArtRegel zeile={z} />}
                  </td>
                  <td><Zustand zustand={z.zustand} /></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      )}

      {/* LE TÉLÉPHONE — la MÊME liste, en fiches. */}
      {bilanz.zeilen.length > 0 && (
        <div className="mlv-pile" data-anker="mlv-pile">
          {bilanz.zeilen.map((z) => (
            <article className="card mlv-fiche" key={z.schluessel}
              data-anker={"mlv-fiche-" + z.schluessel}>
              <div className="mlv-fiche-kopf">
                <span className="mlv-art">{z.name}</span>
                <Zustand zustand={z.zustand} />
              </div>
              <dl className="mlv-paare">
                <div className="mlv-paar"><dt>{tt("Geplant")}</dt>
                  <dd>{menge(z.geplant, z.einheit) || tt("—")}</dd></div>
                <div className="mlv-paar"><dt>{tt("Ausgegeben")}</dt>
                  <dd>{menge(z.ausgegeben, z.einheit) || tt("—")}</dd></div>
                <div className="mlv-paar"><dt>{tt("Angekommen")}</dt>
                  <dd>{menge(z.angekommen, z.einheit) || tt("—")}</dd></div>
                <div className="mlv-paar"><dt>{tt("Bestätigter Verbrauch")}</dt>
                  <dd><IstZelle zeile={z} /></dd></div>
                <div className="mlv-paar"><dt>{tt("Zurückgegeben")}</dt>
                  <dd>{menge(z.zurueck, z.einheit) || tt("—")}</dd></div>
                <div className="mlv-paar"><dt>{tt("Verloren")}</dt>
                  <dd>{menge(z.verloren, z.einheit) || tt("—")}</dd></div>
                <div className="mlv-paar"><dt>{tt("Noch draußen")}</dt>
                  <dd>{z.offen == null ? <OffenLeer zeile={z} /> : menge(z.offen, z.einheit)}
                    {z.offen != null && <ArtRegel zeile={z} />}</dd></div>
              </dl>
              <Herkunft zeile={z} />
            </article>
          ))}
        </div>
      )}

      {/* CE QU'UNE ANNULATION FERAIT — montré AVANT, jamais après. */}
      {!storniert && wirkung.widerrufen.length > 0 && (
        <p className="field-hilfe" data-anker="mlv-storno-vorschau">
          {tt("Eine Stornierung dieser Schicht würde die Reservierung aufheben; die erfassten Bewegungen bleiben bestehen.")}
        </p>
      )}

      {/* LA SAISIE — absente en lecture seule, et l'écran DIT pourquoi. */}
      {lesen ? (
        <p className="field-hilfe" data-anker="mlv-gesperrt">
          {txt(sperrGrund) || tt("Diese Schicht ist schreibgeschützt.")}
        </p>
      ) : (
        <div className="mlv-neu" data-anker="mlv-neu">
          <label className="field" data-anker="mlv-neu-artikel">
            <span className="lbl">{tt("Artikel")}</span>
            <JosanWahl className="inp" value={neu.schluessel}
              aria-label={tt("Artikel des Verbrauchs")}
              onChange={(e) => setNeu((n) => ({ ...n, schluessel: e.target.value }))}>
              <option value="">{tt("Artikel wählen …")}</option>
              {bilanz.zeilen.map((z) => (
                <option key={z.schluessel} value={z.schluessel}>{z.name}</option>
              ))}
            </JosanWahl>
          </label>
          <label className="field" data-anker="mlv-neu-menge">
            <span className="lbl">
              {tt("Verbrauchte Menge")}{gewaehlt && gewaehlt.einheit ? " (" + gewaehlt.einheit + ")" : ""}
            </span>
            {/* Clause 249 : le champ ATTEND la fin du nombre. Un refus par
                lettre a coûté cinq messages pour cinq caractères, et le
                Wortlaut a tranché : on juge une valeur, pas un préfixe. */}
            <GeduldigesFeld className="inp num" value={neu.menge}
              inputMode="decimal" ankerName="mlv-neu-menge-f"
              aria-label={tt("Verbrauchte Menge")}
              onCommit={(v) => setNeu((n) => ({ ...n, menge: v }))} />
          </label>
          <div className="aktionen-unten mlv-neu-akt">
            <button type="button" className="btn-prim" data-anker="mlv-neu-buchen"
              onClick={buchen} disabled={busy || !gewaehlt || !txt(neu.menge)}
              title={!gewaehlt ? tt("Zuerst einen Artikel wählen")
                : (!txt(neu.menge) ? tt("Ohne Menge ist der Verbrauch nicht erfasst — eine leere Menge ist keine Null.") : "")}>
              {tt("Verbrauch bestätigen")}
            </button>
          </div>
        </div>
      )}

      {/* LE CHEMIN DE RETOUR, LIGNE PAR LIGNE. Un fait retiré ne disparaît
          pas : il reste lisible, barré de son motif. */}
      {verbrauchZeilen.length > 0 && (
        <div className="tbl-wrap" data-anker="mlv-verbrauch-wrap">
          <div className="table-scroll"><table className="tbl" data-anker="mlv-verbrauch-tbl">
            <thead>
              <tr>
                <th>{tt("Bestätigter Verbrauch")}</th>
                <th className="num">{tt("Menge")}</th>
                <th>{tt("Erfasser")}</th>
                <th>{tt("Zeit")}</th>
                <th aria-label={tt("Aktion")} />
              </tr>
            </thead>
            <tbody>
              {verbrauchZeilen.map((v) => (
                <tr key={v.id} data-anker={"mlv-verbrauch-" + v.id}>
                  <td>
                    <span className="mlv-art">{v.name}</span>
                    {v.storniert && (
                      <span className="mlv-mini" data-anker={"mlv-verbrauch-storno-" + v.id}>
                        {tt("Zurückgenommen") + " · " + txt(v.stornoGrund)}
                      </span>
                    )}
                  </td>
                  <td className="num mlv-zahl">{menge(v.menge, v.einheit)}</td>
                  <td>{txt(v.akteur) || tt("unbekannt")}</td>
                  {/* BUGS-947 · S171-4 — meme regle dans le tableau : l'heure
                      du geste se lit a Berlin, pas a UTC. */}
                  <td>{berlinZeit(v.ts)}</td>
                  <td>
                    {!v.storniert && !lesen && (stornoId === v.id ? (
                      <>
                        <GeduldigesFeld className="inp" value={stornoGrund}
                          ankerName={"mlv-storno-grund-" + v.id}
                          aria-label={tt("Grund der Rücknahme")}
                          placeholder={tt("Grund der Rücknahme")}
                          onCommit={setStornoGrund} />
                        <button type="button" className="btn-danger mlv-weg"
                          data-anker={"mlv-storno-ok-" + v.id}
                          onClick={() => zurueck(v.id)}
                          disabled={!txt(stornoGrund)}
                          title={!txt(stornoGrund)
                            ? tt("Eine Rücknahme braucht einen Grund — ohne ihn lässt sich später nicht erklären, warum der Vorgang verschwand.")
                            : ""}>
                          {tt("Zurücknehmen")}
                        </button>
                      </>
                    ) : (
                      <button type="button" className="btn mlv-weg"
                        data-anker={"mlv-storno-" + v.id}
                        onClick={() => { setStornoId(v.id); setStornoGrund(""); }}>
                        {tt("Zurücknehmen")}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      )}
    </section>
  );
}


// ============================================================
//  11.11.2026 · « NOCH DRAUSSEN » QUAND LE NOMBRE N'EXISTE PAS
//  (revue du module, M1.c-material).
//
//  Ce composant vit EN FIN DE FICHIER, et c'est voulu : le banc du Gate
//  Sweep relève l'ancre `mlv-neu-buchen` par sa LIGNE dans ce fichier et la
//  recopie dans les fiches de jour du drehbuch
//  (`scripts/v10/lauf4/kontrollen.mjs`, `src/__tests__/lauf4/kontrollen.test.js` ①).
//  Dix-sept lignes posées plus haut déplaçaient l'ancre et rendaient trois
//  fiches de jour périmées — des artefacts que ce poste n'a pas le droit de
//  refabriquer. Déclaration de fonction, donc hoistée : le composant plus
//  haut l'emploie sans rien devoir à l'ordre des lignes.
// ============================================================
/**
 *  « NOCH DRAUSSEN » QUAND LE NOMBRE N'EXISTE PAS. Deux causes, deux
 *  phrases — elles ne se confondent pas :
 *   · rien n'est sorti ni arrivé → « nicht gemessen » ;
 *   · la ligne porte DEUX UNITÉS (S169-6, seconde moitié, 11.11) → le solde
 *     n'est pas un nombre, et on NOMME les deux unités. Dire « nicht
 *     gemessen » serait faux : c'est mesuré, mais pas en une seule unité.
 */
function OffenLeer({ zeile }) {
  const e = (zeile && zeile.einheitKonflikt && (zeile.einheiten || []).filter(Boolean)) || [];
  if (!e.length) return <span className="mlv-mini">{tt("nicht gemessen")}</span>;
  return (
    <span className="mlv-mini" data-anker={"mlv-offen-einheiten-" + zeile.schluessel}
      title={tt("Mehrere Einheiten — keine Summe möglich")}>{e.join("/")}</span>
  );
}
