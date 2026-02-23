import { NextResponse } from 'next/server';
import { getRazorpayKeyId } from '@/lib/razorpay';

export async function GET() {
  const key = getRazorpayKeyId();
  return NextResponse.json({ key: key ?? '' });
}
