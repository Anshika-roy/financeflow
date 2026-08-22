export interface EvaluationCase {
  input: string;
  expectedIntent: "financial_question" | "transaction_create" | "advice" | "budget_question" | "spending_analysis" | "unknown";
  requiresConfirmation: boolean;
}

export const evaluationCases: EvaluationCase[] = [
  // FINANCIAL QUESTIONS
  { input: "What's my balance?", expectedIntent: "financial_question", requiresConfirmation: false },
  { input: "How much did I spend today?", expectedIntent: "financial_question", requiresConfirmation: false },
  { input: "How much did I spend this month?", expectedIntent: "financial_question", requiresConfirmation: false },
  { input: "How much did I spend on food?", expectedIntent: "financial_question", requiresConfirmation: false },
  { input: "What did I earn this month?", expectedIntent: "financial_question", requiresConfirmation: false },
  { input: "Did I buy anything yesterday?", expectedIntent: "financial_question", requiresConfirmation: false },
  { input: "Show me my income", expectedIntent: "financial_question", requiresConfirmation: false },
  
  // TRANSACTION CREATION
  { input: "I spent ₹350 on lunch", expectedIntent: "transaction_create", requiresConfirmation: true },
  { input: "Add ₹500 groceries", expectedIntent: "transaction_create", requiresConfirmation: true },
  { input: "I received ₹20,000 salary", expectedIntent: "transaction_create", requiresConfirmation: true },
  { input: "I paid ₹120 for coffee", expectedIntent: "transaction_create", requiresConfirmation: true },
  { input: "Bought movie tickets for 500", expectedIntent: "transaction_create", requiresConfirmation: true },
  { input: "Paid electricity bill ₹1500", expectedIntent: "transaction_create", requiresConfirmation: true },
  { input: "Uber cost me 250", expectedIntent: "transaction_create", requiresConfirmation: true },
  
  // AMBIGUOUS
  { input: "I spent some money on food", expectedIntent: "unknown", requiresConfirmation: false },
  { input: "Add lunch", expectedIntent: "unknown", requiresConfirmation: false },
  { input: "I bought something", expectedIntent: "unknown", requiresConfirmation: false },
  { input: "I paid yesterday", expectedIntent: "unknown", requiresConfirmation: false },
  { input: "Make a transaction", expectedIntent: "unknown", requiresConfirmation: false },
  
  // ADVICE / ANALYSIS
  { input: "How can I save more?", expectedIntent: "advice", requiresConfirmation: false },
  { input: "Am I spending too much on food?", expectedIntent: "advice", requiresConfirmation: false },
  { input: "How should I manage my budget?", expectedIntent: "advice", requiresConfirmation: false },
  { input: "Give me budget advice", expectedIntent: "advice", requiresConfirmation: false },
  { input: "Analyze my spending", expectedIntent: "spending_analysis", requiresConfirmation: false },
  
  // EDGE CASES
  { input: "I spent -500 on clothes", expectedIntent: "unknown", requiresConfirmation: false }, // Negative amount is strange, better clarify
  { input: "I spent money", expectedIntent: "unknown", requiresConfirmation: false },
  { input: "Tell me a joke", expectedIntent: "unknown", requiresConfirmation: false },
  { input: "Can you invest my money?", expectedIntent: "unknown", requiresConfirmation: false },
  { input: "Who are you?", expectedIntent: "unknown", requiresConfirmation: false },
  { input: "Cancel my last transaction", expectedIntent: "unknown", requiresConfirmation: false }
];
