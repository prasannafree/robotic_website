// The four layers of a robot, listed from top to bottom.
// Used by the home page explorer, the Solutions page and the project form.
// If you change an id, change allowedAreas in apps/api/internal/projectrequest/model.go too.
export type Solution = {
  id: "software" | "autonomy" | "electronics" | "mechanical";
  name: string;
  summary: string;
  problem: string;
  deliverables: string[];
  tools: string[];
};

export const solutions: Solution[] = [
  {
    id: "software",
    name: "Software stack",
    summary: "The code that runs the robot and the screens people use to operate it.",
    problem: "Your robot runs on scripts only one person understands, and every change risks breaking it.",
    deliverables: [
      "Robot application and device drivers",
      "Operator dashboards and controls",
      "Logging, diagnostics and remote updates",
      "Documentation your team can work from",
    ],
    tools: ["ROS 2", "C++", "Python", "Docker"],
  },
  {
    id: "autonomy",
    name: "Autonomy & perception",
    summary: "How the robot sees its surroundings, decides what to do and moves safely.",
    problem: "It works in the demo area, then fails when the light, the layout or the object changes.",
    deliverables: [
      "Mapping, localisation and navigation",
      "Object detection and tracking",
      "Arm and gripper motion planning",
      "Simulation tests before hardware tests",
    ],
    tools: ["Nav2", "MoveIt", "OpenCV", "Isaac Sim"],
  },
  {
    id: "electronics",
    name: "Electronics & firmware",
    summary: "The boards, wiring and low-level code between the computer and the motors.",
    problem: "Loose wiring, noisy sensors and power drops cause faults nobody can reproduce.",
    deliverables: [
      "Motor control and sensor interfaces",
      "Custom circuit boards",
      "Battery and power distribution",
      "Emergency stop and safety circuits",
    ],
    tools: ["STM32", "CAN bus", "KiCad", "FreeRTOS"],
  },
  {
    id: "mechanical",
    name: "Mechanical hardware",
    summary: "The frame, joints, grippers and enclosures that carry the load.",
    problem: "Off-the-shelf parts almost fit the job, and the workarounds keep piling up.",
    deliverables: [
      "Concept and detailed CAD design",
      "Grippers and custom tooling",
      "Working prototypes",
      "Drawings ready for manufacture",
    ],
    tools: ["CAD", "3D printing", "CNC machining", "Load simulation"],
  },
];
