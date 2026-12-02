/* ==========================================================================
   PORTFOLIO DIGITAL CARD - INTERACTIVE SCRIPTS
   ========================================================================== */

// Featured Reels & Videos Data (Edit links/titles here when updating reels)
window.smartProVideoItems = [
    {
        index: 0,
        title: "website development",
        embed_url: "https://www.instagram.com/p/Daxjj18Irf1/embed/",
        clean_url: "https://www.instagram.com/p/Daxjj18Irf1/",
        video_url: "https://www.instagram.com/reel/Daxjj18Irf1/?psln=MWJrMmVhMmF1OTdwZQ==",
        platform: "instagram"
    },
    {
        index: 1,
        title: "Website Development",
        embed_url: "https://www.instagram.com/p/DbQer5dI4yg/embed/",
        clean_url: "https://www.instagram.com/p/DbQer5dI4yg/",
        video_url: "https://www.instagram.com/reel/DbQer5dI4yg/?mdxt=MWEwYjcxOGZsNzIzZQ==",
        platform: "instagram"
    },
    {
        index: 2,
        title: "Website Development",
        embed_url: "https://www.instagram.com/p/DdeCiqFzTfh/embed/",
        clean_url: "https://www.instagram.com/p/DdeCiqFzTfh/",
        video_url: "https://www.instagram.com/reel/DdeCiqFzTfh/?xtok=MTVzb2l5b2R1MnVpbg==",
        platform: "instagram"
    },
    {
        index: 3,
        title: "Website Development",
        embed_url: "https://www.instagram.com/p/Dfr1_v9TkWp/embed/",
        clean_url: "https://www.instagram.com/p/Dfr1_v9TkWp/",
        video_url: "https://www.instagram.com/reel/Dfr1_v9TkWp/?cplk=YWM3ODE3dW9hc3A5",
        platform: "instagram"
    },
    {
        index: 4,
        title: "Website Development",
        embed_url: "https://www.instagram.com/p/DeTUU7aTBAL/embed/",
        clean_url: "https://www.instagram.com/p/DeTUU7aTBAL/",
        video_url: "https://www.instagram.com/reel/DeTUU7aTBAL/?exln=b3E5MHpocnlza3Vv",
        platform: "instagram"
    }
];

// Google Review Link (Leave empty to fallback to Google Maps business search)
window.googleReviewUrlLive = "https://g.page/r/CQyjk_HQmqM5EBM/review";

/* --------------------------------------------------------------------------
   HELPERS: READ PROFILE INFO FROM PAGE DOM
   -------------------------------------------------------------------------- */
function getProfileSnapshot() {
    const name = (document.querySelector('.vkard-name-text')?.textContent || 'Portfolio').trim();
    const company = (document.querySelector('.vkard-identity-text')?.textContent || '').trim();
    const role = (document.querySelector('.vkard-category-text')?.textContent || '').trim();
    const bio = (document.querySelector('.vkard-about-bio')?.textContent || '').trim();

    const telHref = document.querySelector('a[href^="tel:"]')?.getAttribute('href') || '';
    const phone = telHref.replace(/^tel:/i, '').trim();

    const waHref = document.querySelector('.vkard-btn-wa')?.getAttribute('href') || '';
    const waMatch = waHref.match(/wa\.me\/(\d+)/i);
    const whatsapp = waMatch ? waMatch[1] : phone.replace(/[^0-9]/g, '');

    const mailHref = document.querySelector('a[href^="mailto:"]')?.getAttribute('href') || '';
    const email = mailHref.replace(/^mailto:/i, '').split('?')[0].trim();

    const website = document.getElementById('vkardAppWebsiteItem')?.getAttribute('href') || '';
    const avatarSrc = document.querySelector('.vkard-avatar-wrap img')?.getAttribute('src') || '';

    const addrHref = document.getElementById('vkardAppAddressItem')?.getAttribute('href') || '';
    let address = '';
    if (addrHref.includes('?q=')) {
        try {
            address = decodeURIComponent(addrHref.split('?q=')[1].replace(/\+/g, ' '));
        } catch (e) {
            address = company;
        }
    }

    return { name, company, role, bio, phone, whatsapp, email, website, avatarSrc, address };
}

/* --------------------------------------------------------------------------
   SAVE CONTACT (.VCF VCARD DOWNLOAD) & CONTACT QR BUILDER
   -------------------------------------------------------------------------- */
function buildVCardString(compact = false) {
    const p = getProfileSnapshot();
    const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${p.name}`,
        `N:${p.name};;;;`,
        p.company ? `ORG:${p.company}` : '',
        p.role ? `TITLE:${p.role}` : '',
        p.phone ? `TEL;TYPE=CELL,VOICE:${p.phone}` : '',
        p.email ? `EMAIL;TYPE=INTERNET,WORK:${p.email}` : '',
        p.website && p.website !== '#' ? `URL:${p.website}` : '',
        p.address ? `ADR;TYPE=WORK:;;${p.address};;;;` : '',
        !compact && p.bio ? `NOTE:${p.bio.replace(/\r?\n/g, ' ')}` : '',
        'END:VCARD'
    ].filter(Boolean);
    return lines.join('\r\n');
}

function downloadVCard(e) {
    if (e) e.preventDefault();
    const p = getProfileSnapshot();
    const vcardStr = buildVCardString(false);

    const blob = new Blob([vcardStr], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (p.name || 'contact').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${slug || 'contact'}.vcf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showGlobalToast('Contact card (.vcf) downloaded!');
}

/* --------------------------------------------------------------------------
   VIDEO / REELS LIGHTBOX
   -------------------------------------------------------------------------- */
let currentVideoLightboxIdx = 0;

function openVideoLightbox(target) {
    if (!window.smartProVideoItems || window.smartProVideoItems.length === 0) return;

    currentVideoLightboxIdx = (typeof target === 'number') ? target : 0;
    if (currentVideoLightboxIdx < 0) currentVideoLightboxIdx = window.smartProVideoItems.length - 1;
    if (currentVideoLightboxIdx >= window.smartProVideoItems.length) currentVideoLightboxIdx = 0;

    renderVideoLightbox();

    const modal = document.getElementById('portfolioVideoLightboxModal');
    if (modal) {
        modal.style.display = 'flex';
        requestAnimationFrame(() => modal.classList.add('is-active'));
        document.body.style.overflow = 'hidden';
    }
}

function renderVideoLightbox() {
    if (!window.smartProVideoItems || window.smartProVideoItems.length === 0) return;

    if (currentVideoLightboxIdx < 0) currentVideoLightboxIdx = window.smartProVideoItems.length - 1;
    if (currentVideoLightboxIdx >= window.smartProVideoItems.length) currentVideoLightboxIdx = 0;

    const item = window.smartProVideoItems[currentVideoLightboxIdx];
    if (!item) return;

    const iframe = document.getElementById('videoLightboxIframe');
    const titleSpan = document.getElementById('videoLightboxTitleSpan');
    const idxSpan = document.getElementById('videoLightboxIndexSpan');
    const totalSpan = document.getElementById('videoLightboxTotalSpan');
    const watchBtn = document.getElementById('videoLightboxWatchBtn');

    if (iframe) iframe.src = item.embed_url;
    if (titleSpan) titleSpan.textContent = item.title;
    if (idxSpan) idxSpan.textContent = currentVideoLightboxIdx + 1;
    if (totalSpan) totalSpan.textContent = window.smartProVideoItems.length;
    if (watchBtn) watchBtn.href = item.clean_url || item.video_url;
}

function prevVideoLightbox(e) {
    if (e) e.stopPropagation();
    currentVideoLightboxIdx--;
    renderVideoLightbox();
}

function nextVideoLightbox(e) {
    if (e) e.stopPropagation();
    currentVideoLightboxIdx++;
    renderVideoLightbox();
}

function closeVideoLightbox() {
    const modal = document.getElementById('portfolioVideoLightboxModal');
    if (modal) {
        modal.classList.remove('is-active');
        const iframe = document.getElementById('videoLightboxIframe');
        if (iframe) iframe.src = '';
        setTimeout(() => {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }, 200);
    }
}

/* --------------------------------------------------------------------------
   SHARE PROFILE MODAL & TOAST
   -------------------------------------------------------------------------- */
function triggerProfileShare() {
    openShareModal();
}

async function shareViaPhoneApps() {
    const p = getProfileSnapshot();
    const shareTitle = p.name;
    const shareSub = p.company;
    const shareUrl = window.location.href;
    const formattedMsg = `👋 *${shareTitle}*${shareSub ? ' | _' + shareSub + '_' : ''}\n\nCheck out my Digital Portfolio. Tap the link below to view my profile and connect with me:\n\n📲 ${shareUrl}`;

    if (navigator.share && window.isSecureContext) {
        let sharedWithFile = false;
        if (p.avatarSrc && navigator.canShare) {
            try {
                const response = await fetch(p.avatarSrc);
                if (response.ok) {
                    const blob = await response.blob();
                    const fileName = `${shareTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}_profile.jpg`;
                    const file = new File([blob], fileName, { type: blob.type || 'image/jpeg' });
                    if (navigator.canShare({ files: [file] })) {
                        await navigator.share({
                            title: `${shareTitle}${shareSub ? ' - ' + shareSub : ''}`,
                            text: formattedMsg,
                            url: shareUrl,
                            files: [file]
                        });
                        sharedWithFile = true;
                        return;
                    }
                }
            } catch (e) {
                // Fall through to text share
            }
        }

        if (!sharedWithFile) {
            try {
                await navigator.share({
                    title: `${shareTitle}${shareSub ? ' - ' + shareSub : ''}`,
                    text: formattedMsg,
                    url: shareUrl
                });
            } catch (err) {
                if (err.name !== 'AbortError') {
                    copyProfileLinkFromModal();
                }
            }
        }
    } else {
        copyProfileLinkFromModal();
    }
}

function openShareModal() {
    const modal = document.getElementById('portfolioShareModal');
    if (modal) {
        const currentUrl = window.location.href;
        const p = getProfileSnapshot();
        const input = document.getElementById('shareProfileUrlInput');
        const previewUrlEl = document.getElementById('sharePreviewUrlText');
        if (input) input.value = currentUrl;
        if (previewUrlEl) previewUrlEl.textContent = currentUrl;

        const shareMessage = `👋 *${p.name}*${p.company ? ' | _' + p.company + '_' : ''}\n\nCheck out my Digital Portfolio. Tap the link below to view my profile and connect with me:\n\n📲 ${currentUrl}`;
        const connectMessage = 'Hi, I am connecting with you through your digital portfolio.';
        const waBtn = document.getElementById('shareChannelWhatsapp');
        const smsBtn = document.getElementById('shareChannelSms');
        const emailBtn = document.getElementById('shareChannelEmail');
        const tgBtn = document.getElementById('shareChannelTelegram');
        const liBtn = document.getElementById('shareChannelLinkedin');
        const fbBtn = document.getElementById('shareChannelFacebook');
        const xBtn = document.getElementById('shareChannelX');

        if (waBtn) waBtn.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
        if (smsBtn) smsBtn.href = `sms:?body=${encodeURIComponent(shareMessage)}`;
        if (emailBtn) emailBtn.href = `mailto:?subject=${encodeURIComponent('Digital Portfolio - ' + p.name)}&body=${encodeURIComponent(shareMessage)}`;
        if (tgBtn) tgBtn.href = `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(shareMessage)}`;
        if (liBtn) liBtn.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`;
        if (fbBtn) fbBtn.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
        if (xBtn) xBtn.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent('Connect with ' + p.name + (p.company ? ' (' + p.company + ')' : ''))}&url=${encodeURIComponent(currentUrl)}`;

        modal.style.display = 'flex';
    }
}

function closeShareModal() {
    const modal = document.getElementById('portfolioShareModal');
    if (modal) modal.style.display = 'none';
}

function copyProfileLinkFromModal() {
    const input = document.getElementById('shareProfileUrlInput');
    const copyBtn = document.getElementById('btnCopyProfileUrl');
    const copyText = document.getElementById('copyBtnText');
    const toast = document.getElementById('shareCopyToast');
    const url = input ? input.value : window.location.href;

    const showCopiedState = () => {
        if (copyText) copyText.textContent = 'Copied!';
        if (copyBtn) copyBtn.style.background = '#10B981';
        if (toast) {
            toast.style.display = 'block';
            setTimeout(() => { toast.style.display = 'none'; }, 3000);
        }
        showGlobalToast('Profile link copied to clipboard!');
        setTimeout(() => {
            if (copyText) copyText.textContent = 'Copy';
            if (copyBtn) copyBtn.style.background = '';
        }, 2200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(showCopiedState).catch(() => {
            fallbackModalCopy(input, showCopiedState, url);
        });
    } else {
        fallbackModalCopy(input, showCopiedState, url);
    }
}

function fallbackModalCopy(input, cb, fallbackUrl) {
    if (input) {
        input.focus();
        input.select();
        input.setSelectionRange(0, 99999);
        try {
            document.execCommand('copy');
            cb();
        } catch (e) {
            showGlobalToast('Link: ' + fallbackUrl);
        }
    }
}

function showGlobalToast(msg) {
    let toast = document.getElementById('vkardGlobalToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'vkardGlobalToast';
        toast.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#0F172A;color:#FFFFFF;padding:12px 22px;border-radius:50px;font-size:13px;font-weight:700;z-index:999999;box-shadow:0 10px 30px rgba(0,0,0,0.35);display:flex;align-items:center;gap:8px;pointer-events:none;transition:opacity 0.25s ease;';
        document.body.appendChild(toast);
    }
    toast.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#10B981;"></i> ' + msg;
    toast.style.opacity = '1';
    toast.style.display = 'flex';
    clearTimeout(window._vkardToastTimer);
    window._vkardToastTimer = setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => { toast.style.display = 'none'; }, 250);
    }, 2800);
}

function copyPortfolioLink() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(() => {
            showGlobalToast('Card link copied to clipboard!');
        }).catch(() => {
            triggerProfileShare();
        });
    } else {
        triggerProfileShare();
    }
}

/* --------------------------------------------------------------------------
   MODALS (QR, INSTAGRAM, BANK, SERVICES, APPOINTMENT)
   -------------------------------------------------------------------------- */
function setQrMode(mode) {
    const qrImg = document.getElementById('qrModalImg');
    const qrDownload = document.getElementById('qrModalDownload');
    const qrUrlDisplay = document.getElementById('qrModalUrlDisplay');
    const btnContact = document.getElementById('qrTabContact');
    const btnUrl = document.getElementById('qrTabUrl');
    const p = getProfileSnapshot();

    if (mode === 'url') {
        const targetUrl = window.location.href;
        const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=450x450&data=${encodeURIComponent(targetUrl)}&color=0F172A&bgcolor=FFFFFF&margin=2`;
        if (qrImg) qrImg.src = qrSrc;
        if (qrDownload) {
            qrDownload.href = qrSrc;
            qrDownload.download = 'Mumajjad-Sinan-EK-Portfolio-QR.png';
        }
        if (qrUrlDisplay) qrUrlDisplay.textContent = window.location.host ? (window.location.host + window.location.pathname) : targetUrl;
        if (btnUrl) {
            btnUrl.style.background = 'var(--p-primary, #13159f)';
            btnUrl.style.color = '#FFFFFF';
        }
        if (btnContact) {
            btnContact.style.background = '#F1F5F9';
            btnContact.style.color = '#475569';
        }
    } else {
        const contactQrSrc = 'assets/images/qr-contact.png';
        if (qrImg) qrImg.src = contactQrSrc;
        if (qrDownload) {
            qrDownload.href = contactQrSrc;
            qrDownload.download = 'Mumajjad-Sinan-EK-Contact-QR.png';
        }
        if (qrUrlDisplay) {
            qrUrlDisplay.textContent = p.email || 'mumajjadsinan2@gmail.com';
        }
        if (btnContact) {
            btnContact.style.background = 'var(--p-primary, #13159f)';
            btnContact.style.color = '#FFFFFF';
        }
        if (btnUrl) {
            btnUrl.style.background = '#F1F5F9';
            btnUrl.style.color = '#475569';
        }
    }
}

function openQrModal() {
    const modal = document.getElementById('portfolioQrModal');
    if (!modal) return;
    setQrMode('contact');
    modal.style.display = 'flex';
}

function closeQrModal() {
    const modal = document.getElementById('portfolioQrModal');
    if (modal) modal.style.display = 'none';
}

function openInstagramModal() {
    const modal = document.getElementById('portfolioInstagramModal');
    if (modal) modal.style.display = 'flex';
}

function closeInstagramModal() {
    const modal = document.getElementById('portfolioInstagramModal');
    if (modal) modal.style.display = 'none';
}

function openBankModal() {
    const modal = document.getElementById('portfolioBankModal');
    if (modal) modal.style.display = 'flex';
}

function closeBankModal() {
    const modal = document.getElementById('portfolioBankModal');
    if (modal) modal.style.display = 'none';
}

function copyBankField(text, label) {
    if (!text) return;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showGlobalToast(label + ' copied: ' + text);
        }).catch(() => {
            prompt('Copy ' + label + ':', text);
        });
    } else {
        prompt('Copy ' + label + ':', text);
    }
}

function openAppointmentModal(serviceTitle = '') {
    const modal = document.getElementById('portfolioAppointmentModal');
    if (!modal) return;
    modal.style.display = 'flex';
    if (serviceTitle) {
        const msgArea = modal.querySelector('textarea[name="message"]');
        if (msgArea) {
            msgArea.value = 'Inquiring regarding service: ' + serviceTitle + '\n';
        }
    }
}

function closeAppointmentModal() {
    const modal = document.getElementById('portfolioAppointmentModal');
    if (modal) modal.style.display = 'none';
}

function openServicesModal() {
    const modal = document.getElementById('portfolioServicesModal');
    if (modal) modal.style.display = 'flex';
}

function closeServicesModal() {
    const modal = document.getElementById('portfolioServicesModal');
    if (modal) modal.style.display = 'none';
}

/* --------------------------------------------------------------------------
   MEDIA GALLERY LIGHTBOX
   -------------------------------------------------------------------------- */
function getGalleryItems() {
    const imgs = document.querySelectorAll('.vkard-gallery-strip:not(.vkard-videos-strip) .vkard-gallery-thumb img');
    return Array.from(imgs).map(img => ({
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt') || 'Gallery Photo'
    }));
}

let currentLightboxIdx = 0;

function openLightbox(target) {
    const items = getGalleryItems();
    if (!items || items.length === 0) return;

    if (typeof target === 'number') {
        currentLightboxIdx = target;
    } else if (typeof target === 'string') {
        const foundIdx = items.findIndex(it => it.src === target);
        currentLightboxIdx = foundIdx >= 0 ? foundIdx : 0;
    } else {
        currentLightboxIdx = 0;
    }

    renderLightboxIndex();

    const modal = document.getElementById('portfolioLightboxModal');
    if (modal) {
        modal.style.display = 'flex';
        requestAnimationFrame(() => modal.classList.add('is-active'));
        document.body.style.overflow = 'hidden';
    }
}

function renderLightboxIndex() {
    const items = getGalleryItems();
    if (!items || items.length === 0) return;

    if (currentLightboxIdx < 0) currentLightboxIdx = items.length - 1;
    if (currentLightboxIdx >= items.length) currentLightboxIdx = 0;

    const img = document.getElementById('lightboxImg');
    const idxSpan = document.getElementById('lightboxIndexSpan');
    const totSpan = document.getElementById('lightboxTotalSpan');
    const prevBtn = document.querySelector('#portfolioLightboxModal .vkard-lightbox-prev');
    const nextBtn = document.querySelector('#portfolioLightboxModal .vkard-lightbox-next');

    const currentItem = items[currentLightboxIdx];
    if (img && currentItem) {
        img.style.opacity = '0';
        img.style.transform = 'scale(0.96)';
        setTimeout(() => {
            img.src = currentItem.src;
            img.alt = currentItem.alt || 'Gallery Photo';
            img.style.opacity = '1';
            img.style.transform = 'scale(1)';
        }, 60);
    }

    if (idxSpan) idxSpan.textContent = currentLightboxIdx + 1;
    if (totSpan) totSpan.textContent = items.length;

    const hasMultiple = items.length > 1;
    if (prevBtn) prevBtn.style.display = hasMultiple ? 'flex' : 'none';
    if (nextBtn) nextBtn.style.display = hasMultiple ? 'flex' : 'none';
}

function prevLightbox(e) {
    if (e) e.stopPropagation();
    currentLightboxIdx--;
    renderLightboxIndex();
}

function nextLightbox(e) {
    if (e) e.stopPropagation();
    currentLightboxIdx++;
    renderLightboxIndex();
}

function closeLightbox() {
    const modal = document.getElementById('portfolioLightboxModal');
    if (modal) {
        modal.classList.remove('is-active');
        setTimeout(() => {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }, 200);
    }
}

// Keyboard navigation (Left, Right, Escape) for Image & Video Lightboxes
document.addEventListener('keydown', function (e) {
    const imgModal = document.getElementById('portfolioLightboxModal');
    if (imgModal && imgModal.style.display === 'flex') {
        if (e.key === 'ArrowLeft') prevLightbox(e);
        else if (e.key === 'ArrowRight') nextLightbox(e);
        else if (e.key === 'Escape') closeLightbox();
        return;
    }

    const vidModal = document.getElementById('portfolioVideoLightboxModal');
    if (vidModal && vidModal.style.display === 'flex') {
        if (e.key === 'ArrowLeft') prevVideoLightbox(e);
        else if (e.key === 'ArrowRight') nextVideoLightbox(e);
        else if (e.key === 'Escape') closeVideoLightbox();
        return;
    }

    if (e.key === 'Escape') {
        closeShareModal();
        closeQrModal();
        closeInstagramModal();
        closeBankModal();
        closeServicesModal();
        closeAppointmentModal();
    }
});

// Touch Swipe Navigation for Mobile Devices
(function initLightboxSwipe() {
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener('touchstart', function (e) {
        const imgModal = document.getElementById('portfolioLightboxModal');
        const vidModal = document.getElementById('portfolioVideoLightboxModal');
        if (((imgModal && imgModal.style.display === 'flex') || (vidModal && vidModal.style.display === 'flex')) && e.changedTouches && e.changedTouches[0]) {
            touchStartX = e.changedTouches[0].screenX;
        }
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
        const imgModal = document.getElementById('portfolioLightboxModal');
        const vidModal = document.getElementById('portfolioVideoLightboxModal');
        if (e.changedTouches && e.changedTouches[0]) {
            touchEndX = e.changedTouches[0].screenX;
            const diffX = touchEndX - touchStartX;
            if (Math.abs(diffX) > 40) {
                if (imgModal && imgModal.style.display === 'flex') {
                    if (diffX < 0) nextLightbox();
                    else prevLightbox();
                } else if (vidModal && vidModal.style.display === 'flex') {
                    if (diffX < 0) nextVideoLightbox();
                    else prevVideoLightbox();
                }
            }
        }
    }, { passive: true });
})();

/* --------------------------------------------------------------------------
   GOOGLE REVIEW & CONSULTATION FORM
   -------------------------------------------------------------------------- */
function promptReview() {
    let reviewUrl = (typeof window.googleReviewUrlLive !== 'undefined' && window.googleReviewUrlLive !== '')
        ? window.googleReviewUrlLive
        : '';

    reviewUrl = (reviewUrl || '').trim();

    if (reviewUrl) {
        if (!/^https?:\/\//i.test(reviewUrl)) {
            reviewUrl = 'https://' + reviewUrl;
        }
        window.open(reviewUrl, '_blank', 'noopener,noreferrer');
        return;
    }

    const p = getProfileSnapshot();
    const businessQuery = p.company || p.name;
    if (businessQuery) {
        window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(businessQuery), '_blank', 'noopener,noreferrer');
    } else {
        showGlobalToast('Google Review link is not configured yet.');
    }
}

function submitAppointmentForm(e) {
    e.preventDefault();
    const form = document.getElementById('portfolioAppointmentForm');
    const successAlert = document.getElementById('appointmentSuccessAlert');
    const p = getProfileSnapshot();

    const formData = new FormData(form);
    const visitorName = (formData.get('name') || '').toString().trim();
    const visitorEmail = (formData.get('email') || '').toString().trim();
    const visitorPhone = (formData.get('phone') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    const waText = [
        `Hello ${p.name}! New Consultation Request:`,
        `Name: ${visitorName}`,
        `Email: ${visitorEmail}`,
        visitorPhone ? `Phone: ${visitorPhone}` : '',
        `Requirement: ${message}`
    ].filter(Boolean).join('\n');

    if (successAlert) {
        successAlert.textContent = 'Consultation request ready! Opening email client...';
        successAlert.style.display = 'block';
    }

    const mailSubject = `Consultation Request from ${visitorName}`;
    window.location.href = `mailto:${p.email || 'mumajjadsinan2@gmail.com'}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(waText)}`;

    form.reset();
    showGlobalToast('Consultation request prepared!');
    setTimeout(() => {
        closeAppointmentModal();
        if (successAlert) successAlert.style.display = 'none';
    }, 2200);
}

/* --------------------------------------------------------------------------
   COVER BANNER AUTO-SLIDER
   -------------------------------------------------------------------------- */
(function initCoverSlider() {
    const slides = document.querySelectorAll('.vkard-cover-slide');
    const dots = document.querySelectorAll('.vkard-cover-dot');
    if (slides.length <= 1) return;

    let activeIdx = 0;
    let slideTimer = null;

    window.goToCoverSlide = function (targetIdx) {
        slides[activeIdx].classList.remove('active');
        if (dots[activeIdx]) dots[activeIdx].classList.remove('active');

        activeIdx = (targetIdx + slides.length) % slides.length;

        slides[activeIdx].classList.add('active');
        if (dots[activeIdx]) dots[activeIdx].classList.add('active');
    };

    function startAutoSlide() {
        if (slideTimer) clearInterval(slideTimer);
        slideTimer = setInterval(() => {
            window.goToCoverSlide(activeIdx + 1);
        }, 3600);
    }

    startAutoSlide();

    const banner = document.querySelector('.vkard-cover-banner');
    if (banner) {
        banner.addEventListener('mouseenter', () => clearInterval(slideTimer));
        banner.addEventListener('mouseleave', () => startAutoSlide());
        banner.addEventListener('touchstart', () => clearInterval(slideTimer), { passive: true });
        banner.addEventListener('touchend', () => startAutoSlide(), { passive: true });
    }
})();
