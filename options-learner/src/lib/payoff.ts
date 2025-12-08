import { OptionLeg } from "./strategies";

export interface PayoffPoint {
  stockPrice: number;
  profit: number;
}

export interface OptionInput {
  type: "call" | "put" | "stock";
  position: "long" | "short";
  strike: number;
  premium: number;
  quantity: number;
}

// Calculate payoff for a single option at expiration
export function calculateOptionPayoff(
  option: OptionInput,
  stockPrice: number
): number {
  const { type, position, strike, premium, quantity } = option;
  let payoff = 0;

  if (type === "stock") {
    // Stock position
    payoff = (stockPrice - strike) * quantity;
    if (position === "short") payoff = -payoff;
    return payoff;
  }

  if (type === "call") {
    // Call option: max(S - K, 0)
    const intrinsicValue = Math.max(stockPrice - strike, 0);
    if (position === "long") {
      payoff = (intrinsicValue - premium) * 100 * quantity;
    } else {
      payoff = (premium - intrinsicValue) * 100 * quantity;
    }
  } else if (type === "put") {
    // Put option: max(K - S, 0)
    const intrinsicValue = Math.max(strike - stockPrice, 0);
    if (position === "long") {
      payoff = (intrinsicValue - premium) * 100 * quantity;
    } else {
      payoff = (premium - intrinsicValue) * 100 * quantity;
    }
  }

  return payoff;
}

// Calculate total strategy payoff
export function calculateStrategyPayoff(
  options: OptionInput[],
  stockPrice: number
): number {
  return options.reduce(
    (total, option) => total + calculateOptionPayoff(option, stockPrice),
    0
  );
}

// Generate payoff curve data
export function generatePayoffCurve(
  options: OptionInput[],
  currentPrice: number,
  rangePercent: number = 50
): PayoffPoint[] {
  const points: PayoffPoint[] = [];
  const minPrice = Math.max(0, currentPrice * (1 - rangePercent / 100));
  const maxPrice = currentPrice * (1 + rangePercent / 100);
  const step = (maxPrice - minPrice) / 100;

  for (let price = minPrice; price <= maxPrice; price += step) {
    points.push({
      stockPrice: Math.round(price * 100) / 100,
      profit: Math.round(calculateStrategyPayoff(options, price) * 100) / 100,
    });
  }

  return points;
}

// Convert strategy legs to option inputs for calculation
export function legsToOptions(
  legs: OptionLeg[],
  currentPrice: number,
  premiums: { [key: string]: number }
): OptionInput[] {
  return legs.map((leg, index) => {
    const strike = currentPrice + leg.strikeOffset;
    const key = `leg-${index}`;
    return {
      type: leg.type,
      position: leg.position,
      strike: strike,
      premium: premiums[key] || estimatePremium(leg, currentPrice, strike),
      quantity: leg.quantity,
    };
  });
}

// Simple premium estimation (for demo purposes)
export function estimatePremium(
  leg: OptionLeg,
  currentPrice: number,
  strike: number
): number {
  if (leg.type === "stock") return currentPrice;

  const moneyness = (currentPrice - strike) / currentPrice;
  const baseVolatility = 0.25; // 25% assumed IV
  const timeToExpiry = 30 / 365; // 30 days assumed

  // Simple approximation
  let intrinsicValue = 0;
  if (leg.type === "call") {
    intrinsicValue = Math.max(currentPrice - strike, 0);
  } else {
    intrinsicValue = Math.max(strike - currentPrice, 0);
  }

  // Time value approximation
  const timeValue =
    currentPrice * baseVolatility * Math.sqrt(timeToExpiry) * 0.4;

  // ATM options have most time value, decrease as we go OTM
  const moneynessFactor = Math.exp(-Math.abs(moneyness) * 5);
  const adjustedTimeValue = timeValue * moneynessFactor;

  return Math.round((intrinsicValue + adjustedTimeValue) * 100) / 100;
}

// Calculate key metrics for a strategy
export function calculateMetrics(
  options: OptionInput[],
  currentPrice: number
): {
  maxProfit: number;
  maxLoss: number;
  breakevens: number[];
  netPremium: number;
} {
  const payoffCurve = generatePayoffCurve(options, currentPrice, 80);

  let maxProfit = -Infinity;
  let maxLoss = Infinity;
  const breakevens: number[] = [];

  // Calculate net premium
  let netPremium = 0;
  options.forEach((opt) => {
    if (opt.type !== "stock") {
      const multiplier = opt.position === "long" ? -1 : 1;
      netPremium += opt.premium * 100 * opt.quantity * multiplier;
    }
  });

  for (let i = 0; i < payoffCurve.length; i++) {
    const point = payoffCurve[i];
    maxProfit = Math.max(maxProfit, point.profit);
    maxLoss = Math.min(maxLoss, point.profit);

    // Find breakevens (where profit crosses zero)
    if (i > 0) {
      const prevPoint = payoffCurve[i - 1];
      if (
        (prevPoint.profit < 0 && point.profit >= 0) ||
        (prevPoint.profit >= 0 && point.profit < 0)
      ) {
        // Linear interpolation to find exact breakeven
        const ratio =
          Math.abs(prevPoint.profit) /
          (Math.abs(prevPoint.profit) + Math.abs(point.profit));
        const breakeven =
          prevPoint.stockPrice +
          ratio * (point.stockPrice - prevPoint.stockPrice);
        breakevens.push(Math.round(breakeven * 100) / 100);
      }
    }
  }

  // Check for unlimited profit/loss at extremes
  // A position has unlimited profit/loss if the payoff curve is still increasing/decreasing
  // at the edges (not flattening out)
  const firstProfit = payoffCurve[0].profit;
  const secondProfit = payoffCurve[1].profit;
  const lastProfit = payoffCurve[payoffCurve.length - 1].profit;
  const secondLastProfit = payoffCurve[payoffCurve.length - 2].profit;

  // Check if profit is still increasing significantly at the right edge (unlimited upside)
  const rightEdgeSlope = lastProfit - secondLastProfit;
  if (rightEdgeSlope > 10 && lastProfit > 0) {
    maxProfit = Infinity;
  }

  // Check if loss is still increasing significantly at the left edge (unlimited downside)
  const leftEdgeSlope = secondProfit - firstProfit;
  if (leftEdgeSlope > 10 && firstProfit < 0) {
    maxLoss = -Infinity;
  }

  // Check if profit is still increasing at the left edge (unlimited downside profit, like short stock)
  if (-leftEdgeSlope > 10 && firstProfit > 0) {
    maxProfit = Infinity;
  }

  // Check if loss is still increasing at the right edge (unlimited upside risk, like short call)
  if (-rightEdgeSlope > 10 && lastProfit < 0) {
    maxLoss = -Infinity;
  }

  // Handle edge cases where no profit or loss was found in the curve
  // This can happen with certain exotic strategies or if the curve range is too narrow
  // -Infinity maxProfit means no positive payoff point exists -> treat as 0
  // Infinity maxLoss means no negative payoff point exists -> treat as 0
  const finalMaxProfit = maxProfit === -Infinity ? 0 : maxProfit;
  const finalMaxLoss = maxLoss === Infinity ? 0 : maxLoss;

  // Sanity check: maxProfit should be >= maxLoss for valid strategies
  // If not, log a warning (in development) as it may indicate a calculation bug
  if (process.env.NODE_ENV === 'development' && isFinite(finalMaxProfit) && isFinite(finalMaxLoss)) {
    if (finalMaxProfit < finalMaxLoss) {
      console.warn('calculateMetrics: maxProfit < maxLoss - potential calculation error', {
        maxProfit: finalMaxProfit,
        maxLoss: finalMaxLoss,
      });
    }
  }

  return {
    maxProfit: finalMaxProfit,
    maxLoss: finalMaxLoss,
    breakevens,
    netPremium,
  };
}

// Format currency
export function formatCurrency(value: number): string {
  if (!isFinite(value)) {
    return value > 0 ? "Unlimited" : "Unlimited Loss";
  }
  const absValue = Math.abs(value);
  const formatted = absValue.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return value < 0 ? `-${formatted}` : formatted;
}
