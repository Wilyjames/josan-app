// ============================================================
//  Q6 · M2 12.11.2026 — « Einzelne Personen » : la direction donne un droit
//  de la liste FERMÉE (aujourd'hui baustellen.adresse_bearbeiten) à UNE
//  personne, sans le donner à tout son profil. Migration 20261113432720,
//  interrupteur read_from["rechte.je_konto"] (l'onglet n'existe que sous EIN,
//  RechteMatrix.jsx en bas).
//
//  · La personne se choisit par JosanWahl (Wortlaut 459 : pas de liste native),
//    dans les comptes Dispo lisibles par le module (RPC dispo_team_konten).
//  · Pour chaque droit de la liste : « vom Profil » (grisé) si le profil le
//    donne déjà ; sinon un Haken « nur für diese Person », une date de fin
//    facultative et un motif court.
//  · Qui donne : rechte.write (Administrator) — le serveur juge
//    (rechte_je_konto_geben / _beenden : 42501, 22023, 55000). Finir pose la
//    date de fin : la ligne reste, jamais effacée.
//  · La personne est prévenue (recht_geaendert à konto:<id>).
//  DATEN : aucune ; tout vient du serveur.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx"; import DatumFeld from "../../components/DatumFeld.jsx";   // agenten-datumfeld ③ : aucun input de date nu
import { rollenMitRecht, JE_KONTO_GEBBAR, jeKontoGeben, jeKontoBeenden, jeKontoLesen } from "../../lib/rechte.js";
import { rechteKatalog } from "../../lib/rechteKatalog.js";
import { berlinDatum } from "../../lib/dates.js";
import { jeKontoBisIso, jeKontoBisMin } from "./jeKontoBis.js";   // audit modC 08.12 : la fin à Berlin, jamais une fin passée proposée

const GRUND_MAX = 200;
const aktiv = (z) => !!z && (z.bis == null || Date.parse(z.bis) > Date.now());
const datum = (iso) => (iso ? berlinDatum(iso) : "");   // audit modC 08.12 : le jour de BERLIN, pas celui du poste
const kontoLabel = (k) => `${k.email || k.id}${k.drole ? " · " + (DROLE_LABEL[k.drole] || k.drole) : ""}${k.aktiv === false ? " (deaktiviert)" : ""}`;

async function standardMelden(n) {
  const [{ rechtEntzogenNotif }, { notificationsRepository }] = await Promise.all([
    import("../notifications/ereignisse.js"), import("../notifications/repository.js")]);
  const notif = rechtEntzogenNotif(n);
  if (notif) await notificationsRepository.sende({ ...notif, id: `recht-je-konto:${n.kontoId}:${n.recht}:${Date.now()}` });
}

// `kontenStart` / `zeilenStart` / `wahlStart` : vorbelegt (Bank ohne DOM) ; die Lesung beim Öffnen ersetzt sie.
export default function RechteJeKonto({ supabase, toast = () => {}, tt = (s) => s, darf = true, melden = standardMelden, kontenStart = null, zeilenStart = [], wahlStart = "", ichStart = null }) {
  const [konten, setKonten] = useState(kontenStart);       // null = lädt ; [] = keine
  const [fehler, setFehler] = useState("");
  const [zeilen, setZeilen] = useState(zeilenStart); const [zeilenFehler, setZeilenFehler] = useState(false);   // A3-PERSONAL 23.12 : lecture tombée ≠ « kein Recht » (toutes les cases étaient vides)
  const [wahl, setWahl] = useState(wahlStart);
  const [bis, setBis] = useState({});
  const [grund, setGrund] = useState({});
  const [laeuft, setLaeuft] = useState("");
  const imFlug = useRef(false);   // audit modC 08.12 : un double appui ne part pas deux fois
  const [ich, setIch] = useState(ichStart);   // audit modC 08.12 : le serveur refuse « sich selbst geben » (42501)

  const zeilenLesen = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("rechte_je_konto").select("konto, recht, gegeben_am, bis, grund");
    if (!error && Array.isArray(data)) { setZeilen(data); setZeilenFehler(false); }
  }, [supabase]); useTabellenRuf(/^rechte_je_konto$/, zeilenLesen);

  useEffect(() => {
    if (!supabase) return undefined;   // ohne Verbindung : die vorbelegten Konten, Hinweis unten
    let weg = false;
    Promise.resolve(supabase.rpc("dispo_team_konten")).then(({ data, error }) => {
      if (weg) return;
      if (error || !Array.isArray(data)) { setKonten([]); setFehler(tt("Konten nicht lesbar.")); return; }
      setKonten([...data].sort((a, b) => String(a.email || "").localeCompare(String(b.email || ""), "de")));
    }, () => { if (!weg) { setKonten([]); setFehler(tt("Konten nicht lesbar.")); } });
    Promise.resolve(supabase.from("rechte_je_konto").select("konto, recht, gegeben_am, bis, grund"))
      .then(({ data, error }) => { if (weg) return; if (!error && Array.isArray(data)) setZeilen(data); else setZeilenFehler(true); }, () => { if (!weg) setZeilenFehler(true); });
    try {
      Promise.resolve(supabase.auth && supabase.auth.getSession && supabase.auth.getSession())
        .then((r) => { const id = r && r.data && r.data.session && r.data.session.user && r.data.session.user.id; if (!weg && id) setIch(String(id)); }, () => {});
    } catch { /* sans auth : rien */ }
    return () => { weg = true; };
  }, [supabase, tt]);

  const person = (konten || []).find((k) => k.id === wahl) || null;
  const katalog = rechteKatalog();
  const label = (recht) => ((katalog.find((e) => e.recht === recht) || {}).label) || recht;

  const selbst = !!person && !!ich && String(person.id) === String(ich);
  const deaktiviert = !!person && person.aktiv === false;

  const umschalten = async (recht, an) => {
    if (!person || !supabase || imFlug.current) return;
    if (an && selbst) { toast(tt("Ein Recht für sich selbst geben geht nicht."), "err"); return; }
    const ende = an ? jeKontoBisIso(bis[recht]) : { iso: null };
    if (ende.fehler) { toast(tt(ende.fehler), "err"); return; }
    imFlug.current = true;
    setLaeuft(recht);
    try {
      if (an) {
        await jeKontoGeben(supabase, { konto: person.id, recht, bis: ende.iso, grund: (grund[recht] || "").trim().slice(0, GRUND_MAX) || null });
      } else {
        await jeKontoBeenden(supabase, { konto: person.id, recht });
      }
      toast(`${tt(label(recht))} — ${person.email || person.id}: ${an ? tt("nur für diese Person erlaubt") : tt("beendet")}`);
      Promise.resolve(melden({ kontoId: person.id, name: person.email, drole: person.drole, bereich: label(recht), wer: tt("Administrator"), recht }))
        .catch((e) => console.warn("[rechte] je Konto Notif", e));
      await zeilenLesen();
      jeKontoLesen().catch(() => {});   // l'onglet de la direction : relit aussi ses propres lignes
    } catch (err) { toast(tt(err && err.message) || tt("Nicht möglich"), "err"); }
    finally { imFlug.current = false; }
    setLaeuft("");
  };

  return (
    <div data-anker="rechte.je-konto" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="sec-sub">{tt("Ein Recht nur für eine Person — nicht für ihr ganzes Profil. Beenden setzt ein Ende; der Eintrag bleibt als Spur.")}</div>
      <label className="lbl" style={{ margin: 0 }}>{tt("Person")}{" "}
        <JosanWahl className="inp" data-anker="rechte.je-konto.person" value={wahl} onChange={(ev) => setWahl(ev.target.value)}>
          <option value="">{konten === null ? tt("Lädt …") : tt("— Person wählen —")}</option>
          {(konten || []).map((k) => <option key={k.id} value={k.id}>{kontoLabel(k)}</option>)}
        </JosanWahl></label>
      {(fehler || (!supabase && !kontenStart)) && <div className="hint" role="note" data-anker="rechte.je-konto.fehler">{fehler || tt("Konten nicht lesbar (keine Verbindung).")}</div>}
      {zeilenFehler && <div className="hint rot" role="alert" data-anker="rechte.je-konto.zeilen-fehler">{tt("Die einzeln gegebenen Rechte konnten nicht gelesen werden. Bitte die Seite neu laden, bevor du etwas änderst.")}</div>}
      {selbst && <div className="hint" role="note" data-anker="rechte.je-konto.selbst">{tt("Ein Recht für sich selbst geben geht nicht — das entscheidet eine andere Person mit dem Recht „Rechte ändern“.")}</div>}
      {deaktiviert && <div className="hint" role="note" data-anker="rechte.je-konto.deaktiviert">{tt("Dieses Konto ist deaktiviert: ein Recht lässt sich schon geben, es wirkt aber erst, wenn das Konto wieder aktiv ist.")}</div>}
      {person && !zeilenFehler && <ul className="kf-liste ganz" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {JE_KONTO_GEBBAR.map((recht) => {
          const vomProfil = !!person.drole && rollenMitRecht(recht).includes(person.drole);
          const z = zeilen.find((x) => x.konto === person.id && x.recht === recht);
          const an = vomProfil || aktiv(z);
          return (
            <li key={recht} className="kf-item" data-anker={"rechte.je-konto." + recht} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label className="chk" style={{ minWidth: 0 }}>
                <input type="checkbox" data-anker={"je-konto." + recht} checked={an}
                  disabled={!darf || vomProfil || laeuft === recht || (!an && selbst)} onChange={(ev) => umschalten(recht, ev.target.checked)} />
                <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                  <b>{tt(label(recht))}</b>{" — "}{vomProfil ? tt("vom Profil") : tt("nur für diese Person")}</span></label>
              {!vomProfil && !aktiv(z) && !selbst && <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <label className="lbl" style={{ margin: 0 }}>{tt("Bis (freiwillig)")}{" "}
                  <DatumFeld className="inp" data-anker={"je-konto.bis." + recht} value={bis[recht] || ""} min={jeKontoBisMin()}
                    onChange={(ev) => setBis((m) => ({ ...m, [recht]: ev.target.value }))} /></label>
                <input className="inp" type="text" data-anker={"je-konto.grund." + recht} maxLength={GRUND_MAX} placeholder={tt("Grund (kurz)")}
                  value={grund[recht] || ""} onChange={(ev) => setGrund((m) => ({ ...m, [recht]: ev.target.value }))} style={{ flex: "1 1 160px", minWidth: 0 }} />
              </div>}
              {!vomProfil && z && <div className="muted" data-anker={"je-konto.stand." + recht} style={{ fontSize: "0.85em", overflowWrap: "anywhere" }}>
                {aktiv(z)
                  ? `${tt("Freigegeben seit")} ${datum(z.gegeben_am)}${z.bis ? ` · ${tt("bis")} ${datum(z.bis)}` : ""}${z.grund ? ` · ${z.grund}` : ""}`
                  : `${tt("Beendet am")} ${datum(z.bis)}${z.grund ? ` · ${z.grund}` : ""}`}</div>}
            </li>);
        })}
      </ul>}
    </div>);
}
