// ============================================================
//  03.11.2026 · MA-PREMIUM — DER VERS DES TAGES FÜR DEN MITARBEITER.
//
//  Inhaber : « l application est dédiée au Seigneur Jésus-Christ » ; die
//  geistliche Note bleibt leise, klein und elegant, sie blockiert nie die
//  Arbeit. Dieses Modul ist REIN : keine Daten, kein Netz, kein Speicher —
//  eine kurze, kuratierte Liste (Lutherbibel 1912, gemeinfrei) und eine
//  Funktion, die zu einem Kalendertag immer denselben Vers gibt.
//
//  Die Dispo-Seite bekommt ihr eigenes Modul (src/modules/smart/tagesvers.js,
//  Zweig claude/design-haut) ; beide können später zusammengelegt werden.
//  Gleiche Form : { text, stelle }.
// ============================================================

/** Lutherbibel 1912 (gemeinfrei). Kurz, ermutigend, für den Arbeitstag. */
export const MA_VERSE = Object.freeze([
  { text: "Der HERR ist mein Hirte; mir wird nichts mangeln.", stelle: "Psalm 23,1" },
  { text: "Befiehl dem HERRN deine Wege und hoffe auf ihn; er wird's wohl machen.", stelle: "Psalm 37,5" },
  { text: "Gott ist unsre Zuversicht und Stärke, eine Hilfe in den großen Nöten, die uns getroffen haben.", stelle: "Psalm 46,2" },
  { text: "Denn er hat seinen Engeln befohlen über dir, daß sie dich behüten auf allen deinen Wegen.", stelle: "Psalm 91,11" },
  { text: "Der HERR behüte deinen Ausgang und Eingang von nun an bis in Ewigkeit!", stelle: "Psalm 121,8" },
  { text: "Meine Hilfe kommt vom HERRN, der Himmel und Erde gemacht hat.", stelle: "Psalm 121,2" },
  { text: "Dies ist der Tag, den der HERR macht; laßt uns freuen und fröhlich darin sein.", stelle: "Psalm 118,24" },
  { text: "Und der HERR, unser Gott, sei uns freundlich und fördere das Werk unsrer Hände bei uns.", stelle: "Psalm 90,17" },
  { text: "Wo der HERR nicht das Haus baut, so arbeiten umsonst, die daran bauen.", stelle: "Psalm 127,1" },
  { text: "Lobe den HERRN, meine Seele, und vergiß nicht, was er dir Gutes getan hat.", stelle: "Psalm 103,2" },
  { text: "Der HERR ist mein Licht und mein Heil; vor wem sollte ich mich fürchten?", stelle: "Psalm 27,1" },
  { text: "Ich will dich unterweisen und dir den Weg zeigen, den du wandeln sollst; ich will dich mit meinen Augen leiten.", stelle: "Psalm 32,8" },
  { text: "Wirf dein Anliegen auf den HERRN; der wird dich versorgen.", stelle: "Psalm 55,23" },
  { text: "Dein Wort ist meines Fußes Leuchte und ein Licht auf meinem Wege.", stelle: "Psalm 119,105" },
  { text: "Schmecket und sehet, wie freundlich der HERR ist. Wohl dem, der auf ihn traut!", stelle: "Psalm 34,9" },
  { text: "Der HERR ist nahe allen, die ihn anrufen, allen, die ihn mit Ernst anrufen.", stelle: "Psalm 145,18" },
  { text: "Ich liege und schlafe ganz mit Frieden; denn allein du, HERR, hilfst mir, daß ich sicher wohne.", stelle: "Psalm 4,9" },
  { text: "Befiehl dem HERRN deine Werke, so werden deine Anschläge fortgehen.", stelle: "Sprüche 16,3" },
  { text: "Verlaß dich auf den HERRN von ganzem Herzen, und verlaß dich nicht auf deinen Verstand.", stelle: "Sprüche 3,5" },
  { text: "Ein jegliches hat seine Zeit, und alles Vornehmen unter dem Himmel hat seine Stunde.", stelle: "Prediger 3,1" },
  { text: "Die auf den HERRN harren, kriegen neue Kraft, daß sie laufen und nicht matt werden, daß sie wandeln und nicht müde werden.", stelle: "Jesaja 40,31" },
  { text: "Fürchte dich nicht, ich bin mit dir; weiche nicht, denn ich bin dein Gott; ich stärke dich, ich helfe dir auch.", stelle: "Jesaja 41,10" },
  { text: "Fürchte dich nicht, denn ich habe dich erlöst; ich habe dich bei deinem Namen gerufen; du bist mein!", stelle: "Jesaja 43,1" },
  { text: "Sei getrost und freudig; denn der HERR, dein Gott, ist mit dir in allem, was du tun wirst.", stelle: "Josua 1,9" },
  { text: "Seine Barmherzigkeit hat noch kein Ende, sondern sie ist alle Morgen neu, und deine Treue ist groß.", stelle: "Klagelieder 3,22-23" },
  { text: "Es ist dir gesagt, Mensch, was gut ist: Gottes Wort halten und Liebe üben und demütig sein vor deinem Gott.", stelle: "Micha 6,8" },
  { text: "Kommet her zu mir alle, die ihr mühselig und beladen seid; ich will euch erquicken.", stelle: "Matthäus 11,28" },
  { text: "Und siehe, ich bin bei euch alle Tage bis an der Welt Ende.", stelle: "Matthäus 28,20" },
  { text: "Den Frieden lasse ich euch, meinen Frieden gebe ich euch.", stelle: "Johannes 14,27" },
  { text: "Ich bin das Licht der Welt. Wer mir nachfolgt, der wird nicht wandeln in der Finsternis.", stelle: "Johannes 8,12" },
  { text: "Ich bin der Weinstock, ihr seid die Reben. Wer in mir bleibt und ich in ihm, der bringt viel Frucht.", stelle: "Johannes 15,5" },
  { text: "Wir wissen aber, daß denen, die Gott lieben, alle Dinge zum Besten dienen.", stelle: "Römer 8,28" },
  { text: "Seid fröhlich in Hoffnung, geduldig in Trübsal, haltet an am Gebet.", stelle: "Römer 12,12" },
  { text: "Alle eure Dinge lasset in der Liebe geschehen!", stelle: "1. Korinther 16,14" },
  { text: "Einer trage des andern Last, so werdet ihr das Gesetz Christi erfüllen.", stelle: "Galater 6,2" },
  { text: "Freuet euch in dem HERRN allewege! Und abermals sage ich: Freuet euch!", stelle: "Philipper 4,4" },
  { text: "Ich vermag alles durch den, der mich mächtig macht, Christus.", stelle: "Philipper 4,13" },
  { text: "Alles, was ihr tut, das tut von Herzen als dem HERRN und nicht den Menschen.", stelle: "Kolosser 3,23" },
  { text: "Seid allezeit fröhlich, betet ohne Unterlaß, seid dankbar in allen Dingen.", stelle: "1. Thessalonicher 5,16-18" },
  { text: "Denn Gott hat uns nicht gegeben den Geist der Furcht, sondern der Kraft und der Liebe und der Zucht.", stelle: "2. Timotheus 1,7" },
  { text: "Ich will dich nicht verlassen noch versäumen.", stelle: "Hebräer 13,5" },
  { text: "Alle eure Sorge werfet auf ihn; denn er sorgt für euch.", stelle: "1. Petrus 5,7" },
]);

/** Kalendertag (Ortszeit) → ganze Tage seit 01.01.1970, unabhängig von der
 *  Uhrzeit und von der Sommerzeit (Date.UTC auf Jahr/Monat/Tag). */
function tagesNummer(d) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

/** Der Vers für einen Kalendertag : den ganzen Tag derselbe, am nächsten Tag
 *  der nächste, nach MA_VERSE.length Tagen beginnt die Liste von vorn.
 *  Ungültiges Datum → der Vers von heute.
 *  @param {Date|string|number} [datum] */
export function versFuerTag(datum = new Date()) {
  let d = datum instanceof Date ? datum : new Date(datum);
  if (Number.isNaN(d.getTime())) d = new Date();
  const n = tagesNummer(d);
  const i = ((n % MA_VERSE.length) + MA_VERSE.length) % MA_VERSE.length;
  return MA_VERSE[i];
}
