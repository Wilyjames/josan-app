// ============================================================
//  DokumentPrüfung — Konzept Optimierung 08.08 §12.1/§12.2.
//    · les DOUBLONS : le même fichier enregistré deux fois, ou le même
//      document arrivé par deux chemins
//    · la COMPLÉTUDE par Baustelle : ce qui manque, chantier par chantier
//
//  Le module ne supprime rien. Un doublon se rapproche, il ne se tranche
//  pas : deux entrées qui pointent le même fichier peuvent être deux
//  rattachements volontaires. C'est à celui qui connaît le dossier de
//  décider — ici on lui montre.
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q28) : et la VALIDITÉ. Un document qui
//  expire (Sicherheitsplan, Bescheinigung, Schein, rapport TÜV) porte
//  désormais son `gueltigBis` depuis `dok()` ; l'écran le passe au §12.2 et
//  distingue enfin « abgelaufen » de « vorhanden ». Ce qui n'a pas de date
//  ne devient PAS suspect — comme la qualité, ce qui n'est pas mesuré n'est
//  pas reproché.
// ============================================================
import { useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
// S48 (05.09.2026) — une date de validité se lit en allemand, jamais en ISO.
import { berlinDatum } from "../../../lib/dates.js";
import { dubletten, vollstaendigkeit, qualitaet, DUBLETTE_SICHER } from "../../dateien/qualitaet.js";
import { katMeta } from "../logic.js";

// Ce qu'on attend normalement d'un chantier terminé. C'est un DÉFAUT
// raisonnable, pas une vérité : chaque maison a ses usages.
const ERWARTET_JE_BAUSTELLE = ["ln", "rechnung", "tankbeleg", "foto"];

// Un document de Mitarbeiter ou de véhicule n'appartient pas à un
// chantier : lui réclamer un Tankbeleg n'aurait aucun sens.
const BAUSTELLEN_KATEGORIEN = new Set(["ln", "rechnung", "tankbeleg", "anfrage", "foto"]);

export default function DokumentPruefung({ dokumente = [], baustellen = [], onOeffnen }) {
  const [offen, setOffen] = useState(null);   // "dubletten" | "vollstaendig"

  // §12.1 — le même fichier (dateiId) est un doublon CERTAIN ; le même
  // nom sur le même dossier le même jour est très probable.
  //
  // 03.09.2026 — R22, vague de rejeu (A6/A11). Ce `map` ne recopiait que CINQ
  // champs (id, name, hash, referenz, datum) : ni partie, ni numéro de pièce,
  // ni montant. Les niveaux ② (même partie + même Belegnummer) et ③ (même
  // partie + même montant + même jour) de `dubletten` — le rapprochement
  // ÉCONOMIQUE, celui qui montre un double paiement — étaient donc
  // inatteignables depuis le centre, quoi qu'écrivent les sources. La porte
  // passe désormais tout ce que la pièce sait d'elle-même ; `sammleDokumente`
  // le lui donne (`lieferant`/`belegNr`/`betragCt`, logic.js `dok()`).
  //   `referenz` porte DEUX sens dans §12.1 : le numéro de la pièce au niveau
  // ②, sa Zuordnung au niveau ④. On ne lui donne donc jamais la Zuordnung
  // quand la pièce nomme une partie — sinon le groupe s'annoncerait « gleiche
  // Belegnummer » pour une facture qui n'a pas de numéro : un doublon vrai
  // annoncé sur un motif faux, ce qui est pire que pas d'alerte. Une pièce qui
  // a une partie descend l'échelle économique (②, à défaut ③) ; une pièce sans
  // partie — un LN, une photo, un Tankbeleg — garde le niveau ④.
  //   10.09.2026 — UNE VERSION REMPLACÉE N'EST PAS UN DOUBLON. Décision 28 :
  // chaque export de paie refait (« Ersetzt die Datei vom … ») garde l'ancien
  // fichier au centre, `archiviert`, « jamais détruit ». Sur staging, après une
  // journée de sondes, le panneau annonçait « ⧉ 3 Dubletten · 28× Josan_Lohn_
  // 2026-09.csv · SEHR WAHRSCHEINLICH » : vingt-huit versions archivées du même
  // fichier, comptées comme des doubles. Une pièce archivée est, par définition,
  // remplacée par une autre : elle sort du rapprochement (elle reste lisible au
  // centre, avec sa date et son empreinte — rien n'est retiré).
  const doppelt = useMemo(() => dubletten(dokumente.filter((d) => d.bearbStatus !== "archiviert").map((d) => ({
    id: d.id, name: d.name, hash: d.dateiId || "",
    lieferant: d.lieferant || "",
    referenz: d.belegNr || (d.lieferant ? "" : d.bezug),
    betragCt: d.betragCt || 0, datum: d.datum,
  }))), [dokumente]);

  // §12.2 — par Baustelle : ce qui est là, ce qui manque. Le champ `bezug`
  // porte AUSSI des noms de Mitarbeiter, de véhicule ou de dépôt : sans
  // la liste des vraies Baustellen, l'écran inventerait des chantiers et
  // réclamerait un Tankbeleg à un dossier salarié. On ne juge donc que ce
  // qui figure dans la planification.
  const jeBaustelle = useMemo(() => {
    // 16.10.2026 · BUGS-947 S103-6 — UN CHANTIER ECRIT DE DEUX FACONS FAISAIT
    // DEUX GROUPES INCOMPLETS. L'appartenance se jugeait deja sur
    // `b.toLowerCase()` (ci-dessous), mais `orte` etait indexe par
    // l'ORTHOGRAPHE BRUTE du `bezug` de chaque piece : « Musterstr » et
    // « musterstr » ouvraient deux entrees, chacune avec une PART des pieces,
    // donc deux quotas trop bas et deux « nicht vollstaendig » pour un seul
    // chantier complet. Le quota est ce que cet ecran promet : il se compte
    // une fois par chantier.
    // L'index est donc la forme normalisee, et le LIBELLE est le nom que porte
    // LA PLANIFICATION — elle est l'autorite sur le nom d'un chantier, pas la
    // piece qui est arrivee la premiere.
    const nameVon = new Map();
    for (const b of baustellen) {
      const k = clean(b).toLowerCase();
      if (k && !nameVon.has(k)) nameVon.set(k, clean(b));
    }
    if (!nameVon.size) return [];
    const orte = new Map();
    for (const d of dokumente) {
      const roh = clean(d.bezug);
      const b = roh && nameVon.get(roh.toLowerCase());
      if (!b) continue;
      if (!BAUSTELLEN_KATEGORIEN.has(d.kategorie)) continue;
      if (!orte.has(b)) orte.set(b, []);
      // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q28) : la ligne ne portait QUE le type,
      // donc `vollstaendigkeit` — qui sait juger un `gueltigBis` depuis le
      // 02.09 — n'avait jamais rien à juger : toute pièce présente comptait
      // « vorhanden », périmée ou non. MESURÉ : Sicherheitsplan valable
      // jusqu'au 01.03.2027, écran ouvert le 02.03.2027 → « vorhanden », 4/4,
      // vollständig. Il lit désormais « abgelaufen », 3/4, incomplet.
      orte.get(b).push({ typ: d.kategorie, gueltigBis: d.gueltigBis || null });
    }
    return [...orte.entries()]
      .map(([b, vorhanden]) => vollstaendigkeit({ baustelle: b,
        erwartet: ERWARTET_JE_BAUSTELLE.map((typ) => ({ typ })), vorhanden }))
      .sort((a, b) => a.quote - b.quote);
  }, [dokumente, baustellen]);

  // §12.1 — LA QUALITÉ. Six défauts, dont deux seulement rendent la pièce
  // inexploitable. Ce qui n'est pas mesuré n'est pas reproché : un
  // document sans indice de qualité reste « nicht geprüft », il ne
  // devient pas suspect.
  const maengel = useMemo(() => dokumente.map((d) => ({ d, q: qualitaet({
    lesbar: d.dateiId || String(d.id || "").startsWith("lohnexport:") || (d.kategorie === "rechnung" && d.belegNr) ? undefined : false,   // une entrée sans fichier ne s'ouvre pas — sauf le Lohn-Export, sans fichier EXPRÈS (décision 28, logic.js § 13), et la Rechnung bestätigt par son numéro seul (11.11 rev R2 : le fichier y est facultatif)
    seiten: d.seiten, seitenErwartet: d.seitenErwartet,
    ocrSicherheit: d.ocrSicherheit,
    unterschriftNoetig: d.unterschriftNoetig,
    unterschriftGefunden: d.unterschriftGefunden,
    drehung: d.drehung,
  }) })).filter((x) => x.q.maengel.length), [dokumente]);

  // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q28), suite NÉCESSAIRE de la décision.
  // Le §12.2 ne juge que ce qui est rattaché à une Baustelle
  // (BAUSTELLEN_KATEGORIEN) — or les catégories qui EXPIRENT vraiment dans
  // cette maison (Mitarbeiter-Dokumente : BÜP, SiPO, G25, Erste-Hilfe ;
  // Fahrzeug-Dokumente : rapport TÜV) sont rattachées à un HOMME ou à une
  // VOITURE, jamais à un chantier : sans cette liste-ci, la décision serait
  // restée sans effet sur le seul terrain où elle sert.
  // Le verdict n'est PAS recalculé ici : c'est `vollstaendigkeit` qui tranche,
  // la même autorité, la même règle de jour local — une seule règle de date
  // dans la maison (n°252).
  // R3.3 — ein ersetztes, archiviertes Dokument ist erledigt : es blieb sonst
  // für immer rot unter « abgelaufen » (dieselbe Ausnahme wie `doppelt`).
  const abgelaufen = useMemo(() => dokumente
    .filter((d) => d && d.gueltigBis && d.bearbStatus !== "archiviert")
    .map((d) => ({ d, v: vollstaendigkeit({ baustelle: d.name,
      erwartet: [{ typ: d.kategorie }],
      vorhanden: [{ typ: d.kategorie, gueltigBis: d.gueltigBis }] }) }))
    .filter((x) => x.v.abgelaufen > 0)
    .map((x) => x.d)
    // le plus anciennement échu d'abord — c'est celui qui coûte le plus cher.
    .sort((a, b) => String(a.gueltigBis).localeCompare(String(b.gueltigBis))), [dokumente]);

  const unvollstaendig = jeBaustelle.filter((v) => !v.vollstaendig);
  if (!doppelt.length && !unvollstaendig.length && !maengel.length && !abgelaufen.length) return null;

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🔍")}</span>
        <span className="sec-t">{tt("PRÜFUNG")}</span>
        <span className="grow" />
        {/* 05.09.2026, premium — L ONGLET OUVERT NE SE VOYAIT PAS. Les quatre
            boutons portaient `.on` depuis toujours ; or `.on` n'est défini
            dans la feuille que pour `.seg`, `.side-nav`, `.drp-item` et
            `.daychip` — sur un `.btn-ghost` il ne décorait rien. On ouvrait
            « Dubletten » et le bouton restait identique aux trois autres.
            `.pruef-tab` est l'ancre qui manquait ; l'état actif prend la
            grammaire de la maison (bord + encre + fond pâle de la primaire),
            sans une couleur neuve. */}
        {doppelt.length > 0 && (
          <button className={"btn-ghost sm pruef-tab" + (offen === "dubletten" ? " on" : "")}
            aria-pressed={offen === "dubletten"}
            onClick={() => setOffen(offen === "dubletten" ? null : "dubletten")}>
            ⧉ {doppelt.length} {tt("Dubletten")}</button>
        )}
        {unvollstaendig.length > 0 && (
          <button className={"btn-ghost sm pruef-tab" + (offen === "vollstaendig" ? " on" : "")}
            aria-pressed={offen === "vollstaendig"}
            onClick={() => setOffen(offen === "vollstaendig" ? null : "vollstaendig")}>
            ◔ {unvollstaendig.length} {tt("unvollständig")}</button>
        )}
        {maengel.length > 0 && (
          <button className={"btn-ghost sm pruef-tab" + (offen === "qualitaet" ? " on" : "")}
            aria-pressed={offen === "qualitaet"}
            onClick={() => setOffen(offen === "qualitaet" ? null : "qualitaet")}>
            ⚠ {maengel.length} {tt("Qualität")}</button>
        )}
        {abgelaufen.length > 0 && (
          <button className={"btn-ghost sm pruef-tab" + (offen === "abgelaufen" ? " on" : "")}
            aria-pressed={offen === "abgelaufen"}
            onClick={() => setOffen(offen === "abgelaufen" ? null : "abgelaufen")}>
            ⏳ {abgelaufen.length} {tt("abgelaufen")}</button>
        )}
      </div>
      {offen === "abgelaufen" && (
        <div className="sec-b">
          <div className="hint">{tt("Ein Dokument, dessen Gültigkeitstag vorbei ist. Ohne Gültigkeitsdatum bleibt ein Dokument vorhanden — es wird keine Frist erfunden.")}</div>
          <div className="kf-liste vw-abstand">
            {abgelaufen.map((d) => (
              <div key={d.id} className="kf-item rot">
                <div className="kf-item-h">
                  <b className="kf-item-t">{katMeta(d.kategorie).ic} {clean(d.name)}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{tt("abgelaufen")}</span>
                </div>
                <div className="kf-item-z">
                  {/* 05.09.2026 · S48 — MÊME FAMILLE, MÊME REMÈDE que la boîte
                      de contrôle : la date sortait en ISO brut sous les yeux
                      de qui juge une échéance. `berlinDatum` (JJ.MM.AAAA). */}
                  <span className="fns">{tt("gültig bis")} {berlinDatum(d.gueltigBis)}{clean(d.bezug) ? " · " + clean(d.bezug) : ""}</span>
                </div>
                {onOeffnen && <div className="kf-lt-akt no-print">
                  <button className="linkbtn" onClick={() => onOeffnen(d.id)}>{tt("ansehen")}</button>
                </div>}
              </div>))}
          </div>
        </div>
      )}
      {offen === "qualitaet" && (
        <div className="sec-b">
          <div className="hint">{tt("Was am Dokument selbst nicht stimmt. Ein gedrehtes Blatt oder eine unsichere Texterkennung bleibt brauchbar — eine fehlende Seite nicht.")}</div>
          <div className="kf-liste vw-abstand">
            {maengel.map(({ d, q }) => (
              <div key={d.id} className={"kf-item " + (q.stufe === "schlecht" ? "rot" : "orange")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{clean(d.name)}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (q.stufe === "schlecht" ? "rot" : "orange")}>
                    {tt(q.stufe === "schlecht" ? "nicht verwendbar" : "brauchbar")}</span>
                </div>
                {q.maengel.map((m, i) => (
                  <div key={i} className="kf-item-z"><span>• {tt(m.text)}</span></div>))}
                {onOeffnen && <div className="kf-lt-akt no-print">
                  <button className="linkbtn" onClick={() => onOeffnen(d.id)}>{tt("ansehen")}</button>
                </div>}
              </div>))}
          </div>
        </div>
      )}
      {offen === "dubletten" && (
        <div className="sec-b">
          <div className="hint">{tt("Nichts wird automatisch gelöscht. Zwei Einträge auf dieselbe Datei können zwei gewollte Zuordnungen sein — entscheiden muss, wer den Vorgang kennt.")}</div>
          <div className="kf-liste vw-abstand">
            {doppelt.map((g, i) => (
              <div key={i} className={"kf-item " + (g.art === DUBLETTE_SICHER ? "rot" : "orange")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{`⧉ ${g.anzahl}× ${clean(g.dateien[0].name)}`}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (g.art === DUBLETTE_SICHER ? "rot" : "orange")}>
                    {tt(g.art === DUBLETTE_SICHER ? "identisch" : "sehr wahrscheinlich")}</span>
                </div>
                <div className="kf-item-z"><span className="fns">{tt(g.grund)}</span></div>
                {onOeffnen && (
                  <div className="kf-lt-akt no-print">
                    {g.dateien.map((d) => (
                      <button key={d.id} className="linkbtn" onClick={() => onOeffnen(d.id)}>
                        {tt("ansehen")}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {offen === "vollstaendig" && (
        <div className="sec-b">
          <div className="hint">{tt("Erwartet wird je Baustelle: Leistungsnachweis, Rechnung, Tankbeleg, Foto. Das ist ein sinnvoller Ausgangspunkt — kein Gesetz.")}</div>
          <div className="kf-liste vw-abstand">
            {unvollstaendig.map((v) => (
              <div key={v.baustelle} className={"kf-item " + (v.quote < 50 ? "rot" : "orange")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">🚧 {v.baustelle}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{v.vorhanden}/{v.zeilen.length}</span>
                </div>
                <div className="kf-item-z pruef-chips">
                  {/* 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q28) : « périmé » n'est pas
                      « absent ». Une pièce échue est là, elle a l'air en règle
                      et elle ne l'est plus — c'est le cas le plus cher des
                      cinq états, il se peint en rouge, pas en orange. */}
                  {v.offen.map((z) => (
                    <span key={z.typ} className={"kf-chip " + (z.zustand === "abgelaufen" || z.zustand === "abgelehnt" ? "rot" : "orange")}>
                      {katMeta(z.typ).ic} {tt(katMeta(z.typ).label)}: {tt(z.wort)}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
