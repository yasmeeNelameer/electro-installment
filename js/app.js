/**
 * Frontend Application Controller for Appliance Installment Sales System
 * Manages UI Views, Event Handlers, Modals & Dynamic Renderers
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global App State
  let currentUser = window.backend.getCurrentUser();
  let currentActiveTab = 'dashboard';
  let activeInstallmentToPay = null;

  // --- Initial DOM Render & Listeners ---
  initApp();

  function initApp() {
    bindEvents();
    if (currentUser) {
      showMainLayout();
    } else {
      showLoginView();
    }
  }

  function bindEvents() {
    // Auth Forms
    document.getElementById('form-login').addEventListener('submit', handleLogin);
    document.getElementById('btn-logout').addEventListener('click', handleLogout);

    // Quick Login Demo Buttons
    document.getElementById('btn-quick-admin').addEventListener('click', () => {
      document.getElementById('login-email').value = 'admin@store.com';
      document.getElementById('login-password').value = 'admin123';
      handleLogin(new Event('submit'));
    });

    document.getElementById('btn-quick-customer').addEventListener('click', () => {
      document.getElementById('login-email').value = 'ahmed@example.com';
      document.getElementById('login-password').value = '123456';
      handleLogin(new Event('submit'));
    });

    document.getElementById('btn-quick-customer2').addEventListener('click', () => {
      document.getElementById('login-email').value = 'mohamed@example.com';
      document.getElementById('login-password').value = '123456';
      handleLogin(new Event('submit'));
    });

    // Navigation Tabs
    document.querySelectorAll('.nav-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.getAttribute('data-tab');
        switchTab(tab);
      });
    });

    // Modals
    document.querySelectorAll('.close-modal').forEach(btn => {
      btn.addEventListener('click', closeModal);
    });

    // Contract Form Calculations (Dynamic Preview)
    const downInput = document.getElementById('contract-downpayment');
    const monthsInput = document.getElementById('contract-months');
    const productSelect = document.getElementById('contract-product');

    if (downInput && monthsInput && productSelect) {
      [downInput, monthsInput, productSelect].forEach(el => {
        el.addEventListener('input', calculateContractPreview);
      });
    }

    // Form Submissions
    document.getElementById('form-add-product').addEventListener('submit', handleAddProduct);
    document.getElementById('form-add-customer').addEventListener('submit', handleAddCustomer);
    document.getElementById('form-new-contract').addEventListener('submit', handleCreateContract);
    document.getElementById('form-pay-installment').addEventListener('submit', handlePayInstallment);

    // Backup & Restore
    document.getElementById('btn-export-db').addEventListener('click', exportDatabase);
    document.getElementById('btn-import-db').addEventListener('click', importDatabase);
  }

  // --- Auth Handlers ---
  function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      const session = window.backend.login(email, password);
      currentUser = session.user;
      showToast(`مرحباً بك، ${currentUser.name}`, 'success');
      showMainLayout();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function handleLogout() {
    window.backend.logout();
    currentUser = null;
    showToast('تم تسجيل الخروج بنجاح', 'info');
    showLoginView();
  }

  function showLoginView() {
    document.getElementById('view-login').classList.remove('hidden');
    document.getElementById('view-app').classList.add('hidden');
  }

  function showMainLayout() {
    document.getElementById('view-login').classList.add('hidden');
    document.getElementById('view-app').classList.remove('hidden');

    // Update Header Profile Info
    document.getElementById('user-display-name').textContent = currentUser.name;
    document.getElementById('user-role-badge').textContent = currentUser.role === 'admin' ? 'مدير النظام (الأدمن)' : 'بوابة العميل';

    // Show/Hide Navigation options based on Role
    if (currentUser.role === 'admin') {
      document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
      document.querySelectorAll('.customer-only').forEach(el => el.classList.add('hidden'));
      switchTab('dashboard');
    } else {
      document.querySelectorAll('.admin-only').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('.customer-only').forEach(el => el.classList.remove('hidden'));
      switchTab('customer-portal');
    }
  }

  function switchTab(tab) {
    currentActiveTab = tab;

    // Active Tab CSS
    document.querySelectorAll('.nav-link').forEach(btn => {
      if (btn.getAttribute('data-tab') === tab) {
        btn.classList.add('bg-copper', 'text-white');
        btn.classList.remove('text-muted');
      } else {
        btn.classList.remove('bg-copper', 'text-white');
        btn.classList.add('text-muted');
      }
    });

    // Hide all sections
    document.querySelectorAll('.tab-section').forEach(sec => sec.classList.add('hidden'));

    // Show selected section & trigger renderers
    const target = document.getElementById(`tab-${tab}`);
    if (target) {
      target.classList.remove('hidden');
      renderTabContent(tab);
    }
  }

  function renderTabContent(tab) {
    switch (tab) {
      case 'dashboard':
        renderDashboard();
        break;
      case 'products':
        renderProducts();
        break;
      case 'customers':
        renderCustomers();
        break;
      case 'new-contract':
        populateContractForm();
        break;
      case 'installments':
        renderInstallmentsTable();
        break;
      case 'customer-portal':
        renderCustomerPortal();
        break;
    }
  }

  // --- Render Dashboard ---
  function renderDashboard() {
    const stats = window.backend.getDashboardStats();

    document.getElementById('stat-total-sales').textContent = formatMoney(stats.totalSalesValue);
    document.getElementById('stat-collected').textContent = formatMoney(stats.totalCollectedOverall);
    document.getElementById('stat-remaining').textContent = formatMoney(stats.totalRemainingBalance);
    document.getElementById('stat-overdue').textContent = stats.overdueCount;

    // Render Low Stock Alert Banner if any
    const lowStockContainer = document.getElementById('low-stock-container');
    if (stats.lowStockProducts.length > 0) {
      lowStockContainer.innerHTML = `
        <div class="glass-panel p-4 mb-6 border-amber-500/50 bg-amber-950/20 text-amber-200 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="text-2xl">⚠️</span>
            <div>
              <h4 class="font-bold">تنبيه نقص المخزون! (${stats.lowStockProducts.length} أجهزة)</h4>
              <p class="text-sm text-amber-300/80">الأجهزة التالية أوشكت على النفاد: ${stats.lowStockProducts.map(p => `${p.name} (المتبقي: ${p.stock})`).join(' ، ')}</p>
            </div>
          </div>
          <button onclick="document.querySelector('[data-tab=products]').click()" class="btn-gold text-xs py-2 px-3">إدارة المخزون</button>
        </div>
      `;
    } else {
      lowStockContainer.innerHTML = '';
    }

    // Render Recent Installments
    const recentInsts = window.backend.getInstallments().slice(0, 5);
    const tbody = document.getElementById('table-recent-installments');
    tbody.innerHTML = recentInsts.map(inst => `
      <tr>
        <td class="font-bold">${inst.customerName}</td>
        <td>${inst.contractNumber}</td>
        <td>القسط ${inst.installmentNumber} من ${inst.totalInstallments}</td>
        <td class="font-extrabold text-gold">${formatMoney(inst.amount)}</td>
        <td>${inst.dueDate}</td>
        <td>${getStatusBadge(inst.status)}</td>
        <td>
          ${inst.status !== 'paid' ? `<button onclick="openPayModal('${inst.id}')" class="btn-gold py-1 px-3 text-xs">تحصيل</button>` : `<span class="paid-stamp">مدفوع</span>`}
        </td>
      </tr>
    `).join('');
  }

  // --- Render Products ---
  function renderProducts() {
    const products = window.backend.getProducts();
    const grid = document.getElementById('products-grid');

    grid.innerHTML = products.map(p => `
      <div class="glass-card overflow-hidden">
        <div class="h-44 overflow-hidden relative">
          <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover transform hover:scale-105 transition-all duration-300">
          <span class="absolute top-3 right-3 bg-slate-900/80 text-amber-400 font-bold px-3 py-1 rounded-full text-xs border border-amber-500/30">${p.category}</span>
          <span class="absolute bottom-3 left-3 ${p.stock <= 3 ? 'bg-red-900/90 text-red-200' : 'bg-slate-900/80 text-emerald-300'} font-bold px-3 py-1 rounded-full text-xs">المخزون: ${p.stock} قطعة</span>
        </div>
        <div class="p-5">
          <h3 class="font-bold text-lg mb-2 text-white line-clamp-1">${p.name}</h3>
          <p class="text-xs text-slate-400 mb-4">كود الجهاز (SKU): ${p.sku}</p>
          <div class="flex justify-between items-center bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 mb-4">
            <div>
              <span class="block text-xs text-slate-400">سعر النقدي</span>
              <span class="font-bold text-emerald-400">${formatMoney(p.cashPrice)}</span>
            </div>
            <div class="text-left">
              <span class="block text-xs text-slate-400">إجمالي التقسيط</span>
              <span class="font-extrabold text-gold text-lg">${formatMoney(p.installmentPrice)}</span>
            </div>
          </div>
          <div class="flex gap-2">
            <button onclick="openNewContractForProduct('${p.id}')" class="btn-gold w-full text-xs py-2">بيع بالتقسيط 🛒</button>
            <button onclick="deleteProduct('${p.id}')" class="btn-secondary text-xs px-3 text-red-400 border-red-500/20 hover:bg-red-950/30">حذف</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // --- Render Customers ---
  function renderCustomers() {
    const customers = window.backend.getCustomers();
    const tbody = document.getElementById('table-customers');

    tbody.innerHTML = customers.map(c => {
      const contracts = window.backend.getContracts(c.id);
      return `
        <tr>
          <td class="font-bold">${c.name}</td>
          <td>${c.phone}</td>
          <td>${c.nationalId}</td>
          <td>${c.address}</td>
          <td>${c.guarantorName || 'لا يوجد'} (${c.guarantorPhone || '-'})</td>
          <td><span class="badge bg-slate-800 text-amber-300">${contracts.length} عقود</span></td>
          <td>
            <button onclick="openNewContractForCustomer('${c.id}')" class="btn-gold py-1 px-3 text-xs">+ عقد تقسيط</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // --- Contract Dynamic Form ---
  function populateContractForm() {
    const customers = window.backend.getCustomers();
    const products = window.backend.getProducts();

    const custSelect = document.getElementById('contract-customer');
    const prodSelect = document.getElementById('contract-product');

    custSelect.innerHTML = '<option value="">-- اختر العميل --</option>' + customers.map(c => `<option value="${c.id}">${c.name} - ${c.phone}</option>`).join('');
    prodSelect.innerHTML = '<option value="">-- اختر الجهاز --</option>' + products.map(p => `<option value="${p.id}">${p.name} (تقسيط: ${formatMoney(p.installmentPrice)}) - متوفر: ${p.stock}</option>`).join('');

    calculateContractPreview();
  }

  function calculateContractPreview() {
    const prodId = document.getElementById('contract-product').value;
    const down = Number(document.getElementById('contract-downpayment').value || 0);
    const months = Number(document.getElementById('contract-months').value || 12);

    const previewBox = document.getElementById('contract-preview-box');

    if (!prodId) {
      previewBox.innerHTML = '<p class="text-slate-400 text-center py-6">اختر جهازاً لعرض معاينة الأقساط والقسط الشهري</p>';
      return;
    }

    const products = window.backend.getProducts();
    const product = products.find(p => p.id === prodId);
    if (!product) return;

    const totalPrice = product.installmentPrice;
    const remaining = totalPrice - down;
    const monthly = months > 0 && remaining > 0 ? Math.ceil(remaining / months) : 0;

    previewBox.innerHTML = `
      <div class="space-y-4">
        <div class="flex justify-between items-center border-b border-slate-700 pb-3">
          <span class="text-slate-300">إجمالي سعر الجهاز بالتقسيط:</span>
          <span class="font-bold text-white text-lg">${formatMoney(totalPrice)}</span>
        </div>
        <div class="flex justify-between items-center border-b border-slate-700 pb-3">
          <span class="text-slate-300">المقدم المستلم:</span>
          <span class="font-bold text-emerald-400">${formatMoney(down)}</span>
        </div>
        <div class="flex justify-between items-center border-b border-slate-700 pb-3">
          <span class="text-slate-300">المبلغ المتبقي للتقسيط:</span>
          <span class="font-bold text-amber-400">${formatMoney(remaining)}</span>
        </div>
        <div class="bg-amber-500/10 p-4 rounded-xl border border-amber-500/30 text-center">
          <span class="block text-xs text-amber-300 mb-1">القسط الشهري المتوقع</span>
          <span class="text-2xl font-extrabold text-gold">${formatMoney(monthly)} / شهرياً</span>
          <span class="block text-xs text-slate-400 mt-1">على مدار ${months} شهراً</span>
        </div>
      </div>
    `;
  }

  // --- Render Installments Collection Table ---
  function renderInstallmentsTable() {
    const filterStatus = document.getElementById('filter-installment-status').value;
    const installments = window.backend.getInstallments({ status: filterStatus });
    const tbody = document.getElementById('table-all-installments');

    tbody.innerHTML = installments.map(inst => `
      <tr>
        <td class="font-bold">${inst.customerName}</td>
        <td>${inst.contractNumber}</td>
        <td>القسط ${inst.installmentNumber} / ${inst.totalInstallments}</td>
        <td class="font-extrabold text-gold">${formatMoney(inst.amount)}</td>
        <td>${inst.dueDate}</td>
        <td>${getStatusBadge(inst.status)}</td>
        <td>${inst.paidAt || '-'}</td>
        <td>${inst.paymentMethod || '-'}</td>
        <td>
          ${inst.status !== 'paid' ? 
            `<button onclick="openPayModal('${inst.id}')" class="btn-gold py-1 px-3 text-xs">تحصيل الآن 💳</button>` : 
            `<button onclick="printReceipt('${inst.id}')" class="btn-secondary py-1 px-2 text-xs">إيصال 📄</button>`}
        </td>
      </tr>
    `).join('');
  }

  // Filter Event Listener
  document.getElementById('filter-installment-status').addEventListener('change', renderInstallmentsTable);

  // --- Customer Portal View ---
  function renderCustomerPortal() {
    if (!currentUser || !currentUser.customerId) return;

    const customerId = currentUser.customerId;
    const contracts = window.backend.getContracts(customerId);
    const installments = window.backend.getInstallments({ customerId });

    // Customer Summary
    let totalSpent = 0;
    let totalPaid = 0;
    let totalRemaining = 0;

    contracts.forEach(c => {
      totalSpent += c.totalPrice;
      totalPaid += c.downPayment;
    });

    installments.forEach(i => {
      if (i.status === 'paid') totalPaid += i.amount;
      else totalRemaining += i.amount;
    });

    document.getElementById('cust-stat-contracts').textContent = contracts.length;
    document.getElementById('cust-stat-paid').textContent = formatMoney(totalPaid);
    document.getElementById('cust-stat-remaining').textContent = formatMoney(totalRemaining);

    // Customer Schedule List
    const scheduleContainer = document.getElementById('cust-schedule-list');
    scheduleContainer.innerHTML = installments.map(inst => `
      <div class="installment-ticket flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <span class="font-bold text-white text-lg">عقد ${inst.contractNumber}</span>
            <span class="text-xs bg-slate-800 text-amber-300 px-2 py-0.5 rounded">القسط ${inst.installmentNumber} من ${inst.totalInstallments}</span>
          </div>
          <p class="text-sm text-slate-300">تاريخ الاستحقاق: <span class="font-bold text-white">${inst.dueDate}</span></p>
        </div>
        <div class="text-center md:text-left">
          <span class="block text-2xl font-black text-gold">${formatMoney(inst.amount)}</span>
          <span class="text-xs text-slate-400 block">${inst.paidAt ? `تم السداد بتاريخ ${inst.paidAt}` : 'في انتظار التحصيل'}</span>
        </div>
        <div>
          ${inst.status === 'paid' ? 
            `<div class="paid-stamp">تم السداد</div>` : 
            getStatusBadge(inst.status)}
        </div>
      </div>
    `).join('');
  }

  // --- Form Submit Handlers ---
  function handleAddProduct(e) {
    e.preventDefault();
    const data = {
      name: document.getElementById('prod-name').value,
      category: document.getElementById('prod-category').value,
      cashPrice: document.getElementById('prod-cash').value,
      installmentPrice: document.getElementById('prod-installment').value,
      stock: document.getElementById('prod-stock').value,
      sku: document.getElementById('prod-sku').value,
      image: document.getElementById('prod-image').value
    };

    try {
      window.backend.addProduct(data);
      showToast('تمت إضافة الجهاز للمخزون بنجاح 📦', 'success');
      closeModal();
      renderProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function handleAddCustomer(e) {
    e.preventDefault();
    const data = {
      name: document.getElementById('cust-name').value,
      phone: document.getElementById('cust-phone').value,
      nationalId: document.getElementById('cust-national-id').value,
      address: document.getElementById('cust-address').value,
      job: document.getElementById('cust-job').value,
      email: document.getElementById('cust-email').value,
      password: document.getElementById('cust-password').value,
      guarantorName: document.getElementById('cust-guarantor-name').value,
      guarantorPhone: document.getElementById('cust-guarantor-phone').value
    };

    try {
      window.backend.addCustomer(data);
      showToast('تم إضافة العميل وإنشاء حساب الدخول له بنجاح 👤', 'success');
      closeModal();
      renderCustomers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function handleCreateContract(e) {
    e.preventDefault();
    const data = {
      customerId: document.getElementById('contract-customer').value,
      productId: document.getElementById('contract-product').value,
      downPayment: document.getElementById('contract-downpayment').value,
      monthsCount: document.getElementById('contract-months').value,
      notes: document.getElementById('contract-notes').value
    };

    try {
      const res = window.backend.createContract(data);
      showToast(`تم إنشاء عقد البيع برقم ${res.contract.contractNumber} وتوليد جدول الأقساط! 🎉`, 'success');
      switchTab('installments');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function handlePayInstallment(e) {
    e.preventDefault();
    if (!activeInstallmentToPay) return;

    const method = document.getElementById('pay-method').value;
    const notes = document.getElementById('pay-notes').value;

    try {
      const inst = window.backend.payInstallment(activeInstallmentToPay.id, method, notes);
      showToast(`تم تحصيل القسط رقم ${inst.installmentNumber} بنجاح! 💳`, 'success');
      closeModal();
      renderTabContent(currentActiveTab);
      printReceipt(inst.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // --- Modal Helpers ---
  window.openAddProductModal = () => {
    document.getElementById('form-add-product').reset();
    openModal('modal-add-product');
  };

  window.openAddCustomerModal = () => {
    document.getElementById('form-add-customer').reset();
    openModal('modal-add-customer');
  };

  window.openPayModal = (installmentId) => {
    const insts = window.backend.getInstallments();
    const inst = insts.find(i => i.id === installmentId);
    if (!inst) return;

    activeInstallmentToPay = inst;
    document.getElementById('pay-inst-title').textContent = `تحصيل القسط (${inst.installmentNumber} من ${inst.totalInstallments}) - العميل: ${inst.customerName}`;
    document.getElementById('pay-inst-amount').textContent = formatMoney(inst.amount);
    document.getElementById('pay-inst-date').textContent = inst.dueDate;

    openModal('modal-pay-installment');
  };

  window.openNewContractForProduct = (productId) => {
    switchTab('new-contract');
    setTimeout(() => {
      document.getElementById('contract-product').value = productId;
      calculateContractPreview();
    }, 100);
  };

  window.openNewContractForCustomer = (customerId) => {
    switchTab('new-contract');
    setTimeout(() => {
      document.getElementById('contract-customer').value = customerId;
      calculateContractPreview();
    }, 100);
  };

  window.deleteProduct = (productId) => {
    if (confirm('هل أنت تأكد من رغبتك في حذف هذا الجهاز من المخزون؟')) {
      window.backend.deleteProduct(productId);
      showToast('تم حذف الجهاز بنجاح', 'info');
      renderProducts();
    }
  };

  window.printReceipt = (installmentId) => {
    const insts = window.backend.getInstallments();
    const inst = insts.find(i => i.id === installmentId);
    if (!inst) return;

    const receiptHtml = `
      <div style="direction: rtl; font-family: 'Tajawal', sans-serif; padding: 20px; border: 2px dashed #b45309; background: #fff; color: #000; border-radius: 10px;">
        <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 15px;">
          <h2 style="margin: 0; color: #0b132b;">إيصال تحصيل قسط رسمي</h2>
          <p style="margin: 5px 0 0; font-weight: bold;">شركة الأجهزة الكهربائية بالتقسيط</p>
        </div>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
          <tr><td><strong>رقم العقد:</strong></td><td>${inst.contractNumber}</td></tr>
          <tr><td><strong>اسم العميل:</strong></td><td>${inst.customerName}</td></tr>
          <tr><td><strong>رقم القسط:</strong></td><td>القسط (${inst.installmentNumber}) من إجمالي (${inst.totalInstallments})</td></tr>
          <tr><td><strong>مبلغ القسط:</strong></td><td style="font-size: 1.2rem; font-weight: bold;">${formatMoney(inst.amount)}</td></tr>
          <tr><td><strong>تاريخ الاستحقاق:</strong></td><td>${inst.dueDate}</td></tr>
          <tr><td><strong>تاريخ التحصيل:</strong></td><td>${inst.paidAt || 'اليوم'}</td></tr>
          <tr><td><strong>طريقة الدفع:</strong></td><td>${inst.paymentMethod || 'نقدي'}</td></tr>
        </table>
        <div style="text-align: center; margin-top: 20px;">
          <span style="border: 3px double #10b981; color: #10b981; font-weight: 900; padding: 6px 20px; font-size: 1.2rem; display: inline-block;">مـدفـوع ✅</span>
        </div>
      </div>
    `;

    const printWin = window.open('', '_blank', 'width=600,height=600');
    printWin.document.write(`<html><head><title>إيصال قسط - ${inst.contractNumber}</title></head><body>${receiptHtml}</body></html>`);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => { printWin.print(); printWin.close(); }, 500);
  };

  function openModal(id) {
    document.getElementById(id).classList.add('active');
  }

  function closeModal() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
  }

  // --- Backup & Restore Handlers ---
  function exportDatabase() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(window.backend.exportData());
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `electro_installment_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(dlAnchorElem);
    dlAnchorElem.click();
    dlAnchorElem.remove();
    showToast('تم تصدير النسخة الاحتياطية بنجاح 💾', 'success');
  }

  function importDatabase() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.readAsText(file, 'UTF-8');
      reader.onload = readerEvent => {
        const content = readerEvent.target.result;
        try {
          window.backend.importData(content);
          showToast('تم استعادة البيانات بنجاح! سيتم تحديث الصفحة', 'success');
          setTimeout(() => location.reload(), 1500);
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    };
    input.click();
  }

  // --- Utility Functions ---
  function formatMoney(amount) {
    return new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 }).format(amount);
  }

  function getStatusBadge(status) {
    switch (status) {
      case 'paid':
        return '<span class="badge badge-paid">مدفوع ✅</span>';
      case 'due':
        return '<span class="badge badge-due">مستحق اليوم ⏳</span>';
      case 'overdue':
        return '<span class="badge badge-overdue">متأخر ⚠️</span>';
      default:
        return '<span class="badge badge-pending">قادم 📅</span>';
    }
  }

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    const colors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-red-600 text-white',
      info: 'bg-amber-600 text-white'
    };
    toast.className = `fixed bottom-5 left-5 z-50 px-5 py-3 rounded-xl shadow-2xl font-bold transition-all duration-300 transform translate-y-10 opacity-0 ${colors[type] || colors.info}`;
    toast.textContent = message;

    document.body.appendChild(toast);
    setTimeout(() => {
      toast.classList.remove('translate-y-10', 'opacity-0');
    }, 50);

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-10');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
});
