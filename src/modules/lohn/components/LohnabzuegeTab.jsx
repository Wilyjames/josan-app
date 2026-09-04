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
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro, tsLabel, clean, gleicherName } from "../../../lib/format.js";
import { useLohnabzuege } from "../../kraftstoff/hooks.js";
// n°114 : les VORSCHÜSSE retombent chez le Lohn — l'Übersicht à considérer.
// n°115 : et la COUPE au salaire du 15.
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { abzugStand } from "../../antraege/logic.js";
import { berechneLohnMonat } from "../logic.js";
// 04.09 (R01 · A9) — « 39 OFFEN » a ete lu a 3,62:1 par la sonde ; l'encre
// lisible et son calcul sont dans `../farben.js`.
import { AMBER_LESBAR } from "../farben.js";
import { queryClient } from "../../../data/queryClient.js";

const STATUS_CHIP = {
  vorgeschlagen: { klasse: "amber", ic: "⏳", label: "Wartet auf Entscheidung" },
  bestaetigt: { klasse: "gruen", ic: "✓", label: "Abgezogen" },
  abgelehnt: { klasse: "rot", ic: "✕", label: "Abgelehnt" },
};

function AbzugZeile({ l, bestaetigen, ablehnen, toast }) {
  const [busy, setBusy] = useState(false);
  const [ablOffen, setAblOffen] = useState(false);
  const [grund, setGrund] = useState("");
  const chip = STATUS_CHIP[l.status] || STATUS_CHIP.vorgeschlagen;

  const ok = async () => {
    setBusy(true);
    try {
      const r = await bestaetigen({ id: l.id });
      toast && toast(`✓ ${tt("Abgezogen")} ${euro(r.lohnabzug.betrag)} — ${tt("Kraftstoff-Konto steht wieder auf")} ${euro(r.saldo)}`);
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

  return (
    <div className="kf-saldozeile">
      <b className="kf-saldozeile-n">{l.maName || l.maId}</b>
      <b className="kf-bew-b neg">{euro(l.betrag)}</b>
      <span className="fns">{l.monat}</span>
      <span className="fns">{l.grund}</span>
      <span className={"kf-chip " + chip.klasse}>{chip.ic} {tt(chip.label)}</span>

      {l.status === "vorgeschlagen" && <>
        <button className="btn-prim sm no-print" disabled={busy} onClick={ok}>
          💶 {tt("Abzug bestätigen")}</button>
        <button className="btn-ghost sm no-print" disabled={busy}
          onClick={() => setAblOffen((v) => !v)}>{tt("Ablehnen")}</button>
      </>}

      {/* Ce que le Kraftstoff a écrit en proposant — qui, quand. */}
      <span className="kf-bew-d">
        {l.vorgeschlagenVon ? `${tt("vorgeschlagen von")} ${l.vorgeschlagenVon}` : ""}
        {l.vorgeschlagenAm ? ` · ${tsLabel(l.vorgeschlagenAm)}` : ""}
      </span>

      {l.status === "bestaetigt" && <span className="kf-bew-d">
        ✓ {l.bestaetigtVon || tt("Lohnbuchhaltung")} · {tsLabel(l.bestaetigtAm)}
        {l.gekuerzt ? ` · ${tt("gekürzt von")} ${euro(l.gekuerzt)}` : ""}
      </span>}
      {l.status === "abgelehnt" && l.abgelehntGrund &&
        <span className="kf-bew-n">„{l.abgelehntGrund}“</span>}

      {ablOffen && l.status === "vorgeschlagen" && (
        <div className="kf-beleg-row" style={{ width: "100%" }}>
          <input className="inp" value={grund} placeholder={tt("Warum wird nicht abgezogen?")}
            onChange={(e) => setGrund(e.target.value)} />
          <button className="btn-ghost sm" disabled={busy || !clean(grund)} onClick={nein}>
            {tt("Ablehnung senden")}</button>
        </div>
      )}
    </div>
  );
}

export default function LohnabzuegeTab({ monat = null, bearbeiter, toast, suche,
  einsaetze = [], sd = null, konfig = null, ist = {}, statusMap = null }) {
  const az = useLohnabzuege({ monat, bearbeiter });
  const summeOffen = az.offen.reduce((s, l) => s + (+l.betrag || 0), 0);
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
  const vq = useQuery({ queryKey: ["sonstige_antraege", "lohn"], queryFn: () => sonstigeAntraegeRepository.uebersicht() });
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
  const vSummeGenehmigt = vGenehmigt.reduce((s, a) => s + (+a.betrag || 0), 0);
  const vUeberfaellig = vorschuesse.filter((a) => a.stand?.stufe === "ueberfaellig");
  const [busyId, setBusyId] = useState(null);
  // §7 — la coupe partielle : montant + motif, jamais l'un sans l'autre.
  const [teilFuer, setTeilFuer] = useState(null);
  const [teilBetrag, setTeilBetrag] = useState("");
  const [teilGrund, setTeilGrund] = useState("");
  // 11.08 — CE QUE LE MOIS PEUT ENCORE PORTER.
  //
  // Mesuré à l'écran : 450,12 € retenus sur un mois qui produit 333,28 €, et
  // un versement de −116,84 €. Décision de Wilfrid : « refuse la coupe qui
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
  const verfuegbarFuer = (name, lohnMonat) => {
    if (!sd || !einsaetze.length) return null;
    const m = String(lohnMonat || "").slice(0, 7);
    if (!m) return null;
    const monat = berechneLohnMonat({ einsaetze, sd, konfig, ist, monat: m, statusMap });
    // n°321 : le « disponible » d'une retenue se calcule sur le Brutto du mois.
    // La ligne de paie porte le nom de la CELLULE, `name` vient des Stammdaten.
    // Ne pas retrouver la ligne rendait `null` — donc AUCUN plafond de retenue.
    const r = ((monat || {}).rows || []).find((x) => gleicherName(x.name, name));
    if (!r) return null;
    const brutto = r.bruttoGerundet != null ? r.bruttoGerundet : r.brutto;
    let schon = 0;
    for (const v of (((vq.data || {}).antraege) || [])) {
      if (!v || v.typ !== "vorschuss" || !gleicherName(v.name, name)) continue;
      for (const z of (Array.isArray(v.abzuege) ? v.abzuege : []))
        if (String(z.monat || "").slice(0, 7) === m) schon += (+z.betrag || 0);
    }
    for (const l of (az.liste || []))
      if (l && l.status === "bestaetigt" && gleicherName(l.maName, name)
        && String(l.monat || "").slice(0, 7) === m) schon += (+l.betrag || 0);
    return Math.max(0, Math.round((brutto - schon) * 100) / 100);
  };

  const abziehen = async (a, extra = {}) => {
    setBusyId(a.id);
    try {
      await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: bearbeiter,
        betrag: extra.betrag === "" || extra.betrag == null ? null : +extra.betrag,
        aenderungsGrund: extra.aenderungsGrund || "",
        verfuegbar: verfuegbarFuer(a.name, a.abzugFaellig || a.entschiedenAm || a.createdAt) });
      setTeilFuer(null);
      // Même racine que le domaine : la coupe se voit aussi chez le Mitarbeiter
      // et la Verwaltung, pas seulement dans cet onglet.
      queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] });
      toast && toast(`✂ ${tt("Vom Lohn abgezogen")} — ${euro(a.betrag)}`);
    } catch (e) { toast && toast(e.message, "err"); }
    setBusyId(null);
  };

  return (
    <>
    {/* n°114/115 : L'ÜBERSICHT DES VORSCHÜSSE + LA COUPE AU 15. */}
    <section className="sec">
      <div className="sec-h"><span className="sec-n">💸</span>
        <span className="sec-t">{tt("VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15.")} ({vorschuesse.length})</span>
        <span className="grow" />
        {vUeberfaellig.length > 0 &&
          <span className="kf-chip rot">{vUeberfaellig.length} {tt("überfällig")}</span>}
        {vGenehmigt.length > 0 &&
          <span className="kf-chip gruen" style={{ marginLeft: 6 }}>{tt("abzuziehen")}: {euro(vSummeGenehmigt)}</span>}
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Jeder gewährte Vorschuss steht hier mit Name, Datum und Betrag. Er wird beim GEHALT AM 15. abgezogen: bis zum 15. gewährt → 15. dieses Monats; danach → 15. des Folgemonats. Der Klick „am 15. abgezogen“ schließt den Vorgang, hält ihn im Verlauf fest und informiert den Mitarbeiter.")}</div>
        {!vorschuesse.length && <div className="hint">{tt("Keine Vorschuss-Anträge.")}</div>}
        {!!vorschuesse.length &&
          <div className="table-scroll" style={{ marginTop: 8 }}>
            <table className="tbl"><thead><tr>
              <th>{tt("Mitarbeiter")}</th><th className="r">{tt("Betrag")}</th>
              <th>{tt("Beantragt am")}</th><th>{tt("Genehmigt am")}</th>
              <th>{tt("Abzug fällig (15.)")}</th><th>{tt("Grund")}</th>
              <th>{tt("Entschieden von")}</th><th>{tt("Status")}</th><th className="no-print" />
            </tr></thead><tbody>
              {vorschuesse.map((a) => {
                const st = a.stand || {};
                return (
                  <tr key={a.id}>
                    <td className="b">{a.name || "—"}</td>
                    <td className={"r tnum b" + (a.status === "genehmigt" ? " red" : "")}>{a.betrag != null ? euro(a.betrag) : "—"}</td>
                    <td className="tnum fns">{tsLabel(a.createdAt)}</td>
                    <td className="tnum fns">{a.entschiedenAm ? tsLabel(a.entschiedenAm) : a.status === "genehmigt" ? tsLabel(a.updatedAt) : "—"}</td>
                    <td className="tnum">{st.faellig
                      ? <b style={st.stufe === "ueberfaellig" ? { color: "#A2332F" } : undefined}>{st.faellig}</b>
                      : "—"}</td>
                    <td className="fns">{a.grund || "—"}</td>
                    <td className="fns">{a.bearbeitetVon || "—"}</td>
                    <td>
                      {a.status === "abgezogen"
                        ? <span className="kf-chip blau">✂ {tt("abgezogen")}{a.abzugMonat ? " · " + a.abzugMonat : ""}</span>
                        : a.status === "abgelehnt" ? <span className="kf-chip rot">✕ {tt("abgelehnt")}</span>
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
                    <td className="no-print">
                      {a.status === "genehmigt" && teilFuer !== a.id &&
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
                      {a.status === "genehmigt" && teilFuer === a.id &&
                        <span style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                          <input className="inp sm" type="number" min="0" max={st.rest != null ? st.rest : a.betrag}
                            style={{ maxWidth: 90 }} placeholder={tt("Betrag")}
                            value={teilBetrag} onChange={(e) => setTeilBetrag(e.target.value)} />
                          <input className="inp sm" style={{ minWidth: 150 }}
                            placeholder={tt("Grund der Abweichung (Pflicht)")}
                            value={teilGrund} onChange={(e) => setTeilGrund(e.target.value)} />
                          <button className="btn-prim sm" disabled={busyId === a.id}
                            onClick={() => abziehen(a, { betrag: teilBetrag, aenderungsGrund: teilGrund })}>
                            ✂ {tt("abziehen")}</button>
                          <button className="linkbtn" onClick={() => setTeilFuer(null)}>{tt("Abbrechen")}</button>
                        </span>}
                      {a.status === "abgezogen" && a.abgezogenVon &&
                        <span className="fns">{a.abgezogenVon}</span>}
                    </td>
                  </tr>);
              })}
            </tbody></table>
          </div>}
      </div>
    </section>
    <section className="sec">
      <div className="sec-h"><span className="sec-n">💶</span>
        <span className="sec-t">{tt("KRAFTSTOFF-ABZÜGE")} ({az.liste.length})</span>
        <span className="grow" />
        {az.offen.length > 0 &&
          <span className="kf-chip amber" style={{ color: AMBER_LESBAR }}>{az.offen.length} {tt("offen")} · {euro(summeOffen)}</span>}
      </div>
      <div className="sec-b">
        <div className="hint">
          {tt("Offene Tankbeleg-Differenzen, die der Kraftstoff-Manager zum Abzug vorschlägt. Erst deine Bestätigung zieht den Betrag ab UND setzt das Kraftstoff-Konto des Mitarbeiters auf 0. Lehnst du ab, bleibt die Differenz offen.")}
        </div>
        {az.laedt && <div className="hint">{tt("Wird geladen …")}</div>}
        {!az.laedt && !az.liste.length &&
          <div className="hint">{tt("Kein Abzug vorgeschlagen.")}</div>}
        {/* Bloc 11 : recherche globale par Mitarbeiter. */}
        {az.liste.filter((l) => !suche || String(l.maName || l.name || "").toLowerCase().includes(String(suche).toLowerCase())).map((l) => (
          <AbzugZeile key={l.id} l={l} bestaetigen={az.bestaetigen} ablehnen={az.ablehnen} toast={toast} />
        ))}
      </div>
    </section>
    </>
  );
}
