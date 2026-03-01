let apiData = [];
const domain = window.location.origin;

// Ikon-ikon UI
const icons = {
    requests: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" stroke-width="2.5"/></svg>`,
    latency: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2.5"/></svg>`,
    endpoints: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16m-7 6h7" stroke-width="2.5"/></svg>`,
    categories: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" stroke-width="2.5"/></svg>`,
    dash: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" stroke-width="2"/></svg>`,
    copy: `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" stroke-width="2.5"/></svg>`,
    dl: `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>`,
    check: `<svg class="w-3.5 h-3.5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>`,
    trash: `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>`,
    exe: `<svg class="w-3.5 h-3.5 text-yellow-400" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>`,
    visit: `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>`
};

// Inisialisasi awal ngambil data list API
async function init() {
    try {
        const [cfg, sts] = await Promise.all([
            fetch('/api/config').then(r => r.json()),
            fetch('/api/stats').then(r => r.json())
        ]);
        apiData = cfg;
        renderSidebar();
        renderStats(sts);
    } catch (err) {
        console.error("Gagal melakukan inisialisasi:", err);
    }
}

// Bikin UI Stats di halaman Dashboard Utama
function renderStats(sts) {
    const container = document.getElementById('dash-content');
    if (!container) return;
    const items = [
        { l: 'Requests', v: sts.requests, i: icons.requests },
        { l: 'Latency', v: sts.latency, i: icons.latency },
        { l: 'Endpoints', v: sts.endpoints, i: icons.endpoints },
        { l: 'Categories', v: sts.categories, i: icons.categories }
    ];
    container.innerHTML = items.map(it => `
        <div class="dash-card">
            <div class="flex justify-between items-center mb-4">
                <p class="text-[10px] font-black uppercase opacity-40 tracking-widest">${it.l}</p>
                <div class="p-2 border border-black">${it.i}</div>
            </div>
            <p class="text-3xl font-bold tracking-tighter">${it.v}</p>
        </div>
    `).join('');
}

// Bikin List Kategori di Sidebar
function renderSidebar() {
    const cats = [...new Set(apiData.map(i => i.category))];
    const catListEl = document.getElementById('cat-list');
    catListEl.innerHTML = cats.map(c => {
        const count = apiData.filter(i => i.category === c).length;
        return `<div class="nav-link cat-trigger" data-cat="${c}">
                <span>📂 ${c}</span>
                <span class="text-[9px] bg-black text-white px-1.5 py-0.5 border border-black font-black ml-auto">${count}</span>
            </div>`;
    }).join('');
    
    // Bind click event
    document.querySelectorAll('.cat-trigger').forEach(el => {
        el.onclick = (e) => switchView('cat', e.currentTarget.dataset.cat, e.currentTarget);
    });

    // Binding tombol kembali ke dashboard
    document.getElementById('btn-dash').onclick = (e) => switchView('dashboard', '', e.currentTarget);
}

// Pergantian Tampilan Dashboard / List Kategori API
function switchView(type, name = '', target = null) {
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    if (target) target.classList.add('active');
    
    document.getElementById('view-dash').classList.toggle('hidden', type !== 'dashboard');
    document.getElementById('view-cat').classList.toggle('hidden', type !== 'cat');
    
    if (type === 'cat') {
        const filtered = apiData.filter(i => i.category === name);
        document.getElementById('cat-title').innerText = name;
        document.getElementById('cat-label').innerText = `Total Endpoints: ${filtered.length}`;
        renderEnds(filtered);
    }
    // Jika di layar HP, otomatis tutup sidebar setelah klik menu
    if (window.innerWidth < 1024 && document.getElementById('sidebar').classList.contains('active')) toggleSidebar();
}

// Toggle buka tutup Sidebar (HP)
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
    document.getElementById('overlay').classList.toggle('active');
}

// Toggle buka tutup Card per Endpoint
function toggleAcc(idx) {
    const box = document.getElementById(`box-${idx}`);
    const ico = document.getElementById(`ico-${idx}`);
    if (box.classList.contains('hidden')) {
        box.classList.remove('hidden');
        ico.classList.add('rotate-180');
    } else {
        box.classList.add('hidden');
        ico.classList.remove('rotate-180');
    }
}

// Bikin Struktur URL dari Inputan User
function buildRequestUrl(api, idx, encode = false) {
    const paramsList = api.params.filter(p => p.type !== 'file').map(p => {
        const inputEl = document.getElementById(`in-${idx}-${p.name}`);
        let val = inputEl ? inputEl.value : '';
        if (p.name === 'url' && api.path.includes('ssweb') && val && !val.startsWith('http')) val = 'https://' + val;
        val = encode ? encodeURIComponent(val) : val.replace(/\s+/g, '+');
        return `${p.name}=${val}`;
    });
    const query = paramsList.join('&');
    return `${api.path}${query ? '?' + query : ''}`;
}

// Merender Daftar Endpoint dalam suatu kategori
function renderEnds(list) {
    document.getElementById('end-list').innerHTML = list.map((api, i) => {
        const method = (api.method || 'GET').toUpperCase();
        // Cek jika API balikin gambar (buffer)
        const isImg = ["Random", "Random NSFW", "Maker"].includes(api.category) || api.path.includes("/maker/") || api.path.includes("/ssweb") || api.path.includes("removebg");
            
        return `
        <div class="endpoint-card">
            <div class="endpoint-header" onclick="toggleAcc(${i})">
                <div class="flex items-center gap-2">
                    <span class="badge-mini ${method === 'POST' ? 'bg-blue-600' : 'bg-black'} text-white">${method}</span>
                    <span class="font-bold text-[11px] uppercase tracking-tight">${api.name}</span>
                </div>
                <svg id="ico-${i}" class="w-3 h-3 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" stroke-width="3"/></svg>
            </div>
            
            <div id="box-${i}" class="hidden p-5 border-t border-black bg-white">
                <p class="text-[9px] font-black uppercase mb-1 opacity-30">Endpoint Path</p>
                <div class="box-container mb-6">
                    <div class="scroll-wrapper">
                        <span id="url-${i}">${domain}${api.path}${method === 'GET' && api.params.length ? '?...' : ''}</span>
                    </div>
                    <button class="copy-fixed-single btn-copy" data-target="url-${i}">${icons.copy}</button>
                </div>
                
                <div class="space-y-4 mb-6">
                    ${api.params.length ? '<p class="text-[9px] font-black uppercase opacity-30 tracking-widest">Parameters</p>' : ''}
                    ${api.params.map(p => `
                        <div>
                            <label class="text-[10px] font-black uppercase block mb-1">${p.name}</label>
                            ${p.type === 'file' ? `
                                <div class="flex flex-col gap-1 mt-1">
                                    <label for="in-${i}-${p.name}" class="w-full bg-black text-white text-[10px] font-black uppercase py-3 border border-black flex items-center justify-center gap-2 cursor-pointer hover:bg-white hover:text-black transition-colors active:scale-95 text-center">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                                        Upload Gambar (Max 50MB)
                                    </label>
                                    <input class="p-input hidden" data-idx="${i}" data-path="${api.path}" id="in-${i}-${p.name}" type="file" accept="image/*" onchange="document.getElementById('fname-${i}-${p.name}').innerText = this.files[0] ? this.files[0].name : 'Belum ada file terpilih'">
                                    <div id="fname-${i}-${p.name}" class="text-[9px] font-bold opacity-50 uppercase tracking-widest truncate mt-1">Belum ada file terpilih</div>
                                </div>
                            ` : p.options ? `
                                <div class="relative custom-select-wrapper">
                                    <select class="p-input w-full border border-black p-2.5 text-[11px] outline-none bg-gray-50/50 focus:bg-white appearance-none transition" data-idx="${i}" data-path="${api.path}">
                                        ${p.options.map(opt => `<option value="${opt}">${opt.toUpperCase()}</option>`).join('')}
                                    </select>
                                </div>
                            ` : `
                                <input class="p-input w-full border border-black p-2.5 text-[11px] outline-none bg-gray-50/50 focus:bg-white transition" data-idx="${i}" data-path="${api.path}" id="in-${i}-${p.name}" type="text" placeholder="${p.placeholder || 'Masukkan value...'}">
                            `}
                        </div>
                    `).join('')}
                    
                    <div class="flex gap-2 mt-4">
                        <button class="exe-btn flex-1 bg-black text-white font-bold text-[10px] py-3 border border-black flex items-center justify-center gap-2 active:scale-95 transition-transform" data-idx="${i}" data-path="${api.path}" data-isimg="${isImg}">${icons.exe} EXECUTE</button>
                        <button class="visit-btn flex-1 bg-white text-black font-bold text-[10px] py-3 border border-black flex items-center justify-center gap-2 active:scale-95 transition-transform" data-idx="${i}" data-path="${api.path}">${icons.visit} VISIT</button>
                    </div>
                </div>
                
                <div class="flex justify-between items-center mb-1 bg-gray-50 p-1 px-2 border-x border-t border-black">
                    <div id="stat-part-${i}" class="text-[10px] font-black uppercase tracking-tighter">STATUS: <span class="text-gray-400">WAITING</span></div>
                    <div id="lat-part-${i}" class="text-[10px] font-black uppercase tracking-tighter w-24 text-right font-mono">LATENCY: 0ms</div>
                </div>
                
                <div class="aspect-square relative border-2 border-black bg-white overflow-hidden">
                    <div class="p-4 h-full overflow-auto text-[11px] font-mono leading-relaxed flex items-center justify-center" id="res-content-${i}">
                        <pre id="res-${i}" class="text-gray-400 italic font-mono w-full text-left">// Awaiting execution...</pre>
                    </div>
                    <div class="absolute top-2 right-2 flex gap-1.5" id="tools-${i}">
                        <button class="btn-tool-res bg-white p-1 border border-black hover:bg-gray-100" data-action="clear" data-idx="${i}" data-target="res-${i}">${icons.trash}</button>
                        <button class="btn-tool-res bg-white p-1 border border-black hover:bg-gray-100" data-action="${isImg ? 'dl' : 'copy'}" data-idx="${i}" data-target="res-${i}">${isImg ? icons.dl : icons.copy}</button>
                    </div>
                </div>
            </div>
        </div>`;
    }).join('');
    
    attachLogic();
}

function attachLogic() {
    // Handler ganti input ngerubah tulisan link
    document.querySelectorAll('.p-input').forEach(input => {
        input.oninput = (e) => {
            const { idx, path } = e.target.dataset;
            const api = apiData.find(a => a.path === path);
            if ((api.method || 'GET').toUpperCase() === 'GET') {
                document.getElementById(`url-${idx}`).innerText = `${domain}${buildRequestUrl(api, idx, false)}`;
            }
        };
        if (input.tagName === 'SELECT') input.dispatchEvent(new Event('input'));
    });

    // Handler Visit link pake tab baru
    document.querySelectorAll('.visit-btn').forEach(btn => {
        btn.onclick = (e) => {
            const { idx, path } = e.currentTarget.dataset;
            const api = apiData.find(a => a.path === path);
            window.open(`${domain}${buildRequestUrl(api, idx, true)}`, '_blank');
        };
    });

    // Handler klik EXECUTE
    document.querySelectorAll('.exe-btn').forEach(btn => {
        btn.onclick = async (e) => {
            const { idx, path } = e.currentTarget.dataset;
            const isImg = e.currentTarget.dataset.isimg === "true";
            const api = apiData.find(a => a.path === path);
            const method = (api.method || 'GET').toUpperCase();
            const contentEl = document.getElementById(`res-content-${idx}`);
            const statPart = document.getElementById(`stat-part-${idx}`);
            const latPart = document.getElementById(`lat-part-${idx}`);
            const toolsDiv = document.getElementById(`tools-${idx}`);
            
            let fetchUrl = `${domain}${buildRequestUrl(api, idx, true)}`;
            let fetchOptions = { method: method, headers: {} };
            let hasFileSizeError = false;

            // Logika API untuk method POST
            if (method === 'POST') {
                const hasFile = api.params.some(p => p.type === 'file');
                
                if (hasFile) {
                    const formData = new FormData();
                    api.params.forEach(p => {
                        const inputEl = document.getElementById(`in-${idx}-${p.name}`);
                        if (inputEl) {
                            if (p.type === 'file' && inputEl.files.length > 0) {
                                const file = inputEl.files[0];
                                // CEK UKURAN FILE MAX 50MB (50 * 1024 * 1024 bytes)
                                if (file.size > 50 * 1024 * 1024) {
                                    hasFileSizeError = true;
                                }
                                formData.append(p.name, file);
                            } else if (p.type !== 'file') {
                                formData.append(p.name, inputEl.value);
                            }
                        }
                    });

                    if (hasFileSizeError) {
                        statPart.innerHTML = `STATUS: <span class="text-red-500">ERROR</span>`;
                        contentEl.innerHTML = `<pre id="res-${idx}" class="text-red-500 font-mono text-[11px] leading-relaxed w-full text-left">Gagal: Ukuran file melebihi batas maksimal (50MB)!</pre>`;
                        return; // Hentikan proses fetch
                    }

                    fetchOptions.body = formData; // Biarkan browser ngeset boundary
                } else {
                    const payload = {};
                    api.params.forEach(p => {
                        const inputEl = document.getElementById(`in-${idx}-${p.name}`);
                        if (inputEl) payload[p.name] = inputEl.value;
                    });
                    fetchOptions.headers['Content-Type'] = 'application/json';
                    fetchOptions.body = JSON.stringify(payload);
                }
                // Override fetchUrl krn parameter ikut ditaruh di Body
                fetchUrl = `${domain}${api.path}`;
            }

            // Animasi Loading (Dimulai setelah pengecekan file selesai dan aman)
            contentEl.innerHTML = `<div class="shimmer w-full h-full bg-gray-200 animate-pulse"></div>`;
            statPart.innerHTML = `STATUS: <span class="text-blue-500">PENDING</span>`;
            let latInt = setInterval(() => { latPart.innerHTML = `LATENCY: ${Math.floor(Math.random() * 500)}ms`; }, 50);
            const start = Date.now();

            try {
                // Mulai Nembak Server
                const r = await fetch(fetchUrl, fetchOptions);
                clearInterval(latInt);
                latPart.innerHTML = `LATENCY: ${Date.now() - start}ms`;

                if (!r.ok) {
                    throw new Error(`${r.status} ${r.statusText}`);
                }

                // Ekstrak Header buat nentuin Tipe Data
                const contentType = r.headers.get("content-type");
                
                // KALAU BALIKANNYA GAMBAR / BUFFER
                if (contentType && contentType.includes("image/")) {
                    const blob = await r.blob();
                    const imgUrl = URL.createObjectURL(blob);
                    
                    contentEl.innerHTML = `<img src="${imgUrl}" id="img-res-${idx}" class="w-full h-full object-contain">`;
                    statPart.innerHTML = `STATUS: <span class="text-green-600">200 OK</span>`;
                    
                    // Ganti icon Copy jadi icon Download
                    toolsDiv.innerHTML = `
                        <button class="btn-tool-res bg-white p-1 border border-black hover:bg-gray-100" data-action="clear" data-idx="${idx}" data-target="res-${idx}">${icons.trash}</button>
                        <a href="${imgUrl}" download="result-${Date.now()}.png" class="btn-tool-res bg-white p-1 border border-black hover:bg-gray-100 inline-block">${icons.dl}</a>
                    `;
                } 
                // KALAU BALIKANNYA JSON ATAU TEKS
                else {
                    const d = await r.json();
                    contentEl.innerHTML = `<pre id="res-${idx}" class="font-mono text-[11px] leading-relaxed w-full text-left">${JSON.stringify(d, null, 2)}</pre>`;
                    statPart.innerHTML = `STATUS: <span class="text-green-600">200 OK</span>`;
                    
                    toolsDiv.innerHTML = `
                        <button class="btn-tool-res bg-white p-1 border border-black hover:bg-gray-100" data-action="clear" data-idx="${idx}" data-target="res-${idx}">${icons.trash}</button>
                        <button class="btn-tool-res bg-white p-1 border border-black hover:bg-gray-100 btn-copy" data-target="res-${idx}">${icons.copy}</button>
                    `;
                    bindToolButtons();
                }

            } catch (err) {
                // PENANGANAN ERROR
                clearInterval(latInt);
                statPart.innerHTML = `STATUS: <span class="text-red-500">ERROR</span>`;
                contentEl.innerHTML = `<pre id="res-${idx}" class="text-red-500 font-mono text-[11px] leading-relaxed w-full text-left">${err.message}</pre>`;
            }
        };
    });

    bindToolButtons();
}

function bindToolButtons() {
    // Fungsi khusus nge-klik icon hapus / bersihin output
    document.querySelectorAll('.btn-tool-res').forEach(btn => {
        btn.onclick = (e) => {
            const { action, idx } = e.currentTarget.dataset;
            if (action === 'clear') {
                const el = document.getElementById(`res-content-${idx}`);
                el.innerHTML = `<pre id="res-${idx}" class="text-gray-400 italic font-mono w-full text-left">// Awaiting execution...</pre>`;
                document.getElementById(`stat-part-${idx}`).innerHTML = `STATUS: <span class="text-gray-400">WAITING</span>`;
                document.getElementById(`lat-part-${idx}`).innerHTML = `LATENCY: 0ms`;
                
                // Balikin ke bentuk icon default
                const toolsDiv = document.getElementById(`tools-${idx}`);
                const isImg = e.currentTarget.dataset.isimg === "true";
                toolsDiv.innerHTML = `
                    <button class="btn-tool-res bg-white p-1 border border-black hover:bg-gray-100" data-action="clear" data-idx="${idx}" data-target="res-${idx}">${icons.trash}</button>
                    <button class="btn-tool-res bg-white p-1 border border-black hover:bg-gray-100 btn-copy" data-target="res-${idx}">${isImg ? icons.dl : icons.copy}</button>
                `;
                bindToolButtons();
            }
        };
    });

    document.querySelectorAll('.btn-copy, .copy-fixed-single').forEach(btn => {
        btn.onclick = (e) => {
            const targetId = e.currentTarget.dataset.target;
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                const text = targetEl.innerText || targetEl.textContent;
                navigator.clipboard.writeText(text);
                
                const oldHTML = e.currentTarget.innerHTML;
                e.currentTarget.innerHTML = icons.check;
                setTimeout(() => { e.currentTarget.innerHTML = oldHTML; }, 1000);
            }
        };
    });
}

init();
