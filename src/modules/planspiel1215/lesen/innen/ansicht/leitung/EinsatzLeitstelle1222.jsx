// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — L'INTÉRIEUR MODÈLE « EINSATZLEITUNG » (clé planspiel:innen_modell_einsatzleitung_1222, AUS :
//  jamais chargé ; host/innen.js rend alors l'intérieur d'hier). La semaine est un LIEU : une voie par Baustelle, une colonne par jour,
//  sur la voie les Schichten avec leurs vraies personnes, leur véhicule, leur logement ; dessous la Mannschaft, les Fahrzeuge, les
//  Unterkünfte. Toucher un objet allume ses liens (lignes, maillons, conditions) et ouvre sa fiche : les cinq questions, la cause, le
//  responsable, le délai, les heures, et les seuls gestes que son ÉTAT permet. Un geste = le vrai écran (host/rueckweg1222.js), puis le
//  retour au même objet. Tout le calcul est dans lesen/innen/leitung/einsatzModell1222.js ; ici, rien que le dessin. Aucune écriture.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { innenCss } from "../stil.js";
import { Leiste } from "../univers/UniversAnsicht.jsx";
import { ficheVon, verbunden, objektVon, PROFIL } from "../../leitung/einsatzModell1222.js";
import { Mensch, Wagen, Haus, SchichtBild } from "./figuren1222.jsx";
import { EL_CSS } from "./stil1222.js";
import { ortGemerkt, ortMerken, beiRueckkehr, rueckkehrFertig, schirmOeffnen } from "../../../../host/rueckweg1222.js";

const ZEICHEN = { ja: "✓", offen: "○", fehlt: "!", nein: "!", kein: "–", ng: "?", entfaellt: "–" };
const WORT = { ja: "in Ordnung", offen: "offen", fehlt: "fehlt", nein: "fehlt", kein: "kein Eintrag", ng: "nicht gelesen", entfaellt: "entfällt" };
const FAELLE_ERST = 3;
const NAMEN_ERST = 3;

function Schicht({ s, M, props }) {
  const namen = s.leute.map((l) => objektVon(M, l.id).titel);
  const rot = s.fahrzeuge.some((f) => { const F = objektVon(M, f); return F && F.befunde.some((b) => b.schwere === "blockiert"); });
  return (
    <button type="button" className="el-schicht" data-z={s.zustand} data-nacht={s.nacht ? "" : undefined} {...props(s.id)}>
      <span className="el-text">
        <b>{s.von ? `${s.von}${s.bis ? `–${s.bis}` : ""}` : "ohne Uhrzeit"}</b>
        {!s.storniert && namen.slice(0, NAMEN_ERST).map((n, i) => <span key={i}>{n}</span>)}
        {!s.storniert && namen.length > NAMEN_ERST && <span>{`und ${namen.length - NAMEN_ERST} weitere`}</span>}
        <span className="el-wort">{s.zustandText.replace("Leistungsnachweis", "Leistungs\u00ADnachweis")}</span>
      </span>
      <SchichtBild s={s} fahrzeugRot={rot} />
      <span className="el-gleis" aria-hidden="true" />
    </button>
  );
}

function Kette({ glieder, titel }) {
  return (
    <ol className="el-kette" aria-label={titel}>
      {glieder.map((g) => <li key={g.nr} data-z={g.zustand}><b>{g.titel}</b><span>{g.text}</span>{g.zusatz && <span>{g.zusatz}</span>}<small>{g.profilText}</small>{g.engpass && <em>größte Lücke</em>}</li>)}
    </ol>
  );
}

/** Un geste : le vrai écran, sans recharger ; sans le droit de l'ouvrir, le nom de celui qui le tient. */
function Gesten({ gesten, vorher }) {
  const tun = (e, g) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; vorher(); if (schirmOeffnen(g.pfad)) e.preventDefault(); };
  return gesten.map((g) => (g.link
    ? <a key={`${g.titel}${g.pfad}`} className="el-geste" href={g.link} onClick={(e) => tun(e, g)}>{g.titel}<span aria-hidden="true">→</span></a>
    : <p key={g.titel} className="el-wer">{`${g.titel}: macht ${g.wer}. Dein Profil öffnet diesen Bildschirm nicht.`}</p>));
}

function Fiche({ F, onWahl, onZiel, zu, vorher, kopfRef }) {
  return (
    <aside className="el-fiche" aria-label={`Ausgewählt: ${F.titel}`} data-el-fiche={F.id}>
      <div className="el-fk">
        <div><h3 ref={kopfRef} tabIndex={-1}>{F.titel}</h3><p>{F.unter}</p></div>
        <button type="button" className="el-zu" aria-label="Schließen" onClick={zu}>×</button>
      </div>
      {!F.befunde.length && <strong className="el-stand" data-z={F.zustand}>{F.zustandText}</strong>}
      {F.befunde.map((b) => (
        <section key={b.id} className="el-bef" data-schwere={b.schwere}>
          <h4 style={{ marginTop: 0 }}>{b.titel}</h4>
          <p>{b.ursache}</p>
          <dl>
            <dt>Zuständig</dt><dd>{b.zustaendig}</dd>
            <dt>Frist</dt><dd>{b.fristText}</dd>
            {(typeof b.stunden === "number" || !["tuev", "werkstatt", "auszug", "ueberbelegt", "fahrt"].includes(b.art)) && <><dt>Stunden</dt><dd>{typeof b.stunden === "number" ? `${b.stunden.toLocaleString("de-DE")} Std. hängen daran` : "nicht berechenbar, die Uhrzeit fehlt"}</dd></>}
          </dl>
        </section>
      ))}
      <h4>Was bringt es voran?</h4>
      <div className="el-gesten" style={{ marginTop: 0 }}>
        {F.gesten.length ? <Gesten gesten={F.gesten} vorher={vorher} /> : <p className="el-wer">{F.befunde.length ? "Öffne den Eintrag unter „Gehört dazu“." : "Gerade ist nichts zu tun."}</p>}
        {F.innen && typeof onZiel === "function" && <button type="button" className="el-geste" data-neben="" onClick={() => { vorher(); onZiel(F.innen.ziel); }}>{F.innen.titel}<span aria-hidden="true">→</span></button>}
      </div>
      <dl>{F.fragen.map((f) => <div key={f.frage} className="el-frage"><dt>{f.frage}</dt>{f.antwort.map((a, i) => <dd key={i}>{a}</dd>)}</div>)}</dl>
      {F.bedingungen && <><h4>Voraussetzungen</h4><ul className="el-bed">{F.bedingungen.map((b) => <li key={b.key} data-z={b.zustand}><i aria-hidden="true">{ZEICHEN[b.zustand]}</i><b>{b.titel}<span className="el-sr">{`: ${WORT[b.zustand]}`}</span></b><span>{`${b.text} · ${b.profil}`}</span></li>)}</ul></>}
      {F.links.length > 0 && <><h4>Gehört dazu</h4><div className="el-links">{F.links.map((l) => <button key={l.id} type="button" onClick={() => onWahl(l.id)}>{l.titel}</button>)}</div></>}
    </aside>
  );
}

/** Une rangée d'objets : ceux de la semaine d'abord ; les autres derrière un bouton (jamais cachés sans le dire). */
function Rang({ titel, satz, liste, aktiv, rest, zeichnen, wahl }) {
  const [alle, setAlle] = useState(false);
  if (!liste) return <section><h3>{titel}</h3><p className="el-wer">nicht gelesen</p></section>;
  const a = liste.filter(aktiv), b = liste.filter((x) => !aktiv(x)), offen = alle || b.some((x) => x.id === wahl);
  return (
    <section>
      <h3>{titel} <span>{satz(a.length)}</span></h3>
      <div className="el-dinge">
        {(offen ? [...a, ...b] : a).map(zeichnen)}
        {b.length > 0 && !offen && <button type="button" className="el-mehr" onClick={() => setAlle(true)}>{rest(b.length)}</button>}
      </div>
    </section>
  );
}

export default function EinsatzLeitstelle1222({ innen, pfad, onZiel, onZurueck, thema, nacht = true, aktionen = null, standZusatz = null }) {
  const M = innen && innen.einsatz1222;
  const merk = M ? ortGemerkt(M.kw) : null;
  const [wahl, setWahl] = useState(() => (merk && objektVon(M, merk.id) ? merk.id : null));
  const [tag, setTag] = useState(() => {
    if (merk && Number.isInteger(merk.tag)) return merk.tag;
    const h = M ? M.tage.findIndex((t) => t.heute) : -1;
    return h >= 0 ? h : Math.max(0, M ? M.tage.findIndex((t) => t.schichten.length) : 0);
  });
  const [alleFaelle, setAlleFaelle] = useState(false);
  const [linien, setLinien] = useState([]);
  const huelle = useRef(null), buehne = useRef(null), fkopf = useRef(null), sprung = useRef(false);

  const V = useMemo(() => (M && wahl ? verbunden(M, wahl) : { ids: new Set(), linien: [] }), [M, wahl]);
  const F = useMemo(() => (M && wahl ? ficheVon(M, wahl) : null), [M, wahl]);
  const finde = (id) => (huelle.current ? [...huelle.current.querySelectorAll("[data-oid]")].find((e) => e.getAttribute("data-oid") === id) || null : null);
  const schmal = () => !!huelle.current && huelle.current.clientWidth > 0 && huelle.current.clientWidth < 768;
  const rumpf = () => (huelle.current && huelle.current.closest ? huelle.current.closest(".pli-rumpf") : null);

  // l'objet choisi reste visible : au téléphone la fiche est une feuille basse, l'objet remonte au-dessus d'elle ; la page de l'app défile
  // aussi (la couche n'occupe qu'une partie de la page)
  const zeige = (id) => {
    const r = rumpf(), e = id ? finde(id) : null; if (!r || !e) return;
    const l = huelle.current.parentElement.querySelector(".pi-leiste"), oben = r.getBoundingClientRect().top + (l ? l.offsetHeight : 0) + 32;
    if (schmal()) { r.scrollTop += e.getBoundingClientRect().top - oben; const h = r.closest(".pli"); if (h && h.scrollIntoView) h.scrollIntoView({ block: "end" }); return; }
    const b = e.getBoundingClientRect(); if ((b.top < 0 || b.bottom > window.innerHeight) && e.scrollIntoView) e.scrollIntoView({ block: "center" });
  };
  useEffect(() => { if (M) ortMerken({ kw: M.kw, id: wahl, tag }); }, [M, wahl, tag]);
  // retour d'un écran : le même défilement, le focus sur l'objet
  useEffect(() => {
    if (!M) return undefined;
    let n = 0, uhr = 0;
    const los = () => {   // la ville rattache sa couche juste après : on réessaie quelques images, puis on laisse
      const r = rumpf(), g = ortGemerkt(M.kw), e = g && g.id ? finde(g.id) : null;
      if (r && g) r.scrollTop = g.oben;
      if (e) { e.focus({ preventScroll: true }); zeige(g.id); }
      if (e && document.activeElement !== e && n++ < 30) uhr = requestAnimationFrame(los);
    };
    const ab = beiRueckkehr(() => { n = 0; los(); });
    return () => { ab(); cancelAnimationFrame(uhr); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (wahl && schmal()) zeige(wahl); }, [wahl]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sprung.current && fkopf.current) { sprung.current = false; fkopf.current.focus({ preventScroll: true }); } }, [wahl]);

  const messen = useCallback(() => {
    const b = buehne.current; if (!b || !V.linien.length) { setLinien([]); return; }
    const R = b.getBoundingClientRect(), n = [];
    for (const l of V.linien) {
      const x = finde(l.von), y = finde(l.nach); if (!x || !y) continue;
      let p = x.getBoundingClientRect(), q = y.getBoundingClientRect(); if (!p.width || !q.width) continue;
      if (p.top > q.top) [p, q] = [q, p];
      const x1 = p.left + p.width / 2 - R.left, y1 = p.bottom - R.top, x2 = q.left + q.width / 2 - R.left, y2 = q.top - R.top, m = Math.max(16, (y2 - y1) / 2);
      n.push({ d: `M${x1.toFixed(1)} ${y1.toFixed(1)}C${x1.toFixed(1)} ${(y1 + m).toFixed(1)} ${x2.toFixed(1)} ${(y2 - m).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, art: l.art });
    }
    setLinien(n);
  }, [V]);
  useLayoutEffect(() => {
    messen();
    if (typeof ResizeObserver !== "function" || !buehne.current) return undefined;
    const o = new ResizeObserver(() => messen()); o.observe(buehne.current);
    return () => o.disconnect();
  }, [messen]);

  // le tableau peut défiler de côté : l'objet choisi y reste visible (la colonne des Baustellen est fixe)
  useLayoutEffect(() => { const e = wahl ? finde(wahl) : null, w = e && e.closest(".el-rolle"); if (!w || w.scrollWidth <= w.clientWidth) return; const a = e.getBoundingClientRect(), b = w.getBoundingClientRect(), links = b.left + 156; if (e.classList.contains("el-schild")) return; if (a.right > b.right) w.scrollLeft += a.right - b.right + 8; else if (a.left < links) w.scrollLeft += a.left - links; }, [wahl]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!M) return null;
  // le quartier et le lieu portent ici le même nom : une fois suffit
  const fil = Array.isArray(pfad) ? pfad.filter((p, i) => i === pfad.length - 1 || p.titel !== pfad[i + 1].titel) : pfad;
  const waehle = (id, mitFokus = true) => { const o = objektVon(M, id); if (!o) return; if (o.art === "schicht") setTag(o.tag); sprung.current = mitFokus; setWahl(id); };
  const schliessen = () => { const alt = wahl; setWahl(null); const e = alt ? finde(alt) : null; if (e) e.focus({ preventScroll: true }); };
  const vorher = () => { const r = rumpf(); ortMerken({ kw: M.kw, id: wahl, tag, oben: r ? r.scrollTop : 0 }); };
  const props = (id) => ({ "data-oid": id, "data-an": !wahl || V.ids.has(id) ? "" : undefined, "aria-pressed": wahl === id, onClick: () => (wahl === id ? schliessen() : waehle(id)) });

  const taste = (e) => {
    rueckkehrFertig();
    if (e.key === "Escape" && wahl) { e.preventDefault(); e.stopPropagation(); schliessen(); return; }
    // les flèches vont d'une Schicht à la voisine : gauche/droite dans la semaine, haut/bas d'une Baustelle à l'autre
    const da = e.target.closest ? e.target.closest(".el-schicht") : null;
    if (!da || !/^Arrow/.test(e.key)) return;
    const s = objektVon(M, da.getAttribute("data-oid")), reihe = (x) => M.baustellen.findIndex((b) => b.id === x.baustelle);
    const quer = e.key === "ArrowLeft" || e.key === "ArrowRight", vor = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const k = M.schichten.filter((x) => x.id !== s.id && (quer ? reihe(x) === reihe(s) && (x.tag - s.tag) * vor > 0 : (reihe(x) - reihe(s)) * vor > 0))
      .sort((a, b) => (quer ? Math.abs(a.tag - s.tag) - Math.abs(b.tag - s.tag) : Math.abs(reihe(a) - reihe(s)) - Math.abs(reihe(b) - reihe(s)) || Math.abs(a.tag - s.tag) - Math.abs(b.tag - s.tag)))[0];
    if (!k) return;
    e.preventDefault(); setTag(k.tag);
    const los = () => { const z = finde(k.id); if (z) z.focus(); };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(los); else los();
  };

  const Z = M.zahl, eins = (n) => (n === 1 ? "Schicht" : "Schichten");
  const titel = !M.gelesen ? "Der Wochenplan ist nicht gelesen" : !M.woche ? `Für ${M.kwText.split(" · ")[0]} ist noch kein Wochenplan angelegt`
    : !Z.schichten ? "In dieser Woche ist keine Schicht geplant" : Z.blockiert ? `${Z.blockiert} von ${Z.schichten} ${eins(Z.schichten)} ${Z.blockiert === 1 ? "ist" : "sind"} blockiert`
      : Z.bereit === Z.schichten ? `Alle ${Z.schichten} ${eins(Z.schichten)} sind bereit` : "Nichts ist blockiert, einiges ist noch offen";
  const blockiert = M.befunde.filter((b) => b.schwere === "blockiert"), faelle = alleFaelle ? M.befunde : (blockiert.length ? blockiert : M.befunde).slice(0, FAELLE_ERST);
  const wo = (b) => { const o = objektVon(M, b.objekt); return [o.art === "schicht" ? `${o.titel}, ${M.tage[o.tag].kurz}` : null, b.fristText].filter(Boolean).join(" · "); };
  const O = wahl ? objektVon(M, wahl) : null;
  const glieder = O && O.art === "schicht" ? O.kette.map((g) => ({ ...g, profilText: PROFIL[g.profil] }))
    : M.kette.map((g) => ({ ...g, profilText: g.profil }));
  const spalten = M.tage.map((t) => (t.schichten.length ? "minmax(7.25rem,1fr)" : "minmax(5.5rem,.5fr)")).join(" ");
  const wt = (p, i) => (p.abwesend.includes(i) ? "weg" : p.schichten.some((x) => objektVon(M, x).tag === i) ? "da" : undefined);
  const heuteI = Math.max(0, M.tage.findIndex((t) => t.heute));
  const zust = (o) => (o.befunde.some((b) => b.schwere === "blockiert") ? "blockiert" : o.befunde.length ? "offen" : undefined);
  const pZust = (p) => ficheVon(M, p.id).zustand;

  return (
    <section className="pi-innen" data-thema={thema === "dunkel" || thema === "hell" ? thema : undefined} data-nacht={nacht ? "" : undefined} aria-label={`Innen: ${innen.titel}`} data-einsatzmodell="">
      <style>{innenCss()}{EL_CSS}</style>
      <div className="pi-rahmen">
        <Leiste pfad={fil} titel={innen.titel} onZiel={onZiel} onZurueck={onZurueck} aktionen={aktionen} kw={M.kw} />
        <div className="el" ref={huelle} data-wahl={wahl ? "" : undefined} onKeyDown={taste} onPointerDown={rueckkehrFertig}>
          <header className="el-kopf"><h2>{titel}</h2><p>{`${M.kwText}, ${M.zeitraum}`}</p></header>
          {!M.woche ? <div className="el-leer"><Gesten gesten={[M.planGeste]} vorher={vorher} /></div> : <div className="el-inhalt">
            {faelle.length > 0 && (
              <div className="el-block" role="group" aria-label="Was zuerst zu tun ist">
                {faelle.map((b) => <button key={b.id} type="button" className="el-fall" data-schwere={b.schwere} onClick={() => waehle(b.objekt)}><i aria-hidden="true">{b.schwere === "blockiert" ? "!" : "○"}</i><b>{b.titel}</b><span>{wo(b)}</span></button>)}
                {!alleFaelle && M.befunde.length > faelle.length && <button type="button" className="el-mehr" onClick={() => setAlleFaelle(true)}>{`Alle ${M.befunde.length} Punkte zeigen`}</button>}
              </div>
            )}
            <Kette glieder={glieder} titel={O && O.art === "schicht" ? `Weg der Stunde: ${O.titel}` : "Weg der Stunde in dieser Woche"} />
            <div className="el-raum" data-fiche={F ? "" : undefined}>
              <div className="el-buehne" ref={buehne}>
                <svg className="el-linien" aria-hidden="true">{linien.map((l, i) => <path key={`${wahl}${i}`} d={l.d} data-art={l.art} />)}</svg>
                <div className="el-rolle" onScroll={messen}><div className="el-woche" style={{ "--el-spalten": spalten }}>
                  <div className="el-zeile" data-kopf="">
                    <span />
                    {M.tage.map((t) => {
                      const rot = t.schichten.some((x) => objektVon(M, x).zustand === "blockiert");
                      return <button key={t.id} type="button" className="el-tag" data-heute={t.heute ? "" : undefined} data-gewaehlt={t.i === tag ? "" : undefined} {...props(t.id)}
                        onClick={() => { setTag(t.i); if (schmal()) { setWahl(null); return; } if (wahl === t.id) schliessen(); else waehle(t.id); }}>
                        <b>{t.kurz}{rot && <i>{" !"}<span className="el-sr">blockiert</span></i>}</b><span>{t.datumText.slice(0, 6)}<em style={{ fontStyle: "normal" }}>{t.datumText.slice(6)}</em></span>{t.heute && <span className="el-sr">heute</span>}
                      </button>;
                    })}
                  </div>
                  {M.baustellen.map((b) => (
                    <div key={b.id} className="el-zeile" data-ohne={b.schichten.some((x) => objektVon(M, x).tag === tag) ? undefined : ""} role="group" aria-label={`Baustelle ${b.titel}`}>
                      <button type="button" className="el-schild" {...props(b.id)}><b>{b.titel}</b></button>
                      {M.tage.map((t) => {
                        const ss = b.schichten.map((x) => objektVon(M, x)).filter((s) => s.tag === t.i);
                        return <div key={t.id} className="el-zelle" data-heute={t.heute ? "" : undefined} data-gewaehlt={t.i === tag ? "" : undefined}>
                          {ss.length ? ss.map((s) => <Schicht key={s.id} s={s} M={M} props={props} />) : <span className="el-gleis" aria-hidden="true" />}
                        </div>;
                      })}
                    </div>
                  ))}
                  {!M.tage[tag].schichten.length && <p className="el-tagleer">{`Am ${M.tage[tag].datumText} ist keine Schicht geplant.`}</p>}
                </div></div>
                <ul className="el-legende" aria-label="Zeichen">
                  {[["da", "eingeteilt"], ["offen", "Zusage fehlt"], ["weg", "abwesend"], ["leer", "niemand eingeteilt"]].map(([a, w]) => <li key={a}><svg viewBox="-9 -36 18 37" aria-hidden="true"><Mensch art={a} /></svg>{w}</li>)}
                </ul>
                <div className="el-lager">
                  <Rang titel="Mannschaft" liste={M.personen} wahl={wahl} aktiv={(p) => p.schichten.length > 0 || p.abwesend.length > 0} satz={(n) => `${n} in dieser Woche`} rest={(n) => `${n} freie ${n === 1 ? "Person" : "Personen"} zeigen`}
                    zeichnen={(p) => <button key={p.id} type="button" className="el-ding" data-z={pZust(p) === "bereit" ? undefined : pZust(p)} {...props(p.id)}><svg viewBox="-9 -36 18 37" aria-hidden="true"><Mensch art={pZust(p) === "blockiert" ? "weg" : pZust(p) === "offen" ? "offen" : "da"} /></svg><span style={{ color: "inherit" }}><b>{p.titel}</b><span className="el-wo" aria-hidden="true">{M.tage.map((t) => <i key={t.i} data-w={wt(p, t.i)} />)}</span><span className="el-sr">{ficheVon(M, p.id).zustandText}</span></span></button>} />
                  <Rang titel="Fahrzeuge" liste={M.fahrzeuge} wahl={wahl} aktiv={(f) => f.schichten.length > 0 || f.befunde.length > 0} satz={(n) => `${n} im Einsatz oder mit offenem Punkt`} rest={(n) => `${n} ${n === 1 ? "freies Fahrzeug" : "freie Fahrzeuge"} zeigen`}
                    zeichnen={(f) => <button key={f.id} type="button" className="el-ding" data-z={zust(f)} {...props(f.id)}><svg viewBox="-1 -21 34 22" aria-hidden="true"><Wagen rot={zust(f) === "blockiert"} /></svg><span style={{ color: "inherit" }}><b>{f.titel}</b><span>{f.tuevVorbei ? "TÜV abgelaufen" : f.befunde.length ? "TÜV läuft bald ab" : f.schichten.length ? "im Einsatz" : "frei"}</span></span></button>} />
                  <Rang titel="Unterkünfte" liste={M.haeuser} wahl={wahl} aktiv={(h) => h.naechte.some((x) => x.length > 0) || h.befunde.length > 0} satz={(n) => `${n} belegt`} rest={(n) => `${n} leere ${n === 1 ? "Unterkunft" : "Unterkünfte"} zeigen`}
                    zeichnen={(h) => { const n = h.naechte[heuteI].length; return <button key={h.id} type="button" className="el-ding" data-z={zust(h)} {...props(h.id)}><svg viewBox="-2 -31 35 32" aria-hidden="true"><Haus betten={h.plaetze} belegt={n} rot={zust(h) === "blockiert"} /></svg><span style={{ color: "inherit" }}><b>{h.titel}</b><span>{h.plaetze == null ? `${n} belegt, Betten nicht gelesen` : `${n} von ${h.plaetze} Betten belegt`}</span></span></button>; }} />
                </div>
              </div>
              {F && <Fiche F={F} onWahl={(id) => waehle(id)} onZiel={onZiel} zu={schliessen} vorher={vorher} kopfRef={fkopf} />}
            </div>
          </div>}
          <div className="el-fuss">
            {M.ohneDauer > 0 && <p>{`${M.ohneDauer} ${eins(M.ohneDauer)} ohne vollständige Uhrzeit: in den Stunden nicht enthalten.`}</p>}
            {M.nichtGelesen.length > 0 && <p>{`Nicht gelesen: ${M.nichtGelesen.join(", ")}.`}</p>}
            {standZusatz}
          </div>
        </div>
      </div>
    </section>
  );
}
