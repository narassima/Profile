document.addEventListener('DOMContentLoaded', () => {

    // ── Mobile/Tabs Menu Dropdown Toggle ────────────────────────
    const tabsDropdownToggle = document.getElementById('tabs-dropdown-toggle');
    const navDropdownMenu = document.getElementById('nav-dropdown-menu');
    
    if (tabsDropdownToggle && navDropdownMenu) {
        tabsDropdownToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navDropdownMenu.style.display === 'block';
            navDropdownMenu.style.display = isOpen ? 'none' : 'block';
        });
        
        document.addEventListener('click', (e) => {
            if (!navDropdownMenu.contains(e.target) && e.target !== tabsDropdownToggle) {
                navDropdownMenu.style.display = 'none';
            }
        });
    }

    // ── Page Navigation (Syncing Horizontal & Dropdown links) ─────
    const navLinks = document.querySelectorAll('.nav-link');
    const dropdownLinks = document.querySelectorAll('.dropdown-link');
    const sections = document.querySelectorAll('.page-section');

    // ── Sliding selection indicator for the header nav ───────────
    // One bar that glides from the old tab to the new one, instead of a
    // per-link marker that just blinks off here and on there.
    const navScrollEl = document.getElementById('nav-links-scrollable');
    let navSlider = null;
    if (navScrollEl) {
        navSlider = document.createElement('span');
        navSlider.className = 'nav-slider';
        navScrollEl.appendChild(navSlider);
    }
    const positionNavSlider = (animate = true) => {
        if (!navScrollEl || !navSlider) return;
        const active = navScrollEl.querySelector('.nav-link.active');
        if (!active) { navSlider.style.opacity = '0'; return; }
        if (!animate) navSlider.style.transition = 'none';
        navSlider.style.transform = 'translateX(' + active.offsetLeft + 'px)';
        navSlider.style.width = active.offsetWidth + 'px';
        navSlider.style.opacity = '1';
        if (!animate) {
            void navSlider.offsetWidth; // flush, then restore the transition
            navSlider.style.transition = '';
        }
    };

    const activateTab = (targetId) => {
        // Sync active class on nav links
        navLinks.forEach(l => {
            if (l.getAttribute('data-target') === targetId) {
                l.classList.add('active');
                // Scroll horizontal container to keep it in view
                const navScrollLinks = document.getElementById('nav-links-scrollable');
                if (navScrollLinks) {
                    const containerWidth = navScrollLinks.clientWidth;
                    const linkLeft = l.offsetLeft;
                    const linkWidth = l.clientWidth;
                    const targetScroll = linkLeft - (containerWidth / 2) + (linkWidth / 2);
                    navScrollLinks.scrollTo({ left: targetScroll, behavior: 'smooth' });
                }
            } else {
                l.classList.remove('active');
            }
        });

        // Glide the selection bar to the newly-active tab
        positionNavSlider(true);

        // Sync active class on dropdown links
        dropdownLinks.forEach(dl => {
            if (dl.getAttribute('data-target') === targetId) {
                dl.classList.add('active');
            } else {
                dl.classList.remove('active');
            }
        });

        // Reset scroll FIRST and instantly — a concurrent smooth-scroll
        // animation fights the section transition.
        window.scrollTo({ top: 0 });

        // Seamless cross-dissolve: the outgoing section is held on top
        // (CSS .section-exit) fading out, while the incoming section fades
        // in beneath it. .main-content's height is pinned for the duration
        // so pulling the outgoing section out of flow can't collapse the
        // page — that collapse is what looked like a flicker.
        const incomingSection = document.getElementById(targetId);
        const outgoingSection = document.querySelector('.page-section.active-section');
        const mainEl = document.querySelector('.main-content');

        if (incomingSection && incomingSection !== outgoingSection) {
            if (mainEl && outgoingSection) {
                mainEl.style.minHeight = outgoingSection.offsetHeight + 'px';
            }

            // Clear any section still mid-exit from a rapid switch.
            sections.forEach(sec => {
                if (sec !== incomingSection) sec.classList.remove('active-section');
                if (sec !== outgoingSection) sec.classList.remove('section-exit');
            });

            if (outgoingSection) {
                outgoingSection.classList.add('section-exit');
                const finishExit = () => {
                    outgoingSection.classList.remove('section-exit');
                    // release the height lock only once nothing is still exiting
                    if (mainEl && !document.querySelector('.page-section.section-exit')) {
                        mainEl.style.minHeight = '';
                    }
                };
                outgoingSection.addEventListener('animationend', finishExit, { once: true });
                setTimeout(finishExit, 600); // safety net if animationend doesn't fire
            } else if (mainEl) {
                mainEl.style.minHeight = '';
            }

            void incomingSection.offsetWidth; // restart the incoming animation
            incomingSection.classList.add('active-section');
        }

        // Hide dropdown menu
        if (navDropdownMenu) {
            navDropdownMenu.style.display = 'none';
        }
    };

    // Bind horizontal links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('data-target');
            if (targetId) {
                e.preventDefault();
                activateTab(targetId);
            }
        });
    });

    // Bind dropdown links
    dropdownLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('data-target');
            if (targetId) {
                e.preventDefault();
                activateTab(targetId);
            }
        });
    });

    // Place the selection bar under the initial tab (snap, don't glide),
    // and re-place it once web fonts load / the window resizes, since
    // those change link widths.
    positionNavSlider(false);
    requestAnimationFrame(() => positionNavSlider(false));
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => positionNavSlider(false));
    }
    window.addEventListener('resize', () => positionNavSlider(false));

    // ── Publications Inner Tabs ──────────────────────────────────
    const pubTabs = document.querySelectorAll('.tab-btn');
    const pubContents = document.querySelectorAll('.tab-content');

    pubTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetContent = tab.getAttribute('data-tab');
            pubTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            pubContents.forEach(c => c.classList.remove('active'));
            const tc = document.getElementById(`tab-${targetContent}`);
            if (tc) tc.classList.add('active');
        });
    });

    // ── Helper: render one publication in APA style ──────────────
    const renderPublication = (pub, index) => {
        const url = (pub.url || '').trim();
        const authors = (pub.authors || '').trim();
        const year    = (pub.year    || '').trim();
        const title   = (pub.title   || '').trim();
        const journal = (pub.journal || '').trim();
        const journalFormatted = journal.endsWith('.') ? journal : journal + '.';
        
        const hasValidUrl = url.startsWith('http');
        const titleHtml = hasValidUrl 
            ? `<a href="${url}" target="_blank" class="pub-link">${title}</a>` 
            : `<strong class="pub-title-plain" style="color: var(--text-primary); font-weight: 600;">${title}</strong>`;

        return `
            <div class="publication-item hover-lift">
                <p class="pub-apa">
                    <strong>${index}.</strong> ${authors} (${year}).
                    ${titleHtml}.
                    <i>${journalFormatted}</i>
                </p>
            </div>`;
    };

    // ── Publications Search, Filtering & Render ──────────────────
    // publications is an object: { journals: [], conferences: [], books: [], bookChapters: [], copyrights: [] }
    const pubs = portfolioData.publications || {};
    
    // Hold raw data globally for search filter access
    const rawJournals = Array.isArray(pubs.journals) ? pubs.journals : [];
    const sortedJournals = [...rawJournals].sort((a, b) => (parseInt(b.year) || 0) - (parseInt(a.year) || 0));
    const rawConfs = Array.isArray(pubs.conferences) ? pubs.conferences : [];
    const rawBooks = Array.isArray(pubs.books) ? pubs.books : [];
    const rawChapters = Array.isArray(pubs.bookChapters) ? pubs.bookChapters : [];
    const rawCopyrights = Array.isArray(pubs.copyrights) ? pubs.copyrights : [];

    const allPublications = [
        ...rawJournals,
        ...rawConfs,
        ...rawBooks,
        ...rawChapters,
        ...rawCopyrights
    ];

    const journalsList = document.getElementById('journal-list');
    const journalPagination = document.getElementById('journal-pagination');
    const conferenceList = document.getElementById('conference-list');
    const bookList = document.getElementById('book-list');
    const bookChaptersList = document.getElementById('bookChapters-list');
    const copyrightsList = document.getElementById('copyrights-list');
    
    const pubSearch = document.getElementById('pub-search');
    const pubSearchClear = document.getElementById('pub-search-clear');

    if (journalPagination) journalPagination.style.display = 'none';

    // Core Dynamic Filter and Rendering function
    const filterAndRenderPublications = () => {
        const query = (pubSearch ? pubSearch.value : '').toLowerCase().trim();
        
        if (pubSearchClear) {
            pubSearchClear.style.display = query.length > 0 ? 'block' : 'none';
        }

        const matchesQuery = (pub) => {
            if (query.startsWith('year:')) {
                const targetYear = query.replace('year:', '').trim();
                return String(pub.year || '') === targetYear;
            }
            return (pub.title || '').toLowerCase().includes(query) ||
                   (pub.authors || '').toLowerCase().includes(query) ||
                   (pub.journal || '').toLowerCase().includes(query) ||
                   String(pub.year || '').toLowerCase().includes(query);
        };

        // 1. Journals tab
        if (journalsList) {
            const filtered = sortedJournals.filter(matchesQuery);
            if (filtered.length === 0) {
                journalsList.innerHTML = '<p style="color:var(--text-secondary);padding:3rem;text-align:center;font-style:italic;"><i class="fas fa-search-minus" style="font-size:1.8rem;display:block;margin-bottom:0.75rem;color:var(--primary-color);"></i> No journals matching your search.</p>';
            } else {
                journalsList.innerHTML = '';
                filtered.forEach((pub, i) => { journalsList.innerHTML += renderPublication(pub, i + 1); });
            }
        }

        // 2. Conferences tab
        if (conferenceList) {
            const filtered = rawConfs.filter(matchesQuery);
            if (filtered.length === 0) {
                conferenceList.innerHTML = '<p style="color:var(--text-secondary);padding:3rem;text-align:center;font-style:italic;"><i class="fas fa-search-minus" style="font-size:1.8rem;display:block;margin-bottom:0.75rem;color:var(--primary-color);"></i> No conferences matching your search.</p>';
            } else {
                conferenceList.innerHTML = '';
                filtered.forEach((pub, i) => { conferenceList.innerHTML += renderPublication(pub, i + 1); });
            }
        }

        // 3. Books tab
        if (bookList) {
            const filtered = rawBooks.filter(matchesQuery);
            if (filtered.length === 0) {
                bookList.innerHTML = '<p style="color:var(--text-secondary);padding:3rem;text-align:center;font-style:italic;"><i class="fas fa-search-minus" style="font-size:1.8rem;display:block;margin-bottom:0.75rem;color:var(--primary-color);"></i> No books matching your search.</p>';
            } else {
                bookList.innerHTML = '';
                filtered.forEach((pub, i) => { bookList.innerHTML += renderPublication(pub, i + 1); });
            }
        }

        // 4. Book Chapters tab
        if (bookChaptersList) {
            const filtered = rawChapters.filter(matchesQuery);
            if (filtered.length === 0) {
                bookChaptersList.innerHTML = '<p style="color:var(--text-secondary);padding:3rem;text-align:center;font-style:italic;"><i class="fas fa-search-minus" style="font-size:1.8rem;display:block;margin-bottom:0.75rem;color:var(--primary-color);"></i> No book chapters matching your search.</p>';
            } else {
                bookChaptersList.innerHTML = '';
                filtered.forEach((pub, i) => { bookChaptersList.innerHTML += renderPublication(pub, i + 1); });
            }
        }

        // 5. Copyrights tab
        if (copyrightsList) {
            const filtered = rawCopyrights.filter(matchesQuery);
            if (filtered.length === 0) {
                copyrightsList.innerHTML = '<p style="color:var(--text-secondary);padding:3rem;text-align:center;font-style:italic;"><i class="fas fa-search-minus" style="font-size:1.8rem;display:block;margin-bottom:0.75rem;color:var(--primary-color);"></i> No copyrights matching your search.</p>';
            } else {
                copyrightsList.innerHTML = '';
                filtered.forEach((pub, i) => { copyrightsList.innerHTML += renderPublication(pub, i + 1); });
            }
        }
    };

    // Initial load
    filterAndRenderPublications();

    // Hook search event listeners
    if (pubSearch) {
        pubSearch.addEventListener('input', filterAndRenderPublications);
    }
    if (pubSearchClear) {
        pubSearchClear.addEventListener('click', () => {
            pubSearch.value = '';
            filterAndRenderPublications();
            pubSearch.focus();
        });
    }

    // ── Render Course Outlines (Teaching tab) ────────────────────
    const courseTopicsList = document.getElementById('course-topics-list');
    if (courseTopicsList && portfolioData.courseOutlines) {
        portfolioData.courseOutlines.forEach(outline => {
            const topicsHtml = (outline.topics || []).map(t => `<li>${t}</li>`).join('');
            const descHtml = outline.description
                ? `<p class="course-topic-desc" style="font-style:italic;color:var(--text-secondary);margin-bottom:0.75rem;font-size:0.95rem;">${outline.description}</p>`
                : '';
            courseTopicsList.innerHTML += `
                <div class="course-topic-card">
                    <h4>${outline.course}</h4>
                    ${descHtml}
                    <ul class="course-topics-list">${topicsHtml}</ul>
                    ${outline.learn ? `<a class="learn-link" href="learn/index.html#/${outline.learn}">Open the interactive abstracts</a>` : ''}
                </div>`;
        });
    }

    // ── Render Teaching Courses Table & Dropdown Filter ──────────
    const coursesTable = document.querySelector('#courses-table tbody');
    const courseFilter = document.getElementById('course-filter');
    if (coursesTable && portfolioData.teaching) {
        const groupedCourses = {};
        portfolioData.teaching.forEach(course => {
            if (!groupedCourses[course.course]) groupedCourses[course.course] = [];
            groupedCourses[course.course].push(course);
        });

        // 1. Populate Dropdown Select Menu
        if (courseFilter) {
            Object.keys(groupedCourses).sort().forEach(courseName => {
                const opt = document.createElement('option');
                opt.value = courseName;
                opt.textContent = courseName;
                courseFilter.appendChild(opt);
            });
        }

        // 2. Render Function
        const renderCoursesTable = (selectedCourse) => {
            coursesTable.innerHTML = '';
            
            if (selectedCourse === 'select') {
                coursesTable.innerHTML = `
                    <tr>
                        <td colspan="3" style="text-align: center; color: var(--text-secondary); font-style: italic; padding: 2rem; font-size: 0.95rem;">
                            <i class="fas fa-hand-pointer" style="margin-right: 0.5rem; color: var(--primary-color);"></i> Please select a course from the dropdown menu to view term feedback scores.
                        </td>
                    </tr>`;
                return;
            }
            
            Object.keys(groupedCourses).forEach(courseName => {
                if (selectedCourse !== 'all' && courseName !== selectedCourse) {
                    return; // Skip if filter is set and doesn't match
                }
                
                const feedbacks = groupedCourses[courseName];
                feedbacks.forEach((course, index) => {
                    if (index === 0) {
                        coursesTable.innerHTML += `
                            <tr>
                                <td rowspan="${feedbacks.length}"><strong>${courseName}</strong></td>
                                <td>${course.term}</td>
                                <td><span class="score-badge">${course.score}</span></td>
                            </tr>`;
                    } else {
                        coursesTable.innerHTML += `
                            <tr>
                                <td>${course.term}</td>
                                <td><span class="score-badge">${course.score}</span></td>
                            </tr>`;
                    }
                });
            });
        };

        // Initial Render
        renderCoursesTable('select');

        // Dropdown Event Listener
        if (courseFilter) {
            courseFilter.addEventListener('change', (e) => {
                renderCoursesTable(e.target.value);
            });
        }
    }

    // ── Render Word Cloud ────────────────────────────────────────
    const wordCloud = document.getElementById('word-cloud');
    if (wordCloud && portfolioData.feedbackWords) {
        const maxCount = Math.max(...portfolioData.feedbackWords.map(w => w.count));
        const minCount = Math.min(...portfolioData.feedbackWords.map(w => w.count));
        const colors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853', '#202124'];
        portfolioData.feedbackWords.forEach(wordObj => {
            const scale = (wordObj.count - minCount) / (maxCount - minCount || 1);
            const fontSize = (scale * 1.6) + 0.9;
            const span = document.createElement('span');
            span.className = 'word-tag';
            span.textContent = wordObj.text;
            span.style.fontSize = `${fontSize}rem`;
            span.style.color = colors[Math.floor(Math.random() * colors.length)];
            span.style.opacity = Math.random() * 0.3 + 0.7;
            span.style.animationDelay = `${Math.random() * 0.8}s`;
            wordCloud.appendChild(span);
        });
    }

    // ── Render Testimonials: filter by area ──
    const quoteBox = document.getElementById('testimonials-container');
    const quoteFilter = document.getElementById('testimonials-filter');
    if (quoteBox && quoteFilter && portfolioData.testimonials) {
        const areas = [['all', 'All'], ['ops', 'Operations & Supply Chain'], ['sim', 'Simulation & Optimisation'], ['ai', 'AI & Analytics'],
            ['excel', 'Excel, Python & Quants'], ['think', 'Problem Solving'], ['mentor', 'Mentoring'], ['thanks', 'Thank-You Notes']];
        const inArea = id => portfolioData.testimonials.filter(q => id === 'all' || q.area === id);
        const pickArea = (id) => {
            quoteFilter.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.area === id)));
            quoteBox.innerHTML = `<div class="testimonials-grid">${inArea(id).map(q => `
                <div class="testimonial-card">
                    <p class="testimonial-text">“${q.text}”</p>
                    <span class="testimonial-author">— ${q.author.replace(/(\d{4})-(\d{2})/g, '$1\u2011$2')}</span>
                </div>`).join('')}</div>`;
        };
        quoteFilter.innerHTML = areas.filter(([id]) => inArea(id).length)
            .map(([id, name]) => `<button type="button" data-area="${id}">${name} (${inArea(id).length})</button>`).join('');
        quoteFilter.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickArea(b.dataset.area); });
        pickArea('all');
    }

    // ── Render Teaching Resources (interactive topic abstracts) ──
    const learnTiles = document.getElementById('learn-tiles');
    if (learnTiles && portfolioData.learning) {
        const { topics, courses } = portfolioData.learning;
        ['learn-count', 'home-learn-count'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = `${topics} topics across ${courses.length} courses.`;
        });
        learnTiles.innerHTML = courses.map(c => `
            <a class="learn-tile" href="learn/index.html#/${c.id}">
                <strong>${c.name}</strong>
                <span>${c.blurb}</span>
                <em>${c.topics} topics</em>
            </a>`).join('');
    }

    // ── Render Projects Mentored (with Search) ───────────────────
    const projectsContainer = document.getElementById('projects-container');
    const mentorshipSearch = document.getElementById('mentorship-search');
    const mentorshipSearchClear = document.getElementById('mentorship-search-clear');
    const rawEmpiricalStudies = (portfolioData.empiricalStudies || []);

    const filterAndRenderMentorship = () => {
        if (!projectsContainer) return;
        const query = (mentorshipSearch ? mentorshipSearch.value : '').toLowerCase().trim();

        if (mentorshipSearchClear) {
            mentorshipSearchClear.style.display = query.length > 0 ? 'block' : 'none';
        }

        projectsContainer.innerHTML = '';
        let anyVisible = false;

        rawEmpiricalStudies.forEach(batchData => {
            const batchMatches = (batchData.batch || '').toLowerCase().includes(query);
            const filteredProjects = (batchData.projects || []).filter(p =>
                batchMatches || p.toLowerCase().includes(query)
            );

            if (filteredProjects.length === 0) return;
            anyVisible = true;

            const projectsHtml = filteredProjects
                .map(p => `<li style="margin-bottom:0.5rem;"><i class="fas fa-check-circle" style="color:var(--primary-color);margin-right:0.5rem;"></i>${p}</li>`)
                .join('');
            projectsContainer.innerHTML += `
                <div class="glass-card content-card" style="margin-bottom:2rem;">
                    <div class="card-header">
                        <i class="fas fa-users"></i>
                        <h3>Batch: ${batchData.batch}</h3>
                    </div>
                    <ul style="list-style:none;padding-left:1rem;">${projectsHtml}</ul>
                </div>`;
        });

        if (!anyVisible) {
            projectsContainer.innerHTML = '<p style="color:var(--text-secondary);padding:3rem;text-align:center;font-style:italic;"><i class="fas fa-search-minus" style="font-size:1.8rem;display:block;margin-bottom:0.75rem;color:var(--primary-color);"></i> No mentorship projects matching your search.</p>';
        }
    };

    filterAndRenderMentorship();

    if (mentorshipSearch) {
        mentorshipSearch.addEventListener('input', filterAndRenderMentorship);
    }
    if (mentorshipSearchClear) {
        mentorshipSearchClear.addEventListener('click', () => {
            mentorshipSearch.value = '';
            filterAndRenderMentorship();
            mentorshipSearch.focus();
        });
    }

    // ── Web Tools tab (#materials): Search & Filtering ───────────────────
    const simSearch = document.getElementById('sim-search');
    const simSearchClear = document.getElementById('sim-search-clear');
    const simGrid = document.getElementById('simulations-grid');
    const simFeatured = document.getElementById('sim-featured');

    if (simSearch && simGrid) {
        // only the categorised library cards are searchable; the Featured
        // row is hidden while a query is active so it doesn't duplicate hits
        const simCards = simGrid.querySelectorAll('a.sim-card');
        const simCategories = simGrid.querySelectorAll('.sim-category');

        const filterSimulations = () => {
            const query = simSearch.value.toLowerCase().trim();
            if (simSearchClear) {
                simSearchClear.style.display = query.length > 0 ? 'block' : 'none';
            }
            if (simFeatured) {
                simFeatured.style.display = query ? 'none' : '';
            }

            let anyVisible = false;
            simCards.forEach(card => {
                const title = (card.querySelector('h3') || {}).textContent || '';
                const desc = (card.querySelector('p') || {}).textContent || '';
                const matches = !query ||
                    title.toLowerCase().includes(query) ||
                    desc.toLowerCase().includes(query);
                card.style.display = matches ? 'flex' : 'none';
                if (matches) anyVisible = true;
            });

            // collapse category blocks that have no visible cards
            simCategories.forEach(cat => {
                const hasVisible = [...cat.querySelectorAll('a.sim-card')]
                    .some(c => c.style.display !== 'none');
                cat.style.display = hasVisible ? '' : 'none';
            });

            // "No results" message
            let noResultsMsg = document.getElementById('sim-no-results');
            if (!anyVisible) {
                if (!noResultsMsg) {
                    noResultsMsg = document.createElement('p');
                    noResultsMsg.id = 'sim-no-results';
                    noResultsMsg.style.cssText = 'color:var(--text-secondary);padding:3rem;text-align:center;font-style:italic;';
                    noResultsMsg.innerHTML = '<i class="fas fa-search-minus" style="font-size:1.8rem;display:block;margin-bottom:0.75rem;color:var(--primary-color);"></i> No tools match your search.';
                    simGrid.appendChild(noResultsMsg);
                }
            } else if (noResultsMsg) {
                noResultsMsg.remove();
            }
        };

        simSearch.addEventListener('input', filterSimulations);
        if (simSearchClear) {
            simSearchClear.addEventListener('click', () => {
                simSearch.value = '';
                filterSimulations();
                simSearch.focus();
            });
        }
    }

    // ── Copy e-mail addresses (inline "Copied" tag instead of a blocking alert) ──
    document.querySelectorAll('.contact-item[data-copy]').forEach(el => {
        let timer = null;
        const copy = () => {
            const text = el.dataset.copy;
            const done = () => {
                el.classList.add('copied');
                clearTimeout(timer);
                timer = setTimeout(() => el.classList.remove('copied'), 1600);
            };
            const fallback = () => { window.location.href = 'mailto:' + text; };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done, fallback);
            } else {
                fallback();
            }
        };
        el.addEventListener('click', copy);
        el.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copy(); }
        });
    });

    // ── Career: sector chapters, role cards, responsibilities ────
    const expTimeline = document.getElementById('experience-timeline');
    if (expTimeline && portfolioData.experience) {
        const SECTORS = {
            'Academia': { icon: 'fa-graduation-cap', tone: 'blue' },
            'Public Sector & Development': { icon: 'fa-landmark', tone: 'green' },
            'Industry (IT Services)': { icon: 'fa-laptop-code', tone: 'yellow' }
        };
        const dash = d => String(d || '').replace(' - ', ' – ');
        const slug = t => 'career-' + t.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-+$/, '');

        // consecutive entries sharing a group (a promotion) become one card
        const cards = [];
        portfolioData.experience.forEach(e => {
            const last = cards[cards.length - 1];
            if (last && e.group && last.group === e.group) last.steps.push(e);
            else cards.push({ group: e.group, steps: [e] });
        });

        // sector tiles: roles and year span per sector
        const sectorInfo = {};
        portfolioData.experience.forEach(e => {
            const k = e.sector || 'Other';
            const info = sectorInfo[k] || (sectorInfo[k] = { roles: 0, from: 9999, to: 0, present: false });
            info.roles += 1;
            const yrs = (e.duration.match(/\d{4}/g) || []).map(Number);
            if (yrs.length) { info.from = Math.min(info.from, ...yrs); info.to = Math.max(info.to, ...yrs); }
            if (/present/i.test(e.duration)) info.present = true;
        });
        const stats = document.getElementById('career-stats');
        if (stats) {
            stats.innerHTML = Object.keys(sectorInfo).map(k => {
                const meta = SECTORS[k] || { icon: 'fa-briefcase', tone: 'blue' };
                const i = sectorInfo[k];
                const span = i.present ? `${i.from} – present` : (i.from === i.to ? `${i.from}` : `${i.from} – ${i.to}`);
                return `
                    <button type="button" class="career-stat tone-${meta.tone}" data-jump="${slug(k)}">
                        <span class="career-stat-icon"><i class="fas ${meta.icon}"></i></span>
                        <span class="career-stat-text">
                            <span class="career-stat-name">${k}</span>
                            <span class="career-stat-meta">${i.roles} role${i.roles > 1 ? 's' : ''} &middot; ${span}</span>
                        </span>
                    </button>`;
            }).join('');
            stats.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => {
                const t = document.getElementById(b.dataset.jump);
                if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }));
        }

        let html = '';
        let sector = null;
        cards.forEach(card => {
            const top = card.steps[0];
            const sec = top.sector || 'Other';
            const meta = SECTORS[sec] || { icon: 'fa-briefcase', tone: 'blue' };
            if (sec !== sector) {
                sector = sec;
                html += `
                    <div class="career-chapter tone-${meta.tone}" id="${slug(sec)}">
                        <span class="career-chapter-icon"><i class="fas ${meta.icon}"></i></span>
                        <span>${sec}</span>
                    </div>`;
            }
            const multi = card.steps.length > 1;
            const oldest = card.steps[card.steps.length - 1];
            const dates = multi
                ? `${dash(oldest.duration).split(' – ')[0]} – ${dash(top.duration).split(' – ')[1]}`
                : dash(top.duration);
            const title = multi ? (top.groupTitle || top.title) : top.title;
            const steps = multi ? `
                <ol class="career-steps" aria-label="Progression">
                    ${[...card.steps].reverse().map(st => `
                        <li><strong>${st.stepTitle || st.title}</strong><span>${dash(st.duration)}</span></li>`).join('')}
                </ol>` : '';
            const resp = top.responsibilities || [];
            html += `
                <article class="career-card tone-${meta.tone}">
                    <span class="career-dot" aria-hidden="true"></span>
                    <header class="career-head">
                        <div>
                            <h3 class="career-title">${title}</h3>
                            <div class="career-org">${top.organization}</div>
                        </div>
                        <span class="career-dates">${dates}</span>
                    </header>
                    ${top.description ? `<p class="career-summary">${top.description}</p>` : ''}
                    ${top.client ? `<div class="career-client"><i class="fas fa-handshake"></i> Client: <strong>${top.client}</strong></div>` : ''}
                    ${steps}
                    ${resp.length ? `
                        <h4 class="career-resp-label">Key responsibilities</h4>
                        <ul class="career-resp">${resp.map(r => `<li>${r}</li>`).join('')}</ul>` : ''}
                </article>`;
        });
        expTimeline.className = 'career-timeline';
        expTimeline.innerHTML = html;
    }

    // ── Render Education Timeline ────────────────────────────────
    const eduTimeline = document.getElementById('education-timeline');
    if (eduTimeline && portfolioData.education) {
        portfolioData.education.forEach(edu => {
            eduTimeline.innerHTML += `
                <div class="timeline-item">
                    <div class="timeline-date">${edu.duration}</div>
                    <div class="timeline-title">${edu.degree}</div>
                    <div class="timeline-subtitle">${edu.institution}</div>
                    <div class="timeline-desc">${edu.details}</div>
                </div>`;
        });
    }

    // ── Render Certifications ────────────────────────────────────
    const certList = document.getElementById('certification-list');
    if (certList && portfolioData.certifications) {
        portfolioData.certifications.forEach(cert => {
            certList.innerHTML += `
                <li>
                    <i class="fas fa-award cert-icon"></i>
                    <div>
                        <strong>${cert.name}</strong>
                        <div style="font-size:0.85rem;color:var(--text-secondary);">${cert.issuer}</div>
                    </div>
                </li>`;
        });
    }

    // ── Render Review & Editorial Roles ──────────────────────────
    const rolesGrid = document.getElementById('roles-grid');
    if (rolesGrid && portfolioData.roles) {
        // Group roles by name (role type)
        const groupedRoles = {};
        portfolioData.roles.forEach(role => {
            if (!groupedRoles[role.name]) {
                groupedRoles[role.name] = {
                    icon: role.icon,
                    details: []
                };
            }
            groupedRoles[role.name].details.push(role.detail);
        });

        rolesGrid.innerHTML = ''; // Clear original grid
        
        // Customize grid structure for lists
        rolesGrid.style.display = 'grid';
        rolesGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(320px, 1fr))';
        rolesGrid.style.gap = '1.5rem';

        Object.keys(groupedRoles).forEach(roleName => {
            const group = groupedRoles[roleName];
            const listItems = group.details.map(detail => `
                <li style="margin-bottom: 0.6rem; display: flex; align-items: flex-start;">
                    <i class="fas fa-check-circle" style="font-size: 0.85rem; color: var(--primary-color); margin-top: 0.35rem; flex-shrink: 0; margin-right: 0.6rem !important;"></i>
                    <span style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.4;">${detail}</span>
                </li>
            `).join('');

            rolesGrid.innerHTML += `
                <div class="glass-card role-list-card" style="padding: 1.5rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: rgba(255, 255, 255, 0.45); box-shadow: var(--shadow-sm); display: flex; flex-direction: column;">
                    <div style="display: flex; align-items: center; margin-bottom: 1rem; border-bottom: 1.5px solid rgba(26, 115, 232, 0.15); padding-bottom: 0.75rem;">
                        <i class="fas ${group.icon}" style="font-size: 1.3rem; color: var(--primary-color); margin-right: 0.75rem !important;"></i>
                        <h4 style="font-size: 1.1rem; font-weight: 700; color: var(--text-primary); margin: 0;">${roleName}</h4>
                    </div>
                    <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column;">
                        ${listItems}
                    </ul>
                </div>`;
        });
    }

    // ── Render Academic Contributions ────────────────────────────
    const contributionsList = document.getElementById('contributions-list');
    if (contributionsList && portfolioData.contributions) {
        contributionsList.innerHTML = '';
        portfolioData.contributions.forEach(contrib => {
            contributionsList.innerHTML += `
                <div style="background: rgba(255, 255, 255, 0.6); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem 1.25rem; display: flex; align-items: flex-start; transition: var(--transition);" class="hover-lift contribution-item-card">
                    <div style="background: #e8f4fd; color: var(--primary-color); width: 36px; height: 36px; border-radius: 0px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 1.1rem; margin-right: 0.75rem !important;">
                        <i class="fas ${contrib.icon}" style="margin: 0 !important;"></i>
                    </div>
                    <div>
                        <strong style="display: block; font-size: 0.95rem; color: var(--primary-color); margin-bottom: 0.25rem;">${contrib.type}</strong>
                        <p style="font-size: 0.9rem; color: var(--text-primary); margin: 0; line-height: 1.45;">${contrib.description}</p>
                    </div>
                </div>`;
        });
    }

    // ── Render Achievements & Awards ──────────────────────────────
    const achievementsList = document.getElementById('achievements-list');
    if (achievementsList && portfolioData.achievements) {
        portfolioData.achievements.forEach(ach => {
            achievementsList.innerHTML += `
                <li>
                    <i class="fas fa-trophy" style="color: #ffb300; font-size: 1.25rem; margin-top: 0.25rem;"></i>
                    <div>
                        <strong>${ach.name}</strong>
                        <div style="font-size:0.85rem;color:var(--text-secondary);">${ach.issuer}</div>
                    </div>
                </li>`;
        });
    }



    // ── Research recognitions and institutional service ──
    const itemCard = (icon, head, body) => `
        <div style="background: rgba(255, 255, 255, 0.6); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem 1.25rem; display: flex; align-items: flex-start; transition: var(--transition);" class="hover-lift contribution-item-card">
            <div style="background: #e8f4fd; color: var(--primary-color); width: 36px; height: 36px; border-radius: 0px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 1.1rem; margin-right: 0.75rem !important;">
                <i class="fas ${icon}" style="margin: 0 !important;"></i>
            </div>
            <div>
                <strong style="display: block; font-size: 0.95rem; color: var(--primary-color); margin-bottom: 0.25rem;">${head}</strong>
                <p style="font-size: 0.9rem; color: var(--text-primary); margin: 0; line-height: 1.45;">${body}</p>
            </div>
        </div>`;
    const impactRec = document.getElementById('impact-recognitions');
    if (impactRec && portfolioData.researchRecognitions) {
        impactRec.innerHTML = portfolioData.researchRecognitions.map(r => itemCard('fa-medal', r.name, r.issuer)).join('');
    }
    const serviceList = document.getElementById('service-list');
    if (serviceList && portfolioData.service) {
        serviceList.innerHTML = portfolioData.service.map(x => itemCard(x.icon || 'fa-building-columns', x.name, x.detail)).join('');
    }

    // ── Image Lightbox ───────────────────────────────────────────
    const modal       = document.getElementById('image-lightbox');
    const modalImg    = document.getElementById('lightbox-img');
    const downloadBtn = document.getElementById('lightbox-download');
    const closeBtn    = document.querySelector('.lightbox-close');
    const galleryItems = document.querySelectorAll('.gallery-item img, .gallery-item-card img');

    if (modal && modalImg && closeBtn && downloadBtn) {
        galleryItems.forEach(img => {
            img.addEventListener('click', function (e) {
                // Prevent navigation to link if lightbox is desired, or let it work?
                // Let's open lightbox modal
                e.preventDefault();
                modal.style.display = 'block';
                const full = this.dataset.full || this.currentSrc || this.src; // 1600px copy for the enlarged view
                modalImg.src = full;
                modalImg.alt = this.alt;
                const card = this.closest('a');
                downloadBtn.href = card ? card.href : full;
                downloadBtn.querySelector('span').textContent = card && card.dataset.source ? `View on ${card.dataset.source}` : 'Open photo';
            });
            img.addEventListener('error', () => { const card = img.closest('.gallery-item-card'); if (card) card.remove(); }); // no empty tiles
        });
        closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
    }

    // ── Research Collaborators Tab Switcher & Dynamic Floating Tooltip ──
    const initCollaboratorsTabs = () => {
        const btnNames = document.getElementById('btn-collab-names');
        const btnInsts = document.getElementById('btn-collab-institutions');
        const tabNames = document.getElementById('collab-tab-names');
        const tabInsts = document.getElementById('collab-tab-institutions');

        if (!btnNames || !btnInsts || !tabNames || !tabInsts) return;

        btnNames.addEventListener('click', () => {
            btnNames.classList.add('active');
            btnInsts.classList.remove('active');
            tabNames.classList.add('active');
            tabInsts.classList.remove('active');
        });

        btnInsts.addEventListener('click', () => {
            btnInsts.classList.add('active');
            btnNames.classList.remove('active');
            tabInsts.classList.add('active');
            tabNames.classList.remove('active');
        });

        // ── Dynamic Floating Tooltip positioning on Document Body ──
        let floatingTooltip = document.getElementById('collab-floating-tooltip');
        if (!floatingTooltip) {
            floatingTooltip = document.createElement('div');
            floatingTooltip.id = 'collab-floating-tooltip';
            document.body.appendChild(floatingTooltip);
        }

        const chips = document.querySelectorAll('.collab-chip');
        chips.forEach(chip => {
            const tooltipSource = chip.querySelector('.collab-tooltip');
            if (!tooltipSource) return;

            chip.addEventListener('mouseenter', () => {
                floatingTooltip.innerHTML = tooltipSource.innerHTML;
                floatingTooltip.style.visibility = 'visible';
                floatingTooltip.style.opacity = '1';
            });

            chip.addEventListener('mousemove', (e) => {
                // Get viewport dimensions
                const tooltipWidth = 270;
                const tooltipHeight = floatingTooltip.offsetHeight || 80;
                
                // Position offset
                let left = e.clientX + 15;
                let top = e.clientY + 15;
                
                // Keep tooltip inside horizontal viewport boundaries
                if (left + tooltipWidth > window.innerWidth) {
                    left = e.clientX - tooltipWidth - 15;
                }
                
                // Keep tooltip inside vertical viewport boundaries
                if (top + tooltipHeight > window.innerHeight) {
                    top = e.clientY - tooltipHeight - 15;
                }
                
                floatingTooltip.style.left = left + 'px';
                floatingTooltip.style.top = top + 'px';
            });

            chip.addEventListener('mouseleave', () => {
                floatingTooltip.style.opacity = '0';
                floatingTooltip.style.visibility = 'hidden';
            });
        });
    };

    // Run collaborators switcher initialization
    initCollaboratorsTabs();

    // ── Generic sub-tabs: Teaching (Courses & Feedback | Student Research) ──
    document.querySelectorAll('.sub-tabs').forEach(group => {
        const btns = [...group.querySelectorAll('.sub-tab-btn')];
        btns.forEach(btn => btn.addEventListener('click', () => {
            btns.forEach(b => {
                const on = b === btn;
                b.classList.toggle('active', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
                const panel = document.getElementById(b.dataset.panel);
                if (panel) panel.classList.toggle('active', on);
            });
        }));
    });

    // ── Segmented tabs: gliding selection tile + directional slide ──
    // One white tile sits behind the active button and glides to the next
    // one; the incoming list slides in from the side the user moved to.
    const initSegmented = (groupSel, btnSel, panelFor) => {
        document.querySelectorAll(groupSel).forEach(group => {
            const btns = [...group.querySelectorAll(btnSel)];
            if (!btns.length) return;
            const tile = document.createElement('span');
            tile.className = 'seg-indicator';
            tile.setAttribute('aria-hidden', 'true');
            group.prepend(tile);
            group.classList.add('has-seg-indicator');
            let current = Math.max(0, btns.findIndex(b => b.classList.contains('active')));
            const place = (animate) => {
                const b = btns.find(x => x.classList.contains('active')) || btns[0];
                if (!b.offsetWidth) return;              // group hidden (other page)
                if (!animate) tile.style.transition = 'none';
                tile.style.width = b.offsetWidth + 'px';
                tile.style.height = b.offsetHeight + 'px';
                tile.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
                if (!animate) { void tile.offsetWidth; tile.style.transition = ''; }
                tile.classList.add('ready');
            };
            btns.forEach((b, i) => b.addEventListener('click', () => {
                const dir = Math.sign(i - current);
                current = i;
                const panel = panelFor(b);
                if (panel) {
                    panel.style.setProperty('--tab-dx', (dir * 32) + 'px');
                    panel.style.setProperty('--tab-dy', dir ? '0px' : '8px');
                }
                place(true);
            }));
            if ('ResizeObserver' in window) new ResizeObserver(() => place(false)).observe(group);
            window.addEventListener('resize', () => place(false));
            place(false);
        });
    };
    initSegmented('.tabs', '.tab-btn', b => document.getElementById('tab-' + b.getAttribute('data-tab')));
    initSegmented('.collab-tabs', '.collab-tab-btn', b => b.dataset.panel
        ? document.getElementById(b.dataset.panel)
        : document.getElementById(b.id === 'btn-collab-names' ? 'collab-tab-names' : 'collab-tab-institutions'));

    // ── Instagram reels play in a window on the page; without script the cover is a plain link ──
    document.querySelectorAll('.reel-cover[data-reel]').forEach(cover => cover.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || typeof HTMLDialogElement === 'undefined') return;
        e.preventDefault();
        const title = cover.closest('.reel-row, .reel-grid > .reel').querySelector('h4').textContent;
        const box = document.createElement('dialog');
        box.className = 'reel-dialog';
        box.setAttribute('aria-label', title);
        box.innerHTML = `<div class="reel-dialog-bar"><span>${title}</span><button type="button">Close</button></div>
            <div class="reel-frame" style="background-image:url('${cover.querySelector('img').src}')"><span role="status">Loading from Instagram</span><iframe src="https://www.instagram.com/reel/${cover.dataset.reel}/embed/" title="${title}, Instagram video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe></div>
            <p><a href="${cover.href}" target="_blank" rel="noopener">Open on Instagram</a></p>`;
        // Instagram reports its height once the player is drawn; show the cover until then (10 s at most)
        const frame = box.querySelector('iframe');
        const onMessage = ev => {
            if (ev.origin !== 'https://www.instagram.com' || ev.source !== frame.contentWindow) return;
            let msg = null;
            try { msg = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data; } catch (err) { return; }
            const height = msg && msg.type === 'MEASURE' && msg.details ? Number(msg.details.height) : 0;
            if (height > 100 && height < 2000) {
                frame.parentElement.style.height = `min(${Math.ceil(height)}px, 100vh - 130px)`;
                box.classList.add('ready');
                setTimeout(() => box.classList.add('painted'), 2500);
            }
        };
        window.addEventListener('message', onMessage);
        const giveUp = setTimeout(() => box.classList.add('ready', 'painted'), 10000);
        box.addEventListener('click', ev => { if (ev.target === box || ev.target.closest('button')) box.close(); });
        box.addEventListener('close', () => { clearTimeout(giveUp); window.removeEventListener('message', onMessage); box.remove(); cover.focus({ preventScroll: true }); });
        document.body.append(box);
        box.showModal();
    }));

    // ── The name in the header opens the Home tab ──
    const navLogo = document.querySelector('.nav-logo');
    if (navLogo) navLogo.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return; // let the browser open a new tab or window
        e.preventDefault();
        activateTab('home');
        // drop ?tab=... so that a refresh stays on Home
        if (window.location.search || window.location.hash) window.history.replaceState(null, '', window.location.pathname);
    });

    // ── Open a tab from the address: ?tab=teaching&panel=teaching-learn-panel ──
    const urlParams = new URLSearchParams(window.location.search);
    const wantedTab = urlParams.get('tab');
    if (wantedTab && [...sections].some(sec => sec.id === wantedTab)) {
        activateTab(wantedTab);
        const wantedPanel = [...document.querySelectorAll('.sub-tab-btn')].find(b => b.dataset.panel === urlParams.get('panel'));
        if (wantedPanel) wantedPanel.click();
        const wantedSpot = document.getElementById(urlParams.get('at') || '');
        if (wantedSpot) window.addEventListener('load', () => setTimeout(() => wantedSpot.scrollIntoView({ block: 'start' }), 150));
    }

    // ── Home Career Roadmap rows act as buttons → Experience tab ──
    document.querySelectorAll('.mini-timeline-item').forEach(row => {
        row.setAttribute('role', 'button');
        row.setAttribute('tabindex', '0');
        const go = () => { const t = document.querySelector('.nav-link[data-target="experience"]'); if (t) t.click(); };
        row.addEventListener('click', go);
        row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });

    // ── Count-Up Animation for Stats on Scroll ──────────────────
    const runCountUpAnimation = () => {
        const stats = document.querySelectorAll('.stat-number');
        if (stats.length === 0) return;
        
        const countUp = (el) => {
            const target = parseInt(el.getAttribute('data-target') || '0', 10);
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 1500; // ms
            const startTime = performance.now();
            el.dataset.counted = 'running';
            
            const updateCount = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Ease out quad
                const easeProgress = progress * (2 - progress);
                const currentValue = Math.floor(easeProgress * target);
                
                if (target >= 1000) {
                    el.textContent = currentValue.toLocaleString() + suffix;
                } else {
                    el.textContent = currentValue + suffix;
                }
                
                if (progress < 1) {
                    requestAnimationFrame(updateCount);
                } else {
                    // Re-read: the Scholar loader below may have changed it mid-animation.
                    const end = parseInt(el.getAttribute('data-target') || '0', 10);
                    el.textContent = (end >= 1000 ? end.toLocaleString() : end) + suffix;
                    el.dataset.counted = 'done';
                }
            };
            
            requestAnimationFrame(updateCount);
        };
        
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    countUp(entry.target);
                    obs.unobserve(entry.target); // Run once
                }
            });
        }, { threshold: 0.1 });
        
        stats.forEach(stat => {
            const suffix = stat.getAttribute('data-suffix') || '';
            stat.textContent = '0' + suffix;
            observer.observe(stat);
        });
    };
    
    runCountUpAnimation();

    // ── Google Scholar metrics (home stat card + Research Impact) ──
    // The numbers live in data/scholar.json, which scripts/update_citations.py and
    // the scheduled workflow keep fresh, so a reload picks up new values without an
    // HTML edit. The figures hard-coded in index.html remain the fallback.
    const SCHOLAR_FIELDS = {
        citations: ['scholar-citations', 'scholar-citations-impact'],
        hindex:    ['scholar-hindex-impact'],
        i10index:  ['scholar-i10index-impact']
    };
    const applyScholarMetrics = (m) => {
        Object.entries(SCHOLAR_FIELDS).forEach(([key, ids]) => {
            const v = Number(m[key]);
            if (!Number.isInteger(v) || v < 0) return;
            ids.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                if (el.hasAttribute('data-target')) {
                    // Count-up element: only touch the text once it has finished
                    // (otherwise the animation reads the new target itself).
                    el.setAttribute('data-target', v);
                    if (el.dataset.counted === 'done') {
                        el.textContent = v >= 1000 ? v.toLocaleString() : v;
                    }
                } else {
                    el.textContent = v >= 1000 ? v.toLocaleString() : v;
                }
            });
        });
        const stamp = document.getElementById('scholar-updated');
        const when = m.updated ? new Date(m.updated + 'T00:00:00') : null;
        if (stamp && when && !isNaN(when)) {
            stamp.textContent = 'Updated ' + when.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        }
    };
    fetch('data/scholar.json?t=' + Date.now(), { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
        .then(applyScholarMetrics)
        .catch(() => { /* offline / file:// — keep the values already in the page */ });

    // ── Microsoft Lumia Theme Accent Picker (Metro Tile Picker) ─────
    const colorTiles = document.querySelectorAll('.color-tile');
    
    const hexToRgb = (hex) => {
        let c = hex.substring(1);
        if (c.length === 3) {
            c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
        }
        let rgb = parseInt(c, 16);
        let r = (rgb >> 16) & 0xff;
        let g = (rgb >> 8) & 0xff;
        let b = rgb & 0xff;
        return `${r}, ${g}, ${b}`;
    };

    const darkenColor = (hex, percent) => {
        let num = parseInt(hex.replace("#",""), 16),
        amt = Math.round(2.55 * percent),
        R = (num >> 16) - amt,
        G = (num >> 8 & 0x00FF) - amt,
        B = (num & 0x0000FF) - amt;
        return "#" + (0x1000000 + (R<255?R<0?0:R:255)*0x10000 + (G<255?G<0?0:G:255)*0x100 + (B<255?B<0?0:B:255)).toString(16).slice(1);
    };

    const updateAccentColor = (colorHex) => {
        if (colorHex.toLowerCase() === 'rasta') {
            document.body.classList.add('theme-rasta');
            document.body.classList.remove('theme-tricolour');
            document.body.classList.remove('theme-metallic');
            
            // Set variables to safe fallbacks (e.g. Green #008a00)
            document.documentElement.style.setProperty('--primary-color', '#008a00');
            document.documentElement.style.setProperty('--primary-hover', '#007000');
            document.documentElement.style.setProperty('--primary-rgb', '0, 138, 0');
            document.documentElement.style.setProperty('--primary-hover-rgb', '0, 112, 0');
            document.documentElement.style.setProperty('--primary-light-bg', 'rgba(0, 138, 0, 0.08)');
            document.documentElement.style.setProperty('--primary-border', 'rgba(0, 138, 0, 0.2)');
            document.documentElement.style.setProperty('--accent-gradient', 'linear-gradient(90deg, #e51400, #ffb900, #008a00)');
        } else if (colorHex.toLowerCase() === 'tricolour') {
            document.body.classList.remove('theme-rasta');
            document.body.classList.add('theme-tricolour');
            document.body.classList.remove('theme-metallic');
            
            // Set variables to safe fallbacks for Tricolour
            document.documentElement.style.setProperty('--primary-color', '#000080'); // navy blue (Ashoka Chakra)
            document.documentElement.style.setProperty('--primary-hover', '#000055');
            document.documentElement.style.setProperty('--primary-rgb', '0, 0, 128');
            document.documentElement.style.setProperty('--primary-hover-rgb', '0, 0, 85');
            document.documentElement.style.setProperty('--primary-light-bg', 'rgba(0, 0, 128, 0.08)');
            document.documentElement.style.setProperty('--primary-border', 'rgba(0, 0, 128, 0.2)');
            document.documentElement.style.setProperty('--accent-gradient', 'linear-gradient(90deg, #FF9933 0%, #ffffff 50%, #128807 100%)');
        } else if (colorHex.toLowerCase() === 'metallic') {
            document.body.classList.remove('theme-rasta');
            document.body.classList.remove('theme-tricolour');
            document.body.classList.remove('theme-nature');
            document.body.classList.remove('theme-batman');
            document.body.classList.remove('theme-vivid');
            document.body.classList.add('theme-metallic');
            document.documentElement.style.setProperty('--primary-color', '#0064e0');
            document.documentElement.style.setProperty('--primary-hover', '#004ec2');
            document.documentElement.style.setProperty('--primary-rgb', '0, 100, 224');
            document.documentElement.style.setProperty('--primary-hover-rgb', '0, 78, 194');
            document.documentElement.style.setProperty('--primary-light-bg', 'rgba(0, 100, 224, 0.05)');
            document.documentElement.style.setProperty('--primary-border', '#e2e8f0');
            document.documentElement.style.setProperty('--accent-gradient', 'linear-gradient(135deg, #0064e0 0%, #004ec2 100%)');
        } else if (colorHex.toLowerCase() === 'nature') {
            document.body.classList.remove('theme-rasta');
            document.body.classList.remove('theme-tricolour');
            document.body.classList.remove('theme-metallic');
            document.body.classList.remove('theme-batman');
            document.body.classList.remove('theme-vivid');
            document.body.classList.add('theme-nature');
            document.documentElement.style.setProperty('--primary-color', '#2D6A4F');
            document.documentElement.style.setProperty('--primary-hover', '#1B4332');
            document.documentElement.style.setProperty('--primary-rgb', '45, 106, 79');
        } else if (colorHex.toLowerCase() === 'batman') {
            document.body.classList.remove('theme-rasta');
            document.body.classList.remove('theme-tricolour');
            document.body.classList.remove('theme-metallic');
            document.body.classList.remove('theme-nature');
            document.body.classList.remove('theme-vivid');
            document.body.classList.add('theme-batman');
            document.documentElement.style.setProperty('--primary-color', '#FFD700');
            document.documentElement.style.setProperty('--primary-hover', '#FFC200');
            document.documentElement.style.setProperty('--primary-rgb', '255, 215, 0');
        } else if (colorHex.toLowerCase() === 'vivid') {
            document.body.classList.remove('theme-rasta');
            document.body.classList.remove('theme-tricolour');
            document.body.classList.remove('theme-metallic');
            document.body.classList.remove('theme-nature');
            document.body.classList.remove('theme-batman');
            document.body.classList.add('theme-vivid');
            document.documentElement.style.setProperty('--primary-color', '#6366F1');
            document.documentElement.style.setProperty('--primary-hover', '#4F46E5');
            document.documentElement.style.setProperty('--primary-rgb', '99, 102, 241');
        } else if (colorHex.toLowerCase() === 'editorial') {
            document.body.classList.remove('theme-rasta');
            document.body.classList.remove('theme-tricolour');
            document.body.classList.remove('theme-metallic');
            document.body.classList.remove('theme-nature');
            document.body.classList.remove('theme-batman');
            document.body.classList.remove('theme-vivid');
            document.body.classList.add('theme-editorial');
            document.documentElement.style.setProperty('--primary-color', '#064E3B');
            document.documentElement.style.setProperty('--primary-hover', '#022C22');
            document.documentElement.style.setProperty('--primary-rgb', '6, 78, 59');
        } else {
            document.body.classList.remove('theme-rasta');
            document.body.classList.remove('theme-tricolour');
            document.body.classList.remove('theme-metallic');
            
            const primary = colorHex;
            const hover = darkenColor(colorHex, 15);
            const rgb = hexToRgb(colorHex);
            const hoverRgb = hexToRgb(hover);
            
            document.documentElement.style.setProperty('--primary-color', primary);
            document.documentElement.style.setProperty('--primary-hover', hover);
            document.documentElement.style.setProperty('--primary-rgb', rgb);
            document.documentElement.style.setProperty('--primary-hover-rgb', hoverRgb);
            document.documentElement.style.setProperty('--primary-light-bg', `rgba(${rgb}, 0.08)`);
            document.documentElement.style.setProperty('--primary-border', `rgba(${rgb}, 0.2)`);
            document.documentElement.style.setProperty('--accent-gradient', `linear-gradient(135deg, ${primary}, ${hover})`);
        }
        
        // Highlight active tile
        colorTiles.forEach(tile => {
            if (tile.getAttribute('data-color').toLowerCase() === colorHex.toLowerCase()) {
                tile.style.outline = '2px solid var(--text-primary)';
                tile.style.transform = 'scale(1.1)';
            } else {
                tile.style.outline = 'none';
                tile.style.transform = 'scale(1)';
            }
        });

        // Save state
        localStorage.setItem('theme-accent-color', colorHex);
    };

    const colorNameDisplay = document.getElementById('theme-color-name');

    colorTiles.forEach(tile => {
        tile.addEventListener('click', (e) => {
            updateAccentColor(e.currentTarget.getAttribute('data-color'));
        });
        
        tile.addEventListener('mouseenter', () => {
            if (colorNameDisplay) {
                const title = tile.getAttribute('title') || 'Color';
                colorNameDisplay.textContent = title;
            }
        });
        
        tile.addEventListener('mouseleave', () => {
            if (colorNameDisplay) {
                colorNameDisplay.textContent = 'Hover a color';
            }
        });
    });

    // Initialize — Squarespace Editorial Fellow theme as default
    let savedAccent = localStorage.getItem('theme-accent-color');
    const legacyAccents = ['#0050ef','#0067b8','rainbow','#8d9096','#3f4448','nature','metallic','vivid'];
    if (!savedAccent || legacyAccents.includes(savedAccent)) {
        savedAccent = 'editorial';
    }
    updateAccentColor(savedAccent);
    localStorage.setItem('theme-accent-color', savedAccent);

    // ── Publications Timeline SVG Chart ──────────────────────────
    const chartContainer = document.getElementById('publication-chart-container');
    const resetChartFilterBtn = document.getElementById('reset-timeline-filter');
    
    if (chartContainer && allPublications.length > 0) {
        // Collect years from all publications
        const yearsMap = {};
        allPublications.forEach(pub => {
            if (pub.year) {
                yearsMap[pub.year] = (yearsMap[pub.year] || 0) + 1;
            }
        });
        
        // Sort years ascending
        const sortedYears = Object.keys(yearsMap).map(Number).sort((a,b) => a - b);
        const maxPubs = Math.max(...Object.values(yearsMap));
        
        if (sortedYears.length > 0) {
            let chartHtml = `<div class="timeline-chart-html" style="display: flex; align-items: flex-end; justify-content: space-between; height: 125px; padding: 20px 10px 25px 25px; border-bottom: 1.5px solid var(--border-color); border-left: 1.5px solid var(--border-color); position: relative; margin-top: 1rem; width: 100%;">`;
            
            sortedYears.forEach((year, index) => {
                const count = yearsMap[year];
                const percentHeight = Math.max(15, Math.floor((count / maxPubs) * 75));
                
                chartHtml += `
                    <div class="timeline-bar-group" data-year="${year}" style="display: flex; flex-direction: column; align-items: center; flex: 1; height: 100%; justify-content: flex-end; position: relative; cursor: pointer; padding: 0 4px;">
                        <!-- Count text -->
                        <span class="timeline-bar-count" style="font-family: var(--font-main); font-size: 0.8rem; font-weight: 700; color: var(--text-secondary); margin-bottom: 4px; pointer-events: none; -webkit-font-smoothing: antialiased;">${count}</span>
                        <!-- Bar -->
                        <div class="timeline-bar" style="width: 100%; max-width: 32px; height: ${percentHeight}%; background: var(--primary-color); border-radius: 4px 4px 0 0; transition: var(--transition);" data-year="${year}"></div>
                        <!-- Year label -->
                        <span class="timeline-bar-year" style="position: absolute; bottom: -22px; font-family: var(--font-main); font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); pointer-events: none; -webkit-font-smoothing: antialiased;">${year}</span>
                    </div>
                `;
            });
            
            chartHtml += `</div>`;
            chartContainer.innerHTML = chartHtml;
            
            const barGroups = chartContainer.querySelectorAll('.timeline-bar-group');
            
            const filterPublicationsByYear = (year) => {
                barGroups.forEach(g => {
                    const bar = g.querySelector('.timeline-bar');
                    if (g.getAttribute('data-year') === String(year)) {
                        bar.classList.add('active-bar');
                    } else {
                        bar.classList.remove('active-bar');
                    }
                });
                
                if (resetChartFilterBtn) resetChartFilterBtn.style.display = 'inline-block';
                
                const pubSearchInput = document.getElementById('pub-search');
                if (pubSearchInput) {
                    pubSearchInput.value = `year: ${year}`;
                    pubSearchInput.dispatchEvent(new Event('input'));
                }
            };
            
            barGroups.forEach(g => {
                g.addEventListener('click', () => {
                    const year = g.getAttribute('data-year');
                    filterPublicationsByYear(year);
                });
            });
            
            if (resetChartFilterBtn) {
                resetChartFilterBtn.addEventListener('click', () => {
                    barGroups.forEach(g => {
                        const bar = g.querySelector('.timeline-bar');
                        bar.classList.remove('active-bar');
                    });
                    resetChartFilterBtn.style.display = 'none';
                    const pubSearchInput = document.getElementById('pub-search');
                    if (pubSearchInput) {
                        pubSearchInput.value = '';
                        pubSearchInput.dispatchEvent(new Event('input'));
                    }
                });
            }
        }
    }

    // ── Material Ink Ripple Effect ────────────────────────────────
    const applyRippleEffect = () => {
        const rippleTargets = document.querySelectorAll('.nav-link, .tab-btn, .collab-tab-btn, .color-dot, .contact-item, #view-cv-btn, #print-cv-btn, .page-btn');
        rippleTargets.forEach(el => {
            el.classList.add('ripple-effect');
            el.addEventListener('click', function(e) {
                const circle = document.createElement('span');
                circle.classList.add('ripple');
                
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                
                circle.style.width = circle.style.height = `${size}px`;
                
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                circle.style.left = `${x}px`;
                circle.style.top = `${y}px`;
                
                const oldRipples = this.querySelectorAll('.ripple');
                oldRipples.forEach(r => r.remove());
                
                this.appendChild(circle);
                
                setTimeout(() => circle.remove(), 500);
            });
        });
    };
    applyRippleEffect();

    // ── Dynamic CV Viewer Logic ──────────────────────────────────
    // ── Dynamic CV Viewer Logic ──────────────────────────────────
    const viewCvBtn = document.getElementById('view-cv-btn');
    const cvModal = document.getElementById('cv-viewer-modal');
    const closeCvBtn = document.getElementById('close-cv-btn');
    const printCvBtn = document.getElementById('print-cv-btn');
    const cvContent = document.getElementById('cv-content-body');
    const customizePanel = document.getElementById('cv-customize-panel');
    
    if (viewCvBtn && cvModal && closeCvBtn && printCvBtn && cvContent && customizePanel) {
        // Every section the CV can carry, in print order (About last)
        const CV_SECTIONS = [
            ['objective', 'Objective'],
            ['courses', 'Courses Taught'],
            ['interests', 'Research Interests'],
            ['tools', 'Tools &amp; Technologies'],
            ['education', 'Education'],
            ['experience', 'Work Experience'],
            ['publications', 'Publications'],
            ['contributions', 'Academic Contributions &amp; Invited Talks'],
            ['roles', 'Review &amp; Editorial Boards'],
            ['service', 'Institutional Service'],
            ['certifications', 'Certifications'],
            ['achievements', 'Achievements &amp; Key Awards'],
            ['hobbies', 'Beyond Academics: Hobbies &amp; Activities'],
            ['links', 'Profile Links'],
            ['about', 'About']
        ];

        // Shared CV customizer configuration state
        let cvConfig = {
            theme: 'modern',
            fontFamily: "'Outfit', 'Inter', sans-serif",
            sections: Object.fromEntries(CV_SECTIONS.map(([key]) => [key, true])),
            linksMode: 'both',            // 'urls' | 'qr' | 'both'
            expDetail: 'full',            // 'full' (with responsibilities) | 'summary'
            selectedPubIndices: (allPublications || []).slice(0, 10).map((_, idx) => idx)
        };

        // Home-page content reused by the CV, read from the page itself so the
        // CV always says what the site says.
        const cleanText = el => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
        const escHtml = str => String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const homeCard = (title) => {
            const h = [...document.querySelectorAll('#home .card-header h3')]
                .find(x => cleanText(x).toLowerCase().startsWith(title.toLowerCase()));
            return h ? h.closest('.glass-card, .detail-card') : null;
        };
        const cvHomeData = () => {
            const courses = homeCard('Courses Taught');
            const interests = homeCard('Research Interests');
            const tools = homeCard('Tools');
            const beyond = homeCard('Beyond Academics');
            const about = homeCard('About');
            const objective = homeCard('Objective');
            const heads = beyond ? [...beyond.querySelectorAll('h4')] : [];
            const hobbyHead = heads.find(h => /personal interests/i.test(h.textContent));
            return {
                courses: courses ? [...courses.querySelectorAll('span')].map(cleanText).filter(Boolean) : [],
                interests: interests ? [...interests.querySelectorAll('li')].map(cleanText).filter(Boolean) : [],
                tools: tools ? [...tools.querySelectorAll('span')].map(cleanText).filter(Boolean) : [],
                activities: heads.filter(h => h !== hobbyHead)
                    .map(h => ({ title: cleanText(h), desc: cleanText(h.parentElement.querySelector('p')) })),
                hobbies: hobbyHead ? [...hobbyHead.parentElement.querySelectorAll('span')].map(cleanText).filter(Boolean) : [],
                objective: objective ? [...objective.querySelectorAll('p')].map(p => p.innerHTML.trim()).filter(Boolean) : [],
                about: about ? [...about.querySelectorAll('p')]
                    .map(p => p.innerHTML.trim().replace(/\s*\(listed below\)/i, '')).filter(Boolean) : []   // courses sit above About on the CV
            };
        };
        const cvProfileLinks = () => {
            const links = [{ label: 'Website', url: 'https://narassima.github.io/Profile/' }];
            document.querySelectorAll('#home .profile-ids-grid a[href^="http"]')
                .forEach(a => links.push({ label: cleanText(a), url: a.href }));
            return links;
        };
        const shortUrl = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/&hl=en$/, '').replace(/\/$/, '');

        // QR codes: qrcode-generator (cdnjs), loaded the first time the CV opens
        let qrLibState = typeof window.qrcode === 'function' ? 'ready' : 'idle';
        const loadQrLib = () => {
            if (qrLibState !== 'idle') return;
            qrLibState = 'loading';
            const el = document.createElement('script');
            el.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
            el.integrity = 'sha384-mZT2gIty7ZDdOGkxfP6joZcYdMW1Jvj9dRlfpTmaJAKKXTqzygtB22k7FLe+KZC1';
            el.crossOrigin = 'anonymous';
            el.referrerPolicy = 'no-referrer';
            el.onload = () => { qrLibState = 'ready'; updateCVPreview(); };
            el.onerror = () => { qrLibState = 'failed'; updateCVPreview(); };
            document.head.appendChild(el);
        };
        const qrSvg = (url) => {
            if (qrLibState !== 'ready' || typeof window.qrcode !== 'function') return '';
            try {
                const q = window.qrcode(0, 'M');
                q.addData(url);
                q.make();
                return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
            } catch (e) { return ''; }
        };

        const updateCVPreview = () => {
            let themeStyles = '';
            let titleColor = 'var(--primary-color)';
            let sectionSpacing = '1.75rem';
            
            // Adjust styling based on theme
            if (cvConfig.theme === 'modern') {
                titleColor = 'var(--primary-color)';
                themeStyles = `
                    .cv-section-title {
                        font-size: 1.15rem;
                        font-weight: 700;
                        color: ${titleColor};
                        border-left: 4px solid ${titleColor};
                        padding-left: 0.6rem;
                        margin: 0 0 1rem 0;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }
                    .cv-header-title {
                        color: ${titleColor};
                    }
                `;
            } else if (cvConfig.theme === 'academic') {
                titleColor = '#1a1a1a';
                themeStyles = `
                    .cv-section-title {
                        font-size: 1.15rem;
                        font-weight: 700;
                        color: ${titleColor};
                        border-bottom: 2px solid #333;
                        padding-bottom: 0.25rem;
                        margin: 0 0 1rem 0;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }
                    .cv-header-title {
                        color: #1a1a1a;
                    }
                `;
            } else if (cvConfig.theme === 'minimal') {
                titleColor = '#475569';
                themeStyles = `
                    .cv-section-title {
                        font-size: 1.05rem;
                        font-weight: 600;
                        color: ${titleColor};
                        border-bottom: 1px dashed #cbd5e1;
                        padding-bottom: 0.2rem;
                        margin: 0 0 0.85rem 0;
                        text-transform: capitalize;
                        letter-spacing: 0.25px;
                    }
                    .cv-header-title {
                        color: #1e293b;
                    }
                `;
                sectionSpacing = '1.25rem';
            }

            // Generate content blocks
            let eduHtml = '';
            if (cvConfig.sections.education && portfolioData.education && portfolioData.education.length > 0) {
                eduHtml = `
                    <div class="cv-section" style="margin-bottom: ${sectionSpacing}; page-break-inside: auto;">
                        <h2 class="cv-section-title">Education</h2>
                        <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.6rem;">
                            ${portfolioData.education.map(edu => `
                                <li>
                                    <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.92rem; color: #1e293b;">
                                        <span>${edu.degree}</span>
                                        <span>${edu.duration || ''}</span>
                                    </div>
                                    <div style="font-size: 0.85rem; color: #475569; font-weight: 600;">${edu.institution}</div>
                                    ${edu.details ? `<div style="font-size: 0.82rem; color: #64748b; font-style: italic; margin-top: 0.1rem;">${edu.details}</div>` : ''}
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `;
            }

            let expHtml = '';
            if (cvConfig.sections.experience && portfolioData.experience && portfolioData.experience.length > 0) {
                const full = cvConfig.expDetail !== 'summary';
                const dash = t => String(t || '').replace(' - ', ' – ');
                // a promotion within one role family (shared `group`) prints as one entry
                const jobs = [];
                portfolioData.experience.forEach(e => {
                    const last = jobs[jobs.length - 1];
                    if (last && e.group && last[0].group === e.group) last.push(e);
                    else jobs.push([e]);
                });
                expHtml = `
                    <div class="cv-section" style="margin-bottom: ${sectionSpacing}; page-break-inside: auto;">
                        <h2 class="cv-section-title">Work Experience</h2>
                        <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: ${full ? '0.95rem' : '0.85rem'};">
                            ${jobs.map(steps => {
                                const top = steps[0], oldest = steps[steps.length - 1];
                                const multi = steps.length > 1;
                                const title = multi ? (top.groupTitle || top.title) : top.title;
                                const dates = multi ? `${dash(oldest.duration).split(' – ')[0]} – ${dash(top.duration).split(' – ')[1]}` : dash(top.duration);
                                const progression = multi
                                    ? `<div style="font-size: 0.78rem; color: #475569; margin-top: 0.1rem;">${[...steps].reverse().map(st => `${st.stepTitle || st.title} (${dash(st.duration)})`).join(' &rarr; ')}</div>`
                                    : '';
                                const resp = full && top.responsibilities && top.responsibilities.length
                                    ? `<ul class="cv-bullets" style="margin: 0.3rem 0 0 0; padding-left: 1.05rem; font-size: 0.8rem; color: #334155; line-height: 1.45; display: flex; flex-direction: column; gap: 0.12rem;">
                                           ${top.responsibilities.map(r => `<li>${r}</li>`).join('')}
                                       </ul>`
                                    : '';
                                return `
                                <li class="cv-job">
                                    <div class="cv-job-head" style="display: flex; justify-content: space-between; gap: 1rem; font-weight: 700; font-size: 0.92rem; color: #1e293b;">
                                        <span>${title}</span>
                                        <span style="white-space: nowrap;">${dates}</span>
                                    </div>
                                    <div style="font-size: 0.85rem; color: #475569; font-weight: 600;">${top.organization}${top.client ? ` &nbsp;&middot;&nbsp; <span style="font-weight: 500;">Client: ${top.client}</span>` : ''}</div>
                                    ${progression}
                                    ${top.description ? `<p style="font-size: 0.82rem; color: #475569; margin: 0.2rem 0 0 0; line-height: 1.45;${full ? ' font-style: italic;' : ''}">${top.description}</p>` : ''}
                                    ${resp}
                                </li>`;
                            }).join('')}
                        </ul>
                    </div>
                `;
            }

            let rolesHtml = '';
            if (cvConfig.sections.roles && portfolioData.roles && portfolioData.roles.length > 0) {
                rolesHtml = `
                    <div class="cv-section" style="margin-bottom: ${sectionSpacing}; page-break-inside: auto;">
                        <h2 class="cv-section-title">Review &amp; Editorial Boards</h2>
                        <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 0.6rem 1.25rem; font-size: 0.82rem; color: #334155;">
                            ${portfolioData.roles.map(role => `
                                <li style="border-left: 2px solid ${titleColor}; padding-left: 0.5rem; margin-bottom: 0.1rem;">
                                    <div style="font-weight: 700; color: #1e293b;">${role.name}</div>
                                    <div style="color: #475569; font-size: 0.78rem;">${role.detail}</div>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `;
            }

            let contributionsHtml = '';
            if (cvConfig.sections.contributions && portfolioData.contributions && portfolioData.contributions.length > 0) {
                contributionsHtml = `
                    <div class="cv-section" style="margin-bottom: ${sectionSpacing}; page-break-inside: auto;">
                        <h2 class="cv-section-title">Academic Contributions &amp; Invited Talks</h2>
                        <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.6rem; font-size: 0.82rem; color: #334155;">
                            ${portfolioData.contributions.map(contrib => `
                                <li style="text-align: justify; line-height: 1.4;">
                                    <span style="font-weight: 700; color: #1e293b; display: inline-block; min-width: 130px;">[${contrib.type}]</span>
                                    <span>${contrib.description}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `;
            }

            let pubHtml = '';
            if (cvConfig.sections.publications && cvConfig.selectedPubIndices.length > 0) {
                pubHtml = `
                    <div class="cv-section" style="margin-bottom: ${sectionSpacing}; page-break-inside: auto;">
                        <h2 class="cv-section-title">Publications</h2>
                        <ol style="list-style: decimal; padding-left: 1.25rem; margin: 0; display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.82rem; color: #334155;">
                            ${cvConfig.selectedPubIndices.map(idx => {
                                const pub = allPublications[idx];
                                return `
                                    <li style="margin-bottom: 0.1rem; text-align: justify; line-height: 1.4;">
                                        <strong>${pub.title}</strong> (${pub.year}). 
                                        <span style="color: #475569;">${pub.authors}</span>. 
                                        ${pub.journal ? `<span style="font-style: italic; color: #64748b;">${pub.journal}</span>` : ''}
                                    </li>
                                `;
                            }).join('')}
                        </ol>
                    </div>
                `;
            }

            const cvSec = (title, inner) => `
                <div class="cv-section" style="margin-bottom: ${sectionSpacing}; page-break-inside: auto;">
                    <h2 class="cv-section-title">${title}</h2>
                    ${inner}
                </div>`;
            const ruledGrid = (items) => `
                <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 0.6rem 1.25rem; font-size: 0.82rem; color: #334155;">
                    ${items.map(it => `
                        <li style="border-left: 2px solid ${titleColor}; padding-left: 0.5rem; margin-bottom: 0.1rem;">
                            <div style="font-weight: 700; color: #1e293b;">${it.head}</div>
                            ${it.sub ? `<div style="color: #475569; font-size: 0.78rem;">${it.sub}</div>` : ''}
                        </li>`).join('')}
                </ul>`;
            const bodyText = 'font-size: 0.82rem; color: #334155; line-height: 1.55; margin: 0;';
            const home = cvHomeData();

            let certHtml = '';
            if (cvConfig.sections.certifications && portfolioData.certifications && portfolioData.certifications.length) {
                certHtml = cvSec('Certifications', ruledGrid(portfolioData.certifications.map(c => ({ head: c.name, sub: c.issuer }))));
            }

            let achHtml = '';
            const allAwards = [...(portfolioData.achievements || []), ...(portfolioData.researchRecognitions || [])];
            if (cvConfig.sections.achievements && allAwards.length) {
                achHtml = cvSec('Achievements &amp; Key Awards', ruledGrid(allAwards.map(a => ({ head: a.name, sub: a.issuer }))));
            }

            let serviceHtml = '';
            if (cvConfig.sections.service && portfolioData.service && portfolioData.service.length) {
                serviceHtml = cvSec('Institutional Service', ruledGrid(portfolioData.service.map(x => ({ head: x.name, sub: x.detail }))));
            }

            let coursesHtml = '';
            if (cvConfig.sections.courses && home.courses.length) {
                coursesHtml = cvSec('Courses Taught', `
                    <ul class="cv-bullets" style="columns: 2; column-gap: 2rem; padding-left: 1.1rem; ${bodyText}">
                        ${home.courses.map(c => `<li>${escHtml(c)}</li>`).join('')}
                    </ul>`);
            }

            let interestsHtml = '';
            if (cvConfig.sections.interests && home.interests.length) {
                interestsHtml = cvSec('Research Interests', `
                    <ul class="cv-bullets" style="padding-left: 1.1rem; ${bodyText}">
                        ${home.interests.map(c => `<li>${escHtml(c)}</li>`).join('')}
                    </ul>`);
            }

            let toolsHtml = '';
            if (cvConfig.sections.tools && home.tools.length) {
                toolsHtml = cvSec('Tools &amp; Technologies', `<p style="${bodyText}">${home.tools.map(escHtml).join(' &nbsp;&middot;&nbsp; ')}</p>`);
            }

            let hobbiesHtml = '';
            if (cvConfig.sections.hobbies && (home.activities.length || home.hobbies.length)) {
                hobbiesHtml = cvSec('Beyond Academics: Hobbies &amp; Activities', `
                    ${home.activities.length ? ruledGrid(home.activities.map(a => ({ head: escHtml(a.title), sub: escHtml(a.desc) }))) : ''}
                    ${home.hobbies.length ? `<p style="${bodyText} margin-top: 0.6rem;"><strong style="color: #1e293b;">Personal interests:</strong> ${home.hobbies.map(escHtml).join(' &nbsp;&middot;&nbsp; ')}</p>` : ''}`);
            }

            let linksHtml = '';
            if (cvConfig.sections.links) {
                const links = cvProfileLinks();
                const wantQr = cvConfig.linksMode !== 'urls';
                const qrs = wantQr ? links.map(l => qrSvg(l.url)) : [];
                const haveQr = wantQr && qrs.every(Boolean);
                if (haveQr) {
                    linksHtml = cvSec('Profile Links', `
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 1rem 0.75rem;">
                            ${links.map((l, i) => `
                                <a class="cv-link-tile" href="${escHtml(l.url)}" target="_blank" style="display: flex; flex-direction: column; align-items: center; gap: 0.3rem; text-align: center; text-decoration: none; color: #1e293b;">
                                    <span class="cv-qr" style="display: block; width: 84px; height: 84px;">${qrs[i]}</span>
                                    <span style="font-size: 0.75rem; font-weight: 700;">${escHtml(l.label)}</span>
                                    ${cvConfig.linksMode === 'both' ? `<span style="font-size: 0.62rem; color: #64748b; line-height: 1.25; word-break: break-all;">${escHtml(shortUrl(l.url))}</span>` : ''}
                                </a>`).join('')}
                        </div>`);
                } else {
                    const note = wantQr && qrLibState === 'loading'
                        ? '<p style="font-size: 0.72rem; color: #64748b; margin: 0 0 0.4rem 0;">QR codes are loading&hellip;</p>' : '';
                    linksHtml = cvSec('Profile Links', `${note}
                        <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 0.35rem 1.25rem; font-size: 0.8rem; color: #334155;">
                            ${links.map(l => `<li><strong style="color: #1e293b;">${escHtml(l.label)}:</strong> <a href="${escHtml(l.url)}" target="_blank" style="color: ${titleColor}; text-decoration: none; word-break: break-all;">${escHtml(shortUrl(l.url))}</a></li>`).join('')}
                        </ul>`);
                }
            }

            let objectiveHtml = '';
            if (cvConfig.sections.objective && home.objective.length) {
                objectiveHtml = cvSec('Objective', home.objective.map(par => `<p style="${bodyText} text-align: justify;">${par}</p>`).join(''));
            }

            let aboutHtml = '';
            if (cvConfig.sections.about && home.about.length) {
                aboutHtml = cvSec('About', home.about.map(par => `<p style="${bodyText} margin-bottom: 0.5rem; text-align: justify;">${par}</p>`).join(''));
            }

            let previewHtml = `
                <style>
                    ${themeStyles}
                    #cv-content-body ul, #cv-content-body ol {
                        color: #334155;
                    }
                    /* one marker everywhere: small filled squares (nested lists would otherwise get open circles) */
                    #cv-content-body ul.cv-bullets { list-style: square outside; }
                    #cv-content-body ul.cv-bullets > li { list-style-type: square; }
                    #cv-content-body ul.cv-bullets > li::marker { color: ${titleColor}; font-size: 0.9em; }
                    #cv-content-body .cv-qr svg { width: 100%; height: 100%; display: block; shape-rendering: crispEdges; }
                    #cv-content-body .cv-link-tile { break-inside: avoid; page-break-inside: avoid; }
                    #cv-content-body .cv-job-head { break-after: avoid; page-break-after: avoid; }
                    /* a long job entry may run across pages; its bullets stay whole */
                    #cv-content-body li.cv-job { break-inside: auto !important; page-break-inside: auto !important; }
                    @media print {
                        #cv-content-body {
                            padding: 0 !important;
                            box-shadow: none !important;
                            border-radius: 0 !important;
                            width: 100% !important;
                            max-width: 100% !important;
                        }
                    }
                </style>
                <div style="font-family: ${cvConfig.fontFamily}; color: #334155; line-height: 1.45;">
                    <!-- HEADER SECTION -->
                    <div style="text-align: center; border-bottom: 2px solid ${titleColor}; padding-bottom: 1rem; margin-bottom: 1.5rem;">
                        <h1 style="font-size: 1.9rem; font-weight: 800; color: #1e293b; margin: 0 0 0.25rem 0; text-transform: uppercase; letter-spacing: 0.5px;">Dr. Narassima M.S.</h1>
                        <p style="font-size: 1rem; color: ${titleColor}; font-weight: 700; margin: 0 0 0.35rem 0; letter-spacing: 0.25px;" class="cv-header-title">Assistant Professor of Operations</p>
                        <p style="font-size: 0.85rem; color: #475569; margin: 0 0 0.65rem 0; font-weight: 500;">Great Lakes Institute of Management, Chennai, India</p>
                        <p style="font-size: 0.8rem; color: #64748b; margin: 0; display: flex; justify-content: center; gap: 0.75rem; flex-wrap: wrap; font-weight: 500;">
                            <span><i class="fas fa-envelope" style="color: ${titleColor};"></i> msnarassima@gmail.com</span>
                            <span>|</span>
                            <span><i class="fab fa-linkedin" style="color: ${titleColor};"></i> linkedin.com/in/narassima</span>
                            <span>|</span>
                            <span><i class="fas fa-graduation-cap" style="color: ${titleColor};"></i> Scholar ID: RDFCAzYAAAAJ</span>
                        </p>
                    </div>

                    <!-- BODY SECTIONS -->
                    <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                        ${objectiveHtml}
                        ${coursesHtml}
                        ${interestsHtml}
                        ${toolsHtml}
                        ${eduHtml}
                        ${expHtml}
                        ${pubHtml}
                        ${contributionsHtml}
                        ${rolesHtml}
                        ${serviceHtml}
                        ${certHtml}
                        ${achHtml}
                        ${hobbiesHtml}
                        ${linksHtml}
                        ${aboutHtml}
                    </div>
                </div>
            `;
            
            cvContent.innerHTML = previewHtml;
        };

        const renderCustomizer = () => {
            let html = `
                <div style="font-family:'Outfit',sans-serif; display: flex; flex-direction: column; gap: 1.25rem;">
                    <div>
                        <h4 style="margin:0 0 0.75rem 0;font-size:0.88rem;font-weight:700;color:var(--text-primary);text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid var(--border-color);padding-bottom:0.4rem;"><i class="fas fa-palette" style="margin-right:0.5rem;color:var(--primary-color);"></i>CV Style &amp; Theme</h4>
                        <div style="display:flex;flex-direction:column;gap:0.5rem;">
                            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.82rem;color:var(--text-secondary);cursor:pointer;font-weight:600;">
                                <input type="radio" name="cv-theme" value="modern" ${cvConfig.theme === 'modern' ? 'checked' : ''} style="cursor:pointer;accent-color:var(--primary-color);"> Modern Professional
                            </label>
                            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.82rem;color:var(--text-secondary);cursor:pointer;font-weight:600;">
                                <input type="radio" name="cv-theme" value="academic" ${cvConfig.theme === 'academic' ? 'checked' : ''} style="cursor:pointer;accent-color:var(--primary-color);"> Classic Academic
                            </label>
                            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.82rem;color:var(--text-secondary);cursor:pointer;font-weight:600;">
                                <input type="radio" name="cv-theme" value="minimal" ${cvConfig.theme === 'minimal' ? 'checked' : ''} style="cursor:pointer;accent-color:var(--primary-color);"> Minimal Clean
                            </label>
                        </div>
                    </div>

                    <div>
                        <h4 style="margin:0 0 0.75rem 0;font-size:0.88rem;font-weight:700;color:var(--text-primary);text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid var(--border-color);padding-bottom:0.4rem;"><i class="fas fa-font" style="margin-right:0.5rem;color:var(--primary-color);"></i>Font Family</h4>
                        <select id="cv-font" style="width:100%;padding:0.4rem 0.5rem;border-radius:0;border:1px solid var(--border-color);background:var(--surface-color);color:var(--text-primary);font-size:0.8rem;font-weight:600;outline:none;cursor:pointer;">
                            <option value="'Outfit', 'Inter', sans-serif" ${cvConfig.fontFamily.includes('Outfit') ? 'selected' : ''}>Sans-Serif (Outfit / Inter)</option>
                            <option value="'Georgia', 'Times New Roman', serif" ${cvConfig.fontFamily.includes('Georgia') ? 'selected' : ''}>Serif (Georgia / Times)</option>
                            <option value="'Roboto', 'Helvetica', Arial, sans-serif" ${cvConfig.fontFamily.includes('Roboto') ? 'selected' : ''}>Clean (Roboto / Helvetica)</option>
                        </select>
                    </div>

                    <div>
                        <h4 style="margin:0 0 0.75rem 0;font-size:0.88rem;font-weight:700;color:var(--text-primary);text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid var(--border-color);padding-bottom:0.4rem;"><i class="fas fa-th-list" style="margin-right:0.5rem;color:var(--primary-color);"></i>Included Sections</h4>
                        <div style="display:flex;flex-direction:column;gap:0.5rem;">
                            ${CV_SECTIONS.map(([key, label]) => `
                            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.82rem;color:var(--text-secondary);cursor:pointer;font-weight:600;">
                                <input type="checkbox" id="sec-${key}" ${cvConfig.sections[key] ? 'checked' : ''} style="cursor:pointer;accent-color:var(--primary-color);"> ${label}
                            </label>`).join('')}
                        </div>
                    </div>

                    <div>
                        <h4 style="margin:0 0 0.75rem 0;font-size:0.88rem;font-weight:700;color:var(--text-primary);text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid var(--border-color);padding-bottom:0.4rem;"><i class="fas fa-briefcase" style="margin-right:0.5rem;color:var(--primary-color);"></i>Work Experience Detail</h4>
                        <div style="display:flex;flex-direction:column;gap:0.5rem;">
                            ${[['full', 'With responsibilities'], ['summary', 'Summary only']].map(([val, label]) => `
                            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.82rem;color:var(--text-secondary);cursor:pointer;font-weight:600;">
                                <input type="radio" name="cv-exp" value="${val}" ${cvConfig.expDetail === val ? 'checked' : ''} style="cursor:pointer;accent-color:var(--primary-color);"> ${label}
                            </label>`).join('')}
                        </div>
                    </div>

                    <div>
                        <h4 style="margin:0 0 0.75rem 0;font-size:0.88rem;font-weight:700;color:var(--text-primary);text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid var(--border-color);padding-bottom:0.4rem;"><i class="fas fa-qrcode" style="margin-right:0.5rem;color:var(--primary-color);"></i>Profile Links As</h4>
                        <div style="display:flex;flex-direction:column;gap:0.5rem;">
                            ${[['both', 'QR codes + URLs'], ['qr', 'QR codes'], ['urls', 'URLs only']].map(([val, label]) => `
                            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.82rem;color:var(--text-secondary);cursor:pointer;font-weight:600;">
                                <input type="radio" name="cv-links" value="${val}" ${cvConfig.linksMode === val ? 'checked' : ''} style="cursor:pointer;accent-color:var(--primary-color);"> ${label}
                            </label>`).join('')}
                        </div>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <h4 style="margin:0;font-size:0.88rem;font-weight:700;color:var(--text-primary);text-transform:uppercase;letter-spacing:0.5px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border-color);padding-bottom:0.4rem;">
                            <span><i class="fas fa-book" style="margin-right:0.5rem;color:var(--primary-color);"></i>Publications</span>
                            <span id="pub-count" style="font-size:0.72rem;color:var(--primary-color);text-transform:none;font-weight:600;">(${cvConfig.selectedPubIndices.length} Selected)</span>
                        </h4>
                        <div style="display:flex;gap:0.35rem;margin-bottom:0.25rem;">
                            <button id="pub-all" style="flex:1;background:var(--border-color);color:var(--text-primary);border:none;padding:0.25rem;font-size:0.72rem;font-weight:700;border-radius:4px;cursor:pointer;transition:var(--transition);">All</button>
                            <button id="pub-none" style="flex:1;background:var(--border-color);color:var(--text-primary);border:none;padding:0.25rem;font-size:0.72rem;font-weight:700;border-radius:4px;cursor:pointer;transition:var(--transition);">None</button>
                            <button id="pub-top10" style="flex:1.5;background:var(--border-color);color:var(--text-primary);border:none;padding:0.25rem;font-size:0.72rem;font-weight:700;border-radius:4px;cursor:pointer;transition:var(--transition);">Top 10</button>
                        </div>
                        <div id="pubs-checklist-container" style="max-height:200px;overflow-y:auto;border:1px solid var(--border-color);border-radius:6px;padding:0.4rem;background:var(--bg-color);display:flex;flex-direction:column;gap:0.4rem;">
                            ${(allPublications || []).map((pub, idx) => `
                                <label style="display:flex;align-items:flex-start;gap:0.35rem;font-size:0.72rem;color:var(--text-secondary);cursor:pointer;line-height:1.3;font-weight:500;padding:0.15rem;border-radius:3px;transition:var(--transition);" class="pub-check-item">
                                    <input type="checkbox" class="pub-select-check" data-idx="${idx}" ${cvConfig.selectedPubIndices.includes(idx) ? 'checked' : ''} style="margin-top:0.1rem;cursor:pointer;accent-color:var(--primary-color);">
                                    <span><strong>${pub.title}</strong> (${pub.year})</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
            customizePanel.innerHTML = html;

            // Bind Customizer Events
            customizePanel.querySelectorAll('input[name="cv-theme"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    cvConfig.theme = e.target.value;
                    updateCVPreview();
                });
            });

            const fontSelect = customizePanel.querySelector('#cv-font');
            if (fontSelect) {
                fontSelect.addEventListener('change', (e) => {
                    cvConfig.fontFamily = e.target.value;
                    updateCVPreview();
                });
            }

            customizePanel.querySelectorAll('input[name="cv-exp"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    cvConfig.expDetail = e.target.value;
                    updateCVPreview();
                });
            });

            customizePanel.querySelectorAll('input[name="cv-links"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    cvConfig.linksMode = e.target.value;
                    updateCVPreview();
                });
            });

            CV_SECTIONS.map(([key]) => key).forEach(sec => {
                const chk = customizePanel.querySelector(`#sec-${sec}`);
                if (chk) {
                    chk.addEventListener('change', (e) => {
                        cvConfig.sections[sec] = e.target.checked;
                        updateCVPreview();
                    });
                }
            });

            const btnAll = customizePanel.querySelector('#pub-all');
            const btnNone = customizePanel.querySelector('#pub-none');
            const btnTop10 = customizePanel.querySelector('#pub-top10');

            if (btnAll) {
                btnAll.addEventListener('click', () => {
                    cvConfig.selectedPubIndices = (allPublications || []).map((_, i) => i);
                    renderCustomizer();
                    updateCVPreview();
                });
            }
            if (btnNone) {
                btnNone.addEventListener('click', () => {
                    cvConfig.selectedPubIndices = [];
                    renderCustomizer();
                    updateCVPreview();
                });
            }
            if (btnTop10) {
                btnTop10.addEventListener('click', () => {
                    cvConfig.selectedPubIndices = (allPublications || []).slice(0, 10).map((_, i) => i);
                    renderCustomizer();
                    updateCVPreview();
                });
            }

            customizePanel.querySelectorAll('.pub-select-check').forEach(chk => {
                chk.addEventListener('change', (e) => {
                    const idx = parseInt(e.target.getAttribute('data-idx'));
                    if (e.target.checked) {
                        if (!cvConfig.selectedPubIndices.includes(idx)) {
                            cvConfig.selectedPubIndices.push(idx);
                        }
                    } else {
                        cvConfig.selectedPubIndices = cvConfig.selectedPubIndices.filter(i => i !== idx);
                    }
                    const countEl = customizePanel.querySelector('#pub-count');
                    if (countEl) countEl.textContent = `(${cvConfig.selectedPubIndices.length} Selected)`;
                    updateCVPreview();
                });
            });
        };

        viewCvBtn.addEventListener('click', () => {
            loadQrLib();
            renderCustomizer();
            updateCVPreview();
            cvModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
        
        closeCvBtn.addEventListener('click', () => {
            cvModal.style.display = 'none';
            document.body.style.overflow = '';
        });
        
        cvModal.addEventListener('click', (e) => {
            if (e.target === cvModal) {
                cvModal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
        
        printCvBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // ── Floating Navbar Horizontal Scroll Logic ──────────────────
    const navScrollLinks = document.getElementById('nav-links-scrollable');
    const scrollLeftBtn = document.getElementById('nav-scroll-left');
    const scrollRightBtn = document.getElementById('nav-scroll-right');
    
    if (navScrollLinks && scrollLeftBtn && scrollRightBtn) {
        const updateScrollArrows = () => {
            const scrollLeft = navScrollLinks.scrollLeft;
            const maxScrollLeft = navScrollLinks.scrollWidth - navScrollLinks.clientWidth;
            
            // Transition controls
            scrollLeftBtn.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            scrollRightBtn.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            
            // Show/hide left arrow based on scroll position
            if (scrollLeft <= 2) {
                scrollLeftBtn.style.opacity = '0';
                scrollLeftBtn.style.pointerEvents = 'none';
            } else {
                scrollLeftBtn.style.opacity = '1';
                scrollLeftBtn.style.pointerEvents = 'auto';
            }
            
            // Show/hide right arrow based on scroll position
            if (scrollLeft >= maxScrollLeft - 2) {
                scrollRightBtn.style.opacity = '0';
                scrollRightBtn.style.pointerEvents = 'none';
            } else {
                scrollRightBtn.style.opacity = '1';
                scrollRightBtn.style.pointerEvents = 'auto';
            }
        };

        // Scroll actions
        scrollLeftBtn.addEventListener('click', () => {
            navScrollLinks.scrollBy({ left: -200, behavior: 'smooth' });
        });

        scrollRightBtn.addEventListener('click', () => {
            navScrollLinks.scrollBy({ left: 200, behavior: 'smooth' });
        });

        navScrollLinks.addEventListener('scroll', updateScrollArrows);
        window.addEventListener('resize', updateScrollArrows);
        
        // Dynamic initial checks
        setTimeout(updateScrollArrows, 300);
        // fonts and layout settle after the first paint, so re-check then too
        window.addEventListener('load', updateScrollArrows);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateScrollArrows);
        if (window.ResizeObserver) new ResizeObserver(updateScrollArrows).observe(navScrollLinks);
        
        // Auto-center active link on click
        navScrollLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const linkElement = e.currentTarget;
                setTimeout(() => {
                    const containerWidth = navScrollLinks.clientWidth;
                    const linkLeft = linkElement.offsetLeft;
                    const linkWidth = linkElement.clientWidth;
                    const targetScroll = linkLeft - (containerWidth / 2) + (linkWidth / 2);
                    navScrollLinks.scrollTo({ left: targetScroll, behavior: 'smooth' });
                }, 50);
            });
        });
    }

    // ── Lumia Theme Palette Dropdown Toggle ──────────────────────
    const themePickerToggle = document.getElementById('theme-picker-toggle');
    const themePaletteDropdown = document.getElementById('theme-palette-dropdown');
    
    if (themePickerToggle && themePaletteDropdown) {
        themePickerToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = themePaletteDropdown.style.display === 'block';
            themePaletteDropdown.style.display = isOpen ? 'none' : 'block';
        });
        
        document.addEventListener('click', (e) => {
            if (!themePaletteDropdown.contains(e.target) && e.target !== themePickerToggle) {
                themePaletteDropdown.style.display = 'none';
            }
        });
    }

}); // end DOMContentLoaded
