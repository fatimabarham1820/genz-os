# GenZ OS v0.1 — Édition Liquid Glass

**GenZ OS** est un système d'exploitation Linux 100 % indépendant (zéro Debian, zéro `apt`, zéro GNOME/XFCE) compilé de zéro avec **Buildroot** et doté de son propre **Shell Liquid Glass**.

## Comment compiler ton `.iso` gratuitement sur GitHub Actions

1. **Crée un nouveau dépôt** sur [GitHub](https://github.com/new) nommé `genz-os` (public ou privé).
2. **Décompresse** cette archive `genz-os-repo.zip` et pousse tous les fichiers (y compris le dossier caché `.github/`) sur la branche `main` de ton dépôt :
   ```bash
   git init
   git add .
   git commit -m "Initial commit: GenZ OS v0.1 Liquid Glass"
   git branch -M main
   git remote add origin https://github.com/<TON_PSEUDO>/genz-os.git
   git push -u origin main
   ```
3. Ouvre l'onglet **Actions** sur GitHub → clique sur **Build GenZ OS ISO (Buildroot)** → clique sur **Run workflow** (ou laisse le build se lancer automatiquement après le `push`).
4. Attends environ **35 à 55 minutes** (le premier build télécharge la toolchain Bootlin, le noyau Linux et compile Xorg/Mesa ; les builds suivants sont plus rapides grâce au cache).
5. Une fois terminé, télécharge **`genz-os-v0.1-x86_64.iso`** dans la section **Artifacts** en bas de la page du workflow.

## Comment tester ton `.iso`

- **En machine virtuelle (sans risque)** : VirtualBox ou QEMU (`qemu-system-x86_64 -m 2048 -cdrom genz-os-v0.1-x86_64.iso`).
- **Sur ton PC réel (clé USB Live)** : Flashe `genz-os-v0.1-x86_64.iso` sur une clé USB avec **Ventoy** ou **BalenaEtcher** (l'image est hybride CD/USB).

## Notes pour la v0.2
- `shell/index.html` embarque déjà le fond d'écran *Silk Wave* en local. Pour un fonctionnement 100 % hors-ligne des icônes et styles, on remplacera les liens CDN Tailwind/Lucide par des fichiers locaux dans `shell/assets/`.
- Tu peux enrichir `shell/main.js` avec `ipcMain` pour relier le Terminal, le Wi-Fi et les sliders de luminosité/volume directement aux commandes Linux réelles (`xrandr`, `amixer`, `wpa_cli`).
