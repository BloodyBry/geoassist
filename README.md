# GeoAssist

**Gestion d’interventions de maintenance géolocalisées.**

GeoAssist permet aux clients de signaler une panne sur leurs sites et aux
techniciens de trouver les interventions proches, de les prendre en charge
et de suivre leur résolution.

L’application centralise les sites, les demandes, les notes de suivi et
l’historique des interventions.

## Fonctionnalités

### Espace client

- Créer des sites et sélectionner leur position sur une carte.
- Consulter et modifier ses sites.
- Signaler une panne sur un site.
- Filtrer ses interventions par statut et secteur.
- Consulter le détail et l’historique d’une intervention.
- Échanger des observations avec le technicien grâce aux notes.
- Consulter les statistiques par secteur et période.

### Espace technicien

- Enregistrer sa position par géolocalisation ou sélection sur carte.
- Gérer sa disponibilité.
- Rechercher les interventions dans un rayon de 0,1 à 50 km.
- Consulter jusqu’à cinq résultats, triés par distance.
- Prendre une intervention en charge.
- Consulter, démarrer et terminer ses missions.
- Ajouter des notes de suivi.

## Technologies

| Couche | Technologies |
|---|---|
| Interface | React, Vite, React Router, Tailwind CSS |
| Cartographie | Leaflet, React Leaflet, OpenStreetMap |
| API | Node.js, Express |
| Données | MongoDB, Mongoose |
| Authentification | JWT, bcrypt |
| Validation | Joi |
| Tests unitaires | Node.js Test Runner |
| Environnement local | Docker Compose pour MongoDB |

## Démarrage local

### Prérequis

- Node.js 24 et npm.
- Docker Desktop démarré avec Docker Compose.
- Git.

Les commandes suivantes s’exécutent depuis la racine du dépôt.
Sous Windows, utiliser Git Bash pour les commandes `cp`.

### 1. Cloner le dépôt

```bash
git clone https://github.com/BloodyBry/geoassist.git
cd geoassist
```

### 2. Installer les dépendances

```bash
npm --prefix backend ci
npm --prefix frontend ci
```

### 3. Configurer l’environnement

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Configuration de `backend/.env` :

```env
PORT=3000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27019/geoassist
JWT_SECRET=your_generated_secret_here
SEED_PASSWORD=your_demo_password
```

Générer une valeur pour `JWT_SECRET` :

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Choisir également une valeur pour `SEED_PASSWORD`, utilisée lors de la
création des comptes de démonstration.

Configuration de `frontend/.env` :

```env
VITE_API_URL=http://localhost:3000/api
```

Les fichiers `.env` restent locaux et ne doivent pas être versionnés.

### 4. Démarrer MongoDB

```bash
docker compose up -d
```

Vérifier le conteneur :

```bash
docker compose ps
```

Vérifier que MongoDB répond :

```bash
docker exec geoassist-mongo mongosh --quiet --eval "db.adminCommand({ ping: 1 })"
```

MongoDB est accessible sur `127.0.0.1:27019`.
Ses données sont conservées dans un volume Docker.

### 5. Initialiser les données

```bash
npm --prefix backend run seed
```

Sur une base neuve, le script initialise :

- Deux clients et deux techniciens.
- Trois secteurs.
- Six sites géolocalisés.
- Dix interventions avec différents statuts.

Les comptes déjà présents sont conservés. Modifier `SEED_PASSWORD` puis
relancer le script ne réinitialise pas leur mot de passe.

### 6. Démarrer l’application

Dans un premier terminal :

```bash
npm --prefix backend run dev
```

Dans un second terminal :

```bash
npm --prefix frontend run dev
```

| Service | Adresse |
|---|---|
| Application | http://localhost:5173 |
| API | http://localhost:3000/api |
| Santé de l’API | http://localhost:3000/api/health |

MongoDB fonctionne dans Docker ; le frontend et le backend sont exécutés
localement avec npm.

## Comptes de démonstration

| Rôle | Email |
|---|---|
| Client | client1@geoassist.test |
| Client | client2@geoassist.test |
| Technicien | technicien1@geoassist.test |
| Technicien | technicien2@geoassist.test |

Le mot de passe correspond à la valeur de `SEED_PASSWORD` utilisée lors
de la première création du compte.

Les techniciens sont initialement indisponibles. Le jeu initial comprend
une mission déjà affectée au technicien 2.

## Essayer la recherche de proximité

Les sites de démonstration sont situés autour de Casablanca :

- Latitude : `33.5731`
- Longitude : `-7.5898`

Pour les retrouver :

1. Se connecter avec un compte technicien.
2. Ouvrir **Position et disponibilité**.
3. Sélectionner une position dans cette zone et l’enregistrer.
4. Se rendre disponible.
5. Ouvrir **Interventions proches** et rechercher dans un rayon de 5 km.

Une recherche depuis une autre ville peut ne retourner aucune demande.

Un technicien ayant une mission active doit la terminer avant de pouvoir
rechercher et prendre une nouvelle intervention.

## Cycle de vie des interventions

| Statut | Signification |
|---|---|
| `a_prendre_en_charge` | Demande ouverte, sans technicien affecté |
| `affectee` | Demande prise en charge par un technicien |
| `en_cours` | Intervention démarrée |
| `terminee` | Intervention clôturée |

Les transitions suivent cet ordre. Une intervention affectée doit être
démarrée avant de pouvoir être terminée.

La clôture conserve la date de fin et l’historique.
La réouverture, le transfert et l’abandon ne sont pas proposés.

## Règles de gestion

### Sites et secteurs

Un client accède uniquement à ses propres sites.

Le secteur et la position d’un site deviennent non modifiables dès son
premier signalement. Le nom et l’adresse restent modifiables.

Les nouveaux sites et signalements nécessitent un secteur actif.
Les interventions existantes d’un secteur inactif restent consultables,
traitables et incluses dans les statistiques.

### Prise en charge

Le serveur vérifie la disponibilité du technicien, sa position, le rayon
et l’absence de mission active au moment de l’affectation.

L’affectation utilise une mise à jour conditionnelle. Un index unique
partiel limite chaque technicien à une mission active.

Passer indisponible n’interrompt pas une mission déjà prise en charge.

### Notes

Le client propriétaire et le technicien affecté peuvent ajouter des notes
tant que l’intervention est ouverte.

Une note contient entre 1 et 1 000 caractères après suppression des
espaces extérieurs. Son auteur et sa date sont déterminés par le serveur.

Après clôture, les notes restent lisibles mais aucun nouvel ajout
n’est autorisé.

## Statistiques

Les statistiques sont calculées côté serveur et regroupées par secteur :

- Nombre total d’interventions.
- Nombre d’interventions terminées.
- Délai moyen entre création et clôture, en minutes.

Le filtre de période porte sur la date de création des signalements.
La date de fin choisie dans l’interface est incluse.

Seules les interventions terminées participent à la moyenne.
Lorsqu’aucune durée n’est disponible, l’interface affiche **« — »**.

## Architecture

| Emplacement | Responsabilité |
|---|---|
| `backend/src/config` | Connexion à MongoDB |
| `backend/src/models` | Modèles et schémas Mongoose |
| `backend/src/routes` | Déclaration des endpoints |
| `backend/src/controllers` | Validation des entrées et réponses HTTP |
| `backend/src/services` | Règles métier et requêtes MongoDB |
| `backend/src/middlewares` | Authentification, rôles et erreurs |
| `backend/src/validators` | Schémas Joi |
| `backend/src/scripts` | Initialisation des données |
| `backend/test` | Tests unitaires |
| `frontend/src/pages` | Écrans de l’application |
| `frontend/src/components` | Composants réutilisables et cartes |
| `frontend/src/services` | Communication avec l’API |

### Modèle de données

L’application utilise quatre collections principales :

- **Utilisateurs** : identité, rôle, disponibilité et dernière position.
- **Secteurs** : code, libellé et état actif.
- **Sites** : propriétaire, adresse, secteur et localisation.
- **Interventions** : panne, participants, statut et dates.

Les notes et les événements d’historique sont intégrés aux interventions.

### Données géographiques

Les positions sont enregistrées au format GeoJSON :

```json
{
  "type": "Point",
  "coordinates": [-7.5898, 33.5731]
}
```

L’ordre GeoJSON est **longitude, latitude**.
L’affichage Leaflet utilise l’ordre **latitude, longitude**.

La recherche de proximité s’appuie sur un index `2dsphere` et un pipeline
commençant par `$geoNear`. Les distances sont exprimées en kilomètres
à vol d’oiseau.

Les statistiques utilisent notamment `$match`, `$group`, `$sum`, `$avg`
et `$lookup`.

## API

Préfixe local : `http://localhost:3000/api`

Les routes protégées nécessitent l’en-tête :

```text
Authorization: Bearer <token>
```

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Connexion |
| GET | `/auth/me` | Utilisateur connecté |
| GET | `/secteurs?actif=true` | Secteurs actifs |
| GET | `/sites` | Sites du client |
| POST | `/sites` | Création d’un site |
| GET | `/sites/:id` | Informations d’un site pour modification |
| PATCH | `/sites/:id` | Modification d’un site |
| GET | `/interventions` | Signalements du client ou missions du technicien |
| POST | `/interventions` | Signalement d’une panne |
| GET | `/interventions/proches?rayon=5` | Recherche de proximité |
| GET | `/interventions/:id` | Détail d’une intervention autorisée |
| PATCH | `/interventions/:id/prise-en-charge` | Prise en charge |
| PATCH | `/interventions/:id/statut` | Démarrage ou clôture |
| POST | `/interventions/:id/notes` | Ajout d’une note |
| PATCH | `/techniciens/me/position` | Enregistrement de la position |
| PATCH | `/techniciens/me/disponibilite` | Mise à jour de la disponibilité |
| GET | `/statistiques/secteurs` | Statistiques du client |

Exemples de corps de requête :

**Prise en charge**

```json
{
  "rayon": 5
}
```

**Démarrage**

```json
{
  "statut": "en_cours"
}
```

**Ajout d’une note**

```json
{
  "texte": "Diagnostic effectué : vérification de l’alimentation."
}
```

**Disponibilité**

```json
{
  "disponible": true
}
```

Pour les statistiques, les paramètres `dateDebut` et `dateFin` doivent
être fournis ensemble au format ISO. La borne de début est incluse et
la borne de fin est exclue.

## Authentification et contrôle d’accès

- Mots de passe hachés avec bcrypt.
- Authentification JWT avec expiration de deux heures.
- Token conservé dans `sessionStorage` côté navigateur.
- Autorisations vérifiées par le backend selon le rôle et la propriété.
- Validation des données avec Joi et Mongoose.
- Identités et dates sensibles renseignées côté serveur.

## Tests

Exécuter les tests unitaires :

```bash
npm --prefix backend test
```

La suite couvre :

1. La préparation d’une affectation valide et de son historique.
2. Le refus d’un technicien indisponible ou déjà occupé.
3. Le refus d’une clôture avant démarrage.

Les appels MongoDB concernés sont simulés pendant ces tests.
Les données locales ne sont pas modifiées.

## Compilation

Générer le frontend de production :

```bash
npm --prefix frontend run build
```

Les fichiers compilés sont générés dans `frontend/dist`.

## Commandes utiles

| Commande | Utilisation |
|---|---|
| `docker compose up -d` | Démarrer MongoDB |
| `docker compose ps` | Vérifier le conteneur |
| `docker compose stop` | Arrêter les services Docker du projet |
| `npm --prefix backend run seed` | Initialiser les données |
| `npm --prefix backend run dev` | Démarrer l’API en développement |
| `npm --prefix frontend run dev` | Démarrer l’interface en développement |
| `npm --prefix backend test` | Exécuter les tests unitaires |
| `npm --prefix frontend run build` | Compiler le frontend |

## Design & Documentation

- [Figma mockups](https://www.figma.com/design/1vUML4jqGnkhRX4IeZ2TGv/GeoAssist?node-id=0-1)
- [Class diagram](docs/uml/class-diagram.pdf)
- [Use case diagram](docs/uml/use-case-diagram.pdf)