const paths = {
  arrow: "M3 12h17m-7-7 7 7-7 7",
  launch: "M5 19 19 5M6 5h13v13",
  down: "M12 3v18m-7-7 7 7 7-7",
  up: "M12 21V3m-7 7 7-7 7 7",
  plus: "M4 12h16M12 4v16",
  check: "m4 12 5 5L20 6",
  menu: "M2 8h20M2 16h20",
  close: "M5 5l14 14M19 5 5 19",
  cube: "m12 2 9 5v10l-9 5-9-5V7zm0 20V12M3 7l9 5 9-5",
  inspect: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  software: "m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18",
  autonomy: "M12 12 21 3M17 5a9 9 0 1 0 2 2m-6 0a5 5 0 1 0 4 4M12 12v.1",
  electronics: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  mechanical: "m12 2 8.7 5v10L12 22l-8.7-5V7zM8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0",
  cursor: "m4 3 16 9-7 1-3 7z",
  mail: "M2 5h20v14H2zm0 1 10 8L22 6",
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
