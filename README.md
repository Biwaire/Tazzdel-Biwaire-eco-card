# Tazzdel-Biwaire Eco Card

Le tableau de bord **Eco · Centrale énergétique** de **tazzdel**, en carte Lovelace pour Home Assistant (version 89 de tazzdel) : **trois vues** (Réacteur, Robots, Robots huile), le réacteur animé et vivant, les batteries dans leurs cuves, la voiture, la météo, les prévisions Solcast, le robot NOVA, l'historique et la semaine.

Création : **tazzdel** · Intégration en carte, corrections et ajout d'options : **Biwaire**. Projet communautaire non officiel.

![Aperçu](https://raw.githubusercontent.com/Biwaire/Tazzdel-Biwaire-eco-card/main/images/apercu.jpg)

![Tuile chauffage avec plusieurs zones](https://raw.githubusercontent.com/Biwaire/Tazzdel-Biwaire-eco-card/main/images/chauffage.jpg)

![Stockage](https://raw.githubusercontent.com/Biwaire/Tazzdel-Biwaire-eco-card/main/images/stockage.jpg)

![Vue Robots](https://raw.githubusercontent.com/Biwaire/Tazzdel-Biwaire-eco-card/main/images/robots.jpg)

## Installation

### Home Assistant 2026.11 et plus récent : Marketplace (recommandé)

Depuis la version 2026.11, HACS est intégré à Home Assistant sous le nom **Marketplace**. Si vous aviez déjà installé la carte avec HACS, elle a été reprise automatiquement : rien à refaire.

1. **Paramètres › Marketplace** (la première fois, acceptez l'avertissement).
2. Bouton **Ajouter depuis un lien** (*Add from link*) et collez `https://github.com/Biwaire/Tazzdel-Biwaire-eco-card`.
   Home Assistant demande d'associer un compte GitHub (un code à saisir sur github.com) : c'est obligatoire pour les dépôts ajoutés à la main, et en lecture seule.
3. Installez **Tazzdel-Biwaire Eco Card** : la ressource est ajoutée toute seule.
4. Rechargez la page du navigateur (Ctrl + F5 sur ordinateur).

Les mises à jour arrivent ensuite dans le Marketplace, comme pour les autres cartes.

### Avant 2026.11 : avec HACS

1. Ouvrez **HACS** dans Home Assistant.
2. Menu **⋮** (en haut à droite) › **Dépôts personnalisés**.
3. Collez `https://github.com/Biwaire/Tazzdel-Biwaire-eco-card`, choisissez le type **Tableau de bord** (*Dashboard*), puis **Ajouter**.
4. Cherchez **Tazzdel-Biwaire Eco Card**, ouvrez-la, puis **Télécharger**.
5. Rechargez la page du navigateur (Ctrl + F5 sur ordinateur).

### Installation manuelle

1. Téléchargez `dist/tazzdel-biwaire-eco-card.js` et copiez-le dans `/config/www/`.
2. **Paramètres › Tableaux de bord › ⋮ › Ressources › Ajouter** : URL `/local/tazzdel-biwaire-eco-card.js?v=1`, type **Module JavaScript**.
3. Rechargez la page. Après chaque mise à jour, passez à `?v=2`, `?v=3`…

> 💡 **Beaucoup d'options :** tout est réglable dans l'éditeur visuel, et ce qui ne vous intéresse pas peut être laissé vide ou désactivé (tuiles ECS et Chauffage, prises, cartes affichées via le menu ☰ → « Aucune »…).

## Utilisation

Ajoutez une carte, cherchez **« Tazzdel-Biwaire Eco Card »**. Tout se règle dans l'éditeur visuel.

```yaml
type: custom:tazzdel-biwaire-eco-card
brand: zendure        # zendure, izypower, isypower ou neutre
```

La carte est prévue en pleine largeur (vue « Panneau » ou section pleine largeur). Le bouton ⛶ en bas à droite la passe en plein écran.

## Les trois vues

Pour changer de vue : les **flèches ‹ › sur les côtés** (le nom de la vue est écrit dessous), ou le bouton **« Vues ▾ »** en bas à droite, qui ouvre la liste des trois vues :

- **Réacteur** : la salle du réacteur, les batteries dans leurs cuves, NOVA et la voiture ;
- **Robots** : chaque batterie est un robot dans sa cabine, avec la voiture ou la voiture volante ;
- **Robots huile** : la même salle, avec une voiture en métal liquide.

Les trois vues utilisent **les mêmes capteurs**, ceux de l'éditeur de la carte. Avec moins de 4 batteries, les cabines et les cuves en trop restent vides, sans étiquette.

Le menu ☰ de la centrale règle le reste : affichage, NOVA, batteries, appareils, alertes et son, statistiques et jeux, tarifs (heures creuses, Tempo). Ces réglages sont gardés sur chaque appareil.

## Marque

| `brand` | Ce qui est écrit |
|---|---|
| `zendure` (par défaut) | Batteries Zendure |
| `izypower` | Batteries Izypower |
| `isypower` | Batteries Isypower |
| `neutre` | le texte de `brand_text` (ou rien) |

## Détection automatique

Laissés vides, ces capteurs sont trouvés tout seuls :

- production solaire et réseau (W) ;
- météo (`weather.…`) et prévisions Solcast du jour et de demain ;
- batteries **Zendure** (`…_electric_level`, `…_output_pack_power`, `…_pack_input_power`, `…_hyper_tmp`) ;
- batteries **Izypower / Isypower** (`…_pile_average`, `…_ac_input_and_output`).

## Réglages

| Clé | Rubrique de l'éditeur | Contenu |
|---|---|---|
| `brand`, `brand_text` | Marque | voir ci-dessus |
| `entities` | Capteurs | `pv`, `grid`, `ev`, `ev_soc`, `ev_range`, `ev_lock` |
| `weather` | Météo | `weather.…` |
| `solcast` | Prévisions Solcast | `today`, `tomorrow` |
| `temperatures` | Températures | `outdoor`, `house`, `living` (salon), `bedroom` (chambre) |
| `batteries` | Batteries 1 à 4 | `name`, `level`, `power` (ou `power_in` + `power_out`), `temperature`, `capacity` (kWh), `invert` |
| `water_heater` | Chauffe-eau / ECS | `name`, `power`, `temperature`, `entities` |
| `heating` | Chauffage / PAC | `name`, `entity` (un ou plusieurs), `power`, `temperature`, `entities` |
| `solar_info` | Tuile Solaire | `month`, `year`, `total`, `savings`, `price`, `entities` |
| `grid_info` | Tuile Réseau | `day`, `hp`, `hc`, `cost`, `export`, `period`, `entities` |
| `tariffs` | Tarifs et heures creuses | `hp`, `hc` (€/kWh), `hc_start`, `hc_end` (heures), ou `hc_ranges` pour plusieurs plages |
| `plugs` | Prises et manettes | jusqu'à 4 `{ name, entity }` : manettes de la console et pilotage par NOVA |
| `pv_max`, `co2` | Affichage et options | puissance maxi des panneaux (W), CO₂ du réseau (kg/kWh) |
| `invert_grid`, `invert_bat` | Affichage et options | inverse le sens du réseau / de toutes les batteries |
| `fullscreen_button` | Affichage et options | bouton plein écran (oui par défaut) |

Moins de 4 batteries : les cuves en trop restent fermées, sans étiquette.

## Tuiles du bandeau : la petite flèche ▾

Chaque tuile du haut a une petite flèche ▾. Un appui ouvre un panneau d'infos :

- **Solaire** : en ce moment, produit aujourd'hui, % du maximum, prévisions, et si réglés le mois, l'année, le total et les économies. Bouton **Historique**.
- **Maison** : consommation, d'où vient l'énergie (solaire, batteries, réseau), chauffe-eau et voiture, autonomie. Bouton **Historique**.
- **Batteries** : niveau moyen, charge, décharge, et chaque batterie (niveau, puissance, température). Bouton **Stockage**.
- **Extérieur** : température, météo, maison, salon, chambre, ballon d'eau chaude.
- **Réseau** : achat ou vente, acheté et revendu aujourd'hui, coût, heures pleines / creuses en cours, et si réglés vos compteurs HP / HC. Bouton **Historique**.
- **Voiture** : batterie, autonomie, recharge, verrou.

Touchez une ligne pour ouvrir la fiche Home Assistant de l'entité.

## Tuile ECS (chauffe-eau)

Elle apparaît dès qu'une puissance ou une température est choisie. Elle affiche la puissance (orange quand il chauffe) et la température ; touchez-la pour vos autres entités (petite chauffe, grande chauffe, dernière désinfection…). La puissance du chauffe-eau est aussi comptée dans les flux de la centrale.

```yaml
water_heater:
  name: ECS
  power: sensor.chauffe_eau_puissance
  temperature: sensor.chauffe_eau_temperature
  entities:
    - switch.petite_chauffe
    - sensor.derniere_desinfection
```

## Tuile Chauffage / PAC (une ou plusieurs)

Avec une entité `climate.…`, le panneau permet d'allumer, d'éteindre, de régler la consigne (− / +), le mode, le préréglage et la ventilation. Avec un `switch.…` : allumer / éteindre.

**Plusieurs pompes à chaleur ou thermostats** : mettez-les tous dans `entity`. La tuile affiche la moyenne et le nombre de zones qui chauffent ; dans le panneau, une rangée de boutons permet de choisir la zone à régler.

```yaml
heating:
  name: Chauffage
  entity:
    - climate.pac_salon
    - climate.pac_chambres
  power: sensor.pac_puissance
  entities:
    - sensor.pac_temperature_exterieure
```

Avec l'ECS et le chauffage, le bandeau passe à 7 ou 8 tuiles et se resserre tout seul.

## Heures creuses en plusieurs plages

Dans « Tarifs et heures creuses », le champ **Plages d'heures creuses** accepte une ou plusieurs plages séparées par une virgule. Il remplace début / fin.

```yaml
tariffs:
  hp: 0.176
  hc: 0.1361
  hc_ranges: "01:30-07:30, 12:30-14:30"
```

Formats acceptés : `23:00-07:00`, `23h-7h`, `1h30-7h30`. La période en cours (HP ou HC) s'affiche sur la tuile Réseau et sert au calcul du coût.

## Cacher toutes les cartes

Bouton **☰ Une à une** (en haut à droite) → **Aucune** : les cartes (Énergie du jour, Météo, Batteries…) disparaissent, il ne reste que la scène et les tuiles du haut. **Une à une** ou **Tout** les remet. Le choix est gardé sur l'appareil.

## Bon à savoir

- Si la centrale rencontre une erreur, un petit bandeau rouge s'affiche en bas à gauche avec le message. Faites-en une capture pour la signaler (touchez-le pour le masquer).

- Les réglages faits dans la centrale elle-même (menu de NOVA, luminosité, options) sont gardés dans le navigateur : chaque appareil a les siens.
- La carte pèse environ 7 Mo (images des trois vues comprises) : le premier chargement peut prendre quelques secondes sur une tablette.
- Un changement de capteur, de batterie ou de tarif dans l'éditeur relance la centrale (une seconde environ). Les tuiles ECS, Chauffage, Solaire et Réseau se mettent à jour sans relance.

## Crédits

- Tableau de bord Eco, réacteur, NOVA, images et animations : **tazzdel**.
- Intégration en carte Home Assistant, éditeur visuel, marques, tuiles ECS et chauffage, panneaux d'infos : **Biwaire**.

## Licence

© 2026 **tazzdel** et **Biwaire** · [CC BY-NC-SA 4.0](LICENSE) (code, images et textes)

- ✅ **Utiliser, modifier et repartager** gratuitement.
- ✍️ **Citer tazzdel et Biwaire**, avec un lien vers ce dépôt, et **indiquer ce que vous avez modifié**.
- 🔁 Une version modifiée doit rester sous **la même licence** (CC BY-NC-SA 4.0).
- 🚫 **Pas de revente** ni d'usage commercial, sous aucune forme.
- Les marques (Zendure, Izypower / Isypower…) restent à leurs propriétaires. Projet communautaire non officiel, gratuit et sans but lucratif, fait sur notre temps libre.
- Aucune garantie : fourni tel quel, chacun l'utilise sous sa propre responsabilité.

## Assistance

Seule la **version officielle** de ce dépôt est suivie. Si vous avez modifié le code, vérifiez d'abord que le problème existe aussi avec la version officielle non modifiée avant de le signaler : les versions modifiées par d'autres ne sont pas prises en charge.

## Développement

- `tools/extract.py <page.html>` : découpe la page de tazzdel en `src/tazzdel/eco.js`, `eco.css` et `body.html`.
- `src/tazzdel-biwaire-eco-card.js` : la carte (Home Assistant, échelle, réglages, éditeur visuel).
- `src/ecotiles.js` : flèches ▾, panneaux d'infos, tuiles ECS et Chauffage.
- `src/extras.js` : petits compléments.
- `src/robots.js` : donne les capteurs de la carte aux vues Robots (page de tazzdel dans un iframe).
- `src/vuenav.js` : flèches sur les côtés et bouton « Vues » pour changer de vue.
- `node tools/build.mjs` : applique les retouches à la page et produit `dist/tazzdel-biwaire-eco-card.js`.

Publiez une release avec un tag du type `v2.0.0` pour que HACS propose la mise à jour.
