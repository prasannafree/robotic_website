export const hero = {
  subtitle: "Robotics problems, solved end to end.",
  button: { label: "See our solutions", href: "/solutions" },
};

// Each problem links to a section of the Solutions page (see content/solutions.ts).
export const problems = {
  title: "Bring us the part that isn't working",
  intro: "You don't need a full specification. Most projects start with one of these.",
  items: [
    { text: "The prototype works on the bench but not on site.", solution: "autonomy" },
    { text: "We have the hardware, but nobody to write the software.", solution: "software" },
    { text: "Faults appear at random and we can't trace them.", solution: "electronics" },
    { text: "No gripper on the market can hold our product.", solution: "mechanical" },
  ],
};

export const stack = {
  title: "One team for every layer of the robot",
  intro: "Pick a layer to see what we build. Hire us for one, or for all four.",
};

export const process = {
  title: "From problem to working robot",
  steps: [
    { name: "Diagnose", text: "We study the task, the site and what you have already tried." },
    { name: "Prototype", text: "We test the riskiest part first, so surprises come early." },
    { name: "Build", text: "We engineer the full system and show you working progress." },
    { name: "Deploy", text: "We install it, train your team and hand over the documentation." },
  ],
};

// Replace with real projects. Put images in public/projects and set image to "/projects/file.jpg".
export const projects = {
  title: "Projects",
  items: [
    { name: "[Project one]", text: "[The problem, what you built and the result.]", image: "" },
    { name: "[Project two]", text: "[The problem, what you built and the result.]", image: "" },
    { name: "[Project three]", text: "[The problem, what you built and the result.]", image: "" },
  ],
};

export const closing = {
  title: "Have a robotics problem?",
  text: "Tell us what the robot should do and what is getting in the way.",
};
