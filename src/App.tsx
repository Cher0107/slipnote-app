import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Wallet,
  Plus,
  ScanLine,
  Home,
  PieChart as PieChartIcon,
  CalendarClock,
  Settings,
  Eye,
  EyeOff,
  Download,
  Moon,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Upload,
  ChevronLeft,
  ChevronRight,
  Repeat,
  Bell,
  RefreshCw,
  X,
  Delete,
  Check,
  FileSpreadsheet,
  Receipt,
  CreditCard,
  Banknote,
  PiggyBank,
  Smartphone,
  Info,
  Play,
  Image as ImageIcon,
  Search,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

// ============================================================================
// 1. ค่าคงที่ & ข้อมูลเริ่มต้น (Constants & Seed Data)
// ============================================================================

const STORAGE_KEYS = {
  ACCOUNTS: 'slipnote_accounts_v1',
  CATEGORIES: 'slipnote_categories_v1',
  TRANSACTIONS: 'slipnote_transactions_v1',
  RECURRING: 'slipnote_recurring_v1',
  SETTINGS: 'slipnote_settings_v1',
};

const BANK_CODES = [
  { code: 'KBANK', name: 'กสิกรไทย (K PLUS)', color: '#138f2d' },
  { code: 'SCB', name: 'ไทยพาณิชย์ (SCB EASY)', color: '#4e2a84' },
  { code: 'KTB', name: 'กรุงไทย (Krungthai NEXT)', color: '#1ba5e1' },
  { code: 'BBL', name: 'กรุงเทพ (BualuangM)', color: '#1e4598' },
  { code: 'BAY', name: 'กรุงศรี (KMA)', color: '#fec43b' },
  { code: 'TTB', name: 'ทีทีบี (ttb touch)', color: '#0050f0' },
  { code: 'GSB', name: 'ออมสิน (MyMo)', color: '#eb198d' },
  { code: 'TRUEMONEY', name: 'TrueMoney Wallet', color: '#ff6600' },
  { code: 'CASH', name: 'เงินสด / ไม่ระบุธนาคาร', color: '#64748b' },
];

const INITIAL_ACCOUNTS = [
  {
    id: 'acc_kbank',
    name: 'บัญชีหลัก KBANK',
    type: 'bank',
    bank_code: 'KBANK',
    account_last4: '4821',
    opening_balance: 28500,
    current_balance: 24965,
    color: '#138f2d',
  },
  {
    id: 'acc_scb',
    name: 'บัญชีเงินเก็บ SCB',
    type: 'savings',
    bank_code: 'SCB',
    account_last4: '9104',
    opening_balance: 65000,
    current_balance: 70000,
    color: '#4e2a84',
  },
  {
    id: 'acc_cash',
    name: 'กระเป๋าเงินสด',
    type: 'cash',
    bank_code: 'CASH',
    account_last4: '',
    opening_balance: 2500,
    current_balance: 1920,
    color: '#d97706',
  },
  {
    id: 'acc_cc_kbank',
    name: 'บัตรเครดิต KBANK Platinum',
    type: 'credit_card',
    bank_code: 'KBANK',
    account_last4: '7739',
    opening_balance: 0,
    current_balance: 3450,
    credit_limit: 50000,
    statement_day: 20,
    due_day: 5,
    color: '#0f766e',
  },
];

const INITIAL_CATEGORIES = [
  {
    id: 'cat_food',
    name: 'อาหารและเครื่องดื่ม',
    type: 'expense',
    budget_limit_monthly: 7500,
    color: '#f97316',
    emoji: '🍜',
    keywords: ['กาแฟ', 'อเมซอน', 'อาหาร', 'ข้าว', 'ชาบู', 'หมูกระทะ', 'lineman', 'grabfood', '7-eleven', 'เซเว่น'],
  },
  {
    id: 'cat_transport',
    name: 'เดินทาง & น้ำมัน',
    type: 'expense',
    budget_limit_monthly: 3500,
    color: '#3b82f6',
    emoji: '⛽',
    keywords: ['น้ำมัน', 'ปตท', 'ptt', 'บางจาก', 'bts', 'mrt', 'grab', 'ทางด่วน', 'จอดรถ'],
  },
  {
    id: 'cat_bills',
    name: 'บิล & ค่าสาธารณูปโภค',
    type: 'expense',
    budget_limit_monthly: 4500,
    color: '#8b5cf6',
    emoji: '🧾',
    keywords: ['ค่าไฟ', 'ค่าน้ำ', 'เน็ต', 'ais', 'true', 'dtac', 'โทรศัพท์', 'ประกัน'],
  },
  {
    id: 'cat_shopping',
    name: 'ช้อปปิ้ง & ของใช้',
    type: 'expense',
    budget_limit_monthly: 4000,
    color: '#ec4899',
    emoji: '🛍️',
    keywords: ['shopee', 'lazada', 'uniqlo', 'วัตสัน', 'watson', 'โลตัส', 'บิ๊กซี', 'ของใช้'],
  },
  {
    id: 'cat_health',
    name: 'สุขภาพ & ยา',
    type: 'expense',
    budget_limit_monthly: 2000,
    color: '#10b981',
    emoji: '💊',
    keywords: ['ร้านยา', 'โรงพยาบาล', 'คลินิก', 'หมอ', 'ฟัน'],
  },
  {
    id: 'cat_entertain',
    name: 'บันเทิง & สมาชิก',
    type: 'expense',
    budget_limit_monthly: 1500,
    color: '#f59e0b',
    emoji: '🎬',
    keywords: ['netflix', 'spotify', 'youtube', 'ดูหนัง', 'เกม', 'คอนเสิร์ต'],
  },
  {
    id: 'cat_housing',
    name: 'ที่พัก & ค่าผ่อน',
    type: 'expense',
    budget_limit_monthly: 9000,
    color: '#6366f1',
    emoji: '🏠',
    keywords: ['ค่าเช่า', 'หอพัก', 'คอนโด', 'ผ่อนบ้าน', 'ส่วนกลาง'],
  },
  {
    id: 'cat_other_exp',
    name: 'รายจ่ายอื่น ๆ',
    type: 'expense',
    budget_limit_monthly: 2000,
    color: '#64748b',
    emoji: '📦',
    keywords: ['โอน', 'ทั่วไป', 'จิปาถะ'],
  },
  {
    id: 'cat_salary',
    name: 'เงินเดือน / ค่าจ้าง',
    type: 'income',
    budget_limit_monthly: null,
    color: '#16a34a',
    emoji: '💼',
    keywords: ['เงินเดือน', 'salary', 'payroll', 'โบนัส'],
  },
  {
    id: 'cat_freelance',
    name: 'รายได้เสริม / ค้าขาย',
    type: 'income',
    budget_limit_monthly: null,
    color: '#0d9488',
    emoji: '✨',
    keywords: ['ฟรีแลนซ์', 'ขายของ', 'ค่าคอม', 'ปันผล'],
  },
];

function createSeedTransactions() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d1 = String(Math.max(1, now.getDate())).padStart(2, '0');
  const d2 = String(Math.max(1, now.getDate() - 1)).padStart(2, '0');
  const d3 = String(Math.max(1, now.getDate() - 2)).padStart(2, '0');

  return [
    {
      id: 'tx_1',
      type: 'income',
      amount: 35000,
      fee: 0,
      account_id: 'acc_kbank',
      to_account_id: null,
      category_id: 'cat_salary',
      recurring_rule_id: null,
      source: 'manual',
      slip_ref_id: null,
      recipient_name: 'บริษัท เทคไทย จำกัด',
      note: 'เงินเดือนประจำเดือน',
      occurred_at: `${y}-${m}-01T09:00:00+07:00`,
    },
    {
      id: 'tx_2',
      type: 'transfer',
      amount: 5000,
      fee: 0,
      account_id: 'acc_kbank',
      to_account_id: 'acc_scb',
      category_id: null,
      recurring_rule_id: 'rec_save',
      source: 'recurring',
      slip_ref_id: '20261202091500011223',
      recipient_name: 'โอนเข้าบัญชีเงินเก็บ SCB',
      note: 'ออมเงินรายเดือนอัตโนมัติ',
      occurred_at: `${y}-${m}-02T09:15:00+07:00`,
    },
    {
      id: 'tx_3',
      type: 'expense',
      amount: 8500,
      fee: 0,
      account_id: 'acc_kbank',
      to_account_id: null,
      category_id: 'cat_housing',
      recurring_rule_id: 'rec_rent',
      source: 'recurring',
      slip_ref_id: null,
      recipient_name: 'เดอะพาร์ค เรสซิเดนซ์',
      note: 'ค่าเช่าห้อง + ส่วนกลาง',
      occurred_at: `${y}-${m}-03T10:30:00+07:00`,
    },
    {
      id: 'tx_4',
      type: 'expense',
      amount: 1250,
      fee: 0,
      account_id: 'acc_kbank',
      to_account_id: null,
      category_id: 'cat_transport',
      recurring_rule_id: null,
      source: 'slip',
      slip_ref_id: '20261210174299887766',
      recipient_name: 'สถานีบริการน้ำมัน ปตท.',
      note: 'เติมน้ำมัน E20 เต็มถัง',
      occurred_at: `${y}-${m}-${d3}T17:42:00+07:00`,
    },
    {
      id: 'tx_5',
      type: 'expense',
      amount: 640,
      fee: 0,
      account_id: 'acc_kbank',
      to_account_id: null,
      category_id: 'cat_bills',
      recurring_rule_id: 'rec_net',
      source: 'slip',
      slip_ref_id: '20261212112055443322',
      recipient_name: 'AIS Fibre',
      note: 'ค่าอินเทอร์เน็ตบ้านรายเดือน',
      occurred_at: `${y}-${m}-${d2}T11:20:00+07:00`,
    },
    {
      id: 'tx_6',
      type: 'expense',
      amount: 145,
      fee: 0,
      account_id: 'acc_kbank',
      to_account_id: null,
      category_id: 'cat_food',
      recurring_rule_id: null,
      source: 'slip',
      slip_ref_id: '20261215081511223344',
      recipient_name: 'Cafe Amazon',
      note: 'อเมริกาโน่เย็น + แซนด์วิช',
      occurred_at: `${y}-${m}-${d1}T08:15:00+07:00`,
    },
    {
      id: 'tx_7',
      type: 'expense',
      amount: 80,
      fee: 0,
      account_id: 'acc_cash',
      to_account_id: null,
      category_id: 'cat_food',
      recurring_rule_id: null,
      source: 'manual',
      slip_ref_id: null,
      recipient_name: 'ร้านก๋วยเตี๋ยวปากซอย',
      note: 'มื้อกลางวัน',
      occurred_at: `${y}-${m}-${d1}T12:10:00+07:00`,
    },
    {
      id: 'tx_8',
      type: 'expense',
      amount: 3450,
      fee: 0,
      account_id: 'acc_cc_kbank',
      to_account_id: null,
      category_id: 'cat_shopping',
      recurring_rule_id: null,
      source: 'slip',
      slip_ref_id: '20261214193077889900',
      recipient_name: 'Central Department Store',
      note: 'รูดบัตรเครดิตซื้อของใช้เข้าบ้าน',
      occurred_at: `${y}-${m}-${d2}T19:30:00+07:00`,
    },
  ];
}

const INITIAL_RECURRING = [
  {
    id: 'rec_rent',
    title: 'ค่าเช่าห้อง + ส่วนกลาง',
    type: 'expense',
    amount: 8500,
    account_id: 'acc_kbank',
    to_account_id: null,
    category_id: 'cat_housing',
    note: 'โอนทุกวันที่ 3 ของเดือน',
    frequency: 'monthly',
    interval_value: 1,
    next_run_at: '2027-01-03T09:00',
    auto_post: true,
    is_active: true,
  },
  {
    id: 'rec_net',
    title: 'ค่าเน็ตบ้าน AIS Fibre',
    type: 'expense',
    amount: 640,
    account_id: 'acc_kbank',
    to_account_id: null,
    category_id: 'cat_bills',
    note: 'บิลรายเดือน',
    frequency: 'monthly',
    interval_value: 1,
    next_run_at: '2027-01-12T09:00',
    auto_post: false,
    is_active: true,
  },
  {
    id: 'rec_save',
    title: 'ออมเงินเข้า SCB อัตโนมัติ',
    type: 'transfer',
    amount: 5000,
    account_id: 'acc_kbank',
    to_account_id: 'acc_scb',
    category_id: null,
    note: 'เก็บออมต้นเดือน',
    frequency: 'monthly',
    interval_value: 1,
    next_run_at: '2027-01-02T09:00',
    auto_post: true,
    is_active: true,
  },
];

// ============================================================================
// 2. ฟังก์ชันช่วยคำนวณและจัดการไฟล์ (Helper Utilities)
// ============================================================================

function formatTHB(amount, hide = false) {
  if (hide) return '฿ •••••';
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

function formatThaiMonthYear(ymString) {
  const [y, m] = ymString.split('-').map(Number);
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
  ];
  return `${thaiMonths[m - 1]} ${y + 543}`;
}

function formatThaiDateShort(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const thaiMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const day = d.getDate();
  const month = thaiMonthsShort[d.getMonth()];
  const year = (d.getFullYear() + 543).toString().slice(-2);
  return `${day} ${month} ${year}`;
}

function formatTimeHM(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
}

function toLocalDateTimeInput(isoString) {
  const d = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// คำนวณจำนวนวันที่เหลือจนถึงวันครบกำหนดชำระบิลบัตรเครดิตถัดไป
function getDaysUntilDue(dueDay) {
  const dayNum = Math.min(31, Math.max(1, Number(dueDay) || 5));
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let target = new Date(now.getFullYear(), now.getMonth(), dayNum);
  if (target < todayMidnight) {
    target = new Date(now.getFullYear(), now.getMonth() + 1, dayNum);
  }
  const diffMs = target.getTime() - todayMidnight.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

// ประเมินนิพจน์บวกลบง่าย ๆ อย่างปลอดภัย เช่น "45+15-10"
function safeEvaluateMath(expr) {
  if (!expr || typeof expr !== 'string') return 0;
  const cleaned = expr.replace(/[^0-9+\-.]/g, '');
  if (!cleaned) return 0;
  const tokens = cleaned.match(/[+-]?\d+(\.\d+)?/g);
  if (!tokens) return 0;
  const sum = tokens.reduce((acc, numStr) => acc + (parseFloat(numStr) || 0), 0);
  return Number.isFinite(sum) ? Math.round(sum * 100) / 100 : 0;
}

// ย่อขนาดรูปภาพฝั่งไคลเอนต์ก่อนส่ง Gemini API (กว้างสูงสุด 1024px)
function resizeImageFile(fileOrDataUrl, maxWidth = 1024) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const base64 = dataUrl.split(',')[1];
      resolve({ dataUrl, base64, mimeType: 'image/jpeg' });
    };
    img.onerror = reject;

    if (typeof fileOrDataUrl === 'string') {
      img.src = fileOrDataUrl;
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(fileOrDataUrl);
    }
  });
}

// สร้างรูปสลิปธนาคารไทยจำลองบน Canvas สำหรับปุ่ม "ทดสอบด้วยสลิปตัวอย่าง"
function generateSampleSlipDataUrl(variant = 0) {
  const samples = [
    {
      bank: 'K PLUS',
      headerColor: '#138f2d',
      sender: 'นาย วิวรรธน์ น.',
      senderAcc: 'xxx-x-x4821-x',
      receiver: 'ร้านกาแฟอินทนิล สาขาพัทลุง',
      receiverAcc: 'xxx-x-x8812-x',
      amount: '115.00',
      fee: '0.00',
      date: '15 ธ.ค. 69  14:25 น.',
      ref: `202612151425${Math.floor(100000 + Math.random() * 900000)}`,
      memo: 'ชาเขียวมัทฉะ + ครัวซองต์',
    },
    {
      bank: 'SCB EASY',
      headerColor: '#4e2a84',
      sender: 'นาย วิวรรธน์ น.',
      senderAcc: 'xxx-xxx910-4',
      receiver: 'บจก. สยามแม็คโคร',
      receiverAcc: 'PromptPay 0107537000xxx',
      amount: '1,480.00',
      fee: '0.00',
      date: '15 ธ.ค. 69  18:10 น.',
      ref: `202612151810${Math.floor(100000 + Math.random() * 900000)}`,
      memo: 'ซื้อของใช้เข้าบ้านประจำสัปดาห์',
    },
  ];
  const s = samples[variant % samples.length];

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');

  // พื้นหลังสลิป
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 640, 920);

  // แถบหัวธนาคาร
  ctx.fillStyle = s.headerColor;
  ctx.fillRect(0, 0, 640, 140);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(s.bank, 40, 68);
  ctx.font = '22px sans-serif';
  ctx.fillText('โอนเงินสำเร็จ (Transfer Successful)', 40, 108);

  // กล่องรายละเอียด
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(30, 165, 580, 710);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 165, 580, 710);

  ctx.fillStyle = '#64748b';
  ctx.font = '20px sans-serif';
  ctx.fillText(s.date, 60, 215);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('จาก (From):', 60, 275);
  ctx.font = '22px sans-serif';
  ctx.fillText(`${s.sender} (${s.senderAcc})`, 60, 310);

  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('ไปยัง (To):', 60, 380);
  ctx.font = '22px sans-serif';
  ctx.fillText(s.receiver, 60, 415);
  ctx.fillStyle = '#475569';
  ctx.font = '20px sans-serif';
  ctx.fillText(s.receiverAcc, 60, 448);

  // เส้นคั่น
  ctx.beginPath();
  ctx.moveTo(60, 485);
  ctx.lineTo(580, 485);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '22px sans-serif';
  ctx.fillText('จำนวนเงิน (Amount)', 60, 535);
  ctx.fillStyle = s.headerColor;
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(`${s.amount} บาท`, 60, 590);

  ctx.fillStyle = '#64748b';
  ctx.font = '20px sans-serif';
  ctx.fillText(`ค่าธรรมเนียม: ${s.fee} บาท`, 60, 640);
  ctx.fillText(`รหัสอ้างอิง: ${s.ref}`, 60, 685);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('บันทึกช่วยจำ (Memo):', 60, 745);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(s.memo, 60, 782);

  return canvas.toDataURL('image/jpeg', 0.9);
}

// ============================================================================
// 3. ระบบเรียก Gemini API อ่านสลิปโอนเงินธนาคารไทย (Structured Output + Backoff)
// ============================================================================

async function callGeminiSlipParser(base64Data, mimeType, categories) {
  const apiKey = ''; // Runtime จะเติมให้โดยอัตโนมัติ
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const categoryListText = categories
    .map((c) => `${c.name} (${c.type === 'expense' ? 'รายจ่าย' : 'รายรับ'}) [คำสำคัญ: ${(c.keywords || []).join(', ')}]`)
    .join('\n');

  const systemPrompt = `คุณคือระบบ AI อ่านและแยกข้อมูลสลิปโอนเงินหรือชำระเงินของธนาคารในประเทศไทย
จงวิเคราะห์ภาพสลิปที่แนบมาและคืนค่าเป็น JSON ตาม Schema ที่กำหนดเท่านั้น

กติกาการวิเคราะห์:
1. ตรวจสอบว่าเป็นสลิปโอนเงิน/ชำระเงิน/เติมเงินจริงหรือไม่ หากไม่ใช่ให้ตั้ง is_valid_slip = false
2. bank_sender และ bank_receiver ให้แปลงเป็นรหัสธนาคารมาตรฐานถ้ามองเห็น เช่น KBANK, SCB, KTB, BBL, BAY, TTB, GSB, TRUEMONEY
3. type ให้วิเคราะห์จากบริบทของสลิป (โดยทั่วไปการโอนจ่ายร้านค้าหรือบุคคลอื่นคือ "expense" แต่หากเป็นการโอนเข้าบัญชีชื่อเดียวกันหรือรับเงินเข้าให้ระบุตามความเหมาะสม)
4. amount และ fee ให้ตอบเป็นตัวเลขทศนิยมล้วน ไม่มีลูกน้ำหรือหน่วยเงิน
5. occurred_at ให้แปลงวันที่และเวลาไทย (ทั้ง พ.ศ. และ ค.ศ.) เป็นรูปแบบ ISO 8601 ค.ศ. พร้อมเขตเวลา +07:00 เช่น "2026-12-15T14:25:00+07:00"
6. slip_ref_id ให้ดึงรหัสอ้างอิงรายการ / เลขที่รายการ / e-Slip Ref ให้ตรงทุกตัวอักษรเพื่อใช้ตรวจสอบสลิปซ้ำ
7. memo ให้ดึงข้อความในช่องบันทึกช่วยจำหรือหมายเหตุ (หากมี)
8. suggested_category ให้เลือกชื่อหมวดหมู่ที่ตรงที่สุดจากรายการหมวดหมู่ของระบบด้านล่างนี้:
${categoryListText}`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: 'กรุณาอ่านข้อมูลจากสลิปธนาคารไทยในรูปนี้และแปลงเป็น JSON ตามโครงสร้างที่กำหนด' },
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
        ],
      },
    ],
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          is_valid_slip: { type: 'BOOLEAN' },
          bank_sender: { type: 'STRING', nullable: true },
          bank_receiver: { type: 'STRING', nullable: true },
          type: { type: 'STRING', enum: ['expense', 'income', 'transfer'] },
          amount: { type: 'NUMBER' },
          fee: { type: 'NUMBER' },
          occurred_at: { type: 'STRING' },
          sender_name: { type: 'STRING', nullable: true },
          receiver_name: { type: 'STRING', nullable: true },
          memo: { type: 'STRING', nullable: true },
          slip_ref_id: { type: 'STRING', nullable: true },
          suggested_category: { type: 'STRING', nullable: true },
          confidence: { type: 'NUMBER' },
        },
        required: [
          'is_valid_slip',
          'bank_sender',
          'bank_receiver',
          'type',
          'amount',
          'fee',
          'occurred_at',
          'sender_name',
          'receiver_name',
          'memo',
          'slip_ref_id',
          'suggested_category',
          'confidence',
        ],
      },
    },
  };

  const delays = [1000, 2000, 4000];
  let lastError = null;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (response.status === 429 && attempt < delays.length) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
          continue;
        }
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error('Empty response from Gemini');
      }
      return JSON.parse(rawText);
    } catch (err) {
      lastError = err;
      if (attempt < delays.length) {
        await new Promise((r) => setTimeout(r, delays[attempt]));
      }
    }
  }

  throw lastError || new Error('ไม่สามารถเชื่อมต่อ Gemini API ได้');
}

// ============================================================================
// 4. Main Application Component
// ============================================================================

export default function App() {
  // --- Persistent States ---
  const [accounts, setAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
      return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
    } catch {
      return INITIAL_ACCOUNTS;
    }
  });

  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return saved ? JSON.parse(saved) : createSeedTransactions();
    } catch {
      return createSeedTransactions();
    }
  });

  const [recurringRules, setRecurringRules] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECURRING);
      return saved ? JSON.parse(saved) : INITIAL_RECURRING;
    } catch {
      return INITIAL_RECURRING;
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return saved
        ? JSON.parse(saved)
        : {
            hideBalances: false,
            lastAccountId: 'acc_kbank',
            eveningReminderTime: '20:30',
            eveningReminderEnabled: true,
          };
    } catch {
      return {
        hideBalances: false,
        lastAccountId: 'acc_kbank',
        eveningReminderTime: '20:30',
        eveningReminderEnabled: true,
      };
    }
  });

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  }, [accounts]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(recurringRules));
  }, [recurringRules]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // --- Navigation & UI States ---
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'analytics' | 'budgets' | 'settings'
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Modals & Drawers
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddPreset, setQuickAddPreset] = useState(null);
  const [editingTx, setEditingTx] = useState(null);
  const [slipModalOpen, setSlipModalOpen] = useState(false);
  const [eveningModalOpen, setEveningModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Filter state for Analytics/Transactions tab
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterAccount, setFilterAccount] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  // ============================================================================
  // 5. การคำนวณยอดคงเหลือและการจัดการธุรกรรม (Transaction & Balance Engine)
  // ============================================================================

  // คำนวณยอดคงเหลือจริงของแต่ละบัญชีจาก opening_balance + ธุรกรรมทั้งหมด (ป้องกันยอดเพี้ยนเวลาแก้ไข/ลบ)
  // หมายเหตุ: สำหรับบัตรเครดิต (type === 'credit_card') current_balance คือ "ยอดหนี้ค้างชำระปัจจุบัน"
  // ตอนรูดบัตร (expense) หนี้บัตรจะเพิ่มขึ้น และตอนจ่ายบิลบัตร (transfer เข้าบัตร) หนี้บัตรจะลดลง
  const computedAccounts = useMemo(() => {
    const map = {};
    accounts.forEach((acc) => {
      map[acc.id] = { ...acc, current_balance: Number(acc.opening_balance) || 0 };
    });

    transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      const fee = Number(tx.fee) || 0;
      const fromAcc = map[tx.account_id];
      const toAcc = tx.to_account_id ? map[tx.to_account_id] : null;

      if (tx.type === 'income') {
        if (fromAcc) {
          if (fromAcc.type === 'credit_card') {
            fromAcc.current_balance = Math.max(0, fromAcc.current_balance - amt);
          } else {
            fromAcc.current_balance += amt;
          }
        }
      } else if (tx.type === 'expense') {
        if (fromAcc) {
          if (fromAcc.type === 'credit_card') {
            fromAcc.current_balance += amt + fee;
          } else {
            fromAcc.current_balance -= amt + fee;
          }
        }
      } else if (tx.type === 'transfer') {
        if (fromAcc) {
          if (fromAcc.type === 'credit_card') {
            fromAcc.current_balance += amt + fee;
          } else {
            fromAcc.current_balance -= amt + fee;
          }
        }
        if (toAcc) {
          if (toAcc.type === 'credit_card') {
            toAcc.current_balance = Math.max(0, toAcc.current_balance - amt);
          } else {
            toAcc.current_balance += amt;
          }
        }
      }
    });

    return Object.values(map);
  }, [accounts, transactions]);

  // สินทรัพย์สุทธิรวม: บวกยอดเงินบัญชีปกติ ลบด้วยยอดหนี้ค้างชำระของบัตรเครดิต
  const totalNetWorth = useMemo(
    () =>
      computedAccounts.reduce((sum, acc) => {
        if (acc.type === 'credit_card') {
          return sum - (Number(acc.current_balance) || 0);
        }
        return sum + (Number(acc.current_balance) || 0);
      }, 0),
    [computedAccounts]
  );

  // ยอดหนี้บัตรเครดิตรวมทั้งหมด
  const totalCreditDebt = useMemo(
    () =>
      computedAccounts
        .filter((acc) => acc.type === 'credit_card')
        .reduce((sum, acc) => sum + (Number(acc.current_balance) || 0), 0),
    [computedAccounts]
  );

  // กรองรายการตามเดือนที่เลือก
  const monthTransactions = useMemo(() => {
    return transactions
      .filter((tx) => (tx.occurred_at || '').startsWith(selectedMonth))
      .sort((a, b) => new Date(b.occurred_at) - new Date(a.occurred_at));
  }, [transactions, selectedMonth]);

  // สรุปรายรับ รายจ่าย และยอดสุทธิประจำเดือน
  const monthlySummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    monthTransactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      const fee = Number(tx.fee) || 0;
      if (tx.type === 'income') {
        income += amt;
      } else if (tx.type === 'expense') {
        expense += amt + fee;
      } else if (tx.type === 'transfer') {
        expense += fee;
      }
    });
    return { income, expense, net: income - expense };
  }, [monthTransactions]);

  // สถิติรายจ่ายเทียบกับงบประมาณรายหมวด
  const categoryStats = useMemo(() => {
    return categories
      .filter((c) => c.type === 'expense')
      .map((cat) => {
        const spent = monthTransactions
          .filter((tx) => tx.type === 'expense' && tx.category_id === cat.id)
          .reduce((sum, tx) => sum + (Number(tx.amount) || 0) + (Number(tx.fee) || 0), 0);
        const limit = Number(cat.budget_limit_monthly) || 0;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        return {
          ...cat,
          spent,
          limit,
          pct,
        };
      })
      .sort((a, b) => b.pct - a.pct || b.spent - a.spent);
  }, [categories, monthTransactions]);

  // ข้อมูลสำหรับแสดงกราฟโดนัทและกราฟแท่ง
  const chartData = useMemo(() => {
    return categoryStats
      .filter((c) => c.spent > 0)
      .map((c) => ({
        name: c.name,
        value: c.spent,
        color: c.color || '#10b981',
      }))
      .sort((a, b) => b.value - a.value);
  }, [categoryStats]);

  // บันทึกหรือแก้ไขธุรกรรม (รองรับการสร้างรายการผ่อน 0% เป็นรายการประจำอัตโนมัติ)
  const handleSaveTransaction = (txPayload) => {
    const { installmentMonths, ...cleanTx } = txPayload;

    if (cleanTx.id) {
      setTransactions((prev) => prev.map((t) => (t.id === cleanTx.id ? { ...t, ...cleanTx } : t)));
      showToast('อัปเดตรายการเรียบร้อยแล้ว');
    } else {
      const newTx = {
        ...cleanTx,
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        created_at: new Date().toISOString(),
      };
      setTransactions((prev) => [newTx, ...prev]);

      // หากมีการระบุผ่อน 0% (เช่น 3, 6, 10 งวด) ให้สร้างรายการประจำรายเดือนสำหรับงวดถัดไป
      if (installmentMonths && Number(installmentMonths) > 1 && cleanTx.type === 'expense') {
        const monthsCount = Number(installmentMonths);
        const monthlyInstallmentAmt = Math.round((Number(cleanTx.amount) / monthsCount) * 100) / 100;
        const baseDate = new Date(cleanTx.occurred_at || new Date().toISOString());
        const nextRunDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, baseDate.getDate(), 9, 0);

        const newRule = {
          id: `rec_inst_${Date.now()}`,
          title: `ผ่อน 0% (${monthsCount} งวด): ${cleanTx.recipient_name || cleanTx.note || 'รายการผ่อนบัตรเครดิต'}`,
          type: 'expense',
          amount: monthlyInstallmentAmt,
          account_id: cleanTx.account_id,
          to_account_id: null,
          category_id: cleanTx.category_id,
          note: `งวดที่ 2/${monthsCount} • ยอดเต็ม ${formatTHB(cleanTx.amount)}`,
          frequency: 'monthly',
          interval_value: 1,
          next_run_at: toLocalDateTimeInput(nextRunDate.toISOString()),
          auto_post: false,
          is_active: true,
        };
        setRecurringRules((prev) => [newRule, ...prev]);
        showToast(`บันทึกและสร้างรายการผ่อนรายเดือน (${formatTHB(monthlyInstallmentAmt)}/เดือน) แล้ว`);
      } else {
        showToast('บันทึกรายการเรียบร้อยแล้ว');
      }
    }
    if (cleanTx.account_id) {
      setSettings((prev) => ({ ...prev, lastAccountId: cleanTx.account_id }));
    }
  };

  // เปิดหน้าโอนย้ายเพื่อจ่ายบิลบัตรเครดิตทันที
  const handlePayCreditCardBill = (cardAcc) => {
    const bankAcc =
      computedAccounts.find((a) => a.type !== 'credit_card' && a.id === settings.lastAccountId) ||
      computedAccounts.find((a) => a.type !== 'credit_card') ||
      computedAccounts[0];

    const debtAmount = Math.max(0, Number(cardAcc.current_balance) || 0);
    setEditingTx(null);
    setQuickAddPreset({
      type: 'transfer',
      amount: debtAmount > 0 ? String(debtAmount) : '',
      account_id: bankAcc?.id || '',
      to_account_id: cardAcc.id,
      recipient_name: `จ่ายบิล ${cardAcc.name}`,
      note: `ชำระยอดบัตรเครดิต (ตัดรอบทุกวันที่ ${cardAcc.statement_day || 20} • ครบกำหนดวันที่ ${cardAcc.due_day || 5})`,
    });
    setQuickAddOpen(true);
  };

  const handleDeleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    showToast('ลบรายการและคืนยอดเงินในบัญชีแล้ว', 'info');
  };

  // เปลี่ยนเดือน
  const shiftMonth = (delta) => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  // Export CSV รองรับภาษาไทย UTF-8 BOM เปิดใน Excel ไม่เพี้ยน
  const handleExportCSV = () => {
    const headers = [
      'วันที่-เวลา',
      'ประเภท',
      'จำนวนเงิน (บาท)',
      'ค่าธรรมเนียม',
      'หมวดหมู่',
      'บัญชีต้นทาง',
      'บัญชีปลายทาง',
      'ผู้รับ/ร้านค้า',
      'บันทึกช่วยจำ',
      'ที่มา',
      'รหัสอ้างอิงสลิป',
    ];

    const typeLabel = { expense: 'รายจ่าย', income: 'รายรับ', transfer: 'โอนย้ายระหว่างบัญชี' };
    const sourceLabel = { manual: 'จดเอง', slip: 'สแกนสลิป AI', recurring: 'รายการประจำ' };

    const rows = monthTransactions.map((tx) => {
      const cat = categories.find((c) => c.id === tx.category_id);
      const accFrom = accounts.find((a) => a.id === tx.account_id);
      const accTo = accounts.find((a) => a.id === tx.to_account_id);
      return [
        tx.occurred_at ? tx.occurred_at.replace('T', ' ').slice(0, 16) : '',
        typeLabel[tx.type] || tx.type,
        tx.amount,
        tx.fee || 0,
        tx.type === 'transfer' ? 'โอนย้ายบัญชี' : cat?.name || '-',
        accFrom?.name || '-',
        accTo?.name || '-',
        tx.recipient_name || '',
        tx.note || '',
        sourceLabel[tx.source] || tx.source,
        tx.slip_ref_id ? `'${tx.slip_ref_id}` : '',
      ]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `รายรับรายจ่าย_${selectedMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`ส่งออกไฟล์ CSV เดือน ${formatThaiMonthYear(selectedMonth)} แล้ว`);
  };

  // ============================================================================
  // 6. การแสดงผลแต่ละหน้าจอ (Render Views)
  // ============================================================================

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex justify-center font-sans selection:bg-emerald-100">
      {/* Main Mobile-First Container (Responsive up to max-w-4xl on desktop) */}
      <div className="w-full max-w-4xl bg-slate-50 min-h-screen shadow-xl flex flex-col relative pb-28">
        {/* Toast Notification */}
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-bounce">
            <div
              className={`px-4 py-2.5 rounded-full shadow-lg text-sm font-medium flex items-center gap-2 text-white ${
                toast.type === 'error'
                  ? 'bg-rose-600'
                  : toast.type === 'info'
                  ? 'bg-slate-800'
                  : 'bg-emerald-600'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            {/* Brand & Month Selector */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-sm">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-slate-800 leading-tight">SlipNote TH</h1>
                <div className="flex items-center gap-1 mt-0.5">
                  <button
                    onClick={() => shiftMonth(-1)}
                    className="p-0.5 rounded hover:bg-slate-100 text-slate-500"
                    aria-label="เดือนก่อนหน้า"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-semibold text-emerald-700 min-w-[105px] text-center">
                    {formatThaiMonthYear(selectedMonth)}
                  </span>
                  <button
                    onClick={() => shiftMonth(1)}
                    className="p-0.5 rounded hover:bg-slate-100 text-slate-500"
                    aria-label="เดือนถัดไป"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Header Actions: Evening Catch-up & Export CSV */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setEveningModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition active:scale-95"
                title="สรุปยอดช่วงค่ำ & เช็กรายการตกหล่น"
              >
                <Moon className="w-4 h-4" />
                <span className="hidden sm:inline">สรุปช่วงค่ำ</span>
              </button>
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold transition active:scale-95"
                title="ส่งออกไฟล์ CSV เปิดใน Excel"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 py-4 space-y-5">
          {activeTab === 'home' && (
            <HomeDashboardView
              computedAccounts={computedAccounts}
              totalNetWorth={totalNetWorth}
              totalCreditDebt={totalCreditDebt}
              hideBalances={settings.hideBalances}
              onToggleHideBalances={() =>
                setSettings((prev) => ({ ...prev, hideBalances: !prev.hideBalances }))
              }
              monthlySummary={monthlySummary}
              categoryStats={categoryStats}
              chartData={chartData}
              monthTransactions={monthTransactions}
              categories={categories}
              accounts={accounts}
              onOpenSlipModal={() => setSlipModalOpen(true)}
              onOpenQuickAdd={() => {
                setEditingTx(null);
                setQuickAddPreset(null);
                setQuickAddOpen(true);
              }}
              onPayCreditCardBill={handlePayCreditCardBill}
              onEditTx={(tx) => {
                setEditingTx(tx);
                setQuickAddPreset(null);
                setQuickAddOpen(true);
              }}
              onDeleteTx={handleDeleteTransaction}
              onSeeAllTx={() => setActiveTab('analytics')}
              onSeeAllBudgets={() => setActiveTab('budgets')}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsAndListView
              monthTransactions={monthTransactions}
              categories={categories}
              accounts={accounts}
              chartData={chartData}
              monthlySummary={monthlySummary}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
              filterAccount={filterAccount}
              setFilterAccount={setFilterAccount}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onEditTx={(tx) => {
                setEditingTx(tx);
                setQuickAddOpen(true);
              }}
              onDeleteTx={handleDeleteTransaction}
              onExportCSV={handleExportCSV}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsAndRecurringView
              categoryStats={categoryStats}
              categories={categories}
              setCategories={setCategories}
              recurringRules={recurringRules}
              setRecurringRules={setRecurringRules}
              accounts={accounts}
              onRunRecurringNow={(rule) => {
                handleSaveTransaction({
                  type: rule.type,
                  amount: rule.amount,
                  fee: 0,
                  account_id: rule.account_id,
                  to_account_id: rule.to_account_id || null,
                  category_id: rule.category_id || null,
                  recurring_rule_id: rule.id,
                  source: 'recurring',
                  recipient_name: rule.title,
                  note: rule.note || 'บันทึกรายการประจำ',
                  occurred_at: new Date().toISOString(),
                });
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'settings' && (
            <AccountsAndSettingsView
              computedAccounts={computedAccounts}
              setAccounts={setAccounts}
              settings={settings}
              setSettings={setSettings}
              onPayCreditCardBill={handlePayCreditCardBill}
              onOpenEveningModal={() => setEveningModalOpen(true)}
              onResetDemoData={() => {
                setAccounts(INITIAL_ACCOUNTS);
                setCategories(INITIAL_CATEGORIES);
                setTransactions(createSeedTransactions());
                setRecurringRules(INITIAL_RECURRING);
                showToast('รีเซ็ตข้อมูลตัวอย่างเริ่มต้นเรียบร้อยแล้ว');
              }}
              showToast={showToast}
            />
          )}
        </main>

        {/* Bottom Navigation + Floating Action Buttons */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-2 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <div className="grid grid-cols-5 items-center">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                activeTab === 'home' ? 'text-emerald-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[11px] mt-1">หน้าหลัก</span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                activeTab === 'analytics' ? 'text-emerald-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <PieChartIcon className="w-5 h-5" />
              <span className="text-[11px] mt-1">รายการ & กราฟ</span>
            </button>

            {/* Center Floating Quick Add + Slip Button */}
            <div className="flex flex-col items-center -mt-7">
              <button
                onClick={() => {
                  setEditingTx(null);
                  setQuickAddPreset(null);
                  setQuickAddOpen(true);
                }}
                className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition"
                aria-label="จดด่วน"
              >
                <Plus className="w-7 h-7 stroke-[2.5]" />
              </button>
              <span className="text-[11px] font-bold text-emerald-700 mt-1">จดด่วน</span>
            </div>

            <button
              onClick={() => setActiveTab('budgets')}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                activeTab === 'budgets' ? 'text-emerald-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <CalendarClock className="w-5 h-5" />
              <span className="text-[11px] mt-1">งบ & ประจำ</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                activeTab === 'settings' ? 'text-emerald-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span className="text-[11px] mt-1">บัญชี & ตั้งค่า</span>
            </button>
          </div>
        </nav>

        {/* Floating Quick Slip Scan Pill (Always accessible above bottom bar) */}
        <button
          onClick={() => setSlipModalOpen(true)}
          className="fixed bottom-24 right-4 sm:right-[calc(50%-27rem+1rem)] z-30 flex items-center gap-2 px-4 py-3 rounded-full bg-slate-900 text-white shadow-xl hover:bg-slate-800 active:scale-95 transition border border-slate-700"
        >
          <ScanLine className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold">อ่านสลิป AI</span>
        </button>

        {/* Modals */}
        {quickAddOpen && (
          <QuickAddBottomSheet
            isOpen={quickAddOpen}
            onClose={() => {
              setQuickAddOpen(false);
              setQuickAddPreset(null);
              setEditingTx(null);
            }}
            accounts={computedAccounts}
            categories={categories}
            defaultAccountId={settings.lastAccountId}
            editingTx={editingTx}
            preset={quickAddPreset}
            onSave={(payload) => {
              handleSaveTransaction(payload);
              setQuickAddOpen(false);
              setQuickAddPreset(null);
              setEditingTx(null);
            }}
          />
        )}

        {slipModalOpen && (
          <SlipScannerModal
            isOpen={slipModalOpen}
            onClose={() => setSlipModalOpen(false)}
            accounts={computedAccounts}
            categories={categories}
            existingTransactions={transactions}
            onSaveBatch={(items) => {
              items.forEach((item) => handleSaveTransaction(item));
              setSlipModalOpen(false);
              showToast(`บันทึกข้อมูลจากสลิปสำเร็จ ${items.length} รายการ`);
            }}
          />
        )}

        {eveningModalOpen && (
          <EveningCatchUpModal
            isOpen={eveningModalOpen}
            onClose={() => setEveningModalOpen(false)}
            transactions={transactions}
            computedAccounts={computedAccounts}
            categories={categories}
            reminderTime={settings.eveningReminderTime}
            onOpenSlipModal={() => {
              setEveningModalOpen(false);
              setSlipModalOpen(true);
            }}
            onOpenQuickAdd={() => {
              setEveningModalOpen(false);
              setEditingTx(null);
              setQuickAddOpen(true);
            }}
          />
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 7. หน้าจอหลัก (Home Dashboard View)
// ============================================================================

function HomeDashboardView({
  computedAccounts,
  totalNetWorth,
  totalCreditDebt,
  hideBalances,
  onToggleHideBalances,
  monthlySummary,
  categoryStats,
  chartData,
  monthTransactions,
  categories,
  accounts,
  onOpenSlipModal,
  onOpenQuickAdd,
  onPayCreditCardBill,
  onEditTx,
  onDeleteTx,
  onSeeAllTx,
  onSeeAllBudgets,
}) {
  // จัดกลุ่มรายการล่าสุดตามวันที่ (แสดงสูงสุด 8 รายการบนหน้าแรก)
  const groupedRecent = useMemo(() => {
    const slice = monthTransactions.slice(0, 8);
    const groups = {};
    slice.forEach((tx) => {
      const dateKey = (tx.occurred_at || '').slice(0, 10) || 'ไม่ระบุวันที่';
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(tx);
    });
    return Object.entries(groups);
  }, [monthTransactions]);

  const creditCards = useMemo(
    () => computedAccounts.filter((acc) => acc.type === 'credit_card'),
    [computedAccounts]
  );

  return (
    <div className="space-y-5">
      {/* 1. Hero Net Worth & Multi-Account Horizontal Cards */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-slate-300">ยอดเงินคงเหลือสุทธิ (หักหนี้บัตรแล้ว)</span>
            {totalCreditDebt > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/30">
                หนี้บัตรรวม {formatTHB(totalCreditDebt, hideBalances)}
              </span>
            )}
          </div>
          <button
            onClick={onToggleHideBalances}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition"
            aria-label="ซ่อนหรือแสดงยอดเงิน"
          >
            {hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight">
          {formatTHB(totalNetWorth, hideBalances)}
        </div>

        {/* Quick Action Pills inside Hero */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <button
            onClick={onOpenSlipModal}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm transition active:scale-95 shadow-sm"
          >
            <ScanLine className="w-4 h-4" />
            <span>สแกน / อัปโหลดสลิป</span>
          </button>
          <button
            onClick={onOpenQuickAdd}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs sm:text-sm transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>จดด่วน 1 แตะ</span>
          </button>
        </div>

        {/* Horizontal Scroll Accounts */}
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {computedAccounts.map((acc) => {
              const isCC = acc.type === 'credit_card';
              const limit = Number(acc.credit_limit) || 0;
              const debt = Number(acc.current_balance) || 0;
              const avail = Math.max(0, limit - debt);

              return (
                <div
                  key={acc.id}
                  className="min-w-[165px] flex-1 rounded-2xl bg-white/10 backdrop-blur-sm p-3 border border-white/10"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: acc.color || '#10b981' }}
                    >
                      {isCC ? `CC • ${acc.bank_code || 'CARD'}` : acc.bank_code || 'ACC'}
                    </span>
                    {acc.account_last4 && (
                      <span className="text-[10px] text-slate-300">*{acc.account_last4}</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-200 font-medium truncate mt-2">{acc.name}</p>
                  {isCC ? (
                    <>
                      <p className="text-sm font-bold text-amber-300 mt-0.5">
                        ค้างชำระ {formatTHB(debt, hideBalances)}
                      </p>
                      <p className="text-[10px] text-emerald-300 mt-0.5">
                        วงเงินคงเหลือ {formatTHB(avail, hideBalances)}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm font-bold text-white mt-0.5">
                      {formatTHB(acc.current_balance, hideBalances)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 1.5 Credit Card Overview Cards (วงเงินคงเหลือ, วันตัดรอบ, วันครบกำหนดชำระ, ปุ่มจ่ายบิล) */}
      {creditCards.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-teal-600" />
              <span>สรุปบัตรเครดิต & รอบบิล</span>
            </h2>
            <span className="text-[11px] text-slate-400">จ่ายบิลจะโอนเข้าบัตรโดยไม่นับเป็นรายจ่ายซ้ำ</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {creditCards.map((card) => {
              const limit = Math.max(1, Number(card.credit_limit) || 0);
              const debt = Math.max(0, Number(card.current_balance) || 0);
              const available = Math.max(0, limit - debt);
              const usedPct = Math.min(100, Math.round((debt / limit) * 100));
              const daysLeft = getDaysUntilDue(card.due_day);
              const isUrgentDue = daysLeft <= 5 && debt > 0;

              return (
                <div
                  key={card.id}
                  className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-extrabold text-slate-900">{card.name}</span>
                        {card.account_last4 && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            *{card.account_last4}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        ตัดรอบทุกวันที่ <span className="font-bold text-slate-700">{card.statement_day || 20}</span> • ครบกำหนดชำระวันที่{' '}
                        <span className="font-bold text-slate-700">{card.due_day || 5}</span>
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        debt <= 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : isUrgentDue
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {debt <= 0 ? 'ชำระครบแล้ว' : `ครบกำหนดใน ${daysLeft} วัน`}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-2xl p-3 border border-slate-100">
                    <div>
                      <p className="text-[10px] text-slate-500 font-semibold">ยอดค้างชำระปัจจุบัน</p>
                      <p className="text-base font-extrabold text-rose-600 mt-0.5">
                        {formatTHB(debt, hideBalances)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500 font-semibold">วงเงินคงเหลือ</p>
                      <p className="text-base font-extrabold text-emerald-700 mt-0.5">
                        {formatTHB(available, hideBalances)}
                      </p>
                    </div>
                  </div>

                  {/* Credit Utilization Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>ใช้วงเงินไปแล้ว {usedPct}%</span>
                      <span>วงเงินรวม {formatTHB(limit, hideBalances)}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          usedPct >= 80 ? 'bg-rose-500' : usedPct >= 50 ? 'bg-amber-500' : 'bg-teal-500'
                        }`}
                        style={{ width: `${usedPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end pt-0.5">
                    <button
                      type="button"
                      onClick={() => onPayCreditCardBill(card)}
                      className="w-full py-2.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition active:scale-98 flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                      <span>
                        จ่ายบิลบัตรเครดิต {debt > 0 ? `(${formatTHB(debt, hideBalances)})` : ''}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Monthly Cashflow Summary */}
      <section className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
            <ArrowDownLeft className="w-4 h-4" />
            <span>รายรับ</span>
          </div>
          <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-1 truncate">
            {formatTHB(monthlySummary.income, hideBalances)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-1.5 text-rose-600 text-xs font-semibold">
            <ArrowUpRight className="w-4 h-4" />
            <span>รายจ่าย</span>
          </div>
          <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-1 truncate">
            {formatTHB(monthlySummary.expense, hideBalances)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-1.5 text-indigo-600 text-xs font-semibold">
            <Wallet className="w-4 h-4" />
            <span>สุทธิ</span>
          </div>
          <p
            className={`text-base sm:text-lg font-extrabold mt-1 truncate ${
              monthlySummary.net >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {monthlySummary.net >= 0 ? '+' : ''}
            {formatTHB(monthlySummary.net, hideBalances)}
          </p>
        </div>
      </section>

      {/* 3. Budget Progress & Expense Donut Chart (Responsive 2-col on Desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Budget Progress */}
        <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-800">สถานะงบประมาณรายหมวด</h2>
            <button
              onClick={onSeeAllBudgets}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              ตั้งงบทั้งหมด
            </button>
          </div>

          <div className="space-y-3">
            {categoryStats
              .filter((c) => c.limit > 0)
              .slice(0, 4)
              .map((cat) => {
                const isOver = cat.pct >= 100;
                const isWarning = cat.pct >= 80 && cat.pct < 100;
                const barColor = isOver
                  ? 'bg-rose-500'
                  : isWarning
                  ? 'bg-amber-500'
                  : 'bg-emerald-500';

                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <span>{cat.emoji}</span>
                        <span>{cat.name}</span>
                        {isOver && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">
                            เกินงบ!
                          </span>
                        )}
                        {isWarning && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px] font-bold">
                            ใกล้เต็ม ({cat.pct}%)
                          </span>
                        )}
                      </span>
                      <span className="text-slate-500 font-medium">
                        {formatTHB(cat.spent, hideBalances)} / {formatTHB(cat.limit, hideBalances)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${Math.min(100, cat.pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </section>

        {/* Expense Breakdown Donut Chart */}
        <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-slate-800">สัดส่วนรายจ่ายเดือนนี้</h2>
            <button
              onClick={onSeeAllTx}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              ดูกราฟเต็ม
            </button>
          </div>

          {chartData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-slate-400 text-xs">
              <PieChartIcon className="w-8 h-8 mb-2 opacity-40" />
              <p>ยังไม่มีรายจ่ายในเดือนนี้</p>
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-1">
              <div className="w-1/2 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={38}
                      outerRadius={65}
                      paddingAngle={3}
                    >
                      {chartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatTHB(value, hideBalances)}
                      contentStyle={{ borderRadius: '12px', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-2 max-h-44 overflow-y-auto pr-1">
                {chartData.slice(0, 5).map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-slate-700 font-medium">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-800 ml-1 shrink-0">
                      {formatTHB(item.value, hideBalances)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* 4. Recent Transactions Grouped by Date */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-800">รายการเคลื่อนไหวล่าสุด</h2>
          <button
            onClick={onSeeAllTx}
            className="text-xs font-semibold text-emerald-600 hover:underline"
          >
            ดูทั้งหมด ({monthTransactions.length})
          </button>
        </div>

        {groupedRecent.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <Receipt className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">ยังไม่มีรายการในเดือนนี้</p>
            <p className="text-xs mt-1">กดปุ่ม “จดด่วน” หรือ “อ่านสลิป AI” เพื่อเริ่มบันทึกได้เลย</p>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedRecent.map(([dateKey, items]) => (
              <div key={dateKey}>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
                  {formatThaiDateShort(dateKey)}
                </div>
                <div className="divide-y divide-slate-100">
                  {items.map((tx) => (
                    <TransactionRow
                      key={tx.id}
                      tx={tx}
                      categories={categories}
                      accounts={accounts}
                      hideBalances={hideBalances}
                      onEdit={() => onEditTx(tx)}
                      onDelete={() => onDeleteTx(tx.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ============================================================================
// 8. คอมโพเนนต์แถวรายการธุรกรรม (Transaction Row)
// ============================================================================

function TransactionRow({ tx, categories, accounts, hideBalances, onEdit, onDelete }) {
  const cat = categories.find((c) => c.id === tx.category_id);
  const accFrom = accounts.find((a) => a.id === tx.account_id);
  const accTo = accounts.find((a) => a.id === tx.to_account_id);

  const sourceBadge = {
    slip: { label: 'สลิป AI', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    recurring: { label: 'ประจำ', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    manual: { label: 'จดเอง', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  }[tx.source || 'manual'];

  const title =
    tx.type === 'transfer'
      ? `โอนเงิน: ${accFrom?.name || 'บัญชีต้นทาง'} → ${accTo?.name || 'บัญชีปลายทาง'}`
      : tx.recipient_name || cat?.name || 'รายการไม่ระบุชื่อ';

  return (
    <div className="py-2.5 flex items-center justify-between gap-2 group">
      <div className="flex items-center gap-3 min-w-0">
        {/* Category / Type Icon */}
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0"
          style={{
            backgroundColor:
              tx.type === 'transfer' ? '#e0e7ff' : `${cat?.color || '#64748b'}18`,
          }}
        >
          {tx.type === 'transfer' ? '🔄' : cat?.emoji || '💸'}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-bold text-slate-800 truncate">{title}</p>
            {sourceBadge && (
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border shrink-0 ${sourceBadge.cls}`}
              >
                {sourceBadge.label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 truncate">
            <span>{formatTimeHM(tx.occurred_at)}</span>
            <span>•</span>
            <span className="truncate">{accFrom?.name || 'ไม่ระบุบัญชี'}</span>
            {tx.note && (
              <>
                <span>•</span>
                <span className="truncate text-slate-500">{tx.note}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Amount & Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p
            className={`text-sm font-extrabold ${
              tx.type === 'income'
                ? 'text-emerald-600'
                : tx.type === 'transfer'
                ? 'text-indigo-600'
                : 'text-slate-800'
            }`}
          >
            {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
            {formatTHB(tx.amount, hideBalances)}
          </p>
          {tx.fee > 0 && (
            <p className="text-[10px] text-slate-400">ค่าธรรมเนียม {formatTHB(tx.fee, hideBalances)}</p>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
            title="แก้ไข"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
            title="ลบรายการ"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. โมดอลบันทึกด่วนพร้อมแป้นพิมพ์ตัวเลข (Quick Add Bottom Sheet)
// ============================================================================

function QuickAddBottomSheet({
  isOpen,
  onClose,
  accounts,
  categories,
  defaultAccountId,
  editingTx,
  preset,
  onSave,
}) {
  const [type, setType] = useState(editingTx?.type || preset?.type || 'expense');
  const [amountExpr, setAmountExpr] = useState(
    editingTx ? String(editingTx.amount) : preset?.amount ? String(preset.amount) : ''
  );
  const [accountId, setAccountId] = useState(
    editingTx?.account_id || preset?.account_id || defaultAccountId || accounts[0]?.id || ''
  );
  const [toAccountId, setToAccountId] = useState(
    editingTx?.to_account_id ||
      preset?.to_account_id ||
      accounts.find((a) => a.id !== (preset?.account_id || defaultAccountId))?.id ||
      ''
  );
  const [categoryId, setCategoryId] = useState(
    editingTx?.category_id ||
      categories.find((c) => c.type === (editingTx?.type || preset?.type || 'expense'))?.id ||
      ''
  );
  const [recipientName, setRecipientName] = useState(
    editingTx?.recipient_name || preset?.recipient_name || ''
  );
  const [note, setNote] = useState(editingTx?.note || preset?.note || '');
  const [installmentMonths, setInstallmentMonths] = useState(1);
  const [occurredAt, setOccurredAt] = useState(
    toLocalDateTimeInput(editingTx?.occurred_at)
  );
  const [errorMsg, setErrorMsg] = useState('');

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.id === accountId),
    [accounts, accountId]
  );
  const isCreditCardExpense = type === 'expense' && selectedAccount?.type === 'credit_card';

  // เปลี่ยนหมวดหมู่เริ่มต้นเมื่อสลับประเภท
  const handleTypeChange = (newType) => {
    setType(newType);
    setErrorMsg('');
    if (newType !== 'transfer') {
      const firstCat = categories.find((c) => c.type === newType);
      if (firstCat) setCategoryId(firstCat.id);
    } else {
      const otherAcc = accounts.find((a) => a.id !== accountId);
      if (otherAcc) setToAccountId(otherAcc.id);
    }
  };

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type).slice(0, 8),
    [categories, type]
  );

  const evaluatedAmount = useMemo(() => safeEvaluateMath(amountExpr), [amountExpr]);

  const handleKeypadPress = (key) => {
    setErrorMsg('');
    if (key === 'C') {
      setAmountExpr('');
      return;
    }
    if (key === 'BACK') {
      setAmountExpr((prev) => prev.slice(0, -1));
      return;
    }
    if (key === '=') {
      setAmountExpr(String(evaluatedAmount));
      return;
    }
    setAmountExpr((prev) => prev + key);
  };

  const handleQuickChipAdd = (addVal) => {
    const next = evaluatedAmount + addVal;
    setAmountExpr(String(next));
    setErrorMsg('');
  };

  const handleSubmit = () => {
    if (evaluatedAmount <= 0) {
      setErrorMsg('กรุณาระบุจำนวนเงินที่มากกว่า 0 บาท');
      return;
    }
    if (!accountId) {
      setErrorMsg('กรุณาเลือกบัญชี');
      return;
    }
    if (type === 'transfer') {
      if (!toAccountId || toAccountId === accountId) {
        setErrorMsg('กรุณาเลือกบัญชีปลายทางที่ต่างจากบัญชีต้นทาง');
        return;
      }
    }

    onSave({
      id: editingTx?.id,
      type,
      amount: evaluatedAmount,
      fee: editingTx?.fee || 0,
      account_id: accountId,
      to_account_id: type === 'transfer' ? toAccountId : null,
      category_id: type === 'transfer' ? null : categoryId,
      source: editingTx?.source || 'manual',
      slip_ref_id: editingTx?.slip_ref_id || null,
      recipient_name: recipientName.trim() || null,
      note: note.trim() || null,
      installmentMonths: isCreditCardExpense ? Number(installmentMonths) : 1,
      occurred_at: occurredAt ? new Date(occurredAt).toISOString() : new Date().toISOString(),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[94vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
        {/* Top Bar & Segmented Type Switch */}
        <div className="px-4 pt-4 pb-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex bg-slate-100 p-1 rounded-2xl flex-1 mr-3">
            {[
              { id: 'expense', label: 'รายจ่าย', activeCls: 'bg-rose-500 text-white shadow-sm' },
              { id: 'income', label: 'รายรับ', activeCls: 'bg-emerald-600 text-white shadow-sm' },
              { id: 'transfer', label: 'โอนย้าย', activeCls: 'bg-indigo-600 text-white shadow-sm' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTypeChange(tab.id)}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                  type === tab.id ? tab.activeCls : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          {/* Amount Display + Quick Add Chips */}
          <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 text-right">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>จำนวนเงิน (รองรับบวกลบ เช่น 45+15)</span>
              {amountExpr && amountExpr !== String(evaluatedAmount) && (
                <span className="font-bold text-emerald-600">= {formatTHB(evaluatedAmount)}</span>
              )}
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight min-h-[40px] break-all">
              {amountExpr || '0'} <span className="text-base font-semibold text-slate-400">฿</span>
            </div>

            {/* Quick Amount Pills */}
            <div className="flex gap-2 mt-2.5 justify-end">
              {[20, 50, 100, 500].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickChipAdd(val)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:border-emerald-300 active:scale-95 transition"
                >
                  +{val}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Account Pills */}
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1.5">
              {type === 'transfer' ? 'จากบัญชีต้นทาง (เช่น บัญชีจ่ายบิล)' : 'บัญชี / บัตรเครดิต'}
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setAccountId(acc.id);
                    if (acc.type !== 'credit_card') setInstallmentMonths(1);
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold shrink-0 transition flex items-center gap-1.5 ${
                    accountId === acc.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: acc.color }}
                  />
                  <span>{acc.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 0% Installment Selector when paying with Credit Card */}
          {isCreditCardExpense && !editingTx && (
            <div className="p-3 rounded-2xl bg-teal-50/80 border border-teal-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-teal-900">ตัวเลือกรูดบัตรเครดิต (0%)</span>
                {Number(installmentMonths) > 1 && evaluatedAmount > 0 && (
                  <span className="text-[11px] font-bold text-teal-700">
                    เฉลี่ย {formatTHB(evaluatedAmount / Number(installmentMonths))}/เดือน
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { m: 1, label: 'จ่ายเต็ม' },
                  { m: 3, label: 'ผ่อน 3 ด.' },
                  { m: 6, label: 'ผ่อน 6 ด.' },
                  { m: 10, label: 'ผ่อน 10 ด.' },
                ].map((opt) => (
                  <button
                    key={opt.m}
                    type="button"
                    onClick={() => setInstallmentMonths(opt.m)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition ${
                      Number(installmentMonths) === opt.m
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-teal-800 border-teal-200 hover:bg-teal-100/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Destination Account (Only for Transfer) */}
          {type === 'transfer' ? (
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1.5">
                ไปยังบัญชีปลายทาง
              </label>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {accounts
                  .filter((a) => a.id !== accountId)
                  .map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setToAccountId(acc.id)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold shrink-0 transition flex items-center gap-1.5 ${
                        toAccountId === acc.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: acc.color }}
                      />
                      <span>{acc.name}</span>
                    </button>
                  ))}
              </div>
            </div>
          ) : (
            /* 4x2 Category Icon Grid */
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1.5">
                หมวดหมู่ (แตะเลือก 1 คลิก)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {filteredCategories.map((cat) => {
                  const selected = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`p-2 rounded-2xl border flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
                        selected
                          ? 'border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xl">{cat.emoji}</span>
                      <span className="text-[11px] font-semibold text-slate-700 line-clamp-1 text-center">
                        {cat.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Note & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="ร้านค้า / ผู้รับเงิน (ไม่บังคับ)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="บันทึกช่วยจำสั้น ๆ..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">วันและเวลา:</span>
            <input
              type="datetime-local"
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Built-in Numeric Calculator Keypad */}
          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {['7', '8', '9', '+', '4', '5', '6', '-', '1', '2', '3', 'C', '.', '0', 'BACK', '='].map(
              (k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKeypadPress(k)}
                  className={`py-2.5 rounded-xl font-bold text-sm transition active:scale-95 flex items-center justify-center ${
                    k === '+' || k === '-' || k === '='
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : k === 'C'
                      ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {k === 'BACK' ? <Delete className="w-4 h-4" /> : k}
                </button>
              )
            )}
          </div>
        </div>

        {/* Sticky Save Button */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 hover:opacity-95 active:scale-98 transition flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5" />
            <span>บันทึก{type === 'income' ? 'รายรับ' : type === 'transfer' ? 'การโอนย้าย' : 'รายจ่าย'} ({formatTHB(evaluatedAmount)})</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10. ระบบอ่านสลิปธนาคารไทยด้วย Gemini AI & หน้าจอ Slip Preview (Batch Support)
// ============================================================================

function SlipScannerModal({
  isOpen,
  onClose,
  accounts,
  categories,
  existingTransactions,
  onSaveBatch,
}) {
  const fileInputRef = useRef(null);
  const [queue, setQueue] = useState([]); // Array of slip items
  const [activeIndex, setActiveIndex] = useState(0);
  const [sampleCounter, setSampleCounter] = useState(0);

  const existingRefIds = useMemo(() => {
    const set = new Set();
    existingTransactions.forEach((t) => {
      if (t.slip_ref_id) set.add(t.slip_ref_id.trim());
    });
    return set;
  }, [existingTransactions]);

  // จับคู่บัญชีและหมวดหมู่อัตโนมัติจากผลลัพธ์ AI
  const mapAiResultToForm = (aiData) => {
    const matchedAccount =
      accounts.find(
        (a) =>
          aiData.bank_sender &&
          a.bank_code &&
          a.bank_code.toUpperCase() === aiData.bank_sender.toUpperCase()
      ) || accounts[0];

    const matchedToAccount =
      accounts.find(
        (a) =>
          a.id !== matchedAccount?.id &&
          aiData.bank_receiver &&
          a.bank_code &&
          a.bank_code.toUpperCase() === aiData.bank_receiver.toUpperCase()
      ) || accounts.find((a) => a.id !== matchedAccount?.id);

    // หาหมวดหมู่จากชื่อที่ AI แนะนำ หรือจาก keywords
    let matchedCategory = categories.find(
      (c) => c.type === (aiData.type === 'income' ? 'income' : 'expense') && c.name === aiData.suggested_category
    );

    if (!matchedCategory) {
      const searchText = `${aiData.receiver_name || ''} ${aiData.memo || ''}`.toLowerCase();
      matchedCategory = categories.find(
        (c) =>
          c.type === (aiData.type === 'income' ? 'income' : 'expense') &&
          (c.keywords || []).some((kw) => searchText.includes(kw.toLowerCase()))
      );
    }

    if (!matchedCategory) {
      matchedCategory = categories.find(
        (c) => c.type === (aiData.type === 'income' ? 'income' : 'expense')
      );
    }

    const isDuplicate = Boolean(
      aiData.slip_ref_id && existingRefIds.has(aiData.slip_ref_id.trim())
    );

    return {
      is_valid_slip: aiData.is_valid_slip,
      confidence: aiData.confidence || 0.9,
      slip_ref_id: aiData.slip_ref_id || '',
      isDuplicate,
      type: aiData.type || 'expense',
      amount: Number(aiData.amount) || 0,
      fee: Number(aiData.fee) || 0,
      occurred_at: toLocalDateTimeInput(aiData.occurred_at),
      recipient_name: aiData.receiver_name || aiData.sender_name || '',
      note: aiData.memo || '',
      account_id: matchedAccount?.id || '',
      to_account_id: matchedToAccount?.id || '',
      category_id: matchedCategory?.id || '',
      raw_slip_data: aiData,
    };
  };

  const processInputs = async (sources) => {
    const startIdx = queue.length;
    const placeholders = sources.map((_, idx) => ({
      id: `slip_q_${Date.now()}_${idx}`,
      status: 'processing', // 'processing' | 'ready' | 'error'
      previewUrl: '',
      error: '',
      form: null,
    }));

    setQueue((prev) => [...prev, ...placeholders]);
    setActiveIndex(startIdx);

    for (let i = 0; i < sources.length; i++) {
      const targetId = placeholders[i].id;
      try {
        const resized = await resizeImageFile(sources[i], 1024);
        setQueue((prev) =>
          prev.map((item) => (item.id === targetId ? { ...item, previewUrl: resized.dataUrl } : item))
        );

        const aiJson = await callGeminiSlipParser(resized.base64, resized.mimeType, categories);
        const mappedForm = mapAiResultToForm(aiJson);

        setQueue((prev) =>
          prev.map((item) =>
            item.id === targetId
              ? {
                  ...item,
                  status: 'ready',
                  form: mappedForm,
                }
              : item
          )
        );
      } catch (err) {
        setQueue((prev) =>
          prev.map((item) =>
            item.id === targetId
              ? {
                  ...item,
                  status: 'error',
                  error: 'ไม่สามารถอ่านข้อมูลจากภาพนี้ได้ กรุณาลองใหม่หรือกรอกเอง',
                }
              : item
          )
        );
      }
    }
  };

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      processInputs(files);
    }
    e.target.value = '';
  };

  const handleLoadSampleSlip = () => {
    const sampleUrl = generateSampleSlipDataUrl(sampleCounter);
    setSampleCounter((c) => c + 1);
    processInputs([sampleUrl]);
  };

  const updateCurrentForm = (patch) => {
    setQueue((prev) =>
      prev.map((item, idx) =>
        idx === activeIndex && item.form
          ? { ...item, form: { ...item.form, ...patch } }
          : item
      )
    );
  };

  const handleRemoveQueueItem = (idxToRemove) => {
    setQueue((prev) => {
      const next = prev.filter((_, i) => i !== idxToRemove);
      if (activeIndex >= next.length) {
        setActiveIndex(Math.max(0, next.length - 1));
      }
      return next;
    });
  };

  const handleConfirmAllReady = () => {
    const validItems = queue
      .filter((item) => item.status === 'ready' && item.form && item.form.amount > 0)
      .map((item) => {
        const f = item.form;
        return {
          type: f.type,
          amount: Number(f.amount),
          fee: Number(f.fee) || 0,
          account_id: f.account_id,
          to_account_id: f.type === 'transfer' ? f.to_account_id : null,
          category_id: f.type === 'transfer' ? null : f.category_id,
          source: 'slip',
          slip_ref_id: f.slip_ref_id ? f.slip_ref_id.trim() : null,
          raw_slip_data: f.raw_slip_data,
          recipient_name: f.recipient_name || null,
          note: f.note || null,
          occurred_at: f.occurred_at ? new Date(f.occurred_at).toISOString() : new Date().toISOString(),
        };
      });

    if (validItems.length > 0) {
      onSaveBatch(validItems);
    }
  };

  if (!isOpen) return null;

  const currentItem = queue[activeIndex];
  const readyCount = queue.filter((q) => q.status === 'ready' && q.form?.amount > 0).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-3xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">AI อ่านสลิปธนาคารไทยอัตโนมัติ</h2>
              <p className="text-xs text-slate-500">
                อัปโหลดทีละรูปหรือหลายรูปพร้อมกัน ระบบแกะยอด วันที่ และทายหมวดหมู่ให้ทันที
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFilesSelected}
          className="hidden"
        />

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Upload / Add More Bar */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 min-w-[200px] py-3 px-4 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/60 hover:bg-emerald-50 text-emerald-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
            >
              <Upload className="w-4 h-4" />
              <span>เลือกรูปสลิปจากเครื่อง (เลือกหลายรูปได้)</span>
            </button>

            <button
              type="button"
              onClick={handleLoadSampleSlip}
              className="py-3 px-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <ImageIcon className="w-4 h-4" />
              <span>ลองใช้สลิปตัวอย่าง</span>
            </button>
          </div>

          {/* Batch Queue Tabs */}
          {queue.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {queue.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => setActiveIndex(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border shrink-0 flex items-center gap-1.5 transition ${
                    activeIndex === idx
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>สลิป #{idx + 1}</span>
                  {item.status === 'processing' && (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  )}
                  {item.status === 'ready' && item.form?.isDuplicate && (
                    <span className="px-1.5 py-0.2 rounded bg-rose-500 text-white text-[10px]">ซ้ำ!</span>
                  )}
                  {item.status === 'ready' && !item.form?.isDuplicate && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Empty State */}
          {queue.length === 0 && (
            <div className="py-12 text-center border border-slate-200 rounded-3xl bg-slate-50/50">
              <ScanLine className="w-12 h-12 mx-auto text-emerald-500 mb-3 opacity-80" />
              <p className="text-sm font-bold text-slate-700">ยังไม่ได้เลือกรูปสลิป</p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                กดปุ่มด้านบนเพื่ออัปโหลดรูปสลิป K PLUS, SCB EASY, Krungthai NEXT, BualuangM ฯลฯ หรือกด “ลองใช้สลิปตัวอย่าง” เพื่อทดสอบการทำงานของ AI ได้เลย
              </p>
            </div>
          )}

          {/* Active Slip Preview & Edit Form */}
          {currentItem && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-200">
              {/* Left: Slip Image */}
              <div className="md:col-span-5 flex flex-col items-center">
                {currentItem.previewUrl ? (
                  <img
                    src={currentItem.previewUrl}
                    alt="Slip Preview"
                    className="w-full max-h-80 object-contain rounded-2xl border border-slate-200 bg-white shadow-xs"
                  />
                ) : (
                  <div className="w-full h-64 rounded-2xl bg-slate-200 animate-pulse flex items-center justify-center text-xs text-slate-500">
                    กำลังเตรียมรูปภาพ...
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveQueueItem(activeIndex)}
                  className="mt-2 text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ข้าม / ลบสลิปนี้ออกจากคิว</span>
                </button>
              </div>

              {/* Right: AI Extracted Form */}
              <div className="md:col-span-7 space-y-3">
                {currentItem.status === 'processing' && (
                  <div className="h-full flex flex-col items-center justify-center py-12 text-center">
                    <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
                    <p className="text-sm font-bold text-slate-800">Gemini AI กำลังอ่านรายละเอียดสลิป...</p>
                    <p className="text-xs text-slate-500 mt-1">
                      กำลังดึงยอดเงิน วัน-เวลา รหัสอ้างอิง และทายหมวดหมู่
                    </p>
                  </div>
                )}

                {currentItem.status === 'error' && (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    <p className="font-bold mb-1">เกิดข้อผิดพลาดในการอ่านสลิป</p>
                    <p>{currentItem.error}</p>
                  </div>
                )}

                {currentItem.status === 'ready' && currentItem.form && (
                  <>
                    {/* Duplicate Warning Banner */}
                    {currentItem.form.isDuplicate && (
                      <div className="p-3 rounded-2xl bg-rose-600 text-white text-xs flex items-start gap-2 shadow-sm">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">ตรวจพบสลิปซ้ำในระบบ!</p>
                          <p className="opacity-90">
                            รหัสอ้างอิง {currentItem.form.slip_ref_id} เคยถูกบันทึกไปแล้ว แนะนำให้กดข้ามรายการนี้
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Not valid slip warning */}
                    {!currentItem.form.is_valid_slip && (
                      <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 text-xs font-semibold">
                        ⚠️ ภาพนี้อาจไม่ใช่สลิปโอนเงิน กรุณาตรวจสอบข้อมูลก่อนบันทึก
                      </div>
                    )}

                    {/* Transaction Type Switch */}
                    <div className="flex bg-white p-1 rounded-xl border border-slate-200">
                      {[
                        { id: 'expense', label: 'รายจ่าย' },
                        { id: 'income', label: 'รายรับ' },
                        { id: 'transfer', label: 'โอนย้ายบัญชี' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => updateCurrentForm({ type: t.id })}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${
                            currentItem.form.type === t.id
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {/* Amount & Date */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500">จำนวนเงิน (บาท)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={currentItem.form.amount}
                          onChange={(e) =>
                            updateCurrentForm({ amount: parseFloat(e.target.value) || 0 })
                          }
                          className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-base font-extrabold text-emerald-700"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500">วัน-เวลาที่โอน</label>
                        <input
                          type="datetime-local"
                          value={currentItem.form.occurred_at}
                          onChange={(e) => updateCurrentForm({ occurred_at: e.target.value })}
                          className="w-full mt-1 px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                        />
                      </div>
                    </div>

                    {/* Recipient & Memo */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500">ผู้รับเงิน / ร้านค้า</label>
                        <input
                          type="text"
                          value={currentItem.form.recipient_name}
                          onChange={(e) => updateCurrentForm({ recipient_name: e.target.value })}
                          className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500">บันทึกช่วยจำ (Memo)</label>
                        <input
                          type="text"
                          value={currentItem.form.note}
                          onChange={(e) => updateCurrentForm({ note: e.target.value })}
                          className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                        />
                      </div>
                    </div>

                    {/* Account Selection */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500">
                          บัญชีต้นทาง (จับคู่อัตโนมัติ)
                        </label>
                        <select
                          value={currentItem.form.account_id}
                          onChange={(e) => updateCurrentForm({ account_id: e.target.value })}
                          className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                        >
                          {accounts.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {currentItem.form.type === 'transfer' ? (
                        <div>
                          <label className="text-[11px] font-bold text-slate-500">ไปยังบัญชีปลายทาง</label>
                          <select
                            value={currentItem.form.to_account_id}
                            onChange={(e) => updateCurrentForm({ to_account_id: e.target.value })}
                            className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                          >
                            {accounts
                              .filter((a) => a.id !== currentItem.form.account_id)
                              .map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.name}
                                </option>
                              ))}
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                            <span>หมวดหมู่</span>
                            <span className="text-emerald-600">(AI แนะนำ)</span>
                          </label>
                          <select
                            value={currentItem.form.category_id}
                            onChange={(e) => updateCurrentForm({ category_id: e.target.value })}
                            className="w-full mt-1 px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50/40 text-xs font-bold text-slate-800"
                          >
                            {categories
                              .filter(
                                (c) =>
                                  c.type ===
                                  (currentItem.form.type === 'income' ? 'income' : 'expense')
                              )
                              .map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.emoji} {c.name}
                                </option>
                              ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {currentItem.form.slip_ref_id && (
                      <p className="text-[11px] text-slate-400">
                        รหัสอ้างอิงสลิป: <span className="font-mono">{currentItem.form.slip_ref_id}</span>
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Confirm Button */}
        <div className="px-5 py-4 border-t border-slate-100 bg-white flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200"
          >
            ปิดหน้าต่าง
          </button>
          <button
            type="button"
            disabled={readyCount === 0}
            onClick={handleConfirmAllReady}
            className="flex-1 sm:flex-initial px-6 py-3 rounded-2xl bg-emerald-600 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm shadow-md hover:bg-emerald-500 transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>ยืนยันและบันทึกทั้งหมด ({readyCount} รายการ)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 11. แท็บรายการทั้งหมด & กราฟวิเคราะห์ (Analytics & Full Transaction List)
// ============================================================================

function AnalyticsAndListView({
  monthTransactions,
  categories,
  accounts,
  chartData,
  monthlySummary,
  filterCategory,
  setFilterCategory,
  filterAccount,
  setFilterAccount,
  searchQuery,
  setSearchQuery,
  onEditTx,
  onDeleteTx,
  onExportCSV,
}) {
  const filteredTransactions = useMemo(() => {
    return monthTransactions.filter((tx) => {
      if (filterCategory !== 'ALL' && tx.category_id !== filterCategory) return false;
      if (
        filterAccount !== 'ALL' &&
        tx.account_id !== filterAccount &&
        tx.to_account_id !== filterAccount
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const cat = categories.find((c) => c.id === tx.category_id);
        const hay = `${tx.recipient_name || ''} ${tx.note || ''} ${cat?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [monthTransactions, filterCategory, filterAccount, searchQuery, categories]);

  return (
    <div className="space-y-5">
      {/* Bar Chart Summary */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-800">กราฟวิเคราะห์รายจ่ายแยกตามหมวดหมู่</h2>
            <p className="text-xs text-slate-500">
              รายจ่ายรวม {formatTHB(monthlySummary.expense)} จากรายรับ {formatTHB(monthlySummary.income)}
            </p>
          </div>
          <button
            onClick={onExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>CSV / Excel</span>
          </button>
        </div>

        {chartData.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">ยังไม่มีข้อมูลรายจ่ายในเดือนนี้</div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatTHB(v)} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Filters & Search */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาร้านค้า / โน้ต..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            <option value="ALL">ทุกหมวดหมู่</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>

          <select
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            <option value="ALL">ทุกบัญชี / กระเป๋าเงิน</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Transaction List */}
        <div className="divide-y divide-slate-100">
          {filteredTransactions.length === 0 ? (
            <p className="text-center py-8 text-xs text-slate-400">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
          ) : (
            filteredTransactions.map((tx) => (
              <div key={tx.id}>
                <div className="text-[10px] font-bold text-slate-400 pt-2">
                  {formatThaiDateShort(tx.occurred_at)}
                </div>
                <TransactionRow
                  tx={tx}
                  categories={categories}
                  accounts={accounts}
                  hideBalances={false}
                  onEdit={() => onEditTx(tx)}
                  onDelete={() => onDeleteTx(tx.id)}
                />
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 12. แท็บงบประมาณรายหมวด & รายการประจำ (Budgets & Recurring Rules)
// ============================================================================

function BudgetsAndRecurringView({
  categoryStats,
  categories,
  setCategories,
  recurringRules,
  setRecurringRules,
  accounts,
  onRunRecurringNow,
  showToast,
}) {
  const [newRuleTitle, setNewRuleTitle] = useState('');
  const [newRuleAmount, setNewRuleAmount] = useState('');
  const [newRuleType, setNewRuleType] = useState('expense');
  const [newRuleFreq, setNewRuleFreq] = useState('monthly');
  const [newRuleAccount, setNewRuleAccount] = useState(accounts[0]?.id || '');
  const [newRuleCat, setNewRuleCat] = useState('cat_bills');

  const handleBudgetChange = (catId, newLimit) => {
    const val = Math.max(0, Number(newLimit) || 0);
    setCategories((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, budget_limit_monthly: val } : c))
    );
  };

  const handleAddRecurring = (e) => {
    e.preventDefault();
    const amt = Number(newRuleAmount);
    if (!newRuleTitle.trim() || amt <= 0) return;

    const rule = {
      id: `rec_${Date.now()}`,
      title: newRuleTitle.trim(),
      type: newRuleType,
      amount: amt,
      account_id: newRuleAccount,
      to_account_id:
        newRuleType === 'transfer'
          ? accounts.find((a) => a.id !== newRuleAccount)?.id || null
          : null,
      category_id: newRuleType === 'transfer' ? null : newRuleCat,
      note: 'รายการประจำ',
      frequency: newRuleFreq,
      interval_value: 1,
      next_run_at: new Date().toISOString().slice(0, 16),
      auto_post: true,
      is_active: true,
    };

    setRecurringRules((prev) => [rule, ...prev]);
    setNewRuleTitle('');
    setNewRuleAmount('');
    showToast('เพิ่มรายการประจำเรียบร้อยแล้ว');
  };

  const freqLabel = {
    daily: 'ทุกวัน',
    weekly: 'ทุกสัปดาห์',
    monthly: 'ทุกเดือน',
    yearly: 'ทุกปี',
  };

  return (
    <div className="space-y-5">
      {/* 1. Monthly Category Budgets Editor */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm">
        <h2 className="text-sm font-bold text-slate-800 mb-1">ตั้งงบประมาณรายเดือนตามหมวดหมู่</h2>
        <p className="text-xs text-slate-500 mb-4">
          ระบบจะเปลี่ยนแถบสถานะเป็นสีส้มเมื่อใช้ถึง 80% และสีแดงเมื่อเกินงบที่ตั้งไว้
        </p>

        <div className="space-y-3">
          {categoryStats.map((cat) => (
            <div
              key={cat.id}
              className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xl">{cat.emoji}</span>
                <div>
                  <p className="text-xs font-bold text-slate-800">{cat.name}</p>
                  <p className="text-[11px] text-slate-500">
                    ใช้ไปแล้ว {formatTHB(cat.spent)} ({cat.pct}%)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">งบ/เดือน:</span>
                <input
                  type="number"
                  step="100"
                  value={cat.limit || ''}
                  onChange={(e) => handleBudgetChange(cat.id, e.target.value)}
                  placeholder="ไม่จำกัด"
                  className="w-28 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-right"
                />
                <span className="text-xs text-slate-400">฿</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Recurring Rules Management */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">รายการประจำอัตโนมัติ (Recurring)</h2>
          <p className="text-xs text-slate-500">
            ตั้งค่าผ่อน ค่าเน็ต หรือรายการโอนออมประจำ เพื่อกดบันทึกในคลิกเดียวไม่ลืม
          </p>
        </div>

        {/* Add Recurring Form */}
        <form onSubmit={handleAddRecurring} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={newRuleTitle}
              onChange={(e) => setNewRuleTitle(e.target.value)}
              placeholder="ชื่อรายการ เช่น ค่าเน็ต, ผ่อนรถ..."
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <input
              type="number"
              value={newRuleAmount}
              onChange={(e) => setNewRuleAmount(e.target.value)}
              placeholder="จำนวนเงิน (บาท)"
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <select
              value={newRuleFreq}
              onChange={(e) => setNewRuleFreq(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              <option value="monthly">รอบ: ทุกเดือน</option>
              <option value="weekly">รอบ: ทุกสัปดาห์</option>
              <option value="daily">รอบ: ทุกวัน</option>
              <option value="yearly">รอบ: ทุกปี</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={newRuleType}
              onChange={(e) => setNewRuleType(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              <option value="expense">ประเภท: รายจ่าย</option>
              <option value="income">ประเภท: รายรับ</option>
              <option value="transfer">ประเภท: โอนย้ายบัญชี</option>
            </select>

            <select
              value={newRuleAccount}
              onChange={(e) => setNewRuleAccount(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  บัญชี: {a.name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="py-2 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
            >
              + เพิ่มรายการประจำ
            </button>
          </div>
        </form>

        {/* Active Recurring List */}
        <div className="space-y-2.5">
          {recurringRules.map((rule) => {
            const acc = accounts.find((a) => a.id === rule.account_id);
            return (
              <div
                key={rule.id}
                className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Repeat className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <p className="text-xs font-bold text-slate-800 truncate">{rule.title}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                      {freqLabel[rule.frequency]}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {formatTHB(rule.amount)} • {acc?.name || 'ไม่ระบุบัญชี'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRunRecurringNow(rule)}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-500 flex items-center gap-1"
                  >
                    <Play className="w-3 h-3" />
                    <span>จดรอบนี้</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setRecurringRules((prev) => prev.filter((r) => r.id !== rule.id))
                    }
                    className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 13. แท็บบัญชี & ตั้งค่า (Accounts & Evening Catch-up Settings)
// ============================================================================

function AccountsAndSettingsView({
  computedAccounts,
  setAccounts,
  settings,
  setSettings,
  onPayCreditCardBill,
  onOpenEveningModal,
  onResetDemoData,
  showToast,
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState('bank');
  const [bankCode, setBankCode] = useState('KBANK');
  const [last4, setLast4] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [creditLimit, setCreditLimit] = useState('50000');
  const [statementDay, setStatementDay] = useState('20');
  const [dueDay, setDueDay] = useState('5');

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const bankMeta = BANK_CODES.find((b) => b.code === bankCode);
    const isCC = type === 'credit_card';
    const newAcc = {
      id: `acc_${Date.now()}`,
      name: name.trim(),
      type,
      bank_code: bankCode,
      account_last4: last4.trim().slice(0, 4),
      opening_balance: isCC ? 0 : Number(openingBalance) || 0,
      current_balance: isCC ? Number(openingBalance) || 0 : Number(openingBalance) || 0,
      credit_limit: isCC ? Number(creditLimit) || 0 : null,
      statement_day: isCC ? Math.min(31, Math.max(1, Number(statementDay) || 20)) : null,
      due_day: isCC ? Math.min(31, Math.max(1, Number(dueDay) || 5)) : null,
      color: bankMeta?.color || '#0f172a',
    };
    setAccounts((prev) => [...prev, newAcc]);
    setName('');
    setLast4('');
    setOpeningBalance('');
    showToast(isCC ? 'เพิ่มบัตรเครดิตใหม่เรียบร้อยแล้ว' : 'เพิ่มบัญชีใหม่เรียบร้อยแล้ว');
  };

  return (
    <div className="space-y-5">
      {/* 1. Multi-Accounts & Credit Cards Management */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">จัดการบัญชี กระเป๋าเงิน และบัตรเครดิต</h2>
          <p className="text-xs text-slate-500">
            ระบุรหัสธนาคาร (เช่น KBANK, SCB) และรอบบิลบัตรเครดิต เพื่อให้ระบบคำนวณวงเงินและช่วยจับคู่สลิปอัตโนมัติ
          </p>
        </div>

        <div className="space-y-2.5">
          {computedAccounts.map((acc) => {
            const isCC = acc.type === 'credit_card';
            const debt = Number(acc.current_balance) || 0;
            const limit = Number(acc.credit_limit) || 0;
            const avail = Math.max(0, limit - debt);

            return (
              <div
                key={acc.id}
                className="p-3.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl text-white font-bold text-xs flex items-center justify-center shrink-0"
                    style={{ backgroundColor: acc.color }}
                  >
                    {acc.bank_code || 'ACC'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{acc.name}</p>
                    <p className="text-xs text-slate-400">
                      {isCC
                        ? `บัตรเครดิต • ตัดรอบวันที่ ${acc.statement_day || 20} • ครบกำหนดวันที่ ${acc.due_day || 5}`
                        : acc.type === 'savings'
                        ? 'บัญชีเงินเก็บ'
                        : acc.type === 'cash'
                        ? 'เงินสด'
                        : acc.type === 'ewallet'
                        ? 'E-Wallet'
                        : 'บัญชีธนาคาร'}{' '}
                      {acc.account_last4 ? `• เลขท้าย ${acc.account_last4}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  {isCC ? (
                    <div className="text-right">
                      <p className="text-xs font-extrabold text-rose-600">
                        ค้างชำระ {formatTHB(debt)}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-700">
                        วงเงินคงเหลือ {formatTHB(avail)} / {formatTHB(limit)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm font-extrabold text-slate-800">
                      {formatTHB(acc.current_balance)}
                    </p>
                  )}

                  {isCC && (
                    <button
                      type="button"
                      onClick={() => onPayCreditCardBill(acc)}
                      className="px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-bold hover:bg-indigo-500 shrink-0"
                    >
                      จ่ายบิล
                    </button>
                  )}

                  {computedAccounts.length > 1 && (
                    <button
                      onClick={() =>
                        setAccounts((prev) => prev.filter((a) => a.id !== acc.id))
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Account / Credit Card Form */}
        <form onSubmit={handleAddAccount} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
          <p className="text-xs font-bold text-slate-700">+ เพิ่มบัญชี / กระเป๋าเงิน / บัตรเครดิตใหม่</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ชื่อ เช่น บัญชีใช้จ่าย KTB หรือ บัตรเครดิต SCB"
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <select
              value={bankCode}
              onChange={(e) => setBankCode(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              {BANK_CODES.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              <option value="bank">ประเภท: บัญชีธนาคาร</option>
              <option value="credit_card">ประเภท: บัตรเครดิต (Credit Card)</option>
              <option value="savings">ประเภท: บัญชีเงินเก็บ</option>
              <option value="cash">ประเภท: เงินสด</option>
              <option value="ewallet">ประเภท: E-Wallet</option>
            </select>
            <input
              type="text"
              maxLength={4}
              value={last4}
              onChange={(e) => setLast4(e.target.value.replace(/\D/g, ''))}
              placeholder="เลขท้าย 4 ตัว (ถ้ามี)"
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <input
              type="number"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              placeholder={type === 'credit_card' ? 'ยอดหนี้ค้างเริ่มต้น (บาท)' : 'ยอดเงินตั้งต้น (บาท)'}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
          </div>

          {type === 'credit_card' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">วงเงินบัตรรวม (บาท)</label>
                <input
                  type="number"
                  step="1000"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">วันตัดรอบบิล (1-31)</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={statementDay}
                  onChange={(e) => setStatementDay(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">วันครบกำหนดชำระ (1-31)</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={dueDay}
                  onChange={(e) => setDueDay(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
          >
            {type === 'credit_card' ? 'บันทึกบัตรเครดิตใหม่' : 'บันทึกบัญชีใหม่'}
          </button>
        </form>
      </section>

      {/* 2. Evening Catch-up Reminder Settings */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">แจ้งเตือนสรุปยอดช่วงค่ำ (Evening Catch-up)</h2>
              <p className="text-xs text-slate-500">ช่วยเตือนทบทวนสลิปและเช็กยอดเงินก่อนนอน</p>
            </div>
          </div>

          <input
            type="time"
            value={settings.eveningReminderTime}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, eveningReminderTime: e.target.value }))
            }
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
          />
        </div>

        <button
          type="button"
          onClick={onOpenEveningModal}
          className="w-full py-2.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold transition"
        >
          เปิดหน้าต่างสรุปยอดช่วงค่ำตอนนี้
        </button>
      </section>

      {/* 3. Reset Demo Data */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold text-slate-700">รีเซ็ตข้อมูลตัวอย่างเริ่มต้น</h3>
          <p className="text-[11px] text-slate-400">ล้างข้อมูลที่แก้ไขและกลับไปใช้ข้อมูลจำลองชุดแรก</p>
        </div>
        <button
          type="button"
          onClick={onResetDemoData}
          className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold"
        >
          รีเซ็ตข้อมูล
        </button>
      </section>
    </div>
  );
}

// ============================================================================
// 14. หน้าต่างสรุปยอดช่วงค่ำ & เช็กรายการตกหล่น (Evening Catch-up Modal)
// ============================================================================

function EveningCatchUpModal({
  isOpen,
  onClose,
  transactions,
  computedAccounts,
  categories,
  reminderTime,
  onOpenSlipModal,
  onOpenQuickAdd,
}) {
  if (!isOpen) return null;

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const todayTxs = transactions.filter((t) => (t.occurred_at || '').startsWith(todayPrefix));
  const todayExpense = todayTxs
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const todayIncome = todayTxs
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/15 flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-amber-300" />
              <span>สรุปประจำวัน (ตั้งเตือน {reminderTime} น.)</span>
            </span>
            <button onClick={onClose} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20">
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-xl font-extrabold mt-3">วันนี้ใช้จ่ายไปทั้งหมด</h2>
          <p className="text-3xl font-extrabold text-amber-300 mt-1">{formatTHB(todayExpense)}</p>
          <p className="text-xs text-indigo-200 mt-1">
            บันทึกรวมวันนี้ {todayTxs.length} รายการ (รายรับ +{formatTHB(todayIncome)})
          </p>
        </div>

        <div className="p-5 space-y-4">
          {/* Account Balance Cross-check */}
          <div>
            <p className="text-xs font-bold text-slate-700 mb-2">
              เทียบยอดคงเหลือในแอปกับแอปธนาคารของคุณ:
            </p>
            <div className="space-y-1.5">
              {computedAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                >
                  <span className="font-semibold text-slate-700">{acc.name}</span>
                  <span className="font-extrabold text-slate-900">
                    {formatTHB(acc.current_balance)}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              * หากยอดในแอปธนาคารน้อยกว่ายอดด้านบน แสดงว่าอาจมีสลิปที่ยังไม่ได้บันทึกครับ
            </p>
          </div>

          {/* Catch-up Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={onOpenSlipModal}
              className="py-3 px-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-emerald-500"
            >
              <ScanLine className="w-4 h-4" />
              <span>อัปโหลดสลิปตกหล่น</span>
            </button>
            <button
              onClick={onOpenQuickAdd}
              className="py-3 px-3 rounded-2xl bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-200"
            >
              <Plus className="w-4 h-4" />
              <span>จดเพิ่มเอง</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
