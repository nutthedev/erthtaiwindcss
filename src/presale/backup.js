import { getConnection, getTransactions } from "../intereact/firebase";
import { navbar } from "../navbar/backup";
import { box, formNumber, shortAddress, timestampToUTC } from "../web3/connect";
import { PRESALE } from "../web3/contract";

function startCountdown(targetTimestamp, elementId) {
    targetTimestamp = Number(targetTimestamp * 1000n);
    const el = document.getElementById(elementId);
    const timer = setInterval(update, 1000);
    function update() {
        const now = Date.now();
        const diff = targetTimestamp - now;
        if (diff <= 0) {
            el.innerHTML = /*html*/`<span class="text-gray-400/50">00:00:00</span>`;
            clearInterval(timer);
            return;
        }
        const days = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(1, '0');
        const hours = String(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
        const minutes = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        const seconds = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
        if (days > 3) {
            el.innerHTML = /*html*/`${days}:${hours}:${minutes}:${seconds}`;
        } else {
            el.innerHTML = /*html*/`${days}:${hours}:${minutes}:${seconds}`;
        }
    }
    update();
}

function getCoutdownContext(contractInfo) {
    const startTime = contractInfo.startTime;
    const now = Math.floor(new Date() / 1000);
    if (now < startTime) { return /*html*/`Sale Starts in`; }
    if (now > startTime) { return /*html*/`Sale Ending in`; }
}

export function phone(context) {
    return /*html*/`
        <div class="relative m-auto [filter:drop-shadow(0_0_8px_#86efac)] w-[250px] h-[500px] rounded-[40px] bg-black border-[6px] border-gray-800 shadow-2xl overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white flex flex-col justify-between">
                <div class="bg-gray-900 text-white p-4 rounded-xl shadow-lg w-full h-full">
                    <div class="flex justify-between items-center text-xs text-gray-300">
                        <span>9:41</span>
                        <div class="flex gap-1 items-center">
                            <div class="w-2 h-2 bg-green-400 rounded-full"></div>
                            <div class="w-2 h-2 bg-yellow-400 rounded-full"></div>
                            <div class="w-2 h-2 bg-red-400 rounded-full"></div>
                        </div>
                    </div>
                    <br>
                    <h2 class="text-xl font-bold mb-2 flex items-center gap-2">
                        <img src="/logo.png" class="w-4 h-4">
                        Balance
                    </h2>
                    <div class="text-3xl font-semibold">2,670,272 ERTH</div>
                    <div class="text-sm text-gray-400">$58,746.24</div>
                    <div class="mt-2 text-green-400">+0.07007 ERTH today</div>
                    <div class="flex justify-between mt-4 text-xs text-gray-400">
                        <span>APY %</span>
                        <div class="space-x-2">
                        <button class="px-2 py-1 bg-gray-800 rounded">1H</button>
                        <button class="px-2 py-1 bg-gray-800 rounded">1D</button>
                        <button class="px-2 py-1 bg-gray-800 rounded">1W</button>
                        </div>
                    </div>
                    <div class="mt-4">
                        <button class="text-sm text-blue-400">Hide Details</button>
                    </div>
                    <div class="mt-4">
                        <h3 class="text-sm font-semibold mb-1">My Assets</h3>
                        <div class="flex justify-between text-sm">
                            <span>BTC</span><span>0.042407</span>
                        </div>
                        <div class="flex justify-between text-sm text-gray-400">
                            <span>USDT</span><span>0.000000</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function latestTxList(transactions) {
    let list = /*html*/``;
    for (let i = 0; i < 10; i++) {
        if (transactions[i]) {
            const e = transactions[i];
            list += /*html*/`
                <div class="grid grid-cols-6 gap-2 text-xs text-gray-600 border border-green-400/20 p-2 bg-green-50/20 rounded-md ${(i == 0) ? "animate-slide-fade-in" : ""}">
                    <span class="col-span-2 md:col-span-1">
                        🟢 <span class="text-green-800">${shortAddress(e.value.account)}</span>
                    </span>
                    <span class="col-span-4 md:col-span-2">
                        Spend <span class="text-green-800">$${formNumber(e.value.amountIn, 18, 2)}</span>
                        For <span class="text-green-800">${formNumber(e.value.amountOut, 21, 1)}K ERTH</span>
                    </span>
                    <span class="col-span-6 md:col-span-2">
                        Timestamp: <span class="text-blue-800">${timestampToUTC(e.timestamp).full}</span>
                        <a style="cursor: pointer;" onclick="explorerView('${e.transactionHash}')">↗️</a>
                    </span>
                </div>
            `;
        }
    }

    return /*html*/`
        <div class="border border-1 border-gray-400/50 p-4 py-3 rounded-xl mt-8 h-full">
            <div class="text-gray-600 flex items-center gap-2 flex items-center pb-2 mb-2">
                <div class="bg-gray-900 h-2 w-2"></div>
                Latest Transactions:
            </div>
            <div class="flex flex-col gap-1 text-start text-xs">
                ${(list) ? list : "Not Have Any Transactions"}
            </div>
        </div>
    `;
}

export function presaleContent(contractInfo, connections) {
    const showProgress = [
        (contractInfo.currentRound >= 0),
        (contractInfo.currentRound >= 1),
        (contractInfo.currentRound >= 2),
        (contractInfo.currentRound >= 3),
        (contractInfo.currentRound >= 4)
    ];
    return /*html*/`
        <div class="max-w-7xl mx-auto p-2 md:p-4">
            <div class="w-full bg-gray-900 text-white rounded-xl grid grid-cols-8">
                <div class="col-span-8 lg:col-span-5 flex flex-col md:text-start justify-between p-4 md:p-8">
                    <div class="text-md md:text-lg">
                        <div class="text-3xl md:text-6xl text-green-300 font-semibold mb-4">Join ERTH Token</div>
                        <div class="mt-2">
                            $ERTH powers the world’s first on-chain climate vault — funding real carbon impact through AI, transparency, and tokenized incentives.
                        </div>
                    </div>
                    <div class="grid grid-cols-6 mt-8">
                        <div class="col-span-6 md:col-span-2 text-start">
                            <div class="text-green-300 text-sm">${getCoutdownContext(contractInfo)}:</div>
                            <div class="text-3xl md:text-4xl font-semibold [filter:drop-shadow(0_0_8px_#86efac)]" id="countdown_1">00:00:00:00</div>
                            <div class="text-green-300 text-sm mt-2">Account Connected:</div>
                            <div class="text-lg md:text-xl [filter:drop-shadow(0_0_8px_#86efac)]">${connections.length} Wallet(s)</div>
                        </div>
                        <div class="col-span-6 md:col-span-4 text-start mt-8 md:mt-0">
                            <div class="text-green-300 text-sm">Funding Progress:</div>
                            <div class="relative h-2 rounded bg-gray-700 overflow-hidden mt-2 border border-1 border-green-300/20">
                                <div class="absolute left-0 top-0 h-full ${(showProgress[0]) ? "bg-green-800" : "sr-only"}" style="width: 6.67%"></div>
                                <div class="absolute left-[6.67%] top-0 h-full ${(showProgress[1]) ? "bg-green-700" : "sr-only"}" style="width: 26.67%"></div>
                                <div class="absolute left-[33.33%] top-0 h-full ${(showProgress[2]) ? "bg-green-600" : "sr-only"}" style="width: 36.67%"></div>
                                <div class="absolute left-[70%] top-0 h-full ${(showProgress[3]) ? "bg-green-400" : "sr-only"}" style="width: 20%"></div>
                                <div class="absolute left-[90%] top-0 h-full ${(showProgress[4]) ? "bg-green-300" : "sr-only"}" style="width: 10%"></div>
                            </div>
                            <div class="relative text-[10px] mt-2">
                                <div class="absolute left-0 text-center">Tier 1<br><span class="text-green-300">0.015</span><br>10M</span></div>
                                <div class="absolute left-[6.67%] text-center">Tier 2<br><span class="text-green-300">0.018</span><br>40M</div>
                                <div class="absolute left-[33.33%] text-center">Tier 3<br><span class="text-green-300">0.02</span><br>55M</div>
                                <div class="absolute left-[70%] text-center">Tier 4<br><span class="text-green-300">0.022</span><br>30M</div>
                                <div class="absolute left-[90%] text-center">Tier 5<br><span class="text-green-300">0.025</span><br>15M</div>
                            </div>
                        </div>
                        
                    </div>
                    <div class="flex items-center mt-16">
                        <div class="bg-green-300 h-2 w-2 rounded-xl mr-2"></div>
                        <span class="text-xs text-gray-400">
                            Read More ERTH Token Document
                            <a onclick="wppView()" style="cursor: pointer;" class="text-xs text-green-300 underline">Click Here</a>
                        </span>
                    </div>
                </div>
                <div class="hidden lg:flex col-span-8 lg:col-span-3 flex justify-center items-center bg-center bg-cover">
                    <img src="/spining.gif" class="block w-full h-auto [filter:drop-shadow(0_0_8px_#86efac)] transition"/>
                </div>
            </div>
        </div>
    `;
}

export function buyContent(contractInfo, transactions) {
    console.log({ contractInfo });
    const price = [
        "Price:  $" + (Number(contractInfo.rounds[0].hardcap) / Number(contractInfo.rounds[0].supply)).toFixed(3),
        "Price:  $" + (Number(contractInfo.rounds[1].hardcap) / Number(contractInfo.rounds[1].supply)).toFixed(3),
        "Price:  $" + (Number(contractInfo.rounds[2].hardcap) / Number(contractInfo.rounds[2].supply)).toFixed(3),
        "Price:  $" + (Number(contractInfo.rounds[3].hardcap) / Number(contractInfo.rounds[3].supply)).toFixed(3),
        "Price:  $" + (Number(contractInfo.rounds[4].hardcap) / Number(contractInfo.rounds[4].supply)).toFixed(3),
        "Final Round"
    ];
    const currentRound = contractInfo.currentRound;
    return /*html*/`
        <div class="max-w-7xl mx-auto p-2 md:p-4">
            <div class="w-full grid grid-cols-8 gap-4">
                <div class="col-span-8 md:col-span-5 flex flex-col md:text-start justify-start rounded-xl mt-8 md:mt-0">
                    <div class="text-xl md:text-3xl font-semibold">
                        Funding ERTH's Regeneration
                    </div>
                    <div class="mt-2">Invest in a system where every token helps clean the air — and shows you exactly how.</div>
                    ${latestTxList(transactions)}
                </div>
                <div class="col-span-8 md:col-span-3 flex flex-col md:text-start justify-between bg-gray-900  p-4 md:p-8 rounded-xl">
                    <div class="text-green-300 text-center flex items-center justify-center">
                        Join ERTH Token Sale Now
                    </div>
                    <hr class="opacity-20 my-4">
                    <div class="text-center text-gray-400 text-xs">Total Rised</div>
                    <div class="text-lg md:text-2xl text-center text-white my-4 bg-gray-800 p-3 rounded-md border border-green-300/20">
                        <span class="[filter:drop-shadow(0_0_8px_#86efac)]">
                            $${Number(formNumber(contractInfo.totalRised, 18, 0)).toLocaleString()} / $${Number(formNumber(contractInfo.totalHardcap, 18, 0)).toLocaleString()}
                        </span>
                    </div>
                    <div class="text-center text-gray-400 text-xs flex items-center">
                        <hr class="opacity-20 my-4 w-[20%]">
                        <span class="w-full">
                            Round ${currentRound + 1n}: $${Number(formNumber(contractInfo?.rounds[currentRound].rised, 18, 2)).toLocaleString()} / $${Number(formNumber(contractInfo?.rounds[currentRound].hardcap, 18, 2)).toLocaleString()}
                        </span>
                        <hr class="opacity-20 my-4 w-[20%]">
                    </div>
                    <div class="flex justify-between text-green-300 text-[10px]">
                        <span class="text-[10px]">${price[contractInfo.currentRound]}</span>
                        <span class="text-[10px]">${price[contractInfo.currentRound + 1n]}</span>
                    </div>
                    <div class="text-white text-sm text-center mt-4">${getCoutdownContext(contractInfo)}: <span class="font-semibold text-white text-sm text-center" id=countdown_2>00:00:00</span></div>
                    
                    <div class="text-gray-400 text-xs text-start mt-8">Input Amount To Contribute</div>
                    <div class="relative w-full mt-2">
                        <input type="phone" id="input" placeholder="0.00" class="w-full px-4 py-2 bg-gray-800 text-sm text-white placeholder-gray-400 border border-gray-700 rounded-md shadow-md outline-none focus:outline-none focus:ring-0 focus:border-gray-700"/>
                        <div class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                            <div class="flex items-center gap-1 text-xs">
                                <img src="/tether.svg" class="w-4 h-4"> USDT
                            </div>
                        </div>
                    </div>
                    <hr class="opacity-20 my-4">
                    <button onclick="buy(${contractInfo.currentRound})" class="bg-green-300 text-white p-2 px-3 rounded-md text-sm">
                        Contribute
                    </button>
                    <div class="flex items-center mt-4">
                        <div class="bg-green-300 h-2 w-2 rounded-xl mr-2"></div>
                        <span class="text-xs text-gray-400">
                            Read More ERTH Token Document
                            <a onclick="wppView()" style="cursor: pointer;" class="text-xs text-green-300 underline">Click Here</a>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function featureContent() {
    return /*html*/`
        <div class="max-w-7xl mx-auto p-2 md:p-4">
            <div class="w-full grid grid-cols-8 gap-4 flex items-center">
                <div class="col-span-8 md:col-span-3 flex flex-col md:text-start justify-start rounded-xl mt-8 md:mt-0">
                    ${phone()}
                </div>
                <div class="col-span-8 md:col-span-5 flex flex-col md:text-start justify-start rounded-xl mt-8 md:mt-0">
                    <div class="text-xl md:text-3xl font-semibold">
                        The Solution: ERTH Coin
                    </div>
                    <div class="mt-2 text-gray-700">
                        Carbon markets today are opaque, fragmented, and vulnerable to greenwashing.
                        Individuals and small organizations lack access to credible carbon credit
                        projects. Meanwhile, funding for high-quality carbon reduction research and
                        projects remains scarce and misallocated. ERTH addresses this by creating a
                        transparent, tokenized, and mission-driven climate fund.
                    </div>
                    <div class="w-full grid grid-cols-2 gap-4 mt-4">
                        <div class="col-span-2 md:col-span-1 border border-1 border-gray-400/50 bg-gray-900 p-4 rounded-2xl text-green-50 text-center">
                            <div class="font-semibold flex items-start justify-between gap-2">
                                Vault AI <img src="/server.svg" class="w-8 h-8">
                            </div>
                            <hr class="opacity-20 my-2 border-gray-50">
                            <div class="text-gray-400 text-sm min-h-12">Tracks, verifies, and reports carbon credit activity in real time.</div>
                        </div>
                        <div class="col-span-2 md:col-span-1 border border-1 border-gray-400/50 bg-gray-900 p-4 rounded-2xl text-green-50 text-center">
                            <div class="font-semibold flex items-start justify-between gap-2">
                                Offset AI Agent <img src="/proc.svg" class="w-8 h-8">
                            </div>
                            <hr class="opacity-20 my-2 border-gray-50">
                            <div class="text-gray-400 text-sm min-h-12">Allocates funding to high-impact carbon projects using smart matching.</div>
                        </div>
                        <div class="col-span-2 md:col-span-1 border border-1 border-gray-400/50 bg-gray-900 p-4 rounded-2xl text-green-50 text-center">
                            <div class="font-semibold flex items-start justify-between gap-2">
                                Real Utility <img src="/recycle.svg" class="w-8 h-8">
                            </div>
                            <hr class="opacity-20 my-2 border-gray-50">
                            <div class="text-gray-400 text-sm min-h-12">Seed funds go directly toward retiring certified credits (TGO, Gold Standard) and launching next-gen climate infrastructure.</div>
                        </div>
                        <div class="col-span-2 md:col-span-1 border border-1 border-gray-400/50 bg-gray-900 p-4 rounded-2xl text-green-50 text-center">
                            <div class="font-semibold flex items-start justify-between gap-2">
                                Value-Backed <img src="/bio.svg" class="w-8 h-8">
                            </div>
                            <hr class="opacity-20 my-2 border-gray-50">
                            <div class="text-gray-400 text-sm min-h-12">Token demand is driven by vault growth, credit scarcity, and rising climate action needs.</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function phoneContent() {
    return /*html*/`
        <div class="max-w-7xl mx-auto p-2 md:p-4">
            <div class="w-full grid grid-cols-8 gap-4">
                <div class="col-span-8 md:col-span-5 flex flex-col md:text-start justify-start rounded-xl ">
                    <div class="text-xl md:text-3xl font-semibold">
                        The Solution: ERTH Coin
                    </div>
                    <div class="mt-2">
                        Carbon markets today are opaque, fragmented, and vulnerable to greenwashing.
                        Individuals and small organizations lack access to credible carbon credit
                        projects. Meanwhile, funding for high-quality carbon reduction research and
                        projects remains scarce and misallocated. ERTH addresses this by creating a
                        transparent, tokenized, and mission-driven climate fund.
                    </div>
                </div>
                <div class="col-span-8 md:col-span-3 flex flex-col md:text-start justify-start rounded-xl ">
                </div>
            </div>
        </div>
    `;
}

export async function render(wallet) {
    const safeWalletAddress = wallet?.address || box.ZERO;

    const presale = await box.createWeb3Contract(PRESALE, box.getCurrentRpc());

    const [connections, transactions, contractInfo] = await Promise.all([
        getConnection(),
        getTransactions(),
        presale.methods.contractInfo().call()
    ]);

    console.log({ connections, transactions, contractInfo });

    const app = document.querySelector('#app');
    app.innerHTML = /*html*/`
        ${navbar()}
        ${presaleContent(contractInfo, connections)}
        ${featureContent()}
        ${buyContent(contractInfo, transactions)}
    `;

    const now = Math.floor(new Date() / 1000);
    const specificTime = (now < contractInfo.startTime) ? contractInfo.startTime : contractInfo.endTime;
    startCountdown(specificTime, `countdown_1`);
    startCountdown(specificTime, `countdown_2`);
}