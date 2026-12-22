// ============================================================
//  PLANSPIEL · PLAN 1222 · FRAGEN — la fiche du point choisi : cinq questions, cause, responsable, délai, heures, six gestes.
//  Place « fiche » du registre (../register.js) : reçoit { k }. Composants communs : ../design/Bauteile.jsx. Rien n'est écrit.
//  Les six gestes (konzept §7) : Zwilling (état, au pied) · Wirkung · nach Stunden · Warum? · Und wenn? · Faden.
// ============================================================
import { tt } from "../../../../../i18n.js";
import { Teil, Werte, Liste, Zeile, Knopf, Gesten } from "../design/Bauteile.jsx";
import { karteWeg } from "../../karteFragen1222.js";
import { punktFragen, menge } from "./modell.js";
import { lesen, setzen } from "./merker.js";

const MAX = 8;
export default function Fiche({ k, gehen = karteWeg }) {
  const f = punktFragen(k && k.wahl, k && k.stand);
  if (!f) return null;
  const m = lesen(f.id), um = (teil) => { setzen(f.id, teil); if (typeof k.neu === "function") k.neu(); }, waehlen = (id) => () => k.waehlen(id);
  const zurueck = () => { if (typeof k.waehlen === "function") k.waehlen(f.id); };
  const stand = k.stand, faden = f.glieder.length ? stand.glieder.filter((g) => f.glieder.includes(g.nr)) : stand.glieder;
  return (
    <div data-plan1222-fragen={f.id}>
      <Teil titel={tt("Fünf Fragen")}>
        {f.engpass ? <p>{f.engpass}</p> : null}
        <Werte paare={f.fragen.map((x) => [tt(x.frage), x.antwort])} />
      </Teil>
      <Teil titel={tt("Im Spiel")}>
        <Werte paare={[[tt("Ursache"), f.ursache], [tt("Zuständig"), f.zustaendig], [tt("Frist"), f.frist], [tt("Stunden im Spiel"), f.stunden], [tt("Wirkung"), f.wirkung]]} />
        <Gesten>
          {f.weg ? <Knopf art="haupt" data-geste="fragen-weg" onClick={() => gehen(f.weg, { danach: zurueck })}>{tt(f.weg.text)}</Knopf> : null}
          <Knopf data-geste="fragen-warum" aria-pressed={m.warum} gesperrt={f.kette.length ? "" : tt("Hier ist keine Ursache gelesen oder nichts offen.")} onClick={() => um({ warum: !m.warum })}>{tt("Warum?")}</Knopf>
          {typeof k.frage === "function" ? <Knopf data-geste="fragen-wenn" onClick={() => k.frage("wenn")}>{tt("Und wenn?")}</Knopf> : null}
          <Knopf data-geste="fragen-faden" aria-pressed={m.faden} onClick={() => um({ faden: !m.faden })}>{tt("Faden")}</Knopf>
        </Gesten>
      </Teil>
      {m.warum && f.kette.length ? <Teil titel={tt("Warum?")}><ol className="psd-liste" data-fragen-kette="">{f.kette.map((x, i) => <Zeile key={x.id} name={`${i + 1} · ${x.text}`} onClick={waehlen(x.id)} />)}</ol></Teil> : null}
      {f.bedingungen.length ? <Teil titel={tt("Bedingungen")}><Liste name={tt("Bedingungen")}>{f.bedingungen.map((b) => <Zeile key={b.id} name={b.name} zustand={b.zustand} wert={b.zustand === "ok" ? tt("frei") : b.zustand ? tt("blockiert") : tt("nicht gelesen")} onClick={waehlen(b.id)} />)}</Liste></Teil> : null}
      {f.schichten.length ? <Teil titel={`${tt("Schichten nach Stunden im Spiel")} · ${f.schichten.length}`}><Liste name={tt("Schichten nach Stunden im Spiel")}>{f.schichten.slice(0, MAX).map((x) => <Zeile key={x.id} name={x.name} neben={x.neben} wert={x.wert} zustand={x.zustand} onClick={waehlen(x.id)} />)}</Liste>
        {f.schichten.length > MAX ? <p>{`${tt("Weitere mit weniger Stunden")}: ${f.schichten.length - MAX}`}</p> : null}</Teil> : null}
      {m.faden ? <Teil titel={tt("Faden")}><Liste name={tt("Faden")}>{faden.map((g) => <Zeile key={g.nr} name={`${g.nr} · ${g.label}`} neben={g.totzeit && g.totzeit.medianStunden != null ? `${tt("Dauer bis zur Messung")}: ${menge(g.totzeit.medianStunden)}` : ""} wert={menge(g.messung.ist, g.messung.einheit) || tt("nicht gelesen")} onClick={waehlen(`g${g.nr}`)} />)}</Liste></Teil> : null}
    </div>
  );
}
