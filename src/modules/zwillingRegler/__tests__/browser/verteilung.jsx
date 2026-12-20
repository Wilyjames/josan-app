// ============================================================
//  Z1 · ÉTAPE 1 (13.12.2026) — SCÈNE « Zwilling · Verteilung » (captures de l'étape 1). DONNÉES INVENTÉES, aucun réseau.
//  Le VRAI « Mein digitaler Zwilling » (vue Fokus, comme en prod) et le VRAI panneau de réglage, sous la VRAIE feuille.
//  ?s=fokus   Mein Zwilling : une étape portée + deux étapes adressées par le catalogue (zur Kenntnis) + la carte (Leitung)
//  ?s=nurkat  rien de porté, une étape du catalogue : PAS « Alles erledigt »
//  ?s=ruhe    rien du tout : « Alles erledigt » (vrai)
//  ?s=panel&tab=zeilen|vertretung|verlauf   le panneau ouvert (le catalogue réel, 1535 lignes) ; ?edit=1 une ligne ouverte
//  ?an=0      clé zwilling:katalog_verteilung_1213 éteinte (l'écran d'hier) · ?dark=1 · ?drole=lohn (sans la carte)
//  ?ueberall=1  clé zwilling:katalog_ueberall_1213 allumée : « Vorschlag » dans l'onglet Vertretung (correctif audit 13.12)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import MeinZwilling from "../../../tagesbericht/components/MeinZwilling.jsx";
import { VerteilungPanel } from "../../components/VerteilungRegler.jsx";
import KATALOG from "../../../../../docs/ZWILLING-1213/KATALOG-1213.json";

const q = new URLSearchParams(location.search);
const AN = q.get("an") !== "0";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an",
  "zwilling:schritt_ende_1204": "an", "ui:mein_zwilling_premium_1205": "an", "zwilling:mein_profil_schritte_1208": "an", "zwilling:mein_fokus_1208": "an",
  "tagesbericht:design": "an", ...(AN ? { "zwilling:katalog_verteilung_1213": "an" } : {}),
  ...(q.get("ueberall") === "1" ? { "zwilling:katalog_ueberall_1213": "an" } : {}), ...(q.get("p") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) };   // Z1 D1 : ?p=1 premium · correctif audit 13.12 : ?ueberall=1 — la Vertretung proposée
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const H = "2026-12-13";
const szene = q.get("s") || "fokus";
const EIGEN = [{ kette_id: "k1", aufgabe_id: "kette:k1:folge_2", ablauf_id: "fahrzeug", name: "Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung", nr: 2, anzahl: 6,
  titel: "Autoversicherung prüfen und aktualisieren", funktion_id: "lager_fuhrpark", funktion: "Lager & Fuhrpark", frist: "2026-12-15" }];
const KAT = [
  { kette_id: "funktion_folge:abwesenheit_ersatz:k7", aufgabe_id: "kette:funktion_folge:abwesenheit_ersatz:k7:folge_1", ablauf_id: "abwesenheit_ersatz",
    name: "Abwesenheit · Ersatz finden", nr: 1, anzahl: 3, titel: "Ersatz für die Schicht am Dienstag suchen", funktion: "Einsatzleitung", frist: "2026-12-13", via: "katalog", profil: "master", vertretung: false },
  { kette_id: "funktion_folge:tankkontrolle:k2", aufgabe_id: "kette:funktion_folge:tankkontrolle:k2:folge_3", ablauf_id: "tankkontrolle",
    name: "Monatliche Tankkontrolle", nr: 3, anzahl: 5, titel: "Auffällige Tankbelege prüfen", funktion: "Tank & LN", frist: "2026-12-11", via: "katalog", profil: "fuhrpark", vertretung: true },
];
const basis = (schritte) => ({ heute: H, funktionen: [{ funktion_id: "lager_fuhrpark", name: "Lager & Fuhrpark", als: "haupt" }], schritte, schritte_gelesen: true,
  auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } });
const daten = szene === "fokus" ? basis(EIGEN) : basis([]);
const kat = szene === "fokus" ? KAT : szene === "nurkat" ? KAT.slice(0, 1) : [];

const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const START = {
  zeilen: KATALOG.map((z) => ({ id: z.id, d: z.d, m: z.m, b: z.b, e: z.e, fr: z.fr, a: z.a, h: z.h, art: z.art, v: z.v, vorschlag: z.v,
    herkunft: z.eig ? "inhaberin" : z.id === "75626bf8d8" ? "administrator" : "vorschlag", geaendert_am: z.id === "75626bf8d8" ? "2026-12-13T07:40:00Z" : null })),
  vertretungen: PROFILE.map((p, i) => ({ profil: p, vertretung: p === "fuhrpark" ? "einsatzleiter" : p === "lohn" ? "verwaltung" : null, abwesend: p === "fuhrpark" || p === "qm", konten: i === 1 ? 1 : (i % 3) + 1 })),
  anker: [],
  verlauf: [
    { art: "zeile", ziel: "75626bf8d8", vorher: { v: ["einsatzleiter", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft"] }, nachher: { v: ["einsatzleiter", "unterkunft"] }, grund: "gehört zur Disposition", von_profil: "chefin", am: "2026-12-13T07:40:00Z" },
    { art: "vertretung", ziel: "fuhrpark", vorher: { vertretung: null }, nachher: { vertretung: "einsatzleiter" }, grund: null, von_profil: "master", am: "2026-12-13T07:12:00Z" },
  ],
  darf_regeln: q.get("drole") !== "lohn", ich: [q.get("ich") || "chefin"], tag: H,   // correctif 13.12 : ?ich=master — une ligne de la propriétaire ne s'ouvre pas
};
const lesenV = async () => START;
const ok = async () => ({});

function Panel() {
  const tab = q.get("tab") || "zeilen";
  // ouvre l'onglet voulu et, avec ?edit=1, la première ligne
  setTimeout(() => {
    const t = document.querySelector(`[data-tab="${tab}"]`); if (t) t.click();
    if (q.get("edit") === "1") setTimeout(() => { const b = document.querySelector('[data-geste="zeile-aendern"]'); if (b) b.click(); }, 50);
  }, 30);
  return <VerteilungPanel start={START} lesen={lesenV} setzen={ok} vSetzen={ok} />;
}

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main">
      <div className="content">
        <MeinZwilling lesen={async () => daten} gesten={{ weitergeben: async () => ({ erledigt: "x" }) }} uebernehmen={async () => ({})}
          ich={{ kontoId: "k", name: "", drole: q.get("drole") || "chefin" }} heute={H} netzLesen={async () => ({ schritte: [] })}
          katalogLesen={async () => ({ gelesen: true, schritte: kat })} verteilungLesen={lesenV} />
      </div>
    </main>
  </div>,
);
if (szene === "panel") {
  const d = document.createElement("div"); document.body.appendChild(d);
  createRoot(d).render(<Panel />);
}
