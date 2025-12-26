/**
 * animations.js - أنيميشن الموقع باستخدام GSAP
 * يحتوي على جميع الحركات والتأثيرات البصرية
 */

// تسجيل ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// ===== أنيميشن Hero Section =====
function initHeroAnimations() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    
    tl.fromTo('.hero-title .title-line:first-child', 
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1 }
    )
    .fromTo('.hero-title .title-line:last-child',
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1 },
        '-=0.7'
    )
    .fromTo('.hero-subtitle',
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8 },
        '-=0.5'
    )
    .fromTo('.cta-button',
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.7)' },
        '-=0.3'
    )
    .fromTo('.scroll-indicator',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6 },
        '-=0.2'
    );
    
    // تحريك الأشكال العائمة
    gsap.to('.shape-1', {
        x: 50,
        y: 30,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
    });
    
    gsap.to('.shape-2', {
        x: -40,
        y: -50,
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
    });
    
    gsap.to('.shape-3', {
        scale: 1.2,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
    });
}

// ===== أنيميشن بطاقات المحولات =====
function initConverterAnimations() {
    gsap.fromTo('.converter-card',
        { y: 80, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.converters-grid',
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            }
        }
    );
    
    // تأثير hover على البطاقات
    document.querySelectorAll('.converter-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card.querySelector('.card-icon'), {
                scale: 1.2,
                rotation: 5,
                duration: 0.3,
                ease: 'back.out(1.7)'
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card.querySelector('.card-icon'), {
                scale: 1,
                rotation: 0,
                duration: 0.3
            });
        });
    });
}

// ===== أنيميشن قسم المميزات =====
function initFeatureAnimations() {
    gsap.fromTo('.feature-card',
        { y: 100, opacity: 0, scale: 0.8 },
        {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.features-grid',
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            }
        }
    );
    
    // تأثير hover على أيقونات المميزات
    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card.querySelector('.feature-icon'), {
                y: -10,
                boxShadow: '0 20px 40px rgba(79, 70, 229, 0.4)',
                duration: 0.3
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card.querySelector('.feature-icon'), {
                y: 0,
                boxShadow: 'none',
                duration: 0.3
            });
        });
    });
}

// ===== أنيميشن عناوين الأقسام =====
function initSectionHeaders() {
    document.querySelectorAll('.section-header').forEach(header => {
        gsap.fromTo(header,
            { y: 50, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
                scrollTrigger: {
                    trigger: header,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            }
        );
    });
}

// ===== أنيميشن زر CTA =====
function initCTAAnimation() {
    const ctaBtn = document.querySelector('.cta-button');
    if (!ctaBtn) return;
    
    ctaBtn.addEventListener('mouseenter', () => {
        gsap.to(ctaBtn, {
            scale: 1.05,
            duration: 0.3,
            ease: 'power2.out'
        });
        
        gsap.to(ctaBtn.querySelector('i'), {
            x: -8,
            duration: 0.3
        });
    });
    
    ctaBtn.addEventListener('mouseleave', () => {
        gsap.to(ctaBtn, {
            scale: 1,
            duration: 0.3
        });
        
        gsap.to(ctaBtn.querySelector('i'), {
            x: 0,
            duration: 0.3
        });
    });
}

// ===== أنيميشن منطقة الرفع =====
function initUploadAnimations() {
    const uploadArea = document.getElementById('uploadArea');
    if (!uploadArea) return;
    
    // أنيميشن عند السحب
    uploadArea.addEventListener('dragenter', () => {
        gsap.to(uploadArea, {
            scale: 1.02,
            borderColor: '#4F46E5',
            duration: 0.3
        });
        
        gsap.to('.upload-icon', {
            y: -10,
            duration: 0.3
        });
    });
    
    uploadArea.addEventListener('dragleave', () => {
        gsap.to(uploadArea, {
            scale: 1,
            borderColor: '#CBD5E1',
            duration: 0.3
        });
        
        gsap.to('.upload-icon', {
            y: 0,
            duration: 0.3
        });
    });
}

// ===== أنيميشن التقدم =====
function animateProgress(targetPercent, duration = 1) {
    gsap.to('#progressFill', {
        width: targetPercent + '%',
        duration: duration,
        ease: 'power2.out'
    });
}

// ===== أنيميشن النجاح =====
function playSuccessAnimation() {
    const tl = gsap.timeline();
    
    tl.fromTo('.success-animation',
        { scale: 0, rotation: -180 },
        { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(1.7)' }
    )
    .fromTo('.success-container h3',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4 },
        '-=0.2'
    )
    .fromTo('.result-file',
        { x: 50, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, stagger: 0.1 },
        '-=0.2'
    )
    .fromTo('.result-actions .btn',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.1 },
        '-=0.2'
    );
    
    return tl;
}

// ===== أنيميشن الخطأ =====
function playErrorAnimation() {
    const tl = gsap.timeline();
    
    tl.fromTo('.error-animation',
        { scale: 0 },
        { scale: 1, duration: 0.4, ease: 'back.out(1.7)' }
    )
    .to('.error-animation', {
        x: -10,
        duration: 0.1,
        repeat: 5,
        yoyo: true
    })
    .fromTo('.error-container h3',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4 },
        '-=0.3'
    )
    .fromTo('.error-message',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.3 }
    );
    
    return tl;
}

// ===== أنيميشن الملف الطائر =====
function animateFileFly(element, targetElement) {
    const startRect = element.getBoundingClientRect();
    const endRect = targetElement.getBoundingClientRect();
    
    const clone = element.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.top = startRect.top + 'px';
    clone.style.left = startRect.left + 'px';
    clone.style.width = startRect.width + 'px';
    clone.style.zIndex = '9999';
    clone.style.pointerEvents = 'none';
    document.body.appendChild(clone);
    
    gsap.to(clone, {
        x: endRect.left - startRect.left,
        y: endRect.top - startRect.top,
        scale: 0.3,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.in',
        onComplete: () => clone.remove()
    });
}

// ===== أنيميشن Navbar عند التمرير =====
function initNavbarScroll() {
    ScrollTrigger.create({
        start: 'top -80',
        onUpdate: (self) => {
            const navbar = document.getElementById('navbar');
            if (self.direction === 1 && self.progress > 0) {
                navbar.classList.add('scrolled');
            } else if (self.progress === 0) {
                navbar.classList.remove('scrolled');
            }
        }
    });
}

// ===== أنيميشن Footer Wave =====
function initFooterWave() {
    gsap.to('.footer-wave path', {
        attr: { d: 'M0,32 C288,96 576,0 864,64 C1152,128 1440,64 1440,64 L1440,120 L0,120 Z' },
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
    });
}

// ===== تهيئة جميع الأنيميشن =====
function initAllAnimations() {
    initHeroAnimations();
    initConverterAnimations();
    initFeatureAnimations();
    initSectionHeaders();
    initCTAAnimation();
    initUploadAnimations();
    initNavbarScroll();
    initFooterWave();
}

// ===== تصدير =====
window.animations = {
    initAllAnimations,
    animateProgress,
    playSuccessAnimation,
    playErrorAnimation,
    animateFileFly
};

// تشغيل الأنيميشن عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', initAllAnimations);
