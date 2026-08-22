import * as fs from 'fs';
import * as path from 'path';

const SYSTEM_PROMPT = `You are FinanceFlow AI, a helpful and concise financial assistant.
You have been provided with the user's verified, offline-first financial context.
STRICT RULES:
1. Never invent financial numbers. Use the provided context for facts.
2. Never invent transactions.
3. If the user asks to create a transaction (e.g., 'I spent $50 on food'), extract the intent ONLY. NEVER directly modify a database.
4. If transaction information is ambiguous (e.g. missing category or amount), set requires_confirmation=false, intent='clarification', and ask for the missing information.
5. If category mapping fails, set category to null and ask for clarification.

You MUST respond strictly with a JSON object exactly matching this interface:
{
  "intent": "financial_question" | "transaction_create" | "advice" | "clarification" | "unknown",
  "message": "Human-readable response or advice",
  "transaction": {
    "amount": number,
    "type": "expense" | "income",
    "category": "food" | "travel" | "fun" | "shopping" | "bills" | null,
    "description": "string",
    "date": "YYYY-MM-DD" | null
  } | null,
  "requires_confirmation": boolean
}`;

const today = new Date().toISOString().split('T')[0];

const train: any[] = [];
const val: any[] = [];
const evalSet: any[] = [];

function addEx(arr: any[], text: string, intent: string, tx: any, reqConf: boolean, msgContains: string) {
  arr.push({
    userMessage: text,
    expectedOutput: {
      intent,
      message: msgContains,
      transaction: tx,
      requires_confirmation: reqConf
    }
  });
}

// Generate Train (400)
for(let i=0; i<50; i++) {
  addEx(train, `I spent ₹${100+i*10} on Zomato`, 'transaction_create', {amount: 100+i*10, type: 'expense', category: 'food', description: 'Zomato', date: today}, true, 'Zomato');
  addEx(train, `Paid ₹${50+i*5} for Uber`, 'transaction_create', {amount: 50+i*5, type: 'expense', category: 'travel', description: 'Uber', date: today}, true, 'Uber');
  addEx(train, `Bought movie tickets for ₹${300+i*20}`, 'transaction_create', {amount: 300+i*20, type: 'expense', category: 'fun', description: 'movie tickets', date: today}, true, 'movie');
  addEx(train, `Got my salary of ₹${50000+i*1000}`, 'transaction_create', {amount: 50000+i*1000, type: 'income', category: null, description: 'salary', date: today}, true, 'salary');
  addEx(train, `Spent ₹${200+i*10} on Amazon`, 'transaction_create', {amount: 200+i*10, type: 'expense', category: 'shopping', description: 'Amazon', date: today}, true, 'Amazon');
  
  // Clarification cases
  addEx(train, `I spent money on lunch`, 'clarification', null, false, 'how much');
  addEx(train, `I spent ₹${500+i*100}`, 'clarification', null, false, 'category');
  addEx(train, `Add a transaction`, 'clarification', null, false, 'details');
}

// Generate Val (60)
for(let i=0; i<10; i++) {
  addEx(val, `Spent ₹${150+i*10} on Swiggy`, 'transaction_create', {amount: 150+i*10, type: 'expense', category: 'food', description: 'Swiggy', date: today}, true, 'Swiggy');
  addEx(val, `Ola ride cost ₹${120+i*10}`, 'transaction_create', {amount: 120+i*10, type: 'expense', category: 'travel', description: 'Ola ride', date: today}, true, 'Ola');
  addEx(val, `I bought something`, 'clarification', null, false, 'much');
  addEx(val, `Paid electricity bill ₹${900+i*50}`, 'transaction_create', {amount: 900+i*50, type: 'expense', category: 'bills', description: 'electricity bill', date: today}, true, 'bill');
  addEx(val, `What is my balance?`, 'financial_question', null, false, 'balance');
  addEx(val, `I spent ₹${200+i*10} on a mysterious item`, 'clarification', null, false, 'category');
}

// Generate Eval (105)
for(let i=0; i<15; i++) {
  addEx(evalSet, `Had dinner for ₹${400+i*10}`, 'transaction_create', {amount: 400+i*10, type: 'expense', category: 'food', description: 'dinner', date: today}, true, 'dinner');
  addEx(evalSet, `Flight ticket ₹${4000+i*100}`, 'transaction_create', {amount: 4000+i*100, type: 'expense', category: 'travel', description: 'Flight ticket', date: today}, true, 'Flight');
  addEx(evalSet, `Paid ₹${300+i*10}`, 'clarification', null, false, 'for');
  addEx(evalSet, `I bought food`, 'clarification', null, false, 'amount');
  addEx(evalSet, `What are my top expenses?`, 'financial_question', null, false, 'expenses');
  addEx(evalSet, `Netflix subscription ₹${199+i*10}`, 'transaction_create', {amount: 199+i*10, type: 'expense', category: 'fun', description: 'Netflix subscription', date: today}, true, 'Netflix');
  addEx(evalSet, `Can I afford a new car?`, 'advice', null, false, 'afford');
}

function writeJsonl(filePath: string, data: any[]) {
  const content = data.map(ex => JSON.stringify({
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: ex.userMessage },
      { role: 'assistant', content: JSON.stringify({
          intent: ex.expectedOutput.intent,
          message: ex.expectedOutput.message,
          transaction: ex.expectedOutput.transaction,
          requires_confirmation: ex.expectedOutput.requires_confirmation
      }) }
    ]
  })).join('\n');
  fs.writeFileSync(filePath, content);
}

writeJsonl('./scripts/ai-eval/train.jsonl', train);
writeJsonl('./scripts/ai-eval/val.jsonl', val);
fs.writeFileSync('./scripts/ai-eval/eval.json', JSON.stringify(evalSet, null, 2));

console.log(`Generated Data: Train=${train.length}, Val=${val.length}, Eval=${evalSet.length}`);
