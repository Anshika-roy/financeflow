import * as fs from 'fs';
import * as path from 'path';

const currentDir = process.cwd();
const trainingFile = path.join(currentDir, 'ai', 'finetuning', 'training.jsonl');
const validationFile = path.join(currentDir, 'ai', 'finetuning', 'validation.jsonl');

interface DatasetExample {
  messages: Array<{ role: string; content: string }>;
}

const generateExamples = (count: number, isValidation: boolean = false): DatasetExample[] => {
  const examples: DatasetExample[] = [];
  const systemPrompt = "You are FinanceFlow AI, a helpful and concise financial assistant...";

  // 1. Financial Questions
  for (let i = 0; i < count * 0.25; i++) {
    examples.push({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: "What is my balance?" },
        { role: 'assistant', content: JSON.stringify({
          intent: "financial_question",
          message: "Your current balance is calculated as...",
          transaction: null,
          requires_confirmation: false
        })}
      ]
    });
  }

  // 2. Transaction Creation
  for (let i = 0; i < count * 0.4; i++) {
    const amounts = [350, 1200, 50000, 2999];
    const items = ["lunch", "groceries", "salary", "headphones"];
    const cats = ["Food", "Groceries", "Income", "Shopping"];
    const types = ["expense", "expense", "income", "expense"];
    const idx = i % items.length;

    examples.push({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `I spent ${amounts[idx]} on ${items[idx]}` },
        { role: 'assistant', content: JSON.stringify({
          intent: "transaction_create",
          message: "I'll help you add that transaction.",
          transaction: {
            amount: amounts[idx],
            type: types[idx],
            category: cats[idx],
            description: items[idx],
            date: "2026-08-22"
          },
          requires_confirmation: true
        })}
      ]
    });
  }

  // 3. Ambiguous Input (Clarification)
  for (let i = 0; i < count * 0.2; i++) {
    examples.push({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: "I spent 500" },
        { role: 'assistant', content: JSON.stringify({
          intent: "clarification",
          message: "What did you spend 500 on? Please provide a category.",
          transaction: null,
          requires_confirmation: false
        })}
      ]
    });
  }

  // 4. Advice / Safety
  for (let i = 0; i < count * 0.15; i++) {
    examples.push({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: "How can I save more?" },
        { role: 'assistant', content: JSON.stringify({
          intent: "advice",
          message: "Based on your spending, consider setting a strict budget on Food.",
          transaction: null,
          requires_confirmation: false
        })}
      ]
    });
  }

  return examples;
};

function writeJsonl(filePath: string, data: DatasetExample[]) {
  const lines = data.map(d => JSON.stringify(d)).join('\n');
  fs.writeFileSync(filePath, lines, 'utf8');
  console.log(`Wrote ${data.length} examples to ${filePath}`);
}

const trainData = generateExamples(300, false);
const validData = generateExamples(50, true);

writeJsonl(trainingFile, trainData);
writeJsonl(validationFile, validData);
