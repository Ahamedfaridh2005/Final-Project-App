export interface UrgencyClassification {
  urgency: 'Low' | 'Medium' | 'High' | 'Critical';
  confidence: number;
  reasoning?: string;
  factors?: string[];
  wordAnalysis?: WordAnalysisResult;
  locationSecurity?: LocationSecurityAssessment;
  parameterScores?: ParameterScores;
}

export interface WordAnalysisResult {
  highUrgencyWords: string[];
  mediumUrgencyWords: string[];
  lowUrgencyWords: string[];
  criticalUrgencyWords: string[];
  totalScore: number;
  wordCount: number;
}

export interface LocationSecurityAssessment {
  locationType: 'residential' | 'commercial' | 'public' | 'highway' | 'school' | 'hospital' | 'government' | 'market' | 'religious';
  securityLevel: 'low' | 'medium' | 'high' | 'critical';
  populationDensity: 'low' | 'medium' | 'high' | 'very_high';
  timeSensitivity: 'low' | 'medium' | 'high' | 'critical';
  impactMultiplier: number;
}

export interface ParameterScores {
  wordAnalysisScore: number;
  locationSecurityScore: number;
  timeSensitivityScore: number;
  populationImpactScore: number;
  infrastructureImpactScore: number;
  safetyRiskScore: number;
  sizeSeverityScore: number;
  locationTypeScore: number;
  impactScopeScore: number;
  finalWeightedScore: number;
}

export interface SizeSeverityAnalysis {
  size: 'tiny' | 'small' | 'medium' | 'large' | 'massive';
  severity: 'minor' | 'moderate' | 'severe' | 'critical';
  impactMultiplier: number;
  keywords: string[];
}

export interface LocationTypeAnalysis {
  locationType: 'residential' | 'commercial' | 'highway' | 'street' | 'school' | 'hospital' | 'market' | 'government' | 'religious';
  urgencyLevel: 'low' | 'medium' | 'high' | 'critical';
  baseScore: number;
  keywords: string[];
}

export interface CategoryUrgencyRules {
  category: string;
  baseUrgency: 'Low' | 'Medium' | 'High' | 'Critical';
  criticalKeywords: string[];
  highKeywords: string[];
  mediumKeywords: string[];
  lowKeywords: string[];
  titlePatterns: {
    critical: string[];
    high: string[];
    medium: string[];
    low: string[];
  };
}

// India-specific word-level urgency analysis
const INDIA_URGENCY_WORDS = {
  critical: [
    // Emergency situations
    'emergency', 'urgent', 'immediate', 'critical', 'dangerous', 'hazardous',
    'life threatening', 'death', 'fatal', 'accident', 'collision', 'crash',
    'explosion', 'fire', 'flood', 'earthquake', 'cyclone', 'storm',
    'gas leak', 'chemical spill', 'contamination', 'poisoning',
    'terrorist', 'bomb', 'attack', 'violence', 'riot', 'mob',
    
    // Infrastructure emergencies
    'bridge collapse', 'building collapse', 'roof collapse', 'wall collapse',
    'power grid failure', 'water supply cut', 'sewage overflow',
    'road blocked', 'traffic jam', 'vehicle stuck', 'ambulance blocked',
    
    // Health emergencies
    'epidemic', 'outbreak', 'disease', 'infection', 'contamination',
    'food poisoning', 'water contamination', 'air pollution',
    
    // Security emergencies
    'terrorist attack', 'bomb threat', 'security breach', 'unauthorized access',
    'theft', 'robbery', 'vandalism', 'arson', 'sabotage'
  ],
  
  high: [
    // Safety hazards
    'unsafe', 'hazard', 'risk', 'danger', 'injury', 'harm', 'damage',
    'broken', 'cracked', 'damaged', 'faulty', 'malfunction', 'not working',
    'blocked', 'obstructed', 'impassable', 'closed', 'shut down',
    
    // Traffic and transportation
    'pothole', 'speed breaker', 'traffic signal', 'street light', 'streetlight',
    'road repair', 'construction', 'digging', 'excavation',
    'bus stop', 'metro station', 'railway station', 'airport',
    'parking', 'vehicle', 'car', 'bike', 'scooter', 'auto rickshaw',
    
    // Public services
    'water supply', 'electricity', 'power', 'internet', 'phone',
    'garbage', 'waste', 'sewage', 'drainage', 'flooding',
    'hospital', 'clinic', 'pharmacy', 'medical', 'ambulance',
    'police', 'security', 'guard', 'watchman',
    
    // Commercial areas
    'market', 'mall', 'shop', 'store', 'restaurant', 'hotel',
    'bank', 'atm', 'office', 'building', 'complex'
  ],
  
  medium: [
    // General maintenance
    'maintenance', 'repair', 'fix', 'service', 'cleaning', 'upkeep',
    'renovation', 'construction', 'development', 'improvement',
    'painting', 'plastering', 'tiling', 'flooring',
    
    // Public facilities
    'park', 'garden', 'playground', 'sports', 'gym', 'fitness',
    'library', 'school', 'college', 'university', 'education',
    'community center', 'auditorium', 'hall', 'meeting room',
    
    // Utilities
    'street cleaning', 'sweeping', 'dusting', 'mopping',
    'tree trimming', 'landscaping', 'gardening', 'planting',
    'signage', 'boards', 'notices', 'information'
  ],
  
  low: [
    // Cosmetic and aesthetic
    'cosmetic', 'aesthetic', 'beauty', 'appearance', 'look',
    'graffiti', 'posters', 'stickers', 'advertisements',
    'decoration', 'ornament', 'design', 'art', 'sculpture',
    
    // Minor improvements
    'minor', 'small', 'little', 'slight', 'tiny', 'petty',
    'optional', 'suggestion', 'recommendation', 'proposal',
    'enhancement', 'upgrade', 'modernization', 'digitization',
    
    // Non-urgent
    'routine', 'regular', 'periodic', 'scheduled', 'planned',
    'future', 'later', 'when possible', 'convenient'
  ]
};

// India-specific location security assessment
const INDIA_LOCATION_SECURITY = {
  // High security locations
  critical: {
    locations: ['hospital', 'medical', 'clinic', 'ambulance', 'emergency', 'police', 'security', 'government', 'ministry', 'secretariat', 'court', 'judge', 'embassy', 'consulate', 'airport', 'railway station', 'metro', 'bus depot', 'school', 'college', 'university', 'children', 'students'],
    securityLevel: 'critical' as const,
    impactMultiplier: 2.5
  },
  
  // High security commercial areas
  high: {
    locations: ['bank', 'atm', 'jewellery', 'gold', 'cash', 'money', 'market', 'mall', 'shopping', 'commercial', 'business', 'office', 'corporate', 'hotel', 'restaurant', 'food', 'medicine', 'pharmacy', 'fuel', 'petrol', 'diesel', 'gas station'],
    securityLevel: 'high' as const,
    impactMultiplier: 2.0
  },
  
  // Medium security residential areas
  medium: {
    locations: ['residential', 'colony', 'society', 'apartment', 'flat', 'house', 'home', 'family', 'elderly', 'senior', 'women', 'children', 'park', 'garden', 'playground', 'community'],
    securityLevel: 'medium' as const,
    impactMultiplier: 1.5
  },
  
  // Lower security areas
  low: {
    locations: ['street', 'road', 'lane', 'alley', 'corner', 'junction', 'crossing', 'bridge', 'flyover', 'highway', 'expressway', 'toll', 'temple', 'mosque', 'church', 'religious', 'worship'],
    securityLevel: 'low' as const,
    impactMultiplier: 1.0
  }
};

// India-specific time sensitivity factors
const INDIA_TIME_SENSITIVITY = {
  critical: ['morning', 'evening', 'rush hour', 'peak time', 'school time', 'office hours', 'festival', 'holiday', 'election', 'exam', 'medical emergency', 'ambulance', 'fire', 'police'],
  high: ['weekday', 'working day', 'business hours', 'shopping time', 'lunch time', 'dinner time', 'traffic', 'commute', 'public transport'],
  medium: ['weekend', 'holiday', 'leisure', 'recreation', 'entertainment', 'sports', 'cultural'],
  low: ['night', 'late night', 'early morning', 'off hours', 'maintenance time', 'non-peak']
};

// India-specific population density indicators
const INDIA_POPULATION_DENSITY = {
  very_high: ['market', 'mall', 'shopping', 'station', 'bus stop', 'metro', 'airport', 'railway', 'hospital', 'school', 'college', 'university', 'temple', 'mosque', 'church', 'festival', 'fair', 'mela', 'gathering', 'crowd', 'mob'],
  high: ['commercial', 'business', 'office', 'bank', 'atm', 'restaurant', 'hotel', 'park', 'garden', 'playground', 'community', 'residential', 'colony', 'society'],
  medium: ['residential', 'colony', 'society', 'apartment', 'flat', 'house', 'home', 'street', 'road', 'lane'],
  low: ['highway', 'expressway', 'bridge', 'flyover', 'toll', 'remote', 'isolated', 'rural', 'village']
};

// Size and severity analysis for better accuracy
const SIZE_SEVERITY_ANALYSIS = {
  tiny: {
    size: 'tiny' as const,
    severity: 'minor' as const,
    impactMultiplier: 0.5,
    keywords: ['tiny', 'small', 'minor', 'little', 'slight', 'tiny', 'mini', 'micro', 'insignificant', 'negligible']
  },
  small: {
    size: 'small' as const,
    severity: 'minor' as const,
    impactMultiplier: 0.7,
    keywords: ['small', 'minor', 'little', 'slight', 'small-sized', 'compact', 'minor', 'petty']
  },
  medium: {
    size: 'medium' as const,
    severity: 'moderate' as const,
    impactMultiplier: 1.0,
    keywords: ['medium', 'moderate', 'average', 'normal', 'regular', 'standard', 'typical']
  },
  large: {
    size: 'large' as const,
    severity: 'severe' as const,
    impactMultiplier: 1.5,
    keywords: ['large', 'big', 'huge', 'massive', 'enormous', 'giant', 'major', 'significant', 'substantial', 'considerable']
  },
  massive: {
    size: 'massive' as const,
    severity: 'critical' as const,
    impactMultiplier: 2.0,
    keywords: ['massive', 'enormous', 'huge', 'giant', 'colossal', 'tremendous', 'immense', 'vast', 'extensive', 'widespread']
  }
};

// Location type analysis for better accuracy
const LOCATION_TYPE_ANALYSIS = {
  highway: {
    locationType: 'highway' as const,
    urgencyLevel: 'high' as const,
    baseScore: 80,
    keywords: ['highway', 'expressway', 'national highway', 'state highway', 'main road', 'arterial road', 'trunk road', 'bypass', 'ring road', 'outer ring', 'inner ring']
  },
  street: {
    locationType: 'street' as const,
    urgencyLevel: 'medium' as const,
    baseScore: 60,
    keywords: ['street', 'road', 'lane', 'avenue', 'boulevard', 'drive', 'way', 'path', 'alley', 'corner', 'junction', 'crossing']
  },
  residential: {
    locationType: 'residential' as const,
    urgencyLevel: 'medium' as const,
    baseScore: 50,
    keywords: ['residential', 'colony', 'society', 'apartment', 'flat', 'house', 'home', 'villa', 'bungalow', 'residency', 'housing', 'colony']
  },
  commercial: {
    locationType: 'commercial' as const,
    urgencyLevel: 'high' as const,
    baseScore: 75,
    keywords: ['commercial', 'business', 'office', 'corporate', 'market', 'shopping', 'mall', 'plaza', 'complex', 'center', 'hub']
  },
  school: {
    locationType: 'school' as const,
    urgencyLevel: 'critical' as const,
    baseScore: 90,
    keywords: ['school', 'college', 'university', 'education', 'student', 'children', 'kids', 'academy', 'institute', 'campus', 'playground']
  },
  hospital: {
    locationType: 'hospital' as const,
    urgencyLevel: 'critical' as const,
    baseScore: 95,
    keywords: ['hospital', 'medical', 'clinic', 'healthcare', 'doctor', 'patient', 'ambulance', 'emergency', 'medical center', 'health center', 'dispensary']
  },
  market: {
    locationType: 'market' as const,
    urgencyLevel: 'high' as const,
    baseScore: 80,
    keywords: ['market', 'bazaar', 'shopping', 'mall', 'plaza', 'commercial', 'retail', 'store', 'shop', 'vendor', 'stall', 'hawker']
  },
  government: {
    locationType: 'government' as const,
    urgencyLevel: 'critical' as const,
    baseScore: 90,
    keywords: ['government', 'ministry', 'secretariat', 'office', 'department', 'municipal', 'corporation', 'council', 'authority', 'commission', 'board']
  },
  religious: {
    locationType: 'religious' as const,
    urgencyLevel: 'high' as const,
    baseScore: 75,
    keywords: ['temple', 'mosque', 'church', 'gurudwara', 'mandir', 'masjid', 'religious', 'worship', 'prayer', 'spiritual', 'sacred', 'holy']
  }
};

// Impact scope analysis
const IMPACT_SCOPE_ANALYSIS = {
  individual: {
    scope: 'individual',
    multiplier: 0.5,
    keywords: ['single', 'one', 'individual', 'personal', 'private', 'isolated', 'alone']
  },
  local: {
    scope: 'local',
    multiplier: 1.0,
    keywords: ['local', 'nearby', 'neighborhood', 'area', 'zone', 'sector', 'block']
  },
  community: {
    scope: 'community',
    multiplier: 1.5,
    keywords: ['community', 'society', 'colony', 'residential', 'multiple', 'several', 'many', 'group']
  },
  citywide: {
    scope: 'citywide',
    multiplier: 2.0,
    keywords: ['city', 'entire', 'whole', 'all', 'widespread', 'extensive', 'major', 'significant', 'hundreds', 'thousands']
  }
};

// Enhanced tokenization-based urgency classification
export interface TokenAnalysisResult {
  tokens: string[];
  urgencyTokens: { [key: string]: number };
  locationTokens: { [key: string]: number };
  severityTokens: { [key: string]: number };
  combinedScore: number;
  reasoning: string;
}

// Token-based urgency classification rules
const TOKEN_URGENCY_RULES = {
  // High urgency tokens
  high: {
    'pothole': 80,
    'damage': 75,
    'unsafe': 85,
    'hazard': 80,
    'broken': 70,
    'blocked': 90,
    'impassable': 95,
    'emergency': 100,
    'critical': 95,
    'urgent': 90,
    'dangerous': 85,
    'accident': 90,
    'injury': 95,
    'flood': 90,
    'leak': 85,
    'burst': 90,
    'collapse': 95,
    'fire': 95,
    'explosion': 100,
    'gas': 90,
    'contamination': 85,
    'outage': 80,
    'malfunction': 75,
    'signal': 70,
    'traffic': 65,
    'jam': 70,
    'vehicle': 60,
    'cars': 60,
    'affected': 65
  },
  
  // Medium urgency tokens
  medium: {
    'street': 50,
    'road': 45,
    'maintenance': 40,
    'repair': 45,
    'service': 35,
    'cleaning': 30,
    'upkeep': 35,
    'crack': 55,
    'wear': 50,
    'resurfacing': 45,
    'construction': 50,
    'development': 40,
    'improvement': 35,
    'upgrade': 30,
    'renovation': 35,
    'painting': 25,
    'plastering': 30,
    'tiling': 25,
    'flooring': 30
  },
  
  // Low urgency tokens
  low: {
    'cosmetic': 20,
    'aesthetic': 15,
    'beauty': 10,
    'appearance': 15,
    'look': 10,
    'graffiti': 25,
    'posters': 20,
    'stickers': 15,
    'advertisements': 20,
    'decoration': 15,
    'ornament': 10,
    'design': 15,
    'art': 10,
    'sculpture': 15,
    'minor': 25,
    'small': 20,
    'little': 15,
    'slight': 20,
    'tiny': 15,
    'petty': 20,
    'optional': 10,
    'suggestion': 15,
    'recommendation': 15,
    'proposal': 15,
    'enhancement': 20,
    'modernization': 25,
    'digitization': 20,
    'routine': 15,
    'regular': 15,
    'periodic': 15,
    'scheduled': 15,
    'planned': 15,
    'future': 10,
    'later': 10,
    'convenient': 10
  },
  
  // Location-based urgency modifiers
  location: {
    'highway': 1.5,
    'expressway': 1.5,
    'national highway': 1.6,
    'state highway': 1.4,
    'main road': 1.3,
    'arterial road': 1.4,
    'trunk road': 1.3,
    'bypass': 1.4,
    'ring road': 1.3,
    'outer ring': 1.3,
    'inner ring': 1.2,
    'street': 1.0,
    'road': 1.0,
    'lane': 0.9,
    'avenue': 1.0,
    'boulevard': 1.0,
    'drive': 1.0,
    'way': 1.0,
    'path': 0.8,
    'alley': 0.8,
    'corner': 0.9,
    'junction': 1.1,
    'crossing': 1.1,
    'bridge': 1.4,
    'flyover': 1.3,
    'toll': 1.2,
    'residential': 0.8,
    'colony': 0.8,
    'society': 0.8,
    'apartment': 0.8,
    'flat': 0.8,
    'house': 0.8,
    'home': 0.8,
    'villa': 0.8,
    'bungalow': 0.8,
    'residency': 0.8,
    'housing': 0.8,
    'commercial': 1.2,
    'business': 1.2,
    'office': 1.1,
    'corporate': 1.2,
    'market': 1.3,
    'shopping': 1.2,
    'mall': 1.2,
    'plaza': 1.2,
    'complex': 1.1,
    'center': 1.1,
    'hub': 1.2,
    'school': 1.4,
    'college': 1.3,
    'university': 1.3,
    'education': 1.3,
    'student': 1.3,
    'children': 1.4,
    'kids': 1.4,
    'academy': 1.2,
    'institute': 1.2,
    'campus': 1.2,
    'playground': 1.3,
    'hospital': 1.5,
    'medical': 1.4,
    'clinic': 1.3,
    'healthcare': 1.4,
    'doctor': 1.3,
    'patient': 1.4,
    'ambulance': 1.5,
    'emergency': 1.6,
    'medical center': 1.4,
    'health center': 1.3,
    'dispensary': 1.2,
    'government': 1.4,
    'ministry': 1.4,
    'secretariat': 1.4,
    'department': 1.3,
    'municipal': 1.3,
    'corporation': 1.3,
    'council': 1.3,
    'authority': 1.3,
    'commission': 1.3,
    'board': 1.2,
    'temple': 1.2,
    'mosque': 1.2,
    'church': 1.2,
    'gurudwara': 1.2,
    'mandir': 1.2,
    'masjid': 1.2,
    'religious': 1.2,
    'worship': 1.1,
    'prayer': 1.1,
    'spiritual': 1.1,
    'sacred': 1.1,
    'holy': 1.1
  }
};

// Category-specific urgency rules for improved accuracy
const CATEGORY_RULES: CategoryUrgencyRules[] = [
  {
    category: 'road',
    baseUrgency: 'High',
    criticalKeywords: ['emergency', 'blocked', 'impassable', 'collapse', 'bridge', 'tunnel', 'flooded'],
    highKeywords: ['pothole', 'damage', 'unsafe', 'hazard', 'vehicle damage', 'cars affected', 'traffic jam', 'blocking'],
    mediumKeywords: ['crack', 'wear', 'maintenance', 'repair', 'resurfacing'],
    lowKeywords: ['cosmetic', 'paint', 'marking', 'signage'],
    titlePatterns: {
      critical: ['emergency', 'blocked', 'collapse', 'flooded', 'impassable'],
      high: ['pothole', 'damage', 'hazard', 'unsafe', 'broken'],
      medium: ['crack', 'wear', 'maintenance', 'repair'],
      low: ['paint', 'marking', 'cosmetic', 'signage']
    }
  },
  {
    category: 'lighting',
    baseUrgency: 'Medium',
    criticalKeywords: ['emergency', 'dark', 'crime', 'unsafe', 'dangerous', 'accident'],
    highKeywords: ['broken', 'not working', 'out', 'flickering', 'hazard', 'safety'],
    mediumKeywords: ['dim', 'maintenance', 'repair', 'replacement'],
    lowKeywords: ['cosmetic', 'upgrade', 'improvement'],
    titlePatterns: {
      critical: ['emergency', 'dark', 'crime', 'unsafe'],
      high: ['broken', 'out', 'not working', 'flickering'],
      medium: ['dim', 'maintenance', 'repair'],
      low: ['upgrade', 'improvement', 'cosmetic']
    }
  },
  {
    category: 'sanitation',
    baseUrgency: 'Medium',
    criticalKeywords: ['overflow', 'hazard', 'health', 'disease', 'contamination', 'emergency'],
    highKeywords: ['overflowing', 'blocked', 'smell', 'attracting', 'pests', 'rats'],
    mediumKeywords: ['full', 'collection', 'pickup', 'schedule'],
    lowKeywords: ['cosmetic', 'cleanup', 'beautification'],
    titlePatterns: {
      critical: ['health hazard', 'contamination', 'disease', 'emergency'],
      high: ['overflowing', 'blocked', 'smell', 'pests'],
      medium: ['full', 'collection', 'pickup'],
      low: ['cleanup', 'beautification', 'cosmetic']
    }
  },
  {
    category: 'water',
    baseUrgency: 'High',
    criticalKeywords: ['leak', 'flood', 'emergency', 'contamination', 'health', 'burst'],
    highKeywords: ['broken', 'not working', 'low pressure', 'discolored', 'smell'],
    mediumKeywords: ['maintenance', 'repair', 'upgrade'],
    lowKeywords: ['cosmetic', 'improvement'],
    titlePatterns: {
      critical: ['leak', 'flood', 'burst', 'contamination'],
      high: ['broken', 'not working', 'low pressure'],
      medium: ['maintenance', 'repair'],
      low: ['improvement', 'cosmetic']
    }
  },
  {
    category: 'drainage',
    baseUrgency: 'High',
    criticalKeywords: ['flood', 'blocked', 'overflow', 'emergency', 'water', 'damage'],
    highKeywords: ['blocked', 'overflowing', 'backup', 'flooding', 'water'],
    mediumKeywords: ['maintenance', 'cleaning', 'repair'],
    lowKeywords: ['cosmetic', 'improvement'],
    titlePatterns: {
      critical: ['flood', 'emergency', 'blocked', 'overflow'],
      high: ['blocked', 'overflowing', 'backup', 'flooding'],
      medium: ['maintenance', 'cleaning'],
      low: ['improvement', 'cosmetic']
    }
  },
  {
    category: 'parks',
    baseUrgency: 'Low',
    criticalKeywords: ['emergency', 'injury', 'unsafe', 'dangerous', 'accident'],
    highKeywords: ['broken', 'damaged', 'unsafe', 'hazard', 'sharp', 'dangerous'],
    mediumKeywords: ['maintenance', 'repair', 'upgrade'],
    lowKeywords: ['cosmetic', 'beautification', 'improvement', 'landscaping'],
    titlePatterns: {
      critical: ['emergency', 'injury', 'accident', 'unsafe'],
      high: ['broken', 'damaged', 'hazard', 'sharp'],
      medium: ['maintenance', 'repair'],
      low: ['beautification', 'landscaping', 'cosmetic']
    }
  },
  {
    category: 'traffic',
    baseUrgency: 'High',
    criticalKeywords: ['emergency', 'accident', 'blocked', 'impassable', 'dangerous'],
    highKeywords: ['malfunction', 'broken', 'not working', 'hazard', 'unsafe', 'signal'],
    mediumKeywords: ['maintenance', 'repair', 'upgrade'],
    lowKeywords: ['cosmetic', 'improvement'],
    titlePatterns: {
      critical: ['emergency', 'accident', 'blocked', 'impassable'],
      high: ['malfunction', 'broken', 'not working', 'signal'],
      medium: ['maintenance', 'repair'],
      low: ['improvement', 'cosmetic']
    }
  }
];

export class HuggingFaceService {
  private apiKey: string;
  private baseUrl = 'https://api-inference.huggingface.co/models/facebook/bart-large-mnli';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async classifyUrgencyWithCategory(text: string, category: string, title: string): Promise<UrgencyClassification> {
    console.log('🎯 Starting enhanced India-specific classification...');
    
    // Step 1: Enhanced tokenization analysis
    const tokenAnalysis = this.analyzeTokens(text, title, category);
    console.log('🔤 Token analysis result:', tokenAnalysis);
    
    // Step 2: Word-level analysis
    const wordAnalysis = this.analyzeWords(text, title);
    console.log('📝 Word analysis result:', wordAnalysis);
    
    // Step 3: Location security assessment
    const locationSecurity = this.assessLocationSecurity(text, title);
    console.log('🏢 Location security assessment:', locationSecurity);
    
    // Step 4: Multi-parameter scoring with token analysis
    const parameterScores = this.calculateParameterScores(wordAnalysis, locationSecurity, text, title, category, tokenAnalysis);
    console.log('📊 Parameter scores:', parameterScores);
    
    // Step 5: Final classification
    const finalClassification = this.determineFinalUrgency(parameterScores, wordAnalysis, locationSecurity, tokenAnalysis);
    console.log('🎯 Final classification:', finalClassification);
    
    return finalClassification;
  }

  // Enhanced tokenization analysis function
  private analyzeTokens(text: string, title: string, category: string): TokenAnalysisResult {
    const fullText = `${title} ${text}`.toLowerCase();
    
    // Tokenize the text (split by spaces and punctuation)
    const tokens = fullText
      .replace(/[^\w\s]/g, ' ') // Replace punctuation with spaces
      .split(/\s+/)
      .filter(token => token.length > 0); // Remove empty tokens
    
    console.log('🔤 Tokens extracted:', tokens);
    
    const urgencyTokens: { [key: string]: number } = {};
    const locationTokens: { [key: string]: number } = {};
    const severityTokens: { [key: string]: number } = {};
    
    let totalUrgencyScore = 0;
    let totalLocationModifier = 1.0;
    let reasoning = '';
    
    // Analyze each token
    tokens.forEach(token => {
      // Check high urgency tokens
      if (TOKEN_URGENCY_RULES.high[token]) {
        urgencyTokens[token] = TOKEN_URGENCY_RULES.high[token];
        totalUrgencyScore += TOKEN_URGENCY_RULES.high[token];
        reasoning += `High urgency token "${token}" (${TOKEN_URGENCY_RULES.high[token]}) `;
      }
      // Check medium urgency tokens
      else if (TOKEN_URGENCY_RULES.medium[token]) {
        urgencyTokens[token] = TOKEN_URGENCY_RULES.medium[token];
        totalUrgencyScore += TOKEN_URGENCY_RULES.medium[token];
        reasoning += `Medium urgency token "${token}" (${TOKEN_URGENCY_RULES.medium[token]}) `;
      }
      // Check low urgency tokens
      else if (TOKEN_URGENCY_RULES.low[token]) {
        urgencyTokens[token] = TOKEN_URGENCY_RULES.low[token];
        totalUrgencyScore += TOKEN_URGENCY_RULES.low[token];
        reasoning += `Low urgency token "${token}" (${TOKEN_URGENCY_RULES.low[token]}) `;
      }
      
      // Check location modifiers
      if (TOKEN_URGENCY_RULES.location[token]) {
        locationTokens[token] = TOKEN_URGENCY_RULES.location[token];
        totalLocationModifier *= TOKEN_URGENCY_RULES.location[token];
        reasoning += `Location modifier "${token}" (${TOKEN_URGENCY_RULES.location[token]}) `;
      }
    });
    
    // Apply specific rules for pothole classification
    const hasPothole = tokens.includes('pothole');
    const hasStreet = tokens.includes('street') || tokens.includes('road');
    const hasHighway = tokens.includes('highway') || tokens.includes('expressway');
    
    if (hasPothole) {
      if (hasHighway) {
        totalUrgencyScore = Math.max(totalUrgencyScore, 85); // High priority for highway potholes
        reasoning += 'Highway pothole detected - HIGH priority ';
      } else if (hasStreet) {
        totalUrgencyScore = Math.max(totalUrgencyScore, 60); // Medium priority for street potholes
        reasoning += 'Street pothole detected - MEDIUM priority ';
      } else {
        totalUrgencyScore = Math.max(totalUrgencyScore, 80); // High priority for general potholes
        reasoning += 'Pothole detected - HIGH priority ';
      }
    }
    
    // Calculate combined score with location modifier
    const combinedScore = (totalUrgencyScore / tokens.length) * totalLocationModifier;
    
    console.log('📊 Token analysis summary:', {
      totalTokens: tokens.length,
      urgencyTokens: Object.keys(urgencyTokens).length,
      locationTokens: Object.keys(locationTokens).length,
      totalUrgencyScore,
      totalLocationModifier,
      combinedScore
    });
    
    return {
      tokens,
      urgencyTokens,
      locationTokens,
      severityTokens,
      combinedScore,
      reasoning: reasoning.trim()
    };
  }

  private analyzeWords(text: string, title: string): WordAnalysisResult {
    const fullText = `${title} ${text}`.toLowerCase();
    const words = fullText.split(/\s+/);
    
    const criticalWords = words.filter(word => 
      INDIA_URGENCY_WORDS.critical.some(keyword => 
        word.includes(keyword) || keyword.includes(word)
      )
    );
    
    const highWords = words.filter(word => 
      INDIA_URGENCY_WORDS.high.some(keyword => 
        word.includes(keyword) || keyword.includes(word)
      )
    );
    
    const mediumWords = words.filter(word => 
      INDIA_URGENCY_WORDS.medium.some(keyword => 
        word.includes(keyword) || keyword.includes(word)
      )
    );
    
    const lowWords = words.filter(word => 
      INDIA_URGENCY_WORDS.low.some(keyword => 
        word.includes(keyword) || keyword.includes(word)
      )
    );
    
    // Calculate weighted score
    const totalScore = (criticalWords.length * 4) + (highWords.length * 3) + (mediumWords.length * 2) + (lowWords.length * 1);
    
    return {
      criticalUrgencyWords: criticalWords,
      highUrgencyWords: highWords,
      mediumUrgencyWords: mediumWords,
      lowUrgencyWords: lowWords,
      totalScore,
      wordCount: words.length
    };
  }

  private assessLocationSecurity(text: string, title: string): LocationSecurityAssessment {
    const fullText = `${title} ${text}`.toLowerCase();
    
    // Determine location type and security level
    let locationType: LocationSecurityAssessment['locationType'] = 'public';
    let securityLevel: LocationSecurityAssessment['securityLevel'] = 'medium';
    let impactMultiplier = 1.0;
    
    // Check for critical security locations
    if (INDIA_LOCATION_SECURITY.critical.locations.some(loc => fullText.includes(loc))) {
      locationType = 'hospital'; // or other critical type
      securityLevel = 'critical';
      impactMultiplier = INDIA_LOCATION_SECURITY.critical.impactMultiplier;
    }
    // Check for high security locations
    else if (INDIA_LOCATION_SECURITY.high.locations.some(loc => fullText.includes(loc))) {
      locationType = 'commercial';
      securityLevel = 'high';
      impactMultiplier = INDIA_LOCATION_SECURITY.high.impactMultiplier;
    }
    // Check for medium security locations
    else if (INDIA_LOCATION_SECURITY.medium.locations.some(loc => fullText.includes(loc))) {
      locationType = 'residential';
      securityLevel = 'medium';
      impactMultiplier = INDIA_LOCATION_SECURITY.medium.impactMultiplier;
    }
    // Default to low security
    else {
      locationType = 'public';
      securityLevel = 'low';
      impactMultiplier = INDIA_LOCATION_SECURITY.low.impactMultiplier;
    }
    
    // Determine population density
    let populationDensity: LocationSecurityAssessment['populationDensity'] = 'medium';
    if (INDIA_POPULATION_DENSITY.very_high.some(loc => fullText.includes(loc))) {
      populationDensity = 'very_high';
    } else if (INDIA_POPULATION_DENSITY.high.some(loc => fullText.includes(loc))) {
      populationDensity = 'high';
    } else if (INDIA_POPULATION_DENSITY.medium.some(loc => fullText.includes(loc))) {
      populationDensity = 'medium';
    } else if (INDIA_POPULATION_DENSITY.low.some(loc => fullText.includes(loc))) {
      populationDensity = 'low';
    }
    
    // Determine time sensitivity
    let timeSensitivity: LocationSecurityAssessment['timeSensitivity'] = 'medium';
    if (INDIA_TIME_SENSITIVITY.critical.some(time => fullText.includes(time))) {
      timeSensitivity = 'critical';
    } else if (INDIA_TIME_SENSITIVITY.high.some(time => fullText.includes(time))) {
      timeSensitivity = 'high';
    } else if (INDIA_TIME_SENSITIVITY.medium.some(time => fullText.includes(time))) {
      timeSensitivity = 'medium';
    } else if (INDIA_TIME_SENSITIVITY.low.some(time => fullText.includes(time))) {
      timeSensitivity = 'low';
    }
    
    return {
      locationType,
      securityLevel,
      populationDensity,
      timeSensitivity,
      impactMultiplier
    };
  }

  private analyzeSizeSeverity(text: string, title: string): SizeSeverityAnalysis {
    const fullText = `${title} ${text}`.toLowerCase();
    
    // Check for size indicators
    for (const [key, analysis] of Object.entries(SIZE_SEVERITY_ANALYSIS)) {
      if (analysis.keywords.some(keyword => fullText.includes(keyword))) {
        return analysis;
      }
    }
    
    // Default to medium if no size indicators found
    return SIZE_SEVERITY_ANALYSIS.medium;
  }

  private analyzeLocationType(text: string, title: string): LocationTypeAnalysis {
    const fullText = `${title} ${text}`.toLowerCase();
    
    // Check for location type indicators
    for (const [key, analysis] of Object.entries(LOCATION_TYPE_ANALYSIS)) {
      if (analysis.keywords.some(keyword => fullText.includes(keyword))) {
        return analysis;
      }
    }
    
    // Default to street if no specific location found
    return LOCATION_TYPE_ANALYSIS.street;
  }

  private analyzeImpactScope(text: string, title: string): { scope: string; multiplier: number } {
    const fullText = `${title} ${text}`.toLowerCase();
    
    // Check for impact scope indicators
    for (const [key, analysis] of Object.entries(IMPACT_SCOPE_ANALYSIS)) {
      if (analysis.keywords.some(keyword => fullText.includes(keyword))) {
        return { scope: analysis.scope, multiplier: analysis.multiplier };
      }
    }
    
    // Default to local impact
    return { scope: 'local', multiplier: 1.0 };
  }

  private calculateParameterScores(
    wordAnalysis: WordAnalysisResult,
    locationSecurity: LocationSecurityAssessment,
    text: string,
    title: string,
    category: string,
    tokenAnalysis?: TokenAnalysisResult
  ): ParameterScores {
    // Enhanced analysis
    const sizeSeverity = this.analyzeSizeSeverity(text, title);
    const locationType = this.analyzeLocationType(text, title);
    const impactScope = this.analyzeImpactScope(text, title);
    
    // Word analysis score (0-100)
    const wordAnalysisScore = Math.min(100, (wordAnalysis.totalScore / wordAnalysis.wordCount) * 25);
    
    // Location security score (0-100)
    const securityMultipliers = { low: 1, medium: 1.5, high: 2, critical: 2.5 };
    const locationSecurityScore = securityMultipliers[locationSecurity.securityLevel] * 25;
    
    // Time sensitivity score (0-100)
    const timeMultipliers = { low: 1, medium: 1.5, high: 2, critical: 2.5 };
    const timeSensitivityScore = timeMultipliers[locationSecurity.timeSensitivity] * 25;
    
    // Population impact score (0-100)
    const densityMultipliers = { low: 1, medium: 1.5, high: 2, very_high: 2.5 };
    const populationImpactScore = densityMultipliers[locationSecurity.populationDensity] * 25;
    
    // Infrastructure impact score (0-100)
    const infrastructureKeywords = ['road', 'bridge', 'building', 'power', 'water', 'sewage', 'drainage', 'traffic', 'transport'];
    const infrastructureImpact = infrastructureKeywords.filter(keyword => 
      text.toLowerCase().includes(keyword) || title.toLowerCase().includes(keyword)
    ).length;
    const infrastructureImpactScore = Math.min(100, infrastructureImpact * 20);
    
    // Safety risk score (0-100)
    const safetyKeywords = ['unsafe', 'hazard', 'danger', 'risk', 'injury', 'accident', 'emergency'];
    const safetyRisk = safetyKeywords.filter(keyword => 
      text.toLowerCase().includes(keyword) || title.toLowerCase().includes(keyword)
    ).length;
    const safetyRiskScore = Math.min(100, safetyRisk * 25);
    
    // NEW: Size severity score (0-100)
    const sizeSeverityScore = sizeSeverity.baseScore || 50;
    const sizeMultiplier = sizeSeverity.impactMultiplier;
    
    // NEW: Location type score (0-100)
    const locationTypeScore = locationType.baseScore;
    
    // NEW: Impact scope score (0-100)
    const impactScopeScore = Math.min(100, 50 * impactScope.multiplier);
    
    // NEW: Token analysis score (0-100)
    const tokenAnalysisScore = tokenAnalysis ? Math.min(100, tokenAnalysis.combinedScore) : 50;
    
    // Calculate final weighted score with enhanced parameters including token analysis
    const weights = {
      wordAnalysis: 0.15,
      locationSecurity: 0.12,
      timeSensitivity: 0.08,
      populationImpact: 0.08,
      infrastructureImpact: 0.08,
      safetyRisk: 0.08,
      sizeSeverity: 0.12,
      locationType: 0.08,
      tokenAnalysis: 0.21  // NEW: Token analysis gets highest weight
    };
    
    const finalWeightedScore = 
      (wordAnalysisScore * weights.wordAnalysis) +
      (locationSecurityScore * weights.locationSecurity) +
      (timeSensitivityScore * weights.timeSensitivity) +
      (populationImpactScore * weights.populationImpact) +
      (infrastructureImpactScore * weights.infrastructureImpact) +
      (safetyRiskScore * weights.safetyRisk) +
      (sizeSeverityScore * weights.sizeSeverity * sizeMultiplier) +
      (locationTypeScore * weights.locationType) +
      (tokenAnalysisScore * weights.tokenAnalysis);
    
    return {
      wordAnalysisScore,
      locationSecurityScore,
      timeSensitivityScore,
      populationImpactScore,
      infrastructureImpactScore,
      safetyRiskScore,
      sizeSeverityScore: sizeSeverityScore * sizeMultiplier,
      locationTypeScore,
      impactScopeScore,
      finalWeightedScore
    };
  }

  private determineFinalUrgency(
    parameterScores: ParameterScores,
    wordAnalysis: WordAnalysisResult,
    locationSecurity: LocationSecurityAssessment,
    tokenAnalysis?: TokenAnalysisResult
  ): UrgencyClassification {
    const { finalWeightedScore } = parameterScores;
    
    // Determine urgency based on weighted score
    let urgency: 'Low' | 'Medium' | 'High' | 'Critical';
    let confidence = 0.5;
    
    if (finalWeightedScore >= 75) {
      urgency = 'Critical';
      confidence = 0.9;
    } else if (finalWeightedScore >= 60) {
      urgency = 'High';
      confidence = 0.8;
    } else if (finalWeightedScore >= 40) {
      urgency = 'Medium';
      confidence = 0.7;
    } else {
      urgency = 'Low';
      confidence = 0.6;
    }
    
    // Override based on critical words
    if (wordAnalysis.criticalUrgencyWords.length > 0) {
      urgency = 'Critical';
      confidence = 0.95;
    }
    
    // Override based on location security
    if (locationSecurity.securityLevel === 'critical' && urgency !== 'Critical') {
      urgency = 'High';
      confidence = Math.max(confidence, 0.85);
    }
    
    const factors = [
      `Word analysis: ${wordAnalysis.criticalUrgencyWords.length} critical, ${wordAnalysis.highUrgencyWords.length} high`,
      `Location security: ${locationSecurity.securityLevel} (${locationSecurity.locationType})`,
      `Population density: ${locationSecurity.populationDensity}`,
      `Time sensitivity: ${locationSecurity.timeSensitivity}`,
      tokenAnalysis ? `Token analysis: ${tokenAnalysis.reasoning}` : 'Token analysis: Not available',
      `Final score: ${Math.round(finalWeightedScore)}/100`
    ];
    
    return {
      urgency,
      confidence,
      reasoning: `India-specific analysis: ${urgency} priority based on multi-parameter assessment`,
      factors,
      wordAnalysis,
      locationSecurity,
      parameterScores
    };
  }

  private analyzeWithCategoryRules(text: string, title: string, rule: CategoryUrgencyRules): UrgencyClassification {
    const textLower = text.toLowerCase();
    const titleLower = title.toLowerCase();
    const factors: string[] = [];
    let urgency: 'Low' | 'Medium' | 'High' | 'Critical' = rule.baseUrgency;
    let confidence = 0.5;

    // Check critical keywords
    const criticalKeywords = rule.criticalKeywords.filter(keyword => 
      textLower.includes(keyword) || titleLower.includes(keyword)
    );
    if (criticalKeywords.length > 0) {
      urgency = 'Critical';
      confidence = 0.9;
      factors.push(`Critical keywords: ${criticalKeywords.join(', ')}`);
    }

    // Check high priority keywords
    const highKeywords = rule.highKeywords.filter(keyword => 
      textLower.includes(keyword) || titleLower.includes(keyword)
    );
    if (highKeywords.length > 0 && urgency !== 'Critical') {
      urgency = 'High';
      confidence = 0.8;
      factors.push(`High priority keywords: ${highKeywords.join(', ')}`);
    }

    // Check title patterns
    const titlePatterns = rule.titlePatterns;
    if (titlePatterns.critical.some(pattern => titleLower.includes(pattern))) {
      urgency = 'Critical';
      confidence = 0.9;
      factors.push('Critical title pattern detected');
    } else if (titlePatterns.high.some(pattern => titleLower.includes(pattern))) {
      if (urgency !== 'Critical') {
        urgency = 'High';
        confidence = 0.8;
        factors.push('High priority title pattern detected');
      }
    } else if (titlePatterns.low.some(pattern => titleLower.includes(pattern))) {
      if (urgency === 'Medium') {
        urgency = 'Low';
        confidence = 0.7;
        factors.push('Low priority title pattern detected');
      }
    }

    // Check for medium keywords
    const mediumKeywords = rule.mediumKeywords.filter(keyword => 
      textLower.includes(keyword) || titleLower.includes(keyword)
    );
    if (mediumKeywords.length > 0 && urgency === rule.baseUrgency) {
      urgency = 'Medium';
      confidence = 0.7;
      factors.push(`Medium priority keywords: ${mediumKeywords.join(', ')}`);
    }

    // Check for low keywords
    const lowKeywords = rule.lowKeywords.filter(keyword => 
      textLower.includes(keyword) || titleLower.includes(keyword)
    );
    if (lowKeywords.length > 0 && urgency === rule.baseUrgency) {
      urgency = 'Low';
      confidence = 0.6;
      factors.push(`Low priority keywords: ${lowKeywords.join(', ')}`);
    }

    return {
      urgency,
      confidence,
      reasoning: `Category: ${rule.category}, Base: ${rule.baseUrgency}`,
      factors
    };
  }

  private combineClassifications(
    ruleBased: UrgencyClassification, 
    aiBased: UrgencyClassification, 
    rule: CategoryUrgencyRules
  ): UrgencyClassification {
    // Weight the classifications
    const ruleWeight = 0.6; // Rule-based gets more weight due to category specificity
    const aiWeight = 0.4;

    // Calculate weighted urgency
    const urgencyScores = {
      'Low': 1,
      'Medium': 2,
      'High': 3,
      'Critical': 4
    };

    const ruleScore = urgencyScores[ruleBased.urgency] * ruleWeight;
    const aiScore = urgencyScores[aiBased.urgency] * aiWeight;
    const combinedScore = ruleScore + aiScore;

    let finalUrgency: 'Low' | 'Medium' | 'High' | 'Critical';
    if (combinedScore >= 3.5) finalUrgency = 'Critical';
    else if (combinedScore >= 2.5) finalUrgency = 'High';
    else if (combinedScore >= 1.5) finalUrgency = 'Medium';
    else finalUrgency = 'Low';

    const combinedConfidence = (ruleBased.confidence * ruleWeight) + (aiBased.confidence * aiWeight);

    return {
      urgency: finalUrgency,
      confidence: combinedConfidence,
      reasoning: `Combined: Rule-based (${ruleBased.urgency}) + AI (${aiBased.urgency})`,
      factors: [
        ...(ruleBased.factors || []),
        ...(aiBased.factors || []),
        `AI confidence: ${Math.round(aiBased.confidence * 100)}%`
      ]
    };
  }

  async classifyUrgency(text: string): Promise<UrgencyClassification> {
    try {
      // Create a more detailed prompt that helps the model understand urgency levels
      const contextualPrompt = `
Civic Issue Report: ${text}

This is a civic issue report that needs urgency classification based on public safety, infrastructure impact, and community welfare.

Urgency Level Criteria:
- CRITICAL: Immediate danger to life, major infrastructure failure, emergency situations
- HIGH: Safety hazards, significant service disruption, time-sensitive issues  
- MEDIUM: General maintenance needs, moderate inconvenience, standard repairs
- LOW: Minor cosmetic issues, routine maintenance, non-urgent improvements

Based on the severity and impact described, this issue requires urgent attention.`;

      const candidateLabels = [
        'This is a critical emergency requiring immediate response',
        'This is a high priority issue needing prompt attention', 
        'This is a medium priority issue for standard processing',
        'This is a low priority issue for routine handling'
      ];
      
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: contextualPrompt,
          parameters: {
            candidate_labels: candidateLabels
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`HuggingFace API error: ${response.status}`);
      }

      const result = await response.json();
      
      // Extract the highest confidence classification
      const topLabel = result.labels[0];
      const confidence = result.scores[0];
      
      console.log('AI Classification Result:', { topLabel, confidence, allResults: result });
      
      // Map the label to our urgency categories
      let urgency: 'Low' | 'Medium' | 'High' | 'Critical' = 'Medium';
      
      if (topLabel.includes('critical emergency')) {
        urgency = 'Critical';
      } else if (topLabel.includes('high priority')) {
        urgency = 'High';
      } else if (topLabel.includes('medium priority')) {
        urgency = 'Medium';
      } else if (topLabel.includes('low priority')) {
        urgency = 'Low';
      }

      // Additional keyword-based classification for better accuracy
      const textLower = text.toLowerCase();
      const criticalKeywords = ['emergency', 'danger', 'life threatening', 'major accident', 'gas leak', 'fire', 'flood', 'collapse', 'explosion'];
      const highKeywords = ['broken', 'not working', 'unsafe', 'hazard', 'blocking', 'traffic jam', 'power outage', 'water main'];
      const lowKeywords = ['cosmetic', 'minor', 'small', 'aesthetic', 'paint', 'graffiti', 'litter'];

      // Override if critical keywords found
      if (criticalKeywords.some(keyword => textLower.includes(keyword))) {
        urgency = 'Critical';
      } else if (highKeywords.some(keyword => textLower.includes(keyword)) && urgency === 'Medium') {
        urgency = 'High';
      } else if (lowKeywords.some(keyword => textLower.includes(keyword)) && urgency === 'Medium') {
        urgency = 'Low';
      }

      return {
        urgency,
        confidence: confidence
      };
    } catch (error) {
      console.error('Error classifying urgency:', error);
      // Fallback with keyword-based classification
      return this.fallbackClassification(text);
    }
  }

  private fallbackClassification(text: string): UrgencyClassification {
    const textLower = text.toLowerCase();
    
    // Emergency/Critical keywords
    const criticalKeywords = ['emergency', 'danger', 'life threatening', 'major accident', 'gas leak', 'fire', 'flood', 'collapse', 'explosion', 'severe', 'urgent', 'immediate'];
    
    // High priority keywords  
    const highKeywords = ['broken', 'not working', 'unsafe', 'hazard', 'blocking', 'traffic jam', 'power outage', 'water main', 'pothole', 'streetlight', 'signal malfunction'];
    
    // Low priority keywords
    const lowKeywords = ['cosmetic', 'minor', 'small', 'aesthetic', 'paint', 'graffiti', 'litter', 'landscaping', 'trim'];

    if (criticalKeywords.some(keyword => textLower.includes(keyword))) {
      return { urgency: 'Critical', confidence: 0.8 };
    } else if (highKeywords.some(keyword => textLower.includes(keyword))) {
      return { urgency: 'High', confidence: 0.7 };
    } else if (lowKeywords.some(keyword => textLower.includes(keyword))) {
      return { urgency: 'Low', confidence: 0.6 };
    }
    
    return { urgency: 'Medium', confidence: 0.5 };
  }

  async reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      );
      
      if (!response.ok) {
        throw new Error(`Geocoding API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      const parts = [
        data.locality,
        data.city,
        data.principalSubdivision,
        data.countryName
      ].filter(Boolean);
      
      return parts.join(', ') || 'Unknown location';
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return `Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  }

  async enrichTextWithLocation(text: string, lat?: number, lng?: number): Promise<string> {
    if (!lat || !lng || (lat === 0 && lng === 0)) {
      return text;
    }

    try {
      const locationString = await this.reverseGeocode(lat, lng);
      return `${text}. Location context: ${locationString}`;
    } catch (error) {
      console.error('Error enriching text with location:', error);
      return text;
    }
  }
}

// Create service instance - will use env var for API key
const getHuggingFaceService = (): HuggingFaceService | null => {
  const apiKey = (import.meta as any).env?.VITE_HUGGINGFACE_API_KEY as string | undefined;
  
  if (!apiKey) {
    console.warn('VITE_HUGGINGFACE_API_KEY not found. Using fallback keyword-based classification only.');
    return null;
  }
  
  console.log('✅ Hugging Face service initialized with API key');
  return new HuggingFaceService(apiKey);
};

// Enhanced keyword-based classification function with category support
export const classifyUrgencyByKeywords = (text: string, category?: string, title?: string): UrgencyClassification => {
  const textLower = text.toLowerCase();
  const titleLower = title?.toLowerCase() || '';
  
  console.log('🔍 Analyzing text for keywords:', textLower);
  console.log('📂 Category:', category);
  console.log('📝 Title:', title);
  
  // Find category-specific rules
  const categoryRule = category ? CATEGORY_RULES.find(rule => rule.category === category.toLowerCase()) : null;
  
  if (categoryRule) {
    console.log('🎯 Using category-specific rules for:', categoryRule.category);
    return analyzeWithCategoryRules(text, title || '', categoryRule);
  }
  
  // Fallback to general keywords
  console.log('🔄 Using general keyword classification');
  
  // Emergency/Critical keywords
  const criticalKeywords = ['emergency', 'danger', 'life threatening', 'major accident', 'gas leak', 'fire', 'flood', 'collapse', 'explosion', 'severe', 'urgent', 'immediate'];
  
  // High priority keywords  
  const highKeywords = ['broken', 'not working', 'unsafe', 'hazard', 'blocking', 'traffic jam', 'power outage', 'water main', 'pothole', 'streetlight', 'signal malfunction', 'vehicle damage', 'cars affected', 'damaged'];
  
  // Low priority keywords
  const lowKeywords = ['cosmetic', 'minor', 'small', 'aesthetic', 'paint', 'graffiti', 'litter', 'landscaping', 'trim'];

  // Check for critical keywords
  const foundCritical = criticalKeywords.find(keyword => textLower.includes(keyword) || titleLower.includes(keyword));
  if (foundCritical) {
    console.log('🔴 Critical keyword found:', foundCritical);
    return { urgency: 'Critical', confidence: 0.8, factors: [`Critical keyword: ${foundCritical}`] };
  }

  // Check for high priority keywords
  const foundHigh = highKeywords.find(keyword => textLower.includes(keyword) || titleLower.includes(keyword));
  if (foundHigh) {
    console.log('🟠 High priority keyword found:', foundHigh);
    return { urgency: 'High', confidence: 0.7, factors: [`High priority keyword: ${foundHigh}`] };
  }

  // Check for low priority keywords
  const foundLow = lowKeywords.find(keyword => textLower.includes(keyword) || titleLower.includes(keyword));
  if (foundLow) {
    console.log('🟢 Low priority keyword found:', foundLow);
    return { urgency: 'Low', confidence: 0.6, factors: [`Low priority keyword: ${foundLow}`] };
  }
  
  console.log('🟡 No specific keywords found, defaulting to Medium');
  return { urgency: 'Medium', confidence: 0.5, factors: ['No specific keywords found'] };
};

// Helper function to analyze with category rules (extracted for reuse)
function analyzeWithCategoryRules(text: string, title: string, rule: CategoryUrgencyRules): UrgencyClassification {
  const textLower = text.toLowerCase();
  const titleLower = title.toLowerCase();
  const factors: string[] = [];
  let urgency: 'Low' | 'Medium' | 'High' | 'Critical' = rule.baseUrgency;
  let confidence = 0.5;

  // Check critical keywords
  const criticalKeywords = rule.criticalKeywords.filter(keyword => 
    textLower.includes(keyword) || titleLower.includes(keyword)
  );
  if (criticalKeywords.length > 0) {
    urgency = 'Critical';
    confidence = 0.9;
    factors.push(`Critical keywords: ${criticalKeywords.join(', ')}`);
  }

  // Check high priority keywords
  const highKeywords = rule.highKeywords.filter(keyword => 
    textLower.includes(keyword) || titleLower.includes(keyword)
  );
  if (highKeywords.length > 0 && urgency !== 'Critical') {
    urgency = 'High';
    confidence = 0.8;
    factors.push(`High priority keywords: ${highKeywords.join(', ')}`);
  }

  // Check title patterns
  const titlePatterns = rule.titlePatterns;
  if (titlePatterns.critical.some(pattern => titleLower.includes(pattern))) {
    urgency = 'Critical';
    confidence = 0.9;
    factors.push('Critical title pattern detected');
  } else if (titlePatterns.high.some(pattern => titleLower.includes(pattern))) {
    if (urgency !== 'Critical') {
      urgency = 'High';
      confidence = 0.8;
      factors.push('High priority title pattern detected');
    }
  } else if (titlePatterns.low.some(pattern => titleLower.includes(pattern))) {
    if (urgency === 'Medium') {
      urgency = 'Low';
      confidence = 0.7;
      factors.push('Low priority title pattern detected');
    }
  }

  // Check for medium keywords
  const mediumKeywords = rule.mediumKeywords.filter(keyword => 
    textLower.includes(keyword) || titleLower.includes(keyword)
  );
  if (mediumKeywords.length > 0 && urgency === rule.baseUrgency) {
    urgency = 'Medium';
    confidence = 0.7;
    factors.push(`Medium priority keywords: ${mediumKeywords.join(', ')}`);
  }

  // Check for low keywords
  const lowKeywords = rule.lowKeywords.filter(keyword => 
    textLower.includes(keyword) || titleLower.includes(keyword)
  );
  if (lowKeywords.length > 0 && urgency === rule.baseUrgency) {
    urgency = 'Low';
    confidence = 0.6;
    factors.push(`Low priority keywords: ${lowKeywords.join(', ')}`);
  }

  return {
    urgency,
    confidence,
    reasoning: `Category: ${rule.category}, Base: ${rule.baseUrgency}`,
    factors
  };
}

export const huggingFaceService = getHuggingFaceService();
