const axios = require("axios");
const { wrapper } = require("axios-cookiejar-support");
const { CookieJar } = require("tough-cookie");

class SpotifyDownloader {
  constructor() {
    this.BASE = "https://j2download.com";
    this.UA =
      "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36";

    this.jar = new CookieJar();
    this.client = wrapper(
      axios.create({
        jar: this.jar,
        withCredentials: true
      })
    );
  }

  async getTokens() {
    await this.client.get(this.BASE, {
      headers: {
        "user-agent": this.UA,
        accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "accept-language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7"
      }
    });

    const cookies = await this.jar.getCookies(this.BASE);
    const apiToken = cookies.find(c => c.key === "api_token")?.value;
    const csrfToken = cookies.find(c => c.key === "csrf_token")?.value;

    if (!apiToken || !csrfToken)
      throw new Error("Gagal ambil token");

    return { apiToken, csrfToken };
  }

  async download(url) {
    try {
      const { apiToken, csrfToken } = await this.getTokens();

      const res = await this.client.post(
        `${this.BASE}/api/autolink`,
        {
          data: { url, unlock: true }
        },
        {
          headers: {
            accept: "application/json, text/plain, */*",
            "accept-language":
              "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
            "content-type": "application/json",
            "user-agent": this.UA,
            origin: this.BASE,
            referer: `${this.BASE}/`,
            "x-csrf-token": csrfToken,
            cookie: `api_token=${apiToken}; csrf_token=${csrfToken}`
          }
        }
      );

      return {
        status: true,
        data: res.data
      };
    } catch (err) {
      return {
        status: false,
        message: err.message
      };
    }
  }
}

module.exports = new SpotifyDownloader();
