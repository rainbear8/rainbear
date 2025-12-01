/**
 * RainBear - 雨中小熊网站交互脚本
 */

// ========== 多语言系统 ==========
const i18n = {
    zh: {
        title: 'RainBear - 雨中小熊',
        hero: {
            subtitle: '在雨中漫步的小熊，寻找生活中的温暖与美好',
            scrollHint: '向下滚动'
        },
        features: {
            title: '我们的特色',
            rain: {
                title: '雨天陪伴',
                desc: '无论风雨，RainBear 都会在你身边，给你最温暖的陪伴'
            },
            honey: {
                title: '甜蜜时光',
                desc: '像蜂蜜一样甜蜜的体验，让每一刻都充满幸福感'
            },
            rainbow: {
                title: '雨后彩虹',
                desc: '风雨过后总会有彩虹，我们一起期待美好的明天'
            },
            sleep: {
                title: '安心入眠',
                desc: '听着雨声，抱着小熊，享受最舒适的休息时光'
            }
        },
        about: {
            title: '关于 RainBear',
            desc: 'RainBear 诞生于一个雨天的午后。我们相信，即使在最阴沉的雨天，也有温暖的力量在等待着我们。就像一只可爱的小熊，不惧风雨，勇敢地在雨中漫步，寻找属于自己的那份温暖。',
            stats: {
                days: '天陪伴',
                warmth: '温暖',
                healing: '治愈力'
            }
        }
    },
    en: {
        title: 'RainBear - A Bear in the Rain',
        hero: {
            subtitle: 'A little bear walking in the rain, seeking warmth and beauty in life',
            scrollHint: 'Scroll Down'
        },
        features: {
            title: 'Our Features',
            rain: {
                title: 'Rainy Companion',
                desc: 'Rain or shine, RainBear is always by your side with the warmest company'
            },
            honey: {
                title: 'Sweet Moments',
                desc: 'An experience as sweet as honey, filling every moment with happiness'
            },
            rainbow: {
                title: 'Rainbow After Rain',
                desc: 'After every storm comes a rainbow, let\'s look forward to a brighter tomorrow'
            },
            sleep: {
                title: 'Peaceful Sleep',
                desc: 'Listening to the rain, cuddling with a bear, enjoying the most comfortable rest'
            }
        },
        about: {
            title: 'About RainBear',
            desc: 'RainBear was born on a rainy afternoon. We believe that even on the gloomiest rainy days, there is warmth waiting for us. Like a cute little bear, unafraid of wind and rain, bravely walking in the rain, searching for that special warmth.',
            stats: {
                days: 'Days Together',
                warmth: 'Warmth',
                healing: 'Healing Power'
            }
        }
    }
};

// 获取嵌套对象的值
function getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
}

// 检测用户语言
function detectLanguage() {
    const lang = navigator.language || navigator.userLanguage;
    // 中文返回 'zh'，其他语言返回 'en'
    return lang.startsWith('zh') ? 'zh' : 'en';
}

// 应用语言
function applyLanguage(lang) {
    const translations = i18n[lang] || i18n.en;
    
    // 更新 html lang 属性
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    
    // 更新所有带 data-i18n 属性的元素
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const value = getNestedValue(translations, key);
        if (value) {
            if (el.tagName === 'TITLE') {
                document.title = value;
            } else {
                el.textContent = value;
            }
        }
    });
    
    console.log(`🌐 Language set to: ${lang === 'zh' ? '中文' : 'English'}`);
}

// 初始化多语言
function initI18n() {
    const lang = detectLanguage();
    applyLanguage(lang);
}

// ========== 全屏滚动控制器 ==========
class FullPageScroll {
    constructor() {
        this.container = document.getElementById('fullpage');
        this.sections = document.querySelectorAll('.section');
        this.dots = document.querySelectorAll('.page-dot');
        this.currentIndex = 0;
        this.totalSections = this.sections.length;
        this.isAnimating = false;
        this.animationDuration = 800;
        this.scrollCooldown = 1000; // 滚动冷却时间
        this.lastScrollTime = 0;
        
        this.init();
    }
    
    init() {
        // 监听滚轮事件
        window.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
        
        // 监听键盘事件
        window.addEventListener('keydown', (e) => this.handleKeydown(e));
        
        // 监听触摸事件（移动端）
        let touchStartY = 0;
        window.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
        }, { passive: true });
        
        window.addEventListener('touchend', (e) => {
            if (this.isAnimating) return;
            
            const touchEndY = e.changedTouches[0].clientY;
            const diff = touchStartY - touchEndY;
            
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    this.goToSection(this.currentIndex + 1);
                } else {
                    this.goToSection(this.currentIndex - 1);
                }
            }
        }, { passive: true });
        
        // 点击指示器
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => this.goToSection(index));
        });
        
        // 初始化位置
        this.updatePosition();
    }
    
    handleWheel(e) {
        e.preventDefault();
        
        const now = Date.now();
        
        // 检查是否在动画中或冷却期内
        if (this.isAnimating || (now - this.lastScrollTime) < this.scrollCooldown) {
            return;
        }
        
        this.lastScrollTime = now;
        
        if (e.deltaY > 0) {
            this.goToSection(this.currentIndex + 1);
        } else if (e.deltaY < 0) {
            this.goToSection(this.currentIndex - 1);
        }
    }
    
    handleKeydown(e) {
        if (this.isAnimating) return;
        
        switch(e.key) {
            case 'ArrowDown':
            case 'PageDown':
                e.preventDefault();
                this.goToSection(this.currentIndex + 1);
                break;
            case 'ArrowUp':
            case 'PageUp':
                e.preventDefault();
                this.goToSection(this.currentIndex - 1);
                break;
            case 'Home':
                e.preventDefault();
                this.goToSection(0);
                break;
            case 'End':
                e.preventDefault();
                this.goToSection(this.totalSections - 1);
                break;
        }
    }
    
    goToSection(index) {
        if (index < 0 || index >= this.totalSections) return;
        if (index === this.currentIndex) return;
        
        this.isAnimating = true;
        this.currentIndex = index;
        this.updatePosition();
        this.updateDots();
        this.triggerSectionAnimation();
        
        setTimeout(() => {
            this.isAnimating = false;
        }, this.animationDuration);
    }
    
    updatePosition() {
        const offset = -this.currentIndex * 100;
        this.container.style.transform = `translateY(${offset}vh)`;
    }
    
    updateDots() {
        this.dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentIndex);
        });
    }
    
    triggerSectionAnimation() {
        const currentSection = this.sections[this.currentIndex];
        
        // 触发卡片动画
        const cards = currentSection.querySelectorAll('.feature-card');
        cards.forEach((card, i) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            setTimeout(() => {
                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100 + i * 100);
        });
        
        // 触发关于区动画
        const aboutContent = currentSection.querySelector('.about-content');
        if (aboutContent) {
            aboutContent.style.opacity = '0';
            aboutContent.style.transform = 'translateY(30px)';
            setTimeout(() => {
                aboutContent.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                aboutContent.style.opacity = '1';
                aboutContent.style.transform = 'translateY(0)';
            }, 200);
        }
        
        // 触发统计数字动画
        const stats = currentSection.querySelectorAll('.stat-item');
        stats.forEach((stat, i) => {
            stat.style.opacity = '0';
            stat.style.transform = 'translateY(20px)';
            setTimeout(() => {
                stat.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                stat.style.opacity = '1';
                stat.style.transform = 'translateY(0)';
            }, 400 + i * 150);
        });
    }
}

// ========== 雨滴效果 ==========
function createRain() {
    const rainContainer = document.getElementById('rain');
    const rainCount = 80;

    for (let i = 0; i < rainCount; i++) {
        createRaindrop(rainContainer);
    }
}

function createRaindrop(container) {
    const drop = document.createElement('div');
    drop.className = 'raindrop';
    
    // 随机位置
    drop.style.left = Math.random() * 100 + '%';
    
    // 随机动画时长 (0.5s - 1.5s)
    const duration = 0.5 + Math.random() * 1;
    drop.style.animationDuration = duration + 's';
    
    // 随机延迟
    drop.style.animationDelay = Math.random() * 2 + 's';
    
    // 随机高度 (15px - 30px)
    drop.style.height = (15 + Math.random() * 15) + 'px';
    
    // 随机透明度
    drop.style.opacity = 0.3 + Math.random() * 0.5;
    
    container.appendChild(drop);
}

// ========== 小熊交互 ==========
function initBearInteraction() {
    const bear = document.querySelector('.bear-emoji');
    if (!bear) return;

    bear.style.cursor = 'pointer';
    
    bear.addEventListener('click', () => {
        bear.style.animation = 'none';
        bear.offsetHeight; // 触发重排
        bear.style.animation = 'bearWiggle 0.5s ease';
        
        setTimeout(() => {
            bear.style.animation = 'bounce 2s ease-in-out infinite';
        }, 500);
    });

    // 添加摇晃动画
    const wiggleStyle = document.createElement('style');
    wiggleStyle.textContent = `
        @keyframes bearWiggle {
            0%, 100% { transform: rotate(0deg) scale(1); }
            25% { transform: rotate(-15deg) scale(1.1); }
            50% { transform: rotate(15deg) scale(1.1); }
            75% { transform: rotate(-10deg) scale(1.05); }
        }
    `;
    document.head.appendChild(wiggleStyle);
}

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
    initI18n();
    createRain();
    new FullPageScroll();
    initBearInteraction();
    
    console.log('🐻 RainBear 网站已加载完成！');
});
