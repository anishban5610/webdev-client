import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawA = searchParams.get("a");
  const rawB = searchParams.get("b");
  const a = Number(rawA);
  const b = Number(rawB);
  const operation = searchParams.get("operation");

  if (!rawA?.trim() || !rawB?.trim() || !Number.isFinite(a) || !Number.isFinite(b)) {
    return Response.json({ error: "Invalid numbers" }, { status: 400 });
  }

  let result: number;
  switch (operation) {
    case "add":
      result = a + b;
      break;
    case "subtract":
      result = a - b;
      break;
    case "multiply":
      result = a * b;
      break;
    case "divide":
      result = b === 0 ? NaN : a / b;
      break;
    default:
      return Response.json({ error: "Invalid operation" }, { status: 400 });
  }

  if (!Number.isFinite(result)) {
    return Response.json({ error: "Invalid operation" }, { status: 400 });
  }
  return Response.json({ a, b, operation, result });
}
