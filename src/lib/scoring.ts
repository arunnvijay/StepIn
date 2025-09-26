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

  // 1. Electricity Bills (25 points)
  let electricityPoints = 0;
  let electricityReason = 'No electricity bills uploaded.';
  if (docCounts.electricityBills >= 3) {
    electricityPoints = 25;
    electricityReason = '3 months of on-time payments verified.';
  } else if (docCounts.electricityBills >= 1) {
    electricityPoints = 15;
    electricityReason = '1-2 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Electricity Bills', points: electricityPoints, maxPoints: 25, reason: electricityReason });
  if (electricityPoints > 15) positives.push(`Consistent electricity bill payments (${docCounts.electricityBills}/3 months).`);
  else if (docCounts.electricityBills === 0) concerns.push('Missing electricity bills. Uploading them can significantly improve your score.');

  // 2. Water Bills (15 points)
  let waterPoints = 0;
  let waterReason = 'No water bills uploaded.';
  if (docCounts.waterBills >= 3) {
    waterPoints = 15;
    waterReason = '3 months of on-time payments verified.';
  } else if (docCounts.waterBills >= 1) {
    waterPoints = 7;
    waterReason = '1-2 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Water Bills', points: waterPoints, maxPoints: 15, reason: waterReason });
  if (waterPoints > 7) positives.push(`Consistent water bill payments (${docCounts.waterBills}/3 months).`);
  else if (docCounts.waterBills === 0) concerns.push('Missing water bills. Uploading them can improve your score.');

  // 3. Monthly Salary / Daily Wages (30 points)
  let incomePoints = 0;
  let incomeReason = 'No proof of income provided.';
  if (docCounts.incomeProof > 0) {
    incomePoints = 30; // Simplified
    incomeReason = 'Stable income proof verified.';
    positives.push('Provided valid proof of income.');
  } else {
    concerns.push('No income proof uploaded. This is crucial for lenders.');
  }
  breakdown.push({ name: 'Monthly Salary / Wages', points: incomePoints, maxPoints: 30, reason: incomeReason });

  // 4. Phone Bills (5 points - Optional)
  let phonePoints = 0;
  let phoneReason = 'No phone bills uploaded.';
  if (docCounts.phoneBills >= 3) {
    phonePoints = 5;
    phoneReason = '3 months of on-time payments verified.';
  } else if (docCounts.phoneBills >= 1) {
    phonePoints = 2;
    phoneReason = '1-2 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Phone Bills (Optional)', points: phonePoints, maxPoints: 5, reason: phoneReason });
  if (phonePoints > 0) positives.push(`Consistent phone bill payments (${docCounts.phoneBills}/3 months).`);

  // 5. Insurance Premium (5 points - Optional)
  let insurancePoints = 0;
  let insuranceReason = 'No insurance receipts uploaded.';
  if (docCounts.insurancePremium >= 3) {
    insurancePoints = 5;
    insuranceReason = '3 or more premium receipts verified.';
  } else if (docCounts.insurancePremium >= 1) {
    insurancePoints = 2;
    insuranceReason = '1-2 premium receipts verified.';
  }
  breakdown.push({ name: 'Insurance Premium (Optional)', points: insurancePoints, maxPoints: 5, reason: insuranceReason });
  if (insurancePoints > 0) positives.push('Evidence of insurance coverage builds financial stability.');
  
  // 6. Rent (5 points - Optional)
  let rentPoints = 0;
  let rentReason = 'No rent receipts uploaded.';
  if (docCounts.rentReceipts >= 3) {
    rentPoints = 5;
    rentReason = '3 months of rent receipts verified.';
  } else if (docCounts.rentReceipts >= 1) {
    rentPoints = 2;
    rentReason = '1-2 months of rent receipts verified.';
  }
  breakdown.push({ name: 'Rent Receipts (Optional)', points: rentPoints, maxPoints: 5, reason: rentReason });
  if (rentPoints > 0) positives.push('Consistent rent payments shown.');

  // 7. Property Tax (5 points - Optional)
  let propertyTaxPoints = docCounts.propertyTax > 0 ? 5 : 0;
  let propertyTaxReason = propertyTaxPoints > 0 ? 'Property tax receipt uploaded.' : 'Not uploaded.';
  breakdown.push({ name: 'Property Tax (Optional)', points: propertyTaxPoints, maxPoints: 5, reason: propertyTaxReason });
  if (propertyTaxPoints > 0) positives.push('Property ownership indicates stability.');

  // 8. Building Tax (5 points - Optional)
  let buildingTaxPoints = docCounts.buildingTax > 0 ? 5 : 0;
  let buildingTaxReason = buildingTaxPoints > 0 ? 'Building tax receipt uploaded.' : 'Not uploaded.';
  breakdown.push({ name: 'Building Tax (Optional)', points: buildingTaxPoints, maxPoints: 5, reason: buildingTaxReason });
  if (buildingTaxPoints > 0) positives.push('Building tax payment verified.');

  // 9. Additional Bills (5 points - Optional)
  let additionalBillPoints = 0;
  let additionalBillReason = 'No additional bills uploaded.';
  if (docCounts.additionalBills > 0) {
      additionalBillPoints = 5;
      additionalBillReason = 'Additional utility payments verified.';
  }
  breakdown.push({ name: 'Additional Bills (Optional)', points: additionalBillPoints, maxPoints: 5, reason: additionalBillReason });
  if (additionalBillPoints > 0) positives.push('Additional bill payments (e.g., Gas, Internet) demonstrate reliability.');

  const totalScore = electricityPoints + waterPoints + incomePoints + phonePoints + insurancePoints + rentPoints + propertyTaxPoints + buildingTaxPoints + additionalBillPoints;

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
