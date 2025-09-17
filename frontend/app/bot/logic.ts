import axios from "axios";

const BASE_URL = `http://${process.env.NEXT_PUBLIC_VM_IP}:3000`;

export async function runBot({
  market,
  userId,
  bidsToAdd = 15,
  asksToAdd = 15,
}: {
  market: string;
  userId: string;
  bidsToAdd?: number;
  asksToAdd?: number;
}) {
  let remainingBids = bidsToAdd;
  let remainingAsks = asksToAdd;

  while (remainingBids > 0 || remainingAsks > 0) {
    const price = 1000 + Math.random() * 10;

    if (remainingBids > 0) {
      await axios.post(`${BASE_URL}/api/v1/order`, {
        market,
        price: (price - Math.random() * 1).toFixed(1).toString(),
        quantity: "1",
        side: "buy",
        userId,
      });
      remainingBids--;
    }

    if (remainingAsks > 0) {
      await axios.post(`${BASE_URL}/api/v1/order`, {
        market,
        price: (price + Math.random() * 1).toFixed(1).toString(),
        quantity: "1",
        side: "sell",
        userId,
      });
      remainingAsks--;
    }
  }
}
