# Hugging Face AI Integration Setup

This application uses the Hugging Face `facebook/bart-large-mnli` model to automatically classify the urgency level of civic issue reports.

## Setup Instructions

### 1. Get a Hugging Face API Token
1. Visit [Hugging Face](https://huggingface.co)
2. Create an account or sign in
3. Go to [Settings > Access Tokens](https://huggingface.co/settings/tokens)
4. Create a new token with "Read" permissions
5. Copy the token

### 2. Configure Environment Variables
1. Create a `.env` file in the project root
2. Add your Hugging Face API key:
```
VITE_HUGGINGFACE_API_KEY=hf_your_token_here
```

### 3. Optional: Supabase Configuration
For cloud storage and database features, also add:
```
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Restart Development Server
After adding environment variables, restart your development server:
```bash
npm run dev
```

## How It Works

1. **User submits a report** - No longer needs to select urgency level
2. **Location enrichment** - If coordinates are provided, reverse geocoding adds location context
3. **AI classification** - The report text is sent to BART-MNLI model with contextual prompts
4. **Hybrid classification** - Combines AI prediction with keyword-based rules for accuracy
5. **Priority assignment** - AI determines: Low, Medium, High, or Critical priority
6. **Admin display** - Priority is shown with color coding and 🤖 indicator

## Classification Logic

The system uses a **hybrid approach** for better accuracy:

### AI Model Classification
- Uses `facebook/bart-large-mnli` with detailed contextual prompts
- Provides clear urgency level criteria to the model
- Analyzes the full context including location and issue type

### Keyword Enhancement
- **Critical**: emergency, danger, life threatening, gas leak, fire, flood, collapse
- **High**: broken, unsafe, hazard, blocking, traffic jam, power outage, pothole  
- **Medium**: general maintenance, moderate issues, standard repairs
- **Low**: cosmetic, minor, aesthetic, graffiti, litter, landscaping

### Fallback System
- If AI API fails, uses keyword-based classification
- Ensures the system always provides a priority level
- Maintains service reliability even without internet connectivity

## Features

- **Automatic urgency detection** using state-of-the-art NLP model
- **Location-aware classification** with reverse geocoding
- **Fallback handling** if API is unavailable
- **Visual indicators** in admin portal with color coding:
  - 🟢 Low (Green)
  - 🟡 Medium (Yellow) 
  - 🟠 High (Orange)
  - 🔴 Critical (Red)

## API Usage

The application uses the Hugging Face Inference API with the following model:
- **Model**: `facebook/bart-large-mnli`
- **Task**: Zero-shot classification
- **Labels**: ["Low urgency", "Medium urgency", "High urgency", "Critical urgency"]

## Troubleshooting

- **"AI Unavailable" message**: Check that `VITE_HUGGINGFACE_API_KEY` is set correctly
- **Classification fails**: The app falls back to "Medium" priority
- **Slow classification**: First API call may take longer as the model loads
