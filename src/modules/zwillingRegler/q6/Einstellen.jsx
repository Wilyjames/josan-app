// ============================================================
//  Z1 · Q6 (13.12.2026) — l'onglet « Einstellen » du Regler (concept 15.14 / 15.15), clé zwilling:q6_konzept_1213.
//  Une page, une carte par profil (matrice préremplie), au plus TROIS éléments : Ziel, Vertretung, Selbstständigkeit.
//  Écritures : leitstandPorten().sollSetzen (Soll du maillon), vertretungSetzen (Vertretung) — les mêmes portes que
//  le Leitstand et la Verteilung ; la Selbstständigkeit se règle ligne par ligne dans son onglet (bouton « Einstellen »).
//  Calculs : q6/einstellen.js.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { berlinTag } from "../../../lib/dates.js";
import { useLeitstandDaten, leitstandPorten } from "../leitstand/laden.js";
import { vertretungSetzen } from "../laden.js";
import { leitstandRechnen } from "../leitstandPremium/modell.js";
import { Held, Teil, Marke, Filter, Leer, Skelett } from "../premium/leitstandBausteine.jsx";
import { anteil } from "../premium/zahlen.js";
import { ReglerHuelle } from "../reglerPremium/ZielePremium.jsx";
import { einstellZeilen, MAX_ELEMENTE, titulareKarte } from "./einstellen.js";
import { EINSTELLEN_CSS } from "./stil.js"; import { nurAnsehen, planspielRechteAn, tiefDarf } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../NurAnsehen.jsx";

const profilName = (p) => tt(DROLE_LABEL[p] || p);

function ZielElement({ z, darf, LP, melden, neu }) {
  const [entwurf, setEntwurf] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const g = z.glied;
  const zahl = Number(String(entwurf).replace(",", "."));
  const gueltig = entwurf !== "" && Number.isFinite(zahl) && zahl > 0 && zahl <= 100;
  const setzen = async () => {
    setLaeuft(true);
    try {
      const r = await LP.sollSetzen({ ziel: `glied:${g.nr}`, geste: "ersetzen", wert: zahl / 100, einheit: "anteil", abgeleitet: g.soll ? { wert: g.soll.wert, quelle: g.soll.quelle } : null });
      melden(r, "Soll gespeichert."); if (!(r && r.fehler)) { setEntwurf(""); neu(); }
    } finally { setLaeuft(false); }
  };
  return (
    <div className="zqe-el" data-element="ziel">
      <span className="zqe-el-kopf"><b>{tt("Ziel")}</b><small>{`${g.nr}. ${tt(g.label)}`}</small></span>
      <span className="zqe-el-wert">{g.soll && g.soll.wert != null ? `${tt("Soll")} ${anteil(g.soll.wert)}` : tt("Soll noch nicht abgeleitet")}{g.verlust ? <small>{` · − ${String(g.verlust).replace(".", ",")} Std. ${tt("diese Woche")}`}</small> : null}</span>
      {darf ? (
        <span className="zqe-el-tun">
          <label className="zqe-feld"><input type="text" inputMode="decimal" value={entwurf} placeholder={g.soll && g.soll.wert != null ? String(Math.round(g.soll.wert * 1000) / 10).replace(".", ",") : ""} aria-label={`${tt("Soll")} ${tt(g.label)} (%)`} onChange={(e) => setEntwurf(e.target.value)} /><span aria-hidden="true">%</span></label>
          <button type="button" className="zpl-knopf" data-geste="einstellen-ziel" title={!gueltig ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined} disabled={!gueltig || laeuft} onClick={setzen}>{tt("Setzen")}</button>
        </span>
      ) : null}
    </div>
  );
}

function VertretungElement({ z, alle, darf, melden, neu }) {
  const [offen, setOffen] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const wahl = async (v) => {
    setLaeuft(true);
    try { const r = await vertretungSetzen({ profil: z.profil, vertretung: v === "keine" ? null : v }); melden(r, "Vertretung gespeichert."); if (!(r && r.fehler)) { setOffen(false); neu(); } } finally { setLaeuft(false); }
  };
  return (
    <div className="zqe-el" data-element="vertretung">
      <span className="zqe-el-kopf"><b>{tt("Vertretung")}</b>{z.abwesend ? <Marke ton="warn">{tt("heute abwesend")}</Marke> : null}</span>
      <span className="zqe-el-wert">{z.vertretung ? profilName(z.vertretung) : tt("keine")}</span>
      {darf ? (
        offen ? (
          <span className="zqe-el-wahl" aria-busy={laeuft ? "true" : undefined}>
            <Filter label="Vertretung" wert={z.vertretung || "keine"} setzen={(k) => { if (!laeuft) wahl(k); }}
              optionen={[["keine", "keine"], ...alle.filter((p) => p !== z.profil).map((p) => [p, DROLE_LABEL[p] || p])]} />
          </span>
        ) : <span className="zqe-el-tun"><button type="button" className="zpl-knopf" data-geste="einstellen-vertretung" onClick={() => setOffen(true)}>{tt("Ändern")}</button></span>
      ) : null}
    </div>
  );
}

function StufeElement({ z, zuTab }) {
  const s = z.stufen;
  return (
    <div className="zqe-el" data-element="stufe">
      <span className="zqe-el-kopf"><b>{tt("Selbstständigkeit")}</b><small>{`${s.anzahl} ${tt(s.anzahl === 1 ? "Eintrag" : "Einträge")}`}</small></span>
      <span className="zqe-el-wert">{s.min === s.max ? `${tt("Stufe")} ${s.min}` : `${tt("Stufe")} ${s.min}–${s.max}`}</span>
      <span className="zqe-el-tun"><button type="button" className="zpl-knopf" data-geste="einstellen-stufe" onClick={() => zuTab("autonomie")}>{tt(tiefDarf(true) ? "Einstellen" : "Ansehen")}</button></span>
    </div>
  );
}

/** 15.14 : qui porte le profil — les noms quand le serveur les donne (Leitung), sinon le nombre de comptes d'hier. */
function Traeger({ liste, konten }) {
  if (Array.isArray(liste)) {
    return (
      <p className="zqe-traeger" data-anker="zwilling.regler.einstellen.titulare">
        <b>{tt("Getragen von")}</b>
        {liste.length ? liste.map((x, i) => <span key={i} {...(x.abwesend ? { "data-abwesend": "" } : {})}>{x.name}{x.abwesend ? ` · ${tt("abwesend")}` : ""}</span>)
          : <span data-leer="">{tt("niemand — das Profil ist unbesetzt")}</span>}
      </p>
    );
  }
  return Number.isFinite(konten) ? <p className="zqe-traeger"><b>{tt("Konten")}</b><span>{konten}</span></p> : null;
}

export default function EinstellenPremium({ daten, P, melden = () => {}, neu: reglerNeu = () => {}, zuTab = () => {}, lesen = null, porten = null, titulareStart = null }) {
  const heute = (daten && daten.tag) || berlinTag(new Date());
  const { daten: ls, neu } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  const LP = useMemo(() => porten || leitstandPorten(), [porten]);
  const [auto, setAuto] = useState(null);
  useEffect(() => {
    let lebt = true;
    (async () => { try { const r = P && P.autonomieLesen ? await P.autonomieLesen() : null; if (lebt) setAuto(r && !r.fehler && Array.isArray(r.zeilen) ? r.zeilen : []); } catch { if (lebt) setAuto([]); } })();
    return () => { lebt = false; };
  }, [P]);
  // 15.14 : le titulaire nommé (zwilling_q6_titulare, Leitung seulement) ; refus ou absence de porte : on garde le nombre de comptes
  const [titulare, setTitulare] = useState(() => titulareKarte(titulareStart));
  useEffect(() => {
    let lebt = true;
    (async () => { try { const t = LP && LP.titulare ? await LP.titulare() : null; if (lebt && Array.isArray(t)) setTitulare(titulareKarte(t)); } catch { /* le nombre de comptes reste */ } })();
    return () => { lebt = false; };
  }, [LP]);
  const r = useMemo(() => (ls ? leitstandRechnen(ls, [], heute, "woche") : null), [ls, heute]);
  const matrix = useMemo(() => (daten && Array.isArray(daten.matrix) ? daten.matrix : []), [daten]);
  const zeilen = useMemo(() => einstellZeilen(matrix, { glieder: r ? r.kette.glieder : [], soll: r ? r.soll : {}, autonomie: auto }), [matrix, r, auto]);
  const darf = !!(daten && daten.darf_regeln === true), darfSoll = planspielRechteAn() ? !!(ls && ls.soll && ls.soll.darf_regeln === true) : darf;   // RECHTE-1223 : le Soll selon la marque de sa propre lecture

  if (!matrix.length) return <ReglerHuelle anker="zwilling.regler.premium.einstellen"><Leer titel={tt("Noch keine Profile")} text={tt("Die Matrix der Profile ist leer — es gibt nichts einzustellen.")} /></ReglerHuelle>;
  const ohneVertretung = zeilen.filter((z) => !z.vertretung).length;
  return (
    <ReglerHuelle anker="zwilling.regler.premium.einstellen">
      <style>{EINSTELLEN_CSS}</style>
      <Held auge="Einstellen" anker="zwilling.regler.premium.einstellen.held"
        satz={tt("Alles auf einer Seite: höchstens drei Einstellungen je Profil.")}
        text={tt("Ziel des eigenen Glieds, Vertretung, Selbstständigkeit — vorausgefüllt aus dem, was der Zwilling misst.")}
        zahl={String(zeilen.length)} zahlText={tt("Profile")} zahlFuss={ohneVertretung ? `${ohneVertretung} ${tt("ohne Vertretung")}` : tt("alle mit Vertretung")} fussTon={ohneVertretung ? "gefahr" : null} />
      {!r && ls == null ? <Skelett zeilen={3} /> : null}
      <ul className="zqe-liste" aria-label={tt("Profile")}>
        {zeilen.map((z) => (
          <li key={z.profil} className="zpl-karte zqe-karte" data-profil={z.profil} data-elemente={z.elemente.length}>
            <Teil titel={profilName(z.profil)} rechts={z.glied ? <Marke>{`${tt("Glied")} ${z.glied.nr}`}</Marke> : null} />
            <Traeger liste={titulare ? titulare.get(z.profil) : null} konten={(matrix.find((m) => m.profil === z.profil) || {}).konten} />
            <div className="zqe-elemente">
              {z.elemente.includes("ziel") ? <ZielElement z={z} darf={darfSoll} LP={LP} melden={melden} neu={neu} /> : null}
              {z.elemente.includes("vertretung") ? <VertretungElement z={z} alle={matrix.map((m) => m.profil)} darf={darf} melden={melden} neu={reglerNeu} /> : null}
              {z.elemente.includes("stufe") ? <StufeElement z={z} zuTab={zuTab} /> : null}
            </div>
          </li>
        ))}
      </ul>
      <p className="zpl-leise">{`${tt("Höchstens")} ${MAX_ELEMENTE} ${tt("Einstellungen je Profil. Alles Weitere bleibt in den Reitern Ziele, Glieder, Fristen und Selbstständigkeit.")}`}</p>
      {!darf ? <p className="zpl-leise">{tt(nurAnsehen("Nur die Geschäftsführung stellt ein — du siehst die Werte."))}</p> : <NurAnsehen darf={darfSoll} />}
    </ReglerHuelle>
  );
}
