// ============================================================
//  M3.perf-stamm (11.11.2026) — LE TIROIR « VERBUNDEN » LIT SES LOHNABZÜGE LUI-MÊME.
//
//  Mesuré (boot-bank, CPU×4, RTT 250 ms) : Stammdaten lisait `state:fuelreq`
//  (`kv_tabellen_lesen`, via useLohnabzuege) à CHAQUE ouverture, pour Büro et GF,
//  alors que la seule consommatrice est le tiroir 🔗 d'un Mitarbeiter, fermé à
//  l'ouverture. Sa réponse re-rendait en plus tout l'écran (≈ 1 800–2 600 nœuds).
//
//  Ici le crochet vit DANS le tiroir : il ne part qu'à son ouverture. La règle
//  de l'appelant d'origine est gardée telle quelle : tant que la liste est en
//  lecture, `lohnabzuege` reste ABSENT du monde (jamais un zéro non lu).
// ============================================================
import { useMemo } from "react";
import { verbundenFuer } from "../../lib/smart/verbunden.js";
import VerbundenPanel from "../smart/components/VerbundenPanel.jsx";
import { useLohnabzuege } from "../kraftstoff/hooks.js";
import { weltMitAbzuegen } from "./verbundenWelt.js";
import { ZwillingKnopf } from "../zwillingMa/Einstieg.jsx";   // M3 08.12 : la fiche « Zwilling » du MA (zwilling:ma_erweitert_1208 ; AUS : null)

import VerbundenVolet from "../smart/components/VerbundenVolet.jsx"; import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";

// S4-VERBUNDEN 23.12 : sous josan:zwilling_eins_1223, le volet neuf (il ne lit pas les Lohnabzüge) ; AUS : celui d'hier.
export default function VerbundenTiroir(p) {
  return zwillingEinsAn() ? <><VerbundenVolet objekt={{ art: "person", name: p.name }} welt={p.welt} profil={p.profil} /><ZwillingKnopf maId={p.maId || ""} welt={p.welt} profil={p.profil} /></> : <TiroirVonGestern {...p} />;
}

function TiroirVonGestern({ name, welt, profil, maId = "" }) {
  const vb = useLohnabzuege({});
  const w = useMemo(() => weltMitAbzuegen(welt, vb), [welt, vb]);
  const ergebnis = useMemo(() => verbundenFuer({ art: "person", name }, w, { profil }), [name, w, profil]);
  return <><VerbundenPanel ergebnis={ergebnis} /><ZwillingKnopf maId={maId} welt={welt} profil={profil} /></>;
}
