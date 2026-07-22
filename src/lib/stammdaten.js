import { clean, slug } from "./format.js";

export const KUNDEN_STANDARD = ["InfraGo", "Fwd", "DB Bahnbau", "Spitzke", "Leonhard Weiss", "Sonstige"];

// Mitarbeiter-Grundliste vom 20.07.2026. Vorhandene persoenliche Einstellungen
// (PIN, Sprache, Qualifikationen usw.) bleiben erhalten; die hier gelieferten
// Adressen/Telefonnummern aktualisieren nur diese beiden Stammdatenfelder.
export const MITARBEITER_STANDARD = [
  ["Alain Pierre Nguemnang", "", "004917662415655"], ["Alex Nguefack", "", ""],
  ["Annie Begue", "", ""], ["Antoine Kamdem", "", "00491728457700"],
  ["Artem Zuentin", "", "00491629531051"], ["Azem Alija", "Saargemünder Str. 44, 66119 Saarbrücken", ""],
  ["Bertan Bogazkaya", "Jahnstraße 2, 67489 Kirrweiler", ""], ["Besjan Berisha", "", ""],
  ["Cemal Hüroglu", "", ""], ["Chris Tekoh", "", ""],
  ["Daniel Hebinger", "Alzeyer Straße 113, 67592 Flörsheim-Dalsheim", "00491603341804"],
  ["Diffo Eya´ane Lili Nidelle", "", ""], ["Dino Islamovic", "", ""],
  ["Edem Sleima", "Kaiserslautern", "004917641884989"],
  ["Emmanuele Waffo", "Darmstadt", "00491745636494"], ["Ephraim Okbai", "", "00491784350798"],
  ["Fahad Ahmad", "", ""], ["Flaubert Patio", "", "00491743067286"],
  ["Franck Nami", "Pfungstädter Str. 23, 64347 Griesheim", "004917684896664"],
  ["Garcia Lontsi", "", "004915231650885"], ["Gökhan Boybeyi", "", "00491724646264"],
  ["Hayreddin Öztürk", "Elbestr. 24, 64579 Raunheim", ""], ["Hazir Aliaj", "Theley", ""],
  ["Hiruy Mehari", "", ""], ["Honnore Nzoupet Kaptuemen", "", ""], ["Iljas Pirzada", "", ""],
  ["Ishaq Gran", "", ""], ["Jimmy Jervremovic", "", ""], ["Job Franck Njanwouo", "Mainz", ""],
  ["Jojo Marco Taguela Vougmo", "", ""], ["Juri Karavasileiadis Georgios", "", "004915210812598"],
  ["Khodr Khodr", "Hanau", "004917632246363"], ["Kolbasar Alparslan", "", ""],
  ["Lilzim Krasnici", "", "004915292609186"], ["Lulic", "", ""],
  ["Marc Aurel Tatchim Kamgne", "", "00491746667692"], ["Mehmet Bozkurt", "Darmstadt-Kranichstein", ""],
  ["Melih Müfettisoglu", "", ""], ["Mesut Akbas", "Heidelberger Str. 15, 63110 Rodgau", "004917642973138"],
  ["Mohamed El-Chafik", "", "00491622707705"], ["Mohamed Yusuf", "", "004915222542804"],
  ["Mustafa Al Baroodi", "", ""], ["Najim El Boutaibi", "", ""], ["Nazarius Ndong Njuhu", "", ""],
  ["Nietcho Callicles Merlo", "", "004917682094434"], ["Nour Mieri", "", ""], ["Reza Ansari", "Leinsweiler", ""],
  ["Roman Sayeedi", "", "004917632266282"], ["Saad Mohammed", "Lisztstraße 160, 67061 Ludwigshafen", ""],
  ["Salim Hamdaoui", "", ""], ["Sebastian Piatek", "", ""],
  ["Teddy Noumsi", "Langgasse 27, 64409 Messel", "004917670642524"], ["Thomas William Bassett", "", ""],
  ["Umut Vedat", "", ""], ["Wandji Nkami Marc", "", ""],
  ["Yannick Ngomo Fongang", "Griesheim", "004917679838644"], ["Yasar Yaman", "", "00491737295010"],
  ["Yasser Bervary", "Leinsweiler", ""], ["Yusuf Maslah", "Mainzer Landstraße 393, 60326 Frankfurt am Main", "00491621642358"],
  ["Yves Mendoza", "", ""], ["Bashar", "Seckenheimer Straße 89, 68165 Mannheim", ""],
  ["Darius Fonkou", "Frankfurt am Main", ""], ["Engin Muhacir", "Lichtenbergerstr. 14, Darmstadt", ""],
  ["Patherson Yonkeu", "Dieburg", ""],
].map(([name, start, tel]) => ({ id: slug(name), name, start, tel, pin: tel ? tel.slice(-4) : "0000" }));

const nameKey = (v) => clean(v).toLocaleLowerCase("de");

export function mitStandardStammdaten(sd = {}) {
  const vorhanden = new Map(((sd && sd.mitarbeiter) || []).map((m) => [nameKey(m.name), m]));
  const mitarbeiter = MITARBEITER_STANDARD.map((basis) => {
    const alt = vorhanden.get(nameKey(basis.name));
    vorhanden.delete(nameKey(basis.name));
    return alt ? { ...basis, ...alt, id: alt.id || basis.id,
      start: basis.start || alt.start || "", tel: basis.tel || alt.tel || "" } : basis;
  });
  mitarbeiter.push(...vorhanden.values());
  const kunden = [...new Set([...KUNDEN_STANDARD, ...((sd && sd.kunden) || [])].map(clean).filter(Boolean))];
  return { ...(sd || {}), kunden, mitarbeiter };
}
