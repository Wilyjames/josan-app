// ============================================================
//  BUGS-947 · L01 · S021-4 et S022-5 — LE MOT DE PASSE TEMPORAIRE
//  VENAIT DE Math.random().
//
//  `"J"+Math.random().toString(36).slice(2,8)+Math.floor(10+Math.random()*89)`
//  donne au mieux six caracteres base36 et deux chiffres, soit environ
//  37 bits — et surtout, `Math.random()` n'est PAS cryptographique : son
//  etat se reconstitue depuis quelques tirages. Deux defauts de plus,
//  moins visibles : `slice(2,8)` rend PARFOIS moins de six caracteres
//  (quand le tirage tombe sur une fraction courte), et deux appels dans
//  la meme milliseconde peuvent donner le meme mot.
//
//  Le mot de passe est temporaire et montre a l'administrateur — ce n'est
//  donc pas une fuite. Mais c'est un secret, et un secret se tire d'une
//  source de hasard, pas d'un generateur de nombres pseudo-aleatoires.
// ============================================================

const ALPHABET="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

/** Un mot de passe temporaire de `n` caracteres (12 par defaut), tire de
 *  crypto.getRandomValues. L'alphabet ecarte O/0/I/l/1, qu'on se dicte mal
 *  au telephone — et c'est bien ainsi que ce mot circule.
 *  Sans `crypto` (contexte non securise), on retombe sur Math.random mais
 *  avec la LONGUEUR garantie : jamais pire qu'avant, souvent mieux.
 */
export function tempPasswort(n=12){
  const laenge=Math.max(8,Number(n)||12);
  const aus=[];
  const c=(typeof globalThis!=="undefined"&&globalThis.crypto)||null;
  if(c&&typeof c.getRandomValues==="function"){
    // Le rejet d'echantillon : sans lui, les premieres lettres de
    // l'alphabet sortiraient un peu plus souvent que les dernieres.
    const limite=256-(256%ALPHABET.length);
    const tampon=new Uint8Array(laenge*2);
    while(aus.length<laenge){
      c.getRandomValues(tampon);
      for(const o of tampon){
        if(o>=limite)continue;
        aus.push(ALPHABET[o%ALPHABET.length]);
        if(aus.length===laenge)break;
      }
    }
  }else{
    for(let i=0;i<laenge;i++)aus.push(ALPHABET[Math.floor(Math.random()*ALPHABET.length)]);
  }
  return "J"+aus.join("");
}
