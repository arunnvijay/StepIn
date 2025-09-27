import type { DocumentCounts, ScoreResult, ScoreCategory } from './types';

const MAX_SCORE = 900;

function getScoreClassification(score: number): { classification: string; color: string } {
  if (score >= 800) return { classification: 'Credit Ready', color: 'text-green-600' };
  if (score >= 600) return { classification: 'Good, but Incomplete', color: 'text-yellow-600' };
  if (score >= 400) return { classification: 'Weak Profile', color: 'text-orange-600' };
  return { classification: 'Low Reliability', color: 'text-red-600' };
}

export function calculateThinFileScore(docCounts: DocumentCounts): ScoreResult {
  const breakdown: ScoreCategory[] = [];
  const positives: string[] = [];
  const concerns: string[] = [];

  // 1. Electricity Bills (25 points) -> 225 points
  let electricityPoints = 0;
  let electricityReason = 'No electricity bills uploaded.';
  const electricityMax = 225;
  if (docCounts.electricityBills >= 3) {
    electricityPoints = 225;
    electricityReason = '3 months of on-time payments verified.';
  } else if (docCounts.electricityBills >= 1) {
    electricityPoints = 135;
    electricityReason = '1-2 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Electricity Bills', points: electricityPoints, maxPoints: electricityMax, reason: electricityReason });
  if (electricityPoints > 135) positives.push(`Consistent electricity bill payments (${docCounts.electricityBills}/3 months).`);
  else if (docCounts.electricityBills === 0) concerns.push('Missing electricity bills. Uploading them can significantly improve your score.');

  // 2. Water Bills (15 points) -> 135 points
  let waterPoints = 0;
  let waterReason = 'No water bills uploaded.';
  const waterMax = 135;
  if (docCounts.waterBills >= 3) {
    waterPoints = 135;
    waterReason = '3 months of on-time payments verified.';
  } else if (docCounts.waterBills >= 1) {
    waterPoints = 63;
    waterReason = '1-2 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Water Bills', points: waterPoints, maxPoints: waterMax, reason: waterReason });
  if (waterPoints > 63) positives.push(`Consistent water bill payments (${docCounts.waterBills}/3 months).`);
  else if (docCounts.waterBills === 0) concerns.push('Missing water bills. Uploading them can improve your score.');

  // 3. Monthly Salary / Daily Wages (30 points) -> 270 points
  let incomePoints = 0;
  let incomeReason = 'No proof of income provided.';
  const incomeMax = 270;
  if (docCounts.incomeProof > 0) {
    incomePoints = 270; // Simplified
    incomeReason = 'Stable income proof verified.';
    positives.push('Provided valid proof of income.');
  } else {
    concerns.push('No income proof uploaded. This is crucial for lenders.');
  }
  breakdown.push({ name: 'Monthly Salary / Wages', points: incomePoints, maxPoints: incomeMax, reason: incomeReason });

  // 4. Phone Bills (5 points - Optional) -> 45 points
  let phonePoints = 0;
  let phoneReason = 'No phone bills uploaded.';
  const phoneMax = 45;
  if (docCounts.phoneBills >= 3) {
    phonePoints = 45;
    phoneReason = '3 months of on-time payments verified.';
  } else if (docCounts.phoneBills >= 1) {
    phonePoints = 18;
    phoneReason = '1-2 months of on-time payments verified.';
  }
  breakdown.push({ name: 'Phone Bills (Optional)', points: phonePoints, maxPoints: phoneMax, reason: phoneReason });
  if (phonePoints > 0) positives.push(`Consistent phone bill payments (${docCounts.phoneBills}/3 months).`);

  // 5. Insurance Premium (5 points - Optional) -> 45 points
  let insurancePoints = 0;
  let insuranceReason = 'No insurance receipts uploaded.';
  const insuranceMax = 45;
  if (docCounts.insurancePremium >= 3) {
    insurancePoints = 45;
    insuranceReason = '3 or more premium receipts verified.';
  } else if (docCounts.insurancePremium >= 1) {
    insurancePoints = 18;
    insuranceReason = '1-2 premium receipts verified.';
  }
  breakdown.push({ name: 'Insurance Premium (Optional)', points: insurancePoints, maxPoints: insuranceMax, reason: insuranceReason });
  if (insurancePoints > 0) positives.push('Evidence of insurance coverage builds financial stability.');
  
  // 6. Rent (5 points - Optional) -> 45 points
  let rentPoints = 0;
  let rentReason = 'No rent receipts uploaded.';
  const rentMax = 45;
  if (docCounts.rentReceipts >= 3) {
    rentPoints = 45;
    rentReason = '3 months of rent receipts verified.';
  } else if (docCounts.rentReceipts >= 1) {
    rentPoints = 18;
    rentReason = '1-2 months of rent receipts verified.';
  }
  breakdown.push({ name: 'Rent Receipts (Optional)', points: rentPoints, maxPoints: rentMax, reason: rentReason });
  if (rentPoints > 0) positives.push('Consistent rent payments shown.');

  // 7. Property Tax (5 points - Optional) -> 45 points
  const propertyTaxMax = 45;
  let propertyTaxPoints = docCounts.propertyTax > 0 ? 45 : 0;
  let propertyTaxReason = propertyTaxPoints > 0 ? 'Property tax receipt uploaded.' : 'Not uploaded.';
  breakdown.push({ name: 'Property Tax (Optional)', points: propertyTaxPoints, maxPoints: propertyTaxMax, reason: propertyTaxReason });
  if (propertyTaxPoints > 0) positives.push('Property ownership indicates stability.');

  // 8. Building Tax (5 points - Optional) -> 45 points
  const buildingTaxMax = 45;
  let buildingTaxPoints = docCounts.buildingTax > 0 ? 45 : 0;
  let buildingTaxReason = buildingTaxPoints > 0 ? 'Building tax receipt uploaded.' : 'Not uploaded.';
  breakdown.push({ name: 'Building Tax (Optional)', points: buildingTaxPoints, maxPoints: buildingTaxMax, reason: buildingTaxReason });
  if (buildingTaxPoints > 0) positives.push('Building tax payment verified.');

  // 9. Additional Bills (5 points - Optional) -> 45 points
  let additionalBillPoints = 0;
  let additionalBillReason = 'No additional bills uploaded.';
  const additionalBillMax = 45;
  if (docCounts.additionalBills > 0) {
      additionalBillPoints = 45;
      additionalBillReason = 'Additional utility payments verified.';
  }
  breakdown.push({ name: 'Additional Bills (Optional)', points: additionalBillPoints, maxPoints: additionalBillMax, reason: additionalBillReason });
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
