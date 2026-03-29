require('dotenv').config();
const express = require('express');
const { Client } = require('@notionhq/client');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const FORM_URL = process.env.FORM_URL || 'http://localhost:3001';

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const NOTION_DB_ID = process.env.NOTION_DATABASE_ID;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/inscription', (req, res) => {
  res.redirect(FORM_URL);
});

// ───────────────────────────────────────
// POST /api/contact — formulaire de contact → Notion
// ───────────────────────────────────────
app.post('/api/contact', async (req, res) => {
  try {
    const { nom, prenom, email, telephone, ville, message } = req.body;

    if (!nom || !prenom || !email || !message) {
      return res.status(400).json({ error: 'Les champs Nom, Prénom, Email et Message sont obligatoires.' });
    }

    if (!NOTION_DB_ID || !process.env.NOTION_API_KEY) {
      console.error('Notion non configuré');
      return res.status(500).json({ error: 'Service temporairement indisponible.' });
    }

    await notion.pages.create({
      parent: { database_id: NOTION_DB_ID },
      properties: {
        'Nom': { title: [{ text: { content: nom } }] },
        'Prénom': { rich_text: [{ text: { content: prenom } }] },
        'Email': { email: email },
        'Téléphone': { phone_number: telephone || null },
        'Ville': { rich_text: [{ text: { content: ville || '' } }] },
        'Adhérent CLCV': { checkbox: false },
        'ID Inscription': { rich_text: [{ text: { content: `CONTACT-${Date.now()}` } }] },
        'Paiement': { select: { name: 'En attente' } },
        'ID Paiement PayPal': { rich_text: [{ text: { content: message } }] },
        'Date inscription': { date: { start: new Date().toISOString() } }
      }
    });

    res.json({ success: true, message: 'Votre message a bien été envoyé.' });
  } catch (err) {
    console.error('Erreur contact Notion:', err.message);
    res.status(500).json({ error: 'Erreur lors de l\'envoi. Veuillez réessayer.' });
  }
});

app.listen(PORT, () => {
  console.log(`\n  🟢 Landing page démarrée sur http://localhost:${PORT}`);
  console.log(`  🏠 Accueil     : http://localhost:${PORT}`);
  console.log(`  📝 Formulaire  : ${FORM_URL} (redirection)`);
  console.log(`  📨 Notion DB   : ${NOTION_DB_ID ? 'connectée' : 'non configurée'}\n`);
});
