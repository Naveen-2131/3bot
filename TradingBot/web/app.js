// Trading Bot Dashboard Controller
class BotDashboard {
    constructor() {
        this.isRunning = false;
        this.bots = {
            bot1: { trades: 0, profit: 0, status: 'Idle', pattern: [] },
            bot2: { trades: 0, profit: 0, status: 'Idle', pattern: [] },
            bot3: { trades: 0, profit: 0, status: 'Idle', pattern: [] }
        };
        this.totalTrades = 0;
        this.sessionProfit = 0;
        this.wins = 0;
        this.balance = 100;

        this.initializeElements();
        this.attachEventListeners();
        this.startSimulation();
    }

    initializeElements() {
        // Buttons
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');

        // Status
        this.statusDot = document.getElementById('statusDot');
        this.statusText = document.getElementById('statusText');

        // Stats
        this.totalTradesEl = document.getElementById('totalTrades');
        this.sessionProfitEl = document.getElementById('sessionProfit');
        this.winRateEl = document.getElementById('winRate');
        this.balanceEl = document.getElementById('balance');

        // Log
        this.logContainer = document.getElementById('logContainer');
    }

    attachEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.stopBtn.addEventListener('click', () => this.stop());
    }

    start() {
        this.isRunning = true;
        this.startBtn.disabled = true;
        this.stopBtn.disabled = false;
        this.statusDot.classList.add('active');
        this.statusText.textContent = 'Running';

        this.addLog('info', 'All bots started successfully!');
        this.addLog('success', 'Bot 1 (3x Pattern) - Active');
        this.addLog('success', 'Bot 2 (4x Pattern) - Active');
        this.addLog('success', 'Bot 3 (5x OddEven) - Active');

        // Activate bot cards
        document.querySelectorAll('.bot-card').forEach(card => {
            card.classList.add('active');
        });
    }

    stop() {
        this.isRunning = false;
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.statusDot.classList.remove('active');
        this.statusText.textContent = 'Stopped';

        this.addLog('warning', 'All bots stopped by user');

        // Deactivate bot cards
        document.querySelectorAll('.bot-card').forEach(card => {
            card.classList.remove('active');
        });

        // Reset bot statuses
        ['bot1', 'bot2', 'bot3'].forEach(botId => {
            document.getElementById(`${botId}Status`).textContent = 'Stopped';
        });
    }

    addLog(type, message) {
        const now = new Date();
        const time = now.toLocaleTimeString('en-US', { hour12: false });

        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.innerHTML = `
            <span class="log-time">${time}</span>
            <span class="log-message">${message}</span>
        `;

        this.logContainer.insertBefore(entry, this.logContainer.firstChild);

        // Keep only last 50 entries
        while (this.logContainer.children.length > 50) {
            this.logContainer.removeChild(this.logContainer.lastChild);
        }
    }

    updateBotStats(botId, data) {
        const bot = this.bots[botId];

        if (data.trades !== undefined) {
            bot.trades = data.trades;
            document.getElementById(`${botId}Trades`).textContent = data.trades;
        }

        if (data.profit !== undefined) {
            bot.profit = data.profit;
            const profitEl = document.getElementById(`${botId}Profit`);
            profitEl.textContent = `$${data.profit.toFixed(2)}`;
            profitEl.className = data.profit >= 0 ? 'value profit' : 'value loss';
        }

        if (data.status) {
            bot.status = data.status;
            document.getElementById(`${botId}Status`).textContent = data.status;
        }

        if (data.progress !== undefined) {
            document.getElementById(`${botId}Progress`).style.width = `${data.progress}%`;
        }

        if (data.progressText) {
            document.getElementById(`${botId}ProgressText`).textContent = data.progressText;
        }
    }

    updateGlobalStats() {
        this.totalTradesEl.textContent = this.totalTrades;

        const profitEl = this.sessionProfitEl;
        profitEl.textContent = `$${this.sessionProfit.toFixed(2)}`;
        profitEl.className = this.sessionProfit >= 0 ? 'stat-value profit' : 'stat-value loss';

        const winRate = this.totalTrades > 0 ? (this.wins / this.totalTrades * 100) : 0;
        this.winRateEl.textContent = `${winRate.toFixed(1)}%`;

        this.balanceEl.textContent = `$${this.balance.toFixed(2)}`;
    }

    simulateTrade(botId, botName, pattern, contractType) {
        if (!this.isRunning) return;

        const bot = this.bots[botId];
        const stake = botId === 'bot1' ? 0.35 : botId === 'bot2' ? 3.70 : 4.27;

        // Pattern detected
        this.addLog('info', `[${botName}] 🔥 Pattern detected: ${pattern}`);
        this.updateBotStats(botId, {
            status: 'Trading',
            progress: 50,
            progressText: `Executing ${contractType}...`
        });

        // Simulate trade execution
        setTimeout(() => {
            const willWin = Math.random() > 0.35; // 65% win rate
            const profit = willWin ? stake * 0.95 : -stake;

            bot.trades++;
            bot.profit += profit;
            this.totalTrades++;
            this.sessionProfit += profit;
            this.balance += profit;

            if (willWin) {
                this.wins++;
                this.addLog('success', `[${botName}] ✅ WIN! Profit: $${profit.toFixed(2)}`);
            } else {
                this.addLog('error', `[${botName}] ❌ LOSS: -$${Math.abs(profit).toFixed(2)}`);
            }

            this.updateBotStats(botId, {
                trades: bot.trades,
                profit: bot.profit,
                status: 'Active',
                progress: 100,
                progressText: willWin ? 'Last trade: WIN ✅' : 'Last trade: LOSS ❌'
            });

            this.updateGlobalStats();

            // Reset progress after 2 seconds
            setTimeout(() => {
                if (this.isRunning) {
                    this.updateBotStats(botId, {
                        progress: 0,
                        progressText: 'Waiting for pattern...'
                    });
                }
            }, 2000);
        }, 1500);
    }

    startSimulation() {
        // Simulate Bot 1 (3x pattern) - every 15-25 seconds
        setInterval(() => {
            if (this.isRunning) {
                const digit = Math.floor(Math.random() * 10);
                this.simulateTrade('bot1', 'Bot-1 [3x]', `3x [${digit}]`, 'DIGITDIFF');
            }
        }, Math.random() * 10000 + 15000);

        // Simulate Bot 2 (4x pattern) - every 20-35 seconds
        setInterval(() => {
            if (this.isRunning) {
                const digit = Math.floor(Math.random() * 10);
                this.simulateTrade('bot2', 'Bot-2 [4x]', `4x [${digit}]`, 'DIGITDIFF');
            }
        }, Math.random() * 15000 + 20000);

        // Simulate Bot 3 (5x oddeven) - every 25-40 seconds
        setInterval(() => {
            if (this.isRunning) {
                const digit = Math.floor(Math.random() * 10);
                const isOdd = digit % 2 !== 0;
                const contractType = isOdd ? 'DIGITEVEN' : 'DIGITODD';
                this.simulateTrade('bot3', 'Bot-3 [5x]', `5x [${digit}]`, contractType);
            }
        }, Math.random() * 15000 + 25000);

        // Update time every second
        setInterval(() => {
            if (this.isRunning) {
                // Simulate tick updates
                const randomBot = ['bot1', 'bot2', 'bot3'][Math.floor(Math.random() * 3)];
                const progress = Math.random() * 30;
                this.updateBotStats(randomBot, {
                    progress: progress,
                    progressText: 'Analyzing ticks...'
                });
            }
        }, 3000);
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    const dashboard = new BotDashboard();
    console.log('Trading Bot Dashboard Initialized');
});
