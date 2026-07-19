document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initCharCounts();
  updateSchemaForm();
});

// ==================== NAVIGATION ====================
function initNav() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  const navItems = document.querySelectorAll('.nav-link');

  toggle.addEventListener('click', () => links.classList.toggle('open'));

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      links.classList.remove('open');
    });
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(n => n.classList.remove('active'));
        const link = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (link) link.classList.add('active');
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.tool-section').forEach(s => observer.observe(s));
}

// ==================== CHAR COUNTS ====================
function initCharCounts() {
  const title = document.getElementById('metaTitle');
  const desc = document.getElementById('metaDesc');
  const titleCount = document.getElementById('metaTitleCount');
  const descCount = document.getElementById('metaDescCount');

  title.addEventListener('input', () => {
    const len = title.value.length;
    titleCount.textContent = `${len}/60`;
    titleCount.className = 'char-count' + (len > 60 ? ' danger' : len > 50 ? ' warn' : '');
  });

  desc.addEventListener('input', () => {
    const len = desc.value.length;
    descCount.textContent = `${len}/160`;
    descCount.className = 'char-count' + (len > 160 ? ' danger' : len > 140 ? ' warn' : '');
  });
}

// ==================== COPY OUTPUT ====================
function copyOutput(outputId) {
  const code = document.querySelector(`#${outputId} code`);
  navigator.clipboard.writeText(code.textContent).then(() => {
    const btn = document.querySelector(`#${outputId} .btn-sm`);
    const orig = btn.textContent;
    btn.textContent = '✅ Copied!';
    setTimeout(() => btn.textContent = orig, 1500);
  });
}

// ==================== META TAG GENERATOR ====================
function generateMetaTags() {
  const title = document.getElementById('metaTitle').value.trim();
  const desc = document.getElementById('metaDesc').value.trim();
  const keywords = document.getElementById('metaKeywords').value.trim();
  const author = document.getElementById('metaAuthor').value.trim();
  const url = document.getElementById('metaUrl').value.trim();
  const image = document.getElementById('metaImage').value.trim();
  const robots = document.getElementById('metaRobots').value;
  const lang = document.getElementById('metaLang').value;

  let output = '';
  output += `<title>${esc(title)}</title>\n`;
  output += `<meta name="description" content="${esc(desc)}">\n`;
  if (keywords) output += `<meta name="keywords" content="${esc(keywords)}">\n`;
  if (author) output += `<meta name="author" content="${esc(author)}">\n`;
  output += `<meta name="robots" content="${robots}">\n`;
  output += `<meta name="viewport" content="width=device-width, initial-scale=1.0">\n`;
  output += `<link rel="canonical" href="${esc(url)}">\n\n`;
  output += `<!-- Open Graph / Facebook -->\n`;
  output += `<meta property="og:type" content="website">\n`;
  output += `<meta property="og:url" content="${esc(url)}">\n`;
  output += `<meta property="og:title" content="${esc(title)}">\n`;
  output += `<meta property="og:description" content="${esc(desc)}">\n`;
  if (image) output += `<meta property="og:image" content="${esc(image)}">\n`;
  output += `<meta property="og:locale" content="${lang === 'id' ? 'id_ID' : 'en_US'}">\n\n`;
  output += `<!-- Twitter Card -->\n`;
  output += `<meta name="twitter:card" content="summary_large_image">\n`;
  output += `<meta name="twitter:title" content="${esc(title)}">\n`;
  output += `<meta name="twitter:description" content="${esc(desc)}">\n`;
  if (image) output += `<meta name="twitter:image" content="${esc(image)}">\n`;

  const out = document.getElementById('metaOutput');
  document.getElementById('metaCode').textContent = output;
  out.style.display = 'block';
  out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ==================== SERP PREVIEW ====================
function updateSerpPreview() {
  const title = document.getElementById('serpTitle').value.trim() || 'Judul Halaman - Contoh Website';
  const url = document.getElementById('serpUrl').value.trim() || 'https://example.com/halaman';
  const desc = document.getElementById('serpDesc').value.trim() || 'Deskripsi halaman akan muncul di sini. Idealnya 150-160 karakter.';

  document.getElementById('serpPreviewTitle').textContent = title;
  const displayUrl = url.replace(/^https?:\/\//, '').replace(/\/$/, '').replace(/\//g, ' › ');
  document.getElementById('serpPreviewUrl').textContent = displayUrl;
  document.getElementById('serpPreviewDesc').textContent = desc;

  let tips = '';
  if (title.length > 60) tips += `<div class="tip-bad">⚠ Title terlalu panjang (${title.length}/60) - akan terpotong di Google</div>`;
  else if (title.length < 30) tips += `<div class="tip-warn">⚠ Title terlalu pendek (${title.length}/60)</div>`;
  else tips += `<div class="tip-ok">✓ Title length optimal (${title.length}/60)</div>`;

  if (desc.length > 160) tips += `<div class="tip-bad">⚠ Description terlalu panjang (${desc.length}/160) - akan terpotong</div>`;
  else if (desc.length < 120) tips += `<div class="tip-warn">⚠ Description terlalu pendek (${desc.length}/160) - idealnya 120-160</div>`;
  else tips += `<div class="tip-ok">✓ Description length optimal (${desc.length}/160)</div>`;

  document.getElementById('serpTips').innerHTML = tips;
}

// ==================== KEYWORD DENSITY ====================
function checkKeywordDensity() {
  const keyword = document.getElementById('kdKeyword').value.trim().toLowerCase();
  const text = document.getElementById('kdText').value.trim();

  if (!keyword || !text) return alert('Masukkan keyword dan teks');

  const words = text.toLowerCase().match(/\b[\w']+\b/g) || [];
  const totalWords = words.length;

  const keywordLower = keyword.toLowerCase();
  const textLower = text.toLowerCase();

  const regex = new RegExp(escapeRegex(keywordLower), 'gi');
  const phraseMatches = textLower.match(regex) || [];
  const phraseCount = phraseMatches.length;

  const kwWords = keywordLower.split(/\s+/).filter(w => w.length > 2);

  let html = '<table class="link-table">';
  html += '<tr><th>Metric</th><th>Value</th></tr>';
  html += `<tr><td>Total Kata</td><td>${totalWords}</td></tr>`;
  html += `<tr><td>Keyword Dicari</td><td>"${esc(keyword)}"</td></tr>`;
  html += `<tr><td>Kemunculan Phrase</td><td>${phraseCount} kali</td></tr>`;

  const density = totalWords > 0 ? ((phraseCount * kwWords.length) / totalWords * 100).toFixed(2) : 0;
  let status = '✅ Normal';
  if (density > 3) status = '🔴 Terlalu Tinggi (Keyword Stuffing)';
  else if (density > 2.5) status = '🟡 Agak Tinggi';
  else if (density < 0.5 && phraseCount > 0) status = '🟡 Terlalu Rendah';

  html += `<tr><td>Keyword Density</td><td><strong>${density}%</strong> ${status}</td></tr>`;

  const freq = {};
  words.forEach(w => { if (w.length > 3) freq[w] = (freq[w] || 0) + 1; });
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 15);

  html += '<tr><td colspan="2" style="padding-top:1rem;"><strong>Top 15 Kata:</strong></td></tr>';
  sorted.forEach(([word, count]) => {
    const pct = ((count / totalWords) * 100).toFixed(2);
    html += `<tr><td>${word}</td><td>${count} (${pct}%)</td></tr>`;
  });
  html += '</table>';

  document.getElementById('kdResult').innerHTML = html;
  show('kdOutput');
}

// ==================== SEO SCORE ====================
function analyzeSeoScore() {
  const title = document.getElementById('seoTitle').value.trim();
  const desc = document.getElementById('seoDesc').value.trim();
  const keyword = document.getElementById('seoKeyword').value.trim().toLowerCase();
  const content = document.getElementById('seoContent').value.trim();
  const url = document.getElementById('seoUrl').value.trim();

  if (!content) return alert('Masukkan konten untuk dianalisis');

  const checks = [];
  let score = 0;

  if (title) {
    if (title.length >= 30 && title.length <= 60) {
      checks.push({ pass: true, text: `Title length OK (${title.length} chars)` });
      score += 15;
    } else {
      checks.push({ pass: false, text: `Title length ${title.length} chars (ideal: 30-60)` });
      score += 5;
    }
    if (keyword && title.toLowerCase().includes(keyword)) {
      checks.push({ pass: true, text: 'Keyword ditemukan di Title' });
      score += 10;
    } else if (keyword) {
      checks.push({ pass: false, text: 'Keyword TIDAK ditemukan di Title' });
    }
  } else {
    checks.push({ pass: false, text: 'Title kosong' });
  }

  if (desc) {
    if (desc.length >= 120 && desc.length <= 160) {
      checks.push({ pass: true, text: `Description length OK (${desc.length} chars)` });
      score += 15;
    } else {
      checks.push({ pass: false, text: `Description length ${desc.length} chars (ideal: 120-160)` });
      score += 5;
    }
    if (keyword && desc.toLowerCase().includes(keyword)) {
      checks.push({ pass: true, text: 'Keyword ditemukan di Description' });
      score += 10;
    } else if (keyword) {
      checks.push({ pass: false, text: 'Keyword TIDAK ditemukan di Description' });
    }
  } else {
    checks.push({ pass: false, text: 'Description kosong' });
  }

  const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;
  if (wordCount >= 300) {
    checks.push({ pass: true, text: `Word count cukup (${wordCount} kata)` });
    score += 10;
  } else if (wordCount >= 100) {
    checks.push({ pass: null, text: `Word count minim (${wordCount} kata, ideal: 300+)` });
    score += 5;
  } else {
    checks.push({ pass: false, text: `Word count terlalu sedikit (${wordCount} kata)` });
  }

  if (keyword) {
    const kwRegex = new RegExp(escapeRegex(keyword), 'gi');
    const kwCount = (content.toLowerCase().match(kwRegex) || []).length;
    if (kwCount >= 3) {
      checks.push({ pass: true, text: `Keyword muncul ${kwCount} kali di konten` });
      score += 10;
    } else if (kwCount >= 1) {
      checks.push({ pass: null, text: `Keyword hanya muncul ${kwCount} kali (ideal: 3+)` });
      score += 5;
    } else {
      checks.push({ pass: false, text: 'Keyword TIDAK ditemukan di konten' });
    }
  }

  const hasH1 = /<h1[\s>]/i.test(content);
  const hasH2 = /<h2[\s>]/i.test(content);
  if (hasH1) { checks.push({ pass: true, text: 'H1 tag ditemukan' }); score += 5; }
  if (hasH2) { checks.push({ pass: true, text: 'H2 tag ditemukan' }); score += 5; }

  if (url) {
    if (url.includes(keyword.replace(/\s+/g, '-'))) {
      checks.push({ pass: true, text: 'Keyword ditemukan di URL' });
      score += 10;
    } else {
      checks.push({ pass: null, text: 'Keyword tidak ada di URL' });
    }
    if (url.length <= 75) {
      checks.push({ pass: true, text: 'URL length OK' });
      score += 5;
    } else {
      checks.push({ pass: false, text: `URL terlalu panjang (${url.length} chars)` });
    }
  }

  const imgCount = (content.match(/<img[\s>]/gi) || []).length;
  if (imgCount > 0) {
    const hasAlt = (content.match(/alt=["'][^"']+["']/gi) || []).length;
    if (hasAlt >= imgCount) {
      checks.push({ pass: true, text: `Semua ${imgCount} gambar punya alt text` });
      score += 5;
    } else {
      checks.push({ pass: false, text: `${imgCount - hasAlt} gambar tanpa alt text` });
    }
  }

  const pCount = (content.match(/<p[\s>]/gi) || []).length;
  if (pCount > 0) {
    checks.push({ pass: true, text: `${pCount} paragraf ditemukan` });
    score += 5;
  }

  score = Math.min(100, Math.max(0, score));

  let html = '';
  html += `<div class="seo-score-display">`;
  html += `<div class="score-circle ${score >= 70 ? 'good' : score >= 40 ? 'ok' : 'bad'}">${score}</div>`;
  html += `<div class="score-label">${score >= 70 ? 'Bagus!' : score >= 40 ? 'Perlu Perbaikan' : 'Sangat Perlu Perbaikan'}</div>`;
  html += `</div>`;
  html += `<ul class="seo-checks">`;
  checks.forEach(c => {
    const icon = c.pass === true ? '✅' : c.pass === false ? '❌' : '⚠️';
    const cls = c.pass === true ? 'check-pass' : c.pass === false ? 'check-fail' : 'check-warn';
    html += `<li><span class="${cls}">${icon}</span> ${c.text}</li>`;
  });
  html += `</ul>`;

  document.getElementById('seoResult').innerHTML = html;
  show('seoOutput');
}

// ==================== KEYWORD RESEARCH TOOL ====================
function generateKeywords() {
  const seed = document.getElementById('krSeed').value.trim().toLowerCase();
  const intent = document.getElementById('krIntent').value;
  const location = document.getElementById('krLocation').value;

  if (!seed) return alert('Masukkan seed keyword');

  const seedWords = seed.split(/\s+/);
  const isId = location === 'id';

  const modifiers = {
    info: isId
      ? ['cara', 'tutorial', 'panduan', 'tips', 'apa itu', 'mengapa', 'contoh', 'definisi', 'penjelasan', 'manfaat']
      : ['how to', 'guide', 'tutorial', 'what is', 'why', 'examples', 'definition', 'explanation', 'benefits', 'tips'],
    commercial: isId
      ? ['terbaik', 'terbaru', 'review', 'perbandingan', 'rekomendasi', 'vs', 'harga', 'murah', 'premium', 'gratongan']
      : ['best', 'top', 'review', 'comparison', 'recommendation', 'vs', 'price', 'cheap', 'premium', 'free'],
    transactional: isId
      ? ['beli', 'order', 'daftar', 'download', 'promo', 'diskon', '券码', 'checkout', 'subscribe', 'booking']
      : ['buy', 'order', 'register', 'download', 'promo', 'discount', 'coupon', 'checkout', 'subscribe', 'booking'],
    navigational: isId
      ? [`${seed} login`, `${seed} alternatif`, `${seed} website`, `${seed} app`, `${seed} login mobile`]
      : [`${seed} login`, `${seed} alternative`, `${seed} website`, `${seed} app`, `${seed} login mobile`]
  };

  const longTailPrefixes = isId
    ? ['cara', 'tips', 'panduan lengkap', 'cara mudah', 'cara cepat', 'tutorial', 'bagaimana', 'mengapa', 'kapan', 'apa itu']
    : ['how to', 'tips', 'complete guide', 'easy way', 'quick', 'tutorial', 'how do', 'why', 'when', 'what is'];

  const longTailSuffixes = isId
    ? ['untuk pemula', '2026', 'gratis', 'mudah', 'efektif', 'terbaru', 'lengkap', 'step by step', 'dari nol', 'profesional']
    : ['for beginners', '2026', 'free', 'easy', 'effective', 'latest', 'complete', 'step by step', 'from scratch', 'professional'];

  let filteredIntents = [];
  if (intent === 'all') {
    filteredIntents = ['info', 'commercial', 'transactional', 'navigational'];
  } else {
    filteredIntents = [intent];
  }

  const results = {};

  // 1. Main keyword variations
  results[isId ? '🔍 Keyword Utama & Variasi' : '🔍 Main Keywords & Variations'] = [];
  seedWords.forEach(w => {
    if (w.length > 2) {
      results[isId ? '🔍 Keyword Utama & Variasi' : '🔍 Main Keywords & Variasi'].push({ kw: w, intent: 'info' });
    }
  });
  results[isId ? '🔍 Keyword Utama & Variasi' : '🔍 Main Keywords & Variasi'].push({ kw: seed, intent: 'info' });

  // 2. Long-tail keywords
  const ltKey = isId ? '🎯 Long-Tail Keywords' : '🎯 Long-Tail Keywords';
  results[ltKey] = [];
  longTailPrefixes.slice(0, 6).forEach(prefix => {
    results[ltKey].push({ kw: `${prefix} ${seed}`, intent: 'info' });
  });
  longTailSuffixes.slice(0, 4).forEach(suffix => {
    results[ltKey].push({ kw: `${seed} ${suffix}`, intent: 'commercial' });
  });

  // 3. Question-based keywords (informational)
  const qKey = isId ? '❓ Question Keywords (Featured Snippet)' : '❓ Question Keywords (Featured Snippet)';
  results[qKey] = [];
  const questionWords = isId
    ? ['apa itu', 'bagaimana cara', 'mengapa', 'kapan', 'dimana', 'berapa', 'apakah', 'siapa']
    : ['what is', 'how to', 'why', 'when', 'where', 'how much', 'is', 'who'];
  questionWords.forEach(qw => {
    results[qKey].push({ kw: `${qw} ${seed}`, intent: 'info' });
  });

  // 4. Commercial/transactional modifiers
  if (filteredIntents.includes('commercial') || filteredIntents.includes('transactional')) {
    const cKey = isId ? '💰 Commercial & Transactional' : '💰 Commercial & Transactional';
    results[cKey] = [];
    modifiers.commercial.slice(0, 5).forEach(m => {
      results[cKey].push({ kw: `${m} ${seed}`, intent: 'commercial' });
    });
    modifiers.transactional.slice(0, 5).forEach(m => {
      results[cKey].push({ kw: `${m} ${seed}`, intent: 'transactional' });
    });
  }

  // 5. Related/Latent keywords
  const rKey = isId ? '🔗 Related / LSI Keywords' : '🔗 Related / LSI Keywords';
  results[rKey] = [];
  const relatedSuffixes = isId
    ? ['online', 'terdekat', 'jakarta', 'bandung', 'surabaya', 'indonesia', 'agen', 'resmi', 'official']
    : ['online', 'near me', 'usa', 'uk', 'australia', 'india', 'agency', 'official', 'service'];
  relatedSuffixes.forEach(s => {
    results[rKey].push({ kw: `${seed} ${s}`, intent: 'navigational' });
  });

  // Render
  let html = '';
  const allKws = [];

  Object.entries(results).forEach(([category, kws]) => {
    html += `<div class="kr-category">`;
    html += `<h3>${category} (${kws.length})</h3>`;
    html += `<div class="kr-tags">`;
    kws.forEach(k => {
      allKws.push(k.kw);
      const intentLabel = k.intent === 'info' ? 'INFO' : k.intent === 'commercial' ? 'COMM' : k.intent === 'transactional' ? 'TRANS' : 'NAV';
      html += `<span class="kr-tag" onclick="copySingleKeyword(this)" title="Click to copy">`;
      html += `${esc(k.kw)} <span class="kr-intent ${k.intent === 'info' ? 'info' : k.intent === 'commercial' ? 'commercial' : k.intent === 'transactional' ? 'transactional' : 'navigational'}">${intentLabel}</span>`;
      html += `</span>`;
    });
    html += `</div></div>`;
  });

  html += `<div style="margin-top:1rem;padding:0.75rem;background:var(--bg-input);border-radius:8px;font-size:0.85rem;">`;
  html += `<strong>Total: ${allKws.length} keywords</strong> — `;
  html += `<button class="btn btn-sm" onclick="copyAllKeywords()">📋 Copy All Keywords</button>`;
  html += `</div>`;

  document.getElementById('krResult').innerHTML = html;
  document.getElementById('krResult').dataset.allKeywords = allKws.join('\n');
  show('krOutput');
}

function copySingleKeyword(el) {
  const kw = el.childNodes[0].textContent.trim();
  navigator.clipboard.writeText(kw).then(() => {
    const orig = el.textContent;
    el.innerHTML = '✅ Copied!';
    setTimeout(() => {
      const intent = el.dataset.intent || 'info';
      el.textContent = kw + ' ';
    }, 1000);
  });
}

function copyAllKeywords() {
  const allKws = document.getElementById('krResult').dataset.allKeywords || '';
  navigator.clipboard.writeText(allKws).then(() => {
    alert('Semua keyword sudah di-copy!');
  });
}

// ==================== ROBOTS.TXT ====================
function generateRobotsTxt() {
  const agent = document.getElementById('robotAgent').value;
  const allowAll = document.getElementById('robotAllowAll').checked;
  const disallowAdmin = document.getElementById('robotDisallowAdmin').checked;
  const disallowPrivate = document.getElementById('robotDisallowPrivate').checked;
  const disallowCgi = document.getElementById('robotDisallowCgi').checked;
  const disallowTmp = document.getElementById('robotDisallowTmp').checked;
  const sitemap = document.getElementById('robotSitemap').value.trim();
  const crawlDelay = document.getElementById('robotCrawlDelay').value;

  let output = `User-agent: ${agent}\n`;

  if (allowAll && !disallowAdmin && !disallowPrivate && !disallowCgi && !disallowTmp) {
    output += `Allow: /\n`;
  } else {
    if (disallowAdmin) output += `Disallow: /admin/\n`;
    if (disallowPrivate) output += `Disallow: /private/\n`;
    if (disallowCgi) output += `Disallow: /cgi-bin/\n`;
    if (disallowTmp) output += `Disallow: /tmp/\n`;
  }

  if (crawlDelay) output += `Crawl-delay: ${crawlDelay}\n`;
  if (sitemap) output += `\nSitemap: ${sitemap}\n`;

  document.getElementById('robotCode').textContent = output;
  show('robotOutput');
}

// ==================== SITEMAP ====================
let sitemapUrlCount = 1;

function addSitemapUrl() {
  sitemapUrlCount++;
  const container = document.getElementById('sitemapUrls');
  const div = document.createElement('div');
  div.className = 'form-group sitemap-url-row';
  div.innerHTML = `
    <label>URL ${sitemapUrlCount}</label>
    <div class="input-row">
      <input type="text" class="sitemap-url" placeholder="https://example.com/page">
      <select class="sitemap-priority">
        <option value="1.0">1.0 (Very High)</option>
        <option value="0.8" selected>0.8 (High)</option>
        <option value="0.6">0.6 (Medium)</option>
        <option value="0.4">0.4 (Low)</option>
        <option value="0.2">0.2 (Very Low)</option>
      </select>
      <select class="sitemap-changefreq">
        <option value="daily">Daily</option>
        <option value="weekly" selected>Weekly</option>
        <option value="monthly">Monthly</option>
        <option value="yearly">Yearly</option>
        <option value="never">Never</option>
      </select>
    </div>
  `;
  container.appendChild(div);
}

function generateSitemap() {
  const urls = document.querySelectorAll('.sitemap-url');
  const priorities = document.querySelectorAll('.sitemap-priority');
  const freqs = document.querySelectorAll('.sitemap-changefreq');
  const today = new Date().toISOString().split('T')[0];

  let output = '<?xml version="1.0" encoding="UTF-8"?>\n';
  output += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  let hasUrl = false;
  urls.forEach((input, i) => {
    const url = input.value.trim();
    if (url) {
      hasUrl = true;
      output += '  <url>\n';
      output += `    <loc>${esc(url)}</loc>\n`;
      output += `    <lastmod>${today}</lastmod>\n`;
      output += `    <changefreq>${freqs[i].value}</changefreq>\n`;
      output += `    <priority>${priorities[i].value}</priority>\n`;
      output += '  </url>\n';
    }
  });

  if (!hasUrl) return alert('Masukkan minimal 1 URL');
  output += '</urlset>';

  document.getElementById('sitemapCode').textContent = output;
  show('sitemapOutput');
}

// ==================== SCHEMA MARKUP ====================
const schemaConfigs = {
  Article: [
    { id: 'schHeadline', label: 'Headline', placeholder: 'Judul artikel', type: 'input' },
    { id: 'schDesc', label: 'Description', placeholder: 'Deskripsi artikel', type: 'textarea' },
    { id: 'schAuthor', label: 'Author Name', placeholder: 'Nama penulis', type: 'input' },
    { id: 'schUrl', label: 'Article URL', placeholder: 'https://example.com/article', type: 'input' },
    { id: 'schImage', label: 'Image URL', placeholder: 'https://example.com/image.jpg', type: 'input' },
    { id: 'schPublisher', label: 'Publisher Name', placeholder: 'Nama penerbit', type: 'input' },
    { id: 'schDate', label: 'Date Published', placeholder: '2026-01-15', type: 'input' },
  ],
  LocalBusiness: [
    { id: 'schName', label: 'Business Name', placeholder: 'Nama bisnis', type: 'input' },
    { id: 'schDesc', label: 'Description', placeholder: 'Deskripsi bisnis', type: 'textarea' },
    { id: 'schUrl', label: 'URL', placeholder: 'https://example.com', type: 'input' },
    { id: 'schPhone', label: 'Phone', placeholder: '+628123456789', type: 'input' },
    { id: 'schAddress', label: 'Address', placeholder: 'Alamat lengkap', type: 'input' },
    { id: 'schCity', label: 'City', placeholder: 'Jakarta', type: 'input' },
    { id: 'schImage', label: 'Image URL', placeholder: 'https://example.com/logo.jpg', type: 'input' },
  ],
  Product: [
    { id: 'schName', label: 'Product Name', placeholder: 'Nama produk', type: 'input' },
    { id: 'schDesc', label: 'Description', placeholder: 'Deskripsi produk', type: 'textarea' },
    { id: 'schUrl', label: 'Product URL', placeholder: 'https://example.com/product', type: 'input' },
    { id: 'schImage', label: 'Image URL', placeholder: 'https://example.com/product.jpg', type: 'input' },
    { id: 'schPrice', label: 'Price', placeholder: '150000', type: 'input' },
    { id: 'schCurrency', label: 'Currency', placeholder: 'IDR', type: 'input' },
    { id: 'schBrand', label: 'Brand', placeholder: 'Nama brand', type: 'input' },
  ],
  FAQ: [
    { id: 'schQ1', label: 'Question 1', placeholder: 'Pertanyaan 1', type: 'input' },
    { id: 'schA1', label: 'Answer 1', placeholder: 'Jawaban 1', type: 'textarea' },
    { id: 'schQ2', label: 'Question 2', placeholder: 'Pertanyaan 2', type: 'input' },
    { id: 'schA2', label: 'Answer 2', placeholder: 'Jawaban 2', type: 'textarea' },
    { id: 'schQ3', label: 'Question 3', placeholder: 'Pertanyaan 3 (opsional)', type: 'input' },
    { id: 'schA3', label: 'Answer 3', placeholder: 'Jawaban 3 (opsional)', type: 'textarea' },
  ],
  HowTo: [
    { id: 'schName', label: 'Title', placeholder: 'Judul How-To', type: 'input' },
    { id: 'schDesc', label: 'Description', placeholder: 'Deskripsi', type: 'textarea' },
    { id: 'schImage', label: 'Image URL', placeholder: 'https://example.com/image.jpg', type: 'input' },
    { id: 'schStep1', label: 'Step 1', placeholder: 'Deskripsi langkah 1', type: 'textarea' },
    { id: 'schStep2', label: 'Step 2', placeholder: 'Deskripsi langkah 2', type: 'textarea' },
    { id: 'schStep3', label: 'Step 3', placeholder: 'Deskripsi langkah 3', type: 'textarea' },
  ],
  Organization: [
    { id: 'schName', label: 'Organization Name', placeholder: 'Nama organisasi', type: 'input' },
    { id: 'schDesc', label: 'Description', placeholder: 'Deskripsi', type: 'textarea' },
    { id: 'schUrl', label: 'URL', placeholder: 'https://example.com', type: 'input' },
    { id: 'schLogo', label: 'Logo URL', placeholder: 'https://example.com/logo.png', type: 'input' },
    { id: 'schPhone', label: 'Phone', placeholder: '+628123456789', type: 'input' },
    { id: 'schEmail', label: 'Email', placeholder: 'info@example.com', type: 'input' },
  ],
};

function updateSchemaForm() {
  const type = document.getElementById('schemaType').value;
  const fields = schemaConfigs[type];
  const container = document.getElementById('schemaFields');
  container.innerHTML = '';

  fields.forEach(f => {
    const div = document.createElement('div');
    div.className = 'form-group';
    if (f.type === 'textarea') {
      div.innerHTML = `<label>${f.label}</label><textarea id="${f.id}" rows="3" placeholder="${f.placeholder}"></textarea>`;
    } else {
      div.innerHTML = `<label>${f.label}</label><input type="text" id="${f.id}" placeholder="${f.placeholder}">`;
    }
    container.appendChild(div);
  });
}

function generateSchema() {
  const type = document.getElementById('schemaType').value;
  const fields = schemaConfigs[type];
  const data = {};

  fields.forEach(f => {
    const el = document.getElementById(f.id);
    if (el) data[f.id] = el.value.trim();
  });

  let schema;

  switch (type) {
    case 'Article':
      schema = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": data.schHeadline,
        "description": data.schDesc,
        "author": { "@type": "Person", "name": data.schAuthor },
        "url": data.schUrl,
        "image": data.schImage,
        "publisher": {
          "@type": "Organization",
          "name": data.schPublisher
        },
        "datePublished": data.schDate
      };
      break;

    case 'LocalBusiness':
      schema = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": data.schName,
        "description": data.schDesc,
        "url": data.schUrl,
        "telephone": data.schPhone,
        "address": { "@type": "PostalAddress", "streetAddress": data.schAddress, "addressLocality": data.schCity },
        "image": data.schImage
      };
      break;

    case 'Product':
      schema = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": data.schName,
        "description": data.schDesc,
        "url": data.schUrl,
        "image": data.schImage,
        "brand": { "@type": "Brand", "name": data.schBrand },
        "offers": {
          "@type": "Offer",
          "price": data.schPrice,
          "priceCurrency": data.schCurrency
        }
      };
      break;

    case 'FAQ':
      schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": []
      };
      if (data.schQ1 && data.schA1) schema.mainEntity.push({
        "@type": "Question",
        "name": data.schQ1,
        "acceptedAnswer": { "@type": "Answer", "text": data.schA1 }
      });
      if (data.schQ2 && data.schA2) schema.mainEntity.push({
        "@type": "Question",
        "name": data.schQ2,
        "acceptedAnswer": { "@type": "Answer", "text": data.schA2 }
      });
      if (data.schQ3 && data.schA3) schema.mainEntity.push({
        "@type": "Question",
        "name": data.schQ3,
        "acceptedAnswer": { "@type": "Answer", "text": data.schA3 }
      });
      break;

    case 'HowTo':
      schema = {
        "@context": "https://schema.org",
        "@type": "HowTo",
        "name": data.schName,
        "description": data.schDesc,
        "image": data.schImage,
        "step": []
      };
      if (data.schStep1) schema.step.push({ "@type": "HowToStep", "text": data.schStep1 });
      if (data.schStep2) schema.step.push({ "@type": "HowToStep", "text": data.schStep2 });
      if (data.schStep3) schema.step.push({ "@type": "HowToStep", "text": data.schStep3 });
      break;

    case 'Organization':
      schema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": data.schName,
        "description": data.schDesc,
        "url": data.schUrl,
        "logo": data.schLogo,
        "contactPoint": { "@type": "ContactPoint", "telephone": data.schPhone, "email": data.schEmail }
      };
      break;
  }

  const output = `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n<\/script>`;
  document.getElementById('schemaCode').textContent = output;
  show('schemaOutput');
}

// ==================== HEADING CHECKER ====================
function checkHeadings() {
  const html = document.getElementById('headingHtml').value;
  if (!html.trim()) return alert('Masukkan HTML');

  const regex = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
  const headings = [];
  let match;

  while ((match = regex.exec(html)) !== null) {
    headings.push({ level: parseInt(match[1]), text: match[2].replace(/<[^>]+>/g, '').trim() });
  }

  if (headings.length === 0) {
    document.getElementById('headingResult').innerHTML = '<p style="color:var(--warning)">Tidak ditemukan heading (H1-H6)</p>';
    show('headingOutput');
    return;
  }

  let html2 = '<div class="heading-tree">';
  let issues = [];

  const h1Count = headings.filter(h => h.level === 1).length;
  if (h1Count === 0) issues.push('❌ Tidak ada H1');
  else if (h1Count > 1) issues.push(`⚠️ ${h1Count} H1 ditemukan (ideal: 1)`);

  headings.forEach((h, i) => {
    html2 += `<div class="heading-item h${h.level}">
      <span class="heading-tag">H${h.level}</span>
      <span>${esc(h.text)}</span>
    </div>`;

    if (h.level > 1 && i > 0) {
      const prev = headings[i - 1];
      if (h.level > prev.level + 1) {
        issues.push(`⚠️ Heading jump: H${prev.level} → H${h.level} (seharusnya H${prev.level + 1})`);
      }
    }
  });

  html2 += '</div>';

  if (issues.length > 0) {
    html2 += '<div style="margin-top:1rem;">';
    html2 += '<strong style="color:var(--warning)">Issues:</strong><ul class="seo-checks">';
    issues.forEach(i => html2 += `<li>${i}</li>`);
    html2 += '</ul></div>';
  }

  html2 += `<p style="margin-top:0.75rem;color:var(--text-muted)">Total: ${headings.length} heading ditemukan</p>`;

  document.getElementById('headingResult').innerHTML = html2;
  show('headingOutput');
}

// ==================== WORD COUNTER ====================
function countWords() {
  const text = document.getElementById('wcText').value;

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, '').length;
  const sentences = text.trim() ? (text.match(/[.!?]+/g) || []).length || 1 : 0;
  const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter(p => p.trim()).length || 1 : 0;
  const readTime = Math.ceil(words / 200);

  document.getElementById('wcWords').textContent = words;
  document.getElementById('wcChars').textContent = chars;
  document.getElementById('wcCharsNoSpace').textContent = charsNoSpace;
  document.getElementById('wcSentences').textContent = sentences;
  document.getElementById('wcParagraphs').textContent = paragraphs;
  document.getElementById('wcReadTime').textContent = `${readTime}m`;
}

// ==================== LINK CHECKER ====================
function checkLinks() {
  const html = document.getElementById('linkHtml').value;
  if (!html.trim()) return alert('Masukkan HTML');

  const regex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const links = [];
  let match;

  while ((match = regex.exec(html)) !== null) {
    const href = match[1];
    const text = match[2].replace(/<[^>]+>/g, '').trim() || '(no text)';
    const isExternal = href.startsWith('http') && !href.includes(window.location.hostname);
    const nofollow = /rel=["'][^"']*nofollow/i.test(match[0]);
    links.push({ href, text, isExternal, nofollow });
  }

  if (links.length === 0) {
    document.getElementById('linkResult').innerHTML = '<p style="color:var(--warning)">Tidak ditemukan link</p>';
    show('linkOutput');
    return;
  }

  const internal = links.filter(l => !l.isExternal);
  const external = links.filter(l => l.isExternal);
  const nofollows = links.filter(l => l.nofollow);

  let html2 = '<div class="stats-grid" style="margin-bottom:1rem;">';
  html2 += `<div class="stat-item"><span class="stat-value">${links.length}</span><span class="stat-label">Total Links</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${internal.length}</span><span class="stat-label">Internal</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${external.length}</span><span class="stat-label">External</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${nofollows.length}</span><span class="stat-label">Nofollow</span></div>`;
  html2 += '</div>';

  html2 += '<table class="link-table"><tr><th>#</th><th>Anchor Text</th><th>URL</th><th>Type</th><th>Rel</th></tr>';
  links.forEach((l, i) => {
    const typeClass = l.isExternal ? 'link-external' : 'link-internal';
    const typeLabel = l.isExternal ? 'External' : 'Internal';
    html2 += `<tr>
      <td>${i + 1}</td>
      <td>${esc(l.text)}</td>
      <td><a href="#" onclick="return false" style="color:inherit">${esc(l.href)}</a></td>
      <td class="${typeClass}">${typeLabel}</td>
      <td>${l.nofollow ? 'nofollow' : 'dofollow'}</td>
    </tr>`;
  });
  html2 += '</table>';

  document.getElementById('linkResult').innerHTML = html2;
  show('linkOutput');
}

// ==================== BACKLINK ANALYZER ====================
function analyzeBacklinks() {
  const html = document.getElementById('blHtml').value.trim();
  const domain = document.getElementById('blDomain').value.trim().toLowerCase();

  if (!html || !domain) return alert('Masukkan HTML dan domain target');

  const regex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const allLinks = [];
  let match;

  while ((match = regex.exec(html)) !== null) {
    const href = match[1];
    const anchorText = match[2].replace(/<[^>]+>/g, '').trim();
    const nofollow = /rel=["'][^"']*nofollow/i.test(match[0]);
    const sponsored = /rel=["'][^"']*sponsored/i.test(match[0]);
    const ugc = /rel=["'][^"']*ugc/i.test(match[0]);
    const title = (match[0].match(/title=["']([^"']+)["']/i) || [])[1] || '';
    const isImage = /<img/i.test(match[2]);

    let linkDomain = '';
    try { linkDomain = new URL(href).hostname; } catch(e) { linkDomain = href; }

    const pointsToTarget = href.toLowerCase().includes(domain) || linkDomain.toLowerCase() === domain;

    allLinks.push({
      href, anchorText: anchorText || '(empty)', nofollow, sponsored, ugc,
      title, isImage, linkDomain, pointsToTarget
    });
  }

  const targetLinks = allLinks.filter(l => l.pointsToTarget);
  const otherLinks = allLinks.filter(l => !l.pointsToTarget);
  const dofollowLinks = targetLinks.filter(l => !l.nofollow);
  const nofollowLinks = targetLinks.filter(l => l.nofollow);
  const sponsoredLinks = targetLinks.filter(l => l.sponsored);
  const ugcLinks = targetLinks.filter(l => l.ugc);

  // Anchor text analysis
  const anchorFreq = {};
  targetLinks.forEach(l => {
    const a = l.anchorText.toLowerCase();
    anchorFreq[a] = (anchorFreq[a] || 0) + 1;
  });
  const sortedAnchors = Object.entries(anchorFreq).sort((a, b) => b[1] - a[1]);

  // Domain diversity
  const uniqueDomains = [...new Set(targetLinks.map(l => l.linkDomain))];

  let html2 = '';

  // Stats
  html2 += '<div class="stats-grid" style="margin-bottom:1rem;">';
  html2 += `<div class="stat-item"><span class="stat-value">${allLinks.length}</span><span class="stat-label">Total Links</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${targetLinks.length}</span><span class="stat-label">Link ke Target</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${dofollowLinks.length}</span><span class="stat-label">Dofollow</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${nofollowLinks.length}</span><span class="stat-label">Nofollow</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${uniqueDomains.length}</span><span class="stat-label">Unique Domains</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${sponsoredLinks.length}</span><span class="stat-label">Sponsored</span></div>`;
  html2 += '</div>';

  // Link quality score
  const totalTarget = targetLinks.length || 1;
  const dofollowRatio = ((dofollowLinks.length / totalTarget) * 100).toFixed(0);
  const diversityScore = Math.min(100, uniqueDomains.length * 10);
  const qualityScore = Math.round((parseInt(dofollowRatio) + diversityScore) / 2);

  html2 += `<div class="seo-score-display" style="margin-bottom:1rem;">`;
  html2 += `<div class="score-circle ${qualityScore >= 70 ? 'good' : qualityScore >= 40 ? 'ok' : 'bad'}">${qualityScore}</div>`;
  html2 += `<div class="score-label">Backlink Quality Score</div>`;
  html2 += `<div style="color:var(--text-muted);font-size:0.85rem;margin-top:0.25rem;">Dofollow: ${dofollowRatio}% | Diversity: ${uniqueDomains.length} domains</div>`;
  html2 += '</div>';

  // Issues
  const issues = [];
  if (nofollowLinks.length > dofollowLinks.length) issues.push('⚠️ Lebih banyak nofollow daripada dofollow');
  if (sponsoredLinks.length > 0) issues.push(`ℹ️ ${sponsoredLinks.length} link sponsored ditemukan`);
  if (ugcLinks.length > 0) issues.push(`ℹ️ ${ugcLinks.length} link UGC ditemukan`);
  if (targetLinks.length === 0) issues.push('❌ Tidak ada link yang mengarah ke domain target');

  // Check for over-optimized anchors
  const exactMatch = targetLinks.filter(l => l.anchorText.toLowerCase() === domain.replace('www.', '')).length;
  if (exactMatch > totalTarget * 0.3) issues.push('⚠️ Terlalu banyak exact match anchor (risk penalty)');

  if (issues.length > 0) {
    html2 += '<div style="margin-bottom:1rem;"><ul class="seo-checks">';
    issues.forEach(i => html2 += `<li>${i}</li>`);
    html2 += '</ul></div>';
  }

  // Anchor text distribution
  if (sortedAnchors.length > 0) {
    html2 += '<div style="margin-bottom:1rem;">';
    html2 += '<strong style="color:var(--text-bright)">Anchor Text Distribution:</strong>';
    html2 += '<table class="link-table"><tr><th>Anchor Text</th><th>Count</th><th>%</th></tr>';
    sortedAnchors.slice(0, 15).forEach(([text, count]) => {
      const pct = ((count / totalTarget) * 100).toFixed(1);
      html2 += `<tr><td>${esc(text)}</td><td>${count}</td><td>${pct}%</td></tr>`;
    });
    html2 += '</table></div>';
  }

  // Target links detail
  if (targetLinks.length > 0) {
    html2 += '<div>';
    html2 += '<strong style="color:var(--text-bright)">Backlinks ke Target:</strong>';
    html2 += '<table class="link-table"><tr><th>#</th><th>Source URL</th><th>Anchor</th><th>Type</th></tr>';
    targetLinks.slice(0, 30).forEach((l, i) => {
      const relBadge = l.nofollow
        ? '<span class="bl-domain-tag nofollow">nofollow</span>'
        : '<span class="bl-domain-tag dofollow">dofollow</span>';
      html2 += `<tr><td>${i+1}</td><td style="max-width:300px;overflow:hidden;text-overflow:ellipsis">${esc(l.href)}</td><td>${esc(l.anchorText)}</td><td>${relBadge}</td></tr>`;
    });
    html2 += '</table></div>';
  }

  document.getElementById('blResult').innerHTML = html2;
  show('blOutput');
}

// ==================== PAGE SPEED ANALYZER ====================
function analyzePageSpeed() {
  const html = document.getElementById('psHtml').value.trim();
  if (!html) return alert('Masukkan HTML');

  const issues = [];
  let score = 100;

  // Check render-blocking resources
  const syncScripts = (html.match(/<script\s+[^>]*src=["'][^"']+["'][^>]*>/gi) || [])
    .filter(s => !/async|defer/i.test(s));
  if (syncScripts.length > 0) {
    issues.push({ type: 'error', text: `${syncScripts.length} render-blocking <script> (tambahkan async/defer)`, points: 15 });
    score -= 15;
  }

  const syncCSS = (html.match(/<link\s+[^>]*rel=["']stylesheet["'][^>]*>/gi) || [])
    .filter(s => !/media=["']print/i.test(s));
  if (syncCSS.length > 3) {
    issues.push({ type: 'warn', text: `${syncCSS.length} CSS files (pertimbangkan critical CSS inline)`, points: 10 });
    score -= 10;
  }

  // Check images without lazy loading
  const imgs = html.match(/<img[\s>]/gi) || [];
  const lazyImgs = (html.match(/loading=["']lazy["']/gi) || []).length;
  if (imgs.length > 3 && lazyImgs < imgs.length - 2) {
    issues.push({ type: 'warn', text: `${imgs.length - lazyImgs} gambar tanpa lazy loading`, points: 10 });
    score -= 10;
  }

  // Check images without dimensions
  const imgsWithoutDim = (html.match(/<img(?![^>]*width)[^>]*>/gi) || []).length;
  if (imgsWithoutDim > 0) {
    issues.push({ type: 'warn', text: `${imgsWithoutDim} gambar tanpa width/height (CLS)`, points: 5 });
    score -= 5;
  }

  // Check for large inline styles
  const inlineStyles = (html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || []);
  const totalStyleSize = inlineStyles.reduce((acc, s) => acc + s.length, 0);
  if (totalStyleSize > 10000) {
    issues.push({ type: 'warn', text: `Inline CSS besar (${(totalStyleSize/1024).toFixed(1)}KB)`, points: 5 });
    score -= 5;
  }

  // Check for inline JS
  const inlineJS = (html.match(/<script(?![^>]*src)[^>]*>[\s\S]*?<\/script>/gi) || []);
  if (inlineJS.length > 3) {
    issues.push({ type: 'warn', text: `${inlineJS.length} inline scripts`, points: 5 });
    score -= 5;
  }

  // Check meta viewport
  if (!/viewport/i.test(html)) {
    issues.push({ type: 'error', text: 'Meta viewport tidak ditemukan', points: 10 });
    score -= 10;
  }

  // Check compression hints
  if (!/preconnect|dns-prefetch|preload/i.test(html)) {
    issues.push({ type: 'info', text: 'Tidak ada resource hints (preconnect/dns-prefetch)', points: 3 });
    score -= 3;
  }

  // Check font loading
  const fontLinks = (html.match(/googleapis\.com\/css2/gi) || []).length;
  if (fontLinks > 0 && !/font-display/i.test(html)) {
    issues.push({ type: 'warn', text: 'Google Fonts tanpa font-display: swap', points: 5 });
    score -= 5;
  }

  // Check for large HTML
  if (html.length > 100000) {
    issues.push({ type: 'warn', text: `HTML besar (${(html.length/1024).toFixed(0)}KB)`, points: 5 });
    score -= 5;
  }

  // Positive checks
  const positives = [];
  if (/async|defer/i.test(html)) positives.push('✓ Script loading optimization ditemukan');
  if (/loading=["']lazy["']/i.test(html)) positives.push('✓ Lazy loading digunakan');
  if (/preconnect/i.test(html)) positives.push('✓ Resource hints (preconnect) ditemukan');
  if (/font-display/i.test(html)) positives.push('✓ font-display ditemukan');
  if (imgs.length === 0 || lazyImgs >= imgs.length - 2) positives.push('✓ Semua gambar sudah lazy load');

  score = Math.max(0, Math.min(100, score));

  let html2 = '';
  html2 += `<div class="seo-score-display">`;
  html2 += `<div class="score-circle ${score >= 70 ? 'good' : score >= 40 ? 'ok' : 'bad'}">${score}</div>`;
  html2 += `<div class="score-label">${score >= 80 ? 'Sangat Baik!' : score >= 60 ? 'Cukup Baik' : score >= 40 ? 'Perlu Perbaikan' : 'Banyak Masalah'}</div>`;
  html2 += `</div>`;

  // Speed meter
  html2 += `<div class="speed-meter"><div class="speed-meter-fill" style="width:${score}%;background:${score >= 70 ? 'var(--success)' : score >= 40 ? 'var(--warning)' : 'var(--danger)'}">${score}</div></div>`;

  // Resource summary
  html2 += '<div class="stats-grid" style="margin:1rem 0;">';
  html2 += `<div class="stat-item"><span class="stat-value">${imgs.length}</span><span class="stat-label">Gambar</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${syncCSS.length}</span><span class="stat-label">CSS Files</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${syncScripts.length + (html.match(/<script[\s>]/gi)||[]).length}</span><span class="stat-label">JavaScript</span></div>`;
  html2 += `<div class="stat-item"><span class="stat-value">${(html.length/1024).toFixed(0)}KB</span><span class="stat-label">HTML Size</span></div>`;
  html2 += '</div>';

  // Issues
  if (issues.length > 0) {
    html2 += '<div style="margin-top:1rem;"><strong style="color:var(--text-bright)">Masalah Ditemukan:</strong>';
    html2 += '<ul class="seo-checks">';
    issues.forEach(i => {
      const icon = i.type === 'error' ? '❌' : i.type === 'warn' ? '⚠️' : 'ℹ️';
      const cls = i.type === 'error' ? 'check-fail' : i.type === 'warn' ? 'check-warn' : '';
      html2 += `<li><span class="${cls}">${icon}</span> ${i.text}</li>`;
    });
    html2 += '</ul></div>';
  }

  // Positives
  if (positives.length > 0) {
    html2 += '<div style="margin-top:1rem;"><strong style="color:var(--text-bright)">Yang Sudah Baik:</strong>';
    html2 += '<ul class="seo-checks">';
    positives.forEach(p => html2 += `<li><span class="check-pass">✅</span> ${p}</li>`);
    html2 += '</ul></div>';
  }

  // Tips
  html2 += '<div style="margin-top:1rem;"><strong style="color:var(--text-bright)">Rekomendasi:</strong>';
  html2 += '<ul class="seo-checks">';
  html2 += '<li><span class="check-pass">💡</span> Gunakan async/defer pada script</li>';
  html2 += '<li><span class="check-pass">💡</span> Inline critical CSS, lazy load sisanya</li>';
  html2 += '<li><span class="check-pass">💡</span> Tambahkan lazy loading pada semua gambar</li>';
  html2 += '<li><span class="check-pass">💡</span> Gunakan preconnect untuk CDN/domain</li>';
  html2 += '<li><span class="check-pass">💡</span> Set width/height pada gambar untuk prevent CLS</li>';
  html2 += '</ul></div>';

  document.getElementById('psResult').innerHTML = html2;
  show('psOutput');
}

// ==================== MOBILE FRIENDLY CHECKER ====================
function checkMobileFriendly() {
  const html = document.getElementById('mfHtml').value.trim();
  if (!html) return alert('Masukkan HTML');

  const checks = [];
  let score = 0;

  // 1. Viewport meta tag
  const viewport = html.match(/<meta\s+[^>]*name=["']viewport["'][^>]*content=["']([^"']+)["']/i);
  if (viewport) {
    const content = viewport[1];
    if (content.includes('width=device-width')) {
      checks.push({ pass: true, text: 'Viewport width=device-width sudah benar' });
      score += 20;
    } else {
      checks.push({ pass: false, text: 'Viewport tidak menggunakan width=device-width' });
      score += 5;
    }
    if (content.includes('initial-scale=1')) {
      checks.push({ pass: true, text: 'Initial-scale=1 sudah diatur' });
      score += 5;
    }
  } else {
    checks.push({ pass: false, text: 'Meta viewport TIDAK ditemukan!' });
  }

  // 2. Responsive breakpoints (media queries)
  const mediaQueries = (html.match(/@media[^{]*\{/gi) || []).length;
  if (mediaQueries > 3) {
    checks.push({ pass: true, text: `${mediaQueries} media queries ditemukan (responsive)` });
    score += 15;
  } else if (mediaQueries > 0) {
    checks.push({ pass: null, text: `Hanya ${mediaQueries} media queries (kurang responsive)` });
    score += 5;
  } else {
    checks.push({ pass: false, text: 'Tidak ada media queries / CSS responsive' });
  }

  // 3. Flexbox/Grid usage
  const flexCount = (html.match(/display:\s*flex|display:\s*grid/gi) || []).length;
  if (flexCount > 0) {
    checks.push({ pass: true, text: `Flexbox/Grid layout ditemukan (${flexCount}x)` });
    score += 10;
  }

  // 4. Touch icons / apple touch icon
  if (/apple-touch-icon/i.test(html)) {
    checks.push({ pass: true, text: 'Apple touch icon ditemukan' });
    score += 5;
  } else {
    checks.push({ pass: null, text: 'Apple touch icon tidak ditemukan' });
  }

  // 5. Mobile viewport units
  if (/vh|vw|dvh|svh/i.test(html)) {
    checks.push({ pass: true, text: 'Viewport units (vh/vw) digunakan' });
    score += 5;
  }

  // 6. No fixed width elements
  const fixedWidths = (html.match(/width:\s*\d{3,}px/gi) || []).filter(m => {
    const val = parseInt(m.match(/\d+/)[0]);
    return val > 600;
  });
  if (fixedWidths.length > 3) {
    checks.push({ pass: false, text: `${fixedWidths.length} fixed width > 600px ditemukan` });
    score -= 5;
  } else {
    checks.push({ pass: true, text: 'Tidak ada fixed width berlebihan' });
    score += 10;
  }

  // 7. Responsive images
  const responsiveImgs = (html.match(/srcset|sizes|picture|source/gi) || []).length;
  if (responsiveImgs > 0) {
    checks.push({ pass: true, text: `Responsive images ditemukan (${responsiveImgs}x)` });
    score += 10;
  } else if ((html.match(/<img/gi) || []).length > 0) {
    checks.push({ pass: null, text: 'Gambar tanpa srcset/sizes' });
  }

  // 8. Tap targets
  if (/button|a\s+href/i.test(html)) {
    checks.push({ pass: true, text: 'Interactive elements (buttons/links) ada' });
    score += 5;
  }

  // 9. Font size
  if (/font-size.*clamp|font-size.*min|max\(.*px/i.test(html)) {
    checks.push({ pass: true, text: 'Fluid typography (clamp/min/max) ditemukan' });
    score += 10;
  } else if (/font-size/i.test(html)) {
    checks.push({ pass: null, text: 'Font-size statis (pertimbangkan fluid typography)' });
    score += 3;
  }

  score = Math.max(0, Math.min(100, score));

  let html2 = '';
  html2 += `<div class="seo-score-display">`;
  html2 += `<div class="score-circle ${score >= 70 ? 'good' : score >= 40 ? 'ok' : 'bad'}">${score}</div>`;
  html2 += `<div class="score-label">${score >= 80 ? 'Mobile Friendly!' : score >= 50 ? 'Cukup Mobile Friendly' : 'Tidak Mobile Friendly'}</div>`;
  html2 += `</div>`;

  html2 += `<div class="speed-meter"><div class="speed-meter-fill" style="width:${score}%;background:${score >= 70 ? 'var(--success)' : score >= 40 ? 'var(--warning)' : 'var(--danger)'}">${score}</div></div>`;

  html2 += '<ul class="mobile-check-list" style="margin-top:1rem;">';
  checks.forEach(c => {
    const icon = c.pass === true ? '✅' : c.pass === false ? '❌' : '⚠️';
    const cls = c.pass === true ? 'check-pass' : c.pass === false ? 'check-fail' : 'check-warn';
    html2 += `<li><span class="${cls}">${icon}</span> ${c.text}</li>`;
  });
  html2 += '</ul>';

  html2 += '<div style="margin-top:1rem;"><strong style="color:var(--text-bright)">Tips Mobile-Friendly:</strong>';
  html2 += '<ul class="seo-checks">';
  html2 += '<li><span class="check-pass">💡</span> Selalu gunakan meta viewport</li>';
  html2 += '<li><span class="check-pass">💡</span> Gunakan max-width: 100% pada gambar</li>';
  html2 += '<li><span class="check-pass">💡</span> Gunakan media queries untuk breakpoint</li>';
  html2 += '<li><span class="check-pass">💡</span> Hindari fixed width > 600px</li>';
  html2 += '<li><span class="check-pass">💡</span> Gunakan flexbox/grid untuk layout</li>';
  html2 += '</ul></div>';

  document.getElementById('mfResult').innerHTML = html2;
  show('mfOutput');
}

// ==================== SOCIAL MEDIA PREVIEW ====================
function updateSocialPreview() {
  const title = document.getElementById('smTitle').value.trim() || 'Judul Halaman';
  const url = document.getElementById('smUrl').value.trim() || 'https://example.com';
  const desc = document.getElementById('smDesc').value.trim() || 'Deskripsi halaman akan muncul di sini.';
  const image = document.getElementById('smImage').value.trim();

  const domain = url.replace(/^https?:\/\//, '').replace(/\/$/, '').split('/')[0];

  // Facebook
  document.getElementById('fbTitle').textContent = title;
  document.getElementById('fbDesc').textContent = desc;
  document.getElementById('fbUrl').textContent = domain.toUpperCase();
  const fbImg = document.getElementById('fbImage');
  if (image) {
    fbImg.innerHTML = `<img src="${esc(image)}" onerror="this.parentElement.innerHTML='<span>Image tidak bisa dimuat</span>'">`;
  } else {
    fbImg.innerHTML = '<span id="fbImageText">Masukkan URL gambar</span>';
  }

  // Twitter
  document.getElementById('twTitle').textContent = title;
  document.getElementById('twDesc').textContent = desc;
  document.getElementById('twUrl').textContent = domain;
  const twImg = document.getElementById('twImage');
  if (image) {
    twImg.innerHTML = `<img src="${esc(image)}" onerror="this.parentElement.innerHTML='<span>Image tidak bisa dimuat</span>'">`;
  } else {
    twImg.innerHTML = '<span id="twImageText">Masukkan URL gambar</span>';
  }

  // WhatsApp
  document.getElementById('waTitle').textContent = title;
  document.getElementById('waDesc').textContent = desc;
  document.getElementById('waUrl').textContent = domain;
  const waImg = document.getElementById('waImage');
  if (image) {
    waImg.innerHTML = `<img src="${esc(image)}" onerror="this.parentElement.innerHTML='<span>Image tidak bisa dimuat</span>'">`;
  } else {
    waImg.innerHTML = '<span id="waImageText">Masukkan URL gambar</span>';
  }
}

function generateOgCode() {
  const title = document.getElementById('smTitle').value.trim();
  const url = document.getElementById('smUrl').value.trim();
  const desc = document.getElementById('smDesc').value.trim();
  const image = document.getElementById('smImage').value.trim();

  let output = '';
  output += `<!-- Open Graph / Facebook -->\n`;
  output += `<meta property="og:type" content="website">\n`;
  if (url) output += `<meta property="og:url" content="${esc(url)}">\n`;
  if (title) output += `<meta property="og:title" content="${esc(title)}">\n`;
  if (desc) output += `<meta property="og:description" content="${esc(desc)}">\n`;
  if (image) output += `<meta property="og:image" content="${esc(image)}">\n`;
  output += `\n`;
  output += `<!-- Twitter Card -->\n`;
  output += `<meta name="twitter:card" content="summary_large_image">\n`;
  if (title) output += `<meta name="twitter:title" content="${esc(title)}">\n`;
  if (desc) output += `<meta name="twitter:description" content="${esc(desc)}">\n`;
  if (image) output += `<meta name="twitter:image" content="${esc(image)}">\n`;

  document.getElementById('ogCode').textContent = output;
  document.getElementById('ogCodeOutput').style.display = 'block';
}

function copyOgTags() {
  const code = document.getElementById('ogCode').textContent;
  navigator.clipboard.writeText(code).then(() => {
    const btn = document.querySelector('#ogCodeOutput .btn-sm');
    const orig = btn.textContent;
    btn.textContent = '✅ Copied!';
    setTimeout(() => btn.textContent = orig, 1500);
  });
}

// ==================== READABILITY ====================
function checkReadability() {
  const text = document.getElementById('readText').value.trim();
  if (!text) return alert('Masukkan teks');

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.trim().split(/\s+/);
  const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);

  const avgWordsPerSentence = words.length / Math.max(sentences.length, 1);
  const avgSyllablesPerWord = syllables / Math.max(words.length, 1);

  const flesch = Math.max(0, Math.min(100,
    206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)
  ));

  let level, color;
  if (flesch >= 80) { level = 'Sangat Mudah dibaca'; color = 'var(--success)'; }
  else if (flesch >= 60) { level = 'Mudah dibaca'; color = 'var(--success)'; }
  else if (flesch >= 40) { level = 'Sedang'; color = 'var(--warning)'; }
  else if (flesch >= 20) { level = 'Sulit dibaca'; color = 'var(--danger)'; }
  else { level = 'Sangat Sulit'; color = 'var(--danger)'; }

  let html = '';
  html += `<div class="seo-score-display">`;
  html += `<div class="score-circle" style="background:${color}">${Math.round(flesch)}</div>`;
  html += `<div class="score-label">${level}</div>`;
  html += `</div>`;

  html += `<div class="read-meter"><div class="read-meter-fill" style="width:${flesch}%;background:${color}"></div></div>`;

  html += '<div class="read-stats">';
  html += `<div class="read-stat"><div class="read-stat-label">Flesch Reading Ease</div><div class="read-stat-value">${Math.round(flesch)}/100</div></div>`;
  html += `<div class="read-stat"><div class="read-stat-label">Total Kata</div><div class="read-stat-value">${words.length}</div></div>`;
  html += `<div class="read-stat"><div class="read-stat-label">Total Kalimat</div><div class="read-stat-value">${sentences.length}</div></div>`;
  html += `<div class="read-stat"><div class="read-stat-label">Avg Kata/Kalimat</div><div class="read-stat-value">${avgWordsPerSentence.toFixed(1)}</div></div>`;
  html += `<div class="read-stat"><div class="read-stat-label">Avg Suku Kata/Kata</div><div class="read-stat-value">${avgSyllablesPerWord.toFixed(1)}</div></div>`;
  html += `<div class="read-stat"><div class="read-stat-label">Waktu Baca</div><div class="read-stat-value">${Math.ceil(words.length / 200)} menit</div></div>`;
  html += '</div>';

  document.getElementById('readResult').innerHTML = html;
  show('readOutput');
}

function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

// ==================== UTILITIES ====================
function esc(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function show(id) {
  const el = document.getElementById(id);
  el.style.display = 'block';
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}