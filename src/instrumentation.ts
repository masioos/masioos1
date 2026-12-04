// Runs once when the server starts (Next.js instrumentation). The ISACO robot's 08:00 / 14:00
// schedule (#22) starts here, on the Node.js server only, and only when ISACO_ROBOT=on.
export async function register() {
  // NEXT_RUNTIME is set by Next.js itself, not by us: the one place outside src/env.ts that reads process.env.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { startIsacoSchedule } = await import("@/modules/catalog");
  startIsacoSchedule();
}
