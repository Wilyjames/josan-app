import { emLow } from "./format.js";

// ---------- Rollen & Zugriff Disposition (V10) ----------
export const ROLLEN_DEF={chefin:"",einsatzleiter:"",statistiker:"",kraftstoff:"",lohn:"",material:"",lnb:""};
export const DROLE_ORDER=["chefin","einsatzleiter","statistiker","lohn","kraftstoff","material","lnb"];
// P3 : « Fuhrpark & Kraftstoff » → « Kraftstoff » (le profil Fuhrpark v2 est séparé, §3.1)
export const DROLE_LABEL={master:"Administrator",chefin:"Geschäftsführung",einsatzleiter:"Einsatzleitung",statistiker:"Controlling",kraftstoff:"Kraftstoff",lohn:"Lohnbuchhaltung",material:"Materialwirtschaft",lnb:"LN-Management"};
export const DROLE_IC={master:"👑",chefin:"💼",einsatzleiter:"🧭",statistiker:"📊",lohn:"💶",kraftstoff:"⛽",material:"📦",lnb:"✅"};
export const DROLE_DESC={chefin:"voller Zugriff (wie Master)",einsatzleiter:"Cockpit · Planung · Bilanz · WhatsApp · Mitteilungen · Anträge (nur Urlaub/Krank/Tausch)",
  statistiker:"Statistik & Gewinn-Cockpit · Übersichten · Bilanz (Lesen)",kraftstoff:"Kraftstoff-Anfragen · Belege & Konten · Bericht · Wochenplan (nur Lesen, Spalte „mit Auto“)",
  lohn:"Lohnabrechnungen & Stundenlöhne",material:"nur Material je Woche",
  lnb:"Leistungsnachweise prüfen & verwalten"};
// Identité d'un accès Disposition (pour messagerie & Showroom) — clés par e-mail
export function dpAvatarId(email){return "d:"+emLow(email);}       // clé photo réutilisant le mécanisme foto:
export function dispoName(email,dispoProfiles,konten){
  const p=(dispoProfiles||{})[emLow(email)];
  if(p&&p.name)return p.name;
  const k=(konten||[]).find(x=>emLow(x.email)===emLow(email));
  return (k&&(DROLE_LABEL[k.drole]||k.email))||email||"—";}
export const DISPO_ALLOW={
 master:["cockpit","monat","finanzen","plan","quartal","bilanz","fuel","material","ln","wa","unbest","msgs","antr","lohn","lohnmonat","loehne","speicher","stamm","konto","showroom"],
 chefin:["cockpit","monat","finanzen","plan","quartal","bilanz","fuel","material","ln","wa","unbest","msgs","antr","lohn","lohnmonat","loehne","speicher","stamm","konto","showroom"],
 einsatzleiter:["cockpit","plan","quartal","bilanz","wa","unbest","msgs","antr","konto","showroom"],
 statistiker:["monat","quartal","bilanz","finanzen","konto","showroom"],
 // P3 : + "plan" en LECTURE SEULE (PlanEdit gèle toute mutation pour ce rôle,
 // sauf la colonne « mit Auto » — plan_spalten_rechte §3.2).
 kraftstoff:["fuel","plan","msgs","konto","showroom"],
 lohn:["lohnmonat","lohn","loehne","bilanz","monat","msgs","konto","showroom"],
 material:["material","msgs","konto","showroom"],
 lnb:["ln","speicher","msgs","konto","showroom"]};
export const BILANZ_SECS={
 master:["01","02","03","04","05","06","07","08","09"],
 chefin:["01","02","03","04","05","06","07","08","09"],
 statistiker:["01","02","03","04","05","06","07","08","09"],
 einsatzleiter:["01","02","03","05","06","07","08","09"],
 lohn:["01","02","03","05","09"]};
// ---------- Mitteilungs-Themen je Rolle (V10.1) ----------
export const TOPICS={allgemein:"Allgemein",problem:"Problem",lohn:"Lohn",kraftstoff:"Kraftstoff",material:"Material",ln:"LN"};
export const TOPIC_C={allgemein:"#31598A",problem:"#8B1E1E",lohn:"#8F7434",kraftstoff:"#B45A1B",material:"#5B3E7A",ln:"#2F6B33"};
export const ROLE_TOPICS={master:Object.keys(TOPICS),chefin:Object.keys(TOPICS),
 einsatzleiter:["allgemein","problem"],lohn:["lohn"],kraftstoff:["kraftstoff"],material:["material"],statistiker:[],lnb:["ln"]};
export const msgTopic=(m)=>(m&&m.topic)||"allgemein";
