// ─────────────────────────────────────────────
//  EMI Calculator – Node.js Server
//  Run:  node server.js
//  Open: http://localhost:3000
// ─────────────────────────────────────────────

const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {

  // ── Route: GET /  →  serve the HTML page
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {

    // index.html is in the SAME folder as server.js
    const filePath = path.join(__dirname, 'index.html');

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error: index.html not found. Make sure it is in the same folder as server.js');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });

  // ── Route: POST /calculate  →  compute EMI
  } else if (req.method === 'POST' && req.url === '/calculate') {

    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });

    req.on('end', () => {
      try {
        const { principal, tenure, rate, type } = JSON.parse(body);

        const r = parseFloat(rate) / 100 / 12;
        const n = parseFloat(tenure);
        const P = parseFloat(principal);

        let emi;
        if (type === 'arrears') {
          const power = Math.pow(1 + r, n);
          emi = (P * r * power) / (power - 1);
        } else {
          const power = Math.pow(1 + r, n - 1);
          emi = (P * r * power) / (power - 1);
        }

        const totalPayment  = emi * n;
        const totalInterest = totalPayment - P;

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          emi:           emi.toFixed(2),
          totalPayment:  totalPayment.toFixed(2),
          totalInterest: totalInterest.toFixed(2)
        }));

      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid input' }));
      }
    });

  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log('✅  EMI Calculator running at http://localhost:' + PORT);
});