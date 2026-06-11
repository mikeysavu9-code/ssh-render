FROM node:20-bookworm-slim

# Étape 1 : Installer le serveur SSH sur le système Linux
RUN apt-get update && apt-get install -y openssh-server && rm -rf /var/lib/apt/lists/*

# Étape 2 : Configurer les dossiers nécessaires pour SSH
RUN mkdir /var/run/sshd

# Étape 3 : Créer ton compte de connexion SSH
# L'utilisateur sera : mikey
# Le mot de passe sera : mikey123
RUN useradd -m -s /bin/bash mikey && echo "mikey:mikey123" | chpasswd

# Étape 4 : Préparer le dossier de l'application
WORKDIR /app

# Étape 5 : Copier ton fichier server.js et installer le module WebSocket
COPY server.js .
RUN npm install ws

# Étape 6 : Lancer le serveur SSH et le pont WebSocket en même temps
CMD /usr/sbin/sshd && node server.js
