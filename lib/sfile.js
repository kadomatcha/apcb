const cheerio = require('cheerio');

const sfile = {

  createHeaders: (referer) => ({
    'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36',
    dnt: '1',
    Referer: referer,
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9'
  }),

  extractCookies: (headers) => {
    const raw = headers.get('set-cookie');
    if (!raw) return '';
    return raw
      .split(',')
      .map(c => c.split(';')[0])
      .join('; ');
  },

  extractMetadata: ($) => {
    const m = {};
    m.filename = $('.overflow-hidden img').attr('alt')?.trim();
    m.mimetype = $('.divide-y span').first().text().trim();
    m.upload_date = $('.divide-y .font-semibold').eq(2).text().trim();
    m.download_count = $('.divide-y .font-semibold').eq(1).text().trim();
    m.author_name = $('.divide-y a').first().text().trim();
    return m;
  },

  search: async (query, page = 1) => {
    const res = await fetch(`https://sfile.co/search.php?q=${query}&page=${page}`);
    const $ = cheerio.load(await res.text());
    const result = [];

    $('.group.px-2').each((_, el) => {
      const title = $(el).find('.min-w-0 a').text().trim();
      const link = $(el).find('a').attr('href');
      const elm = $(el).find('.mt-1').text().split('•');

      if (link)
        result.push({
          title,
          size: elm[0]?.trim(),
          upload_at: elm[1]?.trim(),
          link,
        });
    });

    return result;
  },

  download: async (url) => {
    let h = sfile.createHeaders(url);

    const init = await fetch(url, { headers: h });
    if (!init.ok) throw new Error(`Init request gagal (${init.status})`);

    const htmlInit = await init.text();
    const ck = sfile.extractCookies(init.headers);
    if (ck) h.Cookie = ck;

    let $ = cheerio.load(htmlInit);
    const meta = sfile.extractMetadata($);

    const dl = $('#download').attr('data-dw-url');
    if (!dl) throw new Error('Download URL gak ketemu');

    h.Referer = dl;

    const proc = await fetch(dl, { headers: h });
    if (!proc.ok) throw new Error(`Process request gagal (${proc.status})`);

    const htmlProc = await proc.text();
    $ = cheerio.load(htmlProc);

    const scr = $('script').map((i, el) => $(el).html()).get().join('\n');

    const re = /https:\\\/\\\/download\d+\.sfile\.co\\\/downloadfile\\\/\d+\\\/\d+\\\/[a-z0-9]+\\\/[^\s'"]+\.[a-z0-9]+(\?[^"']+)?/gi;
    const mt = scr.match(re);

    if (!mt?.length) throw new Error('Link download final gak ketemu');

    const fin = mt[0].replace(/\\\//g, '/');

    return {
      metadata: meta,
      download_url: fin
    };
  }
};

module.exports = sfile;
