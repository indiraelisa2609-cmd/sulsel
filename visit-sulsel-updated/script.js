document.addEventListener('DOMContentLoaded', () => {
        /* ===== NAVBAR SCROLL ===== */
        const navbar = document.getElementById('mainNavbar');
        const backToTopBtn = document.getElementById('backToTop');
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) navbar.classList.add('navbar-scrolled');
            else navbar.classList.remove('navbar-scrolled');
            if (window.scrollY > 300) backToTopBtn.classList.add('show');
            else backToTopBtn.classList.remove('show');
        });
        backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

        // Close mobile nav
        document.querySelectorAll('.custom-navbar .nav-link, .custom-navbar .btn').forEach(link => {
            link.addEventListener('click', () => {
                const col = document.getElementById('navbarContent');
                if (col.classList.contains('show')) new bootstrap.Collapse(col).hide();
            });
        });

        /* ===== SLIDING NAV INDICATOR + SCROLL SPY (garis ikut scroll) ===== */
        const navList = document.getElementById('mainNavList');
        const navIndicator = document.getElementById('navIndicator');
        const navLinks = navList ? Array.from(navList.querySelectorAll('.nav-link')) : [];

        function moveNavIndicator(el) {
            if (!navIndicator || !el) return;
            if (window.innerWidth < 992) {
                navIndicator.style.width = '0';
                navIndicator.style.opacity = '0';
                return;
            }
            navIndicator.style.opacity = '1';
            const listRect = navList.getBoundingClientRect();
            const linkRect = el.getBoundingClientRect();
            navIndicator.style.left = (linkRect.left - listRect.left) + 'px';
            navIndicator.style.width = linkRect.width + 'px';
        }

        function setActiveNav(href) {
            navLinks.forEach(l => l.classList.remove('active'));
            const target = navLinks.find(l => l.getAttribute('href') === href);
            if (target) {
                target.classList.add('active');
                moveNavIndicator(target);
            }
        }

        // Section IDs that match nav hrefs
        const sectionIds = navLinks.map(l => l.getAttribute('href')).filter(Boolean);

        const spyObserver = new IntersectionObserver((entries) => {
            // Pick the entry most visible near the top
            let best = null;
            let bestRatio = 0;
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
                    bestRatio = entry.intersectionRatio;
                    best = entry.target;
                }
            });
            if (best) setActiveNav('#' + best.id);
        }, {
            root: null,
            rootMargin: '-20% 0px -55% 0px',
            threshold: [0, 0.1, 0.25, 0.5, 0.75]
        });

        sectionIds.forEach(href => {
            const id = href.replace('#', '');
            const sec = document.getElementById(id);
            if (sec) spyObserver.observe(sec);
        });

        // Initial
        setTimeout(() => {
            const first = navLinks.find(l => l.classList.contains('active')) || navLinks[0];
            if (first) moveNavIndicator(first);
        }, 100);
        window.addEventListener('resize', () => {
            const active = navList.querySelector('.nav-link.active');
            if (active) moveNavIndicator(active);
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                setTimeout(() => moveNavIndicator(link), 80);
            });
        });

        /* ===== CINEMATIC HERO SLIDER ===== */
        const slides = document.querySelectorAll('.hero-slide');
        const destItems = document.querySelectorAll('.dest-item');
        const titleEl = document.getElementById('heroTitle');
        const subEl = document.getElementById('heroSub');
        const indicator = document.getElementById('heroIndicator');

        const heroData = [
            { title: 'Tana Toraja', sub: 'Negeri di Atas Awan • Warisan Tongkonan' },
            { title: 'Tanjung Bira', sub: 'Pasir Putih & Kapal Phinisi' },
            { title: 'Rammang-Rammang', sub: 'Karst Terbesar Kedua di Dunia' },
            { title: 'Pantai Losari', sub: 'Sunset Ikonik Makassar' },
            { title: 'Takabonerate', sub: 'Atol Terbesar Ketiga di Dunia' },
            { title: 'Malino Highlands', sub: 'Udara Sejuk Pegunungan Gowa' },
            { title: 'Bantimurung', sub: 'Air Terjun & Taman Kupu-Kupu' },
            { title: 'Benteng Rotterdam', sub: 'Benteng Bersejarah Makassar' },
            { title: 'Pulau Samalona', sub: 'Pulau Surga Dekat Makassar' }
        ];

        let current = 0;
        let autoTimer;

        function goToSlide(index) {
            slides[current].classList.remove('active');
            destItems.forEach(d => d.classList.remove('active'));

            current = (index + slides.length) % slides.length;
            const nextSlide = slides[current];
            nextSlide.classList.add('active');

            // Restart Ken Burns animation (force reflow)
            const bg = nextSlide.querySelector('.hero-bg-img');
            if (bg) {
                bg.style.animation = 'none';
                void bg.offsetWidth; // reflow
                bg.style.animation = '';
            }

            let activeItem = null;
            destItems.forEach(d => {
                if (parseInt(d.dataset.index) === current) {
                    d.classList.add('active');
                    activeItem = d;
                }
            });

            titleEl.textContent = heroData[current].title;
            subEl.textContent = heroData[current].sub;

            // Posisi indicator & scroll item aktif ke tengah (hanya horizontal di track, jangan ganggu scroll halaman)
            const track = document.getElementById('destTrack');
            if (activeItem && track && indicator) {
                // Center the active item horizontally inside the track only
                // (JANGAN pakai scrollIntoView — itu yang bikin halaman naik sendiri pas di-scroll)
                const targetScroll = activeItem.offsetLeft - (track.clientWidth / 2) + (activeItem.offsetWidth / 2);
                track.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });

                // Update indicator di posisi visual item (relatif ke track)
                const trackRect = track.getBoundingClientRect();
                const itemRect = activeItem.getBoundingClientRect();
                const left = itemRect.left - trackRect.left + (itemRect.width / 2);
                indicator.style.left = left + 'px';
                indicator.style.width = Math.min(itemRect.width * 0.6, 56) + 'px';
            }
        }

        window.changeHeroSlide = function(dir) {
            goToSlide(current + dir);
            resetAuto();
        };

        destItems.forEach(item => {
            item.addEventListener('click', () => {
                goToSlide(parseInt(item.dataset.index));
                resetAuto();
            });
        });

        function resetAuto() {
            clearInterval(autoTimer);
            autoTimer = setInterval(() => goToSlide(current + 1), 5500);
        }
        // Set posisi indicator awal
        setTimeout(() => goToSlide(0), 80);
        resetAuto();

        /* ===== GAMBAR PRODUK (1 sumber untuk modal + halaman) ===== */
        function getProductImage(trigger, size) {
            const card = trigger.closest('.card-destinasi') || trigger.closest('.card');
            const img = card ? card.querySelector('.card-img-wrapper img, img.card-img-top') : null;
            let src = (img && (img.getAttribute('src') || img.currentSrc)) || trigger.dataset.image || '';
            if (!src) return '';
            if (size && src.includes('images.unsplash.com')) {
                src = src.replace(/([?&])w=\d+/g, '$1w=' + size).replace(/([?&])q=\d+/g, '$1q=85');
            }
            return src;
        }

        function setElText(id, value) {
            const el = document.getElementById(id);
            if (el) el.textContent = value || '';
        }

        /* ===== MODAL DETAIL ===== */
        const destinasiModalEl = document.getElementById('destinasiModal');
        const destModal = destinasiModalEl ? new bootstrap.Modal(destinasiModalEl) : null;

        function openDestDetail(btn) {
            const src = getProductImage(btn, 1000);
            const modalImg = document.getElementById('modalDestImg');
            if (modalImg) {
                modalImg.src = src;
                modalImg.alt = btn.dataset.name || '';
            }

            setElText('modalDestTitle', btn.dataset.name);
            setElText('modalDestName', btn.dataset.name);
            setElText('modalDestCategory', btn.dataset.category);
            setElText('modalDestLocation', btn.dataset.location);
            setElText('modalDestPrice', btn.dataset.price);
            setElText('modalDestRating', btn.dataset.rating);
            setElText('modalDestDesc', btn.dataset.description);

            const facList = document.getElementById('modalDestFacilities');
            if (facList) {
                facList.innerHTML = '';
                (btn.dataset.facilities || '').split('|').forEach(f => {
                    if (!f.trim()) return;
                    const li = document.createElement('li');
                    li.innerHTML = '<i class="fa-solid fa-check text-gold me-2"></i>' + f.trim();
                    facList.appendChild(li);
                });
            }
            destModal?.show();
        }

        document.querySelectorAll('.btn-detail').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openDestDetail(btn);
            });
        });

        /* ===== FILTER + SEARCH DESTINASI ===== */
        let currentFilter = 'all';
        function applyDestFilter() {
            const q = (document.getElementById('destinasiSearch')?.value || '').toLowerCase().trim();
            document.querySelectorAll('#destinasiGrid .filter-item').forEach(item => {
                const text = item.textContent.toLowerCase();
                const matchFilter = currentFilter === 'all' || item.classList.contains(currentFilter);
                const matchSearch = !q || text.includes(q);
                if (matchFilter && matchSearch) {
                    item.style.display = 'block';
                    setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 40);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.85)';
                    setTimeout(() => { if (item.style.opacity === '0') item.style.display = 'none'; }, 280);
                }
            });
        }
        document.querySelectorAll('#destinasiFilters .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#destinasiFilters .filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                applyDestFilter();
            });
        });
        document.getElementById('destinasiSearch')?.addEventListener('input', applyDestFilter);

        /* ===== MAP ===== */
        const mapFrame = document.getElementById('sulselMapFrame');
        const mapLocations = {
            makassar: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d254332.96919280455!2d119.33611322238477!3d-5.14766512683935!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dbee329d96c9ed5%3A0x3030bfb477884b0!2sMakassar%2C%20Kota%20Makassar%2C%20Sulawesi%20Selatan!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid',
            toraja: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d255169.60507204996!2d119.78918237731215!3d-3.0934062141544406!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2d93e1507f354ab5%3A0x3030bfb4778be80!2sKabupaten%20Tana%20Toraja%2C%20Sulawesi%20Selatan!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid',
            bira: 'https://maps.google.com/maps?q=Tanjung+Bira+Bulukumba&t=&z=12&ie=UTF8&iwloc=&output=embed',
            maros: 'https://maps.google.com/maps?q=Rammang-Rammang+Maros&t=&z=12&ie=UTF8&iwloc=&output=embed',
            takabonerate: 'https://maps.google.com/maps?q=Taman+Nasional+Taka+Bonerate+Selayar&t=&z=11&ie=UTF8&iwloc=&output=embed',
            malino: 'https://maps.google.com/maps?q=Malino+Gowa+Sulawesi+Selatan&t=&z=12&ie=UTF8&iwloc=&output=embed',
            bantimurung: 'https://maps.google.com/maps?q=Bantimurung+Maros&t=&z=13&ie=UTF8&iwloc=&output=embed',
            rotterdam: 'https://maps.google.com/maps?q=Benteng+Rotterdam+Makassar&t=&z=15&ie=UTF8&iwloc=&output=embed',
            samalona: 'https://maps.google.com/maps?q=Pulau+Samalona+Makassar&t=&z=13&ie=UTF8&iwloc=&output=embed'
        };
        document.querySelectorAll('#mapButtons .map-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#mapButtons .map-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                if (mapFrame && mapLocations[btn.dataset.map]) mapFrame.src = mapLocations[btn.dataset.map];
            });
        });

        /* ===== FORM → WhatsApp ===== */
        const contactForm = document.getElementById('contactForm');
        const toastEl = document.getElementById('contactToast');
        const toast = toastEl ? new bootstrap.Toast(toastEl) : null;
        contactForm?.addEventListener('submit', e => {
            e.preventDefault();
            if (!contactForm.checkValidity()) {
                contactForm.classList.add('was-validated');
                return;
            }
            const name = document.getElementById('contactName').value.trim();
            const email = document.getElementById('contactEmail').value.trim();
            const phone = document.getElementById('contactPhone').value.trim();
            const interest = document.getElementById('contactInterest').value;
            const people = document.getElementById('contactPeople').value;
            const date = document.getElementById('contactDate').value || 'belum ditentukan';
            const msg = document.getElementById('contactMessage').value.trim();
            const text = `Halo Visit Sulsel!%0A%0A*Pesanan Paket Wisata*%0ANama: ${encodeURIComponent(name)}%0AEmail: ${encodeURIComponent(email)}%0ANo. WA: ${encodeURIComponent(phone)}%0APaket: ${encodeURIComponent(interest)}%0AJumlah Orang: ${encodeURIComponent(people)}%0AEstimasi Tanggal: ${encodeURIComponent(date)}%0ACatatan: ${encodeURIComponent(msg)}`;
            window.open(`https://wa.me/628980354213?text=${text}`, '_blank');
            if (toast) toast.show();
            contactForm.reset();
            contactForm.classList.remove('was-validated');
        });

        /* ===== BOOKING MODAL (nama, tanggal, jumlah orang) ===== */
        const bookingModalEl = document.getElementById('bookingModal');
        const bookingModal = bookingModalEl ? new bootstrap.Modal(bookingModalEl) : null;
        let currentBookingPaket = '';

        document.querySelectorAll('.btn-booking').forEach(btn => {
            btn.addEventListener('click', () => {
                currentBookingPaket = btn.dataset.paket || document.getElementById('modalDestName')?.textContent || 'Paket Wisata';
                const nameEl = document.getElementById('bookingPaketName');
                if (nameEl) nameEl.textContent = currentBookingPaket;
                const destModalEl = document.getElementById('destinasiModal');
                if (destModalEl && destModalEl.classList.contains('show')) {
                    bootstrap.Modal.getInstance(destModalEl)?.hide();
                }
                if (bookingModal) bookingModal.show();
            });
        });

        document.getElementById('bookingForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const nama = document.getElementById('bookingNama').value.trim();
            const tanggal = document.getElementById('bookingTanggal').value;
            const orang = document.getElementById('bookingOrang').value;
            const catatan = document.getElementById('bookingCatatan').value.trim() || '-';
            const text = `Halo Visit Sulsel!%0A%0A*BOOKING PAKET*%0APaket: ${encodeURIComponent(currentBookingPaket)}%0ANama: ${encodeURIComponent(nama)}%0ATanggal: ${encodeURIComponent(tanggal)}%0AJumlah Orang: ${encodeURIComponent(orang)}%0ACatatan: ${encodeURIComponent(catatan)}`;
            window.open(`https://wa.me/628980354213?text=${text}`, '_blank');
            if (bookingModal) bookingModal.hide();
            e.target.reset();
        });

        /* ===== COUNTERS + REVEAL ===== */
        const counters = document.querySelectorAll('.counter');
        let counterTriggered = false;
        const runCounters = () => {
            counters.forEach(c => {
                const target = +c.dataset.target;
                let count = 0;
                const inc = target / 80;
                const update = () => {
                    count += inc;
                    if (count < target) {
                        c.innerText = Math.ceil(count);
                        setTimeout(update, 18);
                    } else c.innerText = target + '+';
                };
                update();
            });
        };

        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    if (!counterTriggered && entry.target.querySelector('.counter')) {
                        counterTriggered = true;
                        runCounters();
                    }
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        document.querySelectorAll('.animate-on-scroll').forEach(el => revealObserver.observe(el));

        /* ===== LAZY IMG + SKELETON ===== */
        document.querySelectorAll('img[loading="lazy"]').forEach(img => {
            img.classList.add('lazy-img');
            if (img.complete) img.classList.add('loaded');
            else img.addEventListener('load', () => img.classList.add('loaded'));
        });

        /* ===== HOME / SMOOTH SCROLL NAV ===== */
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', e => {
                const id = a.getAttribute('href');
                if (!id || id === '#') return;
                const target = document.querySelector(id);
                if (target) {
                    e.preventDefault();
                    const y = target.getBoundingClientRect().top + window.pageYOffset - 80;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                    // close dest pages if open
                    document.querySelectorAll('.dest-page').forEach(p => p.classList.remove('active'));
                    document.body.classList.remove('body-no-scroll');
                    document.body.style.overflow = '';
                }
            });
        });

        /* ===== PESAN MAKANAN ===== */
        const makananModalEl = document.getElementById('makananModal');
        const makananModal = makananModalEl ? new bootstrap.Modal(makananModalEl) : null;
        let currentMakanan = '';
        document.querySelectorAll('.btn-pesan-makanan').forEach(btn => {
            btn.addEventListener('click', () => {
                currentMakanan = btn.dataset.makanan || 'Makanan';
                document.getElementById('makananNama').textContent = currentMakanan;
                if (makananModal) makananModal.show();
            });
        });
        document.getElementById('makananForm')?.addEventListener('submit', e => {
            e.preventDefault();
            const nama = document.getElementById('makananPemesan').value.trim();
            const jumlah = document.getElementById('makananJumlah').value;
            const catatan = document.getElementById('makananCatatan').value.trim() || '-';
            const text = `Halo Visit Sulsel!%0A%0A*PESAN MAKANAN*%0AMenu: ${encodeURIComponent(currentMakanan)}%0ANama: ${encodeURIComponent(nama)}%0AJumlah: ${encodeURIComponent(jumlah)} porsi%0ACatatan: ${encodeURIComponent(catatan)}`;
            window.open(`https://wa.me/628980354213?text=${text}`, '_blank');
            if (makananModal) makananModal.hide();
            e.target.reset();
        });

        /* ===== HALAMAN OVERLAY ===== */
        let scrollYBeforeDest = 0;

        function openDestPage(id, trigger) {
            const page = document.getElementById(id);
            if (!page) return;

            const hero = page.querySelector('.dest-page-hero');
            const src = trigger ? getProductImage(trigger, 1600) : '';
            if (hero && src) {
                hero.style.backgroundImage = 'url("' + src + '")';
            }

            scrollYBeforeDest = window.scrollY || window.pageYOffset;
            page.classList.add('active');
            document.body.classList.add('body-no-scroll');
            document.body.style.overflow = 'hidden';
            history.pushState({ destPage: id }, '', '#' + id);
        }

        function closeDestPage() {
            document.querySelectorAll('.dest-page').forEach(p => p.classList.remove('active'));
            document.body.classList.remove('body-no-scroll');
            document.body.style.overflow = '';
            window.scrollTo(0, scrollYBeforeDest);
            history.pushState({}, '', window.location.pathname + window.location.search);
        }

        document.querySelectorAll('.open-dest-page').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openDestPage(btn.dataset.page, btn);
            });
        });
        document.querySelectorAll('.dest-page-close').forEach(btn => {
            btn.addEventListener('click', closeDestPage);
        });
        window.addEventListener('popstate', () => {
            if (document.querySelector('.dest-page.active')) closeDestPage();
        });

        /* ===== PAYMENT ===== */
        const paymentModalEl = document.getElementById('paymentModal');
        const paymentModal = paymentModalEl ? new bootstrap.Modal(paymentModalEl) : null;
        let payPaket = '', payHarga = 0;
        function openPayment(paket, harga) {
            payPaket = paket;
            payHarga = +harga || 0;
            const dp = Math.round(payHarga * 0.3);
            document.getElementById('payPaketName').textContent = payPaket;
            document.getElementById('payAmount').textContent = 'Rp ' + dp.toLocaleString('id-ID');
            if (paymentModal) paymentModal.show();
        }
        // Event delegation so Bayar DP works everywhere (including dest-pages)
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-pay');
            if (btn) {
                e.preventDefault();
                openPayment(btn.dataset.paket, btn.dataset.harga);
            }
        });
        document.querySelectorAll('.pay-method').forEach(m => {
            m.addEventListener('click', () => {
                document.querySelectorAll('.pay-method').forEach(x => x.classList.remove('active'));
                m.classList.add('active');
                const isQris = m.dataset.method === 'qris';
                document.getElementById('payTransferBox').classList.toggle('d-none', isQris);
                document.getElementById('payQrisBox').classList.toggle('d-none', !isQris);
            });
        });
        document.getElementById('payConfirmBtn')?.addEventListener('click', () => {
            const dp = Math.round(payHarga * 0.3);
            const method = document.querySelector('.pay-method.active')?.dataset.method || 'transfer';
            const text = `Halo Visit Sulsel!%0A%0A*KONFIRMASI DP*%0APaket: ${encodeURIComponent(payPaket)}%0ADP 30%: Rp ${dp.toLocaleString('id-ID')}%0AMetode: ${method}%0A%0ASaya akan kirim bukti transfer.`;
            window.open(`https://wa.me/628980354213?text=${text}`, '_blank');
            if (paymentModal) paymentModal.hide();
        });
        // Bayar DP juga dari booking form optional - skip

        /* ===== i18n ID / EN ===== */
        const i18n = {
            id: {
                nav_contact_text: 'Hubungi Kami',
                video_label: 'Cuplikan Video',
                video_title: 'Rasakan Sulawesi Selatan',
                video_sub: 'Video pendek destinasi — ganti dengan footage original tour Anda untuk hasil terbaik.',
                pay_title: 'Pembayaran DP',
                pay_choose: 'Pilih metode:',
                pay_confirm: 'Konfirmasi & Kirim Bukti via WA'
            },
            en: {
                nav_contact_text: 'Contact Us',
                video_label: 'Video Highlights',
                video_title: 'Experience South Sulawesi',
                video_sub: 'Short destination clips — replace with your original tour footage for best results.',
                pay_title: 'Down Payment',
                pay_choose: 'Choose method:',
                pay_confirm: 'Confirm & Send Proof via WA'
            }
        };
        function setLang(lang) {
            document.documentElement.lang = lang;
            document.querySelectorAll('.btn-lang').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
            const dict = i18n[lang] || i18n.id;
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (dict[key]) el.textContent = dict[key];
            });
            // Nav labels
            const navMap = lang === 'en'
                ? { '#beranda': 'Home', '#tentang': 'About', '#destinasi': 'Destinations', '#paket': 'Packages', '#kuliner': 'Food', '#galeri': 'Gallery', '#blog': 'Blog', '#testimoni': 'Testimonials', '#kontak': 'Contact' }
                : { '#beranda': 'Beranda', '#tentang': 'Tentang', '#destinasi': 'Destinasi', '#paket': 'Paket', '#kuliner': 'Kuliner', '#galeri': 'Galeri', '#blog': 'Blog', '#testimoni': 'Testimoni', '#kontak': 'Kontak' };
            document.querySelectorAll('#mainNavList .nav-link').forEach(a => {
                const href = a.getAttribute('href');
                if (navMap[href]) a.textContent = navMap[href];
            });
            localStorage.setItem('sulsel_lang', lang);
        }
        document.querySelectorAll('.btn-lang').forEach(btn => {
            btn.addEventListener('click', () => setLang(btn.dataset.lang));
        });
        setLang(localStorage.getItem('sulsel_lang') || 'id');

        // Re-bind booking on dest pages (dynamic)
        document.querySelectorAll('.dest-page .btn-booking').forEach(btn => {
            btn.addEventListener('click', () => {
                currentBookingPaket = btn.dataset.paket || 'Paket Wisata';
                document.getElementById('bookingPaketName').textContent = currentBookingPaket;
                document.querySelectorAll('.dest-page').forEach(p => p.classList.remove('active'));
                document.body.classList.remove('body-no-scroll');
                document.body.style.overflow = '';
                if (bookingModal) bookingModal.show();
            });
        });
    });



/* ================= PRELOADER ================= */
(function() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    function hidePreloader() {
        preloader.classList.add('hidden');
        setTimeout(() => {
            preloader.remove();
        }, 750);
    }

    // Minimum display time so animation looks nice
    const minTime = 1800;
    const start = Date.now();

    window.addEventListener('load', () => {
        const elapsed = Date.now() - start;
        const wait = Math.max(0, minTime - elapsed);
        setTimeout(hidePreloader, wait);
    });

    // Fallback if load takes too long or fails
    setTimeout(hidePreloader, 5000);
})();
