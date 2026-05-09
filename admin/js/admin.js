const API = '../api';
let currentPage = 'dashboard';
let state = { projects: [], skills: [], social: [], contact: [], messages: [] };

// Utility
const api = async (endpoint, options = {}) => {
    const url = `${API}/${endpoint}`;
    const config = {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    };
    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
        config.body = JSON.stringify(options.body);
    }
    if (options.method && options.method !== 'GET') {
        config.headers['X-Requested-With'] = 'XMLHttpRequest';
    }
    const res = await fetch(url, config);
    if (!res.ok) {
        const text = await res.text();
        let msg;
        try { const j = JSON.parse(text); msg = j.error || j.message || text; } catch { msg = text || res.statusText; }
        throw new Error(msg);
    }
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Request failed');
    return data;
};

const toast = (message, type = 'success') => {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
};

// Auth check
const checkAuth = async () => {
    try {
        const { data } = await api('check-auth.php');
        if (!data.authenticated) {
            window.location.href = 'login.html';
            return false;
        }
        document.getElementById('adminUser').textContent = data.username;
        return true;
    } catch (e) {
        const msg = e.message || '';
        if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('Network')) {
            alert('Cannot reach the server. Make sure PHP is running and you are accessing via http:// (not file://).\n\nTip: Run "php -S localhost:8000" in the project folder, then open http://localhost:8000/admin/');
        } else if (msg.includes('Database connection failed')) {
            alert('Database is not set up. Run setup.php or import database.sql first.');
        } else {
            alert('Error: ' + msg);
        }
        window.location.href = 'login.html';
        return false;
    }
};

// Logout
const logout = async () => {
    await api('logout.php');
    window.location.href = 'login.html';
};

// Navigation
const navigate = (page) => {
    currentPage = page;
    document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));
    const link = document.querySelector(`.sidebar-nav a[data-page="${page}"]`);
    if (link) link.classList.add('active');
    document.getElementById('pageTitle').textContent = link ? link.textContent.trim() : 'Dashboard';
    renderPage(page);
};

const renderPage = async (page) => {
    const container = document.getElementById('pageContent');
    switch (page) {
        case 'dashboard': await renderDashboard(container); break;
        case 'projects': await renderProjects(container); break;
        case 'about': await renderAbout(container); break;
        case 'skills': await renderSkills(container); break;
        case 'social': await renderSocial(container); break;
        case 'contact': await renderContact(container); break;
        case 'messages': await renderMessages(container); break;
        default: await renderDashboard(container);
    }
};

// ==================== DASHBOARD ====================
const renderDashboard = async (container) => {
    try {
        const [projRes, msgRes, skillsRes] = await Promise.all([
            api('projects.php'),
            api('messages.php'),
            api('skills.php'),
        ]);
        state.projects = projRes.data;
        state.messages = msgRes.data;
        state.skills = skillsRes.data;

        const unread = state.messages.filter(m => !m.is_read).length;

        container.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon purple"><i class="fas fa-folder"></i></div>
                    <div class="stat-info">
                        <div class="stat-number">${state.projects.length}</div>
                        <div class="stat-label">Total Projects</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon green"><i class="fas fa-code"></i></div>
                    <div class="stat-info">
                        <div class="stat-number">${state.skills.length}</div>
                        <div class="stat-label">Skills</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon red"><i class="fas fa-envelope"></i></div>
                    <div class="stat-info">
                        <div class="stat-number">${state.messages.length}</div>
                        <div class="stat-label">Messages</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon yellow"><i class="fas fa-bell"></i></div>
                    <div class="stat-info">
                        <div class="stat-number">${unread}</div>
                        <div class="stat-label">Unread Messages</div>
                    </div>
                </div>
            </div>
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-clock"></i> Recent Messages</h2>
                </div>
                ${state.messages.length ? state.messages.slice(0, 5).map(m => `
                    <div class="message-item ${!m.is_read ? 'unread' : ''}">
                        <div class="message-header">
                            <h4>${m.name}</h4>
                            <span class="message-date">${m.created_at || ''}</span>
                        </div>
                        <div class="message-subject">${m.subject || 'No subject'}</div>
                        <div class="message-text">${m.message?.substring(0, 150)}${m.message?.length > 150 ? '...' : ''}</div>
                    </div>
                `).join('') : '<div class="empty"><p>No messages yet.</p></div>'}
            </div>
        `;
    } catch {
        container.innerHTML = '<div class="empty"><i class="fas fa-exclamation-triangle"></i><p>Failed to load dashboard.</p></div>';
    }
};

// ==================== PROJECTS ====================
const renderProjects = async (container) => {
    try {
        const { data: projects } = await api('projects.php');
        state.projects = projects;

        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-folder"></i> Portfolio Projects</h2>
                    <button class="btn btn-primary" onclick="openProjectModal()"><i class="fas fa-plus"></i> Add Project</button>
                </div>
                ${projects.length ? `
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Date</th>
                                <th>Image</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${projects.map(p => `
                                <tr>
                                    <td><strong>${p.title}</strong></td>
                                    <td><span style="background:rgba(108,92,231,0.1);color:var(--primary);padding:2px 10px;border-radius:50px;font-size:0.8rem;">${p.category}</span></td>
                                    <td>${p.project_date || '-'}</td>
                                    <td>${p.image ? '<i class="fas fa-check-circle" style="color:var(--success)"></i>' : '<i class="fas fa-times-circle" style="color:var(--text-muted)"></i>'}</td>
                                    <td>
                                        <div class="table-actions">
                                            <button class="btn btn-sm btn-outline" onclick="openProjectModal(${p.id})"><i class="fas fa-edit"></i></button>
                                            <button class="btn btn-sm btn-danger" onclick="deleteProject(${p.id})"><i class="fas fa-trash"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>` : '<div class="empty"><i class="fas fa-folder-open"></i><p>No projects yet. Click "Add Project" to create one.</p></div>'}
            </div>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty"><i class="fas fa-exclamation-triangle"></i><p>${err.message}</p></div>`;
    }
};

const openProjectModal = async (id = null) => {
    const backdrop = document.getElementById('projectModal');
    const form = document.getElementById('projectForm');
    const title = document.getElementById('projectModalTitle');

    form.reset();
    document.getElementById('projectId').value = '';
    document.getElementById('imagePreview').classList.remove('show');
    document.getElementById('projectImage').value = '';

    if (id) {
        title.textContent = 'Edit Project';
        try {
            const { data: project } = await api(`projects.php?id=${id}`);
            document.getElementById('projectId').value = project.id;
            document.getElementById('projectTitle').value = project.title;
            document.getElementById('projectDescription').value = project.description || '';
            document.getElementById('projectCategory').value = project.category || '';
            document.getElementById('projectDate').value = project.project_date || '';
            document.getElementById('projectLink').value = project.link || '';
            if (project.image) {
                document.getElementById('projectImage').value = project.image;
                const preview = document.getElementById('imagePreview');
                preview.src = `../uploads/${project.image}`;
                preview.classList.add('show');
            }
        } catch (err) {
            toast(err.message, 'error');
            return;
        }
    } else {
        title.textContent = 'Add Project';
    }

    backdrop.classList.add('active');
};

const saveProject = async () => {
    const id = document.getElementById('projectId').value;
    const data = {
        title: document.getElementById('projectTitle').value,
        description: document.getElementById('projectDescription').value,
        category: document.getElementById('projectCategory').value,
        project_date: document.getElementById('projectDate').value,
        image: document.getElementById('projectImage').value,
        link: document.getElementById('projectLink').value,
    };

    if (!data.title) { toast('Title is required', 'error'); return; }

    try {
        if (id) {
            await api(`projects.php?id=${id}`, { method: 'PUT', body: data });
            toast('Project updated successfully');
        } else {
            await api('projects.php', { method: 'POST', body: data });
            toast('Project created successfully');
        }
        closeModal('projectModal');
        navigate('projects');
    } catch (err) {
        toast(err.message, 'error');
    }
};

const deleteProject = async (id) => {
    if (!confirm('Delete this project permanently?')) return;
    try {
        await api(`projects.php?id=${id}`, { method: 'DELETE' });
        toast('Project deleted');
        navigate('projects');
    } catch (err) {
        toast(err.message, 'error');
    }
};

// ==================== ABOUT ====================
const renderAbout = async (container) => {
    try {
        const { data: about } = await api('about.php');
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-user"></i> About Me</h2>
                    <button class="btn btn-primary" onclick="saveAbout()"><i class="fas fa-save"></i> Save</button>
                </div>
                <div class="form-group">
                    <label for="aboutContent">About Content</label>
                    <textarea id="aboutContent" rows="12">${(about.content || '').replace(/</g, '&lt;')}</textarea>
                </div>
            </div>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty"><p>${err.message}</p></div>`;
    }
};

const saveAbout = async () => {
    const content = document.getElementById('aboutContent').value;
    if (!content) { toast('Content is required', 'error'); return; }
    try {
        await api('about.php', { method: 'POST', body: { content } });
        toast('About content saved');
    } catch (err) {
        toast(err.message, 'error');
    }
};

// ==================== SKILLS ====================
const renderSkills = async (container) => {
    try {
        const { data: skills } = await api('skills.php');
        state.skills = skills;

        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-code"></i> Skills</h2>
                    <button class="btn btn-primary" onclick="openSkillModal()"><i class="fas fa-plus"></i> Add Skill</button>
                </div>
                ${skills.length ? `
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr><th>Name</th><th>Category</th><th>Icon</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            ${skills.map(s => `
                                <tr>
                                    <td><strong>${s.name}</strong></td>
                                    <td><span style="background:rgba(108,92,231,0.1);color:var(--primary);padding:2px 10px;border-radius:50px;font-size:0.8rem;">${s.category}</span></td>
                                    <td><i class="${s.icon || 'fas fa-code'}"></i></td>
                                    <td>
                                        <div class="table-actions">
                                            <button class="btn btn-sm btn-outline" onclick="openSkillModal(${s.id})"><i class="fas fa-edit"></i></button>
                                            <button class="btn btn-sm btn-danger" onclick="deleteSkill(${s.id})"><i class="fas fa-trash"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>` : '<div class="empty"><p>No skills added.</p></div>'}
            </div>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty"><p>${err.message}</p></div>`;
    }
};

const openSkillModal = (id = null) => {
    const backdrop = document.getElementById('skillModal');
    const form = document.getElementById('skillForm');
    form.reset();
    document.getElementById('skillId').value = '';

    if (id) {
        const skill = state.skills.find(s => s.id == id);
        if (skill) {
            document.getElementById('skillId').value = skill.id;
            document.getElementById('skillName').value = skill.name;
            document.getElementById('skillIcon').value = skill.icon || 'fas fa-code';
            document.getElementById('skillCategory').value = skill.category;
            document.getElementById('skillModalTitle').textContent = 'Edit Skill';
        }
    } else {
        document.getElementById('skillModalTitle').textContent = 'Add Skill';
    }
    backdrop.classList.add('active');
};

const saveSkill = async () => {
    const id = document.getElementById('skillId').value;
    const data = {
        name: document.getElementById('skillName').value,
        icon: document.getElementById('skillIcon').value || 'fas fa-code',
        category: document.getElementById('skillCategory').value,
    };
    if (!data.name) { toast('Skill name is required', 'error'); return; }
    try {
        if (id) {
            await api(`skills.php?id=${id}`, { method: 'PUT', body: data });
            toast('Skill updated');
        } else {
            await api('skills.php', { method: 'POST', body: data });
            toast('Skill added');
        }
        closeModal('skillModal');
        navigate('skills');
    } catch (err) {
        toast(err.message, 'error');
    }
};

const deleteSkill = async (id) => {
    if (!confirm('Delete this skill?')) return;
    try {
        await api(`skills.php?id=${id}`, { method: 'DELETE' });
        toast('Skill deleted');
        navigate('skills');
    } catch (err) {
        toast(err.message, 'error');
    }
};

// ==================== SOCIAL LINKS ====================
const renderSocial = async (container) => {
    try {
        const { data: social } = await api('social.php');
        state.social = social;

        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-share-alt"></i> Social Links</h2>
                    <button class="btn btn-primary" onclick="openSocialModal()"><i class="fas fa-plus"></i> Add Link</button>
                </div>
                ${social.length ? `
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr><th>Platform</th><th>URL</th><th>Icon</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            ${social.map(s => `
                                <tr>
                                    <td><strong>${s.platform}</strong></td>
                                    <td><a href="${s.url}" target="_blank" style="color:var(--primary);">${s.url}</a></td>
                                    <td><i class="${s.icon || 'fab fa-link'}"></i></td>
                                    <td>
                                        <div class="table-actions">
                                            <button class="btn btn-sm btn-outline" onclick="openSocialModal(${s.id})"><i class="fas fa-edit"></i></button>
                                            <button class="btn btn-sm btn-danger" onclick="deleteSocial(${s.id})"><i class="fas fa-trash"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>` : '<div class="empty"><p>No social links added.</p></div>'}
            </div>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty"><p>${err.message}</p></div>`;
    }
};

const openSocialModal = (id = null) => {
    const backdrop = document.getElementById('socialModal');
    const form = document.getElementById('socialForm');
    form.reset();
    document.getElementById('socialId').value = '';

    if (id) {
        const link = state.social.find(s => s.id == id);
        if (link) {
            document.getElementById('socialId').value = link.id;
            document.getElementById('socialPlatform').value = link.platform;
            document.getElementById('socialUrl').value = link.url;
            document.getElementById('socialIcon').value = link.icon || 'fab fa-link';
            document.getElementById('socialModalTitle').textContent = 'Edit Social Link';
        }
    } else {
        document.getElementById('socialModalTitle').textContent = 'Add Social Link';
    }
    backdrop.classList.add('active');
};

const saveSocial = async () => {
    const id = document.getElementById('socialId').value;
    const data = {
        platform: document.getElementById('socialPlatform').value,
        url: document.getElementById('socialUrl').value,
        icon: document.getElementById('socialIcon').value || 'fab fa-link',
    };
    if (!data.platform || !data.url) { toast('Platform and URL are required', 'error'); return; }
    try {
        const endpoint = id ? `social.php?id=${id}` : 'social.php';
        await api(endpoint, { method: 'POST', body: data });
        toast(id ? 'Social link updated' : 'Social link added');
        closeModal('socialModal');
        navigate('social');
    } catch (err) {
        toast(err.message, 'error');
    }
};

const deleteSocial = async (id) => {
    if (!confirm('Delete this social link?')) return;
    try {
        await api(`social.php?id=${id}`, { method: 'DELETE' });
        toast('Social link deleted');
        navigate('social');
    } catch (err) {
        toast(err.message, 'error');
    }
};

// ==================== CONTACT INFO ====================
const renderContact = async (container) => {
    try {
        const { data: contact } = await api('contact.php');
        state.contact = contact;

        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-address-card"></i> Contact Information</h2>
                    <button class="btn btn-primary" onclick="saveContactInfo()"><i class="fas fa-save"></i> Save All</button>
                </div>
                <p style="color:var(--text-secondary);margin-bottom:20px;">Manage your contact details displayed on the portfolio.</p>
                ${contact.length ? contact.map((c, i) => `
                    <div class="form-row">
                        <div class="form-group">
                            <label>Label ${i + 1}</label>
                            <input type="text" class="contact-label" value="${c.label}">
                        </div>
                        <div class="form-group">
                            <label>Value ${i + 1}</label>
                            <input type="text" class="contact-value" value="${c.value}">
                        </div>
                        <div class="form-group" style="display:none;">
                            <input type="hidden" class="contact-id" value="${c.id}">
                            <input type="text" class="contact-icon" value="${c.icon || 'fas fa-info'}">
                        </div>
                    </div>
                `).join('') : '<div class="empty"><p>No contact info.</p></div>'}
            </div>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty"><p>${err.message}</p></div>`;
    }
};

const saveContactInfo = async () => {
    const items = [];
    document.querySelectorAll('.contact-label').forEach((el, i) => {
        const idEl = document.querySelectorAll('.contact-id')[i];
        const iconEl = document.querySelectorAll('.contact-icon')[i];
        const valueEl = document.querySelectorAll('.contact-value')[i];
        items.push({
            id: idEl?.value || 0,
            label: el.value,
            value: valueEl?.value || '',
            icon: iconEl?.value || 'fas fa-info',
        });
    });

    if (!items.length) { toast('No contact info to save', 'error'); return; }

    try {
        await api('contact.php?action=update', { method: 'POST', body: { items } });
        toast('Contact info saved');
    } catch (err) {
        toast(err.message, 'error');
    }
};

// ==================== MESSAGES ====================
const renderMessages = async (container) => {
    try {
        const { data: messages } = await api('messages.php');
        state.messages = messages;

        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-envelope"></i> Messages (${messages.length})</h2>
                </div>
                ${messages.length ? messages.map(m => `
                    <div class="message-item ${!m.is_read ? 'unread' : ''}">
                        <div class="message-header">
                            <h4>${m.name} <span style="font-weight:400;color:var(--text-secondary);font-size:0.85rem;">&lt;${m.email}&gt;</span></h4>
                            <span class="message-date">${m.created_at || ''}</span>
                        </div>
                        <div class="message-subject"><strong>Subject:</strong> ${m.subject || 'No subject'}</div>
                        <div class="message-text">${m.message}</div>
                        <div class="message-actions">
                            ${!m.is_read ? `<button class="btn btn-sm btn-outline" onclick="markRead(${m.id})"><i class="fas fa-check"></i> Mark Read</button>` : ''}
                            <button class="btn btn-sm btn-danger" onclick="deleteMessage(${m.id})"><i class="fas fa-trash"></i> Delete</button>
                        </div>
                    </div>
                `).join('') : '<div class="empty"><i class="fas fa-inbox"></i><p>No messages received yet.</p></div>'}
            </div>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty"><p>${err.message}</p></div>`;
    }
};

const markRead = async (id) => {
    try {
        await api(`messages.php?action=read&id=${id}`, { method: 'POST' });
        toast('Marked as read');
        navigate('messages');
    } catch (err) {
        toast(err.message, 'error');
    }
};

const deleteMessage = async (id) => {
    if (!confirm('Delete this message?')) return;
    try {
        await api(`messages.php?id=${id}`, { method: 'DELETE' });
        toast('Message deleted');
        navigate('messages');
    } catch (err) {
        toast(err.message, 'error');
    }
};

// ==================== IMAGE UPLOAD ====================
const uploadImage = async (input) => {
    const file = input.files[0];
    if (!file) return;

    const preview = document.getElementById('imagePreview');
    const hidden = document.getElementById('projectImage');

    const formData = new FormData();
    formData.append('file', file);

    try {
        const res = await fetch(`${API}/upload.php`, {
            method: 'POST',
            body: formData,
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);

        hidden.value = data.data.filename;
        preview.src = `../uploads/${data.data.filename}`;
        preview.classList.add('show');
        toast('Image uploaded');
    } catch (err) {
        toast(err.message, 'error');
    }
};

// ==================== MODAL UTILITIES ====================
const closeModal = (id) => {
    document.getElementById(id).classList.remove('active');
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    const authed = await checkAuth();
    if (!authed) return;

    document.getElementById('logoutBtn').addEventListener('click', logout);

    document.querySelectorAll('.sidebar-nav a[data-page]').forEach(a => {
        a.addEventListener('click', (e) => {
            e.preventDefault();
            navigate(a.dataset.page);
        });
    });

    // Mobile sidebar toggle
    const toggleBtn = document.getElementById('mobileToggle');
    const sidebar = document.querySelector('.sidebar');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
    }

    // Hash-based routing
    const hash = window.location.hash.replace('#', '');
    navigate(hash || 'dashboard');
});
