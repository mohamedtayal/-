/**
 * ConvertHub - Main Application
 * محول الملفات الشامل
 */

// ===== Configuration =====
const CONFIG = {
    converters: {
        'img-pdf': { name: 'صور → PDF', icon: 'fa-image', formats: 'JPG, PNG, GIF, WebP', accept: 'image/*' },
        'jpg-png': { name: 'JPG ⇄ PNG', icon: 'fa-file-image', formats: 'JPG, PNG', accept: '.jpg,.jpeg,.png' },
        'img-webp': { name: 'صور → WebP', icon: 'fa-image', formats: 'JPG, PNG, GIF', accept: 'image/*' },
        'img-compress': { name: 'ضغط الصور', icon: 'fa-compress-alt', formats: 'JPG, PNG, WebP', accept: 'image/*' },
        'word-pdf': { name: 'Word → PDF', icon: 'fa-file-word', formats: 'DOC, DOCX', accept: '.doc,.docx' },
        'zip': { name: 'ضغط ZIP', icon: 'fa-file-archive', formats: 'جميع الملفات', accept: '*' }
    }
};

// ===== State =====
let currentConverter = null;
let uploadedFiles = [];
let convertedResults = [];

// ===== DOM Elements =====
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

const DOM = {
    navbar: $('navbar'),
    navLinks: $('navLinks'),
    mobileMenu: $('mobileMenu'),
    convertersGrid: $('convertersGrid'),
    uploadSection: $('uploadSection'),
    uploadArea: $('uploadArea'),
    fileInput: $('fileInput'),
    filesList: $('filesList'),
    optionsBox: $('optionsBox'),
    optionsGrid: $('optionsGrid'),
    actionBtns: $('actionBtns'),
    clearBtn: $('clearBtn'),
    convertBtn: $('convertBtn'),
    changeBtn: $('changeBtn'),
    selectedConverter: $('selectedConverter'),
    formats: $('formats'),
    resultSection: $('resultSection'),
    progressBox: $('progressBox'),
    progressFill: $('progressFill'),
    progressText: $('progressText'),
    successBox: $('successBox'),
    resultFiles: $('resultFiles'),
    downloadAll: $('downloadAll'),
    convertMore: $('convertMore'),
    errorBox: $('errorBox'),
    errorMsg: $('errorMsg'),
    retryBtn: $('retryBtn')
};

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initCategories();
    initConverterCards();
    initUpload();
    initActions();
    initAnimations();
});

// ===== Navbar =====
function initNavbar() {
    // Scroll effect
    window.addEventListener('scroll', () => {
        DOM.navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
    
    // Mobile menu
    DOM.mobileMenu.addEventListener('click', () => {
        DOM.mobileMenu.classList.toggle('active');
        DOM.navLinks.classList.toggle('active');
    });
    
    // Smooth scroll
    $$('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            const target = document.querySelector(a.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                DOM.navLinks.classList.remove('active');
                DOM.mobileMenu.classList.remove('active');
            }
        });
    });
}

// ===== Categories Filter =====
function initCategories() {
    $$('.cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.cat-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const cat = btn.dataset.cat;
            $$('.converter-card').forEach(card => {
                const show = cat === 'all' || card.dataset.cat === cat;
                card.classList.toggle('hidden', !show);
            });
        });
    });
}

// ===== Converter Cards =====
function initConverterCards() {
    $$('.converter-card').forEach(card => {
        card.addEventListener('click', () => {
            selectConverter(card.dataset.id);
        });
    });
}

function selectConverter(id) {
    currentConverter = id;
    const config = CONFIG.converters[id];
    if (!config) return;
    
    // Update UI
    DOM.selectedConverter.querySelector('.converter-info').innerHTML = 
        `<i class="fas ${config.icon}"></i><span>${config.name}</span>`;
    DOM.formats.textContent = config.formats;
    DOM.fileInput.accept = config.accept;
    
    // Reset
    uploadedFiles = [];
    updateFilesList();
    setupOptions();
    
    // Show upload section
    DOM.uploadSection.classList.add('active');
    DOM.resultSection.classList.remove('active');
    DOM.uploadSection.scrollIntoView({ behavior: 'smooth' });
}

function setupOptions() {
    let html = '';
    
    if (currentConverter === 'img-pdf') {
        html = `
            <div class="option-group">
                <label>حجم الصفحة</label>
                <select id="pageSize">
                    <option value="a4">A4</option>
                    <option value="letter">Letter</option>
                </select>
            </div>
            <div class="option-group">
                <label>الاتجاه</label>
                <select id="orientation">
                    <option value="portrait">عمودي</option>
                    <option value="landscape">أفقي</option>
                </select>
            </div>
        `;
    } else if (currentConverter === 'jpg-png') {
        html = `
            <div class="option-group">
                <label>تحويل إلى</label>
                <select id="outputFormat">
                    <option value="png">PNG</option>
                    <option value="jpg">JPG</option>
                </select>
            </div>
        `;
    }
    
    DOM.optionsGrid.innerHTML = html;
    DOM.optionsBox.classList.toggle('active', html !== '');
}

// ===== Upload =====
function initUpload() {
    DOM.uploadArea.addEventListener('click', () => DOM.fileInput.click());
    
    DOM.uploadArea.addEventListener('dragover', e => {
        e.preventDefault();
        DOM.uploadArea.classList.add('dragover');
    });
    
    DOM.uploadArea.addEventListener('dragleave', () => {
        DOM.uploadArea.classList.remove('dragover');
    });
    
    DOM.uploadArea.addEventListener('drop', e => {
        e.preventDefault();
        DOM.uploadArea.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });
    
    DOM.fileInput.addEventListener('change', e => {
        handleFiles(e.target.files);
    });
    
    DOM.changeBtn.addEventListener('click', () => {
        DOM.uploadSection.classList.remove('active');
        document.querySelector('#converters').scrollIntoView({ behavior: 'smooth' });
    });
}

function handleFiles(files) {
    for (let file of files) {
        uploadedFiles.push(file);
    }
    updateFilesList();
}

function updateFilesList() {
    DOM.filesList.innerHTML = '';
    
    uploadedFiles.forEach((file, i) => {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = `
            <div class="file-icon"><i class="fas ${getFileIcon(file.name)}"></i></div>
            <div class="file-info">
                <h4>${file.name}</h4>
                <span>${formatSize(file.size)}</span>
            </div>
            <button class="file-remove" data-index="${i}"><i class="fas fa-times"></i></button>
        `;
        DOM.filesList.appendChild(div);
    });
    
    // Remove handlers
    $$('.file-remove').forEach(btn => {
        btn.addEventListener('click', () => {
            uploadedFiles.splice(btn.dataset.index, 1);
            updateFilesList();
        });
    });
    
    DOM.actionBtns.classList.toggle('active', uploadedFiles.length > 0);
}

// ===== Actions =====
function initActions() {
    DOM.clearBtn.addEventListener('click', () => {
        uploadedFiles = [];
        updateFilesList();
        DOM.fileInput.value = '';
    });
    
    DOM.convertBtn.addEventListener('click', startConversion);
    DOM.downloadAll.addEventListener('click', downloadAllFiles);
    DOM.convertMore.addEventListener('click', resetToUpload);
    DOM.retryBtn.addEventListener('click', resetToUpload);
}

async function startConversion() {
    if (uploadedFiles.length === 0) return alert('الرجاء إضافة ملفات أولاً');
    
    // Get options
    const options = {
        pageSize: $('pageSize')?.value || 'a4',
        orientation: $('orientation')?.value || 'portrait',
        outputFormat: $('outputFormat')?.value || 'png'
    };
    
    // Show progress
    DOM.uploadSection.classList.remove('active');
    DOM.resultSection.classList.add('active');
    showProgress();
    
    try {
        convertedResults = await convert(currentConverter, uploadedFiles, options);
        showSuccess();
    } catch (error) {
        showError(error.message);
    }
}

function showProgress() {
    DOM.progressBox.classList.add('active');
    DOM.successBox.classList.remove('active');
    DOM.errorBox.classList.remove('active');
    updateProgress(0);
}

function showSuccess() {
    DOM.progressBox.classList.remove('active');
    DOM.successBox.classList.add('active');
    
    DOM.resultFiles.innerHTML = '';
    convertedResults.forEach((result, i) => {
        const div = document.createElement('div');
        div.className = 'result-file';
        div.innerHTML = `
            <div class="result-file-info">
                <div class="result-file-icon"><i class="fas ${getFileIcon(result.name)}"></i></div>
                <div>
                    <div class="result-file-name">${result.name}</div>
                    <div class="result-file-size">${formatSize(result.blob.size)}</div>
                </div>
            </div>
            <button class="download-btn" data-index="${i}"><i class="fas fa-download"></i> تحميل</button>
        `;
        DOM.resultFiles.appendChild(div);
    });
    
    $$('.download-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const result = convertedResults[btn.dataset.index];
            downloadBlob(result.blob, result.name);
        });
    });
}

function showError(message) {
    DOM.progressBox.classList.remove('active');
    DOM.errorBox.classList.add('active');
    DOM.errorMsg.textContent = message;
}

function resetToUpload() {
    DOM.resultSection.classList.remove('active');
    DOM.uploadSection.classList.add('active');
    uploadedFiles = [];
    updateFilesList();
}

function downloadAllFiles() {
    convertedResults.forEach(r => downloadBlob(r.blob, r.name));
}

// ===== Converters =====
async function convert(type, files, options) {
    const results = [];
    
    switch (type) {
        case 'img-pdf':
            const pdfBlob = await imagesToPDF(files, options);
            results.push({ blob: pdfBlob, name: 'converted.pdf' });
            break;
            
        case 'jpg-png':
        case 'img-webp':
            const format = type === 'img-webp' ? 'webp' : options.outputFormat;
            for (let i = 0; i < files.length; i++) {
                const blob = await convertImage(files[i], format);
                results.push({ blob, name: files[i].name.replace(/\.[^.]+$/, `.${format}`) });
                updateProgress(((i + 1) / files.length) * 100);
            }
            break;
            
        case 'img-compress':
            for (let i = 0; i < files.length; i++) {
                const blob = await compressImage(files[i]);
                results.push({ blob, name: 'compressed-' + files[i].name });
                updateProgress(((i + 1) / files.length) * 100);
            }
            break;
            
        case 'zip':
            const zipBlob = await createZip(files);
            results.push({ blob: zipBlob, name: 'archive.zip' });
            break;
            
        default:
            throw new Error('هذه الميزة قيد التطوير');
    }
    
    return results;
}

async function imagesToPDF(files, options) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
        orientation: options.orientation,
        format: options.pageSize
    });
    
    for (let i = 0; i < files.length; i++) {
        if (i > 0) pdf.addPage();
        
        const dataUrl = await readAsDataURL(files[i]);
        const img = await loadImage(dataUrl);
        
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        const ratio = Math.min((pageW - 20) / img.width, (pageH - 20) / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        
        pdf.addImage(dataUrl, 'JPEG', (pageW - w) / 2, (pageH - h) / 2, w, h);
        updateProgress(((i + 1) / files.length) * 100);
    }
    
    return pdf.output('blob');
}

async function convertImage(file, format) {
    const dataUrl = await readAsDataURL(file);
    const img = await loadImage(dataUrl);
    
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext('2d').drawImage(img, 0, 0);
    
    return new Promise(r => canvas.toBlob(r, `image/${format === 'jpg' ? 'jpeg' : format}`, 0.9));
}

async function compressImage(file) {
    const dataUrl = await readAsDataURL(file);
    const img = await loadImage(dataUrl);
    
    let w = img.width, h = img.height;
    const max = 1920;
    if (w > max || h > max) {
        const ratio = Math.min(max / w, max / h);
        w *= ratio;
        h *= ratio;
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    
    return new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.7));
}

async function createZip(files) {
    const zip = new JSZip();
    for (let i = 0; i < files.length; i++) {
        zip.file(files[i].name, await readAsArrayBuffer(files[i]));
        updateProgress(((i + 1) / files.length) * 80);
    }
    updateProgress(100);
    return await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}

// ===== Helpers =====
function readAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function readAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}

function updateProgress(percent) {
    DOM.progressFill.style.width = percent + '%';
    DOM.progressText.textContent = Math.round(percent) + '%';
}

function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
}

function formatSize(bytes) {
    if (bytes === 0) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getFileIcon(name) {
    const ext = name.split('.').pop().toLowerCase();
    const icons = {
        pdf: 'fa-file-pdf', doc: 'fa-file-word', docx: 'fa-file-word',
        jpg: 'fa-file-image', jpeg: 'fa-file-image', png: 'fa-file-image',
        gif: 'fa-file-image', webp: 'fa-file-image', zip: 'fa-file-archive'
    };
    return icons[ext] || 'fa-file';
}

// ===== Animations =====
function initAnimations() {
    if (typeof gsap === 'undefined') return;
    
    gsap.registerPlugin(ScrollTrigger);
    
    // Hero
    gsap.from('.hero-content h1', { y: 50, opacity: 0, duration: 1 });
    gsap.from('.hero-content p', { y: 30, opacity: 0, duration: 1, delay: 0.3 });
    gsap.from('.cta-btn', { scale: 0, opacity: 0, duration: 0.6, delay: 0.6, ease: 'back.out(1.7)' });
    
    // Shapes
    gsap.to('.shape-1', { x: 50, y: 30, duration: 8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.shape-2', { x: -40, y: -50, duration: 10, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    
    // Cards
    gsap.from('.converter-card', {
        y: 60, opacity: 0, duration: 0.6, stagger: 0.1,
        scrollTrigger: { trigger: '.converters-grid', start: 'top 80%' }
    });
    
    // Features
    gsap.from('.feature-card', {
        y: 60, opacity: 0, duration: 0.6, stagger: 0.15,
        scrollTrigger: { trigger: '.features-grid', start: 'top 80%' }
    });
}

console.log('🚀 ConvertHub Ready!');
