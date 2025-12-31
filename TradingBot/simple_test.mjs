/**
 * Simple Test for Unified Bot (ES Module)
 * Run: node simple_test.mjs
 */

import UnifiedBot from './UnifiedBot.mjs';

// Mock Bot for Testing
class MockBot {
    constructor() {
        this.balance = 100;
        this.contractId = 1000;
        this.contracts = new Map();
    }

    async buy(type, stake, duration, unit, prediction) {
        const id = this.contractId++;
        const willWin = Math.random() > 0.4; // 60% win
        const profit = willWin ? stake * 0.95 : -stake;

        this.contracts.set(id, {
            contract_id: id,
            is_sold: false,
            profit: profit
        });

        // Auto-close after 2 seconds
        setTimeout(() => {
            const c = this.contracts.get(id);
            if (c) {
                c.is_sold = true;
                this.balance += profit;
            }
        }, 2000);

        return { contract_id: id };
    }

    async checkContract(id) {
        return this.contracts.get(id) || null;
    }

    startTicks(strategy) {
        setInterval(() => {
            const price = (Math.random() * 100 + 500).toFixed(2);
            strategy.onTick({ quote: price, epoch: Date.now() });
        }, 1000);
    }
}

// Run
console.log('╔═══════════════════════════════════════════════╗');
console.log('║      UNIFIED BOT - SIMPLE TEST                ║');
console.log('╚═══════════════════════════════════════════════╝\n');

const bot = new MockBot();
const strategy = new UnifiedBot();

strategy.onStart(bot);
bot.startTicks(strategy);

console.log('Type "start" to begin all 3 bots');
console.log('Type "status" to check status');
console.log('Type "stop" to halt\n');
