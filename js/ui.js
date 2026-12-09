/**
 * 王茹专属版界面：加载遮罩、照片画廊 + 大图、音乐开关、快捷键。
 * 去掉了原项目的上传 / 保存 / 摄像头手势入口。
 */
import { CONFIG, STATE } from './config.js';

const PHOTOS = [
    { src: 'images/card1.jpg', title: '眼底有星光', text: '愿你岁岁有暖意，万事皆从容，眼底有星光。' },
    { src: 'images/card4.jpg', title: '所求皆如愿', text: '愿你所求皆如愿，所行化坦途，多喜乐，常安宁。' },
    { src: 'images/card6.jpg', title: '温暖朝夕', text: '✨期待我们能够共赴更多温暖朝夕。' },
];

let lightboxEl = null;
let lbImg = null;
let lbText = null;
let lbIndex = null;

export function initUI() {
    lightboxEl = document.getElementById('lightbox');
    lbImg = document.getElementById('lb-img');
    lbText = document.getElementById('lb-text');
    lbIndex = document.getElementById('lb-index');

    const gallery = document.getElementById('gallery');
    if (gallery) {
        gallery.addEventListener('click', (e) => {
            const btn = e.target.closest('.ph');
            if (!btn) return;
            openLightbox(Number(btn.dataset.index || 0));
        });
    }

    document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
    lightboxEl?.addEventListener('click', (e) => {
        if (e.target.dataset && e.target.dataset.close) closeLightbox();
    });

    window.addEventListener('keydown', onKeyDown);
    initMusic();
}

/* ---------- 照片大图 ---------- */

function openLightbox(index) {
    const item = PHOTOS[index] || PHOTOS[0];
    lbImg.src = item.src;
    lbText.textContent = item.text;
    lbIndex.textContent = `第 ${index + 1} 张 · ${item.title}`;
    lightboxEl.hidden = false;
    document.body.classList.add('lb-open');
}

function closeLightbox() {
    lightboxEl.hidden = true;
    document.body.classList.remove('lb-open');
}

/* ---------- 音乐 ---------- */

let audio = null;
let audioStarted = false;

function initMusic() {
    const btn = document.getElementById('music');
    if (!btn) return;
    audio = new Audio('bgm.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    btn.addEventListener('click', () => {
        if (!audioStarted) {
            audioStarted = true;
            audio.play().then(() => {
                btn.textContent = '♪ 关闭音乐';
                btn.setAttribute('aria-pressed', 'true');
            }).catch(() => { audioStarted = false; });
        } else if (audio.paused) {
            audio.play().then(() => { btn.textContent = '♪ 关闭音乐'; }).catch(() => {});
        } else {
            audio.pause();
            btn.textContent = '♪ 开启音乐';
            btn.setAttribute('aria-pressed', 'false');
        }
    });
}

/* ---------- 快捷键 ---------- */

function onKeyDown(e) {
    if (e.target instanceof HTMLInputElement) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') {
        if (lightboxEl && !lightboxEl.hidden) closeLightbox();
        return;
    }
    switch (e.key.toLowerCase()) {
        case 'h':
            document.body.classList.toggle('ui-hidden-all');
            break;
        case 't':
            STATE.mode = 'TREE';
            STATE.focusTarget = null;
            break;
        case 's':
            STATE.mode = 'SCATTER';
            STATE.focusTarget = null;
            break;
    }
}

/* ---------- 加载遮罩 / 状态 ---------- */

export function setStatus(text) {
    const el = document.getElementById('status-info');
    if (el) el.textContent = text;
}

export function setDebug(text) {
    const el = document.getElementById('debug-info');
    if (el) el.textContent = text;
}

export function hideLoader() {
    const loader = document.getElementById('loader');
    if (!loader) return;
    loader.style.opacity = '0';
    setTimeout(() => loader.remove(), 800);
}
