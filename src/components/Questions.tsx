import React from 'react';
import { Plus } from 'lucide-react';
import { whatsappLink } from '../data/contact';
import { QUESTIONS } from '../data/questions';
import { WhatsAppIcon } from './WhatsAppIcon';
import './Questions.css';

/* Built on the browser's own open/close element: works by keyboard and
   with find-in-page, and needs no script. */
export const Questions: React.FC = () => (
  <section id="questions" className="qa-section" aria-labelledby="qa-heading">
    <div className="container qa-grid">
      <div className="qa-top">
        <h2 id="qa-heading" className="display-md">
          Common questions
        </h2>
        <p className="lead">Something else on your mind? Ask us directly.</p>
        <a className="qa-ask" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={19} />
          <span>Ask on WhatsApp</span>
        </a>
      </div>
      <div className="qa-list">
        {QUESTIONS.map(({ question, answer }, index) => (
          <details key={question} name="aartha-questions" open={index === 0}>
            <summary>
              <span>{question}</span>
              <Plus size={20} aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);
