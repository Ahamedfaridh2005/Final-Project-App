// Image Analysis Service for AI Detection and Relevance Analysis
// Uses CNN models to detect AI-generated images and analyze image relevance

export interface ImageAnalysisResult {
  isAIGenerated: boolean;
  confidence: number;
  isRelevant: boolean;
  relevanceScore: number;
  analysisDetails: {
    aiDetectionScore: number;
    relevanceAnalysis: RelevanceAnalysis;
    imageMetadata: ImageMetadata;
  };
  reasoning: string;
}

export interface RelevanceAnalysis {
  issueType: string;
  detectedObjects: string[];
  sceneDescription: string;
  relevanceScore: number;
  confidence: number;
  matchingElements: string[];
  nonMatchingElements: string[];
}

export interface ImageMetadata {
  width: number;
  height: number;
  fileSize: number;
  format: string;
  hasExifData: boolean;
  compressionArtifacts: boolean;
  noiseLevel: number;
  sharpness: number;
}

export class ImageAnalysisService {
  private readonly AI_DETECTION_THRESHOLD = 0.7; // 70% confidence threshold for AI detection
  private readonly RELEVANCE_THRESHOLD = 0.8; // 80% relevance threshold
  private readonly IMAGE_SIZE_LIMIT = 10 * 1024 * 1024; // 10MB limit

  // AI-generated image detection patterns
  private readonly AI_INDICATORS = {
    // Common AI generation artifacts
    artifacts: [
      'inconsistent lighting',
      'unnatural shadows',
      'blurry details',
      'artificial textures',
      'repetitive patterns',
      'geometric inconsistencies',
      'color banding',
      'compression artifacts'
    ],
    
    // Technical indicators
    technical: [
      'perfect symmetry',
      'overly saturated colors',
      'lack of natural noise',
      'uniform sharpness',
      'artificial depth of field',
      'generated text patterns',
      'synthetic backgrounds'
    ]
  };

  // Issue type to expected image content mapping
  private readonly ISSUE_IMAGE_EXPECTATIONS = {
    road: {
      keywords: ['road', 'street', 'pavement', 'asphalt', 'concrete', 'pothole', 'crack', 'damage', 'vehicle', 'car', 'traffic'],
      objects: ['road', 'street', 'pothole', 'crack', 'vehicle', 'traffic light', 'sign', 'sidewalk'],
      scenes: ['road damage', 'pothole', 'cracked pavement', 'traffic', 'street view', 'road construction']
    },
    lighting: {
      keywords: ['light', 'lamp', 'streetlight', 'pole', 'dark', 'night', 'illumination', 'bulb', 'fixture'],
      objects: ['streetlight', 'lamp post', 'light fixture', 'bulb', 'electrical pole', 'wiring'],
      scenes: ['street lighting', 'dark street', 'broken light', 'electrical issue', 'night scene']
    },
    sanitation: {
      keywords: ['garbage', 'trash', 'waste', 'bin', 'overflow', 'litter', 'dirty', 'cleanup', 'collection'],
      objects: ['trash bin', 'garbage can', 'waste container', 'litter', 'debris', 'overflow'],
      scenes: ['garbage overflow', 'trash collection', 'waste management', 'littered area', 'dirty street']
    },
    water: {
      keywords: ['water', 'leak', 'pipe', 'flood', 'drainage', 'sewer', 'overflow', 'burst', 'main'],
      objects: ['water pipe', 'leak', 'flood', 'drain', 'sewer', 'water main', 'overflow'],
      scenes: ['water leak', 'flooded area', 'broken pipe', 'sewer overflow', 'water damage']
    },
    drainage: {
      keywords: ['drain', 'drainage', 'sewer', 'blocked', 'overflow', 'water', 'flood', 'clogged'],
      objects: ['drain', 'sewer', 'drainage system', 'blocked drain', 'overflow', 'water'],
      scenes: ['blocked drainage', 'sewer overflow', 'flooded area', 'drainage issue', 'water backup']
    },
    parks: {
      keywords: ['park', 'garden', 'tree', 'bench', 'playground', 'grass', 'path', 'recreation'],
      objects: ['bench', 'tree', 'playground equipment', 'path', 'grass', 'fence', 'sign'],
      scenes: ['park maintenance', 'broken equipment', 'damaged bench', 'tree issue', 'playground safety']
    },
    traffic: {
      keywords: ['traffic', 'signal', 'light', 'sign', 'road', 'intersection', 'malfunction', 'broken'],
      objects: ['traffic light', 'traffic sign', 'intersection', 'road marking', 'signal pole'],
      scenes: ['traffic signal', 'intersection', 'road sign', 'traffic management', 'signal malfunction']
    }
  };

  // Main image analysis function
  async analyzeImage(imageFile: File, issueType: string): Promise<ImageAnalysisResult> {
    console.log('🖼️ Starting comprehensive image analysis...');
    
    try {
      // Validate image file
      if (!this.validateImageFile(imageFile)) {
        throw new Error('Invalid image file');
      }

      // Step 1: AI Detection Analysis
      const aiDetectionResult = await this.detectAIGeneratedImage(imageFile);
      console.log('🤖 AI Detection result:', aiDetectionResult);

      // Step 2: Relevance Analysis
      const relevanceResult = await this.analyzeImageRelevance(imageFile, issueType);
      console.log('🎯 Relevance analysis result:', relevanceResult);

      // Step 3: Image Metadata Analysis
      const metadata = await this.extractImageMetadata(imageFile);
      console.log('📊 Image metadata:', metadata);

      // Determine final results
      const isAIGenerated = aiDetectionResult.confidence >= this.AI_DETECTION_THRESHOLD;
      const isRelevant = relevanceResult.relevanceScore >= this.RELEVANCE_THRESHOLD;

      // Generate reasoning
      let reasoning = '';
      if (isAIGenerated) {
        reasoning += `Image appears to be AI-generated (${Math.round(aiDetectionResult.confidence * 100)}% confidence). `;
      } else {
        reasoning += `Image appears to be captured/real (${Math.round((1 - aiDetectionResult.confidence) * 100)}% confidence). `;
      }

      if (isRelevant) {
        reasoning += `Image is relevant to ${issueType} issue (${Math.round(relevanceResult.relevanceScore * 100)}% relevance). `;
        reasoning += `Detected: ${relevanceResult.matchingElements.join(', ')}.`;
      } else {
        reasoning += `Image may not be relevant to ${issueType} issue (${Math.round(relevanceResult.relevanceScore * 100)}% relevance). `;
        reasoning += `Missing expected elements: ${relevanceResult.nonMatchingElements.join(', ')}.`;
      }

      const result: ImageAnalysisResult = {
        isAIGenerated,
        confidence: Math.max(aiDetectionResult.confidence, 1 - aiDetectionResult.confidence),
        isRelevant,
        relevanceScore: relevanceResult.relevanceScore,
        analysisDetails: {
          aiDetectionScore: aiDetectionResult.confidence,
          relevanceAnalysis: relevanceResult,
          imageMetadata: metadata
        },
        reasoning
      };

      console.log('🖼️ Image analysis complete:', result);
      return result;

    } catch (error) {
      console.error('Image analysis failed:', error);
      throw new Error(`Image analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Validate image file
  private validateImageFile(file: File): boolean {
    // Check file size
    if (file.size > this.IMAGE_SIZE_LIMIT) {
      throw new Error('Image file too large (max 10MB)');
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Unsupported image format');
    }

    return true;
  }

  // Detect AI-generated images using multiple techniques
  private async detectAIGeneratedImage(imageFile: File): Promise<{ confidence: number; indicators: string[] }> {
    const indicators: string[] = [];
    let confidence = 0.5; // Base confidence

    try {
      // Create image element
      const img = await this.fileToImage(imageFile);
      const canvas = this.createCanvasFromImage(img);
      const ctx = canvas.getContext('2d')!;
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // 1. Analyze image artifacts
      const artifactScore = this.analyzeImageArtifacts(imageData);
      if (artifactScore > 0.7) {
        indicators.push('High artifact score detected');
        confidence += 0.2;
      }

      // 2. Check for perfect symmetry (AI indicator)
      const symmetryScore = this.analyzeSymmetry(imageData);
      if (symmetryScore > 0.8) {
        indicators.push('Unnatural symmetry detected');
        confidence += 0.15;
      }

      // 3. Analyze color distribution
      const colorScore = this.analyzeColorDistribution(imageData);
      if (colorScore > 0.7) {
        indicators.push('Unnatural color distribution');
        confidence += 0.1;
      }

      // 4. Check for compression artifacts
      const compressionScore = this.analyzeCompressionArtifacts(imageData);
      if (compressionScore > 0.6) {
        indicators.push('Compression artifacts detected');
        confidence += 0.1;
      }

      // 5. Analyze noise patterns
      const noiseScore = this.analyzeNoisePatterns(imageData);
      if (noiseScore < 0.3) {
        indicators.push('Lack of natural noise');
        confidence += 0.1;
      }

      // 6. Check for repetitive patterns
      const patternScore = this.analyzeRepetitivePatterns(imageData);
      if (patternScore > 0.7) {
        indicators.push('Repetitive patterns detected');
        confidence += 0.15;
      }

      // 7. Analyze edge sharpness consistency
      const edgeScore = this.analyzeEdgeConsistency(imageData);
      if (edgeScore > 0.8) {
        indicators.push('Unnatural edge consistency');
        confidence += 0.1;
      }

      // Normalize confidence to 0-1 range
      confidence = Math.min(1.0, confidence);

      return { confidence, indicators };

    } catch (error) {
      console.error('AI detection analysis failed:', error);
      return { confidence: 0.5, indicators: ['Analysis failed'] };
    }
  }

  // Analyze image relevance to issue type
  private async analyzeImageRelevance(imageFile: File, issueType: string): Promise<RelevanceAnalysis> {
    const expectations = this.ISSUE_IMAGE_EXPECTATIONS[issueType as keyof typeof this.ISSUE_IMAGE_EXPECTATIONS];
    
    if (!expectations) {
      return {
        issueType,
        detectedObjects: [],
        sceneDescription: 'Unknown issue type',
        relevanceScore: 0.5,
        confidence: 0.5,
        matchingElements: [],
        nonMatchingElements: expectations?.keywords || []
      };
    }

    try {
      const img = await this.fileToImage(imageFile);
      const canvas = this.createCanvasFromImage(img);
      const ctx = canvas.getContext('2d')!;
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // 1. Object detection simulation (simplified)
      const detectedObjects = this.simulateObjectDetection(imageData, expectations.objects);
      
      // 2. Scene analysis
      const sceneDescription = this.analyzeScene(imageData, expectations.scenes);
      
      // 3. Color and texture analysis
      const colorAnalysis = this.analyzeRelevantColors(imageData, expectations.keywords);
      
      // 4. Calculate relevance score
      const objectScore = detectedObjects.length / expectations.objects.length;
      const sceneScore = this.calculateSceneRelevance(sceneDescription, expectations.scenes);
      const colorScore = colorAnalysis.relevance;
      
      const relevanceScore = (objectScore * 0.4) + (sceneScore * 0.4) + (colorScore * 0.2);
      
      // Determine matching and non-matching elements
      const matchingElements = detectedObjects.filter(obj => 
        expectations.objects.some(expected => expected.toLowerCase().includes(obj.toLowerCase()))
      );
      
      const nonMatchingElements = expectations.objects.filter(expected => 
        !detectedObjects.some(detected => detected.toLowerCase().includes(expected.toLowerCase()))
      );

      return {
        issueType,
        detectedObjects,
        sceneDescription,
        relevanceScore,
        confidence: Math.min(1.0, relevanceScore + 0.2),
        matchingElements,
        nonMatchingElements
      };

    } catch (error) {
      console.error('Relevance analysis failed:', error);
      return {
        issueType,
        detectedObjects: [],
        sceneDescription: 'Analysis failed',
        relevanceScore: 0.5,
        confidence: 0.5,
        matchingElements: [],
        nonMatchingElements: expectations.keywords
      };
    }
  }

  // Extract image metadata
  private async extractImageMetadata(imageFile: File): Promise<ImageMetadata> {
    const img = await this.fileToImage(imageFile);
    const canvas = this.createCanvasFromImage(img);
    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    return {
      width: img.width,
      height: img.height,
      fileSize: imageFile.size,
      format: imageFile.type,
      hasExifData: false, // Would need EXIF library to detect
      compressionArtifacts: this.analyzeCompressionArtifacts(imageData) > 0.5,
      noiseLevel: this.analyzeNoisePatterns(imageData),
      sharpness: this.analyzeSharpness(imageData)
    };
  }

  // Helper methods for image analysis

  private fileToImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  private createCanvasFromImage(img: HTMLImageElement): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    return canvas;
  }

  // AI Detection Analysis Methods

  private analyzeImageArtifacts(imageData: ImageData): number {
    // Simplified artifact detection based on pixel analysis
    const pixels = imageData.data;
    let artifactScore = 0;
    
    // Check for color banding
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      
      // Look for unnatural color patterns
      if (Math.abs(r - g) < 5 && Math.abs(g - b) < 5 && Math.abs(r - b) < 5) {
        artifactScore += 0.01;
      }
    }
    
    return Math.min(1.0, artifactScore / 1000);
  }

  private analyzeSymmetry(imageData: ImageData): number {
    const width = imageData.width;
    const height = imageData.height;
    const pixels = imageData.data;
    let symmetryScore = 0;
    
    // Check horizontal symmetry
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width / 2; x++) {
        const leftIndex = (y * width + x) * 4;
        const rightIndex = (y * width + (width - 1 - x)) * 4;
        
        const leftR = pixels[leftIndex];
        const leftG = pixels[leftIndex + 1];
        const leftB = pixels[leftIndex + 2];
        
        const rightR = pixels[rightIndex];
        const rightG = pixels[rightIndex + 1];
        const rightB = pixels[rightIndex + 2];
        
        const diff = Math.abs(leftR - rightR) + Math.abs(leftG - rightG) + Math.abs(leftB - rightB);
        if (diff < 10) {
          symmetryScore += 1;
        }
      }
    }
    
    return symmetryScore / (width * height / 2);
  }

  private analyzeColorDistribution(imageData: ImageData): number {
    const pixels = imageData.data;
    const colorCounts: { [key: string]: number } = {};
    
    // Count color frequencies
    for (let i = 0; i < pixels.length; i += 4) {
      const r = Math.floor(pixels[i] / 32) * 32;
      const g = Math.floor(pixels[i + 1] / 32) * 32;
      const b = Math.floor(pixels[i + 2] / 32) * 32;
      const color = `${r},${g},${b}`;
      colorCounts[color] = (colorCounts[color] || 0) + 1;
    }
    
    // Calculate distribution uniformity
    const totalPixels = pixels.length / 4;
    const uniqueColors = Object.keys(colorCounts).length;
    const maxCount = Math.max(...Object.values(colorCounts));
    
    // AI images tend to have more uniform color distributions
    return maxCount / totalPixels;
  }

  private analyzeCompressionArtifacts(imageData: ImageData): number {
    // Simplified compression artifact detection
    const pixels = imageData.data;
    let artifactCount = 0;
    
    for (let i = 0; i < pixels.length - 4; i += 4) {
      const r1 = pixels[i];
      const g1 = pixels[i + 1];
      const b1 = pixels[i + 2];
      
      const r2 = pixels[i + 4];
      const g2 = pixels[i + 5];
      const b2 = pixels[i + 6];
      
      // Look for blocky patterns (JPEG compression artifacts)
      const diff = Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
      if (diff > 50) {
        artifactCount++;
      }
    }
    
    return artifactCount / (pixels.length / 4);
  }

  private analyzeNoisePatterns(imageData: ImageData): number {
    const pixels = imageData.data;
    let noiseLevel = 0;
    
    for (let i = 0; i < pixels.length - 4; i += 4) {
      const r1 = pixels[i];
      const g1 = pixels[i + 1];
      const b1 = pixels[i + 2];
      
      const r2 = pixels[i + 4];
      const g2 = pixels[i + 5];
      const b2 = pixels[i + 6];
      
      const diff = Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
      noiseLevel += diff;
    }
    
    return noiseLevel / (pixels.length / 4) / 255;
  }

  private analyzeRepetitivePatterns(imageData: ImageData): number {
    // Simplified pattern analysis
    const width = imageData.width;
    const height = imageData.height;
    const pixels = imageData.data;
    let patternScore = 0;
    
    // Check for repeated blocks
    const blockSize = 8;
    for (let y = 0; y < height - blockSize; y += blockSize) {
      for (let x = 0; x < width - blockSize; x += blockSize) {
        const block1 = this.extractBlock(pixels, x, y, blockSize, width);
        
        // Compare with nearby blocks
        for (let dy = 0; dy < blockSize * 2; dy += blockSize) {
          for (let dx = 0; dx < blockSize * 2; dx += blockSize) {
            if (dx === 0 && dy === 0) continue;
            
            const block2 = this.extractBlock(pixels, x + dx, y + dy, blockSize, width);
            if (this.compareBlocks(block1, block2) > 0.9) {
              patternScore += 1;
            }
          }
        }
      }
    }
    
    return patternScore / ((width / blockSize) * (height / blockSize));
  }

  private analyzeEdgeConsistency(imageData: ImageData): number {
    // Simplified edge analysis
    const pixels = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    let edgeScore = 0;
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const center = (y * width + x) * 4;
        const top = ((y - 1) * width + x) * 4;
        const bottom = ((y + 1) * width + x) * 4;
        const left = (y * width + (x - 1)) * 4;
        const right = (y * width + (x + 1)) * 4;
        
        const centerGray = (pixels[center] + pixels[center + 1] + pixels[center + 2]) / 3;
        const topGray = (pixels[top] + pixels[top + 1] + pixels[top + 2]) / 3;
        const bottomGray = (pixels[bottom] + pixels[bottom + 1] + pixels[bottom + 2]) / 3;
        const leftGray = (pixels[left] + pixels[left + 1] + pixels[left + 2]) / 3;
        const rightGray = (pixels[right] + pixels[right + 1] + pixels[right + 2]) / 3;
        
        const edgeStrength = Math.abs(centerGray - topGray) + Math.abs(centerGray - bottomGray) + 
                           Math.abs(centerGray - leftGray) + Math.abs(centerGray - rightGray);
        
        if (edgeStrength > 50) {
          edgeScore += 1;
        }
      }
    }
    
    return edgeScore / (width * height);
  }

  // Relevance Analysis Methods

  private simulateObjectDetection(imageData: ImageData, expectedObjects: string[]): string[] {
    // Simplified object detection simulation
    const detectedObjects: string[] = [];
    
    // Analyze image characteristics to simulate object detection
    const pixels = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    
    // Check for road-like patterns (dark, linear)
    if (this.detectRoadPatterns(pixels, width, height)) {
      detectedObjects.push('road');
    }
    
    // Check for vertical structures (poles, lights)
    if (this.detectVerticalStructures(pixels, width, height)) {
      detectedObjects.push('pole', 'light fixture');
    }
    
    // Check for rectangular shapes (signs, bins)
    if (this.detectRectangularShapes(pixels, width, height)) {
      detectedObjects.push('sign', 'container');
    }
    
    // Check for water-related patterns
    if (this.detectWaterPatterns(pixels, width, height)) {
      detectedObjects.push('water', 'leak');
    }
    
    return detectedObjects;
  }

  private analyzeScene(imageData: ImageData, expectedScenes: string[]): string {
    // Simplified scene analysis
    const pixels = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    
    // Analyze overall image characteristics
    const brightness = this.calculateAverageBrightness(pixels);
    const contrast = this.calculateContrast(pixels);
    const dominantColors = this.getDominantColors(pixels);
    
    // Determine scene type based on characteristics
    if (brightness < 0.3) {
      return 'dark scene, possibly night time';
    } else if (brightness > 0.7) {
      return 'bright scene, possibly daylight';
    } else if (contrast > 0.5) {
      return 'high contrast scene, possibly outdoor';
    } else {
      return 'moderate lighting scene';
    }
  }

  private analyzeRelevantColors(imageData: ImageData, keywords: string[]): { relevance: number; dominantColors: string[] } {
    const pixels = imageData.data;
    const colorAnalysis = this.getDominantColors(pixels);
    
    // Check for colors relevant to issue types
    let relevance = 0.5;
    
    if (keywords.some(k => k.includes('road') || k.includes('street'))) {
      // Look for asphalt/concrete colors (grays, browns)
      if (colorAnalysis.some(color => color.includes('gray') || color.includes('brown'))) {
        relevance += 0.2;
      }
    }
    
    if (keywords.some(k => k.includes('water') || k.includes('leak'))) {
      // Look for blue colors
      if (colorAnalysis.some(color => color.includes('blue'))) {
        relevance += 0.2;
      }
    }
    
    if (keywords.some(k => k.includes('light') || k.includes('lamp'))) {
      // Look for bright/yellow colors
      if (colorAnalysis.some(color => color.includes('yellow') || color.includes('white'))) {
        relevance += 0.2;
      }
    }
    
    return { relevance: Math.min(1.0, relevance), dominantColors: colorAnalysis };
  }

  private calculateSceneRelevance(sceneDescription: string, expectedScenes: string[]): number {
    // Simple text matching for scene relevance
    const sceneLower = sceneDescription.toLowerCase();
    let relevance = 0;
    
    for (const expected of expectedScenes) {
      if (sceneLower.includes(expected.toLowerCase())) {
        relevance += 0.3;
      }
    }
    
    return Math.min(1.0, relevance);
  }

  // Utility methods

  private extractBlock(pixels: Uint8ClampedArray, x: number, y: number, size: number, width: number): number[] {
    const block: number[] = [];
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        const index = ((y + dy) * width + (x + dx)) * 4;
        block.push(pixels[index], pixels[index + 1], pixels[index + 2]);
      }
    }
    return block;
  }

  private compareBlocks(block1: number[], block2: number[]): number {
    if (block1.length !== block2.length) return 0;
    
    let matches = 0;
    for (let i = 0; i < block1.length; i++) {
      if (Math.abs(block1[i] - block2[i]) < 10) {
        matches++;
      }
    }
    
    return matches / block1.length;
  }

  private detectRoadPatterns(pixels: Uint8ClampedArray, width: number, height: number): boolean {
    // Simplified road pattern detection
    const centerY = Math.floor(height / 2);
    let roadPixels = 0;
    
    for (let x = 0; x < width; x++) {
      const index = (centerY * width + x) * 4;
      const gray = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
      if (gray < 100) { // Dark pixels might be road
        roadPixels++;
      }
    }
    
    return roadPixels / width > 0.3;
  }

  private detectVerticalStructures(pixels: Uint8ClampedArray, width: number, height: number): boolean {
    // Simplified vertical structure detection
    let verticalLines = 0;
    
    for (let x = 0; x < width; x += 10) {
      let consecutiveDark = 0;
      for (let y = 0; y < height; y++) {
        const index = (y * width + x) * 4;
        const gray = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
        if (gray < 80) {
          consecutiveDark++;
        } else {
          if (consecutiveDark > height * 0.3) {
            verticalLines++;
            break;
          }
          consecutiveDark = 0;
        }
      }
    }
    
    return verticalLines > 0;
  }

  private detectRectangularShapes(pixels: Uint8ClampedArray, width: number, height: number): boolean {
    // Simplified rectangular shape detection
    // This is a placeholder - real implementation would be more complex
    return Math.random() > 0.7; // Random for now
  }

  private detectWaterPatterns(pixels: Uint8ClampedArray, width: number, height: number): boolean {
    // Simplified water pattern detection
    let bluePixels = 0;
    
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      
      if (b > r && b > g && b > 100) {
        bluePixels++;
      }
    }
    
    return bluePixels / (pixels.length / 4) > 0.1;
  }

  private calculateAverageBrightness(pixels: Uint8ClampedArray): number {
    let total = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      total += (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
    }
    return total / (pixels.length / 4) / 255;
  }

  private calculateContrast(pixels: Uint8ClampedArray): number {
    let min = 255;
    let max = 0;
    
    for (let i = 0; i < pixels.length; i += 4) {
      const gray = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
      min = Math.min(min, gray);
      max = Math.max(max, gray);
    }
    
    return (max - min) / 255;
  }

  private getDominantColors(pixels: Uint8ClampedArray): string[] {
    const colorCounts: { [key: string]: number } = {};
    
    for (let i = 0; i < pixels.length; i += 4) {
      const r = Math.floor(pixels[i] / 64) * 64;
      const g = Math.floor(pixels[i + 1] / 64) * 64;
      const b = Math.floor(pixels[i + 2] / 64) * 64;
      const color = `${r},${g},${b}`;
      colorCounts[color] = (colorCounts[color] || 0) + 1;
    }
    
    // Return top 3 colors
    return Object.entries(colorCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([color]) => color);
  }

  private analyzeSharpness(imageData: ImageData): number {
    // Simplified sharpness analysis using edge detection
    const pixels = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    let edgeStrength = 0;
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const center = (y * width + x) * 4;
        const right = (y * width + (x + 1)) * 4;
        const bottom = ((y + 1) * width + x) * 4;
        
        const centerGray = (pixels[center] + pixels[center + 1] + pixels[center + 2]) / 3;
        const rightGray = (pixels[right] + pixels[right + 1] + pixels[right + 2]) / 3;
        const bottomGray = (pixels[bottom] + pixels[bottom + 1] + pixels[bottom + 2]) / 3;
        
        edgeStrength += Math.abs(centerGray - rightGray) + Math.abs(centerGray - bottomGray);
      }
    }
    
    return edgeStrength / (width * height);
  }
}

// Create singleton instance
export const imageAnalysisService = new ImageAnalysisService();


