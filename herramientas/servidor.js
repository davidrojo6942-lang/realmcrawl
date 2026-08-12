// Servidor estático mínimo (sin dependencias) solo para previsualizar el juego
// durante el desarrollo — el juego en sí sigue sin necesitar servidor (file://).
const http = require("http");
const fs = require("fs");
const path = require("path");

const RAIZ = path.join(__dirname, "..");
const TIPOS = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript" };

http.createServer((req, res) => {
  let ruta = decodeURIComponent(req.url.split("?")[0]);
  if (ruta === "/") ruta = "/index.html";
  const archivo = path.join(RAIZ, ruta);
  if (!archivo.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(archivo, (err, datos) => {
    if (err) { res.writeHead(404); return res.end("no encontrado"); }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(archivo)] || "application/octet-stream" });
    res.end(datos);
  });
}).listen(8420, () => console.log("Realmcrawl en http://localhost:8420"));
