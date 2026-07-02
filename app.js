/* AESTHETICA Cosmetic Dentistry Custom JavaScript */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. Navigation & Header Sticky Effects
    // ==========================================
    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Sticky header on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        highlightActiveSection();
    });

    // Mobile menu toggle
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('open');
        navMenu.classList.toggle('open');
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('open');
            navMenu.classList.remove('open');
        });
    });

    // Highlight active section in navigation
    const sections = document.querySelectorAll('section');
    function highlightActiveSection() {
        let scrollPosition = window.scrollY + 150;
        
        sections.forEach(section => {
            if (section.id) {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${section.id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            }
        });
    }

    // ==========================================
    // 2. Before/After Gallery Comparison Slider
    // ==========================================
    const comparisonSlider = document.getElementById('comparison-slider');
    const beforeWrapper = document.getElementById('before-wrapper');
    const dragHandle = document.getElementById('drag-handle');
    const beforeImg = beforeWrapper ? beforeWrapper.querySelector('.comparison-img') : null;

    if (comparisonSlider && beforeWrapper && dragHandle && beforeImg) {
        // Adjust before image dimensions when window resizes
        function adjustSliderDimensions() {
            const width = comparisonSlider.offsetWidth;
            beforeImg.style.width = `${width}px`;
        }
        
        window.addEventListener('resize', adjustSliderDimensions);
        adjustSliderDimensions();

        let isDragging = false;

        const updateSlider = (clientX) => {
            const rect = comparisonSlider.getBoundingClientRect();
            // Calculate percentage from 0 to 100
            let percentage = ((clientX - rect.left) / rect.width) * 100;
            
            // Constrain limits
            if (percentage < 0) percentage = 0;
            if (percentage > 100) percentage = 100;
            
            // Set CSS styles
            beforeWrapper.style.width = `${percentage}%`;
            dragHandle.style.left = `${percentage}%`;
        };

        // Desktop mouse actions
        comparisonSlider.addEventListener('mousedown', (e) => {
            isDragging = true;
            updateSlider(e.clientX);
            e.preventDefault();
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            updateSlider(e.clientX);
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // Mobile touch actions
        comparisonSlider.addEventListener('touchstart', (e) => {
            isDragging = true;
            updateSlider(e.touches[0].clientX);
        });

        window.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            updateSlider(e.touches[0].clientX);
        });

        window.addEventListener('touchend', () => {
            isDragging = false;
        });
    }

    // ==========================================
    // 3. Interactive Virtual Smile Visualizer
    // ==========================================
    const visualizerImg = document.getElementById('visualizer-img');
    const visualizerCanvas = document.getElementById('visualizer-canvas');
    const whiteningSlider = document.getElementById('whitening-slider');
    const whiteningVal = document.getElementById('whitening-val');
    const veneerToggle = document.getElementById('veneer-toggle');
    const alignerToggle = document.getElementById('aligner-toggle');
    const alignerPath = document.getElementById('aligner-path');
    const shapeButtons = document.querySelectorAll('.shape-btn');
    const photoUpload = document.getElementById('user-photo-upload');
    const resetVisualizer = document.getElementById('reset-visualizer');
    
    // Calibration for custom photo
    const calibrationOverlay = document.getElementById('calibration-overlay');
    const cropMarker = document.getElementById('crop-marker');
    const applyCalibration = document.getElementById('apply-calibration-btn');
    const visualizerWorkspace = document.getElementById('visualizer-workspace');

    let currentShape = 'natural';
    let customMaskCoords = null; // Stored oval mask when user uploads image
    let isCustomImage = false;

    // Default model coordinates (normalized for a 500x500 box)
    const baseTeethCoordinates = [
        { x: 215, y: 280 },
        { x: 225, y: 274 },
        { x: 235, y: 271 },
        { x: 250, y: 271 },
        { x: 265, y: 271 },
        { x: 275, y: 274 },
        { x: 285, y: 280 },
        { x: 276, y: 298 },
        { x: 250, y: 294 },
        { x: 224, y: 298 }
    ];

    if (visualizerCanvas && visualizerImg) {
        const ctx = visualizerCanvas.getContext('2d');

        // Fit canvas to display dimensions
        function resizeCanvas() {
            visualizerCanvas.width = visualizerImg.clientWidth;
            visualizerCanvas.height = visualizerImg.clientHeight;
            drawVisualizerEffects();
        }

        visualizerImg.addEventListener('load', resizeCanvas);
        window.addEventListener('resize', resizeCanvas);
        
        // In case image is already cached/loaded
        if (visualizerImg.complete) {
            resizeCanvas();
        }

        // Master draw function
        function drawVisualizerEffects() {
            if (!ctx) return;
            const w = visualizerCanvas.width;
            const h = visualizerCanvas.height;

            // Clear previous edits
            ctx.clearRect(0, 0, w, h);

            // Fetch current settings
            const whiteningPct = whiteningSlider.value;
            whiteningVal.textContent = `${whiteningPct}%`;
            
            const veneersOn = veneerToggle.checked;
            
            // Draw masking & teeth effects
            ctx.save();
            
            // Create path shape
            ctx.beginPath();
            
            if (isCustomImage && customMaskCoords) {
                // If custom image, scale custom oval marker coordinates to canvas sizes
                const ovalX = customMaskCoords.x * w;
                const ovalY = customMaskCoords.y * h;
                const ovalR1 = customMaskCoords.w * w / 2;
                const ovalR2 = customMaskCoords.h * h / 2;
                ctx.ellipse(ovalX, ovalY, ovalR1, ovalR2, 0, 0, 2 * Math.PI);
            } else {
                // If default model, draw detailed polygonal teeth boundary
                const startPoint = scalePoint(baseTeethCoordinates[0], w, h);
                ctx.moveTo(startPoint.x, startPoint.y);
                for (let i = 1; i < baseTeethCoordinates.length; i++) {
                    const pt = scalePoint(baseTeethCoordinates[i], w, h);
                    ctx.lineTo(pt.x, pt.y);
                }
                ctx.closePath();
            }

            // Clip drawing inside teeth region
            ctx.clip();

            // 1. Apply Whitening
            if (whiteningPct > 0) {
                ctx.fillStyle = `rgba(255, 255, 255, ${whiteningPct / 140})`;
                ctx.globalCompositeOperation = 'overlay';
                ctx.fill();
                
                // Extra color-dodge for pearlescent sparkle
                ctx.fillStyle = `rgba(255, 255, 255, ${whiteningPct / 250})`;
                ctx.globalCompositeOperation = 'color-dodge';
                ctx.fill();
            }

            // 2. Draw Veneer structure overlay (if enabled)
            if (veneersOn) {
                ctx.globalCompositeOperation = 'source-over';
                
                // Bright white pearly fill
                ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
                ctx.fill();
                
                // Draw individual teeth dividers/borders based on style shape
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
                ctx.lineWidth = 1.5;
                
                // Veneers highlight shine
                const gradient = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.6);
                gradient.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
                gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.95)');
                gradient.addColorStop(1, 'rgba(240, 240, 245, 0.85)');
                ctx.fillStyle = gradient;
                ctx.fill();

                // Draw teeth outlines depending on selection
                drawTeethGuides(ctx, w, h);
            }

            ctx.restore();
        }

        // Scale point helper from 500x500 normalized bounds to canvas bounds
        function scalePoint(pt, canvasW, canvasH) {
            return {
                x: (pt.x / 500) * canvasW,
                y: (pt.y / 500) * canvasH
            };
        }

        // Draw structural vertical lines for veneer alignment
        function drawTeethGuides(context, width, height) {
            let leftBoundary, rightBoundary, centerLineYStart, centerLineYEnd;

            if (isCustomImage && customMaskCoords) {
                const ovalX = customMaskCoords.x * width;
                const ovalY = customMaskCoords.y * height;
                const ovalW = customMaskCoords.w * width;
                const ovalH = customMaskCoords.h * height;
                leftBoundary = ovalX - ovalW/2;
                rightBoundary = ovalX + ovalW/2;
                centerLineYStart = ovalY - ovalH/2;
                centerLineYEnd = ovalY + ovalH/2;
            } else {
                leftBoundary = (215 / 500) * width;
                rightBoundary = (285 / 500) * width;
                centerLineYStart = (271 / 500) * height;
                centerLineYEnd = (298 / 500) * height;
            }

            const teethWidth = rightBoundary - leftBoundary;
            const teethCount = 6; // 6 main front veneers
            const toothWidth = teethWidth / teethCount;

            context.beginPath();
            
            // Draw vertical division lines between the teeth
            for (let i = 1; i < teethCount; i++) {
                const x = leftBoundary + (i * toothWidth);
                context.moveTo(x, centerLineYStart - 10);
                context.lineTo(x, centerLineYEnd + 10);
            }

            // Draw horizontal biting edge details based on shape
            context.strokeStyle = 'rgba(0, 0, 0, 0.12)';
            context.stroke();

            // Render shape details (e.g. rounded edges for oval)
            if (currentShape === 'oval') {
                context.beginPath();
                for (let i = 0; i < teethCount; i++) {
                    const x = leftBoundary + (i * toothWidth) + toothWidth/2;
                    context.arc(x, centerLineYEnd - 2, toothWidth/3, 0, Math.PI);
                }
                context.fillStyle = 'rgba(0, 0, 0, 0.05)';
                context.strokeStyle = 'rgba(0, 0, 0, 0.1)';
                context.stroke();
            } else if (currentShape === 'natural') {
                context.beginPath();
                for (let i = 0; i < teethCount; i++) {
                    const x = leftBoundary + (i * toothWidth) + toothWidth/2;
                    context.arc(x, centerLineYEnd - 1, toothWidth/4, 0, Math.PI);
                }
                context.strokeStyle = 'rgba(0, 0, 0, 0.05)';
                context.stroke();
            }
        }

        // Add event listeners to redraw on control changes
        whiteningSlider.addEventListener('input', drawVisualizerEffects);
        veneerToggle.addEventListener('change', drawVisualizerEffects);
        
        alignerToggle.addEventListener('change', () => {
            if (alignerToggle.checked) {
                alignerPath.style.display = 'block';
            } else {
                alignerPath.style.display = 'none';
            }
        });

        // Shape Button clicks
        shapeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                shapeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentShape = btn.dataset.shape;
                
                // If veneers is not checked, automatically check it to showcase change
                if (!veneerToggle.checked) {
                    veneerToggle.checked = true;
                }
                drawVisualizerEffects();
            });
        });

        // ==========================================
        // 4. Custom Photo Upload & Calibration
        // ==========================================
        let isDraggingMarker = false;
        let startX, startY;
        let markerX = 170, markerY = 210, markerW = 160, markerH = 80;

        photoUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    visualizerImg.src = event.target.result;
                    isCustomImage = true;
                    alignerPath.style.display = 'none'; // Hide aligner for custom upload
                    alignerToggle.checked = false;
                    
                    // Show calibration screen
                    calibrationOverlay.style.display = 'flex';
                    resetVisualizer.style.display = 'inline-block';
                    
                    // Set marker default position
                    cropMarker.style.left = `${markerX}px`;
                    cropMarker.style.top = `${markerY}px`;
                    cropMarker.style.width = `${markerW}px`;
                    cropMarker.style.height = `${markerH}px`;
                };
                reader.readAsDataURL(file);
            }
        });

        // Draggable Calibration Marker
        cropMarker.addEventListener('mousedown', (e) => {
            isDraggingMarker = true;
            startX = e.clientX - cropMarker.offsetLeft;
            startY = e.clientY - cropMarker.offsetTop;
            e.preventDefault();
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDraggingMarker) return;
            const workspaceRect = visualizerWorkspace.getBoundingClientRect();
            
            let x = e.clientX - workspaceRect.left - startX;
            let y = e.clientY - workspaceRect.top - startY;
            
            // Bound checking
            if (x < 0) x = 0;
            if (y < 0) y = 0;
            if (x + cropMarker.offsetWidth > workspaceRect.width) {
                x = workspaceRect.width - cropMarker.offsetWidth;
            }
            if (y + cropMarker.offsetHeight > workspaceRect.height) {
                y = workspaceRect.height - cropMarker.offsetHeight;
            }

            cropMarker.style.left = `${x}px`;
            cropMarker.style.top = `${y}px`;
        });

        window.addEventListener('mouseup', () => {
            isDraggingMarker = false;
        });

        // Touch support for marker drag
        cropMarker.addEventListener('touchstart', (e) => {
            isDraggingMarker = true;
            const rect = cropMarker.getBoundingClientRect();
            startX = e.touches[0].clientX - rect.left;
            startY = e.touches[0].clientY - rect.top;
        });

        window.addEventListener('touchmove', (e) => {
            if (!isDraggingMarker) return;
            const workspaceRect = visualizerWorkspace.getBoundingClientRect();
            const touch = e.touches[0];
            
            let x = touch.clientX - workspaceRect.left - startX;
            let y = touch.clientY - workspaceRect.top - startY;
            
            if (x < 0) x = 0;
            if (y < 0) y = 0;
            if (x + cropMarker.offsetWidth > workspaceRect.width) {
                x = workspaceRect.width - cropMarker.offsetWidth;
            }
            if (y + cropMarker.offsetHeight > workspaceRect.height) {
                y = workspaceRect.height - cropMarker.offsetHeight;
            }

            cropMarker.style.left = `${x}px`;
            cropMarker.style.top = `${y}px`;
        });

        window.addEventListener('touchend', () => {
            isDraggingMarker = false;
        });

        // Apply Custom Mask Calibration
        applyCalibration.addEventListener('click', () => {
            const workspaceRect = visualizerWorkspace.getBoundingClientRect();
            const left = cropMarker.offsetLeft;
            const top = cropMarker.offsetTop;
            const w = cropMarker.offsetWidth;
            const h = cropMarker.offsetHeight;
            
            // Calculate proportional oval mask details (0 to 1 scale relative to workspace size)
            customMaskCoords = {
                x: (left + w/2) / workspaceRect.width,
                y: (top + h/2) / workspaceRect.height,
                w: w / workspaceRect.width,
                h: h / workspaceRect.height
            };

            calibrationOverlay.style.display = 'none';
            drawVisualizerEffects();
        });

        // Reset visualizer to default demo model
        resetVisualizer.addEventListener('click', () => {
            visualizerImg.src = 'assets/model.jpg';
            isCustomImage = false;
            customMaskCoords = null;
            resetVisualizer.style.display = 'none';
            calibrationOverlay.style.display = 'none';
            photoUpload.value = ''; // Reset input
            
            // Reset sliders & toggles
            whiteningSlider.value = 30;
            veneerToggle.checked = false;
            alignerToggle.checked = false;
            alignerPath.style.display = 'none';
            
            drawVisualizerEffects();
        });
    }

    // ==========================================
    // 5. Multi-Step Appointment Booking Form
    // ==========================================
    const bookingForm = document.getElementById('booking-form');
    const formSteps = document.querySelectorAll('.form-step-pane');
    const stepIndicators = document.querySelectorAll('.step-indicator');
    const progressBar = document.getElementById('booking-progress');
    
    const nextBtns = document.querySelectorAll('.next-step-btn');
    const prevBtns = document.querySelectorAll('.prev-step-btn');
    const resetBookingBtn = document.getElementById('reset-booking-btn');

    let currentStep = 1;

    // Set minimum date input to today
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        dateInput.value = today;
    }

    function updateFormSteps() {
        // Show/hide steps
        formSteps.forEach(step => {
            step.classList.remove('active');
            if (parseInt(step.dataset.step) === currentStep) {
                step.classList.add('active');
            }
        });

        // Update indicator dots state
        stepIndicators.forEach(indicator => {
            const stepNum = parseInt(indicator.dataset.step);
            indicator.classList.remove('active', 'completed');
            
            if (stepNum === currentStep) {
                indicator.classList.add('active');
            } else if (stepNum < currentStep) {
                indicator.classList.add('completed');
            }
        });

        // Update progress bar width
        const progressPct = ((currentStep - 1) / (stepIndicators.length - 1)) * 100;
        progressBar.style.width = `${progressPct}%`;
    }

    // Validation functions for each step
    function validateStep(step) {
        if (step === 1) {
            // Radio checked? (Service is pre-selected by default)
            const serviceChecked = document.querySelector('input[name="booking-service"]:checked');
            return !!serviceChecked;
        }
        if (step === 2) {
            // Date chosen and valid? Time slots selected?
            const dateVal = dateInput.value;
            const timeChecked = document.querySelector('input[name="booking-time"]:checked');
            
            if (!dateVal) {
                dateInput.style.borderColor = 'red';
                return false;
            } else {
                dateInput.style.borderColor = '';
            }
            return !!timeChecked;
        }
        if (step === 3) {
            // Name, email and phone check
            const nameInput = document.getElementById('booking-name');
            const emailInput = document.getElementById('booking-email');
            const phoneInput = document.getElementById('booking-phone');
            
            let isValid = true;

            if (!nameInput.value.trim()) {
                nameInput.style.borderColor = 'red';
                isValid = false;
            } else {
                nameInput.style.borderColor = '';
            }

            if (!emailInput.value.trim() || !validateEmail(emailInput.value)) {
                emailInput.style.borderColor = 'red';
                isValid = false;
            } else {
                emailInput.style.borderColor = '';
            }

            if (!phoneInput.value.trim()) {
                phoneInput.style.borderColor = 'red';
                isValid = false;
            } else {
                phoneInput.style.borderColor = '';
            }

            return isValid;
        }
        return true;
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Navigation buttons binding
    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (validateStep(currentStep)) {
                currentStep++;
                updateFormSteps();
            }
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentStep--;
            updateFormSteps();
        });
    });

    // Form Submission (Triggered at Step 3 confirmation)
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (validateStep(3)) {
                // Populate Confirmation Summary Screen (Step 4)
                const name = document.getElementById('booking-name').value;
                const service = document.querySelector('input[name="booking-service"]:checked').value;
                const dateVal = dateInput.value;
                const timeVal = document.querySelector('input[name="booking-time"]:checked').value;
                
                // Format Date nicely
                const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
                const formattedDate = new Date(dateVal).toLocaleDateString('en-US', options);

                // Update text elements
                document.getElementById('summary-name').textContent = name;
                document.getElementById('summary-service').textContent = service;
                document.getElementById('summary-date').textContent = formattedDate;
                document.getElementById('summary-time').textContent = timeVal;

                // Move to step 4
                currentStep = 4;
                updateFormSteps();
            }
        });
    }

    // Reset Form button
    if (resetBookingBtn) {
        resetBookingBtn.addEventListener('click', () => {
            bookingForm.reset();
            
            // Re-apply today date limit
            if (dateInput) {
                dateInput.value = new Date().toISOString().split('T')[0];
            }
            
            currentStep = 1;
            updateFormSteps();
        });
    }

    // ==========================================
    // 6. Testimonial Carousel
    // ==========================================
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.carousel-dots .dot');
    let currentSlide = 0;
    let carouselInterval;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        currentSlide = index;
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    function nextSlide() {
        let next = (currentSlide + 1) % slides.length;
        showSlide(next);
    }

    function startCarouselTimer() {
        clearInterval(carouselInterval);
        carouselInterval = setInterval(nextSlide, 5000);
    }

    // Dot navigation
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const slideIndex = parseInt(dot.dataset.slide);
            showSlide(slideIndex);
            startCarouselTimer(); // Reset timer on interaction
        });
    });

    // Start auto carousel
    if (slides.length > 0) {
        startCarouselTimer();
    }

    // ==========================================
    // 7. Widget Autoplay/Intro Animations (Scroll-triggered)
    // ==========================================
    // Visualizer Intro Demo
    let visualizerDemoStarted = false;
    function playVisualizerIntro() {
        if (visualizerDemoStarted || isCustomImage) return;
        visualizerDemoStarted = true;

        let val = 30;
        let target = 80;
        let ascending = true;
        
        function tick() {
            if (isCustomImage) return;
            
            if (ascending) {
                val += 1.2;
                if (val >= target) {
                    val = target;
                    ascending = false;
                    veneerToggle.checked = true;
                }
            } else {
                val -= 1.2;
                if (val <= 30) {
                    val = 30;
                    whiteningSlider.value = 30;
                    veneerToggle.checked = false;
                    drawVisualizerEffects();
                    return;
                }
            }
            
            whiteningSlider.value = Math.round(val);
            drawVisualizerEffects();
            requestAnimationFrame(tick);
        }
        
        tick();
    }

    // Before/After comparison slider Intro Demo
    let comparisonDemoStarted = false;
    function playComparisonIntro() {
        if (comparisonDemoStarted) return;
        comparisonDemoStarted = true;

        let pct = 50;
        let direction = -1;
        
        function tick() {
            if (direction === -1) {
                pct -= 0.5;
                if (pct <= 30) {
                    direction = 1;
                }
            } else if (direction === 1) {
                pct += 0.5;
                if (pct >= 70) {
                    direction = 2;
                }
            } else if (direction === 2) {
                pct -= 0.5;
                if (pct <= 50) {
                    pct = 50;
                    beforeWrapper.style.width = '50%';
                    dragHandle.style.left = '50%';
                    return;
                }
            }

            beforeWrapper.style.width = `${pct}%`;
            dragHandle.style.left = `${pct}%`;
            requestAnimationFrame(tick);
        }

        tick();
    }

    // Set up scroll-monitoring using IntersectionObserver
    if ('IntersectionObserver' in window) {
        // Scroll Reveal Observer
        const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach(el => {
            revealObserver.observe(el);
        });

        // Widget animations observers
        const visualizerObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    playVisualizerIntro();
                    visualizerObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.25 });

        const visualizerSection = document.getElementById('visualizer');
        if (visualizerSection) {
            visualizerObserver.observe(visualizerSection);
        }

        const comparisonObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    playComparisonIntro();
                    comparisonObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.25 });

        const comparisonSliderSection = document.getElementById('comparison-slider');
        if (comparisonSliderSection) {
            comparisonObserver.observe(comparisonSliderSection);
        }
    } else {
        setTimeout(playVisualizerIntro, 1500);
        setTimeout(playComparisonIntro, 2000);
        document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
            el.classList.add('active');
        });
    }
});
