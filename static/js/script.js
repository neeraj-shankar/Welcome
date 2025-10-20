// Diwali Welcome Page Interactive Features

class DiwaliWelcome {
    constructor() {
        this.musicPlaying = false;
        this.activeFireworks = [];
        this.animationFrames = [];
        this.init();
    }

    init() {
        this.createParticles();
        this.initFireworks();
        this.addEventListeners();
        this.startAutoGreeting();

        // Add fade-in animation to main content
        document.querySelector('.welcome-content').classList.add('fade-in');
    }

    // Create floating particles
    createParticles() {
        const particlesContainer = document.getElementById('particles');
        const particleCount = window.innerWidth < 768 ? 20 : 50;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');

            // Random size and position
            const size = Math.random() * 6 + 2;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.animationDelay = `${Math.random() * 6}s`;
            particle.style.animationDuration = `${6 + Math.random() * 4}s`;

            particlesContainer.appendChild(particle);
        }
    }

    // Initialize fireworks canvas
    initFireworks() {
        const canvas = document.getElementById('fireworksCanvas');
        const ctx = canvas.getContext('2d');

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Resize canvas on window resize
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });

        // Create fireworks on click
        this.setupFireworksOnClick(canvas, ctx);

        // Auto fireworks every 10 seconds
        setInterval(() => {
            if (Math.random() > 0.7) {
                this.createFirework(ctx, canvas.width / 2, canvas.height / 2);
            }
        }, 10000);
    }

    setupFireworksOnClick(canvas, ctx) {
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            this.createFirework(ctx, x, y);
        });
    }

    createFirework(ctx, x, y) {
        const colors = ['#FFD700', '#FF6B35', '#F59E0B', '#DC2626', '#7C2D12'];
        const particleCount = 15;

        // Clear any previous fireworks that might still be visible
        this.clearCanvas(ctx);

        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const velocity = Math.random() * 3 + 2;

            const particle = {
                x: x,
                y: y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1,
                decay: Math.random() * 0.015 + 0.02  // Faster decay
            };

            this.animateFireworkParticle(ctx, particle);
        }
    }

    // Clear canvas method
    clearCanvas(ctx) {
        // Cancel all active animation frames
        this.animationFrames.forEach(frame => {
            if (frame) cancelAnimationFrame(frame);
        });
        this.animationFrames = [];

        // Clear the canvas completely
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Reset active fireworks array
        this.activeFireworks = [];
    }

    animateFireworkParticle(ctx, particle) {
        const animate = () => {
            // Clear the particle's previous position (gradual fade)
            ctx.save();
            ctx.globalCompositeOperation = 'destination-out';
            ctx.globalAlpha = 0.15;
            ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            ctx.restore();

            // Draw the particle
            ctx.save();
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.color;
            ctx.shadowBlur = 6;
            ctx.shadowColor = particle.color;

            ctx.beginPath();
            ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.08; // gravity
            particle.life -= particle.decay;

            if (particle.life > 0) {
                const frameId = requestAnimationFrame(animate);
                this.animationFrames.push(frameId);
            } else {
                // Remove this particle from active tracking
                const index = this.activeFireworks.indexOf(particle);
                if (index > -1) {
                    this.activeFireworks.splice(index, 1);
                }
            }
        };

        // Add particle to active tracking
        this.activeFireworks.push(particle);
        animate();
    }

    // Add event listeners
    addEventListeners() {
        // Keyboard accessibility
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.skipAnimation();
            }
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                this.generateWish();
            }
        });

        // Touch events for mobile
        let touchStartTime = 0;
        document.addEventListener('touchstart', () => {
            touchStartTime = Date.now();
        });

        document.addEventListener('touchend', (e) => {
            const touchDuration = Date.now() - touchStartTime;
            if (touchDuration < 300) { // Quick tap
                const canvas = document.getElementById('fireworksCanvas');
                const rect = canvas.getBoundingClientRect();
                const touch = e.changedTouches[0];
                const x = touch.clientX - rect.left;
                const y = touch.clientY - rect.top;
                this.createFirework(canvas.getContext('2d'), x, y);
            }
        });

        // Clean up when page becomes hidden
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                const canvas = document.getElementById('fireworksCanvas');
                const ctx = canvas.getContext('2d');
                this.clearCanvas(ctx);
            }
        });
    }

    // Generate new wish from API
    async generateWish() {
        try {
            // Clear any existing fireworks first
            const canvas = document.getElementById('fireworksCanvas');
            const ctx = canvas.getContext('2d');
            this.clearCanvas(ctx);

            const response = await fetch('/api/greeting');
            const data = await response.json();

            const greetingElement = document.getElementById('mainGreeting');
            const subGreetingElement = document.getElementById('subGreeting');

            // Fade out animation
            greetingElement.style.opacity = '0';
            subGreetingElement.style.opacity = '0';

            setTimeout(() => {
                greetingElement.textContent = data.greeting;
                subGreetingElement.textContent = "May this festival of lights illuminate your path to happiness and prosperity!";

                // Update the from message with API data
                const fromElement = document.querySelector('.from-text');
                if (data.from) {
                    fromElement.innerHTML = `~ Warm wishes from <strong>${data.from}</strong> ~`;
                }

                // Fade in animation
                greetingElement.style.opacity = '1';
                subGreetingElement.style.opacity = '1';

                // Trigger fireworks
                const canvas = document.getElementById('fireworksCanvas');
                const ctx = canvas.getContext('2d');
                this.createFirework(ctx, canvas.width / 2, canvas.height / 3);

            }, 300);

        } catch (error) {
            console.error('Error fetching new greeting:', error);
            // Fallback greeting
            this.showFallbackGreeting();
        }
    }

    showFallbackGreeting() {
        const greetings = [
            "✨ Happy Diwali ✨",
            "Wishing You a Prosperous Diwali!",
            "May your Diwali sparkle with joy!",
            "Light up your life this Diwali!",
            "Celebrate the festival of lights!"
        ];

        const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
        document.getElementById('mainGreeting').textContent = randomGreeting;
    }

    // Toggle background music
    toggleMusic() {
        const audio = document.getElementById('backgroundMusic');
        const musicBtn = document.querySelector('.btn-secondary');

        if (this.musicPlaying) {
            audio.pause();
            musicBtn.textContent = '🎵 Music';
            this.musicPlaying = false;
        } else {
            // Note: Most browsers require user interaction before playing audio
            audio.play().then(() => {
                musicBtn.textContent = '🔇 Pause';
                this.musicPlaying = true;
            }).catch(() => {
                alert('Please click to enable music (browser security requirement)');
            });
        }
    }

    // Skip animation function
    skipAnimation() {
        // Remove all animations
        const style = document.createElement('style');
        style.textContent = `
            * {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        `;
        document.head.appendChild(style);

        // Focus on main content
        document.querySelector('.main-greeting').focus();

        // Announce to screen readers
        this.announceToScreenReader('Animation skipped. Welcome to our Diwali celebration page.');
    }

    // Enter website function
    enterWebsite() {
        // Fade out animation
        document.body.style.transition = 'opacity 1s ease-out';
        document.body.style.opacity = '0';

        setTimeout(() => {
            // Redirect to main website or show main content
            // For demo purposes, we'll just show an alert
            alert('Redirecting to main website... (This would normally redirect to your main site)');

            // Reset opacity
            document.body.style.opacity = '1';
        }, 1000);
    }

    // Auto-change greeting every 15 seconds
    startAutoGreeting() {
        setInterval(() => {
            if (Math.random() > 0.7) { // 30% chance every 15 seconds
                this.generateWish();
            }
        }, 15000);
    }

    // Accessibility: Announce to screen readers
    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.style.cssText = 'position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden;';
        announcement.textContent = message;

        document.body.appendChild(announcement);

        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }

    // Create sparkle cursor effect
    createSparkleEffect(e) {
        const sparkle = document.createElement('div');
        sparkle.style.cssText = `
            position: fixed;
            pointer-events: none;
            left: ${e.clientX}px;
            top: ${e.clientY}px;
            width: 10px;
            height: 10px;
            background: radial-gradient(circle, #FFD700, transparent);
            border-radius: 50%;
            z-index: 9999;
            animation: sparkleAnimation 0.6s ease-out forwards;
        `;

        document.body.appendChild(sparkle);

        setTimeout(() => {
            if (sparkle.parentNode) {
                sparkle.parentNode.removeChild(sparkle);
            }
        }, 600);
    }
}

// Global functions for HTML onclick events
function generateWish() {
    window.diwaliWelcome.generateWish();
}

function toggleMusic() {
    window.diwaliWelcome.toggleMusic();
}

function skipAnimation() {
    window.diwaliWelcome.skipAnimation();
}

function enterWebsite() {
    window.diwaliWelcome.enterWebsite();
}

// Add sparkle animation CSS
const sparkleCSS = `
    @keyframes sparkleAnimation {
        0% {
            transform: scale(0) rotate(0deg);
            opacity: 1;
        }
        50% {
            transform: scale(1) rotate(180deg);
            opacity: 0.8;
        }
        100% {
            transform: scale(0) rotate(360deg);
            opacity: 0;
        }
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = sparkleCSS;
document.head.appendChild(styleSheet);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.diwaliWelcome = new DiwaliWelcome();

    // Add sparkle cursor effect on mouse move (desktop only)
    if (window.innerWidth > 768) {
        let sparkleTimeout;
        document.addEventListener('mousemove', (e) => {
            clearTimeout(sparkleTimeout);
            sparkleTimeout = setTimeout(() => {
                if (Math.random() > 0.8) { // 20% chance
                    window.diwaliWelcome.createSparkleEffect(e);
                }
            }, 100);
        });
    }
});

// Service Worker registration for offline support (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}