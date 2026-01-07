const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const transcribeAudio = async (audioFilePath) => {
  try {
    const absolutePath = path.join(__dirname, '../../', audioFilePath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(absolutePath),
      model: 'whisper-1'
    });

    return transcription.text;

  } catch (error) {
    console.error('Whisper transcription error:', error);
    throw new Error('Failed to transcribe audio');
  }
};

module.exports = {
  transcribeAudio
};