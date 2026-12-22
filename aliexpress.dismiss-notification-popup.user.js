// ==UserScript==
// @name         AliExpress: Dismiss Notification Popup
// @namespace    https://github.com/lexxsoft/tamper-monkey
// @version      1.0.0
// @description  Automatically dismisses AliExpress notification subscription popups.
// @author       lexxsoft
// @homepageURL  https://github.com/lexxsoft/tamper-monkey
// @supportURL   https://github.com/lexxsoft/tamper-monkey/issues
// @downloadURL  https://raw.githubusercontent.com/lexxsoft/tamper-monkey/master/aliexpress.dismiss-notification-popup.user.js
// @updateURL    https://raw.githubusercontent.com/lexxsoft/tamper-monkey/master/aliexpress.dismiss-notification-popup.user.js
// @icon         https://www.aliexpress.com/favicon.ico
// @match        https://www.aliexpress.com/*
// @run-at       document-idle
// @grant        none
// @noframes
// @license      MIT
// ==/UserScript==

(() => {
    'use strict';

    const popupTitle = 'Subscribe to notifications';
    const dismissLabel = "Don't allow";
    let checkPending = false;

    const findExactLeafText = (root, text) =>
        Array.from(root.querySelectorAll('div')).find(element =>
            element.childElementCount === 0 && element.textContent.trim() === text
        );

    const dismissPopup = () => {
        const title = findExactLeafText(document.body, popupTitle);
        if (!title) return false;

        let container = title.parentElement;
        for (let depth = 0; container && container !== document.body && depth < 4; depth++) {
            const dismissButton = findExactLeafText(container, dismissLabel);
            if (dismissButton) {
                dismissButton.click();
                return true;
            }
            container = container.parentElement;
        }

        return false;
    };

    const observer = new MutationObserver(() => {
        if (checkPending) return;

        checkPending = true;
        window.requestAnimationFrame(() => {
            checkPending = false;
            if (dismissPopup()) observer.disconnect();
        });
    });

    if (!dismissPopup()) {
        observer.observe(document.body, { childList: true, subtree: true });
    }
})();
