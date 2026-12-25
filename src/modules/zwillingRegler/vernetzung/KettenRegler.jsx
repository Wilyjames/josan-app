// ============================================================
//  VERNETZUNG V4 (17.12.2026) — « Ketten » : un curseur par chaîne du catalogue unique (ketten.gen.js), monté dans
//  l'onglet Autonomie du Regler (etape7) sous la clé vernetzung:kette_1217 (avec la maîtresse). Clé AUS : non monté.
//  Lecture : zwilling_ablauf_stufen_lesen ; chaîne : zwilling_kette_stufe_setzen (pose la ligne « kette » de chaque membre
//  hors paie, sans toucher une ligne « eigen ») ; membre : zwilling_ablauf_stufe_setzen (ligne « eigen »). Geschäftsführung,
//  Grund obligatoire. Les Abläufe de paie : leur propre niveau seulement, clé vernetzung:wirkung_lohn_1217 allumée ; sinon montrés. Textes allemands, aucun nom de personne.
// ============================================================
import { useEffect, useState } from "react"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js"; import { einstellungNachlesen } from "../leitstand/einstellungSofort1225.js";
import { tt } from "../../../i18n.js";
import { KETTEN } from "../../../lib/vernetzung/ketten.gen.js"; import { wirkungAn } from "../../../lib/vernetzung/lauf.js";
import { ablaufStufenLaden } from "../../../lib/vernetzung/leser.js"; import "../../../lib/vernetzung/leserRpc.js";   // C21 : l'appel serveur par défaut
import { ketteKopf, ketteStufe } from "./ketteHilfe.js";
import { ketteEinzelnAn, ketteHatProjekte, ketteSetzenGeschuetzt, KETTE_EINZELN_TEXT } from "./ketteEinzeln.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../NurAnsehen.jsx";   // fix:regler_ketten_einzeln_1220

const FEHLER = {
  "42501": "Nur die Geschäftsführung stellt eine Kette ein.",
  "22023": "Der Grund ist zu lang (höchstens 300 Zeichen).",
  "0A000": "Lohn bleibt beim Menschen.",
  "einzeln": KETTE_EINZELN_TEXT,   // fix:regler_ketten_einzeln_1220 (clé AN seulement : sans la clé, ce code ne vient jamais)
  "55000": "Ketten-Regler ist aus.",
};
const STUFEN = [0, 1, 2, 3, 4, 5]; const fehlerWort = (c) => (c === "42501" ? nurAnsehen(FEHLER[c]) : FEHLER[c]);

async function rpc(name, args) {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await supabase.rpc(name, args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
/** `porten` : bancs ; sinon le vrai serveur. `ketten` : bancs ; sinon ketten.gen.js. `einzelnGate` : bancs ; sinon la clé fix:regler_ketten_einzeln_1220. */
export default function KettenRegler({ porten = null, ketten = KETTEN, einzelnGate = ketteEinzelnAn, lohnGate = () => wirkungAn("lohn") }) {
  const P = porten || {
    lesen: () => rpc("zwilling_ablauf_stufen_lesen", {}),
    kette: (a) => rpc("zwilling_kette_stufe_setzen", a),
    ablauf: (a) => rpc("zwilling_ablauf_stufe_setzen", a),
  };
  const [d, setD] = useState(null);
  const [grund, setGrund] = useState("");
  const [offen, setOffen] = useState(null);
  const [meldung, setMeldung] = useState(null);
  useEffect(() => { let weg = false; P.lesen().then((r) => { if (!weg) setD(r); }); const ab = einstellungNachlesen(() => P.lesen(), setD); return () => { weg = true; ab(); }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <p className="zrg-leer" role="status">{tt("Wird geladen …")}</p>;
  if (d.fehler) return <p className="zrg-meldung" data-ton="fehler" role="alert">{tt(fehlerWort(d.code) || "Nicht geladen — bitte erneut versuchen.")}</p>;
  const stufen = d.stufen || {};
  const grundOk = grundFrei(grund);
  const nachher = async (r, text) => {
    if (r && r.fehler) { setMeldung({ fehler: true, text: fehlerWort(r.code) || "Nicht gespeichert — bitte erneut versuchen." }); return; }
    setMeldung({ fehler: false, text });
    setGrund("");
    setD(await P.lesen());
    if (!porten) ablaufStufenLaden();
  };
  const liste = Object.entries(ketten);
  const lohnAn = lohnGate() === true;   // 25.12. (ordre du Chef) : vernetzung:wirkung_lohn_1217 allumée, un Ablauf de paie a son propre niveau comme les autres ; la Kette, elle, ne touche jamais la paie
  const einz = einzelnGate() === true;   // fix:regler_ketten_einzeln_1220 : clé AUS = l'écran d'avant, à l'octet
  return (
    <section aria-label={tt("Ketten")} data-vernetzung="ketten">
      <h3>{tt("Ketten")}</h3>
      <p className="zrg-hinweis">{tt("Eine Kette sind Abläufe, die aufeinander folgen. Die Stufe der Kette gilt für jeden Ablauf darin, außer er hat eine eigene Stufe.")} {tt(lohnAn ? "Die Stufe der Kette gilt nie für den Lohn: Jeder Lohn-Ablauf bekommt seine eigene." : "Lohn bleibt beim Menschen.")}</p>
      {d.darf ? <input className="zrg-eingabe" type="text" value={grund} onChange={(e) => setGrund(e.target.value)} maxLength={300} placeholder={tt("Grund (freiwillig)")} aria-label={tt("Grund")} /> : <NurAnsehen klasse="zrg-hinweis" />}
      {meldung ? <p className="zrg-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role="status">{tt(meldung.text)}</p> : null}
      <ul className="zrg-liste">
        {liste.map(([id, glieder]) => {
          const kopf = ketteKopf(glieder);
          const st = ketteStufe(glieder, stufen);
          const nurLohn = glieder.every((g) => g.paie);
          const gesperrt = einz && ketteHatProjekte(glieder);   // fix:regler_ketten_einzeln_1220 : la Kette entière jamais posée si un membre est de Projekte (inconnu = Projekte)
          return (
            <li key={id} className="zrg-zeile" data-kette={id}>
              <div className="zrg-oben">
                <span className="zrg-marke" data-ton="info">{kopf.titel}</span>
                <span className="zrg-marke">{`${glieder.length} ${tt("Abläufe")}`}</span>
                <span className="zrg-marke">{st == null ? tt("Stufe: Standard oder gemischt") : `${tt("Stufe")} ${st}`}</span>
                {glieder.some((g) => g.paie) ? <span className="zrg-marke" data-ton="warn">{tt("mit Lohn")}</span> : null}
              </div>
              {d.darf && !nurLohn && gesperrt ? <p className="zrg-hinweis">{tt(KETTE_EINZELN_TEXT)}</p> : null}
              {d.darf && !nurLohn && !gesperrt ? (
                <ul className="zrg-chips" aria-label={tt("Stufe der Kette")}>
                  {STUFEN.map((n) => <li key={n}><button type="button" className="zrg-chip" aria-pressed={st === n} disabled={!grundOk} title={grundOk ? "" : "Der Grund ist zu lang (höchstens 300 Zeichen)"}
                    onClick={async () => nachher(await ketteSetzenGeschuetzt(P.kette, id, { p_kette: id, p_stufe: n, p_grund: grundSatz(grund) }, { gate: einzelnGate, ketten }), `${kopf.titel}: Stufe ${n}`)}>{n}</button></li>)}
                </ul>
              ) : null}
              <button type="button" className="zrg-chip" aria-expanded={offen === id} onClick={() => setOffen(offen === id ? null : id)}>{offen === id ? tt("Abläufe ausblenden") : tt("Abläufe zeigen")}</button>
              {offen === id ? (
                <ul className="zrg-liste">
                  {glieder.map((g) => (
                    <li key={g.id} className="zrg-zeile" data-ablauf={g.id}>
                      <span className="zrg-marke">{g.titel}</span>
                      <span className="zrg-marke">{g.paie && !lohnAn ? tt("Lohn: beim Menschen") : stufen[g.id] ? `${tt("Stufe")} ${stufen[g.id].stufe} · ${stufen[g.id].quelle === "eigen" ? tt("eigene Stufe") : tt("aus der Kette")}` : tt("Standard")}</span>
                      {d.darf && (!g.paie || lohnAn) ? (
                        <ul className="zrg-chips" aria-label={tt("Eigene Stufe")}>
                          {STUFEN.map((n) => <li key={n}><button type="button" className="zrg-chip" aria-pressed={!!stufen[g.id] && stufen[g.id].quelle === "eigen" && stufen[g.id].stufe === n} disabled={!grundOk} title={grundOk ? "" : "Der Grund ist zu lang (höchstens 300 Zeichen)"}
                            onClick={async () => nachher(await P.ablauf({ p_ablauf: g.id, p_stufe: n, p_grund: grundSatz(grund) }), `${g.titel}: eigene Stufe ${n}`)}>{n}</button></li>)}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
