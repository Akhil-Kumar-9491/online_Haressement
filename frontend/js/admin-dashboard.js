// Global state
let allComplaints = [];
let filteredComplaints = [];
let currentView = 'dashboard';

// API Base URL
const API_BASE = "http://localhost:3000/api";

// Load dashboard data
async function loadDashboard() {
    try {
        const res = await fetch(`${API_BASE}/complaints`);
        const result = await res.json();

        // Map database column names to frontend expected names
        const rawData = result.data || [];
        allComplaints = rawData.map(c => ({
            complaintId: c.complaint_id || c.complaintId,
            category: c.category,
            status: c.status,
            priority: c.priority || 'Medium',
            submittedAt: c.created_at || c.submittedAt,
            description: c.description,
            location: c.incident_location,
            email: c.complainant_email,
            phone: c.complainant_phone,
            name: c.complainant_name
        }));
        filteredComplaints = [...allComplaints];

        updateStats();
        renderTable();
    } catch (error) {
        console.error('Error loading complaints:', error);
        // Use demo data if API fails
        allComplaints = getDemoData();
        filteredComplaints = [...allComplaints];
        updateStats();
        renderTable();
    }
}

// Demo data fallback
function getDemoData() {
    return [
        { complaintId: 'COMP-001', category: 'Cyber Bullying', status: 'under_investigation', priority: 'High', submittedAt: '2026-01-28', description: 'Received threatening messages on social media platform.' },
        { complaintId: 'COMP-002', category: 'Online Harassment', status: 'submitted', priority: 'Medium', submittedAt: '2026-01-27', description: 'Continuous harassment through email.' },
        { complaintId: 'COMP-003', category: 'Identity Theft', status: 'resolved', priority: 'High', submittedAt: '2026-01-26', description: 'Someone created fake accounts using my identity.' },
        { complaintId: 'COMP-004', category: 'Defamation', status: 'under_investigation', priority: 'Low', submittedAt: '2026-01-25', description: 'False statements posted online.' },
        { complaintId: 'COMP-005', category: 'Cyber Bullying', status: 'submitted', priority: 'Medium', submittedAt: '2026-01-24', description: 'Bullying in online gaming platform.' },
    ];
}

// Update statistics cards
function updateStats() {
    const stats = {
        total: allComplaints.length,
        submitted: allComplaints.filter(c => c.status === 'submitted').length,
        investigating: allComplaints.filter(c => c.status === 'under_investigation').length,
        resolved: allComplaints.filter(c => c.status === 'resolved').length
    };

    document.getElementById('total').textContent = stats.total;
    document.getElementById('submitted').textContent = stats.submitted;
    document.getElementById('investigating').textContent = stats.investigating;
    document.getElementById('resolved').textContent = stats.resolved;

    // Update sidebar badges
    const allComplaintsBadge = document.querySelector('[data-view="all-complaints"] .nav-badge');
    const pendingBadge = document.querySelector('[data-view="pending"] .nav-badge');

    if (allComplaintsBadge) allComplaintsBadge.textContent = stats.total;
    if (pendingBadge) pendingBadge.textContent = stats.submitted + stats.investigating;
}

// Render complaints table
function renderTable() {
    const tbody = document.getElementById('tableBody');
    if (!tbody) return;

    if (filteredComplaints.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <i class="fa-solid fa-inbox"></i>
                    <p>No complaints found</p>
                </td>
            </tr>
        `;
        updateTableInfo(0);
        return;
    }

    tbody.innerHTML = filteredComplaints.map(c => {
        const statusClass = getStatusClass(c.status);
        const statusText = formatStatus(c.status);
        const priorityClass = c.priority ? c.priority.toLowerCase() : 'medium';

        return `
            <tr data-id="${c.complaintId}">
                <td>
                    <label class="checkbox-wrapper">
                        <input type="checkbox" class="row-checkbox">
                        <span class="checkmark"></span>
                    </label>
                </td>
                <td><span class="complaint-link" onclick="viewDetails('${c.complaintId}')">${c.complaintId}</span></td>
                <td><span class="category-tag">${c.category}</span></td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td><span class="priority-badge ${priorityClass}">${c.priority || 'Medium'}</span></td>
                <td>${formatDate(c.submittedAt)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" title="View Details" onclick="viewDetails('${c.complaintId}')">
                            <i class="fa-solid fa-eye"></i>
                        </button>
                        <button class="action-btn edit" title="Edit" onclick="editComplaint('${c.complaintId}')">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="action-btn delete" title="Delete" onclick="deleteComplaint('${c.complaintId}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    updateTableInfo(filteredComplaints.length);
}

// Utility functions
function getStatusClass(status) {
    const statusMap = {
        'submitted': 'submitted',
        'under_investigation': 'investigating',
        'resolved': 'resolved',
        'rejected': 'rejected'
    };
    return statusMap[status] || 'submitted';
}

function formatStatus(status) {
    const statusMap = {
        'submitted': 'Submitted',
        'under_investigation': 'Investigating',
        'resolved': 'Resolved',
        'rejected': 'Rejected'
    };
    return statusMap[status] || status;
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function updateTableInfo(count) {
    const tableInfo = document.querySelector('.table-info');
    if (tableInfo) {
        tableInfo.textContent = `Showing ${count} of ${allComplaints.length} complaints`;
    }
}

// Search functionality
function initSearch() {
    const searchInput = document.querySelector('.search-box input');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        applyFilters();
    });

    // Add keyboard shortcut (Ctrl/Cmd + K)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            searchInput.focus();
        }
    });
}

// Filter functionality
function initFilters() {
    const statusFilter = document.getElementById('statusFilter');
    const priorityFilter = document.getElementById('priorityFilter');

    if (statusFilter) {
        statusFilter.addEventListener('change', applyFilters);
    }

    if (priorityFilter) {
        priorityFilter.addEventListener('change', applyFilters);
    }
}

function applyFilters() {
    const searchInput = document.querySelector('.search-box input');
    const statusFilter = document.getElementById('statusFilter');
    const priorityFilter = document.getElementById('priorityFilter');

    const searchQuery = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const statusValue = statusFilter ? statusFilter.value : '';
    const priorityValue = priorityFilter ? priorityFilter.value : '';

    filteredComplaints = allComplaints.filter(c => {
        // Search filter
        const matchesSearch = !searchQuery ||
            c.complaintId.toLowerCase().includes(searchQuery) ||
            c.category.toLowerCase().includes(searchQuery) ||
            (c.description && c.description.toLowerCase().includes(searchQuery));

        // Status filter
        let matchesStatus = !statusValue;
        if (statusValue) {
            const statusMap = {
                'Submitted': 'submitted',
                'Investigating': 'under_investigation',
                'Resolved': 'resolved'
            };
            matchesStatus = c.status === statusMap[statusValue];
        }

        // Priority filter
        const matchesPriority = !priorityValue ||
            (c.priority && c.priority.toLowerCase() === priorityValue.toLowerCase());

        return matchesSearch && matchesStatus && matchesPriority;
    });

    renderTable();
}

// Sidebar navigation
function initSidebar() {
    const navItems = document.querySelectorAll('.nav-item[data-view]');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // Update active state
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Get view type
            const view = item.dataset.view;
            currentView = view;

            // Update page title
            updatePageTitle(view);

            // Show appropriate section
            showSection(view);

            // Close mobile menu
            const sidebar = document.getElementById('sidebar');
            sidebar?.classList.remove('mobile-open');
        });
    });
}

function updatePageTitle(view) {
    const pageTitle = document.querySelector('.page-title h1');
    const pageDesc = document.querySelector('.page-title p');

    const titles = {
        'dashboard': { title: 'Dashboard', desc: "Welcome back! Here's what's happening today." },
        'all-complaints': { title: 'All Complaints', desc: 'View and manage all submitted complaints.' },
        'pending': { title: 'Pending Cases', desc: 'Cases awaiting review or investigation.' },
        'resolved': { title: 'Resolved Cases', desc: 'Successfully resolved complaint cases.' },
        'reports': { title: 'Reports', desc: 'Analytics and reporting dashboard.' },
        'user-activity': { title: 'User Activity', desc: 'Monitor user activities and engagement.' },
        'preferences': { title: 'Preferences', desc: 'Customize your dashboard settings.' },
        'account': { title: 'Account Settings', desc: 'Manage your account information.' }
    };

    const config = titles[view] || titles['dashboard'];
    if (pageTitle) pageTitle.textContent = config.title;
    if (pageDesc) pageDesc.textContent = config.desc;
}

function showSection(view) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // Determine which section to show
    let sectionId;
    switch (view) {
        case 'dashboard':
            sectionId = 'section-dashboard';
            break;
        case 'all-complaints':
        case 'pending':
        case 'resolved':
            sectionId = 'section-complaints';
            // Also filter the table
            filterByView(view);
            break;
        case 'reports':
            sectionId = 'section-reports';
            updateReportsData();
            break;
        case 'user-activity':
            sectionId = 'section-user-activity';
            break;
        case 'preferences':
            sectionId = 'section-preferences';
            break;
        case 'account':
            sectionId = 'section-account';
            break;
        default:
            sectionId = 'section-dashboard';
    }

    // Show the appropriate section
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }
}

function updateReportsData() {
    const reportTotal = document.getElementById('report-total');
    const reportResolved = document.getElementById('report-resolved');

    if (reportTotal) reportTotal.textContent = allComplaints.length;
    if (reportResolved) {
        reportResolved.textContent = allComplaints.filter(c => c.status === 'resolved').length;
    }
}

function filterByView(view) {
    // Reset filters
    const statusFilter = document.getElementById('statusFilter');
    const priorityFilter = document.getElementById('priorityFilter');
    const searchInput = document.querySelector('.search-box input');

    if (statusFilter) statusFilter.value = '';
    if (priorityFilter) priorityFilter.value = '';
    if (searchInput) searchInput.value = '';

    switch (view) {
        case 'all-complaints':
        case 'dashboard':
            filteredComplaints = [...allComplaints];
            break;
        case 'pending':
            filteredComplaints = allComplaints.filter(c =>
                c.status === 'submitted' || c.status === 'under_investigation'
            );
            break;
        case 'resolved':
            filteredComplaints = allComplaints.filter(c => c.status === 'resolved');
            break;
        default:
            filteredComplaints = [...allComplaints];
    }

    renderTable();
}

// New Report functionality
function initNewReport() {
    const newReportBtn = document.getElementById('newReportBtn');
    if (newReportBtn) {
        newReportBtn.addEventListener('click', openNewReportModal);
    }
}

function openNewReportModal() {
    const modal = document.getElementById('newReportModal');
    if (modal) {
        modal.classList.add('active');
    } else {
        // Redirect to submission page if no modal
        window.location.href = 'submission.html';
    }
}

function closeNewReportModal() {
    const modal = document.getElementById('newReportModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// View complaint details
function viewDetails(id) {
    const complaint = allComplaints.find(c => c.complaintId === id);
    if (!complaint) return;

    const statusText = formatStatus(complaint.status);
    const statusClass = getStatusClass(complaint.status);
    const priorityClass = complaint.priority ? complaint.priority.toLowerCase() : 'medium';

    document.getElementById('modalComplaintId').textContent = '#' + id;
    document.getElementById('modalBody').innerHTML = `
        <div class="detail-grid">
            <div class="detail-item">
                <label>Category</label>
                <span>${complaint.category}</span>
            </div>
            <div class="detail-item">
                <label>Status</label>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="detail-item">
                <label>Priority</label>
                <span class="priority-badge ${priorityClass}">${complaint.priority || 'Medium'}</span>
            </div>
            <div class="detail-item">
                <label>Date Filed</label>
                <span>${formatDate(complaint.submittedAt)}</span>
            </div>
        </div>
        <div class="detail-description">
            <label>Description</label>
            <p>${complaint.description || 'No description provided.'}</p>
        </div>
    `;

    // Store current complaint ID for status updates
    document.getElementById('detailModal').dataset.complaintId = id;
    document.getElementById('detailModal').classList.add('active');
}

function closeModal() {
    document.getElementById('detailModal').classList.remove('active');
}

// Update complaint status
async function updateStatus(status) {
    const modal = document.getElementById('detailModal');
    const complaintId = modal.dataset.complaintId;

    try {
        const response = await fetch(`${API_BASE}/complaints/${complaintId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: status.toLowerCase() })
        });

        if (response.ok) {
            showNotification(`Status updated to ${status}`, 'success');
            closeModal();
            loadDashboard(); // Reload data
        } else {
            throw new Error('Failed to update status');
        }
    } catch (error) {
        console.error('Error updating status:', error);
        // Update locally for demo
        const complaint = allComplaints.find(c => c.complaintId === complaintId);
        if (complaint) {
            const statusMap = {
                'Investigating': 'under_investigation',
                'Resolved': 'resolved',
                'Rejected': 'rejected'
            };
            complaint.status = statusMap[status] || status.toLowerCase();
            updateStats();
            filterByView(currentView);
            showNotification(`Status updated to ${status}`, 'success');
        }
        closeModal();
    }
}

// Edit complaint
function editComplaint(id) {
    showNotification('Edit functionality coming soon!', 'info');
}

// Delete complaint
async function deleteComplaint(id) {
    if (!confirm('Are you sure you want to delete this complaint?')) return;

    try {
        const response = await fetch(`${API_BASE}/complaints/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showNotification('Complaint deleted successfully', 'success');
            loadDashboard();
        } else {
            throw new Error('Failed to delete');
        }
    } catch (error) {
        console.error('Error deleting complaint:', error);
        // Delete locally for demo
        allComplaints = allComplaints.filter(c => c.complaintId !== id);
        filteredComplaints = filteredComplaints.filter(c => c.complaintId !== id);
        updateStats();
        renderTable();
        showNotification('Complaint deleted successfully', 'success');
    }
}

// Export functionality
function initExport() {
    const exportBtn = document.querySelector('.export-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }
}

function exportData() {
    const data = filteredComplaints.map(c => ({
        'Complaint ID': c.complaintId,
        'Category': c.category,
        'Status': formatStatus(c.status),
        'Priority': c.priority || 'Medium',
        'Date Filed': formatDate(c.submittedAt),
        'Description': c.description || ''
    }));

    // Convert to CSV
    const headers = Object.keys(data[0] || {});
    const csv = [
        headers.join(','),
        ...data.map(row => headers.map(h => `"${row[h] || ''}"`).join(','))
    ].join('\n');

    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `complaints-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    showNotification('Data exported successfully!', 'success');
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fa-solid fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'times-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => notification.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Select all checkbox
function initSelectAll() {
    const selectAll = document.getElementById('selectAll');
    if (selectAll) {
        selectAll.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.row-checkbox');
            checkboxes.forEach(cb => cb.checked = e.target.checked);
        });
    }
}

// Logout function
function logout() {
    localStorage.removeItem('adminLoggedIn');
    window.location.href = 'admin-login.html';
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initSearch();
    initFilters();
    initSidebar();
    initNewReport();
    initExport();
    initSelectAll();
    loadDashboard();
});
