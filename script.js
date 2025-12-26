const { jsPDF } = window.jspdf;
const { Document, Packer, Paragraph, ImageRun, TextRun, HeadingLevel } = window.docx;

// تبديل التبويبات
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.add('active');
    });
});

// تخزين الملفات لكل قسم
const filesData = {
    'images-pdf': [],
    'images-word': [],
    'word-pdf': null,
    'pdf-word': null
};

// إعداد مناطق الرفع
document.querySelectorAll('.upload-area').forEach(area => {
    const type = area.dataset.type;
    const input = area.querySelector('.file-input');
    
    area.addEventListener('click', () => input.click());
    
    area.addEventListener('dragover', (e) => {
        e.preventDefault();
        area.classList.add('dragover');
    });
    
    area.addEventListener('dragleave', () => area.classList.remove('dragover'));
    
    area.addEventListener('drop', (e) => {
        e.preventDefault();
        area.classList.remove('dragover');
        handleFiles(type, e.dataTransfer.files);
    });
    
    input.addEventListener('change', (e) => handleFiles(type, e.target.files));
});

// معالجة الملفات
function handleFiles(type, files) {
    const section = document.getElementById(type);
    
    if (type === 'images-pdf' || type === 'images-word') {
        for (let file of files) {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    filesData[type].push({ src: e.target.result, name: file.name });
                    updateImagePreview(type);
                };
                reader.readAsDataURL(file);
            }
        }
    } else {
        const file = files[0];
        if (file) {
            filesData[type] = file;
            showFileInfo(type, file);
        }
    }
}

// تحديث معاينة الصور
function updateImagePreview(type) {
    const section = document.getElementById(type);
    const preview = section.querySelector('.preview-area');
    const controls = section.querySelector('.controls');
    
    preview.innerHTML = '';
    filesData[type].forEach((img, index) => {
        const div = document.createElement('div');
        div.className = 'image-item';
        div.innerHTML = `
            <img src="${img.src}" alt="صورة ${index + 1}">
            <button class="remove-btn" onclick="removeImage('${type}', ${index})">×</button>
            <span class="image-number">${index + 1}</span>
        `;
        preview.appendChild(div);
    });
    
    controls.style.display = filesData[type].length > 0 ? 'block' : 'none';
}

// حذف صورة
function removeImage(type, index) {
    filesData[type].splice(index, 1);
    updateImagePreview(type);
}

// عرض معلومات الملف
function showFileInfo(type, file) {
    const section = document.getElementById(type);
    const fileInfo = section.querySelector('.file-info');
    const controls = section.querySelector('.controls');
    
    const icon = type === 'word-pdf' ? '📄' : '📑';
    const size = (file.size / 1024).toFixed(2);
    
    fileInfo.innerHTML = `
        <span class="file-icon">${icon}</span>
        <div class="file-details">
            <h3>${file.name}</h3>
            <p>الحجم: ${size} كيلوبايت</p>
        </div>
    `;
    fileInfo.classList.add('show');
    controls.style.display = 'block';
}

// أزرار المسح
document.querySelectorAll('.clear-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const section = btn.closest('.tab-content');
        const type = section.id;
        
        if (type === 'images-pdf' || type === 'images-word') {
            filesData[type] = [];
            updateImagePreview(type);
        } else {
            filesData[type] = null;
            section.querySelector('.file-info').classList.remove('show');
            section.querySelector('.controls').style.display = 'none';
        }
        section.querySelector('.file-input').value = '';
    });
});


// أزرار التحويل
document.querySelectorAll('.convert-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        const section = btn.closest('.tab-content');
        const type = section.id;
        
        btn.disabled = true;
        const originalText = btn.textContent;
        btn.innerHTML = 'جاري التحويل... <span class="loading"></span>';
        
        try {
            switch(type) {
                case 'images-pdf':
                    await convertImagesToPDF();
                    break;
                case 'images-word':
                    await convertImagesToWord();
                    break;
                case 'word-pdf':
                    await convertWordToPDF();
                    break;
                case 'pdf-word':
                    await convertPDFToWord();
                    break;
            }
        } catch (error) {
            alert('حدث خطأ: ' + error.message);
        }
        
        btn.disabled = false;
        btn.textContent = originalText;
    });
});

// تحويل صور إلى PDF
async function convertImagesToPDF() {
    const images = filesData['images-pdf'];
    if (images.length === 0) {
        alert('الرجاء إضافة صور أولاً');
        return;
    }
    
    const section = document.getElementById('images-pdf');
    const pageSize = section.querySelector('.page-size').value;
    const orientation = section.querySelector('.orientation').value;
    
    const pdf = new jsPDF({ orientation, format: pageSize });
    
    for (let i = 0; i < images.length; i++) {
        if (i > 0) pdf.addPage();
        
        const img = new Image();
        img.src = images[i].src;
        
        await new Promise((resolve) => {
            img.onload = () => {
                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();
                
                let imgWidth = img.width;
                let imgHeight = img.height;
                const ratio = Math.min((pageWidth - 20) / imgWidth, (pageHeight - 20) / imgHeight);
                imgWidth *= ratio;
                imgHeight *= ratio;
                
                const x = (pageWidth - imgWidth) / 2;
                const y = (pageHeight - imgHeight) / 2;
                
                pdf.addImage(images[i].src, 'JPEG', x, y, imgWidth, imgHeight);
                resolve();
            };
        });
    }
    
    pdf.save('صور-محولة.pdf');
}

// تحويل صور إلى Word
async function convertImagesToWord() {
    const images = filesData['images-word'];
    if (images.length === 0) {
        alert('الرجاء إضافة صور أولاً');
        return;
    }
    
    const children = [];
    
    for (let img of images) {
        const response = await fetch(img.src);
        const blob = await response.blob();
        const arrayBuffer = await blob.arrayBuffer();
        
        const tempImg = new Image();
        tempImg.src = img.src;
        await new Promise(r => tempImg.onload = r);
        
        const maxWidth = 600;
        const ratio = Math.min(maxWidth / tempImg.width, 1);
        
        children.push(
            new Paragraph({
                children: [
                    new ImageRun({
                        data: arrayBuffer,
                        transformation: {
                            width: tempImg.width * ratio,
                            height: tempImg.height * ratio
                        }
                    })
                ],
                spacing: { after: 200 }
            })
        );
    }
    
    const doc = new Document({
        sections: [{ children }]
    });
    
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, 'صور-محولة.docx');
}

// تحويل Word إلى PDF
async function convertWordToPDF() {
    const file = filesData['word-pdf'];
    if (!file) {
        alert('الرجاء اختيار ملف Word أولاً');
        return;
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.convertToHtml({ arrayBuffer });
    
    const container = document.createElement('div');
    container.innerHTML = result.value;
    container.style.cssText = 'padding: 40px; font-family: Arial, sans-serif; direction: rtl;';
    
    const opt = {
        margin: 10,
        filename: file.name.replace(/\.(doc|docx)$/i, '.pdf'),
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    await html2pdf().set(opt).from(container).save();
}

// تحويل PDF إلى Word
async function convertPDFToWord() {
    const file = filesData['pdf-word'];
    if (!file) {
        alert('الرجاء اختيار ملف PDF أولاً');
        return;
    }
    
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    const children = [];
    
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        let pageText = '';
        textContent.items.forEach(item => {
            pageText += item.str + ' ';
        });
        
        if (pageText.trim()) {
            children.push(
                new Paragraph({
                    children: [new TextRun({ text: pageText.trim(), size: 24 })],
                    spacing: { after: 200 },
                    bidirectional: true
                })
            );
        }
        
        if (i < pdf.numPages) {
            children.push(new Paragraph({ children: [], pageBreakBefore: true }));
        }
    }
    
    if (children.length === 0) {
        children.push(new Paragraph({ children: [new TextRun('لم يتم العثور على نص في الملف')] }));
    }
    
    const doc = new Document({
        sections: [{ children }]
    });
    
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, file.name.replace('.pdf', '.docx'));
}

// تحميل الملف
function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
