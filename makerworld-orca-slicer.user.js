// ==UserScript==
// @name         MakerWorld to Orca Slicer Button
// @namespace    https://github.com/dantdmdarealguy
// @version      1.4
// @description  Seamlessly integrates Orca Slicer into MakerWorld.
// @author       dantdmdarealguy
// @license      MIT
// @match        https://makerworld.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=makerworld.com
// @homepageURL  https://github.com/dantdmdarealguy/MakerWorld-Orca-Slicer
// @supportURL   https://github.com/dantdmdarealguy/MakerWorld-Orca-Slicer/issues
// @downloadURL  https://raw.githubusercontent.com/dantdmdarealguy/MakerWorld-Orca-Slicer/main/makerworld-orca-slicer.user.js
// @updateURL    https://raw.githubusercontent.com/dantdmdarealguy/MakerWorld-Orca-Slicer/main/makerworld-orca-slicer.user.js
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    let interceptOrca = false;
  
    const originalOpen = window.open;
    window.open = function(url, ...args) {
        if (interceptOrca && typeof url === 'string' && url.includes('bambustudio')) {
            url = url.replace(/bambustudio(open)?:\/\//g, 'orcaslicer$1://open?file=');
            interceptOrca = false;
        }
        return originalOpen.apply(this, [url, ...args]);
    };

    const originalClick = HTMLElement.prototype.click;
    HTMLElement.prototype.click = function() {
        if (interceptOrca && this.tagName.toLowerCase() === 'a') {
            let href = this.getAttribute('href') || this.href;
            if (href && href.includes('bambustudio')) {
                let newHref = href.replace(/bambustudio(open)?:\/\//g, 'orcaslicer$1://open?file=');
                this.setAttribute('href', newHref);
                this.href = newHref;
                interceptOrca = false;
            }
        }
        return originalClick.apply(this, arguments);
    };

    const originalCreateElement = document.createElement;
    document.createElement = function(tagName) {
        const el = originalCreateElement.apply(this, arguments);
        const tag = (tagName || '').toLowerCase();

        if (tag === 'iframe' || tag === 'a') {
            const prop = tag === 'a' ? 'href' : 'src';
            const originalSetAttribute = el.setAttribute;
            
            el.setAttribute = function(name, value) {
                if (interceptOrca && name === prop && typeof value === 'string' && value.includes('bambustudio')) {
                    value = value.replace(/bambustudio(open)?:\/\//g, 'orcaslicer$1://open?file=');
                    interceptOrca = false;
                }
                return originalSetAttribute.apply(this, [name, value]);
            };

            const proto = tag === 'a' ? HTMLAnchorElement.prototype : HTMLIFrameElement.prototype;
            const originalDescriptor = Object.getOwnPropertyDescriptor(proto, prop);

            if (originalDescriptor) {
                Object.defineProperty(el, prop, {
                    configurable: true,
                    set: function(value) {
                        if (interceptOrca && typeof value === 'string' && value.includes('bambustudio')) {
                            value = value.replace(/bambustudio(open)?:\/\//g, 'orcaslicer$1://open?file=');
                            interceptOrca = false;
                        }
                        originalDescriptor.set.call(this, value);
                    },
                    get: function() {
                        return originalDescriptor.get.call(this);
                    }
                });
            }
        }
        return el;
    };

    function replaceTextInTree(element, searchText, replaceText) {
        let replaced = false;
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while ((node = walker.nextNode())) {
            if (node.nodeValue.includes(searchText)) {
                node.nodeValue = node.nodeValue.replace(searchText, replaceText);
                replaced = true;
            }
        }
        return replaced;
    }

    const processUI = () => {
        const buttons = document.querySelectorAll('button, div[role="button"]');
        buttons.forEach(btn => {
            if (btn.hasAttribute('data-orca-handled') || btn.id === 'orca-slicer-btn') return;
            
            if (btn.textContent.trim() === 'Import into Bambu Studio') {
                btn.setAttribute('data-orca-handled', 'true');
                
                const orcaBtn = btn.cloneNode(true);
                orcaBtn.id = 'orca-slicer-btn';
                orcaBtn.removeAttribute('data-orca-handled');
                
                replaceTextInTree(orcaBtn, 'Import into Bambu Studio', 'Import into Orca Slicer');
                
                orcaBtn.style.backgroundColor = '#00A69D';
                orcaBtn.style.borderColor = '#008B84';
                orcaBtn.style.color = '#FFFFFF';
                orcaBtn.style.setProperty('margin-left', '0px', 'important');
                orcaBtn.style.setProperty('margin-top', '12px', 'important');
                orcaBtn.style.width = '100%'; 
                
                orcaBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    interceptOrca = true;         
                    btn.click();        
                    setTimeout(() => { interceptOrca = false; }, 3000); 
                });
                
                btn.parentNode.insertBefore(orcaBtn, btn.nextSibling);
            }
        });

        const textElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div');
        textElements.forEach(el => {
            if (el.hasAttribute('data-orca-handled') || el.id === 'orca-slicer-btn') return;
            
            const textContent = el.textContent.trim();
            
            if (textContent === 'Open in Bambu Studio') {
                if (replaceTextInTree(el, 'Open in Bambu Studio', 'Open in a slicer')) {
                    el.setAttribute('data-orca-handled', 'true');
                }
            } else if (textContent === 'Import into Bambu Studio') {
                if (!el.closest('button') && !el.closest('div[role="button"]')) {
                    if (replaceTextInTree(el, 'Import into Bambu Studio', 'Choose slicer to open project')) {
                        el.setAttribute('data-orca-handled', 'true');
                    }
                }
            } else if (textContent === 'Bambu Studio is not responding?') {
                if (replaceTextInTree(el, 'Bambu Studio is not responding?', 'Slicer is not responding?')) {
                    el.setAttribute('data-orca-handled', 'true');
                }
            }
        });

        const links = document.querySelectorAll('a');
        links.forEach(a => {
            if (a.hasAttribute('data-orca-handled')) return;
            
            if (a.textContent.trim() === 'Download Bambu Studio') {
                a.setAttribute('data-orca-handled', 'true');
                
                const orcaLink = a.cloneNode(true);
                orcaLink.textContent = 'Download Orca Slicer';
                orcaLink.href = 'https://github.com/SoftFever/OrcaSlicer/releases';
                orcaLink.target = '_blank';
                orcaLink.removeAttribute('data-orca-handled');
                
                const textNode = document.createTextNode(' or ');
                
                a.parentNode.insertBefore(textNode, a.nextSibling);
                textNode.parentNode.insertBefore(orcaLink, textNode.nextSibling);
            }
        });
    };

    setInterval(processUI, 500);

})();
