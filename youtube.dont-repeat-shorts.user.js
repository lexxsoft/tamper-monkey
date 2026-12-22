// ==UserScript==
// @name         YouTube: Don't Repeat Shorts
// @namespace    https://github.com/lexxsoft/tamper-monkey
// @version      1.0.3
// @description  Prevents YouTube Shorts from looping automatically.
// @author       lexxsoft
// @homepageURL  https://github.com/lexxsoft/tamper-monkey
// @supportURL   https://github.com/lexxsoft/tamper-monkey/issues
// @downloadURL  https://raw.githubusercontent.com/lexxsoft/tamper-monkey/master/youtube.dont-repeat-shorts.user.js
// @updateURL    https://raw.githubusercontent.com/lexxsoft/tamper-monkey/master/youtube.dont-repeat-shorts.user.js
// @icon         https://www.youtube.com/favicon.ico
// @match        https://www.youtube.com/*
// @run-at       document-idle
// @grant        none
// @noframes
// @license      MIT
// ==/UserScript==

(() => {
    'use strict';

    const disableLoop = video => {
        if (!video.loop && !video.hasAttribute('loop')) return;

        video.loop = false;
        video.removeAttribute('loop');
    };

    const disableLoops = () => {
        if (!window.location.pathname.startsWith('/shorts/')) return;
        document.querySelectorAll('video').forEach(disableLoop);
    };

    let checkPending = false;
    const scheduleLoopCheck = () => {
        if (checkPending) return;

        checkPending = true;
        window.requestAnimationFrame(() => {
            checkPending = false;
            disableLoops();
        });
    };

    const observer = new MutationObserver(scheduleLoopCheck);
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['loop'],
    });

    window.addEventListener('yt-navigate-finish', disableLoops);
    disableLoops();
})();