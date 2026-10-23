// ============================================================
//  BUGS-947 · L01 — ECRIRE SUR LA VALEUR FRAICHE, PAS SUR CELLE DU RENDU.
//
//  LA FAMILLE DE DEFAUTS. Une quinzaine de gestes de cet ecran suivent le
//  meme patron :
//
//      const r = await frage({...});        // une boite s'ouvre
//      if(!r.ok) return;
//      setMsgs([...msgs, neu]);             // `msgs` : celui du RENDU
//
//  Entre l'ouverture de la boite et la reponse, il se passe des secondes :
//  le temps reel pose un message, un autre onglet repond, une deuxieme
//  sauvegarde arrive. `msgs` est la valeur CAPTUREE au rendu d'avant ; la
//  reecrire ENTIERE efface tout ce qui est arrive entre-temps.
//
//  POURQUOI PAS « setMsgs(p=>…) », QUE LE RAPPORT PROPOSE. Parce que dans
//  cette maison `setMsgs` n'est PAS le setter de React : c'est un
//  enveloppeur qui ecrit aussi dans le miroir —
//
//      const setMsgs=(v)=>{setMsgsS(v);spiegelSchreiben("state:msgs",v);};
//
//  Lui passer une fonction ferait ecrire LA FONCTION dans le magasin. Ce
//  serait un defaut bien pire que celui qu'on repare. La forme
//  fonctionnelle doit donc etre RESOLUE avant, sur la valeur fraiche.
//
//  OU EST LA VALEUR FRAICHE. Dans une boite (`useRef`) que l'ecran tient a
//  jour par un effet, a chaque commit : le chargement au demarrage, la
//  rafale du temps reel et la graine de demo passent par les setters bruts
//  et sont donc vus eux aussi. Et comme un geste peut en appeler deux dans
//  le meme tic, la resolution REPOSE sa valeur dans la boite tout de suite,
//  sans attendre le commit : deux appels de suite se chainent au lieu de
//  partir tous les deux de la meme base.
// ============================================================

/** Resout `v` — valeur ou fonction (ancien)=>nouveau — sur la valeur fraiche
 *  que `box.current[feld]` porte, puis la repose dans la boite et la rend.
 *  Une boite absente laisse passer la valeur telle quelle : l'enveloppeur se
 *  comporte alors exactement comme avant, et jamais plus mal.
 */
export function frischerWert(box,feld,v){
  const halter=box&&box.current;
  if(typeof v!=="function"){
    if(halter)halter[feld]=v;
    return v;
  }
  const neu=v(halter?halter[feld]:undefined);
  if(halter)halter[feld]=neu;
  return neu;
}
