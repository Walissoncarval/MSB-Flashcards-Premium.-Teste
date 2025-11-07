
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { default: AnkiExport } = require('anki-apkg-export');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

let users = { 'demo@example.com': { isAuthorized: false, isAuthenticated:true } };

app.get('/api/me', (req, res) => {
  res.json({ isAuthenticated: true, isAuthorized: users['demo@example.com'].isAuthorized });
});

app.post('/api/admin/authorize', (req, res) => {
  users['demo@example.com'].isAuthorized = true;
  res.json({ success: true });
});

app.post('/api/kiwify/webhook', (req, res) => {
  const data = req.body || {};
  const email = (data.customer && data.customer.email) ? data.customer.email : 'demo@example.com';
  users[email] = users[email] || { isAuthenticated:true, isAuthorized:false };
  if(data.status === 'approved' || data.status === 'paid' || data.paid) users[email].isAuthorized = true;
  res.status(200).send('OK');
});

app.post('/api/generate-apkg', async (req, res) => {
  try{
    const deckName = 'MSB Flashcards';
    const apkg = new AnkiExport(deckName);
    apkg.addCard('O que é fotossíntese?', 'Processo pelo qual plantas convertem luz em energia.');
    apkg.addCard('Velocidade média - fórmula?', 'v = Δs / Δt');
    const zip = await apkg.save();
    res.setHeader('Content-disposition', 'attachment; filename=MSB-Flashcards.apkg');
    res.setHeader('Content-Type', 'application/octet-stream');
    res.send(zip);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Backend running on', PORT));
