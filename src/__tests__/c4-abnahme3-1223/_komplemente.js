// ============================================================
//  C4-ABNAHME-3 (23.12.2026, app_config en 503) — LA LISTE FERMÉE des lignes complétées par la porte des automates (lib/automatikTor.js).
//  Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois, sinon erreur ; toutes ou aucune. Lue par vorParcours
//  (c2-parcours-1222/_komplemente.js) : les gardes à l'octet des autres lots comparent le fichier SANS ces ajouts, elles restent entières.
// ============================================================
export const AUTOMATIK_KOMPLEMENTE = Object.freeze({
  "src/data/backendFlag.js": [
    [
      "Geantwortet = true; konfig",
      ""
    ],
    [
      "if (neu || konfigGeantwortet) automatikKarteGekommen(); ",
      ""
    ],
    [
      "\n// 23.12.2026 · C4-ABNAHME-3 (app_config en 503) — une clé non lue n'est pas une clé éteinte : tant que la première carte\n// est attendue, aucun automate n'écrit (lib/automatikTor.js) ; l'arrivée de la carte (konfigSetzen) les relance.\nimport { automatikTorLeserSetzen, automatikKarteGekommen } from \"../lib/automatikTor.js\"; automatikTorLeserSetzen(() => { ladeKonfig(); return konfigGeantwortet || !konfigAusstehend(); });\n/** « app_config a répondu », même sans ligne `read_from` : une réponse vide est une lecture (toutes les clés éteintes), une panne n'en est pas une. */\nlet konfigGeantwortet = false; export function konfigHatGeantwortet() { return konfigGeantwortet || !!konfig; }\n",
      "\n"
    ]
  ],
  "src/legacy/App.jsx": [
    // A5 lot 12 (01c36446730) a posé son guetteur DANS la même porte : il se défait d'abord ; une révision d'avant ne le porte pas (0 ou 1 fois)
    [
      "<ErledigtWaechter weeks={data.weeks} msgs={msgs} antraege={props.antraege}/>",
      ""
    ],
    [
      "font-size:9px;color:#76828F}@media print{html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{padding:0}@page{margin:13mm}.k{display:table;width:100%;break-inside:auto;overflow:visible}.kd,.kh{break-inside:avoid}.kh{display:table-header-group}.kh .kn{display:inline-block;padding:.6em .95em}.tm tr{break-inside:avoid}}",
      "font-size:9px;color:#76828F}@media print{body{padding:0}@page{margin:13mm}}"
    ],
    [
      "AutomatikTor, useAutomatikDarf } from \"../lib/automatikTor.js\"; import { ",
      ""
    ],
    [
      "  const automatik=useAutomatikDarf();const planFolg",
      "  const planFolg"
    ],
    [
      "if(!automatik)return undefined;   /* 23.12 · C4-ABNAHME-3 : tant que les réglages ne sont pas lus, le plan ne pose aucun document (lib/automatikTor.js) ; il repasse seul ensuite */",
      ""
    ],
    [
      "rAnstoss,automatik]);",
      "rAnstoss]);"
    ],
    [
      "    if(!automatik||ablaufGe",
      "    if(ablaufGe"
    ],
    [
      "ion,data,automatik]);",
      "ion,data]);"
    ],
    [
      "automatik=useAutomatikDarf();const vwSchale=useVerwaltung();",   // 23.12 (h97b) : en deux paires, un autre lot a posé son hook entre les deux
      "vwSchale=useVerwaltung();"
    ],
    [
      "useEffect(()=>{if(!automatik||!vwSchale.standardTypenSicherstellen||!pflegeErlaubt(drole))return;vwSchale.standardTypenSicherstellen().catch(()=>{});},[drole,automatik",
      "useEffect(()=>{if(!vwSchale.standardTypenSicherstellen||!pflegeErlaubt(drole))return;vwSchale.standardTypenSicherstellen().catch(()=>{});},[drole"
    ],
    [
      "automatik||!bilanzSichtbar||!Array.isArray(bilanzW.wochen)||!Array.isArray(bilanzFile))return;   // 23.12 · C4-ABNAHME-3 : réglages pas lus = pas de photo ; elle part dès que la carte arrive",
      "bilanzSichtbar||!Array.isArray(bilanzW.wochen)||!Array.isArray(bilanzFile))return;"
    ],
    [
      "le,drole,automatik]);",
      "le,drole]);"
    ],
    [
      "    if(!automatik||!Array.is",
      "    if(!Array.is"
    ],
    [
      "ierWoche,automatik]);",
      "ierWoche]);"
    ],
    [
      "AutomatikTor><MaterialWaechter weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter}/></AutomatikTor>{/* 23.12 · C4-ABNAHME-3 : les sentinelles attendent que les réglages soient lus (lib/automatikTor.js) */}",
      "MaterialWaechter weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter}/>"
    ],
    [
      "AutomatikTor><FuhrparkWaechter data={data}/></AutomatikTor",
      "FuhrparkWaechter data={data}/"
    ],
    [
      "AutomatikTor><KraftstoffWaechter aktiv={kraftstoffWaechterAktiv(drole)}/></AutomatikTor",
      "KraftstoffWaechter aktiv={kraftstoffWaechterAktiv(drole)}/"
    ],
    [
      "utomatikTor><AbwesenheitWaechter aktiv={abwesenheitWaechterAktiv(drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null,view)} antraege={props.antraege} mitarbeiter={data.stammdaten.mitarbeiter}/><UebertragVerfallWaechter mitarbeiter={data.stammdaten.mitarbeiter}/></AutomatikTor",
      "bwesenheitWaechter aktiv={abwesenheitWaechterAktiv(drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null,view)} antraege={props.antraege} mitarbeiter={data.stammdaten.mitarbeiter}/><UebertragVerfallWaechter mitarbeiter={data.stammdaten.mitarbeiter}/"
    ],
    [
      "AutomatikTor><UnterkunftWaechter aktiv={unterkunftWaechterAktiv(drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null)} weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter} baustellenAdr={(data.stammdaten && data.stammdaten.baustellenAdr) || null}/></AutomatikTor",
      "UnterkunftWaechter aktiv={unterkunftWaechterAktiv(drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null)} weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter} baustellenAdr={(data.stammdaten && data.stammdaten.baustellenAdr) || null}/"
    ],
    [
      "AutomatikTor><KoordinationWaechter/></AutomatikTor",
      "KoordinationWaechter/"
    ],
    [
      "  const automatik=useAutomatikDarf();useEffec",
      "  useEffec"
    ],
    [
      "if(!automatik)return;",
      ""
    ],
    [
      "nurLesen,automatik]);",
      "nurLesen]);"
    ]
  ],
  "src/modules/anschlaege/repository.js": [
    [
      " import { automatikDarf, automatikWarten } from \"../../lib/automatikTor.js\";",
      ""
    ],
    [
      "if (!automatikDarf()) return migrationNachDerKarte(); ",
      ""
    ],
    [
      "\n// 23.12.2026 · C4-ABNAHME-3 : réglages pas encore lus = la bascule attend la carte (lib/automatikTor.js), une seule attente\n// par page, puis repose la même question SILENCIEUSE du droit que le démarrage (App.jsx#bootVorab).\nlet migrationKarteWartet = false;\nfunction migrationNachDerKarte() {\n  if (!migrationKarteWartet) {\n    migrationKarteWartet = true;\n    automatikWarten().then(() => { migrationKarteWartet = false; return brettMigrationErlaubt(verlaufAkteur()) ? anschlaegeRepository.migriereVomLegacy() : null; })\n      .catch((e) => console.warn(\"[anschlaege] Migration nach der Karte\", e && e.message));\n  }\n  return { migriert: 0, wartet: true };\n}\n",
      "\n"
    ]
  ],
  "src/modules/autopilotRessourcen/RessourcenAutopilot.jsx": [
    [
      " import { useAutomatikDarf } from \"../../lib/automatikTor.js\";",
      ""
    ],
    [
      "automatik = useAutomatikDarf(); const ",
      ""
    ],
    [
      "automatik || !",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx": [
    [
      "useAutomatikDarf } from \"../../../lib/automatikTor.js\"; import { ",
      ""
    ],
    [
      "automatik = useAutomatikDarf(); const ",
      ""
    ],
    [
      " if (!automatik) return;   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx": [
    [
      "useAutomatikDarf } from \"../../../lib/automatikTor.js\"; import { ",
      ""
    ],
    [
      " const automatik = useAutomatikDarf();   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)",
      ""
    ],
    [
      "automatik || !",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/kraftstoff/components/VerbrauchWoche.jsx": [
    [
      "useAutomatikDarf } from \"../../../lib/automatikTor.js\"; import { ",
      ""
    ],
    [
      " const automatik = useAutomatikDarf();   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)",
      ""
    ],
    [
      " if (!automatik) return;",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/kraftstoff/geldAutopilotLauf1214.js": [
    [
      " import { useAutomatikDarf } from \"../../lib/automatikTor.js\";",
      ""
    ],
    [
      "automatik = useAutomatikDarf(); const ",
      ""
    ],
    [
      ": bereit && automatik",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/phasec/PhaseCSchirme.jsx": [
    [
      " import { useAutomatikDarf } from \"../../lib/automatikTor.js\";",
      ""
    ],
    [
      " const automatik = useAutomatikDarf();   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)",
      ""
    ],
    [
      "if (!automatik) return; ",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/projekte/components/KontrolleVorbereiten.jsx": [
    [
      "useAutomatikDarf } from \"../../../lib/automatikTor.js\"; import { ",
      ""
    ],
    [
      "const automatik = useAutomatikDarf(); ",
      ""
    ],
    [
      "if (!automatik) return; ",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/projektierung/components/SchichtProjektierung.jsx": [
    [
      " import { useAutomatikDarf } from \"../../../lib/automatikTor.js\";",
      ""
    ],
    [
      "const automatik = useAutomatikDarf(); ",
      ""
    ],
    [
      " || !automatik) return undefined;   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)",
      ") return undefined;"
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/statistik/components/StatistikBereich.jsx": [
    [
      "{ useAutomatikDarf } from \"../../../lib/automatikTor.js\"; import ",
      ""
    ],
    [
      "automatik = useAutomatikDarf(); const ",
      ""
    ],
    [
      "utomatik || !a",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/statistik/components/WirtschaftCockpit.jsx": [
    [
      "useAutomatikDarf } from \"../../../lib/automatikTor.js\"; import { ",
      ""
    ],
    [
      "const automatik = useAutomatikDarf();   // §P — (23.12 : pas avant que les réglages soient lus)",
      "// §P —"
    ],
    [
      " if (!automatik) return;",
      ""
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/unterkunft/components/UnterkunftUebersicht.jsx": [
    [
      "useAutomatikDarf } from \"../../../lib/automatikTor.js\"; import { ",
      ""
    ],
    [
      "const automatik = useAutomatikDarf(); useEffect(() => { if (!automatik) return;   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne part seul",
      "useEffect(() => {"
    ],
    [
      "automatik, ",
      ""
    ]
  ],
  "src/modules/verwaltung/components/VerwaltungBereich.jsx": [
    [
      "useAutomatikDarf } from \"../../../lib/automatikTor.js\"; import { ",
      ""
    ],
    [
      "const automatik = useAutomatikDarf();   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne se range seul (lib/automatikTor.js) —",
      "//"
    ],
    [
      "   if (!automatik || !vw.stand",
      "   if (!vw.stand"
    ],
    [
      "  }, [automatik]); // e",
      "  }, []); // e"
    ],
    [
      "automatik || !pflegeErlaubt(rolle)) return; vw.personalakteTrennen && vw.personalakteTrennen().then(montageMelden(toast, tt), () => {}); }, [automatik",
      "pflegeErlaubt(rolle)) return; vw.personalakteTrennen && vw.personalakteTrennen().then(montageMelden(toast, tt), () => {}); }, ["
    ],
    [
      "const automatik = useAutomatikDarf();   // 03.09.2026 — LE DÉCLENCHEUR D'ÉCHÉANCE AU CHARGEMENT DE LA VERWALTUNG (23.12 : pas avant que les réglages soient lus)",
      "// 03.09.2026 — LE DÉCLENCHEUR D'ÉCHÉANCE AU CHARGEMENT DE LA VERWALTUNG"
    ],
    [
      "    if (!automatik || vw.laedt",
      "    if (vw.laedt"
    ],
    [
      ", automatik",
      ""
    ]
  ],
  "src/modules/zwillingRegler/verhalten/useBandHandeln.js": [
    [
      " import { useAutomatikDarf } from \"../../../lib/automatikTor.js\";",
      ""
    ],
    [
      "utomatik = useAutomatikDarf(); const an = bandHandelnAn() && automatik",
      "n = bandHandelnAn()"
    ]
  ],
  "src/modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx": [
    [
      " import { useAutomatikDarf } from \"../../../lib/automatikTor.js\";",
      ""
    ],
    [
      "const automatik = useAutomatikDarf(); useEffect(() => { let weg = false; (async () => { if (automatik) { await wirkungLaden(); await vernetzungLauf(porten); await faelligeAusfuehren({}, porten); } const l = await porten.lesen({ p_status: OFFEN }); if (!weg) setListe(Array.isArray(l) ? l : { fehler: true }); })(); return () => { weg = true; }; }, [automatik",
      "useEffect(() => { let weg = false; (async () => { await wirkungLaden(); await vernetzungLauf(porten); await faelligeAusfuehren({}, porten); const l = await porten.lesen({ p_status: OFFEN }); if (!weg) setListe(Array.isArray(l) ? l : { fehler: true }); })(); return () => { weg = true; }; }, ["
    ]
  ]
});

/** A5 (23.12, clé glocke:erledigt_sieben_1223) : une sentinelle de plus derrière la même porte ; au plus une fois. */
const ERLEDIGT = "<ErledigtWaechter weeks={data.weeks} msgs={msgs} antraege={props.antraege}/></AutomatikTor>";
export function vorErledigt(pfad, quelle) {
  if (!/legacy\/App\.jsx$/.test(pfad)) return quelle;
  const n = quelle.split(ERLEDIGT).length - 1; if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : ErledigtWaechter trouvé ${n} fois`);
  return quelle.replace(ERLEDIGT, "</AutomatikTor>");
}
/** Le fichier sans la porte des automates ; hors de la liste, ou texte d'hier : inchangé ; incomplet ou doublé : lève. */
export function vorAutomatik(pfad, quelle) {
  const l = AUTOMATIK_KOMPLEMENTE[pfad]; if (!l) return quelle;
  quelle = vorErledigt(pfad, quelle);
  const n = l.map(([neu]) => quelle.split(neu).length - 1);
  if (n.every((x) => x === 0)) return quelle;
  let s = quelle;
  for (const [neu, alt] of l) {
    // deux ajouts d'autres lots, plus jeunes que la porte : absents d'une révision d'avant, ils ne retirent rien (la tête, elle, les porte : vérifié par les hôtes)
    if ((neu.startsWith("<ErledigtWaechter ") || neu.startsWith("font-size:9px;color:#76828F}@media print{")) && !s.includes(neu)) continue;
    if (s.split(neu).length !== 2) throw new Error(`NON PROUVÉ : ${pfad} : complément de la porte des automates trouvé ${s.split(neu).length - 1} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  return s;
}
/** App.jsx seulement : les formulations d'un commit intermédiaire de ce lot (83d8378b484, 3d8cdf88660) → celles d'aujourd'hui, mot pour mot.
 *  Pour les gardes qui jugent CHAQUE commit de l'histoire. Un texte sans la porte (avant le lot) reste inchangé. */
const APP_ZWISCHEN = [
  [
    "if(!automatik||nurLesen||!week||!week.tag||best.laedt)return;",
    "if(nurLesen||!week||!week.tag||best.laedt)return;if(!automatik)return;"
  ],
  [
    "    if(!bilanzSichtbar||!Array.isArray(bilanzW.wochen)||!Array.isArray(bilanzFile))return;",
    "    if(!automatik||!bilanzSichtbar||!Array.isArray(bilanzW.wochen)||!Array.isArray(bilanzFile))return;   // 23.12 · C4-ABNAHME-3 : réglages pas lus = pas de photo ; elle part dès que la carte arrive"
  ],
  [
    "  },[bilanzSichtbar,bilanzW,bilanzFile,drole]);",
    "  },[bilanzSichtbar,bilanzW,bilanzFile,drole,automatik]);"
  ]
];
export function automatikHeute(quelle) {
  if (!quelle.includes("useAutomatikDarf")) return quelle;
  return APP_ZWISCHEN.reduce((t, [damals, heute]) => (t.split(damals).length === 2 ? t.replace(damals, () => heute) : t), quelle);
}
