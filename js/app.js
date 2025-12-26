/**
 * كونفرتر - تطبيق تحويل الملفات
 */

const CONFIG = {
    'img-pdf': { name: 'صور → PDF', icon: 'fa-images', formats: 'JPG, PNG, GIF, WebP', accept: 'image/*', multiple: true },
    'pdf-word': { name: 'PDF → Word', icon: 'fa-file-pdf', formats: 'PDF', accept: '.pdf', multiple: false },
    'word-pdf': { name: 'Word → PDF', icon: 'fa-file-word', formats: 'DOC, DOCX', accept: '.doc,.docx', multiple: false }
};

let currentConverter = null;
let uploadedFiles = [];
let convertedResults = [];

const $ = id => document.getElementById(id);

// تهيئة
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initConverters();
    initUpload();
    initActions();
});

// الوضع الليلي
function initTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcon(theme);
    
    $('themeToggle').onclick = () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);
    };
}

function updateThemeIcon(theme) {
    $('themeToggle').innerHTML = `<i class="fas fa-${theme === 'dark' ? 'sun' : 'moon'}"></i>`;
}

// المحولات
function initConverters() {
    document.querySelectorAll('.converter-card').forEach(card => {
        card.onclick = () => selectConverter(card.dataset.converter);
    });
}

function selectConverter(id) {
    currentConverter = id;
    const config = CONFIG[id];
    
    $('selectedConverter').querySelector('.converter-info').innerHTML = 
        `<i class="fas ${config.icon}"></i><span>${config.name}</span>`;
    $('formats').textContent = config.formats;
    $('fileInput').accept = config.accept;
    $('fileInput').multiple = config.multiple;
    
    uploadedFiles = [];
    updateFilesList();
    setupOptions();
    
    $('uploadSection').classList.add('active');
    $('resultSection').classList.remove('active');
    $('uploadSection').scrollIntoView({ behavior: 'smooth' });
}

function setupOptions() {
    let html = '';
    if (currentConverter === 'img-pdf') {
        html = `
            <div><label>حجم الصفحة</label><select id="pageSize"><option value="a4">A4</option><option value="letter">Letter</option></select></div>
            <div><label>الاتجاه</label><select id="orientation"><option value="portrait">عمودي</option><option value="landscape">أفقي</option></select></div>
        `;
    }
    $('optionsGrid').innerHTML = html;
    $('optionsBox').classList.toggle('active', html !== '');
}

// رفع الملفات
function initUpload() {
    const uploadArea = $('uploadArea');
    const fileInput = $('fileInput');
    
    uploadArea.onclick = () => fileInput.click();
    uploadArea.ondragover = e => { e.preventDefault(); uploadArea.classList.add('dragover'); };
    uploadArea.ondragleave = () => uploadArea.classList.remove('dragover');
    uploadArea.ondrop = e => { e.preventDefault(); uploadArea.classList.remove('dragover'); handleFiles(e.dataTransfer.files); };
    fileInput.onchange = e => handleFiles(e.target.files);
    $('changeConverter').onclick = () => { $('uploadSection').classList.remove('active'); $('converters').scrollIntoView({ behavior: 'smooth' }); };
}

function handleFiles(files) {
    for (let f of files) uploadedFiles.push(f);
    updateFilesList();
}

function updateFilesList() {
    const list = $('filesList');
    list.innerHTML = '';
    uploadedFiles.forEach((file, i) => {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = `
            <div class="file-icon"><i class="fas ${getFileIcon(file.name)}"></i></div>
            <div class="file-info"><h4>${file.name}</h4><span>${formatSize(file.size)}</span></div>
            <button class="file-remove" data-i="${i}"><i class="fas fa-times"></i></button>
        `;
        list.appendChild(div);
    });
    document.querySelectorAll('.file-remove').forEach(btn => {
        btn.onclick = () => { uploadedFiles.splice(btn.dataset.i, 1); updateFilesList(); };
    });
    $('actionBtns').classList.toggle('active', uploadedFiles.length > 0);
}

// الإجراءات
function initActions() {
    $('clearBtn').onclick = () => { uploadedFiles = []; updateFilesList(); $('fileInput').value = ''; };
    $('convertBtn').onclick = startConversion;
    $('downloadAll').onclick = () => convertedResults.forEach(r => download(r.blob, r.name));
    $('convertMore').onclick = $('retryBtn').onclick = () => {
        $('resultSection').classList.remove('active');
        $('uploadSection').classList.add('active');
        uploadedFiles = [];
        updateFilesList();
    };
}

async function startConversion() {
    if (!uploadedFiles.length) return alert('أضف ملفات أولاً');
    
    $('uploadSection').classList.remove('active');
    $('resultSection').classList.add('active');
    showProgress();
    
    try {
        const opts = { pageSize: $('pageSize')?.value || 'a4', orientation: $('orientation')?.value || 'portrait' };
        convertedResults = await convert(currentConverter, uploadedFiles, opts);
        showSuccess();
    } catch (err) {
        showError(err.message);
    }
}

function showProgress() {
    $('progressBox').classList.add('active');
    $('successBox').classList.remove('active');
    $('errorBox').classList.remove('active');
    setProgress(0);
}

function showSuccess() {
    $('progressBox').classList.remove('active');
    $('successBox').classList.add('active');
    
    const list = $('resultFiles');
    list.innerHTML = '';
    convertedResults.forEach((r, i) => {
        const div = document.createElement('div');
        div.className = 'result-file';
        div.innerHTML = `
            <div class="result-file-info">
                <div class="result-file-icon"><i class="fas ${getFileIcon(r.name)}"></i></div>
                <div><div class="result-file-name">${r.name}</div><div class="result-file-size">${formatSize(r.blob.size)}</div></div>
            </div>
            <button class="download-btn" data-i="${i}"><i class="fas fa-download"></i></button>
        `;
        list.appendChild(div);
    });
    document.querySelectorAll('.download-btn').forEach(btn => {
        btn.onclick = () => download(convertedResults[btn.dataset.i].blob, convertedResults[btn.dataset.i].name);
    });
}

function showError(msg) {
    $('progressBox').classList.remove('active');
    $('errorBox').classList.add('active');
    $('errorMsg').textContent = msg;
}

// ========== المحولات ==========

async function convert(type, files, opts) {
    switch (type) {
        case 'img-pdf': return [{ blob: await imagesToPDF(files, opts), name: 'converted.pdf' }];
        case 'pdf-word': return [{ blob: await pdfToWord(files[0]), name: getBaseName(files[0].name) + '.doc' }];
        case 'word-pdf': return [{ blob: await wordToPDF(files[0]), name: getBaseName(files[0].name) + '.pdf' }];
    }
}

// صور → PDF
async function imagesToPDF(files, opts) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: opts.orientation, format: opts.pageSize });
    
    for (let i = 0; i < files.length; i++) {
        if (i > 0) pdf.addPage();
        const dataUrl = await toDataURL(files[i]);
        const img = await loadImg(dataUrl);
        const pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
        const r = Math.min((pw - 20) / img.width, (ph - 20) / img.height);
        pdf.addImage(dataUrl, 'JPEG', (pw - img.width * r) / 2, (ph - img.height * r) / 2, img.width * r, img.height * r);
        setProgress((i + 1) / files.length * 100);
    }
    return pdf.output('blob');
}

// PDF → Word
async function pdfToWord(file) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf = await pdfjsLib.getDocument(await toArrayBuffer(file)).promise;
    let textHtml = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const text = await page.getTextContent();
        const pageText = text.items.map(item => item.str).join(' ');
        if (pageText.trim()) {
            textHtml += `<p style="direction:rtl;text-align:right;">${pageText}</p>`;
        }
        setProgress(i / pdf.numPages * 100);
    }
    
    if (!textHtml) textHtml = '<p>لم يتم العثور على نص</p>';
    
    const html = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
        <head><meta charset="utf-8"></head>
        <body style="direction:rtl;">${textHtml}</body>
        </html>
    `;
    
    return new Blob([html], { type: 'application/msword' });
}

// Word → PDF
async function wordToPDF(file) {
    const result = await mammoth.convertToHtml({ arrayBuffer: await toArrayBuffer(file) });
    setProgress(50);
    
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const div = document.createElement('div');
    div.innerHTML = result.value;
    const text = div.textContent || '';
    
    const lines = pdf.splitTextToSize(text, 170);
    let y = 20;
    
    for (const line of lines) {
        if (y > 280) { pdf.addPage(); y = 20; }
        pdf.text(line, 190, y, { align: 'right' });
        y += 7;
    }
    
    setProgress(100);
    return pdf.output('blob');
}

// ========== مساعدات ==========

function toDataURL(file) {
    return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
}

function toArrayBuffer(file) {
    return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsArrayBuffer(file); });
}

function loadImg(src) {
    return new Promise(r => { const img = new Image(); img.onload = () => r(img); img.src = src; });
}

function setProgress(p) {
    $('progressFill').style.width = p + '%';
    $('progressText').textContent = Math.round(p) + '%';
}

function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
}

function formatSize(b) {
    if (!b) return '0 بايت';
    const k = 1024, s = ['بايت', 'كيلوبايت', 'ميجابايت'];
    const i = Math.floor(Math.log(b) / Math.log(k));
    return (b / Math.pow(k, i)).toFixed(1) + ' ' + s[i];
}

function getFileIcon(name) {
    const ext = name.split('.').pop().toLowerCase();
    return { pdf: 'fa-file-pdf', doc: 'fa-file-word', docx: 'fa-file-word', jpg: 'fa-file-image', jpeg: 'fa-file-image', png: 'fa-file-image' }[ext] || 'fa-file';
}

function getBaseName(name) {
    return name.substring(0, name.lastIndexOf('.'));
}

console.log('🚀 كونفرتر جاهز!');
