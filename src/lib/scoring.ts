import type { DocumentCounts, ScoreResult, ScoreCategory } from './types';

function getScoreClassification(score: number): { classification: string; color: string } {
  if (score >= 80) return { classification: 'Credit Ready', color: 'text-green-600' };
  if (score >= 60) return { classification: 'Good, but Incomplete', color: 'text-yellow-600' };
  if (score >= 40) return { classification: 'Weak Profile', color: 'text-orange-600' };
  return { classification: 'Low Reliability', color: 'text-red-600' };
}

export function calculateThinFileScore(docCounts: DocumentCounts): ScoreResult {
  const breakdown: ScoreCategory[] = [];
  const positives: string[] = [];
  const concerns: string[] = [];

  // 1. Electricity Bills (20 points)
  let electricityPoints = 0;
  let electricityReason = 'No electricity bills uploaded.';
  if (docCounts.electricityBills >= 6) {
    electricityPoints = 20;
    electricityReason = '6 months of on-time payments verified.';
  } else if (docCounts.electricityBills >= 4) {
    electricityPoints = 15;
    electricityReason = '4-5 months of on-time payments verified.';
  } else if (docCounts.electricityBills >= 1) {
    electricityPoints = 10;
    electricityReason = '1-3 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Electricity Bills', points: electricityPoints, maxPoints: 20, reason: electricityReason });
  if (electricityPoints > 10) positives.push(`Consistent electricity bill payments (${docCounts.electricityBills}/6 months).`);
  else if (docCounts.electricityBills === 0) concerns.push('Missing electricity bills. Uploading them can significantly improve your score.');

  // 2. Water Bills (10 points)
  let waterPoints = 0;
  let waterReason = 'No water bills uploaded.';
  if (docCounts.waterBills >= 6) {
    waterPoints = 10;
    waterReason = '6 months of on-time payments verified.';
  } else if (docCounts.waterBills >= 4) {
    waterPoints = 7;
    waterReason = '4-5 months of on-time payments verified.';
  } else if (docCounts.waterBills >= 1) {
    waterPoints = 5;
    waterReason = '1-3 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Water Bills', points: waterPoints, maxPoints: 10, reason: waterReason });
  if (waterPoints > 5) positives.push(`Consistent water bill payments (${docCounts.waterBills}/6 months).`);

  // 3. Phone Bills (10 points)
  let phonePoints = 0;
  let phoneReason = 'No phone bills uploaded.';
  if (docCounts.phoneBills >= 6) {
    phonePoints = 10;
    phoneReason = '6 months of on-time payments verified.';
  } else if (docCounts.phoneBills >= 4) {
    phonePoints = 7;
    phoneReason = '4-5 months of on-time payments verified.';
  } else if (docCounts.phoneBills >= 1) {
    phonePoints = 5;
    phoneReason = '1-3 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Phone Bills', points: phonePoints, maxPoints: 10, reason: phoneReason });
  if (phonePoints > 5) positives.push(`Consistent phone bill payments (${docCounts.phoneBills}/6 months).`);


  // 4. Monthly Salary / Daily Wages (25 points) - Simplified for demo
  let incomePoints = 0;
  let incomeReason = 'No proof of income provided.';
  if (docCounts.incomeProof > 0) {
    incomePoints = 20; // Assuming income is in the ₹15,000–₹29,999 range for demo
    incomeReason = 'Stable income proof verified.';
    positives.push('Provided valid proof of income.');
  } else {
    concerns.push('No income proof uploaded. This is crucial for lenders.');
  }
  breakdown.push({ name: 'Monthly Salary / Wages', points: incomePoints, maxPoints: 25, reason: incomeReason });

  // 5. Insurance Premium (15 points)
  let insurancePoints = 0;
  let insuranceReason = 'No insurance receipts uploaded.';
  if (docCounts.insurancePremium >= 3) {
    insurancePoints = 15;
    insuranceReason = '3 or more premium receipts verified.';
  } else if (docCounts.insurancePremium >= 1) {
    insurancePoints = 10;
    insuranceReason = '1-2 premium receipts verified.';
  }
  breakdown.push({ name: 'Insurance Premium', points: insurancePoints, maxPoints: 15, reason: insuranceReason });
  if (insurancePoints > 0) positives.push('Evidence of insurance coverage builds financial stability.');
  else concerns.push('No insurance premium receipts found.');

  // 6. Property Tax (5 points)
  let propertyTaxPoints = docCounts.propertyTax > 0 ? 5 : 0;
  let propertyTaxReason = propertyTaxPoints > 0 ? 'Property tax receipt uploaded.' : 'Not uploaded.';
  breakdown.push({ name: 'Property Tax (Optional)', points: propertyTaxPoints, maxPoints: 5, reason: propertyTaxReason });
  if (propertyTaxPoints > 0) positives.push('Property ownership indicates stability.');

  // 7. Building Tax (5 points)
  let buildingTaxPoints = docCounts.buildingTax > 0 ? 5 : 0;
  let buildingTaxReason = buildingTaxPoints > 0 ? 'Building tax receipt uploaded.' : 'Not uploaded.';
  breakdown.push({ name: 'Building Tax (Optional)', points: buildingTaxPoints, maxPoints: 5, reason: buildingTaxReason });
  if (buildingTaxPoints > 0) positives.push('Building tax payment verified.');
  
  // 8. Rent (10 points)
  let rentPoints = 0;
  let rentReason = 'No rent receipts uploaded.';
  if (docCounts.rentReceipts >= 6) {
    rentPoints = 10;
    rentReason = '6 months of rent receipts verified.';
  } else if (docCounts.rentReceipts >= 3) {
    rentPoints = 7;
    rentReason = '3-5 months of rent receipts verified.';
  } else if (docCounts.rentReceipts >= 1) {
    rentPoints = 5;
    rentReason = '1-2 months of rent receipts verified.';
  }
  breakdown.push({ name: 'Rent Receipts (Optional)', points: rentPoints, maxPoints: 10, reason: rentReason });
  if (rentPoints > 0) positives.push('Consistent rent payments shown.');

  const totalScore = electricityPoints + waterPoints + phonePoints + incomePoints + insurancePoints + propertyTaxPoints + buildingTaxPoints + rentPoints;

  const { classification, color } = getScoreClassification(totalScore);
  
  if (positives.length === 0) {
    positives.push("Let's build your profile! Start by uploading your documents.");
  }

  return {
    totalScore,
    classification,
    color,
    breakdown,
    positives,
    concerns
  };
}
