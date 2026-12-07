import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini AI client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Persistent JSON Database store
const DATA_FILE = path.join(__dirname, 'data.json');

interface AppData {
  opportunities: any[];
  suppliers: any[];
  distributions: any[];
  leads: any[];
  saved: string[]; // opportunity ids
  users: any[];
}

const defaultData: AppData = {
  opportunities: [
    {
      id: 'opp-1',
      title: 'Solar Inverter & Battery Maintenance & Retail Agency',
      category: 'Tech & Gadgets',
      location: 'Osogbo & Ilesa',
      state: 'Osun',
      startupCost: 250000,
      sellingPrice: 320000,
      monthlyProfitEst: 180000,
      marginPercent: 28,
      difficulty: 'Medium',
      description: 'High demand for reliable power backup solutions due to grid instability. Partner with wholesale importers in Lagos for direct factory-rate lithium batteries and pure sine wave inverters.',
      marketGap: 'Lack of trained local technicians offering warranty-backed installation and maintenance in suburban Osun.',
      targetAudience: 'SMEs, supermarkets, residential homeowners, and professional offices.',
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
      sellingPrice: 155000,
      monthlyProfitEst: 95000,
      marginPercent: 29,
      difficulty: 'Easy',
      description: 'Source pure, unadulterated palm oil directly from artisanal processors in rural Osun / Ondo border communities and supply branded 5L & 25L kegs to urban retailers and households.',
      marketGap: 'Widespread adulteration in open markets creates high trust for tested, hygienic, packaged pure palm oil.',
      targetAudience: 'Households, local food vendors, catering services, and open market traders.',
      verified: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'opp-3',
      title: 'School Uniform & Educational Supplies Agency',
      category: 'Fashion & Apparel',
      location: 'Ede & Osogbo',
      state: 'Osun',
      startupCost: 300000,
      sellingPrice: 420000,
      monthlyProfitEst: 220000,
      marginPercent: 40,
      difficulty: 'Medium',
      description: 'Bulk supply of durable, custom-branded school uniforms, branded socks, and writing materials to private and public schools ahead of resumption terms.',
      marketGap: 'Schools prefer reliable local distributors who offer credit terms and consistent quality stitching.',
      targetAudience: 'Private nursery, primary, and secondary schools, and parents associations.',
      verified: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'opp-4',
      title: 'Organic Skincare & Herbal Cosmetics Distribution',
      category: 'Health & Beauty',
      location: 'Ile-Ife & Iwo',
      state: 'Osun',
      startupCost: 150000,
      sellingPrice: 240000,
      monthlyProfitEst: 130000,
      marginPercent: 60,
      difficulty: 'Easy',
      description: 'Distribution of certified organic black soap, shea butter infused lotions, and natural skincare products packaged for modern beauty stores and Instagram vendors.',
      marketGap: 'Rising demand for chemical-free, skin-friendly local organic cosmetics among youth and working class.',
      targetAudience: 'Salons, boutique stores, students, and young professionals.',
      verified: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'opp-5',
      title: 'Cold-Chain Frozen Foods & Poultry Depot',
      category: 'Agric & Food Processing',
      location: 'Lagos & Ibadan (Interstate Supply to Osun)',
      state: 'Lagos',
      startupCost: 650000,
      sellingPrice: 850000,
      monthlyProfitEst: 350000,
      marginPercent: 30,
      difficulty: 'Hard',
      description: 'Wholesale supply of frozen chicken, turkey, and fish boxes to local roadside barbecue spots, restaurant operators, and neighborhood cold rooms.',
      marketGap: 'High logistics cost; partnering with Assist2sell transport network solves inter-state delivery bottlenecks.',
      targetAudience: 'Restaurant owners, event caterers, and retail cold rooms.',
      verified: true,
      createdAt: new Date().toISOString()
    }
  ],
  suppliers: [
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
    },
    {
      id: 'sup-2',
      name: 'Osun Global Tech & Solar Importers',
      category: 'Tech & Gadgets',
      location: 'Osogbo, Osun State',
      phone: '08164713876',
      whatsapp: '08164713876',
      email: 'support@assist2sell.ng',
      rating: 4.8,
      verified: true,
      moq: '1 Inverter / 2 Batteries',
      products: ['Tubular Batteries', 'Pure Sine Inverters', 'Solar Panels', 'Charge Controllers'],
      description: 'Direct wholesale supplier of certified energy equipment with nationwide warranty support.'
    },
    {
      id: 'sup-3',
      name: 'Ife Heritage Garments & Textile Mill',
      category: 'Fashion & Apparel',
      location: 'Ile-Ife, Osun State',
      phone: '08061651713',
      whatsapp: '08061651713',
      email: 'assist2sellnig@gmail.com',
      rating: 4.7,
      verified: true,
      moq: '20 Pieces per size',
      products: ['School Uniforms', 'Corporate Wears', 'Ankara Fabrics', 'Custom T-Shirts'],
      description: 'Large scale garment production facility offering OEM and bulk distribution contracts.'
    },
    {
      id: 'sup-4',
      name: 'Ede Prime Cosmetics & Organics',
      category: 'Health & Beauty',
      location: 'Ede, Osun State',
      phone: '08164713876',
      whatsapp: '08164713876',
      email: 'assist2sellnig@gmail.com',
      rating: 4.6,
      verified: true,
      moq: '10 Cartons',
      products: ['Black Soap Liquid', 'Shea Butter Cream', 'Herbal Hair Growth Oils'],
      description: 'NAFDAC-compliant natural skincare laboratory producing premium retail-ready brands.'
    }
  ],
  distributions: [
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
    },
    {
      id: 'dist-2',
      title: 'Exclusive Regional Agent for Pure Osun Palm Oil',
      brand: 'AgroPrime Nigeria',
      category: 'Agric & Food Processing',
      location: 'Ibadan & Lagos',
      commission: 'N1,500 per 25L keg',
      requirements: 'Retail storefront or delivery van, N30,000 sign-up kit',
      status: 'Active',
      applicantsCount: 29
    },
    {
      id: 'dist-3',
      title: 'Campus Ambassador & Student Reseller Program',
      brand: 'Assist2sell Campus Hub',
      category: 'Education & Services',
      location: 'UNIOSUN, OAU, Federal Polytechnic Ede',
      commission: '20% commission on digital & physical study tools',
      requirements: 'Current student status, active WhatsApp status marketing',
      status: 'Active',
      applicantsCount: 52
    }
  ],
  leads: [
    {
      id: 'lead-1',
      customerName: 'Mrs. Adebayo Funke',
      phone: '08031234567',
      productInterest: 'Solar Inverter 2.5KVA',
      status: 'Negotiating',
      value: 320000,
      notes: 'Requested installation at her supermarket in station road Osogbo.',
      date: new Date().toISOString()
    },
    {
      id: 'lead-2',
      customerName: 'Mr. Chidi Okafor',
      phone: '08098765432',
      productInterest: 'Bulk Palm Oil (25L Kegs x 10)',
      status: 'Closed Won',
      value: 150000,
      notes: 'Delivered successfully to his restaurant in Ilesa.',
      date: new Date().toISOString()
    }
  ],
  saved: ['opp-1', 'opp-2'],
  users: [
    {
      id: 'user-1',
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
      preferredCategories: ['Tech & Gadgets', 'Agric & Food Processing'],
      capitalCategory: 'Above ₦1,000,000',
      businessModel: 'Wholesale distribution',
      experience: '5+ years'
    }
  ]
};

function loadData(): AppData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('Error reading data file, using defaults', e);
  }
  saveData(defaultData);
  return defaultData;
}

function saveData(data: AppData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving data file', e);
  }
}

let db = loadData();

// API Routes

// 1. Get all app data
app.get('/api/data', (req, res) => {
  res.json(db);
});

// Authentication Routes
app.post('/api/auth/register', (req, res) => {
  const {
    name, email, phone, whatsapp, password, userType,
    country, state, town, preferredCategories,
    capitalCategory, businessModel, experience
  } = req.body;

  const existing = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ success: false, error: 'Email address is already registered.' });
  }

  const newUser = {
    id: 'user-' + Date.now(),
    name,
    email,
    phone,
    whatsapp,
    password,
    userType: userType || 'Aspiring entrepreneur',
    role: userType === 'Product manufacturer or supplier' ? 'Supplier' : 'User',
    country: country || 'Nigeria',
    state: state || 'Osun',
    town: town || 'Osogbo',
    preferredCategories: preferredCategories || [],
    capitalCategory: capitalCategory || '₦100,001–₦300,000',
    businessModel: businessModel || 'Product resale',
    experience: experience || 'Beginner',
    emailVerified: false,
    verificationCode: '123456',
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  saveData(db);

  // Return user without password
  const { password: _, ...userSafe } = newUser;
  res.json({ success: true, user: userSafe });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  
  if (!user) {
    return res.status(401).json({ success: false, error: 'Invalid email address or password.' });
  }

  const { password: _, ...userSafe } = user;
  res.json({ success: true, user: userSafe });
});

app.post('/api/auth/verify-email', (req, res) => {
  const { email, code } = req.body;
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found.' });
  }

  user.emailVerified = true;
  saveData(db);
  const { password: _, ...userSafe } = user;
  res.json({ success: true, user: userSafe });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ success: false, error: 'Email address not found in our records.' });
  }
  // Simulate sending password reset instructions
  res.json({ success: true, message: 'Password reset instructions sent to your email.' });
});

app.put('/api/auth/profile', (req, res) => {
  const { email, ...updateData } = req.body;
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found.' });
  }

  Object.assign(user, updateData);
  saveData(db);
  const { password: _, ...userSafe } = user;
  res.json({ success: true, user: userSafe });
});

// 2. AI Opportunity Finder
app.post('/api/ai/opportunity-finder', async (req, res) => {
  try {
    const {
      country, state, town, capital, businessModel,
      productPreference, skills, workingHours, mode, customerSegment
    } = req.body;

    const prompt = `Act as an expert Nigerian business strategist and market research analyst for Assist2sell Global Concepts Limited (https://assist2sell.ng).
Generate at least 5 highly profitable, realistic business opportunities for an entrepreneur located in ${town || 'Osogbo'}, ${state || 'Osun'} State, ${country || 'Nigeria'}.
User Profile Parameters:
- Starting Capital: ${capital || '₦100,001–₦300,000'}
- Preferred Business Model: ${businessModel || 'Product resale'}
- Product/Service Preference: ${productPreference || 'General Retail & Distribution'}
- Skills & Experience: ${skills || 'Beginner'}
- Working Hours: ${workingHours || 'Full-time (8-10 hours/day)'}
- Mode: ${mode || 'Hybrid'}
- Customer Segment: ${customerSegment || 'General consumers and SMEs'}

Return strictly a valid JSON array of at least 5 objects with the following exact keys:
id (string),
title (string),
category (string),
location (string),
state (string),
startupCost (number in NGN),
operatingExpenses (number in NGN per month),
sellingPrices (string),
monthlyProfitEst (number in NGN),
marginPercent (number),
difficulty ("Easy" | "Medium" | "Hard"),
description (string),
problemSolved (string),
targetCustomers (string),
demandEvidence (string),
competitors (string),
marketGaps (string),
productsOrServices (string),
suppliers (array of objects with name, phone, whatsapp),
businessModel (string),
marketingStrategy (string),
customerAcquisition (string),
operationalReqs (string),
risks (string),
validationSteps (string),
implementationPlan (array of 4 strings representing Week 1 to Week 4 tasks),
scoring (object with demand (number 1-10), capitalCompatibility (number 1-10), supplierAccess (number 1-10), competition (number 1-10), margin (number 1-10), repeatPotential (number 1-10), distributionFeasibility (number 1-10), risk (number 1-10), totalScore (number 1-100), reasoning (string)),
verified (boolean set to true).

Do not include any markdown formatting like \`\`\`json or text outside the JSON array.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
    });

    const text = response.text || '[]';
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const generatedOpp = JSON.parse(cleaned);

    res.json({ success: true, opportunities: generatedOpp });
  } catch (error: any) {
    console.error('AI Opportunity Finder Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to generate opportunities' });
  }
});

// 3. AI Market Research Report Generator
app.post('/api/ai/market-research', async (req, res) => {
  try {
    const { town, state, sector } = req.body;
    const prompt = `You are a senior market research consultant for Assist2sell Global Concepts Limited.
Provide a comprehensive market research report for "${sector || 'General Retail & Distribution'}" in ${town || 'Ilesa'}, ${state || 'Osun'} State, Nigeria.
Include:
1. Executive Summary
2. Local Demand & Consumer Behavior
3. Top 3 Unmet Customer Pain Points & Market Gaps
4. Competitor Landscape & Pricing Analysis
5. Recommended Distribution Strategy & Profit Outlook
Format with clear markdown headings and bullet points.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
    });

    res.json({ success: true, report: response.text });
  } catch (error: any) {
    console.error('AI Market Research Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to generate market research report' });
  }
});

// 3.1 Local Market Intelligence Structured API
app.post('/api/ai/market-intelligence', async (req, res) => {
  try {
    const { country, state, town, category } = req.body;
    const prompt = `Act as an expert Nigerian market research analyst and field intelligence director for Assist2sell Global Concepts Limited (https://assist2sell.ng).
Conduct deep local market intelligence for category "${category || 'Fashion'}" in ${town || 'Ilesa'}, ${state || 'Osun'} State, ${country || 'Nigeria'}.

Return strictly a valid JSON object with the following keys:
- town (string)
- state (string)
- category (string)
- existingBusinessesSummary (string)
- commonProblems (array of objects with:
    problemDescription (string),
    whoExperiencesIt (string),
    availableEvidence (string),
    commercialImportance (string),
    commercialisableSolution (string, emphasizing solutions that do not require owning the primary business like marketing, photography, packaging, distribution, referrals),
    potentialPayer (string),
    implementationRequirements (string),
    validationMethod (string)
  )
- underservedSegments (string)
- supplyShortages (string)
- distributionChallenges (string)
- marketingChallenges (string)
- confidenceIndicator ("High Confidence" | "Medium Confidence" | "AI Hypothesis - Field Validation Required")
- sources (array of strings citing local market observations or trade reports)

Do not include any markdown formatting like \`\`\`json or text outside the JSON object.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
    });

    const text = response.text || '{}';
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const intelData = JSON.parse(cleaned);

    res.json({ success: true, intelligence: intelData });
  } catch (error: any) {
    console.error('Local Market Intelligence Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to generate market intelligence' });
  }
});

// 4. AI Marketing Studio Generator
app.post('/api/ai/marketing', async (req, res) => {
  try {
    const { productName, targetAudience, platform, keyBenefit } = req.body;
    const prompt = `You are a professional Nigerian digital marketer and copywriter for Assist2sell.
Create high-converting marketing copy for:
- Product/Service: ${productName}
- Target Audience: ${targetAudience}
- Channel: ${platform || 'WhatsApp Broadcast & Status'}
- Key Benefit: ${keyBenefit}

Provide 3 distinct options (e.g. 1. Direct & Urgent, 2. Storytelling / Problem-Solving, 3. Social Proof & Benefit-Driven) optimized for Nigerian buyers with clear call to actions and WhatsApp contact info (08061651713). Format in clean markdown.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
    });

    res.json({ success: true, copy: response.text });
  } catch (error: any) {
    console.error('AI Marketing Studio Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to generate marketing copy' });
  }
});

// 5. Save / Unsave Opportunity
app.post('/api/saved/toggle', (req, res) => {
  const { opportunityId } = req.body;
  const index = db.saved.indexOf(opportunityId);
  if (index > -1) {
    db.saved.splice(index, 1);
  } else {
    db.saved.push(opportunityId);
  }
  saveData(db);
  res.json({ success: true, saved: db.saved });
});

// 6. Add Custom Opportunity
app.post('/api/opportunities', (req, res) => {
  const newOpp = {
    id: 'opp-' + Date.now(),
    ...req.body,
    verified: false,
    createdAt: new Date().toISOString()
  };
  db.opportunities.unshift(newOpp);
  saveData(db);
  res.json({ success: true, opportunity: newOpp });
});

// 7. Add Supplier Listing
app.post('/api/suppliers', (req, res) => {
  const newSup = {
    id: 'sup-' + Date.now(),
    ...req.body,
    rating: 5.0,
    verified: false,
    verificationStatus: 'Unverified',
    createdAt: new Date().toISOString()
  };
  db.suppliers.unshift(newSup);
  saveData(db);
  res.json({ success: true, supplier: newSup });
});

// 7.1 Update Supplier Verification Status
app.post('/api/suppliers/verification', (req, res) => {
  const { id, verificationStatus } = req.body;
  const sup = db.suppliers.find((s: any) => s.id === id);
  if (sup) {
    sup.verificationStatus = verificationStatus;
    sup.verified = verificationStatus === 'Verified through documented checks';
    saveData(db);
    res.json({ success: true, suppliers: db.suppliers });
  } else {
    res.status(404).json({ success: false, error: 'Supplier not found' });
  }
});

// 8. Add Sales Lead
app.post('/api/leads', (req, res) => {
  const newLead = {
    id: 'lead-' + Date.now(),
    ...req.body,
    date: new Date().toISOString()
  };
  db.leads.unshift(newLead);
  saveData(db);
  res.json({ success: true, lead: newLead });
});

// 9. Update Lead Status
app.patch('/api/leads/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const lead = db.leads.find((l: any) => l.id === id);
  if (lead) {
    lead.status = status;
    saveData(db);
    res.json({ success: true, lead });
  } else {
    res.status(404).json({ success: false, error: 'Lead not found' });
  }
});

// 10. Admin Verify / Approve
app.post('/api/admin/verify', (req, res) => {
  const { id, type } = req.body; // type: 'supplier' | 'opportunity'
  if (type === 'supplier') {
    const sup = db.suppliers.find((s: any) => s.id === id);
    if (sup) { sup.verified = true; saveData(db); }
  } else if (type === 'opportunity') {
    const opp = db.opportunities.find((o: any) => o.id === id);
    if (opp) { opp.verified = true; saveData(db); }
  }
  res.json({ success: true, db });
});

// 11. Publish Distribution Opportunity
app.post('/api/distributions', (req, res) => {
  const newDist = {
    id: 'dist-' + Date.now(),
    ...req.body,
    approved: false, // requires admin approval system
    applicantsCount: 0,
    createdAt: new Date().toISOString()
  };
  db.distributions.unshift(newDist);
  saveData(db);
  res.json({ success: true, distribution: newDist });
});

// 12. Admin Approve / Reject Distribution Opportunity
app.post('/api/admin/approve-distribution', (req, res) => {
  const { id, approved } = req.body;
  const dist = db.distributions.find((d: any) => d.id === id);
  if (dist) {
    dist.approved = approved;
    saveData(db);
    res.json({ success: true, distributions: db.distributions });
  } else {
    res.status(404).json({ success: false, error: 'Distribution opportunity not found' });
  }
});

// 13. Apply for Distribution Opportunity
app.post('/api/distributions/apply', (req, res) => {
  const { distributionId, applicantName, applicantPhone } = req.body;
  const dist = db.distributions.find((d: any) => d.id === distributionId);
  if (dist) {
    dist.applicantsCount = (dist.applicantsCount || 0) + 1;
    saveData(db);
    res.json({ success: true, message: 'Application submitted successfully!', distributions: db.distributions });
  } else {
    res.status(404).json({ success: false, error: 'Opportunity not found' });
  }
});

// Vite middleware integration for development
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Assist2Sell Opportunity Hub running at http://localhost:${PORT}`);
});
