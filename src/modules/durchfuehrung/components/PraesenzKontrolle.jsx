// ============================================================
//  PraesenzKontrolle — Bloc 7 (mission 48) : le comparatif
//  Planung ⇄ tatsächliche Durchführung, ENFIN à l'écran.
//
//  · Einsatzleiter (et master/chefin/teamleiter) : corrige les présences
//    (anwesend/abwesend par personne), corrige les horaires réels
//    (von/bis → state:ist), valide la situation finale, clôture le
//    contrôle. Les fonctions se corrigent dans le plan (colonne du
//    Kasten) — lien direct.
//  · LN-Management (lnb) : lecture + Klärung (question à l'Einsatz-
//    leitung) — le fil vit déjà sur la Schicht (modules/ln/klaerung).
//  Statut par Kasten-jour : les six états suggérés, dérivés des faits.
// ============================================================
import { useMemo, useState, useEffect } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { DAYS_S, dayDate, dateLabel, berlinZeit } from "../../../lib/dates.js";
import { praesenzVergleich, klaerungRepository } from "../../ln/klaerung.js";
import { kontrolleRepository, kontrollKey, kontrollStatus } from "../kontrolle.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { rechteDienst } from "../../../lib/dienste.js";

const STATUS_FARBE = {
  "noch nicht gemeldet": "red", "vom SAKRA gemeldet": "blue",
  "Abweichung gemeldet": "amber", "in Klärung": "amber",
  "vom Einsatzleiter bestätigt": "green", "abgeschlossen": "green",
};

export default function PraesenzKontrolle({ week, drole, ist = {}, anwesen = {}, setAnwesen, setIst, toast }) {
  // §14.2 — meme matrice que la Durchfuehrung : une seule liste de profils.
  const darf = rechteDienst.darf("durchfuehrung", drole);
  // Qui décide : l'acteur de session (Bloc 2) — nom + rôle vont dans la trace.
  const akteur = (verlaufAkteur() && verlaufAkteur().name) || null;
  const [klaerungen, setKlaerungen] = useState([]);
  const [elk, setElk] = useState({});
  const [nachladen, setNachladen] = useState(0);
  const wochenTag = (week && week.tag) || null;
  useEffect(() => { let ok = true;
    klaerungRepository.liste().then((l) => { if (ok) setKlaerungen(l || []); }).catch(() => {});
    kontrolleRepository.liste(wochenTag).then((m) => { if (ok) setElk(m || {}); }).catch(() => {});
    return () => { ok = false; };
  }, [wochenTag, nachladen]);

  const gruppen = useMemo(() => praesenzVergleich(week, { ist, anwesen }), [week, ist, anwesen]);
  if (!week) return null;

  const klaerungenVon = (bi, d) => (klaerungen || []).filter((k) =>
    k.ref && k.ref.weekTag === week.tag && +k.ref.bi === +bi && +k.ref.tag === +d);

  const entscheiden = async (g, status) => {
    try {
      // Clôturer une Präsenz-Kontrolle : la remarque est facultative, mais elle
      // entre au Verlauf. La réponse est { ok, text } — un texte vide n'est PAS
      // une annulation, et une annulation n'écrit rien du tout.
      let bemerkung = null;
      if (status === "abgeschlossen") {
        const a = await frage({
          titel: tt("Kontrolle abschließen?"), gefahr: false,
          text: `${g.baustelle || "—"}${g.datum ? " · " + g.datum : ""}`,
          eingabe: { label: "Bemerkung zum Abschluss? (optional — kommt in den Verlauf)", mehrzeilig: true },
          okLabel: tt("Abschließen"),
        });
        if (!a.ok) return;
        bemerkung = a.text.trim() || null;
      }
      await kontrolleRepository.setzen({ tag: week.tag, bi: g.bi, d: g.tag, status,
        wer: akteur || null, bemerkung, baustelle: g.baustelle });
      setNachladen((x) => x + 1);
      toast && toast(status === "offen" ? tt("Kontrolle wieder geöffnet") : tt("Gespeichert — im Verlauf dokumentiert"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  // La clé anwesen/ist = l'id EXACT de l'Einsatz (`tag_bi_d_pi`), porté par
  // praesenzVergleich — jamais par position (une ligne vide décalerait tout).
  const personKey = (p) => p.id;

  return (<div className="pkx">
    <div className="hint">{tt("Der Plan ist NICHT automatisch die Realität — hier steht, wer wirklich da war, wer ersetzt hat, und die echten Zeiten. Der SAKRA meldet, die Einsatzleitung korrigiert, bestätigt und schließt ab.")}</div>
    {!gruppen.length && <div className="hint">{tt("Keine zählenden Schichten in dieser Woche.")}</div>}
    {gruppen.map((g) => {
      const kl = klaerungenVon(g.bi, g.tag);
      const e = (elk || {})[kontrollKey(week.tag, g.bi, g.tag)] || null;
      const st = kontrollStatus(g, { klaerungen: kl, elk: e });
      // ============================================================
      //  12.08 · DÉFAUT n°95 — LE CADENAS N'EN ÉTAIT PAS UN.
      //
      //  « 🔒 Kontrolle abschließen » fermait le contrôle et retirait ses deux
      //  boutons. Mais les champs « Ist von / Ist bis » et les boutons
      //  🟢 anwesend / 🔴 abwesend ne regardaient QUE `darf` — le droit du
      //  profil — et jamais le statut du groupe.
      //
      //  Mesuré en production : carte « FINALTEST-BAU-001 · Di 11.08.26 ·
      //  abgeschlossen », champs Ist présents et `disabled === false`.
      //
      //  Cette Präsenz est, de l'aveu même de l'écran, « die Grundlage der
      //  LN-Prüfung » : les heures réellement faites, celles qui justifient le
      //  Nachweis puis la facture. Un contrôle qu'on déclare clos et qui reste
      //  ouvert à la saisie ne protège rien — et la trace « X a clôturé le
      //  12.08 à 09:35 » couvre alors des chiffres modifiés après elle.
      //
      //  Rouvrir reste possible, et visible : « ↩ wieder öffnen » existe. Ce
      //  qui disparaît, c'est la modification SILENCIEUSE sous un cadenas.
      // ============================================================
      const zu = st === "abgeschlossen";
      const dd = dayDate(week.monday, g.tag);
      return (<div key={`${g.bi}|${g.tag}`} className="pkx-card">
        <div className="pkx-h">
          <b>{g.baustelle || "—"}</b>
          <span className="pkx-tag">{tt(DAYS_S[g.tag])} {dd ? dateLabel(dd) : ""}</span>
          <span className={"wchip " + (STATUS_FARBE[st] || "")}>{tt(st)}</span>
          {e && e.ts && <span className="fns">{e.wer || "—"} · {berlinZeit(e.ts)}{e.bemerkung ? ` · „${e.bemerkung}“` : ""}</span>}
        </div>
        <div className="pkx-bilanz fns">
          {tt("geplant")}: <b>{g.bilanz.geplant}</b> · {tt("Ersatz")}: <b>{g.bilanz.ersatz}</b> ·
          {" "}{tt("abwesend")}: <b>{g.bilanz.abwesend}</b> · {tt("mit Ist-Zeit")}: <b>{g.bilanz.mitIst}</b>
        </div>
        {g.personen.map((p, i) => {
          const pk = personKey(p);
          // Les setters d'App persistent la VALEUR (pas d'updater-fonction).
          const istSetzen = (feld, wert) => setIst && setIst({ ...ist,
            [pk]: { ...(ist[pk] || {}), st: "ok",
              von: feld === "von" ? wert : (ist[pk] && ist[pk].von) || (p.real && p.real.von) || "",
              bis: feld === "bis" ? wert : (ist[pk] && ist[pk].bis) || (p.real && p.real.bis) || "" } });
          return (<div key={pk || i} className="pkx-row">
            <span className="pkx-name"><b>{p.name}</b> <em className="tagfn">{p.funktion}</em>
              {p.ersatz && <span className="wchip amber" title={tt("gemeldet ≠ abgerechnet — Ersatz")}>{tt("Ersatz")}: {p.gemeldet} → {p.abgerechnet}</span>}
              {p.nichtDurchgefuehrt && <span className="wchip red">{tt("nicht durchgeführt")}</span>}</span>
            <span className="pkx-zeit fns">{tt("geplant")} {p.geplant.von || "—"}–{p.geplant.bis || "—"}</span>
            {darf && !zu ? (<span className="pkx-ist">
              <input className="inp mini" placeholder={tt("Ist von")} defaultValue={(p.real && p.real.von) || ""}
                onBlur={(ev) => istSetzen("von", ev.target.value)}/>
              <input className="inp mini" placeholder={tt("Ist bis")} defaultValue={(p.real && p.real.bis) || ""}
                onBlur={(ev) => istSetzen("bis", ev.target.value)}/>
            </span>) : (p.real && <span className="pkx-ist fns">{tt("Ist")} {p.real.von}–{p.real.bis}</span>)}
            {darf && !zu && setAnwesen ? (<span className="anw-btns">
              {[["anwesend", "🟢"], ["abwesend", "🔴"]].map(([s, ic]) => (
                <button key={s} className={"anw" + (p.anwesend === s ? " on" : "")}
                  onClick={() => setAnwesen({ ...anwesen, [pk]: { st: s, ts: new Date().toISOString(), name: akteur || drole } })}>
                  {ic} {tt(s)}</button>))}
            </span>) : (p.anwesend && <span className={"wchip " + (p.anwesend === "abwesend" ? "red" : "green")}>{tt(p.anwesend)}</span>)}
          </div>);
        })}
        {zu && darf && <div className="fns">🔒 {tt("Kontrolle abgeschlossen — zum Ändern zuerst wieder öffnen.")}</div>}
        {kl.length > 0 && <div className="fns">💬 {tt("Klärungen")}: {kl.map((k) => `${k.status === "abgeschlossen" ? "✓" : "…"} ${k.frage}`).join(" · ")}</div>}
        {darf && (<div className="pkx-actions no-print">
          {st !== "abgeschlossen" && <button className="btn-ghost sm" onClick={() => entscheiden(g, "bestaetigt")}>{tt("✓ Situation bestätigen")}</button>}
          {st !== "abgeschlossen" && <button className="btn-ghost sm" onClick={() => entscheiden(g, "abgeschlossen")}>{tt("🔒 Kontrolle abschließen")}</button>}
          {e && <button className="linkbtn" onClick={() => entscheiden(g, "offen")}>{tt("↩ wieder öffnen")}</button>}
        </div>)}
      </div>);
    })}
  </div>);
}
