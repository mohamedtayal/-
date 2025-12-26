/**
 * main.js - الملف الرئيسي للموقع
 * يدير التفاعلات والأحداث الرئيسية
 */

// ===== المتغيرات العامة =====
let currentConverter = null;
let uploadedFiles = [];

// ===== عناصر DOM =====
const elements = {
    navbar: document.getElementById('navbar'),
    mobileMenu: document.getElementById('mobileMenu'),
    navLinks: document.querySelector('.nav-links'),
    convertersGrid: document.getElementById('convertersGrid'),
    categoryBtns: document.querySelectorAll('.category-btn'),
    uploadSection: document.getElementById('uploadSection'),
    uploadArea: document.getElementById('uploadArea'),
    fileInput: document.getElementById('fileInput'),
    filesList: document.getElementById('filesList'),
    conversionOptions: document.getElementById('conversionOptions'),
    optionsGrid: document.getElementById('optionsGrid'),
    actionButtons: document.getElementById('actionButtons'),
    clearFiles: document.getElementById('clearFiles'),
    startConversion: document.getElementById('startConversion'),
    changeConverter: document.getElementById('changeConverter'),
    selectedConverter: document.getElementById('selectedConverter'),
    supportedFormats: document.getElementById('supportedFormats'),
    resultSection: document.getElementById('resultSection'),
    progressContainer: document.getElementById('progressContainer'),
    successContainer: document.getElementById('successContainer'),
    errorContainer: document.getElementById('errorContainer'),
    resultFiles: document.getElementById('resultFiles'),
    downloadAll: document.getElementById('downloadAll'),
    convertMore: document.getElementById('convertMore'),
    retryConversion: document.getElementById('retryConversion')
};

// ===== القائمة المتنقلة =====
elements.mobileMenu?.addEventListener('click', () => {
    elements.mobileMenu.classList.toggle('active');
    elements.navLinks.classList.toggle('active');
});

// ===== تصفية المحولات حسب الفئة =====
elements.categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        elements.categoryBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const category = btn.dataset.category;
        const cards = document.querySelectorAll('.converter-card');
        
        cards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.classList.remove('hidden');
                gsap.fromTo(card, 
                    { opacity: 0, y: 30 },
                    { opacity: 1, y: 0, duration: 0.4 }
                );
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// ===== اختيار محول =====
document.querySelectorAll('.converter-card').forEach(card => {
    card.addEventListener('click', () => {
        currentConverter = card.dataset.converter;
        const converterInfo = helpers.getConverterInfo(currentConverter);
        
        if (!converterInfo) return;
        
        // تحديث واجهة المحول المختار
        const icon = card.querySelector('.card-icon i:first-child').className;
        const title = card.querySelector('h3').textContent;
        
        elements.selectedConverter.querySelector('.converter-info').innerHTML = `
            <i class="${icon}"></i>
            <span>${title}</span>
        `;
        
        elements.supportedFormats.querySelector('span').textContent = converterInfo.label;
        
        // تحديث نوع الملفات المقبولة
        const acceptTypes = converterInfo.input.map(ext => `.${ext}`).join(',');
        elements.fileInput.accept = converterInfo.input.includes('*') ? '*' : acceptTypes;
        
        // إظهار قسم الرفع
        elements.uploadSection.classList.add('active');
        elements.resultSection.classList.remove('active');
        
        // إعادة تعيين الملفات
        uploadedFiles = [];
        updateFilesList();
        
        // التمرير إلى قسم الرفع
        elements.uploadSection.scrollIntoView({ behavior: 'smooth' });
        
        // إعداد خيارات التحويل
        setupConversionOptions();
    });
});

// ===== إعداد خيارات التحويل =====
function setupConversionOptions() {
    const converterInfo = helpers.getConverterInfo(currentConverter);
    if (!converterInfo) return;
    
    let optionsHTML = '';
    
    // خيارات حسب نوع المحول
    if (['pdf-word', 'images-pdf', 'pdf-img'].includes(currentConverter)) {
        optionsHTML = `
            <div class="option-group">
                <label>حجم الصفحة</label>
                <select id="pageSize">
                    <option value="a4">A4</option>
                    <option value="letter">Letter</option>
                    <option value="legal">Legal</option>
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
    } else if (['jpg-png', 'img-webp'].includes(currentConverter)) {
        optionsHTML = `
            <div class="option-group">
                <label>صيغة الإخراج</label>
                <select id="outputFormat">
                    ${currentConverter === 'img-webp' ? 
                        '<option value="webp">WebP</option>' :
                        '<option value="png">PNG</option><option value="jpg">JPG</option>'
                    }
                </select>
            </div>
            <div class="option-group">
                <label>الجودة</label>
                <input type="range" id="quality" min="0.1" max="1" step="0.1" value="0.9">
            </div>
        `;
    } else if (currentConverter === 'img-compress') {
        optionsHTML = `
            <div class="option-group">
                <label>الحجم الأقصى (ميجابايت)</label>
                <input type="number" id="maxSize" value="1" min="0.1" max="10" step="0.1">
            </div>
            <div class="option-group">
                <label>أقصى أبعاد</label>
                <select id="maxDimension">
                    <option value="1920">1920px</option>
                    <option value="1280">1280px</option>
                    <option value="800">800px</option>
                </select>
            </div>
        `;
    }
    
    elements.optionsGrid.innerHTML = optionsHTML;
    elements.conversionOptions.classList.toggle('active', optionsHTML !== '');
}

// ===== منطقة الرفع =====
elements.uploadArea?.addEventListener('click', () => {
    elements.fileInput.click();
});

elements.uploadArea?.addEventListener('dragover', (e) => {
    e.preventDefault();
    elements.uploadArea.classList.add('dragover');
});

elements.uploadArea?.addEventListener('dragleave', () => {
    elements.uploadArea.classList.remove('dragover');
});

elements.uploadArea?.addEventListener('drop', (e) => {
    e.preventDefault();
    elements.uploadArea.classList.remove('dragover');
    handleFiles(e.dataTransfer.files);
});

elements.fileInput?.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

// ===== معالجة الملفات =====
function handleFiles(files) {
    const converterInfo = helpers.getConverterInfo(currentConverter);
    if (!converterInfo) return;
    
    for (let file of files) {
        // التحقق من نوع الملف
        if (!converterInfo.input.includes('*')) {
            if (!helpers.validateFileType(file, converterInfo.input)) {
                helpers.showError(`نوع الملف غير مدعوم: ${file.name}`);
                continue;
            }
        }
        
        uploadedFiles.push(file);
    }
    
    updateFilesList();
}

// ===== تحديث قائمة الملفات =====
function updateFilesList() {
    elements.filesList.innerHTML = '';
    
    uploadedFiles.forEach((file, index) => {
        const fileElement = helpers.createFileElement(file, index);
        elements.filesList.appendChild(fileElement);
        
        // أنيميشن الظهور
        gsap.fromTo(fileElement,
            { x: 30, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.4, delay: index * 0.1 }
        );
    });
    
    // إظهار/إخفاء أزرار الإجراءات
    elements.actionButtons.classList.toggle('active', uploadedFiles.length > 0);
    
    // إضافة أحداث حذف الملفات
    document.querySelectorAll('.file-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            removeFile(index);
        });
    });
}

// ===== حذف ملف =====
function removeFile(index) {
    const fileElement = document.querySelector(`.file-item[data-index="${index}"]`);
    
    gsap.to(fileElement, {
        x: -50,
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
            uploadedFiles.splice(index, 1);
            updateFilesList();
        }
    });
}

// ===== مسح جميع الملفات =====
elements.clearFiles?.addEventListener('click', () => {
    gsap.to('.file-item', {
        x: -50,
        opacity: 0,
        duration: 0.3,
        stagger: 0.05,
        onComplete: () => {
            uploadedFiles = [];
            updateFilesList();
            elements.fileInput.value = '';
        }
    });
});

// ===== تغيير المحول =====
elements.changeConverter?.addEventListener('click', () => {
    elements.uploadSection.classList.remove('active');
    document.getElementById('converters').scrollIntoView({ behavior: 'smooth' });
});


// ===== بدء التحويل =====
elements.startConversion?.addEventListener('click', async () => {
    if (uploadedFiles.length === 0) {
        helpers.showError('الرجاء إضافة ملفات أولاً');
        return;
    }
    
    // جمع الخيارات
    const options = {};
    const pageSize = document.getElementById('pageSize');
    const orientation = document.getElementById('orientation');
    const outputFormat = document.getElementById('outputFormat');
    const quality = document.getElementById('quality');
    const maxSize = document.getElementById('maxSize');
    const maxDimension = document.getElementById('maxDimension');
    
    if (pageSize) options.pageSize = pageSize.value;
    if (orientation) options.orientation = orientation.value;
    if (outputFormat) options.outputFormat = outputFormat.value;
    if (quality) options.quality = parseFloat(quality.value);
    if (maxSize) options.maxSize = parseFloat(maxSize.value);
    if (maxDimension) options.maxDimension = parseInt(maxDimension.value);
    
    // إظهار قسم النتائج
    elements.uploadSection.classList.remove('active');
    elements.resultSection.classList.add('active');
    showProgress();
    
    try {
        const results = await converters.convert(currentConverter, uploadedFiles, options);
        showSuccess(results);
    } catch (error) {
        showError(error.message);
    }
});

// ===== إظهار التقدم =====
function showProgress() {
    elements.progressContainer.classList.add('active');
    elements.successContainer.classList.remove('active');
    elements.errorContainer.classList.remove('active');
    
    elements.resultSection.scrollIntoView({ behavior: 'smooth' });
}

// ===== إظهار النجاح =====
let convertedResults = [];

function showSuccess(results) {
    convertedResults = results;
    
    elements.progressContainer.classList.remove('active');
    elements.successContainer.classList.add('active');
    
    // إضافة أيقونة النجاح
    document.querySelector('.success-animation').innerHTML = '<i class="fas fa-check"></i>';
    
    // عرض الملفات المحولة
    elements.resultFiles.innerHTML = '';
    results.forEach((result, index) => {
        const fileElement = document.createElement('div');
        fileElement.className = 'result-file';
        fileElement.innerHTML = `
            <div class="result-file-info">
                <div class="result-file-icon">
                    <i class="fas ${helpers.getFileIcon(result.name)}"></i>
                </div>
                <div>
                    <div class="result-file-name">${result.name}</div>
                    <div class="result-file-size">${helpers.formatFileSize(result.blob.size)}</div>
                </div>
            </div>
            <button class="download-btn" data-index="${index}">
                <i class="fas fa-download"></i>
                تحميل
            </button>
        `;
        elements.resultFiles.appendChild(fileElement);
    });
    
    // أحداث التحميل
    document.querySelectorAll('.download-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            const result = convertedResults[index];
            helpers.downloadBlob(result.blob, result.name);
            
            // أنيميشن الملف الطائر
            animations.animateFileFly(e.currentTarget, elements.downloadAll);
        });
    });
    
    // تشغيل أنيميشن النجاح
    animations.playSuccessAnimation();
}

// ===== إظهار الخطأ =====
function showError(message) {
    elements.progressContainer.classList.remove('active');
    elements.errorContainer.classList.add('active');
    
    document.querySelector('.error-animation').innerHTML = '<i class="fas fa-times"></i>';
    document.getElementById('errorMessage').textContent = message;
    
    animations.playErrorAnimation();
}

// ===== تحميل الكل =====
elements.downloadAll?.addEventListener('click', () => {
    convertedResults.forEach(result => {
        helpers.downloadBlob(result.blob, result.name);
    });
});

// ===== تحويل المزيد =====
elements.convertMore?.addEventListener('click', () => {
    elements.resultSection.classList.remove('active');
    elements.uploadSection.classList.add('active');
    uploadedFiles = [];
    updateFilesList();
    elements.uploadSection.scrollIntoView({ behavior: 'smooth' });
});

// ===== إعادة المحاولة =====
elements.retryConversion?.addEventListener('click', () => {
    elements.resultSection.classList.remove('active');
    elements.uploadSection.classList.add('active');
    elements.uploadSection.scrollIntoView({ behavior: 'smooth' });
});

// ===== التنقل السلس =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
            
            // إغلاق القائمة المتنقلة
            elements.mobileMenu?.classList.remove('active');
            elements.navLinks?.classList.remove('active');
            
            // تحديث الرابط النشط
            document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
            this.classList.add('active');
        }
    });
});

// ===== تحديث الرابط النشط عند التمرير =====
window.addEventListener('scroll', () => {
    const sections = ['home', 'converters', 'features', 'contact'];
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        if (section) {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            
            if (scrollPos >= top && scrollPos < top + height) {
                document.querySelectorAll('.nav-links a').forEach(a => {
                    a.classList.remove('active');
                    if (a.getAttribute('href') === `#${sectionId}`) {
                        a.classList.add('active');
                    }
                });
            }
        }
    });
});

// ===== تهيئة الصفحة =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 ConvertHub جاهز للعمل!');
});


// ===== Dark/Light Theme Toggle =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle?.querySelector('i');

// Check saved theme
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggle?.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    if (themeIcon) {
        themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}
