const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    // Create a prompt that includes context about being an e-commerce assistant
    const prompt = `
      You are an AI shopping assistant for an e-commerce website. 
      Your role is to help users with product inquiries, shopping guidance, 
      order assistance, and general e-commerce support.
      
      Be friendly, helpful, and concise in your responses.
      
      User message: ${message}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const reply = response.text();

    res.json({ reply });
  } catch (error) {
    console.error('Error with Gemini API:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

module.exports = router;