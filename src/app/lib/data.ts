export interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  city: string;
  country: string;
  rooms: number;
  baths: number;
  area: number;
  imageUrl: string;
  images?: string[];
  ownerId: string;
  ownerNumber: string;
  qarshCost?: number;
  description?: string;
  descriptions?: {
    ar: string;
    en: string;
    bn: string;
  };
  isGolden?: boolean;
  isHot?: boolean;
  status: 'active' | 'inactive' | 'rented' | 'hibernated';
  hibernationEnd?: string;
  commission?: number;
  advanceMonths?: number;
  mapUrl?: string;
  views?: number;
  reveals?: number;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  email: string;
  rank: string;
  isAdmin?: boolean;
  memberSince: string;
}

export interface FinancialTransaction {
  id: string;
  type: 'earn' | 'spend' | 'transfer_in' | 'transfer_out';
  amount: number;
  descriptionAr: string;
  descriptionEn: string;
  descriptionBn: string;
  timestamp: string;
}

export const ARAB_COUNTRIES = [
  { code: 'YE', nameAr: 'اليمن', nameEn: 'Yemen', currencyAr: 'ريال', currencyEn: 'YER', rate: 250, flag: '🇾🇪', dialCode: '+967' },
  { code: 'SA', nameAr: 'السعودية', nameEn: 'Saudi Arabia', currencyAr: 'ريال', currencyEn: 'SAR', rate: 3.75, flag: '🇸🇦', dialCode: '+966' },
  { code: 'AE', nameAr: 'الإمارات', nameEn: 'UAE', currencyAr: 'درهم', currencyEn: 'AED', rate: 3.67, flag: '🇦🇪', dialCode: '+971' },
  { code: 'QA', nameAr: 'قطر', nameEn: 'Qatar', currencyAr: 'ريال', currencyEn: 'QAR', rate: 3.64, flag: '🇶🇦', dialCode: '+974' },
  { code: 'KW', nameAr: 'الكويت', nameEn: 'Kuwait', currencyAr: 'دينار', currencyEn: 'KWD', rate: 0.31, flag: '🇰🇼', dialCode: '+965' },
  { code: 'OM', nameAr: 'عمان', nameEn: 'Oman', currencyAr: 'ريال', currencyEn: 'OMR', rate: 0.38, flag: '🇴🇲', dialCode: '+968' },
  { code: 'BH', nameAr: 'البحرين', nameEn: 'Bahrain', currencyAr: 'دينار', currencyEn: 'BHD', rate: 0.38, flag: '🇧🇭', dialCode: '+973' },
  { code: 'EG', nameAr: 'مصر', nameEn: 'Egypt', currencyAr: 'جنيه', currencyEn: 'EGP', rate: 30.9, flag: '🇪🇬', dialCode: '+20' },
];

export const TRANSLATIONS: any = {
  ar: {
    appName: 'ايجار',
    slogan: 'فخامة العقار بين يديك',
    search: 'ابحث عن عقار أحلامك...',
    revealNumber: 'كشف الرقم',
    insufficient: 'رصيد غير كافٍ',
    qarsh: 'قرش',
    rooms: 'غرف',
    baths: 'حمامات',
    sqm: 'متر',
    price: 'السعر',
    commission: 'السعاية',
    propertyDesc: 'وصف العقار',
    viewOnMap: 'عرض على الخريطة',
    wsMsg: 'مرحباً، أنا مهتم بعقارك المعروض في منصة إيجار.',
    wsProp: 'العقار',
    wsLoc: 'الموقع',
    wsPrice: 'السعر',
    back: 'رجوع',
    shareStory: 'مشاركة الاستوري',
    downloadCard: 'تحميل كرت المشاركة',
    copy: 'نسخ',
    details: 'تفاصيل الإعلان',
    wallet: 'المحفظة',
    profile: 'الملف الشخصي',
    myAds: 'إعلاناتي',
    addAd: 'إضافة إعلان',
    admin: 'غرفة العمليات',
    mining: 'تعدين القروش',
    congrats: 'مبروك! كسبت قرش',
    transfer: 'إرسال قروش',
    history: 'سجل العمليات',
    rank: 'الرتبة',
    memberSince: 'عضو منذ',
  },
  en: {
    appName: 'Aijar',
    slogan: 'Luxury Real Estate at Your Fingertips',
    search: 'Search for your dream property...',
    revealNumber: 'Reveal Number',
    insufficient: 'Insufficient Balance',
    qarsh: 'Qarsh',
    rooms: 'Rooms',
    baths: 'Baths',
    sqm: 'Sqm',
    price: 'Price',
    commission: 'Commission',
    propertyDesc: 'Description',
    viewOnMap: 'View on Map',
    wsMsg: 'Hello, I am interested in your property on Aijar.',
    wsProp: 'Property',
    wsLoc: 'Location',
    wsPrice: 'Price',
    back: 'Back',
    shareStory: 'Share Story',
    downloadCard: 'Download Card',
    copy: 'Copy',
    details: 'Ad Details',
    wallet: 'Wallet',
    profile: 'Profile',
    myAds: 'My Ads',
    addAd: 'Add Ad',
    admin: 'Admin Panel',
    mining: 'Qarsh Mining',
    congrats: 'Congrats! Earned 1 Qarsh',
    transfer: 'Send Qarsh',
    history: 'Transaction History',
    rank: 'Rank',
    memberSince: 'Member Since',
  },
  bn: {
    appName: 'আইজার',
    slogan: 'আপনার হাতের নাগালে বিলাসবহুল রিয়েল এস্টেট',
    search: 'আপনার স্বপ্নের সম্পত্তি খুঁজুন...',
    revealNumber: 'নম্বর দেখুন',
    insufficient: 'অপর্যাপ্ত ব্যালেন্স',
    qarsh: 'কার্শ',
    rooms: 'রুম',
    baths: 'বাথরুম',
    sqm: 'বর্গ মিটার',
    price: 'মূল্য',
    commission: 'কমিশন',
    propertyDesc: 'বিবরণ',
    viewOnMap: 'মানচিত্রে দেখুন',
    wsMsg: 'হ্যালো, আমি আইজারে আপনার সম্পত্তিতে আগ্রহী।',
    wsProp: 'সম্পত্তি',
    wsLoc: 'অবস্থান',
    wsPrice: 'মূল্য',
    back: 'পিছনে',
    shareStory: 'গল্প শেয়ার করুন',
    downloadCard: 'কার্ড ডাউনলোড করুন',
    copy: 'কপি',
    details: 'বিজ্ঞাপন বিবরণ',
    wallet: 'ওয়ালেট',
    profile: 'প্রোফাইল',
    myAds: 'আমার বিজ্ঞাপন',
    addAd: 'বিজ্ঞাপন যোগ করুন',
    admin: 'অ্যাডমিন প্যানেল',
    mining: 'কার্শ মাইনিং',
    congrats: 'অভিনন্দন! ১ কার্শ অর্জিত',
    transfer: 'কার্শ পাঠান',
    history: 'লেনদেনের ইতিহাস',
    rank: 'র‍্যাঙ্ক',
    memberSince: 'সদস্যপদ শুরু',
  }
};

export const MOCK_PROPERTIES: Property[] = [
  {
    id: 'p1',
    title: 'فيلا ملكية في حي حدة',
    price: 1500000,
    location: 'حي حدة',
    city: 'صنعاء',
    country: 'YE',
    rooms: 6,
    baths: 4,
    area: 450,
    imageUrl: 'https://picsum.photos/seed/villa1/1080/1920',
    ownerId: 'u1',
    ownerNumber: '+967777777777',
    qarshCost: 20,
    description: 'فيلا فاخرة جداً بتصميم معماري فريد في أرقى أحياء العاصمة صنعاء.',
    status: 'active',
    isGolden: true,
    commission: 5000,
  },
  {
    id: 'p2',
    title: 'شقة مودرن مطلة على البحر',
    price: 2500,
    location: 'خور مكسر',
    city: 'عدن',
    country: 'YE',
    rooms: 3,
    baths: 2,
    area: 180,
    imageUrl: 'https://picsum.photos/seed/apt1/1080/1920',
    ownerId: 'u2',
    ownerNumber: '+967733333333',
    qarshCost: 20,
    description: 'شقة عصرية بأثاث كامل وإطلالة ساحرة على بحر العرب.',
    status: 'active',
    isHot: true,
    commission: 100,
  },
];
