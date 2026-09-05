// ============================================================
//  KLÄRUNG-TAB — Bloc 13 : la liste des cas à clarifier du Lohnmanagers.
//  Circuit : Klärung erforderlich → Frage gesendet (à l'Einsatzleitung,
//  DEPUIS le cas) → Antwort erhalten → geklärt → für Lohn freigegeben.
//  Les candidats (Ausfall offen, nicht bestätigt) remontent d'eux-mêmes.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { monthKey, monthLabel, berlinZeit } from "../../../lib/dates.js";
// 04.09.2026 — qui REPREND une décision se lit dans la matrice, jamais dans
// une liste recopiée : même service et même domaine qu'au Monatsabschluss, car
// c'est ce mois-là que la Freigabe débloque.
import { rechteDienst } from "../../../lib/dienste.js";
// 04.09.2026 — RÈGLE (1) DE WILFRID : « für Lohn freigeben » débloque la
// clôture du mois entier et partait au premier clic (audit A1-3, § E point 2).
import { frage } from "../../../lib/frage.js";
// 05.09.2026 · DÉCISION 26b + S12 bord 4 — le champ de date de la maison pour
// l'échéance d'un cas, jamais un champ de date natif nu.
// 05.09.2026, superviseur des cent — LE COMMENTAIRE CITAIT LA BALISE QU'IL
// INTERDIT. `agenten-datumfeld ③` balaie tout `src/**.jsx` à la recherche
// d'une balise de date native ; il lit le TEXTE de la source, commentaires
// compris. La phrase d'origine la nommait entre guillemets et faisait donc
// rougir le garde sur une ligne qui ne rend rien. Le garde n'est pas désarmé —
// il est laissé exact : la règle est dite en toutes lettres, sans la citer.
import DatumFeld from "../../../components/DatumFeld.jsx";
import {
  lohnKlaerungRepository, LOHN_KLAERUNG_QK, LOHN_KLAERUNG_STATUS,
  offeneFaelle, klaerungsKandidaten, istUeberfaellig,
} from "../klaerung.js";

// La clé Schicht d'un candidat = son futur libellé de cas : un cas déjà
// ouvert ne se repropose pas.
const schichtLabel = (k) => `${k.baustelle || "—"} · ${k.datum}`;

const STATUS_FARBE = {
  "Klärung erforderlich": "red",
  "Frage gesendet": "orange",
  "Antwort erhalten": "blue",
  "geklärt": "green",
  "für Lohn freigegeben": "green",
};

export default function KlaerungTab({ einsaetze, sd, toast, suche, drole }) {
  const [monat, setMonat] = useState(monthKey(new Date()));
  const [zeigeErledigte, setZeigeErledigte] = useState(false);
  // Formulaire « Fall anlegen »
  const [fName, setFName] = useState("");
  const [fSchicht, setFSchicht] = useState("");
  const [fGrund, setFGrund] = useState("");
  // S12, bord 4 — « le cas doit passer `überfällig` sans se fermer tout seul ».
  // L'échéance est FACULTATIVE : le cahier en pose une (« délai 05.10 »), un cas
  // ouvert depuis la liste des candidats n'en a pas, et on n'en invente aucune.
  const [fFrist, setFFrist] = useState("");
  // Saisies par cas (question / décision)
  const [frageFuer, setFrageFuer] = useState(null);
  const [frageTxt, setFrageTxt] = useState("");
  const [entschFuer, setEntschFuer] = useState(null);
  const [entschTxt, setEntschTxt] = useState("");
  // 04.09.2026 — le chemin du retour : reprendre « für Lohn freigegeben ».
  const [zurueckFuer, setZurueckFuer] = useState(null);
  const [zurueckTxt, setZurueckTxt] = useState("");
  // 04.09.2026 — écarter un cas ouvert par erreur : le cas ciblé, son motif.
  const [verwerfFuer, setVerwerfFuer] = useState(null);
  const [verwerfTxt, setVerwerfTxt] = useState("");

  const schreibRechte = (sd && sd.schreibrechte) || null;
  const darfZuruecknehmen = rechteDienst.darf("abschluss", drole || "", schreibRechte);

  const akteur = drole === "master" ? tt("Master") : tt("Lohnbüro");
  const q = useQuery({ queryKey: LOHN_KLAERUNG_QK, queryFn: () => lohnKlaerungRepository.liste() });
  const faelle = useMemo(() => {
    const l = (q.data || []).filter((f) =>
      !suche || String(f.name || "").toLowerCase().includes(String(suche).toLowerCase()));
    // 04.09.2026 — UNE RECHERCHE NOMME QUELQU'UN : ON NE LUI CACHE PAS LA
    // MOITIÉ DE SON DOSSIER. Tant que la liste est libre, elle montre ce qui
    // reste à faire (les cas libérés sortent, c'est le métier de la liste).
    // Mais taper « Lili » n'est pas parcourir une file d'attente : c'est
    // demander CE QUI CONCERNE LILI. Les cas libérés — ceux-là mêmes dont la
    // Freigabe se reprend maintenant — restaient invisibles derrière une case
    // à cocher que rien n'annonçait.
    return zeigeErledigte || String(suche || "").trim() ? l : offeneFaelle(l);
  }, [q.data, suche, zeigeErledigte]);

  const monate = useMemo(() => {
    const s = new Set([monat]);
    for (const e of einsaetze) if (e.date) s.add(monthKey(e.date));
    return [...s].sort().reverse();
  }, [einsaetze, monat]);

  // Les cas que la paie ne peut pas trancher seule — un clic les ouvre.
  const kandidaten = useMemo(() => {
    const schon = new Set((q.data || []).map((f) => `${f.name}|${f.schicht}`));
    return klaerungsKandidaten(einsaetze, monat)
      .filter((k) => !schon.has(`${k.name}|${schichtLabel(k)}`))
      .slice(0, 20);
  }, [einsaetze, monat, q.data]);

  const anlegen = async ({ name, schicht, grund, frist }) => {
    try {
      await lohnKlaerungRepository.anlegen({ name, monat, schicht, grund, frist }, akteur);
      toast && toast(tt("Fall angelegt — Klärung erforderlich"));
      setFName(""); setFSchicht(""); setFGrund(""); setFFrist("");
    } catch (e) { toast && toast(tt(e.message || "Fehlgeschlagen"), "err"); }
  };

  const zaehler = LOHN_KLAERUNG_STATUS.map((s) => ({
    s, n: (q.data || []).filter((f) => f.status === s).length,
  }));

  return (
    // 05.09.2026 — `lohn-klr` n'est qu'un ANCRAGE de territoire : `kf-lt` reste
    // en place (les sondes la lisent). Il porte les 44 px au pouce et le repli
    // des barres d'actions de CET écran, sans toucher les `.uk-karte` des
    // autres modules qui partagent la même classe.
    <div className="kf-lt lohn-klr">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">⚖</span>
          <span className="sec-t">{tt("LOHN-KLÄRUNG — FÄLLE, DIE DIE PAIE NICHT ALLEIN ENTSCHEIDET")}</span></div>
        <div className="sec-b">
          <div className="hint no-print">{tt("Bloc 13: Der Fall trägt das Gespräch — Frage an die Einsatzleitung DIREKT aus dem Fall, Antwort kommt zurück, dann geklärt und für Lohn freigegeben.")}</div>
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
            <select className="inp" value={monat} onChange={(e) => setMonat(e.target.value)}>
              {monate.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
            {zaehler.map(({ s, n }) => n > 0 &&
              <span key={s} className={"wchip " + (STATUS_FARBE[s] || "")}>{tt(s)} · {n}</span>)}
            <span className="grow" />
            <label className="chk fns"><input type="checkbox" checked={zeigeErledigte}
              onChange={(e) => setZeigeErledigte(e.target.checked)} /> {tt("auch freigegebene und verworfene zeigen")}</label>
          </div>

          {/* ---------- Candidats automatiques du mois ---------- */}
          {kandidaten.length > 0 &&
            <div className="ln-panel no-print" style={{ marginTop: 10 }}>
              <div className="ln-panel-t">{tt("Kandidaten aus dem Plan")} ({kandidaten.length})</div>
              {kandidaten.map((k, i) => (
                <div key={i} className="rowbtns" style={{ marginTop: 4, alignItems: "center", gap: 8 }}>
                  <span className="fns"><b>{k.name}</b> · {k.datum}{k.baustelle ? ` · ${k.baustelle}` : ""} — {tt(k.grund)}</span>
                  <span className="grow" />
                  <button className="btn-mini" onClick={() =>
                    anlegen({ name: k.name, schicht: schichtLabel(k), grund: k.grund })}>
                    {tt("Fall anlegen")}</button>
                </div>))}
            </div>}

          {/* ---------- Fall von Hand anlegen (n°93 : grille étiquetée) ---------- */}
          <div className="uk-karte no-print" style={{ marginTop: 10 }}>
            <div className="uk-kopf"><b className="uk-name">⚖ {tt("Fall anlegen")}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label>{tt("Mitarbeiter")}
                <select className="inp" value={fName} onChange={(e) => setFName(e.target.value)}>
                  <option value="">{tt("— Mitarbeiter wählen —")}</option>
                  {(sd.mitarbeiter || []).map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                </select></label>
              <label>{tt("Schicht/Baustelle (optional)")}
                <input className="inp" value={fSchicht} onChange={(e) => setFSchicht(e.target.value)} /></label>
              {/* S12, bord 4 : l'échéance de la RÉPONSE. Elle se VOIT (le cas
                  passe « überfällig »), elle n'agit pas : ni horloge, ni
                  relance automatique, ni statut qui bouge tout seul — c'est
                  exactement la signature d'échec que le cahier nomme. */}
              <label>{tt("Frist")}
                <DatumFeld className="inp" value={fFrist} onChange={(e) => setFFrist(e.target.value)} /></label>
              <label className="f2">{tt("Grund — warum ist der Fall unklar?")}
                {/* 04.09 — RÈGLE (3) : un motif est un texte, pas une ligne. */}
                <textarea className="inp ta" rows={3} value={fGrund}
                  onChange={(e) => setFGrund(e.target.value)} /></label>
              <div className="fakt">
                <button className="btn-mini" onClick={() => anlegen({ name: fName, schicht: fSchicht, grund: fGrund, frist: fFrist })}>
                  ⚖ {tt("Fall anlegen")}</button>
              </div>
            </div>
          </div>

          {/* ---------- La liste des cas ---------- */}
          {!faelle.length && <div className="hint lohn-leer" style={{ marginTop: 10 }}>{tt("Keine offenen Fälle — nichts zu klären.")}</div>}
          {faelle.map((f) => (
            <div key={f.id} className="uk-karte">
              {/* 05.09.2026 · DÉCISION 26b — « K-2026-09-014 · Uwe Pfaff ».
                  Le numéro passe DEVANT le nom parce que c'est par lui qu'on
                  nomme le cas au téléphone, dans la cloche et au Verlauf
                  (12.fix.json : « L'app ne porte AUCUN numéro lisible […] il
                  n'apparaît nulle part à l'écran ni dans la cloche »). Un cas
                  d'hier qui n'en aurait pas garde son nom nu — la reprise se
                  fait à la lecture, jamais par une écriture de rattrapage. */}
              <div className="uk-kopf">
                {f.nummer && <span className="wchip">{f.nummer}</span>}
                <b className="uk-name">{f.name}</b>
                <span className={"wchip " + (STATUS_FARBE[f.status] || "")}>{tt(f.status)}</span>
                {istUeberfaellig(f) && <span className="wchip red">{tt("überfällig")}</span>}
                <span className="grow" />
                <span className="klr-zeit">{berlinZeit(f.createdAt)} · {f.von}</span>
              </div>
              <div className="uk-fakten">
                {f.monat && <span>📆 {monthLabel(f.monat)}</span>}
                {f.schicht && <span>🚧 {f.schicht}</span>}
                {f.frist && <span>⏳ {tt("Frist")} {f.frist}</span>}
                <span>⚖ {f.grund}</span>
              </div>
              {/* Le dialogue vit AU cas — question, réponse, décision (Bloc 13). */}
              {f.frage && <div className="klr-dialog frage">❓ {f.frage}</div>}
              {f.antwort && <div className="klr-dialog antwort">💬 {f.antwort} <i>— {f.antwortVon}, {berlinZeit(f.antwortTs)}</i></div>}
              {f.entscheidung && <div className="klr-dialog fertig">✔ {f.entscheidung} <i>— {f.geklaertVon}, {berlinZeit(f.geklaertTs)}</i></div>}

              {/* Actions selon le statut du circuit */}
              {f.status !== "für Lohn freigegeben" && !f.verworfen &&
                <div className="rowbtns no-print" style={{ marginTop: 6, flexWrap: "wrap", gap: 6 }}>
                  {f.status === "Frage gesendet" &&
                    <span className="hint">{tt("Wartet auf Antwort der Einsatzleitung (Durchführung).")}</span>}
                  {(f.status === "Klärung erforderlich" || f.status === "Antwort erhalten") && (
                    frageFuer === f.id
                      ? <>
                          <textarea className="inp grow w-text" rows={2} value={frageTxt}
                            placeholder={tt("Frage an die Einsatzleitung — direkt aus dem Fall")}
                            onChange={(e) => setFrageTxt(e.target.value)} />
                          <button className="btn-mini" onClick={async () => {
                            try { await lohnKlaerungRepository.fragen(f.id, frageTxt, akteur);
                              setFrageFuer(null); setFrageTxt("");
                              toast && toast(tt("Frage gesendet — die Einsatzleitung ist benachrichtigt."));
                            } catch (e) { toast && toast(tt(e.message), "err"); }
                          }}>📨 {tt("Senden")}</button>
                          <button className="linkbtn" onClick={() => setFrageFuer(null)}>{tt("Abbrechen")}</button>
                        </>
                      : <button className="btn-mini" onClick={() => { setFrageFuer(f.id); setFrageTxt(""); }}>
                          📨 {tt("Frage an Einsatzleitung")}</button>)}
                  {/* 04.09.2026 — LE BOUTON QUI NE COÛTAIT AUCUNE PORTE.
                      `geklaert` (klaerung.js) n'a jamais eu de garde de statut :
                      elle accepte un cas dont la question est partie. L'écran,
                      lui, ne l'offrait que sur deux statuts — une question sans
                      réponse enfermait donc le cas dans l'attente, alors que le
                      Lohn s'était éclairci par ailleurs (un appel, un mail). On
                      ouvre le troisième statut : aucune ligne de dépôt. */}
                  {(f.status === "Klärung erforderlich" || f.status === "Antwort erhalten"
                    || f.status === "Frage gesendet") && frageFuer !== f.id && (
                    entschFuer === f.id
                      ? <>
                          <textarea className="inp grow w-text" rows={2} value={entschTxt}
                            placeholder={tt("Entscheidung — sie bleibt am Fall dokumentiert")}
                            onChange={(e) => setEntschTxt(e.target.value)} />
                          <button className="btn-mini" onClick={async () => {
                            try { await lohnKlaerungRepository.geklaert(f.id, entschTxt, akteur);
                              setEntschFuer(null); setEntschTxt("");
                              toast && toast(tt("geklärt ✓"));
                            } catch (e) { toast && toast(tt(e.message), "err"); }
                          }}>✔ {tt("geklärt")}</button>
                          <button className="linkbtn" onClick={() => setEntschFuer(null)}>{tt("Abbrechen")}</button>
                        </>
                      : <button className="btn-mini" onClick={() => { setEntschFuer(f.id); setEntschTxt(""); }}>
                          ✔ {tt("geklärt …")}</button>)}
                  {/* 04.09.2026 — RÈGLE (1) : ON DEMANDE AVANT DE LIBÉRER (A1-3).
                      Ce bouton est le dernier verrou entre un cas litigieux et
                      la paie : tant qu'il n'est pas poussé, le mois ne se ferme
                      pas. Il partait au premier clic. Pas de mot
                      d'irréversibilité — la Klärung se rouvre (bouton
                      « zurücknehmen » plus bas) — mais la question, elle, est
                      obligatoire. Sans `eingabe`, `frage()` rend un BOOLÉEN. */}
                  {f.status === "geklärt" &&
                    <button className="btn-mini" onClick={async () => {
                      const ja = await frage({
                        titel: tt("Diesen Fall für den Lohn freigeben?"),
                        text: `${f.name} · ${f.grund || "—"}`,
                        details: tt("Der Fall zählt danach als geklärt und blockiert den Monatsabschluss nicht mehr. Die Stunden dieser Schicht gehen so in den Lohn."),
                        gefahr: true,
                        okLabel: tt("für Lohn freigeben"),
                      });
                      if (!ja) return;
                      try { await lohnKlaerungRepository.freigeben(f.id, akteur);
                        toast && toast(tt("für Lohn freigegeben ✓"));
                      } catch (e) { toast && toast(tt(e.message), "err"); }
                    }}>💶 {tt("für Lohn freigeben")}</button>}
                  {/* ============================================================
                      04.09.2026 — LE CAS OUVERT PAR ERREUR SE REFERME.
                      Un clic sur « Fall anlegen » — ici même, ou dans la liste
                      des candidats du plan — ouvrait un cas qui BLOQUAIT la
                      clôture du mois entier, et que rien ne pouvait retirer :
                      il fallait jouer tout le circuit pour s'en défaire. Ce
                      bouton l'écarte : le cas sort des listes d'attente, cesse
                      de retenir le mois, et garde son dossier entier.
                      ============================================================ */}
                  {darfZuruecknehmen && verwerfFuer !== f.id &&
                    <button className="linkbtn" onClick={() => { setVerwerfFuer(f.id); setVerwerfTxt(""); }}>
                      ✕ {tt("Fall verwerfen")}</button>}
                  {verwerfFuer === f.id && <>
                    {/* 04.09 — RÈGLE (3) : étiquette VISIBLE (un placeholder
                        disparaît à la frappe) et trois lignes pour un motif. */}
                    <label className="lbl grow" style={{ minWidth: 0 }}>
                      {tt("Warum wird der Fall verworfen? (Pflicht)")}
                      <textarea className="inp ta" rows={3} value={verwerfTxt}
                        onChange={(e) => setVerwerfTxt(e.target.value)} />
                    </label>
                    <button className="btn-mini" disabled={!verwerfTxt.trim()} onClick={async () => {
                      try {
                        await lohnKlaerungRepository.fallVerwerfen(f.id, verwerfTxt, akteur,
                          drole || null, schreibRechte);
                        setVerwerfFuer(null); setVerwerfTxt("");
                        toast && toast(tt("Fall verworfen"));
                      } catch (e) { toast && toast(tt(e.message), "err"); }
                    }}>{tt("Verwerfen")}</button>
                    <button className="linkbtn" onClick={() => setVerwerfFuer(null)}>{tt("Abbrechen")}</button>
                  </>}
                </div>}

              {/* Un cas écarté reste LISIBLE, avec son motif — et il revient. */}
              {f.verworfen &&
                <div className="rowbtns no-print" style={{ marginTop: 6, flexWrap: "wrap", gap: 6 }}>
                  <span className="wchip">✕ {tt("verworfen")} · {f.verworfenVon} · „{f.verwerfGrund}“</span>
                  {darfZuruecknehmen &&
                    <button className="linkbtn" onClick={async () => {
                      try { await lohnKlaerungRepository.verwerfenZuruecknehmen(f.id, akteur,
                        drole || null, schreibRechte);
                        toast && toast(tt("Fall wieder geöffnet"));
                      } catch (e) { toast && toast(tt(e.message), "err"); }
                    }}>↩ {tt("Fall wieder öffnen")}</button>}
                </div>}

              {/* ============================================================
                  04.09.2026 — LE DERNIER MOT SE REPREND.
                  « für Lohn freigegeben » débloque la clôture du mois entier
                  (klaerung.js#offeneFaelleImMonat). Posé sur le mauvais cas, il
                  n'avait aucune porte de retour : le bloc d'actions ci-dessus
                  disparaît, et les deux autres portes refusent un cas libéré.
                  Même geste qu'au Monatsabschluss : motif obligatoire, rôle de
                  la matrice, refus si le mois est déjà photographié.
                  ============================================================ */}
              {f.status === "für Lohn freigegeben" && darfZuruecknehmen &&
                <div className="rowbtns no-print" style={{ marginTop: 6, flexWrap: "wrap", gap: 6 }}>
                  {zurueckFuer !== f.id
                    ? <button className="linkbtn" onClick={() => { setZurueckFuer(f.id); setZurueckTxt(""); }}>
                        ↩ {tt("Entscheidung zurücknehmen")}</button>
                    : <>
                        {/* 04.09 — RÈGLE (3) : label + trois lignes. */}
                        <label className="lbl grow" style={{ minWidth: 0 }}>
                          {tt("Grund (Pflicht)")}
                          <textarea className="inp ta" rows={3} value={zurueckTxt}
                            onChange={(e) => setZurueckTxt(e.target.value)} />
                        </label>
                        <button className="btn-mini" disabled={!zurueckTxt.trim()} onClick={async () => {
                          try {
                            await lohnKlaerungRepository.freigabeZuruecknehmen(
                              f.id, zurueckTxt, akteur, drole || null, schreibRechte);
                            setZurueckFuer(null); setZurueckTxt("");
                            toast && toast(tt("Entscheidung zurückgenommen"));
                          } catch (e) { toast && toast(tt(e.message), "err"); }
                        }}>{tt("Zurücknehmen")}</button>
                        <button className="linkbtn" onClick={() => setZurueckFuer(null)}>{tt("Abbrechen")}</button>
                      </>}
                  {f.freigabeZurueckGrund &&
                    <span className="fns">↩ {f.freigabeZurueckVon} · „{f.freigabeZurueckGrund}“</span>}
                </div>}
              {/* La reprise reste LISIBLE une fois le cas re-libéré : sans cette
                  ligne, un cas repris puis libéré à nouveau ne montrait plus
                  qu'il avait été repris — la carte redevenait muette. */}
              {f.status !== "für Lohn freigegeben" && f.freigabeZurueckGrund &&
                <div className="fns">↩ {f.freigabeZurueckVon} · „{f.freigabeZurueckGrund}“</div>}
            </div>))}
        </div>
      </section>
    </div>
  );
}
