/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  HOTFIX-FUHRPARK-KW (11.11.2026, « Hotfix corrige ») · scène du banc.
//  L'écran Fuhrpark › Auto ↔ Mitarbeiter (FahrzeugBedarf) dans la coque du bureau, feuilles
//  RÉELLES (styles.js, donc la refonte), mode démo (aucun réseau) :
//   ① la carte de synthèse « Fahrzeugbedarf aus dem Wochenplan » — KW 46 à douze besoins dont
//      deux couverts (« 2/12 gedeckt · 10 offen », le texte de la capture) et KW 47 vide
//      (« 0/0 gedeckt ») : les deux cases .kf-lt-b côte à côte de la photo ;
//   ② l'onglet « Wochenrückblick », cinq tuiles dont « 5.850,00 € » de Kfz-Kosten ;
//   ③ les deux montants du Leitstand Kraftstoff (.rf-kraft), même brique .kf-lt-b, pour que la
//      règle commune soit mesurée là aussi.
//  DONNÉES ERFUNDEN : « Muster N », plaques inventées — aucune personne réelle, aucun montant réel.
// ============================================================
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { euro } from "../../../lib/format.js";
import FahrzeugBedarf from "../../../modules/fuhrpark/components/FahrzeugBedarf.jsx";

setDemo(true);   // KEIN Netz

const MO = "2026-11-09";                 // KW 46
const HEUTE = new Date("2026-11-11T10:00:00Z");
const ANZAHL = 12;                       // douze besoins dans la semaine…
const GEDECKT = 2;                       // … dont deux couverts : « 2/12 gedeckt · 10 offen »

const MA = Array.from({ length: ANZAHL }, (_, i) => ({ id: `ma-${i + 1}`, name: `Muster ${i + 1}` }));
const zelle = (m) => ({ gemeldet: m.name, maId: m.id, auto: "x" });
const WOCHE = { tag: "KW46-2026", monday: MO,
  blocks: [{ titles: ["BS-Nordwest", "", "", "", "", "", ""], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}],
    pers: MA.map((m) => ({ perDay: [zelle(m), {}, {}, {}, {}, {}, {}] })) }] };

// Deux véhicules affectés (les deux besoins couverts), un troisième libre pour la tuile « Freie Fahrzeuge ».
const FAHRZEUGE = [
  { id: "f1", kennzeichen: "B-JO 1001", sitze: 5, tuevBis: "2027-06-01", status: "verfuegbar" },
  { id: "f2", kennzeichen: "B-JO 1002", sitze: 5, tuevBis: "2027-06-01", status: "verfuegbar" },
  { id: "f3", kennzeichen: "B-JO 1003", sitze: 9, tuevBis: "2027-06-01", status: "verfuegbar" },
];
const FP = { geladen: true, fahrzeuge: FAHRZEUGE,
  zuordnungen: Array.from({ length: GEDECKT }, (_, i) => ({ id: `z${i + 1}`, fahrzeugId: `f${i + 1}`, mitarbeiterId: `ma-${i + 1}`, von: "2026-11-01", bis: null })),
  fuehrerscheine: Object.fromEntries(MA.map((m, i) => [m.id, { nummer: `B-${1000 + i}`, gueltigBis: "2031-01-01" }])),
  // le cas nommé par la règle de fuhrpark.js : « 5.850,00 € » dans une tuile du Wochenrückblick
  kfzKosten: [{ id: "k1", fahrzeugId: "f1", datum: "2026-11-10", betrag: 5850 }],
  zuordnenPeriode: async () => ({}) };

// Aucune résolution d'adresse (pas de réseau, rendu stable) : la cellule Baustelle garde son libellé.
const AUFLOESEN = (o) => ({ quelle: "basis", adresse: "", lien: "", grund: "", baustelle: o.baustelle });

/** Les deux montants du Leitstand Kraftstoff (LeitstandAnfragen.jsx:409-421), mêmes classes,
 *  sous la portée `.rf-kraft` de l'écran : la règle commune doit y valoir aussi. */
function KraftstoffMontaege() {
  return (
    <div className="kf-lt rf-kraft" data-anker="banc-kraft">
      <section className="sec"><div className="sec-h"><span className="sec-t">Leitstand · Anfrage</span></div>
        <div className="sec-b">
          <div className="kf-lt-betraege">
            <div className="kf-lt-b"><span className="kf-k">Vorschlag</span><b>{euro(1234.56)}</b></div>
            <div className="kf-lt-b frei"><span className="kf-k">Freigegeben</span><b>{euro(98765.43)}</b></div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Buehne() {
  useEffect(() => { document.documentElement.setAttribute("data-fertig", "1"); }, []);
  // Le Wochenrückblick lit le Leitstand par react-query (useLeitstand) : le fournisseur de l'app, comme en vrai.
  return (
    <QueryClientProvider client={queryClient}>
      <div className="app-bg"><div className="shell">
        {/* la coque est une grille « barre latérale | contenu » (.shell) : sans une première colonne, le
            contenu se rendrait DANS la largeur de la barre et le bureau serait mesuré trop étroit. Une case
            vide, sans la classe .side : elle tient la colonne sans rien peindre ni rien intercepter. */}
        <div aria-hidden="true" />
        <main className="main">
          <header className="mainbar no-print"><div className="mainbar-t">Fuhrpark · Auto ↔ Mitarbeiter</div></header>
          <div className="content">
            <FahrzeugBedarf fp={FP} data={{ weeks: [WOCHE] }} mitarbeiter={MA} heute={HEUTE} aufloesen={AUFLOESEN} />
            <KraftstoffMontaege />
          </div>
        </main>
      </div></div>
    </QueryClientProvider>);
}

const s = document.createElement("style");
s.textContent = css;
document.head.prepend(s);
createRoot(document.getElementById("root")).render(<Buehne />);
