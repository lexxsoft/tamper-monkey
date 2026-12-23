// ==UserScript==
// @name         Delfi: Dismiss Live Stream Popup
// @namespace    https://github.com/lexxsoft/tamper-monkey
// @version      1.0.0
// @description  Automatically dismisses Delfi live-stream announcement popups.
// @author       lexxsoft
// @homepageURL  https://github.com/lexxsoft/tamper-monkey
// @supportURL   https://github.com/lexxsoft/tamper-monkey/issues
// @downloadURL  https://raw.githubusercontent.com/lexxsoft/tamper-monkey/master/delfi.dismiss-live-stream-popup.user.js
// @updateURL    https://raw.githubusercontent.com/lexxsoft/tamper-monkey/master/delfi.dismiss-live-stream-popup.user.js
// @icon         https://static.delfi.lt/portal/images/channel/delfi/favicon.ico
// @match        https://www.delfi.lt/*
// @match        https://delfi.lt/*
// @run-at       document-idle
// @grant        none
// @noframes
// @license      MIT
// ==/UserScript==

(() => {
    'use strict';

    const announcementSelector = [
        '.live-stream-announcement',
        '[id^="lsa-"]',
        '[class*="live-stream-announcement"]',
    ].join(',');
    const directCloseSelector = '.live-stream-announcement__close';
    const closeSelector = [
        directCloseSelector,
        '[aria-label="Uždaryti"]',
        '[aria-label="Close"]',
    ].join(',');
    const handledCloseControls = new WeakSet();

    const dismissAnnouncements = () => {
        document.querySelectorAll(closeSelector).forEach(closeControl => {
            if (handledCloseControls.has(closeControl)) return;
            if (!closeControl.matches(directCloseSelector) &&
                !closeControl.closest(announcementSelector)) {
                return;
            }

            handledCloseControls.add(closeControl);
            closeControl.click();
        });
    };

    const observer = new MutationObserver(dismissAnnouncements);
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-label', 'class', 'id'],
    });

    dismissAnnouncements();
})();
