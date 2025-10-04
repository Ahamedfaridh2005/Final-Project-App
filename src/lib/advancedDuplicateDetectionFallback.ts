// Advanced Duplicate Detection System - Fallback Implementation
// Implements the exact logic specified: Location (30m) → Text Similarity (80%) → Image Similarity (80%)
// Uses fallback methods when AI models are not available

export interface AdvancedDuplicateResult {
  isDuplicate: boolean;
  confidence: number;
  checks: {
    locationCheck: LocationCheckResult;
    textSimilarityCheck: TextSimilarityResult;
    imageSimilarityCheck: ImageSimilarityResult;
  };
  matchedReport?: MatchedReport;
  reasoning: string;
}

export interface LocationCheckResult {
  passed: boolean;
  distance: number;
  threshold: number; // 30 meters
  isExactMatch: boolean;
  matchType: 'exact' | 'proximity' | 'none';
  coordinates: {
    new: { lat: number; lng: number };
    existing: { lat: number; lng: number };
  };
}

export interface TextSimilarityResult {
  passed: boolean;
  similarity: number;
  threshold: number; // 80%
  method: string; // 'sentence-bert' or 'fallback'
}

export interface ImageSimilarityResult {
  passed: boolean;
  similarity: number;
  threshold: number; // 80%
  method: string; // 'clip' or 'fallback'
}

export interface MatchedReport {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  lat: number;
  lng: number;
  imageUrl?: string;
  createdAt: string;
  priority: string;
}

export interface IssueReport {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  lat: number;
  lng: number;
  imageUrl?: string;
  createdAt: string;
  priority: string;
}

export class AdvancedDuplicateDetectionSystemFallback {
  private readonly LOCATION_THRESHOLD = 30; // 30 meters
  private readonly TEXT_SIMILARITY_THRESHOLD = 0.8; // 80%
  private readonly IMAGE_SIMILARITY_THRESHOLD = 0.8; // 80%

  // Main duplicate detection function
  async detectDuplicates(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    imageFile?: File,
    existingReports?: IssueReport[]
  ): Promise<AdvancedDuplicateResult> {
    console.log('🔍 Starting advanced duplicate detection (fallback mode)...');

    // Get existing reports from database if not provided
    const reports = existingReports || await this.getExistingReports();
    console.log(`📊 Using ${reports.length} existing reports for duplicate detection`);
    
    // Step 1: Location Check (30m radius)
    const locationCandidates = this.performLocationCheck(newReport, reports);
    
    if (locationCandidates.length === 0) {
      return {
        isDuplicate: false,
        confidence: 1.0,
        checks: {
          locationCheck: {
            passed: false,
            distance: Infinity,
            threshold: this.LOCATION_THRESHOLD,
            isExactMatch: false,
            matchType: 'none',
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: 0, lng: 0 }
            }
          },
          textSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            method: 'fallback'
          },
          imageSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.IMAGE_SIMILARITY_THRESHOLD,
            method: 'fallback'
          }
        },
        reasoning: 'No existing reports within 30m radius. Accepting as new issue.'
      };
    }

    console.log(`📍 Found ${locationCandidates.length} reports within 30m radius`);

    // Step 2: Text Similarity Check (Issue Title)
    const textCandidates = this.performTextSimilarityCheck(newReport, locationCandidates);
    
    if (textCandidates.length === 0) {
      return {
        isDuplicate: false,
        confidence: 0.8,
        checks: {
          locationCheck: {
            passed: true,
            distance: Math.min(...locationCandidates.map(r => this.calculateDistance(
              newReport.lat, newReport.lng, r.lat, r.lng
            ))),
            threshold: this.LOCATION_THRESHOLD,
            isExactMatch: this.isExactCoordinateMatch(
              newReport.lat, newReport.lng,
              locationCandidates[0].lat, locationCandidates[0].lng
            ),
            matchType: this.isExactCoordinateMatch(
              newReport.lat, newReport.lng,
              locationCandidates[0].lat, locationCandidates[0].lng
            ) ? 'exact' : 'proximity',
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: locationCandidates[0].lat, lng: locationCandidates[0].lng }
            }
          },
          textSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            method: 'fallback'
          },
          imageSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.IMAGE_SIMILARITY_THRESHOLD,
            method: 'fallback'
          }
        },
        reasoning: 'Location check passed, but text similarity < 80%. Accepting as new issue.'
      };
    }

    console.log(`📝 Found ${textCandidates.length} reports with text similarity ≥ 80%`);

    // Step 3: Image Similarity Check (if image provided)
    if (imageFile && textCandidates.some(r => r.imageUrl)) {
      const imageCandidates = await this.performImageSimilarityCheck(imageFile, textCandidates);
      
      if (imageCandidates.length === 0) {
        return {
          isDuplicate: false,
          confidence: 0.9,
          checks: {
          locationCheck: {
            passed: true,
            distance: Math.min(...locationCandidates.map(r => this.calculateDistance(
              newReport.lat, newReport.lng, r.lat, r.lng
            ))),
            threshold: this.LOCATION_THRESHOLD,
            isExactMatch: this.isExactCoordinateMatch(
              newReport.lat, newReport.lng,
              locationCandidates[0].lat, locationCandidates[0].lng
            ),
            matchType: this.isExactCoordinateMatch(
              newReport.lat, newReport.lng,
              locationCandidates[0].lat, locationCandidates[0].lng
            ) ? 'exact' : 'proximity',
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: locationCandidates[0].lat, lng: locationCandidates[0].lng }
            }
          },
            textSimilarityCheck: {
              passed: true,
              similarity: Math.max(...textCandidates.map(r => r.textSimilarity || 0)),
              threshold: this.TEXT_SIMILARITY_THRESHOLD,
              method: 'fallback'
            },
            imageSimilarityCheck: {
              passed: false,
              similarity: 0,
              threshold: this.IMAGE_SIMILARITY_THRESHOLD,
              method: 'fallback'
            }
          },
          reasoning: 'Location and text checks passed, but image similarity < 80%. Accepting as new issue.'
        };
      }

      console.log(`🖼️ Found ${imageCandidates.length} reports with image similarity ≥ 80%`);

      // All three checks passed - DUPLICATE DETECTED
      const bestMatch = imageCandidates[0];
      return {
        isDuplicate: true,
        confidence: 1.0,
        checks: {
          locationCheck: {
            passed: true,
            distance: this.calculateDistance(newReport.lat, newReport.lng, bestMatch.lat, bestMatch.lng),
            threshold: this.LOCATION_THRESHOLD,
            isExactMatch: this.isExactCoordinateMatch(
              newReport.lat, newReport.lng,
              bestMatch.lat, bestMatch.lng
            ),
            matchType: this.isExactCoordinateMatch(
              newReport.lat, newReport.lng,
              bestMatch.lat, bestMatch.lng
            ) ? 'exact' : 'proximity',
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: bestMatch.lat, lng: bestMatch.lng }
            }
          },
          textSimilarityCheck: {
            passed: true,
            similarity: bestMatch.textSimilarity || 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            method: 'fallback'
          },
          imageSimilarityCheck: {
            passed: true,
            similarity: bestMatch.imageSimilarity || 0,
            threshold: this.IMAGE_SIMILARITY_THRESHOLD,
            method: 'fallback'
          }
        },
        matchedReport: bestMatch,
        reasoning: `DUPLICATE DETECTED: All three checks passed (location ${this.isExactCoordinateMatch(newReport.lat, newReport.lng, bestMatch.lat, bestMatch.lng) ? 'EXACT MATCH' : '≤ 30m'}, text similarity ≥ 80%, image similarity ≥ 80%). This issue has already been reported.`
      };
    } else {
      // No image provided or no existing images - check if text similarity alone is sufficient
      const bestMatch = textCandidates[0];
      return {
        isDuplicate: true,
        confidence: 0.95,
        checks: {
          locationCheck: {
            passed: true,
            distance: this.calculateDistance(newReport.lat, newReport.lng, bestMatch.lat, bestMatch.lng),
            threshold: this.LOCATION_THRESHOLD,
            isExactMatch: this.isExactCoordinateMatch(
              newReport.lat, newReport.lng,
              bestMatch.lat, bestMatch.lng
            ),
            matchType: this.isExactCoordinateMatch(
              newReport.lat, newReport.lng,
              bestMatch.lat, bestMatch.lng
            ) ? 'exact' : 'proximity',
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: bestMatch.lat, lng: bestMatch.lng }
            }
          },
          textSimilarityCheck: {
            passed: true,
            similarity: bestMatch.textSimilarity || 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            method: 'fallback'
          },
          imageSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.IMAGE_SIMILARITY_THRESHOLD,
            method: 'fallback'
          }
        },
        matchedReport: bestMatch,
        reasoning: `DUPLICATE DETECTED: Location and text checks passed (location ${this.isExactCoordinateMatch(newReport.lat, newReport.lng, bestMatch.lat, bestMatch.lng) ? 'EXACT MATCH' : '≤ 30m'}, text similarity ≥ 80%). No image comparison possible. This issue has already been reported.`
      };
    }
  }

  // Step 1: Enhanced Location Check (30m radius + exact coordinates)
  private performLocationCheck(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    existingReports: IssueReport[]
  ): IssueReport[] {
    return existingReports.filter(report => {
      // First check for exact coordinate match
      const isExactMatch = this.isExactCoordinateMatch(
        newReport.lat, newReport.lng,
        report.lat, report.lng
      );
      
      if (isExactMatch) {
        console.log(`🎯 Exact coordinate match found: (${newReport.lat}, ${newReport.lng})`);
        return true;
      }
      
      // Then check for proximity within 30m radius
      const distance = this.calculateDistance(
        newReport.lat, newReport.lng,
        report.lat, report.lng
      );
      
      if (distance <= this.LOCATION_THRESHOLD) {
        console.log(`📍 Proximity match found: ${Math.round(distance)}m away (within 30m threshold)`);
        return true;
      }
      
      return false;
    });
  }

  // Check for exact coordinate match (handles floating point precision)
  private isExactCoordinateMatch(
    lat1: number, lng1: number,
    lat2: number, lng2: number
  ): boolean {
    // Use 6 decimal places precision (approximately 0.1m accuracy)
    const precision = 6;
    const roundedLat1 = Math.round(lat1 * Math.pow(10, precision)) / Math.pow(10, precision);
    const roundedLng1 = Math.round(lng1 * Math.pow(10, precision)) / Math.pow(10, precision);
    const roundedLat2 = Math.round(lat2 * Math.pow(10, precision)) / Math.pow(10, precision);
    const roundedLng2 = Math.round(lng2 * Math.pow(10, precision)) / Math.pow(10, precision);
    
    return roundedLat1 === roundedLat2 && roundedLng1 === roundedLng2;
  }

  // Step 2: Text Similarity Check using advanced fallback methods
  private performTextSimilarityCheck(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    candidates: IssueReport[]
  ): (IssueReport & { textSimilarity: number })[] {
    const results: (IssueReport & { textSimilarity: number })[] = [];
    
    for (const candidate of candidates) {
      // Use advanced text similarity calculation
      const similarity = this.calculateAdvancedTextSimilarity(newReport.title, candidate.title);
      
      if (similarity >= this.TEXT_SIMILARITY_THRESHOLD) {
        results.push({
          ...candidate,
          textSimilarity: similarity
        });
      }
    }
    
    // Sort by similarity (highest first)
    return results.sort((a, b) => b.textSimilarity - a.textSimilarity);
  }

  // Step 3: Image Similarity Check using fallback methods
  private async performImageSimilarityCheck(
    imageFile: File,
    candidates: (IssueReport & { textSimilarity: number })[]
  ): Promise<(IssueReport & { textSimilarity: number; imageSimilarity: number })[]> {
    const results: (IssueReport & { textSimilarity: number; imageSimilarity: number })[] = [];
    
    for (const candidate of candidates) {
      if (!candidate.imageUrl) continue;
      
      try {
        // Use fallback image similarity calculation
        const similarity = await this.calculateFallbackImageSimilarity(imageFile, candidate.imageUrl);
        
        if (similarity >= this.IMAGE_SIMILARITY_THRESHOLD) {
          results.push({
            ...candidate,
            imageSimilarity: similarity
          });
        }
      } catch (error) {
        console.error('Image similarity calculation failed:', error);
      }
    }
    
    // Sort by image similarity (highest first)
    return results.sort((a, b) => (b.imageSimilarity || 0) - (a.imageSimilarity || 0));
  }

  // Advanced text similarity calculation (fallback for Sentence-BERT)
  private calculateAdvancedTextSimilarity(text1: string, text2: string): number {
    const normalize = (text: string) => 
      text.toLowerCase()
          .replace(/[^\w\s]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

    const normalized1 = normalize(text1);
    const normalized2 = normalize(text2);

    // Check for exact match
    if (normalized1 === normalized2) {
      return 1.0;
    }

    // Check for very similar text (only minor differences)
    if (Math.abs(normalized1.length - normalized2.length) <= 2) {
      const levenshteinDistance = this.levenshteinDistance(normalized1, normalized2);
      if (levenshteinDistance <= 3) {
        return 0.95;
      }
    }

    // Advanced similarity calculation
    const words1 = normalized1.split(' ').filter(w => w.length > 0);
    const words2 = normalized2.split(' ').filter(w => w.length > 0);
    
    // Jaccard similarity
    const set1 = new Set(words1);
    const set2 = new Set(words2);
    const intersection = new Set([...words1].filter(x => set2.has(x)));
    const union = new Set([...words1, ...words2]);
    const jaccardSimilarity = union.size === 0 ? 1 : intersection.size / union.size;

    // Levenshtein similarity
    const levenshteinDistance = this.levenshteinDistance(normalized1, normalized2);
    const maxLength = Math.max(normalized1.length, normalized2.length);
    const levenshteinSimilarity = maxLength === 0 ? 1 : 1 - (levenshteinDistance / maxLength);

    // Word order similarity
    const wordOrderSimilarity = this.calculateWordOrderSimilarity(words1, words2);

    // Semantic similarity (using word embeddings approximation)
    const semanticSimilarity = this.calculateSemanticSimilarity(words1, words2);

    // Combine all similarities with weights
    const combinedSimilarity = 
      (jaccardSimilarity * 0.25) + 
      (levenshteinSimilarity * 0.25) + 
      (wordOrderSimilarity * 0.25) +
      (semanticSimilarity * 0.25);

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

  // Calculate semantic similarity (approximation without word embeddings)
  private calculateSemanticSimilarity(words1: string[], words2: string[]): number {
    // Define semantic word groups for common civic issues
    const semanticGroups = {
      road: ['road', 'street', 'pavement', 'asphalt', 'highway', 'lane', 'avenue', 'boulevard'],
      damage: ['pothole', 'crack', 'hole', 'damage', 'broken', 'worn', 'deteriorated'],
      lighting: ['light', 'lamp', 'streetlight', 'illumination', 'brightness', 'dark'],
      water: ['water', 'leak', 'flood', 'drainage', 'sewer', 'pipe', 'overflow'],
      traffic: ['traffic', 'signal', 'sign', 'intersection', 'crossing', 'junction'],
      safety: ['unsafe', 'dangerous', 'hazard', 'risk', 'accident', 'injury'],
      maintenance: ['repair', 'fix', 'maintenance', 'service', 'clean', 'replace']
    };

    let semanticScore = 0;
    let totalComparisons = 0;

    for (const word1 of words1) {
      for (const word2 of words2) {
        totalComparisons++;
        
        // Check if words are in the same semantic group
        for (const [group, words] of Object.entries(semanticGroups)) {
          if (words.includes(word1) && words.includes(word2)) {
            semanticScore += 1.0;
            break;
          }
        }
        
        // Check for partial matches
        if (word1.includes(word2) || word2.includes(word1)) {
          semanticScore += 0.5;
        }
      }
    }

    return totalComparisons === 0 ? 0 : semanticScore / totalComparisons;
  }

  // Fallback image similarity calculation
  private async calculateFallbackImageSimilarity(imageFile: File, imageUrl: string): Promise<number> {
    try {
      // Create image elements
      const img1 = await this.fileToImage(imageFile);
      const img2 = await this.urlToImage(imageUrl);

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
      console.error('Fallback image similarity calculation failed:', error);
      return 0;
    }
  }

  // Calculate Levenshtein distance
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

  // Calculate distance using Haversine formula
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

  // Get existing reports from database
  private async getExistingReports(): Promise<IssueReport[]> {
    try {
      // This would typically connect to your database
      // For now, returning empty array - implement based on your database setup
      const { createClient } = await import('@supabase/supabase-js');
      
      const supabase = createClient(
        import.meta.env.VITE_SUPABASE_URL || '',
        import.meta.env.VITE_SUPABASE_ANON_KEY || ''
      );
      
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100); // Get recent 100 reports
      
      if (error) {
        console.error('Error fetching existing reports:', error);
        return [];
      }
      
      return data?.map(report => ({
        id: report.id,
        title: report.title,
        description: report.description,
        category: report.category,
        location: report.location,
        lat: report.lat,
        lng: report.lng,
        imageUrl: report.image_url,
        createdAt: report.created_at,
        priority: report.priority
      })) || [];
    } catch (error) {
      console.error('Error in getExistingReports:', error);
      return [];
    }
  }
}

// Create singleton instance
export const advancedDuplicateDetectionSystemFallback = new AdvancedDuplicateDetectionSystemFallback();
