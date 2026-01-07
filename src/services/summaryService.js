const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const generateSummaryAndTags = async (transcript) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that analyzes transcripts. 
          Your task is to:
          1. Create a brief summary (2-3 sentences) of the main points
          2. Extract 3-5 key tags/topics
          
          Respond in JSON format only:
          {
            "summary": "your summary here",
            "tags": ["tag1", "tag2", "tag3"]
          }`
        },
        {
          role: 'user',
          content: `Please analyze this transcript:\n\n${transcript}`
        }
      ],
      temperature: 0.3
    });

    const content = response.choices[0].message.content;
    const parsed = JSON.parse(content);

    return {
      summary: parsed.summary,
      tags: parsed.tags
    };

  } catch (error) {
    console.error('Summary generation error:', error);
    throw new Error('Failed to generate summary');
  }
};

module.exports = {
  generateSummaryAndTags
};