# Configuration Update Notice

## ⚠️ IMPORTANT: API Change

This project has been updated to use **Perplexity AI** instead of Google Gemini.

### What Changed:

1. **API Provider**: Gemini → Perplexity
2. **Environment Variables**: 
   - Old: `GEMINI_API_KEY`, `DEFAULT_GEMMA_MODEL`
   - New: `PERPLEXITY_API_KEY`, `PERPLEXITY_MODEL`

3. **Dependencies**:
   - Removed: `google-genai`
   - Using: `requests` (already included)

### Action Required:

**Update your `.env` file:**

```env
PERPLEXITY_API_KEY=your_perplexity_api_key_here
PERPLEXITY_MODEL=sonar
FLASK_ENV=development
FLASK_PORT=5000
```

**Get Perplexity API Key:**
Visit https://www.perplexity.ai/ to sign up and get your API key.

### No Other Changes Needed

The application functionality remains the same. All features work identically with Perplexity API.

---

Last Updated: November 9, 2025
