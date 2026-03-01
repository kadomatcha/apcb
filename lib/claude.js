// lib/claude.js
const axios = require('axios');
const FormData = require('form-data');

class ClaudeDeepAI {

  generateApiKey() {
    const r = Math.floor(1e11 * Math.random());
    return "tryit-" + r + "-a3edf17b505349f1794bcdbc7290a045";
  }

  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  async ask(question) {
    if (!question) throw new Error("Prompt required");

    try {
      const apiKey = this.generateApiKey();
      const sessionUuid = this.generateUUID();

      const formData = new FormData();
      formData.append('chat_style', 'claudeai_0');
      formData.append('chatHistory', JSON.stringify([
        { role: "user", content: question }
      ]));
      formData.append('model', 'standard');
      formData.append('session_uuid', sessionUuid);
      formData.append('hacker_is_stinky', 'very_stinky');

      const response = await axios.post(
        "https://api.deepai.org/hacking_is_a_serious_crime",
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            "api-key": apiKey,
            "user-agent":
              "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36",
            "referer":
              "https://deepai.org/chat/claude-3-haiku",
            "accept": "*/*"
          }
        }
      );

      return response.data;

    } catch (err) {
      throw new Error(err.response?.data?.err || err.message);
    }
  }
}

module.exports = new ClaudeDeepAI();

