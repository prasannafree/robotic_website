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

export default function StartProjectPage() {
  return (
    <div className="wrap section grid gap-12 lg:grid-cols-2 lg:gap-20">
      <div>
        <h1 className="page-title">Start a project</h1>
        <p className="lead mt-6">{closing.text}</p>
        <h2 className="mt-12 text-xl">What happens next</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted marker:font-bold marker:text-brand">
          <li>We read your request and reply by email.</li>
          <li>We arrange a call to understand the task and the site.</li>
          <li>We suggest a first step and what it would involve.</li>
        </ol>
      </div>
      <ApiForm
        endpoint="/api/v1/project-requests"
        fields={fields}
        submitLabel="Send request"
        success={{ title: "Request sent", text: "Thank you. We'll read it and reply to the email address you gave us." }}
      />
    </div>
  );
}
