// IIFE to encapsulate code and prevent global namespace pollution
(function() {
    'use strict';
    
    // App configuration
    const config = {
        languages: {
            Hindi: {
                greeting: {
                    morning: 'सुप्रभात, किसान मित्र में आपका स्वागत है!',
                    afternoon: 'नमस्कार, किसान मित्र में आपका स्वागत है!',
                    evening: 'शुभ संध्या, किसान मित्र में आपका स्वागत है!'
                },
                chatbot: {
                    greeting: 'नमस्ते! आप कैसे हैं?',
                    crop: 'फसल चक्र बनाए रखना महत्वपूर्ण है। अपने क्षेत्र के लिए उपयुक्त फसलों के बारे में जानकारी के लिए स्थानीय कृषि विभाग से परामर्श करें।',
                    pest: 'जैविक कीट नियंत्रण के लिए, नीम का तेल, लहसुन स्प्रे या लैडीबग जैसे लाभकारी कीड़े का उपयोग करें।',
                    fertilizer: 'जैविक खाद विकल्प जैसे वर्मीकम्पोस्ट, गोबर की खाद, या हरी खाद पर विचार करें।',
                    default: 'इस विषय पर अधिक जानकारी के लिए हमारे फोरम पर जाएँ या विशेष प्रश्न पूछें।',
                    voiceUnsupported: 'आपके ब्राउज़र में वॉइस रिकग्निशन समर्थित नहीं है।',
                    listening: 'सुन रहा हूँ...'
                },
                forum: {
                    emptyReply: 'उत्तर खाली नहीं हो सकता!',
                    replyError: 'उत्तर भेजने में विफल।',
                    missingId: 'त्रुटि: पोस्ट आईडी गायब है।'
                }
            },
            English: {
                greeting: {
                    morning: 'Good Morning, Welcome to Kissan Mitr!',
                    afternoon: 'Good Afternoon, Welcome to Kissan Mitr!',
                    evening: 'Good Evening, Welcome to Kissan Mitr!'
                },
                chatbot: {
                    greeting: 'Hello! How can I help you today?',
                    crop: 'Maintaining a crop rotation is important. Consult with your local agriculture department for information about suitable crops for your region.',
                    pest: 'For organic pest control, consider using neem oil, garlic spray, or beneficial insects like ladybugs.',
                    fertilizer: 'Consider organic fertilizer options such as vermicompost, cow dung manure, or green manure.',
                    default: 'For more information on this topic, please visit our forum section or ask a specific question.',
                    voiceUnsupported: 'Voice recognition not supported in your browser.',
                    listening: 'Listening...'
                },
                forum: {
                    emptyReply: 'Reply cannot be empty!',
                    replyError: 'Failed to submit reply.',
                    missingId: 'Error: Post ID is missing.'
                }
            }
        }
    };
    
    // Cache common DOM elements
    const elements = {};
    
    /**
     * Helper function to safely get DOM elements
     * @param {string} id - The element ID
     * @returns {HTMLElement} The DOM element
     */
    function getElement(id) {
        if (!elements[id]) {
            const element = document.getElementById(id);
            if (!element) {
                console.error(`Element with id "${id}" not found`);
                return null;
            }
            elements[id] = element;
        }
        return elements[id];
    }
    
    /**
     * Sets time-based greeting based on current time
     */
    function setGreeting() {
        const hour = new Date().getHours();
        const greetingElement = getElement('greeting');
        if (!greetingElement) return;
        
        const currentLanguage = window.appState?.currentLanguage || 'English';
        const greetings = config.languages[currentLanguage].greeting;
        
        if (hour < 12) {
            greetingElement.textContent = greetings.morning;
        } else if (hour < 17) {
            greetingElement.textContent = greetings.afternoon;
        } else {
            greetingElement.textContent = greetings.evening;
        }
    }
    
    /**
     * Sets up tab switching functionality
     */
    function setupTabs() {
        const forumTab = getElement('forum-tab');
        const ecommerceTab = getElement('ecommerce-tab');
        const forumContent = getElement('forum-content');
        const ecommerceContent = getElement('ecommerce-content');
        
        if (!forumTab || !ecommerceTab || !forumContent || !ecommerceContent) return;
        
        const switchTab = (activeTab, inactiveTab, activeContent, inactiveContent) => {
            activeTab.classList.add('active');
            inactiveTab.classList.remove('active');
            activeContent.classList.add('active');
            inactiveContent.classList.remove('active');
            
            // Save tab state to session storage
            sessionStorage.setItem('activeTab', activeTab.id);
        };
        
        forumTab.addEventListener('click', () => {
            switchTab(forumTab, ecommerceTab, forumContent, ecommerceContent);
        });
        
        ecommerceTab.addEventListener('click', () => {
            switchTab(ecommerceTab, forumTab, ecommerceContent, forumContent);
        });
        
        // Restore tab state if available
        const savedTab = sessionStorage.getItem('activeTab');
        if (savedTab === 'ecommerce-tab') {
            switchTab(ecommerceTab, forumTab, ecommerceContent, forumContent);
        }
    }
    
    /**
     * Sets up chatbot functionality
     */
    function setupChatbot() {
        // Initialize app state
        window.appState = {
            currentLanguage: 'Hindi', // Default language
            recognition: null,
            chatbotVisible: true
        };
        
        const userInput = getElement('user-input');
        const sendButton = getElement('send-button');
        const voiceButton = getElement('voice-button');
        const chatbotMessages = getElement('chatbot-messages');
        const chatbotBody = document.querySelector('.chatbot-body');
        const minimizeButton = document.querySelector('.minimize-button');
        const languageToggle = getElement('language-toggle');
        
        if (!userInput || !sendButton || !voiceButton || 
            !chatbotMessages || !chatbotBody || !minimizeButton || !languageToggle) {
            console.error('One or more chatbot elements not found');
            return;
        }
        
        // Initialize speech recognition if available
        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
            appState.recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
            appState.recognition.continuous = false;
            
            appState.recognition.onstart = function() {
                const lang = config.languages[appState.currentLanguage].chatbot;
                userInput.placeholder = lang.listening;
            };
            
            appState.recognition.onend = function() {
                userInput.placeholder = "";
            };
            
            appState.recognition.onresult = function(event) {
                const transcript = event.results[0][0].transcript;
                userInput.value = transcript;
            };
            
            appState.recognition.onerror = function(event) {
                console.error('Speech recognition error:', event.error);
                userInput.placeholder = "";
            };
        }
        
        // Minimize/maximize chatbot
        minimizeButton.addEventListener('click', function() {
            chatbotBody.classList.toggle('hidden');
            minimizeButton.textContent = chatbotBody.classList.contains('hidden') ? '+' : '−';
            appState.chatbotVisible = !chatbotBody.classList.contains('hidden');
            
            // Save chatbot state
            localStorage.setItem('chatbotVisible', appState.chatbotVisible);
        });
        
        // Toggle language
        languageToggle.addEventListener('click', function() {
            appState.currentLanguage = appState.currentLanguage === 'Hindi' ? 'English' : 'Hindi';
            languageToggle.textContent = appState.currentLanguage;
            
            // Update recognition language
            if (appState.recognition) {
                appState.recognition.lang = appState.currentLanguage === 'Hindi' ? 'hi-IN' : 'en-US';
            }
            
            // Save language preference
            localStorage.setItem('preferredLanguage', appState.currentLanguage);
            
            // Update greeting
            setGreeting();
        });
        
        // Voice recognition
        voiceButton.addEventListener('click', function() {
            if (appState.recognition) {
                appState.recognition.start();
            } else {
                const lang = config.languages[appState.currentLanguage].chatbot;
                addBotMessage(lang.voiceUnsupported);
            }
        });
        
        // Send message function
        function sendMessage() {
            const message = userInput.value.trim();
            if (message) {
                addUserMessage(message);
                respondToMessage(message);
                userInput.value = '';
            }
        }
        
        // Event listeners for sending messages
        sendButton.addEventListener('click', sendMessage);
        userInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault(); // Prevent form submission
                sendMessage();
            }
        });
        
        // Add user message to chat
        function addUserMessage(message) {
            const messageElement = document.createElement('div');
            messageElement.classList.add('message', 'user-message');
            
            // Sanitize message to prevent XSS
            const sanitizedMessage = DOMPurify?.sanitize ? 
                DOMPurify.sanitize(message) : 
                message.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                
            messageElement.textContent = sanitizedMessage;
            chatbotMessages.appendChild(messageElement);
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
        }
        
        // Add bot message to chat
        function addBotMessage(message) {
            const messageElement = document.createElement('div');
            messageElement.classList.add('message', 'bot-message');
            messageElement.textContent = message;
            chatbotMessages.appendChild(messageElement);
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
        }
        
        // Respond to user message
        function respondToMessage(message) {
            message = message.toLowerCase();
            
            // Debounce to prevent multiple rapid responses
            clearTimeout(window.responseTimeout);
            
            window.responseTimeout = setTimeout(() => {
                const lang = config.languages[appState.currentLanguage].chatbot;
                let response;
                
                if (message.includes('नमस्ते') || message.includes('hello') || message.includes('hi')) {
                    response = lang.greeting;
                } else if (message.includes('फसल') || message.includes('crop')) {
                    response = lang.crop;
                } else if (message.includes('कीट') || message.includes('pest')) {
                    response = lang.pest;
                } else if (message.includes('खाद') || message.includes('fertilizer')) {
                    response = lang.fertilizer;
                } else {
                    response = lang.default;
                }
                
                addBotMessage(response);
                
                // Send analytics event
                if (typeof gtag === 'function') {
                    gtag('event', 'chatbot_interaction', {
                        'message_type': response !== lang.default ? 'known_topic' : 'unknown_topic'
                    });
                }
            }, 1000);
        }
        
        // Restore saved preferences
        const savedLanguage = localStorage.getItem('preferredLanguage');
        if (savedLanguage && config.languages[savedLanguage]) {
            appState.currentLanguage = savedLanguage;
            languageToggle.textContent = savedLanguage;
            
            if (appState.recognition) {
                appState.recognition.lang = savedLanguage === 'Hindi' ? 'hi-IN' : 'en-US';
            }
        }
        
        const chatbotVisibleSetting = localStorage.getItem('chatbotVisible');
        if (chatbotVisibleSetting === 'false') {
            chatbotBody.classList.add('hidden');
            minimizeButton.textContent = '+';
            appState.chatbotVisible = false;
        }
    }
    
    /**
     * Sets up forum functionality
     */
    function setupForum() {
        const forumContent = getElement('forum-content');
        if (!forumContent) return;
        
        // Event delegation for forum actions
        forumContent.addEventListener('click', function(event) {
            // Handle reply button clicks
            if (event.target.classList.contains('reply-button')) {
                handleReplyButtonClick(event);
            }
        });
        
        /**
         * Handles reply button click events
         * @param {Event} event - The click event
         */
        function handleReplyButtonClick(event) {
            const postContainer = event.target.closest('.forum-post');
            
            // Check if the reply box already exists and remove it
            const existingReplyBox = postContainer.querySelector('.reply-box');
            if (existingReplyBox) {
                removeReplyUI(postContainer);
                return;
            }
            
            // Create reply UI
            createReplyUI(postContainer);
        }
        
        /**
         * Creates reply UI elements
         * @param {HTMLElement} postContainer - The container element
         */
        function createReplyUI(postContainer) {
            // Create reply box
            const replyBox = document.createElement('textarea');
            replyBox.placeholder = 'Type your reply here...';
            replyBox.classList.add('reply-box');
            replyBox.style.width = '100%';
            replyBox.style.marginTop = '10px';
            
            // Create submit button
            const submitButton = document.createElement('button');
            submitButton.textContent = 'Submit Reply';
            submitButton.classList.add('tab-button', 'submit-reply');
            submitButton.style.marginTop = '10px';
            
            // Append elements
            postContainer.appendChild(replyBox);
            postContainer.appendChild(submitButton);
            
            // Focus on reply box
            replyBox.focus();
            
            // Add event listener for reply submission
            submitButton.addEventListener('click', function() {
                submitReply(postContainer, replyBox.value.trim());
            });
            
            // Add keyboard shortcut (Ctrl+Enter)
            replyBox.addEventListener('keydown', function(e) {
                if (e.ctrlKey && e.key === 'Enter') {
                    submitReply(postContainer, replyBox.value.trim());
                }
            });
        }
        
        /**
         * Removes reply UI elements
         * @param {HTMLElement} postContainer - The container element
         */
        function removeReplyUI(postContainer) {
            postContainer.querySelector('.reply-box')?.remove();
            postContainer.querySelector('.submit-reply')?.remove();
        }
        
        /**
         * Submits a reply to the backend
         * @param {HTMLElement} postContainer - The container element
         * @param {string} reply - The reply text
         */
        function submitReply(postContainer, reply) {
            const currentLanguage = window.appState?.currentLanguage || 'English';
            const lang = config.languages[currentLanguage].forum;
            
            if (!reply) {
                showNotification(lang.emptyReply, 'error');
                return;
            }
            
            const postId = postContainer.getAttribute('data-post-id');
            if (!postId) {
                showNotification(lang.missingId, 'error');
                return;
            }
            
            // Show loading indicator
            const loadingIndicator = createLoadingIndicator();
            postContainer.appendChild(loadingIndicator);
            
            // Get user info (could be from a login system)
            const username = getUserInfo().username || 'User123';
            
            // Send reply to backend using fetch API
            fetch('add_reply.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `post_id=${encodeURIComponent(postId)}&reply=${encodeURIComponent(reply)}&replied_by=${encodeURIComponent(username)}`
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Server responded with ${response.status}`);
                }
                return response.text();
            })
            .then(data => {
                // Remove loading indicator
                loadingIndicator.remove();
                
                // Remove reply UI
                removeReplyUI(postContainer);
                
                // Show success message
                showNotification(data, 'success');
                
                // Display the reply in the UI
                displayReply(postContainer, reply, username);
                
                // Send analytics event
                if (typeof gtag === 'function') {
                    gtag('event', 'forum_reply', {
                        'post_id': postId
                    });
                }
            })
            .catch(error => {
                console.error('Error:', error);
                loadingIndicator.remove();
                showNotification(lang.replyError, 'error');
            });
        }
        
        /**
         * Creates a loading indicator
         * @returns {HTMLElement} The loading indicator element
         */
        function createLoadingIndicator() {
            const indicator = document.createElement('div');
            indicator.classList.add('loading-indicator');
            indicator.textContent = 'Submitting...';
            indicator.style.color = '#666';
            indicator.style.marginTop = '10px';
            indicator.style.fontStyle = 'italic';
            return indicator;
        }
        
        /**
         * Displays a notification to the user
         * @param {string} message - The notification message
         * @param {string} type - The notification type (success/error)
         */
        function showNotification(message, type = 'info') {
            // Create notification element
            const notification = document.createElement('div');
            notification.textContent = message;
            notification.style.position = 'fixed';
            notification.style.bottom = '20px';
            notification.style.right = '20px';
            notification.style.padding = '10px 15px';
            notification.style.borderRadius = '5px';
            notification.style.zIndex = '1000';
            notification.style.maxWidth = '300px';
            
            // Set styles based on type
            if (type === 'success') {
                notification.style.backgroundColor = '#4caf50';
                notification.style.color = 'white';
            } else if (type === 'error') {
                notification.style.backgroundColor = '#f44336';
                notification.style.color = 'white';
            } else {
                notification.style.backgroundColor = '#2196f3';
                notification.style.color = 'white';
            }
            
            // Add to document
            document.body.appendChild(notification);
            
            // Remove after delay
            setTimeout(() => {
                notification.style.opacity = '0';
                notification.style.transition = 'opacity 0.5s';
                setTimeout(() => {
                    notification.remove();
                }, 500);
            }, 3000);
        }
        
        /**
         * Displays a reply in the UI
         * @param {HTMLElement} postContainer - The container element
         * @param {string} reply - The reply text
         * @param {string} username - The username
         */
        function displayReply(postContainer, reply, username) {
            const replyElement = document.createElement('div');
            replyElement.classList.add('post-reply');
            
            const replyHeader = document.createElement('p');
            replyHeader.classList.add('reply-header');
            replyHeader.textContent = `${username} replied:`;
            replyHeader.style.fontWeight = 'bold';
            replyHeader.style.marginBottom = '5px';
            
            const replyContent = document.createElement('p');
            replyContent.classList.add('reply-content');
            
            // Sanitize content to prevent XSS
            const sanitizedReply = DOMPurify?.sanitize ? 
                DOMPurify.sanitize(reply) : 
                reply.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                
            replyContent.textContent = sanitizedReply;
            
            const timestamp = document.createElement('small');
            timestamp.textContent = new Date().toLocaleString();
            timestamp.style.color = '#666';
            timestamp.style.display = 'block';
            timestamp.style.marginTop = '5px';
            
            // Assemble reply
            replyElement.appendChild(replyHeader);
            replyElement.appendChild(replyContent);
            replyElement.appendChild(timestamp);
            
            // Style the reply element
            replyElement.style.backgroundColor = '#f8f8f8';
            replyElement.style.padding = '10px';
            replyElement.style.borderRadius = '5px';
            replyElement.style.marginTop = '15px';
            replyElement.style.borderLeft = '3px solid #2e7d32';
            
            // Add to post container
            postContainer.appendChild(replyElement);
        }
        
        /**
         * Gets user information (placeholder for auth system)
         * @returns {Object} User information
         */
        function getUserInfo() {
            // In a real app, this would come from authentication
            return {
                username: localStorage.getItem('username') || 'User123',
                userId: localStorage.getItem('userId') || '1'
            };
        }
    }
    
    /**
     * Sets up e-commerce functionality
     */
    function setupEcommerce() {
        // Initialize shopping cart
        window.shoppingCart = window.shoppingCart || {
            items: JSON.parse(localStorage.getItem('cartItems')) || [],
            addItem: function(id, name, price, quantity = 1) {
                const existingItem = this.items.find(item => item.id === id);
                
                if (existingItem) {
                    existingItem.quantity += quantity;
                } else {
                    this.items.push({ id, name, price, quantity });
                }
                
                this.saveCart();
                this.updateCartUI();
                
                return true;
            },
            removeItem: function(id) {
                const index = this.items.findIndex(item => item.id === id);
                if (index !== -1) {
                    this.items.splice(index, 1);
                    this.saveCart();
                    this.updateCartUI();
                    return true;
                }
                return false;
            },
            updateQuantity: function(id, quantity) {
                const item = this.items.find(item => item.id === id);
                if (item) {
                    item.quantity = parseInt(quantity);
                    if (item.quantity <= 0) {
                        return this.removeItem(id);
                    }
                    this.saveCart();
                    this.updateCartUI();
                    return true;
                }
                return false;
            },
            getTotal: function() {
                return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
            },
            getItemCount: function() {
                return this.items.reduce((count, item) => count + item.quantity, 0);
            },
            clearCart: function() {
                this.items = [];
                this.saveCart();
                this.updateCartUI();
            },
            saveCart: function() {
                localStorage.setItem('cartItems', JSON.stringify(this.items));
            },
            updateCartUI: function() {
                // Update cart count badge
                const cartBadge = document.querySelector('.cart-badge');
                if (cartBadge) {
                    const count = this.getItemCount();
                    cartBadge.textContent = count;
                    cartBadge.style.display = count > 0 ? 'block' : 'none';
                }
                
                // Update mini-cart if it exists
                updateMiniCart();
            }
        };
        
        // Add click effects to buy buttons
        const buyButtons = document.querySelectorAll('.buy-button');
        
        buyButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                
                const productCard = button.closest('.product-card');
                if (!productCard) return;
                
                const productId = productCard.getAttribute('data-product-id');
                const productName = productCard.querySelector('.product-name')?.textContent || 'Product';
                const productPrice = parseFloat(productCard.querySelector('.product-price')?.getAttribute('data-price') || '0');
                
                // Add to cart
                if (window.shoppingCart.addItem(productId, productName, productPrice)) {
                    // Visual feedback
                    button.textContent = 'Added!';
                    button.disabled = true;
                    
                    // Reset button after delay
                    setTimeout(() => {
                        button.textContent = 'Add to Cart';
                        button.disabled = false;
                    }, 2000);
                    
                    // Animation effect
                    const img = productCard.querySelector('img');
                    if (img) {
                        animateAddToCart(img, e);
                    }
                    
                    // Send analytics event
                    if (typeof gtag === 'function') {
                        gtag('event', 'add_to_cart', {
                            'items': [{
                                'id': productId,
                                'name': productName,
                                'price': productPrice,
                                'quantity': 1
                            }]
                        });
                    }
                }
            });
        });
        
        /**
         * Creates and updates mini-cart UI
         */
        function updateMiniCart() {
            const miniCart = document.querySelector('.mini-cart');
            if (!miniCart) return;
            
            // Clear existing content
            miniCart.innerHTML = '';
            
            if (window.shoppingCart.items.length === 0) {
                const emptyMessage = document.createElement('p');
                emptyMessage.textContent = 'Your cart is empty';
                emptyMessage.style.padding = '15px';
                emptyMessage.style.textAlign = 'center';
                miniCart.appendChild(emptyMessage);
                return;
            }
            
            // Create cart items list
            const itemsList = document.createElement('ul');
            itemsList.classList.add('cart-items');
            
            // Add each item
            window.shoppingCart.items.forEach(item => {
                const listItem = document.createElement('li');
                listItem.classList.add('cart-item');
                
                const itemName = document.createElement('span');
                itemName.textContent = item.name;
                
                const itemQuantity = document.createElement('span');
                itemQuantity.textContent = `${item.quantity} × ₹${item.price.toFixed(2)}`;
                
                const removeButton = document.createElement('button');
                removeButton.textContent = '×';
                removeButton.classList.add('remove-item');
                removeButton.addEventListener('click', () => {
                    window.shoppingCart.removeItem(item.id);
                });
                
                listItem.appendChild(itemName);
                listItem.appendChild(itemQuantity);
                listItem.appendChild(removeButton);
                itemsList.appendChild(listItem);
            });
            
            // Add total
            const totalRow = document.createElement('div');
            totalRow.classList.add('cart-total');
            totalRow.textContent = `Total: ₹${window.shoppingCart.getTotal().toFixed(2)}`;
            
            // Add checkout button
            const checkoutButton = document.createElement('button');
            checkoutButton.textContent = 'Checkout';
            checkoutButton.classList.add('checkout-button');
            checkoutButton.addEventListener('click', () => {
                window.location.href = '/checkout.html';
            });
            
            // Assemble mini-cart
            miniCart.appendChild(itemsList);
            miniCart.appendChild(totalRow);
            miniCart.appendChild(checkoutButton);
        }
        
        /**
         * Animates adding product to cart
         * @param {HTMLElement} productImg - The product image element
         * @param {Event} event - The click event
         */
        function animateAddToCart(productImg, event) {
            // Create a clone of the image
            const imgClone = productImg.cloneNode(true);
            
            // Set styles
            Object.assign(imgClone.style, {
                position: 'absolute',
                top: `${productImg.getBoundingClientRect().top}px`,
                left: `${productImg.getBoundingClientRect().left}px`,
                width: `${productImg.offsetWidth}px`,
                height: `${productImg.offsetHeight}px`,
                opacity: '0.8',
                zIndex: '1000',
                transition: 'all 1s ease-in-out'
            });
            
            // Add to body
            document.body.appendChild(imgClone);
            
            // Get cart icon position
            const cartIcon = document.querySelector('.cart-icon');
            
            setTimeout(() => {
                if (cartIcon) {
                    // Animate to cart
                    Object.assign(imgClone.style, {
                        top: `${cartIcon.getBoundingClientRect().top}px`,
                        left: `${cartIcon.getBoundingClientRect().left}px`,
                        width: '20px',
                        height: '20px',
                        opacity: '0.2'
                    });
                } else {
                    // No cart icon, just fade out
                    imgClone.style.opacity = '0';
                }
                
                // Remove clone after animation
                setTimeout(() => {
                    imgClone.remove();
                }, 1000);
            }, 10);
        }
    }
    
    /**
     * Sets up weather widget functionality
     */
    function setupWeatherWidget() {
        const weatherWidget = document.querySelector('.weather-widget');
        if (!weatherWidget) return;
        
        // Try to get location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                position => {
                    fetchWeatherData(position.coords.latitude, position.coords.longitude);
                },
                error => {
                    console.error('Geolocation error:', error);
                    weatherWidget.textContent = 'Unable to get location for weather data'
                    // Use default location if geolocation fails
                    fetchWeatherData(20.5937, 78.9629); // Default to central India coordinates
                }
            );
        } else {
            weatherWidget.textContent = 'Weather data not available';
        }
        
        /**
         * Fetches weather data from API
         * @param {number} lat - Latitude
         * @param {number} lon - Longitude
         */
        function fetchWeatherData(lat, lon) {
            // Replace with your actual API key
            const apiKey = 'YOUR_WEATHER_API_KEY';
            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
            
            // Show loading state
            weatherWidget.innerHTML = '<div class="loading">Loading weather data...</div>';
            
            // Fetch weather data
            fetch(url)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Weather API error');
                    }
                    return response.json();
                })
                .then(data => {
                    displayWeatherData(data);
                })
                .catch(error => {
                    console.error('Weather fetch error:', error);
                    weatherWidget.textContent = 'Weather data unavailable';
                    
                    // Use mock data for demo purposes
                    const mockData = {
                        name: 'Delhi',
                        main: {
                            temp: 32,
                            humidity: 65
                        },
                        weather: [{ description: 'Partly Cloudy', icon: '03d' }]
                    };
                    displayWeatherData(mockData);
                });
        }
        
        /**
         * Displays weather data in widget
         * @param {Object} data - Weather data object
         */
        function displayWeatherData(data) {
            const location = data.name;
            const temp = Math.round(data.main.temp);
            const description = data.weather[0].description;
            const humidity = data.main.humidity;
            const iconCode = data.weather[0].icon;
            
            const weatherHTML = `
                <div class="weather-location">${location}</div>
                <div class="weather-main">
                    <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="${description}" class="weather-icon">
                    <div class="weather-temp">${temp}°C</div>
                </div>
                <div class="weather-description">${description}</div>
                <div class="weather-humidity">Humidity: ${humidity}%</div>
            `;
            
            weatherWidget.innerHTML = weatherHTML;
            
            // Add farming advice based on weather
            addFarmingAdvice(temp, description.toLowerCase(), humidity);
        }
        
        /**
         * Adds farming advice based on weather conditions
         * @param {number} temp - Temperature in Celsius
         * @param {string} description - Weather description
         * @param {number} humidity - Humidity percentage
         */
        function addFarmingAdvice(temp, description, humidity) {
            let advice = '';
            
            // Temperature-based advice
            if (temp > 35) {
                advice = 'High temperature alert! Ensure crops have sufficient water. Consider shade for sensitive crops.';
            } else if (temp < 10) {
                advice = 'Low temperature alert! Protect sensitive crops from frost. Delay seeding for warm-season crops.';
            }
            
            // Description-based advice
            if (description.includes('rain') || description.includes('shower')) {
                advice += ' Rainfall expected. Hold off on applying fertilizers. Check drainage systems.';
            } else if (description.includes('thunderstorm')) {
                advice += ' Thunderstorm alert! Secure farm equipment and shelter livestock.';
            } else if (description.includes('clear')) {
                advice += ' Clear weather is good for harvesting and field operations.';
            }
            
            // Humidity-based advice
            if (humidity > 80) {
                advice += ' High humidity may increase disease risk. Monitor crops for fungal infections.';
            } else if (humidity < 30) {
                advice += ' Low humidity. Increase irrigation to prevent water stress in plants.';
            }
            
            // Add advice to widget if available
            if (advice) {
                const adviceElement = document.createElement('div');
                adviceElement.classList.add('farming-advice');
                adviceElement.textContent = advice.trim();
                weatherWidget.appendChild(adviceElement);
            }
        }
    }
    
    /**
     * Sets up crop calendar functionality
     */
    function setupCropCalendar() {
        const calendarContainer = document.querySelector('.crop-calendar');
        if (!calendarContainer) return;
        
        // Get current month and year
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        // Crop data by month (simplified example)
        const cropCalendarData = {
            0: { // January
                planting: ['Wheat', 'Mustard', 'Peas'],
                harvesting: ['Rice (Rabi)', 'Potato', 'Sugarcane']
            },
            1: { // February
                planting: ['Okra', 'Cucumber', 'Watermelon'],
                harvesting: ['Wheat (early)', 'Mustard', 'Peas']
            },
            2: { // March
                planting: ['Bottle Gourd', 'Pumpkin', 'Bitter Gourd'],
                harvesting: ['Potato', 'Tomato', 'Onion']
            },
            3: { // April
                planting: ['Maize', 'Millet', 'Groundnut'],
                harvesting: ['Wheat', 'Barley', 'Gram']
            },
            4: { // May
                planting: ['Rice', 'Cotton', 'Jowar'],
                harvesting: ['Mango', 'Watermelon', 'Muskmelon']
            },
            5: { // June
                planting: ['Soybean', 'Arhar', 'Urad'],
                harvesting: ['Summer Moong', 'Vegetables', 'Fruits']
            },
            6: { // July
                planting: ['Paddy', 'Black Gram', 'Green Gram'],
                harvesting: ['Early planted vegetables']
            },
            7: { // August
                planting: ['Vegetables', 'Fodder crops'],
                harvesting: ['Early Rice', 'Jute']
            },
            8: { // September
                planting: ['Mustard', 'Gram', 'Peas'],
                harvesting: ['Groundnut', 'Bajra', 'Jowar']
            },
            9: { // October
                planting: ['Potato', 'Tomato', 'Onion'],
                harvesting: ['Rice', 'Cotton', 'Maize']
            },
            10: { // November
                planting: ['Wheat', 'Barley', 'Gram'],
                harvesting: ['Sugarcane', 'Rice (late)']
            },
            11: { // December
                planting: ['Vegetables', 'Fodder'],
                harvesting: ['Soybean', 'Groundnut', 'Cotton']
            }
        };
        
        // Generate calendar view
        function generateCalendarView(month, year) {
            // Month names
            const monthNames = [
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
            ];
            
            // Get crop data for current month
            const monthData = cropCalendarData[month];
            
            // Create calendar container
            const calendarHTML = `
                <div class="calendar-header">
                    <button id="prev-month" class="calendar-nav">&lt;</button>
                    <h3>${monthNames[month]} ${year}</h3>
                    <button id="next-month" class="calendar-nav">&gt;</button>
                </div>
                <div class="crop-recommendations">
                    <div class="crop-section">
                        <h4>Recommended for Planting</h4>
                        <ul class="crop-list planting-list">
                            ${monthData.planting.map(crop => `<li>${crop}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="crop-section">
                        <h4>Ready for Harvesting</h4>
                        <ul class="crop-list harvesting-list">
                            ${monthData.harvesting.map(crop => `<li>${crop}</li>`).join('')}
                        </ul>
                    </div>
                </div>
                <div class="crop-tips">
                    <p>💡 <strong>Tip of the month:</strong> ${getCropTip(month)}</p>
                </div>
            `;
            
            // Update container
            calendarContainer.innerHTML = calendarHTML;
            
            // Add event listeners to navigation buttons
            document.getElementById('prev-month').addEventListener('click', () => {
                let newMonth = month - 1;
                let newYear = year;
                
                if (newMonth < 0) {
                    newMonth = 11;
                    newYear--;
                }
                
                generateCalendarView(newMonth, newYear);
            });
            
            document.getElementById('next-month').addEventListener('click', () => {
                let newMonth = month + 1;
                let newYear = year;
                
                if (newMonth > 11) {
                    newMonth = 0;
                    newYear++;
                }
                
                generateCalendarView(newMonth, newYear);
            });
        }
        
        /**
         * Gets crop tip for the month
         * @param {number} month - Month index (0-11)
         * @returns {string} Monthly crop tip
         */
        function getCropTip(month) {
            const tips = [
                "Protect crops from frost by covering them or using heaters.",
                "Start preparing seedbeds for summer vegetables.",
                "Begin soil preparation for kharif crops. Test soil pH and nutrient levels.",
                "Install drip irrigation systems to conserve water in the coming hot months.",
                "Cover soil with mulch to reduce evaporation during hot days.",
                "Monitor for pests as monsoon season approaches. Use organic pesticides when possible.",
                "Ensure proper drainage in fields during heavy monsoon rains.",
                "Apply second dose of fertilizers to standing crops.",
                "Start planning for rabi season crops.",
                "Prepare seedbeds for winter vegetables.",
                "Spread compost in fields after harvesting kharif crops.",
                "Apply light irrigation to wheat crops and protect them from frost."
            ];
            
            return tips[month];
        }
        
        // Initialize calendar with current month
        generateCalendarView(currentMonth, currentYear);
    }
    
    /**
     * Sets up market price checker functionality
     */
    function setupMarketPriceChecker() {
        const priceCheckerForm = document.querySelector('.price-checker-form');
        const priceResultsContainer = document.querySelector('.price-results');
        
        if (!priceCheckerForm || !priceResultsContainer) return;
        
        // Sample market price data (in a real app, this would come from an API)
        const marketPriceData = {
            rice: {
                delhi: 3200,
                mumbai: 3400,
                kolkata: 3100,
                chennai: 3300,
                lucknow: 3150
            },
            wheat: {
                delhi: 2000,
                mumbai: 2100,
                kolkata: 1950,
                chennai: 2200,
                lucknow: 1900
            },
            potato: {
                delhi: 1200,
                mumbai: 1300,
                kolkata: 1100,
                chennai: 1400,
                lucknow: 1150
            },
            tomato: {
                delhi: 2500,
                mumbai: 2700,
                kolkata: 2400,
                chennai: 2800,
                lucknow: 2450
            },
            onion: {
                delhi: 1800,
                mumbai: 1700,
                kolkata: 1850,
                chennai: 1900,
                lucknow: 1750
            }
        };
        
        // Add event listener to form
        priceCheckerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const cropSelect = document.getElementById('crop-select');
            const selectedCrop = cropSelect.value;
            
            if (selectedCrop && marketPriceData[selectedCrop]) {
                displayPriceData(selectedCrop, marketPriceData[selectedCrop]);
            } else {
                priceResultsContainer.innerHTML = '<p>Please select a valid crop</p>';
            }
        });
        
        /**
         * Displays price data for selected crop
         * @param {string} crop - The selected crop
         * @param {Object} priceData - Price data by market
         */
        function displayPriceData(crop, priceData) {
            // Create table for price data
            const priceTable = document.createElement('table');
            priceTable.classList.add('price-table');
            
            // Add header row
            const headerRow = document.createElement('tr');
            headerRow.innerHTML = `
                <th>Market</th>
                <th>Price (₹/Quintal)</th>
                <th>Trend</th>
            `;
            priceTable.appendChild(headerRow);
            
            // Add data rows
            Object.entries(priceData).forEach(([market, price]) => {
                const row = document.createElement('tr');
                
                // Generate random trend (in a real app, this would be calculated)
                const trendValue = Math.floor(Math.random() * 7) - 3; // Random between -3 and +3
                let trendIcon, trendClass;
                
                if (trendValue > 0) {
                    trendIcon = '↑';
                    trendClass = 'trend-up';
                } else if (trendValue < 0) {
                    trendIcon = '↓';
                    trendClass = 'trend-down';
                } else {
                    trendIcon = '→';
                    trendClass = 'trend-stable';
                }
                
                // Format market name
                const marketName = market.charAt(0).toUpperCase() + market.slice(1);
                
                row.innerHTML = `
                    <td>${marketName}</td>
                    <td>₹${price.toLocaleString()}</td>
                    <td class="${trendClass}">${trendIcon} ${Math.abs(trendValue)}%</td>
                `;
                
                priceTable.appendChild(row);
            });
            
            // Clear previous results and display new data
            priceResultsContainer.innerHTML = '';
            priceResultsContainer.appendChild(priceTable);
            
            // Add price chart
            createPriceChart(crop, priceData);
            
            // Add best selling recommendation
            addSellingRecommendation(crop, priceData);
        }
        
        /**
         * Creates price chart for visualization
         * @param {string} crop - The selected crop
         * @param {Object} priceData - Price data by market
         */
        function createPriceChart(crop, priceData) {
            const chartContainer = document.createElement('div');
            chartContainer.classList.add('price-chart-container');
            chartContainer.innerHTML = '<h4>Price Comparison</h4><canvas id="price-chart"></canvas>';
            priceResultsContainer.appendChild(chartContainer);
            
            // If Chart.js is available, create chart
            if (typeof Chart !== 'undefined') {
                const ctx = document.getElementById('price-chart').getContext('2d');
                
                const markets = Object.keys(priceData).map(market => 
                    market.charAt(0).toUpperCase() + market.slice(1)
                );
                const prices = Object.values(priceData);
                
                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: markets,
                        datasets: [{
                            label: `${crop.charAt(0).toUpperCase() + crop.slice(1)} Price (₹/Quintal)`,
                            data: prices,
                            backgroundColor: 'rgba(75, 192, 192, 0.5)',
                            borderColor: 'rgba(75, 192, 192, 1)',
                            borderWidth: 1
                        }]
                    },
                    options: {
                        responsive: true,
                        scales: {
                            y: {
                                beginAtZero: true
                            }
                        }
                    }
                });
            } else {
                // Fallback if Chart.js is not available
                chartContainer.innerHTML = '<p>Chart visualization not available</p>';
            }
        }
        
        /**
         * Adds selling recommendation based on price data
         * @param {string} crop - The selected crop
         * @param {Object} priceData - Price data by market
         */
        function addSellingRecommendation(crop, priceData) {
            const recommendationContainer = document.createElement('div');
            recommendationContainer.classList.add('selling-recommendation');
            
            // Find highest price market
            let highestPrice = 0;
            let bestMarket = '';
            
            Object.entries(priceData).forEach(([market, price]) => {
                if (price > highestPrice) {
                    highestPrice = price;
                    bestMarket = market;
                }
            });
            
            // Format market name
            bestMarket = bestMarket.charAt(0).toUpperCase() + bestMarket.slice(1);
            
            // Calculate average price
            const prices = Object.values(priceData);
            const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
            
            // Premium percentage
            const premium = ((highestPrice - avgPrice) / avgPrice * 100).toFixed(1);
            
            recommendationContainer.innerHTML = `
                <h4>Selling Recommendation</h4>
                <p class="recommendation-text">
                    <strong>${bestMarket}</strong> currently offers the best price for ${crop} at 
                    <strong>₹${highestPrice.toLocaleString()}/Quintal</strong> 
                    (${premium}% above average)
                </p>
                <button class="tab-button find-transport-btn">Find Transport to ${bestMarket}</button>
            `;
            
            priceResultsContainer.appendChild(recommendationContainer);
            
            // Add event listener to find transport button
            const transportBtn = recommendationContainer.querySelector('.find-transport-btn');
            transportBtn.addEventListener('click', function() {
                alert(`This would connect you with transporters going to ${bestMarket} for your ${crop}.`);
                // In a real app, this would open a transport finder module
            });
        }
    }
    
    /**
     * Sets up the notification system
     */
    function setupNotifications() {
        // Check if notifications are already initialized
        if (window.notificationsInitialized) return;
        
        // Check if browser supports notifications
        if (!('Notification' in window)) {
            console.log('This browser does not support notifications');
            return;
        }
        
        // Sample notifications (in a real app, these would come from backend)
        const demoNotifications = [
            {
                id: 1,
                title: 'Weather Alert',
                message: 'Heavy rainfall expected in your area tomorrow.',
                type: 'warning',
                timestamp: new Date(Date.now() - 30 * 60000).toISOString() // 30 minutes ago
            },
            {
                id: 2,
                title: 'Market Update',
                message: 'Tomato prices increased by 15% in Delhi market.',
                type: 'info',
                timestamp: new Date(Date.now() - 3 * 3600000).toISOString() // 3 hours ago
            },
            {
                id: 3,
                title: 'Forum Activity',
                message: 'Your post about crop rotation received 3 new replies.',
                type: 'success',
                timestamp: new Date(Date.now() - 12 * 3600000).toISOString() // 12 hours ago
            }
        ];
        
        // Create notifications menu
        const createNotificationsMenu = () => {
            const header = document.querySelector('header');
            if (!header) return;
            
            // Create notifications icon
            const notifIcon = document.createElement('div');
            notifIcon.classList.add('notification-icon');
            notifIcon.innerHTML = `
                <i class="fa fa-bell"></i>
                <span class="notification-badge">${demoNotifications.length}</span>
            `;
            
            // Create notifications dropdown
            const notifDropdown = document.createElement('div');
            notifDropdown.classList.add('notification-dropdown');
            notifDropdown.innerHTML = `
                <div class="notification-header">
                    <h4>Notifications</h4>
                    <button class="mark-all-read">Mark all as read</button>
                </div>
                <div class="notification-list">
                    ${demoNotifications.map(notification => createNotificationItem(notification)).join('')}
                </div>
                <div class="notification-footer">
                    <a href="/notifications.html">View all notifications</a>
                </div>
            `;
            
            // Add dropdown to icon
            notifIcon.appendChild(notifDropdown);
            
            // Add to header
            header.appendChild(notifIcon);
            
            // Toggle dropdown on click
            notifIcon.addEventListener('click', function(e) {
                if (e.target.closest('.notification-dropdown') && 
                    !e.target.classList.contains('mark-all-read')) {
                    return;
                }
                
                notifDropdown.classList.toggle('active');
                
                // Mark as seen when opened
                if (notifDropdown.classList.contains('active')) {
                    const badge = notifIcon.querySelector('.notification-badge');
                    badge.style.display = 'none';
                }
            });
            
            // Close dropdown when clicking outside
            document.addEventListener('click', function(e) {
                if (!notifIcon.contains(e.target)) {
                    notifDropdown.classList.remove('active');
                }
            });
            
            // Mark all as read
            const markAllReadBtn = notifDropdown.querySelector('.mark-all-read');
            markAllReadBtn.addEventListener('click', function() {
                const items = notifDropdown.querySelectorAll('.notification-item');
                items.forEach(item => {
                    item.classList.remove('unread');
                });
            });
        };
        
        /**
         * Creates notification item HTML
         * @param {Object} notification - Notification data
         * @returns {string} Notification item HTML
         */
        function createNotificationItem(notification) {
            const timeAgo = getTimeAgo(new Date(notification.timestamp));
            
            return `
                <div class="notification-item unread" data-id="${notification.id}">
                    <div class="notification-type ${notification.type}"></div>
                    <div class="notification-content">
                        <h5>${notification.title}</h5>
                        <p>${notification.message}</p>
                        <small>${timeAgo}</small>
                    </div>
                </div>
            `;
        }
        
        /**
         * Calculates time ago from date
         * @param {Date} date - The date to calculate from
         * @returns {string} Formatted time ago string
         */
        function getTimeAgo(date) {
            const now = new Date();
            const diffMs = now - date;
            const diffSec = Math.round(diffMs / 1000);
            const diffMin = Math.round(diffSec / 60);
            const diffHr = Math.round(diffMin / 60);
            const diffDays = Math.round(diffHr / 24);
            
            if (diffSec < 60) {
                return 'just now';
            } else if (diffMin < 60) {
                return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
            } else if (diffHr < 24) {
                return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
            } else {
                return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
            }
        }
        
        /**
         * Shows browser notification
         * @param {Object} notification - Notification data
         */
        function showBrowserNotification(notification) {
            // Check if permission is granted
            if (Notification.permission === 'granted') {
                const notif = new Notification(notification.title, {
                    body: notification.message,
                    icon: '/images/logo.png',
                    tag: notification.id
                });
                
                notif.onclick = function() {
                    window.focus();
                    this.close();
                };
            } else if (Notification.permission !== 'denied') {
                // Request permission
                Notification.requestPermission().then(function(permission) {
                    if (permission === 'granted') {
                        showBrowserNotification(notification);
                    }
                });
            }
        }
        
        // Initialize notifications
        createNotificationsMenu();
        
        // Request notification permission
        const requestNotificationBtn = document.querySelector('.request-notifications');
        if (requestNotificationBtn) {
            requestNotificationBtn.addEventListener('click', function() {
                Notification.requestPermission();
            });
        }
        
        // Demo: Show a browser notification after 10 seconds
        setTimeout(() => {
            const demoNotif = {
                id: 'demo123',
                title: 'Welcome to Kissan Mitr',
                message: 'Thank you for joining our farming community!'
            };
            showBrowserNotification(demoNotif);
        }, 10000);
        
        window.notificationsInitialized = true;
    }
    
    /**
     * Sets up offline mode capabilities
     */
    function setupOfflineMode() {
        // Check if browser supports service workers
        if ('serviceWorker' in navigator) {
            // Register service worker for offline functionality
            navigator.serviceWorker.register('/service-worker.js')
                .then(registration => {
                    console.log('Service Worker registered with scope:', registration.scope);
                })
                .catch(error => {
                    console.error('Service Worker registration failed:', error);
                });
                
            // Add online/offline event handlers
            window.addEventListener('online', updateOnlineStatus);
            window.addEventListener('offline', updateOnlineStatus);
            
            // Initial check
            updateOnlineStatus();
        }
        
        /**
         * Updates UI based on online/offline status
         */
        function updateOnlineStatus() {
            const isOnline = navigator.onLine;
            
            // Add/remove offline mode class to body
            document.body.classList.toggle('offline-mode', !isOnline);
            
            // Show appropriate notification
            if (!isOnline) {
                showOfflineNotification();
            } else {
                hideOfflineNotification();
                syncOfflineData();
            }
        }
        
        /**
         * Shows offline mode notification
         */
        function showOfflineNotification() {
            let offlineAlert = document.querySelector('.offline-alert');
            
            if (!offlineAlert) {
                offlineAlert = document.createElement('div');
                offlineAlert.classList.add('offline-alert');
                offlineAlert.innerHTML = `
                    <i class="fa fa-wifi"></i>
                    <span>You are currently offline. Some features may be limited.</span>
                `;
                document.body.prepend(offlineAlert);
                
                // Animate in
                setTimeout(() => {
                    offlineAlert.classList.add('visible');
                }, 10);
            }
        }
        
        /**
         * Hides offline mode notification
         */
        function hideOfflineNotification() {
            const offlineAlert = document.querySelector('.offline-alert');
            
            if (offlineAlert) {
                offlineAlert.classList.remove('visible');
                
                // Remove after animation
                setTimeout(() => {
                    offlineAlert.remove();
                }, 300);
            }
        }
        
        /**
         * Syncs data saved while offline
         */
        function syncOfflineData() {
            // Check if there's data to sync
            const offlineActions = JSON.parse(localStorage.getItem('offlineActions') || '[]');
            
            if (offlineActions.length > 0) {
                console.log('Syncing offline data:', offlineActions);
                
                // Process each action
                const promises = offlineActions.map(action => {
                    return fetch(action.url, {
                        method: action.method,
                        headers: action.headers,
                        body: action.body
                    })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`Sync failed for action: ${action.type}`);
                        }
                        return response;
                    })
                    .catch(error => {
                        console.error('Sync error:', error);
                        return null;
                    });
                });
                
                // Process all sync actions
                Promise.allSettled(promises).then(results => {
                    // Count successful syncs
                    const successfulSyncs = results.filter(r => r.status === 'fulfilled').length;
                    
                    if (successfulSyncs > 0) {
                        // Show sync notification
                        const syncNotification = document.createElement('div');
                        syncNotification.classList.add('sync-notification');
                        syncNotification.textContent = `Synced ${successfulSyncs} offline action(s)`;
                        
                        document.body.appendChild(syncNotification);
                        
                        // Remove after delay
                        setTimeout(() => {
                            syncNotification.classList.add('fade-out');
                            setTimeout(() => {
                                syncNotification.remove();
                            }, 500);
                        }, 3000);
                    }
                    
                    // Clear synced actions
                    localStorage.setItem('offlineActions', '[]');
                });
            }
        }
        
        /**
         * Saves action for offline sync later
         * @param {Object} action - The action to save
         */
        window.saveOfflineAction = function(action) {
            if (!navigator.onLine) {
                const offlineActions = JSON.parse(localStorage.getItem('offlineActions') || '[]');
                offlineActions.push(action);
                localStorage.setItem('offlineActions', JSON.stringify(offlineActions));
                
                // Show feedback
                const feedbackEl = document.createElement('div');
                feedbackEl.classList.add('offline-feedback');
                feedbackEl.textContent = 'Saved for later when online';
                
                document.body.appendChild(feedbackEl);
                
                setTimeout(() => {
                    feedbackEl.remove();
                }, 3000);
                
                return true;
            }
            return false;
        };
    }
    
    /**
     * Sets up performance tracking
     */
    /**
 * Sets up performance tracking
 */
function setupPerformanceTracking() {
    // Only run in production
    if (window.location.hostname === 'localhost') return;
    
    // Track page load time
    window.addEventListener('load', () => {
        setTimeout(() => {
            const perfData = window.performance.timing;
            const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
            const domLoadTime = perfData.domComplete - perfData.domLoading;
            
            // Log performance data
            console.log('Page load time:', pageLoadTime, 'ms');
            console.log('DOM load time:', domLoadTime, 'ms');
            
            // Send analytics if available
            if (typeof gtag === 'function') {
                gtag('event', 'performance', {
                    'page_load_time': pageLoadTime,
                    'dom_load_time': domLoadTime
                });
            }
            
            // Show warning if load time is too high
            if (pageLoadTime > 3000) {
                logPerformanceIssue('High page load time: ' + pageLoadTime + 'ms');
            }
        }, 0);
    });
    
    // Track long tasks using PerformanceObserver if available
    if (typeof PerformanceObserver === 'function') {
        try {
            const observer = new PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => {
                    // Log long tasks (tasks > 50ms can cause jank)
                    if (entry.duration > 100) {
                        logPerformanceIssue(`Long task detected: ${Math.round(entry.duration)}ms`);
                    }
                });
            });
            
            observer.observe({ entryTypes: ['longtask'] });
        } catch (e) {
            console.error('PerformanceObserver error:', e);
        }
    }
    
    /**
     * Logs performance issues to console and analytics
     * @param {string} issue - Description of the performance issue
     */
    function logPerformanceIssue(issue) {
        console.warn('Performance issue:', issue);
        
        if (typeof gtag === 'function') {
            gtag('event', 'performance_issue', {
                'description': issue
            });
        }
    }
    
    // Monitor memory usage if available
    if (performance.memory) {
        setInterval(() => {
            const memoryUsage = performance.memory.usedJSHeapSize / (1024 * 1024);
            if (memoryUsage > 100) {
                logPerformanceIssue(`High memory usage: ${Math.round(memoryUsage)}MB`);
            }
        }, 10000); // Check every 10 seconds
    }
}

/**
 * Sets up accessibility features
 */
function setupAccessibility() {
    // Add focus indicators
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-user');
        }
    });
    
    document.addEventListener('mousedown', function() {
        document.body.classList.remove('keyboard-user');
    });
    
    // Implement font size adjustment
    const fontSizeControls = document.querySelector('.font-size-controls');
    if (fontSizeControls) {
        const increaseBtn = fontSizeControls.querySelector('.increase-font');
        const decreaseBtn = fontSizeControls.querySelector('.decrease-font');
        const resetBtn = fontSizeControls.querySelector('.reset-font');
        
        // Get stored font size or use default
        let currentSize = parseInt(localStorage.getItem('fontSizeAdjustment') || '0');
        applyFontSize(currentSize);
        
        if (increaseBtn) {
            increaseBtn.addEventListener('click', () => {
                if (currentSize < 5) {
                    currentSize++;
                    applyFontSize(currentSize);
                    localStorage.setItem('fontSizeAdjustment', currentSize.toString());
                }
            });
        }
        
        if (decreaseBtn) {
            decreaseBtn.addEventListener('click', () => {
                if (currentSize > -3) {
                    currentSize--;
                    applyFontSize(currentSize);
                    localStorage.setItem('fontSizeAdjustment', currentSize.toString());
                }
            });
        }
        
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                currentSize = 0;
                applyFontSize(currentSize);
                localStorage.setItem('fontSizeAdjustment', '0');
            });
        }
    }
    
    /**
     * Applies font size adjustment to document
     * @param {number} sizeAdjustment - Size adjustment step
     */
    function applyFontSize(sizeAdjustment) {
        // Base font size is 16px
        const newSize = 16 + (sizeAdjustment * 2); // Each step is 2px
        document.documentElement.style.fontSize = `${newSize}px`;
    }
    
    // Add alt text to images that are missing it
    document.querySelectorAll('img:not([alt])').forEach(img => {
        const parentText = img.parentElement.textContent.trim();
        let altText = 'Image';
        
        if (parentText.length > 0 && parentText.length < 50) {
            altText = parentText;
        } else if (img.src) {
            // Extract filename from src
            const filename = img.src.split('/').pop().split('.')[0];
            if (filename) {
                altText = filename.replace(/[_-]/g, ' ');
            }
        }
        
        img.setAttribute('alt', altText);
    });
}

/**
 * Initialize the application when DOM is loaded
 */
function initApp() {
    // Set greeting
    setGreeting();
    
    // Setup UI components
    setupTabs();
    setupChatbot();
    setupForum();
    setupEcommerce();
    setupWeatherWidget();
    setupCropCalendar();
    setupMarketPriceChecker();
    setupNotifications();
    setupOfflineMode();
    setupPerformanceTracking();
    setupAccessibility();
    
    // Log initialization
    console.log('Kissan Mitr app initialized');
    
    // Send initialization analytics
    if (typeof gtag === 'function') {
        gtag('event', 'app_initialized', {
            'timestamp': new Date().toISOString()
        });
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

})(); // End of IIFE