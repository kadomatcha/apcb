const axios = require('axios');
const FormData = require('form-data');

class ImageUpscaler {
  async upscaleFromUrl(imageUrl, multiplier = 2) {
    try {
      if (!imageUrl) throw new Error("Image URL required");

      // 1️⃣ Ambil token & taskId
      const { data: html } = await axios.get(
        'https://www.iloveimg.com/id/tingkatkan-gambar',
        {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        }
      );

      const token = html.match(/"token":"([^"]+)"/)?.[1];
      const taskId = html.match(/ilovepdfConfig\.taskId\s*=\s*'([^']+)'/)?.[1];

      if (!token || !taskId) {
        throw new Error('Gagal ambil token/taskId');
      }

      // 2️⃣ Download image dari URL
      const imgRes = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      const fileBuffer = imgRes.data;
      const fileName = imageUrl.split('/').pop().split('?')[0] || "image.jpg";

      // 3️⃣ Upload ke iloveimg
      const uploadForm = new FormData();
      uploadForm.append('name', fileName);
      uploadForm.append('chunk', '0');
      uploadForm.append('chunks', '1');
      uploadForm.append('task', taskId);
      uploadForm.append('preview', '1');
      uploadForm.append('pdfinfo', '0');
      uploadForm.append('pdfforms', '0');
      uploadForm.append('pdfresetforms', '0');
      uploadForm.append('v', 'web.0');
      uploadForm.append('file', fileBuffer, fileName);

      const uploadRes = await axios.post(
        'https://api1g.iloveimg.com/v1/upload',
        uploadForm,
        {
          headers: {
            ...uploadForm.getHeaders(),
            Authorization: `Bearer ${token}`
          }
        }
      );

      const serverFilename = uploadRes.data.server_filename;

      // 4️⃣ Proses upscale
      const processForm = new FormData();
      processForm.append('packaged_filename', 'iloveimg-upscaled');
      processForm.append('multiplier', String(multiplier));
      processForm.append('task', taskId);
      processForm.append('tool', 'upscaleimage');
      processForm.append('files[0][server_filename]', serverFilename);
      processForm.append('files[0][filename]', fileName);

      const processRes = await axios.post(
        'https://api1g.iloveimg.com/v1/process',
        processForm,
        {
          headers: {
            ...processForm.getHeaders(),
            Authorization: `Bearer ${token}`,
            Origin: 'https://www.iloveimg.com'
          }
        }
      );

      const processData = processRes.data;

      if (processData.status !== 'TaskSuccess') {
        throw new Error('Processing failed');
      }

      return {
        success: true,
        results: {
          download_url: `https://api1g.iloveimg.com/v1/download/${taskId}`,
          filename: processData.download_filename,
          filesize: processData.output_filesize,
          multiplier
        }
      };

    } catch (err) {
      return { success: false, error: err.message };
    }
  }
}

module.exports = new ImageUpscaler();
