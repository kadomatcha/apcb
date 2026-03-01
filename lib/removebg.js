
const fs = require('fs')

class RemoveBG {
  async generate(imgPath) {
    if (!imgPath) throw new Error("Image path required")
    if (!fs.existsSync(imgPath)) throw new Error("File not found")

    const form = new FormData()

    form.append(
      'image',
      new Blob([fs.readFileSync(imgPath)], { type: 'image/jpeg' }),
      imgPath.split('/').pop()
    )

    form.append('format', 'png')
    form.append('model', 'v1')

    const res = await fetch('https://api2.pixelcut.app/image/matte/v1', {
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/139.0.0.0 Mobile Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'x-locale': 'en',
        'x-client-version': 'web:pixa.com:4a5b0af2',
        'origin': 'https://www.pixa.com',
        'referer': 'https://www.pixa.com/'
      },
      body: form
    })

    if (!res.ok) {
      throw new Error(`Failed: ${res.status}`)
    }

    const buffer = Buffer.from(await res.arrayBuffer())

    return {
      type: 'image/png',
      buffer
    }
  }
}

module.exports = new RemoveBG()