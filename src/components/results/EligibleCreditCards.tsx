'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { CreditCard, Check } from "lucide-react";

const dummyCards = [
    {
        bankName: "HDFC Bank",
        cardName: "MoneyBack+",
        imageUrl: "https://picsum.photos/seed/hdfc/300/180",
        features: ["Up to 5% cashback on partner merchants.", "Zero lost card liability."],
        link: "https://www.hdfcbank.com/personal/pay/cards/credit-cards/moneyback-plus",
    },
    {
        bankName: "ICICI Bank",
        cardName: "Amazon Pay Card",
        imageUrl: "https://picsum.photos/seed/icici/300/180",
        features: ["5% back on Amazon for Prime members.", "No-cost EMI on select purchases."],
        link: "https://www.amazon.in/cbcc/marketpage",
    },
    {
        bankName: "SBI",
        cardName: "SimplyCLICK",
        imageUrl: "https://picsum.photos/seed/sbi/300/180",
        features: ["10X rewards on online partner spends.", "Milestone rewards on reaching spend targets."],
        link: "https://www.sbicard.com/en/personal/credit-cards/shopping/simplyclick-sbi-card.page",
    },
];

export function EligibleCreditCards() {
    return (
        <div className="mt-8">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Eligible Credit Card Offers
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dummyCards.map((card, index) => (
                    <Card key={index} className="flex flex-col">
                        <CardHeader>
                            <div className="relative w-full aspect-[1.58] mb-4 rounded-lg overflow-hidden">
                                <Image 
                                    src={card.imageUrl} 
                                    alt={`${card.cardName} card`} 
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <CardTitle>{card.cardName}</CardTitle>
                            <CardDescription>{card.bankName}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                {card.features.map((feature, fIndex) => (
                                    <li key={fIndex} className="flex items-start gap-2">
                                        <Check className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                        <CardFooter>
                             <Button asChild className="w-full">
                                <a href={card.link} target="_blank" rel="noopener noreferrer">
                                    Apply Now
                                </a>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
             <p className="text-xs text-muted-foreground mt-4 text-center">
                Note: These are dummy offers for demonstration purposes. Eligibility and approval are subject to bank policies.
            </p>
        </div>
    );
}
