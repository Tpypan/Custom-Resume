import { NextRequest, NextResponse } from "next/server";
import { compileResume } from "@/lib/compiler";
import { getInstance } from "@/lib/store";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id) return new NextResponse("Missing ID", { status: 400 });

  const instance = await getInstance(id);
  if (!instance) {
    return new NextResponse("Resume Instance Not Found", { status: 404 });
  }

  try {
    const pdfBuffer = await compileResume(instance);
    
    return new NextResponse(pdfBuffer as any, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="resume.pdf"',
      },
    });
  } catch (e: any) {
    console.error("Preview Error", e);
    return new NextResponse("PDF Compilation Failed: " + e.message, { status: 500 });
  }
}
