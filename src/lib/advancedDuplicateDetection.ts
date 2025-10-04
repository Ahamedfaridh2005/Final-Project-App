// Advanced Duplicate Detection System
// Implements the exact logic specified: Location (30m) → Text Similarity (80%) → Image Similarity (80%)

import { createClient } from '@supabase/supabase-js';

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
  coordinates: {
    new: { lat: number; lng: number };
    existing: { lat: number; lng: number };
  };
}

export interface TextSimilarityResult {
  passed: boolean;
  similarity: number;
  threshold: number; // 80%
  embeddings: {
    new: number[];
    existing: number[];
  };
  model: string; // all-MiniLM-L6-v2
}

export interface ImageSimilarityResult {
  passed: boolean;
  similarity: number;
  threshold: number; // 80%
  embeddings: {
    new: number[];
    existing: number[];
  };
  model: string; // CLIP or ResNet50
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

export class AdvancedDuplicateDetectionSystem {
  private readonly LOCATION_THRESHOLD = 30; // 30 meters
  private readonly TEXT_SIMILARITY_THRESHOLD = 0.8; // 80%
  private readonly IMAGE_SIMILARITY_THRESHOLD = 0.8; // 80%
  
  private sentenceBertModel: any = null;
  private clipModel: any = null;
  private isModelsLoaded = false;

  constructor() {
    this.initializeModels();
  }

  // Initialize AI models
  private async initializeModels() {
    try {
      console.log('🤖 Initializing AI models for duplicate detection...');
      
      // Initialize Sentence-BERT model for text similarity
      await this.loadSentenceBertModel();
      
      // Initialize CLIP model for image similarity
      await this.loadClipModel();
      
      this.isModelsLoaded = true;
      console.log('✅ AI models loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load AI models:', error);
      this.isModelsLoaded = false;
    }
  }

  // Load Sentence-BERT model (all-MiniLM-L6-v2)
  private async loadSentenceBertModel() {
    try {
      // Using HuggingFace Transformers.js for browser compatibility
      const { pipeline } = await import('@xenova/transformers');
      
      this.sentenceBertModel = await pipeline(
        'feature-extraction',
        'Xenova/all-MiniLM-L6-v2',
        {
          quantized: true,
          progress_callback: (progress: any) => {
            if (progress.status === 'downloading') {
              console.log(`📥 Downloading Sentence-BERT model: ${Math.round(progress.progress * 100)}%`);
            }
          }
        }
      );
      
      console.log('✅ Sentence-BERT model loaded');
    } catch (error) {
      console.error('❌ Failed to load Sentence-BERT model:', error);
      throw error;
    }
  }

  // Load CLIP model for image similarity
  private async loadClipModel() {
    try {
      // Using HuggingFace Transformers.js for browser compatibility
      const { pipeline } = await import('@xenova/transformers');
      
      this.clipModel = await pipeline(
        'image-feature-extraction',
        'Xenova/clip-vit-base-patch32',
        {
          quantized: true,
          progress_callback: (progress: any) => {
            if (progress.status === 'downloading') {
              console.log(`📥 Downloading CLIP model: ${Math.round(progress.progress * 100)}%`);
            }
          }
        }
      );
      
      console.log('✅ CLIP model loaded');
    } catch (error) {
      console.error('❌ Failed to load CLIP model:', error);
      throw error;
    }
  }

  // Main duplicate detection function
  async detectDuplicates(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    imageFile?: File
  ): Promise<AdvancedDuplicateResult> {
    console.log('🔍 Starting advanced duplicate detection...');
    
    if (!this.isModelsLoaded) {
      throw new Error('AI models not loaded. Please wait for initialization.');
    }

    // Get existing reports from database
    const existingReports = await this.getExistingReports();
    
    // Step 1: Location Check (30m radius)
    const locationCandidates = this.performLocationCheck(newReport, existingReports);
    
    if (locationCandidates.length === 0) {
      return {
        isDuplicate: false,
        confidence: 1.0,
        checks: {
          locationCheck: {
            passed: false,
            distance: Infinity,
            threshold: this.LOCATION_THRESHOLD,
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: 0, lng: 0 }
            }
          },
          textSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            embeddings: { new: [], existing: [] },
            model: 'all-MiniLM-L6-v2'
          },
          imageSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.IMAGE_SIMILARITY_THRESHOLD,
            embeddings: { new: [], existing: [] },
            model: 'CLIP'
          }
        },
        reasoning: 'No existing reports within 30m radius. Accepting as new issue.'
      };
    }

    console.log(`📍 Found ${locationCandidates.length} reports within 30m radius`);

    // Step 2: Text Similarity Check (Issue Title)
    const textCandidates = await this.performTextSimilarityCheck(newReport, locationCandidates);
    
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
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: locationCandidates[0].lat, lng: locationCandidates[0].lng }
            }
          },
          textSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            embeddings: { new: [], existing: [] },
            model: 'all-MiniLM-L6-v2'
          },
          imageSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.IMAGE_SIMILARITY_THRESHOLD,
            embeddings: { new: [], existing: [] },
            model: 'CLIP'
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
              coordinates: {
                new: { lat: newReport.lat, lng: newReport.lng },
                existing: { lat: locationCandidates[0].lat, lng: locationCandidates[0].lng }
              }
            },
            textSimilarityCheck: {
              passed: true,
              similarity: Math.max(...textCandidates.map(r => r.textSimilarity || 0)),
              threshold: this.TEXT_SIMILARITY_THRESHOLD,
              embeddings: { new: [], existing: [] },
              model: 'all-MiniLM-L6-v2'
            },
            imageSimilarityCheck: {
              passed: false,
              similarity: 0,
              threshold: this.IMAGE_SIMILARITY_THRESHOLD,
              embeddings: { new: [], existing: [] },
              model: 'CLIP'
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
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: bestMatch.lat, lng: bestMatch.lng }
            }
          },
          textSimilarityCheck: {
            passed: true,
            similarity: bestMatch.textSimilarity || 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            embeddings: { new: [], existing: [] },
            model: 'all-MiniLM-L6-v2'
          },
          imageSimilarityCheck: {
            passed: true,
            similarity: bestMatch.imageSimilarity || 0,
            threshold: this.IMAGE_SIMILARITY_THRESHOLD,
            embeddings: { new: [], existing: [] },
            model: 'CLIP'
          }
        },
        matchedReport: bestMatch,
        reasoning: `DUPLICATE DETECTED: All three checks passed (location ≤ 30m, text similarity ≥ 80%, image similarity ≥ 80%). This issue has already been reported.`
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
            coordinates: {
              new: { lat: newReport.lat, lng: newReport.lng },
              existing: { lat: bestMatch.lat, lng: bestMatch.lng }
            }
          },
          textSimilarityCheck: {
            passed: true,
            similarity: bestMatch.textSimilarity || 0,
            threshold: this.TEXT_SIMILARITY_THRESHOLD,
            embeddings: { new: [], existing: [] },
            model: 'all-MiniLM-L6-v2'
          },
          imageSimilarityCheck: {
            passed: false,
            similarity: 0,
            threshold: this.IMAGE_SIMILARITY_THRESHOLD,
            embeddings: { new: [], existing: [] },
            model: 'CLIP'
          }
        },
        matchedReport: bestMatch,
        reasoning: `DUPLICATE DETECTED: Location and text checks passed (location ≤ 30m, text similarity ≥ 80%). No image comparison possible. This issue has already been reported.`
      };
    }
  }

  // Step 1: Location Check (30m radius)
  private performLocationCheck(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    existingReports: IssueReport[]
  ): IssueReport[] {
    return existingReports.filter(report => {
      const distance = this.calculateDistance(
        newReport.lat, newReport.lng,
        report.lat, report.lng
      );
      return distance <= this.LOCATION_THRESHOLD;
    });
  }

  // Step 2: Text Similarity Check using Sentence-BERT
  private async performTextSimilarityCheck(
    newReport: Omit<IssueReport, 'id' | 'createdAt'>,
    candidates: IssueReport[]
  ): Promise<(IssueReport & { textSimilarity: number })[]> {
    try {
      // Generate embedding for new report title
      const newEmbedding = await this.generateTextEmbedding(newReport.title);
      
      const results: (IssueReport & { textSimilarity: number })[] = [];
      
      for (const candidate of candidates) {
        // Generate embedding for existing report title
        const existingEmbedding = await this.generateTextEmbedding(candidate.title);
        
        // Calculate cosine similarity
        const similarity = this.calculateCosineSimilarity(newEmbedding, existingEmbedding);
        
        if (similarity >= this.TEXT_SIMILARITY_THRESHOLD) {
          results.push({
            ...candidate,
            textSimilarity: similarity
          });
        }
      }
      
      // Sort by similarity (highest first)
      return results.sort((a, b) => b.textSimilarity - a.textSimilarity);
    } catch (error) {
      console.error('Text similarity check failed:', error);
      return [];
    }
  }

  // Step 3: Image Similarity Check using CLIP
  private async performImageSimilarityCheck(
    imageFile: File,
    candidates: (IssueReport & { textSimilarity: number })[]
  ): Promise<(IssueReport & { textSimilarity: number; imageSimilarity: number })[]> {
    try {
      // Generate embedding for new image
      const newImageEmbedding = await this.generateImageEmbedding(imageFile);
      
      const results: (IssueReport & { textSimilarity: number; imageSimilarity: number })[] = [];
      
      for (const candidate of candidates) {
        if (!candidate.imageUrl) continue;
        
        // Generate embedding for existing image
        const existingImageEmbedding = await this.generateImageEmbeddingFromUrl(candidate.imageUrl);
        
        // Calculate cosine similarity
        const similarity = this.calculateCosineSimilarity(newImageEmbedding, existingImageEmbedding);
        
        if (similarity >= this.IMAGE_SIMILARITY_THRESHOLD) {
          results.push({
            ...candidate,
            imageSimilarity: similarity
          });
        }
      }
      
      // Sort by image similarity (highest first)
      return results.sort((a, b) => (b.imageSimilarity || 0) - (a.imageSimilarity || 0));
    } catch (error) {
      console.error('Image similarity check failed:', error);
      return [];
    }
  }

  // Generate text embedding using Sentence-BERT
  private async generateTextEmbedding(text: string): Promise<number[]> {
    try {
      const result = await this.sentenceBertModel(text, {
        pooling: 'mean',
        normalize: true
      });
      
      return Array.from(result.data);
    } catch (error) {
      console.error('Failed to generate text embedding:', error);
      throw error;
    }
  }

  // Generate image embedding using CLIP
  private async generateImageEmbedding(imageFile: File): Promise<number[]> {
    try {
      // Convert file to image element
      const image = await this.fileToImage(imageFile);
      
      const result = await this.clipModel(image, {
        pooling: 'mean',
        normalize: true
      });
      
      return Array.from(result.data);
    } catch (error) {
      console.error('Failed to generate image embedding:', error);
      throw error;
    }
  }

  // Generate image embedding from URL using CLIP
  private async generateImageEmbeddingFromUrl(imageUrl: string): Promise<number[]> {
    try {
      // Convert URL to image element
      const image = await this.urlToImage(imageUrl);
      
      const result = await this.clipModel(image, {
        pooling: 'mean',
        normalize: true
      });
      
      return Array.from(result.data);
    } catch (error) {
      console.error('Failed to generate image embedding from URL:', error);
      throw error;
    }
  }

  // Calculate cosine similarity between two vectors
  private calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vectors must have the same length');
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

  // Get existing reports from database
  private async getExistingReports(): Promise<IssueReport[]> {
    try {
      // This would typically connect to your database
      // For now, returning empty array - implement based on your database setup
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

  // Check if models are loaded
  getModelsLoaded(): boolean {
    return this.isModelsLoaded;
  }

  // Get model loading status
  async getModelStatus(): Promise<{
    sentenceBert: boolean;
    clip: boolean;
    overall: boolean;
  }> {
    return {
      sentenceBert: this.sentenceBertModel !== null,
      clip: this.clipModel !== null,
      overall: this.isModelsLoaded
    };
  }
}

// Create singleton instance
export const advancedDuplicateDetectionSystem = new AdvancedDuplicateDetectionSystem();

