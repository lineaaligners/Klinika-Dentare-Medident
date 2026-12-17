import React, { useState } from 'react';
import { FAQS } from '../constants';
import './SiteEnd.css';

const FAQ: React.FC<{ lang: 'en' | 'sq' }> = ({ lang }) => {
  const [all, setAll] = useState(false);
  const sq = lang === 'sq';
  return (
    <section id="faq" className="fq">
      <div className="fq-w">
        <div>
          <h2>{sq ? <>Pyetjet që na<br />bëni më shpesh</> : <>Questions we<br />hear most</>}</h2>
          <p>{sq ? 'Nuk e gjeni përgjigjen? Na shkruani në WhatsApp, ju përgjigjet dikush nga ekipi.' : 'Can’t find the answer? Write to us on WhatsApp and someone from the team replies.'}</p>
        </div>
        <div>
          {FAQS.map((f, i) => (
            <details key={f.id} hidden={!all && i >= 7}>
              <summary>{f.question[lang]}<i aria-hidden="true" /></summary>
              <p>{f.answer[lang]}</p>
            </details>
          ))}
          {!all && FAQS.length > 7 && <button onClick={() => setAll(true)}>{sq ? `Shihni të gjitha (${FAQS.length})` : `See all (${FAQS.length})`}</button>}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
