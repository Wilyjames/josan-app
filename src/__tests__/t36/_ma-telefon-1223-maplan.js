// MA-TELEFON 23.12 — « gemeldet » nur, wenn es raus ist ; sonst « liegt auf deinem Telefon » (wortOderWartet).
export const MA_TELEFON_MAPLAN_TEXT = [
  { neu: `toast(tt(wortOderWartet("Korrektur an die Lohnabteilung gemeldet — deine Ist-Zeit bleibt unverändert, bis sie entscheidet.","state:notifv2")));`,
    alt: `toast(tt("Korrektur an die Lohnabteilung gemeldet — deine Ist-Zeit bleibt unverändert, bis sie entscheidet."));`, anzahl: 1 },
  // un LN encore dans la file n'est pas « hochgeladen ✓ »
  { neu: `<WartetAufNetz schluessel="state:ln" id={lnKey(week.tag,e.block,d)} klasse="">{tt("hochgeladen ✓")}</WartetAufNetz>`, alt: `{tt("hochgeladen ✓")}`, anzahl: 1 },
];
