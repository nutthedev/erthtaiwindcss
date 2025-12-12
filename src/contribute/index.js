import { getCoutdownContext, startCountdown, supply_content } from "../icopage";
import { setupChart } from "../icopage/pricechart";
import { getConnection, getTransactions } from "../intereact/firebase";
import { navbar } from "../navbar";
import { box, formNumber, shortAddress, timestampToUTC } from "../web3/connect";
import { PRESALE, SNAPSHOT } from "../web3/contract";

let latestBuy = 0;

export function latestTxList(transactions) {
    let list = /*html*/``;
    for (let i = 0; i < 10; i++) {
        if (transactions[i]) {
            const e = transactions[i];
            if (i==0) { latestBuy = e.timestamp; }
            console.log({ e });
            list += /*html*/`
                <div class="grid grid-cols-6 gap-2 text-xs text-white border border-green-400/20 p-2 rounded-md ${(i == 0) ? "animate-slide-fade-in" : ""}">
                    <span class="col-span-6 sm:col-span-2">
                        🟢 <span class="text-green-300">${shortAddress(e.value.account)}</span>
                    </span>
                    <span class="col-span-6 sm:col-span-2">
                        Spend <span class="text-orange-300">$${formNumber(e.value.amountIn, 18, 2)}</span>
                        For <span class="text-orange-300">${formNumber(e.value.amountOut, 21, 1)}K ERTH</span>
                    </span>
                    <span class="col-span-6 sm:col-span-2">
                        <span class="text-blue-400">${timestampToUTC(e.timestamp).full}</span>
                        <a style="cursor: pointer;" onclick="explorerView('${e.transactionHash}')">↗️</a>
                    </span>
                </div>
            `;
        }
    }

    return /*html*/`
        <div class="bg-black border border-1 border-green-400 p-4 py-3 rounded-xl h-full">
            <div class="text-gray-600 flex items-center gap-2 flex items-center pb-2 mb-2">
                <div class="bg-green-400 h-2 w-2"></div>
                Latest Transactions:
            </div>
            <div class="flex flex-col gap-1 text-start text-xs text-white">
                ${(list) ? list : "Not Have Any Transactions"}
            </div>
        </div>
    `;
}

export function buyContent(contractInfo, transactions, stageData, balance) {
    console.log({ contractInfo });
    const price = [
        "$" + (Number(stageData.hardcap[0]) / Number(stageData.supply[0])).toFixed(3),
        "$" + (Number(stageData.hardcap[1]) / Number(stageData.supply[1])).toFixed(3),
        "$" + (Number(stageData.hardcap[2]) / Number(stageData.supply[2])).toFixed(3),
        "$" + (Number(stageData.hardcap[3]) / Number(stageData.supply[3])).toFixed(3),
        "$" + (Number(stageData.hardcap[4]) / Number(stageData.supply[4])).toFixed(3),
        "Final Round"
    ];
    const roundName = [
        "Genesis",
        "Early Bird",
        "Community",
        "Public",
        "Institution",
        "Overflow",
    ]
    const isPhase1 = Math.floor(new Date() / 1000) > 1764058829n;
    const currentRound = (isPhase1) ? 1n : 0n;
    return /*html*/`
    <div>
        <div class="max-w-6xl mx-auto p-2 sm:p-4">
            <div class="w-full grid grid-cols-8 gap-4">
                <div class="col-span-8 sm:col-span-3 flex flex-col sm:text-start justify-between bg-black border border-1 border-green-400  p-4 sm:p-8 rounded-xl" style="background: url('/blurcoin.png') center/cover no-repeat, radial-gradient(circle, #001A07 0%, #000500 100%);">
                    <div class="text-green-400 text-center flex items-center justify-center">
                        Join ERTH Token Sale Now
                    </div>
                    <hr class="opacity-20 my-4">
                    <div class="text-center text-gray-400 text-xs">Tier ${currentRound}: ${roundName[currentRound]}</div>
                    <div class="text-lg sm:text-2xl text-center text-white my-4 bg-gray-800 p-3 rounded-md border border-green-400/20">
                        <span class="title-bold">
                            $${Number(formNumber(contractInfo?.rised[currentRound], 18, 2)).toLocaleString()} / $${Number(formNumber(stageData?.hardcap[currentRound], 18, 2)).toLocaleString()}
                        </span>
                    </div>
                    <div class="text-center text-gray-400 text-xs flex items-center">
                        <hr class="opacity-20 my-4 w-[20%]">
                        <span class="w-full">
                            Total Amount: ${Number(formNumber(contractInfo.totalRised, 18, 0)).toLocaleString()} / $${Number(formNumber(3150000e18, 18, 0)).toLocaleString()}
                        </span>
                        <hr class="opacity-20 my-4 w-[20%]">
                    </div>
                    <div class="flex justify-between text-green-400 text-[10px]">
                        <span class="text-[10px]">Price Now: ${price[currentRound]}</span>
                        <span class="text-[10px]">Next Price: ${price[currentRound + 1n]}</span>
                    </div>
                    <div class="text-white text-sm text-center mt-4 sr-only">
                        ${getCoutdownContext(contractInfo)}<br>
                        <span class="font-semibold text-white text-sm text-center" id=countdown></span>
                    </div>
                    <div class="text-gray-400 text-xs text-start mt-8">Input Amount To Contribute</div>
                    <div class="relative w-full mt-2">
                        <input type="phone" id="input" placeholder="0.00" class="w-full px-4 py-2 bg-gray-800 text-sm text-white placeholder-gray-400 border border-gray-700 rounded-md shadow-md outline-none focus:outline-none focus:ring-0 focus:border-gray-700"/>
                        <div class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                            <div class="flex items-center gap-1 text-xs">
                                <img src="/tether.svg" class="w-4 h-4"> USDT
                            </div>
                        </div>
                    </div>
                    <hr class="opacity-20 mt-4">
                    <div class="my-4 text-white">
                        <span class="text-green-400 text-xs">Balance: ${formNumber(balance, 18, 2)} ERTH</span>
                    </div>
                    <button class="bg-green-950 w-full rounded-3xl text-sm p-4 px-0 text-white title" id="connectBTN" onclick="signIn()">
                        Connect Wallet
                    </button>
                    <button onclick="buy(${currentRound})" class="mt-2 text-white bg-green-800 w-full rounded-3xl text-sm p-4 px-0 title border border-2 border-green-600">
                        Contribute
                    </button>
                    <div class="flex items-center mt-4">
                        <div class="bg-green-400 h-2 w-2 rounded-xl mr-2"></div>
                        <span class="text-xs text-gray-400">
                            Read More ERTH Token Document
                            <a onclick="wppView()" style="cursor: pointer;" class="text-xs text-green-400 underline">Click Here</a>
                        </span>
                    </div>
                </div>
                <div class="col-span-8 sm:col-span-5 flex flex-col sm:text-start justify-start rounded-xl mt-8 sm:mt-0">
                    ${latestTxList(transactions)}
                </div>
            </div>
        </div>
    </div>
    `;
}

export async function render(wallet) {
    const safeWalletAddress = wallet?.address || box.ZERO;

    const presale = await box.createWeb3Contract(PRESALE, box.getCurrentRpc());
    const snaphot = await box.createWeb3Contract(SNAPSHOT, box.getCurrentRpc());

    const [ connections, transactions, getContractInfo, stageData, balance ] = await Promise.all([
        getConnection(),
        getTransactions(),
        presale.methods.getContractInfo().call(),
        presale.methods.stageData().call(),
        snaphot.methods.balanceOf(safeWalletAddress).call()
    ]);

    console.log({ connections, transactions, getContractInfo, stageData });

    const app = document.querySelector('#app');
    app.innerHTML = /*html*/`
        ${navbar()}
        ${buyContent(getContractInfo, transactions, stageData, balance)}
        ${supply_content()}
        <br><br>
    `;

    setupChart("ctx",
        ['Start', 'Tier 0', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'],
        [0, 50000, 150000, 450000, 1350000, 3150000],
        ['Price: $0', 'Price: $0.01', 'Price: $0.012', 'Price: $0.015', 'Price: $0.018', 'Price: $0.020'],
    );

    const now = Math.floor(new Date() / 1000);
    //const specificTime = (now < contractInfo.startTime) ? contractInfo.startTime : contractInfo.endTime;
    //startCountdown(specificTime, `countdown`);
    startCountdown(BigInt(now) + 86400n * 2n, `countdown`);
}