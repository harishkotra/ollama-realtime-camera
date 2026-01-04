const express = require('express');
const ollama = require('ollama').default;
const path = require('path');

const app = express();
const port = 3000;

// Increase limit for base64 image uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

app.get('/api/models', async (req, res) => {
    try {
        const list = await ollama.list();
        res.json(list);
    } catch (error) {
        console.error('Error fetching models:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/analyze', async (req, res) => {
    try {
        const { image, prompt, model } = req.body;

        if (!image) {
            return res.status(400).json({ error: 'Image is required' });
        }

        // Remove header if present (data:image/jpeg;base64,)
        const base64Image = image.replace(/^data:image\/\w+;base64,/, "");

        const response = await ollama.chat({
            model: model || 'moondream',
            messages: [{
                role: 'user',
                content: prompt || 'Describe this image briefly.',
                images: [base64Image]
            }]
        });

        res.json({ result: response.message.content });
    } catch (error) {
        console.error('Error calling Ollama:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
