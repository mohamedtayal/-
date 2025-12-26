/**
 * helpers.js - وظائف مساعدة للموقع
 * يحتوي على الدوال المشتركة والأدوات المساعدة
 */

// ===== تنسيق حجم الملف =====
function formatFileSize(bytes) {
    if (bytes === 0) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// ===== الحصول على أيقونة الملف =====
function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const icons = {
        pdf: 'fa-file-pdf',
        doc: 'fa-file-word',
        docx: 'fa-file-word',
        xls: 'fa-file-excel',
        xlsx: 'fa-file-excel',
        ppt: 'fa-file-powerpoint',
        pptx: 'fa-file-powerpoint',
        jpg: 'fa-file-image',
        jpeg: 'fa-file-image',
        png: 'fa-file-image',
        gif: 'fa-file-image',
        webp: 'fa-file-image',
        svg: 'fa-file-image',
        mp4: 'fa-file-video',
        avi: 'fa-file-video',
        mov: 'fa-file-video',
        mp3: 'fa-file-audio',
        wav: 'fa-file-audio',
        ogg: 'fa-file-audio',
        zip: 'fa-file-archive',
        rar: 'fa-file-archive',
        html: 'fa-file-code',
        css: 'fa-file-code',
        js: 'fa-file-code'
    };
    return icons[ext] || 'fa-file';
}

// ===== التحقق من نوع الملف =====
function validateFileType(file, allowedTypes) {
    const ext = file.name.split('.').pop().toLowerCase();
    return allowedTypes.includes(ext);
}

// ===== الأنواع المدعومة لكل محول =====
const converterFormats = {
    'pdf-word': {
        input: ['pdf', 'doc', 'docx'],
        output: ['pdf', 'docx'],
        label: 'PDF, DOC, DOCX'
    },
    'pdf-excel': {
        input: ['pdf', 'xls', 'xlsx'],
        output: ['pdf', 'xlsx'],
        label: 'PDF, XLS, XLSX'
    },
    'pdf-ppt': {
        input: ['pdf', 'ppt', 'pptx'],
        output: ['pdf', 'pptx'],
        label: 'PDF, PPT, PPTX'
    },
    'word-html': {
        input: ['doc', 'docx', 'html'],
        output: ['docx', 'html'],
        label: 'DOC, DOCX, HTML'
    },
    'jpg-png': {
        input: ['jpg', 'jpeg', 'png'],
        output: ['jpg', 'png'],
        label: 'JPG, JPEG, PNG'
    },
    'img-webp': {
        input: ['jpg', 'jpeg', 'png', 'gif'],
        output: ['webp'],
        label: 'JPG, PNG, GIF'
    },
    'pdf-img': {
        input: ['pdf', 'jpg', 'jpeg', 'png'],
        output: ['pdf', 'jpg', 'png'],
        label: 'PDF, JPG, PNG'
    },
    'img-compress': {
        input: ['jpg', 'jpeg', 'png', 'webp'],
        output: ['jpg', 'png', 'webp'],
        label: 'JPG, PNG, WebP'
    },
    'mp4-mp3': {
        input: ['mp4', 'avi', 'mov', 'webm'],
        output: ['mp3'],
        label: 'MP4, AVI, MOV, WebM'
    },
    'audio-convert': {
        input: ['mp3', 'wav', 'ogg'],
        output: ['mp3', 'wav', 'ogg'],
        label: 'MP3, WAV, OGG'
    },
    'video-compress': {
        input: ['mp4', 'avi', 'mov'],
        output: ['mp4'],
        label: 'MP4, AVI, MOV'
    },
    'ocr': {
        input: ['jpg', 'jpeg', 'png', 'gif'],
        output: ['txt'],
        label: 'JPG, PNG, GIF'
    },
    'merge-pdf': {
        input: ['pdf'],
        output: ['pdf'],
        label: 'PDF'
    },
    'zip': {
        input: ['*'],
        output: ['zip'],
        label: 'جميع الملفات'
    }
};

// ===== الحصول على معلومات المحول =====
function getConverterInfo(converterId) {
    return converterFormats[converterId] || null;
}

// ===== إنشاء عنصر ملف =====
function createFileElement(file, index) {
    const div = document.createElement('div');
    div.className = 'file-item';
    div.dataset.index = index;
    div.innerHTML = `
        <div class="file-icon">
            <i class="fas ${getFileIcon(file.name)}"></i>
        </div>
        <div class="file-info">
            <h4>${file.name}</h4>
            <p>${formatFileSize(file.size)}</p>
        </div>
        <button class="file-remove" data-index="${index}">
            <i class="fas fa-times"></i>
        </button>
    `;
    return div;
}

// ===== تحميل الملف =====
function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ===== قراءة الملف كـ ArrayBuffer =====
function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

// ===== قراءة الملف كـ DataURL =====
function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ===== تأخير =====
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== إظهار رسالة خطأ =====
function showError(message) {
    const uploadArea = document.getElementById('uploadArea');
    uploadArea.classList.add('error');
    setTimeout(() => uploadArea.classList.remove('error'), 500);
    alert(message);
}

// ===== تحديث شريط التقدم =====
function updateProgress(percent) {
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    if (progressFill) progressFill.style.width = percent + '%';
    if (progressText) progressText.textContent = Math.round(percent) + '%';
}

// ===== تصدير الدوال =====
window.helpers = {
    formatFileSize,
    getFileIcon,
    validateFileType,
    getConverterInfo,
    createFileElement,
    downloadBlob,
    readFileAsArrayBuffer,
    readFileAsDataURL,
    delay,
    showError,
    updateProgress,
    converterFormats
};
