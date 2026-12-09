/**
 * 王茹专属版入口：搭场景 → 渲染 → 加载照片，去掉摄像头手势（只保留鼠标/触摸交互）。
 */
import { CONFIG, STATE, applyQuality } from './config.js';
import { initScene, composer, controls, mainGroup, clock } from './scene.js';
import { createTree, createDust, updateStar } from './tree.js';
import { createSnow, updateSnow } from './snow.js';
import { initPhotos, loadInitialPhotos } from './photos.js';
import { updateParticles } from './particle.js';
import { initUI, hideLoader, setStatus } from './ui.js';
import { initDemo, isDemoMode, updateDemo } from './demo.js';
import { particleSystem } from './particle.js';

function boot() {
    const tier = applyQuality();
    console.info(`[wangru-tree] 画质档位：${tier}`);

    initDemo(pickRandomPhoto);

    initScene();
    createTree();
    createDust();
    createSnow();
    initPhotos();
    initUI();

    animate();
    hideLoader();

    loadInitialPhotos();
}

/** 随机挑一张照片作为 FOCUS 目标（点照片时也用这个思路）。 */
function pickRandomPhoto() {
    const photos = particleSystem.filter((p) => p.type === 'PHOTO');
    return photos.length ? photos[Math.floor(Math.random() * photos.length)].mesh : null;
}

/** 点某一张照片 → 让它飞到镜头前。 */
export function focusPhotoAt(index) {
    const photos = particleSystem.filter((p) => p.type === 'PHOTO');
    if (!photos.length) return;
    const target = photos[index % photos.length];
    STATE.mode = 'FOCUS';
    STATE.focusTarget = target.mesh;
}

/** 从那张照片飞回树里。 */
export function releasePhoto() {
    STATE.focusTarget = null;
    STATE.mode = 'TREE';
}

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.1);

    updateDemo(dt, pickRandomPhoto);
    updateRotation(dt);

    mainGroup.updateMatrixWorld(true);

    updateParticles(dt, STATE.mode, STATE.focusTarget);
    updateSnow(dt);
    updateStar();

    controls.update();
    composer.render();
}

function updateRotation(dt) {
    if (!STATE.userControllingCamera && STATE.mode !== 'FOCUS') {
        const spin = STATE.mode === 'TREE' ? 0.3 : 0.12;
        STATE.rotation.y += spin * dt;
        if (STATE.mode === 'TREE') STATE.rotation.x += (0 - STATE.rotation.x) * 2.0 * dt;
    }
    mainGroup.rotation.y = STATE.rotation.y;
    mainGroup.rotation.x = STATE.rotation.x;
}

boot();
