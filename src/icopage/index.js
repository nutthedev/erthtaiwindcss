import { getConnection, getTransactions } from "../intereact/firebase";
import { navbar } from "../navbar";
import { box, formNumber } from "../web3/connect";
import { PRESALE } from "../web3/contract";
import { setupChart } from "./pricechart";

export function getCoutdownContext(contractInfo) {
    const startTime = contractInfo.startTime;
    const now = Math.floor(new Date() / 1000);
    if (now < startTime) { return /*html*/`Sales begins in:`; }
    if (now > startTime) { return /*html*/`Sale ending in:`; }
}

export function startCountdown(targetTimestamp, elementId) {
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
        el.innerHTML = /*html*/`
            ${days}
            <span class="title text-[12px]">DAYS</span>
            :
            ${hours}
            <span class="title text-[12px]">HOURS</span>
            :
            ${minutes}
            <span class="title text-[12px]">MINUTES</span>
        `;
    }
    update();
}

export function presale_content(connections, contractInfo, stageData) {
    const isPhase1 = Math.floor(new Date() / 1000) > 1764058829n;
    const round = (isPhase1) ? 1n : 0n;
    const rised = formNumber(contractInfo.totalRised, 18);
    const available = formNumber(contractInfo.available[round], 18);
    const percentage = Number(contractInfo.rised[round] + BigInt(50000e18)) * 100 / Number(stageData.hardcap[round] + BigInt(50000e18));
    const price = Number(stageData.hardcap[round]) / Number(stageData.supply[round]);
    const next = Number(stageData.hardcap[round + 1n]) / Number(stageData.supply[round + 1n]);
    const roundName = [
        "Genesis",
        "Early Bird",
        "Community",
        "Public",
        "Institution",
        "Overflow",
    ]
    return /*html*/`
        <div>
            <div class="max-w-6xl m-auto text-white grid sm:grid-cols-2 bg-black rounded-xl sm:px-2" style="background: url('/blurcoin.png') center/cover no-repeat, radial-gradient(circle, #001A07 0%, #000500 100%);">
                <div class="col-span-2 sm:col-span-1 py-2 pb-4 py-8 flex flex-col gap-4 ${(round==contractInfo.currentTier)?"":"sr-only"}">
                    <div class="" style="font-size: 2.5rem; line-height: 3rem; margin: 0 1.5rem; font-weight: 700;">
                        The Climate Vault Is Now Open
                    </div>
                    <div class="text-gray-400">
                        Join the ERTH Token Sale and Power verified carbon reduction projects worldwide.
                    </div>
                    <div class="bg-[#1A2926] bg-opacity-85 py-4 rounded-xl">
                        <span class="text-[#29E062]">Next Tier: Tier ${round + 1n}</span>
                        <div class="text-xl title-bold mt-4">${roundName[round + 1n]} : $${Number(next).toFixed(3)}</div>
                    </div>
                </div>
                <div class="col-span-2 sm:col-span-1 p-2 pb-4 py-8 flex flex-col gap-4 ${(round!=contractInfo.currentTier)?"":"sr-only"}">
                    <div class="" style="font-size: 2.5rem; line-height: 3rem; margin: 0 1.5rem; font-weight: 700;">
                        The Climate Vault Is Now Open
                    </div>
                    <div class="text-gray-400">
                        Join the ERTH Token Sale and Power verified carbon reduction projects worldwide.
                    </div>
                    <div class="bg-[#1A2926] bg-opacity-85 py-4 rounded-xl">
                        <span class="text-[#29E062]">
                            Tier ${round}: ${roundName[round]}
                            <br>Closed In 5 days!
                        </span>
                        <br><br>
                        <span>Next Tier Starts in:</span>
                        <div id="countdown" class="text-xl title-bold"></div>
                    </div>
                </div>
                <div class="col-span-2 sm:col-span-1 p-2 py-4">
                    <div class="p-4 rounded-xl border-custom-1 flex flex-col bg-black">
                        <span class="text-md text-green-500">
                            Current: Tier ${round} ( ${roundName[round]} )
                        </span>
                        <div class="text-3xl title-bold"></div>
                        <div class="flex justify-between items-center mt-4">
                            <div class="text-xl title-bold">
                                $${Number(rised).toLocaleString()}
                            </div>
                            <div class="text-[12px] sm:text-sm text-gray-400">
                                Sold From $${Number(available).toLocaleString()} available
                            </div>
                        </div>
                        <div class="flex w-full h-3 overflow-hidden font-sans text-xs font-medium rounded-full flex-start bg-gray-900 mt-4">
                            <div class="flex items-center justify-center w-[${percentage}%] h-full overflow-hidden text-white break-all bg-green-400 rounded-full"></div>
                        </div>
                        <div class="flex justify-between items-center mt-2">
                            <div class="text-start">
                                <div class="text-[12px] text-gray-200">Tier ${round}</div>
                                <div class="text-[10px] text-green-300">$${(price).toFixed(3)}</div>
                            </div>
                            <div class="text-start">
                                <div class="text-[12px] text-gray-200">Tier ${round + 1n}</div>
                                <div class="text-[10px] text-green-300">$${(next).toFixed(3)}</div>
                            </div>
                        </div>
                        <div class="flex justify-between items-center mt-4 text-sm">
                            <div class="text-gray-500">${Number(percentage).toFixed(2)}% funded</div>
                            <div class="text-white">${Number(connections.length + 90).toLocaleString()} WALLETS JOINED</div>
                        </div>
                    </div>
                    <div class="flex gap-4 mt-4">
                        <a class="bg-green-950 w-full rounded-3xl text-sm p-4 px-0 title" id="connectBTN" onclick="signIn()">Connect Wallet</a>
                        <a class="w-full rounded-3xl text-sm p-4 px-0 title border-custom" onclick="joinsale()" style="font-weight: 700; background: radial-gradient(circle, #005B1C 0%, #003E12 100%);">Join Sale</a>
                    </div>
                </div>
                <div class="col-span-2 w-full m-auto text-white grid grid-cols-2 sm:grid-cols-3 gap-0 p-2 border-t border-1 border-gray-400/20" style="padding-bottom: 0.75rem;">
                    <div class="text-start">
                        <span class="text-gray-500 text-xs">Min contribution:</span>
                        <span class="text-xs">50 USDT</span>
                    </div>
                    <div class="text-start">
                        <span class="text-gray-500 text-xs">Max per wallet:</span>
                        <span class="text-xs">100,000 USDT</span>
                    </div>
                    <div class="text-start">
                        <span class="text-gray-500 text-xs">Token price:</span>
                        <span class="text-xs">$${(price).toFixed(3)} / ERTH</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function forest_content() {
    return /*html*/`
        <div>
            <div class="max-w-6xl m-auto text-white p-2 sm:px-0 mt-4 grid sm:grid-cols-2 gap-4">
                <div class="flex flex-col bg-[url('/forest.jpg')] bg-cover bg-center text-start text-xl rounded-xl p-5 border-custom">
                    <div class="title-bold sm:text-3xl">A Decentralized Vault</div>
                    <div>| Carbon Credits and More</div>
                    <div class="text-sm mt-4">
                        ERTH is the world’s first blockchain-powered vault directly backed by verified carbon credit projects. 
                        <br><br>
                        Each ERTH Token represents participation in a transparent ecosystem funding reforestation, renewable energy, and carbon
                        capture initiatives. 
                        <br><br>
                        Our mission: turn environmental impact into a measurable, investable asset class.
                    </div>
                    <br>
                    <a class="w-full rounded-3xl p-4 title text-sm mt-auto" onclick="wppView()" style="background: radial-gradient(circle, #005B1C 0%, #003E12 100%);">White Paper</a>
                </div>
                <div class="text-start text-xl overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory touch-pan-auto bg-transparent">
                    <div class="flex sm:grid grid-cols-2 gap-2">
                        <div class="snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl p-4 grid grid-cols-4 gap-2" style="background: url('/feature_1.png') center/cover no-repeat, radial-gradient(circle, #001A07 0%, #000500 100%);">
                            <div class="col-span-3 flex flex-col gap-2 py-4">
                                <img src="/margin_1.svg" class="w-6 h-6" alt="">
                                <span class="title-bold">Intelligence</span>
                                <div class="text-sm text-gray-400">
                                AI models ensure that every carbon credit transaction is tracked, verified and optimized.
                                </div>
                            </div>
                        </div>
                        <div class="snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl p-4 grid grid-cols-4 gap-2" style="background: url('/feature_2.png') center/cover no-repeat, radial-gradient(circle, #001A07 0%, #000500 100%);">
                            <div class="col-span-3 flex flex-col gap-2 py-4">
                                <img src="/margin_2.svg" class="w-6 h-6" alt="">
                                <span class="title-bold">Transparency</span>
                                <div class="text-sm text-gray-400">
                                On-chain verification and public dashboard tracking every tonne offset.
                                </div>
                            </div>
                        </div>

                        <div class="snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl p-4 grid grid-cols-4 gap-2" style="background: url('/feature_3.png') center/cover no-repeat, radial-gradient(circle, #001A07 0%, #000500 100%);">
                            <div class="col-span-3 flex flex-col gap-2 py-4">
                                <img src="/margin_3.svg" class="w-6 h-6" alt="">
                                <span class="title-bold">Credibility</span>
                                <div class="text-sm text-gray-400">
                                Verified by global standards such as Gold Standard, Verra and I-Track. In addition to Thailand’s T-Ver standard.
                                </div>
                            </div>
                        </div>

                        <div class="snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl p-4 grid grid-cols-4 gap-2" style="background: url('/feature_4.png') center/cover no-repeat, radial-gradient(circle, #001A07 0%, #000500 100%);">
                            <div class="col-span-3 flex flex-col gap-2 py-4">
                                <img src="/margin_4.svg" class="w-6 h-6" alt="">
                                <span class="title-bold">Liquidity</span>
                                <div class="text-sm text-gray-400">
                                Seamless trading and retirement through BNB Smart Chain contracts.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function carbon_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700;">Simply own Carbon Credits</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-2 grid grid-cols-1 sm:grid-cols-3 gap-x-4 items-center">
                <div class="col-span-2 sm:col-span-1 flex flex-col text-center text-xl max-h-[50vh] sm:max-h-none overflow-hidden">
                    <img src="/phone2.png" class="m-auto w-full h-auto">
                </div>
                <div class="col-span-2 flex flex-col text-center text-xl gap-2">
                    <div class="bg-black border-custom rounded-3xl grid grid-cols-6 gap-4 py-2 h-100 overflow-hidden">
                        <div class="col-span-2 sm:col-span-1 flex flex-col gap-2 relative">
                            <div class="absolute left-[-50%] sm:left-[-50%] top-[-50%] h-40 w-40 font-bold flex items-center justify-center text-green-400" style="font-size: 128px;">1</div>
                        </div>
                        <div class="col-span-4 sm:col-span-5 flex flex-col gap-2 py-2 text-start">
                            <span class="title-bold" style="font-size: 16px;">Connect your wallet</span>
                            <div class="text-sm text-gray-400 w-full">
                                MetaMask, WalletConnect.
                            </div>
                        </div>
                    </div>
                    <div class="bg-black border-custom rounded-3xl grid grid-cols-6 gap-4 py-2 h-100 overflow-hidden">
                        <div class="col-span-2 sm:col-span-1 flex flex-col gap-2 relative">
                            <div class="absolute left-[-50%] sm:left-[-50%] top-[-50%] h-40 w-40 font-bold flex items-center justify-center text-green-400" style="font-size: 128px;">2</div>
                        </div>
                        <div class="col-span-4 sm:col-span-5 flex flex-col gap-2 py-2 text-start">
                            <span class="title-bold" style="font-size: 16px;">Stake BNB or USDT</span>
                            <div class="text-sm text-gray-400">
                                to participate.
                            </div>
                        </div>
                    </div>
                    <div class="bg-black border-custom rounded-3xl grid grid-cols-6 gap-4 py-2 h-100 overflow-hidden">
                        <div class="col-span-2 sm:col-span-1 flex flex-col gap-2 relative">
                            <div class="absolute left-[-50%] sm:left-[-50%] top-[-50%] h-40 w-40 font-bold flex items-center justify-center text-green-400" style="font-size: 128px;">3</div>
                        </div>
                        <div class="col-span-4 sm:col-span-5 flex flex-col gap-2 py-2 text-start">
                            <span class="title-bold" style="font-size: 16px;">Receive ERTH tokens</span>
                            <div class="text-sm text-gray-400">
                                after sale closure.
                            </div>
                        </div>
                    </div>
                    <div class="bg-black border-custom rounded-3xl grid grid-cols-6 gap-4 py-2 h-100 overflow-hidden">
                        <div class="col-span-2 sm:col-span-1 flex flex-col gap-2 relative">
                            <div class="absolute left-[-50%] sm:left-[-50%] top-[-50%] h-40 w-40 font-bold flex items-center justify-center text-green-400" style="font-size: 128px;">4</div>
                        </div>
                        <div class="col-span-4 sm:col-span-5 flex flex-col gap-2 py-2 text-start">
                            <span class="title-bold" style="font-size: 16px;">Track real-world assets</span>
                            <div class="text-sm text-gray-400">
                                via the ERTH Dashboard.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function whyjoin_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700;">Why Join Now</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-4 grid grid-cols-2 gap-4 full">
                <div class="h-full col-span-2 sm:col-span-1 text-start text-xl gap-4">
                    <div class="bg-black border-custom rounded-3xl p-4 gap-2 h-full">
                        <div class="flex flex-col gap-2 py-2">
                            <span class="title-bold flex items-center gap-2">
                                <img src="/icon_1.png" class="w-6 h-6">
                                <span>
                                    Market Context
                                </span>
                            </span>
                            <div class="text-sm">
                                Global carbon markets are projected to grow from under $300 billion today to over $1 trillion by 2030!
                            </div>
                            <div class="text-sm text-gray-400">
                                As governments and corporations accelerate decarbonization to meet 2030 and 2050 net-zero mandates. Regulatory pressure, carbon border taxes, and ESG reporting standards are driving unprecedented demand for verified carbon assets.
                            </div>
                        </div>
                    </div>
                </div>
                <div class="h-full col-span-2 sm:col-span-1 text-start text-xl gap-4">
                    <div class="bg-black border-custom rounded-3xl p-4 gap-2 h-full">
                        <div class="flex flex-col gap-2 py-2">
                            <span class="title-bold flex items-center gap-2">
                                <img src="/icon_2.png" class="w-6 h-6">
                                <span>
                                    ERTH’s Advantage
                                </span>
                            </span>
                            <div class="text-sm">
                                ERTH makes that trillion-dollar future acquirable right now!
                            </div>
                            <div class="text-sm text-gray-400">
                                Each ERTH token represents access to a diversified vault of verified carbon credits, giving investors exposure to the world’s most critical and fast-expanding asset class.
                            </div>
                        </div>
                    </div>
                </div>
                <div class="h-full col-span-2 sm:col-span-1 text-start text-xl gap-4">
                    <div class="bg-black border-custom rounded-3xl p-4 gap-2 h-full">
                        <div class="flex flex-col gap-2 py-2">
                            <span class="title-bold flex items-center gap-2">
                                <img src="/icon_3.png" class="w-6 h-6">
                                <span>
                                    Listing Plans
                                </span>
                            </span>
                            <div class="grid grid-cols-2 gap-2 py-2">
                                <div class="col-span-1 text-sm flex items-center gap-2">
                                    <div class="h-2 w-2 rounded-[360px] bg-green-300"></div>
                                    <span>PancakeSwap</span>
                                    <span class="text-gray-400">- T+7</span>
                                </div>
                                <div class="col-span-1 text-sm flex items-center gap-2">
                                    <div class="h-2 w-2 rounded-[360px] bg-green-300"></div>
                                    <span>BitMart</span>
                                    <span class="text-gray-400">- T+30</span>
                                </div>
                                <div class="col-span-1 text-sm flex items-center gap-2">
                                    <div class="h-2 w-2 rounded-[360px] bg-green-300"></div>
                                    <span>Top 10 CEX</span>
                                    <span class="text-gray-400">- T+60</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-span-2 sm:col-span-1 text-start text-xl gap-4">
                    <div class="bg-black border-custom rounded-3xl p-4 gap-2 h-full">
                        <div class="flex flex-col gap-2 py-2">
                            <span class="title-bold flex items-center gap-2">
                                <img src="/icon_4.png" class="w-6 h-6">
                                <span>
                                    Oversubscription Priority
                                </span>
                            </span>
                            <div class="text-sm text-gray-400">
                                Once the Vault reaches 100%, additional contributions enter a whitelisted overflow with priority access to next stage listings.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function impact_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700; line-height: 1.2">Impact Projects Powered by ERTH Token</div>
            <div class="text-sm text-gray-400 m-4 text-start sm:text-center">Upcoming pilot projects in development, pioneering the future of carbon markets.</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-4 grid grid-cols-1 gap-4">
                <div class="text-start text-xl overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory touch-pan-auto bg-transparent">
                    <div class="flex sm:grid grid-cols-3 gap-2">
                        <div class="relative snap-start shrink-0 w-[90%] sm:w-[100%] border border-2 border-green-400 rounded-3xl overflow-hidden grid grid-cols-1 gap-2 bg-black min-h-96">
                            <img src="/impact_1.png" class="aspect-square w-full object-cover">
                            <div class="absolute bg-black self-end text-center w-full p-4">
                                <div class="mx-auto text-start sm:text-center title-bold text-md">Carbon assets tokenization</div>
                                <div class="mt-2 text-start sm:text-center text-gray-400 text-sm">
                                    Creating liquid, transparent, and accessible digital assets from verified carbon credits.
                                </div>
                            </div>
                        </div>
                        <div class="relative snap-start shrink-0 w-[90%] sm:w-[100%] border border-2 border-green-400 rounded-3xl overflow-hidden grid grid-cols-1 gap-2 bg-black min-h-96">
                            <img src="/impact_2.png" class="aspect-square w-full object-cover">
                            <div class="absolute bg-black self-end text-center w-full p-4">
                                <div class="mx-auto text-start sm:text-center title-bold text-md">AI MRV for carbon projects</div>
                                <div class="mt-2 text-start sm:text-center text-gray-400 text-sm">
                                    Implementing advanced Monitoring, Reporting, and Verification systems for unmatched accuracy.
                                </div>
                            </div>
                        </div>
                        <div class="relative snap-start shrink-0 w-[90%] sm:w-[100%] border border-2 border-green-400 rounded-3xl overflow-hidden grid grid-cols-1 gap-2 bg-black min-h-96">
                            <img src="/impact_3.png" class="aspect-square w-full object-cover">
                            <div class="absolute bg-black self-end text-center w-full p-4">
                                <div class="mx-auto text-start sm:text-center title-bold text-md">Report and offset services</div>
                                <div class="mt-2 text-start sm:text-center text-gray-400 text-sm">
                                    Providing seamless solutions for corporations to track and neutralize their carbon footprint.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function team_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700;">Our Team</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-4 grid grid-cols-1 gap-4">
                <div class="text-start text-xl overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory touch-pan-auto bg-transparent">
                    <div class="flex sm:grid grid-cols-5 gap-2">
                        <div class="relative snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl overflow-hidden bg-black flex flex-col justify-start gap-4">
                            <img src="/team_5.png" class="aspect-square w-full max-w-[206px] mx-auto object-cover rounded-[360px]">
                            <div class="mx-auto text-center title text-sm text-green-400 flex flex-col justify-start min-h-16">
                                <span style="font-weight: 700;">Peeraphon Intuphuti (Kendo)</span>
                                <span class="text-white block">Founder & CEO, ERTH Token</span>
                            </div>
                            <div class="mx-4 text-start text-white text-xs items-start">
                                <li>ESG lecturer and waste upcycling entrepreneur (57,710 tCO₂e reduced)</li>
                                <li>Built and led a  15-project R&D portfolio with top Thai universities</li>
                                <li>Founder of multiple sustainability ventures and advocate for carbon transparency in ASEAN</li>
                            </div>
                        </div>
                        <div class="relative snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl overflow-hidden bg-black flex flex-col justify-start gap-4">
                            <img src="/team_1.jpg" class="aspect-square w-full max-w-[206px] mx-auto object-cover rounded-[360px]">
                            <div class="mx-auto text-center title text-sm text-green-400 flex flex-col justify-start min-h-16">
                                <span style="font-weight: 700;">Thomas Duckworth</span>
                                <span class="text-white block">U.S. Coast Guard Veteran, Philanthropist</span>
                            </div>
                            <div class="mx-4 text-start text-white text-xs items-start">
                                <li>Mechanical & business background: Harley-Davidson Master Mechanic, GM of DKP Trading</li>
                                <li>Active in crypto and carbon markets; launching prosthetics charity (US-Thailand, 2025)</li>
                                <li>Brother of U.S. Senator Tammy Duckworth — known for disciplined leadership and global reach</li>
                            </div>
                        </div>
                        <div class="relative snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl overflow-hidden bg-black flex flex-col justify-start gap-4">
                            <img src="/team_2.jpg" class="aspect-square w-full max-w-[206px] mx-auto object-cover rounded-[360px]">
                            <div class="mx-auto text-center title text-sm text-green-400 flex flex-col justify-start min-h-16">
                                <span style="font-weight: 700;">Oak Suwanvichit</span>
                                <span class="text-white block">Thai-American entrepreneur; Ex-Apple & Ex-T-Mobile executive</span>
                            </div>
                            <div class="mx-4 text-start text-white text-xs items-start">
                                <li>Founder of Suwan Ventures; Venture Partner at Dream Ventures</li>
                                <li>Operates across U.S. & Thailand, scaling ventures in F&B, clean tech, AI, and infrastructure</li>
                                <li>Brings deep investor networks, cross-border growth strategy, and long-term vision</li>
                            </div>
                        </div>
                        <div class="relative snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl overflow-hidden bg-black flex flex-col justify-start gap-4">
                            <img src="/team_3.jpg" class="aspect-square w-full max-w-[206px] mx-auto object-cover rounded-[360px]">
                            <div class="mx-auto text-center title text-sm text-green-400 flex flex-col justify-start min-h-16">
                                <span style="font-weight: 700;">Daniel Bertoli</span>
                                <span class="text-white block">General Partner, Kazea Capital</span>
                            </div>
                            <div class="mx-4 text-start text-white text-xs items-start">
                                <li>Partner, Quona Capital -led Fund 3 deals in Southeast Asia</li>
                                <li>Senior Advisor, Fintech AC Ventures</li>
                                <li>Co-Founder, KAST  (Stablecoin Neobank)</li>
                                <li>Ex-Consultant, McKinsey Singapore</li>
                                <li>Harvard Business School & Harvard Kennedy School (MBA-MPP)</li>
                            </div>
                        </div>
                        <div class="relative snap-start shrink-0 w-[90%] sm:w-[100%] border-custom rounded-3xl overflow-hidden bg-black flex flex-col justify-start gap-4">
                            <img src="/team_4.jpg" class="aspect-square w-full max-w-[206px] mx-auto object-cover rounded-[360px]">
                            <div class="mx-auto text-center title text-sm text-green-400 flex flex-col justify-start min-h-16">
                                <span style="font-weight: 700;">Chelsey N.</span>
                                <span class="text-white block">Exchange Strategy Advisor</span>
                            </div>
                            <div class="mx-4 text-start text-white text-xs items-start">
                                <li>Former leader at a Top-3 Crypto Centralized Exchanges</li>
                                <li>Launched and scaled South East Asia Operations</li>
                                <li>Led expansion of the EMEA markets </li>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function getSupplyRoundContent(index, price, max, text) {
    return /*html*/`
    <div class="grid grid-cols-3 gap-2 py-2 border-b border-1 border-gray-400/20">
        <div class="flex flex-col" style="line-height: 1.5;">
            <div class="text-gray-400 text-[10px] ${(price > 0.01) ? "sr-only" : ""}">Tier</div>
            <div class="text-white text-[12px]">${index}</div>
            <div class="text-green-400 text-[10px]">${text}</div>
        </div>
        <div class="flex flex-col text-center" style="line-height: 1.5;">
            <div class="text-gray-400 text-[10px] ${(price > 0.01) ? "sr-only" : ""}">Price</div>
            <div class="text-white text-[12px]">$${price}</div>
            <div></div>
        </div>
        <div class="flex flex-col text-end" style="line-height: 1.5;">
            <div class="text-gray-400 text-[10px] ${(price > 0.01) ? "sr-only" : ""}">Allocation</div>
            <div class="text-white text-[12px]">${(max).toLocaleString()}</div>
            <div class="text-gray-400 text-[10px]">tokens</div>
        </div>
    </div>
    `;
}

export function supply_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700;">Token Sale Details</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 h-full">
                <div class="h-full col-span-2 sm:col-span-1 text-start text-xl gap-4 h-full">
                    <div class="bg-black border-custom rounded-3xl p-4 gap-2 h-full">
                        ${getSupplyRoundContent("Tier 0", 0.010, 5000000, "Genesis")}
                        ${getSupplyRoundContent("Tier 1", 0.012, 8333333, "Early Bird")}
                        ${getSupplyRoundContent("Tier 2", 0.015, 20000000, "Community")}
                        ${getSupplyRoundContent("Tier 3", 0.018, 50000000, "Public")}
                        ${getSupplyRoundContent("Tier 4", 0.020, 90000000, "Institution")}
                    </div>
                </div>
                <div class="h-full col-span-2 sm:col-span-1 text-start text-xl gap-4">
                    <div class="bg-black border-custom rounded-3xl p-4 gap-2 h-full">
                        <div class="title-bold sm:text-3xl">Tier Growing & Supply</div>
                        <canvas id="ctx" class="mt-8 h-full"></canvas>
                    </div>
                </div>
            </div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-2 grid grid-cols-1 full">
                <div class="bg-black border-custom rounded-3xl p-3 gap-2 mt-2">
                    <div class="grid grid-cols-3 gap-2">
                        <div class="col-span-1 text-white text-sm text-start">Soft Cap</div>
                        <div class="col-span-2 text-white text-sm text-end" style="font-weight: 700;">$1,000,000</div>
                    </div>
                </div>
                <div class="bg-black border-custom rounded-3xl p-3 gap-2 mt-2">
                    <div class="grid grid-cols-3 gap-2">
                        <div class="col-span-1 text-white text-sm text-start">Hard Cap</div>
                        <div class="col-span-2 text-white text-sm text-end" style="font-weight: 700;">$3,150,000</div>
                    </div>
                </div>
                <div class="bg-black border-custom rounded-3xl p-3 gap-2 mt-2">
                    <div class="grid grid-cols-3 gap-2">
                        <div class="col-span-1 text-white text-sm text-start">Chain</div>
                        <div class="col-span-2 text-white text-sm text-end" style="font-weight: 700;">BNB Smart Chain (BEP-20)</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function summary_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700;">Summary</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-4 grid grid-cols-1 gap-4">
                <div class="text-start text-xl overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory touch-pan-auto bg-transparent">
                    <div class="flex sm:grid grid-cols-3 gap-2">
                        <div class="relative snap-start shrink-0 w-[75%] sm:w-[100%] border-custom rounded-3xl overflow-hidden bg-black p-4">
                            <img src="/summary_1.png" class="w-[120px] h-[140px]">
                            <div class="mx-4 text-start text-white text-sm mt-4">
                                <span class="text-green-400">Global carbon markets</span> are accelerating toward a <span class="text-green-400">Trillion-dollar</span> by 2030.
                                <br>Demand for verified <span class="text-white">carbon credits and services</span> continues to surge under ESG and compliance frameworks.
                            </div>
                        </div>
                        <div class="relative snap-start shrink-0 w-[75%] sm:w-[100%] border-custom rounded-3xl overflow-hidden bg-black p-4">
                            <img src="/summary_2.png" class="w-[120px] h-[140px]">
                            <div class="mx-4 text-start text-white text-sm mt-4">
                                <span class="text-green-400">Global team</span> brings deep expertise in climate finance, blockchain, and scaling impact ventures across ASEAN and the U.S.
                                <br>Backed by advisors from Apple, McKinsey, Harvard, Regional Funds and Top Global Exchange.
                            </div>
                        </div>
                        <div class="relative snap-start shrink-0 w-[75%] sm:w-[100%] border-custom rounded-3xl overflow-hidden bg-black p-4">
                            <img src="/summary_3.png" class="w-[160px] h-[140px]">
                            <div class="mx-4 text-start text-white text-sm mt-4">
                                <span class="text-green-400">Pilots and partners</span> from diverse sectors since launch.
                                <br>Backed by carbon asset tokenization, MRV intelligence, and offset services: ERTH transforms climate impact into a tangible, tradable digital asset.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function allocation_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700;">Token Supply Allocation</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-4 grid sm:grid-cols-3 gap-4">
                <div class="flex flex-col text-start text-xl rounded-xl p-4 border-custom" style="background: url('/blurcoin.png') center/cover no-repeat, radial-gradient(circle, #001A07 0%, #000500 100%);">
                    <img src="/ring.png" class="w-[75%] h-auto m-auto">
                    <div class="grid grid-cols-2 gap-x-4 sm:max-w-[100%] m-auto">
                        <div class="flex gap-2 items-center text-[12px]">
                            <div class="w-2 h-2 rounded-[360px] bg-green-400"></div>
                            <span>TGE: 17.3%</span>
                        </div>
                        <div class="flex gap-2 items-center text-[12px]">
                            <div class="w-2 h-2 rounded-[360px] bg-orange-400"></div>
                            <span>Seed: 3%</span>
                        </div>
                        <div class="flex gap-2 items-center text-[12px]">
                            <div class="w-2 h-2 rounded-[360px] bg-purple-400"></div>
                            <span>Liquidity: 19.7%</span>
                        </div>
                        <div class="flex gap-2 items-center text-[12px]">
                            <div class="w-2 h-2 rounded-[360px] bg-pink-400"></div>
                            <span>Ecosystem: 45%</span>
                        </div>
                        <div class="flex gap-2 items-center text-[12px]">
                            <div class="w-2 h-2 rounded-[360px] bg-blue-400"></div>
                            <span>Team & Partners: 10%</span>
                        </div>
                        <div class="flex gap-2 items-center text-[12px]">
                            <div class="w-2 h-2 rounded-[360px] bg-teal-400"></div>
                            <span>Community: 5%</span>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col bg-[url('/feature_3.png')] bg-cover bg-right text-start text-xl rounded-xl p-4 border-custom" style="background: url('/feature_3.png') center/cover no-repeat, radial-gradient(circle, #001A07 0%, #000500 100%); background-position-x: 80%;">
                    <div class="title-bold sm:text-3xl">Security & Transparency</div>
                    <div class="text-sm">Audited. Verified. Impact-Proof.</div>
                    <div class="mt-8 bg-green-950 rounded-xl flex gap-2 items-center justify-center text-xs py-4">
                        <img src="/tick.png" class="w-4 h-4">
                        Smart contract audited
                    </div>
                    <div class="mt-2 bg-green-950 rounded-xl flex gap-2 items-center justify-center text-xs py-4">
                        <img src="/tick.png" class="w-4 h-4">
                        Verification via Global Standard registries
                    </div>
                    <div class="mt-2 bg-green-950 rounded-xl flex gap-2 items-center justify-center text-xs py-4">
                        <img src="/tick.png" class="w-4 h-4">
                        Assets to be held in multi-signature vaults
                    </div>
                    <div class="text-gray-400 text-xs mt-8">
                        Every transaction, from token sale to carbon offset retirement, is recorded immutably on-chain. Our smart contracts are audited by leading firms to ensure complete fund and data integrity.
                    </div>
                </div>
                <div class="flex flex-col bg-[url('/space.png')] bg-cover bg-center text-start text-xl rounded-xl p-4 border-custom">
                    <div class="title-bold sm:text-3xl" style="font-size: 30px; font-weight: 700;">Roadmap Overview</div>
                    <img src="/roadmap.png" class="w-full h-auto p-4 pb-0">
                </div>      
            </div>
        </div>
    `;
}

export function faq_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700;">FAQ</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-2 grid grid-cols-1 items-center gap-2">
                <div class="bg-[#1A2926] rounded-3xl text-sm text-white transition-transform duration-300">
                    <input type="checkbox" id="faq1" class="peer hidden">
                    <label for="faq1" class="flex justify-between cursor-pointer px-4 py-6">
                        <span>When will I receive my ERTH tokens?</span>
                        <img src="/Vector.png" class="w-4 h-3 transition-transform duration-300 peer-checked:rotate-180">
                    </label>
                    <div class="hidden peer-checked:flex px-4 pb-6 text-gray-500">
                        You will receive ERTH tokens after the token distribution phase is completed.
                    </div>
                </div>
                <div class="bg-[#1A2926] rounded-3xl text-sm text-white transition-transform duration-300">
                    <input type="checkbox" id="faq2" class="peer hidden">
                    <label for="faq2" class="flex justify-between cursor-pointer px-4 py-6">
                        <span>What happens if the hard cap is exceeded?</span>
                        <img src="/Vector.png" class="w-4 h-3 transition-transform duration-300 peer-checked:rotate-180">
                    </label>
                    <div class="hidden peer-checked:flex px-4 pb-6 text-gray-500">
                        Overflow funds will be rolled into the next sale phase or refunded based on your preference.
                    </div>
                </div>
                <div class="bg-[#1A2926] rounded-3xl text-sm text-white transition-transform duration-300">
                    <input type="checkbox" id="faq3" class="peer hidden">
                    <label for="faq3" class="flex justify-between cursor-pointer px-4 py-6">
                        <span>Is ERTH a security token?</span>
                        <img src="/Vector.png" class="w-4 h-3 transition-transform duration-300 peer-checked:rotate-180">
                    </label>
                    <div class="hidden peer-checked:flex px-4 pb-6 text-gray-500">
                        No. ERTH is a utility token used to fund, track, and retire verified carbon credits.
                    </div>
                </div>
                <div class="bg-[#1A2926] rounded-3xl text-sm text-white transition-transform duration-300">
                    <input type="checkbox" id="faq4" class="peer hidden">
                    <label for="faq4" class="flex justify-between cursor-pointer px-4 py-6">
                        <span>Can I trade ERTH before exchange listing?</span>
                        <img src="/Vector.png" class="w-4 h-3 transition-transform duration-300 peer-checked:rotate-180">
                    </label>
                    <div class="hidden peer-checked:flex px-4 pb-6 text-gray-500">
                        Yes. Peer-to-peer swaps are possible after claim, with formal DEX listing announced in advance.
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function followus_content() {
    return /*html*/`
        <div class="mt-8">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center" style="font-size: 30px; font-weight: 700;">Follow us</div>
            <div class="text-sm text-gray-400 m-4 text-start sm:text-center">Learn more about our strategy, updates, new rates, and more.</div>
            <div class="max-w-6xl m-auto text-white px-2 sm:px-0 mt-2 grid grid-cols-3 items-center p-2">
                <a class="flex flex-col text-center text-xl w-[75%] ml-auto" rel="noopener noreferrer" onclick="gotosite(0)">
                    <div class="bg-[#1A2926] border border-green-600/20 rounded-3xl min-h-18 w-full overflow-hidden text-sm text-white text-start p-2 sm:p-4">
                        <img src="/x.png" class="w-[50%] max-w-16 h-auto ml-auto">
                        <span class="text-xs">Twitter</span>
                    </div>
                </a>
                <a class="flex flex-col text-center text-xl w-[75%] m-auto" rel="noopener noreferrer" onclick="gotosite(1)">
                    <div class="bg-[#1A2926] border border-green-600/20 rounded-3xl min-h-18 w-full overflow-hidden text-sm text-white text-start p-2 sm:p-4">
                        <img src="/tg.png" class="w-[50%] max-w-16 h-auto ml-auto">
                        <span class="text-xs">Telegram</span>
                    </div>
                </a>
                <a class="flex flex-col text-center text-xl w-[75%] mr-auto" rel="noopener noreferrer" onclick="gotosite(2)">
                    <div class="bg-[#1A2926] border border-green-600/20 rounded-3xl min-h-18 w-full overflow-hidden text-sm text-white text-start p-2 sm:p-4">
                        <img src="/openchat.png" class="w-[50%] max-w-16 h-auto ml-auto">
                        <span class="text-xs">Openchat</span>
                    </div>
                </a>
            </div>
        </div>
        <div class="sr-only">
            <div class="title-bold sm:text-3xl text-xl text-white m-4 text-start sm:text-center">Stay in touch</div>
            <div class="text-sm text-gray-400 m-4 text-start sm:text-center">We'll send you updates, news, and event notifications.</div>
        </div>
    `;
}

export async function render(wallet) {
    const safeWalletAddress = wallet?.address || box.ZERO;

    const presale = await box.createWeb3Contract(PRESALE, box.getCurrentRpc());

    const [ connections, transactions, getContractInfo, stageData ] = await Promise.all([
        getConnection(),
        getTransactions(),
        presale.methods.getContractInfo().call(),
        presale.methods.stageData().call()
    ]);

    console.log({ connections, transactions, getContractInfo });

    const app = document.querySelector('#app');
    app.innerHTML = /*html*/`
        ${navbar()}
        ${presale_content(connections, getContractInfo, stageData)}
        ${forest_content()}
        ${carbon_content()}
        ${whyjoin_content()}
        ${impact_content()}
        ${team_content()}
        ${allocation_content()}
        ${summary_content()}
        ${faq_content()}
        ${followus_content()}
        <br><br>
    `;

    setupChart("ctx",
        ['Start', 'Tier 0', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'],
        [0, 50000, 150000, 450000, 1350000, 3150000],
        ['Price: $0', 'Price: $0.01', 'Price: $0.012', 'Price: $0.015', 'Price: $0.018', 'Price: $0.020'],
    );

    startCountdown(1764058829n, `countdown`);
}