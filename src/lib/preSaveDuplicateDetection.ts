// Pre-Save Duplicate Detection System
// Implements the exact specifications: Location (30m) → Text Similarity (80%) → Optional Image (80%)

export interface PreSaveDuplicateResult {
  isDuplicate: boolean;
  shouldSave: boolean;
  confidence: number;
  checks: {
    locationCheck: LocationCheckResult;
    textSimilarityCheck: TextSimilarityResult;
    imageSimilarityCheck?: ImageSimilarityResult;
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
  method: 'haversine';
}

export interface TextSimilarityResult {
  passed: boolean;
  similarity: number;
  threshold: number; // 80%
  titleSimilarity: number;
  descriptionSimilarity: number;
  method: 'cosine_similarity' | 'fuzzy_matching';
}

export interface ImageSimilarityResult {
  passed: boolean;
  similarity: number;
  threshold: number; // 80%
  method: 'perceptual_hash' | 'cnn';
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

export class PreSaveDuplicateDetectionSystem {
  private readonly LOCATION_THRESHOLD = 30; // 30 meters
  private readonly TEXT_SIMILARITY_THRESHOLD = 0.8; // 80%
  private readonly IMAGE_SIMILARITY_THRESHOLD = 0.8; // 80%

  /**
   * Main pre-save duplicate detection function
   * @param newReport The new issue report to check
   * @param existingReports Array of existing reports from database
   * @param imageFile Optional image file to analyze
   * @returns PreSaveDuplicateResult with decision on whether to save
   */
  async checkForDuplicates(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    existingReports: IssueReport[],
    imageFile?: File
  ): Promise<PreSaveDuplicateResult> {
    console.log('🔍 Starting pre-save duplicate detection...');
    console.log(`📊 Checking against ${existingReports.length} existing reports`);

    // Step 1: Location Check (30m radius using Haversine formula)
    const locationCheck = this.performLocationCheck(newReport, existingReports);
    
    if (!locationCheck.passed) {
      console.log('✅ Location check passed - no nearby reports found');
      return {
        isDuplicate: false,
        shouldSave: true,
        confidence: 1.0,
        checks: {
          locationCheck,
          textSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            titleSimilarity: 0,
            descriptionSimilarity: 0,
            method: 'cosine_similarity'
          }
        },
        reasoning: 'No existing reports within 30m radius. Safe to save as new issue.'
      };
    }

    console.log(`📍 Found ${locationCheck.matchedReports.length} reports within 30m radius`);

    // Step 2: Text Similarity Check (80% threshold using cosine similarity)
    const textSimilarityCheck = this.performTextSimilarityCheck(
      newReport, 
      locationCheck.matchedReports
    );
    
    if (!textSimilarityCheck.passed) {
      console.log('✅ Text similarity check passed - no similar text found');
      return {
        isDuplicate: false,
        shouldSave: true,
        confidence: 0.9,
        checks: {
          locationCheck,
          textSimilarityCheck
        },
        reasoning: 'Location check passed, but text similarity < 80%. Safe to save as new issue.'
      };
    }

    console.log(`📝 Found ${textSimilarityCheck.matchedReports.length} reports with text similarity ≥ 80%`);

    // Step 3: Optional Image Similarity Check (80% threshold using perceptual hashing)
    let imageSimilarityCheck: ImageSimilarityResult | undefined;
    
    if (imageFile && textSimilarityCheck.matchedReports.some(r => r.imageUrl)) {
      imageSimilarityCheck = await this.performImageSimilarityCheck(
        imageFile, 
        textSimilarityCheck.matchedReports
      );
      
      if (!imageSimilarityCheck.passed) {
        console.log('✅ Image similarity check passed - no similar images found');
        return {
          isDuplicate: false,
          shouldSave: true,
          confidence: 0.95,
          checks: {
            locationCheck,
            textSimilarityCheck,
            imageSimilarityCheck
          },
          reasoning: 'Location and text checks passed, but image similarity < 80%. Safe to save as new issue.'
        };
      }

      console.log(`🖼️ Found ${imageSimilarityCheck.matchedReports.length} reports with image similarity ≥ 80%`);
    }

    // All checks passed - DUPLICATE DETECTED
    const bestMatch = imageSimilarityCheck?.matchedReports[0] || textSimilarityCheck.matchedReports[0];
    
    console.log('🚨 DUPLICATE DETECTED - Preventing database insertion');
    
    return {
      isDuplicate: true,
      shouldSave: false, // DO NOT SAVE TO DATABASE
      confidence: 1.0,
      checks: {
        locationCheck,
        textSimilarityCheck,
        imageSimilarityCheck
      },
      matchedReport: bestMatch,
      reasoning: `DUPLICATE DETECTED: All checks passed (location ≤ 30m, text similarity ≥ 80%${imageSimilarityCheck ? ', image similarity ≥ 80%' : ''}). This issue has already been reported. DO NOT SAVE TO DATABASE.`
    };
  }

  // Step 1: Location Check using Haversine formula (30m radius)
  private performLocationCheck(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    existingReports: IssueReport[]
  ): LocationCheckResult & { matchedReports: IssueReport[] } {
    const matchedReports: IssueReport[] = [];
    let closestDistance = Infinity;
    let closestReport: IssueReport | undefined;
    let isExactMatch = false;

    for (const report of existingReports) {
      // Check for exact coordinate match first
      const exactMatch = this.isExactCoordinateMatch(
        newReport.lat, newReport.lng,
        report.lat, report.lng
      );
      
      if (exactMatch) {
        isExactMatch = true;
        matchedReports.push(report);
        closestDistance = 0;
        closestReport = report;
        console.log(`🎯 Exact coordinate match found: (${newReport.lat}, ${newReport.lng})`);
        break; // Exact match takes priority
      }
      
      // Check for proximity within 30m radius using Haversine formula
      const distance = this.calculateHaversineDistance(
        newReport.lat, newReport.lng,
        report.lat, report.lng
      );
      
      if (distance <= this.LOCATION_THRESHOLD) {
        matchedReports.push(report);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestReport = report;
        }
        console.log(`📍 Proximity match found: ${Math.round(distance)}m away (within 30m threshold)`);
      }
    }

    return {
      passed: matchedReports.length > 0,
      distance: closestDistance,
      threshold: this.LOCATION_THRESHOLD,
      isExactMatch,
      matchType: isExactMatch ? 'exact' : (matchedReports.length > 0 ? 'proximity' : 'none'),
      coordinates: {
        new: { lat: newReport.lat, lng: newReport.lng },
        existing: closestReport ? { lat: closestReport.lat, lng: closestReport.lng } : { lat: 0, lng: 0 }
      },
      method: 'haversine',
      matchedReports
    };
  }

  // Step 2: Text Similarity Check using cosine similarity (80% threshold)
  private performTextSimilarityCheck(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    candidates: IssueReport[]
  ): TextSimilarityResult & { matchedReports: IssueReport[] } {
    const matchedReports: IssueReport[] = [];
    let maxSimilarity = 0;
    let bestMatch: IssueReport | undefined;

    for (const candidate of candidates) {
      // Calculate title similarity using cosine similarity
      const titleSimilarity = this.calculateCosineSimilarity(
        this.textToVector(newReport.title),
        this.textToVector(candidate.title)
      );
      
      // Calculate description similarity using cosine similarity
      const descriptionSimilarity = this.calculateCosineSimilarity(
        this.textToVector(newReport.description),
        this.textToVector(candidate.description)
      );
      
      // Combined similarity (weighted average)
      const combinedSimilarity = (titleSimilarity * 0.6) + (descriptionSimilarity * 0.4);
      
      if (combinedSimilarity >= this.TEXT_SIMILARITY_THRESHOLD) {
        matchedReports.push(candidate);
        if (combinedSimilarity > maxSimilarity) {
          maxSimilarity = combinedSimilarity;
          bestMatch = candidate;
        }
        console.log(`📝 Text similarity match: ${Math.round(combinedSimilarity * 100)}% (title: ${Math.round(titleSimilarity * 100)}%, desc: ${Math.round(descriptionSimilarity * 100)}%)`);
      }
    }

    return {
      passed: matchedReports.length > 0,
      similarity: maxSimilarity,
      threshold: this.TEXT_SIMILARITY_THRESHOLD,
      titleSimilarity: bestMatch ? this.calculateCosineSimilarity(
        this.textToVector(newReport.title),
        this.textToVector(bestMatch.title)
      ) : 0,
      descriptionSimilarity: bestMatch ? this.calculateCosineSimilarity(
        this.textToVector(newReport.description),
        this.textToVector(bestMatch.description)
      ) : 0,
      method: 'cosine_similarity',
      matchedReports
    };
  }

  // Step 3: Optional Image Similarity Check using perceptual hashing (80% threshold)
  private async performImageSimilarityCheck(
    imageFile: File,
    candidates: IssueReport[]
  ): Promise<ImageSimilarityResult & { matchedReports: IssueReport[] }> {
    const matchedReports: IssueReport[] = [];
    let maxSimilarity = 0;
    let bestMatch: IssueReport | undefined;

    try {
      // Generate perceptual hash for new image
      const newImageHash = await this.calculatePerceptualHash(imageFile);
      
      for (const candidate of candidates) {
        if (!candidate.imageUrl) continue;
        
        try {
          // Generate perceptual hash for existing image
          const existingImageHash = await this.calculatePerceptualHashFromUrl(candidate.imageUrl);
          
          // Calculate similarity using Hamming distance
          const similarity = this.calculateImageSimilarity(newImageHash, existingImageHash);
          
          if (similarity >= this.IMAGE_SIMILARITY_THRESHOLD) {
            matchedReports.push(candidate);
            if (similarity > maxSimilarity) {
              maxSimilarity = similarity;
              bestMatch = candidate;
            }
            console.log(`🖼️ Image similarity match: ${Math.round(similarity * 100)}%`);
          }
        } catch (error) {
          console.warn(`Failed to analyze image for report ${candidate.id}:`, error);
        }
      }
    } catch (error) {
      console.error('Image similarity analysis failed:', error);
    }

    return {
      passed: matchedReports.length > 0,
      similarity: maxSimilarity,
      threshold: this.IMAGE_SIMILARITY_THRESHOLD,
      method: 'perceptual_hash',
      matchedReports
    };
  }

  // Haversine formula for distance calculation
  private calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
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

  // Check for exact coordinate match (handles floating point precision)
  private isExactCoordinateMatch(lat1: number, lng1: number, lat2: number, lng2: number): boolean {
    const precision = 6; // 6 decimal places = ~0.1m accuracy
    const roundedLat1 = Math.round(lat1 * Math.pow(10, precision)) / Math.pow(10, precision);
    const roundedLng1 = Math.round(lng1 * Math.pow(10, precision)) / Math.pow(10, precision);
    const roundedLat2 = Math.round(lat2 * Math.pow(10, precision)) / Math.pow(10, precision);
    const roundedLng2 = Math.round(lng2 * Math.pow(10, precision)) / Math.pow(10, precision);
    
    return roundedLat1 === roundedLat2 && roundedLng1 === roundedLng2;
  }

  // Convert text to vector for cosine similarity
  private textToVector(text: string): number[] {
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 0);
    
    // Simple word frequency vector (in production, use proper embeddings)
    const wordFreq: { [key: string]: number } = {};
    words.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });
    
    // Get all unique words
    const allWords = [...new Set(words)];
    
    // Create vector
    return allWords.map(word => wordFreq[word] || 0);
  }

  // Calculate cosine similarity between two vectors
  private calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      // Pad shorter vector with zeros
      const maxLength = Math.max(vectorA.length, vectorB.length);
      while (vectorA.length < maxLength) vectorA.push(0);
      while (vectorB.length < maxLength) vectorB.push(0);
    }
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      normA += vectorA[i] * vectorA[i];
      normB += vectorB[i] * vectorB[i];
    }
    
    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);
    
    if (normA === 0 || normB === 0) {
      return 0;
    }
    
    return dotProduct / (normA * normB);
  }

  // Calculate perceptual hash for image file
  private async calculatePerceptualHash(imageFile: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d')!;
          
          // Resize to 8x8 for perceptual hash
          canvas.width = 8;
          canvas.height = 8;
          ctx.drawImage(img, 0, 0, 8, 8);
          
          const imageData = ctx.getImageData(0, 0, 8, 8);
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
          
          // Generate hash
          let hash = '';
          for (const gray of grayscale) {
            hash += gray > average ? '1' : '0';
          }
          
          resolve(hash);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(imageFile);
    });
  }

  // Calculate perceptual hash from image URL
  private async calculatePerceptualHashFromUrl(imageUrl: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d')!;
          
          canvas.width = 8;
          canvas.height = 8;
          ctx.drawImage(img, 0, 0, 8, 8);
          
          const imageData = ctx.getImageData(0, 0, 8, 8);
          const pixels = imageData.data;
          
          let total = 0;
          const grayscale = [];
          for (let i = 0; i < pixels.length; i += 4) {
            const gray = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
            grayscale.push(gray);
            total += gray;
          }
          const average = total / grayscale.length;
          
          let hash = '';
          for (const gray of grayscale) {
            hash += gray > average ? '1' : '0';
          }
          
          resolve(hash);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = reject;
      img.src = imageUrl;
    });
  }

  // Calculate image similarity using Hamming distance
  private calculateImageSimilarity(hash1: string, hash2: string): number {
    if (hash1.length !== hash2.length) {
      return 0;
    }
    
    let hammingDistance = 0;
    for (let i = 0; i < hash1.length; i++) {
      if (hash1[i] !== hash2[i]) {
        hammingDistance++;
      }
    }
    
    // Convert Hamming distance to similarity (0-1)
    return 1 - (hammingDistance / hash1.length);
  }
}

// Create singleton instance
export const preSaveDuplicateDetectionSystem = new PreSaveDuplicateDetectionSystem();
























