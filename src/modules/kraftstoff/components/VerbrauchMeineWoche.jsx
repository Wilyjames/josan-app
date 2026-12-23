// ============================================================
//  CLAUSE 419 ⑤ (07.10.2026) . LA LIGNE DU MITARBEITER, SUR SON PROFIL.
//  « chaque mitarbeiter doit avoir une estimation de sa consommation de la
//  semaine » (Proprietaire, CEO, clause 416). Sa semaine en cours : l estimation,
//  ce qui a ete decaisse pour ses Schichten, le reste, et le hors planning.
//  Meme lecture que le Leitstand (`useVerbrauchsWochen`), jamais une seconde.
// ============================================================
import { useMemo } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { heuteIso } from "../../../lib/dates.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { useVerbrauchsWochen, useKraftstoff } from "../hooks.js";
import { wochenTage, zeileDesMitarbeiters } from "../verbrauchSchaetzung.js"; import { heuteZuerst } from "../meineWocheReihenfolge.js";   // AUD-D11-410 (05.11.2026)
import { Quelle, Schaetzung, Rest, RestSchaetzung } from "./VerbrauchWoche.jsx"; import { MeineKraftstoffWochen } from "./KraftstoffDossier.jsx"; // M2.reste-non-fait : Wortlaut 523 ① (collé)

// ------------------------------------------------------------
//  BUGS-947 S149-6 — L ORDRE DE LA RECHERCHE. La boucle lisait les semaines
//  dans l ordre de `plan:index`, c est-a-dire la plus ancienne d abord : le
//  temps de chargement grandissait avec l anciennete du plan, et la semaine
//  cherchee — celle d AUJOURD HUI — est toujours parmi les dernieres. Les
//  etiquettes se trient donc de la plus recente a la plus ancienne. Ce qui ne
//  se lit pas (`KW41-2026`) garde sa place, a la fin : on ne devine pas.
// ------------------------------------------------------------
function nachKw(tags) {
  const lies = (t) => {
    const m = /^KW(\d{1,2})-(\d{4})$/.exec(String(t || ""));
    return m ? { jahr: +m[2], kw: +m[1] } : null;
  };
  return [...(tags || [])].map((t, i) => ({ t, i, k: lies(t) }))
    .sort((a, b) => {
      if (a.k && b.k) return (b.k.jahr - a.k.jahr) || (b.k.kw - a.k.kw) || (a.i - b.i);
      if (a.k) return -1;
      if (b.k) return 1;
      return a.i - b.i;
    })
    .map((x) => x.t);
}

//  B3 (08.11.2026) : la LECTURE de « Meine Woche » descend dans ce hook, partagé par
//  ce composant ET par TankMa (maquette v22) — une seule lecture, un seul calcul.
// eslint-disable-next-line react-refresh/only-export-components -- hook partagé (B3) ; les bancs S149 lisent ce fichier tel quel
export function useMeineWoche({ me, name, sd = null }) {
  const maId = (me && me.id) || "";
  // BUGS-947 S149-5 / S149-8 : la clef ne portait pas de date. Un onglet
  // laisse ouvert par-dessus un changement de semaine gardait la semaine
  // d avant jusqu a ce qu un focus ou un remontage la rafraichisse — et
  // l homme lisait la consommation de la semaine passee comme si c etait la
  // sienne. Le jour entre dans la clef : la semaine change, la lecture change.
  const heute = heuteIso();
  const weeksQ = useQuery({
    queryKey: ["kraftstoff", "meine-woche", heute],
    queryFn: async () => {
      const tags = nachKw((await planungRepository.listWeeks()) || []); let versucht = 0, gelesenZahl = 0;
      for (const tag of heuteZuerst(tags, heute)) {   // AUD-D11-410 (05.11.2026) : la semaine d'aujourd'hui d'abord (meineWocheReihenfolge.js)
        // BUGS-947 S149-6 (second volet) : une seule semaine illisible
        // (droit, reseau, sidecar casse) rejetait TOUTE la requete, et
        // l ecran disait « Keine Woche im Plan. » — un mensonge. Une
        // semaine qu on ne peut pas lire est sautee, pas fatale.
        let gelesen; versucht += 1;
        try { gelesen = await planungRepository.readWeek(tag, { basis: false }); }
        catch (e) { console.warn("[kraftstoff] Woche nicht lesbar: " + tag, e); continue; }
        gelesenZahl += 1; if (gelesen && wochenTage(gelesen).includes(heute)) return gelesen;
      }
      if (versucht > gelesenZahl && keinFalschesGruenAn()) throw new Error("Woche nicht lesbar"); return null;   // fix:kein_falsches_gruen_1219 : une semaine sautée, l'absence n'est pas prouvée
    },
  });
  const kraftstoff = useKraftstoff(me);
  const mitarbeiter = useMemo(() => [{ id: maId, name: name || (me && me.name) || "", start: (me && me.start) || "" }],
    [maId, name, me]);
  const liste = useMemo(() => (weeksQ.data ? [weeksQ.data] : []), [weeksQ.data]);
  // Le prix du litre est celui de la maison (Stammdaten), le meme que le Leitstand.
  const preisEurL = +((sd && sd.preis) || 0) || null;
  const { wochen, laedt, fehler } = useVerbrauchsWochen({ weeks: liste, mitarbeiter, preisEurL,
    anfragen: kraftstoff.laedt ? null : kraftstoff.anfragen, enabled: !!weeksQ.data && !kraftstoff.laedt });
  const w = wochen && wochen[0];
  const z = w ? zeileDesMitarbeiters(w, { maId, name }) : null;
  return { weeksQ, wochen, laedt, fehler, w, z };
}

export default function VerbrauchMeineWoche({ me, name, sd = null }) {
  const { weeksQ, laedt, fehler, w, z } = useMeineWoche({ me, name, sd });
  if (weeksQ.isLoading) return null;
  return (<>
    <section className="sec kfv kfv-mein" data-anker="kraftstoff.meine-woche">
      <div className="sec-h"><span className="sec-n">{secIkone("⛽")}</span>
        <span className="sec-t">{tt("MEINE WOCHE — KRAFTSTOFF")}</span></div>
      <div className="sec-b">
        {/* BUGS-947 S149-7 : `weeksQ.isError` n etait jamais regarde, et
            `fehler` non plus. Les donnees manquaient, donc l ecran disait
            « Keine Woche im Plan. » — il affirmait une ABSENCE la ou il y
            avait un REFUS. Ce qui n a pas pu etre lu se dit, et se dit en
            premier : l homme sait alors qu il doit reessayer, pas qu il n a
            rien roule cette semaine. */}
        {(weeksQ.isError || fehler) && <div className="kfv-leer">{tt("Dieser Bereich konnte nicht geladen werden.")}</div>}
        {!weeksQ.isError && !fehler && !weeksQ.data && <div className="kfv-leer">{tt(leerSatz("Keine Woche im Plan.", QUELLE.kraftstoff))}</div>}
        {!weeksQ.isError && !fehler && weeksQ.data && laedt && <div className="kfv-leer">{tt("Wird geladen …")}</div>}
        {w && !z && <div className="kfv-leer">{tt(leerSatz("Diese Woche keine Fahrt mit Auto im Plan.", QUELLE.kraftstoff))}</div>}
        {z && (
          <div data-anker="kfv-mein-zahlen" className="kfv-mein-zahlen">
            <div className="kfv-mein-z"><span>{tt("Schätzung")}</span><Schaetzung s={z.schaetzung} /><Quelle v={z.verbrauch} /></div>
            <div className="kfv-mein-z"><span>{tt("Ausgezahlt (Schicht)")}</span><b className="tnum">{euro(z.ausgezahlt)}</b></div>
            <div className="kfv-mein-z"><span>{tt("Ausgezahlt (ohne Auto)")}</span><b className="tnum">{euro(z.ohneAuto || 0)}</b></div>
            <div className="kfv-mein-z"><span>{tt("Schätzung − Ausgezahlt")}</span><RestSchaetzung z={z} /></div>
            <div className="kfv-mein-z"><span>{tt("Rest")}</span><Rest z={z} /></div>
            <div className="kfv-mein-z"><span>{tt("Außerhalb des Plans")}</span><b className="tnum">{euro(z.ausserhalb.summe)}</b></div>
          </div>
        )}
      </div>
    </section>{/* M2.reste-non-fait : Wortlaut 523 ① — SES semaines archivées, AUS kraftstoff:wochen_archiv */}<MeineKraftstoffWochen me={me} name={name} />
  </>);
}
