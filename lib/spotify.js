const axios = require('axios');

class SpotifyScraper {
  constructor() {
    this.clientId = '4c4fc8c3496243cbba99b39826e2841f';
    this.clientSecret = 'd598f89aba0946e2b85fb8aefa9ae4c8';
  }

  convert(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(0);
    return minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
  }

  async getToken() {
    try {
      const res = await axios.post(
        'https://accounts.spotify.com/api/token',
        'grant_type=client_credentials',
        {
          headers: {
            Authorization:
              'Basic ' +
              Buffer.from(
                this.clientId + ':' + this.clientSecret
              ).toString('base64'),
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      return res.data.access_token;
    } catch (err) {
      throw new Error("Failed to get Spotify token");
    }
  }

  async search(query, type = 'track', limit = 20) {
    try {
      const token = await this.getToken();

      const res = await axios.get(
        'https://api.spotify.com/v1/search',
        {
          params: { q: query, type, limit },
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      );

      const items = res.data.tracks?.items || [];

      if (!items.length) {
        return { status: false, message: "Music not found" };
      }

      const data = items.map(v => ({
        title: v.album.artists[0].name + ' - ' + v.name,
        duration: this.convert(v.duration_ms),
        popularity: v.popularity + '%',
        preview: v.preview_url,
        url: v.external_urls.spotify
      }));

      return { status: true, data };
    } catch (err) {
      return { status: false, message: err.message };
    }
  }

  async getInfo(url) {
    try {
      const token = await this.getToken();

      const trackId = url.split('track/')[1]?.split('?')[0];
      if (!trackId) {
        return { status: false, message: "Invalid Spotify URL" };
      }

      const res = await axios.get(
        `https://api.spotify.com/v1/tracks/${trackId}`,
        {
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      );

      return {
        status: true,
        data: {
          thumbnail: res.data.album.images[0]?.url,
          title: res.data.artists[0].name + ' - ' + res.data.name,
          artist: res.data.artists[0],
          duration: this.convert(res.data.duration_ms),
          preview: res.data.preview_url
        }
      };
    } catch (err) {
      return { status: false, message: err.message };
    }
  }

  async download(url) {
    try {
      const first = await axios.get(
        `https://api.fabdl.com/spotify/get`,
        { params: { url } }
      );

      const { gid, id, name, type, artists, duration_ms, image } =
        first.data.result;

      const second = await axios.get(
        `https://api.fabdl.com/spotify/mp3-convert-task/${gid}/${id}`
      );

      return {
        status: true,
        data: {
          title: name,
          type,
          artist: artists,
          duration: duration_ms,
          image,
          download:
            "https://api.fabdl.com" +
            second.data.result.download_url
        }
      };
    } catch (err) {
      return { status: false, message: err.message };
    }
  }
}

module.exports = new SpotifyScraper();
