
export interface CalculationResult {
  monthlyRent: number;
  totalReleased: number;
  yearsRemaining: number;
}

export interface InputValues {
  propertyValue: number | string;
  ownerAge: number;
  releasePercentage: number;
}
