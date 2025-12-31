import readline from 'readline';

/**
 * UNIFIED MULTI-STRATEGY BOT (ES Module Version)
 * Runs all 3 strategies in a single file
 * 
 * Strategy 1: 3x Consecutive Digits -> DIGITDIFF
 * Strategy 2: 4x Consecutive Digits -> DIGITDIFF  
 * Strategy 3: 5x Same Digit -> ODD/EVEN Reversal
 */

export default class UnifiedBot {
    constructor() {
        this.bot = null;
        this.isRunning = false;

        // Strategy 1: 3x Pattern
        this.bot1 = this.createStrategy('Bot-1 [3x]', 0.35, [0.35], 3, 0.10, -10, 500);

        // Strategy 2: 4x Pattern
        this.bot2 = this.createStrategy('Bot-2 [4x]', 3.7, [3.7], 4, 0.10, -10, 500);

        // Strategy 3: 5x OddEven
        this.bot3 = this.createStrategy('Bot-3 [5x]', 4.27, [0.35, 8.75], 5, 1.0, -50, 60000);

        this.setupConsole();
    }

    createStrategy(name, baseStake, martingaleStakes, patternLength, takeProfit, stopLoss, cooldown) {
        return {
            name,
            baseStake,
            stake: baseStake,
            martingaleStakes,
            martingaleLevel: 0,
            maxMartingaleLevel: martingaleStakes.length - 1,
            patternLength,
            duration: 1,
            durationUnit: 't',
            lastContractId: null,
            waitingForExit: false,
            tickHistory: [],
            minInterval: patternLength === 5 ? 2000 : 4000,
            lastTradeTime: 0,
            sessionProfit: 0,
            takeProfit,
            stopLoss,
            isInCooldown: false,
            cooldownDuration: cooldown,
            cooldownEndTime: null,
            tradeCount: 0
        };
    }

    setupConsole() {
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        this.rl.on('line', (input) => {
            const cmd = input.trim().toLowerCase();
            if (cmd === 'start') {
                if (!this.isRunning) {
                    this.isRunning = true;
                    console.log('\n╔═══════════════════════════════════════════════╗');
                    console.log('║   UNIFIED BOT - ALL 3 STRATEGIES ACTIVE      ║');
                    console.log('╚═══════════════════════════════════════════════╝');
                    console.log(`\n${this.bot1.name}: $${this.bot1.baseStake} | ${this.bot1.patternLength}x Pattern`);
                    console.log(`${this.bot2.name}: $${this.bot2.baseStake} | ${this.bot2.patternLength}x Pattern`);
                    console.log(`${this.bot3.name}: $${this.bot3.baseStake} | ${this.bot3.patternLength}x OddEven\n`);
                    this.resetAll();
                }
            } else if (cmd === 'stop') {
                this.isRunning = false;
                console.log('\n>>> ALL BOTS STOPPED <<<\n');
            } else if (cmd === 'status') {
                this.showStatus();
            }
        });
    }

    resetAll() {
        [this.bot1, this.bot2, this.bot3].forEach(s => {
            s.stake = s.baseStake;
            s.martingaleLevel = 0;
            s.lastContractId = null;
            s.waitingForExit = false;
            s.sessionProfit = 0;
            s.isInCooldown = false;
            s.tradeCount = 0;
            s.tickHistory = [];
        });
    }

    showStatus() {
        console.log('\n═══════════ STATUS ═══════════');
        [this.bot1, this.bot2, this.bot3].forEach(s => {
            console.log(`\n[${s.name}]`);
            console.log(`  Trades: ${s.tradeCount} | Profit: $${s.sessionProfit.toFixed(2)}`);
            console.log(`  Stake: $${s.stake} | Cooldown: ${s.isInCooldown ? 'YES' : 'NO'}`);
        });
        console.log('\n══════════════════════════════\n');
    }

    onStart(bot) {
        this.bot = bot;
        console.log('Unified Multi-Strategy Bot Ready');
        console.log('Commands: start, stop, status\n');

        if (process.env.AUTO_START === 'true') {
            this.isRunning = true;
            console.log('>>> AUTO-STARTED <<<');
        }
    }

    async onTick(tick) {
        if (!this.isRunning) return;

        const now = Date.now();
        const quoteStr = Number(tick.quote).toFixed(2);
        const digit = parseInt(quoteStr.slice(-1));

        // Process all 3 strategies
        await this.processBot(this.bot1, digit, now, 'DIGITDIFF');
        await this.processBot(this.bot2, digit, now, 'DIGITDIFF');
        await this.processBot(this.bot3, digit, now, 'ODDEVEN');
    }

    async processBot(s, digit, now, type) {
        // Cooldown check
        if (s.isInCooldown) {
            if (now >= s.cooldownEndTime) {
                console.log(`[${s.name}] Cooldown complete`);
                s.sessionProfit = 0;
                s.stake = s.baseStake;
                s.martingaleLevel = 0;
                s.isInCooldown = false;
                s.lastTradeTime = now;
            }
            return;
        }

        // Check previous contract
        if (s.lastContractId && s.waitingForExit) {
            const contract = await this.bot.checkContract(s.lastContractId);
            if (contract && contract.is_sold) {
                const profit = parseFloat(contract.profit);
                s.sessionProfit += profit;

                console.log(`[${s.name}] Closed. Profit: $${profit.toFixed(2)} | Session: $${s.sessionProfit.toFixed(2)}`);

                // Check limits
                if (s.sessionProfit >= s.takeProfit) {
                    console.log(`[${s.name}] 🎯 TAKE PROFIT! Cooldown...`);
                    s.isInCooldown = true;
                    s.cooldownEndTime = now + s.cooldownDuration;
                    s.waitingForExit = false;
                    s.lastContractId = null;
                    return;
                } else if (s.sessionProfit <= s.stopLoss) {
                    console.log(`[${s.name}] 🛑 STOP LOSS! Cooldown...`);
                    s.isInCooldown = true;
                    s.cooldownEndTime = now + s.cooldownDuration;
                    s.waitingForExit = false;
                    s.lastContractId = null;
                    return;
                }

                // Martingale
                if (profit > 0) {
                    console.log(`[${s.name}] ✅ WIN! Reset`);
                    s.stake = s.baseStake;
                    s.martingaleLevel = 0;
                } else {
                    s.martingaleLevel++;
                    if (s.martingaleLevel > s.maxMartingaleLevel) {
                        s.martingaleLevel = 0;
                    }
                    s.stake = s.martingaleStakes[s.martingaleLevel] || s.stake * 2;
                    console.log(`[${s.name}] ❌ LOSS. Next: $${s.stake.toFixed(2)}`);
                }

                s.lastContractId = null;
                s.waitingForExit = false;
                s.lastTradeTime = now;
            }
            return;
        }

        // Update history
        s.tickHistory.push(digit);
        if (s.tickHistory.length > 5) s.tickHistory.shift();

        // Rate limit
        if (now - s.lastTradeTime < s.minInterval) return;
        if (s.waitingForExit) return;

        // Pattern detection
        if (type === 'DIGITDIFF') {
            await this.checkDigitDiff(s, digit);
        } else if (type === 'ODDEVEN') {
            await this.checkOddEven(s, digit);
        }
    }

    async checkDigitDiff(s, digit) {
        if (s.tickHistory.length < s.patternLength) return;

        const last = s.tickHistory.slice(-s.patternLength);
        const first = last[0];
        const allSame = last.every(d => d === first);

        if (allSame) {
            console.log(`[${s.name}] 🔥 ${s.patternLength}x [${first}]`);
            s.tradeCount++;
            s.waitingForExit = true;

            try {
                const trade = await this.bot.buy('DIGITDIFF', s.stake, s.duration, s.durationUnit, first);
                if (trade && trade.contract_id) {
                    s.lastContractId = trade.contract_id;
                    console.log(`[${s.name}] Trade #${s.tradeCount} | ID: ${trade.contract_id}`);
                } else {
                    s.waitingForExit = false;
                }
            } catch (e) {
                console.error(`[${s.name}] Buy failed:`, e.message);
                s.waitingForExit = false;
            }
        }
    }

    async checkOddEven(s, digit) {
        if (s.tickHistory.length < 5) return;

        const last5 = s.tickHistory.slice(-5);
        const first = last5[0];
        const allSame = last5.every(d => d === first);

        if (allSame) {
            const isOdd = first % 2 !== 0;
            const contractType = isOdd ? 'DIGITEVEN' : 'DIGITODD';

            console.log(`[${s.name}] ⚡ 5x [${first}] -> ${contractType}`);
            s.tradeCount++;
            s.waitingForExit = true;

            try {
                const trade = await this.bot.buy(contractType, s.stake, s.duration, s.durationUnit, null);
                if (trade && trade.contract_id) {
                    s.lastContractId = trade.contract_id;
                    console.log(`[${s.name}] Trade #${s.tradeCount} | ID: ${trade.contract_id}`);
                } else {
                    s.waitingForExit = false;
                }
            } catch (e) {
                console.error(`[${s.name}] Buy failed:`, e.message);
                s.waitingForExit = false;
            }
        }
    }
}
