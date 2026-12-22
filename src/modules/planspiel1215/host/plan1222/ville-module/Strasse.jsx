// ============================================================
//  PLANSPIEL 1222 · ville-module/ — LA RUE D'UN MODULE (dessin, à l'intérieur du bâtiment de la ville). Le style des intérieurs
//  (UniversBild : Quader, Sol, Haus, Knopf) : Modulhaus → Gelesen → Geprüft → les cas devant la barrière → ce qui passe → Nächster Schritt.
//  Toucher un cas ouvre SA fiche seule. Beaucoup de cas : un groupe avec son nombre, qu'on ouvre par pas. Aucune animation, rien n'est écrit.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { FARBE, TON_FARBE, UNIVERS_BILD_CSS, Haus, Knopf, Quader, Sol } from "../../../lesen/innen/ansicht/univers/UniversBild.jsx";
import { zuSchirm } from "../../../../suche/ziel.js";
import { abonnieren, moduleFuer, ortLaufen, sichtVon, version } from "./lauf.js";
import { TON } from "./sicht.js";

export const JE_PLATZ = 8, JE_DURCH = 3;
const CSS = `
.vm-fuss{margin:1.25rem 0 0;font-family:var(--jf);color:#DDEBF3}
.vm-fuss h2{margin:0 0 .25rem;font-size:var(--fs-xl,1.125rem);font-weight:700;color:#F2F7FA}
.vm-fuss h3{margin:1.25rem 0 .125rem;font-size:var(--fs-lg,1rem);font-weight:700;color:#F2F7FA}
.vm-fuss p{margin:0 0 .375rem;font-size:var(--fs-md,.875rem);line-height:1.45;color:#B9CBD8}
.vm-fuss .vm-satz{color:#F2F7FA;font-weight:600}
.vm-fuss .vm-w{font-size:var(--fs-sm,.8125rem);font-weight:600;fill:#DDEBF3}
.vm-fuss .vm-n{font-size:var(--fs-xl,1.125rem);font-weight:700}
.vm-fuss .vm-k{font-size:var(--fs-sm,.8125rem);fill:#9DB3C3}
.vm-fall{margin:0 0 .75rem;padding:.75rem 1rem;border-left:.25rem solid var(--vm-ton,#FFB547);border-radius:.5rem;background:#0E2232;overflow-wrap:anywhere}
.vm-fall b{display:block;font-size:var(--fs-lg,1rem);color:#F2F7FA}
.ps1215 .vm-fuss .vm-fall button.vm-knopf{min-height:2.75rem;margin:.25rem .5rem 0 0;padding:.5rem 1rem;border:1px solid #2F5870;border-radius:.625rem;background:#1F3D52;color:#F2F7FA;font:inherit;font-size:var(--fs-md,.875rem);font-weight:600;cursor:pointer}
.ps1215 .vm-fuss .vm-fall button.vm-knopf:focus-visible{outline:.125rem solid #9FEAFF;outline-offset:.125rem}
`;

const kurz = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);
const Strecke = ({ d }) => (<g fill="none" strokeLinejoin="round"><path d={d} stroke="#0A141C" strokeWidth="22" /><path d={d} stroke="#2A3A45" strokeWidth="18" /><path d={d} stroke="#C9D4DC" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="7 8" /></g>);
const Wort = ({ x, y, k = "vm-w", children, farbe = null, anker = "middle" }) => <text className={k} x={x} y={y} textAnchor={anker} style={farbe ? { fill: farbe } : undefined}>{children}</text>;

/** Sous « Geprüft » : plusieurs règles réunies (befund.pruefungen), ou les sources lues — une petite maison chacune. */
const stationen = (s) => (s.pruefungen.length ? s.pruefungen.map((p) => ({ wort: !p.ergebnis ? p.name : p.ergebnis.length > 14 ? `${p.name}: ${p.ergebnis}` : `${p.ergebnis} · ${p.name}`, farbe: TON_FARBE[TON[p.ton]] || FARBE.STAHL }))
  : s.gelesen.map((q) => ({ wort: q.ok === false ? `${q.wort}: nicht gelesen` : q.wort, farbe: q.ok === null ? FARBE.STAHL : q.ok ? FARBE.MINT : FARBE.GELB })));

/** La barrière : fermée (des cas attendent), ouverte (rien trouvé), éteinte (pas lue). */
function Schranke({ x, y, lage }) {
  const f = lage === "zu" ? FARBE.ROT : lage === "auf" ? FARBE.MINT : FARBE.STAHL;
  return (
    <g role="img" aria-label={lage === "zu" ? "Schranke geschlossen" : lage === "auf" ? "Schranke offen" : "Schranke: nicht alles gelesen"}>
      <Quader x={x} y={y + 16} w={6} h={24} t={f} licht={0} />
      {lage === "auf" ? <path d={`M${x} ${y - 6}L${x + 20} ${y - 48}`} stroke={f} strokeWidth="4" strokeLinecap="round" /> : null}
      {lage === "auf" ? null : <g><path d={`M${x} ${y - 7}L${x - 34} ${y - 24}`} stroke="#F2F7FA" strokeWidth="5" strokeLinecap="round" /><path d={`M${x} ${y - 7}L${x - 34} ${y - 24}`} stroke={f} strokeWidth="5" strokeDasharray="7 6" /></g>}
    </g>
  );
}

/** Un groupe : trop de cas pour la place, un immeuble avec son nombre. */
const Gruppe = ({ x, y, n, onWahl }) => (
  <Knopf label={`${n} weitere zeigen`} onWahl={onWahl} wahl={{ art: "gruppe" }}>
    <Quader x={x} y={y} w={14} h={22} t={FARBE.STAHL} saat={n} licht={0.7} />
    <Wort x={x} y={y + 20} farbe="#F2F7FA">{`+${n}`}</Wort>
    <rect className="pu-fokus" x={x - 17} y={y - 34} width="34" height="58" rx="4" />
  </Knopf>
);

/** Les cas d'une place, `je` par rangée. */
function Platz({ x0, y0, faelle, mehr, je, dx = 34, dy = 50, schraeg = 0, onWahl }) {
  const alle = mehr ? [...faelle, null] : faelle;
  return alle.map((f, i) => {
    const x = x0 + (i % je) * dx + Math.floor(i / je) * schraeg, y = y0 + Math.floor(i / je) * dy;
    return f ? <Haus key={f.key + i} x={x} y={y} art="objekt" saat={i + 2} onWahl={onWahl} item={{ ...f, ton: TON[f.ton] }} /> : <Gruppe key="mehr" x={x} y={y} n={mehr} onWahl={onWahl} />;
  });
}

function Gelesenes({ x, y, liste, n = 30 }) {
  return liste.map((q, i) => {
    const f = q.farbe, yy = y + i * 24;
    return <g key={q.wort}><path d={`M${x - 9} ${yy}l9 -4.5l9 4.5l-9 4.5z`} fill={f} /><path d={`M${x - 9} ${yy}v4l9 4.5v-4zM${x + 9} ${yy}v4l-9 4.5v-4z`} fill="#132A3B" />
      <Wort x={x + 16} y={yy + 5} k="vm-k" anker="start">{kurz(q.wort, n)}</Wort></g>;
  });
}

function Szene({ s, breit, seite, onWahl }) {
  const da = s.stand === "gelesen", stat = stationen(s), stumm = da && s.ton === "info", lage = !da || stumm || s.teilweise ? "aus" : s.wartet ? "zu" : "auf";
  const bis = JE_PLATZ * seite, faelle = s.vorSchranke.slice(0, bis), mehr = s.vorSchranke.length - faelle.length;
  const durch = s.durch.slice(0, JE_DURCH), durchMehr = s.durch.length - durch.length;
  const reihen = Math.max(1, Math.ceil((faelle.length + (mehr ? 1 : 0)) / (breit ? 5 : 6)));
  const haus = da && s.ton ? TON_FARBE[TON[s.ton]] : FARBE.STAHL;
  const vor = s.stand === "kein_recht" ? "kein Zugang" : s.stand === "nicht_gelesen" ? "nicht gelesen" : !da ? "wartet auf die Lesung" : s.wartet ? `${s.wartet} ${s.wartet === 1 ? "Fall wartet" : "Fälle warten"}` : stumm ? "noch nicht messbar" : s.teilweise ? "nicht alles geprüft" : "nichts hält an";
  const schirm = s.ansicht && s.stand !== "kein_recht";
  const schritt = s.wartet ? "Nächster Schritt" : "Zum Modul";
  const label = `${s.name}: ${s.titel}`;
  if (breit) {
    const y = 120, schild = Math.max(200 + (reihen - 1) * 50, y + 40 + stat.length * 24), h = schild + (s.zahlen.length ? 64 : 4), sch = s.zahlen.slice(0, 4), sb = sch.length ? 920 / sch.length : 0, nz = Math.max(6, Math.floor(sb / 26));
    return (
      <svg className="pu-breit" viewBox={`0 0 960 ${h}`} role="group" aria-label={label}>
        <Strecke d={`M70 ${y}H900`} />
        <Sol x={90} y={y} la={66} lb={33} /><Quader x={90} y={y + 6} w={30} h={52} t={haus} saat={7} licht={0.7} /><Wort x={90} y={34}>{kurz(s.name.split(/, | und |: /)[0], 22)}</Wort>
        <Sol x={215} y={y} la={40} lb={20} /><Gelesenes x={186} y={y + 34} liste={stat} n={s.pruefungen.length ? 34 : 18} /><Quader x={215} y={y + 4} w={14} h={18} t={FARBE.BLAU} saat={3} /><Wort x={215} y={y - 40}>Gelesen</Wort>
        <Sol x={360} y={y} la={40} lb={20} /><Quader x={360} y={y + 4} w={14} h={34} t={da ? FARBE.MINT : FARBE.STAHL} saat={5} licht={0.8} /><Wort x={360} y={y - 56}>{da ? "Geprüft" : s.stand === "kein_recht" ? "Nicht geprüft" : "Noch nicht geprüft"}</Wort>
        {s.um ? <Wort x={360} y={y - 74} k="vm-k">{`um ${s.um} Uhr`}</Wort> : null}
        <path d={`M462 ${y - 40}H672L${648 - (reihen - 1) * 18} ${y + 36 + (reihen - 1) * 50}H${438 - (reihen - 1) * 18}z`} fill="#1B2A33" stroke="#33475A" />
        <Wort x={544} y={34} farbe={lage === "zu" ? haus : null}>{vor}</Wort>
        <Platz x0={634} y0={y + 10} faelle={faelle} mehr={mehr} je={5} dx={-35} schraeg={-16} onWahl={onWahl} />
        <Schranke x={690} y={y} lage={lage} />
        <Platz x0={740} y0={y + 6} faelle={durch} mehr={0} je={3} dx={30} onWahl={onWahl} />
        {durch.length ? <Wort x={770} y={y + 40} k="vm-k">{durchMehr ? `Hinweise · +${durchMehr} weitere` : "Hinweise"}</Wort> : null}
        <Sol x={885} y={y} la={56} lb={28} />
        {schirm ? <Knopf label={`${s.name} öffnen`} onWahl={onWahl} wahl={{ art: "schirm" }}><Quader x={885} y={y + 6} w={22} h={40} t={FARBE.GOLD} saat={11} licht={0.8} /><Wort x={885} y={y - 60}>{schritt}</Wort><text className="pu-m" x={885} y={y + 50} textAnchor="middle">Modul öffnen</text><rect className="pu-fokus" x={838} y={y - 78} width="94" height="136" rx="6" /></Knopf>
          : <Quader x={885} y={y + 6} w={22} h={40} t={FARBE.STAHL} saat={11} licht={0.1} />}
        {sch.map((z, i) => { const x = 20 + i * sb; return <g key={z.text}><path d={`M${x} ${schild}h${sb - 12}v44h-${sb - 12}z`} fill="#0E2232" stroke="#24343D" /><Wort x={x + 12} y={schild + 28} k="vm-n" farbe={TON_FARBE[TON[z.ton]] || "#F2F7FA"} anker="start">{kurz(z.n, nz)}</Wort><Wort x={x + 28 + Math.min(nz, z.n.length) * 11} y={schild + 27} k="vm-k" anker="start">{kurz(z.text, Math.floor((sb - 40 - Math.max(3, Math.min(nz, z.n.length)) * 11) / 7))}</Wort></g>; })}
      </svg>
    );
  }
  const quell = stat.length * 24, p = 138 + quell, ende = p + 66 + (reihen - 1) * 50, zh = ende + 150 + (durch.length ? 20 : 0);
  return (
    <svg className="pu-schmal" viewBox={`0 0 360 ${zh + s.zahlen.length * 34}`} role="group" aria-label={label}>
      <Strecke d={`M70 78V${ende + 100}`} />
      <Sol x={70} y={78} la={54} lb={27} /><Quader x={70} y={84} w={24} h={44} t={haus} saat={7} licht={0.7} /><Wort x={136} y={40} anker="start">{da ? (s.um ? `Geprüft um ${s.um} Uhr` : "Geprüft") : (s.stand === "kein_recht" ? "Nicht geprüft" : "Noch nicht geprüft")}</Wort>{stat.length ? <Wort x={136} y={64} k="vm-k" anker="start">{s.pruefungen.length ? "Regeln:" : "Gelesen:"}</Wort> : null}
      <Gelesenes x={146} y={82} liste={stat} n={26} />
      <path d={`M112 ${p - 34}H352L342 ${ende - 12}H98z`} fill="#1B2A33" stroke="#33475A" />
      <Wort x={112} y={p - 42} anker="start" farbe={lage === "zu" ? haus : null}>{vor}</Wort>
      <Platz x0={126} y0={p + 24} faelle={faelle} mehr={mehr} je={6} dx={39} onWahl={onWahl} />
      <Schranke x={104} y={ende + 26} lage={lage} />
      <Platz x0={136} y0={ende + 34} faelle={durch} mehr={0} je={3} dx={30} onWahl={onWahl} />
      {durch.length ? <Wort x={236} y={ende + 34} k="vm-k" anker="start">{durchMehr ? `Hinweise · +${durchMehr}` : "Hinweise"}</Wort> : null}
      <Sol x={70} y={ende + 104} la={50} lb={25} />
      {schirm ? <Knopf label={`${s.name} öffnen`} onWahl={onWahl} wahl={{ art: "schirm" }}><rect x={14} y={ende + 62} width="340" height="66" fill="transparent" /><Quader x={70} y={ende + 108} w={20} h={36} t={FARBE.GOLD} saat={11} licht={0.8} /><Wort x={136} y={ende + 94} anker="start">{schritt}</Wort><text className="pu-m" x={136} y={ende + 114}>Modul öffnen</text><rect className="pu-fokus" x={14} y={ende + 60} width="334" height="70" rx="6" /></Knopf>
        : <Quader x={70} y={ende + 108} w={20} h={36} t={FARBE.STAHL} saat={11} licht={0.1} />}
      {s.zahlen.map((z, i) => <g key={z.text}><Wort x={20} y={zh + i * 34 + 8} k="vm-n" farbe={TON_FARBE[TON[z.ton]] || "#F2F7FA"} anker="start">{kurz(z.n, 12)}</Wort><Wort x={36 + Math.min(12, z.n.length) * 11} y={zh + i * 34 + 7} k="vm-k" anker="start">{kurz(z.text, Math.min(34, Math.floor((316 - Math.min(12, z.n.length) * 11) / 7.4)))}</Wort></g>)}
    </svg>
  );
}

function Fall({ f, name, oeffnen, zu, platz, weiter }) {
  return (
    <div className="vm-fall" role="status" style={{ "--vm-ton": TON_FARBE[TON[f.ton]] }}>
      <b>{f.titel}</b>
      {f.wann ? <p>{f.wann}</p> : null}
      {f.grund ? <p className="vm-satz">{f.haelt && !/^Wartet/.test(f.grund) ? "Wartet, weil: " : ""}{f.grund}</p> : null}
      {f.warum.map((w, i) => <p key={i}>{w}</p>)}
      {oeffnen ? <button type="button" className="vm-knopf" onClick={oeffnen} aria-label={`Modul ${name} öffnen`}>Modul öffnen</button> : null}{weiter ? <button type="button" className="vm-knopf" onClick={weiter}>{`Nächster (${platz})`}</button> : null}<button type="button" className="vm-knopf" onClick={zu}>Schließen</button>
    </div>
  );
}

export function ModulStrasse({ s, schirm = zuSchirm, wahl0 = null, seite0 = 1 }) {
  const [wahl, setWahl] = useState(wahl0), [seite, setSeite] = useState(seite0);
  const auf = s.ansicht && s.stand !== "kein_recht" ? () => schirm(s.ansicht, "") : null;
  const beruehrt = (w) => { if (w.art === "schirm") { if (auf) auf(); } else if (w.art === "gruppe") setSeite((n) => n + 1); else setWahl(w.item.key); };
  const alle = [...s.vorSchranke, ...s.durch], i = wahl ? alle.findIndex((x) => x.key === wahl) : -1, f = i >= 0 ? alle[i] : null;
  return (
    <section data-modul={s.id} data-stand={s.stand} data-wartet={s.wartet == null ? "" : s.wartet}>
      <h3>{s.name}</h3>
      <p>{s.tut}</p>
      <p className="vm-satz">{s.titel}</p>
      <div className="pu-bild"><Szene s={s} breit seite={seite} onWahl={beruehrt} /><Szene s={s} breit={false} seite={seite} onWahl={beruehrt} /></div>
      {s.wege.map((w) => <p key={w.was}>{w.was.endsWith(".") ? w.was : `Beim Arbeiten im Modul: ${w.was}.`}</p>)}
      {f ? <Fall f={f} name={s.name} oeffnen={auf} zu={() => setWahl(null)} platz={`${i + 1} von ${alle.length}`} weiter={alle.length > 1 ? () => setWahl(alle[(i + 1) % alle.length].key) : null} /> : null}
    </section>
  );
}

/** Le pied d'un lieu : une rue par module de ce lieu. */
export function ModulStrassen({ ort, app = null }) {
  useSyncExternalStore(abonnieren, version, version);
  useEffect(() => { if (app && app._profil) ortLaufen(app, ort).catch((e) => { console.error(e); }); }, [app, ort]);
  const l = moduleFuer(ort);
  if (!l.length) return null;
  return (
    <div className="vm-fuss" data-pied="ville-module">
      <style>{UNIVERS_BILD_CSS + CSS}</style>
      <h2>Was Josan hier tut</h2>
      {l.map((m) => <ModulStrasse key={m.id} s={sichtVon(m)} />)}
    </div>
  );
}
