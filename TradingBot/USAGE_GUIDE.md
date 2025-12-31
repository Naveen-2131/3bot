# 🤖 Unified Multi-Strategy Trading Bot

## Quick Start

### Run the Test Bot
```bash
cd "c:\Users\Admin\.gemini\antigravity\scratch\movie-booking-app\client\src\services\New folder"
node simple_test.mjs
```

Then type:
- **`start`** - Start all 3 bots simultaneously
- **`status`** - Check current status of all bots
- **`stop`** - Stop all bots

## What This Bot Does

This unified bot runs **3 independent trading strategies** in a single process:

### 📊 Bot 1: 3x Pattern Detector
- **Detects**: 3 consecutive identical digits (e.g., `7-7-7`)
- **Action**: Trades DIGITDIFF (bets next digit will be different)
- **Stake**: $0.35
- **Take Profit**: $0.10
- **Stop Loss**: -$10
- **Cooldown**: 0.5 seconds

### 📊 Bot 2: 4x Pattern Detector
- **Detects**: 4 consecutive identical digits (e.g., `2-2-2-2`)
- **Action**: Trades DIGITDIFF (bets next digit will be different)
- **Stake**: $3.70
- **Take Profit**: $0.10
- **Stop Loss**: -$10
- **Cooldown**: 0.5 seconds

### 📊 Bot 3: 5x Odd/Even Reversal
- **Detects**: 5 consecutive identical digits (e.g., `9-9-9-9-9`)
- **Action**: 
  - If 5 odd digits → Trade DIGITEVEN
  - If 5 even digits → Trade DIGITODD
- **Stake**: $4.27
- **Martingale**: [0.35, 8.75]
- **Take Profit**: $1.00
- **Stop Loss**: -$50
- **Cooldown**: 60 seconds

## Files Included

| File | Description |
|------|-------------|
| `UnifiedBot.mjs` | Main bot with all 3 strategies (ES Module) |
| `simple_test.mjs` | Test runner with mock bot |
| `UnifiedBot.js` | CommonJS version (for non-ES projects) |
| `USAGE_GUIDE.md` | This file |

## Integration with Your Bot

### Option 1: ES Modules (Recommended)
```javascript
import UnifiedBot from './UnifiedBot.mjs';

const yourBot = new YourBotImplementation();
const strategy = new UnifiedBot();

strategy.onStart(yourBot);

// In your tick handler:
yourBot.on('tick', (tick) => {
    strategy.onTick(tick);
});
```

### Option 2: CommonJS
```javascript
const UnifiedBot = require('./UnifiedBot.js');

const yourBot = new YourBotImplementation();
const strategy = new UnifiedBot();

strategy.onStart(yourBot);

// In your tick handler:
yourBot.on('tick', (tick) => {
    strategy.onTick(tick);
});
```

## Bot Requirements

Your bot implementation must provide:

### 1. `buy(contractType, stake, duration, durationUnit, prediction)`
```javascript
async buy(contractType, stake, duration, durationUnit, prediction) {
    // contractType: 'DIGITDIFF', 'DIGITEVEN', or 'DIGITODD'
    // stake: Amount to bet
    // duration: Number of ticks/seconds
    // durationUnit: 't' for ticks, 's' for seconds
    // prediction: Digit number (0-9) or null for EVEN/ODD
    
    // Returns: { contract_id: 12345 }
}
```

### 2. `checkContract(contractId)`
```javascript
async checkContract(contractId) {
    // Returns: {
    //     contract_id: 12345,
    //     is_sold: true/false,
    //     profit: 1.23 or -0.35
    // }
}
```

### 3. Tick Stream
Your bot should call `strategy.onTick(tick)` for each price update:
```javascript
{
    quote: "587.23",
    epoch: 1234567890
}
```

## Example Output

```
╔═══════════════════════════════════════════════╗
║   UNIFIED BOT - ALL 3 STRATEGIES ACTIVE      ║
╚═══════════════════════════════════════════════╝

Bot-1 [3x]: $0.35 | 3x Pattern
Bot-2 [4x]: $3.7 | 4x Pattern
Bot-3 [5x]: $4.27 | 5x OddEven

[Bot-1 [3x]] 🔥 3x [7]
[Bot-1 [3x]] Trade #1 | ID: 1001
[Bot-1 [3x]] Closed. Profit: $0.33 | Session: $0.33
[Bot-1 [3x]] ✅ WIN! Reset

[Bot-2 [4x]] 🔥 4x [2]
[Bot-2 [4x]] Trade #1 | ID: 1002
[Bot-2 [4x]] Closed. Profit: $3.52 | Session: $3.52
[Bot-2 [4x]] 🎯 TAKE PROFIT! Cooldown...

[Bot-3 [5x]] ⚡ 5x [9] -> DIGITEVEN
[Bot-3 [5x]] Trade #1 | ID: 1003
```

## Configuration

Edit `UnifiedBot.mjs` to customize:

```javascript
// Strategy 1: 3x Pattern
this.bot1 = this.createStrategy(
    'Bot-1 [3x]',  // Name
    0.35,          // Base stake
    [0.35],        // Martingale sequence
    3,             // Pattern length
    0.10,          // Take profit
    -10,           // Stop loss
    500            // Cooldown (ms)
);
```

## Safety Features

✅ **Independent State**: Each bot has its own profit tracking  
✅ **Auto Cooldown**: Pauses after hitting profit/loss limits  
✅ **Balance Protection**: Won't trade if stake > balance  
✅ **Rate Limiting**: Minimum interval between trades  
✅ **Error Handling**: Gracefully handles failed trades  

## Auto-Start (Cloud Deployment)

Set environment variable:
```bash
export AUTO_START=true
node simple_test.mjs
```

The bot will start automatically without requiring the `start` command.

## Troubleshooting

### Bot not trading?
1. Check if you typed `start`
2. Verify tick data is being received
3. Check console for pattern detections

### Module errors?
- Use `.mjs` files for ES modules
- Use `.js` files for CommonJS
- Check your `package.json` for `"type": "module"`

### Balance issues?
- Ensure total stake ($8.32) < your balance
- Bot will auto-adjust stakes if needed
- Minimum stake is $0.35

## Capital Requirements

**Minimum Balance**: $8.32
- Bot 1: $0.35
- Bot 2: $3.70
- Bot 3: $4.27

**Recommended Balance**: $50+ for martingale safety

## Risk Warning

⚠️ **Trading involves significant risk**
- Use proper risk management
- Only trade with funds you can afford to lose
- Past performance doesn't guarantee future results
- Test thoroughly before live trading

## Support

For issues or questions:
1. Check the code comments in `UnifiedBot.mjs`
2. Review the original strategy files
3. Test with `simple_test.mjs` first

---

**Version**: 1.0  
**Last Updated**: 2025-12-31  
**License**: Use at your own risk
