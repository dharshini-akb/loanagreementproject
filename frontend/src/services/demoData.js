/**
 * UI Demonstration Data ONLY
 * -------------------------------------
 * IMPORTANT: All statistics, documents, clauses, and chat messages in this file
 * are fictional sample examples created strictly for optional demo mode
 * previews. Real Gemini AI analysis is loaded separately from the backend API.
 */

export const DEMO_SUMMARY_STATS = {
  totalDocuments: 4,
  totalClauses: 38,
  highRisk: 7,
  mediumRisk: 14,
  lowRisk: 17,
};

export const DEMO_RISK_DISTRIBUTION = [
  { name: 'Low Risk', value: 17, color: '#10b981', description: 'Standard & borrower-friendly' },
  { name: 'Medium Risk', value: 14, color: '#f59e0b', description: 'Needs careful attention' },
  { name: 'High Risk', value: 7, color: '#ef4444', description: 'Potentially unfavorable terms' },
];

export const DEMO_DOCUMENTS = [
  {
    id: 'demo-doc-1',
    name: 'Example_Home_Loan_Agreement.pdf',
    type: 'Home Loan',
    uploadedAt: 'Example Entry • 24 pages',
    status: 'Demo Preview',
    overallRisk: 'Medium',
    clausesCount: 12,
    highRisk: 3,
    mediumRisk: 5,
    lowRisk: 4,
    size: '2.4 MB',
  },
  {
    id: 'demo-doc-2',
    name: 'Example_Personal_Loan_Terms.pdf',
    type: 'Personal Loan',
    uploadedAt: 'Example Entry • 14 pages',
    status: 'Demo Preview',
    overallRisk: 'High',
    clausesCount: 10,
    highRisk: 3,
    mediumRisk: 4,
    lowRisk: 3,
    size: '1.1 MB',
  },
  {
    id: 'demo-doc-3',
    name: 'Example_Education_Loan_Contract.pdf',
    type: 'Education Loan',
    uploadedAt: 'Example Entry • 18 pages',
    status: 'Demo Preview',
    overallRisk: 'Low',
    clausesCount: 9,
    highRisk: 0,
    mediumRisk: 3,
    lowRisk: 6,
    size: '1.8 MB',
  },
  {
    id: 'demo-doc-4',
    name: 'Example_Auto_Finance_Schedule.pdf',
    type: 'Auto Loan',
    uploadedAt: 'Example Entry • 9 pages',
    status: 'Demo Preview',
    overallRisk: 'Medium',
    clausesCount: 7,
    highRisk: 1,
    mediumRisk: 2,
    lowRisk: 4,
    size: '940 KB',
  },
];

export const DEMO_RISK_CLAUSES = [
  {
    id: 'clause-1',
    title: 'Unilateral Interest Rate Revision',
    category: 'Interest & Charges',
    riskLevel: 'High',
    pageNumber: 7,
    documentName: 'Example_Home_Loan_Agreement.pdf',
    originalText:
      'The Lender reserves the sole and absolute right to revise, modify, or increase the applicable rate of interest at any time during the tenure of the Facility, including by altering the spread over the external benchmark rate, upon issuing electronic notice within five (5) business days.',
    simpleExplanation:
      'The lender can raise your interest rate on their own with only 5 business days of email notice. Because they can also adjust the spread (their markup), your monthly payment could go up unexpectedly even if market rates stay flat.',
    whatToCheck:
      'Ask whether the spread is fixed for the entire loan tenure and whether you have the option to exit or refinance without a fee if the rate changes.',
  },
  {
    id: 'clause-2',
    title: 'Prepayment & Foreclosure Penalty',
    category: 'Repayment Terms',
    riskLevel: 'High',
    pageNumber: 12,
    documentName: 'Example_Personal_Loan_Terms.pdf',
    originalText:
      'Any voluntary prepayment or full foreclosure of the outstanding principal prior to the completion of 36 monthly instalments shall attract a prepayment charge equal to 4.5% of the prepaid amount plus applicable taxes, irrespective of the source of funds.',
    simpleExplanation:
      'If you try to pay off your loan early within the first 3 years—even using your own savings—you will be charged an extra 4.5% penalty on whatever amount you pay early, plus tax.',
    whatToCheck:
      'Confirm if partial prepayments up to a yearly percentage (e.g., 20%) are allowed for free, and check whether local regulations waive penalties on floating-rate loans.',
  },
  {
    id: 'clause-3',
    title: 'Cross-Default Acceleration Clause',
    category: 'Default & Penalties',
    riskLevel: 'High',
    pageNumber: 16,
    documentName: 'Example_Home_Loan_Agreement.pdf',
    originalText:
      'An Event of Default shall be deemed to have occurred if the Borrower fails to discharge any payment obligation under any other credit card, overdraft, or loan facility availed from the Lender or any affiliate institution, upon which the entire outstanding balance hereunder becomes immediately due and payable.',
    simpleExplanation:
      'Even if you pay this loan perfectly on time, missing a payment on another loan or credit card with the same bank (or its partner companies) lets the lender demand the full remaining balance of THIS loan immediately.',
    whatToCheck:
      'See if the lender can narrow this clause to cover only material defaults on this specific agreement, with a reasonable cure window.',
  },
  {
    id: 'clause-4',
    title: 'Compounding Late Payment Fee',
    category: 'Default & Penalties',
    riskLevel: 'Medium',
    pageNumber: 9,
    documentName: 'Example_Personal_Loan_Terms.pdf',
    originalText:
      'In the event any instalment remains unpaid past its due date, penal interest at the rate of 2.0% per month shall accrue on the overdue amount from the due date until realization, compounded monthly, in addition to a flat bounce fee of INR 750 per failed debit attempt.',
    simpleExplanation:
      'Missing a monthly payment adds a steep 2% per month fee (24% per year!) on top of the unpaid amount, and it compounds monthly. You also get hit with a flat fee every time an auto-debit fails.',
    whatToCheck:
      'Check if there is a grace period (like 3–7 days) before late charges begin and ensure you know the maximum monthly penalty cap.',
  },
  {
    id: 'clause-5',
    title: 'Mandatory Bundled Insurance',
    category: 'Additional Costs',
    riskLevel: 'Medium',
    pageNumber: 14,
    documentName: 'Example_Home_Loan_Agreement.pdf',
    originalText:
      'As a condition precedent to disbursement, the Borrower agrees to procure and maintain a loan protection insurance policy arranged exclusively through the Lender’s nominated insurer, with the premium financed as an addition to the principal loan amount.',
    simpleExplanation:
      'You must buy loan insurance specifically from the lender’s partner insurer before getting the loan. Because the insurance cost is added to your loan principal, you will also pay interest on that insurance cost over the years.',
    whatToCheck:
      'Verify whether buying an independent term policy from an insurer of your choice is permitted, and compare the total interest cost of financing the premium.',
  },
  {
    id: 'clause-6',
    title: 'Unilateral Terms Modification',
    category: 'General Conditions',
    riskLevel: 'Medium',
    pageNumber: 19,
    documentName: 'Example_Auto_Finance_Schedule.pdf',
    originalText:
      'The Lender may amend the General Terms and Conditions and Schedule of Charges by publishing updated terms on its official website. Continued servicing of the loan facility shall be construed as the Borrower’s deemed acceptance of such amendments.',
    simpleExplanation:
      'The lender can update rules and miscellaneous service fees just by posting them on their website. If you keep paying your loan normally, it automatically counts as agreeing to those new rules.',
    whatToCheck:
      'Look for a requirement that important fee or rule changes must be sent directly to your email or phone at least 30 days in advance.',
  },
  {
    id: 'clause-7',
    title: 'Floating Grace Period for Auto-Debit',
    category: 'Repayment Terms',
    riskLevel: 'Low',
    pageNumber: 5,
    documentName: 'Example_Education_Loan_Contract.pdf',
    originalText:
      'Where the scheduled monthly instalment due date falls on a public holiday or bank non-working day, the automated clearing instruction shall be presented on the next succeeding business day without attracting any late payment fee or adverse credit reporting.',
    simpleExplanation:
      'If your payment date lands on a Sunday or bank holiday, the bank automatically collects it on the next working day with zero penalties and no negative mark on your credit score.',
    whatToCheck:
      'No red flags here. Just keep the required balance ready in your account before the next working day.',
  },
  {
    id: 'clause-8',
    title: 'Transparent Annual Percentage Rate Disclosure',
    category: 'Interest & Charges',
    riskLevel: 'Low',
    pageNumber: 3,
    documentName: 'Example_Home_Loan_Agreement.pdf',
    originalText:
      'The Key Fact Statement attached as Schedule A sets forth the Annual Percentage Rate (APR), inclusive of the processing fee, documentation fee, and base interest rate, enabling the Borrower to evaluate the all-in cost of credit prior to execution.',
    simpleExplanation:
      'The agreement clearly includes a summary sheet showing the true yearly cost of your loan (APR), combining the interest rate and upfront fees so there are fewer hidden surprises.',
    whatToCheck:
      'Double-check that every fee mentioned elsewhere in the contract also appears inside the Key Fact Statement.',
  },
  {
    id: 'clause-9',
    title: 'Right to Written Notice Before Recovery',
    category: 'Borrower Protections',
    riskLevel: 'Low',
    pageNumber: 21,
    documentName: 'Example_Education_Loan_Contract.pdf',
    originalText:
      'Prior to initiating any formal recovery or enforcement proceeding following a default, the Lender shall issue a clear written recall notice providing the Borrower thirty (30) calendar days to remedy the overdue amount.',
    simpleExplanation:
      'If you fall behind, the lender must send you a formal written notice and give you a full 30 days to catch up before taking legal recovery action.',
    whatToCheck:
      'Make sure your current mailing address and email are kept up to date so you never miss an official notice.',
  },
];

export const SUGGESTED_CHAT_QUESTIONS = [
  'What are the biggest risks in my example agreement?',
  'Explain the prepayment penalty in simple English',
  'Can the lender change my interest rate anytime?',
  'What happens if I miss one monthly EMI?',
  'Is loan insurance mandatory according to the document?',
];

export const DEMO_CHAT_HISTORY = [
  {
    id: 'msg-1',
    role: 'assistant',
    timestamp: 'Demo Preview',
    content:
      'Hello! I am the Loan Agreement Risk Reader assistant preview. This chat interface runs in sample preview mode — live clause-grounded document Q&A is planned for a future update.',
    citedClause: null,
  },
  {
    id: 'msg-2',
    role: 'user',
    timestamp: 'Example Question',
    content: 'Is there any penalty if I repay my loan early?',
    citedClause: null,
  },
  {
    id: 'msg-3',
    role: 'assistant',
    timestamp: 'Demo Preview Response',
    content:
      'Based on the example placeholder agreement (Example_Personal_Loan_Terms.pdf, Page 12), yes—there is a 4.5% prepayment and foreclosure penalty plus taxes if you repay early within the first 36 monthly instalments. This is flagged as a High Risk clause because it penalizes paying off debt with your own savings.',
    citedClause: 'Clause 2 • Page 12 • High Risk',
  },
];

export const DEMO_RECENT_CONVERSATIONS = [
  {
    id: 'conv-1',
    title: 'Example Home Loan Review',
    subtitle: 'Demo preview • 3 messages',
    active: true,
  },
  {
    id: 'conv-2',
    title: 'Personal Loan Penalty Check',
    subtitle: 'Demo preview • Empty template',
    active: false,
  },
  {
    id: 'conv-3',
    title: 'Education Loan Grace Period',
    subtitle: 'Demo preview • Empty template',
    active: false,
  },
];
