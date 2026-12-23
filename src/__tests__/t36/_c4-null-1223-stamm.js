// C4 (23.12.2026) : serveur coupé, StammdatenSchirm.jsx disait « Mitarbeiter (0) » et « 0 Wochen insgesamt ». Comme _a3-1223-stamm.js :
// chaque changement ramené à sa forme d'avant, exactement une fois, PUIS le reste est jugé octet pour octet. Fixture non régénérée.
export const C4_NULL_1223_STAMM_TEXT = [
  { neu: '<GeleseneZahl n={data.weeks.length} wochen={data.weeks}/>', alt: "{data.weeks.length}", anzahl: 1 },
  { neu: '${zahlOderStrich(sd.mitarbeiter.length,"app:stammdaten")}', alt: "${sd.mitarbeiter.length}", anzahl: 1 },
];
