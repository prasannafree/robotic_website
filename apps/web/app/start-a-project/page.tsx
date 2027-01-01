import type { Metadata } from "next";
import { ApiForm, type Field } from "@/components/ApiForm";
import { closing } from "@/content/home";
import { solutions } from "@/content/solutions";

export const metadata: Metadata = { title: "Start a Project", description: closing.text };

const fields: Field[] = [
  { name: "name", label: "Name", required: true, maxLength: 100, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 254, autoComplete: "email" },
  { name: "company", label: "Company", maxLength: 150, autoComplete: "organization" },
  {
    name: "area",
    label: "Where is the problem?",
    type: "select",
    required: true,
    options: [...solutions.map(({ id, name }) => ({ value: id, label: name })), { value: "unsure", label: "Not sure yet" }],
  },
  {
    name: "description",
    label: "What should the robot do, and what is getting in the way?",
    type: "textarea",
    required: true,
    maxLength: 5000,
    hint: "A few sentences is enough.",
  },
];

export default async function StartProjectPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area } = await searchParams;
  const selected = solutions.find(item => item.id === area);
  return (
    <div className="wrap section split items-start">
      <div>
        <p className="eyebrow">Project brief</p>
        <h1 className="page-title">Start a project<span>.</span></h1>
        <p className="lead mt-6">{closing.text}</p>
        <h2 className="mt-12 text-2xl">What happens next</h2>
        <ol className="next-steps">
          <li>We review your brief and reply by email.</li>
          <li>We arrange a call to understand the task and the site.</li>
          <li>We suggest a first test and explain what it involves.</li>
        </ol>
      </div>
      <ApiForm
        area={selected?.id}
        endpoint="/api/v1/project-requests"
        fields={fields}
        submitLabel="Send request"
        success={{ title: "Request sent", text: "Thank you. We’ll read your brief and reply to the email address you gave us." }}
      />
    </div>
  );
}
