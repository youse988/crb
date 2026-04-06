document.addEventListener('DOMContentLoaded', () => {
    const orderForm = document.getElementById('order-form');
    const variantSelect = document.getElementById('variant');
    const totalPriceEl = document.getElementById('total-price');
    const subtotalEl = document.getElementById('subtotal');
    const toastContainer = document.getElementById('toast-container');

    // Initial values
    const prices = {
        'noir-L': 5600,
        'noir-M': 5400,
        'noir-S': 5200,
        'blanc-L': 5600
    };

    const discountRate = 380;

    // Toast Notification System
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // Update prices based on variant
    variantSelect.addEventListener('change', (e) => {
        const variant = e.target.value;
        const subtotal = prices[variant] || 5600;
        const total = subtotal - discountRate;

        // Animate price change
        totalPriceEl.style.opacity = '0';
        setTimeout(() => {
            subtotalEl.textContent = `${subtotal.toFixed(2)} DZD`;
            totalPriceEl.textContent = `${total.toFixed(2)} DZD`;
            totalPriceEl.style.opacity = '1';
            showToast(`Variante mise à jour : ${variant.split('-')[1]}`, 'success');
        }, 200);
    });

    // Reusable Formspree Submission Handler
    async function handleFormSubmit(form, button, successMsg) {
        const formData = new FormData(form);
        const originalContent = button.innerHTML;
        
        // Formspree requires a valid email. If it's the order form, we add a mock email if missing
        if (!formData.get('email') && form.id === 'order-form') {
            formData.append('email', 'order@fanatic-store.dz');
        }

        button.disabled = true;
        button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Envoi...';

        try {
            const response = await fetch('https://formspree.io/f/YOUR_ID_HERE', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                button.style.backgroundColor = '#2ecc71';
                button.innerHTML = '<i class="fa-solid fa-check"></i> Envoyé !';
                showToast(successMsg);
                form.reset();
                setTimeout(() => {
                    button.disabled = false;
                    button.style.backgroundColor = '';
                    button.innerHTML = originalContent;
                }, 3000);
            } else {
                throw new Error('Formspree Error');
            }
        } catch (error) {
            showToast('Une erreur est survenue. Veuillez réessayer.', 'error');
            button.disabled = false;
            button.innerHTML = originalContent;
        }
    }

    // Form Submission for Order
    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const firstName = document.getElementById('firstName').value;
        const phone = document.getElementById('phone').value;

        if (!firstName || !phone) {
            showToast('Veuillez remplir tous les champs obligatoires', 'error');
            return;
        }

        const submitBtn = orderForm.querySelector('.cta-button');
        handleFormSubmit(orderForm, submitBtn, 'Votre commande a été envoyée par email !');
    });

    // Form Submission for Contact
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = contactForm.querySelector('.cta-button');
            handleFormSubmit(contactForm, submitBtn, 'Votre message a été envoyé avec succès !');
        });
    }

    // Hover effect for product image
    const productImg = document.getElementById('product-img');
    if (productImg) {
        productImg.addEventListener('mousemove', (e) => {
            const { left, top, width, height } = productImg.getBoundingClientRect();
            const x = (e.clientX - left) / width;
            const y = (e.clientY - top) / height;
            productImg.style.transformOrigin = `${x * 100}% ${y * 100}%`;
        });
    }

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const menuOverlay = document.getElementById('menu-overlay');

    function toggleMenu() {
        const isOpen = mobileNav.classList.contains('active');
        if (isOpen) {
            mobileNav.classList.remove('active');
            menuOverlay.classList.remove('active');
            document.body.style.overflow = '';
            menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
        } else {
            mobileNav.classList.add('active');
            menuOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
            menuToggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        }
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMenu);
    }
    if (menuOverlay) {
        menuOverlay.addEventListener('click', toggleMenu);
    }

    // SPA Navigation Logic
    const sections = document.querySelectorAll('.page-section');
    const navLinks = document.querySelectorAll('.nav-link');

    function switchPage() {
        const hash = window.location.hash || '#home';
        const targetId = hash.substring(1);
        const targetSection = document.getElementById(targetId);

        if (targetSection) {
            // Hide all sections
            sections.forEach(s => s.classList.remove('active-section'));
            // Show target section
            targetSection.classList.add('active-section');
            // Update nav active states
            navLinks.forEach(link => {
                if (link.getAttribute('href') === hash) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
            // Close mobile menu if open
            if (mobileNav.classList.contains('active')) {
                toggleMenu();
            }
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    window.addEventListener('hashchange', switchPage);
    window.addEventListener('load', switchPage);

    // Initial check if no hash
    if (!window.location.hash) {
        window.location.hash = '#home';
    }

    // Initial animation call
    setTimeout(() => {
        if(window.location.hash === '#home') {
            showToast('Bienvenue sur CRB Store !');
        }
    }, 1000);

    totalPriceEl.style.transition = 'opacity 0.2s ease-in-out';
});
