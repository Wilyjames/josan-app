// C4 (23.12.2026) : serveur coupé, StammdatenSchirm.jsx disait « Mitarbeiter (0) » et « 0 Wochen insgesamt ». Comme _a3-1223-stamm.js :
// chaque changement ramené à sa forme d'avant, exactement une fois, PUIS le reste est jugé octet pour octet. Fixture non régénérée.
export const C4_NULL_1223_STAMM_TEXT = [
  { neu: '<GeleseneZahl n={data.weeks.length} wochen={data.weeks}/>', alt: "{data.weeks.length}", anzahl: 1 },
  { neu: '${zahlOderStrich(sd.mitarbeiter.length,"app:stammdaten")}', alt: "${sd.mitarbeiter.length}", anzahl: 1 },
  // 24.12.2026 : ungelesene Konten sind nicht (0), ungelesene Dokumente nicht « Noch keine Nachweise »
  { neu: "      {/* 24.12.2026 : die Liste je Person kommt auch aus den Dokumenten ; sind sie nicht gelesen, steht kein « Noch keine Nachweise » */}\n      {vwFn.maDokumente===UNGELESENE_LISTE?(vwFn.laedt?<div className=\"hint\" role=\"status\" data-testid=\"stamm-nachweise-laedt\">{tt(\"Wird geladen …\")}</div>:<LeseFehlerHinweis fehler onErneut={vwFn.refresh}/>):", alt: "      ", anzahl: 1 },
  { neu: "setQualis={setQualis} toast={toast}/>}</Sec>", alt: "setQualis={setQualis} toast={toast}/></Sec>", anzahl: 1 },
  { neu: "title={!einladbare.length&&konten===null?(kontenFehler?tt(\"Konten nicht gelesen\"):tt(\"Wird geladen …\")):!einladbare.length?", alt: "title={!einladbare.length?", anzahl: 1 },
  { neu: "{!einladbare.length&&(konten===null||kontenFehler)?\"–\":einladbare.length})", alt: "{einladbare.length})", anzahl: 1 },
];
