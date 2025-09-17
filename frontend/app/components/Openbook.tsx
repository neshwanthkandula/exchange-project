"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSession } from "next-auth/react";

type Order = {
  price: number;
  quantity: number;
  orderId: string;
  filled: number;
  side: "buy" | "sell";
  userId: string;
};

interface OpenbookProps {
  market: string;
}

const OpenBook: React.FC<OpenbookProps> = ({ market }) => {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    //@ts-ignore
    if (!session?.user?.id) return;

    const fetchOrders = async () => {
      try {
        const res = await axios.post(`http://${process.env.NEXT_PUBLIC_VM_IP}:3000/api/v1/order/open`, {
          //@ts-ignore
          userId: session.user.id,
          market,
        });
        setOrders(res.data);
      } catch (err) {
        console.error("Error fetching open orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [market]);

  const handleCancel = async (orderId: string) => {
    try {
      await axios.delete(`http://${process.env.NEXT_PUBLIC_VM_IP}:3000/api/v1/order`, {
        data: { orderId, market },
      });

      // Remove the cancelled order from state
      setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
    } catch (err) {
      console.error("Error cancelling order:", err);
    }
  };

  if (loading) return <div className="p-4 text-white">Loading...</div>;

  // Reverse orders and take only the top 18
  const displayOrders = [...orders].reverse().slice(0, 18);

  return (
    <div className="p-2 bg-black text-white space-y-1">
      {displayOrders.length === 0 ? (
        <p className="text-gray-500 text-sm">No open orders</p>
      ) : (
        displayOrders.map((order) => (
          <div
            key={order.orderId}
            className="flex justify-between items-center px-2 py-1 rounded"
          >
            {/* Price colored based on side */}
            <span
              className={`text-sm font-medium ${
                order.side === "buy" ? "text-green-400" : "text-red-400"
              }`}
            >
              {order.price}
            </span>
            <span className="text-sm">{order.quantity}</span>
            <button
              onClick={() => handleCancel(order.orderId)}
              className="ml-2 px-2 py-1 text-xs bg-red-600 hover:bg-red-700 rounded"
            >
              Drop
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default OpenBook;
