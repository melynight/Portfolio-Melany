// Registrar plugin de ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Animación del Hero
gsap.from('.hero-text h1', {
    duration: 1,
    y: 100,
    opacity: 0,
    ease: 'power4.out'
});

gsap.from('.hero-text p', {
    duration: 1,
    y: 50,
    opacity: 0,
    delay: 0.3,
    ease: 'power4.out'
});

gsap.from('.hero-buttons', {
    duration: 1,
    y: 50,
    opacity: 0,
    delay: 0.6,
    ease: 'power4.out'
});

gsap.from('.flor-hero', {
    duration: 1.5,
    scale: 0,
    rotation: 360,
    opacity: 0,
    delay: 0.5,
    ease: 'elastic.out(1, 0.5)'
});

// Animación de títulos de sección
gsap.utils.toArray('.section-title').forEach(title => {
    gsap.from(title, {
        scrollTrigger: {
            trigger: title,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        duration: 1,
        y: 50,
        opacity: 0,
        ease: 'power3.out'
    });
});

// Animación de cards de formación
gsap.utils.toArray('.formacion-card').forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
        },
        duration: 0.8,
        y: 100,
        opacity: 0,
        delay: index * 0.2,
        ease: 'power3.out'
    });
});

// Animación de barras de progreso
gsap.utils.toArray('.progress-bar').forEach(bar => {
    const width = bar.style.width;
    bar.style.width = '0%';
    
    gsap.to(bar, {
        scrollTrigger: {
            trigger: bar,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        width: width,
        duration: 1.5,
        ease: 'power2.out'
    });
});

// Animación de proyectos
gsap.utils.toArray('.proyecto-card').forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
        },
        duration: 0.8,
        scale: 0.8,
        opacity: 0,
        delay: index * 0.15,
        ease: 'back.out(1.7)'
    });
});

// Animación del formulario de contacto
gsap.from('#contactForm .form-control, #contactForm .form-label, #contactForm button', {
    scrollTrigger: {
        trigger: '#contactForm',
        start: 'top 80%',
        toggleActions: 'play none none reverse'
    },
    duration: 0.6,
    x: -50,
    opacity: 0,
    stagger: 0.1,
    ease: 'power2.out'
});

// Animación de información de contacto
gsap.from('.contact-item', {
    scrollTrigger: {
        trigger: '.contact-info',
        start: 'top 80%',
        toggleActions: 'play none none reverse'
    },
    duration: 0.8,
    x: 50,
    opacity: 0,
    stagger: 0.2,
    ease: 'power2.out'
});

// Navegación activa al hacer scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
    
    // Efecto navbar al hacer scroll
    const navbar = document.getElementById('mainNav');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Smooth scroll para los enlaces de navegación
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Manejo del formulario de contacto
document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Animación de éxito
    gsap.to('#contactForm', {
        duration: 0.5,
        scale: 0.95,
        yoyo: true,
        repeat: 1,
        ease: 'power2.inOut',
        onComplete: () => {
            alert('¡Mensaje enviado con éxito! Te contactaré pronto.');
            this.reset();
        }
    });
});

// Animación de hover para iconos sociales
document.querySelectorAll('.social-links a').forEach(link => {
    link.addEventListener('mouseenter', function() {
        gsap.to(this, {
            duration: 0.3,
            scale: 1.2,
            rotation: 360,
            ease: 'back.out(1.7)'
        });
    });
    
    link.addEventListener('mouseleave', function() {
        gsap.to(this, {
            duration: 0.3,
            scale: 1,
            rotation: 0,
            ease: 'power2.out'
        });
    });
});

// Parallax effect para la flor del hero
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const flor = document.querySelector('.flor-hero');
    if (flor) {
        flor.style.transform = `translateY(${scrolled * 0.3}px) rotate(${scrolled * 0.1}deg)`;
    }
});
