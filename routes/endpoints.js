const express = require('express');
const router = express.Router();
require('dotenv').config();
const scrap = require('../lib/index');
const multer = require('multer');
const fs = require('fs');


// KONFIGURASI MULTER LOKAL (Khusus endpoint RemoveBG)

const upload = multer({ dest: 'uploads/' });


// DAFTAR UTAMA ENDPOINT API

const list = [
    {
        category: "AI",
        name: "AI Chat Multi",
        path: "/api/ai/aichat",
        method: "GET",
        params: [
            { name: "prompt", required: true, placeholder: "Tanyakan apapun..." },
            {
                name: "model",
                required: false,
                options: [
                    'gpt-4o-mini', 'gpt-5-nano', 'gemini', 'deepseek',
                    'claude', 'grok', 'meta-ai', 'qwen'
                ]
            }
        ],
        handler: async (req, res) => {
            const { prompt, model } = req.query;
            if (!prompt) return res.status(400).json({ status: 400 });
            
            try {
                const r = await scrap.aichat.chat(prompt, model || 'gpt-5-nano');
                res.json({ status: 200, creator: "Kadokun", data: r });
            } catch (e) {
                res.status(500).json({ status: 500, error: e.message });
            }
        }
    },
    {
        category: "AI",
        name: "Gemini AI",
        path: "/api/ai/gemini",
        method: "GET",
        params: [{ name: "prompt", required: true }],
        handler: async (req, res) => {
            const { prompt } = req.query;
            if (!prompt) return res.status(400).json({ status: 400 });
            
            try {
                const r = await scrap.gemini.ask(prompt);
                res.json({ status: 200, creator: "Kadokun", data: r });
            } catch (e) {
                res.status(500).json({ status: 500 });
            }
        }
    },
    {
        category: "Tools",
        name: "SS Website",
        path: "/api/tools/ssweb",
        method: "GET",
        params: [{ name: "url", required: true, placeholder: "google.com" }],
        handler: async (req, res) => {
            const { url } = req.query;
            if (!url) return res.status(400).json({ status: 400 });
            
            try {
                const r = await scrap.ssweb.screenshot(url);
                
                if (Buffer.isBuffer(r)) {
                    res.setHeader('Content-Type', 'image/jpeg'); 
                    return res.send(r);
                }
                
                if (r && r.buffer && r.type) {
                    res.setHeader('Content-Type', r.type);
                    return res.send(r.buffer);
                }

                if (typeof r === 'string' && r.startsWith('http')) {
                    return res.redirect(r);
                }

                res.json({ status: 200, creator: "Kadokun", data: { url: r } });
            } catch (e) {
                res.status(500).json({ status: 500, error: e.message });
            }
        }
    }
];


// INJEKSI ENDPOINT AI MODELS (Cerebras & Groq)

const cModels = [
    { n: "GPT OSS 120B", id: "gpt-oss-120b" },
    { n: "Zai GLM 4.7", id: "zai-glm-4.7" },
    { n: "Llama 3.1 8B", id: "llama3.1-8b" },
    { n: "Llama 3.3 70B", id: "llama-3.3-70b" },
    { n: "Qwen 3 32B", id: "qwen-3-32b" },
    { n: "Qwen 3 235B", id: "qwen-3-235b-a22b-instruct-2507" }
];

const gModels = [
    { n: "Groq Compound", id: "groq/compound" },
    { n: "Groq Compound Mini", id: "groq/compound-mini" },
    { n: "Llama 4 Scout 17B", id: "meta-llama/llama-4-scout-17b-16e-instruct" },
    { n: "Llama 4 Maverick 17B", id: "meta-llama/llama-4-maverick-17b-128e-instruct" },
    { n: "Llama Guard 4 12B", id: "meta-llama/llama-guard-4-12b" },
    { n: "Llama Prompt Guard 2 22M", id: "meta-llama/llama-prompt-guard-2-22m" },
    { n: "Llama Prompt Guard 2 86M", id: "meta-llama/llama-prompt-guard-2-86m" },
    { n: "Llama 3.1 8B Instant", id: "llama-3.1-8b-instant" },
    { n: "Llama 3.3 70B Versatile", id: "llama-3.3-70b-versatile" },
    { n: "Allam 2 7B", id: "allam-2-7b" },
    { n: "Kimi K2 Instruct", id: "moonshotai/kimi-k2-instruct" },
    { n: "Kimi K2 Instruct 0905", id: "moonshotai/kimi-k2-instruct-0905" },
    { n: "GPT OSS 20B", id: "openai/gpt-oss-20b" },
    { n: "GPT OSS Safeguard 20B", id: "openai/gpt-oss-safeguard-20b" }
];

const regAI = (models, client) => {
    models.forEach(model => {
        list.push({
            category: "AI",
            name: model.n,
            path: `/api/ai/${model.id.split('/').pop()}`,
            method: "GET",
            params: [
                { name: "prompt", required: true },
                { name: "system_instructions", required: false }
            ],
            handler: async (req, res) => {
                const { prompt, system_instructions } = req.query;
                if (!prompt) return res.status(400).json({ status: 400 });
                
                try {
                    const r = await client.chat(model.id, prompt, system_instructions);
                    res.json({ status: 200, creator: "Kadokun", data: r });
                } catch (e) {
                    res.status(500).json({ status: 500 });
                }
            }
        });
    });
};

regAI(cModels, scrap.cerebras);
regAI(gModels, scrap.groq);


// INJEKSI ENDPOINT WAIFU & ANIME (RANDOM IMAGE)

const waImTags = [
    "maid", "waifu", "marin-kitagawa", "mori-calliope",
    "raiden-shogun", "oppai", "selfies", "uniform", "kamisato-ayaka"
];
const waImNsfw = ["ass", "hentai", "milf", "oral", "paizuri", "ecchi", "ero"];

const waPiTags = [
    "waifu", "neko", "shinobu", "megumin", "bully", "cuddle",
    "cry", "hug", "awoo", "kiss", "lick", "pat", "smug",
    "bonk", "yeet", "blush", "smile", "wave", "highfive",
    "handhold", "nom", "bite", "glomp", "slap", "kill",
    "kick", "happy", "wink", "poke", "dance", "cringe"
];
const waPiNsfw = ["waifu", "neko", "trap", "blowjob"];

const neBeTags = [
    "neko", "waifu", "husbando", "kitsune", "lurk", "shoot",
    "sleep", "shrug", "stare", "wave", "poke", "smile",
    "peck", "wink", "blush", "smug", "tickle", "yeet",
    "think", "highfive", "feed", "bite", "bored", "nom",
    "yawn", "facepalm", "cuddle", "kick", "happy", "hug",
    "baka", "pat", "angry", "run", "nod", "nope", "kiss",
    "dance", "punch", "handshake", "slap", "cry", "pout",
    "handhold", "thumbsup", "laugh"
];

const regTag = (tags, category, source) => {
    tags.forEach(tag => {
        let name = tag.toUpperCase().replace(/-/g, ' ');
        let path = `/api/${category.toLowerCase().replace(/\s+/g, '-')}/${tag}`;
        let existsCount = list.filter(x => x.path === path).length;
        
        if (existsCount === 1) { 
            name += " V2"; 
            path += "v2"; 
        } else if (existsCount === 2) { 
            name += " V3"; 
            path += "v3"; 
        }
        
        list.push({
            category: category,
            name: name,
            path: path,
            method: "GET",
            params: [],
            handler: async (req, res) => {
                try {
                    let r;
                    if (source === 'im') r = await scrap.waifu.getBuffer(tag, category.includes("NSFW"));
                    else if (source === 'pics') r = await scrap.waifu.getPicsBuffer(category.includes("NSFW") ? "nsfw" : "sfw", tag);
                    else if (source === 'best') r = await scrap.waifu.getNekosBestBuffer(tag);
                    
                    res.setHeader('Content-Type', r.type);
                    res.send(r.buffer);
                } catch (e) {
                    res.status(500).send("Error");
                }
            }
        });
    });
};

regTag(waImTags, "Random", "im");
regTag(waImNsfw, "Random NSFW", "im");
regTag(waPiTags, "Random", "pics");
regTag(waPiNsfw, "Random NSFW", "pics");
regTag(neBeTags, "Random", "best");


// INJEKSI ENDPOINT STALKER & SEARCH

const stalkerEndpoints = [
    { name: "TikTok Stalker", path: "/api/stalk/st-tiktok", params: [{ name: "user", required: true }], handler: (q) => scrap.tiktok.stalk(q.user) },
    { name: "Instagram Stalker", path: "/api/stalk/st-instagram", params: [{ name: "user", required: true }], handler: (q) => scrap.instagram.stalk(q.user) },
    { name: "GitHub Stalker", path: "/api/stalk/st-github", params: [{ name: "user", required: true }], handler: (q) => scrap.github.stalk(q.user) }
];

const searchEndpoints = [
    { name: "Anilist Search", path: "/api/search/anilist", params: [{ name: "search", required: true }], handler: (q) => scrap.anilist.search(q.search) },
    { name: "Pinterest Search", path: "/api/search/pinterest", params: [{ name: "query", required: true }, { name: "limit", required: false }], handler: (q) => scrap.pinterest.search(q.query, q.limit) }
];

const pushDynamicEndpoints = (dataArray, category) => {
    dataArray.forEach(endpoint => {
        list.push({
            category: category,
            name: endpoint.name,
            path: endpoint.path,
            method: "GET",
            params: endpoint.params,
            handler: async (req, res) => {
                try {
                    const result = await endpoint.handler(req.query);
                    res.json({ status: 200, creator: "Kadokun", data: result });
                } catch (e) {
                    res.status(500).json({ status: 500, error: e.message });
                }
            }
        });
    });
};

pushDynamicEndpoints(stalkerEndpoints, "Stalker");
pushDynamicEndpoints(searchEndpoints, "Search");


// INJEKSI ENDPOINT LAINNYA (DOWNLOADER, TOOLS, MAKER)

const otherEndpoints = [
    {
        category: "Downloader", name: "TikTok Downloader", path: "/api/downloader/tiktok", method: "GET",
        params: [{ name: "url", required: true }],
        handler: async (req, res) => {
            const { url } = req.query;
            if (!url) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.ttdl.download(url) }); } 
            catch (e) { res.status(500).json({ status: 500 }); }
        }
    },
    {
        category: "Tools", name: "WatZatSong Genre", path: "/api/tools/watzatsong-genre", method: "GET",
        params: [{ name: "genre", required: false, placeholder: "other" }, { name: "page", required: false, placeholder: "1" }],
        handler: async (req, res) => {
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.watzatsong.getGenrePage(req.query.genre || "other", parseInt(req.query.page || "1")) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Tools", name: "WatZatSong Detail", path: "/api/tools/watzatsong-detail", method: "GET",
        params: [{ name: "id", required: true, placeholder: "123456" }],
        handler: async (req, res) => {
            if (!req.query.id) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.watzatsong.getSampleDetail(req.query.id) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Tools", name: "KBBI Search", path: "/api/tools/kbbi", method: "GET",
        params: [{ name: "kata", required: true, placeholder: "gadget" }],
        handler: async (req, res) => {
            if (!req.query.kata) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.kbbi.search(req.query.kata) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Tools", name: "Image Upscaler", path: "/api/tools/upscale", method: "GET",
        params: [{ name: "url", required: true, placeholder: "https://example.com/image.jpg" }, { name: "multiplier", required: false, placeholder: "2 or 4" }],
        handler: async (req, res) => {
            if (!req.query.url) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.upscale.upscaleFromUrl(req.query.url, req.query.multiplier || 2) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Search", name: "Sfile Search", path: "/api/search/sfile", method: "GET",
        params: [{ name: "query", required: true }, { name: "page", required: false }],
        handler: async (req, res) => {
            if (!req.query.query) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.sfile.search(req.query.query, req.query.page || 1) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Downloader", name: "Sfile Downloader", path: "/api/download/sfile", method: "GET",
        params: [{ name: "url", required: true }],
        handler: async (req, res) => {
            if (!req.query.url) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.sfile.download(req.query.url) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Tools", name: "JS Encrypt", path: "/api/tools/encrypt", method: "GET",
        params: [{ name: "code", required: true }],
        handler: async (req, res) => {
            if (!req.query.code) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, author: "Kadokun", result: await scrap.enc.simple(req.query.code) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Downloader", name: "SoundCloud Downloader", path: "/api/download/soundcloud", method: "GET",
        params: [{ name: "url", required: true }],
        handler: async (req, res) => {
            if (!req.query.url) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.soundclouddl.download(req.query.url) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "AI", name: "Claude AI", path: "/api/ai/claude", method: "GET",
        params: [{ name: "prompt", required: true }],
        handler: async (req, res) => {
            if (!req.query.prompt) return res.status(400).json({ status: 400 });
            try { res.json({ status: 200, creator: "Kadokun", data: await scrap.claude.ask(req.query.prompt) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Maker", name: "Maket Brat Generator", path: "/api/maker/brat", method: "GET",
        params: [{ name: "text", required: true }],
        handler: async (req, res) => {
            if (!req.query.text) return res.status(400).json({ status: 400 });
            try {
                const r = await scrap.brat.generate(req.query.text);
                res.setHeader('Content-Type', r.type);
                res.send(r.buffer);
            } catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Search", name: "Spotify Search", path: "/api/search/spotify", method: "GET",
        params: [{ name: "query", required: false }, { name: "url", required: false }],
        handler: async (req, res) => {
            const { query, url } = req.query;
            if (!query && !url) return res.status(400).json({ status: 400, message: "Parameter query atau url diperlukan" });
            try {
                let result = query ? await scrap.spotify.search(query) : await scrap.spotify.getInfo(url);
                res.json({ status: result.status ? 200 : 500, creator: "Kadokun", ...result });
            } catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Downloader", name: "Spotify Downloader", path: "/api/downloader/spotify", method: "GET",
        params: [{ name: "url", required: true }],
        handler: async (req, res) => {
            if (!req.query.url) return res.status(400).json({ status: 400, message: "Parameter url diperlukan" });
            try {
                const result = await scrap.spotifydl.download(req.query.url);
                res.json({ status: result.status ? 200 : 500, creator: "Kadokun", ...result });
            } catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Maker", name: "Maket Brat Video Generator", path: "/api/maker/bratvid", method: "GET",
        params: [{ name: "text", required: true }],
        handler: async (req, res) => {
            if (!req.query.text) return res.status(400).json({ status: 400 });
            try {
                const r = await scrap.bratvid.generate(req.query.text);
                res.setHeader('Content-Type', 'image/gif');
                res.setHeader('Content-Disposition', 'inline');
                res.send(r.buffer);
            } catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Search", name: "PusatFilm Search", path: "/api/search/pusatfilm", method: "GET",
        params: [{ name: "query", required: true }],
        handler: async (req, res) => {
            if (!req.query.query) return res.status(400).json({ status: 400, message: "Query required" });
            try { res.json({ status: 200, creator: "Kadokun", results: await scrap.pusatfilm.search(req.query.query) }); } 
            catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    },
    {
        category: "Search", name: "PusatFilm Comments", path: "/api/search/pusatfilm/comments", method: "GET",
        params: [{ name: "pageKey", required: true }],
        handler: async (req, res) => {
            if (!req.query.pageKey) return res.status(400).json({ status: 400 });
            try {
                const data = await scrap.pusatfilm.comments(req.query.pageKey);
                res.json({ status: 200, creator: "Kadokun", ...data });
            } catch (e) { res.status(500).json({ status: 500, message: e.message }); }
        }
    }
];

// Mendaftarkan Other Endpoints ke Array List Utama
otherEndpoints.forEach(endpoint => list.push(endpoint));


// ENDPOINT KHUSUS: REMOVE BACKGROUND (MULTER POST)

list.push({
    category: "Tools",
    name: "Remove Background",
    path: "/api/tools/removebg",
    method: "POST",
    upload: upload.single('image'), 
    params: [
        { name: "image", required: true, type: "file", placeholder: "Pilih file gambar" } 
    ],
    handler: async (req, res) => {
        if (!req.file) {
            return res.status(400).json({ status: 400, message: "Image required" });
        }
        
        const filePath = req.file.path;
        
        try {
            const r = await scrap.removebg.generate(filePath);
            res.setHeader('Content-Type', r.type);
            res.setHeader('Content-Disposition', 'inline');
            res.send(r.buffer);
        } catch (e) {
            console.error(e);
            res.status(500).json({ status: 500, message: "Internal Server Error: " + e.message });
        } finally {
            // Hapus file sementara setelah diproses atau terjadi error
            try {
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            } catch (err) {
                console.error("Gagal menghapus file sementara:", err);
            }
        }
    }
});


// LOOPING ROUTER (PENDAFTARAN ENDPOINT KE EXPRESS)

list.forEach(api => {
    const method = api.method.toLowerCase();
    if (api.upload) {
        // Jika endpoint punya properti upload (butuh middleware Multer)
        router[method](api.path, api.upload, api.handler);
    } else {
        // Endpoint reguler
        router[method](api.path, api.handler);
    }
});

module.exports = { router, list };
