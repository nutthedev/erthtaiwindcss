import { box } from "../web3/connect";
import { PRESALE, TETHER } from "../web3/contract";
import { errorTx } from "../web3/helper";

export async function buy(currentRound) {
    const wallet = await box.getCurrentState();

    const presale = box.createEtherContract(PRESALE, wallet.signer);
    const tether = box.createEtherContract(TETHER, wallet.signer);
    
    const inputAmount = document.querySelector("#input").value;
    const amount = BigInt(inputAmount) * BigInt(1e18);

    const isApprove = await box.isTokenApproval(TETHER, wallet.address, PRESALE.address, amount, box.getCurrentRpc());
    
    if (!isApprove) {
        try {
            const tx = await tether.approve(PRESALE.address, BigInt(amount));
            const result = await tx.wait();
            return result.hash;
        } catch (error) {
            const errorContext = box.handleTxError(TETHER, error);
            console.error(errorContext);
            errorTx(errorContext)
            return;
        }
    }

    try {
        const tx = await presale.contribute(BigInt(amount), BigInt(currentRound));
        const result = await tx.wait();
        return result.hash;
    } catch (error) {
        const errorContext = box.handleTxError(PRESALE, error);
        console.error(errorContext);
        errorTx(errorContext)
    }
}