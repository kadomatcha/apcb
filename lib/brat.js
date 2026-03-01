const axios = require('axios');

class BratMaker {
  async generate(text) {
    if (!text) throw new Error("Text required");

    const url = `https://api.nexray.web.id/maker/brat?text=${encodeURIComponent(text)}`;

    const response = await axios.get(url, {
      responseType: 'arraybuffer'
    });

    return {
      type: 'image/png',
      buffer: response.data
    };
  }
}

module.exports = new BratMaker();
