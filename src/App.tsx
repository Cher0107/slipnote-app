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
  X,
  Delete,
  Check,
  CreditCard,
  Play,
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
    keywords: ['กาแฟ', 'อเมซอน', 'อาหาร', 'ข้าว', 'ชาบู', 'หมูกระทะ', 'lineman', 'grabfood', '7-eleven', 'เซเว่น', 'ฟู้ด', 'อีทเทอรี่'],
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
    keywords: ['shopee', 'lazada', 'uniqlo', 'วัตสัน', 'watson', 'โลตัส', 'บิ๊กซี', 'ของใช้', 'central'],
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

function safeEvaluateMath(expr) {
  if (!expr || typeof expr !== 'string') return 0;
  const cleaned = expr.replace(/[^0-9+\-.]/g, '');
  if (!cleaned) return 0;
  const tokens = cleaned.match(/[+-]?\d+(\.\d+)?/g);
  if (!tokens) return 0;
  const sum = tokens.reduce((acc, numStr) => acc + (parseFloat(numStr) || 0), 0);
  return Number.isFinite(sum) ? Math.round(sum * 100) / 100 : 0;
}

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

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 640, 920);

  ctx.fillStyle = s.headerColor;
  ctx.fillRect(0, 0, 640, 140);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(s.bank, 40, 68);
  ctx.font = '22px sans-serif';
  ctx.fillText('โอนเงินสำเร็จ (Transfer Successful)', 40, 108);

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
// 3. ระบบเรียก Gemini API อ่านสลิปโอนเงินธนาคารไทย
// ============================================================================

async function callGeminiSlipParser(base64Data, mimeType, categories, userApiKey = '') {
  const apiKey = (userApiKey || '').trim();
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const categoryListText = categories
    .map((c) => `${c.name} (${c.type === 'expense' ? 'รายจ่าย' : 'รายรับ'}) [คำสำคัญ: ${(c.keywords || []).join(', ')}]`)
    .join('\n');

  const systemPrompt = `คุณคือระบบ AI อ่านและแยกข้อมูลสลิปโอนเงินหรือชำระเงินของธนาคารในประเทศไทย
จงวิเคราะห์ภาพสลิปที่แนบมาและคืนค่าเป็น JSON ตาม Schema ที่กำหนดเท่านั้น

กติกาการวิเคราะห์:
1. ตรวจสอบว่าเป็นสลิปโอนเงิน/ชำระเงิน/เติมเงินจริงหรือไม่ หากไม่ใช่ให้ตั้ง is_valid_slip = false
2. bank_sender และ bank_receiver ให้แปลงเป็นรหัสธนาคารมาตรฐานถ้ามองเห็น เช่น KBANK, SCB, KTB, BBL, BAY, TTB, GSB, TRUEMONEY
3. type ให้วิเคราะห์จากบริบทของสลิป (การโอนจ่ายร้านค้าหรือบุคคลอื่นคือ "expense" แต่หากเป็นการโอนเข้าบัญชีชื่อเดียวกันหรือชำระเงินบัตรเครดิตให้ระบุ "transfer")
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

  const delays = [1000, 2000];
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
        if (response.status === 400 || response.status === 403) {
          throw new Error('MISSING_OR_INVALID_API_KEY');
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
      if (err.message === 'MISSING_OR_INVALID_API_KEY') throw err;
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
            geminiApiKey: '',
          };
    } catch {
      return {
        hideBalances: false,
        lastAccountId: 'acc_kbank',
        eveningReminderTime: '20:30',
        eveningReminderEnabled: true,
        geminiApiKey: '',
      };
    }
  });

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

  const [activeTab, setActiveTab] = useState('home');
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddPreset, setQuickAddPreset] = useState(null);
  const [editingTx, setEditingTx] = useState(null);
  const [slipModalOpen, setSlipModalOpen] = useState(false);
  const [eveningModalOpen, setEveningModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterAccount, setFilterAccount] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  // คำนวณยอดคงเหลือจริงของแต่ละบัญชี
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

  const totalCreditDebt = useMemo(
    () =>
      computedAccounts
        .filter((acc) => acc.type === 'credit_card')
        .reduce((sum, acc) => sum + (Number(acc.current_balance) || 0), 0),
    [computedAccounts]
  );

  const monthTransactions = useMemo(() => {
    return transactions
      .filter((tx) => (tx.occurred_at || '').startsWith(selectedMonth))
      .sort((a, b) => new Date(b.occurred_at) - new Date(a.occurred_at));
  }, [transactions, selectedMonth]);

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

  const shiftMonth = (delta) => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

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

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex justify-center font-sans selection:bg-emerald-100">
      <div className="w-full max-w-4xl bg-slate-50 min-h-screen shadow-xl flex flex-col relative pb-28">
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
              hasApiKey={Boolean(settings.geminiApiKey)}
              onOpenApiKeySettings={() => setActiveTab('settings')}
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

        {/* Bottom Navigation */}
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
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition relative ${
                activeTab === 'settings' ? 'text-emerald-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Settings className="w-5 h-5" />
              {!settings.geminiApiKey && (
                <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-1 right-6" />
              )}
              <span className="text-[11px] mt-1">บัญชี & ตั้งค่า</span>
            </button>
          </div>
        </nav>

        {/* Floating Quick Slip Scan Pill */}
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
            geminiApiKey={settings.geminiApiKey || ''}
            onGoToApiKeySettings={() => {
              setSlipModalOpen(false);
              setActiveTab('settings');
            }}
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
// 5. หน้าจอหลัก (Home Dashboard View)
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
  hasApiKey,
  onOpenApiKeySettings,
  onOpenSlipModal,
  onOpenQuickAdd,
  onPayCreditCardBill,
  onEditTx,
  onDeleteTx,
  onSeeAllTx,
  onSeeAllBudgets,
}) {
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
      {/* Banner เตือนให้ใส่ Gemini API Key ถ้ายังไม่ใส่ */}
      {!hasApiKey && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-900">
              <span className="font-bold">ยังไม่ได้ใส่ Gemini API Key:</span> วางคีย์ฟรีเพื่อเปิดใช้งานอ่านสลิปจริง
            </p>
          </div>
          <button
            onClick={onOpenApiKeySettings}
            className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-500 shrink-0"
          >
            ตั้งค่าคีย์
          </button>
        </div>
      )}

      {/* Hero Balance Card + Account Pills */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-5 shadow-lg space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-300 font-medium">ยอดสินทรัพย์สุทธิรวมทุกบัญชี</p>
            <div className="flex items-center gap-2.5 mt-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {formatTHB(totalNetWorth, hideBalances)}
              </h2>
              <button
                onClick={onToggleHideBalances}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition"
                aria-label="ซ่อนหรือแสดงตัวเลข"
              >
                {hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {totalCreditDebt > 0 && (
              <p className="text-[11px] text-rose-300 mt-1">
                (หักยอดหนี้บัตรเครดิตค้างชำระ {formatTHB(totalCreditDebt, hideBalances)} แล้ว)
              </p>
            )}
          </div>

          <div className="flex gap-1.5">
            <button
              onClick={onOpenSlipModal}
              className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95"
            >
              <ScanLine className="w-4 h-4" />
              <span>สแกนสลิป</span>
            </button>
          </div>
        </div>

        {/* Horizontal Scrollable Accounts */}
        <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
          {computedAccounts.map((acc) => {
            const isCC = acc.type === 'credit_card';
            const debt = Number(acc.current_balance) || 0;
            const limit = Number(acc.credit_limit) || 0;
            const avail = Math.max(0, limit - debt);

            return (
              <div
                key={acc.id}
                className="min-w-[165px] shrink-0 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 p-3 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-md text-white"
                    style={{ backgroundColor: acc.color }}
                  >
                    {acc.bank_code || 'ACC'}
                  </span>
                  <span className="text-[10px] text-slate-300">
                    {isCC ? 'บัตรเครดิต' : acc.account_last4 ? `••${acc.account_last4}` : ''}
                  </span>
                </div>

                <div className="mt-2">
                  <p className="text-xs text-slate-200 truncate font-medium">{acc.name}</p>
                  {isCC ? (
                    <>
                      <p className="text-sm font-extrabold text-rose-300 mt-0.5">
                        ค้าง {formatTHB(debt, hideBalances)}
                      </p>
                      <p className="text-[10px] text-emerald-300">
                        เหลือ {formatTHB(avail, hideBalances)}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm font-extrabold text-white mt-0.5">
                      {formatTHB(acc.current_balance, hideBalances)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Monthly Cashflow Summary */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
          <div className="rounded-2xl bg-white/5 p-2.5">
            <div className="flex items-center gap-1 text-[11px] text-emerald-300">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>รายรับเดือนนี้</span>
            </div>
            <p className="text-sm font-extrabold text-white mt-0.5">
              {formatTHB(monthlySummary.income, hideBalances)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/5 p-2.5">
            <div className="flex items-center gap-1 text-[11px] text-rose-300">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>รายจ่ายเดือนนี้</span>
            </div>
            <p className="text-sm font-extrabold text-white mt-0.5">
              {formatTHB(monthlySummary.expense, hideBalances)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/5 p-2.5">
            <div className="flex items-center gap-1 text-[11px] text-sky-300">
              <Wallet className="w-3.5 h-3.5" />
              <span>คงเหลือสุทธิ</span>
            </div>
            <p
              className={`text-sm font-extrabold mt-0.5 ${
                monthlySummary.net >= 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {monthlySummary.net >= 0 ? '+' : ''}
              {formatTHB(monthlySummary.net, hideBalances)}
            </p>
          </div>
        </div>
      </section>

      {/* Credit Card Summary & Bill Pay Widget */}
      {creditCards.length > 0 && (
        <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-teal-700" />
              <h3 className="text-sm font-bold text-slate-800">บัตรเครดิต & วันครบกำหนดชำระ</h3>
            </div>
          </div>

          <div className="space-y-3">
            {creditCards.map((cc) => {
              const debt = Number(cc.current_balance) || 0;
              const limit = Number(cc.credit_limit) || 50000;
              const avail = Math.max(0, limit - debt);
              const usedPct = Math.min(100, Math.round((debt / limit) * 100));
              const daysLeft = getDaysUntilDue(cc.due_day);

              return (
                <div
                  key={cc.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-800">{cc.name}</p>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            daysLeft <= 5
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {daysLeft === 0 ? 'ครบกำหนดวันนี้!' : `จ่ายบิลในอีก ${daysLeft} วัน`}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        ตัดรอบทุกวันที่ {cc.statement_day || 20} • ครบกำหนดวันที่ {cc.due_day || 5}
                      </p>
                    </div>

                    <button
                      onClick={() => onPayCreditCardBill(cc)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shrink-0"
                    >
                      จ่ายบิลบัตร
                    </button>
                  </div>

                  {/* Credit Limit Progress Bar */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-bold text-rose-600">
                        ยอดค้างชำระ: {formatTHB(debt, hideBalances)}
                      </span>
                      <span className="font-semibold text-emerald-700">
                        วงเงินคงเหลือ: {formatTHB(avail, hideBalances)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          usedPct >= 80 ? 'bg-rose-500' : 'bg-teal-600'
                        }`}
                        style={{ width: `${usedPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Budget Progress & Expense Donut Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Budgets */}
        <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">สถานะงบประมาณรายหมวด</h3>
            <button
              onClick={onSeeAllBudgets}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              ตั้งงบทั้งหมด
            </button>
          </div>

          <div className="space-y-3">
            {categoryStats.slice(0, 4).map((cat) => {
              const isOver = cat.limit > 0 && cat.pct >= 100;
              const isWarn = cat.limit > 0 && cat.pct >= 80 && cat.pct < 100;
              return (
                <div key={cat.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                      <span>{cat.emoji}</span>
                      <span>{cat.name}</span>
                    </span>
                    <span
                      className={`font-bold ${
                        isOver ? 'text-rose-600' : isWarn ? 'text-amber-600' : 'text-slate-600'
                      }`}
                    >
                      {formatTHB(cat.spent, hideBalances)}
                      {cat.limit > 0 ? ` / ${formatTHB(cat.limit, hideBalances)}` : ''}
                    </span>
                  </div>
                  {cat.limit > 0 && (
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isOver ? 'bg-rose-500' : isWarn ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, cat.pct)}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Expense Breakdown Donut */}
        <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold text-slate-800">สัดส่วนรายจ่ายเดือนนี้</h3>
            <button
              onClick={onSeeAllTx}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              ดูกราฟเต็ม
            </button>
          </div>

          {chartData.length > 0 ? (
            <div className="flex items-center gap-2">
              <div className="w-36 h-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={34}
                      outerRadius={58}
                      paddingAngle={3}
                    >
                      {chartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => formatTHB(val)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5 min-w-0">
                {chartData.slice(0, 4).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-slate-600">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-800 shrink-0">
                      {formatTHB(item.value, hideBalances)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              ยังไม่มีรายการรายจ่ายในเดือนนี้
            </div>
          )}
        </section>
      </div>

      {/* Recent Transactions Grouped by Date */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">รายการล่าสุด</h3>
          <button
            onClick={onSeeAllTx}
            className="text-xs font-semibold text-emerald-600 hover:underline"
          >
            ดูทั้งหมด ({monthTransactions.length})
          </button>
        </div>

        {groupedRecent.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-xs text-slate-400">ยังไม่มีรายการในเดือนนี้</p>
            <button
              onClick={onOpenQuickAdd}
              className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold"
            >
              + จดรายการแรกเลย
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedRecent.map(([dateKey, items]) => (
              <div key={dateKey} className="space-y-2">
                <p className="text-[11px] font-bold text-slate-400 px-1">
                  {formatThaiDateShort(dateKey)}
                </p>
                <div className="space-y-2">
                  {items.map((tx) => (
                    <TransactionRowItem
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

// คอมโพเนนต์แถวแสดงรายการธุรกรรม 1 รายการ
function TransactionRowItem({ tx, categories, accounts, hideBalances, onEdit, onDelete }) {
  const cat = categories.find((c) => c.id === tx.category_id);
  const accFrom = accounts.find((a) => a.id === tx.account_id);
  const accTo = accounts.find((a) => a.id === tx.to_account_id);

  const isTransfer = tx.type === 'transfer';
  const isIncome = tx.type === 'income';

  return (
    <div className="p-3 rounded-2xl bg-slate-50/80 hover:bg-slate-100/80 border border-slate-100 flex items-center justify-between gap-2.5 transition">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0"
          style={{
            backgroundColor: isTransfer ? '#e0e7ff' : `${cat?.color || '#64748b'}20`,
          }}
        >
          {isTransfer ? '🔄' : cat?.emoji || '💸'}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-xs font-bold text-slate-800 truncate">
              {tx.recipient_name || (isTransfer ? 'โอนย้ายระหว่างบัญชี' : cat?.name || 'รายการทั่วไป')}
            </p>
            {tx.source === 'slip' && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 shrink-0">
                สลิป AI
              </span>
            )}
            {tx.source === 'recurring' && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 shrink-0">
                ประจำ
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-500 truncate mt-0.5">
            {isTransfer
              ? `${accFrom?.name || 'ต้นทาง'} → ${accTo?.name || 'ปลายทาง'}`
              : `${cat?.name || 'ไม่ระบุหมวด'} • ${accFrom?.name || ''}`}
            {tx.note ? ` (${tx.note})` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p
            className={`text-xs font-extrabold ${
              isTransfer ? 'text-indigo-600' : isIncome ? 'text-emerald-600' : 'text-slate-900'
            }`}
          >
            {isTransfer ? '' : isIncome ? '+' : '-'}
            {formatTHB(tx.amount, hideBalances)}
          </p>
          <p className="text-[10px] text-slate-400">{formatTimeHM(tx.occurred_at)}</p>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white"
            aria-label="แก้ไข"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white"
            aria-label="ลบ"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. แท็บรายการทั้งหมด & กราฟ (Analytics & Transactions List View)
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
        const hay = `${tx.recipient_name || ''} ${tx.note || ''} ${tx.slip_ref_id || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [monthTransactions, filterCategory, filterAccount, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Bar Chart Summary */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800">วิเคราะห์รายจ่ายตามหมวดหมู่</h2>
            <p className="text-xs text-slate-500">
              รายรับรวม {formatTHB(monthlySummary.income)} • รายจ่ายรวม {formatTHB(monthlySummary.expense)}
            </p>
          </div>
          <button
            onClick={onExportCSV}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>

        {chartData.length > 0 ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(val) => formatTHB(val)} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-8">ไม่มีข้อมูลรายจ่ายในเดือนนี้</p>
        )}
      </section>

      {/* Filter & Full List */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาร้านค้า โน้ต เลขสลิป..."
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
            <option value="ALL">ทุกบัญชี / บัตรเครดิต</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          {filteredTransactions.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-8">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
          ) : (
            filteredTransactions.map((tx) => (
              <TransactionRowItem
                key={tx.id}
                tx={tx}
                categories={categories}
                accounts={accounts}
                hideBalances={false}
                onEdit={() => onEditTx(tx)}
                onDelete={() => onDeleteTx(tx.id)}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 7. โมดอลบันทึกด่วน 1 แตะ (Quick Add Bottom Sheet with Calculator)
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
  const initialSource = editingTx || preset || {};
  const [type, setType] = useState(initialSource.type || 'expense');
  const [amountExpr, setAmountExpr] = useState(
    initialSource.amount !== undefined ? String(initialSource.amount) : ''
  );
  const [accountId, setAccountId] = useState(
    initialSource.account_id || defaultAccountId || accounts[0]?.id || ''
  );
  const [toAccountId, setToAccountId] = useState(
    initialSource.to_account_id || accounts.find((a) => a.id !== accountId)?.id || ''
  );
  const [categoryId, setCategoryId] = useState(
    initialSource.category_id ||
      categories.find((c) => c.type === (initialSource.type || 'expense'))?.id ||
      ''
  );
  const [recipientName, setRecipientName] = useState(initialSource.recipient_name || '');
  const [note, setNote] = useState(initialSource.note || '');
  const [occurredAt, setOccurredAt] = useState(
    toLocalDateTimeInput(initialSource.occurred_at || new Date().toISOString())
  );
  const [installmentMonths, setInstallmentMonths] = useState(1);

  if (!isOpen) return null;

  const selectedAccount = accounts.find((a) => a.id === accountId);
  const isCreditCardSelected = selectedAccount?.type === 'credit_card' && type === 'expense';

  const filteredCategories = categories.filter((c) => c.type === type);
  const evaluatedAmount = safeEvaluateMath(amountExpr);

  const handleTypeSwitch = (newType) => {
    setType(newType);
    if (newType !== 'transfer') {
      const firstCat = categories.find((c) => c.type === newType);
      if (firstCat) setCategoryId(firstCat.id);
    }
  };

  const appendKey = (key) => {
    if (key === 'C') {
      setAmountExpr('');
      return;
    }
    if (key === 'BACK') {
      setAmountExpr((prev) => prev.slice(0, -1));
      return;
    }
    if (key === '=') {
      const res = safeEvaluateMath(amountExpr);
      setAmountExpr(res > 0 ? String(res) : '');
      return;
    }
    setAmountExpr((prev) => prev + key);
  };

  const addQuickChip = (val) => {
    const current = safeEvaluateMath(amountExpr);
    setAmountExpr(String(current + val));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (evaluatedAmount <= 0) return;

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
      occurred_at: occurredAt ? `${occurredAt}:00+07:00` : new Date().toISOString(),
      installmentMonths: isCreditCardSelected ? installmentMonths : 1,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-end sm:items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[94vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4">
          {/* Top Bar & Segmented Type Control */}
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-3 bg-slate-100 p-1 rounded-2xl flex-1">
              {[
                { id: 'expense', label: 'รายจ่าย', activeClass: 'bg-rose-600 text-white' },
                { id: 'income', label: 'รายรับ', activeClass: 'bg-emerald-600 text-white' },
                { id: 'transfer', label: 'โอนย้าย', activeClass: 'bg-indigo-600 text-white' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTypeSwitch(tab.id)}
                  className={`py-2 rounded-xl text-xs font-bold transition ${
                    type === tab.id ? tab.activeClass : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Large Amount Display + Quick Add Chips */}
          <div className="rounded-2xl bg-slate-900 text-white p-4 text-right space-y-2">
            <p className="text-[11px] text-slate-400">
              {amountExpr && /[+-]/.test(amountExpr.slice(1))
                ? `นิพจน์: ${amountExpr}`
                : 'จำนวนเงิน (บาท)'}
            </p>
            <div className="text-3xl font-extrabold tracking-tight text-emerald-400 overflow-x-auto">
              {amountExpr || '0'}
              {amountExpr && /[+-]/.test(amountExpr.slice(1)) && (
                <span className="text-base text-white ml-2">(= {evaluatedAmount})</span>
              )}
            </div>
            <div className="flex justify-end gap-1.5 pt-1">
              {[20, 50, 100, 500].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => addQuickChip(chip)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200"
                >
                  +{chip}
                </button>
              ))}
            </div>
          </div>

          {/* Account Pills */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-500">
              {type === 'transfer' ? 'จากบัญชีต้นทาง' : 'บัญชี / บัตรเครดิตที่ใช้'}
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setAccountId(acc.id)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold shrink-0 transition ${
                    accountId === acc.id
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {acc.name}
                </button>
              ))}
            </div>

            {type === 'transfer' && (
              <div className="pt-1">
                <label className="text-[11px] font-bold text-slate-500 block mb-1.5">
                  ไปยังบัญชีปลายทาง (หรือจ่ายบิลบัตรเครดิต)
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {accounts
                    .filter((a) => a.id !== accountId)
                    .map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => setToAccountId(acc.id)}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold shrink-0 transition ${
                          toAccountId === acc.id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        {acc.name}
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Credit Card 0% Installment Options */}
            {isCreditCardSelected && (
              <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 space-y-1.5">
                <p className="text-[11px] font-bold text-teal-800">
                  ตัวเลือกการรูดบัตรเครดิต (สร้างรายการผ่อนรายเดือนอัตโนมัติ):
                </p>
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
                      className={`py-1.5 rounded-xl text-[11px] font-bold transition ${
                        installmentMonths === opt.m
                          ? 'bg-teal-700 text-white'
                          : 'bg-white text-teal-800 border border-teal-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4x2 Category Grid */}
          {type !== 'transfer' && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500">หมวดหมู่</label>
              <div className="grid grid-cols-4 gap-2">
                {filteredCategories.slice(0, 8).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`p-2 rounded-2xl border flex flex-col items-center justify-center gap-1 transition ${
                      categoryId === cat.id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-xs'
                        : 'border-slate-100 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-lg">{cat.emoji}</span>
                    <span className="text-[10px] font-bold truncate w-full text-center">
                      {cat.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Note & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="ร้านค้า / ผู้รับ (ไม่บังคับ)"
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="datetime-local"
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="บันทึกช่วยจำสั้น ๆ..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />

          {/* Compact Custom Numeric Keypad */}
          <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-2 rounded-2xl">
            {['7', '8', '9', '+', '4', '5', '6', '-', '1', '2', '3', 'BACK', 'C', '0', '.', '='].map(
              (k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => appendKey(k)}
                  className={`py-2.5 rounded-xl font-bold text-sm flex items-center justify-center transition active:scale-95 ${
                    k === '='
                      ? 'bg-emerald-600 text-white'
                      : k === 'C'
                      ? 'bg-rose-100 text-rose-700'
                      : ['+', '-'].includes(k)
                      ? 'bg-slate-200 text-slate-800'
                      : 'bg-white text-slate-800 shadow-2xs'
                  }`}
                >
                  {k === 'BACK' ? <Delete className="w-4 h-4" /> : k}
                </button>
              )
            )}
          </div>

          <button
            type="submit"
            disabled={evaluatedAmount <= 0}
            className="w-full py-3.5 rounded-2xl bg-emerald-600 disabled:bg-slate-300 text-white font-extrabold text-sm shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 transition"
          >
            บันทึก {evaluatedAmount > 0 ? formatTHB(evaluatedAmount) : ''}
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 8. หน้าจอพรีวิวและยืนยันสลิป AI (Slip Preview & Confirmation Screen)
// ============================================================================

function SlipScannerModal({
  isOpen,
  onClose,
  accounts,
  categories,
  existingTransactions,
  geminiApiKey,
  onGoToApiKeySettings,
  onSaveBatch,
}) {
  const [queue, setQueue] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sampleCounter, setSampleCounter] = useState(0);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const existingRefSet = new Set(
    existingTransactions.map((t) => t.slip_ref_id).filter(Boolean)
  );

  const processImageSource = async (fileOrDataUrl, fileName = 'slip.jpg') => {
    const itemId = `slip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const placeholder = {
      id: itemId,
      fileName,
      status: 'parsing',
      imageUrl: typeof fileOrDataUrl === 'string' ? fileOrDataUrl : '',
      errorMsg: '',
      isDuplicate: false,
      form: null,
    };

    setQueue((prev) => {
      const next = [...prev, placeholder];
      setActiveIndex(next.length - 1);
      return next;
    });

    try {
      const resized = await resizeImageFile(fileOrDataUrl, 1024);
      setQueue((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, imageUrl: resized.dataUrl } : item))
      );

      if (!geminiApiKey) {
        throw new Error('NO_API_KEY');
      }

      const aiResult = await callGeminiSlipParser(
        resized.base64,
        resized.mimeType,
        categories,
        geminiApiKey
      );

      if (!aiResult.is_valid_slip) {
        setQueue((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  status: 'invalid',
                  errorMsg: 'ภาพนี้ไม่ใช่สลิปโอนเงินหรือชำระเงินของธนาคาร',
                }
              : item
          )
        );
        return;
      }

      const matchedAccount =
        accounts.find((a) => a.bank_code === aiResult.bank_sender) || accounts[0];
      const matchedCat =
        categories.find(
          (c) => c.type === aiResult.type && c.name === aiResult.suggested_category
        ) ||
        categories.find((c) => c.type === (aiResult.type === 'income' ? 'income' : 'expense'));

      const isDup = Boolean(
        aiResult.slip_ref_id && existingRefSet.has(aiResult.slip_ref_id.trim())
      );

      setQueue((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                status: 'ready',
                isDuplicate: isDup,
                form: {
                  type: aiResult.type || 'expense',
                  amount: String(aiResult.amount || 0),
                  fee: Number(aiResult.fee) || 0,
                  account_id: matchedAccount?.id || accounts[0]?.id || '',
                  to_account_id: accounts.find((a) => a.id !== matchedAccount?.id)?.id || '',
                  category_id: matchedCat?.id || '',
                  recipient_name: aiResult.receiver_name || '',
                  note: aiResult.memo || '',
                  slip_ref_id: aiResult.slip_ref_id || null,
                  occurred_at: toLocalDateTimeInput(aiResult.occurred_at),
                  confidence: aiResult.confidence || 0.9,
                },
              }
            : item
        )
      );
    } catch (err) {
      const msg =
        err.message === 'NO_API_KEY'
          ? 'ยังไม่ได้ตั้งค่า Gemini API Key (กดปุ่มตั้งค่าด้านล่างเพื่อใส่คีย์ฟรี)'
          : err.message === 'MISSING_OR_INVALID_API_KEY'
          ? 'Gemini API Key ไม่ถูกต้อง กรุณาตรวจสอบคีย์ที่ขึ้นต้นด้วย AIzaSy...'
          : 'ไม่สามารถอ่านข้อมูลจากภาพนี้ได้ กรุณาลองใหม่หรือกรอกเอง';

      setQueue((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                status: 'error',
                errorMsg: msg,
                isNoKey: err.message === 'NO_API_KEY' || err.message === 'MISSING_OR_INVALID_API_KEY',
              }
            : item
        )
      );
    }
  };

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((f) => processImageSource(f, f.name));
    e.target.value = '';
  };

  const handleUseSampleSlip = () => {
    const url = generateSampleSlipDataUrl(sampleCounter);
    setSampleCounter((c) => c + 1);
    processImageSource(url, `sample_slip_${sampleCounter + 1}.jpg`);
  };

  const activeItem = queue[activeIndex];

  const updateActiveForm = (patch) => {
    if (!activeItem?.form) return;
    setQueue((prev) =>
      prev.map((item, idx) =>
        idx === activeIndex ? { ...item, form: { ...item.form, ...patch } } : item
      )
    );
  };

  const removeQueueItem = (idxToRemove) => {
    setQueue((prev) => {
      const next = prev.filter((_, i) => i !== idxToRemove);
      setActiveIndex((cur) => Math.max(0, Math.min(cur, next.length - 1)));
      return next;
    });
  };

  const readyItems = queue.filter((q) => q.status === 'ready' && q.form && !q.isDuplicate);

  const handleConfirmAll = () => {
    const payloads = readyItems.map((item) => ({
      type: item.form.type,
      amount: Number(item.form.amount) || 0,
      fee: Number(item.form.fee) || 0,
      account_id: item.form.account_id,
      to_account_id: item.form.type === 'transfer' ? item.form.to_account_id : null,
      category_id: item.form.type === 'transfer' ? null : item.form.category_id,
      source: 'slip',
      slip_ref_id: item.form.slip_ref_id || null,
      recipient_name: item.form.recipient_name || null,
      note: item.form.note || null,
      occurred_at: item.form.occurred_at
        ? `${item.form.occurred_at}:00+07:00`
        : new Date().toISOString(),
    }));
    onSaveBatch(payloads);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-end sm:items-center justify-center">
      <div className="w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">AI อ่านสลิปธนาคารไทยอัตโนมัติ</h2>
              <p className="text-[11px] text-slate-500">
                อัปโหลดทีละรูปหรือหลายรูปพร้อมกัน ระบบแกะยอด วันที่ และทายหมวดหมู่ให้ทันที
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Upload Bar */}
        <div className="px-4 pt-3 flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 py-2.5 px-3 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/60 hover:bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>เลือกรูปสลิป (เลือกได้หลายรูป)</span>
          </button>
          <button
            type="button"
            onClick={handleUseSampleSlip}
            className="py-2.5 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
          >
            ลองสลิปตัวอย่าง
          </button>
        </div>

        {/* Batch Tabs */}
        {queue.length > 0 && (
          <div className="px-4 pt-2.5 flex gap-2 overflow-x-auto">
            {queue.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 border ${
                  activeIndex === idx
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <span>สลิป #{idx + 1}</span>
                {item.status === 'parsing' && <span className="text-amber-400">•••</span>}
                {item.status === 'ready' && !item.isDuplicate && (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                )}
                {(item.status === 'error' || item.status === 'invalid' || item.isDuplicate) && (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Preview Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {!activeItem ? (
            <div className="py-12 text-center space-y-2">
              <ScanLine className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-600">ยังไม่ได้เลือกรูปสลิป</p>
              <p className="text-[11px] text-slate-400">
                กดปุ่ม "เลือกรูปสลิป" ด้านบนเพื่ออัปโหลดสลิป K PLUS, SCB, Krungthai, BBL หรืออื่น ๆ
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {/* Left: Slip Image */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 flex flex-col items-center gap-2">
                {activeItem.imageUrl && (
                  <img
                    src={activeItem.imageUrl}
                    alt="Slip Preview"
                    className="max-h-72 rounded-xl object-contain shadow-xs"
                  />
                )}
                <button
                  type="button"
                  onClick={() => removeQueueItem(activeIndex)}
                  className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1 pt-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ข้าม / ลบสลิปนี้ออกจากคิว</span>
                </button>
              </div>

              {/* Right: Extracted Form */}
              <div className="space-y-3">
                {activeItem.status === 'parsing' && (
                  <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                    <Sparkles className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
                    <p className="text-xs font-bold text-emerald-900">AI กำลังอ่านข้อมูลสลิป...</p>
                  </div>
                )}

                {(activeItem.status === 'error' || activeItem.status === 'invalid') && (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5">
                    <p className="text-xs font-bold text-rose-700">เกิดข้อผิดพลาดในการอ่านสลิป</p>
                    <p className="text-xs text-rose-600">{activeItem.errorMsg}</p>
                    {activeItem.isNoKey && (
                      <button
                        type="button"
                        onClick={onGoToApiKeySettings}
                        className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-500"
                      >
                        ไปหน้าตั้งค่าเพื่อวาง Gemini API Key
                      </button>
                    )}
                  </div>
                )}

                {activeItem.status === 'ready' && activeItem.form && (
                  <div className="space-y-3">
                    {activeItem.isDuplicate && (
                      <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div className="text-xs text-rose-700">
                          <p className="font-bold">พบสลิปซ้ำในระบบ!</p>
                          <p className="text-[11px]">
                            รหัสอ้างอิง {activeItem.form.slip_ref_id} เคยบันทึกไปแล้ว ระบบจะข้ามรายการนี้ให้อัตโนมัติ
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Type Switch */}
                    <div className="grid grid-cols-3 bg-slate-100 p-1 rounded-xl">
                      {[
                        { id: 'expense', label: 'รายจ่าย' },
                        { id: 'income', label: 'รายรับ' },
                        { id: 'transfer', label: 'โอนย้าย' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => updateActiveForm({ type: t.id })}
                          className={`py-1.5 rounded-lg text-xs font-bold ${
                            activeItem.form.type === t.id
                              ? 'bg-white text-slate-900 shadow-2xs'
                              : 'text-slate-500'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {/* Amount */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-500">จำนวนเงิน (บาท)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={activeItem.form.amount}
                        onChange={(e) => updateActiveForm({ amount: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-lg font-extrabold text-emerald-700"
                      />
                    </div>

                    {/* Account & Category */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500">บัญชีต้นทาง</label>
                        <select
                          value={activeItem.form.account_id}
                          onChange={(e) => updateActiveForm({ account_id: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                        >
                          {accounts.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {activeItem.form.type === 'transfer' ? (
                        <div>
                          <label className="text-[11px] font-bold text-slate-500">บัญชีปลายทาง</label>
                          <select
                            value={activeItem.form.to_account_id}
                            onChange={(e) => updateActiveForm({ to_account_id: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                          >
                            {accounts
                              .filter((a) => a.id !== activeItem.form.account_id)
                              .map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.name}
                                </option>
                              ))}
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label className="text-[11px] font-bold text-slate-500">
                            หมวดหมู่ (AI แนะนำ)
                          </label>
                          <select
                            value={activeItem.form.category_id}
                            onChange={(e) => updateActiveForm({ category_id: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50/40 text-xs font-bold"
                          >
                            {categories
                              .filter((c) => c.type === activeItem.form.type)
                              .map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.emoji} {c.name}
                                </option>
                              ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Recipient & Date */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500">ผู้รับ / ร้านค้า</label>
                        <input
                          type="text"
                          value={activeItem.form.recipient_name}
                          onChange={(e) => updateActiveForm({ recipient_name: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500">วัน-เวลาที่โอน</label>
                        <input
                          type="datetime-local"
                          value={activeItem.form.occurred_at}
                          onChange={(e) => updateActiveForm({ occurred_at: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                    </div>

                    {/* Memo & Ref ID */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-500">บันทึกช่วยจำ (Memo)</label>
                      <input
                        type="text"
                        value={activeItem.form.note}
                        onChange={(e) => updateActiveForm({ note: e.target.value })}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    {activeItem.form.slip_ref_id && (
                      <p className="text-[10px] text-slate-400">
                        รหัสอ้างอิงสลิป: {activeItem.form.slip_ref_id}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold"
          >
            ปิดหน้าต่าง
          </button>

          <button
            type="button"
            disabled={readyItems.length === 0}
            onClick={handleConfirmAll}
            className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm hover:bg-emerald-500 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              ยืนยันและบันทึก {readyItems.length > 0 ? `(${readyItems.length} รายการ)` : ''}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. แท็บงบประมาณ & รายการประจำ (Budgets & Recurring View)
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

  const handleBudgetChange = (catId, val) => {
    const num = Number(val);
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId ? { ...c, budget_limit_monthly: num > 0 ? num : null } : c
      )
    );
  };

  const handleAddRecurring = (e) => {
    e.preventDefault();
    if (!newRuleTitle.trim() || !Number(newRuleAmount)) return;
    const rule = {
      id: `rec_${Date.now()}`,
      title: newRuleTitle.trim(),
      type: newRuleType,
      amount: Number(newRuleAmount),
      account_id: newRuleAccount,
      to_account_id:
        newRuleType === 'transfer' ? accounts.find((a) => a.id !== newRuleAccount)?.id : null,
      category_id: newRuleType === 'transfer' ? null : newRuleCat,
      note: 'รายการประจำที่สร้างเอง',
      frequency: newRuleFreq,
      interval_value: 1,
      next_run_at: toLocalDateTimeInput(new Date().toISOString()),
      auto_post: false,
      is_active: true,
    };
    setRecurringRules((prev) => [rule, ...prev]);
    setNewRuleTitle('');
    setNewRuleAmount('');
    showToast(`เพิ่มรายการประจำ "${rule.title}" แล้ว`);
  };

  const freqLabel = {
    daily: 'ทุกวัน',
    weekly: 'ทุกสัปดาห์',
    monthly: 'ทุกเดือน',
    yearly: 'ทุกปี',
  };

  return (
    <div className="space-y-5">
      {/* 1. Monthly Category Budgets */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800">ตั้งงบประมาณรายจ่ายต่อเดือน (บาท)</h2>
          <p className="text-xs text-slate-500">ระบบจะเตือนสีส้มเมื่อใช้ถึง 80% และสีแดงเมื่อเกินงบ</p>
        </div>

        <div className="space-y-3">
          {categoryStats.map((cat) => (
            <div
              key={cat.id}
              className="p-3 rounded-2xl border border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xl">{cat.emoji}</span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{cat.name}</p>
                  <p className="text-[11px] text-slate-500">
                    ใช้ไปแล้ว {formatTHB(cat.spent)} ({cat.pct}%)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="number"
                  step="100"
                  value={cat.limit || ''}
                  onChange={(e) => handleBudgetChange(cat.id, e.target.value)}
                  placeholder="ไม่จำกัด"
                  className="w-24 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-right text-xs font-bold"
                />
                <span className="text-xs text-slate-400">฿</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Recurring Rules */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">รายการประจำ / รายการเกิดซ้ำอัตโนมัติ</h2>
          <p className="text-xs text-slate-500">เช่น ค่าเช่าห้อง ค่าเน็ต ค่าผ่อนบัตร หรือโอนออมเงินทุกเดือน</p>
        </div>

        <form onSubmit={handleAddRecurring} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
          <p className="text-xs font-bold text-slate-700">+ เพิ่มรายการประจำใหม่</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={newRuleTitle}
              onChange={(e) => setNewRuleTitle(e.target.value)}
              placeholder="ชื่อรายการ เช่น ค่าเน็ตบ้าน, เก็บออม"
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <input
              type="number"
              value={newRuleAmount}
              onChange={(e) => setNewRuleAmount(e.target.value)}
              placeholder="จำนวนเงิน (บาท)"
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select
              value={newRuleType}
              onChange={(e) => setNewRuleType(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              <option value="expense">รายจ่าย</option>
              <option value="income">รายรับ</option>
              <option value="transfer">โอนออม/ย้ายบัญชี</option>
            </select>

            <select
              value={newRuleFreq}
              onChange={(e) => setNewRuleFreq(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              <option value="monthly">ทุกเดือน</option>
              <option value="weekly">ทุกสัปดาห์</option>
              <option value="daily">ทุกวัน</option>
              <option value="yearly">ทุกปี</option>
            </select>

            <select
              value={newRuleAccount}
              onChange={(e) => setNewRuleAccount(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>

            {newRuleType !== 'transfer' && (
              <select
                value={newRuleCat}
                onChange={(e) => setNewRuleCat(e.target.value)}
                className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
              >
                {categories
                  .filter((c) => c.type === newRuleType)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
              </select>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition"
          >
            เพิ่มรายการประจำ
          </button>
        </form>

        <div className="space-y-2">
          {recurringRules.map((rule) => (
            <div
              key={rule.id}
              className="p-3 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Repeat className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <p className="text-xs font-bold text-slate-800 truncate">{rule.title}</p>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold shrink-0">
                    {freqLabel[rule.frequency] || rule.frequency}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  ยอด {formatTHB(rule.amount)} • {rule.note}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onRunRecurringNow(rule)}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold flex items-center gap-1"
                  title="บันทึกรายการนี้ลงบัญชีทันที"
                >
                  <Play className="w-3 h-3" />
                  <span>ลงบัญชีเลย</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRecurringRules((prev) => prev.filter((r) => r.id !== rule.id))
                  }
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 10. แท็บจัดการบัญชี ตั้งค่า Gemini API Key & แจ้งเตือนช่วงค่ำ (Accounts & Settings)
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
    const bankObj = BANK_CODES.find((b) => b.code === bankCode);
    const bal = Number(openingBalance) || 0;
    const newAcc = {
      id: `acc_${Date.now()}`,
      name: name.trim(),
      type,
      bank_code: bankCode,
      account_last4: last4.trim(),
      opening_balance: bal,
      current_balance: bal,
      ...(type === 'credit_card'
        ? {
            credit_limit: Math.max(1000, Number(creditLimit) || 50000),
            statement_day: Math.min(31, Math.max(1, Number(statementDay) || 20)),
            due_day: Math.min(31, Math.max(1, Number(dueDay) || 5)),
          }
        : {}),
      color: bankObj?.color || '#10b981',
    };
    setAccounts((prev) => [...prev, newAcc]);
    setName('');
    setLast4('');
    setOpeningBalance('');
    showToast(
      type === 'credit_card'
        ? `เพิ่มบัตรเครดิต "${newAcc.name}" เรียบร้อยแล้ว`
        : `เพิ่มบัญชี "${newAcc.name}" เรียบร้อยแล้ว`
    );
  };

  return (
    <div className="space-y-5">
      {/* 0. Gemini API Key Setup */}
      <section className="bg-white rounded-3xl p-4 border-2 border-emerald-400 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">ตั้งค่า Gemini API Key (สำหรับอ่านสลิปจริง)</h2>
              <p className="text-xs text-slate-500">
                รับคีย์ฟรีได้ที่ <span className="font-semibold text-emerald-700">aistudio.google.com/apikey</span> แล้ววางรหัสที่ขึ้นต้นด้วย <code className="font-bold">AIzaSy...</code>
              </p>
            </div>
          </div>
          {settings.geminiApiKey ? (
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
              เชื่อมต่อแล้ว
            </span>
          ) : (
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 shrink-0">
              ยังไม่ใส่คีย์
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="password"
            value={settings.geminiApiKey || ''}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, geminiApiKey: e.target.value }))
            }
            placeholder="วาง Gemini API Key ที่ขึ้นต้นด้วย AIzaSy..."
            className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:border-emerald-500"
          />
          {settings.geminiApiKey && (
            <button
              type="button"
              onClick={() => {
                setSettings((prev) => ({ ...prev, geminiApiKey: '' }));
                showToast('ล้าง API Key เรียบร้อยแล้ว', 'info');
              }}
              className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold hover:bg-slate-200"
            >
              ล้างคีย์
            </button>
          )}
        </div>
      </section>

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
// 11. หน้าต่างสรุปยอดช่วงค่ำ (Evening Catch-up Modal)
// ============================================================================

function EveningCatchUpModal({
  isOpen,
  onClose,
  transactions,
  computedAccounts,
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
