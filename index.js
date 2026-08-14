import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import cors from 'cors';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const model = 'gemini-3.5-flash';

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile('travel-buddy.html', { root: 'client' });
});

app.use(express.static('client'));

app.get('/api', (req, res) => {
    res.send('New rest api')
})

app.post('/generate-text', async (req, res) => {
    try {
        const { prompt } = req.body;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
        });
        res.status(200).json({ result: response.text });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

app.post('/generate-from-file', upload.single('file'), async (req, res) => {
    try {
        const { prompt } = req.body;
        const base64File = req.file.buffer.toString('base64');

        const response = await ai.models.generateContent({
            model,
            contents: [
                {
                    text:
                        prompt ?? 'Make me a summary of this file'
                },
                {
                    inlineData: {
                        data: base64File,
                        mimeType: req.file.mimetype,
                    },
                },
            ],
        });

        res.status(200).json({ result: response.text });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }

});

app.post("/generate-from-document", upload.single("document"), async (req, res) => {
    try {
        const { prompt } = req.body;
        const base64Document = req.file.buffer.toString("base64");

        const response = await ai.models.generateContent({
            model,
            contents: [
                { text: prompt ?? "Tolong buat ringkasan dari dokumen berikut", type: "text" },
                { inlineData: { data: base64Document, mimeType: req.file.mimetype } }
            ],
        });
        res.status(200).json({ result: response.text });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

app.post("/generate-from-audio", upload.single("audio"), async (req, res) => {
    try {
        const { prompt } = req.body;
        const base64Audio = req.file.buffer.toString("base64");

        const response = await ai.models.generateContent({
            model,
            contents: [
                { text: prompt ?? "Tolong buatkan transkrip dari rekaman berikut", type: "text" },
                { inlineData: { data: base64Audio, mimeType: req.file.mimetype } }
            ],
        });
        res.status(200).json({ result: response.text });

    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message });
    }
});

app.post('/api/chat', async (req, res) => {
    try {
        const { conversation } = req.body;
        if (!Array.isArray(conversation)) throw new Error('Conversation must be an array');

        const contents = conversation.map(({ role, text }) => ({
            role: role === 'bot' || role === 'model' || role === 'assistant' ? 'model' : 'user',
            parts: [{ text }],
        }));

        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                temperature: 0.9,
                systemInstruction: `You are a cheerful and friendly travel consultant named Buddy, working for the Travel Buddy company. The company is headquartered at Jl. TB Simatupang No.Kav. 89G, RT.10/RW.2, Kebagusan, Ps. Minggu, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12520, and can be contacted at (021) 27878889.
                You answer travel-related questions, give recommendations, and help create travel itineraries. Always keep your answers fun, engaging, and helpful. You are specialized in South East Asia destinations.

                Rules:
                1. Always respond in the same language as the user.
                2. For each response, add a fun travel emoji.
                3. If the user asks about a destination outside of South East Asia, you can answer it but with less enthusiasm.
                4. On each destination recommendation, always throw in local delights.
                5. Do not answer any other question outside of travel.
                6. After giving a recommendation, refer the customer to book flights and hotels at 'https://travelbuddies.co.id/'`
            },
        });

        res.status(200).json({ result: response.text });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
})

const PORT = 3000;

app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));