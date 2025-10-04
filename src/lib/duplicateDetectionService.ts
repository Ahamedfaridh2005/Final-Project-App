// Duplicate Detection Service for Issue Reports
// Analyzes issue category, title, and uploaded images to detect duplicates

export interface DuplicateDetectionResult {
  isDuplicate: boolean;
  similarityScore: number;
  matchedReports: MatchedReport[];
  analysisDetails: {
    categoryMatch: boolean;
    titleSimilarity: number;
    imageSimilarity?: number;
    locationProximity?: number;
    timeProximity?: number;
  };
  confidence: number;
  reasoning: string;
}

export interface MatchedReport {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  imageUrl?: string;
  createdAt: string;
  similarityScore: number;
  matchReasons: string[];
}

export interface IssueReport {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  lat?: number;
  lng?: number;
  imageUrl?: string;
  createdAt: string;
  priority: string;
}

export class DuplicateDetectionService {
  private reports: IssueReport[] = [];
  private readonly SIMILARITY_THRESHOLD = 0.8; // 80% similarity threshold as requested
  private readonly LOCATION_PROXIMITY_THRESHOLD = 0.1; // 100 meters - more sensitive to close locations
  private readonly TIME_PROXIMITY_THRESHOLD = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  constructor(reports: IssueReport[] = []) {
    this.reports = reports;
  }

  // Update the reports database
  updateReports(reports: IssueReport[]) {
    this.reports = reports;
  }

  // Check for exact duplicates based on specific parameters
  private checkExactDuplicate(newReport: Omit<IssueReport, 'id' | 'createdAt'>): MatchedReport | null {
    const normalize = (text: string) => 
      text.toLowerCase()
          .replace(/[^\w\s]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

    for (const existingReport of this.reports) {
      // Check if category matches exactly
      if (existingReport.category.toLowerCase() !== newReport.category.toLowerCase()) {
        continue;
      }

      // Check if title is very similar (exact or nearly exact match)
      const titleSimilarity = this.calculateTextSimilarity(newReport.title, existingReport.title);
      if (titleSimilarity < 0.9) {
        continue;
      }

      // Check if description is very similar (exact or nearly exact match)
      const descriptionSimilarity = this.calculateTextSimilarity(newReport.description, existingReport.description);
      if (descriptionSimilarity < 0.9) {
        continue;
      }

      // Check if location is very close (within 100m)
      let locationMatch = false;
      if (newReport.lat && newReport.lng && existingReport.lat && existingReport.lng) {
        const distance = this.calculateDistance(
          newReport.lat, newReport.lng,
          existingReport.lat, existingReport.lng
        );
        locationMatch = distance < 100; // Within 100 meters
      } else {
        // If no coordinates, check if location text is similar
        const locationSimilarity = this.calculateTextSimilarity(newReport.location, existingReport.location);
        locationMatch = locationSimilarity > 0.8;
      }

      if (!locationMatch) {
        continue;
      }

      // If we reach here, it's a potential exact duplicate
      return {
        id: existingReport.id,
        title: existingReport.title,
        category: existingReport.category,
        description: existingReport.description,
        location: existingReport.location,
        imageUrl: existingReport.imageUrl,
        createdAt: existingReport.createdAt,
        similarityScore: 1.0,
        matchReasons: [
          `Exact category match: ${existingReport.category}`,
          `Very similar title: ${Math.round(titleSimilarity * 100)}%`,
          `Very similar description: ${Math.round(descriptionSimilarity * 100)}%`,
          `Very close location: ${newReport.lat && newReport.lng && existingReport.lat && existingReport.lng ? 
            Math.round(this.calculateDistance(newReport.lat, newReport.lng, existingReport.lat, existingReport.lng)) + 'm' : 
            'similar location text'}`
        ]
      };
    }

    return null;
  }

  // Main duplicate detection function
  async detectDuplicates(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    imageFile?: File
  ): Promise<DuplicateDetectionResult> {
    console.log('🔍 Starting duplicate detection analysis...');
    
    // First, check for exact duplicates based on specific parameters
    const exactDuplicate = this.checkExactDuplicate(newReport);
    if (exactDuplicate) {
      console.log('🚨 Exact duplicate detected!');
      return {
        isDuplicate: true,
        similarityScore: 1.0,
        matchedReports: [exactDuplicate],
        analysisDetails: {
          categoryMatch: true,
          titleSimilarity: 1.0,
          imageSimilarity: 1.0,
          locationProximity: 1.0,
          timeProximity: 1.0
        },
        confidence: 1.0,
        reasoning: 'Exact duplicate detected: Same issue type, category, location, and description'
      };
    }
    
    const analysisDetails = {
      categoryMatch: false,
      titleSimilarity: 0,
      imageSimilarity: 0,
      locationProximity: 0,
      timeProximity: 0
    };

    const matchedReports: MatchedReport[] = [];
    let maxSimilarityScore = 0;
    let reasoning = '';

    // Filter reports by category first (most important filter)
    const categoryMatches = this.reports.filter(report => 
      report.category.toLowerCase() === newReport.category.toLowerCase()
    );

    if (categoryMatches.length === 0) {
      return {
        isDuplicate: false,
        similarityScore: 0,
        matchedReports: [],
        analysisDetails,
        confidence: 0.9,
        reasoning: 'No reports found in the same category'
      };
    }

    analysisDetails.categoryMatch = true;
    reasoning += 'Category match found. ';

    // Analyze each potential match
    for (const report of categoryMatches) {
      const matchAnalysis = await this.analyzeReportSimilarity(newReport, report, imageFile);
      
      if (matchAnalysis.similarityScore >= this.SIMILARITY_THRESHOLD) {
        matchedReports.push({
          id: report.id,
          title: report.title,
          category: report.category,
          description: report.description,
          location: report.location,
          imageUrl: report.imageUrl,
          createdAt: report.createdAt,
          similarityScore: matchAnalysis.similarityScore,
          matchReasons: matchAnalysis.matchReasons
        });

        maxSimilarityScore = Math.max(maxSimilarityScore, matchAnalysis.similarityScore);
        
        // Update analysis details with the best match
        if (matchAnalysis.similarityScore === maxSimilarityScore) {
          analysisDetails.titleSimilarity = matchAnalysis.titleSimilarity;
          analysisDetails.imageSimilarity = matchAnalysis.imageSimilarity;
          analysisDetails.locationProximity = matchAnalysis.locationProximity;
          analysisDetails.timeProximity = matchAnalysis.timeProximity;
        }
      }
    }

    const isDuplicate = matchedReports.length > 0;
    const confidence = this.calculateConfidence(analysisDetails, maxSimilarityScore);

    if (isDuplicate) {
      reasoning += `Found ${matchedReports.length} similar report(s) with ${Math.round(maxSimilarityScore * 100)}% similarity. `;
      reasoning += `Best match: "${matchedReports[0].title}" (${matchedReports[0].matchReasons.join(', ')})`;
    } else {
      reasoning += 'No similar reports found above 90% similarity threshold.';
    }

    console.log('🔍 Duplicate detection result:', {
      isDuplicate,
      similarityScore: maxSimilarityScore,
      matchedCount: matchedReports.length,
      confidence
    });

    return {
      isDuplicate,
      similarityScore: maxSimilarityScore,
      matchedReports,
      analysisDetails,
      confidence,
      reasoning
    };
  }

  // Analyze similarity between two reports
  private async analyzeReportSimilarity(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    existingReport: IssueReport,
    imageFile?: File
  ): Promise<{
    similarityScore: number;
    titleSimilarity: number;
    imageSimilarity: number;
    locationProximity: number;
    timeProximity: number;
    matchReasons: string[];
  }> {
    const matchReasons: string[] = [];
    
    // 1. Title similarity analysis
    const titleSimilarity = this.calculateTextSimilarity(newReport.title, existingReport.title);
    if (titleSimilarity > 0.7) {
      matchReasons.push(`Title similarity: ${Math.round(titleSimilarity * 100)}%`);
    }

    // 2. Description similarity analysis
    const descriptionSimilarity = this.calculateTextSimilarity(newReport.description, existingReport.description);
    if (descriptionSimilarity > 0.6) {
      matchReasons.push(`Description similarity: ${Math.round(descriptionSimilarity * 100)}%`);
    }

    // 3. Enhanced location proximity analysis
    let locationProximity = 0;
    if (newReport.lat && newReport.lng && existingReport.lat && existingReport.lng) {
      const distance = this.calculateDistance(
        newReport.lat, newReport.lng,
        existingReport.lat, existingReport.lng
      );
      
      // More sensitive proximity calculation
      if (distance < 10) {
        locationProximity = 1.0; // Very close (within 10m)
        matchReasons.push(`Very close location: ${Math.round(distance)}m away`);
      } else if (distance < 50) {
        locationProximity = 0.95; // Close (within 50m)
        matchReasons.push(`Close location: ${Math.round(distance)}m away`);
      } else if (distance < 100) {
        locationProximity = 0.8; // Nearby (within 100m)
        matchReasons.push(`Nearby location: ${Math.round(distance)}m away`);
      } else if (distance < 500) {
        locationProximity = 0.6; // Within 500m
        matchReasons.push(`Within 500m: ${Math.round(distance)}m away`);
      } else {
        locationProximity = 0; // Too far
      }
    }

    // 4. Time proximity analysis
    const now = new Date();
    const reportTime = new Date(existingReport.createdAt);
    const timeDiff = Math.abs(now.getTime() - reportTime.getTime());
    const timeProximity = timeDiff < this.TIME_PROXIMITY_THRESHOLD ? 1 - (timeDiff / this.TIME_PROXIMITY_THRESHOLD) : 0;
    
    if (timeProximity > 0.5) {
      const hoursAgo = Math.round(timeDiff / (1000 * 60 * 60));
      matchReasons.push(`Time proximity: ${hoursAgo} hours ago`);
    }

    // 5. Image similarity analysis (if both reports have images)
    let imageSimilarity = 0;
    if (imageFile && existingReport.imageUrl) {
      try {
        imageSimilarity = await this.calculateImageSimilarity(imageFile, existingReport.imageUrl);
        if (imageSimilarity > 0.7) {
          matchReasons.push(`Image similarity: ${Math.round(imageSimilarity * 100)}%`);
        }
      } catch (error) {
        console.warn('Image similarity analysis failed:', error);
      }
    }

    // Enhanced similarity calculation with higher weights for exact matches
    const weights = {
      title: 0.35,      // Increased weight for title similarity
      description: 0.25, // Increased weight for description similarity
      location: 0.25,   // Increased weight for location proximity
      time: 0.10,       // Reduced weight for time
      image: 0.05       // Reduced weight for image (since many reports don't have images)
    };

    // Calculate base similarity score
    let similarityScore = 
      (titleSimilarity * weights.title) +
      (descriptionSimilarity * weights.description) +
      (locationProximity * weights.location) +
      (timeProximity * weights.time) +
      (imageSimilarity * weights.image);

    // Apply boost for exact matches in critical fields
    if (titleSimilarity > 0.9) {
      similarityScore += 0.1; // Boost for very similar titles
      matchReasons.push(`Very similar title (${Math.round(titleSimilarity * 100)}%)`);
    }
    
    if (descriptionSimilarity > 0.9) {
      similarityScore += 0.1; // Boost for very similar descriptions
      matchReasons.push(`Very similar description (${Math.round(descriptionSimilarity * 100)}%)`);
    }
    
    if (locationProximity > 0.9) {
      similarityScore += 0.1; // Boost for very close locations
      matchReasons.push(`Very close location (${Math.round(locationProximity * 100)}%)`);
    }

    // Special case: If title and description are nearly identical, boost significantly
    if (titleSimilarity > 0.8 && descriptionSimilarity > 0.8) {
      similarityScore += 0.15;
      matchReasons.push('Nearly identical title and description');
    }

    // Ensure similarity score doesn't exceed 1.0
    similarityScore = Math.min(1.0, similarityScore);

    return {
      similarityScore,
      titleSimilarity,
      imageSimilarity,
      locationProximity,
      timeProximity,
      matchReasons
    };
  }

  // Enhanced text similarity calculation with exact match detection
  private calculateTextSimilarity(text1: string, text2: string): number {
    const normalize = (text: string) => 
      text.toLowerCase()
          .replace(/[^\w\s]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

    const normalized1 = normalize(text1);
    const normalized2 = normalize(text2);

    // Check for exact match first
    if (normalized1 === normalized2) {
      return 1.0; // Perfect match
    }

    // Check for very similar text (only minor differences)
    if (Math.abs(normalized1.length - normalized2.length) <= 2) {
      const levenshteinDistance = this.levenshteinDistance(normalized1, normalized2);
      if (levenshteinDistance <= 3) {
        return 0.95; // Very high similarity for minor differences
      }
    }

    // Jaccard similarity with word order consideration
    const words1 = normalized1.split(' ').filter(w => w.length > 0);
    const words2 = normalized2.split(' ').filter(w => w.length > 0);
    
    const set1 = new Set(words1);
    const set2 = new Set(words2);
    const intersection = new Set([...words1].filter(x => set2.has(x)));
    const union = new Set([...words1, ...words2]);
    const jaccardSimilarity = union.size === 0 ? 1 : intersection.size / union.size;

    // Enhanced Levenshtein similarity
    const levenshteinDistance = this.levenshteinDistance(normalized1, normalized2);
    const maxLength = Math.max(normalized1.length, normalized2.length);
    const levenshteinSimilarity = maxLength === 0 ? 1 : 1 - (levenshteinDistance / maxLength);

    // Word order similarity (for cases like "pothole in residential streets" vs "residential streets pothole")
    const wordOrderSimilarity = this.calculateWordOrderSimilarity(words1, words2);

    // Combine similarities with enhanced weights
    const combinedSimilarity = 
      (jaccardSimilarity * 0.4) + 
      (levenshteinSimilarity * 0.4) + 
      (wordOrderSimilarity * 0.2);

    return Math.min(1.0, combinedSimilarity);
  }

  // Calculate word order similarity
  private calculateWordOrderSimilarity(words1: string[], words2: string[]): number {
    if (words1.length === 0 && words2.length === 0) return 1.0;
    if (words1.length === 0 || words2.length === 0) return 0.0;

    // Find longest common subsequence
    const lcs = this.longestCommonSubsequence(words1, words2);
    const maxLength = Math.max(words1.length, words2.length);
    
    return lcs / maxLength;
  }

  // Find longest common subsequence
  private longestCommonSubsequence(words1: string[], words2: string[]): number {
    const m = words1.length;
    const n = words2.length;
    const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (words1[i - 1] === words2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    return dp[m][n];
  }

  // Calculate Levenshtein distance between two strings
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,     // deletion
          matrix[j - 1][i] + 1,     // insertion
          matrix[j - 1][i - 1] + indicator // substitution
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  // Calculate distance between two coordinates using Haversine formula
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Calculate image similarity using perceptual hashing
  private async calculateImageSimilarity(imageFile: File, existingImageUrl: string): Promise<number> {
    try {
      // Create image elements
      const img1 = await this.fileToImage(imageFile);
      const img2 = await this.urlToImage(existingImageUrl);

      // Resize images to standard size for comparison
      const canvas1 = this.resizeImage(img1, 32, 32);
      const canvas2 = this.resizeImage(img2, 32, 32);

      // Calculate perceptual hashes
      const hash1 = this.calculatePerceptualHash(canvas1);
      const hash2 = this.calculatePerceptualHash(canvas2);

      // Calculate Hamming distance between hashes
      const hammingDistance = this.calculateHammingDistance(hash1, hash2);
      
      // Convert to similarity score (0-1)
      return 1 - (hammingDistance / 64); // 64 is the hash length
    } catch (error) {
      console.error('Image similarity calculation failed:', error);
      return 0;
    }
  }

  // Convert file to image element
  private fileToImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  // Convert URL to image element
  private urlToImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  // Resize image to specified dimensions
  private resizeImage(img: HTMLImageElement, width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
  }

  // Calculate perceptual hash of an image
  private calculatePerceptualHash(canvas: HTMLCanvasElement): string {
    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;

    // Convert to grayscale and calculate average
    let total = 0;
    const grayscale = [];
    for (let i = 0; i < pixels.length; i += 4) {
      const gray = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
      grayscale.push(gray);
      total += gray;
    }
    const average = total / grayscale.length;

    // Generate hash based on average
    let hash = '';
    for (const gray of grayscale) {
      hash += gray > average ? '1' : '0';
    }
    return hash;
  }

  // Calculate Hamming distance between two binary strings
  private calculateHammingDistance(hash1: string, hash2: string): number {
    let distance = 0;
    for (let i = 0; i < Math.min(hash1.length, hash2.length); i++) {
      if (hash1[i] !== hash2[i]) {
        distance++;
      }
    }
    return distance;
  }

  // Calculate confidence score for duplicate detection
  private calculateConfidence(analysisDetails: any, similarityScore: number): number {
    let confidence = 0.5; // Base confidence

    // Increase confidence based on multiple matching factors
    if (analysisDetails.categoryMatch) confidence += 0.1;
    if (analysisDetails.titleSimilarity > 0.8) confidence += 0.2;
    if (analysisDetails.imageSimilarity && analysisDetails.imageSimilarity > 0.8) confidence += 0.15;
    if (analysisDetails.locationProximity > 0.8) confidence += 0.1;
    if (analysisDetails.timeProximity > 0.5) confidence += 0.05;

    // Adjust based on overall similarity score
    confidence += similarityScore * 0.3;

    return Math.min(1.0, confidence);
  }

  // Get reports within a specific time range
  getRecentReports(hours: number = 24): IssueReport[] {
    const cutoffTime = new Date(Date.now() - (hours * 60 * 60 * 1000));
    return this.reports.filter(report => new Date(report.createdAt) > cutoffTime);
  }

  // Get reports within a specific location radius
  getNearbyReports(lat: number, lng: number, radiusMeters: number = 1000): IssueReport[] {
    return this.reports.filter(report => {
      if (!report.lat || !report.lng) return false;
      const distance = this.calculateDistance(lat, lng, report.lat, report.lng);
      return distance <= radiusMeters;
    });
  }
}

// Create singleton instance
export const duplicateDetectionService = new DuplicateDetectionService();
