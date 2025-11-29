// Generate particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

// Counter animation
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };

        updateCounter();
    });
}

// Load societies data
const societies = [
    {
        icon: 'fas fa-laptop-code',
        title: 'ACM',
        description: 'Association for Computing Machinery - Advancing computing as a science and profession through events and competitions.'
    },
    {
        icon: 'fas fa-robot',
        title: 'RAS',
        description: 'Robotics and Automation Society - Building the future with cutting-edge robotics projects and innovations.'
    },
    {
        icon: 'fas fa-chart-line',
        title: 'CFDS',
        description: 'COMSATS Forum for Data Science - Exploring data analytics, machine learning, and AI technologies.'
    },
    {
        icon: 'fas fa-users',
        title: 'CLS',
        description: 'COMSATS Literary Society - Celebrating creativity through debates, writing, and cultural activities.'
    },
    {
        icon: 'fab fa-google',
        title: 'GDSC',
        description: 'Google Developer Student Club - Learning Google technologies and building solutions for local communities.'
    }
];

function loadSocieties() {
    const container = document.getElementById('societiesContainer');
    societies.forEach((society, index) => {
        const col = document.createElement('div');
        col.className = 'col-lg-4 col-md-6';
        col.style.animationDelay = `${index * 0.1}s`;
        col.innerHTML = `
            <div class="society-card">
                <div class="society-icon">
                    <i class="${society.icon}"></i>
                </div>
                <h3 class="society-title">${society.title}</h3>
                <p class="society-desc">${society.description}</p>
                <button class="btn-join" onclick="joinSociety('${society.title}')">
                    <i class="fas fa-plus-circle"></i> Join Now
                </button>
            </div>
        `;
        container.appendChild(col);
    });
}

function exploreClick() {
    document.getElementById('societies').scrollIntoView({ behavior: 'smooth' });
}

function joinSociety(name) {
    alert(`Welcome to ${name}! 🎉 You're now part of an amazing community!`);
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.8s ease-out forwards';
        }
    });
}, observerOptions);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    loadSocieties();
    
    setTimeout(() => {
        animateCounters();
    }, 500);

    // Observe society cards
    setTimeout(() => {
        document.querySelectorAll('.society-card').forEach(card => {
            observer.observe(card.parentElement);
        });
    }, 100);
});

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});