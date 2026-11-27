// 場景清單：新增場景時，在這裡註冊並加進 ORDER
import { deposit } from "./deposit.js";
import { wage } from "./wage.js";

export const SC = {
 deposit,
 wage,
 crash:{id:"crash",on:0,title:"機車擦撞誰賠？",sub:"交通事故・現場蒐證與和解",icon:"motorcycle"},
 shop:{id:"shop",on:0,title:"網購付款沒收到貨",sub:"消費糾紛・詐騙與退款",icon:"package"},
};
export const ORDER = ["deposit", "wage", "crash", "shop"];
