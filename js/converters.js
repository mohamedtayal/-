/**
 * converters.js - محولات الملفات
 */

// ===== تحويل الصور إلى PDF =====
async function imagesToPDF(files, options = {}) {
    const { jsPDF } = window.jspdf;
    
    const orientation = options.orientation || 'portrait';
    const format = options.pageSize || 'a4';
    
    const pdf = new jsPDF({ orientation, format });

    for (let i = 0; i < files.length; i++) {
        if (i > 0) pdf.addPage();
        
        const dataUrl = await readAsDataURL(files[i]);
        
        await new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();
                
                const ratio = Math.min(
                    (pageWidth - 20) / img.width,
                    (pageHeight - 20) / img.height
                );
                
                const imgWidth = img.width * ratio;
                const imgHeight = img.height * ratio;
                const x = (pageWidth - imgWidth) / 2;
                const y = (pageHeight - imgHeight) / 2;
                
                pdf.addImage(dataUrl, 'JPEG', x, y, imgWidth, imgHeight);
                resolve();
            };
            img.src = dataUrl;
        });
        
        updateProgress(((i + 1) / files.length) * 100);
    }

    return pdf.output('blob');
}

// ===== تحويل صورة لصيغة أخرى =====
async function convertImage(file, targetFormat, quality = 0.9) {
    const dataUrl = await readAsDataURL(file);
    
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            
            const mimeType = `image/${targetFormat === 'jpg' ? 'jpeg' : targetFormat}`;
            canvas.toBlob(blob => resolve(blob), mimeType, quality);
        };
        img.src = dataUrl;
    });
}

// ===== ضغط الصور =====
async function compressImage(file, options = {}) {
    const maxSizeMB = options.maxSize || 1;
    const maxDimension = options.maxDimension || 1920;
    
    const dataUrl = await readAsDataURL(file);
    
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            let width = img.width;
            let height = img.height;
            
            // تصغير الأبعاد إذا لزم الأمر
            if (width > maxDimension || height > maxDimension) {
                const ratio = Math.min(maxDimension / width, maxDimension / height);
                width *= ratio;
                height *= ratio;
            }
            
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // ضغط بجودة منخفضة
            canvas.toBlob(blob => resolve(blob), 'image/jpeg', 0.7);
        };
        img.src = dataUrl;
    });
}

// ===== ضغط ZIP =====
async function createZip(files) {
    const zip = new JSZip();
    
    for (let i = 0; i < files.length; i++) {
        const arrayBuffer = await readAsArrayBuffer(files[i]);
        zip.file(files[i].name, arrayBuffer);
        updateProgress(((i + 1) / files.length) * 80);
    }
    
    return await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE'
    });
}

// ===== قراءة ملف كـ DataURL =====
function readAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ===== قراءة ملف كـ ArrayBuffer =====
function readAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

// ===== تحديث شريط التقدم =====
function updateProgress(percent) {
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    if (progressFill) progressFill.style.width = percent + '%';
    if (progressText) progressText.textContent = Math.round(percent) + '%';
}

// ===== المحول الرئيسي =====
async function convert(converterId, files, options = {}) {
    const results = [];
    
    try {
        switch (converterId) {
            case 'pdf-word':
            case 'pdf-img':
                // تحويل صور إلى PDF
                const pdfBlob = await imagesToPDF(files, options);
                results.push({ blob: pdfBlob, name: 'converted.pdf' });
                break;
                
            case 'jpg-png':
                for (let i = 0; i < files.length; i++) {
                    const blob = await convertImage(files[i], 'png', 0.9);
                    const newName = files[i].name.replace(/\.[^.]+$/, '.png');
                    results.push({ blob, name: newName });
                    updateProgress(((i + 1) / files.length) * 100);
                }
                break;
                
            case 'img-webp':
                for (let i = 0; i < files.length; i++) {
                    const blob = await convertImage(files[i], 'webp', 0.9);
                    const newName = files[i].name.replace(/\.[^.]+$/, '.webp');
                    results.push({ blob, name: newName });
                    updateProgress(((i + 1) / files.length) * 100);
                }
                break;
                
            case 'img-compress':
                for (let i = 0; i < files.length; i++) {
                    const blob = await compressImage(files[i], options);
                    results.push({ blob, name: 'compressed-' + files[i].name });
                    updateProgress(((i + 1) / files.length) * 100);
                }
                break;
                
            case 'zip':
                const zipBlob = await createZip(files);
                updateProgress(100);
                results.push({ blob: zipBlob, name: 'archive.zip' });
                break;
                
            default:
                throw new Error('هذه الميزة قيد التطوير - قريباً!');
        }
    } catch (error) {
        console.error('Conversion error:', error);
        throw error;
    }
    
    return results;
}

// ===== تصدير =====
window.converters = { convert };

console.log('✅ Converters ready');
