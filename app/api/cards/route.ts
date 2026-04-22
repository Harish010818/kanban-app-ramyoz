
import { connectDB } from "@/app/lib/mongodb";
import Card from "@/app/model/Card";
import { NextResponse } from "next/server";

export async function GET() {
  await connectDB();
  const cards = await Card.find();
  return NextResponse.json(cards);
}

export async function POST(req: Request) {
  await connectDB();
  const body = await req.json();
  const card = await Card.create(body);
  return NextResponse.json(card);
}

export async function PUT(req: Request) {
  await connectDB();
  const body = await req.json();
  const updated = await Card.findByIdAndUpdate(body._id, body, {
    new: true,
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  await Card.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}