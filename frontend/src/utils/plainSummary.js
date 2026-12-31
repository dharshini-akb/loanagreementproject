/**
 * Pure helper utilities that build a plain-English "Your Loan Agreement, Simplified"
 * overview strictly from actual backend Gemini analysis data (or clearly labelled
 * demo data when the user switches to Demo Example mode).
 *
 * IMPORTANT: Never invents loan amounts, EMIs, interest rates, or risk scores.
 */

export const NOT_SPECIFIED_LABEL = 'Not specified in the agreement';

export function isValueMissing(value) {
  if (!value) return true;
  const cleaned = String(value).trim().toLowerCase().replace(/\.$/, '');
  return (
    cleaned === '' ||
    cleaned.startsWith('not specified') ||
    cleaned === 'n/a' ||
    cleaned === 'none' ||
    cleaned === 'null' ||
    cleaned === 'unknown'
  );
}

export function formatDetailValue(value) {
  return isValueMissing(value) ? NOT_SPECIFIED_LABEL : String(value).trim();
}

export function shortenText(text, maxLen = 190) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLen) return cleaned;

  const slice = cleaned.slice(0, maxLen);
  const sentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (sentenceEnd >= Math.floor(maxLen * 0.55)) {
    return slice.slice(0, sentenceEnd + 1).trim();
  }

  const wordEnd = slice.lastIndexOf(' ');
  return `${(wordEnd > 40 ? slice.slice(0, wordEnd) : slice).trim()}...`;
}

export function inferLoanAgreementType(filename = '', summary = '') {
  const haystack = `${filename} ${summary}`.toLowerCase().replace(/[_-]+/g, ' ');
  const patterns = [
    { regex: /\bhome loan\b|\bhousing loan\b|\bmortgage\b/, label: 'Home / Housing Loan Agreement' },
    { regex: /\bbusiness loan\b|\bworking capital\b|\bmsme\b/, label: 'Business Loan Agreement' },
    { regex: /\bterm loan\b/, label: 'Term Loan Agreement' },
    { regex: /\bpersonal loan\b/, label: 'Personal Loan Agreement' },
    { regex: /\beducation loan\b|\bstudent loan\b/, label: 'Education Loan Agreement' },
    { regex: /\bauto loan\b|\bcar loan\b|\bvehicle loan\b/, label: 'Auto / Vehicle Loan Agreement' },
    { regex: /\bgold loan\b/, label: 'Gold Loan Agreement' },
  ];
  const matched = patterns.find((p) => p.regex.test(haystack));
  return matched ? matched.label : 'Loan Agreement';
}

function getDetailField(loanDetails, key) {
  const item = loanDetails?.[key];
  const value = formatDetailValue(item?.value);
  return {
    value,
    isMissing: value === NOT_SPECIFIED_LABEL,
    pageNumber: item?.page_number ?? null,
    evidenceQuote: item?.evidence_quote ?? null,
  };
}

function pickTopFindings(clauses, limit = 5) {
  if (!Array.isArray(clauses) || clauses.length === 0) return [];

  const riskRank = { High: 0, Medium: 1, Low: 2 };
  const sorted = [...clauses].sort((a, b) => {
    const rDiff = (riskRank[a.riskLevel] ?? 3) - (riskRank[b.riskLevel] ?? 3);
    if (rDiff !== 0) return rDiff;
    return (a.pageNumber || 999) - (b.pageNumber || 999);
  });

  const picked = [];
  const usedIds = new Set();
  const usedCategories = new Set();

  // Pass 1: maximize category variety across highest-priority clauses
  for (const clause of sorted) {
    if (picked.length >= limit) break;
    const catKey = String(clause.category || '').toLowerCase().trim();
    if (!usedCategories.has(catKey)) {
      picked.push(clause);
      usedIds.add(clause.id);
      usedCategories.add(catKey);
    }
  }

  // Pass 2: fill remaining slots up to limit with next highest-priority clauses
  for (const clause of sorted) {
    if (picked.length >= limit) break;
    if (!usedIds.has(clause.id)) {
      picked.push(clause);
      usedIds.add(clause.id);
    }
  }

  return picked;
}

function normalizeKey(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function buildMissingHighlights(loanDetails, backendMissing = [], mode = 'real') {
  const items = [];
  const seen = new Set();

  const addItem = (item, status, whyItMatters = '', suggestedQuestion = '') => {
    const cleanLabel = String(item || '').trim();
    if (!cleanLabel) return;
    const key = normalizeKey(cleanLabel);
    if (!key || seen.has(key)) return;
    seen.add(key);
    items.push({
      item: cleanLabel,
      status: status && !isValueMissing(status) ? status : NOT_SPECIFIED_LABEL,
      whyItMatters,
      suggestedQuestion,
    });
  };

  if (Array.isArray(backendMissing)) {
    for (const m of backendMissing) {
      addItem(m.item, m.status, m.why_it_matters, m.suggested_question);
    }
  }

  // Only double-check core loan details in real mode (demo mode has no loan_details object)
  if (mode === 'real' && loanDetails) {
    const coreChecks = [
      ['lender_name', 'Lender / Bank Name'],
      ['loan_amount', 'Loan Amount'],
      ['interest_rate', 'Interest Rate'],
      ['emi_details', 'EMI Details'],
      ['processing_fees', 'Processing Fees'],
      ['foreclosure_and_prepayment_conditions', 'Foreclosure & Prepayment Conditions'],
    ];
    const existingJoined = Array.from(seen).join(' ');
    for (const [key, label] of coreChecks) {
      const detail = getDetailField(loanDetails, key);
      const firstWord = normalizeKey(label).split(' ')[0];
      if (detail.isMissing && !existingJoined.includes(firstWord)) {
        addItem(
          label,
          NOT_SPECIFIED_LABEL,
          `${label} is marked as "${NOT_SPECIFIED_LABEL}" in the extracted agreement text.`,
          `Can you confirm the exact ${label.toLowerCase()} in writing before I sign?`
        );
      }
    }
  }

  return items;
}

function buildQuestionsToAsk(missingHighlights, topFindings, allClauses) {
  const questions = [];
  const seen = new Set();

  const addQuestion = (text, sourceLabel, pageNumber = null) => {
    const q = String(text || '').trim();
    if (!q) return;
    const key = normalizeKey(q);
    if (!key || seen.has(key)) return;
    seen.add(key);
    questions.push({ question: q, sourceLabel, pageNumber });
  };

  // Prioritize questions for missing details first
  for (const m of missingHighlights) {
    addQuestion(m.suggestedQuestion, m.item, null);
  }

  // Then questions from the most important flagged clauses
  for (const c of topFindings) {
    addQuestion(c.suggestedQuestion, c.category, c.pageNumber);
  }

  // Fill from any remaining clauses so borrowers can expand to see more
  for (const c of allClauses || []) {
    addQuestion(c.suggestedQuestion, c.category, c.pageNumber);
  }

  return questions;
}

export function buildSimplifiedSummary({ analysis, clauses, counts, mode }) {
  const isDemo = mode === 'demo';
  const loanDetails = !isDemo ? analysis?.loan_details : null;

  const agreementType = isDemo
    ? 'Sample Loan Agreement Preview'
    : inferLoanAgreementType(analysis?.filename || '', analysis?.overall_risk_summary || '');

  const lender = isDemo
    ? { value: 'Example Bank (Demo Sample)', isMissing: false, pageNumber: null }
    : getDetailField(loanDetails, 'lender_name');
  const loanAmount = isDemo
    ? { value: NOT_SPECIFIED_LABEL, isMissing: true, pageNumber: null }
    : getDetailField(loanDetails, 'loan_amount');
  const interestRate = isDemo
    ? { value: NOT_SPECIFIED_LABEL, isMissing: true, pageNumber: null }
    : getDetailField(loanDetails, 'interest_rate');
  const emiDetails = isDemo
    ? { value: NOT_SPECIFIED_LABEL, isMissing: true, pageNumber: null }
    : getDetailField(loanDetails, 'emi_details');
  const repayment = isDemo
    ? { value: '', isMissing: true, pageNumber: null }
    : getDetailField(loanDetails, 'repayment_conditions');
  const obligations = isDemo
    ? { value: '', isMissing: true, pageNumber: null }
    : getDetailField(loanDetails, 'bank_rights_and_borrower_obligations');

  const topFindings = pickTopFindings(clauses, 5);
  const missingHighlights = buildMissingHighlights(
    loanDetails,
    !isDemo ? analysis?.missing_or_unclear : [],
    mode
  );
  const questions = buildQuestionsToAsk(missingHighlights, topFindings, clauses);

  const generalRequirement = isDemo
    ? 'This preview shows fictional example clauses only. Switch to Uploaded Document (Gemini AI) to inspect your actual agreement terms.'
    : !repayment.isMissing
    ? shortenText(repayment.value, 185)
    : !obligations.isMissing
    ? shortenText(obligations.value, 185)
    : 'Repayment terms and borrower duties are listed in the detailed sections below. Verify exact schedules with your lender.';

  const topCategories = Array.from(new Set(topFindings.map((c) => c.category))).slice(0, 3);
  let mostImportantRiskSummary = 'No risky clauses were flagged in the analysed text.';
  if (counts.High > 0) {
    const catSuffix = topCategories.length > 0 ? ` — especially around ${topCategories.join(', ')}` : '';
    mostImportantRiskSummary = `AI review flagged ${counts.High} high-risk and ${counts.Medium} medium-risk ${
      counts.High + counts.Medium === 1 ? 'clause' : 'clauses'
    }${catSuffix}. Treat these as items to review carefully, not final legal findings.`;
  } else if (counts.Medium > 0) {
    const catSuffix = topCategories.length > 0 ? ` (mainly ${topCategories.join(', ')})` : '';
    mostImportantRiskSummary = `No high-risk clauses were flagged, though ${counts.Medium} medium-risk ${
      counts.Medium === 1 ? 'clause deserves' : 'clauses deserve'
    } a closer look${catSuffix}.`;
  } else if (counts.Low > 0) {
    mostImportantRiskSummary = `Only ${counts.Low} lower-risk ${
      counts.Low === 1 ? 'clause was' : 'clauses were'
    } flagged. Always read the full agreement before signing.`;
  }

  const missingNames = missingHighlights.slice(0, 3).map((m) => m.item);
  const missingOverview =
    missingHighlights.length === 0
      ? isDemo
        ? 'Demo preview does not include extracted missing-field checks.'
        : 'No key missing fields were flagged in the extracted text.'
      : `${missingHighlights.length} ${
          missingHighlights.length === 1 ? 'item is' : 'items are'
        } missing or unclear (${missingNames.join(', ')}${
          missingHighlights.length > 3 ? `, +${missingHighlights.length - 3} more` : ''
        }).`;

  const clarifyBeforeSigning =
    missingHighlights.length > 0 && counts.High > 0
      ? `Ask the lender to confirm the missing terms in writing and clarify the ${counts.High} high-risk flagged clauses before signing.`
      : missingHighlights.length > 0
      ? 'Ask the lender to provide the missing or unclear terms in writing before you sign.'
      : counts.High > 0
      ? `Review the ${counts.High} flagged high-risk clauses with your lender and ask the questions listed below before signing.`
      : 'Confirm all final fee, rate, and repayment schedules match your written sanction letter before signing.';

  return {
    agreementType,
    lender,
    loanAmount,
    interestRate,
    emiDetails,
    generalRequirement,
    mostImportantRiskSummary,
    missingOverview,
    clarifyBeforeSigning,
    topFindings,
    missingHighlights,
    questions,
  };
}

/**
 * Derive concise 2x2 card values and 4-step repayment summary strictly from
 * backend analysis data for the borrower-friendly "Simple View" layout.
 * Never fabricates amounts, rates, EMIs, or risk classifications.
 */
export function buildSimpleViewData({ analysis, simplified, counts, totalClauses, overallLevelUi, mode }) {
  const isDemo = mode === 'demo';
  const missingNamesLower = (simplified?.missingHighlights || []).map((m) =>
    String(m.item || '').toLowerCase()
  );

  // Loan Amount card
  let amountCard = {
    value: 'Not specified',
    hint: 'Ask your bank.',
    isMissing: true,
    pageNumber: simplified?.loanAmount?.pageNumber ?? null,
  };
  if (!isDemo && simplified?.loanAmount && !simplified.loanAmount.isMissing) {
    amountCard = {
      value: shortenText(simplified.loanAmount.value, 28),
      hint: simplified.loanAmount.pageNumber
        ? `Mentioned on page ${simplified.loanAmount.pageNumber}.`
        : 'Extracted from agreement.',
      isMissing: false,
      pageNumber: simplified.loanAmount.pageNumber ?? null,
    };
  }

  // Interest Rate card
  let interestCard = {
    value: 'Not specified',
    hint: 'Ask your bank.',
    isMissing: true,
    pageNumber: simplified?.interestRate?.pageNumber ?? null,
  };
  if (!isDemo && simplified?.interestRate && !simplified.interestRate.isMissing) {
    const rawRate = String(simplified.interestRate.value || '').trim();
    const rateMatch = rawRate.match(/\b\d+(?:\.\d+)?\s*%\s*(?:p\.?\s*a\.?|per\s+annum|per\s+year|monthly|p\.?\s*m\.?)?/i);
    if (rateMatch) {
      const matchedText = rateMatch[0].replace(/\s+/g, ' ').trim();
      const isMonthly = /month|p\.?\s*m/i.test(matchedText);
      const isFixed = /\bfixed\b/i.test(rawRate);
      const isFloating = /\bfloat|variable|mclr|repo|eblr/i.test(rawRate);
      const qualifier = isFixed ? 'Fixed ' : isFloating ? 'Variable ' : '';
      interestCard = {
        value: matchedText,
        hint: `${qualifier}${isMonthly ? 'monthly interest.' : 'yearly interest.'}`,
        isMissing: false,
        pageNumber: simplified.interestRate.pageNumber ?? null,
      };
    } else {
      const isLinked = /\bmclr|repo|eblr|benchmark|floating|variable/i.test(rawRate);
      interestCard = {
        value: shortenText(rawRate.replace(/\s+with\s+.*$/i, ''), 24),
        hint: isLinked ? 'Variable — check reset terms.' : 'Check exact rate terms.',
        isMissing: false,
        pageNumber: simplified.interestRate.pageNumber ?? null,
      };
    }
  }

  // Monthly EMI card
  const emiFlaggedMissing = missingNamesLower.some((n) => n.includes('emi'));
  let emiCard = {
    value: 'Not specified',
    hint: 'Confirm monthly payment.',
    isMissing: true,
    pageNumber: simplified?.emiDetails?.pageNumber ?? null,
  };
  if (!isDemo && simplified?.emiDetails && !simplified.emiDetails.isMissing) {
    const rawEmi = String(simplified.emiDetails.value || '').trim();
    const hasCurrencyOrNumber = /(?:₹|rs\.?|inr|\$|€|£)\s*\d|\b\d{1,3}(?:,\d{2,3})+(?:\.\d+)?\b/i.test(rawEmi);
    if (hasCurrencyOrNumber) {
      emiCard = {
        value: shortenText(rawEmi, 26),
        hint: simplified.emiDetails.pageNumber
          ? `Mentioned on page ${simplified.emiDetails.pageNumber}.`
          : 'Confirm due date.',
        isMissing: false,
        pageNumber: simplified.emiDetails.pageNumber ?? null,
      };
    } else {
      emiCard = {
        value: 'Unclear',
        hint: 'Confirm monthly payment.',
        isMissing: true,
        pageNumber: simplified.emiDetails.pageNumber ?? null,
      };
    }
  } else if (!isDemo && emiFlaggedMissing) {
    emiCard = {
      value: 'Unclear',
      hint: 'Confirm monthly payment.',
      isMissing: true,
      pageNumber: null,
    };
  }

  // Important Risks card
  const riskFlagCount = (counts?.High || 0) + (counts?.Medium || 0);
  let riskCard = {
    value: 'Low',
    hint: totalClauses > 0 ? `${totalClauses} clause${totalClauses === 1 ? '' : 's'} checked.` : 'No risks flagged.',
    filterTarget: 'All',
  };
  if (counts?.High > 0) {
    riskCard = {
      value: 'Review',
      hint: `Check ${riskFlagCount} flagged clause${riskFlagCount === 1 ? '' : 's'}.`,
      filterTarget: 'High',
    };
  } else if (counts?.Medium > 0) {
    riskCard = {
      value: 'Check terms',
      hint: `Check ${riskFlagCount} flagged clause${riskFlagCount === 1 ? '' : 's'}.`,
      filterTarget: 'Medium',
    };
  }

  // Hero headline
  const heroHeadline =
    overallLevelUi === 'High'
      ? 'Review carefully'
      : overallLevelUi === 'Medium'
      ? 'Check a few terms'
      : 'Looks fairly standard';

  // How your loan works (4 simple steps grounded gently in lender name)
  const lenderShort =
    !isDemo && simplified?.lender && !simplified.lender.isMissing
      ? shortenText(simplified.lender.value, 38)
      : 'Your lender';
  const steps = [
    `${lenderShort} approves your loan.`,
    'You receive the money.',
    isDemo
      ? 'You pay monthly EMI.'
      : 'You pay monthly EMI or scheduled installments.',
    'You complete repayment.',
  ];

  // Before you sign callout
  const confirmList = [];
  if (amountCard.isMissing) confirmList.push('loan amount');
  if (emiCard.isMissing) confirmList.push('EMI');
  if (missingNamesLower.some((n) => n.includes('tenure'))) confirmList.push('tenure');
  if (missingNamesLower.some((n) => n.includes('fee') || n.includes('charge') || n.includes('processing'))) {
    confirmList.push('applicable charges');
  } else if (confirmList.length > 0) {
    confirmList.push('applicable charges');
  }

  let beforeYouSignText = '';
  if (isDemo) {
    beforeYouSignText =
      'Ask your bank to confirm the loan amount, EMI, tenure and applicable charges in writing.';
  } else if (confirmList.length > 0) {
    const unique = Array.from(new Set(confirmList));
    const joined =
      unique.length === 1
        ? unique[0]
        : `${unique.slice(0, -1).join(', ')} and ${unique[unique.length - 1]}`;
    beforeYouSignText = `Ask your bank to confirm the ${joined} in writing before signing.`;
  } else if (counts?.High > 0) {
    beforeYouSignText = `Ask your bank to clarify the ${counts.High} high-risk flagged clause${
      counts.High === 1 ? '' : 's'
    } and confirm all fees in writing before signing.`;
  } else {
    beforeYouSignText =
      'Confirm that the final loan amount, interest rate, EMI schedule and charges match your sanction letter in writing.';
  }

  return {
    amountCard,
    interestCard,
    emiCard,
    riskCard,
    heroHeadline,
    steps,
    beforeYouSignText,
    footnote: isDemo
      ? 'Illustrative demo preview using fictional sample data, not a real PDF analysis.'
      : `${analysis?.model_used || 'Gemini AI'} • ${analysis?.page_count || 0} pages • ${
          analysis?.chunks_processed || 0
        } ${analysis?.chunks_processed === 1 ? 'section' : 'sections'} analysed. AI guidance only, not legal advice.`,
  };
}
