// Test utility for urgency classification
// This file is for development testing only

export const testCases = [
  // Critical urgency examples
  {
    text: "Gas leak emergency on Main Street. Strong smell of gas, people evacuating buildings. Immediate danger to residents.",
    expectedUrgency: 'Critical'
  },
  {
    text: "Building collapse on 5th Avenue. Several people trapped inside. Fire department on scene.",
    expectedUrgency: 'Critical'
  },
  {
    text: "Major water main burst causing flooding. Roads impassable, homes at risk.",
    expectedUrgency: 'Critical'
  },

  // High urgency examples  
  {
    text: "Large pothole on Main Street causing traffic issues and potential vehicle damage. Multiple cars have hit it.",
    expectedUrgency: 'High'
  },
  {
    text: "Traffic signal malfunction at busy intersection. Cars not stopping, creating unsafe conditions.",
    expectedUrgency: 'High'
  },
  {
    text: "Broken streetlight in park area creating safety hazard for pedestrians at night.",
    expectedUrgency: 'High'
  },
  {
    text: "Power outage affecting entire neighborhood. Street lights not working.",
    expectedUrgency: 'High'
  },

  // Medium urgency examples
  {
    text: "Trash bin overflowing at bus stop. Needs regular collection service.",
    expectedUrgency: 'Medium'
  },
  {
    text: "Park bench needs repair. One of the slats is loose but still usable.",
    expectedUrgency: 'Medium'
  },
  {
    text: "Sidewalk has some cracks that should be repaired for maintenance.",
    expectedUrgency: 'Medium'
  },

  // Low urgency examples
  {
    text: "Graffiti on wall of public building. Cosmetic issue that affects appearance.",
    expectedUrgency: 'Low'
  },
  {
    text: "Small litter accumulation in park area. Minor cleanup needed.",
    expectedUrgency: 'Low'
  },
  {
    text: "Paint peeling on fence. Aesthetic maintenance required.",
    expectedUrgency: 'Low'
  },
  {
    text: "Tree trimming needed for better landscaping in residential area.",
    expectedUrgency: 'Low'
  }
];

// Function to test classification accuracy (for development use)
export const testClassificationAccuracy = async (huggingFaceService: any) => {
  console.log('🧪 Testing urgency classification accuracy...');
  
  let correct = 0;
  const results = [];
  
  for (const testCase of testCases) {
    try {
      const result = await huggingFaceService.classifyUrgency(testCase.text);
      const isCorrect = result.urgency === testCase.expectedUrgency;
      
      if (isCorrect) correct++;
      
      results.push({
        text: testCase.text.substring(0, 50) + '...',
        expected: testCase.expectedUrgency,
        actual: result.urgency,
        confidence: result.confidence,
        correct: isCorrect
      });
      
      console.log(
        `${isCorrect ? '✅' : '❌'} Expected: ${testCase.expectedUrgency}, Got: ${result.urgency} (${Math.round(result.confidence * 100)}%)`
      );
    } catch (error) {
      console.error('Test failed:', error);
    }
  }
  
  const accuracy = (correct / testCases.length) * 100;
  console.log(`\n📊 Accuracy: ${accuracy.toFixed(1)}% (${correct}/${testCases.length})`);
  
  return { accuracy, results };
};



