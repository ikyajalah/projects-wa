// whatsapp-server.js - Node.js Backend
const express = require('express');
const qrcode = require('qrcode-terminal');
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());
const upload = multer({ dest: 'uploads/' });

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true }
});

client.on('qr', qr => qrcode.generate(qr, {small: true}));
client.on('ready', () => console.log('✅ WhatsApp Connected!'));

client.initialize();

// 🔐 API PROTECTION
const API_KEY = 'wabusiness_legal_2024';

app.use((req, res, next) => {
    const key = req.headers['x-api-key'];
    if(key !== API_KEY) return res.status(401).json({error: 'Invalid API Key'});
    next();
});

// 📤 Broadcast API
app.post('/broadcast', upload.single('image'), async (req, res) => {
    const { numbers, message } = req.body;
    const numberList = numbers.split(',');
    
    let sent = 0;
    for(let number of numberList) {
        try {
            if(req.file) {
                const media = MessageMedia.fromFilePath(req.file.path);
                await client.sendMessage(number.trim() + '@c.us', media);
                await client.sendMessage(number.trim() + '@c.us', message);
            } else {
                await client.sendMessage(number.trim() + '@c.us', message);
            }
            sent++;
        } catch(e) {
            console.error(`Failed to send to ${number}:`, e);
        }
    }
    
    fs.unlinkSync(req.file.path); // Cleanup
    res.json({ success: true, sent });
});

// 📊 Get Contacts
app.get('/contacts', (req, res) => {
    // Implementation for contact management
    res.json({ contacts: [] });
});

app.listen(3001, () => {
    console.log('🚀 WA Server running on http://localhost:3001');
    console.log('🔑 API Key:', API_KEY);
});