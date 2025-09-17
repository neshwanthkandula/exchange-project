"use client";
import { useState } from "react";
import axios from "axios";
import { useSession } from "next-auth/react";
import { BotButton } from "../core/botbutton";

export function SwapUI({ market }: { market: string }) {
    const [activeTab, setActiveTab] = useState('buy');
    const [price, setPrice] = useState('134.38');
    const [quantity, setQuantity] = useState('123');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const { data: session, status } = useSession();
    if(!session) return <div>signin...</div>

    console.log(session);
    //@ts-ignore
    const id  = session.user.id;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const orderData = {
                userId : id as string,
                price: (price),
                quantity: (quantity),
                symbol: market,
                side: activeTab,
                market: market
            };

            const response = await axios.post(`http://${process.env.NEXT_PUBLIC_VM_IP}:3000/api/v1/order`, orderData);

            if (response.status === 200) {
                setMessage(`Order placed successfully!`);
            } else {
                setMessage(`Error: ${response.data?.message || 'Failed to place order'}`);
            }
        } catch (error: any) {
            setMessage(error.response?.data?.message || 'Network error. Please try again.');
            console.error('Order submission error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <div className="flex flex-col">
                    {/* Tabs */}
                    <div className="flex flex-row h-[60px]">
                        <BuyButton activeTab={activeTab} setActiveTab={setActiveTab} />
                        <SellButton activeTab={activeTab} setActiveTab={setActiveTab} />
                    </div>

                    {/* Message */}
                    {message && (
                        <div className={`px-3 py-2 mx-3 mt-2 rounded text-sm ${
                            message.includes('Error') ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                        }`}>
                            {message}
                        </div>
                    )}

                    {/* Inputs */}
                    <div className="flex flex-col gap-2 px-3">

                        {/* Price */}
                        <div className="flex flex-col gap-2">
                            <p className="text-xs font-normal text-baseTextMedEmphasis">Price</p>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                                className="h-12 rounded-lg border-2 border-solid border-baseBorderLight bg-[var(--background)] text-right text-3xl leading-9 text-[$text] placeholder-baseTextMedEmphasis ring-0 transition focus:border-accentBlue focus:ring-0 p-2"
                                style={{ MozAppearance: 'textfield' }}
                            />
                        </div>

                        {/* Quantity */}
                        <div className="flex flex-col gap-2">
                            <p className="text-xs font-normal text-baseTextMedEmphasis">Quantity</p>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                required
                                className="h-12 rounded-lg border-2 border-solid border-baseBorderLight bg-[var(--background)] text-right text-3xl leading-9 text-[$text] placeholder-baseTextMedEmphasis ring-0 transition focus:border-accentBlue focus:ring-0 p-2"
                                style={{
                                    MozAppearance: 'textfield',
                                    WebkitAppearance: 'none',
                                    appearance: 'none'
                                }}
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className={`font-semibold focus:ring-blue-200 focus:none focus:outline-none text-center h-12 rounded-xl text-base px-4 py-2 my-4 w-full ${
                                activeTab === 'buy'
                                    ? 'bg-greenPrimaryButtonBackground text-greenPrimaryButtonText'
                                    : 'bg-red-500  text-greenPrimaryButtonText'
                            } active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            {loading ? 'Processing...' : activeTab === 'buy' ? 'Buy' : 'Sell'}
                        </button>
                        <BotButton market={market} />
                    </div>
                </div>
            </form>
        </div>
    );
}

function BuyButton({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: any }) {
    return (
        <div
            className={`flex flex-col mb-[-2px] flex-1 cursor-pointer justify-center border-b-2 p-4 ${
                activeTab === 'buy' ? 'border-b-greenBorder bg-greenBackgroundTransparent' : 'border-b-baseBorderMed hover:border-b-baseBorderFocus'
            }`}
            onClick={() => setActiveTab("buy")}
        >
            <p className="text-center text-sm font-semibold text-greenText">Buy</p>
        </div>
    );
}

function SellButton({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: any }) {
    return (
        <div
            className={`flex flex-col mb-[-2px] flex-1 cursor-pointer justify-center border-b-2 p-4 ${
                activeTab === 'sell' ? 'border-b-redBorder bg-redBackgroundTransparent' : 'border-b-baseBorderMed hover:border-b-baseBorderFocus'
            }`}
            onClick={() => setActiveTab("sell")}
        >
            <p className="text-center text-sm font-semibold text-redText">Sell</p>
        </div>
    );
}
