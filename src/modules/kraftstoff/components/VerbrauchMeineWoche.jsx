// ============================================================
//  CLAUSE 419 ⑤ (07.10.2026) . LA LIGNE DU MITARBEITER, SUR SON PROFIL.
//  « chaque mitarbeiter doit avoir une estimation de sa consommation de la
//  semaine » (Wilfrid, CEO, clause 416). Sa semaine en cours : l estimation,
//  ce qui a ete decaisse pour ses Schichten, le reste, et le hors planning.
//  Meme lecture que le Leitstand (`useVerbrauchsWochen`), jamais une seconde.
// ============================================================
import { useMemo } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { heuteIso, montagVonWeekTag } from "../../../lib/dates.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { useVerbrauchsWochen, useKraftstoff } from "../hooks.js";
import { wochenTage, zeileDesMitarbeiters } from "../verbrauchSchaetzung.js";
import { Quelle, Schaetzung, Rest } from "./VerbrauchWoche.jsx";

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

export default function VerbrauchMeineWoche({ me, name, sd = null }) {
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
      const tags = nachKw((await planungRepository.listWeeks()) || []);
      for (const tag of heuteZuerst(tags, heute)) {   // AUD-D11-410 (05.11.2026) : la semaine d'aujourd'hui d'abord (fin du fichier)
        // BUGS-947 S149-6 (second volet) : une seule semaine illisible
        // (droit, reseau, sidecar casse) rejetait TOUTE la requete, et
        // l ecran disait « Keine Woche im Plan. » — un mensonge. Une
        // semaine qu on ne peut pas lire est sautee, pas fatale.
        let gelesen;
        try { gelesen = await planungRepository.readWeek(tag, { basis: false }); }
        catch (e) { console.warn("[kraftstoff] Woche nicht lesbar: " + tag, e); continue; }
        if (gelesen && wochenTage(gelesen).includes(heute)) return gelesen;
      }
      return null;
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
  if (weeksQ.isLoading) return null;
  const w = wochen && wochen[0];
  const z = w ? zeileDesMitarbeiters(w, { maId, name }) : null;
  return (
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
        {!weeksQ.isError && !fehler && !weeksQ.data && <div className="kfv-leer">{tt("Keine Woche im Plan.")}</div>}
        {!weeksQ.isError && !fehler && weeksQ.data && laedt && <div className="kfv-leer">{tt("Wird geladen …")}</div>}
        {w && !z && <div className="kfv-leer">{tt("Diese Woche keine Fahrt mit Auto im Plan.")}</div>}
        {z && (
          <div className="kfv-mein-zahlen">
            <div className="kfv-mein-z"><span>{tt("Schätzung")}</span><Schaetzung s={z.schaetzung} /><Quelle v={z.verbrauch} /></div>
            <div className="kfv-mein-z"><span>{tt("Ausgezahlt (Schicht)")}</span><b className="tnum">{euro(z.ausgezahlt)}</b></div>
            <div className="kfv-mein-z"><span>{tt("Ausgezahlt (ohne Auto)")}</span><b className="tnum">{euro(z.ohneAuto || 0)}</b></div>
            <div className="kfv-mein-z"><span>{tt("Rest")}</span><Rest z={z} /></div>
            <div className="kfv-mein-z"><span>{tt("Außerhalb des Plans")}</span><b className="tnum">{euro(z.ausserhalb.summe)}</b></div>
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================
//  05.11.2026 · Business-Audit, lot E2 — AUD-D11-410 (côté Verbrauch).
//  Mesuré (g3b, staging) : plan_woche_lesen ×13 à l'ouverture de « Meine
//  Woche ». `nachKw` ne lit que les étiquettes « KW41-2026 » ; les semaines
//  de la maison s'appellent « 02.11-08.11.26 » (weekTagFor) : elles restaient
//  donc toutes dans l'ordre de plan:index — la plus ANCIENNE d'abord — et la
//  boucle lisait une à une les treize semaines avant d'arriver à celle du
//  jour. Ici, AVANT la boucle : la semaine dont le lundi porte aujourd'hui
//  passe en tête, puis les semaines datées de la plus récente à la plus
//  ancienne ; le reste garde l'ordre de `nachKw` (inchangé). La boucle et sa
//  règle (première semaine qui contient aujourd'hui) ne changent pas : une
//  seule lecture quand la semaine existe. Banc :
//  src/__tests__/audit-e2/aud-d11-410-meine-woche-eine-lesung.test.jsx
// ============================================================
export function heuteZuerst(tags, heute) {
  const liste = Array.isArray(tags) ? tags : [];
  const montagIso = (t) => {
    const d = montagVonWeekTag(t);
    return d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "";
  };
  const plus6 = (iso) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + 6); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const datiert = [], rest = [];
  for (const t of liste) { const m = montagIso(t); if (m) datiert.push({ t, m }); else rest.push(t); }
  const enthaelt = (x) => !!heute && x.m <= heute && heute <= plus6(x.m);
  datiert.sort((a, b) => (enthaelt(b) - enthaelt(a)) || (a.m < b.m ? 1 : a.m > b.m ? -1 : 0));
  return [...datiert.map((x) => x.t), ...rest];
}
