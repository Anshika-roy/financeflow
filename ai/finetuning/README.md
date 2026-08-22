# FinanceFlow AI Fine-Tuning Guide

This guide explains how to fine-tune an AI model to improve Intent Classification, Transaction Extraction, and Response Style for FinanceFlow, WITHOUT automatically exposing real user data.

## 1. Preparing the Dataset
The dataset generation script (`prepareDataset.ts`) constructs JSONL files using exclusively synthetic data.
- **NEVER** include real names, emails, account numbers, or raw user transaction histories in `training.jsonl`.
- The dataset trains the model to respect the structured JSON schema (intent, message, transaction, requires_confirmation).

## 2. Uploading the Dataset
To upload the dataset to OpenAI (or your chosen provider):
```bash
curl https://api.openai.com/v1/files \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -F purpose="fine-tune" \
  -F file="@training.jsonl"
```

## 3. Starting the Fine-Tuning Job
Once the file is uploaded, note its ID and start the job:
```bash
curl https://api.openai.com/v1/fine_tuning/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -d '{
    "training_file": "file-XXX",
    "model": "gpt-4o-mini-2024-07-18"
  }'
```

## 4. Registering the Model
When the job completes, note the new model ID (e.g., `ft:gpt-4o-mini-2024-07-18:financeflow:xyz`).
Add it to `ai/models.json` under a new key (e.g., `fineTunedV1`).

## 5. Evaluating and Switching
Run `npx ts-node ai/evaluation/compareModels.ts` to compare the baseline score with the new model's score.
If the fine-tuned model performs better, update `supabase/functions/ai-chat/index.ts` to use the new model ID in the API payload.

**IMPORTANT SAFETY RULE**: The fine-tuned model is NOT responsible for calculating balances or modifying transactions directly. It only proposes JSON structures that the deterministic `chatService.ts` validates before executing via Dexie.
