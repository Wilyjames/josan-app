// ============================================================
//  11.11.2026 · M1.ba-01 — LE PATCH App.jsx des portes de Heute (Vidéo V-18, V-19), à poser par A (seul auteur d'App.jsx).
//  Les modules sont prêts sur m1/ba-01-ma-1111 : MaHeute transmet q.onTeamGruppe, MaHeuteTor prend q.onBrett,
//  Plan.jsx lit schichtZiel.abschnitt === "psa", Team ouvre { gruppe } / { brett } (teamStartUnter).
//  Il manque à l'hôte (heuteQuellen, App.jsx ~L19962) : ① transmettre `abschnitt` à setSchichtZiel ;
//  ② onTeamGruppe(gid) et onBrett() qui posent teamZiel (déjà passé à Team en startAbteilung) puis l'onglet chat.
//  Sans le patch, rien ne casse : les lignes gardent leur ancien chemin (Plan en haut de feuille, liste Team).
// ============================================================
export const APP_HEUTE_TUEREN = Object.freeze({
  alt: 'if(s.block!=null&&s.tag!=null)setSchichtZiel({block:s.block,tag:s.tag,t:Date.now()});},onProfil:',
  neu: 'if(s.block!=null&&s.tag!=null)setSchichtZiel({block:s.block,tag:s.tag,abschnitt:s.abschnitt||null,t:Date.now()});},onTeamFaden:(z)=>{setTeamZiel(z);setTab("chat");},onTeamGruppe:(gid)=>{setTeamZiel(gid?{gruppe:gid}:null);setTab("chat");},onBrett:()=>{setTeamZiel({brett:true});setTab("chat");},/* ba-01 V-18/V-19 : la section PSA, le groupe d Unterweisung, le Brett */onProfil:',   // onTeamFaden : A5 (23.12), posé au même endroit
});
/** Le texte d'App.jsx après le patch ; lève si l'ancre n'est pas UNE fois dans le fichier. */
export function appHeuteTuerenAnwenden(text) {
  const n = text.split(APP_HEUTE_TUEREN.alt).length - 1;
  if (n !== 1) throw new Error(`ancre trouvée ${n} fois`);
  return text.replace(APP_HEUTE_TUEREN.alt, APP_HEUTE_TUEREN.neu);
}
