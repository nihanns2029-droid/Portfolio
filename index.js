document.addEventListener('DOMContentLoaded', () => {
    // Initialize Feather Icons
    if (typeof feather !== 'undefined') {
        feather.replace();
    }

    // ==========================================================================
    // THEME CONFIGURATION (LIGHT / DARK SYSTEM)
    // ==========================================================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const toggleText = themeToggleBtn.querySelector('.toggle-text');

    // Check existing preference or default to light
    const currentTheme = localStorage.getItem('theme') || 'light';
    htmlElement.setAttribute('data-theme', currentTheme);
    updateThemeUI(currentTheme);

    themeToggleBtn.addEventListener('click', () => {
        const activeTheme = htmlElement.getAttribute('data-theme');
        const newTheme = activeTheme === 'light' ? 'dark' : 'light';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeUI(newTheme);
    });

    function updateThemeUI(theme) {
        if (theme === 'dark') {
            toggleText.textContent = 'MODE_LIGHT';
        } else {
            toggleText.textContent = 'MODE_DARK';
        }
    }

    // ==========================================================================
    // INTERSECTION OBSERVER: TABLE OF CONTENTS (TOC) & CORNER HUD SYNC
    // ==========================================================================
    const sections = document.querySelectorAll('header, section');
    const tocLinks = document.querySelectorAll('.toc-link');
    const hudReadingIndicator = document.getElementById('reading-indicator-section');

    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px', // Trigger when section covers viewport center
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                // Update Table of Contents highlights
                tocLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });

                // Update HUD Reading indicator text
                if (hudReadingIndicator) {
                    hudReadingIndicator.textContent = activeId.toUpperCase().replace('-', '_');
                }
            }
        });
    }, observerOptions);

    sections.forEach(section => sectionObserver.observe(section));

    // Smooth scroll offset adjustments for TOC navigation links
    tocLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 48; // HUD Bar height offset
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ==========================================================================
    // INTERSECTION OBSERVER: ANIMATING LEVEL BARS & GRAPHS
    // ==========================================================================
    const skillsSection = document.getElementById('skills');
    const skillBars = document.querySelectorAll('.skill-bar-inner');
    const levelColumns = document.querySelectorAll('.column-level-fill');

    const skillsObserverOptions = {
        root: null,
        threshold: 0.15
    };

    const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Animate horizontal bars
                skillBars.forEach(bar => {
                    const widthVal = bar.getAttribute('style').match(/width:\s*(\d+)%/)[1];
                    bar.style.width = '0%';
                    setTimeout(() => {
                        bar.style.width = `${widthVal}%`;
                    }, 50);
                });

                // Animate vertical level columns
                levelColumns.forEach(column => {
                    const heightVal = column.getAttribute('data-level');
                    column.style.height = '0%';
                    setTimeout(() => {
                        column.style.height = `${heightVal}%`;
                    }, 100);
                });

                // Unobserve after running animations
                skillsObserver.unobserve(entry.target);
            }
        });
    }, skillsObserverOptions);

    if (skillsSection) {
        skillsObserver.observe(skillsSection);
    }

    // ==========================================================================
    // VECTOR ART DYNAMIC GRAPHIC INTERACTION
    // ==========================================================================
    const graphicCell = document.querySelector('.graphic-cell');
    const svgGraphic = document.querySelector('.vector-grid-graphic');
    
    if (graphicCell && svgGraphic) {
        const nodes = svgGraphic.querySelectorAll('.svg-node');
        const edges = svgGraphic.querySelectorAll('.svg-edge');
        
        // Define default node positions
        const defaultPositions = [
            { x: 40, y: 40 },   // node 0
            { x: 100, y: 70 },  // node 1
            { x: 60, y: 140 },  // node 2
            { x: 160, y: 50 },  // node 3
            { x: 140, y: 130 }  // node 4
        ];

        // Animate node offsets on mouse move for visual depth
        graphicCell.addEventListener('mousemove', (e) => {
            const rect = svgGraphic.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            // Calculate normalized offset from graphic center (-0.5 to 0.5)
            const offsetX = (mouseX / rect.width) - 0.5;
            const offsetY = (mouseY / rect.height) - 0.5;
            
            // Apply slight displacement to svg elements
            nodes.forEach((node, index) => {
                const factor = (index + 1) * 6; // each node moves differently
                const newX = defaultPositions[index].x + (offsetX * factor);
                const newY = defaultPositions[index].y + (offsetY * factor);
                
                node.setAttribute('cx', newX);
                node.setAttribute('cy', newY);
            });

            // Update connecting line edges
            if (edges.length >= 6) {
                // Line 0: node0 -> node1
                updateEdge(edges[0], nodes[0], nodes[1]);
                // Line 1: node0 -> node2
                updateEdge(edges[1], nodes[0], nodes[2]);
                // Line 2: node1 -> node3
                updateEdge(edges[2], nodes[1], nodes[3]);
                // Line 3: node1 -> node4
                updateEdge(edges[3], nodes[1], nodes[4]);
                // Line 4: node2 -> node4
                updateEdge(edges[4], nodes[2], nodes[4]);
                // Line 5: node3 -> node4
                updateEdge(edges[5], nodes[3], nodes[4]);
            }
        });

        // Reset positions when mouse leaves cell
        graphicCell.addEventListener('mouseleave', () => {
            nodes.forEach((node, index) => {
                node.setAttribute('cx', defaultPositions[index].x);
                node.setAttribute('cy', defaultPositions[index].y);
            });

            if (edges.length >= 6) {
                updateEdge(edges[0], nodes[0], nodes[1]);
                updateEdge(edges[1], nodes[0], nodes[2]);
                updateEdge(edges[2], nodes[1], nodes[3]);
                updateEdge(edges[3], nodes[1], nodes[4]);
                updateEdge(edges[4], nodes[2], nodes[4]);
                updateEdge(edges[5], nodes[3], nodes[4]);
            }
        });
    }

    function updateEdge(edge, nodeA, nodeB) {
        edge.setAttribute('x1', nodeA.getAttribute('cx'));
        edge.setAttribute('y1', nodeA.getAttribute('cy'));
        edge.setAttribute('x2', nodeB.getAttribute('cx'));
        edge.setAttribute('y2', nodeB.getAttribute('cy'));
    }

    // ==========================================================================
    // BRUTALIST CONTACT FORM TRANSMISSION HANDLER
    // ==========================================================================
    const contactForm = document.getElementById('portfolio-contact-form');
    const formNotification = document.getElementById('form-notification');
    const submitBtn = contactForm ? contactForm.querySelector('.form-submit-btn') : null;
    const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Set state to loading
            submitBtn.disabled = true;
            if (btnText) btnText.textContent = 'TRANSMITTING_PACKETS...';
            
            // Collect Form Details
            const nameVal = document.getElementById('form-name').value;
            const emailVal = document.getElementById('form-email').value;
            const subjectVal = document.getElementById('form-subject').value;
            const messageVal = document.getElementById('form-message').value;

            // Simulate server network latency
            setTimeout(() => {
                // Show Success alert banner
                formNotification.className = 'form-notification success';
                formNotification.textContent = `SUCCESS // TRANSMISSION ACKNOWLEDGED. Thank you ${nameVal.toUpperCase()}, your message regarding "${subjectVal.toUpperCase()}" has been received.`;
                formNotification.classList.remove('hidden');

                // Restore Button configuration
                submitBtn.disabled = false;
                if (btnText) btnText.textContent = 'TRANSMIT INQUIRY';

                // Reset Form elements
                contactForm.reset();

                // Scroll slightly to notice notice
                formNotification.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

                // Clear success notification after 8 seconds
                setTimeout(() => {
                    formNotification.classList.add('hidden');
                }, 8000);

            }, 1800);
        });
    }
});
