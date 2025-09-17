// RTRWH & AR Wells Monitor App JavaScript

// Wait for DOM to be fully loaded
(function() {
  'use strict';

  // App state
  const appState = {
    currentNav: 'home',
    stats: {
      litresSaved: '0420',
      unit: 'Litres'
    }
  };

  // Action handlers
  const actionHandlers = {
    rtrwh: () => {
      
    },
    
    'ar-well': () => {
    },
    
    chatbot: () => {
      showModal('Chat Support', 'Connect with our AI assistant for instant help with water management, system setup, and monitoring. Chat feature launching soon!');
    },
    
    explore: () => {
      showModal('Explore Wells', 'Discover RTRWH and AR wells in your area. View performance data, learn from success stories, and connect with the community. Feature coming soon!');
    },
    
    'whats-new': () => {
      showModal('What\'s New', 'Stay updated with the latest features:\n\n• New monitoring dashboard\n• Enhanced water savings tracking\n• Community sharing features\n• AI-powered recommendations\n\nMore updates coming soon!');
    }
  };

  // Navigation handlers
  const navigationHandlers = {
    home: () => {
      showToast('You are on the Home page');
    },
    
    schedule: () => {
      showModal('Schedule', 'View and manage your water system maintenance schedule, monitoring appointments, and important reminders. You have 3 upcoming appointments.');
    },
    
    profile: () => {
      showModal('Profile', 'Manage your account, view your water savings history, and customize your monitoring preferences. Profile section coming soon!');
    },
    
    settings: () => {
      showModal('Settings', 'Configure your app preferences, notification settings, system parameters, and account settings. Settings page coming soon!');
    }
  };

  // Modal functions
  function showModal(title, message) {
    console.log('Showing modal:', title);
    
    const modal = document.getElementById('actionModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    
    if (modal && modalTitle && modalMessage) {
      modalTitle.textContent = title;
      modalMessage.textContent = message;
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      
      // Focus the confirm button
      const modalConfirm = document.getElementById('modalConfirm');
      if (modalConfirm) {
        setTimeout(() => modalConfirm.focus(), 100);
      }
    } else {
      console.error('Modal elements not found');
      alert(title + '\n\n' + message); // Fallback
    }
  }

  function hideModal() {
    console.log('Hiding modal');
    
    const modal = document.getElementById('actionModal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  // Handle navigation clicks
  function handleNavigation(event) {
    event.preventDefault();
    event.stopPropagation();
    
    console.log('Navigation clicked');
    const navItem = event.currentTarget;
    const navType = navItem.getAttribute('data-nav');
    
    console.log('Navigation type:', navType);
    
    if (navType === appState.currentNav) {
      if (navigationHandlers[navType]) {
        navigationHandlers[navType]();
      }
      return;
    }

    // Update active state
    const bottomNavItems = document.querySelectorAll('.bottom-nav__item');
    bottomNavItems.forEach(item => {
      item.classList.remove('bottom-nav__item--active');
    });
    navItem.classList.add('bottom-nav__item--active');
    
    // Update app state
    appState.currentNav = navType;
    
    // Handle navigation action
    if (navigationHandlers[navType]) {
      navigationHandlers[navType]();
    }
    
    // Add haptic feedback (if supported)
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  }

  // Handle action card clicks
  function handleActionCard(event) {
    event.preventDefault();
    event.stopPropagation();
    
    console.log('Action card clicked');
    const card = event.currentTarget;
    const action = card.getAttribute('data-action');
    console.log('Action:', action);
    handleAction(action);
  }

  // Handle generic actions
  function handleAction(action) {
    console.log('Handling action:', action);
    
    if (actionHandlers[action]) {
      actionHandlers[action]();
    } else {
      console.warn('No handler found for action:', action);
      showModal('Coming Soon', 'This feature is currently under development and will be available soon!');
    }
    
    // Add haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(100);
    }
  }

  // Handle search input
  function handleSearch(event) {
    const query = event.target.value.trim();
    
    if (query.length > 2) {
      clearTimeout(window.searchTimeout);
      window.searchTimeout = setTimeout(() => {
        performSearch(query);
      }, 300);
    }
  }

  // Perform search
  function performSearch(query) {
    console.log(`Searching for: ${query}`);
    showToast(`Searching for "${query}"...`);
  }

  // Update statistics display
  function updateStats() {
    const statsNumber = document.querySelector('.stats-card__number');
    const statsLabel = document.querySelector('.stats-card__label');
    
    if (statsNumber && statsLabel) {
      statsNumber.textContent = appState.stats.litresSaved;
      statsLabel.textContent = `${appState.stats.unit} saved`;
    }
  }

  // Show toast notifications
  function showToast(message, duration = 3000) {
    console.log('Showing toast:', message);
    
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
      existingToast.remove();
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    
    // Add toast styles if not already added
    if (!document.querySelector('#toast-styles')) {
      const style = document.createElement('style');
      style.id = 'toast-styles';
      style.textContent = `
        .toast {
          position: fixed;
          bottom: 100px;
          left: 50%;
          transform: translateX(-50%);
          background-color: rgba(31, 33, 33, 0.95);
          color: #f5f5f5;
          padding: 12px 16px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          z-index: 1001;
          opacity: 0;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          pointer-events: none;
          max-width: 280px;
          text-align: center;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }
        
        .toast.show {
          opacity: 1;
          transform: translateX(-50%) translateY(-10px);
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    // Show toast with animation
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });
    
    // Hide toast after duration
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 250);
    }, duration);
  }
  //Number updating function
  function startUpdatingNumber(elementId, startValue, increment = 1) {
        const element = document.getElementById(elementId);
        let currentValue = startValue;
        element.textContent = currentValue;
        setInterval(() => {
          currentValue += increment;
          element.textContent = currentValue;
        }, 1000);
      }
      window.onload = function() {
        startUpdatingNumber('updating-number', 420, 1);
    };

  // Event listeners setup
  function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Bottom navigation - use event delegation
    const bottomNav = document.querySelector('.bottom-nav');
    if (bottomNav) {
      bottomNav.addEventListener('click', function(event) {
        const navItem = event.target.closest('.bottom-nav__item');
        if (navItem) {
          handleNavigation(event);
        }
      });
      console.log('Bottom navigation listeners added');
    }

    // Action cards
    document.querySelectorAll('.action-card').forEach(card => {
      card.addEventListener('click', handleActionCard);
      card.style.cursor = 'pointer';
      console.log('Added listener to action card:', card.getAttribute('data-action'));
    });

    // Chatbot card
    const chatbotCard = document.querySelector('.chatbot-card');
    if (chatbotCard) {
      chatbotCard.addEventListener('click', function(event) {
        event.preventDefault();
        console.log('Chatbot card clicked');
        handleAction('chatbot');
      });
      chatbotCard.style.cursor = 'pointer';
      console.log('Chatbot card listener added');
    }

    // Explore button
    const exploreBtn = document.querySelector('.explore-btn');
    if (exploreBtn) {
      exploreBtn.addEventListener('click', function(event) {
        event.preventDefault();
        console.log('Explore button clicked');
        handleAction('explore');
      });
      console.log('Explore button listener added');
    }

    // What's New button
    const whatsNewBtn = document.querySelector('.whats-new__btn');
    if (whatsNewBtn) {
      whatsNewBtn.addEventListener('click', function(event) {
        event.preventDefault();
        console.log('What\'s New button clicked');
        handleAction('whats-new');
      });
      console.log('What\'s New button listener added');
    }

    // Search input
    const searchInput = document.querySelector('.search-bar__input');
    if (searchInput) {
      searchInput.addEventListener('input', handleSearch);
    }

    // Modal close events
    const closeModalBtn = document.getElementById('closeModal');
    const modalConfirm = document.getElementById('modalConfirm');
    const modalBackdrop = document.querySelector('.modal__backdrop');
    
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', hideModal);
    }
    
    if (modalConfirm) {
      modalConfirm.addEventListener('click', hideModal);
    }
    
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', hideModal);
    }

    // Keyboard events
    document.addEventListener('keydown', function(event) {
      // Close modal with Escape key
      const modal = document.getElementById('actionModal');
      if (event.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        hideModal();
      }
    });
    
    console.log('All event listeners setup complete');
  }

  // Initialize app
  function initializeApp() {
    console.log('Initializing RTRWH & AR Wells Monitor App...');
    setupEventListeners();
    updateStats();
    
    // Show welcome message
    setTimeout(() => {
      showToast('Welcome to Water Monitor!', 2000);
    }, 1000);
    
    console.log('App initialized successfully');
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
  } else {
    initializeApp();
  }

  // Export for testing
  window.WaterMonitorApp = {
    appState,
    handleAction,
    showModal,
    hideModal,
    showToast
  };

})();