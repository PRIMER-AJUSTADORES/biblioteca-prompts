import { NextRequest, NextResponse } from 'next/server';
import { getAllPromptsServer } from '@/lib/prompts-server';

export async function GET(_req: NextRequest) {
  const items = await getAllPromptsServer();
  return NextResponse.json(items);
}
