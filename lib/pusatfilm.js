// lib/pusatfilm.js

const axios = require('axios')

const BASE = 'https://v3.pusatfilm21info.com'

const headers = {
  'accept': '*/*',
  'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/137.0.0.0 Mobile Safari/537.36'
}

class PusatFilm {

  async search(query) {
    if (!query) throw new Error("Query required")

    const r = await axios.get(`${BASE}/wp-admin/admin-ajax.php`, {
      params: {
        action: 'muvipro_core_ajax_search_movie',
        query
      },
      headers: {
        ...headers,
        referer: BASE + '/'
      }
    })

    return r.data.suggestions.map(s => ({
      id: s.id,
      title: s.value.replace(/&#038;/g, '&'),
      thumb: s.thumb?.match(/src="([^"]+)"/)?.[1] || null,
      url: s.url
    }))
  }

  async comments(pageKey) {
    if (!pageKey) throw new Error("Page key required")

    const r = await axios.get(
      'https://comment.pusatfilm21info.com/api/v2/comments',
      {
        params: {
          limit: 20,
          offset: 0,
          flat_mode: false,
          page_key: pageKey,
          site_name: 'PUSATFILM21'
        },
        headers: {
          ...headers,
          origin: BASE,
          'content-type': 'application/json'
        }
      }
    )

    return {
      comments: r.data.comments,
      count: r.data.count,
      page: r.data.page
    }
  }
}

module.exports = new PusatFilm()