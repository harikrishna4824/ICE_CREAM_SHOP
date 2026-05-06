document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
       Mobile Menu Toggle
       ========================================================================== */
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    mobileBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = mobileBtn.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Close mobile menu when a link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileBtn.querySelector('i').classList.replace('fa-times', 'fa-bars');
        });
    });

    /* ==========================================================================
       Sticky Navbar & Active Links
       ========================================================================== */
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('.section, .hero');
    const navItems = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        // Sticky Navbar
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active Navigation Links
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       Hero Slider
       ========================================================================== */
    const slides = document.querySelectorAll('.slide');
    let currentSlide = 0;

    const nextSlide = () => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    };

    // Auto-slide every 3 seconds
    setInterval(nextSlide, 3000);

    /* ==========================================================================
       Cart / Order Functionality
       ========================================================================== */
    let cart = [];
    const taxRate = 0.05; // 5% tax

    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    const cartCount = document.getElementById('cart-count');
    const orderItemsContainer = document.getElementById('order-items-container');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartTaxEl = document.getElementById('cart-tax');
    const cartTotalEl = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    const floatingWhatsApp = document.getElementById('floating-whatsapp');

    // Phone number for WhatsApp
    const whatsappNumber = '919876543210'; 

    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            const name = e.target.getAttribute('data-name');
            const price = parseInt(e.target.getAttribute('data-price'));

            // Button click animation
            e.target.innerHTML = '<i class="fas fa-check"></i> Added';
            e.target.style.background = 'rgba(0, 243, 255, 0.2)';
            setTimeout(() => {
                e.target.innerHTML = 'Add to Order';
                e.target.style.background = 'transparent';
            }, 1000);

            addItemToCart(id, name, price);
        });
    });

    function addItemToCart(id, name, price) {
        const existingItem = cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id, name, price, quantity: 1 });
        }
        
        updateCart();
    }

    function removeItemFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        updateCart();
    }

    function updateQuantity(id, change) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeItemFromCart(id);
            } else {
                updateCart();
            }
        }
    }

    function updateCart() {
        // Update total count
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.innerText = totalItems;

        // Animate badge
        cartCount.style.transform = 'scale(1.5)';
        setTimeout(() => {
            cartCount.style.transform = 'scale(1)';
        }, 300);

        // Render Cart Items
        orderItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            orderItemsContainer.innerHTML = '<div class="empty-cart-msg">Your selection is currently empty.</div>';
            checkoutBtn.classList.add('disabled');
            updateWhatsAppLinks(true);
        } else {
            checkoutBtn.classList.remove('disabled');
            
            cart.forEach(item => {
                const itemEl = document.createElement('div');
                itemEl.classList.add('cart-item');
                itemEl.innerHTML = `
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">₹${item.price}</div>
                    </div>
                    <div class="cart-item-actions">
                        <button class="qty-btn minus" data-id="${item.id}"><i class="fas fa-minus"></i></button>
                        <span class="item-qty">${item.quantity}</span>
                        <button class="qty-btn plus" data-id="${item.id}"><i class="fas fa-plus"></i></button>
                        <i class="fas fa-trash remove-item" data-id="${item.id}" title="Remove"></i>
                    </div>
                `;
                orderItemsContainer.appendChild(itemEl);
            });

            // Add event listeners for dynamic cart buttons
            document.querySelectorAll('.qty-btn.plus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    updateQuantity(e.currentTarget.getAttribute('data-id'), 1);
                });
            });

            document.querySelectorAll('.qty-btn.minus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    updateQuantity(e.currentTarget.getAttribute('data-id'), -1);
                });
            });

            document.querySelectorAll('.remove-item').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    removeItemFromCart(e.currentTarget.getAttribute('data-id'));
                });
            });
        }

        calculateTotals();
    }

    function calculateTotals() {
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const tax = subtotal * taxRate;
        const total = subtotal + tax;

        cartSubtotalEl.innerText = `₹${subtotal}`;
        cartTaxEl.innerText = `₹${tax.toFixed(0)}`;
        cartTotalEl.innerText = `₹${total.toFixed(0)}`;

        updateWhatsAppLinks(false, total.toFixed(0));
    }

    let currentWaLink = '';

    function updateWhatsAppLinks(isEmpty, total = 0) {
        let message = "Hi Neon Frost! I'd like to place a luxury order:\n\n";
        
        if (isEmpty) {
            message = "Hi Neon Frost! I'd like to inquire about your ice creams.";
        } else {
            cart.forEach(item => {
                message += `- ${item.name} (x${item.quantity}): ₹${item.price * item.quantity}\n`;
            });
            message += `\nTotal Amount (incl. Tax): *₹${total}*\n\nPlease confirm my order.`;
        }

        const encodedMessage = encodeURIComponent(message);
        currentWaLink = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

        floatingWhatsApp.href = currentWaLink;
    }

    checkoutBtn.addEventListener('click', () => {
        if (!checkoutBtn.classList.contains('disabled')) {
            window.open(currentWaLink, '_blank');
        } else {
            // If disabled, scroll to menu
            document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
        }
    });

    // Initialize WhatsApp links empty state
    updateWhatsAppLinks(true);

    /* ==========================================================================
       Contact Form Submission
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Simulate API call
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.style.opacity = '0.7';
        
        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.opacity = '1';
            
            contactForm.reset();
            formSuccess.classList.add('show');
            
            setTimeout(() => {
                formSuccess.classList.remove('show');
            }, 5000);
        }, 1500);
    });

    /* ==========================================================================
       Scroll Reveal / Fade In
       ========================================================================== */
    const fadeElements = document.querySelectorAll('.fade-in-item');
    
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    fadeElements.forEach(el => fadeObserver.observe(el));
});

