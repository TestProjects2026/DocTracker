import { NextResponse } from "next/server";

import { createLog, listLogs, toApiError } from "@/services/documentService";

function parseDocumentId(id: string) {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("Invalid document id.");
  }
  return parsed;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const logs = await listLogs(parseDocumentId(id));
    return NextResponse.json({ data: logs });
  } catch (error) {
    const apiError = toApiError(error);
    return NextResponse.json(
      { error: apiError.message },
      { status: apiError.status },
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    // Require document to have a signature before creating movement.
    const doc = await import("@/services/documentService").then((m) => m.getDocumentById(parseDocumentId(id)));
    if (!doc.signature_url) {
      return NextResponse.json({ error: "Document must be signed before creating a movement." }, { status: 409 });
    }

    const log = await createLog(parseDocumentId(id), body);
    return NextResponse.json({ data: log }, { status: 201 });
  } catch (error) {
    const apiError = toApiError(error);
    return NextResponse.json(
      { error: apiError.message },
      { status: apiError.status },
    );
  }
}
