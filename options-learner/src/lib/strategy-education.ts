/**
 * Strategy Educational Content
 * Provides educational metadata, tips, and examples for each strategy
 */

export interface StrategyEducation {
  strategySlug: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  keyConceptsToLearn: string[]; // Term IDs from glossary
  proTips: string[];
  commonMistakes: string[];
  realWorldExample: {
    scenario: string;
    setup: string;
    outcome: string;
  };
  greeksProfile: {
    delta: "positive" | "negative" | "neutral" | "varies";
    theta: "positive" | "negative" | "neutral" | "varies";
    vega: "positive" | "negative" | "neutral" | "varies";
    gamma: "positive" | "negative" | "high" | "low" | "varies";
  };
  idealMarketConditions: string[];
  timeDecayImpact: "helps" | "hurts" | "neutral" | "complex";
}

// Educational content for each strategy
export const strategyEducationData: StrategyEducation[] = [
  // ============================================================================
  // SINGLE LEG STRATEGIES
  // ============================================================================
  {
    strategySlug: "long-call",
    difficulty: "beginner",
    keyConceptsToLearn: ["call", "premium", "strike-price", "itm", "otm", "delta", "theta", "time-decay"],
    proTips: [
      "Buy calls with at least 45-60 days to expiration to reduce time decay impact",
      "Consider ITM calls for higher probability trades, OTM for more leverage",
      "Look for stocks with upcoming catalysts that could drive the price higher",
      "Avoid holding through earnings unless specifically playing the event",
    ],
    commonMistakes: [
      "Buying short-dated OTM calls that expire worthless",
      "Not accounting for implied volatility crush after events",
      "Holding losing positions too long hoping for a reversal",
      "Risking too much capital on a single trade",
    ],
    realWorldExample: {
      scenario: "You believe AAPL will rise after their product announcement next month.",
      setup: "Buy 1 AAPL $180 call expiring in 45 days for $5.00 premium ($500 total).",
      outcome: "If AAPL rises to $195, your call is worth ~$15 ($1,500). Profit: $1,000 (200% return). If AAPL stays at $175, you lose the $500 premium.",
    },
    greeksProfile: {
      delta: "positive",
      theta: "negative",
      vega: "positive",
      gamma: "positive",
    },
    idealMarketConditions: [
      "Bullish outlook on the underlying stock",
      "Expecting increased volatility",
      "Clear catalyst for upward price movement",
    ],
    timeDecayImpact: "hurts",
  },
  {
    strategySlug: "short-call",
    difficulty: "advanced",
    keyConceptsToLearn: ["call", "premium", "assignment", "margin", "undefined-risk", "theta"],
    proTips: [
      "Only sell naked calls if you have significant experience and capital",
      "Set strict stop-losses to limit potential unlimited losses",
      "Prefer selling calls on stocks you wouldn't mind shorting",
      "Close positions at 50-75% of max profit to reduce risk",
    ],
    commonMistakes: [
      "Underestimating the risk of unlimited losses",
      "Not having enough margin for adverse moves",
      "Selling calls on momentum stocks that can gap up significantly",
      "Ignoring assignment risk when ITM near expiration",
    ],
    realWorldExample: {
      scenario: "You believe XYZ stock will stay flat or decline slightly.",
      setup: "Sell 1 XYZ $55 call for $2.00 premium ($200 received). Stock is at $50.",
      outcome: "If XYZ stays below $55, you keep $200. If XYZ rises to $70, you lose $1,300 ($15 intrinsic - $2 premium × 100).",
    },
    greeksProfile: {
      delta: "negative",
      theta: "positive",
      vega: "negative",
      gamma: "negative",
    },
    idealMarketConditions: [
      "Bearish or neutral outlook",
      "High implied volatility (expensive premiums)",
      "No expected catalysts for upward movement",
    ],
    timeDecayImpact: "helps",
  },
  {
    strategySlug: "long-put",
    difficulty: "beginner",
    keyConceptsToLearn: ["put", "premium", "strike-price", "itm", "otm", "hedge", "protective-put"],
    proTips: [
      "Great for hedging existing long stock positions",
      "Consider buying puts when IV is low for cheaper protection",
      "ITM puts have higher delta and move more with the stock",
      "Longer expiration gives more time for your thesis to play out",
    ],
    commonMistakes: [
      "Buying puts on stocks in strong uptrends",
      "Overpaying when IV is elevated (IV crush risk)",
      "Using puts for directional bets instead of hedging",
      "Not sizing positions appropriately for the risk",
    ],
    realWorldExample: {
      scenario: "You're worried about a market correction and want to protect your portfolio.",
      setup: "Buy 1 SPY $450 put expiring in 60 days for $8.00 ($800 total). SPY is at $460.",
      outcome: "If SPY drops to $420, your put is worth ~$30 ($3,000). Profit: $2,200. If SPY rises, you lose the $800 premium but your portfolio gains.",
    },
    greeksProfile: {
      delta: "negative",
      theta: "negative",
      vega: "positive",
      gamma: "positive",
    },
    idealMarketConditions: [
      "Bearish outlook or need for portfolio protection",
      "Expecting increased volatility or uncertainty",
      "Specific downside catalyst anticipated",
    ],
    timeDecayImpact: "hurts",
  },
  {
    strategySlug: "short-put",
    difficulty: "intermediate",
    keyConceptsToLearn: ["put", "premium", "assignment", "cash-secured-put", "wheel-strategy"],
    proTips: [
      "Only sell puts on stocks you'd be happy to own at the strike price",
      "Keep enough cash to buy shares if assigned (cash-secured)",
      "Sell puts at support levels where you'd want to buy anyway",
      "Target 30-45 DTE for optimal time decay",
    ],
    commonMistakes: [
      "Selling puts on stocks you don't want to own",
      "Not having cash reserved for potential assignment",
      "Selling puts on declining stocks catching a falling knife",
      "Over-leveraging by selling too many contracts",
    ],
    realWorldExample: {
      scenario: "You want to buy MSFT but think it's slightly overvalued at $380.",
      setup: "Sell 1 MSFT $360 put for $4.00 ($400 received). Keep $36,000 cash reserved.",
      outcome: "If MSFT stays above $360, you keep $400 (1.1% return on cash). If MSFT drops to $350, you buy 100 shares at $360 (effective cost $356 after premium).",
    },
    greeksProfile: {
      delta: "positive",
      theta: "positive",
      vega: "negative",
      gamma: "negative",
    },
    idealMarketConditions: [
      "Bullish or neutral outlook",
      "Willing to own the stock at strike price",
      "High implied volatility for better premium",
    ],
    timeDecayImpact: "helps",
  },

  // ============================================================================
  // STOCK + OPTION STRATEGIES
  // ============================================================================
  {
    strategySlug: "covered-call",
    difficulty: "beginner",
    keyConceptsToLearn: ["covered-call", "assignment", "premium", "strike-price", "theta"],
    proTips: [
      "Sell calls 1-2 strikes OTM for balance of income and upside",
      "Target 30-45 DTE for optimal premium collection",
      "Be prepared to have shares called away if stock rises",
      "Consider rolling up and out if the stock approaches your strike",
    ],
    commonMistakes: [
      "Selling calls with strikes too close to current price (caps gains)",
      "Not being willing to let shares go if called",
      "Selling calls before earnings without understanding IV crush",
      "Chasing premium by selling calls on volatile stocks",
    ],
    realWorldExample: {
      scenario: "You own 100 shares of AAPL at $170 and want income.",
      setup: "Sell 1 AAPL $180 call expiring in 30 days for $3.00 ($300 received).",
      outcome: "If AAPL stays below $180, you keep shares + $300. If AAPL rises to $190, shares are called at $180. Total gain: $10/share + $3 premium = $1,300.",
    },
    greeksProfile: {
      delta: "positive",
      theta: "positive",
      vega: "negative",
      gamma: "negative",
    },
    idealMarketConditions: [
      "Neutral to mildly bullish outlook",
      "Willing to sell shares at strike price",
      "Want to generate income from existing holdings",
    ],
    timeDecayImpact: "helps",
  },
  {
    strategySlug: "protective-put",
    difficulty: "beginner",
    keyConceptsToLearn: ["protective-put", "hedge", "put", "premium", "insurance"],
    proTips: [
      "Buy puts 5-10% OTM for cost-effective protection",
      "Consider 60-90 day expiration for longer protection periods",
      "Compare cost of put to potential portfolio loss you're hedging",
      "Use when you're bullish long-term but worried short-term",
    ],
    commonMistakes: [
      "Buying too much protection (eating into returns)",
      "Waiting too long to hedge (buying puts when IV is already high)",
      "Letting protection expire without reassessing",
      "Hedging positions that don't need hedging",
    ],
    realWorldExample: {
      scenario: "You own 100 shares of TSLA at $250 ahead of earnings.",
      setup: "Buy 1 TSLA $240 put for $8.00 ($800 cost) to protect against a drop.",
      outcome: "If TSLA drops to $200, put is worth $40 ($4,000), offsetting $4,000 stock loss. Net loss limited to ~$1,800. If TSLA rises, you lose $800 put premium but gain on stock.",
    },
    greeksProfile: {
      delta: "positive",
      theta: "negative",
      vega: "positive",
      gamma: "positive",
    },
    idealMarketConditions: [
      "Want to protect gains on existing stock position",
      "Uncertain short-term but bullish long-term",
      "Specific event risk (earnings, FDA, etc.)",
    ],
    timeDecayImpact: "hurts",
  },

  // ============================================================================
  // VERTICAL SPREADS
  // ============================================================================
  {
    strategySlug: "bull-call-spread",
    difficulty: "beginner",
    keyConceptsToLearn: ["vertical-spread", "debit-spread", "call", "max-profit", "max-loss", "breakeven"],
    proTips: [
      "Choose spread width based on risk/reward preference",
      "Look for 1:1 to 1:2 risk/reward ratios",
      "Select expiration 30-60 days out for optimal balance",
      "Consider closing at 50% profit to lock in gains",
    ],
    commonMistakes: [
      "Making spreads too wide (higher cost, needs bigger move)",
      "Making spreads too narrow (lower max profit)",
      "Holding too close to expiration (gamma risk)",
      "Not having a clear profit target",
    ],
    realWorldExample: {
      scenario: "You're moderately bullish on AMD expecting a move from $120 to $130.",
      setup: "Buy $120 call, sell $130 call for $4.00 net debit ($400 cost). Max profit: $600.",
      outcome: "If AMD reaches $130+, you make $600 (150% return). If AMD stays at $120, you lose $400. Breakeven: $124.",
    },
    greeksProfile: {
      delta: "positive",
      theta: "varies",
      vega: "varies",
      gamma: "varies",
    },
    idealMarketConditions: [
      "Moderately bullish outlook",
      "Want defined risk/reward",
      "Looking to reduce cost vs. buying calls outright",
    ],
    timeDecayImpact: "complex",
  },
  {
    strategySlug: "bear-put-spread",
    difficulty: "beginner",
    keyConceptsToLearn: ["vertical-spread", "debit-spread", "put", "max-profit", "max-loss"],
    proTips: [
      "Great alternative to buying puts outright (lower cost)",
      "Choose strikes based on expected move magnitude",
      "ATM/OTM spreads have higher risk/reward, ITM spreads are more conservative",
      "Consider closing early if you've captured most of the move",
    ],
    commonMistakes: [
      "Buying spreads when IV is too high (overpaying)",
      "Expecting too large of a move in too short time",
      "Not considering the stock's support levels",
      "Holding through bounce attempts",
    ],
    realWorldExample: {
      scenario: "You expect NFLX to drop from $450 to $420 after weak earnings guidance.",
      setup: "Buy $450 put, sell $420 put for $12.00 net debit ($1,200 cost). Max profit: $1,800.",
      outcome: "If NFLX drops to $420 or below, you make $1,800 (150% return). If NFLX stays at $450, you lose $1,200.",
    },
    greeksProfile: {
      delta: "negative",
      theta: "varies",
      vega: "varies",
      gamma: "varies",
    },
    idealMarketConditions: [
      "Moderately bearish outlook",
      "Want to reduce cost of buying puts",
      "Clear downside target in mind",
    ],
    timeDecayImpact: "complex",
  },
  {
    strategySlug: "bull-put-spread",
    difficulty: "intermediate",
    keyConceptsToLearn: ["credit-spread", "vertical-spread", "put", "theta", "probability-of-profit"],
    proTips: [
      "Sell spreads at support levels for higher probability",
      "Target 30-45 DTE for optimal theta decay",
      "Close at 50% profit to free up capital and reduce risk",
      "Choose spread width based on how much you're willing to risk",
    ],
    commonMistakes: [
      "Selling spreads too close to the money (higher assignment risk)",
      "Not managing losing positions early",
      "Over-concentrating in similar positions",
      "Ignoring changing market conditions",
    ],
    realWorldExample: {
      scenario: "You're neutral to bullish on SPY, expecting it to stay above $440.",
      setup: "Sell $440 put, buy $430 put for $2.50 credit ($250 received). Risk: $750.",
      outcome: "If SPY stays above $440, you keep $250 (33% return on risk). If SPY drops to $430, you lose $750.",
    },
    greeksProfile: {
      delta: "positive",
      theta: "positive",
      vega: "negative",
      gamma: "negative",
    },
    idealMarketConditions: [
      "Bullish or neutral outlook",
      "Want to collect premium with defined risk",
      "Support level identified below current price",
    ],
    timeDecayImpact: "helps",
  },

  // ============================================================================
  // VOLATILITY STRATEGIES
  // ============================================================================
  {
    strategySlug: "long-straddle",
    difficulty: "intermediate",
    keyConceptsToLearn: ["straddle", "implied-volatility", "vega", "gamma", "breakeven", "atm"],
    proTips: [
      "Buy when IV is low relative to expected move",
      "Need a big move to overcome paying for both options",
      "Consider before major events like earnings or FDA decisions",
      "Time your entry for lowest IV, not just before the event",
    ],
    commonMistakes: [
      "Buying when IV is already elevated (IV crush kills the trade)",
      "Underestimating how big the move needs to be",
      "Holding too long after the event (rapid time decay)",
      "Not calculating your breakeven points",
    ],
    realWorldExample: {
      scenario: "A biotech has an FDA decision and you expect a 20%+ move either way.",
      setup: "Buy ATM $50 call + $50 put for $8 total ($800). Stock at $50. Breakevens: $42 and $58.",
      outcome: "If stock moves to $65, call is worth $15, put $0. Profit: $700. If stock stays at $50, both expire worthless. Loss: $800.",
    },
    greeksProfile: {
      delta: "neutral",
      theta: "negative",
      vega: "positive",
      gamma: "high",
    },
    idealMarketConditions: [
      "Expecting a large move but uncertain of direction",
      "Low IV relative to expected volatility",
      "Binary event upcoming (earnings, FDA, court decision)",
    ],
    timeDecayImpact: "hurts",
  },
  {
    strategySlug: "long-strangle",
    difficulty: "intermediate",
    keyConceptsToLearn: ["strangle", "otm", "implied-volatility", "vega", "breakeven"],
    proTips: [
      "Cheaper than straddles but need even bigger moves",
      "Works best when you expect extreme volatility",
      "Consider wider strikes for lower cost, higher leverage",
      "Great for momentum stocks with history of big moves",
    ],
    commonMistakes: [
      "Strikes too far OTM (need massive move to profit)",
      "Buying during high IV periods",
      "Not calculating total capital at risk",
      "Holding too long after the expected catalyst",
    ],
    realWorldExample: {
      scenario: "TSLA has earnings and you expect a 15%+ move.",
      setup: "Buy $260 call + $240 put (stock at $250) for $10 total ($1,000).",
      outcome: "If TSLA moves to $280, call worth $20. Profit: $1,000. If TSLA stays at $250, both expire worthless. Loss: $1,000.",
    },
    greeksProfile: {
      delta: "neutral",
      theta: "negative",
      vega: "positive",
      gamma: "positive",
    },
    idealMarketConditions: [
      "Expecting a very large move in either direction",
      "Lower capital requirement than straddle",
      "High-volatility stock with binary catalyst",
    ],
    timeDecayImpact: "hurts",
  },
  {
    strategySlug: "iron-condor",
    difficulty: "intermediate",
    keyConceptsToLearn: ["iron-condor", "credit-spread", "theta", "implied-volatility", "defined-risk"],
    proTips: [
      "Sell when IV is elevated (higher premium collection)",
      "Target 30-45 DTE for optimal decay",
      "Keep wings wide enough for high probability",
      "Close at 50% profit to manage risk and free capital",
    ],
    commonMistakes: [
      "Setting wings too narrow (high probability of loss)",
      "Not adjusting when the market trends strongly",
      "Holding to expiration (gamma risk increases)",
      "Over-sizing positions relative to account",
    ],
    realWorldExample: {
      scenario: "SPY has been range-bound and you expect it to stay between $430-$460.",
      setup: "Sell $455/$460 call spread, sell $435/$430 put spread for $2.00 credit ($200). Risk: $300 per side.",
      outcome: "If SPY stays between $435-$455, you keep $200 (67% return on risk). If SPY breaks out of range, max loss $300.",
    },
    greeksProfile: {
      delta: "neutral",
      theta: "positive",
      vega: "negative",
      gamma: "negative",
    },
    idealMarketConditions: [
      "Range-bound, low volatility expectations",
      "Elevated IV for better premium",
      "No major catalysts expected",
    ],
    timeDecayImpact: "helps",
  },

  // ============================================================================
  // BUTTERFLY & ADVANCED
  // ============================================================================
  {
    strategySlug: "long-call-butterfly",
    difficulty: "intermediate",
    keyConceptsToLearn: ["butterfly", "defined-risk", "pinning", "theta", "gamma"],
    proTips: [
      "Best for pinning scenarios where you expect stock at specific price",
      "Very cheap to enter, high reward if stock pins to middle strike",
      "Enter 2-3 weeks before expiration for best risk/reward",
      "Consider using at major support/resistance levels",
    ],
    commonMistakes: [
      "Expecting the stock to pin exactly (rarely happens)",
      "Entering too early (time decay works against you initially)",
      "Making the wings too wide (costs more, less likely to profit)",
      "Not understanding the profit zone is narrow",
    ],
    realWorldExample: {
      scenario: "AAPL options expiration is approaching and open interest suggests pinning at $180.",
      setup: "Buy $175 call, sell 2x $180 calls, buy $185 call for $1.00 ($100). Max profit: $400 at $180.",
      outcome: "If AAPL closes at exactly $180, profit is $400 (400% return). If AAPL is at $175 or $185+, you lose $100.",
    },
    greeksProfile: {
      delta: "neutral",
      theta: "varies",
      vega: "negative",
      gamma: "varies",
    },
    idealMarketConditions: [
      "Expecting stock to stay at specific price",
      "Low volatility environment",
      "Near expiration with clear pinning target",
    ],
    timeDecayImpact: "complex",
  },
  {
    strategySlug: "collar",
    difficulty: "intermediate",
    keyConceptsToLearn: ["collar", "protective-put", "covered-call", "hedge", "defined-risk"],
    proTips: [
      "Use to lock in gains while maintaining some upside",
      "Sell call premium to offset put cost (zero-cost collar)",
      "Great for concentrated stock positions",
      "Adjust strikes based on how much upside you want to keep",
    ],
    commonMistakes: [
      "Putting on collar too late (after big decline)",
      "Call strike too low (giving up too much upside)",
      "Put strike too low (not enough protection)",
      "Not considering tax implications of the position",
    ],
    realWorldExample: {
      scenario: "You have 100 shares of NVDA at $400 with large unrealized gains.",
      setup: "Buy $380 put, sell $440 call for net $0 (zero-cost). Stock at $400.",
      outcome: "Stock protected at $380, capped at $440. If NVDA goes to $350, put limits loss to $20/share. If NVDA goes to $500, shares called at $440.",
    },
    greeksProfile: {
      delta: "positive",
      theta: "neutral",
      vega: "neutral",
      gamma: "low",
    },
    idealMarketConditions: [
      "Want to protect gains without selling",
      "Uncertain near-term but bullish long-term",
      "Concentrated position that needs hedging",
    ],
    timeDecayImpact: "neutral",
  },
  {
    strategySlug: "iron-butterfly",
    difficulty: "intermediate",
    keyConceptsToLearn: ["iron-butterfly", "straddle", "credit-spread", "atm", "theta"],
    proTips: [
      "Higher premium than iron condor but narrower profit zone",
      "Best when expecting stock to stay exactly at current price",
      "Close early at 25-50% profit due to narrow profit zone",
      "Use when IV is very high and you expect it to drop",
    ],
    commonMistakes: [
      "Expecting stock to pin exactly (hard to achieve)",
      "Holding too long (profits erode quickly with any move)",
      "Not having adjustment plan if stock moves",
      "Using on trending stocks (need range-bound)",
    ],
    realWorldExample: {
      scenario: "XYZ stock at $100 has very high IV and you expect it to stay flat.",
      setup: "Sell $100 call, sell $100 put, buy $95 put, buy $105 call for $3.50 credit ($350).",
      outcome: "If XYZ stays at $100, keep $350. If XYZ moves to $95 or $105, lose $150 max.",
    },
    greeksProfile: {
      delta: "neutral",
      theta: "positive",
      vega: "negative",
      gamma: "negative",
    },
    idealMarketConditions: [
      "Very high implied volatility",
      "Expecting stock to stay at current price",
      "Want maximum premium collection",
    ],
    timeDecayImpact: "helps",
  },
];

// Helper function to get education data by strategy slug
export function getStrategyEducation(slug: string): StrategyEducation | undefined {
  return strategyEducationData.find((edu) => edu.strategySlug === slug);
}

// Get difficulty badge styling
export function getDifficultyStyle(difficulty: StrategyEducation["difficulty"]): {
  bg: string;
  text: string;
  label: string;
} {
  switch (difficulty) {
    case "beginner":
      return { bg: "bg-[#f7f6f3]", text: "text-[#37352f]", label: "🟢 Beginner" };
    case "intermediate":
      return { bg: "bg-[#f7f6f3]", text: "text-[#37352f]", label: "🟡 Intermediate" };
    case "advanced":
      return { bg: "bg-[#f7f6f3]", text: "text-[#37352f]", label: "🔴 Advanced" };
  }
}

// Get time decay impact styling
export function getTimeDecayStyle(impact: StrategyEducation["timeDecayImpact"]): {
  emoji: string;
  text: string;
  color: string;
} {
  switch (impact) {
    case "helps":
      return { emoji: "✅", text: "Time decay works FOR you", color: "text-[#37352f]" };
    case "hurts":
      return { emoji: "⚠️", text: "Time decay works AGAINST you", color: "text-[#37352f]" };
    case "neutral":
      return { emoji: "⚖️", text: "Time decay is roughly neutral", color: "text-[#6b6b6b]" };
    case "complex":
      return { emoji: "🔄", text: "Time decay impact varies", color: "text-[#6b6b6b]" };
  }
}
