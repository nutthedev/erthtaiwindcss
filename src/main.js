import './main.css';
import { buy } from './intereact/buy';
import { autoLogin, explorerView, gotosite, wppView } from './intereact/firebase';
import { box, modal, shortAddress } from './web3/connect';

import * as icopage from './icopage';
import * as contribute from './contribute';

window.signIn = () => { modal.open() }
window.joinsale = () => { window.location.href = "/contribute" }

window.explorerView = explorerView;
window.wppView = wppView;
window.gotosite = gotosite;

export function handleWallet(wallet) {
    const element = document.querySelector("#connectBTN");
    if (wallet?.address && element) {
        element.innerHTML = shortAddress(wallet.address);
        autoLogin(wallet)
    } else {
        element.innerHTML = /*html*/`Connect Wallet`;
    }
}

box.safeRenderApp(renderApp);

async function renderApp(wallet) {
    const path = window.location.pathname;
    if (path === "/") { await icopage.render(wallet); }
    if (path === "/contribute") { await contribute.render(wallet); }
    handleWallet(wallet);
}

window.buy = buy;