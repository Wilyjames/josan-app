// ============================================================
//  V2 · LISTE NOMMÉE DES COMPLÉMENTS PERMIS DE zwillingRegler/leitstand/Leitstand.jsx (arbitrage COORD 21:55, 18.12).
//  Leitstand.jsx est comparé à l'octet à sa base par les gardes lage-voll-1218 ⑤, terrain-1218 ⑤ et ecrans-echt-1218 ⑤.
//  Plusieurs lots le complètent (aucune ligne ajoutée) ; chaque entrée = le lot, la ligne, le texte EXACT ajouté (`neu`) et
//  ce qu'il remplace (`alt`). `leitstandOhneErgaenzungen` retire exactement ces textes, sur LEUR ligne seulement : un
//  complément absent de la liste reste, et la comparaison à l'octet tombe (contre-épreuve : leitstand-ergaenzungen-1218).
//  Un lot pas encore fusionné : son texte est absent, rien n'est retiré, la comparaison reste juste.
//  SELBST (VITESSE 3) : l.343 (<BeiSicht>…</BeiSicht> autour de la vue Planspiel) et l.346 (son import), ajoutés avec son PRÊT.
// ============================================================
export const LEITSTAND = "src/modules/zwillingRegler/leitstand/Leitstand.jsx";

export const LEITSTAND_ERGAENZUNGEN = Object.freeze([
  { lot: "REGLER-1224", zeile: 262, neu: 'selSoll.wochen >= 2 && selSoll.wochen < 8 ? `In den letzten ${selSoll.wochen} Wochen nie erreicht — Soll prüfen oder die Ursache beheben.` : ', alt: "" },   // c8516c6904d (24.12.2026) : la phrase dit le vrai nombre de semaines
  { lot: "REGLER-1224", zeile: 263, neu: '`${["", "", "Zwei", "Drei"][selSoll.gehaltenWochen] || "Vier"} Wochen gehalten — Vorschlag: enger stellen auf`', alt: '"Vier Wochen gehalten — Vorschlag: enger stellen auf"' },
  { lot: "REGLER-1224", zeile: 261, neu: '${selSoll.wochen >= 2 && selSoll.wochen < 4 ? ` (${tt("aus")} ${selSoll.wochen} ${tt("Wochen")})` : ""}', alt: "" },   // 07df0378a08 (24.12.2026) : « erreichbar » dit de combien de semaines il vient
  { lot: "K11-KETTE", zeile: 339, neu: ", zuerst: teil === \"oben\" });", alt: " });" },   // laden.js : la Kette entière dès que ses sources sont lues
  { lot: "S5-LAGE", zeile: 339, neu: " const zuerst = useZuerst(heute, drole, !!daten || teil !== \"oben\");", alt: "" },   // zuerst1223.js : ce qui est lu, d'abord
  { lot: "S5-LAGE", zeile: 350, neu: " import { useZuerst } from \"./zuerst1223.js\";", alt: "" },
  { lot: "S5-LAGE", zeile: 337, neu: ", teil = null } = {})", alt: " } = {})" },
  { lot: "S5-LAGE", zeile: 342, neu: " if (teil === \"oben\") return <Ansicht teil={teil} zuerst={zuerst} daten={daten} faelle={faelle} heute={heute} darf={darfR} neu={neu} onGehZu={kachelGehZu(onGehZu, { heute })} zeitraumStart={kachelRueckZeitraum() || undefined} />;   /* S5-LAGE 23.12 : en haut de la Lage, la Kette et ses tuiles ; « rest » : dans « Mehr zur Lage » ; null : l'écran entier */", alt: "" },
  { lot: "S5-LAGE", zeile: 343, neu: "{teil === \"rest\" && !leitstandPremiumAn() ? null : <Ansicht teil={teil} daten", alt: "<Ansicht daten" },
  { lot: "S5-LAGE", zeile: 343, neu: "|| undefined} />}{vuesAn()", alt: "|| undefined} />{vuesAn()" },
  { lot: "S5-LAGE", zeile: 339, neu: ", zuerst: teil === \"oben\" })", alt: " })" },   // 1d860963cfb : la Kette en haut lit ses propres sources d'abord
  { lot: "MZ-A", zeile: 343, neu: " onGehZu={kachelGehZu(onGehZu, { heute })} zeitraumStart={kachelRueckZeitraum() || undefined} />", alt: " onGehZu={onGehZu} />" },
  { lot: "MZ-A", zeile: 348, neu: ' import { kachelGehZu, kachelRueckZeitraum } from "../../v2/ansicht/warum/kachelWeg.js";', alt: "" },
  { lot: "QUELLEN-L4", zeile: 318, neu: "{bedingungenLibellDazu(bed)}{/* QUELLEN L4 (concept:v2_bedingungen_libell_1218 ; AUS : rien) */}", alt: "" },
  { lot: "QUELLEN-L4", zeile: 350, neu: ' import { bedingungenLibellDazu } from "../../v2/ansicht/bedingungen/BedingungenLibell.jsx";', alt: "" },
  { lot: "SELBST", zeile: 343, neu: "<BeiSicht>", alt: "" },   // VITESSE 3 (perf:start_schlank_1218) : la vue Planspiel montée à la vue
  { lot: "SELBST", zeile: 343, neu: "</BeiSicht>", alt: "" },
  { lot: "SELBST", zeile: 346, neu: 'import { BeiSicht } from "../../../lib/startSchlank.jsx";   /* VITESSE 3 (perf:start_schlank_1218 ; AUS : les enfants tels quels) */   ', alt: "" },
  { lot: "T4", zeile: 343, neu: " lage={lageErgebnis(daten, faelle, heute)}", alt: "" },   // T4 (QUELLEN, COORD) : la Lage V2 reçoit le RÉSULTAT de la semaine (leitstandPremium/lageErgebnis.js), plus de chaîne vers la paie
  { lot: "T4", zeile: 347, neu: ' import { lageErgebnis } from "../leitstandPremium/lageErgebnis.js";', alt: "" },
].map(Object.freeze));

/** Leitstand.jsx sans les compléments permis (ligne par ligne ; un texte ailleurs que sur sa ligne n'est PAS retiré). */
export function leitstandOhneErgaenzungen(s, liste = LEITSTAND_ERGAENZUNGEN) {
  const z = String(s).split("\n");
  for (const e of liste) {
    const i = e.zeile - 1;
    if (i < 0 || i >= z.length) continue;
    const n = z[i].split(e.neu).length - 1;
    if (n === 1) z[i] = z[i].replace(e.neu, e.alt);
  }
  return z.join("\n");
}
