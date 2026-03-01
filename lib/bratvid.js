const axios = require('axios');

class BratVid {
  async generate(text) {
    if (!text) throw new Error("Text required");

    const url = `https://api.nexray.web.id/maker/bratvid?text=${encodeURIComponent(text)}`;

    const response = await axios.get(url, {
      responseType: 'arraybuffer'
    });

    return {
      type: 'image/gif',
      buffer: response.data
    };
  }
}

module.exports = new BratVid();