import { processSteps } from "@/content/home";
import { Icon } from "./Icon";

export function Process() {
  return (
    <section id="process" className="paper">
      <div className="wrap section split">
        <div><p className="eyebrow">Our process</p><h2 className="title">From first test<br />to fieldwork.</h2></div>
        <div className="steps">
          {processSteps.map((step, i) => (
            <details key={step.name} name="process" open={i === 0}>
              <summary><span className="caption">0{i + 1}</span>{step.name}<Icon name="plus" size={24} /></summary>
              <div>
                <p>{step.text}</p>
                <strong><Icon name="check" size={18} />{step.output}</strong>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
