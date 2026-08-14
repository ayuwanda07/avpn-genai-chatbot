/**
 * Travel Buddy Landing Page JavaScript
 * Handles Navigation, Filtering, FAQ Accordion, and Real-Time AI Buddy Chatbot Integration
 */

document.addEventListener('DOMContentLoaded', () => {
  // Determine backend API Base URL
  // If running from port 3000, use relative '/api/chat'. If on LiveServer/file:, fallback to http://localhost:3000/api/chat
  const API_BASE_URL = (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '3000'))
    ? 'http://localhost:3000'
    : '';

  // ==========================================
  // 1. STICKY NAVBAR & MOBILE MENU TOGGLE
  // ==========================================
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active link highlighting on scroll
    let current = '';
    const sections = document.querySelectorAll('section[id]');
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const isOpen = navMenu.classList.contains('open');
      mobileToggle.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        if (mobileToggle) {
          mobileToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
        }
      });
    });
  }

  // ==========================================
  // 2. DESTINATIONS (PLACES) FILTER TABS
  // ==========================================
  const tabBtns = document.querySelectorAll('.tab-btn');
  const placeCards = document.querySelectorAll('.place-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      placeCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.4s ease';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // ==========================================
  // 3. FAQ ACCORDION
  // ==========================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(otherItem => otherItem.classList.remove('active'));
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // ==========================================
  // 4. REAL-TIME AI CHATBOT (BUDDY AI)
  // ==========================================
  const chatLauncher = document.getElementById('chat-launcher');
  const chatModal = document.getElementById('chat-modal');
  const chatCloseBtn = document.getElementById('chat-close');
  const chatForm = document.getElementById('buddy-chat-form');
  const chatInput = document.getElementById('buddy-chat-input');
  const chatMessages = document.getElementById('chat-messages');
  const navChatBtn = document.getElementById('nav-chat-btn');
  const heroChatBtn = document.getElementById('hero-chat-btn');

  // Persistent conversation memory to maintain multi-turn context
  const conversationHistory = [];

  function openChat(initialPrompt = '') {
    chatModal.classList.add('open');
    if (initialPrompt && chatInput) {
      chatInput.value = initialPrompt;
      handleSendMessage(initialPrompt);
    } else {
      setTimeout(() => chatInput && chatInput.focus(), 300);
    }
  }

  function closeChat() {
    chatModal.classList.remove('open');
  }

  if (chatLauncher) chatLauncher.addEventListener('click', () => openChat());
  if (chatCloseBtn) chatCloseBtn.addEventListener('click', closeChat);
  if (navChatBtn) navChatBtn.addEventListener('click', (e) => { e.preventDefault(); openChat(); });
  if (heroChatBtn) heroChatBtn.addEventListener('click', (e) => { e.preventDefault(); openChat(); });

  // Quick Plan Search Form from Hero Section
  const quickSearchForm = document.getElementById('quick-search-form');
  if (quickSearchForm) {
    quickSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const destination = document.getElementById('search-destination').value;
      const tripType = document.getElementById('search-type').value;
      const prompt = `Hai Buddy! Saya ingin merencanakan trip tipe "${tripType}" ke "${destination}". Tolong buatkan rekomendasi itinerary dan kuliner lokal yang wajib dicoba ya! 🌴`;
      openChat(prompt);
    });
  }

  // Handle "Ask Buddy" buttons on Destination cards
  const bookButtons = document.querySelectorAll('.btn-book-sm');
  bookButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const placeName = btn.getAttribute('data-place') || 'destinasi ini';
      const prompt = `Hai Buddy! Ceritakan tentang liburan ke ${placeName}, apa saja tempat terbaik dan kuliner khasnya? ✈️`;
      openChat(prompt);
    });
  });

  // Handle suggestion chips inside chat
  function attachChipListeners() {
    const chips = document.querySelectorAll('.chat-chip');
    chips.forEach(chip => {
      chip.onclick = () => {
        const prompt = chip.getAttribute('data-prompt') || chip.textContent;
        openChat(prompt);
      };
    });
  }
  attachChipListeners();

  // Helper to format bot markdown text into HTML
  function formatBotText(rawText) {
    if (!rawText) return '';
    return rawText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" style="color: #0284c7; text-decoration: underline; font-weight: 600;">$1</a>')
      .replace(/\n/g, '<br/>');
  }

  // Append a message element to the chat box
  function appendChatMessage(role, text) {
    const msg = document.createElement('div');
    msg.classList.add('chat-msg', role === 'user' ? 'user' : 'bot');
    
    if (role === 'user') {
      msg.textContent = text;
    } else {
      msg.innerHTML = formatBotText(text);
    }

    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msg;
  }

  // Core message send handler
  async function handleSendMessage(userText) {
    if (!userText || !userText.trim()) return;
    const text = userText.trim();

    // 1. Add user message to UI & history
    conversationHistory.push({ role: 'user', text });
    appendChatMessage('user', text);

    if (chatInput) {
      chatInput.value = '';
      chatInput.disabled = true;
    }
    const submitBtn = chatForm ? chatForm.querySelector('button[type="submit"]') : null;
    if (submitBtn) submitBtn.disabled = true;

    // 2. Add animated loading state
    const loadingMsg = appendChatMessage('bot', 'Buddy sedang merespons... 🌴');
    loadingMsg.classList.add('loading');

    try {
      // 3. Make real fetch request to backend /api/chat
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ conversation: conversationHistory }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server error (${response.status})`);
      }

      const data = await response.json();
      const botReply = data.result || 'Maaf, Buddy tidak dapat memproses jawaban saat ini.';

      // 4. Remove loading & append actual response
      loadingMsg.remove();
      appendChatMessage('bot', botReply);

      // 5. Save bot reply to history for subsequent turns
      conversationHistory.push({ role: 'model', text: botReply });

    } catch (err) {
      console.error('AI Chat Error:', err);
      loadingMsg.remove();
      appendChatMessage('bot', `⚠️ Maaf, ada kendala koneksi ke server: ${err.message}. Pastikan server aktif di http://localhost:3000.`);
    } finally {
      if (chatInput) {
        chatInput.disabled = false;
        chatInput.focus();
      }
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  // Form submit event listener
  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput.value;
      handleSendMessage(text);
    });
  }

  // ==========================================
  // 5. QUICK NEWSLETTER & CONTACT FORM
  // ==========================================
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('🎉 Terima kasih telah berlangganan info promo dan rekomendasi Travel Buddy!');
      newsletterForm.reset();
    });
  }

  const contactForm = document.getElementById('contact-quick-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('✈️ Pesan kamu telah diterima! Tim Travel Buddy Jakarta akan menghubungi kamu via WhatsApp / Telepon.');
      contactForm.reset();
    });
  }
});
