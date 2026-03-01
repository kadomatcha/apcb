/*
  nama    : youtube search
  fungsi  : search video di youtube
  base    : www.youtube.com
  node    : v24.4.0
  by      : wolep
  update2 : 14 Juli 2025
  fix     : empty result, filter discard live videos
*/

class YoutubeSearch {
  async search(query) {
    if (typeof query !== "string" || query.length === 0) {
      throw Error("invalid query");
    }

    const headers = {
      "Accept-Encoding": "gzip, deflate, br, zstd",
      "Content-Type": "application/json"
    };

    const body = JSON.stringify({
      context: {
        client: {
          hl: "id", // bisa diganti "en"
          gl: "ID",
          clientName: "WEB",
          clientVersion: "2.20250701.09.00"
        }
      },
      params: "EgIQAQ%3D%3D",
      query
    });

    const response = await fetch(
      "https://www.youtube.com/youtubei/v1/search?prettyPrint=false",
      {
        method: "POST",
        headers,
        body
      }
    );

    if (!response.ok) {
      throw Error(`${response.status} ${response.statusText}`);
    }

    const json = await response.json();

    const contents =
      json?.contents?.twoColumnSearchResultsRenderer?.primaryContents
        ?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents || [];

    const result = contents
      .filter(v => v?.videoRenderer?.lengthText?.simpleText) // filter video only (no live)
      .map(v => {
        const vr = v.videoRenderer;
        const videoId = vr.videoId;

        return {
          videoId,
          title: vr.title.runs[0].text,
          channel: vr.ownerText.runs[0].text,
          url: `https://youtu.be/${videoId}`,
          thumbnail:
            vr.thumbnail.thumbnails?.[1]?.url ||
            vr.thumbnail.thumbnails?.[0]?.url ||
            null,
          duration: vr.lengthText.simpleText,
          datePassed: vr.publishedTimeText?.simpleText || null,
          views: vr.shortViewCountText?.simpleText || null
        };
      });

    if (!result.length) {
      throw Error(`tidak bisa menemukan video dari keyword ${query}`);
    }

    return result;
  }
}

module.exports = new YoutubeSearch();