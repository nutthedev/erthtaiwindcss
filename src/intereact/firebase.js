import { web3 } from "kitbox";
import { box, rpc } from "../web3/connect";
import { PRESALE } from "../web3/contract";
import { getAPI, postAPI } from "../web3/helper";

const provider = new web3(rpc);
const urlJsonPath = `https://erthpresale-default-rtdb.asia-southeast1.firebasedatabase.app`;
const urlExplorer = `https://bscscan.com/tx/`;

export async function autoLogin(wallet) {
  try {
    const address = wallet.address;
    const signature = "auto-login";
    if (address) {
      await postAPI(`https://erthnewpresale-api.vercel.app/api/sign`, { address, signature });
    }
  } catch (error) { }
}

export async function login() {
  const wallet = await box.getCurrentState();
  const address = wallet.address || box.ZERO;
  const message = `Welcome To ERTH!\nAccount: ${address}`;
  const signature = await box.signMessage(message);
  console.log({ signature });
  const request = await postAPI(`https://erthnewpresale-api.vercel.app/api/sign`, { address, signature });
  console.log({ request });
}

export async function getConnection() {
  try {
    const jsonData = await getAPI(`${urlJsonPath}/signin/${PRESALE.address}.json`);
    console.log({ jsonData });
    if (!jsonData) { return [] }
    return Object.values(jsonData).map(e => Object.values(e)[0]);
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getTransactions() {
  try {
    const jsonData = await getAPI(`${urlJsonPath}/transactions/${PRESALE.address}.json`);
    const decoded = decodeTransactions(Object.values(jsonData).map(e => Object.values(e)[0]));
    console.log({ decoded });
    const filtered = decoded.filter(e => e.value?.amountIn);
    return filtered;
  } catch (error) {
    console.log(error);
    return [];
  }
}

export function decodeTransactions(transactions) {
  const logs = transactions.flatMap(tx =>
    tx.logs?.filter(log => log.address === PRESALE.address.toLowerCase()) || []
  );

  const decoded = logs.map(log => {

    const eventAbi = PRESALE.abi.find(
      item => item.type === 'event' && provider.eth.abi.encodeEventSignature(item) === log.topics[0]
    );
    if (!eventAbi) return { error: 'Unknown event', log };

    try {
      const value = provider.eth.abi.decodeLog(eventAbi.inputs, log.data, log.topics.slice(1));
      return {
        event: eventAbi.name,
        value,
        blockNumber: +log.blockNumber,
        transactionHash: log.transactionHash,
        logIndex: +log.logIndex,
        timestamp: +log.blockTimestamp,
      };
    } catch (err) {
      return { error: err.message, log };
    }
  });

  const sorted = decoded.sort((a, b) => b.timestamp - a.timestamp).slice(0, 999);

  return sorted;
}

export function explorerView(txHash) {
  window.open(urlExplorer + txHash,"_blank")
}

export function wppView() {
  window.open(`https://drive.google.com/file/d/1kM27GO6jV6KYiEdEf-BbY7P4sZyl99IV/view`, "_blank");
}

export function gotosite(index) {
  if (index == 0) {   window.open(`https://x.com/erthtokenx`, "_blank"); }
  if (index == 1) {   window.open(`https://t.me/+COmZcIQw3bs0OTlh`, "_blank"); }
  if (index == 2) {   window.open(`https://line.me/ti/g2/S9GXmOL54VyLZorH5viXJ6gyljij7DytH9-i6w?utm_source=invitation&utm_medium=link_copy&utm_campaign=default`, "_blank"); }
}