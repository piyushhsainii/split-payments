'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What if someone doesn't have a crypto wallet?",
    answer: "No problem. Split handles the transition gracefully. If a user doesn't have a wallet, we vault the funds via Dodo Payments and they can withdraw directly to their bank account in fiat."
  },
  {
    question: "How are currency conversions handled?",
    answer: "We use massive real-time liquidity pools. When a user pays in EUR to settle a USD debt, Dodo precisely converts it at institutional rates, sending exact USD or USDC to the recipient."
  },
  {
    question: "Can I do partial payments?",
    answer: "Yes. Our simplification algorithm dynamically updates the debt graph as partial payments arrive, recalculating the most efficient settlement path for the remaining balance."
  },
  {
    question: "What if a webhook fails?",
    answer: "Split uses an event-driven architecture with guaranteed redelivery. If a Solana confirmation webhook drops, our system polls the RPC nodes and automatically reconciles the transaction state."
  }
];

export function EdgeCases() {
  return (
    <section className="py-32 relative z-10 bg-sys-bg">
      <div className="container px-6 max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-sys-text mb-6">
            Edge cases, covered.
          </h2>
          <p className="text-sys-muted text-lg font-light">
            We handle the complexity so you don&apos;t have to.
          </p>
        </div>

        <Accordion className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-sys-gray">
              <AccordionTrigger className="text-left text-lg font-medium text-sys-text hover:opacity-80 py-6">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-sys-muted text-base leading-relaxed pb-6">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
