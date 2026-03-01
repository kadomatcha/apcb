require('dotenv').config();
const express = require('express');
const path = require('path');
const Redis = require('ioredis');
const os = require('os');
const axios = require('axios');
const multer = require('multer');

const { router, list } = require('./routes/endpoints');
const app = express();
const redis = new Redis(process.env.REDIS_URL);

const startTime = Date.now();
let serverRegion = "Detecting...";

axios.get('http://ip-api.com/json/').then(res => {
    serverRegion = `${res.data.city}, ${res.data.countryCode}`;
}).catch(() => { serverRegion = "Global"; });

// Middleware Analytics
app.use(async (req, res, next) => {
    if (req.path.startsWith('/api/')) {
        const start = Date.now();
        res.on('finish', async () => {
            const duration = Date.now() - start;
            const total = await redis.incr('requests');
            const data = JSON.stringify({ l: duration, r: total, t: Date.now() });
            await redis.lpush('analytics_history', data);
            await redis.ltrim('analytics_history', 0, 19);
        });
    }
    next();
});



const GITHUB_TOKEN = process.env.GITHUB_TOKEN
const GITHUB_USER = 'kadomatcha'; // Username Github kamu
const GITHUB_REPO = 'Uploader-File';
const GITHUB_BRANCH = 'main'; 


const upload = multer({ 
    storage: multer.memoryStorage(), 
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

app.post('/api/upload', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ status: 400, message: "Tidak ada file." });
    }

    try {
        const ext = path.extname(req.file.originalname);
        const randomStr = Math.random().toString(36).substring(2, 8) + Math.random().toString(36).substring(2, 8);
        const filename = `${randomStr}${ext}`;

        
        const fileContentBase64 = req.file.buffer.toString('base64');

        
        const githubApiUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${filename}`;

      
        await axios.put(githubApiUrl, {
            message: `Upload ${filename} via API`,
            content: fileContentBase64,
            branch: GITHUB_BRANCH
        }, {
            headers: {
                'Authorization': `token ${GITHUB_TOKEN}`,
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        
        const protocol = req.headers['x-forwarded-proto'] || req.protocol;
        const fileUrl = `${protocol}://${req.get('host')}/file/${filename}`;

        res.json({
            status: 200,
            creator: "Kadokun",
            data: { url: fileUrl, name: filename }
        });
    } catch (error) {
        console.error("Github Upload Error:", error.response ? error.response.data : error.message);
        res.status(500).json({ status: 500, message: "Gagal mengunggah ke GitHub Storage." });
    }
});


app.get('/file/:filename', async (req, res) => {
    const filename = req.params.filename;
  
    const rawUrl = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/${GITHUB_BRANCH}/${filename}`;

    try {
      
        const response = await axios.get(rawUrl, { responseType: 'arraybuffer' });
        
       
        const contentType = response.headers['content-type'] || 'application/octet-stream';
        
        res.setHeader('Content-Type', contentType);
        res.send(response.data);
    } catch (error) {
        res.status(404).json({ status: 404, message: "File tidak ditemukan di storage." });
    }
});


app.use(express.static(path.join(__dirname, 'public')));
app.use(router);

//halaman docs
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/docs', (req, res) => res.sendFile(path.join(__dirname, 'public', 'docs.html')));
app.get('/stats', (req, res) => res.sendFile(path.join(__dirname, 'public', 'stats.html')));
app.get('/docs-ai', (req, res) => res.sendFile(path.join(__dirname, 'public', 'docs-kadokun-ai.html')));
app.get('/docs-uploader', (req, res) => res.sendFile(path.join(__dirname, 'public', 'docs-uploader.html')));

// stats 
app.get('/api/stats', async (req, res) => {
    try {
        const requests = await redis.get('requests') || 0;
        const rawHistory = await redis.lrange('analytics_history', 0, -1);
        const history = rawHistory.map(x => JSON.parse(x)).reverse();
        const avgLat = history.length ? (history.reduce((a,b)=>a+b.l,0)/history.length).toFixed(0) : 0;
        const totalMem = os.totalmem(), freeMem = os.freemem(), usedMem = totalMem - freeMem, cpus = os.cpus();
        const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
        const dbInfo = await redis.info();
        const dbMemory = dbInfo.match(/used_memory_human:(.*?)\r/)?.[1] || "0B";
        const dbKeys = await redis.dbsize();

        res.json({
            requests: parseInt(requests), 
            latency: avgLat + 'ms', 
            categories: [...new Set(list.map(i=>i.category))].length,
            endpoints: list.length,
            region: serverRegion,
            analytics: history,
            db: { memory: dbMemory, keys: dbKeys },
            system: {
                cpu: cpus.length > 0 ? cpus[0].model : 'Generic CPU',
                os: `${os.type()} ${os.arch()}`,
                ram: `${(usedMem/1024/1024/1024).toFixed(2)}GB / ${(totalMem/1024/1024/1024).toFixed(2)}GB`,
                uptime: `${Math.floor(uptimeSeconds/3600)}h ${Math.floor((uptimeSeconds%3600)/60)}m`,
                load: os.loadavg()[0].toFixed(2)
            }
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/config', (req, res) => res.json(list));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
