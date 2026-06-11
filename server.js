const WebSocket = require('ws');
const net = require('net');
const http = require('http');

// Render attribue un port dynamique automatiquement via process.env.PORT
const port = process.env.PORT || 8080;

// Création d'un serveur HTTP de base
const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Serveur SSH WebSocket Actif\n');
});

// Création du serveur WebSocket sur le chemin /ssh
const wss = new WebSocket.Server({ server, path: '/ssh' });

wss.on('connection', (ws) => {
    // Redirection des données reçues en WebSocket vers le port SSH local (22)
    const sshClient = net.createConnection({ port: 22, host: '127.0.0.1' });

    ws.on('message', (data) => {
        if (sshClient.writable) {
            sshClient.write(data);
        }
    });

    sshClient.on('data', (data) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(data);
        }
    });

    ws.on('close', () => sshClient.end());
    sshClient.on('close', () => ws.close());
    ws.on('error', () => sshClient.end());
    sshClient.on('error', () => ws.close());
});

server.listen(port, () => {
    console.log(`Proxy à l'écoute sur le port ${port}`);
});
