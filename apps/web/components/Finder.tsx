"use client";

import Link from "next/link";
import { useState } from "react";
import { solutions, type Solution } from "@/content/solutions";
import { Icon } from "./Icon";

const symptoms: Record<Solution["id"], { issue: string; step: string }> = {
  software: { issue: "Our scripts are hard to maintain.", step: "Map how commands travel from the operator to the motors. Separate the device drivers from the task logic." },
  autonomy: { issue: "It gets lost when the layout changes.", step: "Replay a failed route and compare the sensor readings with the map before changing the navigation settings." },
  electronics: { issue: "It resets or drops sensor readings.", step: "Compare voltage and sensor logs from the same cycle to see if a power dip coincides with the fault." },
  mechanical: { issue: "Our gripper can’t hold the part.", step: "Compare the jaw contact points across the smallest and largest samples before choosing a new actuator." },
};

export function Finder() {
  const [current, setCurrent] = useState(solutions[1]);
  return (
    <div className="finder">
      <p className="caption" id="symptoms">Choose the closest symptom</p>
      <div role="group" aria-labelledby="symptoms">
        {solutions.map(item => (
          <button key={item.id} type="button" onClick={() => setCurrent(item)} aria-pressed={current.id === item.id}>
            <Icon name={item.id} size={20} />{symptoms[item.id].issue}
            <span aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="finder-result" aria-live="polite">
        <h2 className="text-2xl">{current.name}</h2>
        <p className="mb-5 mt-2 text-muted">{symptoms[current.id].step}</p>
        <div className="actions">
          <a className="text-link" href={`#${current.id}`}>Explore service <Icon name="down" size={17} /></a>
          <Link className="text-link" href={`/start-a-project?area=${current.id}`}>Start a brief <Icon name="launch" size={17} /></Link>
        </div>
      </div>
    </div>
  );
}
