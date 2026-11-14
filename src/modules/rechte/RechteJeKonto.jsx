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
import { useCallback, useEffect, useState } from "react";
import { DROLE_LABEL } from "../../lib/roles.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx"; import DatumFeld from "../../components/DatumFeld.jsx";   // agenten-datumfeld ③ : aucun input de date nu
import { rollenMitRecht, JE_KONTO_GEBBAR, jeKontoGeben, jeKontoBeenden, jeKontoLesen } from "../../lib/rechte.js";
import { rechteKatalog } from "../../lib/rechteKatalog.js";

const GRUND_MAX = 200;
const aktiv = (z) => !!z && (z.bis == null || Date.parse(z.bis) > Date.now());
const datum = (iso) => { try { return new Date(iso).toLocaleDateString("de-DE"); } catch { return String(iso || ""); } };
const kontoLabel = (k) => `${k.email || k.id}${k.drole ? " · " + (DROLE_LABEL[k.drole] || k.drole) : ""}${k.aktiv === false ? " (deaktiviert)" : ""}`;

async function standardMelden(n) {
  const [{ rechtEntzogenNotif }, { notificationsRepository }] = await Promise.all([
    import("../notifications/ereignisse.js"), import("../notifications/repository.js")]);
  const notif = rechtEntzogenNotif(n);
  if (notif) await notificationsRepository.sende({ ...notif, id: `recht-je-konto:${n.kontoId}:${n.recht}:${Date.now()}` });
}

// `kontenStart` / `zeilenStart` / `wahlStart` : vorbelegt (Bank ohne DOM) ; die Lesung beim Öffnen ersetzt sie.
export default function RechteJeKonto({ supabase, toast = () => {}, tt = (s) => s, darf = true, melden = standardMelden, kontenStart = null, zeilenStart = [], wahlStart = "" }) {
  const [konten, setKonten] = useState(kontenStart);       // null = lädt ; [] = keine
  const [fehler, setFehler] = useState("");
  const [zeilen, setZeilen] = useState(zeilenStart);
  const [wahl, setWahl] = useState(wahlStart);
  const [bis, setBis] = useState({});
  const [grund, setGrund] = useState({});
  const [laeuft, setLaeuft] = useState("");

  const zeilenLesen = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("rechte_je_konto").select("konto, recht, gegeben_am, bis, grund");
    if (!error && Array.isArray(data)) setZeilen(data);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return undefined;   // ohne Verbindung : die vorbelegten Konten, Hinweis unten
    let weg = false;
    Promise.resolve(supabase.rpc("dispo_team_konten")).then(({ data, error }) => {
      if (weg) return;
      if (error || !Array.isArray(data)) { setKonten([]); setFehler(tt("Konten nicht lesbar.")); return; }
      setKonten([...data].sort((a, b) => String(a.email || "").localeCompare(String(b.email || ""), "de")));
    }, () => { if (!weg) { setKonten([]); setFehler(tt("Konten nicht lesbar.")); } });
    Promise.resolve(supabase.from("rechte_je_konto").select("konto, recht, gegeben_am, bis, grund"))
      .then(({ data, error }) => { if (!weg && !error && Array.isArray(data)) setZeilen(data); }, () => {});
    return () => { weg = true; };
  }, [supabase, tt]);

  const person = (konten || []).find((k) => k.id === wahl) || null;
  const katalog = rechteKatalog();
  const label = (recht) => ((katalog.find((e) => e.recht === recht) || {}).label) || recht;

  const umschalten = async (recht, an) => {
    if (!person || !supabase) return;
    setLaeuft(recht);
    try {
      if (an) {
        const b = bis[recht] ? new Date(`${bis[recht]}T23:59:59`).toISOString() : null;
        await jeKontoGeben(supabase, { konto: person.id, recht, bis: b, grund: (grund[recht] || "").trim().slice(0, GRUND_MAX) || null });
      } else {
        await jeKontoBeenden(supabase, { konto: person.id, recht });
      }
      toast(`${tt(label(recht))} — ${person.email || person.id}: ${an ? tt("nur für diese Person erlaubt") : tt("beendet")}`);
      Promise.resolve(melden({ kontoId: person.id, name: person.email, drole: person.drole, bereich: label(recht), wer: tt("Administrator"), recht }))
        .catch((e) => console.warn("[rechte] je Konto Notif", e));
      await zeilenLesen();
      jeKontoLesen().catch(() => {});   // l'onglet de la direction : relit aussi ses propres lignes
    } catch (err) { toast(tt(err && err.message) || tt("Nicht möglich"), "err"); }
    setLaeuft("");
  };

  return (
    <div data-anker="rechte.je-konto" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="muted" style={{ fontSize: "0.9em" }}>{tt("Ein Recht nur für eine Person — nicht für ihr ganzes Profil. Beenden setzt ein Ende; der Eintrag bleibt als Spur.")}</div>
      <label className="lbl" style={{ margin: 0 }}>{tt("Person")}{" "}
        <JosanWahl className="inp" data-anker="rechte.je-konto.person" value={wahl} onChange={(ev) => setWahl(ev.target.value)}>
          <option value="">{konten === null ? tt("Lädt …") : tt("— Person wählen —")}</option>
          {(konten || []).map((k) => <option key={k.id} value={k.id}>{kontoLabel(k)}</option>)}
        </JosanWahl></label>
      {(fehler || (!supabase && !kontenStart)) && <div className="hint" role="note" data-anker="rechte.je-konto.fehler">{fehler || tt("Konten nicht lesbar (keine Verbindung).")}</div>}
      {person && <ul className="kf-liste ganz" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {JE_KONTO_GEBBAR.map((recht) => {
          const vomProfil = !!person.drole && rollenMitRecht(recht).includes(person.drole);
          const z = zeilen.find((x) => x.konto === person.id && x.recht === recht);
          const an = vomProfil || aktiv(z);
          return (
            <li key={recht} className="kf-item" data-anker={"rechte.je-konto." + recht} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label className="chk" style={{ minWidth: 0 }}>
                <input type="checkbox" data-anker={"je-konto." + recht} checked={an}
                  disabled={!darf || vomProfil || laeuft === recht} onChange={(ev) => umschalten(recht, ev.target.checked)} />
                <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                  <b>{tt(label(recht))}</b>{" — "}{vomProfil ? tt("vom Profil") : tt("nur für diese Person")}</span></label>
              {!vomProfil && !aktiv(z) && <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <label className="lbl" style={{ margin: 0 }}>{tt("Bis (freiwillig)")}{" "}
                  <DatumFeld className="inp" data-anker={"je-konto.bis." + recht} value={bis[recht] || ""}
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
