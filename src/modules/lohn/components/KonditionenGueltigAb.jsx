// ============================================================
//  KonditionenGueltigAb — 30.09.2026 · PHASE E, MISSION E2 (update 10 du
//  concept, Wortlaut 219) : « Taux historisés par date d'effet ; une
//  modification aujourd'hui ne réécrit pas un mois clos, qui refuse le
//  recalcul. »
//
//  UNE ENTRÉE NEUVE, RIEN DE RETIRÉ (menus sacrés, n°60). Cet écran s'ajoute
//  au Lohn-Bereich ; l'onglet « Konditionen » existant garde ses champs, ses
//  règles de Zuschlag, ses Pausen et son régime VMA. Ce qui change ici est le
//  SEUL point que l'onglet ne pouvait pas tenir : un taux ne vaut plus
//  « depuis toujours », il vaut À PARTIR D'UN JOUR, et l'on voit d'un coup
//  d'oeil ce qui a valu avant.
//
//  CE QUE CET ÉCRAN EXISTE POUR EMPÊCHER. Qu'un Grundlohn porté de 15,00 à
//  16,50 € le 3 octobre change AUSSI septembre. Tant que la version n'a pas
//  de jour, tout lecteur qui rejoue le mois (second tirage DATEV,
//  Stundenzettel réimprimé, photographie du Monatsabschluss) recalcule au
//  taux du jour. Ici la date est OBLIGATOIRE, elle se voit, et la porte
//  refuse un mois déjà clos en le nommant.
//
//  01.10.2026 · DÉCISION 43 — ET IL DIT CE QU'IL NE FAIT PAS ENCORE. La
//  lecture datée n'a aucun appelant de production : une version posée ici ne
//  change aucun montant. L'écran reste et le dit en toutes lettres, sous
//  l'ancre `kondition.noch-ohne-wirkung`, avec la phrase que tient
//  `konditionWirkungHinweis()` ; la probe montre côte à côte le taux que la
//  version donnerait et celui que la paie calcule AUJOURD'HUI. Le câblage est
//  la mission E2b. DÉCISION 46 : le supplément de tous (« Funktions-Zusatz für
//  alle ») se date ici aussi, sans Mitarbeiter.
//
//  CE QU'IL NE FAIT PAS. Il ne calcule aucun taux : `satzAm` demande la
//  composition à `satzHerkunft` (n°S08), qui demande le total à `rateFor`.
//  Une seule autorité par centime. Il n'écrit pas non plus dans `sd.loehne` :
//  il pose une VERSION à côté, par la porte `konditionenSetzen`.
//
//  CLAUSE 249 — AUCUNE SAISIE NE REFUSE LETTRE PAR LETTRE. Le montant passe
//  par `GeduldigesFeld` : il garde le texte tapé, il ne juge qu'à la sortie
//  du champ ou sur Entrée, et son refus dit pourquoi, une seule fois.
//
//  CHARTE 4B et clause 228 : classes déclarées dans `src/styles.js` (bloc
//  nommé ANKER-E2-KONDITIONEN, préfixe `.kge-`), aucune couleur en dur,
//  aucun `!important`, une colonne sous 430 px, en-tête collant, actions en
//  bas, cibles de 44 px, aucun défilement horizontal, sombre complet. Chaque
//  texte passe par `tt()`. Chaque zone porte son `data-anker`.
// ============================================================
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean, euro } from "../../../lib/format.js";
import { berlinDatum } from "../../../lib/dates.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { darfLohnsaetze } from "../../../lib/lohnsaetze.js";
import {
  KONDITION_ARTEN, KONDITION_ART_LABEL,
  konditionFehler, konditionHistorie, konditionSerien,
  konditionenBefund, satzAm, konditionTag,
  konditionOhneMitarbeiter, konditionWirkungHinweis, funktionsZusaetzeAm,
} from "../konditionen.js";
import { funktionsCode } from "../../../lib/funktionen.js";
import { lohnRepository, LOHN_KONDITIONEN_QK, konditionRechtText } from "../repository.js";

/** Une pastille par état de version. UN STATUT SE LIT DANS SA PASTILLE,
 *  jamais dans la couleur d'un bouton (charte 4B point 6). */
const CHIP = { inKraft: "green", kuenftig: "amber", abgeloest: "slate" };
const CHIP_LABEL = { inKraft: "gilt", kuenftig: "künftig", abgeloest: "abgelöst" };

/** Le sujet d'une série, dit en clair. `funktion` vide = le Grundlohn de
 *  l'homme, qui n'appartient à aucun code. */
const serieTitel = (serie, nameVon) => {
  // Décision 46 : la série du supplément de tous n'a pas d'homme — elle le
  // dit, au lieu d'afficher « unbekannt () » comme un identifiant perdu.
  const wer = konditionOhneMitarbeiter(serie.art) ? tt("Alle Mitarbeiter") : nameVon(serie.mitarbeiterId);
  const art = tt(KONDITION_ART_LABEL[serie.art] || serie.art);
  return serie.funktion ? `${wer} · ${art} ${serie.funktion}` : `${wer} · ${art}`;
};

export default function KonditionenGueltigAb({ sd, drole = null, toast = null, heute = null }) {
  const qc = useQueryClient();
  const darf = darfLohnsaetze(drole);
  // Le refus se dit AVANT le clic : `title` porte la phrase, jamais une
  // chaîne vide qui laisserait le bouton muet (règle de la maison, 09.08).
  // Et c'est LA MÊME phrase que celle que la porte jette (`konditionRechtText`)
  // : deux formulations d'un seul refus finissent par se contredire.
  const ohneRecht = darf ? "" : konditionRechtText();
  // Décision 43 : la phrase d'état, ou "" le jour où la mission E2b est livrée.
  const hinweis = konditionWirkungHinweis();

  const q = useQuery({ queryKey: LOHN_KONDITIONEN_QK, queryFn: () => lohnRepository.konditionen() });
  // `null ≠ []` : tant que la lecture n'a rien rendu, l'écran ne prétend pas
  // que la maison n'a aucune version. `konditionenBefund` tient la nuance.
  const befund = useMemo(() => konditionenBefund(q.isSuccess ? q.data : null), [q.isSuccess, q.data]);
  const liste = befund.liste;

  const mitarbeiter = useMemo(
    () => ((sd && sd.mitarbeiter) || []).filter((m) => m && m.id && m.name),
    [sd]);
  const nameVon = useMemo(() => {
    const k = new Map(mitarbeiter.map((m) => [m.id, m.name]));
    // Un identifiant qu'aucune fiche ne porte ne devient pas un nom : il
    // reste ce qu'il est, et l'écran dit qu'il est inconnu.
    return (id) => k.get(id) || `${tt("unbekannt")} (${clean(id)})`;
  }, [mitarbeiter]);

  const [tag, setTag] = useState(() => konditionTag(heute));
  const [entwurf, setEntwurf] = useState(() => ({
    mitarbeiterId: "", art: "grundlohn", schluessel: "", wert: "", gueltigAb: "", notiz: "",
  }));
  const [ruecknahme, setRuecknahme] = useState(null);   // { id, grund }
  const [offen, setOffen] = useState({});

  const serien = useMemo(() => konditionSerien(liste), [liste]);
  const fehler = konditionFehler(entwurf);

  const setzen = useMutation({
    mutationFn: (k) => lohnRepository.konditionenSetzen({ kondition: k, drole }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LOHN_KONDITIONEN_QK });
      setEntwurf((e) => ({ ...e, wert: "", notiz: "" }));
      // Décision 43 : le toast ne laisse pas croire que le taux a changé.
      if (toast) toast(hinweis ? tt("Kondition gespeichert — sie wirkt noch nicht auf den Lohn") : tt("Kondition gespeichert"));
    },
    // Le motif du refus vient de la PORTE, jamais un « ungültig » nu.
    onError: (e) => { if (toast) toast(clean(e && e.message) || tt("Kondition nicht gespeichert"), "err"); },
  });
  const zurueck = useMutation({
    mutationFn: ({ id, grund }) => lohnRepository.konditionenZuruecknehmen({ id, grund, drole }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LOHN_KONDITIONEN_QK });
      setRuecknahme(null);
      if (toast) toast(tt("Kondition zurückgenommen"));
    },
    onError: (e) => { if (toast) toast(clean(e && e.message) || tt("Kondition nicht zurückgenommen"), "err"); },
  });

  const laeuft = setzen.isPending || zurueck.isPending;
  const knopfGrund = ohneRecht || (fehler ? tt(fehler) : (laeuft ? tt("Wird gespeichert …") : tt("Kondition mit Gültig-ab speichern")));

  // LE TAUX DU JOUR CHOISI, pour l'homme du brouillon : la preuve, à l'écran,
  // que la date change le nombre. `satz === null` veut dire « kein_satz » —
  // l'état, pas un zéro muet.
  //  DÉCISION 43 : à côté, le taux que la paie calcule AUJOURD'HUI pour ce même
  //  jour — `satzAm` sans aucune version (`null`), c'est-à-dire les Stammdaten
  //  nues que lisent `rateFor` et les exports. Deux nombres, deux mots : ce
  //  que la version donnerait, et ce qui est payé.
  const probe = useMemo(() => {
    if (!clean(entwurf.mitarbeiterId)) return null;
    return satzAm(sd, liste, clean(entwurf.mitarbeiterId), clean(entwurf.schluessel), tag);
  }, [sd, liste, entwurf.mitarbeiterId, entwurf.schluessel, tag]);
  const probeHeute = useMemo(() => {
    if (!clean(entwurf.mitarbeiterId)) return null;
    return satzAm(sd, null, clean(entwurf.mitarbeiterId), clean(entwurf.schluessel), tag);
  }, [sd, entwurf.mitarbeiterId, entwurf.schluessel, tag]);
  //  Décision 46 : le supplément de tous pour le code du brouillon, au jour
  //  choisi. `null` = aucun supplément porté pour ce code (l'état, pas 0).
  const alleCode = konditionOhneMitarbeiter(entwurf.art) ? funktionsCode(clean(entwurf.schluessel)) : null;
  const probeAlle = useMemo(() => {
    if (!alleCode) return null;
    const t = funktionsZusaetzeAm(sd, liste, tag);
    const w = t && t[alleCode] != null && t[alleCode] !== "" ? Number(t[alleCode]) : null;
    const h = sd && sd.funktionsZusaetze && sd.funktionsZusaetze[alleCode] != null && sd.funktionsZusaetze[alleCode] !== ""
      ? Number(sd.funktionsZusaetze[alleCode]) : null;
    return { code: alleCode, wert: Number.isFinite(w) ? w : null, heute: Number.isFinite(h) ? h : null };
  }, [sd, liste, tag, alleCode]);
  const ohneMa = konditionOhneMitarbeiter(entwurf.art);

  return (
    <section className="kge" aria-label={tt("Konditionen mit Gültig-ab")} data-anker="kondition.schirm">
      <header className="kge-kopf" data-anker="kondition.kopf">
        {/* Clause 311 : l'aide quitte la vue et vit derrière une ⓘ, à côté du
            titre ; la phrase reste lisible au clavier et au lecteur d'écran. */}
        <div className="kge-kopf-text">
          <h3>{tt("Konditionen mit Gültig-ab")}
            <span className="kauf-info kge-unter" tabIndex={0}
              title={tt("Hier wird festgehalten, ab welchem Tag ein Satz gelten soll.")}
              aria-label={tt("Hier wird festgehalten, ab welchem Tag ein Satz gelten soll.")}>ⓘ</span>
          </h3>
        </div>
        <label className="kge-stichtag" data-anker="kondition.stichtag">
          <span>{tt("Stand am")}</span>
          <DatumFeld className="inp" value={tag} data-testid="kge-stichtag"
            title={tt("Zeigt, welcher Satz an diesem Tag gilt")}
            onChange={(e) => setTag(clean(e.target.value))} />
        </label>
      </header>

      {/* DÉCISION 43 : l'état, en toutes lettres, avant toute saisie. */}
      {hinweis ? (
        <p className="kge-warn" role="note" data-anker="kondition.noch-ohne-wirkung">{tt(hinweis)}</p>
      ) : null}

      {befund.stand === "unbekannt" && (
        <p className="kge-leer" data-anker="kondition.unbekannt">{tt("Noch nicht gemessen — die Konditionen wurden nicht gelesen.")}</p>
      )}
      {befund.stand === "leer" && (
        <p className="kge-leer" data-anker="kondition.leer">{tt("Keine datierte Kondition. Es gilt der Satz aus den Stammdaten.")}</p>
      )}
      {befund.verworfen > 0 && (
        <p className="kge-warn" data-anker="kondition.verworfen">
          {tt("{n} Einträge sind unlesbar und zahlen niemanden.").replace("{n}", String(befund.verworfen))}
        </p>
      )}

      {/* ---- LE BROUILLON : une version, et sa date ---- */}
      <div className="kge-neu card" data-anker="kondition.neu">
        <div className="kge-gitter">
          <label className="kge-feld">
            <span>{tt("Mitarbeiter")}</span>
            <select className="inp" value={ohneMa ? "" : entwurf.mitarbeiterId} disabled={!darf || ohneMa}
              title={ohneMa ? tt("Der Zusatz für alle gehört keinem einzelnen Mitarbeiter.") : ohneRecht}
              data-anker="kondition.mitarbeiter" data-testid="kge-ma"
              onChange={(e) => setEntwurf({ ...entwurf, mitarbeiterId: e.target.value })}>
              <option value="">{tt("bitte wählen")}</option>
              {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>

          <label className="kge-feld">
            <span>{tt("Art")}</span>
            <select className="inp" value={entwurf.art} disabled={!darf} title={ohneRecht}
              data-anker="kondition.art" data-testid="kge-art"
              onChange={(e) => setEntwurf({ ...entwurf, art: e.target.value,
                // Décision 46 : passer au supplément de tous vide le choix de
                // l'homme, sinon la porte le refuserait en le nommant.
                mitarbeiterId: konditionOhneMitarbeiter(e.target.value) ? "" : entwurf.mitarbeiterId })}>
              {KONDITION_ARTEN.map((a) => <option key={a} value={a}>{tt(KONDITION_ART_LABEL[a])}</option>)}
            </select>
          </label>

          <label className="kge-feld">
            <span>{tt("Funktion")}</span>
            <GeduldigesFeld className="inp" value={entwurf.schluessel}
              disabled={!darf || entwurf.art === "grundlohn"}
              placeholder={entwurf.art === "grundlohn" ? tt("entfällt") : tt("z. B. 100 SI")}
              title={entwurf.art === "grundlohn" ? tt("Der Grundlohn gehört dem Menschen, nicht einem Code.") : ohneRecht}
              data-anker="kondition.funktion" ankerName="kondition.funktion" data-testid="kge-funktion"
              onCommit={(v) => setEntwurf((x) => ({ ...x, schluessel: v }))} />
          </label>

          <label className="kge-feld">
            <span>{tt("Betrag je Stunde")}</span>
            <GeduldigesFeld className="inp num" inputMode="decimal" value={entwurf.wert} disabled={!darf}
              placeholder={tt("z. B. 16,50")} title={ohneRecht}
              data-anker="kondition.betrag" ankerName="kondition.betrag" data-testid="kge-betrag"
              pruefen={(v) => konditionFehler({ ...entwurf, wert: String(v).replace(",", "."), gueltigAb: entwurf.gueltigAb || "2000-01-01" })}
              onCommit={(v) => setEntwurf((x) => ({ ...x, wert: String(v).replace(",", ".") }))} />
          </label>

          <label className="kge-feld">
            <span>{tt("Gültig ab")}</span>
            <DatumFeld className="inp" value={entwurf.gueltigAb} disabled={!darf} title={ohneRecht}
              data-anker="kondition.gueltig-ab" data-testid="kge-gueltig"
              onChange={(e) => setEntwurf({ ...entwurf, gueltigAb: clean(e.target.value) })} />
          </label>

          <label className="kge-feld kge-feld-breit">
            <span>{tt("Notiz")}</span>
            <GeduldigesFeld className="inp" value={entwurf.notiz} disabled={!darf} title={ohneRecht}
              placeholder={tt("warum sich der Satz ändert")}
              data-anker="kondition.notiz" ankerName="kondition.notiz" data-testid="kge-notiz"
              onCommit={(v) => setEntwurf((x) => ({ ...x, notiz: v }))} />
          </label>
        </div>

        {/* Clause 311 : les deux ou trois lectures du taux forment UNE carte
            de lignes, plus trois boîtes empilées. */}
        {probe || probeAlle ? <div className="kge-proben">
        {probe && (
          <p className="kge-probe" data-anker="kondition.probe">
            {tt("Laut Konditionen am {tag}:").replace("{tag}", berlinDatum(tag))}{" "}
            <b>{probe.satz == null ? tt("kein Satz hinterlegt") : euro(probe.satz)}</b>{" "}
            <span className="kge-quelle">
              {probe.quelle === "kondition"
                ? tt("aus einer datierten Kondition ab {datum}").replace("{datum}", berlinDatum(probe.gueltigAb))
                : probe.quelle === "stammdaten" ? tt("aus den Stammdaten") : tt("Regel fehlt")}
            </span>
          </p>
        )}
        {probe && probeHeute && hinweis ? (
          <p className="kge-probe" data-anker="kondition.probe-heute">
            {tt("Heute gerechnet:")}{" "}
            <b>{probeHeute.satz == null ? tt("kein Satz hinterlegt") : euro(probeHeute.satz)}</b>{" "}
            <span className="kge-quelle">{tt("aus den Stammdaten")}</span>
          </p>
        ) : null}
        {probeAlle ? (
          <p className="kge-probe" data-anker="kondition.probe-alle">
            {tt("Zusatz für alle, Code {code}, am {tag}:").replace("{code}", probeAlle.code).replace("{tag}", berlinDatum(tag))}{" "}
            <b>{probeAlle.wert == null ? tt("kein Zusatz hinterlegt") : euro(probeAlle.wert)}</b>{" "}
            {hinweis ? (
              <span className="kge-quelle">
                {tt("Heute gerechnet:")} {probeAlle.heute == null ? tt("kein Zusatz hinterlegt") : euro(probeAlle.heute)}
              </span>
            ) : null}
          </p>
        ) : null}
        </div> : null}

        <div className="kge-aktionen" data-anker="kondition.aktionen">
          <button type="button" className="btn-prim" data-anker="kondition.speichern" data-testid="kge-speichern"
            disabled={!darf || !!fehler || laeuft} title={knopfGrund}
            onClick={() => setzen.mutate({ ...entwurf, wert: Number(String(entwurf.wert).replace(",", ".")) })}>
            {tt("Speichern")}
          </button>
        </div>
      </div>

      {/* ---- LES SÉRIES ET LEUR HISTOIRE ---- */}
      {serien.length === 0
        ? null
        : (
          <ul className="kge-serien" data-anker="kondition.serien">
            {serien.map((serie) => {
              const hist = konditionHistorie(liste, serie.schluessel, tag);
              const auf = !!offen[serie.schluessel];
              return (
                <li key={serie.schluessel} className="kge-serie card" data-anker="kondition.serie">
                  <button type="button" className="kge-serie-kopf" aria-expanded={auf}
                    data-anker="kondition.serie-auf" data-testid={"kge-serie-" + serie.schluessel}
                    title={auf ? tt("Verlauf schließen") : tt("Verlauf zeigen")}
                    onClick={() => setOffen((o) => ({ ...o, [serie.schluessel]: !auf }))}>
                    <span className="kge-serie-titel">{serieTitel(serie, nameVon)}</span>
                    <span className="kge-serie-zahl">{hist.length}</span>
                  </button>
                  {auf && (
                    <ol className="kge-verlauf" data-anker="kondition.verlauf">
                      {hist.map((v) => (
                        <li key={v.id} className="kge-version" data-anker="kondition.version">
                          <span className={"wchip " + CHIP[v.stand]} data-anker="kondition.stand">{tt(CHIP_LABEL[v.stand])}</span>
                          <span className="kge-betrag num">{euro(v.wert)}</span>
                          <span className="kge-spanne">
                            {berlinDatum(v.gueltigAb)}
                            {v.bis ? ` ${tt("bis")} ${berlinDatum(v.bis)}` : ` ${tt("bis heute")}`}
                          </span>
                          <span className="kge-notiz">{clean(v.notiz) || tt("ohne Notiz")}</span>
                          <button type="button" className="btn-ghost kge-zurueck"
                            data-anker="kondition.zuruecknehmen" data-testid={"kge-zurueck-" + v.id}
                            disabled={!darf || laeuft}
                            title={ohneRecht || tt("Diese Version zurücknehmen — mit Grund")}
                            onClick={() => setRuecknahme({ id: v.id, grund: "" })}>
                            {tt("Zurücknehmen")}
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              );
            })}
          </ul>
        )}

      {/* ---- LE CHEMIN DE RETOUR : jamais sans motif ---- */}
      {ruecknahme && (
        <div className="kge-ruecknahme card" data-anker="kondition.ruecknahme">
          <label className="kge-feld kge-feld-breit">
            <span>{tt("Grund")}</span>
            <GeduldigesFeld className="inp" value={ruecknahme.grund}
              placeholder={tt("warum diese Version zurückgenommen wird")}
              data-anker="kondition.grund" ankerName="kondition.grund" data-testid="kge-grund"
              onCommit={(v) => setRuecknahme((r) => (r ? { ...r, grund: v } : r))} />
          </label>
          <div className="kge-aktionen">
            <button type="button" className="btn-ghost" data-anker="kondition.abbrechen"
              onClick={() => setRuecknahme(null)} title={tt("Abbrechen")}>{tt("Abbrechen")}</button>
            <button type="button" className="btn-danger" data-anker="kondition.ruecknahme-los" data-testid="kge-ruecknahme-los"
              disabled={!clean(ruecknahme.grund) || laeuft}
              title={!clean(ruecknahme.grund) ? tt("Grund ist Pflicht") : tt("Version zurücknehmen")}
              onClick={() => zurueck.mutate(ruecknahme)}>
              {tt("Zurücknehmen")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
