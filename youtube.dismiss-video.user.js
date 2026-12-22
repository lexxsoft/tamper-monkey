// ==UserScript==
// @name         YouTube: Dismiss Videos with Ctrl+Hover
// @namespace    https://github.com/lexxsoft/tamper-monkey
// @version      1.0.0
// @description  Marks a hovered YouTube recommendation as "Not interested" while Ctrl is held.
// @author       lexxsoft
// @homepageURL  https://github.com/lexxsoft/tamper-monkey
// @supportURL   https://github.com/lexxsoft/tamper-monkey/issues
// @downloadURL  https://raw.githubusercontent.com/lexxsoft/tamper-monkey/master/youtube.dismiss-video.user.js
// @updateURL    https://raw.githubusercontent.com/lexxsoft/tamper-monkey/master/youtube.dismiss-video.user.js
// @icon         https://www.youtube.com/favicon.ico
// @match        https://www.youtube.com/*
// @match        https://youtube.com/*
// @run-at       document-idle
// @grant        none
// @noframes
// @license      MIT
// ==/UserScript==

(() => {
    'use strict';

    const enableAltChannelDismissal = false;
    const pendingCards = new WeakSet();
    const dismissedCards = new WeakSet();
    const cardSelector = [
        'ytd-rich-item-renderer',
        'ytd-rich-grid-media',
        'ytd-video-renderer',
        'ytd-compact-video-renderer',
        'ytd-grid-video-renderer',
        'ytd-reel-item-renderer',
        'ytd-playlist-renderer',
        'yt-lockup-view-model',
        'ytm-shorts-lockup-view-model',
    ].join(',');
    const thumbnailSelector = [
        'ytd-thumbnail',
        'yt-thumbnail-view-model',
        'a#thumbnail',
        '.ytLockupViewModelContentImage',
    ].join(',');

    const normalizeText = value => value.replace(/\s+/g, ' ').trim();

    const isThumbnailLink = element =>
        element.matches('a[href]') &&
        /^\/(?:watch(?:\\?|$)|shorts\/)/.test(element.getAttribute('href')) &&
        Boolean(element.querySelector('img, yt-thumbnail-view-model, ytd-thumbnail'));

    const findThumbnail = target => {
        if (!(target instanceof Element)) return null;

        const thumbnail = target.closest(thumbnailSelector);
        if (thumbnail) return thumbnail;

        const link = target.closest('a[href]');
        return link && isThumbnailLink(link) ? link : null;
    };

    const findMenuButton = card =>
        card.querySelector([
            'button[aria-label="More actions"]',
            'button[aria-label="Action menu"]',
            'ytd-menu-renderer button',
            'yt-icon-button button',
        ].join(','));

    const findMenuAction = label => {
        const candidates = document.querySelectorAll([
            '[role="menuitem"]',
            'tp-yt-paper-item',
            'ytd-menu-service-item-renderer',
            'ytd-menu-navigation-item-renderer',
        ].join(','));

        const candidate = Array.from(candidates).find(element =>
            normalizeText(element.textContent || '') === label &&
            element.getClientRects().length > 0
        );
        if (!candidate) return null;

        if (candidate.matches('button, [role="menuitem"], tp-yt-paper-item')) {
            return candidate;
        }

        return candidate.querySelector('tp-yt-paper-item, [role="menuitem"], button') || candidate;
    };

    const waitForMenuAction = (label, done) => {
        const immediateAction = findMenuAction(label);
        if (immediateAction) {
            done(immediateAction);
            return;
        }

        const observer = new MutationObserver(() => {
            const action = findMenuAction(label);
            if (!action) return;

            clearTimeout(timeout);
            observer.disconnect();
            done(action);
        });
        const timeout = window.setTimeout(() => {
            observer.disconnect();
            done(null);
        }, 1500);

        observer.observe(document.body, { childList: true, subtree: true });
    };

    const getActionLabel = event => {
        if (event.ctrlKey) return 'Not interested';
        if (enableAltChannelDismissal && event.altKey) return "Don't recommend channel";
        return null;
    };

    document.addEventListener('mouseover', event => {
        const actionLabel = getActionLabel(event);
        if (!actionLabel) return;

        const thumbnail = findThumbnail(event.target);
        if (!thumbnail ||
            (event.relatedTarget instanceof Node && thumbnail.contains(event.relatedTarget))) {
            return;
        }

        const card = thumbnail.closest(cardSelector);
        if (!card || pendingCards.has(card) || dismissedCards.has(card)) return;

        const menuButton = findMenuButton(card);
        if (!menuButton) {
            console.warn('[YouTube: Dismiss Videos] Action menu not found for hovered recommendation.');
            return;
        }

        pendingCards.add(card);
        menuButton.click();
        waitForMenuAction(actionLabel, action => {
            pendingCards.delete(card);

            if (!action) {
                console.warn(`[YouTube: Dismiss Videos] "${actionLabel}" action not available.`);
                return;
            }

            dismissedCards.add(card);
            action.click();
        });
    });
})();
