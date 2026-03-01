const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:3000/api' : '/api';
const DELIVERY_OPTIONS = [
  { type: 'express',   label: 'Express Delivery',   desc: '1 business day',     fee: 99, icon: '🚀' },
  { type: 'normal',    label: 'Standard Delivery',  desc: '3–5 business days',  fee: 0,  icon: '📦', freeAbove: 500 },
  { type: 'scheduled', label: 'Scheduled Delivery', desc: 'Choose date & time', fee: 49, icon: '📅' }
];
const PAYMENT_METHODS = [
  { id: 'card',      label: 'Card',      icon: '💳' },
  { id: 'ozow',      label: 'Ozow',      icon: '🏦' },
  { id: 'payfast',   label: 'PayFast',   icon: '⚡' },
  { id: 'snapscan',  label: 'SnapScan',  icon: '📱' },
  { id: 'zapper',    label: 'Zapper',    icon: '⚡' },
  { id: 'eft',       label: 'EFT',       icon: '🏧' },
  { id: 'mobicred',  label: 'Mobicred',  icon: '💰' },
  { id: 'payflex',   label: 'PayFlex',   icon: '🔄' },
  { id: 'cod',       label: 'Cash on Delivery', icon: '💵' }
];
const COMPLAINT_TYPES = [
  { id: 'damaged_item',   label: 'Damaged Item',   icon: '💔' },
  { id: 'wrong_item',     label: 'Wrong Item',     icon: '❌' },
  { id: 'missing_item',   label: 'Missing Item',   icon: '📦' },
  { id: 'late_delivery',  label: 'Late Delivery',  icon: '⏰' },
  { id: 'refund_request', label: 'Refund Request', icon: '💸' },
  { id: 'general',        label: 'General Query',  icon: '💬' }
];
const HERO_SLIDES = [
  { tag: '🌟 New Arrivals',  title: 'Dress Your Little Star',      sub: 'Adorable styles for every tiny explorer',   emoji: '⭐', bg: 'hero__slide-1', cta: 'Shop New Arrivals', link: '/shop?section=new' },
  { tag: '🚗 Safe Travels',  title: 'Journey Safe, Journey Happy', sub: 'Premium car seats & travel essentials',     emoji: '🚗', bg: 'hero__slide-2', cta: 'For Motorists',    link: '/shop?category=for-motorists' },
  { tag: '🎀 Baby Shower',   title: 'Perfect Gifts for New Mums',  sub: 'Curated bundles full of love & joy',        emoji: '🎁', bg: 'hero__slide-3', cta: 'Shop Gift Sets',   link: '/shop?category=gifts' },
  { tag: '👶 Newborn Ready', title: 'Everything for Baby\'s First',sub: 'Soft, safe, and oh-so-sweet essentials',    emoji: '👶', bg: 'hero__slide-4', cta: 'Shop Newborns',   link: '/shop?category=newborns' }
];
const fmt = (n) => `R${parseFloat(n||0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
window.BB = { API_BASE, DELIVERY_OPTIONS, PAYMENT_METHODS, COMPLAINT_TYPES, HERO_SLIDES, fmt };
