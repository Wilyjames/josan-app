// B1-r5 · le bandeau « Benachrichtigungen aus » seul (TeamChats, pushAus) pour la preuve des zones de touche (tap-team.cjs, zone-push-*).
// Le conteneur TeamMaB1 ne passe pas pushAus : sans cette vue, rien ne prouverait les 44 px du bouton ni de la croix.
import TeamChats from "../TeamChats.jsx";
export default function V() { return <TeamChats zeilen={[]} pushAus /> ; }
