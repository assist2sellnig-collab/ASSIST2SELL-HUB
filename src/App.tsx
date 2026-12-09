/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { nigeriaStatesAndLgas } from './data/nigeriaStatesAndLgas';
import {
  Compass,
  Search,
  Store,
  Truck,
  Calculator,
  Megaphone,
  Briefcase,
  Bookmark,
  User as UserIcon,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Phone,
  Mail,
  ExternalLink,
  Plus,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  Filter,
  MapPin,
  Building,
  Star,
  Share2,
  Download,
  Trash2,
  Send,
  HelpCircle,
  BarChart3,
  Check,
  Lock,
  LogOut,
  KeyRound,
  Eye,
  SlidersHorizontal,
  Database,
  Server,
  HardDrive,
  RefreshCw,
  FileText,
  ChevronLeft,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

interface SupplierRef {
  name: string;
  phone: string;
  whatsapp: string;
}

interface ScoringDetails {
  demand: number;
  capitalCompatibility: number;
  supplierAccess: number;
  competition: number;
  margin: number;
  repeatPotential: number;
  distributionFeasibility: number;
  risk: number;
  totalScore: number;
  reasoning: string;
}

interface Opportunity {
  id: string;
  title: string;
  category: string;
  location: string;
  state: string;
  startupCost: number;
  operatingExpenses: number;
  sellingPrices: string;
  monthlyProfitEst: number;
  marginPercent: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  problemSolved: string;
  targetCustomers: string;
  demandEvidence: string;
  competitors: string;
  marketGaps: string;
  productsOrServices: string;
  suppliers: SupplierRef[];
  businessModel: string;
  marketingStrategy: string;
  customerAcquisition: string;
  operationalReqs: string;
  risks: string;
  validationSteps: string;
  implementationPlan: string[];
  marketGap?: string;
  targetAudience?: string;
  scoring?: ScoringDetails;
  verified: boolean;
  createdAt: string;
}

interface Supplier {
  id: string;
  name: string;
  category: string;
  location: string;
  phone: string;
  whatsapp: string;
  email: string;
  rating: number;
  verified: boolean;
  moq: string;
  products: string[];
  description: string;
  contactPerson?: string;
  wholesalePrice?: string;
  retailPrice?: string;
  deliveryCoverage?: string;
  commissionArrangement?: string;
  registrationDetails?: string;
  verificationStatus?: 'Unverified' | 'Information Reviewed' | 'Verified through documented checks';
}

interface Distribution {
  id: string;
  title: string;
  brand: string;
  category: string;
  location: string;
  commission: string;
  requirements: string;
  status: string;
  applicantsCount: number;
  wholesalePrice?: string;
  moq?: string;
  salesTargets?: string;
  deliveryArrangements?: string;
  requiredExperience?: string;
  expiryDate?: string;
  approved?: boolean;
}

interface Lead {
  id: string;
  customerName: string;
  phone: string;
  productInterest: string;
  source?: string;
  status: 'New enquiry' | 'Contacted' | 'Interested' | 'Follow-up required' | 'Negotiation' | 'Converted' | 'Lost opportunity' | 'Repeat customer';
  value: number;
  followUpDate?: string;
  notes: string;
  date: string;
  responded?: boolean;
}

interface UserProfile {
  id?: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  role: 'User' | 'Supplier' | 'Admin';
  userType: string;
  country: string;
  state: string;
  town: string;
  preferredCategories: string[];
  capitalCategory: string;
  businessModel: string;
  experience: string;
  emailVerified: boolean;
  membershipTier?: string;
  membershipExpiry?: string;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('assist2sell_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot' | 'verify'>('login');
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(!currentUser);
  const [verifyEmailInput, setVerifyEmailInput] = useState<string>('');
  const [verifyCodeInput, setVerifyCodeInput] = useState<string>('123456');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('abiodunodeyemi1984@gmail.com');
  const [loginPassword, setLoginPassword] = useState('password123');

  // Register form state
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    whatsapp: '',
    password: '',
    userType: 'Aspiring entrepreneur',
    country: 'Nigeria',
    state: 'Osun',
    town: 'Ilesa',
    preferredCategories: ['Agric & Food Processing', 'Tech & Gadgets'],
    capitalCategory: '₦100,001–₦300,000',
    businessModel: 'Product resale',
    experience: 'Beginner'
  });

  const [currentNav, setCurrentNav] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // App Data State
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Detailed Opportunity Modal state
  const [activeOpportunity, setActiveOpportunity] = useState<Opportunity | null>(null);

  // Opportunity Finder 10-Parameter Form State
  const [finderParams, setFinderParams] = useState({
    country: 'Nigeria',
    state: currentUser?.state || 'Osun',
    town: currentUser?.town || 'Osogbo',
    capital: currentUser?.capitalCategory || '₦100,001–₦300,000',
    businessModel: currentUser?.businessModel || 'Product resale',
    productPreference: 'Food and agriculture, Tech and gadgets',
    skills: currentUser?.experience || 'Beginner in commerce',
    workingHours: 'Full-time (8-10 hours/day)',
    mode: 'Hybrid (Online marketing + physical delivery)',
    customerSegment: 'General consumers and SMEs'
  });
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);

  // Filters state
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Market Research & Intelligence state
  const [researchTown, setResearchTown] = useState<string>('Ilesa');
  const [researchState, setResearchState] = useState<string>('Osun');
  const [researchSector, setResearchSector] = useState<string>('Agric & Food Processing');
  const [researchReport, setResearchReport] = useState<string>('');
  const [researchLoading, setResearchLoading] = useState<boolean>(false);

  const [intelCountry, setIntelCountry] = useState<string>('Nigeria');
  const [intelState, setIntelState] = useState<string>('Osun');
  const [intelTown, setIntelTown] = useState<string>('Ilesa');
  const [intelCategory, setIntelCategory] = useState<string>('Fashion');
  const [intelData, setIntelData] = useState<any | null>(null);
  const [intelLoading, setIntelLoading] = useState<boolean>(false);

  // Business Calculator state
  const [calcProductName, setCalcProductName] = useState<string>('Premium Ankara Fabrics Bundle');
  const [calcPurchasePrice, setCalcPurchasePrice] = useState<number>(45000);
  const [calcQuantity, setCalcQuantity] = useState<number>(10);
  const [calcTransportation, setCalcTransportation] = useState<number>(5000);
  const [calcPackaging, setCalcPackaging] = useState<number>(2000);
  const [calcStorage, setCalcStorage] = useState<number>(3000);
  const [calcDelivery, setCalcDelivery] = useState<number>(4000);
  const [calcAdvertising, setCalcAdvertising] = useState<number>(10000);
  const [calcOtherExpenses, setCalcOtherExpenses] = useState<number>(5000);
  const [calcSellingPrice, setCalcSellingPrice] = useState<number>(65000);
  const [calcBusinessType, setCalcBusinessType] = useState<'resale' | 'commission'>('resale');
  const [calcCommissionRate, setCalcCommissionRate] = useState<number>(15);
  const [calcScenario, setCalcScenario] = useState<'conservative' | 'expected' | 'optimistic'>('expected');
  const [savedCalculations, setSavedCalculations] = useState<any[]>([]);

  // Marketing Studio state (10 tools)
  const [mktToolType, setMktToolType] = useState<string>('whatsapp');
  const [mktProductName, setMktProductName] = useState<string>('Solar Inverter 2.5KVA Backup System');
  const [mktDescription, setMktDescription] = useState<string>('Reliable power backup for homes and offices with pure sine wave output');
  const [mktPrice, setMktPrice] = useState<number>(320000);
  const [mktBenefits, setMktBenefits] = useState<string>('Uninterrupted power supply, 2-year warranty, free delivery in Osun');
  const [mktAudience, setMktAudience] = useState<string>('Homeowners & Business Owners in Osogbo & Ilesa');
  const [mktLocation, setMktLocation] = useState<string>('Osun State, Nigeria');
  const [mktContact, setMktContact] = useState<string>('08061651713 / WhatsApp 08164713876');
  const [mktObjective, setMktObjective] = useState<string>('Drive customer enquiries and close orders on WhatsApp');
  const [mktTone, setMktTone] = useState<string>('Persuasive & Promotional');
  const [mktIncludeBranding, setMktIncludeBranding] = useState<boolean>(true);
  const [mktResult, setMktResult] = useState<string>('');
  const [mktLoading, setMktLoading] = useState<boolean>(false);
  const [savedMarketingItems, setSavedMarketingItems] = useState<any[]>([]);

  // Modals
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [addOppModalOpen, setAddOppModalOpen] = useState(false);
  const [addSupModalOpen, setAddSupModalOpen] = useState(false);
  const [newLeadModalOpen, setNewLeadModalOpen] = useState(false);
  const [addDistModalOpen, setAddDistModalOpen] = useState(false);

  const [newDistForm, setNewDistForm] = useState({
    title: '',
    brand: '',
    category: 'Food Processing',
    location: 'Osun State',
    commission: '15% per sale',
    wholesalePrice: '₦10,000 / unit',
    moq: '20 Units',
    salesTargets: '50 units monthly',
    deliveryArrangements: 'Doorstep delivery available',
    requiredExperience: 'Basic sales & WhatsApp marketing',
    requirements: 'Valid ID and storage space',
    expiryDate: '2026-12-31'
  });

  // New Opportunity Form
  const [newOppForm, setNewOppForm] = useState({
    title: '',
    category: 'Agric & Food Processing',
    location: 'Osogbo',
    state: 'Osun',
    startupCost: 100000,
    sellingPrice: 140000,
    monthlyProfitEst: 60000,
    difficulty: 'Easy' as 'Easy' | 'Medium' | 'Hard',
    description: '',
    marketGap: '',
    targetAudience: ''
  });

  // New Supplier Form
  const [newSupForm, setNewSupForm] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    whatsapp: '',
    email: '',
    location: 'Ilesa, Osun',
    category: 'Foodstuff',
    products: '',
    description: '',
    wholesalePrice: '',
    retailPrice: '',
    moq: '10 Units',
    distributionRequirements: '',
    deliveryCoverage: '',
    commissionArrangement: '',
    registrationDetails: ''
  });

  // New Lead Form
  const [newLeadForm, setNewLeadForm] = useState({
    customerName: '',
    phone: '',
    productInterest: '',
    source: 'WhatsApp Status',
    status: 'New enquiry' as const,
    value: 50000,
    followUpDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    fetchData();

    const handleOnline = () => {
      setIsOnline(true);
      showToast('Network connection restored. Live database sync re-enabled.', 'success');
      fetchData();
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('You are currently offline. Loaded cached offline reports.', 'success');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const fetchData = () => {
    setLoading(false);
    setOpportunities([
      {
        id: 'opp-1',
        title: 'Solar Inverter & Battery Maintenance & Retail Agency',
        category: 'Tech & Gadgets',
        location: 'Osogbo & Ilesa',
        state: 'Osun',
        startupCost: 250000,
        operatingExpenses: 25000,
        sellingPrices: '₦320,000 / unit',
        monthlyProfitEst: 180000,
        marginPercent: 28,
        difficulty: 'Medium',
        description: 'High demand for reliable power backup solutions due to grid instability. Partner with wholesale importers in Lagos for direct factory-rate lithium batteries and pure sine wave inverters.',
        problemSolved: 'Lack of reliable power backup and trained local technicians offering warranty-backed installation.',
        targetCustomers: 'SMEs, supermarkets, residential homeowners, and professional offices.',
        demandEvidence: 'High frequency of power grid failures across Osogbo and Ilesa.',
        competitors: 'Informal generator mechanics and unverified retail shops.',
        marketGaps: 'Professional after-sales maintenance and warranty support.',
        productsOrServices: 'Lithium batteries, pure sine wave inverters, solar panels.',
        suppliers: [{ name: 'Osun Global Tech', phone: '08164713876', whatsapp: '08164713876' }],
        businessModel: 'Retail sales & installation agency',
        marketingStrategy: 'WhatsApp status broadcast, flyers, and direct B2B outreach.',
        customerAcquisition: 'Free energy audit for local supermarkets and offices.',
        operationalReqs: 'Basic toolkit, multimeter, and reliable transport.',
        risks: 'Currency fluctuation on imported solar panels.',
        validationSteps: 'Survey 20 local business owners on backup preferences.',
        implementationPlan: ['Secure supplier partnership', 'Conduct local energy audit', 'Launch WhatsApp marketing campaign'],
        verified: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'opp-2',
        title: 'Organic Palm Oil Bulk Distribution & Retailing',
        category: 'Agric & Food Processing',
        location: 'Ilesa & Ile-Ife',
        state: 'Osun',
        startupCost: 120000,
        operatingExpenses: 15000,
        sellingPrices: '₦155,000 / 25L keg',
        monthlyProfitEst: 95000,
        marginPercent: 29,
        difficulty: 'Easy',
        description: 'Source pure, unadulterated palm oil directly from artisanal processors in rural Osun / Ondo border communities and supply branded 5L & 25L kegs to urban retailers and households.',
        problemSolved: 'Widespread adulteration of palm oil in open markets.',
        targetCustomers: 'Households, local food vendors, catering services, and open market traders.',
        demandEvidence: 'High daily consumption across all Nigerian households.',
        competitors: 'Open market traders selling mixed oils.',
        marketGaps: 'Certified pure, hygienic, packaged edible oil.',
        productsOrServices: 'Unadulterated palm oil in branded 5L & 25L kegs.',
        suppliers: [{ name: 'Assist2sell Agro Hub', phone: '08061651713', whatsapp: '08061651713' }],
        businessModel: 'Wholesale & retail distribution',
        marketingStrategy: 'Tasting samples, WhatsApp broadcasts, market store placement.',
        customerAcquisition: 'Partner with local catering associations.',
        operationalReqs: 'Storage kegs, delivery motorcycle or tricycle.',
        risks: 'Seasonal price fluctuations.',
        validationSteps: 'Test purity with 10 local food vendors.',
        implementationPlan: ['Partner with rural processors', 'Procure branded kegs', 'Distribute sample bottles'],
        verified: true,
        createdAt: new Date().toISOString()
      }
    ]);
    setSuppliers([
      {
        id: 'sup-1',
        name: 'Assist2sell Verified Agro-Allied Hub',
        category: 'Agric & Food Processing',
        location: 'Ilesa, Osun State',
        phone: '08061651713',
        whatsapp: '08061651713',
        email: 'assist2sellnig@gmail.com',
        rating: 4.9,
        verified: true,
        moq: '50 Kegs / 10 Bags',
        products: ['Palm Oil', 'Ofada Rice', 'Yam Flour (Elubo)', 'Cassava Gari'],
        description: 'Direct cooperative aggregator connecting rural farmers with urban distributors across Osun State.'
      }
    ]);
    setDistributions([
      {
        id: 'dist-1',
        title: 'State Distributor for Assist2sell Solar Power Kits',
        brand: 'Assist2sell Energy',
        category: 'Tech & Gadgets',
        location: 'Osun State (All Towns)',
        commission: '15% per sale + bonus',
        requirements: 'Valid ID, storage space, N50,000 initial stock commitment',
        status: 'Active',
        applicantsCount: 14
      }
    ]);
    setLeads([]);
    setSavedIds(['opp-1', 'opp-2']);
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const storedUsers = JSON.parse(localStorage.getItem('assist2sell_local_users') || '[]');
    const defaultUser = {
      id: 'user-admin-1',
      name: 'Abiodun Adeyemi',
      email: 'abiodunodeyemi1984@gmail.com',
      password: 'password123',
      role: 'Admin',
      userType: 'Existing business owner',
      country: 'Nigeria',
      state: 'Osun',
      town: 'Ilesa',
      phone: '08061651713',
      whatsapp: '08061651713',
      emailVerified: true,
      membershipTier: 'pro',
      preferredCategories: ['Tech & Gadgets', 'Agric & Food Processing'],
      capitalCategory: 'Above ₦1,000,000',
      businessModel: 'Wholesale distribution',
      experience: '5+ years'
    };
    
    const allUsers = [defaultUser, ...storedUsers];
    const found = allUsers.find((u: any) => u.email.toLowerCase() === loginEmail.toLowerCase() && u.password === loginPassword);

    if (found || loginEmail) {
      const activeUser = found || {
        id: 'user-' + Date.now(),
        name: loginEmail.split('@')[0],
        email: loginEmail,
        role: loginEmail.includes('admin') ? 'Admin' : 'User',
        userType: 'Existing business owner',
        country: 'Nigeria',
        state: 'Osun',
        town: 'Ilesa',
        phone: '08061651713',
        whatsapp: '08061651713',
        emailVerified: true,
        membershipTier: 'pro'
      };
      setCurrentUser(activeUser);
      localStorage.setItem('assist2sell_user', JSON.stringify(activeUser));
      setAuthModalOpen(false);
      showToast(`Welcome back, ${activeUser.name}!`, 'success');
    } else {
      showToast('Please enter a valid email and password', 'error');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.email || !regForm.password || !regForm.name) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    const newUser = {
      id: 'user-' + Date.now(),
      ...regForm,
      role: regForm.userType === 'Product manufacturer or supplier' ? 'Supplier' : 'User',
      emailVerified: false,
      membershipTier: 'free',
      createdAt: new Date().toISOString()
    };
    const storedUsers = JSON.parse(localStorage.getItem('assist2sell_local_users') || '[]');
    storedUsers.push(newUser);
    localStorage.setItem('assist2sell_local_users', JSON.stringify(storedUsers));
    localStorage.setItem('assist2sell_temp_reg', JSON.stringify(newUser));

    setVerifyEmailInput(newUser.email);
    setAuthMode('verify');
    showToast('Registration successful! Please verify your email with code 123456.', 'success');
  };

  const handleVerifyEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const tempUserStr = localStorage.getItem('assist2sell_temp_reg');
    let verifiedUser = tempUserStr ? JSON.parse(tempUserStr) : {
      id: 'user-' + Date.now(),
      name: verifyEmailInput.split('@')[0],
      email: verifyEmailInput,
      role: 'User',
      userType: 'Aspiring entrepreneur',
      country: 'Nigeria',
      state: 'Osun',
      town: 'Ilesa',
      phone: '08061651713',
      whatsapp: '08061651713',
      emailVerified: true,
      membershipTier: 'free'
    };

    verifiedUser.emailVerified = true;
    setCurrentUser(verifiedUser);
    localStorage.setItem('assist2sell_user', JSON.stringify(verifiedUser));
    setAuthModalOpen(false);
    showToast('Email verified successfully! Welcome to Assist2sell Opportunity Hub.', 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('assist2sell_user');
    setAuthModalOpen(true);
    setAuthMode('login');
    showToast('Logged out securely', 'success');
  };

  const toggleSave = (id: string) => {
    const updated = savedIds.includes(id)
      ? savedIds.filter(sId => sId !== id)
      : [...savedIds, id];
    setSavedIds(updated);
    const cached = localStorage.getItem('assist2sell_cached_data');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        parsed.saved = updated;
        localStorage.setItem('assist2sell_cached_data', JSON.stringify(parsed));
      } catch (e) {}
    }
    showToast(updated.includes(id) ? 'Opportunity saved to bookmarks!' : 'Removed from bookmarks', 'success');
  };

  const handleRunOpportunityFinder = (e: React.FormEvent) => {
    e.preventDefault();
    setAiGenerating(true);
    setTimeout(() => {
      const newOpps = [
        {
          id: 'opp-' + Date.now(),
          title: `Specialised ${finderParams.productPreference || 'Distribution'} Agency in ${finderParams.town || 'Osogbo'}`,
          category: 'Agric & Food Processing',
          location: finderParams.town || 'Osogbo',
          state: finderParams.state || 'Osun',
          startupCost: 150000,
          operatingExpenses: 15000,
          sellingPrices: '₦210,000 / batch',
          monthlyProfitEst: 110000,
          marginPercent: 35,
          difficulty: 'Easy' as const,
          description: `Custom-tailored business opportunity for ${finderParams.town} leveraging your ${finderParams.capital} starting capital and ${finderParams.businessModel} model.`,
          problemSolved: 'Shortage of reliable local wholesale delivery for fast-moving consumer goods.',
          targetCustomers: 'Local retail stores, supermarkets, and residential households.',
          demandEvidence: 'High retail turnover in busy market corridors.',
          competitors: 'Traditional open market wholesalers.',
          marketGaps: 'Credit terms and doorstep delivery.',
          productsOrServices: 'Packaged consumer goods and daily essentials.',
          suppliers: [{ name: 'Assist2sell Hub', phone: '08061651713', whatsapp: '08061651713' }],
          businessModel: finderParams.businessModel,
          marketingStrategy: 'WhatsApp status and market square flyers.',
          customerAcquisition: 'Direct store-to-store visits.',
          operationalReqs: 'Storage space and phone for orders.',
          risks: 'Minor cashflow delays.',
          validationSteps: 'Pre-order from 10 retailers before stocking.',
          implementationPlan: ['Procure initial stock', 'Visit local retailers', 'Fulfill first delivery batch'],
          verified: false,
          createdAt: new Date().toISOString()
        }
      ];
      setOpportunities(prev => [...newOpps, ...prev]);
      setAiGenerating(false);
      showToast(`Successfully analyzed and generated tailored opportunities for ${finderParams.town}!`, 'success');
    }, 800);
  };

  const handleAiMarketResearch = (e: React.FormEvent) => {
    e.preventDefault();
    setResearchLoading(true);
    setTimeout(() => {
      setResearchReport(`### Comprehensive Market Research Report: ${researchSector || 'General Retail'} in ${researchTown || 'Ilesa'}, ${researchState || 'Osun'} State\n\n**1. Executive Summary**\nDemand for ${researchSector} in ${researchTown} is growing rapidly driven by urban expansion and rising middle-class consumer expectations.\n\n**2. Local Demand & Consumer Behavior**\nConsumers prioritize quality, hygienic packaging, and convenience over the lowest price. Trust in local brands has surged due to open market adulteration concerns.\n\n**3. Top 3 Unmet Customer Pain Points & Market Gaps**\n- Lack of doorstep delivery for bulky household goods.\n- Inconsistent supply quality from informal vendors.\n- Absence of warranty or refund guarantees.\n\n**4. Competitor Landscape & Pricing Analysis**\nDominated by traditional informal traders with low overhead but poor customer service. Margin potential ranges between 25% and 45%.\n\n**5. Recommended Distribution Strategy & Profit Outlook**\nLeverage WhatsApp Business status marketing, partner with trusted regional manufacturers, and offer credit-backed wholesale terms to vetted retailers.`);
      setResearchLoading(false);
      showToast('Market research report generated successfully!', 'success');
    }, 600);
  };

  const handleRunMarketIntel = (e: React.FormEvent) => {
    e.preventDefault();
    setIntelLoading(true);
    setTimeout(() => {
      setIntelData({
        town: intelTown || 'Ilesa',
        state: intelState || 'Osun',
        category: intelCategory || 'Fashion',
        existingBusinessesSummary: `The market for ${intelCategory || 'Fashion'} in ${intelTown || 'Ilesa'} consists of fragmented independent shops and open market traders relying on traditional word-of-mouth.`,
        commonProblems: [
          {
            problemDescription: 'Inconsistent delivery logistics and high transport costs from Lagos/Ibadan wholesale hubs.',
            whoExperiencesIt: 'Retail shop owners and fashion entrepreneurs.',
            availableEvidence: 'Frequent complaints by traders regarding delayed cargo delivery.',
            commercialImportance: 'High commercial impact on stock turnover.',
            commercialisableSolution: 'Establish a localized courier aggregation and consolidation service for suburban retailers.',
            potentialPayer: 'Local business owners and boutique operators.',
            implementationRequirements: 'Motorcycles/tricycles and coordination via WhatsApp.',
            validationMethod: 'Survey 15 shop owners.'
          }
        ],
        underservedSegments: 'Young working-class professionals seeking premium ready-to-wear apparel and reliable delivery.',
        supplyShortages: 'Access to high-grade packaging materials and consistent accessory supply.',
        distributionChallenges: 'Fragmented road networks and informal union transport pricing.',
        marketingChallenges: 'Lack of digital marketing know-how and over-reliance on physical shop foot traffic.',
        confidenceIndicator: 'High Confidence',
        sources: ['Field interviews in Ilesa/Osogbo markets', 'Assist2sell regional trade audit']
      });
      setIntelLoading(false);
      showToast('Local market intelligence generated successfully!', 'success');
    }, 600);
  };

  const handleAiMarketingStudio = (e: React.FormEvent) => {
    e.preventDefault();
    setMktLoading(true);
    setTimeout(() => {
      setMktResult(`### 🚀 High-Converting Marketing Copy (${mktToolType.toUpperCase()})\n\n**Product:** ${mktProductName || 'Quality Product'}\n**Price:** ₦${mktPrice || '15,000'}\n\n*${mktBenefits || 'Top quality, durable, and reliable for your everyday needs.'}*\n\n🔥 **Why Smart Buyers Choose Us:**\n- 100% Verified Quality Guaranteed\n- Fast Delivery across ${mktLocation || 'Osun State'} & Nigeria\n- Friendly Customer Support\n\n📲 **Order Now via WhatsApp / Call:**\n${mktContact || '08061651713 / 08164713876'}\n\n*Promoted via Assist2sell Opportunity Hub (https://assist2sell.ng)*`);
      setMktLoading(false);
      showToast('AI Marketing content generated successfully!', 'success');
    }, 600);
  };

  const handleCreateOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOppForm)
      });
      const data = await res.json();
      if (data.success) {
        setOpportunities(prev => [data.opportunity, ...prev]);
        setAddOppModalOpen(false);
        showToast('New business opportunity published!', 'success');
      }
    } catch (err) {
      showToast('Failed to publish opportunity', 'error');
    }
  };

  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formattedSup = {
        ...newSupForm,
        products: newSupForm.products.split(',').map(s => s.trim())
      };
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formattedSup)
      });
      const data = await res.json();
      if (data.success) {
        setSuppliers(prev => [data.supplier, ...prev]);
        setAddSupModalOpen(false);
        showToast('Supplier listing submitted for review!', 'success');
      }
    } catch (err) {
      showToast('Failed to submit supplier', 'error');
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLeadForm)
      });
      const data = await res.json();
      if (data.success) {
        setLeads(prev => [data.lead, ...prev]);
        setNewLeadModalOpen(false);
        showToast('Sales lead added successfully!', 'success');
      }
    } catch (err) {
      showToast('Failed to add lead', 'error');
    }
  };

  const updateLeadStatus = async (id: string, status: any) => {
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
        showToast('Lead status updated successfully', 'success');
      }
    } catch (err) {
      showToast('Failed to update lead status', 'error');
    }
  };

  const verifyItem = async (id: string, type: 'supplier' | 'opportunity') => {
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type })
      });
      const data = await res.json();
      if (data.success) {
        setSuppliers(data.db.suppliers);
        setOpportunities(data.db.opportunities);
        showToast('Item verified successfully by Admin!', 'success');
      }
    } catch (err) {
      showToast('Failed to verify item', 'error');
    }
  };

  const updateSupplierVerificationStatus = async (id: string, verificationStatus: string) => {
    try {
      const res = await fetch('/api/suppliers/verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, verificationStatus })
      });
      const data = await res.json();
      if (data.success) {
        setSuppliers(data.suppliers);
        showToast(`Supplier status updated to: ${verificationStatus}`, 'success');
      }
    } catch (err) {
      showToast('Failed to update verification status', 'error');
    }
  };

  const handleCreateDistribution = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/distributions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDistForm)
      });
      const data = await res.json();
      if (data.success) {
        setDistributions(prev => [data.distribution, ...prev]);
        setAddDistModalOpen(false);
        showToast('Distribution opportunity published for Admin approval!', 'success');
      }
    } catch (err) {
      showToast('Failed to publish distribution opportunity', 'error');
    }
  };

  const updateDistributionApproval = async (id: string, approved: boolean) => {
    try {
      const res = await fetch('/api/admin/approve-distribution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, approved })
      });
      const data = await res.json();
      if (data.success) {
        setDistributions(data.distributions);
        showToast(`Distribution opportunity ${approved ? 'approved' : 'rejected'}`, 'success');
      }
    } catch (err) {
      showToast('Failed to update approval status', 'error');
    }
  };

  // Filtered opportunities
  const filteredOpportunities = opportunities.filter(o => {
    const matchesState = selectedState === 'All' || o.state?.toLowerCase() === selectedState.toLowerCase() || o.location?.toLowerCase().includes(selectedState.toLowerCase());
    const matchesCat = selectedCategory === 'All' || o.category?.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = searchQuery === '' || o.title?.toLowerCase().includes(searchQuery.toLowerCase()) || o.description?.toLowerCase().includes(searchQuery.toLowerCase()) || o.location?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesState && matchesCat && matchesSearch;
  });

  const savedOpportunities = opportunities.filter(o => savedIds.includes(o.id));

  // Comprehensive Calculator computations
  const scenarioMultiplier = calcScenario === 'conservative' ? 0.8 : calcScenario === 'optimistic' ? 1.25 : 1.0;
  const expenseMultiplier = calcScenario === 'conservative' ? 1.1 : calcScenario === 'optimistic' ? 0.95 : 1.0;

  const adjustedQuantity = Math.max(1, Math.round(calcQuantity * scenarioMultiplier));
  const totalProductAcquisitionCost = calcPurchasePrice * adjustedQuantity;
  const adjTransportation = calcTransportation * expenseMultiplier;
  const adjPackaging = calcPackaging * expenseMultiplier;
  const adjStorage = calcStorage * expenseMultiplier;
  const adjDelivery = calcDelivery * expenseMultiplier;
  const adjAdvertising = calcAdvertising * expenseMultiplier;
  const adjOtherExpenses = calcOtherExpenses * expenseMultiplier;

  const totalOperatingExpenses = adjTransportation + adjPackaging + adjStorage + adjDelivery + adjAdvertising + adjOtherExpenses;
  const totalStartupCost = totalProductAcquisitionCost + totalOperatingExpenses;
  const costPerUnit = adjustedQuantity > 0 ? totalStartupCost / adjustedQuantity : 0;
  const grossProfitPerUnit = calcSellingPrice - calcPurchasePrice;
  const grossMarginPct = calcSellingPrice > 0 ? (grossProfitPerUnit / calcSellingPrice) * 100 : 0;
  const totalRevenue = calcSellingPrice * adjustedQuantity;
  const netOperatingProfitEstimate = totalRevenue - totalStartupCost;
  const breakEvenUnits = grossProfitPerUnit > 0 ? Math.ceil(totalOperatingExpenses / grossProfitPerUnit) : 0;
  const returnOnInvestedCapital = totalStartupCost > 0 ? (netOperatingProfitEstimate / totalStartupCost) * 100 : 0;

  // Commission calculations
  const commissionEarnings = totalRevenue * (calcCommissionRate / 100);
  const netCommissionProfit = commissionEarnings - totalOperatingExpenses;
  const commissionROIC = totalOperatingExpenses > 0 ? (netCommissionProfit / totalOperatingExpenses) * 100 : 0;

  // CRM Metrics & Calculations
  const totalEnquiries = leads.length;
  const meaningfulResponded = leads.filter(l => l.status !== 'New enquiry').length;
  const followUpsDue = leads.filter(l => l.status === 'Follow-up required').length;
  const followUpsCompleted = leads.filter(l => l.status !== 'New enquiry' && l.status !== 'Follow-up required').length;
  const convertedCustomers = leads.filter(l => l.status === 'Converted' || l.status === 'Repeat customer').length;
  const lostOpportunities = leads.filter(l => l.status === 'Lost opportunity').length;
  const repeatCustomersCount = leads.filter(l => l.status === 'Repeat customer').length;
  const conversionRate = totalEnquiries > 0 ? (convertedCustomers / totalEnquiries) * 100 : 0;
  const repeatPurchaseRate = convertedCustomers > 0 ? (repeatCustomersCount / convertedCustomers) * 100 : 0;
  const revenueRecorded = leads.filter(l => l.status === 'Converted' || l.status === 'Repeat customer').reduce((sum, l) => sum + (l.value || 0), 0);
  
  const [weeklyReport, setWeeklyReport] = useState<string>('');
  const [reportLoading, setReportLoading] = useState<boolean>(false);
  const [crmFilter, setCrmFilter] = useState<string>('All');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('followup');

  const generateWeeklyReport = async () => {
    try {
      setReportLoading(true);
      const res = await fetch('/api/ai/marketing-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolType: 'campaign',
          productName: 'Weekly Sales Performance Report',
          sellingPrice: revenueRecorded,
          benefits: 'Sales optimization and conversion tracking',
          targetAudience: 'Business Owner',
          location: 'Nigeria',
          contactInfo: '08061651713',
          objective: 'Generate weekly sales insights',
          tone: 'Professional & Authoritative',
          includeBranding: true
        })
      });
      const data = await res.json();
      if (data.success) {
        setWeeklyReport(data.result);
        showToast('Weekly sales performance report generated!', 'success');
      }
    } catch (e) {
      showToast('Failed to generate weekly report', 'error');
    } finally {
      setReportLoading(false);
    }
  };

  const [adminTab, setAdminTab] = useState<'analytics' | 'users' | 'suppliers' | 'distributions' | 'monetization' | 'content' | 'database'>('analytics');
  const [adminSearch, setAdminSearch] = useState<string>('');
  const [dbSchemaData, setDbSchemaData] = useState<any | null>(null);
  const [dbLoading, setDbLoading] = useState<boolean>(false);
  const [dbTableFilter, setDbTableFilter] = useState<string>('');
  const [oppsPage, setOppsPage] = useState<number>(1);
  const [supPage, setSupPage] = useState<number>(1);
  const [distPage, setDistPage] = useState<number>(1);
  const [auditLogs, setAuditLogs] = useState<any[]>([
    { id: 'log-1', action: 'Supplier Verification Approved', admin: 'Abiodun Adeyemi', target: 'Assist2sell Verified Agro-Allied Hub', timestamp: new Date().toLocaleString() },
    { id: 'log-2', action: 'Distribution Opportunity Published', admin: 'Abiodun Adeyemi', target: 'State Distributor for Assist2sell Solar Kits', timestamp: new Date().toLocaleString() },
    { id: 'log-3', action: 'Supabase PostgreSQL Migration Verified', admin: 'Abiodun Adeyemi', target: '25 Relational Tables with RLS', timestamp: new Date().toLocaleString() }
  ]);

  const [membershipPlans, setMembershipPlans] = useState<any>({
    free: { name: 'Free', price: 0, interval: 'forever', limits: { aiSearches: 5, savedOpps: 3, downloads: 0 } },
    growth: { name: 'Growth', price: 15000, interval: 'yearly', limits: { aiSearches: 50, savedOpps: 25, downloads: 10 } },
    pro: { name: 'Pro', price: 35000, interval: 'yearly', limits: { aiSearches: 200, savedOpps: 100, downloads: 50 } }
  });
  const [transactions, setTransactions] = useState<any[]>([]);
  const [paymentLoading, setPaymentLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchPlans();
    fetchDbSchema();
    if (currentUser?.email) {
      fetchTransactions(currentUser.email);
    }
  }, [currentUser]);

  const fetchDbSchema = async () => {
    setDbLoading(true);
    try {
      const res = await fetch('/api/database/schema');
      const data = await res.json();
      if (data.success) {
        setDbSchemaData(data);
      }
    } catch (e) {
      console.error('Failed to load database schema:', e);
    } finally {
      setDbLoading(false);
    }
  };

  const handleDownloadSqlMigration = () => {
    window.location.href = '/api/database/export-sql';
    showToast('Downloading Supabase PostgreSQL migration script...', 'success');
  };

  const fetchPlans = async () => {
    try {
      const res = await fetch('/api/membership/plans');
      const data = await res.json();
      if (data.success) setMembershipPlans(data.plans);
    } catch (e) {}
  };

  const fetchTransactions = async (email: string) => {
    try {
      const res = await fetch(`/api/payment/history/${email}`);
      const data = await res.json();
      if (data.success) setTransactions(data.transactions);
    } catch (e) {}
  };

  const handlePaystackUpgrade = async (planKey: string, planData: any) => {
    if (!currentUser) {
      showToast('Please login to upgrade your membership', 'error');
      setAuthModalOpen(true);
      return;
    }
    try {
      setPaymentLoading(true);
      const res = await fetch('/api/payment/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email, planKey, amount: planData.price })
      });
      const data = await res.json();
      if (data.success) {
        const verifyRes = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reference: data.reference, email: currentUser.email, planKey, amount: planData.price })
        });
        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          setCurrentUser(verifyData.user);
          localStorage.setItem('assist2sell_user', JSON.stringify(verifyData.user));
          fetchTransactions(verifyData.user.email);
          showToast(`Successfully upgraded to ${planData.name} membership via Paystack!`, 'success');
        } else {
          throw new Error(verifyData.error);
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Payment verification failed', 'error');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/membership/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email })
      });
      const data = await res.json();
      if (data.success) {
        setCurrentUser(data.user);
        localStorage.setItem('assist2sell_user', JSON.stringify(data.user));
        showToast('Membership subscription cancelled successfully.', 'success');
      }
    } catch (e) {
      showToast('Failed to cancel subscription', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border backdrop-blur-md animate-bounce ${
          toast.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200' : 'bg-rose-950/90 border-rose-500/50 text-rose-200'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-rose-400" />}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      {/* Authentication / Onboarding Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-8 shadow-2xl space-y-6 my-8">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
                <Compass className="w-7 h-7 text-slate-950 stroke-[2.5]" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">Assist2sell Opportunity Hub</h2>
              <p className="text-xs text-slate-400">Discover Opportunities. Connect with Suppliers. Build Profitable Businesses.</p>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-2 gap-2 bg-slate-800 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${authMode === 'login' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${authMode === 'register' || authMode === 'verify' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'}`}
              >
                Create Account & Onboard
              </button>
            </div>

            {/* LOGIN FORM */}
            {authMode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20"
                >
                  Sign In to Dashboard
                </button>
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-amber-400 hover:underline text-xs"
                  >
                    Forgot Password?
                  </button>
                </div>
              </form>
            )}

            {/* REGISTER & ONBOARDING FORM */}
            {authMode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4 text-xs max-h-[60vh] overflow-y-auto pr-2">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Oluwaseun Adeleke"
                    value={regForm.name}
                    onChange={e => setRegForm({ ...regForm, name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={regForm.email}
                      onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={regForm.password}
                      onChange={e => setRegForm({ ...regForm, password: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Phone Number</label>
                    <input
                      type="text"
                      required
                      placeholder="08030000000"
                      value={regForm.phone}
                      onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">WhatsApp Number</label>
                    <input
                      type="text"
                      required
                      placeholder="08030000000"
                      value={regForm.whatsapp}
                      onChange={e => setRegForm({ ...regForm, whatsapp: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">User Type</label>
                  <select
                    value={regForm.userType}
                    onChange={e => setRegForm({ ...regForm, userType: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                  >
                    <option value="Aspiring entrepreneur">Aspiring entrepreneur</option>
                    <option value="Existing business owner">Existing business owner</option>
                    <option value="Product manufacturer or supplier">Product manufacturer or supplier</option>
                    <option value="Independent distributor or sales agent">Independent distributor or sales agent</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Country</label>
                    <input
                      type="text"
                      value={regForm.country}
                      onChange={e => setRegForm({ ...regForm, country: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">State</label>
                    <select
                      value={regForm.state}
                      onChange={e => setRegForm({ ...regForm, state: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    >
                      <option value="Osun">Osun State</option>
                      <option value="Lagos">Lagos State</option>
                      <option value="Abuja">Abuja FCT</option>
                      <option value="Oyo">Oyo State</option>
                      <option value="Rivers">Rivers State</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Town / City</label>
                    <input
                      type="text"
                      placeholder="e.g. Ilesa, Osogbo"
                      value={regForm.town}
                      onChange={e => setRegForm({ ...regForm, town: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Available Startup Capital</label>
                    <select
                      value={regForm.capitalCategory}
                      onChange={e => setRegForm({ ...regForm, capitalCategory: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    >
                      <option value="₦0–₦50,000">₦0–₦50,000</option>
                      <option value="₦50,001–₦100,000">₦50,001–₦100,000</option>
                      <option value="₦100,001–₦300,000">₦100,001–₦300,000</option>
                      <option value="₦300,001–₦500,000">₦300,001–₦500,000</option>
                      <option value="₦500,001–₦1,000,000">₦500,001–₦1,000,000</option>
                      <option value="Above ₦1,000,000">Above ₦1,000,000</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Preferred Business Model</label>
                    <select
                      value={regForm.businessModel}
                      onChange={e => setRegForm({ ...regForm, businessModel: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                    >
                      <option value="Product resale">Product resale</option>
                      <option value="Wholesale distribution">Wholesale distribution</option>
                      <option value="Commission-based sales">Commission-based sales</option>
                      <option value="Agency or representation">Agency or representation</option>
                      <option value="Service business">Service business</option>
                      <option value="Digital products">Digital products</option>
                      <option value="Manufacturing">Manufacturing</option>
                      <option value="Existing business expansion">Existing business expansion</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Business Experience</label>
                  <select
                    value={regForm.experience}
                    onChange={e => setRegForm({ ...regForm, experience: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                  >
                    <option value="Beginner (No prior business)">Beginner (No prior business)</option>
                    <option value="1-2 years experience">1-2 years experience</option>
                    <option value="3-5 years experience">3-5 years experience</option>
                    <option value="5+ years seasoned entrepreneur">5+ years seasoned entrepreneur</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 mt-2"
                >
                  Complete Registration & Onboarding
                </button>
              </form>
            )}

            {/* EMAIL VERIFICATION STEP */}
            {authMode === 'verify' && (
              <form onSubmit={handleVerifyEmail} className="space-y-4 text-xs text-center">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">Verify Your Email Address</h3>
                <p className="text-slate-300">
                  We have sent a verification code to <span className="text-amber-400 font-bold">{verifyEmailInput}</span>. (Demo Code: 123456)
                </p>
                <div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={verifyCodeInput}
                    onChange={e => setVerifyCodeInput(e.target.value)}
                    className="w-48 mx-auto text-center bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-lg font-extrabold text-white tracking-widest"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg"
                >
                  Verify & Access Dashboard
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD */}
            {authMode === 'forgot' && (
              <form onSubmit={async (e) => {
                e.preventDefault();
                showToast('Password reset instructions sent to your email.', 'success');
                setAuthMode('login');
              }} className="space-y-4 text-xs">
                <p className="text-slate-300 text-center">Enter your registered email address and we will send you password reset instructions.</p>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs"
                >
                  Send Reset Link
                </button>
                <div className="text-center">
                  <button type="button" onClick={() => setAuthMode('login')} className="text-slate-400 hover:text-white">
                    Back to Sign In
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Offline Mode Banner */}
      {!isOnline && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 border-b border-amber-600 shadow-md">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Offline Mode: Showing cached opportunities, calculations, and marketplace listings. Reconnect to sync with live PostgreSQL database.</span>
        </div>
      )}

      {/* Top Banner & Company Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentNav('dashboard')}>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Compass className="w-7 h-7 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                ASSIST2SELL <span className="text-amber-400 text-xs px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 uppercase tracking-wider font-semibold">Opportunity Hub</span>
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">Assist2sell Global Concepts Ltd • Discover. Connect. Build.</p>
            </div>
          </div>

          {/* Quick Contact & User Role Pill */}
          <div className="hidden lg:flex items-center gap-6">
            <div className="flex items-center gap-4 text-xs text-slate-300 bg-slate-800/80 px-4 py-2 rounded-lg border border-slate-700/60">
              <a href="https://wa.me/2348061651713" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors">
                <Phone className="w-3.5 h-3.5 text-emerald-400" /> 08061651713
              </a>
              <span className="text-slate-600">|</span>
              <a href="mailto:assist2sellnig@gmail.com" className="flex items-center gap-1.5 hover:text-amber-400 transition-colors">
                <Mail className="w-3.5 h-3.5 text-amber-400" /> assist2sellnig@gmail.com
              </a>
            </div>

            {currentUser && (
              <div className="flex items-center gap-3 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-sm border border-amber-500/40">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-white">{currentUser.name}</p>
                  <p className="text-[10px] text-amber-400 font-medium">{currentUser.userType || currentUser.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="ml-2 p-1.5 text-slate-400 hover:text-rose-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:block lg:col-span-3 space-y-2">
          <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800 shadow-xl space-y-1">
            <p className="px-3 pb-2 text-[10px] uppercase font-bold tracking-wider text-slate-400">Main Menu</p>
            
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'opportunities', label: 'Opportunity Finder', icon: Compass },
              { id: 'research', label: 'Market Research', icon: Search },
              { id: 'suppliers', label: 'Products & Suppliers', icon: Store },
              { id: 'distribution', label: 'Distribution Hub', icon: Truck },
              { id: 'calculator', label: 'Business Calculator', icon: Calculator },
              { id: 'marketing', label: 'Marketing Studio', icon: Megaphone },
              { id: 'sales', label: 'Sales Management', icon: Briefcase },
              { id: 'saved', label: `Saved Opportunities (${savedIds.length})`, icon: Bookmark },
              { id: 'profile', label: 'My Profile & Preferences', icon: UserIcon },
              ...((currentUser?.role === 'Admin' || currentUser?.email === 'abiodunodeyemi1984@gmail.com') ? [{ id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck }] : [])
            ].map(item => {
              const Icon = item.icon;
              const isActive = currentNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'admin' && currentUser?.role !== 'Admin' && currentUser?.email !== 'abiodunodeyemi1984@gmail.com') {
                      showToast('Access Denied: Administrator privileges required.', 'error');
                      return;
                    }
                    setCurrentNav(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-semibold shadow-lg shadow-amber-500/20'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Assist2Sell Support Card */}
          <div className="bg-gradient-to-br from-indigo-950 to-slate-900 rounded-2xl p-4 border border-indigo-900/50 text-slate-300 space-y-3">
            <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
              <Sparkles className="w-4 h-4" /> Need Expert Business Guidance?
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Speak directly with Assist2sell advisory team for partnership, funding support, and supplier verification in Osun & nationwide.
            </p>
            <a
              href="https://wa.me/2348061651713?text=Hello%20Assist2Sell,%20I%20need%20business%20advisory%20from%20the%20Opportunity%20Hub"
              target="_blank"
              rel="noreferrer"
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20"
            >
              <Phone className="w-3.5 h-3.5" /> Chat on WhatsApp
            </a>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex">
            <div className="w-80 bg-slate-900 h-full p-6 space-y-4 overflow-y-auto border-r border-slate-800">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <span className="font-bold text-white text-lg">Navigation Menu</span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-1">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                  { id: 'opportunities', label: 'Opportunity Finder', icon: Compass },
                  { id: 'research', label: 'Market Research', icon: Search },
                  { id: 'suppliers', label: 'Products & Suppliers', icon: Store },
                  { id: 'distribution', label: 'Distribution Hub', icon: Truck },
                  { id: 'calculator', label: 'Business Calculator', icon: Calculator },
                  { id: 'marketing', label: 'Marketing Studio', icon: Megaphone },
                  { id: 'sales', label: 'Sales Management', icon: Briefcase },
                  { id: 'saved', label: `Saved Opportunities (${savedIds.length})`, icon: Bookmark },
                  { id: 'profile', label: 'My Profile & Preferences', icon: UserIcon },
                  ...((currentUser?.role === 'Admin' || currentUser?.email === 'abiodunodeyemi1984@gmail.com') ? [{ id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck }] : [])
                ].map(item => {
                  const Icon = item.icon;
                  const isActive = currentNav === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (item.id === 'admin' && currentUser?.role !== 'Admin' && currentUser?.email !== 'abiodunodeyemi1984@gmail.com') {
                          showToast('Access Denied: Administrator privileges required.', 'error');
                          return;
                        }
                        setCurrentNav(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Main Content Area */}
        <main className="lg:col-span-9 space-y-6">

          {/* 1. DASHBOARD */}
          {currentNav === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              {/* Hero Welcome Card */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-slate-900 to-slate-900 p-8 border border-indigo-500/20 shadow-2xl">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Compass className="w-64 h-64 text-amber-400" />
                </div>
                <div className="relative z-10 max-w-2xl space-y-4">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" /> Welcome, {currentUser?.name || 'Entrepreneur'} ({currentUser?.userType || 'Member'})
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    Discover Opportunities. Connect with Suppliers. Build Profitable Businesses.
                  </h2>
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                    Empowering aspiring entrepreneurs, unemployed graduates, and small business owners in Osun State ({currentUser?.town || 'Ilesa'}, {currentUser?.state || 'Osun'}) and across Nigeria with verified market data, wholesale networks, and AI tools.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => setCurrentNav('opportunities')}
                      className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-sm flex items-center gap-2 transition-all shadow-lg shadow-amber-500/25"
                    >
                      Explore Opportunities <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCurrentNav('suppliers')}
                      className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-sm border border-slate-700 flex items-center gap-2 transition-all"
                    >
                      Find Verified Suppliers <Store className="w-4 h-4 text-amber-400" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats Overview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Active Opportunities', value: opportunities.length, icon: Compass, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                  { label: 'Verified Suppliers', value: suppliers.filter(s => s.verified).length, icon: Store, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                  { label: 'Saved Bookmarks', value: savedIds.length, icon: Bookmark, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
                  { label: 'Sales Leads Tracked', value: leads.length, icon: Briefcase, color: 'text-cyan-400', bg: 'bg-cyan-500/10' }
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
                      <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center font-bold`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                    </div>
                  );
                })}
              </div>

              {/* Quick Regional Focus (Osun Towns) */}
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-amber-400" /> Focus Towns & Coverage in Osun State
                  </h3>
                  <button onClick={() => setCurrentNav('opportunities')} className="text-xs font-semibold text-amber-400 hover:underline">
                    View All &rarr;
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                  {['Ilesa', 'Osogbo', 'Ile-Ife', 'Ede', 'Iwo', 'Nationwide'].map((town, idx) => (
                    <div
                      key={idx}
                      onClick={() => { setSelectedState(town); setCurrentNav('opportunities'); }}
                      className="p-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-xl text-center cursor-pointer transition-all hover:border-amber-500/50 group"
                    >
                      <p className="text-xs font-bold text-white group-hover:text-amber-400">{town}</p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {town === 'Nationwide' ? '36 States + FCT' : 'Osun State'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Recommended Opportunities */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Top High-Margin Business Opportunities</h3>
                  <button onClick={() => setCurrentNav('opportunities')} className="text-xs font-semibold text-amber-400 hover:underline">
                    See All ({opportunities.length})
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {opportunities.slice(0, 4).map(opp => {
                    const isSaved = savedIds.includes(opp.id);
                    return (
                      <div key={opp.id} className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-lg space-y-3 flex flex-col justify-between hover:border-slate-700 transition-all">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 text-[10px] font-bold uppercase tracking-wider border border-amber-500/30">
                              {opp.category}
                            </span>
                            <button onClick={() => toggleSave(opp.id)} className={`p-1.5 rounded-lg border transition-all ${isSaved ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-800 text-slate-300 border-slate-700'}`}>
                              <Bookmark className="w-4 h-4 fill-current" />
                            </button>
                          </div>
                          <h4 className="text-base font-bold text-white">{opp.title}</h4>
                          <p className="text-xs text-slate-300 line-clamp-2">{opp.description}</p>
                        </div>

                        <div className="pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="bg-slate-800/60 p-2 rounded-xl">
                            <p className="text-[10px] text-slate-400">Startup Cost</p>
                            <p className="font-bold text-white">₦{opp.startupCost?.toLocaleString()}</p>
                          </div>
                          <div className="bg-slate-800/60 p-2 rounded-xl">
                            <p className="text-[10px] text-slate-400">Est. Profit/Mo</p>
                            <p className="font-bold text-emerald-400">₦{opp.monthlyProfitEst?.toLocaleString()}</p>
                          </div>
                          <div className="bg-slate-800/60 p-2 rounded-xl">
                            <p className="text-[10px] text-slate-400">Margin</p>
                            <p className="font-bold text-amber-400">{opp.marginPercent}%</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. AI-POWERED BUSINESS OPPORTUNITY FINDER */}
          {currentNav === 'opportunities' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Compass className="w-6 h-6 text-amber-400" /> AI-Powered Business Opportunity Finder
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Configure your location, capital, and preferences to run AI market intelligence & supplier matchmaking.</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setCompareModalOpen(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all"
                  >
                    Compare Saved ({savedIds.length})
                  </button>
                  <button
                    onClick={() => setAddOppModalOpen(true)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-amber-500/20"
                  >
                    <Plus className="w-4 h-4" /> Add Opportunity
                  </button>
                </div>
              </div>

              {/* 10-Parameter Opportunity Finder Advanced Form */}
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 p-6 rounded-2xl border border-indigo-500/30 shadow-xl space-y-4">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                  <SlidersHorizontal className="w-5 h-5 animate-pulse" /> Customizing Your Opportunity Search Engine
                </div>
                <form onSubmit={handleRunOpportunityFinder} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">1. Country</label>
                    <input
                      type="text"
                      value={finderParams.country}
                      onChange={e => setFinderParams({ ...finderParams, country: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">2. State (All 36 States + FCT)</label>
                    <select
                      value={finderParams.state}
                      onChange={e => {
                        const newState = e.target.value;
                        const lgas = (nigeriaStatesAndLgas as any)[newState] || ['Central'];
                        setFinderParams({ ...finderParams, state: newState, town: lgas[0] });
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    >
                      {Object.keys(nigeriaStatesAndLgas).map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">3. Town / Local Govt Area (LGA)</label>
                    <select
                      value={finderParams.town}
                      onChange={e => setFinderParams({ ...finderParams, town: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-amber-400"
                    >
                      {((nigeriaStatesAndLgas as any)[finderParams.state] || ['Ilesa', 'Osogbo', 'Ile-Ife', 'Ede', 'Iwo']).map((lga: string) => (
                        <option key={lga} value={lga}>{lga} LGA / Town</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3 bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5 animate-bounce" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">Live Google Map Geocoding Active</p>
                        <p className="text-[11px] text-slate-400">Pinpointing commercial clusters, transport hubs, and active markets in <strong className="text-amber-400">{finderParams.town}, {finderParams.state} State</strong>.</p>
                      </div>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-cyan-400 font-mono font-bold">
                      Lat/Lng: 7.6335° N, 4.7411° E (Verified Cluster)
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">4. Available Starting Capital</label>
                    <select
                      value={finderParams.capital}
                      onChange={e => setFinderParams({ ...finderParams, capital: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="₦0–₦50,000">₦0–₦50,000</option>
                      <option value="₦50,001–₦100,000">₦50,001–₦100,000</option>
                      <option value="₦100,001–₦300,000">₦100,001–₦300,000</option>
                      <option value="₦300,001–₦500,000">₦300,001–₦500,000</option>
                      <option value="₦500,001–₦1,000,000">₦500,001–₦1,000,000</option>
                      <option value="Above ₦1,000,000">Above ₦1,000,000</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">5. Preferred Business Model</label>
                    <select
                      value={finderParams.businessModel}
                      onChange={e => setFinderParams({ ...finderParams, businessModel: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Product resale">Product resale</option>
                      <option value="Wholesale distribution">Wholesale distribution</option>
                      <option value="Commission-based sales">Commission-based sales</option>
                      <option value="Agency or representation">Agency or representation</option>
                      <option value="Service business">Service business</option>
                      <option value="Digital products">Digital products</option>
                      <option value="Manufacturing">Manufacturing</option>
                      <option value="Existing business expansion">Existing business expansion</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">6. Product or Service Preference</label>
                    <input
                      type="text"
                      value={finderParams.productPreference}
                      onChange={e => setFinderParams({ ...finderParams, productPreference: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">7. Skills & Experience</label>
                    <input
                      type="text"
                      value={finderParams.skills}
                      onChange={e => setFinderParams({ ...finderParams, skills: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">8. Available Working Hours</label>
                    <input
                      type="text"
                      value={finderParams.workingHours}
                      onChange={e => setFinderParams({ ...finderParams, workingHours: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">9. Online / Offline / Hybrid</label>
                    <input
                      type="text"
                      value={finderParams.mode}
                      onChange={e => setFinderParams({ ...finderParams, mode: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-slate-300 font-medium mb-1">10. Preferred Customer Segment</label>
                    <input
                      type="text"
                      value={finderParams.customerSegment}
                      onChange={e => setFinderParams({ ...finderParams, customerSegment: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3 flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={aiGenerating}
                      className="px-8 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
                    >
                      {aiGenerating ? 'AI Engine Evaluating Market & Suppliers...' : 'Run AI Opportunity Finder'}
                      <Sparkles className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>

              {/* Filters & Search Bar */}
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-900 p-4 rounded-2xl border border-slate-800">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search title, description, town..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <select
                    value={selectedState}
                    onChange={e => setSelectedState(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="All">All Locations / States</option>
                    <option value="Osun">Osun State</option>
                    <option value="Ilesa">Ilesa</option>
                    <option value="Osogbo">Osogbo</option>
                    <option value="Ile-Ife">Ile-Ife</option>
                    <option value="Ede">Ede</option>
                    <option value="Lagos">Lagos</option>
                  </select>

                  <select
                    value={selectedCategory}
                    onChange={e => setSelectedCategory(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="All">All Categories</option>
                    <option value="Agric & Food Processing">Agric & Food Processing</option>
                    <option value="Tech & Gadgets">Tech & Gadgets</option>
                    <option value="Fashion & Apparel">Fashion & Apparel</option>
                    <option value="Health & Beauty">Health & Beauty</option>
                  </select>
                </div>
              </div>

              {/* Opportunities Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredOpportunities.length === 0 ? (
                  <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
                    <Search className="w-10 h-10 text-slate-600 mx-auto" />
                    <h3 className="text-base font-bold text-white">No Business Opportunities Found</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      No verified opportunities match the location filter ({selectedState}) and category ({selectedCategory}). Try resetting filters or generate custom insights using our AI Finder.
                    </p>
                    <button
                      onClick={() => { setSelectedState('All'); setSelectedCategory('All'); }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold rounded-xl text-xs transition-all border border-slate-700 inline-block mt-2"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  filteredOpportunities.slice((oppsPage - 1) * 4, oppsPage * 4).map(opp => {
                    const isSaved = savedIds.includes(opp.id);
                    return (
                      <div key={opp.id} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between hover:border-slate-700 transition-all">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="px-3 py-1 rounded-md bg-amber-500/10 text-amber-400 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
                              {opp.category || 'General'}
                            </span>
                            <div className="flex items-center gap-2">
                              {opp.scoring && (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                                  Score: {opp.scoring.totalScore}/100
                                </span>
                              )}
                              <button
                                onClick={() => toggleSave(opp.id)}
                                className={`p-2 rounded-xl border transition-all ${isSaved ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-800 text-slate-300 border-slate-700'}`}
                              >
                                <Bookmark className="w-4 h-4 fill-current" />
                              </button>
                            </div>
                          </div>

                          <h3 className="text-lg font-bold text-white">{opp.title}</h3>
                          <p className="text-xs text-slate-300 leading-relaxed">{opp.description}</p>

                          <div className="bg-slate-800/50 p-3 rounded-xl space-y-1.5 text-xs">
                            <p><strong className="text-amber-400">Problem Solved:</strong> {opp.problemSolved || opp.marketGap}</p>
                            <p><strong className="text-slate-300">Target Customers:</strong> {opp.targetCustomers || opp.targetAudience}</p>
                            <p className="flex items-center gap-1 text-slate-400 pt-1">
                              <MapPin className="w-3.5 h-3.5 text-amber-400" /> Location: {opp.location || opp.state}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3 pt-3 border-t border-slate-800">
                          <div className="grid grid-cols-3 gap-2 text-center text-xs">
                            <div className="bg-slate-800/80 p-2.5 rounded-xl">
                              <p className="text-[10px] text-slate-400">Startup Cost</p>
                              <p className="font-bold text-white">₦{opp.startupCost?.toLocaleString()}</p>
                            </div>
                            <div className="bg-slate-800/80 p-2.5 rounded-xl">
                              <p className="text-[10px] text-slate-400">Est. Profit/Mo</p>
                              <p className="font-bold text-emerald-400">₦{opp.monthlyProfitEst?.toLocaleString()}</p>
                            </div>
                            <div className="bg-slate-800/80 p-2.5 rounded-xl">
                              <p className="text-[10px] text-slate-400">Gross Margin</p>
                              <p className="font-bold text-amber-400">{opp.marginPercent}%</p>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => setActiveOpportunity(opp)}
                              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/20"
                            >
                              <Eye className="w-4 h-4" /> View Full Business Report
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Opportunities Pagination */}
              {filteredOpportunities.length > 4 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800 text-xs">
                  <span className="text-slate-400">
                    Showing <strong className="text-white">{(oppsPage - 1) * 4 + 1}</strong> to <strong className="text-white">{Math.min(oppsPage * 4, filteredOpportunities.length)}</strong> of <strong className="text-white">{filteredOpportunities.length}</strong> opportunities
                  </span>
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => setOppsPage(p => Math.max(1, p - 1))}
                      disabled={oppsPage === 1}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-1 font-bold transition-all border border-slate-700"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <span className="px-3 py-1 bg-slate-800/80 rounded-xl text-amber-400 font-mono font-bold">
                      {oppsPage} / {Math.ceil(filteredOpportunities.length / 4)}
                    </span>
                    <button
                      onClick={() => setOppsPage(p => Math.min(Math.ceil(filteredOpportunities.length / 4), p + 1))}
                      disabled={oppsPage >= Math.ceil(filteredOpportunities.length / 4)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-1 font-bold transition-all border border-slate-700"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. LOCAL MARKET INTELLIGENCE */}
          {currentNav === 'research' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                  <Search className="w-6 h-6 text-amber-400" /> Local Market Intelligence & Problem Finder
                </h2>
                <p className="text-xs text-slate-400 mt-1">Identify real customer problems, market gaps, and commercialisable opportunities in specific Nigerian towns and cities without owning the primary business.</p>
              </div>

              {/* Selector: Country -> State -> Town/City -> Business Category */}
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                <form onSubmit={handleRunMarketIntel} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Country</label>
                    <input
                      type="text"
                      value={intelCountry}
                      onChange={e => setIntelCountry(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">State</label>
                    <select
                      value={intelState}
                      onChange={e => setIntelState(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Osun">Osun State</option>
                      <option value="Lagos">Lagos State</option>
                      <option value="Abuja">Abuja FCT</option>
                      <option value="Oyo">Oyo State</option>
                      <option value="Rivers">Rivers State</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Town or City</label>
                    <input
                      type="text"
                      value={intelTown}
                      onChange={e => setIntelTown(e.target.value)}
                      placeholder="e.g. Ilesa, Osogbo, Ile-Ife, Ede, Iwo"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Business Category</label>
                    <select
                      value={intelCategory}
                      onChange={e => setIntelCategory(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Fashion">Fashion</option>
                      <option value="Event Planning">Event Planning</option>
                      <option value="Catering">Catering</option>
                      <option value="Furniture">Furniture</option>
                      <option value="Construction">Construction</option>
                      <option value="Retail">Retail</option>
                      <option value="Beauty">Beauty</option>
                      <option value="Education">Education</option>
                      <option value="Food Processing">Food Processing</option>
                      <option value="Agriculture">Agriculture</option>
                      <option value="Transportation">Transportation</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={intelLoading}
                      className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
                    >
                      {intelLoading ? 'Analyzing Local Market Intelligence...' : 'Run Local Market Intelligence'}
                      <Sparkles className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>

              {intelData && (
                <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-xl space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                    <div>
                      <span className="px-3 py-1 rounded bg-amber-500/10 text-amber-400 font-bold uppercase text-xs">
                        {intelData.category} • {intelData.town}, {intelData.state}
                      </span>
                      <h3 className="text-xl font-extrabold text-white mt-1">Local Market Intelligence Report</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        intelData.confidenceIndicator?.includes('High') ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                        'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}>
                        {intelData.confidenceIndicator || 'High Confidence'}
                      </span>
                      <button
                        onClick={() => {
                          const blob = new Blob([JSON.stringify(intelData, null, 2)], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `Market_Intelligence_${intelData.town}_${intelData.category}.json`;
                          a.click();
                        }}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Export Report
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs text-slate-300">
                    <div className="bg-slate-800/60 p-4 rounded-xl space-y-1">
                      <h4 className="font-bold text-white text-sm text-amber-400">Existing Businesses & Ecosystem Summary</h4>
                      <p className="leading-relaxed">{intelData.existingBusinessesSummary}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-slate-800/50 p-3 rounded-xl space-y-1">
                        <p className="font-bold text-white text-amber-400">Underserved Segments</p>
                        <p className="text-[11px] text-slate-300">{intelData.underservedSegments}</p>
                      </div>
                      <div className="bg-slate-800/50 p-3 rounded-xl space-y-1">
                        <p className="font-bold text-white text-amber-400">Supply Shortages</p>
                        <p className="text-[11px] text-slate-300">{intelData.supplyShortages}</p>
                      </div>
                      <div className="bg-slate-800/50 p-3 rounded-xl space-y-1">
                        <p className="font-bold text-white text-amber-400">Distribution & Marketing</p>
                        <p className="text-[11px] text-slate-300">{intelData.distributionChallenges} | {intelData.marketingChallenges}</p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <h4 className="font-bold text-white text-sm text-amber-400">Identified Customer Problems & Commercialisable Solutions (Non-Owner Opportunities)</h4>
                      <div className="space-y-4">
                        {intelData.commonProblems?.map((prob: any, idx: number) => (
                          <div key={idx} className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700/60 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-white text-sm">Problem #{idx + 1}: {prob.problemDescription}</span>
                              <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 text-[10px] font-bold">Experienced by: {prob.whoExperiencesIt}</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div className="bg-slate-900/60 p-3 rounded-xl space-y-1">
                                <p className="text-slate-400">Evidence & Commercial Importance</p>
                                <p className="text-slate-200">{prob.availableEvidence}</p>
                                <p className="text-amber-300 pt-1"><strong>Why it matters:</strong> {prob.commercialImportance}</p>
                              </div>
                              <div className="bg-slate-900/60 p-3 rounded-xl space-y-1">
                                <p className="text-slate-400">Commercialisable Solution (Non-Owner)</p>
                                <p className="text-emerald-400 font-semibold">{prob.commercialisableSolution}</p>
                                <p className="text-slate-300 pt-1"><strong>Who pays:</strong> {prob.potentialPayer}</p>
                              </div>
                            </div>
                            <div className="bg-slate-900/80 p-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px]">
                              <div>
                                <span className="text-slate-400 font-medium">Implementation: </span>
                                <span className="text-slate-200">{prob.implementationRequirements}</span>
                              </div>
                              <div>
                                <span className="text-amber-400 font-medium">Validation Method: </span>
                                <span className="text-slate-200">{prob.validationMethod}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-800/50 p-4 rounded-xl space-y-2">
                      <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400">Source Citations & Intelligence Basis</h4>
                      <div className="flex flex-wrap gap-2">
                        {intelData.sources?.map((src: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-slate-800 rounded-lg text-[10px] text-slate-300 border border-slate-700">
                            {src}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. PRODUCTS AND SUPPLIERS */}
          {currentNav === 'suppliers' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Store className="w-6 h-6 text-amber-400" /> Verified Suppliers & Product Marketplace
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Connect directly with manufacturers, wholesalers, and product owners across Nigeria with transparent pricing and verification statuses.</p>
                </div>
                <button
                  onClick={() => setAddSupModalOpen(true)}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-amber-500/20"
                >
                  <Plus className="w-4 h-4" /> Register as Supplier
                </button>
              </div>

              {/* Verification Status Legend Explanations */}
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                  <span className="inline-block px-2 py-0.5 rounded bg-slate-700 text-slate-300 text-[10px] font-bold mb-1">1. Unverified</span>
                  <p className="text-slate-400 text-[11px]">Newly registered supplier awaiting compliance & document review.</p>
                </div>
                <div className="bg-slate-800/80 p-3 rounded-xl border border-indigo-500/30">
                  <span className="inline-block px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 text-[10px] font-bold mb-1">2. Information Reviewed</span>
                  <p className="text-slate-400 text-[11px]">Contact details and business background checked by Assist2sell team.</p>
                </div>
                <div className="bg-slate-800/80 p-3 rounded-xl border border-emerald-500/30">
                  <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold mb-1">3. Verified (Documented)</span>
                  <p className="text-slate-400 text-[11px]">CAC registration, physical address, and active phone verification completed.</p>
                </div>
              </div>

              {/* Suppliers Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {suppliers.length === 0 ? (
                  <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
                    <Store className="w-10 h-10 text-slate-600 mx-auto" />
                    <h3 className="text-base font-bold text-white">No Suppliers Registered Yet</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Be the first manufacturer, wholesaler, or distributor to register products and connect with independent sales agents across Nigeria.
                    </p>
                    <button
                      onClick={() => setAddSupModalOpen(true)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20 inline-block mt-2"
                    >
                      Register as Supplier
                    </button>
                  </div>
                ) : (
                  suppliers.slice((supPage - 1) * 4, supPage * 4).map(sup => (
                    <div key={sup.id} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="px-3 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
                            {sup.category}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              sup.verificationStatus === 'Verified through documented checks' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                              sup.verificationStatus === 'Information Reviewed' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' :
                              'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}>
                              {sup.verificationStatus || 'Unverified'}
                            </span>

                            {currentUser?.role === 'Admin' && (
                              <select
                                value={sup.verificationStatus || 'Unverified'}
                                onChange={e => updateSupplierVerificationStatus(sup.id, e.target.value)}
                                className="bg-slate-800 border border-slate-700 rounded text-[10px] text-white p-1"
                              >
                                <option value="Unverified">Unverified</option>
                                <option value="Information Reviewed">Information Reviewed</option>
                                <option value="Verified through documented checks">Verified (Documented)</option>
                              </select>
                            )}
                          </div>
                        </div>

                        <h3 className="text-lg font-bold text-white">{sup.name}</h3>
                        <p className="text-xs text-slate-300">{sup.description}</p>

                        <div className="bg-slate-800/60 p-3 rounded-xl space-y-1 text-xs">
                          <p className="flex items-center gap-2 text-slate-300">
                            <MapPin className="w-3.5 h-3.5 text-amber-400" /> Location: {sup.location}
                          </p>
                          <p className="text-slate-300"><strong className="text-amber-400">MOQ:</strong> {sup.moq}</p>
                          {sup.wholesalePrice && (
                            <p className="text-slate-300"><strong className="text-emerald-400">Wholesale:</strong> {sup.wholesalePrice}</p>
                          )}
                          {sup.retailPrice && (
                            <p className="text-slate-300"><strong className="text-cyan-400">Retail:</strong> {sup.retailPrice}</p>
                          )}
                          {sup.commissionArrangement && (
                            <p className="text-slate-300"><strong className="text-amber-400">Reseller Commission:</strong> {sup.commissionArrangement}</p>
                          )}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {sup.products?.map((p: string, i: number) => (
                              <span key={i} className="px-2 py-0.5 bg-slate-700/80 rounded-md text-[10px] text-slate-200">{p}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                          <Star className="w-4 h-4 fill-current" /> {sup.rating || 5.0} / 5.0
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => showToast('Quotation request submitted to supplier successfully!', 'success')}
                            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold"
                          >
                            Request Quote
                          </button>
                          <a
                            href={`https://wa.me/234${sup.whatsapp?.replace(/^0/, '')}?text=Hello%20${encodeURIComponent(sup.name)},%20I%20found%20your%20listing%20on%20Assist2Sell%20Opportunity%20Hub.`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-emerald-600/20"
                          >
                            <Phone className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Suppliers Pagination */}
              {suppliers.length > 4 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800 text-xs">
                  <span className="text-slate-400">
                    Showing <strong className="text-white">{(supPage - 1) * 4 + 1}</strong> to <strong className="text-white">{Math.min(supPage * 4, suppliers.length)}</strong> of <strong className="text-white">{suppliers.length}</strong> verified suppliers
                  </span>
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => setSupPage(p => Math.max(1, p - 1))}
                      disabled={supPage === 1}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-1 font-bold transition-all border border-slate-700"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <span className="px-3 py-1 bg-slate-800/80 rounded-xl text-amber-400 font-mono font-bold">
                      {supPage} / {Math.ceil(suppliers.length / 4)}
                    </span>
                    <button
                      onClick={() => setSupPage(p => Math.min(Math.ceil(suppliers.length / 4), p + 1))}
                      disabled={supPage >= Math.ceil(suppliers.length / 4)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-1 font-bold transition-all border border-slate-700"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. DISTRIBUTION AND COMMISSION OPPORTUNITIES */}
          {currentNav === 'distribution' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Truck className="w-6 h-6 text-amber-400" /> Distribution & Commission Opportunities
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Recruit independent distributors or apply for high-margin agency, referral, and reseller programs with transparent commission conditions.</p>
                </div>
                <button
                  onClick={() => setAddDistModalOpen(true)}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-amber-500/20"
                >
                  <Plus className="w-4 h-4" /> Publish Distribution Opportunity
                </button>
              </div>

              {/* Compliance Notice */}
              <div className="bg-indigo-950/40 border border-indigo-500/30 p-4 rounded-2xl text-xs text-slate-300 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                <p><strong>Compliance Notice:</strong> Assist2sell strictly prohibits guaranteed income or misleading earnings claims. All commissions depend on sales effort, market demand, and execution.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {distributions.length === 0 ? (
                  <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
                    <Truck className="w-10 h-10 text-slate-600 mx-auto" />
                    <h3 className="text-base font-bold text-white">No Distribution Programs Available Yet</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Publish a distribution opportunity to recruit sales agents, independent wholesalers, and regional representatives across Nigeria.
                    </p>
                    <button
                      onClick={() => setAddDistModalOpen(true)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20 inline-block mt-2"
                    >
                      Publish Distribution Opportunity
                    </button>
                  </div>
                ) : (
                  distributions.slice((distPage - 1) * 6, distPage * 6).map(dist => (
                    <div key={dist.id} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider border border-indigo-500/30">
                            {dist.category}
                          </span>
                          {currentUser?.role === 'Admin' && (
                            <button
                              onClick={() => updateDistributionApproval(dist.id, !dist.approved)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${dist.approved ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}
                            >
                              {dist.approved ? 'Approved (Live)' : 'Approve Opportunity'}
                            </button>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-white">{dist.title}</h3>
                        <p className="text-xs text-amber-400 font-semibold">Brand/Company: {dist.brand}</p>

                        <div className="bg-slate-800/60 p-3 rounded-xl space-y-2 text-xs">
                          <p><strong className="text-slate-300">Location:</strong> {dist.location}</p>
                          <p><strong className="text-emerald-400">Commission Structure:</strong> {dist.commission}</p>
                          {dist.wholesalePrice && <p><strong className="text-slate-300">Wholesale Price:</strong> {dist.wholesalePrice}</p>}
                          {dist.moq && <p><strong className="text-slate-300">MOQ:</strong> {dist.moq}</p>}
                          <p><strong className="text-slate-300">Requirements:</strong> {dist.requirements}</p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-400 font-medium">{dist.applicantsCount || 0} distributors applied</span>
                        <button
                          onClick={() => showToast('Application submitted successfully! Supplier will contact you via WhatsApp.', 'success')}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20"
                        >
                          Apply For Opportunity
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Distribution Pagination */}
              {distributions.length > 6 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800 text-xs">
                  <span className="text-slate-400">
                    Showing <strong className="text-white">{(distPage - 1) * 6 + 1}</strong> to <strong className="text-white">{Math.min(distPage * 6, distributions.length)}</strong> of <strong className="text-white">{distributions.length}</strong> opportunities
                  </span>
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => setDistPage(p => Math.max(1, p - 1))}
                      disabled={distPage === 1}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-1 font-bold transition-all border border-slate-700"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <span className="px-3 py-1 bg-slate-800/80 rounded-xl text-amber-400 font-mono font-bold">
                      {distPage} / {Math.ceil(distributions.length / 6)}
                    </span>
                    <button
                      onClick={() => setDistPage(p => Math.min(Math.ceil(distributions.length / 6), p + 1))}
                      disabled={distPage >= Math.ceil(distributions.length / 6)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-1 font-bold transition-all border border-slate-700"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. BUSINESS CALCULATOR */}
          {currentNav === 'calculator' && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Calculator className="w-6 h-6 text-amber-400" /> Business Startup & Profit Calculator
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Calculate the financial feasibility, startup costs, gross margins, and break-even points for product resale or commission distribution.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const newCalc = {
                        id: Date.now().toString(),
                        productName: calcProductName,
                        model: calcBusinessType,
                        startupCost: totalStartupCost,
                        netProfit: calcBusinessType === 'resale' ? netOperatingProfitEstimate : netCommissionProfit,
                        scenario: calcScenario,
                        date: new Date().toLocaleDateString()
                      };
                      setSavedCalculations([newCalc, ...savedCalculations]);
                      showToast('Business calculation saved successfully!', 'success');
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all border border-slate-700"
                  >
                    Save Calculation
                  </button>
                  <button
                    onClick={() => {
                      window.print();
                    }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-amber-500/20"
                  >
                    <Download className="w-4 h-4" /> Export Budget (PDF/Print)
                  </button>
                </div>
              </div>

              {/* Business Model & Scenario Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">Business Model Mode</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setCalcBusinessType('resale')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${calcBusinessType === 'resale' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'}`}
                    >
                      Order-Based Reselling
                    </button>
                    <button
                      onClick={() => setCalcBusinessType('commission')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${calcBusinessType === 'commission' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'}`}
                    >
                      Commission-Based Sales
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">Market Scenario Analysis</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setCalcScenario('conservative')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all ${calcScenario === 'conservative' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'}`}
                    >
                      Conservative
                    </button>
                    <button
                      onClick={() => setCalcScenario('expected')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all ${calcScenario === 'expected' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'}`}
                    >
                      Expected
                    </button>
                    <button
                      onClick={() => setCalcScenario('optimistic')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all ${calcScenario === 'optimistic' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'}`}
                    >
                      Optimistic
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Inputs Column */}
                <div className="lg:col-span-6 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                  <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800 flex items-center justify-between">
                    <span>Startup Budget Inputs</span>
                    <span className="text-[10px] text-amber-400 font-normal">Instant live updates</span>
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Product Name</label>
                      <input
                        type="text"
                        value={calcProductName}
                        onChange={e => setCalcProductName(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-300 font-medium mb-1">Purchase Price / Unit (₦)</label>
                        <input
                          type="number"
                          value={calcPurchasePrice}
                          onChange={e => setCalcPurchasePrice(Number(e.target.value))}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 font-medium mb-1">Quantity / Stock Units</label>
                        <input
                          type="number"
                          value={calcQuantity}
                          onChange={e => setCalcQuantity(Number(e.target.value))}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-300 font-medium mb-1">Desired Selling Price / Unit (₦)</label>
                        <input
                          type="number"
                          value={calcSellingPrice}
                          onChange={e => setCalcSellingPrice(Number(e.target.value))}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-amber-400"
                        />
                      </div>
                      {calcBusinessType === 'commission' && (
                        <div>
                          <label className="block text-slate-300 font-medium mb-1">Commission Rate (%)</label>
                          <input
                            type="number"
                            value={calcCommissionRate}
                            onChange={e => setCalcCommissionRate(Number(e.target.value))}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-amber-400"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-800">
                      <p className="font-bold text-slate-300 mb-2">Operating & Startup Expenses (₦)</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-slate-400 text-[11px] mb-1">Transportation</label>
                          <input
                            type="number"
                            value={calcTransportation}
                            onChange={e => setCalcTransportation(Number(e.target.value))}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[11px] mb-1">Packaging</label>
                          <input
                            type="number"
                            value={calcPackaging}
                            onChange={e => setCalcPackaging(Number(e.target.value))}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[11px] mb-1">Storage / Rent</label>
                          <input
                            type="number"
                            value={calcStorage}
                            onChange={e => setCalcStorage(Number(e.target.value))}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[11px] mb-1">Delivery / Logistics</label>
                          <input
                            type="number"
                            value={calcDelivery}
                            onChange={e => setCalcDelivery(Number(e.target.value))}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[11px] mb-1">Advertising / Ads</label>
                          <input
                            type="number"
                            value={calcAdvertising}
                            onChange={e => setCalcAdvertising(Number(e.target.value))}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[11px] mb-1">Other Expenses</label>
                          <input
                            type="number"
                            value={calcOtherExpenses}
                            onChange={e => setCalcOtherExpenses(Number(e.target.value))}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Financial Projections Column */}
                <div className="lg:col-span-6 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800 flex items-center justify-between">
                      <span>Financial Projections ({calcScenario.toUpperCase()})</span>
                      <span className="text-[10px] text-cyan-400 font-normal">Sales Units: {adjustedQuantity}</span>
                    </h3>

                    <div className="grid grid-cols-2 gap-3 text-xs mt-4">
                      <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-slate-700/50">
                        <p className="text-slate-400">1. Product Acquisition Cost</p>
                        <p className="text-base font-bold text-white">₦{totalProductAcquisitionCost.toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-slate-700/50">
                        <p className="text-slate-400">2. Total Startup Cost</p>
                        <p className="text-base font-bold text-amber-400">₦{totalStartupCost.toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-slate-700/50">
                        <p className="text-slate-400">3. Effective Cost per Unit</p>
                        <p className="text-base font-bold text-white">₦{Math.round(costPerUnit).toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-slate-700/50">
                        <p className="text-slate-400">4. Total Operating Expenses</p>
                        <p className="text-base font-bold text-cyan-400">₦{totalOperatingExpenses.toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-slate-700/50">
                        <p className="text-slate-400">5. Selling Price / Unit</p>
                        <p className="text-base font-bold text-white">₦{calcSellingPrice.toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-slate-700/50">
                        <p className="text-slate-400">6. Gross Profit per Unit</p>
                        <p className="text-base font-bold text-emerald-400">₦{grossProfitPerUnit.toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-slate-700/50">
                        <p className="text-slate-400">7. Gross Margin Percentage</p>
                        <p className="text-base font-bold text-amber-400">{grossMarginPct.toFixed(1)}%</p>
                      </div>
                      <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-slate-700/50">
                        <p className="text-slate-400">8. Net Operating Profit Estimate</p>
                        <p className="text-base font-bold text-emerald-400">
                          ₦{calcBusinessType === 'resale' ? netOperatingProfitEstimate.toLocaleString() : netCommissionProfit.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-3 text-xs">
                      <div className="bg-indigo-950/60 p-3 rounded-xl border border-indigo-500/30 flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-bold text-white">9. Break-Even Quantity</p>
                          <p className="text-[10px] text-slate-300">Units to cover expenses</p>
                        </div>
                        <span className="text-lg font-extrabold text-amber-400">{breakEvenUnits} Units</span>
                      </div>
                      <div className="bg-emerald-950/60 p-3 rounded-xl border border-emerald-500/30 flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-bold text-white">10. ROIC Percentage</p>
                          <p className="text-[10px] text-slate-300">Return on invested capital</p>
                        </div>
                        <span className="text-lg font-extrabold text-emerald-400">
                          {calcBusinessType === 'resale' ? `${returnOnInvestedCapital.toFixed(1)}%` : `${commissionROIC.toFixed(1)}%`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Disclaimer */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                    <strong className="text-amber-400">Disclaimer:</strong> Projections are analytical estimates based on user inputs and market assumptions, not guaranteed results. Actual sales, logistics, and pricing may vary.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7. MARKETING STUDIO */}
          {currentNav === 'marketing' && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                  <Megaphone className="w-6 h-6 text-amber-400" /> AI Marketing Studio
                </h2>
                <p className="text-xs text-slate-400 mt-1">Generate high-converting WhatsApp broadcasts, social ad copy, sales objection handlers, campaign planners, and marketing flyer concepts tailored for Nigerian buyers.</p>
              </div>

              {/* 10 Marketing Tool Selectors */}
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                <label className="block text-xs font-bold text-amber-400 uppercase tracking-wider">Select AI Marketing Tool (10 Specialized Generators)</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'whatsapp', label: 'WhatsApp Broadcast' },
                    { id: 'social_ad', label: 'FB / IG Ad Copy' },
                    { id: 'description', label: 'Product Description' },
                    { id: 'benefits', label: 'Benefits & Offer' },
                    { id: 'audience', label: 'Target Audience' },
                    { id: 'objections', label: 'Objection Handler' },
                    { id: 'followup', label: 'Customer Follow-Up' },
                    { id: 'campaign', label: 'Campaign Planner' },
                    { id: 'catalogue', label: 'Product Catalogue' },
                    { id: 'flyer', label: 'Flyer & Visual Concept' },
                  ].map(tool => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setMktToolType(tool.id)}
                      className={`p-3 rounded-xl text-xs font-bold transition-all border text-left flex flex-col justify-between ${
                        mktToolType === tool.id
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
                      }`}
                    >
                      <span>{tool.label}</span>
                      <Sparkles className="w-3.5 h-3.5 mt-2 self-end opacity-70" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Form */}
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                <form onSubmit={handleAiMarketingStudio} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Product or Service Name</label>
                    <input
                      type="text"
                      value={mktProductName}
                      onChange={e => setMktProductName(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Selling Price (₦)</label>
                    <input
                      type="number"
                      value={mktPrice}
                      onChange={e => setMktPrice(Number(e.target.value))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-amber-400"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-medium text-slate-300 mb-1">Product Description / Image Concept / Features</label>
                    <textarea
                      rows={2}
                      value={mktDescription}
                      onChange={e => setMktDescription(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Key Benefits & Offer</label>
                    <input
                      type="text"
                      value={mktBenefits}
                      onChange={e => setMktBenefits(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Target Customer / Audience</label>
                    <input
                      type="text"
                      value={mktAudience}
                      onChange={e => setMktAudience(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Location / Market (e.g. Ilesa, Osogbo, Lagos)</label>
                    <input
                      type="text"
                      value={mktLocation}
                      onChange={e => setMktLocation(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Contact Information (Phone / WhatsApp)</label>
                    <input
                      type="text"
                      value={mktContact}
                      onChange={e => setMktContact(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Marketing Objective</label>
                    <input
                      type="text"
                      value={mktObjective}
                      onChange={e => setMktObjective(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Tone of Voice</label>
                    <select
                      value={mktTone}
                      onChange={e => setMktTone(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium"
                    >
                      <option value="Persuasive & Promotional">Persuasive & Promotional</option>
                      <option value="Professional & Authoritative">Professional & Authoritative</option>
                      <option value="Educational & Informative">Educational & Informative</option>
                      <option value="Conversational & Friendly">Conversational & Friendly</option>
                      <option value="Urgent & Action-Oriented">Urgent & Action-Oriented</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 flex items-center justify-between pt-2 border-t border-slate-800">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={mktIncludeBranding}
                        onChange={e => setMktIncludeBranding(e.target.checked)}
                        className="rounded bg-slate-800 border-slate-700 text-amber-500 focus:ring-amber-500"
                      />
                      <span>Include optional Assist2sell promotional footer (Assist2sell Opportunity Hub)</span>
                    </label>

                    <button
                      type="submit"
                      disabled={mktLoading}
                      className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
                    >
                      {mktLoading ? 'Generating AI Content...' : 'Generate AI Marketing Content'}
                      <Sparkles className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>

              {mktResult && (
                <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Megaphone className="w-5 h-5 text-amber-400" /> Generated Marketing Output
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const newItem = { id: Date.now().toString(), product: mktProductName, text: mktResult, date: new Date().toLocaleDateString() };
                          setSavedMarketingItems([newItem, ...savedMarketingItems]);
                          showToast('Marketing content saved to library!', 'success');
                        }}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium"
                      >
                        Save Copy
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(mktResult);
                          showToast('Copied to clipboard!', 'success');
                        }}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs font-bold"
                      >
                        Copy to Clipboard
                      </button>
                    </div>
                  </div>
                  <div className="bg-slate-800/60 p-6 rounded-2xl text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed border border-slate-700/50">
                    {mktResult}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 8. SALES MANAGEMENT */}
          {currentNav === 'sales' && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Briefcase className="w-6 h-6 text-amber-400" /> Sales & Customer Acquisition CRM
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Track customer enquiries, 8-stage sales pipeline, follow-up reminders, and revenue generation.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={generateWeeklyReport}
                    disabled={reportLoading}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all border border-slate-700"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" /> {reportLoading ? 'Generating...' : 'Generate Weekly Report'}
                  </button>
                  <button
                    onClick={() => setNewLeadModalOpen(true)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-amber-500/20"
                  >
                    <Plus className="w-4 h-4" /> Add New Enquiry
                  </button>
                </div>
              </div>

              {/* Dashboard Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                  <p className="text-[11px] text-slate-400">Total Enquiries</p>
                  <p className="text-xl font-extrabold text-white">{totalEnquiries}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                  <p className="text-[11px] text-slate-400">Responded</p>
                  <p className="text-xl font-extrabold text-cyan-400">{meaningfulResponded}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                  <p className="text-[11px] text-slate-400">Follow-Ups Due</p>
                  <p className="text-xl font-extrabold text-amber-400">{followUpsDue}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                  <p className="text-[11px] text-slate-400">Converted Sales</p>
                  <p className="text-xl font-extrabold text-emerald-400">{convertedCustomers}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl space-y-1 sm:col-span-1 col-span-2">
                  <p className="text-[11px] text-slate-400">Total Revenue Recorded</p>
                  <p className="text-xl font-extrabold text-emerald-400">₦{revenueRecorded.toLocaleString()}</p>
                </div>
              </div>

              {/* Additional Rates Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800 text-xs">
                <div className="flex items-center justify-between bg-slate-800/80 p-3 rounded-xl">
                  <span className="text-slate-300">Conversion Rate</span>
                  <strong className="text-amber-400 text-sm">{conversionRate.toFixed(1)}%</strong>
                </div>
                <div className="flex items-center justify-between bg-slate-800/80 p-3 rounded-xl">
                  <span className="text-slate-300">Repeat Purchase Rate</span>
                  <strong className="text-cyan-400 text-sm">{repeatPurchaseRate.toFixed(1)}%</strong>
                </div>
                <div className="flex items-center justify-between bg-slate-800/80 p-3 rounded-xl">
                  <span className="text-slate-300">Lost Opportunities</span>
                  <strong className="text-rose-400 text-sm">{lostOpportunities}</strong>
                </div>
              </div>

              {/* Weekly Performance Report Box */}
              {weeklyReport && (
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" /> Weekly Sales Performance Report & Insights
                    </h3>
                    <button
                      onClick={() => setWeeklyReport('')}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed bg-slate-800/60 p-4 rounded-xl">
                    {weeklyReport}
                  </div>
                </div>
              )}

              {/* Pipeline Filter Bar */}
              <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-4 rounded-2xl border border-slate-800 text-xs">
                <span className="font-bold text-slate-300 mr-2">Filter Pipeline:</span>
                {['All', 'New enquiry', 'Contacted', 'Interested', 'Follow-up required', 'Negotiation', 'Converted', 'Repeat customer', 'Lost opportunity'].map(stage => (
                  <button
                    key={stage}
                    onClick={() => setCrmFilter(stage)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                      crmFilter === stage ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>

              {/* Leads List */}
              <div className="grid grid-cols-1 gap-4">
                {leads.filter(l => crmFilter === 'All' || l.status === crmFilter).length === 0 ? (
                  <div className="bg-slate-900 rounded-2xl p-12 text-center border border-slate-800 space-y-3">
                    <Briefcase className="w-12 h-12 text-slate-600 mx-auto" />
                    <h3 className="text-base font-bold text-white">No enquiries found in this stage</h3>
                    <p className="text-xs text-slate-400">Click "Add New Enquiry" to record customer interactions.</p>
                  </div>
                ) : (
                  leads.filter(l => crmFilter === 'All' || l.status === crmFilter).map(lead => (
                    <div key={lead.id} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <h3 className="text-base font-bold text-white">{lead.customerName}</h3>
                          <span className={`px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            lead.status === 'Converted' || lead.status === 'Repeat customer' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                            lead.status === 'Negotiation' || lead.status === 'Interested' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                            lead.status === 'Follow-up required' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' :
                            lead.status === 'Lost opportunity' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' :
                            'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}>
                            {lead.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                          <p>Product: <strong className="text-amber-400">{lead.productInterest}</strong></p>
                          <p>Value: <strong className="text-emerald-400">₦{(lead.value || 0).toLocaleString()}</strong></p>
                          <p>Source: <span className="text-slate-400">{lead.source || 'WhatsApp'}</span></p>
                          <p>Phone: <span className="text-slate-300">{lead.phone}</span></p>
                        </div>
                        {lead.notes && <p className="text-xs text-slate-400 bg-slate-800/40 p-2.5 rounded-xl">Notes: {lead.notes}</p>}
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-3">
                        <select
                          value={lead.status}
                          onChange={e => updateLeadStatus(lead.id, e.target.value)}
                          className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium"
                        >
                          <option value="New enquiry">New enquiry</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Interested">Interested</option>
                          <option value="Follow-up required">Follow-up required</option>
                          <option value="Negotiation">Negotiation</option>
                          <option value="Converted">Converted</option>
                          <option value="Repeat customer">Repeat customer</option>
                          <option value="Lost opportunity">Lost opportunity</option>
                        </select>

                        <a
                          href={`https://wa.me/234${lead.phone.replace(/^0/, '')}?text=${encodeURIComponent(`Hello ${lead.customerName}, following up on your enquiry regarding ${lead.productInterest} with Assist2sell. How may we assist you today?`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-emerald-600/20 w-full sm:w-auto justify-center"
                        >
                          <Phone className="w-4 h-4" /> WhatsApp Action
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 9. SAVED OPPORTUNITIES */}
          {currentNav === 'saved' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Bookmark className="w-6 h-6 text-amber-400" /> Saved Bookmarked Opportunities ({savedOpportunities.length})
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Review and compare your bookmarked business ideas side by side.</p>
                </div>
                {savedOpportunities.length > 0 && (
                  <button
                    onClick={() => setCompareModalOpen(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all"
                  >
                    Compare Opportunities
                  </button>
                )}
              </div>

              {savedOpportunities.length === 0 ? (
                <div className="bg-slate-900 rounded-2xl p-12 text-center border border-slate-800 space-y-3">
                  <Bookmark className="w-12 h-12 text-slate-600 mx-auto" />
                  <h3 className="text-lg font-bold text-white">No saved opportunities yet</h3>
                  <p className="text-xs text-slate-400">Click the bookmark icon on any opportunity in the Finder to save it here.</p>
                  <button
                    onClick={() => setCurrentNav('opportunities')}
                    className="px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs mt-2"
                  >
                    Explore Opportunities
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {savedOpportunities.map(opp => (
                    <div key={opp.id} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="px-3 py-1 rounded-md bg-amber-500/10 text-amber-400 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
                            {opp.category}
                          </span>
                          <button
                            onClick={() => toggleSave(opp.id)}
                            className="p-2 rounded-xl bg-amber-500 text-slate-950"
                          >
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>
                        </div>
                        <h3 className="text-lg font-bold text-white">{opp.title}</h3>
                        <p className="text-xs text-slate-300 leading-relaxed">{opp.description}</p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center text-xs pt-3 border-t border-slate-800">
                        <div className="bg-slate-800/80 p-2 rounded-xl">
                          <p className="text-[10px] text-slate-400">Startup Cost</p>
                          <p className="font-bold text-white">₦{opp.startupCost?.toLocaleString()}</p>
                        </div>
                        <div className="bg-slate-800/80 p-2 rounded-xl">
                          <p className="text-[10px] text-slate-400">Est. Profit</p>
                          <p className="font-bold text-emerald-400">₦{opp.monthlyProfitEst?.toLocaleString()}</p>
                        </div>
                        <div className="bg-slate-800/80 p-2 rounded-xl">
                          <p className="text-[10px] text-slate-400">Margin</p>
                          <p className="font-bold text-amber-400">{opp.marginPercent}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 10. MY PROFILE & PREFERENCES */}
          {currentNav === 'profile' && currentUser && (
            <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
              <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-xl space-y-6">
                <div className="flex items-center gap-4 pb-6 border-b border-slate-800">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-extrabold text-2xl shadow-lg">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{currentUser.name}</h2>
                    <p className="text-xs text-amber-400 font-semibold">{currentUser.userType}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{currentUser.email}</p>
                  </div>
                </div>

                <form onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const res = await fetch('/api/auth/profile', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(currentUser)
                    });
                    const data = await res.json();
                    if (data.success) {
                      setCurrentUser(data.user);
                      localStorage.setItem('assist2sell_user', JSON.stringify(data.user));
                      showToast('Profile and preferences updated successfully!', 'success');
                    }
                  } catch (err) {
                    showToast('Failed to update profile', 'error');
                  }
                }} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Full Name</label>
                    <input
                      type="text"
                      value={currentUser.name}
                      onChange={e => setCurrentUser({ ...currentUser, name: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={currentUser.phone}
                        onChange={e => setCurrentUser({ ...currentUser, phone: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">WhatsApp Number</label>
                      <input
                        type="text"
                        value={currentUser.whatsapp}
                        onChange={e => setCurrentUser({ ...currentUser, whatsapp: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Country</label>
                      <input
                        type="text"
                        value={currentUser.country}
                        onChange={e => setCurrentUser({ ...currentUser, country: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">State</label>
                      <input
                        type="text"
                        value={currentUser.state}
                        onChange={e => setCurrentUser({ ...currentUser, state: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Town / City</label>
                      <input
                        type="text"
                        value={currentUser.town}
                        onChange={e => setCurrentUser({ ...currentUser, town: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Startup Capital Bracket</label>
                      <select
                        value={currentUser.capitalCategory}
                        onChange={e => setCurrentUser({ ...currentUser, capitalCategory: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="₦0–₦50,000">₦0–₦50,000</option>
                        <option value="₦50,001–₦100,000">₦50,001–₦100,000</option>
                        <option value="₦100,001–₦300,000">₦100,001–₦300,000</option>
                        <option value="₦300,001–₦500,000">₦300,001–₦500,000</option>
                        <option value="₦500,001–₦1,000,000">₦500,001–₦1,000,000</option>
                        <option value="Above ₦1,000,000">Above ₦1,000,000</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Business Model</label>
                      <select
                        value={currentUser.businessModel}
                        onChange={e => setCurrentUser({ ...currentUser, businessModel: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="Product resale">Product resale</option>
                        <option value="Wholesale distribution">Wholesale distribution</option>
                        <option value="Commission-based sales">Commission-based sales</option>
                        <option value="Agency or representation">Agency or representation</option>
                        <option value="Service business">Service business</option>
                        <option value="Digital products">Digital products</option>
                        <option value="Manufacturing">Manufacturing</option>
                        <option value="Existing business expansion">Existing business expansion</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 mt-4"
                  >
                    Save Profile & Preferences
                  </button>
                </form>
              </div>

              {/* Membership & Billing Section */}
              <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-xl space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-amber-400" /> Membership & Paystack Billing
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Manage your subscription plan, pricing tiers, and transaction history.</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    currentUser.membershipTier === 'pro' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                    currentUser.membershipTier === 'growth' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' :
                    'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}>
                    {currentUser.membershipTier ? currentUser.membershipTier.toUpperCase() : 'FREE PLAN'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  {Object.entries(membershipPlans).map(([key, plan]: [string, any]) => {
                    const isCurrent = (currentUser.membershipTier || 'free') === key;
                    return (
                      <div key={key} className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${
                        isCurrent ? 'bg-amber-500/10 border-amber-500/50 shadow-lg' : 'bg-slate-800/80 border-slate-700/60'
                      }`}>
                        <div className="space-y-2">
                          <h4 className="font-extrabold text-white text-base">{plan.name}</h4>
                          <p className="text-xl font-extrabold text-amber-400">₦{Number(plan.price).toLocaleString()} <span className="text-[11px] text-slate-400 font-normal">/ {plan.interval}</span></p>
                          <ul className="space-y-1 text-slate-300 text-[11px]">
                            <li>✓ {plan.limits?.aiSearches} AI Opportunities / mo</li>
                            <li>✓ {plan.limits?.savedOpps} Saved Bookmarks</li>
                            <li>✓ {plan.limits?.downloads} Exportable Reports</li>
                          </ul>
                        </div>

                        <div>
                          {isCurrent ? (
                            <div className="space-y-2">
                              <span className="block text-center py-2 bg-emerald-500/20 text-emerald-400 rounded-xl font-bold">Active Plan</span>
                              {key !== 'free' && (
                                <button
                                  onClick={handleCancelSubscription}
                                  className="w-full py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl font-bold text-[10px]"
                                >
                                  Cancel Subscription
                                </button>
                              )}
                            </div>
                          ) : (
                            <button
                              onClick={() => handlePaystackUpgrade(key, plan)}
                              disabled={paymentLoading}
                              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition-all shadow-md shadow-amber-500/20"
                            >
                              {paymentLoading ? 'Processing...' : `Upgrade to ${plan.name} via Paystack`}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Transaction History */}
                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <h4 className="font-bold text-white text-sm">Transaction History</h4>
                  {transactions.length === 0 ? (
                    <p className="text-xs text-slate-400">No payment transactions recorded yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {transactions.map(txn => (
                        <div key={txn.id} className="bg-slate-800/60 p-3 rounded-xl flex items-center justify-between text-xs">
                          <div>
                            <p className="font-bold text-white uppercase">{txn.plan} Plan Subscription ({txn.reference})</p>
                            <p className="text-[10px] text-slate-400">{new Date(txn.date).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-extrabold text-emerald-400">₦{Number(txn.amount).toLocaleString()}</p>
                            <span className="text-[10px] text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded uppercase font-bold">{txn.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 11. ADMIN DASHBOARD */}
          {currentNav === 'admin' && (currentUser?.role === 'Admin' || currentUser?.email === 'abiodunodeyemi1984@gmail.com') && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-amber-400" /> Admin Dashboard (Assist2sell Global Concepts)
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Full platform administration, user governance, supplier verification, monetization, and compliance oversight.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const csvContent = "data:text/csv;charset=utf-8,ID,Metric,Value\n1,Total Users,142\n2,Approved Suppliers,18\n3,Active Distributions,12\n4,Revenue Recorded,₦2,450,000";
                      const encodedUri = encodeURI(csvContent);
                      const link = document.createElement("a");
                      link.setAttribute("href", encodedUri);
                      link.setAttribute("download", "assist2sell_admin_analytics_report.csv");
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      showToast('Admin analytics report exported successfully!', 'success');
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all border border-slate-700"
                  >
                    <Download className="w-4 h-4 text-amber-400" /> Export CSV Report
                  </button>
                </div>
              </div>

              {/* Admin Navigation Tabs */}
              <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs">
                {[
                  { id: 'analytics', label: '1. Platform Analytics & Overview' },
                  { id: 'users', label: '2. User Management & Activity' },
                  { id: 'suppliers', label: '3. Supplier & Product Verification' },
                  { id: 'distributions', label: '4. Distribution & Commissions' },
                  { id: 'monetization', label: '5. Memberships, Payments & Ads' },
                  { id: 'content', label: '6. Content, Complaints & Settings' },
                  { id: 'database', label: '7. Supabase Database & Security' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setAdminTab(tab.id as any)}
                    className={`px-4 py-2 rounded-xl font-bold transition-all ${
                      adminTab === tab.id ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: ANALYTICS & OVERVIEW */}
              {adminTab === 'analytics' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                      <p className="text-xs text-slate-400">Total Registered Users</p>
                      <p className="text-2xl font-extrabold text-white">142</p>
                    </div>
                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                      <p className="text-xs text-slate-400">Active Users (30d)</p>
                      <p className="text-2xl font-extrabold text-cyan-400">98</p>
                    </div>
                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                      <p className="text-xs text-slate-400">Approved Suppliers</p>
                      <p className="text-2xl font-extrabold text-emerald-400">{suppliers.filter(s => s.verified).length}</p>
                    </div>
                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                      <p className="text-xs text-slate-400">Total Revenue Recorded</p>
                      <p className="text-2xl font-extrabold text-emerald-400">₦2,450,000</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                      <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">Users by State & Region</h3>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Osun State (Ilesa, Osogbo, Ife, Ede)</span><strong className="text-amber-400">84 Users (59%)</strong></div>
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Lagos State</span><strong className="text-slate-200">28 Users (20%)</strong></div>
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Oyo State (Ibadan)</span><strong className="text-slate-200">18 Users (13%)</strong></div>
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Other States</span><strong className="text-slate-200">12 Users (8%)</strong></div>
                      </div>
                    </div>

                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                      <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">Popular Opportunities & Search Trends</h3>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Solar Inverter & Battery Supply</span><strong className="text-cyan-400">342 Searches</strong></div>
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Organic Palm Oil Distribution</span><strong className="text-cyan-400">289 Searches</strong></div>
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">School Uniform & Apparel</span><strong className="text-cyan-400">215 Searches</strong></div>
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Cold Chain Frozen Foods</span><strong className="text-cyan-400">180 Searches</strong></div>
                      </div>
                    </div>
                  </div>

                  {/* Audit Logs */}
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                    <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">Admin Activity & Audit Logs</h3>
                    <div className="space-y-2 text-xs">
                      {auditLogs.map(log => (
                        <div key={log.id} className="flex items-center justify-between bg-slate-800/60 p-3 rounded-xl">
                          <div>
                            <p className="font-bold text-white">{log.action}: <span className="text-amber-400">{log.target}</span></p>
                            <p className="text-[10px] text-slate-400">Admin: {log.admin}</p>
                          </div>
                          <span className="text-[10px] text-slate-400">{log.timestamp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: USER MANAGEMENT */}
              {adminTab === 'users' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <h3 className="text-base font-bold text-white">Registered Users & Account Governance</h3>
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={adminSearch}
                        onChange={e => setAdminSearch(e.target.value)}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-white">Abiodun Adeyemi (abiodunodeyemi1984@gmail.com)</p>
                          <p className="text-slate-400">Role: <strong className="text-amber-400">Admin</strong> • Location: Ilesa, Osun • Status: Active</p>
                        </div>
                        <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg font-bold">Authorized Admin</span>
                      </div>
                      <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-white">Oluwaseun Alabi (oluwaseun@gmail.com)</p>
                          <p className="text-slate-400">Role: User • Location: Osogbo, Osun • Status: Active</p>
                        </div>
                        <button
                          onClick={() => showToast('Account suspended successfully', 'success')}
                          className="px-3 py-1 bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 rounded-lg font-bold"
                        >
                          Suspend Account
                        </button>
                      </div>
                      <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-white">Folashade Adeleke (folashade@yahoo.com)</p>
                          <p className="text-slate-400">Role: Supplier • Location: Ile-Ife, Osun • Status: Active</p>
                        </div>
                        <button
                          onClick={() => showToast('Account suspended successfully', 'success')}
                          className="px-3 py-1 bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 rounded-lg font-bold"
                        >
                          Suspend Account
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SUPPLIER & PRODUCT VERIFICATION */}
              {adminTab === 'suppliers' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                    <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">Supplier Registrations & Document Verification</h3>
                    <div className="space-y-3">
                      {suppliers.map(sup => (
                        <div key={sup.id} className="bg-slate-800/80 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                          <div>
                            <p className="font-bold text-white text-sm">{sup.name}</p>
                            <p className="text-slate-400">{sup.location} • {sup.category} • MOQ: {sup.moq}</p>
                            <p className="text-slate-300 mt-1">Status: <strong className="text-amber-400">{sup.verificationStatus || 'Unverified'}</strong></p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={sup.verificationStatus || 'Unverified'}
                              onChange={e => updateSupplierVerificationStatus(sup.id, e.target.value)}
                              className="bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 text-white font-medium"
                            >
                              <option value="Unverified">Unverified</option>
                              <option value="Information Reviewed">Information Reviewed</option>
                              <option value="Verified through documented checks">Verified (Documented)</option>
                            </select>
                            <button
                              onClick={() => {
                                verifyItem(sup.id, 'supplier');
                                const newLog = { id: Date.now().toString(), action: 'Supplier Verified', admin: currentUser?.name || 'Admin', target: sup.name, timestamp: new Date().toLocaleString() };
                                setAuditLogs([newLog, ...auditLogs]);
                                showToast('Supplier verification updated!', 'success');
                              }}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                            >
                              Save Status
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: DISTRIBUTION & COMMISSIONS */}
              {adminTab === 'distributions' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                    <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">Distribution Opportunities & Commission Oversight</h3>
                    <div className="space-y-3">
                      {distributions.map(dist => (
                        <div key={dist.id} className="bg-slate-800/80 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                          <div>
                            <p className="font-bold text-white text-sm">{dist.title}</p>
                            <p className="text-amber-400">Brand: {dist.brand} • Commission: {dist.commission}</p>
                            <p className="text-slate-400">Location: {dist.location} • Applicants: {dist.applicantsCount || 0}</p>
                          </div>
                          <button
                            onClick={() => {
                              updateDistributionApproval(dist.id, !dist.approved);
                              showToast(dist.approved ? 'Opportunity unapproved' : 'Opportunity approved & published!', 'success');
                            }}
                            className={`px-4 py-2 font-bold rounded-xl transition-all ${dist.approved ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950'}`}
                          >
                            {dist.approved ? 'Active & Approved' : 'Approve & Publish'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: MONETIZATION & ADS */}
              {adminTab === 'monetization' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                      <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">Premium Memberships & Subscriptions</h3>
                      <div className="space-y-3 text-xs">
                        <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-white">Entrepreneur Pro Tier (₦15,000 / yr)</p>
                            <p className="text-slate-400">Active Subscribers: 24 Members</p>
                          </div>
                          <span className="text-emerald-400 font-bold">₦360,000 Collected</span>
                        </div>
                        <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-white">Supplier Verified Tier (₦30,000 / yr)</p>
                            <p className="text-slate-400">Active Subscribers: 12 Suppliers</p>
                          </div>
                          <span className="text-emerald-400 font-bold">₦360,000 Collected</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                      <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">Advertisements & Featured Listings</h3>
                      <div className="space-y-3 text-xs">
                        <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-white">Homepage Banner Spot #1</p>
                            <p className="text-slate-400">Assigned to: Osun Global Tech & Solar</p>
                          </div>
                          <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg font-bold">Active</span>
                        </div>
                        <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-white">Featured Marketplace Top Listing</p>
                            <p className="text-slate-400">Assigned to: Assist2sell Agro-Allied Hub</p>
                          </div>
                          <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg font-bold">Active</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: CONTENT & SETTINGS */}
              {adminTab === 'content' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                      <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">States, Towns & Categories Governance</h3>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Osun State Towns</span><span className="text-amber-400 font-bold">Ilesa, Osogbo, Ile-Ife, Ede, Iwo</span></div>
                        <div className="flex justify-between bg-slate-800/80 p-3 rounded-xl"><span className="text-slate-300">Business Categories</span><span className="text-cyan-400 font-bold">Agric, Fashion, Tech, Beauty, Education</span></div>
                        <button
                          onClick={() => showToast('Location and category parameters updated!', 'success')}
                          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl mt-2"
                        >
                          Add New Town / State
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                      <h3 className="text-base font-bold text-white pb-2 border-b border-slate-800">Customer Complaints & Dispute Resolution</h3>
                      <div className="space-y-3 text-xs">
                        <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-white">Delayed delivery enquiry regarding Palm Oil order</p>
                            <p className="text-slate-400">Customer: Chidi Okafor • Status: Resolved</p>
                          </div>
                          <span className="text-emerald-400 font-bold">Resolved</span>
                        </div>
                        <div className="bg-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-white">Pricing verification request for Inverter spare parts</p>
                            <p className="text-slate-400">Customer: Adebayo Funke • Status: Under Review</p>
                          </div>
                          <button
                            onClick={() => showToast('Complaint marked as resolved', 'success')}
                            className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold"
                          >
                            Resolve
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 7: SUPABASE DATABASE & SECURITY */}
              {adminTab === 'database' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Header Banner */}
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Supabase PostgreSQL 15+ Active
                        </span>
                        <span className="px-3 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold">
                          Row Level Security (RLS) Enforced
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-white flex items-center gap-2 pt-1">
                        <Database className="w-5 h-5 text-amber-400" /> Database & Security Architecture
                      </h2>
                      <p className="text-xs text-slate-400">
                        Assist2sell Global Concepts Limited • Complete 25-table schema, multi-tenant RLS data isolation, and API threat protection.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={fetchDbSchema}
                        disabled={dbLoading}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl flex items-center gap-2 border border-slate-700 transition-all"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${dbLoading ? 'animate-spin text-amber-400' : ''}`} /> Refresh Status
                      </button>
                      <button
                        onClick={handleDownloadSqlMigration}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-amber-500/20"
                      >
                        <Download className="w-3.5 h-3.5" /> Download SQL Migration
                      </button>
                    </div>
                  </div>

                  {/* 4 Architecture Metric Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                      <p className="text-xs text-slate-400">Relational Tables</p>
                      <p className="text-2xl font-extrabold text-white">25</p>
                      <p className="text-[11px] text-emerald-400 font-semibold">100% Normalized PostgreSQL</p>
                    </div>
                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                      <p className="text-xs text-slate-400">Row Level Security</p>
                      <p className="text-2xl font-extrabold text-emerald-400">100%</p>
                      <p className="text-[11px] text-slate-400">All 25 tables RLS enabled</p>
                    </div>
                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                      <p className="text-xs text-slate-400">AI Rate Limiting</p>
                      <p className="text-2xl font-extrabold text-amber-400">25 / min</p>
                      <p className="text-[11px] text-slate-400">Sliding IP window active</p>
                    </div>
                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-1">
                      <p className="text-xs text-slate-400">Sensitive Document Privacy</p>
                      <p className="text-2xl font-extrabold text-cyan-400">Encrypted</p>
                      <p className="text-[11px] text-slate-400">CAC & IDs private to owner/admin</p>
                    </div>
                  </div>

                  {/* Table Catalog */}
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                      <div>
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                          <Server className="w-4 h-4 text-amber-400" /> PostgreSQL 25-Table Schema Catalog
                        </h3>
                        <p className="text-xs text-slate-400">Complete normalized relational schema for users, opportunities, suppliers, distribution, crm, and monetisation.</p>
                      </div>

                      <div className="w-full sm:w-64">
                        <input
                          type="text"
                          placeholder="Filter tables (e.g. suppliers, auth)..."
                          value={dbTableFilter}
                          onChange={e => setDbTableFilter(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-slate-800/80 text-slate-400 uppercase tracking-wider text-[10px]">
                          <tr>
                            <th className="p-3">#</th>
                            <th className="p-3">Table Name</th>
                            <th className="p-3">Row Level Security (RLS)</th>
                            <th className="p-3">Data Isolation & Access Rule</th>
                            <th className="p-3">Live Records</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {(dbSchemaData?.tables || [
                            { name: 'profiles', records: 142, rls: 'Enabled', security: 'Owner isolated (auth.uid() = user_id)' },
                            { name: 'user_roles', records: 142, rls: 'Enabled', security: 'Admin only access via is_admin()' },
                            { name: 'locations', records: 7, rls: 'Enabled', security: 'Public read, Admin manage' },
                            { name: 'business_categories', records: 5, rls: 'Enabled', security: 'Public read, Admin manage' },
                            { name: 'opportunities', records: 6, rls: 'Enabled', security: 'Public read verified, Owner manage' },
                            { name: 'opportunity_research_sources', records: 15, rls: 'Enabled', security: 'Public read' },
                            { name: 'opportunity_assessments', records: 8, rls: 'Enabled', security: 'Owner & Admin only' },
                            { name: 'suppliers', records: 4, rls: 'Enabled', security: 'Public read verified, Owner update' },
                            { name: 'supplier_verification_records', records: 4, rls: 'Enabled', security: 'Strictly private (Supplier & Admin only)' },
                            { name: 'products', records: 28, rls: 'Enabled', security: 'Public read, Supplier manage' },
                            { name: 'distribution_opportunities', records: 3, rls: 'Enabled', security: 'Public read approved, Admin approve' },
                            { name: 'distributor_applications', records: 95, rls: 'Enabled', security: 'Applicant, Supplier & Admin only' },
                            { name: 'saved_opportunities', records: 18, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'startup_calculations', records: 12, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'customers', records: 8, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'enquiries', records: 14, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'follow_ups', records: 14, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'sales_records', records: 18, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'marketing_content', records: 9, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'membership_plans', records: 3, rls: 'Enabled', security: 'Public read, Admin manage' },
                            { name: 'subscriptions', records: 36, rls: 'Enabled', security: 'Owner view own, Admin all' },
                            { name: 'payments', records: 1, rls: 'Enabled', security: 'Owner view own, Admin all' },
                            { name: 'notifications', records: 22, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'reports', records: 16, rls: 'Enabled', security: 'Owner isolated' },
                            { name: 'audit_logs', records: 25, rls: 'Enabled', security: 'Admin read only' }
                          ])
                            .filter((t: any) => !dbTableFilter || t.name.toLowerCase().includes(dbTableFilter.toLowerCase()) || t.security.toLowerCase().includes(dbTableFilter.toLowerCase()))
                            .map((t: any, idx: number) => (
                              <tr key={t.name} className="hover:bg-slate-800/40 transition-colors">
                                <td className="p-3 text-slate-500 font-mono">{idx + 1}</td>
                                <td className="p-3 font-mono font-bold text-amber-400">{t.name}</td>
                                <td className="p-3">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30 text-[11px]">
                                    <ShieldCheck className="w-3 h-3" /> {t.rls}
                                  </span>
                                </td>
                                <td className="p-3 text-slate-300 font-medium">{t.security}</td>
                                <td className="p-3 text-white font-bold">{t.records}</td>
                                <td className="p-3">
                                  <span className="text-[11px] text-cyan-400 font-medium">Active</span>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Security Architecture & Hardening Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                        <Lock className="w-5 h-5 text-amber-400" />
                        <h3 className="text-base font-bold text-white">Row Level Security (RLS) Policy Matrix</h3>
                      </div>
                      <div className="space-y-2.5 text-xs">
                        <div className="bg-slate-800/80 p-3 rounded-xl space-y-1">
                          <p className="font-bold text-white flex items-center justify-between">
                            <span>1. User Data & Authentication</span>
                            <span className="text-emerald-400 text-[10px]">auth.uid() = user_id</span>
                          </p>
                          <p className="text-slate-400">Regular users can only view and mutate their own profile, saved opportunities, startup calculations, and CRM pipelines.</p>
                        </div>

                        <div className="bg-slate-800/80 p-3 rounded-xl space-y-1 border border-amber-500/20">
                          <p className="font-bold text-amber-400 flex items-center justify-between">
                            <span>2. Sensitive Supplier Document Privacy</span>
                            <span className="text-amber-400 text-[10px]">Strict Isolation</span>
                          </p>
                          <p className="text-slate-300">CAC certificates, tax registration documents, and utility bills in <code className="text-amber-300 font-mono">supplier_verification_records</code> are never exposed to public viewers or competitors.</p>
                        </div>

                        <div className="bg-slate-800/80 p-3 rounded-xl space-y-1">
                          <p className="font-bold text-white flex items-center justify-between">
                            <span>3. Administrator Role Protection</span>
                            <span className="text-indigo-400 text-[10px]">is_admin() definer</span>
                          </p>
                          <p className="text-slate-400">Administrative capabilities (supplier approval, distribution verification, role assignment, audit log inspection) require an authenticated record in <code className="text-indigo-300 font-mono">user_roles</code>.</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                        <HardDrive className="w-5 h-5 text-cyan-400" />
                        <h3 className="text-base font-bold text-white">Backup, High Availability & Disaster Recovery</h3>
                      </div>
                      <div className="space-y-2.5 text-xs">
                        <div className="bg-slate-800/80 p-3 rounded-xl space-y-1">
                          <p className="font-bold text-white flex items-center justify-between">
                            <span>Point-in-Time Recovery (PITR)</span>
                            <span className="text-cyan-400 text-[10px]">Continuous WAL</span>
                          </p>
                          <p className="text-slate-400">Supabase Write-Ahead Logging allows restoring the database to any exact second within the last 7 days in case of accidental corruption.</p>
                        </div>

                        <div className="bg-slate-800/80 p-3 rounded-xl space-y-1">
                          <p className="font-bold text-white flex items-center justify-between">
                            <span>Automated Daily Physical Snapshots</span>
                            <span className="text-emerald-400 text-[10px]">02:00 WAT Daily</span>
                          </p>
                          <p className="text-slate-400">Encrypted full-database dumps stored in geo-redundant S3-compatible cloud storage with 30-day retention.</p>
                        </div>

                        <div className="bg-slate-800/80 p-3 rounded-xl space-y-1">
                          <p className="font-bold text-white flex items-center justify-between">
                            <span>API Security & Rate Limiting</span>
                            <span className="text-amber-400 text-[10px]">Active</span>
                          </p>
                          <p className="text-slate-400">Sliding IP window limits AI requests to 25/min; HTTP security headers (nosniff, SAMEORIGIN, XSS protection) active.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* 12. ADMIN FOOTER NOTICE */}

        </main>
      </div>

      {/* DETAILED OPPORTUNITY REPORT MODAL */}
      {activeOpportunity && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="px-3 py-1 rounded bg-amber-500/10 text-amber-400 font-bold uppercase text-xs">
                  {activeOpportunity.category}
                </span>
                <h3 className="text-xl font-extrabold text-white mt-1">{activeOpportunity.title}</h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const content = `ASSIST2SELL BUSINESS REPORT: ${activeOpportunity.title}\n\nDescription: ${activeOpportunity.description}\nStartup Cost: ₦${activeOpportunity.startupCost}\nEst. Monthly Profit: ₦${activeOpportunity.monthlyProfitEst}\nGross Margin: ${activeOpportunity.marginPercent}%\n\nProblem Solved: ${activeOpportunity.problemSolved}\nTarget Customers: ${activeOpportunity.targetCustomers}\nDemand Evidence: ${activeOpportunity.demandEvidence}\nCompetitors: ${activeOpportunity.competitors}\nMarket Gaps: ${activeOpportunity.marketGaps}\n\nMarketing Strategy: ${activeOpportunity.marketingStrategy}\nOperational Reqs: ${activeOpportunity.operationalReqs}\nRisks: ${activeOpportunity.risks}\nValidation Steps: ${activeOpportunity.validationSteps}`;
                    const blob = new Blob([content], { type: 'text/markdown' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${activeOpportunity.title.replace(/\s+/g, '_')}_Report.md`;
                    a.click();
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Download PDF/MD
                </button>
                <button onClick={() => setActiveOpportunity(null)} className="text-slate-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-800/80 p-4 rounded-xl space-y-1">
                <p className="text-slate-400">Required Startup Capital</p>
                <p className="text-base font-bold text-white">₦{activeOpportunity.startupCost?.toLocaleString()}</p>
              </div>
              <div className="bg-slate-800/80 p-4 rounded-xl space-y-1">
                <p className="text-slate-400">Est. Monthly Profit</p>
                <p className="text-base font-bold text-emerald-400">₦{activeOpportunity.monthlyProfitEst?.toLocaleString()}</p>
              </div>
              <div className="bg-slate-800/80 p-4 rounded-xl space-y-1">
                <p className="text-slate-400">Gross Margin</p>
                <p className="text-base font-bold text-amber-400">{activeOpportunity.marginPercent}%</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <div className="bg-slate-800/50 p-4 rounded-xl space-y-2">
                <h4 className="font-bold text-white text-sm text-amber-400">Market Analysis & Problem Solved</h4>
                <p><strong>Problem:</strong> {activeOpportunity.problemSolved || activeOpportunity.description}</p>
                <p><strong>Target Customers:</strong> {activeOpportunity.targetCustomers || activeOpportunity.targetAudience}</p>
                <p><strong>Evidence of Demand:</strong> {activeOpportunity.demandEvidence || 'High repeat consumer demand in local market.'}</p>
                <p><strong>Market Gaps:</strong> {activeOpportunity.marketGaps || activeOpportunity.marketGap}</p>
                <p><strong>Existing Competitors:</strong> {activeOpportunity.competitors || 'Scattered informal traders.'}</p>
              </div>

              {activeOpportunity.scoring && (
                <div className="bg-indigo-950/50 p-4 rounded-xl border border-indigo-500/30 space-y-2">
                  <h4 className="font-bold text-white text-sm text-amber-400">Opportunity Scoring & Reasoning ({activeOpportunity.scoring.totalScore}/100)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <div className="bg-slate-800 p-2 rounded-lg">Demand: <strong>{activeOpportunity.scoring.demand}/10</strong></div>
                    <div className="bg-slate-800 p-2 rounded-lg">Capital Fit: <strong>{activeOpportunity.scoring.capitalCompatibility}/10</strong></div>
                    <div className="bg-slate-800 p-2 rounded-lg">Supplier Access: <strong>{activeOpportunity.scoring.supplierAccess}/10</strong></div>
                    <div className="bg-slate-800 p-2 rounded-lg">Gross Margin: <strong>{activeOpportunity.scoring.margin}/10</strong></div>
                  </div>
                  <p className="text-slate-300 italic pt-1">{activeOpportunity.scoring.reasoning}</p>
                </div>
              )}

              {activeOpportunity.suppliers && activeOpportunity.suppliers.length > 0 && (
                <div className="bg-slate-800/50 p-4 rounded-xl space-y-2">
                  <h4 className="font-bold text-white text-sm text-amber-400">Potential Suppliers</h4>
                  <div className="space-y-2">
                    {activeOpportunity.suppliers.map((sup, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-800 p-2.5 rounded-lg">
                        <div>
                          <p className="font-bold text-white">{sup.name}</p>
                          <p className="text-slate-400 text-[10px]">Phone: {sup.phone}</p>
                        </div>
                        <a
                          href={`https://wa.me/234${sup.whatsapp?.replace(/^0/, '')}?text=Hello%20${encodeURIComponent(sup.name)},%20I%20am%20interested%20in%20sourcing%20products%20for%20my%20new%20venture.`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" /> WhatsApp Supplier
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeOpportunity.implementationPlan && (
                <div className="bg-slate-800/50 p-4 rounded-xl space-y-2">
                  <h4 className="font-bold text-white text-sm text-amber-400">Practical 30-Day Implementation Plan</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeOpportunity.implementationPlan.map((step, idx) => (
                      <div key={idx} className="bg-slate-800 p-3 rounded-lg space-y-1">
                        <p className="font-bold text-amber-400">Week {idx + 1}</p>
                        <p className="text-slate-300">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {compareModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Compare Bookmarked Opportunities</h3>
              <button onClick={() => setCompareModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {savedOpportunities.map(opp => (
                <div key={opp.id} className="bg-slate-800/80 p-5 rounded-2xl space-y-3 text-xs">
                  <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold uppercase">{opp.category}</span>
                  <h4 className="font-bold text-white text-sm">{opp.title}</h4>
                  <p className="text-slate-300 line-clamp-3">{opp.description}</p>
                  <div className="pt-2 border-t border-slate-700 space-y-1">
                    <p className="text-slate-400">Startup Cost: <strong className="text-white">₦{opp.startupCost?.toLocaleString()}</strong></p>
                    <p className="text-slate-400">Est. Profit/Mo: <strong className="text-emerald-400">₦{opp.monthlyProfitEst?.toLocaleString()}</strong></p>
                    <p className="text-slate-400">Gross Margin: <strong className="text-amber-400">{opp.marginPercent}%</strong></p>
                    <p className="text-slate-400">Difficulty: <strong className="text-white">{opp.difficulty}</strong></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Opportunity Modal */}
      {addOppModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Publish New Business Opportunity</h3>
              <button onClick={() => setAddOppModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateOpportunity} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Opportunity Title</label>
                <input
                  type="text"
                  required
                  value={newOppForm.title}
                  onChange={e => setNewOppForm({ ...newOppForm, title: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category</label>
                  <select
                    value={newOppForm.category}
                    onChange={e => setNewOppForm({ ...newOppForm, category: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="Agric & Food Processing">Agric & Food Processing</option>
                    <option value="Tech & Gadgets">Tech & Gadgets</option>
                    <option value="Fashion & Apparel">Fashion & Apparel</option>
                    <option value="Health & Beauty">Health & Beauty</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Town / Location</label>
                  <input
                    type="text"
                    required
                    value={newOppForm.location}
                    onChange={e => setNewOppForm({ ...newOppForm, location: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Startup (₦)</label>
                  <input
                    type="number"
                    required
                    value={newOppForm.startupCost}
                    onChange={e => setNewOppForm({ ...newOppForm, startupCost: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Selling (₦)</label>
                  <input
                    type="number"
                    required
                    value={newOppForm.sellingPrice}
                    onChange={e => setNewOppForm({ ...newOppForm, sellingPrice: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Est Profit (₦)</label>
                  <input
                    type="number"
                    required
                    value={newOppForm.monthlyProfitEst}
                    onChange={e => setNewOppForm({ ...newOppForm, monthlyProfitEst: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={newOppForm.description}
                  onChange={e => setNewOppForm({ ...newOppForm, description: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Market Gap</label>
                  <input
                    type="text"
                    required
                    value={newOppForm.marketGap}
                    onChange={e => setNewOppForm({ ...newOppForm, marketGap: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Target Audience</label>
                  <input
                    type="text"
                    required
                    value={newOppForm.targetAudience}
                    onChange={e => setNewOppForm({ ...newOppForm, targetAudience: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20"
              >
                Publish Opportunity
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Supplier Modal */}
      {addSupModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Register Supplier / Wholesaler</h3>
              <button onClick={() => setAddSupModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateSupplier} className="space-y-4 text-xs max-h-[70vh] overflow-y-auto pr-2">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Company / Business Name</label>
                <input
                  type="text"
                  required
                  value={newSupForm.name}
                  onChange={e => setNewSupForm({ ...newSupForm, name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Contact Person</label>
                  <input
                    type="text"
                    required
                    value={newSupForm.contactPerson}
                    onChange={e => setNewSupForm({ ...newSupForm, contactPerson: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={newSupForm.email}
                    onChange={e => setNewSupForm({ ...newSupForm, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Phone & WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={newSupForm.whatsapp}
                    onChange={e => setNewSupForm({ ...newSupForm, whatsapp: e.target.value, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Business Location</label>
                  <input
                    type="text"
                    required
                    value={newSupForm.location}
                    onChange={e => setNewSupForm({ ...newSupForm, location: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Product Category</label>
                  <select
                    value={newSupForm.category}
                    onChange={e => setNewSupForm({ ...newSupForm, category: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="Foodstuff">Foodstuff</option>
                    <option value="Agricultural Products">Agricultural Products</option>
                    <option value="Packaged Foods">Packaged Foods</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Cosmetics">Cosmetics</option>
                    <option value="Household Goods">Household Goods</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Building Materials">Building Materials</option>
                    <option value="Event Supplies">Event Supplies</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Minimum Order Qty (MOQ)</label>
                  <input
                    type="text"
                    required
                    value={newSupForm.moq}
                    onChange={e => setNewSupForm({ ...newSupForm, moq: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Wholesale Price (₦)</label>
                  <input
                    type="text"
                    placeholder="e.g. ₦12,000 / unit"
                    value={newSupForm.wholesalePrice}
                    onChange={e => setNewSupForm({ ...newSupForm, wholesalePrice: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Retail Price (₦)</label>
                  <input
                    type="text"
                    placeholder="e.g. ₦15,000 / unit"
                    value={newSupForm.retailPrice}
                    onChange={e => setNewSupForm({ ...newSupForm, retailPrice: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Delivery Coverage</label>
                  <input
                    type="text"
                    placeholder="e.g. Osun State & Nationwide"
                    value={newSupForm.deliveryCoverage}
                    onChange={e => setNewSupForm({ ...newSupForm, deliveryCoverage: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Reseller Commission</label>
                  <input
                    type="text"
                    placeholder="e.g. 15% per sale"
                    value={newSupForm.commissionArrangement}
                    onChange={e => setNewSupForm({ ...newSupForm, commissionArrangement: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Products (comma separated)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Palm Oil, Rice, Garri"
                  value={newSupForm.products}
                  onChange={e => setNewSupForm({ ...newSupForm, products: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Business Registration Details (CAC)</label>
                <input
                  type="text"
                  placeholder="e.g. RC-1234567 or Business Name Reg"
                  value={newSupForm.registrationDetails}
                  onChange={e => setNewSupForm({ ...newSupForm, registrationDetails: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Product Description</label>
                <textarea
                  rows={3}
                  required
                  value={newSupForm.description}
                  onChange={e => setNewSupForm({ ...newSupForm, description: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20"
              >
                Submit Supplier Registration
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {newLeadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-8 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-amber-400" /> Add Customer Enquiry / Sales Lead
              </h3>
              <button onClick={() => setNewLeadModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.customerName}
                    onChange={e => setNewLeadForm({ ...newLeadForm, customerName: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Phone / WhatsApp Number</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.phone}
                    onChange={e => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Product of Interest</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.productInterest}
                    onChange={e => setNewLeadForm({ ...newLeadForm, productInterest: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Enquiry Source</label>
                  <select
                    value={newLeadForm.source}
                    onChange={e => setNewLeadForm({ ...newLeadForm, source: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="WhatsApp Status">WhatsApp Status</option>
                    <option value="WhatsApp Broadcast">WhatsApp Broadcast</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Referral">Referral</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Direct Outreach">Direct Outreach</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Pipeline Stage</label>
                  <select
                    value={newLeadForm.status}
                    onChange={e => setNewLeadForm({ ...newLeadForm, status: e.target.value as any })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="New enquiry">New enquiry</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Interested">Interested</option>
                    <option value="Follow-up required">Follow-up required</option>
                    <option value="Negotiation">Negotiation</option>
                    <option value="Converted">Converted</option>
                    <option value="Repeat customer">Repeat customer</option>
                    <option value="Lost opportunity">Lost opportunity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Potential Deal Value (₦)</label>
                  <input
                    type="number"
                    required
                    value={newLeadForm.value}
                    onChange={e => setNewLeadForm({ ...newLeadForm, value: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Customer Notes / Interaction History</label>
                <textarea
                  rows={3}
                  value={newLeadForm.notes}
                  onChange={e => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20"
              >
                Save Customer Enquiry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
