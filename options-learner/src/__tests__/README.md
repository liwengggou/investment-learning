# Options Learner Test Suite

A comprehensive testing suite for validating options strategy calculations, descriptions, and calculator functionality.

**Total Tests: 2,199** | **Test Files: 7** | **Coverage: ~100%**

## Test Files Overview

### 1. `payoff.test.ts` - Core Payoff Calculations (61 tests)
Tests the fundamental payoff calculation engine:

- **Single Option Payoffs**: Long/short calls and puts at various price points
- **Strategy Payoffs**: Multi-leg strategies like spreads, straddles, condors
- **Payoff Curve Generation**: Validates curve generation across price ranges
- **Metrics Calculation**: Max profit, max loss, breakeven points, net premium
- **Edge Cases**: Zero prices, extreme values, precision handling

### 2. `strategies.test.ts` - Strategy Definition Validation (444 tests)
Validates all 83 strategy definitions:

- **Schema Validation**: All required fields present and correctly typed
- **Unique Constraints**: Unique IDs, slugs, and names
- **Leg Configuration**: Valid leg structures for each strategy type
- **Risk Level Validation**: Risk levels appropriate for strategy type
- **Description Accuracy**: Descriptions match strategy characteristics
- **Max Profit/Loss Descriptions**: Accurate documentation of risk/reward

### 3. `strategy-payoffs.test.ts` - Strategy-Specific Payoff Tests (471 tests)
Detailed payoff testing for each strategy type:

- **Single-Leg Strategies**: Long/short calls and puts
- **Stock + Option**: Covered call, protective put, collar
- **Vertical Spreads**: Bull/bear call/put spreads
- **Straddles & Strangles**: Long/short positions
- **Butterflies & Condors**: Complex multi-leg structures
- **Synthetic Positions**: Replication accuracy
- **Ratio Spreads & Backspreads**: Complex ratio structures
- **Directional Bias Verification**: Bullish/bearish/neutral confirmation
- **Payoff Symmetry**: Symmetric strategy validation

### 4. `greeks.test.ts` - Greeks Calculation Tests (59 tests)
Tests the options Greeks approximations:

- **Delta**: Call/put delta behavior, ITM/OTM characteristics
- **Gamma**: ATM maximum, expiration acceleration
- **Theta**: Time decay patterns for long/short positions
- **Vega**: Volatility sensitivity
- **Combined Positions**: Strategy-level Greeks aggregation
- **Edge Cases**: Extreme parameters handling

### 5. `calculator-integration.test.ts` - Integration Tests (888 tests)
Tests the full calculator workflow:

- **Legs to Options Conversion**: Strategy to options array
- **Premium Estimation**: Consistency and accuracy
- **Metrics for All Strategies**: Every strategy produces valid metrics
- **Payoff Curve Generation**: All strategies generate valid curves
- **Breakeven Accuracy**: Mathematical precision
- **Net Premium Accuracy**: Credit/debit calculation
- **Calculator Simulation**: End-to-end workflow validation

### 6. `advanced-strategies.test.ts` - Advanced Strategy Tests (90 tests)
Tests complex and specialized strategies:

- **Asymmetric Strategies**: Strip, Strap with biased payoff profiles
- **Guts Strategies**: ITM straddles with intrinsic value validation
- **Combo Strategies**: Jade Lizard, Seagull multi-leg structures
- **Broken Wing Butterfly**: Asymmetric butterfly validation
- **Put-Call Parity**: Synthetic position equivalence tests
- **Conversion/Reversal**: Arbitrage strategy validation
- **Box Spread**: Fixed payoff verification
- **Risk/Reward Ratios**: Defined-risk spread calculations
- **Boundary Conditions**: Exact strike price edge cases
- **Numerical Precision**: Large/small value handling
- **Scenario Stress Tests**: Market crash/rally simulations
- **Payoff Curve Continuity**: Smoothness validation

### 7. `premium-validation.test.ts` - Premium Estimation Tests (186 tests)
Validates premium estimation follows financial principles:

- **Intrinsic Value**: ITM options have at least intrinsic value
- **Time Value Distribution**: ATM options have highest time value
- **Premium Monotonicity**: Correct premium ordering by strike
- **Credit vs Debit Spreads**: Premium relationship validation
- **Extreme Strikes**: Deep ITM/OTM handling
- **Put-Call Relationship**: Parity validation
- **All Strategy Premiums**: Reasonableness for 83 strategies

## Running Tests

### Install Dependencies
```bash
cd options-learner
npm install
```

### Run All Tests
```bash
npm test
```

### Run Tests Once (No Watch)
```bash
npm run test:run
```

### Run with Coverage
```bash
npm run test:coverage
```

### Run with UI
```bash
npm run test:ui
```

### Run Specific Test File
```bash
npx vitest run payoff.test.ts
npx vitest run strategies.test.ts
npx vitest run strategy-payoffs.test.ts
npx vitest run greeks.test.ts
npx vitest run calculator-integration.test.ts
```

### Run Tests Matching Pattern
```bash
npx vitest run -t "Long Call"
npx vitest run -t "Iron Condor"
npx vitest run -t "Breakeven"
```

## Test Coverage Goals

| Category | Target Coverage |
|----------|-----------------|
| Payoff calculations | 100% |
| Strategy definitions | 100% |
| Metrics calculation | 100% |
| Greeks approximations | 100% |
| Calculator integration | 95%+ |

## Key Testing Patterns

### Payoff Formula Verification
For each strategy type, tests verify:
1. **Max Loss Point**: Payoff at worst-case scenario
2. **Max Profit Point**: Payoff at best-case scenario
3. **Breakeven Points**: Where P/L crosses zero
4. **Intermediate Points**: Linear interpolation between strikes

### Standard Test Parameters
- **Stock Price**: $100 (baseline)
- **Standard Premium**: Estimated via Black-Scholes approximation
- **Strike Offsets**: As defined in strategy.legs
- **Test Range**: ±40-50% from stock price

### Edge Cases Tested
- Zero stock price
- Very high stock prices (200%+)
- Zero premium scenarios
- High volatility scenarios
- Near-expiration scenarios
- Large quantity positions
- Decimal precision handling

## Adding New Tests

### For New Strategies
1. Add strategy to `strategies.ts`
2. Strategy will automatically be tested by:
   - Schema validation in `strategies.test.ts`
   - Sanity checks in `strategy-payoffs.test.ts`
   - Calculator simulation in `calculator-integration.test.ts`
3. Add specific payoff tests in `strategy-payoffs.test.ts` if needed

### For New Calculation Features
1. Add unit tests in `payoff.test.ts`
2. Add integration tests in `calculator-integration.test.ts`

## Interpreting Results

### Pass ✓
All calculations match expected financial mathematics.

### Fail ✗
- **Payoff mismatch**: Check the formula in `calculateOptionPayoff`
- **Metrics mismatch**: Check `calculateMetrics` logic
- **Greeks mismatch**: Check approximation formulas
- **Schema fail**: Check strategy definition in `strategies.ts`

## Mathematical References

### Option Payoff Formulas
- **Long Call**: max(S - K, 0) - Premium
- **Short Call**: Premium - max(S - K, 0)
- **Long Put**: max(K - S, 0) - Premium
- **Short Put**: Premium - max(K - S, 0)
- **Stock**: ±(S - Purchase Price) × Quantity

### Greeks Approximations (Simplified Black-Scholes)
- **Delta**: N(d1) for calls, N(d1) - 1 for puts
- **Gamma**: N'(d1) / (S × σ × √T)
- **Theta**: -(S × σ × N'(d1)) / (2√T) / 365
- **Vega**: S × √T × N'(d1) / 100

Where:
- d1 = [ln(S/K) + (σ²/2)T] / (σ√T)
- N(x) = cumulative normal distribution
- N'(x) = standard normal PDF
