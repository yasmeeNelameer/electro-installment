/**
 * Backend Service Engine for Appliance Installment Sales System
 * Handles Authentication, Storage Persistence, Installment Calculations & Reports
 */

class BackendService {
  constructor() {
    this.STORAGE_KEY = 'electro_installment_db_v1';
    this.SESSION_KEY = 'electro_installment_session';
    this.initDatabase();
  }

  // Initialize DB with seed data if empty
  initDatabase() {
    const existing = localStorage.getItem(this.STORAGE_KEY);
    if (!existing) {
      const seedData = {
        users: [
          { id: 'usr-admin', name: 'مدير النظام (الأدمن)', email: 'admin@store.com', password: 'admin123', role: 'admin', phone: '01000000000' },
          { id: 'usr-cust-1', name: 'أحمد محمود علي', email: 'ahmed@example.com', password: '123456', role: 'customer', phone: '01123456789', nationalId: '29801011234567', customerId: 'cust-1' },
          { id: 'usr-cust-2', name: 'محمد السيد مصطفى', email: 'mohamed@example.com', password: '123456', role: 'customer', phone: '01298765432', nationalId: '29505059876543', customerId: 'cust-2' }
        ],
        customers: [
          { id: 'cust-1', userId: 'usr-cust-1', name: 'أحمد محمود علي', phone: '01123456789', nationalId: '29801011234567', address: 'القاهرة - المعادي - شارع 9', job: 'مهندس حاسبات', guarantorName: 'محمود علي حسين', guarantorPhone: '01199887766' },
          { id: 'cust-2', userId: 'usr-cust-2', name: 'محمد السيد مصطفى', phone: '01298765432', nationalId: '29505059876543', address: 'الجيزة - الدقي - شارع مصدق', job: 'محاسب قانوني', guarantorName: 'مصطفى السيد', guarantorPhone: '01211223344' }
        ],
        products: [
          { id: 'prod-1', name: 'ثلاجة توشيبا 18 قدم نوفروست', category: 'ثلاجات', cashPrice: 18500, installmentPrice: 21000, stock: 5, sku: 'REF-TOSH-18', image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=500&q=80' },
          { id: 'prod-2', name: 'غسالة LG أوتوماتيك 9 كجم فوق دراير', category: 'غسالات', cashPrice: 22000, installmentPrice: 25000, stock: 3, sku: 'WAS-LG-09', image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=500&q=80' },
          { id: 'prod-3', name: 'شاشة سامسونج 55 بوصة Smart 4K UHD', category: 'شاشات', cashPrice: 16000, installmentPrice: 18200, stock: 8, sku: 'TV-SAMP-55', image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=500&q=80' },
          { id: 'prod-4', name: 'تكييف كاريير 1.5 حصان انفرتر بارد/ساخن', category: 'تكييفات', cashPrice: 24500, installmentPrice: 28000, stock: 2, sku: 'AC-CARR-15', image: 'https://images.unsplash.com/photo-1614633833026-0722cb153177?w=500&q=80' },
          { id: 'prod-5', name: 'بوتاجاز زانوسي 5 شعلة أمان كامل 80*60', category: 'بوتاجازات', cashPrice: 12000, installmentPrice: 13800, stock: 6, sku: 'COK-ZAN-05', image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&q=80' },
          { id: 'prod-6', name: 'ميكروويف شارب 25 لتر بالشواية 900 واط', category: 'أجهزة صغيرة', cashPrice: 4800, installmentPrice: 5400, stock: 12, sku: 'MIC-SHP-25', image: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=500&q=80' }
        ],
        contracts: [],
        installments: []
      };

      // Seed an active contract for Ahmed
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 2); // 2 months ago
      const startDateStr = startDate.toISOString().split('T')[0];

      const contractId = 'cnt-1001';
      const total = 21000;
      const downPayment = 5000;
      const remaining = 16000;
      const months = 10;
      const monthlyAmount = 1600;

      seedData.contracts.push({
        id: contractId,
        contractNumber: 'INV-2026-001',
        customerId: 'cust-1',
        customerName: 'أحمد محمود علي',
        productId: 'prod-1',
        productName: 'ثلاجة توشيبا 18 قدم نوفروست',
        totalPrice: total,
        downPayment: downPayment,
        remainingBalance: remaining,
        monthsCount: months,
        monthlyAmount: monthlyAmount,
        createdAt: startDateStr,
        status: 'active'
      });

      // Generate 10 installments for this contract
      for (let i = 1; i <= months; i++) {
        const dueDate = new Date(startDate);
        dueDate.setMonth(dueDate.getMonth() + i);
        const dueDateStr = dueDate.toISOString().split('T')[0];
        const instId = `inst-1001-${i}`;

        let status = 'pending';
        let paidAt = null;
        let paymentMethod = null;

        if (i <= 2) {
          status = 'paid';
          const pDate = new Date(dueDate);
          pDate.setDate(pDate.getDate() - 2);
          paidAt = pDate.toISOString().split('T')[0];
          paymentMethod = i === 1 ? 'نقدي' : 'فودافون كاش';
        } else if (i === 3) {
          status = 'due';
        }

        seedData.installments.push({
          id: instId,
          contractId: contractId,
          contractNumber: 'INV-2026-001',
          customerId: 'cust-1',
          customerName: 'أحمد محمود علي',
          installmentNumber: i,
          totalInstallments: months,
          amount: monthlyAmount,
          dueDate: dueDateStr,
          status: status,
          paidAt: paidAt,
          paymentMethod: paymentMethod,
          notes: paidAt ? 'تم التحصيل بانتظام' : ''
        });
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(seedData));
    }
  }

  getDb() {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY));
  }

  saveDb(db) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(db));
  }

  // --- Auth Methods ---
  login(email, password) {
    const db = this.getDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      throw new Error('البريد الإلكتروني أو كلمة السر غير صحيحة');
    }
    const session = {
      token: 'jwt_simulated_' + Math.random().toString(36).substring(2),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        customerId: user.customerId || null
      }
    };
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    return session;
  }

  getCurrentUser() {
    const sessStr = localStorage.getItem(this.SESSION_KEY);
    return sessStr ? JSON.parse(sessStr).user : null;
  }

  logout() {
    localStorage.removeItem(this.SESSION_KEY);
  }

  // --- Products Management ---
  getProducts() {
    return this.getDb().products;
  }

  addProduct(productData) {
    const db = this.getDb();
    const newProd = {
      id: 'prod-' + Date.now(),
      name: productData.name,
      category: productData.category || 'أجهزة منزلية',
      cashPrice: Number(productData.cashPrice),
      installmentPrice: Number(productData.installmentPrice),
      stock: Number(productData.stock),
      sku: productData.sku || 'SKU-' + Math.floor(1000 + Math.random() * 9000),
      image: productData.image || 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&q=80'
    };
    db.products.push(newProd);
    this.saveDb(db);
    return newProd;
  }

  updateProduct(id, productData) {
    const db = this.getDb();
    const index = db.products.findIndex(p => p.id === id);
    if (index !== -1) {
      db.products[index] = { ...db.products[index], ...productData };
      this.saveDb(db);
      return db.products[index];
    }
    throw new Error('المنتج غير موجود');
  }

  deleteProduct(id) {
    const db = this.getDb();
    db.products = db.products.filter(p => p.id !== id);
    this.saveDb(db);
  }

  // --- Customer Management ---
  getCustomers() {
    return this.getDb().customers;
  }

  addCustomer(customerData) {
    const db = this.getDb();
    const custId = 'cust-' + Date.now();
    const userId = 'usr-' + custId;
    
    // Auto-generate customer user credentials if not provided
    const newCustomer = {
      id: custId,
      userId: userId,
      name: customerData.name,
      phone: customerData.phone,
      nationalId: customerData.nationalId,
      address: customerData.address,
      job: customerData.job || 'غير محدد',
      guarantorName: customerData.guarantorName || '',
      guarantorPhone: customerData.guarantorPhone || ''
    };

    const newUser = {
      id: userId,
      name: customerData.name,
      email: customerData.email || `cust_${Date.now()}@store.com`,
      password: customerData.password || '123456',
      role: 'customer',
      phone: customerData.phone,
      nationalId: customerData.nationalId,
      customerId: custId
    };

    db.customers.push(newCustomer);
    db.users.push(newUser);
    this.saveDb(db);
    return { customer: newCustomer, user: newUser };
  }

  // --- Contracts & Installment Generation ---
  createContract({ customerId, productId, downPayment, monthsCount, customPrice, notes }) {
    const db = this.getDb();
    const customer = db.customers.find(c => c.id === customerId);
    const product = db.products.find(p => p.id === productId);

    if (!customer) throw new Error('العميل غير موجود');
    if (!product) throw new Error('المنتج غير موجود');
    if (product.stock <= 0) throw new Error('المنتج غير متوفر بالمخزون حالياً');

    const totalPrice = customPrice ? Number(customPrice) : Number(product.installmentPrice);
    const down = Number(downPayment || 0);
    const months = Number(monthsCount);
    const remaining = totalPrice - down;

    if (remaining <= 0) throw new Error('المبلغ المتبقي يجب أن يكون أكبر من صفر');
    if (months <= 0) throw new Error('عدد أشهر التقسيط غير صحيح');

    const monthlyAmount = Math.ceil(remaining / months);
    const contractId = 'cnt-' + Date.now();
    const contractNum = 'INV-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const todayStr = new Date().toISOString().split('T')[0];

    const newContract = {
      id: contractId,
      contractNumber: contractNum,
      customerId: customer.id,
      customerName: customer.name,
      productId: product.id,
      productName: product.name,
      totalPrice: totalPrice,
      downPayment: down,
      remainingBalance: remaining,
      monthsCount: months,
      monthlyAmount: monthlyAmount,
      createdAt: todayStr,
      notes: notes || '',
      status: 'active'
    };

    // Deduct Stock
    product.stock -= 1;

    // Generate Monthly Installments
    const installments = [];
    const baseDate = new Date();

    for (let i = 1; i <= months; i++) {
      const dueDate = new Date(baseDate);
      dueDate.setMonth(dueDate.getMonth() + i);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      installments.push({
        id: `inst-${contractId}-${i}`,
        contractId: contractId,
        contractNumber: contractNum,
        customerId: customer.id,
        customerName: customer.name,
        installmentNumber: i,
        totalInstallments: months,
        amount: monthlyAmount,
        dueDate: dueDateStr,
        status: 'pending',
        paidAt: null,
        paymentMethod: null,
        notes: ''
      });
    }

    db.contracts.push(newContract);
    db.installments.push(...installments);
    this.saveDb(db);

    return { contract: newContract, installments };
  }

  getContracts(customerId = null) {
    const db = this.getDb();
    if (customerId) {
      return db.contracts.filter(c => c.customerId === customerId);
    }
    return db.contracts;
  }

  getInstallments(filters = {}) {
    const db = this.getDb();
    let list = db.installments;

    // Auto-update status for overdue installments
    const todayStr = new Date().toISOString().split('T')[0];
    let updated = false;

    list.forEach(inst => {
      if (inst.status === 'pending' || inst.status === 'due') {
        if (inst.dueDate < todayStr) {
          inst.status = 'overdue';
          updated = true;
        } else if (inst.dueDate === todayStr) {
          inst.status = 'due';
          updated = true;
        }
      }
    });

    if (updated) this.saveDb(db);

    if (filters.customerId) {
      list = list.filter(i => i.customerId === filters.customerId);
    }
    if (filters.contractId) {
      list = list.filter(i => i.contractId === filters.contractId);
    }
    if (filters.status && filters.status !== 'all') {
      list = list.filter(i => i.status === filters.status);
    }

    return list;
  }

  // Pay Installment
  payInstallment(installmentId, paymentMethod = 'نقدي', notes = '') {
    const db = this.getDb();
    const instIndex = db.installments.findIndex(i => i.id === installmentId);
    if (instIndex === -1) throw new Error('القسط غير موجود');

    const inst = db.installments[instIndex];
    if (inst.status === 'paid') throw new Error('تم سداد هذا القسط بالفعل');

    const todayStr = new Date().toISOString().split('T')[0];
    inst.status = 'paid';
    inst.paidAt = todayStr;
    inst.paymentMethod = paymentMethod;
    inst.notes = notes;

    // Check if contract completed
    const contractInsts = db.installments.filter(i => i.contractId === inst.contractId);
    const allPaid = contractInsts.every(i => i.status === 'paid');

    if (allPaid) {
      const contract = db.contracts.find(c => c.id === inst.contractId);
      if (contract) contract.status = 'completed';
    }

    this.saveDb(db);
    return inst;
  }

  // Dashboard & Financial Reports Statistics
  getDashboardStats() {
    const db = this.getDb();
    const todayStr = new Date().toISOString().split('T')[0];

    let totalSalesValue = 0;
    let totalDownPaymentsCollected = 0;
    
    db.contracts.forEach(c => {
      totalSalesValue += c.totalPrice;
      totalDownPaymentsCollected += c.downPayment;
    });

    let totalInstallmentsCollected = 0;
    let totalRemainingBalance = 0;
    let overdueCount = 0;
    let dueTodayCount = 0;

    db.installments.forEach(inst => {
      if (inst.status === 'paid') {
        totalInstallmentsCollected += inst.amount;
      } else {
        totalRemainingBalance += inst.amount;
        if (inst.dueDate < todayStr) overdueCount++;
        if (inst.dueDate === todayStr) dueTodayCount++;
      }
    });

    const totalCollectedOverall = totalDownPaymentsCollected + totalInstallmentsCollected;
    const lowStockProducts = db.products.filter(p => p.stock <= 3);

    return {
      totalCustomers: db.customers.length,
      totalProducts: db.products.length,
      totalContracts: db.contracts.length,
      totalSalesValue,
      totalCollectedOverall,
      totalRemainingBalance,
      overdueCount,
      dueTodayCount,
      lowStockCount: lowStockProducts.length,
      lowStockProducts
    };
  }

  // Backup / Restore Data
  exportData() {
    return localStorage.getItem(this.STORAGE_KEY);
  }

  importData(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data.users && data.products && data.contracts && data.installments) {
        localStorage.setItem(this.STORAGE_KEY, jsonString);
        return true;
      }
      throw new Error('صيغة الملف غير صحيحة');
    } catch (e) {
      throw new Error('فشل استيراد البيانات: ' + e.message);
    }
  }
}

// Global Singleton Instance
window.backend = new BackendService();
