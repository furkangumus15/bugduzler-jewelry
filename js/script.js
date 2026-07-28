/* ═══════════════════════════════════════════════════════════════
   ALTIN DÜNYASI KUYUMCULUK — Dijital Ürün Kataloğu JS
   Filtreleme • Modal • Sıralama • Etkileşimler
   ═══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ──────────────────────────────────────────
     DOM Referansları
  ────────────────────────────────────────── */
  const navbar         = document.getElementById('navbar');
  const navToggle      = document.getElementById('openMobileMenu');
  const navCategories  = document.getElementById('nav-categories');
  const topBar         = document.getElementById('top-bar');
  const productGrid    = document.getElementById('product-grid');
  const countNumber    = document.getElementById('count-number');
  const activeFiltersEl= document.getElementById('active-filters');
  const catalogEmpty   = document.getElementById('catalog-empty');
  const filterClearBtn = document.getElementById('filter-clear');
  const emptyClearBtn  = document.getElementById('empty-clear-btn');

  // Modal
  const modalOverlay   = document.getElementById('modal-overlay');
  const modal          = document.getElementById('modal');
  const modalClose     = document.getElementById('modal-close');
  const modalImage     = document.getElementById('modal-image');
  const modalCategory  = document.getElementById('modal-category');
  const modalName      = document.getElementById('modal-name');
  const modalDesc      = document.getElementById('modal-desc');
  const modalAyar      = document.getElementById('modal-ayar');
  const modalMetal     = document.getElementById('modal-metal');
  const modalStone     = document.getElementById('modal-stone');
  const modalWeight    = document.getElementById('modal-weight');
  const modalWhatsapp  = document.getElementById('modal-whatsapp');

  // Tüm ürün kartları
  const allCards = Array.from(document.querySelectorAll('.product-card'));

  // Kategori linkleri
  const catLinks = document.querySelectorAll('.navbar__cat-link');

  // Dropdown'lar
  const dropdowns = document.querySelectorAll('.filter-dropdown');


  /* ──────────────────────────────────────────
     AKTİF FİLTRE DURUMU
  ────────────────────────────────────────── */
  const filterState = {
    category: 'tumu',
    stone:    'tumu',
    metal:    'tumu',
    length:   'tumu',
    sort:     'onerilen'
  };

  // Kategori adları (Türkçe eşleme)
  const categoryNames = {
    tumu:    'Tümü',
    kolye:   'Kolyeler',
    yuzuk:   'Yüzükler',
    bilezik: 'Bilezikler',
    kupe:    'Küpeler',
    saat:    'Saatler'
  };

  const filterLabels = {
    stone: {
      tumu:    'Tümü',
      seffaf:  'Şeffaf / Beyaz',
      kirmizi: 'Kırmızı / Yakut',
      mavi:    'Mavi / Safir',
      yesil:   'Yeşil / Zümrüt',
      tassiz:  'Taşsız'
    },
    metal: {
      tumu:  'Tümü',
      sari:  'Sarı Altın',
      beyaz: 'Beyaz Altın',
      rose:  'Rose Altın'
    },
    length: {
      tumu: 'Tümü',
      '40': '40 cm',
      '45': '45 cm',
      '50': '50 cm',
      '55': '55 cm',
      '60': '60 cm'
    },
    sort: {
      onerilen: 'Önerilen',
      az:       'A → Z',
      za:       'Z → A',
      yeni:     'Yeni Eklenen'
    }
  };


  /* ══════════════════════════════════════════
     1. NAVBAR — Scroll & Mobile Menu
  ══════════════════════════════════════════ */
  window.addEventListener('scroll', function () {
    // Sticky shadow
    navbar.classList.toggle('scrolled', window.scrollY > 10);

    // Top bar gizle
    if (topBar) {
      if (window.scrollY > 80) {
        topBar.style.transform = 'translateY(-100%)';
        topBar.style.opacity = '0';
      } else {
        topBar.style.transform = 'translateY(0)';
        topBar.style.opacity = '1';
      }
    }
  }, { passive: true });

  // Mobile menü toggle
  const navLinks = document.getElementById('nav-links');
  const targetMenu = navCategories || navLinks;

  if (navToggle && targetMenu) {
    navToggle.addEventListener('click', function () {
      targetMenu.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }

  const closeBtn = document.getElementById('closeMobileMenu') || document.getElementById('closeMobileMenuCatalog');
  if (closeBtn && targetMenu) {
    closeBtn.addEventListener('click', function () {
      targetMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  }


  /* ══════════════════════════════════════════
     2. KATEGORİ NAVİGASYONU
  ══════════════════════════════════════════ */
  catLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();

      // Aktif sınıfı güncelle
      catLinks.forEach(function (l) { l.classList.remove('active'); });
      link.classList.add('active');

      // Filtre durumunu güncelle
      filterState.category = link.dataset.filterCat;

      // Mobil menüyü kapat
      if (navCategories.classList.contains('open')) {
        navToggle.classList.remove('active');
        navCategories.classList.remove('open');
        document.body.style.overflow = '';
      }

      applyFilters();
    });
  });


  /* ══════════════════════════════════════════
     3. DROPDOWN FİLTRELERİ
  ══════════════════════════════════════════ */

  // Her dropdown için açma/kapama
  dropdowns.forEach(function (dropdown) {
    var trigger = dropdown.querySelector('.filter-dropdown__trigger');
    var menu    = dropdown.querySelector('.filter-dropdown__menu');
    var items   = dropdown.querySelectorAll('.filter-dropdown__item');

    // Trigger tıklama — aç/kapat
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      closeAllDropdowns(dropdown);
      dropdown.classList.toggle('open');
      trigger.setAttribute('aria-expanded', dropdown.classList.contains('open'));
    });

    // Item seçimi
    items.forEach(function (item) {
      item.addEventListener('click', function () {
        // Aktif sınıfı güncelle
        items.forEach(function (i) { i.classList.remove('active'); });
        item.classList.add('active');

        var value = item.dataset.value;
        var labelEl = trigger.querySelector('.filter-dropdown__label');

        // Hangi filtre?
        var filterId = dropdown.id.replace('filter-', '');
        filterState[filterId] = value;

        // Label'ı güncelle
        if (value !== 'tumu') {
          labelEl.textContent = item.textContent.trim();
          dropdown.classList.add('has-filter');
        } else {
          // Orijinal label'a dön
          var originalLabels = {
            stone:  'Taş Rengi',
            metal:  'Maden Rengi',
            length: 'Zincir Uzunluğu',
            sort:   'Sırala'
          };
          labelEl.textContent = originalLabels[filterId] || filterId;
          dropdown.classList.remove('has-filter');
        }

        // Kapat ve filtrele
        dropdown.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        applyFilters();
      });
    });
  });

  // Boşluğa tıklayınca tüm dropdown'ları kapat
  document.addEventListener('click', function () {
    closeAllDropdowns();
  });

  function closeAllDropdowns(except) {
    dropdowns.forEach(function (d) {
      if (d !== except) {
        d.classList.remove('open');
        var t = d.querySelector('.filter-dropdown__trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      }
    });
  }


  /* ══════════════════════════════════════════
     4. FİLTRELEME MOTORU
  ══════════════════════════════════════════ */
  function applyFilters() {
    var visibleCount = 0;
    var delay = 0;

    allCards.forEach(function (card) {
      var show = true;

      // Kategori filtresi
      if (filterState.category !== 'tumu') {
        if (card.dataset.category !== filterState.category) show = false;
      }

      // Taş rengi filtresi
      if (filterState.stone !== 'tumu') {
        if (card.dataset.stone !== filterState.stone) show = false;
      }

      // Maden rengi filtresi
      if (filterState.metal !== 'tumu') {
        if (card.dataset.metal !== filterState.metal) show = false;
      }

      // Zincir uzunluğu filtresi
      if (filterState.length !== 'tumu') {
        if (card.dataset.length !== filterState.length) show = false;
      }

      if (show) {
        card.classList.remove('hidden');
        // Kademeli yeniden gösterim animasyonu
        card.classList.remove('re-reveal');
        void card.offsetWidth; // reflow tetikle
        card.classList.add('re-reveal');
        card.style.animationDelay = delay * 0.06 + 's';
        visibleCount++;
        delay++;
      } else {
        card.classList.add('hidden');
        card.classList.remove('re-reveal');
      }
    });

    // Sıralama uygula
    applySorting();

    // Sayacı güncelle
    if (countNumber) countNumber.textContent = visibleCount;

    // Sonuç yok mesajı
    if (catalogEmpty) catalogEmpty.hidden = visibleCount > 0;

    // Aktif filtre tag'lerini güncelle
    if (activeFiltersEl) renderActiveTags();
  }


  /* ══════════════════════════════════════════
     5. SIRALAMA
  ══════════════════════════════════════════ */
  function applySorting() {
    var visibleCards = allCards.filter(function (c) {
      return !c.classList.contains('hidden');
    });

    visibleCards.sort(function (a, b) {
      switch (filterState.sort) {
        case 'az':
          return a.dataset.name.localeCompare(b.dataset.name, 'tr');
        case 'za':
          return b.dataset.name.localeCompare(a.dataset.name, 'tr');
        case 'yeni':
          return (b.dataset.added || '').localeCompare(a.dataset.added || '');
        default:
          return 0;
      }
    });

    // DOM sıralamasını güncelle
    if (productGrid) {
      visibleCards.forEach(function (card) {
        productGrid.appendChild(card);
      });

      // Gizli kartları da sona ekle
      allCards.filter(function (c) {
        return c.classList.contains('hidden');
      }).forEach(function (card) {
        productGrid.appendChild(card);
      });
    }
  }


  /* ══════════════════════════════════════════
     6. AKTİF FİLTRE TAG'LERİ
  ══════════════════════════════════════════ */
  function renderActiveTags() {
    activeFiltersEl.innerHTML = '';

    var tagFilters = ['category', 'stone', 'metal', 'length'];

    tagFilters.forEach(function (key) {
      if (filterState[key] !== 'tumu') {
        var label = '';
        if (key === 'category') {
          label = categoryNames[filterState[key]] || filterState[key];
        } else {
          label = filterLabels[key][filterState[key]] || filterState[key];
        }

        var tag = document.createElement('span');
        tag.className = 'filter-tag';
        tag.innerHTML = label +
          ' <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/></svg>';

        tag.addEventListener('click', function () {
          removeFilter(key);
        });

        activeFiltersEl.appendChild(tag);
      }
    });
  }

  function removeFilter(key) {
    filterState[key] = 'tumu';

    if (key === 'category') {
      // Kategori navbar'ını güncelle
      catLinks.forEach(function (l) {
        l.classList.toggle('active', l.dataset.filterCat === 'tumu');
      });
    } else {
      // Dropdown'u sıfırla
      var dropdown = document.getElementById('filter-' + key);
      if (dropdown) {
        dropdown.classList.remove('has-filter');
        var label = dropdown.querySelector('.filter-dropdown__label');
        var items = dropdown.querySelectorAll('.filter-dropdown__item');
        var originalLabels = {
          stone:  'Taş Rengi',
          metal:  'Maden Rengi',
          length: 'Zincir Uzunluğu',
          sort:   'Sırala'
        };
        if (label) label.textContent = originalLabels[key] || key;
        items.forEach(function (item) {
          item.classList.toggle('active', item.dataset.value === 'tumu');
        });
      }
    }

    applyFilters();
  }


  /* ══════════════════════════════════════════
     7. FİLTRELERİ TEMİZLE
  ══════════════════════════════════════════ */
  function clearAllFilters() {
    filterState.category = 'tumu';
    filterState.stone    = 'tumu';
    filterState.metal    = 'tumu';
    filterState.length   = 'tumu';
    filterState.sort     = 'onerilen';

    // Kategori linklerini sıfırla
    catLinks.forEach(function (l) {
      l.classList.toggle('active', l.dataset.filterCat === 'tumu');
    });

    // Dropdown'ları sıfırla
    dropdowns.forEach(function (dropdown) {
      dropdown.classList.remove('has-filter', 'open');
      var label = dropdown.querySelector('.filter-dropdown__label');
      var items = dropdown.querySelectorAll('.filter-dropdown__item');
      var trigger = dropdown.querySelector('.filter-dropdown__trigger');

      var originalLabels = {
        'filter-stone':  'Taş Rengi',
        'filter-metal':  'Maden Rengi',
        'filter-length': 'Zincir Uzunluğu',
        'filter-sort':   'Sırala'
      };
      if (label) label.textContent = originalLabels[dropdown.id] || '';
      if (trigger) trigger.setAttribute('aria-expanded', 'false');

      items.forEach(function (item) {
        item.classList.toggle('active', item.dataset.value === 'tumu' || item.dataset.value === 'onerilen');
      });
    });

    applyFilters();
  }

  if (filterClearBtn) filterClearBtn.addEventListener('click', clearAllFilters);
  if (emptyClearBtn)  emptyClearBtn.addEventListener('click', clearAllFilters);


  /* ══════════════════════════════════════════
     8. HIZLI BAKIŞ MODAL
  ══════════════════════════════════════════ */

  // Kart tıklama — Modal aç
  allCards.forEach(function (card) {
    card.addEventListener('click', function () {
      openModal(card);
    });
  });

  function openModal(card) {
    // Verileri oku
    var name     = card.dataset.name;
    var image    = card.dataset.image;
    var desc     = card.dataset.desc;
    var ayar     = card.dataset.ayar;
    var metalN   = card.dataset.metalName;
    var stoneN   = card.dataset.stoneName;
    var weight   = card.dataset.weight;
    var category = card.dataset.category;

    // Modal'ı doldur
    modalImage.src = image;
    modalImage.alt = name;
    modalName.textContent = name;
    modalDesc.textContent = desc;
    modalAyar.textContent  = ayar;
    modalMetal.textContent = metalN;
    modalStone.textContent = stoneN;
    modalWeight.textContent = weight;

    // Kategori adı
    modalCategory.textContent = categoryNames[category] || category;

    // WhatsApp linki
    var waMessage = encodeURIComponent('Merhaba, "' + name + '" ürünü hakkında fiyat bilgisi almak istiyorum.');
    modalWhatsapp.href = 'https://wa.me/905551234567?text=' + waMessage;

    // Aç
    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  // Kapatma olayları
  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', function (e) {
      if (e.target === modalOverlay) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
        closeModal();
      }
    });
  }


  /* ══════════════════════════════════════════
     9. COPYRIGHT YILI
  ══════════════════════════════════════════ */
  var copyrightEl = document.querySelector('.footer__copyright');
  if (copyrightEl) {
    copyrightEl.textContent = copyrightEl.textContent.replace(/\d{4}/, new Date().getFullYear());
  }

  /* ══════════════════════════════════════════
     10. URL PARAMETRESİ (KATEGORİ SEÇİMİ)
  ══════════════════════════════════════════ */
  var urlParams = new URLSearchParams(window.location.search);
  var categoryParam = urlParams.get('kategori');
  
  if (categoryParam) {
    var targetLink = document.querySelector('.navbar__cat-link[data-filter-cat="' + categoryParam + '"]');
    if (targetLink) {
      // Aktif sınıfı güncelle
      catLinks.forEach(function (l) { l.classList.remove('active'); });
      targetLink.classList.add('active');
      
      // Filtre durumunu güncelle
      filterState.category = categoryParam;
      
      // Filtreleri uygula
      applyFilters();
    }
  }

  /* ══════════════════════════════════════════
     11. SCROLL REVEAL ANIMASYONLARI
  ══════════════════════════════════════════ */
  const revealElements = document.querySelectorAll('.scroll-reveal, .scroll-animate');
  if (revealElements.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Add both active and visible for backward compatibility
          entry.target.classList.add('active', 'visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.1
    });

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add('active', 'visible');
    });
  }

  /* ══════════════════════════════════════════
     12. LIGHTBOX (ZİGZAG RESİMLERİ İÇİN)
  ══════════════════════════════════════════ */
  window.openLightbox = function(src) {
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    if (lightbox && lightboxImg) {
      lightboxImg.src = src;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeLightbox = function() {
    var lightbox = document.getElementById('lightbox');
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
      setTimeout(function() {
        var lightboxImg = document.getElementById('lightbox-img');
        if (lightboxImg) lightboxImg.src = '';
      }, 300);
    }
  };

  // Siyah alana tıklayınca kapatma
  var lightboxOverlay = document.getElementById('lightbox');
  if (lightboxOverlay) {
    lightboxOverlay.addEventListener('click', function(e) {
      if (e.target === lightboxOverlay) {
        window.closeLightbox();
      }
    });
  }

  /* ══════════════════════════════════════════
     13. HERO SLIDER (CAROUSEL)
  ══════════════════════════════════════════ */
  var slides = document.querySelectorAll('.hero__slide');
  var prevBtn = document.getElementById('hero-prev');
  var nextBtn = document.getElementById('hero-next');
  var track = document.getElementById('hero-track');
  
  if (slides.length > 0 && prevBtn && nextBtn && track) {
    var currentSlide = 0;
    var slideInterval;
    var resumeTimeout;

    // Aktif slaytı gösterir (Kaydırma Efekti)
    function showSlide(index) {
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
    }

    // Sonraki slayta geç
    function nextSlide() {
      currentSlide = (currentSlide + 1) % slides.length;
      showSlide(currentSlide);
    }

    // Önceki slayta geç
    function prevSlide() {
      currentSlide = (currentSlide - 1 + slides.length) % slides.length;
      showSlide(currentSlide);
    }

    // Otomatik oynatmayı başlat (3.5 saniyede bir)
    function startAutoPlay() {
      slideInterval = setInterval(nextSlide, 3500);
    }

    // Kullanıcı müdahalesi: Döngüyü durdur ve 5 sn sonra yeniden başlat
    function resetAutoPlay() {
      clearInterval(slideInterval);
      clearTimeout(resumeTimeout);
      resumeTimeout = setTimeout(startAutoPlay, 5000);
    }

    // Buton tıklamaları
    nextBtn.addEventListener('click', function() {
      nextSlide();
      resetAutoPlay();
    });

    prevBtn.addEventListener('click', function() {
      prevSlide();
      resetAutoPlay();
    });

    // Sayfa yüklendiğinde başlat
    startAutoPlay();
  }

  /* ══════════════════════════════════════════
     14. MOBİL FİLTRE PANELİ
  ══════════════════════════════════════════ */
  const mobileFilterBtn = document.getElementById('mobile-filter-btn');
  const closeFilterBtn = document.getElementById('close-filter-btn');
  const applyFilterBtn = document.getElementById('apply-filter-btn');
  const filterBarPanel = document.getElementById('filter-bar');

  if (mobileFilterBtn && filterBarPanel) {
    mobileFilterBtn.addEventListener('click', function() {
      filterBarPanel.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  }

  function closeFilterPanel() {
    if (filterBarPanel) {
      filterBarPanel.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (closeFilterBtn) {
    closeFilterBtn.addEventListener('click', closeFilterPanel);
  }

  if (applyFilterBtn) {
    applyFilterBtn.addEventListener('click', function() {
      // applyFilters() her seçenekte çalışıyor ama yine de paneli kapat
      closeFilterPanel();
    });
  }

  // 10. Sayfa Yenilendiğinde En Üste Atma (Scroll Restoration)
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  // 15. İlk Açılış - Varsayılan Filtre ve Kategori Durumu
  if (typeof URLSearchParams !== 'undefined') {
    var urlParams = new URLSearchParams(window.location.search);
    var urlCat = urlParams.get('kategori') || urlParams.get('cat');
    if (urlCat && categoryNames[urlCat]) {
      filterState.category = urlCat;
    } else {
      filterState.category = 'tumu';
    }
  }

  // Tümü (veya url'deki) linkini aktif yap
  catLinks.forEach(function (l) {
    l.classList.toggle('active', l.dataset.filterCat === filterState.category);
  });

  // Sayfa yüklendiğinde filtreyi tetikle ki tüm ürünler 'Tümü' durumunda listelensin
  if (typeof applyFilters === 'function' && allCards.length > 0) {
    applyFilters();
  }

})();
