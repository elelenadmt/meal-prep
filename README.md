# My lunch prep

Mes déjeuners de la semaine : courses, cuisine, boîtes. 14 semaines, du 11 janvier au 16 avril 2027.

## Les fichiers

| Fichier | À quoi il sert |
|---|---|
| `index.html` | l'appli |
| `data.js` | les plats, les quantités et les semaines |
| `config.js` | **le seul fichier à remplir** : l'adresse et la clé Supabase |
| `cloud.js`, `supabase.js` | les comptes et la sauvegarde |
| `setup.sql` | à coller une fois dans Supabase |
| `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png` | l'icône, l'installation et le mode hors ligne |

Tous les fichiers doivent rester ensemble, à la racine du dépôt.

## Installation

### 1. Créer la table dans Supabase
1. Ouvre ton projet sur supabase.com (celui du Master Plan convient, rien n'y est modifié).
2. Menu **SQL Editor**, nouvelle requête.
3. Colle tout le contenu de `setup.sql`, puis **Run**.

### 2. Remplir `config.js`
1. L'adresse du projet (`https://xxxx.supabase.co`) est dans la fenêtre **Connect** du projet.
2. La clé est dans **Settings > API Keys**, section **Publishable key** (`sb_publishable_...`).
3. Colle les deux entre les guillemets et enregistre.

**Ne mets jamais la clé « secret » ou « service_role » ici.** La clé « publishable » peut être publique : `setup.sql` empêche chacun de voir les données des autres.

### 3. Mettre en ligne sur GitHub
1. github.com, **+ > New repository**, nom `lunch-prep`, **Public**, puis **Create repository**.
2. **uploading an existing file**, glisse tous les fichiers (pas le .zip), puis **Commit changes**.
3. **Settings > Pages**, **Deploy from a branch**, branche `main`, dossier `/ (root)`, **Save**.
4. Après une ou deux minutes, l'appli est sur `https://TON-PSEUDO.github.io/lunch-prep/`.

### 4. Autoriser l'adresse dans Supabase
**Authentication > URL Configuration > Redirect URLs** : ajoute `https://TON-PSEUDO.github.io/lunch-prep/`. Ne change pas la **Site URL** si le projet sert aussi à un autre site.

### 5. Les e-mails de confirmation
Le service d'e-mail inclus dans Supabase sert aux essais : il n'écrit qu'aux adresses de l'équipe du projet et envoie 2 e-mails par heure.
- **Pour toi seule :** inscris-toi avec l'adresse de ton compte Supabase.
- **Pour des amis :** branche un service d'envoi (**custom SMTP**). Désactiver **Confirm email** marche aussi, mais n'importe qui peut alors s'inscrire avec une adresse qui n'est pas la sienne, et cela change tout le projet.

### 6. Installer sur le téléphone
- **iPhone :** ouvre l'adresse dans Safari, **Partager > Sur l'écran d'accueil**.
- **Android :** ouvre l'adresse dans Chrome, menu **⋮ > Ajouter à l'écran d'accueil**.

Connecte-toi ensuite dans l'appli installée.

## En cas de souci
- **« Saved on this device only » et pas de bouton de compte :** `config.js` est vide.
- **Le point reste gris (« connecting ») :** `setup.sql` n'a pas été exécuté, ou la clé est fausse.
- **Page 404 :** `index.html` est dans un sous-dossier, ou GitHub Pages n'a pas fini.
