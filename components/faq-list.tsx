import { Plus } from "lucide-react";
import type { Copy } from "@/content/types";

export function FaqList({ copy }: { copy: Copy["faqs"] }) {
  return (
    <section id="faq" className="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="faq-heading">
        {copy.heading}
      </h2>
      <p className="faq-intro">{copy.intro}</p>
      <div className="faq-list">
        {copy.items.map((item) => (
          <details key={item.question} className="faq-item">
            <summary className="faq-question">
              <span>{item.question}</span>
              <span className="faq-toggle" aria-hidden="true">
                <Plus className="faq-plus" />
              </span>
            </summary>
            <p className="faq-answer">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
